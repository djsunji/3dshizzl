/* Boeing 737-200, interaktives Systemmodell (Lehrmodell, ATPLReady-Lackierung) */
(function () {
"use strict";
function init() {
/* ====================== GRUNDLAGEN ====================== */
const T = window.THREE, PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const hex = n => '#' + ('00000' + n.toString(16)).slice(-6);
const nf = (v, d) => v.toFixed(d || 0);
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
const GY = -3.00;                        // Boden (Reifenaufstandsfläche), Rumpfmitte = 0
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-14, 7, 28);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(14.5, -0.6, 0);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.4; controls.maxDistance = 170;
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

/* ====================== RUMPF-GEOMETRIE ======================
   Achsen: x nach hinten (0 = Radomspitze), y nach oben (0 = Rumpfmitte), z nach links (Backbord).
   Querschnitt: Superellipse mit eigenem Exponenten für die obere und die untere Hälfte */
const LEN = 30.53;
const FLEN = 29.85;                       // Rumpfende (APU-Auslass); die Höhenflossenspitze reicht bis 30,53 m
/* Radom: glatte Reihe y0 + k0·√x + k1·x + k2·x^1,5 + k3·x² + k4·x^2,5, nach Kleinstquadraten an die Zeichnungspunkte gelegt
   (runde Spitze mit Radius k0²/2 = 0,10 m, Krümmung ohne Sprünge und ohne Wendepunkt); zwischen X1 und X2 weich in die Zeichnungswerte f */
const radSer = (f, y0, k, X1, X2) => x => {
  if (x >= X2) return f(x);
  const q = Math.max(0, x), r = Math.sqrt(q), v = y0 + r * (k[0] + q * (k[2] + q * k[4])) + q * (k[1] + q * k[3]);
  if (x <= X1) return v;
  const u = (x - X1) / (X2 - X1);
  return v + (f(x) - v) * u * u * u * (10 - 15 * u + 6 * u * u);
};
/* Boeing 737-200: Rumpf 3,76 m breit, 4,01 m hoch; lange, spitz zulaufende Nase mit hoch liegender Frontscheibe; Heck mit Aufwärtsschwung */
/* Nase (bis x 6,3) nach Boeing D6-58325-6 S. 31: Seitenansicht (Strichmitten, um 2,7 % entzerrt) und Draufsicht; nach NASA-Foto und Vorderansicht
   als Ganzes gesenkt (Spitze -0,46, Frontscheibe unten Mitte 0,48). Heck nach Seitenfoto (Delta N245WA) */
const FT = radSer(pchip([[0.07, -0.372], [0.14, -0.285], [0.219, -0.194], [0.307, -0.11], [0.397, -0.032], [0.49, 0.045], [0.588, 0.117], [0.69, 0.183], [0.796, 0.242], [0.904, 0.296], [1.013, 0.343], [1.124, 0.383], [1.237, 0.418], [1.354, 0.448], [1.472, 0.471], [1.532, 0.484], [1.6, 0.554], [1.7, 0.661], [1.8, 0.766], [1.917, 0.89], [2, 0.94], [2.173, 1.051], [2.527, 1.233], [2.894, 1.391], [3.269, 1.526], [3.65, 1.635], [4.154, 1.744], [4.585, 1.831], [5.014, 1.909], [5.443, 1.97], [6, 1.994], [6.3, 2], [21.6, 2.0], [23.25, 1.96], [24.89, 1.80], [26.53, 1.52], [28.18, 1.15], [29.25, 0.90], [29.85, 0.76]]), -0.46, [0.88679, -2.62673, 6.58663, -5.63367, 1.58455], 1.3, 1.5);
const FB = radSer(pchip([[0.07, -0.563], [0.088, -0.606], [0.123, -0.674], [0.165, -0.735], [0.21, -0.794], [0.261, -0.85], [0.316, -0.902], [0.44, -0.981], [0.629, -1.086], [0.825, -1.185], [1.02, -1.277], [1.219, -1.359], [1.423, -1.435], [1.626, -1.506], [1.834, -1.57], [2.043, -1.627], [2.252, -1.678], [2.463, -1.724], [2.677, -1.763], [2.892, -1.793], [3.107, -1.823], [3.324, -1.852], [3.542, -1.877], [4.3, -1.92], [5, -1.95], [5.6, -1.97], [6.3, -1.99], [7.5, -2.01], [19.6, -2.01], [20.6, -1.93], [21.66, -1.77], [22.7, -1.60], [23.73, -1.38], [24.77, -1.15], [25.8, -0.89], [26.84, -0.58], [27.88, -0.28], [28.91, 0.03], [29.5, 0.22], [29.85, 0.32]]), -0.46, [-0.44721, -0.94842, 0.95684, -0.47143, 0.09818], 2.0, 2.5);
const FW = radSer(pchip([[0.07, 0.138], [0.105, 0.203], [0.144, 0.256], [0.187, 0.306], [0.234, 0.349], [0.286, 0.388], [0.43, 0.462], [0.675, 0.572], [0.921, 0.677], [1.171, 0.777], [1.421, 0.871], [1.673, 0.958], [1.929, 1.041], [2.442, 1.185], [2.961, 1.308], [3.487, 1.406], [4.115, 1.54], [4.78, 1.663], [5.451, 1.759], [6.127, 1.829], [7, 1.88], [21.6, 1.88], [22.9, 1.80], [24.55, 1.56], [26.2, 1.22], [27.84, 0.80], [29.0, 0.48], [29.85, 0.28]]), 0, [0.44721, 1.39654, -2.62970, 2.04114, -0.54640], 1.6, 1.95);
const NU = pchip([[0, 2], [0.8, 2], [1.3, 1.75], [1.6, 1.62], [1.9, 1.65], [2.1, 1.92], [2.3, 2.1], [2.8, 2.0], [3.3, 2.05], [4.5, 2], [31, 2]]);
const NL = pchip([[0, 2], [1.0, 2], [2.6, 2.15], [4.6, 2.05], [5.6, 2], [31, 2]]);
function sec(x) { const t = FT(x), b = FB(x); return { w: FW(x), yc: (t + b) / 2, hh: (t - b) / 2, nu: NU(x), nl: NL(x) }; }
/* Punkt auf der Rumpfhaut: t = Umfangswinkel (0 = links, PI/2 = oben, PI = rechts, -PI/2 = unten), off = Abstand nach aussen */
function fpt(x, t, off) {
  const s = sec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? s.nu : s.nl, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = s.yc + s.hh * b, z = s.w * a;
  if (off) { const nz = spow(a, n - 1) / s.w, ny = spow(b, n - 1) / s.hh, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const fv3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
/* Aussennormale in der Querschnittsebene */
function fnorm(x, t) { const s = sec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? s.nu : s.nl, e = 2 / n, nz = spow(spow(ct, e), n - 1) / s.w, ny = spow(spow(st, e), n - 1) / s.hh, l = Math.hypot(nz, ny) || 1; return V(0, ny / l, nz / l); }
/* halbe Rumpfbreite auf Höhe y, wahlweise um inset nach innen */
function halfW(x, y, inset) { const s = sec(x), q = (y - s.yc) / s.hh, n = q >= 0 ? s.nu : s.nl, aq = Math.abs(q); return aq >= 1 ? 0 : Math.max(0, s.w * Math.pow(1 - Math.pow(aq, n), 1 / n) - (inset || 0)); }
/* Höhe der Haut über (up) oder unter der Mitte bei seitlichem Abstand z */
function yOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, q = Math.min(1, Math.abs(z) / s.w), h = s.hh * Math.pow(1 - Math.pow(q, n), 1 / n); return up ? s.yc + h : s.yc - h; }
/* Umfangswinkel für Höhe y auf einer Seite (+1 links, -1 rechts) */
function tOf(x, y, side) { const s = sec(x), q = clamp((y - s.yc) / s.hh, -1, 1), n = q >= 0 ? s.nu : s.nl, a = Math.asin(spow(q, n / 2)); return side > 0 ? a : PI - a; }
/* Umfangswinkel für seitlichen Abstand z auf der Ober- oder Unterseite */
function tOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, a = Math.acos(spow(clamp(z / s.w, -1, 1), n / 2)); return up ? a : (-a < -PI / 2 ? TAU - a : -a); }
/* Umfangswinkel des Hautpunkts, der einem beliebigen Raumpunkt am nächsten liegt (radiale Projektion) */
function tOfP(x, y, z) { const s = sec(x), a = (y - s.yc) / s.hh, b = z / s.w, n = a >= 0 ? s.nu : s.nl; let t = Math.atan2(spow(a, n / 2), spow(b, n / 2)); if (t < -PI / 2) t += TAU; return t; }
const NT = LOW ? 104 : 136;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const FLOOR = -0.46;                      // Oberkante Kabinenboden
const CFLOOR = -1.72;                     // Frachtraumboden
const skinUV = (xx, t) => [xx / LEN, (t + PI / 2) / TAU];
/* ====================== UMGEBUNG: STANDPLATZ AM FLUGHAFEN ZÜRICH ======================
   Klarer Tag. Aussenstandplatz auf dem Vorfeld: Betonplatten, gelbe Rollführungslinie mit Haltemarke, rote Geräte-Sperrlinie,
   Servicestrasse. Dahinter ein Dock, der Tower, Hangars, bewaldete Hügel und am Horizont die Alpen im Dunst.
   Die Umgebung bleibt gedämpft und ruhig, damit das Flugzeug im Vordergrund steht. */
const ENV = { g: new T.Group(), gse: new T.Group(), gpu: new T.Group() };
scene.add(ENV.g); ENV.g.add(ENV.gse, ENV.gpu);
const HORIZON = 0x9db3c8;
scene.background = new T.Color(HORIZON);
scene.fog = new T.Fog(HORIZON, 160, 2600);
const SUN_DIR = V(-30, 64, 34).normalize();

/* Himmel: dunstiger Horizont, nach oben tiefes Blau; ein heller Schimmer in Sonnenrichtung */
(function () {
  const g = new T.SphereGeometry(2000, 64, 32), p = g.attributes.position, col = new Float32Array(p.count * 3);
  const c0 = lin(HORIZON), c1 = lin(0x5d8cc4), c2 = lin(0x1f4f98), c = new T.Color(), sd = V(SUN_DIR.x, 0, SUN_DIR.z).normalize(), d = V();
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 2000;
    if (h <= 0) c.copy(c0); else if (h < 0.16) c.copy(c0).lerp(c1, sstep(0, 0.16, h)); else c.copy(c1).lerp(c2, sstep(0.16, 0.75, h));
    d.set(p.getX(i), 0, p.getZ(i)).normalize(); const glow = Math.pow(Math.max(0, d.dot(sd)), 6) * (1 - sstep(0, 0.5, Math.abs(h))) * 0.22;
    col[i * 3] = c.r + glow; col[i * 3 + 1] = c.g + glow * 0.95; col[i * 3 + 2] = c.b + glow * 0.8;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, fog: false, depthWrite: false }));
  m.renderOrder = -10; m.frustumCulled = false; scene.add(m); ENV.sky = m;
})();

/* Spiegelungen: Himmelskuppel mit Sonne, darunter grauer Boden; der Horizont spiegelt sich als Linie im Lack.
   ENV_K dämpft das Umgebungslicht: dunkle Farben bleiben dunkel, Weiss läuft nicht aus (Kontrast) */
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
  /* dunkle Gebäudekanten am Horizont brechen die Spiegelung auf */
  const bm = new T.MeshBasicMaterial({ color: new T.Color(0.20 * ENV_K, 0.22 * ENV_K, 0.25 * ENV_K), side: T.DoubleSide });
  [[-0.6, 0.5, 7], [0.9, 0.35, 5], [2.3, 0.6, 4], [3.6, 0.4, 9], [5.0, 0.3, 6]].forEach(q => {
    const m = new T.Mesh(new T.PlaneGeometry(q[2] * 6, q[1] * 9), bm); m.position.set(Math.cos(q[0]) * 55, q[1] * 4.5, Math.sin(q[0]) * 55); m.lookAt(0, q[1] * 4.5, 0); es.add(m);
  });
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0.02).texture;
  pm.dispose();
})();
const hemi = new T.HemisphereLight(0xd3e2f2, 0x4a4b4c, 0.22); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff1df, 1.3); sun.position.set(15 - 30 * 1.2, 62 * 1.0, 34 * 1.2); sun.target.position.set(15, -2, 0); scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 2048 : 4096, LOW ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 20, bottom: -20, near: 20, far: 140 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.045; sun.shadow.radius = 2.0;
const rim = new T.DirectionalLight(0xbcd4f0, 0.35); rim.position.set(70, 18, -55); scene.add(rim);

/* ---------- Boden: Gras, Rollwege, Vorfeld aus Betonplatten ---------- */
const APRON = { x0: -70, x1: 150, z0: -160, z1: 150 };
(function () {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Gras und Rollwege als grosse, grobe Textur */
  const N = 1024, S = 3400, cg = document.createElement('canvas'); cg.width = cg.height = N; const q = cg.getContext('2d');
  q.fillStyle = '#5f6d4e'; q.fillRect(0, 0, N, N);
  for (let i = 0; i < 26000; i++) { const g = rnd(); q.fillStyle = g < 0.5 ? 'rgba(84,98,64,.18)' : 'rgba(140,150,110,.12)'; q.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 4, 2 + rnd() * 4); }
  const W2P = (x, z) => [(x + S / 2) / S * N, (z + S / 2) / S * N];
  const rect = (x0, x1, z0, z1, col) => { const a = W2P(x0, z0), b = W2P(x1, z1); q.fillStyle = col; q.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
  rect(APRON.x0 - 30, APRON.x1 + 20, APRON.z0 - 120, APRON.z1 + 160, '#7f8387');      // weitere Vorfeldflächen
  rect(160, 205, -1200, 1200, '#7d8186');                                               // Rollweg hinter dem Stand
  rect(420, 480, -1200, 1200, '#6f7378');                                               // Piste in der Ferne
  rect(-300, -100, -1200, 1200, '#7f8387');                                             // Vorfeld vor dem Dock
  const tg = new T.CanvasTexture(cg); tg.encoding = T.sRGBEncoding; tg.anisotropy = MAXANI;
  const gnd = new T.Mesh(new T.PlaneGeometry(S, S), new T.MeshStandardMaterial({ map: tg, roughness: 0.96, metalness: 0 }));
  gnd.rotation.x = -PI / 2; gnd.position.set(0, GY - 0.03, 0); gnd.receiveShadow = true; ENV.g.add(gnd);

  /* Betonplatten 5 m x 5 m mit Fugen, leicht fleckig; eine Kachel = 20 m */
  const M = 1024, cc = document.createElement('canvas'); cc.width = cc.height = M; const x = cc.getContext('2d');
  x.fillStyle = '#868a8e'; x.fillRect(0, 0, M, M);
  for (let i = 0; i < 16; i++) { const px = (i % 4) * M / 4, pz = Math.floor(i / 4) * M / 4, g = 128 + rnd() * 18 | 0; x.fillStyle = 'rgba(' + g + ',' + (g + 3) + ',' + (g + 6) + ',.55)'; x.fillRect(px, pz, M / 4, M / 4); }
  for (let i = 0; i < 14000; i++) { const g = 105 + rnd() * 70 | 0; x.fillStyle = 'rgba(' + g + ',' + (g + 2) + ',' + (g + 5) + ',' + (0.05 + rnd() * 0.12) + ')'; const s = 1 + rnd() * 4; x.fillRect(rnd() * M, rnd() * M, s, s); }
  for (let i = 0; i < 10; i++) { const cx = rnd() * M, cy = rnd() * M, r = 30 + rnd() * 110, gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, rnd() < 0.6 ? 'rgba(60,62,66,.10)' : 'rgba(190,192,196,.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
  x.strokeStyle = 'rgba(48,50,54,.80)'; x.lineWidth = 2.5;
  for (let k = 0; k <= 4; k++) { const v = k * M / 4 + (k === 4 ? -1.5 : 1.5); x.beginPath(); x.moveTo(v, 0); x.lineTo(v, M); x.moveTo(0, v); x.lineTo(M, v); x.stroke(); }
  const tc = new T.CanvasTexture(cc); tc.encoding = T.sRGBEncoding; tc.wrapS = tc.wrapT = T.RepeatWrapping; tc.anisotropy = MAXANI;
  const w = APRON.x1 - APRON.x0, d = APRON.z1 - APRON.z0; tc.repeat.set(w / 20, d / 20);
  const ap = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: tc, roughness: 0.92, metalness: 0 }));
  ap.rotation.x = -PI / 2; ap.position.set((APRON.x0 + APRON.x1) / 2, GY, (APRON.z0 + APRON.z1) / 2); ap.receiveShadow = true; ENV.g.add(ap);

  /* weicher Kontaktschatten unter Rumpf und Flügel */
  const c2 = document.createElement('canvas'); c2.width = c2.height = 256;
  const y = c2.getContext('2d'), gr = y.createRadialGradient(128, 128, 6, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.40)'); gr.addColorStop(0.55, 'rgba(0,0,0,.15)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  y.fillStyle = gr; y.fillRect(0, 0, 256, 256);
  const st = new T.CanvasTexture(c2), mS = new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  ENV.contact = [];
  [[15, 0, 36, 10], [14.5, 0, 12, 32]].forEach(r => { const m = new T.Mesh(new T.PlaneGeometry(r[2], r[3]), mS); m.rotation.x = -PI / 2; m.position.set(r[0], GY + 0.002, r[1]); m.renderOrder = -5; ENV.g.add(m); ENV.contact.push(m); });
})();

/* ---------- Standmarkierung (eine transparente Textur über dem Beton) ----------
   Gelb: Rollführungslinie mit Bogen vom Rollweg, Haltemarke am Bugrad mit Typ, Standnummer. Rot: Geräte-Sperrlinie.
   Weiss: Servicestrasse vor der Nase und Abstellflächen für Bodengeräte. */
const STAND = { name: 'B34', x0: -40, x1: 200, z0: -60, z1: 60, stopX: 4.02 };
(function () {
  const K = LOW ? 10 : 16, W = (STAND.x1 - STAND.x0) * K, H = (STAND.z1 - STAND.z0) * K;
  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const q = cvs.getContext('2d');
  const P = (x, z) => [(x - STAND.x0) * K, (STAND.z1 - z) * K];
  const YEL = '#e7b21a', RED = '#c8322c', WHT = '#eceeef';
  const poly = (pts, col, w, dash) => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.strokeStyle = col; q.lineWidth = w * K; q.setLineDash(dash ? dash.map(v => v * K) : []); q.stroke(); q.setLineDash([]); };
  q.lineCap = 'butt'; q.lineJoin = 'round';
  /* Rollführungslinie: vom Rollweg (x = 182) im Bogen auf die Mittellinie, gerade bis zur Haltemarke */
  const lead = [[STAND.stopX, 0]]; for (let a = 0; a <= 40; a++) { const t = a / 40 * PI / 2; lead.push([142 + 40 * Math.sin(t), -40 + 40 * Math.cos(t)]); }
  poly(lead, 'rgba(25,26,28,.30)', 0.40); poly(lead, YEL, 0.18);
  poly([[182, -60], [182, 60]], 'rgba(25,26,28,.30)', 0.40); poly([[182, -60], [182, 60]], YEL, 0.18);     // Mittellinie des Rollwegs, dunkel eingefasst
  /* Haltemarke quer zur Linie, mit Typenbezeichnung für den Piloten lesbar (Blick nach vorn = -x) */
  poly([[STAND.stopX, -1.6], [STAND.stopX, 1.6]], YEL, 0.25);
  const txt = (s, x, z, size, col, rot, bg) => {
    const r = P(x, z); q.save(); q.translate(r[0], r[1]); q.rotate(rot); q.font = '700 ' + size * K + 'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
    q.textAlign = 'center'; q.textBaseline = 'middle';
    if (bg) { const w = q.measureText(s).width + size * K * 0.5; q.fillStyle = bg; q.fillRect(-w / 2, -size * K * 0.62, w, size * K * 1.24); }
    q.fillStyle = col; q.fillText(s, 0, 0); q.restore();
  };
  txt('B737', STAND.stopX - 1.3, -2.6, 0.9, YEL, -PI / 2);
  txt(STAND.name, 58, 0, 4.2, YEL, -PI / 2, '#22262a');                       // Standnummer auf der Führungslinie, vom Cockpit lesbar
  /* Geräte-Sperrlinie (rot) um die Flugzeugfläche, Servicestrasse vor der Nase */
  poly([[-5, -18], [36, -18], [36, 18], [-5, 18], [-5, -18]], RED, 0.15);
  poly([[-9, -60], [-9, 60]], WHT, 0.15); poly([[-19, -60], [-19, 60]], WHT, 0.15); poly([[-14, -60], [-14, 60]], WHT, 0.12, [3, 3]);
  /* Abstellflächen für Bodengeräte, weiss umrandet mit Schrägschraffur */
  [[10, 28, 24, 34], [28, 44, 24, 34], [10, 28, -34, -24]].forEach(b => {
    poly([[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]], [b[0], b[2]]], WHT, 0.12);
  });
  txt('GSE', 19, 29, 1.6, WHT, 0); txt('GSE', 36, 29, 1.6, WHT, 0); txt('GSE', 19, -29, 1.6, WHT, PI);
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const m = new T.Mesh(new T.PlaneGeometry(STAND.x1 - STAND.x0, STAND.z1 - STAND.z0), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.75, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.x = -PI / 2; m.position.set((STAND.x0 + STAND.x1) / 2, GY + 0.004, (STAND.z0 + STAND.z1) / 2); m.receiveShadow = true; m.renderOrder = -4; ENV.g.add(m);
})();

/* ---------- Bauten in gedämpften Farben ---------- */
(function () {
  /* Fassadentextur: Glasbänder und helle Brüstungen */
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 256; const f = fc.getContext('2d');
  f.fillStyle = '#b4babf'; f.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) { f.fillStyle = '#4d5b68'; f.fillRect(0, r * 64 + 14, 256, 40); f.fillStyle = 'rgba(160,190,215,.25)'; f.fillRect(0, r * 64 + 14, 256, 10); for (let k = 0; k < 8; k++) { f.fillStyle = '#9aa3ab'; f.fillRect(k * 32, r * 64 + 14, 2, 40); } }
  const ft = new T.CanvasTexture(fc); ft.encoding = T.sRGBEncoding; ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.anisotropy = 4;
  const mF = new T.MeshStandardMaterial({ map: ft, roughness: 0.55, metalness: 0.1 }), mR = new T.MeshStandardMaterial({ color: lin(0xb7bcc1), roughness: 0.8 });
  const block = (x0, x1, z0, z1, h, rep) => {
    const g = new T.BoxGeometry(x1 - x0, h, z1 - z0); g.translate((x0 + x1) / 2, GY + h / 2, (z0 + z1) / 2);
    const uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const hz = Math.abs(n.getX(i)) > 0.5 ? (z1 - z0) : (x1 - x0); uv.setXY(i, uv.getX(i) * hz / (rep || 16), uv.getY(i) * h / 16); }
    return g;
  };
  /* Dock vor der Nase, quer zur Flugzeugachse, mit angedockten Fluggastbrücken */
  const dock = [block(-292, -266, -260, 230, 17)], roof = [box(30, 1.2, 494, -279, GY + 17.6, -15)];
  const brM = new T.MeshStandardMaterial({ color: lin(0xa9b0b6), roughness: 0.6, metalness: 0.2 });
  const br = [];
  [-200, -120, 70, 150].forEach(z => { br.push(box(26, 3.4, 4, -253, GY + 6.0, z)); br.push(box(5, 4, 5, -238, GY + 6.0, z)); br.push(cyl(0.5, 0.5, 4.5, 'y', -238, GY + 2.2, z, 8)); });
  ENV.g.add(new T.Mesh(merge(dock), mF), new T.Mesh(merge(roof), mR), new T.Mesh(merge(br), brM));
  /* Tower: schlanker Schaft, breite Kanzel mit Glasband, Antennen */
  const TWX = -150, TWZ = -470, tw = [cyl(3.6, 4.2, 40, 'y', TWX, GY + 20, TWZ, 20), cyl(8.5, 7.2, 3.0, 'y', TWX, GY + 41.5, TWZ, 24), cyl(7.6, 7.6, 1.0, 'y', TWX, GY + 47.6, TWZ, 24), cyl(9.0, 9.0, 0.8, 'y', TWX, GY + 48.5, TWZ, 24), cyl(0.25, 0.25, 9, 'y', TWX, GY + 53, TWZ, 6)];
  const twG = new T.MeshStandardMaterial({ color: lin(0x3e4c58), roughness: 0.2, metalness: 0.5 });
  ENV.g.add(new T.Mesh(merge(tw), mR), new T.Mesh(cyl(8.2, 8.2, 3.6, 'y', TWX, GY + 45.3, TWZ, 24, true), twG));
  /* Hangars in der Ferne (Bogendach), ein Parkhaus, Bürobauten */
  const hg = [];
  [[300, 380, 180, 260, 26], [390, 470, 180, 260, 26]].forEach(b => { hg.push(block(b[0], b[1], b[2], b[3], b[4] - 6, 40)); hg.push(place(new T.CylinderGeometry(40, 40, b[3] - b[2], 24, 1, false, -0.55, 1.1), (b[0] + b[1]) / 2, GY + b[4] - 6 - 40 * Math.cos(0.55), (b[2] + b[3]) / 2, { rx: PI / 2 })); });
  hg.push(block(-320, -240, 120, 220, 22, 20), block(-360, -300, -40, 40, 14, 20), block(-420, -330, 260, 330, 30, 20));
  ENV.g.add(new T.Mesh(merge(hg), new T.MeshStandardMaterial({ color: lin(0xc3c8cc), roughness: 0.75 })));
})();

/* ---------- Bewaldete Hügel rundum und die Alpen im Süden ---------- */
(function () {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Hügelkranz: Ring mit sanft wechselnder Höhe, dunkles Waldgrün, wird vom Dunst aufgehellt */
  const NA = 220, R = 1350, hills = [], ph = [rnd() * 6, rnd() * 6, rnd() * 6];
  const hh = a => Math.max(0, 22 + 26 * Math.sin(a * 3 + ph[0]) + 14 * Math.sin(a * 7 + ph[1]) + 8 * Math.sin(a * 17 + ph[2]));
  const pos = [], col = [], idx = [], cF = lin(0x3c4a35), cT = lin(0x52603f);
  for (let i = 0; i <= NA; i++) {
    const a = i / NA * TAU, h = hh(a), r2 = R + 120 * Math.sin(a * 2.3 + 1);
    pos.push(Math.cos(a) * r2, GY - 1, Math.sin(a) * r2, Math.cos(a) * (r2 + 60), GY + h, Math.sin(a) * (r2 + 60));
    col.push(cF.r, cF.g, cF.b, cT.r, cT.g, cT.b);
    if (i < NA) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  hills.push(g);
  ENV.g.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  /* Alpenkette: zackige Silhouette weit hinten, unten im Dunst, oben verschneit; nicht vom Nebel erfasst, sondern selbst dunstig gefärbt */
  const NB = 520, RA = 1900, a0 = -1.95, a1 = 0.55, P2 = [], C2 = [], I2 = [];
  const cHaze = lin(HORIZON), cRock = lin(0x7d90a6), cSnow = lin(0xeef3f8);
  const peaks = []; for (let i = 0; i < 70; i++) peaks.push([a0 + rnd() * (a1 - a0), 16 + rnd() * 36, 0.03 + rnd() * 0.07]);
  const ah = a => { let h = 9 + 5 * Math.sin(a * 23) + 3 * Math.sin(a * 61 + 1); peaks.forEach(p => { const d = Math.abs(a - p[0]) / p[2]; h = Math.max(h, p[1] * Math.max(0, 1 - Math.pow(d, 0.8)) * (0.9 + 0.1 * Math.sin(a * 420))); }); const e = Math.min(sstep(a0, a0 + 0.25, a), 1 - sstep(a1 - 0.25, a1, a)); return h * e; };
  for (let i = 0; i <= NB; i++) {
    const a = lerp(a0, a1, i / NB), h = ah(a), x = Math.cos(a) * RA, z = Math.sin(a) * RA, sn = sstep(24, 44, h);
    P2.push(x, GY + 14, z, x, GY + 14 + h, z);
    const top = cRock.clone().lerp(cSnow, sn).lerp(cHaze, 0.5);
    C2.push(cHaze.r, cHaze.g, cHaze.b, top.r, top.g, top.b);
    if (i < NB) { const k = i * 2; I2.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); g2.setAttribute('color', new T.Float32BufferAttribute(C2, 3)); g2.setIndex(I2);
  const mA = new T.Mesh(g2, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false, depthWrite: false }));
  mA.renderOrder = -9; mA.frustumCulled = false; ENV.g.add(mA);
})();

/* ---------- Bodengeräte am Stand: Keile, Pylonen, Bodenstromgerät ---------- */
(function () {
  const mCone = new T.MeshStandardMaterial({ color: lin(0xf2601c), roughness: 0.6 }), mBand = new T.MeshStandardMaterial({ color: lin(0xf2f2f0), roughness: 0.5 }), mBase = new T.MeshStandardMaterial({ color: lin(0x1d1f22), roughness: 0.9 });
  const cones = [], bands = [], bases = [];
  [[20.1, 15.4], [20.1, -15.4], [10.6, 4.83], [10.6, -4.83], [31.8, 0], [-1.6, 0]].forEach(p => {
    cones.push(cyl(0.035, 0.17, 0.72, 'y', p[0], GY + 0.40, p[1], 16)); bands.push(cyl(0.085, 0.115, 0.12, 'y', p[0], GY + 0.47, p[1], 16, true));
    bases.push(box(0.42, 0.04, 0.42, p[0], GY + 0.02, p[1]));
  });
  ENV.gse.add(new T.Mesh(merge(cones), mCone), new T.Mesh(merge(bands), mBand), new T.Mesh(merge(bases), mBase));
  /* Radkeile vor und hinter den Rädern (gelb) */
  const ch = [], mCh = new T.MeshStandardMaterial({ color: lin(0xd9a81c), roughness: 0.7 });
  [[4.02, 0.75]].forEach(p => { [-0.62, 0.62].forEach(dx => ch.push(box(0.22, 0.16, 0.95, p[0] + dx, GY + 0.08, 0))); });
  [2.615, -2.615].forEach(z => [-0.6, 0.6].forEach(dx => ch.push(box(0.26, 0.2, 1.25, 15.40 + dx, GY + 0.10, z))));
  ENV.gse.add(new T.Mesh(merge(ch), mCh));
  ENV.gse.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  /* Bodenstromgerät rechts vor dem Bug mit Kabel zur Steckdose unter dem Bug (nur bei Bodenstrom) */
  const mG = new T.MeshStandardMaterial({ color: lin(0xd8dcdf), roughness: 0.55 }), mD = new T.MeshStandardMaterial({ color: lin(0x2a2e33), roughness: 0.7 });
  ENV.gpu.add(new T.Mesh(merge([rbox(2.6, 1.3, 1.4, 0.08, 1.2, GY + 0.95, -4.6), box(2.5, 0.12, 1.3, 1.2, GY + 0.26, -4.6)]), mG));
  ENV.gpu.add(new T.Mesh(merge([cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -5.28, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -5.28, 12)]), mD));
  const cab = new T.CatmullRomCurve3([V(1.4, GY + 1.0, -3.88), V(2.0, GY + 0.06, -3.0), V(2.6, GY + 0.06, -1.5), V(3.0, -1.72, -0.85)]);
  ENV.gpu.add(new T.Mesh(new T.TubeGeometry(cab, 40, 0.035, 6, false), mD));
  ENV.gpu.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  ENV.gpu.visible = false;
})();

/* ---------- Wolkendecke tief unter dem Flugzeug (nur im Flug) ---------- */
const CLOUDS = (function () {
  let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const N = LOW ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d');
  q.fillStyle = '#a9bccd'; q.fillRect(0, 0, N, N);
  /* weiche Ballen, über die Kanten gespiegelt, damit sich die Textur nahtlos wiederholt */
  const puff = (x, y, r, a, col) => {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const cx = x + dx * N, cy = y + dy * N; if (cx + r < 0 || cx - r > N || cy + r < 0 || cy - r > N) continue;
      const g = q.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(0.55, 'rgba(' + col + ',' + a * 0.55 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
      q.fillStyle = g; q.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    }
  };
  for (let i = 0; i < 70; i++) puff(rnd() * N, rnd() * N, N * (0.02 + rnd() * 0.05), 0.22, '96,116,140');
  for (let i = 0; i < 300; i++) { const x = rnd() * N, y = rnd() * N, r = N * (0.025 + rnd() * 0.07); puff(x + r * 0.18, y + r * 0.22, r, 0.18, '110,128,150'); puff(x, y, r, 0.5 + rnd() * 0.35, '255,255,255'); }
  const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(9, 9); tex.anisotropy = MAXANI;
  const m = new T.Mesh(new T.PlaneGeometry(4600, 4600), new T.MeshBasicMaterial({ map: tex, depthWrite: false }));
  m.rotation.x = -PI / 2; m.position.set(14, -330, 0); m.renderOrder = -8; m.frustumCulled = false; m.visible = false; scene.add(m);
  return { m, tex };
})();
/* Boden oder Flug: Flughafen und Bodengeräte aus, Wolkendecke ein, Dunst weiter weg */
function setAir(on) {
  ENV.g.visible = !on; CLOUDS.m.visible = !!on;
  scene.fog.near = on ? 320 : 160; scene.fog.far = on ? 2300 : 2600;
}
/* ====================== RUMPFHAUT: LACK UND AUSSCHNITTE ====================== */
const ANIM = { slats: [], flaps: [], tabs: [], ail: [], spoil: [], elev: [], rud: [], ths: [], gearM: [], gearN: null, mDoors: [], nDoorsF: [], doors: [], cargo: [], radome: null, rat: null, apuFlap: null, steer: null, wheels: [] };
/* Lackierung ATPLReady: weisser Rumpf, Schriftzug ATPL dunkelblau + Ready hellblau, Leitwerk fast schwarzblau mit weissem Ring und AR-Monogramm */
const LIV = { navy: '#081446', sky: '#0868e2', tail: '#0b1a47', night: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Lackierung «Horizont» (ATPLReady): nachtblauer Rumpfboden, darüber ein signalblaues Band, das hinter dem Flügel breiter wird,
   ansteigt und parallel zur Vorderkante der Seitenflosse über den Rücken ins Leitwerk läuft. HZ = Oberkante des dunklen Bodens */
const HZ = pchip([[2.0, -1.50], [3.2, -1.36], [5.0, -1.22], [8.0, -1.10], [12.0, -1.03], [16.5, -1.0], [19.5, -0.92], [21.3, -0.55], [22.14, -0.05], [22.88, 0.75], [23.6, 1.7], [24.1, 2.4], [31, 2.6]]);
const HZW = x => 0.08 + 0.34 * sstep(12.5, 23.0, x), NAVYH = 0x34508f, TAILH = 0x0b1424;
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
const FONT_D = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
/* Türen: Mitte x, Breite, Unter- und Oberkante. Vorn und hinten links die Einstiegstüren (rechts gegenüber die Servicetüren),
   dazwischen je Seite ein Notausstieg über dem Flügel (737-200: einer je Seite) */
/* Stoss Radom/Rumpf am vorderen Druckschott (Boeing BS 178, Spitze BS 130 -> 1,22 m) */
const XRAD = 1.22;
const DOORS = [{ n: 1, x: 5.03, w: 0.86, y0: FLOOR, y1: FLOOR + 1.83 }, { n: 2, x: 13.30, w: 0.51, y0: FLOOR + 0.50, y1: FLOOR + 1.47 }, { n: 3, x: 23.25, w: 0.76, y0: FLOOR, y1: FLOOR + 1.83 }];
const doorName = (d, side) => d.n === 2 ? 'Overwing emergency exit' + (side > 0 ? ' links' : ' rechts') : (d.n === 1 ? 'Forward ' : 'Aft ') + (side > 0 ? 'Entry door (left)' : 'Service door (right)');
const CARGO = [{ x0: 8.55, x1: 9.85, y0: -1.74, y1: -0.56, nm: 'Forward cargo door' }, { x0: 19.95, x1: 21.17, y0: -1.50, y1: -0.52, nm: 'Aft cargo door' }];
const WIN = { y0: 0.39, y1: 0.73, w: 0.25 }, WINX = [];
for (let xx = 5.68; xx <= 22.6; xx += 0.508) if (!DOORS.some(d => Math.abs(xx - d.x) < d.w / 2 + 0.18)) WINX.push(xx);
/* Cockpitfenster der linken Seite als Eckpunkte: {x, y} auf der Rumpfseite, {x, z} auf dem Rücken.
   Boeing 737-200: je Seite Frontscheibe (Nr. 1), Schiebefenster (Nr. 2), hinteres Seitenfenster (Nr. 3, hinten rund). Die kleinen
   «Augenbrauen»-Fenster im Dach sind weggelassen (viele Betreiber liessen sie verschliessen; auf Wunsch entfernt).
   Runde 5 nach Boeing D6-58325-6 S. 31: Stationen x aus Draufsicht und Seitenansicht, Höhen y aus der Vorderansicht (Frontscheibe unten
   fast waagrecht 0,48 bis 0,46, oben 0,87 bis 0,81); gegen NASA-515-Foto geprüft */
const CWIN = [
  [{ x: 1.534, z: 0.05 }, { x: 1.985, y: 0.459 }, { x: 2.245, y: 0.811 }, { x: 1.88, z: 0.05 }],
  [{ x: 2.065, y: 0.455 }, { x: 2.49, y: 0.355 }, { x: 2.655, y: 0.80 }, { x: 2.32, y: 0.811 }],
  [{ x: 2.575, y: 0.35 }, { x: 3.15, y: 0.555 }, { x: 3.195, y: 0.572 }, { x: 3.225, y: 0.60 }, { x: 3.237, y: 0.65 }, { x: 3.237, y: 0.735 },
   { x: 3.222, y: 0.775 }, { x: 3.19, y: 0.798 }, { x: 3.145, y: 0.804 }, { x: 2.74, y: 0.806 }]
];
const cwPt = (p, side) => p.z != null ? V(p.x, yOfZ(p.x, p.z, true), p.z * side) : V(p.x, p.y, halfW(p.x, p.y) * side);
/* Station x, an der die Haut durch den Punkt (y, z) läuft (die Nase wird nach hinten breiter) */
const xOfYZ = (y, z) => { let a = 0.3, b = 5.0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (halfW(m, y) >= Math.abs(z)) b = m; else a = m; } return b; };
/* Kante als Punktfolge auf der Haut: zwischen zwei Seitenpunkten in der Seitenansicht gerade, zwischen zwei Rückenpunkten
   in der Draufsicht, sonst (Ober- und Unterkante der Frontscheibe) in der Frontansicht gerade */
function cwEdge(a, b, side, n) {
  const A = cwPt(a, side), B = cwPt(b, side), R = [];
  for (let k = 0; k < n; k++) {
    const f = k / n;
    if (a.y != null && b.y != null) { const x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f); R.push(V(x, y, halfW(x, y) * side)); }
    else if (a.z != null && b.z != null) { const x = lerp(a.x, b.x, f), z = lerp(a.z, b.z, f); R.push(V(x, yOfZ(x, z, true), z * side)); }
    else { const y = lerp(A.y, B.y, f), z = lerp(A.z, B.z, f); R.push(V(xOfYZ(y, z), y, z)); }
  }
  return R;
}
/* Fensterebene (Schwerpunkt und Aussennormale der Eckpunkte) */
function cwPlane(W, side) {
  const P = W.map(p => cwPt(p, side)), c0 = P.reduce((m, p) => m.add(p), V(0, 0, 0)).multiplyScalar(1 / P.length);
  const nr = V(0, 0, 0); P.forEach((p, i) => nr.add(p.clone().sub(c0).cross(P[(i + 1) % P.length].clone().sub(c0)))); nr.normalize();
  if (nr.y * (c0.y - 0) + nr.z * c0.z < 0) nr.negate();
  return { P, c0, nr };
}
/* Fensterumriss, in der Fensterebene um d nach aussen versetzt (Gehrung an den Ecken); n Punkte je Kante */
function cwRing(W, side, d, n) {
  const { c0, nr } = cwPlane(W, side), P0 = cwPt(W[0], side), P1 = cwPt(W[1], side);
  const u = P1.clone().sub(P0); u.addScaledVector(nr, -u.dot(nr)).normalize(); const v = nr.clone().cross(u);
  const D = []; W.forEach((a, i) => D.push(...cwEdge(a, W[(i + 1) % W.length], side, n)));
  const Q = D.map(p => { const r = p.clone().sub(c0); return [r.dot(u), r.dot(v), r.dot(nr)]; });
  let a2 = 0; Q.forEach((q, i) => { const r = Q[(i + 1) % Q.length]; a2 += q[0] * r[1] - r[0] * q[1]; }); const sg = a2 > 0 ? 1 : -1;
  return Q.map((q, i) => {
    const a = Q[(i + Q.length - 1) % Q.length], b = Q[(i + 1) % Q.length], l1 = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1e-9, l2 = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1e-9;
    const n1 = [sg * (q[1] - a[1]) / l1, -sg * (q[0] - a[0]) / l1], n2 = [sg * (b[1] - q[1]) / l2, -sg * (b[0] - q[0]) / l2];
    const m = [n1[0] + n2[0], n1[1] + n2[1]], lm = Math.hypot(m[0], m[1]) || 1e-9, k = d / Math.max(0.25, (m[0] * n1[0] + m[1] * n1[1]) / lm);
    return c0.clone().addScaledVector(u, q[0] + m[0] / lm * k).addScaledVector(v, q[1] + m[1] / lm * k).addScaledVector(nr, q[2]);
  });
}
const NLG_BAY = { x0: 2.80, x1: 4.60, xm: 3.85, hz: 0.30 }, MLG_BAY = { x0: 14.80, x1: 16.00, yTop: -1.10 }   // Ausschnitt bleibt unter der Verkleidung (deren Oberkante liegt hier bei -1,03);

const SKIN = (function () {
  const TW = LOW ? 2048 : 4096, TH = TW / 2, K = TW / 4096;
  const mk = col => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, TW, TH); return q; };
  const C = mk(LIV.white), A = mk('#fff'), G = mk('#000');
  const PX = x => x / LEN * TW, PY = t => (1 - (t + PI / 2) / TAU) * TH;
  const path = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); };
  const xy = (x, y, side) => [PX(x), PY(tOf(x, y, side))];
  const fill = (q, pts, col) => { path(q, pts); q.fillStyle = col; q.fill(); };
  const stroke = (q, pts, col, w) => { path(q, pts); q.strokeStyle = col; q.lineWidth = w * K; q.lineJoin = 'round'; q.stroke(); };
  /* Rechteck mit runden Ecken in (x, y) auf einer Rumpfseite */
  function rr(x0, x1, y0, y1, r, side) {
    const P = [], n = 5, arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + PI / 2 * i / n; P.push(xy(cx + r * Math.cos(a), cy + r * Math.sin(a), side)); } };
    arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, PI / 2); arc(x0 + r, y0 + r, PI); arc(x1 - r, y0 + r, 3 * PI / 2); return P;
  }
  /* Rechteck auf der Rumpfunterseite, symmetrisch oder seitlich versetzt (z0..z1) */
  /* Rechteck auf der Rumpfunterseite zwischen den seitlichen Abständen za > zb; über die Mittellinie hinweg entstehen zwei Hälften (Naht der Textur) */
  const under = (x0, x1, za, zb) => {
    const half = (a, b, right) => { const tt = (x, z) => { const t = tOfZ(x, z, false); return right ? PI - t : t; }, P = []; stepsBy(x0, x1, 0.15).forEach(x => P.push([PX(x), PY(tt(x, a))])); stepsBy(x1, x0, 0.15).forEach(x => P.push([PX(x), PY(tt(x, b))])); return P; };
    const R = []; if (za > 0) R.push(half(za, Math.max(0, zb), false)); if (zb < 0) R.push(half(Math.max(0, -za), -zb, true)); return R;
  };
  const cwPoly = (W, side, d) => cwRing(W, side, d, 12).map(q => [PX(q.x), PY(tOfP(q.x, q.y, q.z))]);

  /* 1 Lackierung: Rumpf ganz weiss, ohne Zierstreifen; Farbe trägt nur das Leitwerk */
  /* 1 Lackierung «Horizont»: Band, dann der dunkle Boden (beide Seiten) */
  SIDES.forEach(side => { const xs = stepsBy(2.0, FLEN + 0.3, 0.1), P = xs.map(x => xy(x, HZ(x) + HZW(x), side)); xs.slice().reverse().forEach(x => P.push(xy(x, HZ(x) - 0.06, side))); fill(C, P, LIV.sky); });
  SIDES.forEach(side => { const xs = stepsBy(2.0, FLEN + 0.3, 0.1), P = xs.map(x => xy(x, HZ(x), side)), yb = side > 0 ? TH + 2 : -2; P.push([PX(FLEN + 0.3), yb], [PX(2.0), yb]); fill(C, P, LIV.night); });
  /* 2 Blechstösse */
  C.fillStyle = 'rgba(96,108,122,.30)';
  [6.0, 9.0, 11.8, 16.6, 19.6, 22.0, 24.3, 26.4].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  [0.42, 1.02, -0.5, -1.05].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(5.4), PY(q) - K * 0.7, PX(24.4) - PX(5.4), 1.4 * K)));
  /* 3 Türen, Frachttüren, Klappen */
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2;
      stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.09, side), '#7b8591', 3);
      if (d.n === 2) { fill(C, rr(d.x - 0.11, d.x + 0.11, WIN.y0, WIN.y1, 0.07, side), "#16202b"); fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000'); stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.09, side), '#7b8591', 3); return; }
      fill(C, rr(d.x - 0.11, d.x + 0.11, d.y0 + 1.02, d.y0 + 1.30, 0.05, side), '#b9c0c7'); fill(C, rr(d.x - 0.09, d.x + 0.09, d.y0 + 1.04, d.y0 + 1.28, 0.04, side), '#16202b');
      fill(C, rr(x0 + 0.09, x0 + 0.29, d.y0 + 0.70, d.y0 + 0.79, 0.02, side), '#69747f');
      stroke(C, rr(x0 - 0.06, x1 + 0.06, d.y1 + 0.05, d.y1 + 0.065, 0.005, side), '#8f99a3', 2);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000');
    });
    WINX.forEach(xx => {
      fill(C, rr(xx - WIN.w / 2 - 0.022, xx + WIN.w / 2 + 0.022, WIN.y0 - 0.022, WIN.y1 + 0.022, 0.09, side), '#aeb6be');
      const h = rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.075, side); fill(A, h, '#000'); fill(G, h, '#fff');
    });
    /* Cockpitfenster: schmaler dunkler Rahmen mit Dichtung, feine Blechfuge aussen herum */
    CWIN.forEach(W => { stroke(C, cwPoly(W, side, 0.060), '#aeb6be', 1.2); fill(C, cwPoly(W, side, 0.042), '#d3d7da'); stroke(C, cwPoly(W, side, 0.042), '#9aa3ab', 1.6); C.setLineDash([1.3 * K, 3.2 * K]); stroke(C, cwPoly(W, side, 0.029), '#959ca3', 1.2); C.setLineDash([]); fill(C, cwPoly(W, side, 0.013), '#58544e'); fill(A, cwPoly(W, side, 0.008), '#000'); fill(G, cwPoly(W, side, 0.016), '#fff'); });
  });
  /* Mittelpfosten zwischen den Frontscheiben: hell wie die Rahmen (Fotos NASA 515, Aviogenex), rund 0,10 m breit */
  (function () { const P = [], xs = stepsBy(CWIN[0][0].x - 0.045, CWIN[0][3].x + 0.05, 0.04), at = (x, z) => [PX(x), PY(tOfP(x, yOfZ(x, Math.abs(z), true), z))]; xs.forEach(x => P.push(at(x, 0.03))); xs.slice().reverse().forEach(x => P.push(at(x, -0.03))); fill(C, P, '#d3d7da'); })();
  CARGO.forEach(d => { stroke(C, rr(d.x0 - 0.012, d.x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.07, -1), '#7b8591', 3); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.06, -1), '#000'); fill(C, rr(d.x1 + 0.12, d.x1 + 0.34, d.y0 + 0.2, d.y0 + 0.42, 0.02, -1), '#16224a'); stroke(C, rr(d.x1 + 0.12, d.x1 + 0.34, d.y0 + 0.2, d.y0 + 0.42, 0.02, -1), '#3a4873', 2); });
  /* Bugfahrwerksschacht (offen), Hauptfahrwerksschacht (unter der Verkleidung), Wartungsklappen */
  const nb = NLG_BAY;
  under(nb.x0, nb.x1, nb.hz, -nb.hz).forEach(P => fill(A, P, '#000'));
  SIDES.forEach(side => { const P = []; [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach((x, i) => { const a = xy(x, MLG_BAY.yTop, side), b = [PX(x), PY(side > 0 ? -PI / 2 : 3 * PI / 2)]; if (i) P.push(b, a); else P.push(a, b); }); fill(A, P, '#000'); });
  [[1.55, 1.8, 0.14, -0.14], [5.0, 5.5, 0.26, -0.26], [22.6, 23.1, 0.45, 0.1], [23.8, 24.3, -0.1, -0.45], [nb.x0, nb.xm, nb.hz, -nb.hz]].forEach(q => under(q[0], q[1], q[2], q[3]).forEach(P => stroke(C, P, '#8a949e', 2.5)));
  /* Ausschnitt der Trimmflosse am Heck */
  SIDES.forEach(side => { const p = rr(25.3, 28.9, 0.25, 0.88, 0.25, side); fill(C, p, '#16224a'); stroke(C, p, '#3a4873', 2.5); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas), gTex = new T.CanvasTexture(G.canvas); aTex.anisotropy = gTex.anisotropy = 4;
  return { tex, aTex, gTex };
})();

/* Schriftzug „ATPLReady“ als eigene Folie auf der Haut, schärfer als die Rumpftextur. Er wird eben in (x, y) gezeichnet und über die Höhe y
   auf die Haut gelegt, damit er von der Seite unverzerrt erscheint. Lage: über den Fenstern hinter der vorderen Tür. */
const TITLE = (function () {
  const capH = 0.50, yB = 0.99, x0 = 6.0, k = LOW ? 170 : 320, fs = capH / 0.70 * k;      // Versalhöhe und Grundlinie in m, Pixel je m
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
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [12.5, 2.1, 0.5],
  text: 'The fuselage is an aluminium alloy semi-monocoque: a thin skin carried by frames and stringers. The cross-section comes from the Boeing 707 and 727 and allows six seats abreast; to this day it is the cross-section of every 737. The -200 is stretched by 1.93 m compared with the first 737-100. The pressure cabin runs from the forward pressure bulkhead behind the radome to the pressure dome behind the aft door. In the model, windows, doors and the nose gear well are real openings; inside is the cabin lining.',
  facts: [['Overall length', '30.53 m'], ['Cross-section', '3.76 m wide, approx. 4.01 m high'], ['Cabin width', '3.53 m'], ['Differential pressure', 'at most approx. 0.52 bar (7.5 psi)'], ['Material', 'Aluminium alloys (2024, 7075)'], ['First flight -200', '8. August 1967']],
  parts: ['Outer skin', 'Window panes', 'Cockpit windows', 'Windshield wipers', 'Inner lining', 'Tail cone']
});
(function () {
  const xs = uniq([].concat(stepsBy(XRAD, 5.6, 0.09), stepsBy(5.6, 20.4, 0.6), stepsBy(20.4, FLEN, 0.22)));
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { uv: skinUV, seam: true });
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xffffff, { metal: 0.1, rough: 0.75, side: T.BackSide, vc: true });
  /* Innenseite: Grundierung; wo sie durch Fensterausschnitte der Verkleidung sichtbar wird, in Verkleidungsfarbe */
  (function () { const P = g.attributes.position, n = P.count, a = new Float32Array(n * 3), cP = lin(0x8f9c74), cC = lin(0x6f7b87), cK = lin(0xe4e2dc);
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), q = x < 3.3 ? (y > FLOOR + 0.3 ? cC : cP) : (x < 24.4 && y > FLOOR + 0.2 ? cK : cP); a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); })();
  [mO, mI].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  const skin = c.add(g, mO, null, 'Outer skin'); c.add(g, mI, null, 'Outer skin, inside with primer', { cast: false, recv: false });
  /* Schattenwurf mit Fensterausschnitten, damit Sonnenlicht durch die Scheiben fällt */
  skin.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: SKIN.aTex, alphaTest: 0.5 });
  /* Schriftzug: links von vorn nach hinten lesbar, rechts gespiegelt angeordnet (von aussen ebenfalls lesbar) */
  (function () {
    const xs = stepsBy(TITLE.x0, TITLE.x1, 0.08), xm = (TITLE.x0 + TITLE.x1) / 2, m = c.m(0xffffff, { map: TITLE.tex, metal: 0, rough: 0.8, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, TITLE.yL, side), tOf(xm, TITLE.yT, side), 28);
      const g = gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.002), { flip: side < 0, uv: (xx, t) => { const u = (xx - TITLE.x0) / (TITLE.x1 - TITLE.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - TITLE.yL) / (TITLE.yT - TITLE.yL)]; } });
      c.add(g, m, null, 'ATPLReady lettering', { cast: false });
    });
  })();
  /* Scheiben: von aussen dunkel spiegelnd, von innen fast klar */
  const gg = gridGeo(uniq(stepsBy(5.4, 6.2, 0.1).concat(stepsBy(6.2, 22.8, 0.5))), TS, (xx, t) => fpt(xx, t, -0.012), { uv: skinUV });
  const mG1 = c.m(0x0a141e, { metal: 0.9, rough: 0.05, op: 0.84, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
  [mG1, mG2].forEach(m => { m.alphaMap = SKIN.gTex; m.alphaTest = 0.5; m.envMapIntensity = 1.0; });
  /* Cockpitscheiben: je Fenster eine eigene Fläche (Fächer vom Mittelpunkt zum Rand, der unter dem Rahmen liegt).
     Alle Normalen zeigen aus der Fensterebene, damit die Scheiben wie flache Platten spiegeln und nicht wie gewölbte Blasen. */
  (function () {
    const pos = [], nor = [], idx = [], F = 8;
    SIDES.forEach(side => CWIN.forEach(W => {
      const nr = cwPlane(W, side).nr, R = cwRing(W, side, 0.022, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), n = R.length, base = pos.length / 3;
      const cx = R.reduce((m, r) => m + r[0], 0) / n, ct = R.reduce((m, r) => m + r[1], 0) / n;
      for (let k = 0; k <= F; k++) for (let i = 0; i < n; i++) { const f = k / F, p = fpt(lerp(cx, R[i][0], f), lerp(ct, R[i][1], f), -0.012); pos.push(p[0], p[1], p[2]); nor.push(nr.x, nr.y, nr.z); }
      const P = i => V(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]), c0 = P(base), o = P(base + F * n).sub(c0).cross(P(base + F * n + 1).sub(c0)).dot(nr) > 0;
      for (let k = 0; k < F; k++) for (let i = 0; i < n; i++) {
        const a = base + k * n + i, b = base + k * n + (i + 1) % n, cc = base + (k + 1) * n + i, d = base + (k + 1) * n + (i + 1) % n;
        if (o) idx.push(a, cc, d, a, d, b); else idx.push(a, d, cc, a, b, d);
      }
    }));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m1 = c.m(0x1d2c3a, { metal: 0.75, rough: 0.06, op: 0.74, side: T.FrontSide }), m2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
    [m1, m2].forEach(m => { m.envMapIntensity = 1.0; });
    c.add(g, m1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(g, m2, null, 'Cockpit windows', { cast: false, recv: false });
  })();
  c.add(gg, mG1, null, 'Windows', { cast: false, recv: false }); c.add(gg, mG2, null, 'Windows', { cast: false, recv: false });
  /* Cockpitfensterrahmen als Geometrie, damit sie auch aus der Nähe scharf bleiben: schmale Dichtung um jede Scheibe, heller Mittelpfosten */
  (function () {
    const F = [];
    SIDES.forEach(side => CWIN.forEach(W => {
      const xt = d => cwRing(W, side, d, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), r0 = xt(0.004), r1 = xt(0.012); r0.push(r0[0]); r1.push(r1[0]);
      F.push(gridGeo(range(0, r0.length - 1, r0.length - 1), [0, 1], (i, f) => { const k = Math.round(i); return fpt(lerp(r0[k][0], r1[k][0], f), lerp(r0[k][1], r1[k][1], f), 0.0015); }));
    }));
    c.add(merge(F), c.m(0x3b3934, { metal: 0.05, rough: 0.62 }), null, 'Cockpit windows', { cast: false });
    const W = CWIN[0]; c.add(gridGeo(stepsBy(W[0].x - 0.03, W[3].x + 0.04, 0.02), [-1, 1], (x, u) => fpt(x, tOfZ(x, 0.028 * u, true), 0.0015)), c.m(0xc9ced2, { metal: 0.35, rough: 0.4 }), null, 'Cockpit windows', { cast: false });
  })();
  /* Scheibenwischer: je Frontscheibe ein Arm mit Wischblatt, in Ruhelage entlang der Unterkante, Drehpunkt aussen unten.
     Die Punkte werden auf die gewölbte Haut projiziert, damit nichts in der Haut verschwindet. */
  (function () {
    const WI = [], surf = (p, off) => fv3(p.x, tOfP(p.x, p.y, p.z), off);
    SIDES.forEach(side => {
      const W = CWIN[0], BC = cwPt(W[0], side), BO = cwPt(W[1], side), TC = cwPt(W[3], side), e = BO.clone().sub(BC);
      const w = TC.clone().sub(BC); w.addScaledVector(e, -w.dot(e) / e.lengthSq()).normalize();
      /* Ruhelage entlang der (in der Frontansicht geraden) Unterkante */
      const E = cwEdge(W[0], W[1], side, 40); E.push(BO);
      const at = (f, up) => { const k = clamp(f, 0, 1) * 40, i = Math.min(39, Math.floor(k)), p = E[i].clone().lerp(E[i + 1], k - i); if (f > 1) p.addScaledVector(e, f - 1); return p.addScaledVector(w, up); };
      WI.push(tube(range(0.14, 0.80, 10).map(f => surf(at(f, 0.030), 0.016)), 0.0042, { dens: 40, rs: 6, tension: 0 }));
      WI.push(tube(range(0.18, 0.76, 8).map(f => surf(at(f, 0.030), 0.025)), 0.0058, { dens: 40, rs: 6, tension: 0 }));
      const piv = surf(at(0.88, -0.032), 0.010);
      WI.push(tube([piv, surf(at(0.70, 0.004), 0.032), surf(at(0.50, 0.030), 0.032)], 0.0062, { dens: 40, rs: 6 }));
      WI.push(sph(0.016, piv.x, piv.y, piv.z, 1, 1, 1, 12, 8));
    });
    c.add(merge(WI), c.m(0x1e2226, { metal: 0.35, rough: 0.45 }), null, 'Windshield wipers', { cast: false });
  })();
  /* Innenverkleidung: Kabine hell, Cockpit graublau */
  const mL = c.m(0xdcdad3, { metal: 0, rough: 0.85, side: T.BackSide }), mLc = c.m(0x8793a0, { metal: 0, rough: 0.85, side: T.BackSide });
  [mL, mLc].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  c.add(gridGeo(uniq(stepsBy(3.3, 5.6, 0.12).concat(stepsBy(5.6, 20.4, 0.6), stepsBy(20.4, 24.4, 0.3))), TS, (xx, t) => fpt(xx, t, -0.10), { uv: skinUV }), mL, null, 'Cabin lining', { cast: false, recv: false });
  /* Cockpitverkleidung mit eigener, feiner Maske für die Fensterausschnitte (die Rumpfmaske ist hier zu grob und zeigt Treppenkanten) */
  const CKX0 = XRAD + 0.01, CKX1 = 3.3, ckUV = (xx, t) => [(xx - CKX0) / (CKX1 - CKX0), clamp(t / PI, 0, 1)];
  mLc.alphaMap = (function () {
    const W = LOW ? 768 : 1536, H = LOW ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.fillStyle = '#000';
    const poly = pts => { q.beginPath(); pts.forEach((p, i) => { const u = ckUV(p.x, tOfP(p.x, p.y, p.z)), X = u[0] * W, Y = (1 - u[1]) * H; if (i) q.lineTo(X, Y); else q.moveTo(X, Y); }); q.closePath(); q.fill(); };
    /* Die Verkleidung liegt 7 cm innen: Fensterrand zusätzlich von den Augpunkten beider Piloten und der Cockpitkamera auf die Verkleidung
       projizieren (Vereinigung), sonst verdeckt sie aus dem Sitz den oberen Teil der Scheiben */
    const EYES = [V(2.52, 0.75, 0.51), V(2.52, 0.75, -0.51), V(2.86, 0.80, -0.02)];
    const rho = P => { const s = sec(P.x), a = Math.abs(P.y - s.yc) / s.hh, b = Math.abs(P.z) / s.w, n = P.y >= s.yc ? s.nu : s.nl; return Math.pow(Math.pow(a, n) + Math.pow(b, n), 1 / n); };
    const onLining = (P, E) => {
      const u = E.clone().sub(P).normalize(); let lo = 0, hi = 0.8;
      for (let k = 0; k < 28; k++) { const s = (lo + hi) / 2, L = P.clone().addScaledVector(u, s), M = fv3(L.x, tOfP(L.x, L.y, L.z), -0.07); if (rho(L) > rho(M)) lo = s; else hi = s; }
      return P.clone().addScaledVector(u, (lo + hi) / 2);
    };
    SIDES.forEach(side => CWIN.forEach(Wn => { poly(cwRing(Wn, side, 0.022, 24)); const R = cwRing(Wn, side, 0.012, 24); EYES.forEach(E => poly(R.map(p => onLining(p, E)))); }));
    const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t;
  })();
  c.add(gridGeo(stepsBy(CKX0, CKX1, 0.05), TS, (xx, t) => fpt(xx, t, -0.07), { uv: ckUV }), mLc, null, 'Cockpit lining', { cast: false, recv: true });
  /* Heckabschluss mit Abgasöffnung der APU */
  const e = sec(FLEN);
  c.add(gridGeo([1, 0.62], TS, (r, t) => [FLEN - (1 - r) * 0.04, e.yc + e.hh * r * Math.sin(t), e.w * r * Math.cos(t)]), c.m(0x6b7077, { metal: 0.8, rough: 0.35 }), null, 'APU exhaust');
})();

c = comp({
  id: 'radom', name: 'Radome', cat: 'Structure', ata: '53-15', color: 0xe6e8ea, clip: true, cast: true, recv: true, anchor: [0.35, 0.3, 0.3],
  text: 'The nose tip is a radar-transparent cover made of glass-fibre-reinforced plastic with a honeycomb core. It protects the weather radar antenna and the glide slope antenna. For maintenance it hinges upwards. Bonded lightning diverter strips conduct strikes to the fuselage structure. The 737-200 usually carried a Bendix or Collins weather radar with a parabolic antenna.',
  facts: [['Material', 'GFRP sandwich with honeycomb core'], ['Inside', 'Weather radar, localizer and glide slope antennas'], ['Open', 'Hinges at the top, swings up'], ['Lightning protection', '6 diverter strips']],
  parts: ['Cover', 'Lightning diverter strips', 'Radome joint', 'Hinges']
});
(function () {
  const xs = [0, 0.0015, 0.006, 0.014, 0.026, 0.042, 0.062, 0.088, 0.12, 0.16, 0.21, 0.27, 0.34, 0.42, 0.51, 0.61, 0.72, 0.84, 0.97, 1.1, XRAD];
  const p = pivot(c.g, V(XRAD, FT(XRAD), 0.4), V(XRAD, FT(XRAD), -0.4), 1); ANIM.radome = p;
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { seam: true });
  c.add(g, c.m(0xf0f1f2, paint({ rough: 0.5, cc: 0.6, ccr: 0.25 })), p.inner, 'Cover');
  c.add(g, c.m(0xbfae7c, { metal: 0, rough: 0.8, side: T.BackSide }), p.inner, 'Honeycomb core, inside', { cast: false, recv: false });
  /* Blitzableiterstreifen wie am echten 737-Radom (Frontfoto einer 737 über die Kamerapose auf die Haut zurückprojiziert,
     beide Seiten gemittelt): oben und unten je einer auf der Mittellinie, seitlich je ein oberer (vorn 25° über waagrecht,
     hinten fast waagrecht) und ein unterer (vorn 40°, hinten 30° unter waagrecht). Keiner reicht bis zur Spitze. */
  const L = [], RS = [[[0.55, PI / 2], [1.16, PI / 2]], [[0.38, -PI / 2], [1.05, -PI / 2]]];
  const UP = [[0.25, 0.443], [0.34, 0.30], [0.475, 0.186], [0.657, 0.107], [0.912, 0.054]], LO = [[0.316, -0.697], [0.425, -0.649], [0.57, -0.60], [0.764, -0.563], [0.976, -0.532]];
  SIDES.forEach(sd => [UP, LO].forEach(S => RS.push(S.map(([x, t]) => [x, sd > 0 ? t : PI - t]))));
  RS.forEach(S => { const pts = []; for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < 6; k++) { const u = k / 6; pts.push(fpt(lerp(S[i][0], S[i + 1][0], u), lerp(S[i][1], S[i + 1][1], u), 0.002)); } const E = S[S.length - 1]; pts.push(fpt(E[0], E[1], 0.002)); L.push(tube(pts, 0.0045, { rs: 4, dens: 40 })); });
  c.add(merge(L), c.m(0x4b5056, { metal: 0.3, rough: 0.55 }), p.inner, 'Lightning diverter strips', { cast: false });
  /* Stoss zwischen Radom und Rumpf: schmale dunkle Fuge */
  const sp = []; for (let k = 0; k <= 96; k++) sp.push(fpt(XRAD - 0.002, -PI / 2 + k * TAU / 96, 0.0008));
  c.add(tube(sp, 0.003, { rs: 4, dens: 40 }), c.m(0x8e949a, { metal: 0.1, rough: 0.7 }), p.inner, 'Radome joint', { cast: false });
})();

/* ---------- Rumpfstruktur ---------- */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53', color: 0x8fa3b5, clip: true, vis: false, anchor: [29.6, 1.4, 0.7],
  text: 'Ring frames spaced 10 inches (254 mm) apart give the fuselage its shape, and longitudinal stringers stiffen the skin against buckling; the model shows every second frame. Floor beams carry the cabin floor with the seat tracks. At the front a flat pressure bulkhead closes off the cabin, at the rear a dome. The keel beam runs between the two main gear wells and carries the fuselage bending load past the large cut-out. The early 737s were designed for a life of 75,000 flights; the skin lap joints were initially bonded and riveted, which later led to corrosion and fatigue (case study Aloha 243, 1988).',
  facts: [['Frame spacing', '254 mm (10 in)'], ['Pressure bulkheads', 'flat at the front, dome at the rear'], ['Keel beam', 'between the main gear wells'], ['Seat rails', '4 continuous rails in the floor'], ['Case study', 'Aloha 243 (1988): fatigue and corrosion at the skin lap joints']],
  parts: ['Frames', 'Stringers', 'Floor cross beams', 'Seat rails', 'Forward pressure bulkhead', 'Aft pressure dome', 'Keel beam']
});
(function () {
  const F = [], S = [], B = [];
  const frame = (xx, d1, ta, tb) => { const K = [[-0.022, 0.012], [0.022, 0.012], [0.022, d1], [-0.022, d1], [-0.022, 0.012]]; return gridGeo([0, 1, 2, 3, 4], range(ta, tb, Math.max(8, Math.round(72 * (tb - ta) / TAU))), (k, t) => fpt(xx + K[k][0], t, -K[k][1])); };
  for (let xx = 1.27; xx < 27.5; xx += 0.508) {
    const bay = xx > MLG_BAY.x0 - 0.3 && xx < MLG_BAY.x1 + 0.3, nb = xx > NLG_BAY.x0 && xx < NLG_BAY.x1, d1 = xx < 2.6 || xx > 25.0 ? 0.06 : 0.085;
    if (bay) { const tl = tOf(xx, MLG_BAY.yTop, 1); F.push(frame(xx, d1, tl, PI - tl)); }
    else if (nb) { const tl = tOfZ(xx, NLG_BAY.hz + 0.03, false); F.push(frame(xx, d1, tl, 3 * PI / 2 - (tl + PI / 2))); }
    else F.push(frame(xx, d1, -PI / 2, 3 * PI / 2));
    if (xx > 3.4 && xx < 24.3) {
      const w = halfW(xx, FLOOR - 0.1, 0.1); if (w > 0.3) B.push(box(0.045, 0.15, 2 * w, xx, FLOOR - 0.1, 0));
      if (((xx > 6.3 && xx < 11.9) || (xx > 17.6 && xx < 23.4)) && halfW(xx, CFLOOR - 0.06, 0.1) > 0.3) { B.push(box(0.045, 0.08, 2 * halfW(xx, CFLOOR - 0.06, 0.1), xx, CFLOOR - 0.06, 0)); SIDES.forEach(s => B.push(rod([xx, FLOOR - 0.17, 1.32 * s], [xx, CFLOOR + 0.55, halfW(xx, CFLOOR + 0.55, 0.11) * s], 0.016, 5))); }
    }
  }
  for (let k = 0; k < 34; k++) {
    const t = -PI / 2 + TAU * (k + 0.5) / 34, pts = [];
    for (let xx = 1.3; xx <= 27.4; xx += 0.9) pts.push(fpt(xx, t, -0.03));
    S.push(tube(pts, 0.012, { rs: 4, dens: 1.2 }));
  }
  [-1.30, -0.50, 0.50, 1.30].forEach(z => B.push(box(20.6, 0.03, 0.05, 14.4, FLOOR - 0.016, z)));
  B.push(box(2.6, 0.36, 0.36, 15.40, -1.78, 0));
  const m = c.m(0x8fa3b5, { metal: 0.55, rough: 0.45 });
  c.add(merge(F), m, null, 'Frames'); c.add(merge(S), m, null, 'Stringers'); c.add(merge(B), c.m(0x7c90a3, { metal: 0.5, rough: 0.5 }), null, 'Cross beams, seat rails, keel beam');
  const mB = c.m(0x9fb1c1, { metal: 0.4, rough: 0.5 }), s1 = sec(XRAD);
  c.add(gridGeo(range(0, 1, 6), TS, (r, t) => { const p = fpt(XRAD, t, -0.015); return [XRAD, lerp(s1.yc, p[1], r), p[2] * r]; }), mB, null, 'Forward pressure bulkhead');
  const xb = 24.4, sb = sec(xb);
  c.add(gridGeo(range(0, 1, 10), TS, (r, t) => { const p = fpt(xb, t, -0.02); return [xb + 0.5 * (1 - r * r), lerp(sb.yc, p[1], r), p[2] * r]; }), mB, null, 'Aft pressure dome');
})();

/* ====================== RUMPF-FLÜGEL-VERKLEIDUNG ====================== */
const BF = { x0: 10.45, x1: 19.15, y0: -1.30 };
function bfSec(x) { const k = sstep(BF.x0, 12.95, x) * (1 - sstep(16.45, BF.x1, x)); return { k, hw: lerp(1.35, 2.22, k), hb: lerp(0.69, 0.84, k), ht: lerp(0.3, 0.52, k) * (1 - 0.75 * sstep(13.75, 16.55, x)), n: lerp(2, 3.0, k) }; }
/* Punkt auf der Verkleidung: t wie am Rumpf (0 links, -PI/2 unten) */
function bfPt(x, t, off) {
  const s = bfSec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? 2 : s.n, h = st >= 0 ? s.ht : s.hb, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = BF.y0 + h * b, z = s.hw * a;
  if (off) { const nz = spow(a, n - 1) / s.hw, ny = spow(b, n - 1) / h, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const bfT = (x, z) => { const s = bfSec(x); return -Math.acos(Math.pow(clamp(z / s.hw, 0, 1), s.n / 2)); };   // Unterseite links, z > 0
const MDOOR = { z0: 0.55, z1: 2.05 };
c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53-95', color: 0xdfe2e5, cast: true, recv: true, label: false, anchor: [18.75, -2.3, 1.9],
  text: 'The fairing smooths the transition between fuselage and wing; it carries no loads. Ahead of the centre wing box, in the air conditioning bay, are the two air conditioning packs with their ram air ducts, behind them the main gear wells. Typical 737: the main gear has no doors. When retracted, the outer wheels lie exposed in the underside; hubcaps and rubber seals smooth the airflow.',
  facts: [['Material', 'Aluminium and GFRP'], ['Length', 'approx. 8.7 m'], ['Inside', 'Air conditioning packs, gear wells, hydraulic lines'], ['Load-carrying', 'no, fairing only'], ['Main gear doors', 'none, wheels lie exposed']],
  parts: ['Fairing panels', 'Ram air inlets', 'Ram air outlets', 'Gear bay']
});
(function () {
  const tA = bfT(15.40, MDOOR.z0), tB = bfT(15.40, MDOOR.z1);
  const xs = uniq(stepsBy(BF.x0, BF.x1, 0.25).concat([MLG_BAY.x0, MLG_BAY.x1, 15.20, 15.60])), ts = uniq(range(-PI / 2, 3 * PI / 2, 80).concat([tA, tB, 0, 0.25, PI, PI - 0.25, PI - tA, PI - tB]));
  const inHole = (x0, x1, t0, t1) => { const xm = (x0 + x1) / 2, tm = (t0 + t1) / 2; return (xm > MLG_BAY.x0 && xm < MLG_BAY.x1 && ((tm > tA && tm < tB) || (tm > PI - tB && tm < PI - tA))) || (xm > 15.20 && xm < 15.60 && ((tm > tB && tm < 0.25) || (tm > PI - 0.25 && tm < PI - tB))); };
  const mP = c.m(NIGHT, paint({ rough: 0.45 }));
  c.add(gridGeo(xs, ts, (xx, t) => bfPt(xx, t), { skip: inHole }), mP, null, 'Fairing panels');
  /* Schacht: dunkle Auskleidung mit Stirnwänden */
  const mD = c.m(0x30363d, { metal: 0.3, rough: 0.7 }), L = [gridGeo([MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05], range(-PI / 2, 3 * PI / 2, 60), (xx, t) => bfPt(xx, t, -0.035))];
  [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach(xx => L.push(gridGeo([0, 1], range(-PI / 2, 3 * PI / 2, 60), (r, t) => { const p = bfPt(xx, t, -0.035); return [xx, lerp(-1.5, p[1], r), p[2] * r]; })));
  c.add(merge(L), mD, null, 'Gear bay', { cast: false, recv: false });
  /* Stauluft-Einlässe (vorn unten) und Auslässe der Klimaaggregate */
  const patch = (x0, x1, z0, z1) => gridGeo(stepsBy(x0, x1, 0.2), [z0, z1], (xx, z) => { const p = bfPt(xx, bfT(xx, Math.abs(z)), 0.004); return [p[0], p[1], z]; });
  const P = []; SIDES.forEach(s => { P.push(patch(11.15, 11.7, 0.40 * s, 0.75 * s), patch(12.85, 13.25, 0.45 * s, 0.85 * s)); });
  c.add(merge(P), c.m(0x1c2126, { metal: 0.4, rough: 0.6 }), null, 'Ram air inlets and outlets', { cast: false });
})();

/* ====================== TÜREN ====================== */
c = comp({
  id: 'tueren', name: 'Doors', cat: 'Structure', ata: '52', color: 0xb8c4cf, clip: true, cast: true, recv: true, label: false, anchor: [5.55, 1.6, 2.0],
  text: 'On the left are the forward and aft entry doors, opposite on the right the slightly smaller service doors for catering. All four are plug doors that cabin pressure presses into the frame; to open, they lift and swing outwards on a support arm. Every door holds an escape slide. Above the wing there is one emergency exit per side, a removable plug without a slide. Low on the right are the two cargo doors; they are opened by hand. On many -200s the forward entry door had a built-in folding stair (airstair) so that small airports needed no steps.',
  facts: [['Entry doors', '0.86 × 1.83 m (34 × 72 in)'], ['Service doors', '0.76 × 1.65 m'], ['Emergency exits', '1 per side above the wing, 0.51 × 0.97 m'], ['Cargo doors', 'right, 1.30 × 1.22 m forward and 1.22 × 1.22 m aft'], ['Airstair', 'Folding stair at the forward door (option)']],
  parts: ['Entry doors left', 'Service doors right', 'Overwing emergency exits', 'Forward cargo door', 'Aft cargo door', 'Escape slides']
});
(function () {
  const mO = c.m(0xffffff, paint({ map: SKIN.tex, side: T.DoubleSide })), mI = c.m(0xd3d8dd, { metal: 0.1, rough: 0.6 }), mA = c.m(0x8d99a5, { metal: 0.7, rough: 0.35 }), mS = c.m(0x9aa2a9, { metal: 0.05, rough: 0.8 });
  /* Türblatt als Ausschnitt der Rumpfhaut: aussen mit Lack, innen Verkleidung und Rand */
  function leaf(x0, x1, y0, y1, side, dI) {
    const us = stepsBy(x0, x1, 0.2), vs = range(0, 1, 10), f = off => (xx, v) => fpt(xx, tOf(xx, lerp(y0, y1, v), side), off);
    const outer = gridGeo(us, vs, f(0.004), { uv: (xx, v) => skinUV(xx, tOf(xx, lerp(y0, y1, v), side)), flip: side < 0 });
    const per = []; us.forEach(xx => per.push([xx, y0])); vs.forEach(v => per.push([x1, lerp(y0, y1, v)])); us.slice().reverse().forEach(xx => per.push([xx, y1])); vs.slice().reverse().forEach(v => per.push([x0, lerp(y0, y1, v)]));
    const rim = gridGeo([0.004, -dI], per.map((_, i) => i), (off, i) => fpt(per[i][0], tOf(per[i][0], per[i][1], side), off));
    return { outer, inner: merge([gridGeo(us, vs, f(-dI), { flip: side > 0 }), rim]) };
  }
  DOORS.forEach(d => SIDES.forEach(side => {
    const x0 = d.x - d.w / 2 - 0.006, x1 = d.x + d.w / 2 + 0.006, grp = new T.Group(); c.g.add(grp);
    const nm = doorName(d, side), L = leaf(x0, x1, d.y0 - 0.006, d.y1 + 0.006, side, 0.11);
    c.add(L.outer, mO, grp, nm); c.add(L.inner, mI, grp, nm, { cast: false });
    const zi = halfW(d.x, d.y0 + 0.35, 0.24) * side;
    if (d.n !== 2) c.add(rbox(d.w * 0.82, 0.5, 0.2, 0.05, d.x, d.y0 + 0.33, zi), mS, grp, 'Escape slide in ' + nm, { cast: false });
    const h = fv3(x0 + 0.06, tOf(x0, d.y0 + 0.95, side), -0.14);
    c.add(merge([box(0.5, 0.12, 0.05, x0 - 0.16, h.y, h.z), box(0.3, 0.05, 0.03, d.x, d.y0 + 1.0, halfW(d.x, d.y0 + 1.0, 0.13) * side)]), mA, grp, 'support arm and handle, ' + nm, { cast: false });
    if (d.n !== 2) ANIM.doors.push({ g: grp, side, w: d.w });   // Notausstieg über dem Flügel bleibt zu
  }));
  CARGO.forEach(d => {
    const tt = tOf((d.x0 + d.x1) / 2, d.y1, -1), h = fpt((d.x0 + d.x1) / 2, tt, 0.004), p = pivot(c.g, V(d.x0, h[1], h[2]), V(d.x1, h[1], h[2]), -1);
    const L = leaf(d.x0 - 0.006, d.x1 + 0.006, d.y0 - 0.006, d.y1 + 0.006, -1, 0.08);
    c.add(L.outer, mO, p.inner, d.nm); c.add(L.inner, mI, p.inner, d.nm, { cast: false });
    ANIM.cargo.push(p);
  });
})();
/* ====================== TRAGFLÄCHEN-PROFILE ====================== */
const NACA = f => 5 * (0.2969 * Math.sqrt(f) - 0.1260 * f - 0.3516 * f * f + 0.2843 * f * f * f - 0.1036 * f * f * f * f);
/* Punkt auf einem Profil: D = Flächendefinition, s = Spannweitenstation, f = Sehnenanteil, side +1 oben, -1 unten, 0 Skelettlinie */
function foilPt(D, s, f, side, sc) {
  f = clamp(f, 0, 1);
  const le = D.le(s), c = D.ch(s), t = D.tc(s), tw = D.tw ? D.tw(s) : 0, cam = D.cam || 0;
  const h = c * (cam * 4 * f * (1 - f) + side * NACA(f) * t * (sc || 1));
  const dx = f * c - 0.25 * c, xq = le + 0.25 * c;
  return D.pt(xq + dx * Math.cos(tw) + h * Math.sin(tw), h * Math.cos(tw) - dx * Math.sin(tw), s);
}
const fv = (D, s, f, side, sc) => { const p = foilPt(D, s, f, side, sc); return V(p[0], p[1], p[2]); };
/* geschlossener Flächenabschnitt zwischen den Stationen ss, Sehnenbereich f0..f1 (Zahl oder Funktion der Station), mit Endkappen.
   o.nose: gerundete Nase vor f0, o.inv: Wicklung umkehren (Seitenleitwerk), o.uv(s, f, side) */
function foilGeo(D, ss, f0, f1, o) {
  o = o || {};
  const nF = o.nF || 12, sc = o.sc || 1, F0 = typeof f0 === 'function' ? f0 : () => f0, F1 = typeof f1 === 'function' ? f1 : () => f1;
  const cu = range(0, 1, nF).map(i => 0.5 * (1 - Math.cos(PI * i))), loop = [];
  for (let i = nF; i >= 0; i--) loop.push([cu[i], 1]);
  if (o.nose) loop.push([-1, 0]);
  for (let i = 0; i <= nF; i++) loop.push([cu[i], -1]);
  loop.push(loop[0]);
  const fOf = (s, L) => { const a = F0(s), b = F1(s); return L[0] < 0 ? a - o.nose : a + (b - a) * L[0]; };
  const pt = (s, k) => { const L = loop[k]; return foilPt(D, s, fOf(s, L), L[1], sc); };
  const parts = [gridGeo(ss, loop.map((_, k) => k), pt, { flip: !o.inv, uv: o.uv ? (s, k) => o.uv(s, Math.max(0, fOf(s, loop[k])), loop[k][1]) : null })];
  if (o.caps !== false) [ss[0], ss[ss.length - 1]].forEach((s, e) => {
    const P = loop.map((L, k) => pt(s, k)), C = [0, 0, 0];
    P.forEach(p => { C[0] += p[0] / P.length; C[1] += p[1] / P.length; C[2] += p[2] / P.length; });
    const pos = [C[0], C[1], C[2]], idx = [];
    P.forEach(p => pos.push(p[0], p[1], p[2]));
    for (let i = 1; i < P.length; i++) { if ((e === 1) !== !!o.inv) idx.push(0, i, i + 1); else idx.push(0, i + 1, i); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    parts.push(g);
  });
  return merge(parts);
}

/* ---------- Flügel (Station s = Abstand von der Rumpfmitte, linke Seite) ---------- */
/* Boeing 737-200: Spannweite 28,35 m, Flügelfläche 91 m² (Bezugsfläche), 25° Pfeilung, 6° V-Stellung, innen gerade Hinterkante */
const SB = 1.88, KINK = 4.9, TIP = 13.95;   // Randbogen 0,225 m dazu: halbe Spannweite 14,175 m
const W = {
  le: s => 11.30 + Math.max(0, s - SB) * 0.52,
  te: s => s <= SB ? 16.55 : s <= KINK ? 16.55 + (s - SB) * 0.0166 : 16.60 + (s - KINK) * 0.2686,
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.150 : s <= KINK ? lerp(0.150, 0.122, (s - SB) / (KINK - SB)) : lerp(0.122, 0.102, (s - KINK) / (TIP - KINK)),
  yr: s => -1.55 + 0.105 * s,                                // 6° V-Stellung
  tw: s => s <= SB ? 0.05 : lerp(0.05, -0.01, (s - SB) / (TIP - SB)),   // Einstellwinkel an der Wurzel, Schränkung nach aussen
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* dreifach spaltige Klappen innen und aussen, dazwischen die Lücke hinter dem Triebwerk (Schubtor) */
const FLAP_S = [[SB + 0.03, 4.22], [5.44, 10.35]], AIL_S = [10.45, 13.15];
const SLAT_S = [[5.5, 8.2], [8.25, 10.95], [11.0, 13.7]];
const KRUEGER_S = [[2.05, 3.08], [3.12, 4.15]];
/* Spoiler je Flügel: innen und aussen je ein Bodenspoiler, dazu zwei Flugspoiler (n = 3, 4) */
const SPOIL_S = [[2.05, 4.1], [5.55, 6.95], [7.0, 8.6], [8.65, 10.25]];
const CF = s => s <= KINK ? 1.35 : lerp(1.35, 0.85, (s - KINK) / (10.35 - KINK));   // Klappentiefe in m
const KRUG_ANG = 110;
const fFlap = s => 1 - CF(s) / W.ch(s), fTab = s => 1 - 0.3 * CF(s) / W.ch(s), fFore = s => 1 - 0.82 * CF(s) / W.ch(s), fAil = 0.75;
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inFlap = s => FLAP_S.some(r => s > r[0] && s < r[1]);
/* Abgerundete Flügelspitze mit Positionslicht (keine Winglets bei der -200) */
const SD = {
  le: u => W.le(TIP) + 0.55 * Math.pow(u, 1.6), ch: u => W.ch(TIP) * (1 - 0.72 * Math.pow(u, 1.6)), tc: u => 0.102 * (1 - 0.5 * u), cam: 0.01, tw: () => W.tw(TIP),
  pt: (x, h, u) => [x, W.yr(TIP) + 0.02 * u + h * (1 - 0.3 * u), TIP + 0.225 * Math.sin(u * PI / 2)]
};
/* Höhenleitwerk (trimmbar) und Seitenleitwerk */
const HT = { le: s => 25.75 + 0.66 * s, ch: s => 3.45 - 0.41 * s, tc: () => 0.095, cam: 0, pt: (x, h, s) => [x, 0.50 + 0.122 * s + h, s] };     // Spannweite 10,97 m, 7° V-Form
const VT = {
  base: 0.85, H: 7.38, leL: h => 23.27 + 0.7425 * h, te: h => 29.70 + 0.068 * h,
  le: h => VT.leL(h) - 4.6 * Math.pow(1 - clamp((h - 0.9) / 1.6, 0, 1), 2.0) + 0.42 * Math.pow(clamp((h - (7.38 - 0.55)) / 0.55, 0, 1), 2.4),   // oben vorn gerundete Spitze            // lange Rückenflosse, typisch 737
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.10 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};

/* Seitenleitwerk in ATPLReady-Farben: fast schwarzes Dunkelblau, weisser Ring mit AR-Monogramm, auf beiden Seiten lesbar.
   Die Textur liegt eben in (x, y) über Flosse und Ruder; VTL = Mitte des Rings und Kantenlänge der Textur in m */
const VTL = { xc: 27.45, yc: VT.base + 4.1, span: 2.1 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;                      // Ring 1,8 m Durchmesser
  q.strokeStyle = '#fff'; q.lineWidth = N * 0.024; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  /* Monogramm: A mit steilem rechten Schenkel dicht am R; Einheiten = Versalhöhe */
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]);                    // A
  line([[-0.47, 0.34], [-0.15, 0.34]]);                              // Querstrich
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);                                   // Bein des R
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const vtUV = (s, f, side) => { const x = VT.le(s) + f * VT.ch(s), y = VT.base + s; return [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span]; };

/* Flügeloberfläche: Rippen- und Holmlinien, Tankdeckel auf der Unterseite */
const WTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b3b9bf'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 15)) * N;
  x.strokeStyle = 'rgba(70,80,92,.34)'; x.lineWidth = N / 1024 * 1.4;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(14.5, up)); x.stroke(); });
    for (let s = SB; s < 13.8; s += 0.55) { x.beginPath(); x.moveTo(U(0.13), Vv(s, up)); x.lineTo(U(0.64), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.3; s < 12.4; s += 0.55) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.035, N * 0.006, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 15];

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [15.15, -0.3, 8.5],
  text: 'The wing is a two-spar aluminium box beam with 25° sweep and a classic (not supercritical) aerofoil; the box is also the fuel tank. For a short-haul jet it is large and highly cambered: with triple-slotted flaps, Krueger flaps and slats the 737-200 can use short runways. The engine hangs directly under the wing without a long pylon, so the aircraft sits low and the passenger stairs stay short. Behind the engine the flap leaves a gap (thrust gate) for the hot exhaust.',
  facts: [['Wingspan', '28.35 m'], ['Wing area', '91.04 m² (reference area)'], ['Sweep', '25° (at 25 % chord)'], ['Dihedral', '6°'], ['Aspect ratio', 'approx. 8.8'], ['MAC', 'approx. 3.41 m']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.56 * W.ch(s), xb = W.te(s) + 0.42, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.8)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.05 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.25 * sh - 0.02, w: 0.02 + 0.085 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
/* Schienen der Klappen: innen neben der Gondel, aussen zwei (die innerste Schiene liegt in der Rumpfverkleidung) */
const CANOE_S = [4.0, 6.75, 9.25];
(function () {
  const L = [], WB = uniq([0, SB, FLAP_S[0][0], FLAP_S[0][1], FLAP_S[1][0], SLAT_S[0][0], SLAT_S[0][1], SLAT_S[1][0], FLAP_S[1][1], AIL_S[0], SLAT_S[1][1], SLAT_S[2][0], AIL_S[1], SLAT_S[2][1], TIP]);
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = i === 0 ? 0.64 : inFlap(m) ? (s => fFlap(s) + 0.05) : (m > AIL_S[0] && m < AIL_S[1]) ? fAil + 0.012 : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.8), inSlat(m) ? 0.12 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.035 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'sharklet', name: 'Wing tips', cat: 'Structure', ata: '57-30', color: 0xdfe4ea, cast: true, recv: true, anchor: [18.15, 0.4, 14.3],
  text: 'The 737-200 has simple, rounded wingtips without winglets. The tip holds the navigation lights (red left, green right) and the strobe lights, with static dischargers on the trailing edge. Winglets only came decades later as a retrofit for the 737-300 and NG.',
  facts: [['Winglets', 'none'], ['Navigation light', 'red left, green right'], ['Static dischargers', 'on the trailing edge']], parts: ['Tip cap', 'Navigation light', 'Static dischargers']
});
c.add(both(foilGeo(SD, range(0, 1, 12), 0, 1, { nF: 14 })), c.m(0xf4f5f6, paint({ rough: 0.4 })));
SIDES.forEach(side => c.add(sph(0.05, W.le(TIP) + 0.5, W.yr(TIP) + 0.02, (TIP + 0.17) * side, 1.6, 0.7, 1, 12, 8), c.m(side > 0 ? 0xff3b30 : 0x38e070, { glow: side > 0 ? 0xff2a20 : 0x20d060, gi: 0.9, metal: 0, rough: 0.2 }), null, side > 0 ? 'Red navigation light' : 'Green navigation light', { cast: false }));

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [17.6, -0.6, 8.2],
  text: 'The front and rear spars together with the upper and lower skins form the load-carrying wing box. Ribs hold the shape and divide the tank. In the middle of the fuselage the centre wing box joins both halves; it is also a tank. Behind the rear spar a gear beam carries the main landing gear.',
  facts: [['Spars', '2 (at approx. 15 % and 62 % chord)'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Gear support beam', 'between rear spar and fuselage']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 13.7, 0.55)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  P.push(rod(fv(W, 1.95, 0.70, 0), fv(W, 3.4, 0.84, 0), 0.07, 8));
  c.add(both(merge(P)), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Leading edges: Krueger flaps and slats', short: 'Leading edge', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [12.75, -0.6, 3.2],
  text: 'Between fuselage and engine, two Krueger flaps per side swing forward out of the lower wing surface: they increase camber and nose radius. Outboard, three slats run forward and down on curved tracks and open a slot through which high-energy air flows onto the upper surface. Each surface has its own hydraulic actuator on system B. With flap position 1 the Krueger flaps and slats move to the intermediate position, from position 2 fully out (737-200 Advanced). If system B fails, the standby system extends them electro-hydraulically, but can no longer retract them.',
  facts: [['Krueger flaps', '2 per side, inboard'], ['Slats', '3 per side, outboard'], ['Drive', 'one actuator each, hydraulics B; backup standby system'], ['Anti-ice', 'Slats with bleed air'], ['Coupling', 'mechanically with the flap lever']],
  parts: ['Krueger flaps', 'Slats', 'Guide tracks', 'Actuators']
});
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide });
  SLAT_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0] + 0.012, r[1] - 0.012, 0.7), 0, 0.125, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.12, 0), side), sideV(fv(W, r[1], 0.12, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Slats ' + (i + 1)); ANIM.slats.push(p);
    });
  });
  /* Krügerklappen: dünne Platte unter der Nase, Scharnier an der Vorderkante, schwenkt um rund 110° nach vorn unten */
  ANIM.kruger = [];   // Ausschlag siehe KRUG_ANG
  KRUEGER_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0] + 0.01, r[1] - 0.01, 0.3), [0, 1, 2, 3], (sx, k) => { const f = k < 2 ? lerp(0.02, 0.17, k) : lerp(0.17, 0.02, k - 2), p = foilPt(W, sx, f, -1); p[1] -= k < 2 ? 0.004 : 0.03; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.02, -1), side), sideV(fv(W, r[1], 0.02, -1), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Krueger flap ' + (i + 1)); ANIM.kruger.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [17.15, -1.3, 6.5],
  text: 'Per side, an inboard and an outboard Fowler flap, each in three parts: fore flap, main flap and aft flap. Extended, they form three slots through which air flows from the lower to the upper surface and keeps the boundary layer fresh. This gives the 737-200 very high lift coefficients and short landing distances. A hydraulic motor (system B) drives all flaps via torque tubes and ball screws; as a backup an electric motor extends them slowly.',
  facts: [['Number', '2 per side, triple-slotted'], ['Settings', '1, 2, 5, 10, 15, 25, 30, 40'], ['Drive', 'Hydraulic motor (system B), electric backup'], ['Gap', 'Thrust gate behind the engine'], ['Protection', 'Flap load limiter (on later -200s)']],
  parts: ['Inner flap', 'Outer flap', 'Fore flaps', 'Aft flaps', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mf = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.7), nm = i ? 'Outer flap' : 'Inner flap';
    const g = merge([foilGeo(W, ss, fFlap, s => fFore(s) - 0.004, { sc: 0.96, nF: 7, nose: 0.02 }), foilGeo(W, ss, s => fFore(s) + 0.012, s => fTab(s) + 0.01, { sc: 0.94, nF: 8, nose: 0.012 })]), gt = foilGeo(W, ss, fTab, 1, { sc: 0.96, nF: 6, nose: 0.008 });
    const cs = CANOE_S.filter(q => q > r[0] && q < r[1]), fair = cs.length ? merge(cs.map(q => canoe(q, 1))) : null;
    SIDES.forEach(side => {
      const hl = f => [sideV(fv(W, r[0], f(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], f(r[1]) + 0.02, 0), side)];
      const a = hl(fFlap), p = pivot(c.g, a[0], a[1], side);
      c.add(sideGeo(g, side), m, p.inner, nm); if (fair) c.add(sideGeo(fair, side), mf, p.inner, 'Flap track fairing, moving part');
      const b = hl(fTab), pt = pivot(p.inner, b[0], b[1], side);
      c.add(sideGeo(gt, side), m, pt.inner, nm + ', aft flap');
      p.cf = CF((r[0] + r[1]) / 2); ANIM.flaps.push(p); ANIM.tabs.push(pt);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [17.95, -0.05, 12.2],
  text: 'One aileron per side controls roll, assisted by the flight spoilers. The control wheel moves the power control units (PCU) in the wing via steel cables; they work with hydraulics A and B. If both systems fail, the pilot controls the ailerons purely mechanically via the cables (manual reversion); balance tabs on the trailing edge then help against the control forces. A spring mechanism (feel and centering unit) gives the wheel its feel.',
  facts: [['Deflection', 'approx. ±20°'], ['Drive', '2 power control units (hydraulics A and B)'], ['Controls', 'Cables from the control wheel, no fly-by-wire'], ['Backup', 'mechanical with balance tabs'], ['Trim', 'shifts the neutral position of the feel mechanism']],
  parts: ['Left aileron', 'Right aileron', 'Balance tabs', 'Power control units']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.7), fAil, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fAil + 0.01, 0), side), sideV(fv(W, AIL_S[1], fAil + 0.01, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [15.35, -0.1, 7.6],
  text: 'Four spoilers per wing: two flight spoilers outboard and two ground spoilers, one between fuselage and engine, one just outboard of the engine. The flight spoilers help with roll (they extend on the side of the up-going aileron) and act as a speed brake with the speed brake lever. After touchdown all of them extend, destroy lift and put the weight on the wheels so the brakes can grip. Flight spoilers: hydraulics A and B (one pair each); ground spoilers: system A.',
  facts: [['Number', '4 per side (2 flight, 2 ground spoilers)'], ['Roll', 'Flight spoilers via a mixer unit from the control wheel'], ['Speed brake', 'Flight spoilers, speed brake lever'], ['Ground spoilers', 'on the ground only, all panels'], ['Hydraulics', 'Flight spoilers A and B, ground spoilers A']],
  parts: ['Inboard ground spoiler', 'Outboard ground spoiler', 'Flight spoiler 1', 'Flight spoiler 2']
});
const spF1 = s => fFlap(s) + 0.05, spF0 = s => spF1(s) - (s < KINK ? 0.55 / W.ch(s) : 0.17);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.005]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.02]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, ['Inboard ground spoiler', 'Outboard ground spoiler', 'Flight spoiler 1', 'Flight spoiler 2'][i]); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [27.6, 0.9, 3.6],
  text: 'The whole horizontal stabiliser is trimmable. It pivots on a bearing at the rear spar; at the front a ball screw (jackscrew) moves it. An electric motor drives it, controlled by the trim switches on the control wheel or by the autopilot. As a fallback, the pilots turn the large trim wheels on the centre pedestal, which pull directly on the screw via cables. A jammed or runaway trim (runaway stabilizer) is a classic emergency: trim cutout switches, then trim by hand.',
  facts: [['Wingspan', '10.97 m'], ['Drive', 'Ball screw with electric motor (main and autopilot trim)'], ['Backup', 'Trim wheels with cables'], ['V-Form', '7°'], ['Emergency', 'Stabilizer trim cutout switches']],
  parts: ['Stabilizer', 'Trim screwjack', 'Pivot at the rear spar']
});
const THS = pivot(c.g, V(28.1, 0.50, -1), V(28.1, 0.50, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 0.75, 1], [0.75, 5.35, 0.70], [5.35, 5.49, 1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], 0.7), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [29.4, 0.8, 3.2],
  text: 'Two elevators control pitch. The control column moves two power control units (hydraulics A and B) via cables; they set both elevators together via a torque tube. A feel computer (elevator feel computer) makes the control force depend on dynamic pressure and trim position. If the hydraulics fail completely, the pilots control the elevators mechanically; the balance tabs then help. A Mach trim system moves the elevators up at high Mach numbers against nose-down tendency (Mach tuck).',
  facts: [['Deflection', 'approx. 23° up, 15° down'], ['Drive', '2 power control units (A and B)'], ['Backup', 'mechanical with balance tabs'], ['Feel', 'Elevator feel computer (dynamic pressure)'], ['Extra', 'Mach Trim']], parts: ['Left elevator', 'Right elevator', 'Balance tabs', 'Power control units']
});
(function () {
  const g = foilGeo(HT, stepsBy(0.77, 5.33, 0.6), 0.69, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(28.1, 0.50, -1), V(28.1, 0.50, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 0.77, 0.70, 0), side), sideV(fv(HT, 5.33, 0.70, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: NAVYH, cast: true, recv: true, anchor: [27.45, 5.0, 0.3],
  text: 'The fin provides directional stability. It is large relative to the short fuselage because it must balance the yawing moment of an engine failure even though the lever arm is short. A long dorsal fin improves its effect at large sideslip angles. The VOR antenna sits in the tip.',
  facts: [['Height above ground', '11.28 m'], ['Height above fuselage', 'approx. 6.2 m'], ['Material', 'Aluminium'], ['Dorsal fin', 'long, typical of the 737']], parts: ['Fin', 'Leading edge', 'Tip with VOR antenna', 'Dorsal fin']
});
/* Flossenwurzel und Rückenflosse enden knapp unter der Rumpfhaut, damit nichts in die Kabine ragt */
const vtClip = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), yl = yOfZ(clamp(x, 0.2, FLEN - 0.05), Math.abs(p.getZ(i)), true) - 0.06; if (y < yl) p.setY(i, yl); } g.computeVertexNormals(); return g; };
c.add(vtClip(merge([[0, 0.45, 1], [0.45, 7.2, 0.70], [7.2, VT.H, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.3), 0, r[2], { nF: 16, inv: true, uv: vtUV })))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [29.45, 4.0, 0.3],
  text: 'The rudder controls yaw and balances the moment when an engine fails. The pedals move the main power control unit via cables; it works with hydraulics A and B, and a standby unit on the standby system steps in if both fail. There is no mechanical fallback. A yaw damper moves the rudder electrically against Dutch roll. The 737 rudder was later the subject of long investigations (rudder reversal in the servo valve, case studies United 585 and USAir 427).',
  facts: [['Deflection', 'approx. ±26°'], ['Drive', 'Main power control unit (A and B), standby unit'], ['Control', 'Cables from the pedals, plus yaw damper and trim'], ['Backup', 'none mechanical; standby hydraulics'], ['Case study', 'United 585 (1991), USAir 427 (1994)']], parts: ['Rudder surface', 'Main power control unit', 'Standby unit', 'Yaw damper']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.47, 7.18, 0.3), 0.69, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.47, 0.70, 0), fv(VT, 7.18, 0.70, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
/* ====================== FAHRWERK ====================== */
/* Reifen als Drehkörper (Achse z, Mitte im Ursprung): R Aussenradius, Wd Breite, rr Felgenradius */
function tyreGeo(R, Wd, rr) {
  const h = Wd / 2, P = [[rr, -h * 0.86], [rr + (R - rr) * 0.25, -h * 0.99], [rr + (R - rr) * 0.55, -h], [R * 0.955, -h * 0.9], [R * 0.99, -h * 0.66], [R, -h * 0.42], [R, h * 0.42], [R * 0.99, h * 0.66], [R * 0.955, h * 0.9], [rr + (R - rr) * 0.55, h], [rr + (R - rr) * 0.25, h * 0.99], [rr, h * 0.86]];
  return lathe(P, 40, 'z');
}
function wheelGeo(R, Wd, rr) {   // Felge mit Nabe, Aussenseite +z
  const h = Wd / 2;
  return lathe([[0.001, h * 0.55], [rr * 0.35, h * 0.55], [rr * 0.42, h * 0.75], [rr * 0.8, h * 0.62], [rr * 0.93, h * 0.86], [rr * 1.04, h * 0.95], [rr * 1.04, h * 0.84], [rr, h * 0.8], [rr, -h * 0.8], [rr * 1.04, -h * 0.84], [rr * 1.04, -h * 0.95], [rr * 0.9, -h * 0.9], [rr * 0.5, -h * 0.4], [0.001, -h * 0.4]], 32, 'z');
}
/* Stab-Gitter, das zur Laufzeit zwischen zwei Punkten ausgerichtet wird */
const _yA = V(0, 1, 0), _dA = V();
function stick(mat, r, seg, parent, sub) { const g = new T.CylinderGeometry(r, r, 1, seg || 10); g.translate(0, 0.5, 0); const m = new T.Mesh(g, mat); if (sub) m.userData.sub = sub; parent.add(m); m.castShadow = true; return m; }
function aim(m, A, B) { _dA.copy(B).sub(A); const L = _dA.length(); m.position.copy(A); m.quaternion.setFromUnitVectors(_yA, _dA.multiplyScalar(1 / (L || 1))); m.scale.set(1, L || 1e-4, 1); }
/* Knickstrebe: Kniepunkt aus zwei Stablängen a, b zwischen A und B; fd = Richtung, in die das Knie ausweicht */
function knee(A, B, a, b, fd) {
  const d = B.clone().sub(A), L = Math.min(d.length(), a + b - 1e-6), u = d.clone().normalize();
  const k = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - k * k));
  const n = fd.clone().addScaledVector(u, -fd.dot(u)).normalize();
  return A.clone().addScaledVector(u, k).addScaledVector(n, h);
}
const GEAR = { MP: V(15.40, -1.50, 2.70), MA: V(15.40, GY + 0.508, 2.615), MR: 90 * D2R, NP: V(4.60, -1.05, 0), NA: V(4.02, GY + 0.305, 0), NR: -72 * D2R, act: [], brace: null };

c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', cat: 'Landing gear', ata: '32-10', color: 0x9aa7b3, cast: true, recv: true, anchor: [15.75, -2.5, 3.6],
  text: 'Two short main gear legs with two wheels each hang on the gear beam behind the wing box. They swing inwards and lay the wheels flat in the well in the fuselage. The special feature of the 737: there are no main gear doors. When retracted, the outer wheel lies exposed in the fuselage underside; hubcap and seals smooth the airflow. This saves weight and maintenance. A leg door on the strut covers the slot in the wing. An oleo-pneumatic strut cushions the landing, and steel brakes with anti-skid brake every wheel. For unpaved runways there was a gravel kit.',
  facts: [['Track', '5.23 m'], ['Wheelbase', '11.38 m'], ['Tyres', '40 × 14.5-19 (depending on version)'], ['Brakes', 'Steel multi-disc brakes with anti-skid'], ['Actuation', 'Hydraulics A; manual extension via release handles'], ['Flaps', 'none, outer wheel lies exposed']],
  parts: ['Shock strut', 'Piston tube', 'Torque link', 'Brace', 'Actuators', 'Wheels and brakes', 'Hubcaps', 'Leg door', 'Gear bay']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x1b1d20, { metal: 0, rough: 0.88 }), mW = c.m(0xb9bec4, { metal: 0.75, rough: 0.32 }), mB = c.m(0x34373b, { metal: 0.6, rough: 0.55 }), mH = c.m(0x2a2d31, { metal: 0.3, rough: 0.5 });
  const P = GEAR.MP, A = GEAR.MA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const S = [], C = [], H = [];
  S.push(rod(at(-0.12), at(0.62), 0.12, 18), sph(0.125, at(0.62).x, at(0.62).y, at(0.62).z, 1, 0.5, 1));                 // Hauptzylinder
  S.push(cyl(0.10, 0.10, 0.85, 'x', P.x, P.y, P.z, 14), box(0.32, 0.26, 0.28, P.x, P.y - 0.02, P.z));                     // Lagerachse vorn/hinten
  C.push(rod(at(0.56), at(L - 0.06), 0.082, 16));                                                                        // Kolbenrohr
  S.push(rod(V(A.x, A.y, A.z - 0.30), V(A.x, A.y, A.z + 0.30), 0.065, 12), box(0.26, 0.2, 0.3, A.x, A.y + 0.06, A.z));    // Achse und Achskopf
  const t1 = at(0.52).add(V(-0.15, 0, 0)), t2 = at(L - 0.14).add(V(-0.15, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(-0.17, 0, 0));
  S.push(rod(at(0.52), t1, 0.028, 6), rod(t1, tk, 0.032, 6), rod(tk, t2, 0.032, 6), rod(t2, at(L - 0.14), 0.028, 6));       // Drehmomentschere
  /* Strebe nach hinten zur Lagerachse und Bremsleitungen */
  S.push(rod(at(0.42), V(P.x + 0.62, P.y + 0.05, P.z), 0.055, 10), rod(at(0.42), V(P.x - 0.52, P.y + 0.05, P.z), 0.045, 10));
  [-1, 1].forEach(k => H.push(tube([at(0.06).add(V(0.11, 0, 0)), at(0.5).add(V(0.13, 0, 0.02 * k)), at(L - 0.2).add(V(0.11, 0, 0.05 * k)), V(A.x + 0.05, A.y + 0.08, A.z + 0.22 * k)], 0.011, { rs: 5 })));
  const T1 = [], W1 = [], B1 = [];
  [-0.43, 0.43].forEach(dz => {
    const z = A.z + dz, o = dz > 0 ? 1 : -1;
    const t = tyreGeo(0.508, 0.368, 0.245); t.translate(A.x, A.y, z); T1.push(t);
    const w = wheelGeo(0.508, 0.368, 0.245); if (o < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, z); W1.push(w);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; W1.push(cyl(0.011, 0.011, 0.03, 'z', A.x + 0.17 * Math.cos(a), A.y + 0.17 * Math.sin(a), z + o * 0.11, 6)); }
    if (o > 0) W1.push(cyl(0.235, 0.235, 0.02, 'z', A.x, A.y, z + 0.17, 32));                                          // Radkappe aussen
    B1.push(cyl(0.21, 0.21, 0.17, 'z', A.x, A.y, z - o * 0.07, 24));
  });
  /* Beinklappe: deckt im eingefahrenen Zustand den Schlitz in Flügel und Verkleidung */
  const nrm = V(0, d.z, -d.y), LD = gridGeo([-0.19, 0.19], range(0.04, 0.92, 6), (w, k) => { const q = P.clone().addScaledVector(d, k).addScaledVector(nrm, 0.15); return [q.x + w * (1 - 0.1 * k), q.y, q.z]; });
  const mD = c.m(0xe3e6e9, paint({ side: T.DoubleSide, rough: 0.45 }));
  SIDES.forEach(side => {
    const pv = pivot(c.g, sideV(P, side), sideV(P, side).add(V(1, 0, 0)), side), nm = side > 0 ? ' links' : ' rechts';
    const add = (list, m, sub) => c.add(sideGeo(merge(list), side), m, pv.inner, sub + nm);
    add(S, mS, 'Shock strut and braces'); add(C, mC, 'Piston tube'); add(H, mH, 'Brake lines'); add(T1, mT, 'Tyres 40 × 14.5-19'); add(W1, mW, 'Rims and hubcap'); add(B1, mB, 'Steel brakes');
    c.add(sideGeo(LD, side), mD, pv.inner, 'Leg door' + nm);
    pv.side = side; ANIM.gearM.push(pv);
    /* Einfahrzylinder: Gehäuse fest im Flügel, Kolbenstange am Bein */
    const S1 = sideV(V(15.80, -1.25, 1.75), side), arm = V(0.25, 0, 0);
    const tubeM = stick(mS, 0.07, 12, c.g, 'Retraction actuator' + nm), rodM = stick(mC, 0.04, 10, c.g, 'Retraction actuator' + nm);
    GEAR.act.push({ pv, side, S1, loc: at(0.3).add(arm), tubeM, rodM });
  });
  /* Längen des Einfahrzylinders aus den Endlagen */
  GEAR.act.forEach(a => {
    const p = q => sideV(q, a.side), w = ang => { const v = p(a.loc).sub(a.pv.A); v.applyAxisAngle(V(1, 0, 0), ang * a.side); return v.add(a.pv.A); };
    const d0 = w(0).distanceTo(a.S1), d1 = w(GEAR.MR).distanceTo(a.S1); a.Lt = Math.min(d0, d1) * 0.96; a.Lr = Math.max(Math.max(d0, d1) - a.Lt + 0.06, 0.2); a.w = w;
  });
  /* 737: keine Hauptfahrwerksklappen, nur dunkle Gummidichtung um die Radmulde */
  if (false) { const tA = bfT(22, MDOOR.z0), tB = bfT(22, MDOOR.z1), mI = c.m(0x8f9a8a, { metal: 0.2, rough: 0.7, side: T.BackSide });
  SIDES.forEach(side => {
    const ts = side > 0 ? range(tA, tB, 10) : range(PI - tB, PI - tA, 10);
    const g = gridGeo(stepsBy(MLG_BAY.x0 + 0.01, MLG_BAY.x1 - 0.01, 0.2), ts, (xx, t) => bfPt(xx, t, 0.006));
    const h0 = bfPt(MLG_BAY.x0, side > 0 ? tA : PI - tA, 0.006), pv = pivot(c.g, V(MLG_BAY.x0, h0[1], h0[2]), V(MLG_BAY.x1, h0[1], h0[2]), side);
    c.add(g, mD, pv.inner, 'Gear door' + (side > 0 ? ' links' : ' rechts')); c.add(g, mI, pv.inner, 'Gear door, inside', { cast: false });
    ANIM.mDoors.push(pv);
  }); }
})();

c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0x9aa7b3, cast: true, recv: true, anchor: [3.95, -2.6, 0.6],
  text: 'The nose gear with two small wheels retracts forward into the well under the cockpit; the airflow helps with emergency extension. It is steered hydraulically (system A) with the hand wheel (tiller) to the left of the captain up to about 78°, with the pedals only a few degrees. The forward doors close again after extension; the aft doors are linked to the leg. With the gravel kit the leg carried a gravel deflector that kept stones away from fuselage and engines.',
  facts: [['Tyres', '24 × 7.7'], ['Steering', 'approx. ±78° tiller, a few degrees with the pedals'], ['Retraction', 'forward, hydraulics A'], ['Steering hydraulics', 'System A'], ['Gravel kit', 'Deflector on the nose wheel (option)']],
  parts: ['Shock strut', 'Steering', 'Drag strut', 'Wheels', 'Lights', 'Forward doors', 'Aft doors', 'Gear bay']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x1b1d20, { metal: 0, rough: 0.88 }), mW = c.m(0xb9bec4, { metal: 0.75, rough: 0.32 });
  const P = GEAR.NP, A = GEAR.NA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const pv = pivot(c.g, P, P.clone().add(V(0, 0, 1)), 1); ANIM.gearN = pv;
  const S = [rod(at(-0.08), at(1.0), 0.09, 16), cyl(0.065, 0.065, 0.6, 'z', P.x, P.y, P.z, 12), box(0.24, 0.22, 0.28, P.x, P.y, 0)];
  S.push(rod(at(0.55).add(V(0, 0, -0.1)), at(0.55).add(V(0, 0, 0.1)), 0.11, 18));                                      // Lenkmanschette
  SIDES.forEach(s => S.push(rod(at(0.45).add(V(0.05, 0, 0.13 * s)), at(0.62).add(V(-0.28, 0, 0.16 * s)), 0.035, 8)));          // Lenkzylinder
  S.push(rod(V(A.x, A.y, -0.12), V(A.x, A.y, 0.12), 0.045, 10), box(0.2, 0.16, 0.16, A.x, A.y + 0.06, 0), box(0.12, 0.06, 0.08, A.x - 0.17, A.y + 0.02, 0));
  const t1 = at(1.0).add(V(-0.13, 0, 0)), t2 = at(L - 0.13).add(V(-0.13, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(-0.16, 0, 0));
  S.push(rod(at(1.0), t1, 0.022, 6), rod(t1, tk, 0.025, 6), rod(tk, t2, 0.025, 6), rod(t2, at(L - 0.13), 0.022, 6));
  const lp = at(0.85).add(V(-0.17, 0, 0)); S.push(box(0.06, 0.06, 0.32, lp.x + 0.03, lp.y, 0));
  c.add(merge(S), mS, pv.inner, 'Shock strut, steering and axle');
  c.add(rod(at(0.98), at(L - 0.06), 0.068, 14), mC, pv.inner, 'Piston tube');
  const T1 = [], W1 = [];
  [-0.17, 0.17].forEach(dz => { const t = tyreGeo(0.305, 0.196, 0.14); t.translate(A.x, A.y, dz); T1.push(t); const w = wheelGeo(0.305, 0.196, 0.14); if (dz < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, dz); W1.push(w); });
  c.add(merge(T1), mT, pv.inner, 'Tyres 24 × 7.7'); c.add(merge(W1), mW, pv.inner, 'Rims');
  const LT = []; [-0.1, 0.1].forEach(z => LT.push(cyl(0.05, 0.04, 0.09, 'x', lp.x - 0.04, lp.y, z, 14)));
  c.add(merge(LT), c.m(0xf3f0e2, { metal: 0.3, rough: 0.2, glow: 0x6a6658, gi: 0.4 }), pv.inner, 'Taxi lights');
  /* Knickstrebe: oben vorn im Schacht, unten am Bein */
  GEAR.brace = { S1: V(3.10, -0.78, 0), loc: at(0.45), a: 0, b: 0, m1: stick(mS, 0.045, 10, c.g, 'Drag strut'), m2: stick(mS, 0.045, 10, c.g, 'Drag strut') };
  const B = GEAR.brace, L0 = B.loc.distanceTo(B.S1); B.a = L0 * 0.5; B.b = L0 * 0.5 + 1e-4;
  /* Schacht */
  const nb = NLG_BAY, mBay = c.m(0x3b4249, { metal: 0.3, rough: 0.7 }), Y1 = -0.60, BW = [];
  const yb = x => FB(x) + 0.03;
  BW.push(gridGeo(stepsBy(nb.x0, nb.x1, 0.25), [-nb.hz, nb.hz], (x, z) => [x, Y1, z]));
  SIDES.forEach(s => BW.push(gridGeo(stepsBy(nb.x0, nb.x1, 0.25), [0, 1], (x, k) => [x, lerp(yb(x), Y1, k), nb.hz * s])));
  [nb.x0, nb.x1].forEach(x => BW.push(gridGeo([-nb.hz, nb.hz], [0, 1], (z, k) => [x, lerp(yb(x), Y1, k), z])));
  c.add(merge(BW), mBay, null, 'Gear bay', { cast: false });
  /* Klappen: vorn schliessen nach dem Fahren, hinten bleiben bei ausgefahrenem Fahrwerk offen */
  const mD = c.m(0xffffff, paint({ map: SKIN.tex, side: T.FrontSide })), mI = c.m(0x8f9a8a, { metal: 0.2, rough: 0.7, side: T.BackSide });
  [[nb.x0 + 0.01, nb.xm - 0.01, ANIM.nDoorsF, 'Forward nose gear door'], [nb.xm + 0.01, nb.x1 - 0.01, ANIM.nDoorsA = [], 'Aft nose gear door']].forEach(q => SIDES.forEach(side => {
    const tz = x => tOfZ(x, nb.hz - 0.01, false), tt = (x, k) => side > 0 ? lerp(-PI / 2, tz(x), k) : lerp(-PI / 2, -PI - tz(x), k);
    const g = gridGeo(stepsBy(q[0], q[1], 0.15), range(0, 1, 6), (x, k) => fpt(x, tt(x, k), 0.005), { uv: (x, k) => { const t = tt(x, k); return skinUV(x, t < -PI / 2 ? t + TAU : t); }, flip: side < 0 });
    const a = fpt(q[0], tt(q[0], 1), 0.005), b = fpt(q[1], tt(q[1], 1), 0.005), p = pivot(c.g, V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), side);
    c.add(g, mD, p.inner, q[3] + (side > 0 ? ' links' : ' rechts')); c.add(g, mI, p.inner, q[3] + ', inside', { cast: false });
    q[2].push(p);
  }));
})();

/* Fahrwerk in Stellung g (1 = ausgefahren und verriegelt, 0 = eingefahren). Klappen öffnen nur während der Bewegung */
const _xA = V(1, 0, 0), _zA = V(0, 0, 1);
function poseGear(g) {
  const r = sstep(0.15, 0.85, g), door = sstep(0, 0.15, g) * (1 - sstep(0.85, 1, g)), ang = 1 - r;
  ANIM.gearM.forEach(p => setPivot(p, GEAR.MR * ang * p.side));
  if (ANIM.gearN) setPivot(ANIM.gearN, GEAR.NR * ang);
  ANIM.mDoors.forEach(p => setPivot(p, 88 * D2R * door * p.side));
  ANIM.nDoorsF.forEach(p => setPivot(p, -88 * D2R * door * p.side));
  (ANIM.nDoorsA || []).forEach(p => setPivot(p, -84 * D2R * sstep(0.1, 0.45, g) * p.side));
  GEAR.act.forEach(a => {
    const S2 = a.w(GEAR.MR * ang), dir = S2.clone().sub(a.S1).normalize();
    aim(a.tubeM, a.S1, a.S1.clone().addScaledVector(dir, a.Lt)); aim(a.rodM, S2, S2.clone().addScaledVector(dir, -a.Lr));
  });
  const B = GEAR.brace;
  if (B) { const S2 = B.loc.clone().sub(GEAR.NP).applyAxisAngle(_zA, GEAR.NR * ang).add(GEAR.NP), K = knee(B.S1, S2, B.a, B.b, V(-0.3, -1, 0)); aim(B.m1, B.S1, K); aim(B.m2, K, S2); }
}
/* ====================== TRIEBWERKE: PRATT & WHITNEY JT8D (eigenes Schnittmodell) ======================
   Lokale Achsen: x nach hinten ab der Einlauflippe, y oben, z seitlich; Triebwerksmitte (XE, YE, ±ZE).
   Bauform JT8D-15/-17: Zweiwellen-Mantelstrom mit kleinem Nebenstromverhältnis (ca. 1 : 1), Fan-Kanal über die ganze Länge,
   2-stufiger Fan + 4-stufiger Niederdruckverdichter (N1), 7-stufiger Hochdruckverdichter (N2), 9 Brennkammerrohre,
   1-stufige Hochdruck- und 3-stufige Niederdruckturbine, Mischdüse und Schalen-Schubumkehrer (Target Reverser). */
/* Lage nach Boeing D6-58325-6 (Rev A) 2.2.2: Triebwerksmitte 4,83 m neben der Rumpfmitte; Einlauflippe 11,55 m hinter der Radomspitze
   (rund 1,3 m vor der Flügelnase), Düsenende rund 1 m hinter der Flügelhinterkante */
const XE = 11.55, YE = -1.81, ZE = 4.83;
const ENG_URL = '';
const JT = { R: 0.68, L: 6.05, RV0: 4.75, TP1: 5.62, TILT: 35 * D2R, RVA: 48 * D2R, RVT: 0.95, RVX: 5.51, RVY: 0.30 };
/* Gondelprofil aussen (Radius über x) und Kanal innen; ab RV0 bilden die Umkehrschalen die Aussenhaut, innen läuft das Strahlrohr bis TP1 */
const jtOut = pchip([[0, 0.50], [0.08, 0.565], [0.25, 0.625], [0.6, 0.665], [1.2, 0.68], [3.3, 0.68], [4.2, 0.645], [4.9, 0.585], [5.6, 0.50], [6.05, 0.45]]);
const jtIn = pchip([[0, 0.50], [0.08, 0.46], [0.35, 0.455], [0.85, 0.515], [1.3, 0.53], [3.6, 0.55], [4.4, 0.50], [5.2, 0.43], [5.62, 0.40], [6.05, 0.40]]);
const jtCore = pchip([[1.25, 0.30], [1.6, 0.34], [2.3, 0.33], [2.4, 0.37], [3.0, 0.38], [3.5, 0.40], [4.2, 0.30], [4.9, 0.10]]);
/* Aussenhaut der Gondel: unten etwas tiefer, wo der Geräteträger unter dem Fan-Gehäuse sitzt (a = 0 seitlich, PI/2 oben) */
const jtSkin = (x, a) => jtOut(x) * (1 + 0.075 * Math.pow(Math.max(0, -Math.sin(a)), 2) * sstep(0.5, 1.4, x) * (1 - sstep(2.6, 4.0, x)));
function buildJT8D(no, side) {
  const root = new T.Group(), comps = [], byId = {}, SPIN = [];
  const mk = (id, name, spool, inner) => { const c = { id, name, spool: spool || 0, g: new T.Group(), stat: new T.Group(), rot: new T.Group(), inner: !!inner }; c.g.add(c.stat, c.rot); root.add(c.g); comps.push(c); byId[id] = c; return c; };
  const add = (c, geo, m, rot) => { const me = new T.Mesh(geo, m); (rot ? c.rot : c.stat).add(me); return me; };
  const shell = (f, x0, x1, n, seg) => lathe(range(x0, x1, n).map(x => [f(x), x]), seg || 40, 'x');
  const AS = range(0, TAU, 48);
  const skin = (x0, x1, n) => gridGeo(range(x0, x1, n), AS, (x, a) => { const r = jtSkin(x, a); return [x, r * Math.sin(a), r * Math.cos(a)]; }, { seam: true });
  const disc = (x, r0, r1, w) => lathe([[r0, x - w / 2], [r1, x - w / 2], [r1, x + w / 2], [r0, x + w / 2]], 32, 'x');
  /* Schaufelkranz: n Schaufeln von r0 bis r1 in Station x, Sehne ch, Anstellung st (positiv = Verdichter, negativ = Turbine; die Vorderkante zeigt in Drehrichtung, oben nach -z) */
  function blades(x, r0, r1, n, ch, st, th) {
    const L = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, g = new T.BoxGeometry(ch, r1 - r0, th || 0.008); g.translate(0, (r0 + r1) / 2, 0); g.rotateX(0); g.applyMatrix4(new T.Matrix4().makeRotationY(-st)); g.rotateX(a); g.translate(x, 0, 0); L.push(g); }
    return merge(L);
  }
  const mPaint = mat(NIGHT, paint({ rough: 0.4 })), mLip = mat(0xd9dde1, { metal: 1, rough: 0.16 }), mDuct = mat(0x7d858d, { metal: 0.5, rough: 0.5 });
  const mLine = mat(0x8a939b, { metal: 0.6, rough: 0.4 });
  /* Einlauf mit polierter Lippe */
  const inlet = mk('inlet', 'Air intake');
  add(inlet, skin(0.06, 0.9, 16), mPaint); add(inlet, shell(jtIn, 0.06, 0.9, 16), mDuct);
  add(inlet, lathe(range(0, 1, 14).map(f => [lerp(jtIn(0.06), jtOut(0.06), (1 - Math.cos(PI * f)) / 2), 0.06 - 0.06 * Math.sin(PI * f)]), 40, 'x'), mLip);
  /* Fan-Verkleidung und Fan-Kanal bis zum Strahlrohr */
  const cowl = mk('fancowl', 'Nacelle and fan duct');
  add(cowl, skin(0.9, JT.RV0, 30), mPaint); add(cowl, shell(jtIn, 0.9, JT.RV0, 30), mDuct);
  /* Stösse: Einlauf/Klappen, zwischen den Wartungsklappen, vor dem Umkehrer; dazu die Trennfuge der Klappen unten */
  const ring = x => gridGeo([x - 0.004, x, x + 0.004], AS, (xx, a) => { const r = jtSkin(xx, a) + (xx === x ? 0.004 : 0.0015); return [xx, r * Math.sin(a), r * Math.cos(a)]; });
  add(cowl, merge([0.92, 2.35, 3.75].map(ring).concat([gridGeo(range(0.95, 3.72, 20), [-0.006, 0, 0.006], (x, w) => [x, -jtSkin(x, -PI / 2) - (w ? 0.0015 : 0.004), w])])), mLine);
  /* Auslässe unten an der Gondel: Kühlluft des Generatorantriebs und Entwässerung */
  add(cowl, merge([rbox(0.34, 0.05, 0.16, 0.02, 2.05, -jtSkin(2.05, -PI / 2) - 0.005, 0.2), cyl(0.018, 0.018, 0.09, 'y', 2.9, -jtSkin(2.9, -PI / 2) - 0.03, 0, 8), cyl(0.014, 0.014, 0.07, 'y', 3.15, -jtSkin(3.15, -PI / 2) - 0.02, 0.05, 8)]), mat(0x3b4046, { metal: 0.6, rough: 0.5 }));
  /* Strahlrohr: liegt unter den Umkehrschalen und wird sichtbar, wenn sie nach hinten fahren */
  const mPipe = mat(0x8d8478, { metal: 0.9, rough: 0.42 }), mBkt = mat(0xb4b8bc, { metal: 0.9, rough: 0.34 }), mBktIn = mat(0x4a4744, { metal: 0.7, rough: 0.6, side: T.FrontSide });
  add(cowl, merge([shell(x => jtIn(x) + 0.014, JT.RV0 - 0.02, JT.TP1, 14), shell(jtIn, JT.RV0 - 0.02, JT.TP1, 14), lathe([[jtIn(JT.TP1), JT.TP1], [jtIn(JT.TP1) + 0.014, JT.TP1]], 40, 'x'),
    lathe([[jtIn(JT.RV0) + 0.014, JT.RV0], [jtOut(JT.RV0), JT.RV0]], 40, 'x'), lathe([[jtIn(5.0) + 0.012, 4.99], [jtIn(5.0) + 0.022, 5.0], [jtIn(5.0) + 0.012, 5.01]], 40, 'x')]), mPipe);
  /* Schubumkehrer (Target Reverser): zwei Schalen bilden im Flug das Gondelende. Die Trennebene ist um 35° aus der Waagrechten gedreht,
     damit der umgelenkte Strahl innen über und aussen unter dem Flügel wegbläst und die Klappen nicht anhebt. Zum Umkehren fahren die
     Schalen an Lenkern nach hinten und klappen hinter der Düse zusammen. Alles Folgende im gedrehten System (y' senkrecht zur Trennebene) */
  const rev = mk('reverser', 'Target-type thrust reverser');
  const tg = new T.Group(); tg.rotation.x = -JT.TILT * (side || 1); rev.stat.add(tg);
  /* Hinterkante der Schale: so geschnitten, dass sie ausgefahren in der Trennebene liegt (im Flug die «Fischmaul»-Form des Gondelendes) */
  const sR = Math.sin(JT.RVA), cR = Math.cos(JT.RVA);
  const xEnd = sa => Math.min(JT.L, JT.RVX + ((jtOut(JT.L) * sa - JT.RVY) * cR + JT.RVY) / sR);
  const bucket = () => {
    const as = range(0.012, PI - 0.012, 22), us = range(0, 1, 12), xx = (u, a) => lerp(JT.RV0, xEnd(Math.sin(a)), u);
    const out = gridGeo(us, as, (u, a) => { const x = xx(u, a), r = jtOut(x); return [x, r * Math.sin(a), r * Math.cos(a)]; });
    const inn = gridGeo(us, as, (u, a) => { const x = xx(u, a), r = jtOut(x) - 0.028; return [x, r * Math.sin(a), r * Math.cos(a)]; }, { flip: true });
    const rim = gridGeo(as, [0, 1], (a, k) => { const x = xx(1, a), r = jtOut(x) - 0.028 * k; return [x, r * Math.sin(a), r * Math.cos(a)]; }, { flip: true });
    const front = gridGeo(as, [0, 1], (a, k) => { const r = jtOut(JT.RV0) - 0.028 * k; return [JT.RV0, r * Math.sin(a), r * Math.cos(a)]; });
    const edge = z => gridGeo(us, [0, 1], (u, k) => { const a = z > 0 ? 0.012 : PI - 0.012, x = xx(u, a), r = jtOut(x) - 0.028 * k; return [x, r * Math.sin(a), r * Math.cos(a)]; }, { flip: z < 0 });
    /* Versteifungen innen */
    const ribs = [0.25, 0.55, 0.85].map(u => gridGeo([-0.012, 0, 0.012], as, (w, a) => { const x = xx(u, a) + w, r = jtOut(x) - 0.028 - (w ? 0 : 0.022); return [x, r * Math.sin(a), r * Math.cos(a)]; }, { flip: true }));
    return { out: merge([out, rim, front, edge(1), edge(-1)]), inn: merge([inn].concat(ribs)) };
  };
  const BK = bucket(), RV = [];
  const mLink = mat(0xc9ced3, { metal: 0.9, rough: 0.3 });
  [1, -1].forEach(u => {
    const pv = new T.Group(); pv.position.set(JT.RVX, JT.RVY * u, 0); tg.add(pv);
    const inner = new T.Group(); inner.position.set(-JT.RVX, -JT.RVY * u, 0); inner.scale.y = u; pv.add(inner);
    const mo = new T.Mesh(BK.out, mBkt), mi = new T.Mesh(BK.inn, mBktIn);
    inner.add(mo, mi);
    pv.userData.u = u; RV.push(pv);
    /* Lenker: je Seite zwei Stangen vom festen Träger zur Schale */
    pv.userData.links = [];
    [1, -1].forEach(zs => [[4.55, 0.07, 4.95, 0.30], [5.0, 0.07, 5.38, 0.16]].forEach(q => {
      const m = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 8).translate(0, 0.5, 0), mLink); tg.add(m);
      pv.userData.links.push({ m, F: V(q[0], q[1] * u, zs * (jtOut(q[0]) - 0.03)), B: V(q[2], q[3] * u, zs * (jtOut(q[2]) - 0.06)) });
    }));
  });
  /* Feste Träger der Lenker beidseits in der Trennebene: lange, spitz auslaufende Verkleidungen, typisch für die Gondel der 737-200 Advanced */
  const beam = zs => loft(range(0, 1, 16).map(f => { const x = lerp(3.55, 6.3, f), sh = Math.pow(Math.sin(PI * Math.pow(clamp(f, 0.001, 0.999), 0.62)), 0.75), rr = (x < JT.L ? jtOut(x) : jtOut(JT.L) - 0.25 * (x - JT.L)) + 0.035 * sh; return { x, y0: -0.115 * sh - 0.004, y1: 0.115 * sh + 0.004, w: 0.012 + 0.085 * sh, z: zs * (rr - 0.02) }; }), 2.4, 14);
  const mBeam = mat(0xaeb3b8, { metal: 0.85, rough: 0.36 });
  tg.add(new T.Mesh(merge([beam(1), beam(-1)]), mBeam));
  /* Kerntriebwerk innen */
  const mFan = mat(0x59626b, { metal: 0.85, rough: 0.3 }), mLP = mat(0x4f9fd0, { metal: 0.6, rough: 0.35 }), mHP = mat(0x2fb3a8, { metal: 0.6, rough: 0.35 }), mHot = mat(0xd9643a, { metal: 0.6, rough: 0.4 }), mLPT = mat(0xd39a3a, { metal: 0.6, rough: 0.4 });
  /* Fan: beim JT8D steht vorn ein fester Nasenkegel mit 19 Einlaufleitschaufeln, erst dahinter dreht die erste Fan-Stufe.
     Der Fan bleibt auch bei geschlossener Gondel sichtbar (Blick in den Einlauf) */
  const fan = mk('fan', 'Fan (2 stages) with inlet guide vanes', 1, false);
  const mDome = mat(0x8f979e, { metal: 0.75, rough: 0.38 });
  add(fan, lathe([[0.001, 0.50], [0.05, 0.515], [0.11, 0.565], [0.165, 0.66], [0.195, 0.80], [0.2, 0.93]], 28, 'x'), mDome);
  add(fan, blades(0.86, 0.19, jtIn(0.86) + 0.004, 19, 0.13, 0.0, 0.016), mDome);
  add(fan, merge([blades(1.02, 0.19, 0.505, 27, 0.11, 0.55, 0.012), blades(1.2, 0.2, 0.51, 33, 0.09, 0.6, 0.01), disc(1.02, 0.05, 0.2, 0.08), disc(1.2, 0.05, 0.21, 0.07)]), mFan, true);
  /* dunkle Blende hinter dem Fan, damit der Blick in den Einlauf nicht durch das Triebwerk fällt */
  const blind = mk('blind', 'Fan (2 stages) with inlet guide vanes'); blind.closedOnly = true;
  add(blind, lathe([[0.2, 1.29], [jtIn(1.29) - 0.002, 1.29]], 32, 'x'), mat(0x14171a, { metal: 0.2, rough: 0.9 }));
  const lpc = mk('lpc', 'Low-pressure compressor (4 stages)', 1, true);
  const L1 = []; [1.36, 1.44, 1.52, 1.60].forEach((x, i) => { L1.push(blades(x, 0.2, 0.31 - i * 0.004, 40 + i * 4, 0.05, 0.6, 0.006), disc(x, 0.05, 0.2, 0.04)); });
  add(lpc, merge(L1), mLP, true);
  const hpc = mk('hpc', 'High-pressure compressor (7 stages)', 2, true);
  const H1 = []; for (let i = 0; i < 7; i++) { const x = 1.72 + i * 0.085; H1.push(blades(x, 0.21, 0.30 - i * 0.008, 48 + i * 4, 0.04, 0.65, 0.005), disc(x, 0.09, 0.21, 0.035)); }
  add(hpc, merge(H1), mHP, true);
  const casing = mk('casing', 'Case and diffuser', 0, true);
  add(casing, shell(x => jtCore(x) + 0.008, 1.28, 4.85, 30), mat(0x9aa3ac, { metal: 0.7, rough: 0.4, op: 0.28 }));
  const comb = mk('comb', 'Combustor (9 cans in a ring)', 0, true);
  const CB = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, g = cyl(0.07, 0.06, 0.62, 'x', 2.68, 0, 0, 14); g.translate(0, 0.27 * Math.sin(a), 0.27 * Math.cos(a)); CB.push(g); }
  CB.push(lathe([[0.17, 2.36], [0.2, 2.36], [0.2, 3.0], [0.17, 3.0]], 24, 'x'));
  add(comb, merge(CB), mHot);
  const hpt = mk('hpt', 'High-pressure turbine (1 stage)', 2, true);
  add(hpt, merge([blades(3.08, 0.24, 0.355, 60, 0.04, -0.6, 0.008), disc(3.08, 0.08, 0.24, 0.06)]), mHot, true);
  const lpt = mk('lpt', 'Low-pressure turbine (3 stages)', 1, true);
  const T3 = []; [3.22, 3.33, 3.44].forEach((x, i) => T3.push(blades(x, 0.24, 0.37 + i * 0.012, 70 + i * 6, 0.045, -0.55, 0.008), disc(x, 0.05, 0.24, 0.05)));
  add(lpt, merge(T3), mLPT, true);
  const shafts = mk('shafts', 'Shafts N1 and N2', 0, true);
  add(shafts, cyl(0.045, 0.045, 2.6, 'x', 2.25, 0, 0, 12), mat(0x4c8fd9, { metal: 0.7, rough: 0.3 }));
  add(shafts, cyl(0.085, 0.085, 1.45, 'x', 2.4, 0, 0, 14, true), mat(0xe27b3b, { metal: 0.7, rough: 0.3 }));
  const mixer = mk('mixer', 'Mixer and nozzle', 0, true);
  add(mixer, merge([shell(jtCore, 3.5, 4.85, 16), lathe(range(0, 1, 8).map(f => [0.18 * (1 - f) + 0.02, 3.55 + 0.9 * f]), 16, 'x')]), mat(0x7c746a, { metal: 0.85, rough: 0.45 }));
  /* Anbaugeräte unten am Fan-Gehäuse */
  const agb = mk('agb', 'Accessories: gearbox, generator with CSD, hydraulic pump, fuel control unit, starter, oil tank', 0, true);
  const mAcc = mat(0xd9a54a, { metal: 0.5, rough: 0.45 });
  add(agb, merge([rbox(0.7, 0.12, 0.22, 0.03, 1.75, -0.47, 0), cyl(0.11, 0.11, 0.34, 'x', 1.55, -0.52, 0.17, 16), cyl(0.09, 0.09, 0.28, 'x', 1.95, -0.52, -0.15, 16), cyl(0.07, 0.07, 0.22, 'x', 2.15, -0.5, 0.12, 14), rbox(0.24, 0.16, 0.18, 0.03, 1.35, -0.48, -0.12), sph(0.09, 2.35, -0.44, 0.2, 1.4, 1, 1)]), mAcc);
  /* Wirbelauflöser unter dem Einlauf (Kiespisten-Option der -200) */
  const vd = mk('vortex', 'Vortex dissipator at the inlet (gravel kit)', 0, false);
  add(vd, merge([rod(V(0.25, -0.58, 0), V(-0.12, -0.78, 0), 0.028, 8), sph(0.034, -0.12, -0.78, 0, 1, 1, 1, 8, 6)]), mat(0xc0c5ca, { metal: 0.8, rough: 0.3 }));
  /* k = 0 im Flug, 1 voll umgelenkt: Schalen fahren um RVT nach hinten und schwenken um RVA zusammen */
  const _q = V(), _zR = V(0, 0, 1);
  function setReverser(k) {
    const kk = k * k * (3 - 2 * k), tr = sstep(0, 0.6, k) * JT.RVT;
    RV.forEach(pv => {
      const u = pv.userData.u, ang = -u * JT.RVA * kk;
      pv.rotation.z = ang; pv.position.x = JT.RVX + tr;
      pv.userData.links.forEach(l => { _q.set(l.B.x - JT.RVX, l.B.y - JT.RVY * u, l.B.z).applyAxisAngle(_zR, ang); _q.x += JT.RVX + tr; _q.y += JT.RVY * u; aim(l.m, l.F, _q); });
    });
  }
  setReverser(0);
  return { root, comps, byId, SPIN, setReverser, getFlame: () => null, no };
}

comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE + 0.5, YE + 0.9, ZE + 0.5], engine: true,
  text: 'The slim, long nacelle is typical of the 737-200: the fan duct runs the full length of the engine to the mixer nozzle. At the front is the inlet, de-iced with bleed air, at the rear the target-type thrust reverser. In flight its two buckets form the end of the nacelle; for reverse thrust they travel aft on links and close behind the nozzle, turning the whole jet forward. The buckets are rotated 35° from the horizontal so that the jet blows inboard over and outboard under the wing instead of lifting the flaps. For this the Advanced version got a nacelle about one metre longer. Hide the nacelle and the JT8D lies exposed with all its stages.',
  facts: [['Length', 'approx. 6 m with thrust reverser'], ['Intake', 'Aluminium lip, anti-iced with bleed air'], ['Thrust reverser', 'Target type: two buckets turn the whole jet'], ['Ground clearance', 'approx. 0.5 m']],
  parts: ['Air intake', 'Nacelle and fan duct', 'Target-type thrust reverser']
});
comp({
  id: 'triebwerk', name: 'Pratt & Whitney JT8D engine', short: 'JT8D', cat: 'Engines', ata: '72', color: 0x9fb4c8, anchor: [XE + 2.6, YE - 0.1, ZE + 0.9], engine: true,
  text: 'Two JT8Ds, a first-generation two-spool turbofan with a low bypass ratio (about 1:1). The low-pressure shaft (N1) carries the 2-stage fan and 4 further compressor stages and is driven by 3 turbine stages; the high-pressure shaft (N2) carries 7 compressor stages and 1 turbine stage. The combustor consists of 9 individual flame tubes in a ring (can-annular combustor). It is controlled hydromechanically via a fuel control unit, without a computer. The JT8D is loud and smokes visibly; with over 14,000 built it was one of the most produced jet engines.',
  facts: [['Take-off thrust', '64–71 kN (JT8D-9A to -17)'], ['Bypass ratio', 'approx. 1:1'], ['Stages', '2 Fan + 4 ND + 7 HD | 1 HD + 3 ND'], ['Combustor', '9 flame tubes (can-annular)'], ['Control', 'hydromechanical, thrust levers with EPR indication']],
  parts: ['Fan', 'Low-pressure compressor', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Shafts', 'Mixer and nozzle']
});
comp({
  id: 'anbau', name: 'Engine accessories', short: 'Accessories', cat: 'Engines', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.9, YE - 0.6, ZE + 0.5], engine: true,
  text: 'At the bottom of the fan case a gearbox drives the accessories: the generator with constant speed drive (CSD), the system A hydraulic pump, the fuel pump with hydromechanical fuel control unit (FCU), the air starter and the oil pumps. The starter turns with bleed air from the APU, from the other engine or from a ground cart.',
  facts: [['Generator', 'approx. 40 kVA, regulated to 400 Hz via CSD'], ['Hydraulic pump', 'System A on both engines'], ['Control', 'hydromechanical fuel control unit (FCU)'], ['Starting', 'Air starter, bleed air from APU, other engine or ground cart']],
  parts: ['Gearbox', 'Generator with CSD', 'Hydraulic pump', 'Fuel control unit', 'Starter', 'Oil tank']
});
c = comp({
  id: 'pylone', name: 'Engine mount', short: 'Mounting', cat: 'Engines', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 2.4, YE + 0.8, ZE + 0.2], engine: true,
  text: 'Unlike on modern jets, the JT8D hangs almost without a pylon directly under the wing: a short strut connects the top of the nacelle to the wing box. This makes the 737 sit low, and baggage can be loaded without equipment. The price: little ground clearance, which is why later 737s with larger engines needed flattened inlets. Fuel, bleed air, hydraulics and cables run through the mounting.',
  facts: [['Design', 'short strut, nacelle directly under the wing'], ['Lines', 'Fuel, bleed air, hydraulics, electrics'], ['Consequence', 'low fuselage, little nacelle ground clearance']],
  parts: ['Strut', 'Fairing', 'Firewall']
});
(function () {
  /* Verkleidung von der Gondeloberseite bis an die Flügelunterseite; vor der Flügelnase steigt sie als kurzer Träger zur Vorderkante an */
  const le = W.le(ZE), ch = W.ch(ZE);
  const lowY = x => foilPt(W, ZE, clamp((x - le) / ch, 0, 0.98), -1)[1];
  const secs = stepsBy(0.7, 5.0, 0.1).map(s => {
    const x = XE + s, nac = YE + jtOut(s), top = x < le ? lerp(nac + 0.02, W.yr(ZE) - 0.01, Math.pow(sstep(XE + 0.7, le + 0.05, x), 0.8)) : Math.max(lowY(x) + 0.04, nac + 0.03);
    return { x, y0: nac - 0.08, y1: top, w: s < 1.3 ? lerp(0.02, 0.24, sstep(0.7, 1.3, s)) : s > 4.3 ? lerp(0.24, 0.04, sstep(4.3, 5.0, s)) : 0.24, z: ZE };
  });
  c.add(both(loft(secs, 2.4, 20)), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Strut and fairing');
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', vortex: 'gondel', agb: 'anbau' };
const ENG = [];
SIDES.forEach(side => {
  const E = buildJT8D(side > 0 ? 1 : 2, side); E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g);
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)'), sh = id === 'gondel';
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
/* ====================== COCKPIT DER 737-200: RUNDINSTRUMENTE, STEUERHÖRNER, TRIMMRÄDER ======================
   Instrumentenbrett, Überkopfpaneel und Sockel sind Canvas-Texturen (gezeichnet in mm, Ursprung oben links);
   die Rundinstrumente werden je nach Zustand neu gezeichnet. Augpunkt des Kapitäns lokal ca. (2.92, 1.0, 0.53), in der Welt um (CKX, CKY) verschoben. */
const FONT_P = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const GRN = '#3ce46c', CYN = '#33d3ff', AMB = '#ff9d1e', MAG = '#ff55ee', WHT = '#f1f3f5', YEL = '#ffdf1f', RED = '#ff3a33';
const CKPAN = '#4d5a52', CKPAN2 = '#3f4a44';                 // klassisches Boeing-Grau-Grün der 60er-Jahre
const CFL = FLOOR;
/* Das Cockpit ist lokal gebaut und als Ganzes nach vorn und unten gesetzt (Fotoabgleich: Frontscheibe ab 1,6 m hinter der Nase, Unterkante 0,47 m über der Rumpfmitte) */
const CKX = -0.40, CKY = -0.22;
const hW = (x, y, i) => halfW(x + CKX, y + CKY, i), yZ = (x, z) => yOfZ(x + CKX, z, true) - CKY;
c = comp({
  id: 'cockpit', name: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x5b6b7c, clip: true, cast: true, recv: true, anchor: [2.05, 0.7, 0.8],
  text: 'A classic 1960s cockpit: round dials instead of screens, control columns with cables instead of sidesticks. In front of each pilot is the "T" of airspeed indicator, attitude indicator (ADI), altimeter and below them the heading indicator (HSI); plus vertical speed indicator and radio magnetic indicator (RMI). In the middle are the engine instruments: engine pressure ratio EPR (the thrust parameter on the JT8D), N1, exhaust gas temperature EGT, N2 and fuel flow, next to them the flap indicator and gear lever. On the pedestal are the thrust and reverse levers, flap and speed brake levers and the large trim wheels, which visibly turn when trimming. Many early -200s still had a third seat for the flight engineer; in the two-crew cockpit the overhead panel takes over his switches.',
  facts: [['Crew', '2 pilots (early operators: plus flight engineer)'], ['Displays', 'Round dials, electromechanical'], ['Controls', 'Control columns, cables, hydraulic power control units'], ['Autopilot', 'Sperry SP-77 or SP-177'], ['Navigation', '2 VOR/ILS, ADF, DME; later INS or Doppler']],
  parts: ['Instrument panel', 'Round dials', 'Glareshield with autopilot', 'Centre pedestal', 'Thrust levers', 'Trim wheels', 'Control columns', 'Overhead panel', 'Pilot seats']
});
const CKM = {
  S: c.m(0x4d5a52, { metal: 0.1, rough: 0.7 }), SD: c.m(0x3a443f, { metal: 0.1, rough: 0.75 }), G: c.m(0x1e2124, { metal: 0.05, rough: 0.88 }),
  MET: c.m(0xc3c9cf, { metal: 0.9, rough: 0.28 }), BLK: c.m(0x16191c, { metal: 0.15, rough: 0.5 }), GRIP: c.m(0x2a2e33, { metal: 0.1, rough: 0.55 }),
  WH: c.m(0xdfe3e6, { metal: 0.05, rough: 0.5 }), CRM: c.m(0xc9c1a8, { metal: 0.05, rough: 0.6 })
};
const COCKPIT = { thr: [], rev: [], sb: null, flap: null, trim: [], yoke: [], col: [], ped: [], gear: null };
/* Zeichenfläche als Textur */
function ckCanvas(wmm, hmm, k) { const cv = document.createElement('canvas'); cv.width = Math.round(wmm * k); cv.height = Math.round(hmm * k); const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return { cv, x, t, w: wmm, h: hmm, k }; }
const ptxt = (x, s, X, Y, sz, col, al, w, f) => { x.font = (w || 600) + ' ' + sz + 'px ' + (f || FONT_P); x.fillStyle = col || '#e6e8e3'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
/* Rundinstrument: Gehäuse, Skala, Zeiger; f(v) -> Winkel (0 = oben, im Uhrzeigersinn) */
function bezel(x, X, Y, r) { x.fillStyle = '#121416'; x.beginPath(); x.arc(X, Y, r + 3.5, 0, TAU); x.fill(); x.strokeStyle = '#6b726d'; x.lineWidth = 1.2; x.stroke(); x.fillStyle = '#0b0c0d'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { x.fillStyle = '#2b2f2c'; x.beginPath(); x.arc(X + q[0] * (r + 2), Y + q[1] * (r + 2), 1.4, 0, TAU); x.fill(); }); }
function needle(x, X, Y, a, r, col, w) { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = col || '#f3f3ee'; x.beginPath(); x.moveTo(-(w || 1.4), 4); x.lineTo(0, -r); x.lineTo(w || 1.4, 4); x.closePath(); x.fill(); x.restore(); x.fillStyle = '#333'; x.beginPath(); x.arc(X, Y, 2.2, 0, TAU); x.fill(); }
function dialG(x, X, Y, r, o) {
  bezel(x, X, Y, r);
  const a0 = o.a0, a1 = o.a1, f = v => a0 + (a1 - a0) * (v - o.min) / (o.max - o.min);
  if (o.arcs) o.arcs.forEach(q => { x.strokeStyle = q[2]; x.lineWidth = 2.2; x.beginPath(); x.arc(X, Y, r - 2.5, f(q[0]) - PI / 2, f(q[1]) - PI / 2); x.stroke(); });
  for (let v = o.min; v <= o.max + 1e-6; v += o.minor) { const a = f(v) - PI / 2, big = Math.abs(v / o.major - Math.round(v / o.major)) < 1e-6; x.strokeStyle = '#e9ebe6'; x.lineWidth = big ? 1.2 : 0.6; x.beginPath(); x.moveTo(X + Math.cos(a) * (r - (big ? 6 : 3.5)), Y + Math.sin(a) * (r - (big ? 6 : 3.5))); x.lineTo(X + Math.cos(a) * (r - 1), Y + Math.sin(a) * (r - 1)); x.stroke(); if (big && o.lab) { ptxt(x, o.lab(v), X + Math.cos(a) * (r - 12), Y + Math.sin(a) * (r - 12), r * 0.2, '#e9ebe6', 'center', 600); } }
  if (o.title) ptxt(x, o.title, X, Y + r * 0.42, r * 0.2, '#cfd3cc', 'center', 600);
  if (o.dig != null) { x.fillStyle = '#000'; x.fillRect(X - r * 0.42, Y - r * 0.62, r * 0.84, r * 0.26); ptxt(x, o.dig, X, Y - r * 0.49, r * 0.22, '#f0f0ea', 'center', 500, MONO); }
  if (o.v != null) needle(x, X, Y, f(clamp(o.v, o.min, o.max)), r - 4, o.col);
  if (o.flag) { x.fillStyle = '#d8382c'; x.fillRect(X + r * 0.2, Y + r * 0.1, r * 0.5, r * 0.2); ptxt(x, 'OFF', X + r * 0.45, Y + r * 0.2, r * 0.16, '#fff', 'center', 700); }
}
/* Künstlicher Horizont (ADI) und Kurskreisel (HSI) */
function adi(x, X, Y, r, s) {
  bezel(x, X, Y, r); x.save(); x.beginPath(); x.arc(X, Y, r - 1, 0, TAU); x.clip();
  x.translate(X, Y); x.rotate(-s.roll * D2R); const py = s.pitch * r / 30;
  x.fillStyle = '#3f8fd0'; x.fillRect(-2 * r, -2 * r + py, 4 * r, 2 * r); x.fillStyle = '#7a5130'; x.fillRect(-2 * r, py, 4 * r, 2 * r);
  x.strokeStyle = '#fff'; x.lineWidth = 1; x.beginPath(); x.moveTo(-2 * r, py); x.lineTo(2 * r, py); x.stroke();
  for (let p = -20; p <= 20; p += 5) if (p) { const y = py - p * r / 30, w = p % 10 ? r * 0.12 : r * 0.25; x.beginPath(); x.moveTo(-w, y); x.lineTo(w, y); x.stroke(); }
  x.restore();
  x.strokeStyle = '#ffb21f'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - r * 0.55, Y); x.lineTo(X - r * 0.18, Y); x.lineTo(X - r * 0.1, Y + r * 0.08); x.moveTo(X + r * 0.55, Y); x.lineTo(X + r * 0.18, Y); x.lineTo(X + r * 0.1, Y + r * 0.08); x.stroke();
  x.fillStyle = '#ffb21f'; x.fillRect(X - 1.5, Y - 1.5, 3, 3);
  if (s.fd) { x.strokeStyle = MAG; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X - r * 0.4, Y - s.fdp * 2); x.lineTo(X + r * 0.4, Y - s.fdp * 2); x.moveTo(X + s.fdr * 2, Y - r * 0.4); x.lineTo(X + s.fdr * 2, Y + r * 0.4); x.stroke(); }
  ptxt(x, 'ATT', X - r * 0.75, Y - r * 0.8, r * 0.14, '#cfd3cc');
}
function hsi(x, X, Y, r, s) {
  bezel(x, X, Y, r); x.save(); x.translate(X, Y); x.rotate(-s.hdg * D2R);
  for (let h = 0; h < 360; h += 5) { const a = h * D2R - PI / 2, big = h % 10 === 0; x.strokeStyle = '#eee'; x.lineWidth = big ? 1 : 0.6; x.beginPath(); x.moveTo(Math.cos(a) * (r - (big ? 6 : 4)), Math.sin(a) * (r - (big ? 6 : 4))); x.lineTo(Math.cos(a) * (r - 1), Math.sin(a) * (r - 1)); x.stroke(); if (h % 30 === 0) { x.save(); x.rotate(h * D2R); ptxt(x, h === 0 ? 'N' : h === 90 ? 'E' : h === 180 ? 'S' : h === 270 ? 'W' : String(h / 10), 0, -r + 12, r * 0.17, '#eee'); x.restore(); } }
  x.rotate(s.crs * D2R); x.strokeStyle = '#ffd21f'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -r + 14); x.lineTo(0, -r * 0.45); x.moveTo(0, r * 0.45); x.lineTo(0, r - 14); x.stroke();
  x.strokeStyle = MAG; x.beginPath(); x.moveTo(s.dev * r * 0.12, -r * 0.42); x.lineTo(s.dev * r * 0.12, r * 0.42); x.stroke();
  x.restore(); x.fillStyle = '#eee'; x.beginPath(); x.moveTo(X, Y - r - 1); x.lineTo(X - 3, Y - r - 6); x.lineTo(X + 3, Y - r - 6); x.fill();
  x.strokeStyle = '#ffb21f'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, Y - 8); x.lineTo(X, Y + 9); x.moveTo(X - 7, Y - 1); x.lineTo(X + 7, Y - 1); x.moveTo(X - 3.5, Y + 8); x.lineTo(X + 3.5, Y + 8); x.stroke();
}
/* ---------- Instrumentenbrett: 2,10 m breit, 0,60 m hoch ---------- */
const MIPW = 2100, MIPH = 600, MIPK = LOW ? 1.0 : 1.6;
const MIPC = ckCanvas(MIPW, MIPH, MIPK);
const MIP_X0 = 2.36, MIP_X1 = 2.45, MIP_Y0 = 0.68, MIP_Y1 = 0.08, MIP_Z = 0.90;
function drawMIP(s) {
  const x = MIPC.x; x.fillStyle = CKPAN; x.fillRect(0, 0, MIPW, MIPH);
  x.fillStyle = CKPAN2; x.fillRect(820, 0, 460, MIPH);
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; [[20, 10, 780, 560], [820, 10, 460, 560], [1300, 10, 780, 560]].forEach(r => x.strokeRect(r[0], r[1], r[2], r[3]));
  [[1, 570], [-1, 1530]].forEach(q => {
    const cx = q[1], p = q[0] > 0 ? s : s.fo;
    dialG(x, cx - 150, 120, 52, { min: 60, max: 400, a0: -2.6, a1: 2.6, minor: 10, major: 50, lab: v => String(v), v: p.ias, title: 'KNOTS', arcs: [[60, 160, '#fff'], [350, 400, '#d8382c']], col: '#fff' });
    adi(x, cx, 120, 68, p); ptxt(x, p.ap ? 'A/P ENG' : 'A/P DISC', cx, 205, 11, p.ap ? '#ffb21f' : '#6c7470', 'center', 700);
    dialG(x, cx + 150, 120, 52, { min: 0, max: 1000, a0: 0, a1: TAU * 0.999, minor: 20, major: 100, lab: v => v < 1000 ? String(v / 100) : '', v: p.alt % 1000, dig: String(Math.round(p.alt / 10) * 10).padStart(5, ' '), title: 'ALT', col: '#fff' });
    dialG(x, cx - 150, 300, 42, { min: 0, max: 360, a0: 0, a1: TAU * 0.999, minor: 10, major: 90, lab: v => v < 360 ? ['N', 'E', 'S', 'W'][v / 90] : '', v: 0, title: 'RMI', col: '#3fd06e' });
    hsi(x, cx, 300, 60, p);
    dialG(x, cx + 150, 300, 42, { min: -6, max: 6, a0: -2.8, a1: 2.8, minor: 0.5, major: 1, lab: v => String(Math.abs(v)), v: p.vs / 1000, title: 'VERT SPEED', col: '#fff' });
    dialG(x, cx - 280, 120, 32, { min: 0, max: 60, a0: 0, a1: TAU * 0.999, minor: 1, major: 5, lab: v => v < 60 ? String(v / 5 || 12) : '', v: (s.t * 1) % 60, title: 'CLOCK', col: '#fff' });
    ptxt(x, q[0] > 0 ? 'CAPTAIN' : 'FIRST OFFICER', cx, 560, 12, '#aeb6ad', 'center', 700);
    /* Warnleuchten Master Caution / Fire Warning */
    [['FIRE WARN', '#5a1612', '#ff3b30', p.fire], ['MASTER CAUTION', '#4a3207', '#ffaa1f', p.caution]].forEach((w, i) => { const X = cx - 60 + i * 120, Y = 420; x.fillStyle = w[3] ? w[2] : w[1]; x.fillRect(X - 42, Y - 14, 84, 28); ptxt(x, w[0], X, Y, 10, w[3] ? '#1a0b05' : 'rgba(255,255,255,.35)', 'center', 700); });
  });
  /* Mitte: Triebwerksinstrumente zwei Spalten, fünf Reihen */
  ptxt(x, 'ENGINE', 1050, 26, 12, '#c9cfc7', 'center', 700);
  const rows = [['EPR', 1.0, 2.4, 0.2, 0.1, v => v.toFixed(1), 'epr', [[2.1, 2.4, '#d8382c']]], ['N1 %', 0, 110, 10, 5, v => String(v / 10), 'n1', [[100, 110, '#d8382c']]], ['EGT °C', 0, 800, 100, 20, v => String(v / 100), 'egt', [[590, 800, '#d8382c']]], ['N2 %', 0, 110, 10, 5, v => String(v / 10), 'n2', [[100, 110, '#d8382c']]], ['FUEL FLOW', 0, 10, 1, 0.5, v => String(v), 'ff', null]];
  rows.forEach((r, i) => [0, 1].forEach(e => { const X = 985 + e * 130, Y = 82 + i * 92; dialG(x, X, Y, 36, { min: r[1], max: r[2], a0: -2.4, a1: 2.0, minor: r[4], major: r[3], lab: r[5], v: s.eng[e][r[6]], dig: r[6] === 'epr' ? s.eng[e].epr.toFixed(2) : r[6] === 'egt' ? String(Math.round(s.eng[e].egt)) : null, title: r[0], arcs: r[7], col: '#fff' }); }));
  /* Klappenanzeige, Fahrwerkshebel und -lampen */
  dialG(x, 1205, 480, 42, { min: 0, max: 40, a0: -2.6, a1: 2.6, minor: 5, major: 5, lab: v => [0, 1, 2, 5, 10, 15, 25, 30, 40].indexOf(v) >= 0 ? String(v) : '', v: s.flapInd, title: 'FLAPS', col: '#fff' });
  x.fillStyle = '#1b1d1f'; x.fillRect(880, 420, 70, 140); ptxt(x, 'LANDING GEAR', 915, 412, 9, '#c9cfc7', 'center', 700);
  ['L', 'N', 'R'].forEach((g, i) => { const X = 892 + i * 23, Y = 445; x.fillStyle = s.gearDn ? '#38e070' : '#16301c'; x.fillRect(X - 9, Y - 9, 18, 18); x.fillStyle = s.gearTr ? '#ff3b30' : '#3a1210'; x.fillRect(X - 9, Y + 15, 18, 18); ptxt(x, g, X, Y, 9, '#0b0c0d', 'center', 700); });
  ptxt(x, 'UP', 915, 498, 10, '#e6e8e3'); ptxt(x, 'DN', 915, 548, 10, '#e6e8e3');
  ptxt(x, 'LE DEVICES', 1205, 410, 10, '#c9cfc7', 'center', 700); x.fillStyle = s.le > 0.95 ? '#38e070' : s.le > 0.05 ? '#ffaa1f' : '#2a2a20'; x.fillRect(1180, 420, 50, 12);
  ptxt(x, 'STBY', 1060, 545, 10, '#c9cfc7', 'center', 700); adi(x, 1060, 505, 28, { roll: s.roll, pitch: s.pitch });
  MIPC.t.needsUpdate = true;
}
/* ---------- Überkopfpaneel: statische Textur (Schalter, Anzeigen) ---------- */
const OVHW = 820, OVHH = 760, OVHC = ckCanvas(OVHW, OVHH, LOW ? 0.9 : 1.4);
(function () {
  const x = OVHC.x; x.fillStyle = CKPAN; x.fillRect(0, 0, OVHW, OVHH);
  const box2 = (X, Y, w, h, t) => { x.strokeStyle = '#dfe3dc'; x.lineWidth = 1; x.strokeRect(X, Y, w, h); ptxt(x, t, X + w / 2, Y + 9, 10, '#dfe3dc', 'center', 700); };
  const sw = (X, Y, l) => { x.fillStyle = '#16191b'; x.beginPath(); x.arc(X, Y, 6, 0, TAU); x.fill(); x.fillStyle = '#cfd4d6'; x.fillRect(X - 1.6, Y - 13, 3.2, 13); ptxt(x, l, X, Y + 14, 7.5, '#e6e8e3', 'center', 600); };
  const gauge = (X, Y, r, t) => { bezel(x, X, Y, r); needle(x, X, Y, -0.6, r - 3); ptxt(x, t, X, Y + r + 10, 7.5, '#e6e8e3', 'center', 600); };
  box2(20, 20, 380, 200, 'FUEL'); [60, 120, 180, 240, 300, 360].forEach((X, i) => sw(X, 120, ['L FWD', 'L AFT', 'CTR L', 'CTR R', 'R FWD', 'R AFT'][i])); sw(210, 185, 'X FEED');
  gauge(80, 60, 18, 'TEMP'); gauge(330, 60, 18, 'QTY');
  box2(420, 20, 380, 200, 'ELECTRICAL'); gauge(480, 70, 20, 'AC VOLTS'); gauge(560, 70, 20, 'FREQ'); gauge(640, 70, 20, 'DC AMPS'); gauge(720, 70, 20, 'DC VOLTS');
  ['GEN 1', 'APU GEN', 'GRD PWR', 'APU GEN', 'GEN 2'].forEach((t, i) => sw(470 + i * 65, 165, t)); sw(470, 200, 'BUS TRANS');
  box2(20, 240, 380, 160, 'HYDRAULICS'); ['A ENG 1', 'A ENG 2', 'B ELEC 1', 'B ELEC 2'].forEach((t, i) => sw(70 + i * 85, 320, t)); gauge(110, 285, 16, 'PRESS A'); gauge(300, 285, 16, 'PRESS B');
  box2(420, 240, 380, 160, 'FLIGHT CONTROLS'); ['A', 'B', 'STBY RUD', 'ALT FLAPS', 'YAW DAMP'].forEach((t, i) => sw(470 + i * 70, 320, t));
  box2(20, 420, 380, 160, 'ANTI-ICE / WINDOW HEAT'); ['WING', 'ENG 1', 'ENG 2', 'PITOT', 'WINDOW'].forEach((t, i) => sw(60 + i * 72, 500, t));
  box2(420, 420, 380, 160, 'AIR CONDITIONING / BLEED'); ['PACK L', 'ISOL', 'PACK R', 'BLEED 1', 'APU', 'BLEED 2'].forEach((t, i) => sw(460 + i * 62, 500, t)); gauge(610, 455, 15, 'DUCT');
  box2(20, 600, 780, 140, 'LIGHTS · PRESSURIZATION · APU'); ['LAND L', 'LAND R', 'TAXI', 'BEACON', 'NAV', 'STROBE', 'NO SMOKE', 'SEAT BELT'].forEach((t, i) => sw(60 + i * 62, 680, t));
  gauge(600, 650, 18, 'CABIN ALT'); gauge(680, 650, 18, 'DIFF'); sw(740, 690, 'APU START');
  OVHC.t.needsUpdate = true;
})();
/* ---------- Sockel: Funkgeräte und Feuerlöschgriffe ---------- */
const PEDC = ckCanvas(420, 900, LOW ? 1.0 : 1.5);
(function () {
  const x = PEDC.x; x.fillStyle = '#2f3833'; x.fillRect(0, 0, 420, 900);
  const unit = (Y, h, t) => { x.fillStyle = '#1a1d1b'; x.fillRect(16, Y, 388, h - 8); ptxt(x, t, 210, Y + 12, 11, '#cfd4cc', 'center', 700); };
  unit(330, 90, 'VHF COMM 1 · 2'); x.fillStyle = '#e8b04a'; ['118.10', '121.50'].forEach((f, i) => ptxt(x, f, 110 + i * 200, 380, 18, '#ffbc4a', 'center', 500, MONO));
  unit(420, 90, 'VHF NAV 1 · 2'); ['110.50', '113.80'].forEach((f, i) => ptxt(x, f, 110 + i * 200, 470, 18, '#ffbc4a', 'center', 500, MONO));
  unit(510, 80, 'ADF'); ptxt(x, '305', 210, 555, 18, '#ffbc4a', 'center', 500, MONO);
  unit(590, 90, 'TRANSPONDER'); ptxt(x, '7000', 210, 640, 18, '#ffbc4a', 'center', 500, MONO);
  unit(680, 110, 'FIRE · ENG 1 · APU · ENG 2'); [80, 210, 340].forEach(X => { x.fillStyle = '#c7271f'; x.fillRect(X - 40, 720, 80, 30); ptxt(x, 'PULL', X, 735, 11, '#fff', 'center', 700); });
  unit(790, 100, 'STAB TRIM · CUTOUT'); ['MAIN ELEC', 'AUTO PILOT'].forEach((t, i) => { x.fillStyle = '#121416'; x.fillRect(80 + i * 200 - 30, 830, 60, 26); ptxt(x, t, 80 + i * 200, 870, 10, '#cfd4cc'); });
  ptxt(x, 'THRUST', 210, 40, 12, '#cfd4cc', 'center', 700); ptxt(x, 'SPEED BRAKE', 60, 120, 10, '#cfd4cc'); ptxt(x, 'FLAPS', 360, 120, 10, '#cfd4cc');
  [0, 1, 2, 5, 10, 15, 25, 30, 40].forEach((f, i) => ptxt(x, String(f), 392, 150 + i * 18, 9, '#e6e8e3', 'right', 600));
  PEDC.t.needsUpdate = true;
})();
/* Autopilot-Bedienfeld auf dem Blendschutz (SP-77) */
const APC = ckCanvas(700, 90, LOW ? 1.4 : 2.0);
(function () {
  const x = APC.x; x.fillStyle = '#1d2022'; x.fillRect(0, 0, 700, 90); x.fillStyle = CKPAN; x.fillRect(4, 4, 692, 82);
  ptxt(x, 'AUTOPILOT', 350, 14, 11, '#e6e8e3', 'center', 700);
  ['HDG SEL', 'VOR LOC', 'ALT HOLD', 'G/S', 'ENGAGE'].forEach((t, i) => { const X = 80 + i * 135; x.fillStyle = '#121416'; x.fillRect(X - 30, 34, 60, 24); ptxt(x, t, X, 70, 10, '#e6e8e3', 'center', 600); });
  APC.t.needsUpdate = true;
})();

(function () {
  const S = [], SD = [], G = [], BK = [], ME = [];
  const quad = (a, b, c3, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c3, a, c3, d].flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  /* Teppichboden */
  c.add(gridGeo(stepsBy(2.0, 3.3, 0.1), range(-1, 1, 10), (x, u) => [x, CFL + 0.003, u * hW(x, CFL, 0.07)], { flip: true }), c.m(0x2b323a, { metal: 0, rough: 0.96 }), null, 'Cockpit floor');
  /* Instrumentenbrett: leicht nach hinten geneigt, Textur in mm */
  const mipG = gridGeo([0, 1], range(0, 1, 8), (u, v) => { const x = lerp(MIP_X0, MIP_X1, v), y = lerp(MIP_Y0, MIP_Y1, v); return [x, y, lerp(1, -1, u) * Math.min(MIP_Z, hW(x, y, 0.05))]; }, { uv: (u, v) => [u, 1 - v], flip: true });
  const mipM = c.add(mipG, c.m(0xffffff, { map: MIPC.t, metal: 0, rough: 0.55, glow: 0xffffff, gi: 0.08 }), null, 'Instrument panel with round dials');
  mipM.material.emissiveMap = MIPC.t;
  /* Rahmen und Fussraum unter dem Brett */
  SD.push(gridGeo(range(CFL, MIP_Y1, 3), range(-1, 1, 10), (y, u) => [MIP_X1 + 0.02, y, u * Math.min(MIP_Z, hW(MIP_X1, y, 0.06))]));
  /* Blendschutz mit Autopilotfeld */
  { const B0 = cwPt(CWIN[0][0], 1), B1 = cwPt(CWIN[0][1], 1), zB = Math.min(1.0, hW(2.36, 0.72, 0.05));
    G.push(gridGeo(range(-1, 1, 16), range(0, 1, 6), (u, f) => { const a = Math.abs(u), fx = lerp(B0.x, B1.x, a) - CKX - 0.005, fy = lerp(B0.y, B1.y, a) - CKY + 0.004, fz = lerp(B0.z, B1.z, a) * 0.97, x = lerp(2.36, fx, f), y = lerp(0.72, fy, f), z = Math.sign(u) * Math.min(lerp(a * zB, fz, f), hW(x, y, 0.02)); return [x, y, z]; })); }
  G.push(gridGeo(range(-1, 1, 16), [0, 1], (u, f) => [lerp(2.36, 2.38, f), lerp(0.72, 0.68, f), u * Math.min(0.95, hW(2.36, 0.72, 0.05))]));
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [2.355 + 0.004 * v, lerp(0.735, 0.685, v), lerp(0.36, -0.36, u)], { uv: (u, v) => [u, 1 - v], flip: true }), c.m(0xffffff, { map: APC.t, metal: 0, rough: 0.6 }), null, 'Autopilot control panel');
  /* Mittelsockel */
  const PZ = 0.21, PX0 = 2.47, PX1 = 3.35, PY0 = 0.02, PY1 = 0.16;
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => [lerp(PX0, PX1, u), lerp(CFL, u < 0.5 ? PY1 : PY0, v), PZ * sd])));
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(PX1, PX0, v) , lerp(PY0, PY1, sstep(0, 0.35, v)) + 0.001, lerp(PZ, -PZ, u)], { uv: (u, v) => [u, v], flip: true }), c.m(0xffffff, { map: PEDC.t, metal: 0, rough: 0.6 }), null, 'Centre pedestal with radios');
  /* Überkopfpaneel */
  const OX0 = 2.88, OX1 = 3.62, OY0 = yZ(OX0, 0.42) - 0.10, OY1 = yZ(OX1, 0.42) - 0.10;
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(OX0, OX1, v), lerp(OY0, OY1, v), lerp(0.42, -0.42, u)], { uv: (u, v) => [u, 1 - v] }), c.m(0xffffff, { map: OVHC.t, metal: 0, rough: 0.6 }), null, 'Overhead panel');
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => [lerp(OX0, OX1, u), lerp(lerp(OY0, OY1, u) - 0.002, yZ(lerp(OX0, OX1, u), 0.42), v), 0.42 * sd])));
  /* Schubhebel mit Umkehrhebeln, Speed-Brake- und Klappenhebel */
  const thrPiv = V(2.95, PY1 - 0.02, 0);
  [0.06, -0.06].forEach((z, k) => {
    const g = new T.Group(); g.position.copy(thrPiv); c.g.add(g); COCKPIT.thr.push(g);
    const m = new T.Mesh(merge([box(0.016, 0.24, 0.022, 0, 0.12, z), rbox(0.05, 0.03, 0.08, 0.012, -0.01, 0.245, z * 0.6)]), CKM.MET); g.add(m);
    const r = new T.Group(); r.position.set(-0.02, 0.2, z); g.add(r); COCKPIT.rev.push(r);
    r.add(new T.Mesh(box(0.012, 0.07, 0.012, 0.025, 0.035, 0), CKM.BLK));
  });
  const sbG = new T.Group(); sbG.position.set(2.98, PY1, 0.17); c.g.add(sbG); COCKPIT.sb = sbG; sbG.add(new T.Mesh(merge([box(0.012, 0.16, 0.012, 0, 0.08, 0), rbox(0.05, 0.03, 0.03, 0.01, 0, 0.17, 0)]), CKM.MET));
  const flG = new T.Group(); flG.position.set(2.98, PY1, -0.17); c.g.add(flG); COCKPIT.flap = flG; flG.add(new T.Mesh(merge([box(0.012, 0.15, 0.012, 0, 0.075, 0), rbox(0.04, 0.035, 0.05, 0.01, 0, 0.16, 0)]), CKM.WH));
  /* Trimmräder links und rechts am Sockel, mit weissen Streifen */
  SIDES.forEach(sd => {
    const g = new T.Group(); g.position.set(3.08, -0.12, (PZ + 0.035) * sd); c.g.add(g); COCKPIT.trim.push(g);
    const wh = merge([cyl(0.16, 0.16, 0.035, 'z', 0, 0, 0, 40), cyl(0.03, 0.03, 0.06, 'z', 0, 0, 0, 16)]);
    g.add(new T.Mesh(wh, CKM.BLK)); const st = []; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; st.push(box(0.02, 0.1, 0.038, 0.11 * Math.cos(a), 0.11 * Math.sin(a), 0, { rz: a + PI / 2 })); }
    g.add(new T.Mesh(merge(st), CKM.WH)); g.add(new T.Mesh(cyl(0.012, 0.012, 0.05, 'z', 0.13, 0, 0.03 * sd, 10), CKM.MET));
  });
  /* Fahrwerkshebel am Brett */
  const gl = new T.Group(); gl.position.set(MIP_X0 + 0.07, 0.05, 0.12); c.g.add(gl); COCKPIT.gear = gl;
  gl.add(new T.Mesh(merge([box(0.05, 0.012, 0.012, 0.025, 0, 0), cyl(0.022, 0.022, 0.03, 'z', 0.06, 0, 0, 16)]), CKM.WH));
  /* Steuersäulen mit Steuerhörnern, Pedale */
  SIDES.forEach(sd => {
    const z = 0.53 * sd, col = new T.Group(); col.position.set(2.58, CFL + 0.05, z); c.g.add(col); COCKPIT.col.push(col);
    col.add(new T.Mesh(merge([box(0.06, 0.78, 0.08, 0.06, 0.39, 0, { rz: -0.12 }), box(0.1, 0.06, 0.12, 0.0, 0.02, 0)]), CKM.SD));
    const yk = new T.Group(); yk.position.set(0.14, 0.82, 0); col.add(yk); COCKPIT.yoke.push(yk);
    const L = [box(0.05, 0.06, 0.1, 0, 0, 0)]; SIDES.forEach(q => { L.push(rbox(0.03, 0.16, 0.035, 0.012, 0.01, 0.04, 0.17 * q, { rx: -0.25 * q }), rbox(0.03, 0.035, 0.18, 0.012, 0.01, -0.03, 0.09 * q)); });
    yk.add(new T.Mesh(merge(L), CKM.GRIP)); yk.add(new T.Mesh(box(0.02, 0.03, 0.06, 0.03, 0.01, 0), CKM.CRM));
    const pd = new T.Group(); c.g.add(pd); COCKPIT.ped.push(pd);
    [-1, 1].forEach(q => { const p = new T.Mesh(rbox(0.05, 0.2, 0.1, 0.015, 0, CFL + 0.17, z + q * 0.1, { rz: 0.35 }), CKM.BLK); p.position.x = 2.55; p.userData.q = q * sd; pd.add(p); });
    /* Sitze */
    const st = [rbox(0.5, 0.12, 0.5, 0.05, 3.1, CFL + 0.48, z), rbox(0.12, 0.8, 0.5, 0.05, 3.35, CFL + 0.95, z, { rz: -0.18 }), rbox(0.1, 0.18, 0.3, 0.04, 3.42, CFL + 1.42, z, { rz: -0.18 }), box(0.3, 0.4, 0.3, 3.1, CFL + 0.22, z)];
    SIDES.forEach(q => st.push(rbox(0.34, 0.05, 0.06, 0.02, 3.12, CFL + 0.72, z + q * 0.26)));
    S.push(merge(st.slice(3))); c.add(merge(st.slice(0, 3)), c.m(0x2a3440, { metal: 0, rough: 0.9 }), null, 'Pilot seats');
  });
  /* Handrad der Bugradlenkung links */
  BK.push(cyl(0.07, 0.07, 0.02, 'y', 2.72, 0.12, 0.92, 20), cyl(0.012, 0.012, 0.05, 'y', 2.72, 0.15, 0.97, 8));
  /* Rückwand hinter dem Cockpit mit Tür */
  SD.push(gridGeo(range(-1, 1, 12), [0, 1], (u, v) => { const y = lerp(CFL, yZ(3.32, Math.abs(u) * 1.6) - 0.05, v); return [3.32, y, u * Math.min(hW(3.32, y, 0.07), 1.6)]; }));
  c.add(merge(S), CKM.S, null, 'Pedestal, columns, panel boxes'); c.add(merge(SD), CKM.SD, null, 'Footwell and rear wall'); c.add(merge(G), CKM.G, null, 'Glareshield');
  c.add(merge(BK), CKM.BLK, null, 'Nose wheel steering (tiller)');
  const L = new T.PointLight(0xfff0dc, 0.85, 3.0, 2); L.position.set(2.95 + CKX, 1.1 + CKY, 0); scene.add(L); COCKPIT.light = L;
})();

/* Innenraumlicht: Im geschlossenen Cockpit kommt das indirekte Licht nur durch die Scheiben (OCC = 1 bei geschlossenem Rumpf) */
const OCC = { value: 1 };
const OCC_GLSL = `
uniform float uOcc; varying vec3 vOccP; varying vec3 vOccN;
float ckOcc(vec3 p, vec3 n) {
  float h = smoothstep(-0.67, 0.88, p.y), o = mix(0.22, 0.5, h);
  o *= mix(0.55, 1.0, clamp(smoothstep(1.90, 2.30, p.x) + smoothstep(-0.22, 0.18, p.y), 0.0, 1.0));
  o *= 1.0 - 0.35 * max(n.y, 0.0);
  float sz = p.z >= 0.0 ? 1.0 : -1.0;
  o += 0.24 * max(-n.x, 0.0) * smoothstep(0.08, 0.78, p.y);
  o += 0.20 * max(n.z * sz, 0.0) * smoothstep(0.28, 0.88, p.y) * smoothstep(2.10, 2.50, p.x);
  return clamp(o, 0.08, 1.0);
}`;
const OCC_LFB = (function () {
  const s = T.ShaderChunk.lights_fragment_begin, i = s.indexOf('i < NUM_DIR_LIGHTS'), j = s.indexOf('RE_Direct( directLight', i);
  return s.slice(0, j) + '#if ( UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS )\n\t\tdirectLight.color *= ckK;\n\t\t#endif\n\t\t' + s.slice(j);
})();
function occCompile(sh) {
  sh.uniforms.uOcc = OCC;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOccP; varying vec3 vOccN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOccP = (modelMatrix * vec4(transformed, 1.0)).xyz; vOccN = mat3(modelMatrix) * objectNormal;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + OCC_GLSL)
    .replace('#include <lights_fragment_begin>', 'float ckK = mix(1.0, ckOcc(vOccP, normalize(vOccN) * faceDirection), uOcc);\n' + OCC_LFB)
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= ckK; reflectedLight.indirectSpecular *= ckK;');
}
function occPatch(m) { if (m && m.isMeshStandardMaterial && m.onBeforeCompile !== occCompile) { m.onBeforeCompile = occCompile; m.needsUpdate = true; } }
byId.cockpit.g.position.set(CKX, CKY, 0);
byId.cockpit.g.traverse(o => { if (o.isMesh && !o.material.map) [].concat(o.material).forEach(occPatch); });
byId.rumpf.g.traverse(o => { if (o.isMesh && o.userData.sub === 'Cockpit lining') occPatch(o.material); });

/* ---------- Zustand auf Hebel und Steuer übertragen ---------- */
const FLAP_DET = [0, 1, 5, 15, 30, 40];
COCKPIT.anim = function (A) {
  const th = A.rev > 0.05 ? 0.42 : 0.42 - A.thr * 0.75;
  COCKPIT.thr.forEach(g => { g.rotation.z = th; });
  COCKPIT.rev.forEach(r => { r.rotation.z = A.rev > 0.05 ? -1.2 * sstep(0, 1, A.rev) : 0; });
  if (COCKPIT.sb) COCKPIT.sb.rotation.z = 0.35 - 0.7 * Math.max(A.sb, A.gs);
  if (COCKPIT.flap) COCKPIT.flap.rotation.z = 0.35 - FLAP_DET[A.conf] / 40 * 0.75;
  COCKPIT.trim.forEach((g, i) => { g.rotation.z = A.ths * 2.4 * (i ? -1 : 1) + (A.trimSpin || 0); });
  COCKPIT.col.forEach(g => { g.rotation.z = -A.pitch * 0.14; });
  COCKPIT.yoke.forEach(g => { g.rotation.x = A.roll * 0.8; });
  COCKPIT.ped.forEach(g => g.children.forEach(p => { p.position.x = 2.55 - p.userData.q * A.yaw * 0.04; }));
  if (COCKPIT.gear) COCKPIT.gear.position.y = A.gearCmd ? 0.0 : 0.07;
};
/* Platzhalter, damit die Startfolge unverändert bleiben kann */
const DU = { mcdu: null };
function drawMCDU() { }
/* ====================== KABINE ====================== */
c = comp({
  id: 'kabine', name: 'Passenger cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4b6a8f, clip: true, cast: false, recv: true, anchor: [14, 1.7, 0.5],
  text: 'The sample cabin has 12 first class seats at the front in a 2-2 layout and behind them economy seats in 3-3 with a 79 cm (31 in) seat pitch. At the front are the galley and lavatory, at the rear two lavatories and a second galley. The row at the overwing exit has more space. Boeing first offered the -200 with open hat racks; closed overhead bins came with the "Advanced" interior. The emergency exits allow at most 136 passengers (evacuation in 90 seconds).',
  facts: [['Typical', '97–130 seats, two classes approx. 100'], ['Maximum', '136 seats (emergency exits)'], ['Cabin width', '3.53 m'], ['Seat width economy', 'approx. 43 cm (17 in)'], ['Aisle width', 'approx. 50 cm']],
  parts: ['Cabin floor', 'Business seats', 'Economy seats', 'Overhead bins', 'Ceiling lights', 'Galleys', 'Lavatories', 'Class divider']
});
const CABIN = { j: 0, y: 0 };
(function () {
  /* Texturen: Teppich, Gepäckfachklappen mit Fugen und Griffen, Passagier-Service-Einheiten */
  const cvT = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  let sd = 5; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CARPET = cvT(256, 256, (x, w, h) => { x.fillStyle = '#34445b'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = rr() < 0.5 ? 'rgba(20,28,40,0.5)' : 'rgba(90,110,140,0.35)'; x.fillRect(rr() * w, rr() * h, 2, 2); } x.strokeStyle = 'rgba(120,140,170,0.25)'; x.lineWidth = 3; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(0, k * 64 + 32); x.lineTo(w, k * 64 + 32); x.stroke(); } });

  const BIN = cvT(256, 256, (x, w, h) => { x.fillStyle = '#efede8'; x.fillRect(0, 0, w, h); x.fillStyle = '#a7aaad'; x.fillRect(0, 0, 3, h); x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(3, 0, 6, h); x.fillStyle = '#8f959b'; x.fillRect(w / 2 - 22, h - 70, 44, 11); x.fillStyle = '#5d6369'; x.fillRect(w / 2 - 16, h - 67, 32, 5); x.fillStyle = '#d8d6d0'; x.fillRect(0, h - 24, w, 3); });
  const PSU = cvT(512, 128, (x, w, h) => { x.fillStyle = '#dedcd6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4c2bc'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6);
    for (let k = 0; k < 3; k++) { const cx = 70 + k * 46; x.fillStyle = '#3a3f45'; x.beginPath(); x.arc(cx, 42, 13, 0, TAU); x.fill(); x.fillStyle = '#fff6df'; x.beginPath(); x.arc(cx, 42, 6, 0, TAU); x.fill(); x.fillStyle = '#9ba1a7'; x.beginPath(); x.arc(cx, 88, 11, 0, TAU); x.fill(); x.fillStyle = '#4c5258'; x.beginPath(); x.arc(cx, 88, 4, 0, TAU); x.fill(); }
    x.fillStyle = '#2a2f35'; x.fillRect(300, 30, 120, 40); x.strokeStyle = '#e9edf0'; x.lineWidth = 3; x.beginPath(); x.arc(334, 50, 12, 0, TAU); x.moveTo(326, 42); x.lineTo(342, 58); x.stroke(); x.strokeRect(372, 44, 30, 12); x.beginPath(); x.moveTo(387, 44); x.lineTo(387, 56); x.stroke(); x.fillStyle = '#9aa0a6'; for (let k = 0; k < 9; k++) x.fillRect(448 + (k % 3) * 14, 34 + (k / 3 | 0) * 14, 8, 8); });
  PSU.repeat.set(1, 1);
  c.add(gridGeo(stepsBy(2.64, 24.4, 0.5), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.1)], { uv: (x, u) => [x * 1.6, u * 3.4] }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.95 }), null, 'Cabin floor with carpet');
  /* Sitz aus abgerundeten Teilen mit Eckenfarben: Polster, Kopfteil, Armlehnen, Gestell */
  function seatGeo(w, dpt, cFab, cHead, j) {
    const L = [];
    L.push(tint(rbox(dpt, 0.13, w - 0.04, 0.05, 0, 0.47, 0), cFab));
    L.push(tint(rbox(0.12, j ? 0.82 : 0.7, w - 0.03, 0.05, dpt * 0.5 + 0.02, j ? 0.93 : 0.86, 0, { rz: -0.14 }), cFab));
    L.push(tint(rbox(0.05, 0.2, w - 0.1, 0.03, dpt * 0.5 - 0.02, j ? 1.22 : 1.1, 0, { rz: -0.14 }), cHead));
    [-1, 1].forEach(s => { L.push(tint(rbox(dpt * 0.75, j ? 0.12 : 0.05, j ? 0.1 : 0.045, 0.02, 0.02, j ? 0.6 : 0.66, s * (w / 2 - (j ? 0.04 : 0.01))), j ? cFab : 0x8c949c)); L.push(tint(box(0.04, 0.4, 0.035, -0.05, 0.2, s * (w / 2 - 0.08)), 0x6c747c)); });
    return merge(L);
  }
  const putSeats = (geo, list, nm, mat) => { const im = new T.InstancedMesh(geo, mat, list.length), M = new T.Matrix4(); list.forEach((p, i) => { M.makeTranslation(p[0], FLOOR, p[1]); im.setMatrixAt(i, M); }); im.userData.sub = nm; im.receiveShadow = true; c.g.add(im); return list.length; };
  const mS = c.m(0xffffff, { metal: 0, rough: 0.85, vc: true });
  const J = [], Y = [];
  for (let r = 0; r < 3; r++) [-1.25, -0.6, 0.6, 1.25].forEach(z => J.push([6.15 + r * 0.97, z]));
  const zones = [[9.15, 4], [12.45, 1], [14.0, 10]];
  zones.forEach(zn => { for (let r = 0; r < zn[1]; r++) { const x = zn[0] + r * 0.787; [-1.43, -0.95, -0.47, 0.47, 0.95, 1.43].forEach(z => Y.push([x, z])); } });
  CABIN.j = putSeats(seatGeo(0.6, 0.6, 0x1f2c3f, 0x8a6a4a, true), J, 'First class seats (2-2)', mS);
  CABIN.y = putSeats(seatGeo(0.44, 0.46, 0x34507a, 0xe8eaec, false), Y, 'Economy seats (3-3)', mS);
  /* Gepäckfächer mit Lichtband */
  const prof = [[1.72, 1.10], [1.48, 1.10], [0.60, 1.14], [0.50, 1.26], [0.48, 1.58], [1.20, 1.64], [1.72, 1.64]];
  const shp = new T.Shape(); prof.forEach((p, i) => i ? shp.lineTo(p[0], p[1]) : shp.moveTo(p[0], p[1]));
  const B = [], LS = [], PS = [];
  [[5.8, 12.9], [13.7, 21.8]].forEach(r => SIDES.forEach(s => {
    const g = new T.ExtrudeGeometry(shp, { depth: r[1] - r[0], bevelEnabled: false }); g.rotateY(PI / 2); g.scale(1, 1, -1); g.translate(r[0], 0, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = Math.abs(p.getZ(i)), y = p.getY(i); p.setZ(i, Math.min(z, halfW(x, y, 0.1)) * s); }
    const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.31, (p.getY(i) - 1.08) / 0.6);
    g.computeVertexNormals(); B.push(g);
    /* Passagier-Service-Einheit unter dem Fach: Leselampen, Luftdüsen, Anzeigen */
    const pg = gridGeo(stepsBy(r[0], r[1], 0.5), [0.95, 1.26], (x, z) => [x, 1.10 + (1.48 - z) / 0.88 * 0.04 - 0.006, z * s], { uv: (x, z) => [x / 0.787, (z - 0.95) / 0.31] }); PS.push(pg);
    LS.push(box(r[1] - r[0], 0.02, 0.06, (r[0] + r[1]) / 2, 1.66, 0.6 * s));
  }));
  c.add(merge(B), c.m(0xffffff, { map: BIN, metal: 0, rough: 0.5, glow: 0xeceae4, gi: 0.16 }), null, 'Overhead bins');
  c.add(merge(PS), c.m(0xffffff, { map: PSU, metal: 0, rough: 0.6, glow: 0xdedcd6, gi: 0.1 }), null, 'Passenger service units');
  c.add(merge(LS), c.m(0xfff1dc, { glow: 0xfff1dc, gi: 1.6, metal: 0, rough: 1 }), null, 'Ceiling lights');
  c.add(gridGeo(stepsBy(4.0, 23.6, 0.6), [-0.6, 0.6], (x, z) => [x, 1.78 - (1 - (z / 0.6) * (z / 0.6)) * -0.04, z]), c.m(0xf2f0ea, { metal: 0, rough: 0.7, glow: 0xf6f0e4, gi: 0.32, side: T.DoubleSide }), null, 'Ceiling panels');
  /* Bordküchen, Waschräume, Klassentrennung */
  const G = [], Lv = [];
  G.push(rbox(0.55, 1.4, 0.8, 0.03, 3.75, FLOOR + 0.70, -0.68), rbox(0.7, 1.6, 2.0, 0.04, 24.0, FLOOR + 0.80, 0));
  Lv.push(rbox(0.6, 1.4, 0.8, 0.04, 3.80, FLOOR + 0.70, 0.68));
  SIDES.forEach(s => Lv.push(rbox(0.75, 1.66, 0.95, 0.04, 22.30, FLOOR + 0.83, 0.83 * s)));
  c.add(merge(G), c.m(0xbfc6cd, { metal: 0.55, rough: 0.35 }), null, 'Galleys');
  c.add(merge(Lv), c.m(0xe2e4e6, { metal: 0.05, rough: 0.5 }), null, 'Lavatories');
  c.add(merge(SIDES.map(s => box(0.03, 1.3, 1.05, 8.85, FLOOR + 0.65, 1.12 * s))), c.m(0x22344f, { metal: 0, rough: 0.9 }), null, 'Class divider');
})();
byId.kabine.facts.push(['In the model', CABIN.j + ' Business + ' + CABIN.y + ' Economy']);

/* ====================== FRACHTRÄUME ====================== */
c = comp({
  id: 'fracht', name: 'Cargo holds', short: 'Cargo', cat: 'Cabin and cargo', ata: '25-50', color: 0xaeb8c1, clip: true, recv: true, anchor: [12.4, -1.0, 1.4],
  text: 'Under the cabin floor there is a forward cargo hold ahead of the wing and an aft one behind it. They are low (about 1.2 m) and loaded by hand: suitcases and mail lie loose, secured with nets. Containers do not fit, which is still true of all 737s today. The cargo doors are on the right and open inwards and up. On the Advanced version an auxiliary tank could occupy part of the aft cargo hold.',
  facts: [['Cargo volume', 'approx. 24.8 m³ (875 ft³)'], ['Loading', 'loose (bulk), by hand'], ['Height', 'approx. 1.2 m'], ['Auxiliary tank', 'optional in the aft cargo hold (Advanced)']],
  parts: ['Forward cargo hold', 'Aft cargo hold', 'Loose baggage', 'Nets']
});
(function () {
  const F = [], W = [];
  [[6.3, 11.9], [17.6, 22.6]].forEach(r => {
    F.push(gridGeo(stepsBy(r[0], r[1], 0.4), [-1, 1], (x, u) => [x, CFLOOR, u * halfW(x, CFLOOR, 0.05)]));
    W.push(gridGeo(stepsBy(r[0], r[1], 0.4), range(-1.2, PI + 1.2, 24), (x, t) => { const y = lerp(CFLOOR, FLOOR - 0.2, (Math.sin(t) + 1) / 2), s = Math.cos(t) >= 0 ? 1 : -1; return [x, y, halfW(x, y, 0.06) * s]; }));
  });
  c.add(merge(F), c.m(0x5a646f, { metal: 0.4, rough: 0.6 }), null, 'Cargo floor with rollers');
  const bags = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  [[6.5, 11.7, 58], [17.8, 22.3, 48]].forEach(h => { for (let i = 0; i < h[2]; i++) bags.push(tint(rbox(0.5 + rnd() * 0.25, 0.22 + rnd() * 0.12, 0.34 + rnd() * 0.12, 0.05, h[0] + rnd() * (h[1] - h[0]), CFLOOR + 0.14 + (i % 3) * 0.24, (rnd() - 0.5) * 1.5, { ry: rnd() * 0.6 }), [0x2b3a4e, 0x6b2f2f, 0x3d3d3d, 0x7a6a4f, 0x24485a][i % 5])); });
  c.add(merge(bags), c.m(0xffffff, { metal: 0, rough: 0.8, vc: true }), null, 'Loose baggage');
  c.add(merge([box(0.02, 0.95, 2.0, 11.85, CFLOOR + 0.5, 0), box(0.02, 0.95, 2.0, 17.65, CFLOOR + 0.5, 0)]), c.m(0x7a8a5a, { metal: 0, rough: 0.9, op: 0.55 }), null, 'Nets');
  c.add(merge(W), c.m(0xd7dadb, { metal: 0, rough: 0.8, side: T.DoubleSide }), null, 'Cargo hold lining', { recv: false });
})();
/* ====================== SYSTEME ====================== */
/* Strömungsanzeige: wandernde Streifen entlang der Leitungen (uv.x = Bogenlänge in m) */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.4, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; m.userData.noHi = false; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (s, y, z, side) => V(XE + s, YE + y, (ZE + z) * side);     // Punkt relativ zum Triebwerk (z nach aussen)
const PIPE = { feed: [], hyd: {} };

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [14.15, -0.9, 6.8],
  text: 'Three tanks: main tank 1 in the left wing, main tank 2 in the right wing and the centre tank in the centre wing box; surge tanks lie near the wingtips. In each tank two electric pumps feed the manifold. Normally each main tank supplies its own engine; centre tank fuel is used first because its pumps deliver higher pressure. A crossfeed valve connects both sides, and the APU draws fuel via a line to the tail. Refuelling is under pressure at a connection under the right wing. The Advanced could be fitted with auxiliary tanks in the cargo hold.',
  facts: [['Capacity Advanced', 'approx. 19,530 L (5,160 US gal), depending on version'], ['Main tanks', 'approx. 5,670 L each'], ['Centre tank', 'approx. 8,190 L'], ['Pumps', '2 per tank, electric'], ['Refuelling', 'Pressure refuelling under the right wing']],
  parts: ['Main tanks 1 and 2', 'Centre tank', 'Vent tanks', 'Feed pumps', 'Engine feed lines', 'Crossfeed valve', 'APU line', 'Refuelling coupling']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  const T1 = [[0, SB, 'Centre tank'], [SB + 0.03, 12.45, 'Main tank'], [12.5, 13.3, 'Vent tank']];
  T1.forEach((t, i) => {
    const g = foilGeo(W, stepsBy(t[0], t[1], 0.6), 0.16, 0.6, { sc: 0.86, nF: 8 }), gb = both(g);
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : ''));
    if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(2.4, 0.2, -0.75, side);
    PIPE.feed.push(tube([pump, onW(ZE - 0.4, 0.18, -0.7, side), onW(ZE, 0.16, -0.6, side), engP(2.2, 0.62, 0, side), engP(2.0, 0.3, 0.6, side), engP(1.9, -0.25, 0.55, side), engP(1.95, -0.45, 0.15, side)], 0.03));
    P.push(cyl(0.065, 0.065, 0.18, 'x', pump.x, pump.y, pump.z, 12), cyl(0.065, 0.065, 0.18, 'x', pump.x + 0.3, pump.y, pump.z, 12));
    L.push(tube([onW(1.0, 0.2, -0.75, side), onW(2.1, 0.2, -0.75, side)], 0.028));                    // Mitteltankpumpe -> Sammelleitung
  });
  L.push(tube([onW(2.4, 0.2, -0.75, 1).setZ(1.7), V(12.75, -1.62, 0.55), V(12.75, -1.62, -0.55), onW(2.4, 0.2, -0.75, -1).setZ(-1.7)], 0.028));   // Querspeiseleitung
  L.push(tube([V(12.75, -1.62, 0.55), V(13.55, -1.55, 0.95), V(17.55, -1.45, 0.95), V(22.52, -1.0, 0.8), V(24.58, -0.4, 0.5), V(26.84, 0.25, 0.2), V(27.49, 0.4, 0.1)], 0.02));   // APU-Leitung
  const rc = onW(7.6, 0.22, -1, -1);
  L.push(tube([rc, onW(6.2, 0.35, -0.6, -1), onW(1.6, 0.35, -0.6, -1), onW(1.6, 0.35, -0.6, 1), onW(8.0, 0.35, -0.6, 1)], 0.028));                      // Betankungsleitung
  PIPE.feed.forEach(g => L.push(g));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.36, 0.08, 0.28, rc.x, rc.y - 0.03, rc.z), cyl(0.11, 0.11, 0.2, 'z', 11.2, -1.62, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, crossfeed valve, refuelling coupling');
})();

/* ====================== HYDRAULIK: SYSTEM A, SYSTEM B, STANDBY ====================== */
/* Stellzylinder-Positionen je Verbraucher und System (0 = A, 1 = B, 2 = Standby) */
const ACT = { 0: [], 1: [], 2: [] };
(function () {
  const add = (k, p, ax) => ACT[k].push({ p, ax: ax || 'x' });
  SIDES.forEach(side => {
    add(0, onW(11.4, 0.70, 0, side)); add(1, onW(12.6, 0.70, 0, side));                                          // Querruder: Kraftsteuereinheiten A und B
    [[0, 0], [1, 0], [2, 0], [3, 1]].forEach(q => { const r = SPOIL_S[q[0]], s = (r[0] + r[1]) / 2; add(q[1], sideV(fv(W, s, spF0(s) - 0.03, 0.4), side)); });   // Spoiler
    add(1, sideV(fv(W, (SLAT_S[0][0] + SLAT_S[0][1]) / 2, 0.08, 0), side)); add(1, sideV(fv(W, (KRUEGER_S[0][0] + KRUEGER_S[0][1]) / 2, 0.1, -0.6), side));   // Vorderkante
  });
  add(0, fv(HT, 0.5, 0.66, 0)); add(1, fv(HT, 0.5, 0.66, 0).add(V(0, 0, -1.0)));                                  // Höhenruder: zwei Einheiten am Drehrohr
  [0, 1, 2].forEach(k => add(k, fv(VT, 1.3 + k * 0.9, 0.66, 0), 'y'));                                            // Seitenruder A, B, Standby
})();
const HYD = [
  { id: 'hyd_g', name: 'Hydraulic system A', short: 'A', col: 0x3fbf5f, k: 0,
    text: 'System A is supplied by two engine-driven pumps, one on each JT8D. It operates the landing gear and nose wheel steering, the ground spoilers and one pair of flight spoilers, together with system B the ailerons, elevators and rudder, plus the thrust reversers and the alternate brakes. If an engine fails, the pump on the other one keeps the system going.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', '2 engine-driven pumps (EDP)'], ['Users', 'Landing gear, nose wheel steering, ground spoilers, flight spoilers, control surfaces, thrust reversers, alternate brakes'], ['Reservoir', 'in the main gear well, pressurised with bleed air']],
    parts: ['Engine-driven pumps', 'Reservoir', 'Lines', 'Power control units'] },
  { id: 'hyd_b', name: 'Hydraulic system B', short: 'B', col: 0x4d7dff, k: 1,
    text: 'System B has two electric pumps, powered by the engine generators or the APU. It supplies the flaps (via a hydraulic motor), Krueger flaps and slats, the second pair of flight spoilers, together with A the ailerons, elevators and rudder, the normal brakes and the autopilot. Because the pumps are electric, system B can be checked on the ground without engines running.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', '2 electric pumps (EMDP)'], ['Users', 'Flaps, leading edges, flight spoilers, control surfaces, normal brakes, autopilot']],
    parts: ['Electric pumps', 'Reservoir', 'Flap drive', 'Lines', 'Power control units'] },
  { id: 'hyd_y', name: 'Standby hydraulics', short: 'Standby', col: 0xffd23f, k: 2,
    text: 'The standby system is the fallback. An electric pump with its own reservoir (topped up from system B) drives the standby unit on the rudder and, when needed, fully extends the leading edge devices; on later -200s it also supplies the thrust reversers. If A and B fail, the pilots fly the ailerons and elevators mechanically via cables (manual reversion), and the rudder via the standby hydraulics.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pump', '1 electric pump'], ['Users', 'Standby rudder, leading edges (extend only), thrust reversers'], ['Switching on', 'STBY RUD or ALTERNATE FLAPS switch']],
    parts: ['Electric pump', 'Reservoir', 'Lines', 'Standby rudder unit'] }
];
const RAT = { g: null, blades: null };
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: 'Hydraulics ' + h.short, cat: 'Systems', ata: '29', color: h.col, vis: false, clip: true, text: h.text, facts: h.facts, parts: h.parts, anchor: [16.15, -0.85 - h.k * 0.22, -1.3 + h.k * 1.3] });
  const k = h.k, zr = [0.55, 0.12, -0.5][k], res = V(16.15, -1.25, zr), L = [], P = [];
  const mL = flowMat(c, h.col, h.id), mC = c.m(h.col, { metal: 0.5, rough: 0.35 });
  const yk = -1.32 + 0.05 * k, zk = -0.12 + 0.12 * k;                       // Hauptstrang im Rumpf unter dem Boden
  if (k < 2) SIDES.forEach(side => {
    const pts = [res, V(15.95, yk, zk * 0.5 + 0.3 * side), onW(2.3, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)];
    stepsBy(3.0, 12.8, 0.9).forEach(s => pts.push(onW(s, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)));
    L.push(tube(pts, 0.024));
  });
  L.push(tube([res, V(17.15, yk, zk), V(22.52, yk + 0.05, zk), V(24.42, -0.6, zk), V(26.68, 0.2, zk * 0.6)], 0.024));             // nach hinten
  if (k < 2) SIDES.forEach(side => L.push(tube([V(26.68, 0.2, zk * 0.6), sideV(fv(HT, 0.4, 0.6, 0), side), sideV(fv(HT, 1.0, 0.64, 0), side)], 0.018)));
  L.push(tube([V(26.68, 0.2, zk * 0.6), V(27, 0.9, zk * 0.4), fv(VT, 1.0, 0.6, 0.15 * (k - 1)), fv(VT, 1.3 + k * 0.9, 0.62, 0.15 * (k - 1))], 0.018));
  ACT[k].forEach(a => P.push(cyl(0.04, 0.04, 0.3, a.ax, a.p.x - (a.ax === 'x' ? 0.1 : 0), a.p.y, a.p.z, 10)));
  if (k === 0) {                                                          // Triebwerkspumpen beider Triebwerke, Fahrwerk, Bugradlenkung
    SIDES.forEach(side => {
      const edp = engP(1.95, -0.5, -0.22, side);
      L.push(tube([edp, engP(2.3, -0.1, 0.6, side), engP(2.7, 0.6, 0.12, side), onW(ZE + 0.1, 0.66, -0.4, side)], 0.022));
      P.push(cyl(0.09, 0.09, 0.22, 'x', edp.x, edp.y, edp.z, 12));
      L.push(tube([res, V(15.85, -1.3, 0.9 * side), V(15.55, -1.4, 2.2 * side)], 0.02));
    });
    L.push(tube([res, V(14.55, yk, 0.3), V(6.9, yk + 0.12, 0.3), V(GEAR.NP.x + 0.15, -0.95, 0.15)], 0.02));
  }
  if (k === 1) {                                                          // Elektropumpen, Klappenantrieb, Normalbremsen
    P.push(cyl(0.09, 0.09, 0.28, 'x', 14.25, -1.45, 0.38, 12), cyl(0.09, 0.09, 0.28, 'x', 14.25, -1.45, -0.18, 12));
    P.push(cyl(0.08, 0.08, 0.26, 'y', 13.4, -1.0, 0.0, 12));
    SIDES.forEach(side => L.push(tube([res, V(16.05, -1.35, 0.8 * side), V(15.65, -1.5, 2.0 * side)], 0.018)));
  }
  if (k === 2) {                                                          // Standby-Pumpe und eigener Behälter
    P.push(cyl(0.085, 0.085, 0.26, 'x', 15.1, -1.5, -0.75, 12));
    L.push(tube([res, V(16.65, -1.5, -0.75)], 0.018));
    SIDES.forEach(side => L.push(tube([res, V(14.75, -1.2, 0.6 * side), onW(2.3, 0.1, -0.5, side), onW(5.5, 0.06, -0.3, side)], 0.016)));
  }
  P.push(cyl(0.17, 0.17, 0.42, 'y', res.x, res.y, res.z, 18));
  c.add(merge(L), mL, null, 'Lines');
  c.add(merge(P), mC, null, 'Reservoirs, pumps, actuators');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrics and avionics bay', short: 'Electrics', cat: 'Systems', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [5.03, -1.0, 1.1],
  text: 'On each engine a constant speed drive (CSD) drives a generator for 115 V AC at 400 Hz; a third sits on the APU. The two sides run separately (split bus system): each generator feeds its own busbar, and a bus transfer takes over on failure. Transformer rectifiers produce 28 V DC. Battery and static inverter supply the most important instruments in an emergency. The equipment racks stand in the electronics bay under the forward cabin floor, accessible through a hatch behind the nose gear; on the ground an external power receptacle at the lower right of the nose feeds in.',
  facts: [['Generators', '2 × approx. 40 kVA on the engines (CSD), 1 on the APU'], ['Alternating current', '115 V, 400 Hz, separate sides'], ['Direct current', '28 V via transformer rectifiers'], ['Batterie', 'Nickel-Cadmium, 22 Ah'], ['Emergency supply', 'Battery and static inverter']],
  parts: ['Electronics bay', 'Batterie', 'Generator cables', 'Wiring bundles', 'External power receptacle']
});
(function () {
  const mR = c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), R = [];
  [4.95, 5.45, 5.95].forEach(xx => SIDES.forEach(side => R.push(rbox(0.5, 0.8, 0.42, 0.02, xx, -1.15, 0.62 * side))));
  c.add(merge(R), mR, null, 'Equipment racks in the electronics bay');
  c.add(merge([rbox(0.28, 0.22, 0.22, 0.02, 3.75, -1.62, 0.16), rbox(0.28, 0.2, 0.2, 0.02, 3.75, -1.62, -0.16)]), mB, null, 'Battery and static inverter');
  const L = [];
  SIDES.forEach(side => {
    L.push(tube([engP(1.6, -0.55, 0.25, side), engP(1.8, 0.0, 0.62, side), engP(2.4, 0.62, -0.05, side), onW(ZE, 0.2, 0.25, side), onW(2.2, 0.22, 0.3, side), V(11.95, -0.8, 1.45 * side), V(6.9, -0.8, 1.45 * side), V(5.97, -1.0, 0.85 * side)], 0.028));
  });
  L.push(tube([V(28.29, 0.5, -0.15), V(26.84, 0.0, -0.55), V(24.26, -0.7, -1.35), V(12.55, -0.8, -1.5), V(6.9, -0.82, -1.45), V(5.97, -1.0, -0.9)], 0.028));
  L.push(tube([V(2.85, FB(2.85) + 0.06, -0.35), V(3.2, -1.4, -0.55), V(3.6, -1.3, -0.6)], 0.028));
  c.add(merge(L), mW, null, 'Generator and feeder cables');
  c.add(box(0.26, 0.05, 0.18, 2.85, FB(2.85) + 0.04, -0.35), mB, null, 'External power receptacle');
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air (pneumatics)', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [13.15, -0.7, 3.0],
  text: 'The JT8D delivers compressed air from the high-pressure compressor, normally from the 8th stage, at low thrust from the 13th stage. Ducts along the front spar lead it into the fuselage. An isolation valve couples both sides; the APU and a ground connection can feed in. The air supplies the two air conditioning packs, the slat anti-ice, the engine starters and the pressurisation of the hydraulic reservoirs.',
  facts: [['Extraction', 'HP compressor, 8th and 13th stage'], ['Users', 'Air conditioning, wing anti-ice, starters, hydraulic reservoirs'], ['Coupling', 'Isolation valve'], ['Supply', 'Engines, APU, ground cart']],
  parts: ['Bleed valves', 'Ducts along the front spar', 'Isolation valve', 'APU line', 'Anti-ice ducts', 'Ground connection']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [];
  SIDES.forEach(side => {
    const p = [engP(2.2, 0.38, -0.25, side), engP(2.6, 0.62, 0, side), engP(2.95, 0.68, 0, side)];
    stepsBy(ZE - 0.3, 1.3, 0.7).forEach(s => p.push(onW(s, 0.11, 0.1, side)));
    p.push(V(11.85, -1.3, 0.7 * side), V(11.75, -1.55, 0.55 * side));
    L.push(tube(p, 0.05));
    const wai = [onW(ZE + 0.6, 0.11, 0.1, side)]; stepsBy(5.0, 13.6, 0.7).forEach(s => wai.push(onW(s, 0.06, 0, side)));
    L.push(tube(wai, 0.026));
    P.push(rbox(0.3, 0.16, 0.22, 0.03, XE + 2.4, YE + 0.5, (ZE - 0.2) * side));
  });
  L.push(tube([V(11.75, -1.55, 0.55), V(11.75, -1.55, -0.55)], 0.05));
  L.push(tube([V(28.13, 0.4, 0.0), V(27, 0.0, 0.7), V(24.18, -0.8, 0.9), V(17.55, -1.25, 0.9), V(12.55, -1.45, 0.62), V(11.75, -1.55, 0.55)], 0.045));
  c.add(merge(L), mD, null, 'Bleed ducts');
  P.push(cyl(0.1, 0.1, 0.26, 'z', 10.2, -1.55, 0, 14), box(0.22, 0.14, 0.22, 11.0, -2.0, 0.4));
  c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Bleed valves, isolation valve, ground connection');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [11.95, -2.1, 1.3],
  text: 'Two air conditioning packs in the air conditioning bay under the centre wing cool the bleed air with ram air and a cooling turbine (air cycle machine). The air goes into a mix chamber, rises in the side walls and flows via the ceiling ducts into the cabin; the cockpit has its own duct. The outflow valve at the rear right controls the cabin pressure; the early -200s had pneumatic-electric pressure control with manual operation as a fallback.',
  facts: [['Packs', '2 air cycle machines'], ['Position', 'Air conditioning bay under the centre wing'], ['Cabin altitude', 'max. approx. 2,400 m (8,000 ft)'], ['Differential pressure', 'up to approx. 7.5 psi']],
  parts: ['Pack left and right', 'Ram air inlets', 'Mixer unit', 'Risers', 'Ceiling ducts', 'Outflow valve']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  SIDES.forEach(side => {
    U.push(rbox(1.3, 0.34, 0.52, 0.05, 10.65, -1.92, 0.95 * side), cyl(0.16, 0.16, 0.3, 'z', 10.2, -1.92, 0.95 * side, 16));
    L.push(tube([V(11.75, -1.55, 0.55 * side), V(12.35, -1.78, 0.95 * side)], 0.06));
    L.push(tube([V(11.6, -1.78, 0.95 * side), V(11.07, -1.45, 0.55 * side), V(10.66, -1.2, 0.25 * side)], 0.08));
    L.push(tube([V(10.66, -1.2, 0), V(10.77, -1.0, 1.15 * side), V(10.89, -0.3, 1.66 * side), V(10.95, 0.9, 1.63 * side), V(11.01, 1.78, 0.6 * side)], 0.08));
    L.push(tube([V(5.4, 1.82, 0.5 * side), V(23.45, 1.82, 0.5 * side)], 0.06, { dens: 0.6 }));
  });
  U.push(cyl(0.28, 0.28, 0.5, 'y', 9.2, -1.2, 0, 20));
  L.push(tube([V(10.66, -1.2, 0), V(6.9, -0.75, -0.15), V(3.0, -0.75, -0.15), V(2.45, -0.1, -0.15)], 0.06));
  const ov = fpt(21.6, tOf(21.6, -1.0, -1), 0.012); U.push(rbox(0.42, 0.26, 0.06, 0.02, ov[0], ov[1], ov[2]));
  c.add(merge(U), mU, null, 'Packs, mix chamber, outflow valve');
  c.add(merge(L), mD, null, 'Air ducts');
})();

/* ====================== APU ====================== */
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc9b58a, clip: true, anchor: [27.97, 0.75, 0.6],
  text: 'In the tail cone, behind a firewall, sits a small AiResearch GTCP85 gas turbine. On the ground it supplies electricity via its own generator and bleed air for air conditioning and engine starting. In flight on the -200 it may usually only supply electricity and may only be started at low altitude. Air enters through an inlet on the tail cone, and the exhaust leaves at the rear.',
  facts: [['Type', 'AiResearch (Garrett) GTCP85-129'], ['Generator', 'approx. 40 kVA'], ['Fire protection', 'Firewall, own fire bottle'], ['Take-off', 'Battery and DC starter']],
  parts: ['Gas turbine', 'Gearbox', 'Generator', 'Air intake with flap', 'Exhaust pipe', 'Firewall']
});
const APU = { flap: null };
(function () {
  const mA = c.m(0xc9b58a, { metal: 0.7, rough: 0.35 }), mE = c.m(0x5b5f64, { metal: 0.8, rough: 0.4 });
  const XF = 27.16, sF = sec(XF);
  c.add(gridGeo(range(0, 1, 4), TS, (r, t) => { const p = fpt(XF, t, -0.03); return [XF, lerp(sF.yc, p[1], r), p[2] * r]; }), c.m(0x9aa3ab, { metal: 0.6, rough: 0.4, op: 0.55 }), null, 'Firewall');
  c.add(merge([cyl(0.24, 0.27, 1.0, 'x', 28.09, 0.5, 0, 24), rbox(0.42, 0.3, 0.4, 0.05, 27.53, 0.3, 0), cyl(0.13, 0.13, 0.3, 'x', 27.41, 0.32, 0.24, 14)]), mA, null, 'Gas turbine, gearbox, generator');
  const end = sec(FLEN);
  c.add(merge([tube([V(28.49, 0.5, 0), V(29.1, 0.52, 0), V(FLEN - 0.01, end.yc, 0)], 0.12, { rs: 14 }), tube([V(27.65, FB(27.65) + 0.08, -0.05), V(27.69, 0.05, -0.05), V(27.77, 0.3, 0)], 0.11, { rs: 12 })]), mE, null, 'Exhaust pipe and air intake');
  const h0 = V(27.49, FB(27.49) - 0.005, 0), p = pivot(c.g, h0.clone().add(V(0, 0, -0.2)), h0.clone().add(V(0, 0, 0.2)), 1); APU.flap = p;
  c.add(gridGeo(stepsBy(27.49, 27.94, 0.09), [-0.15, 0.15], (x, z) => [x, FB(x) - 0.008, z], { flip: true }), c.m(0xe6e8ea, paint({ side: T.DoubleSide })), p.inner, 'Inlet flap');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Water and waste', short: 'Water', cat: 'Systems', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [22.08, -0.9, 1.0],
  text: 'A potable water tank at the rear under the cabin floor supplies the galleys and wash basins; compressed air pushes the water through the lines. The lavatories of the 737-200 are recirculating toilets: each has its own tank with chemicals that filters and reuses the flushing water and is emptied on the ground via a connection.',
  facts: [['Potable water', 'approx. 110 L'], ['Toilets', 'Recirculating flush with its own tank'], ['Freeze protection', 'heated lines and drains']],
  parts: ['Potable water tank', 'Toilet tanks', 'Lines', 'Service connections']
});
(function () {
  c.add(merge([cyl(0.24, 0.24, 0.9, 'x', 21.0, -1.25, 0.42, 18), cyl(0.16, 0.16, 0.5, 'x', 21.35, -0.75, -1.0, 14), cyl(0.16, 0.16, 0.5, 'x', 21.35, -0.75, 1.0, 14), cyl(0.16, 0.16, 0.5, 'x', 4.85, -0.75, 1.05, 14)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Potable water tank and toilet tanks');
  const mL = flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 });
  c.add(merge([tube([V(21.7, -1.2, 0.42), V(15.55, -0.66, 0.45), V(6.9, -0.66, 0.45), V(5.56, -0.45, -1.05)], 0.018), tube([V(21.7, -1.2, 0.42), V(23.12, -0.6, 0.6), V(23.77, -0.45, 0.3)], 0.018), tube([V(22.26, -1.2, 0.2), V(22.39, -0.6, 1.0)], 0.018)]), mL, null, 'Water lines');
})();
c = comp({
  id: 'sauerstoff', name: 'Oxygen', cat: 'Systems', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [5.73, 1.4, -1.1],
  text: 'In an emergency the pilots breathe from masks supplied by a high-pressure cylinder. For the cabin, chemical oxygen generators sit above the seat rows in the service units; if cabin pressure is lost, the masks drop out, and pulling on a mask starts the generator for about 12 minutes. On the first -200s cabin oxygen still came from cylinders via a distribution network. In addition there are portable cylinders for the crew.',
  facts: [['Cockpit', 'High-pressure cylinder, masks'], ['Cabin', 'chemical generators, approx. 12 min'], ['Deployment', 'automatic above approx. 4,300 m cabin altitude']],
  parts: ['Crew bottle', 'Masks', 'Chemical generators', 'Portable bottles']
});
(function () {
  const mB = c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), G = [];
  c.add(merge([cyl(0.11, 0.11, 0.65, 'x', 5.0, -1.45, 1.0, 16), sph(0.11, 5.325, -1.45, 1.0), sph(0.11, 4.675, -1.45, 1.0)]), mB, null, 'Crew oxygen bottle');
  c.add(tube([V(5.73, -1.45, 1.0), V(4.79, -0.9, 1.15), V(2.9, -0.45, 1.0), V(2.4, 0.15, 0.8)], 0.014), flowMat(c, 0x9be86f, 'oxy'), null, 'Line to the masks');
  const rows = []; for (let r = 0; r < 3; r++) rows.push(6.15 + r * 0.97); [[9.15, 4], [12.45, 1], [14.0, 10]].forEach(z => { for (let r = 0; r < z[1]; r++) rows.push(z[0] + r * 0.787); });
  rows.forEach(x => SIDES.forEach(s => G.push(box(0.17, 0.05, 0.4, x, 1.07, 0.96 * s))));
  c.add(merge(G), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Chemical oxygen generators in the service units');
})();
c = comp({
  id: 'brandschutz', name: 'Fire protection', short: 'Fire protection', cat: 'Systems', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [16.15, -0.6, 1.0],
  text: 'Each engine has a fire detection loop. Two fire extinguisher bottles in the main gear well can be discharged into either the left or the right engine: pulling the fire handle isolates the engine from fuel, hydraulics, bleed air and generator, turning it discharges a bottle, and the second remains ready as a reserve. The APU has its own bottle in the tail. The cargo holds of the -200 were originally sealed compartments without an extinguishing system (class D), in which a fire is starved of oxygen.',
  facts: [['Engines', '2 bottles, either left or right'], ['APU', '1 bottle in the tail'], ['Cargo holds', 'Class D, without extinguishing system (originally)'], ['Controls', 'Fire handles on the pedestal']],
  parts: ['Engine fire bottles', 'APU fire bottle', 'Extinguishing lines', 'Fire detection loops']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => { B.push(sph(0.13, 16.35, -1.0, 0.28 * side)); L.push(tube([V(16.35, -1.0, 0.28 * side), V(14.95, -1.05, 1.2 * side), onW(2.4, 0.2, 0.3, side), onW(ZE, 0.18, 0.3, side), engP(2.4, 0.62, 0, side), engP(1.9, 0.35, 0.55, side)], 0.014)); });
  B.push(sph(0.11, 27.0, 0.3, 0.45));
  L.push(tube([V(27, 0.3, 0.45), V(27.73, 0.5, 0.3)], 0.014));
  c.add(merge(B), mR, null, 'Fire extinguisher bottles');
  c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Extinguishing lines');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensors and antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '34', color: 0x6c7a88, clip: true, anchor: [7.84, 2.35, 0.3],
  text: 'The weather radar antenna sweeps inside the radome. At the nose, pitot probes measure total pressure and static ports the ambient pressure; they feed the airspeed indicators and altimeters directly via lines, on later -200s via an air data computer. Two angle-of-attack vanes control the stall warning with the stick shaker. On the top and bottom are antennas for radio (VHF), transponder (ATC), distance measuring (DME), marker and the radio altimeters, with the VOR antenna in the tip of the fin. GPS and TCAS did not exist originally; they were retrofitted later.',
  facts: [['Air data', 'Pitot and static ports, total temperature'], ['Stall warning', '2 angle-of-attack vanes, stick shaker'], ['Navigation', 'VOR/ILS, ADF, DME, marker; option INS or Doppler'], ['Radio', '2 VHF, HF']],
  parts: ['Weather radar', 'Pitot probes', 'Angle-of-attack sensors', 'Static ports', 'VHF', 'ATC', 'DME', 'ADF', 'Marker', 'Radio altimeter', 'VOR']
});
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  RADAR.position.set(0.82, -0.3, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.82, 0.3, 0); RADAR.add(ri);
  c.add(merge([cyl(0.29, 0.29, 0.03, 'x', 0.62, -0.3, 0, 32), box(0.2, 0.07, 0.07, 0.72, -0.3, 0)]), mA, ri, 'Weather radar antenna');
  c.add(box(0.12, 0.42, 0.32, 1.31, -0.35, 0), mA, null, 'Radar transceiver');
  const blade = (xx, t, h, len, thick) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * 0.82, h); s.lineTo(len * 0.5, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.03, bevelEnabled: false }); g.translate(-len / 2, -0.02, -(thick || 0.03) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A = [];
  [[5.5, top, 0.07, 0.3], [7.8, top, 0.28, 0.48], [10.4, top, 0.08, 0.25], [21.0, top, 0.28, 0.48], [6.8, bot, 0.08, 0.3], [8.7, bot, 0.28, 0.48], [7.4, bot, 0.12, 0.2], [19.4, bot, 0.12, 0.22], [9.6, bot, 0.08, 0.36]].forEach(a => A.push(blade(a[0], a[1], a[2], a[3])));
  c.add(merge(A), mW, null, 'Antennas (VHF, ATC, DME, ADF, marker)');
  c.add(merge([box(0.3, 0.03, 0.22, 19.0, FB(19.0) - 0.01, 0.32), box(0.3, 0.03, 0.22, 19.0, FB(19.0) - 0.01, -0.32), sph(0.16, 12.45, FT(12.45), 0, 1.6, 0.22, 0.9)]), mA, null, 'Radio altimeter antennas and ADF loop antenna');
  const P = [];
  [[2.75, 0.20, 1], [2.75, 0.20, -1], [2.9, -0.15, 1]].forEach(q => {
    const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), n = fnorm(q[0], t).multiply(V(1, 1, 1));
    const e = b.clone().addScaledVector(n, 0.13);
    P.push(rod(b, e, 0.016, 6), cyl(0.012, 0.012, 0.24, 'x', e.x - 0.11, e.y, e.z, 8));
  });
  SIDES.forEach(side => { const b = fv3(3.35, tOf(3.35, -0.30, side), 0.035); P.push(box(0.12, 0.03, 0.02, b.x, b.y, b.z)); const s2 = fv3(5.25, tOf(5.25, -0.2, side), 0.002); P.push(cyl(0.045, 0.045, 0.01, 'z', s2.x, s2.y, s2.z, 12)); });
  c.add(merge(P), mP, null, 'Pitot probes, angle-of-attack sensors, static ports');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xff5a5a, label: false, anchor: [18.35, 0.5, 14.2],
  text: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights at the wingtips and tail and red anti-collision beacons on the top and bottom make the aircraft visible. Landing lights in the wing root leading edge (on many -200s also retractable ones under the fuselage), taxi light on the nose gear, logo lights and wing inspection lights complete the equipment.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Strobe', 'Strobes at tips and tail'], ['Beacon', 'red, top and bottom'], ['Landing light', 'Wing root leading edge, partly retractable']],
  parts: ['Navigation lights', 'Strobes', 'Beacons', 'Landing lights', 'Logo lights', 'Wing inspection lights']
});
const LIGHTS = [];
(function () {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 128;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,255,255,.7)'); gr.addColorStop(0.45, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const glowTex = new T.CanvasTexture(cvs);
  const add = (p, col, kind, size, nm) => {
    const m = c.m(col, { glow: col, gi: 0.15, metal: 0.1, rough: 0.2 }); m.userData.noHi = true;
    c.add(sph(kind === 'land' ? 0.08 : 0.05, p.x, p.y, p.z), m, null, nm);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.copy(p); sp.scale.setScalar(size); sp.raycast = () => {}; sp.visible = false; c.g.add(sp);
    LIGHTS.push({ m, sp, kind, col, size });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.04, 0.04, 0), side); tip.x -= 0.04;
    add(tip, side > 0 ? 0xff2a2a : 0x2aff6a, 'nav', 2.2, side > 0 ? 'Red navigation light' : 'Green navigation light');
    add(tip.clone().add(V(0.3, 0.03, 0)), 0xffffff, 'strobe', 6, 'Strobe');
    add(sideV(fv(W, 2.2, 0.01, -0.2), side), 0xfff3d6, 'land', 4.5, 'Landing lights');
    add(sideV(fv(HT, 1.2, 0.2, 1.1), side), 0xfff3d6, 'logo', 2.0, 'Logo lights');
    add(V(10.77, 0.55, side * (halfW(10.77, 0.55) + 0.01)), 0xfff3d6, 'scan', 1.6, 'Wing inspection light');
  });
  add(V(FLEN + 0.03, sec(FLEN).yc + 0.12, 0), 0xffffff, 'nav', 1.8, 'White tail light');
  add(V(FLEN + 0.03, sec(FLEN).yc - 0.12, 0), 0xffffff, 'strobe', 4.5, 'Tail strobe');
  add(V(14.75, FT(14.75) + 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Upper beacon');
  add(V(18.35, FB(18.35) - 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Lower beacon');
})();
/* ====================== EIS- UND REGENSCHUTZ (ATA 30) ======================
   Beheizte Vorflügelnasen 1 bis 3 mit Piccolo-Rohren (fahren mit den Vorflügeln aus), Einlauflippen der Triebwerke,
   beheizte Cockpitscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Ice and rain protection', short: 'Ice protection', cat: 'Systems', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [15.15, -0.5, 9.2],
  text: 'Hot bleed air keeps the noses of the three slats per side and the inlet lips of both engines free of ice; the Krueger flaps are not heated. Electric heaters protect windscreens, side windows, pitot probes, static ports and angle-of-attack vanes. Against rain there are two windscreen wipers, plus a rain repellent spray for the windscreens.',
  facts: [['Wing', 'Bleed air, slats 1 to 3'], ['Engines', 'Bleed air at inlet lip and inlet guide vanes'], ['Windows', 'Windshields against ice and fogging, side windows against fogging'], ['Probes', 'electric'], ['Rain', '2 wipers, rain repellent']],
  parts: ['Piccolo tubes', 'Heated slat leading edges', 'Intake lips', 'Windshield heating', 'Probe heating', 'Windshield wipers']
});
const ICE = { wing: [], eng: [], heat: [] };
(function () {
  const glow = (col, op) => { const m = c.m(col, { metal: 0.1, rough: 0.45, op, glow: 0xff2aa0, gi: 0 }); m.userData.noHi = false; return m; };
  /* 1 Flügel: eigene Gelenke mit derselben Achse wie die Vorflügel 3 bis 5, damit die Heizzone mitfährt */
  const mN = glow(0xff8fd8, 0.42), mP = flowMat(c, 0xff70d0, 'wai', { metal: 0.5, rough: 0.35 });
  ICE.wing.push(mN);
  [0, 1, 2].forEach(i => {
    const r = SLAT_S[i], g = foilGeo(W, stepsBy(r[0] + 0.05, r[1] - 0.05, 0.6), 0, 0.055, { sc: 1.07, nF: 6, caps: false });
    SIDES.forEach(side => {
      const sp = ANIM.slats[i * 2 + (side > 0 ? 0 : 1)], p = pivot(c.g, sp.A, sp.A.clone().add(sp.ax), sp.side); ANIM.slats.push(p);
      c.add(sideGeo(g, side), mN, p.inner, 'Heated slat leading edge ' + (i + 1) + (side > 0 ? ' links' : ' rechts'));
      c.add(tube(stepsBy(r[0] + 0.1, r[1] - 0.1, 0.45).map(s => onW(s, 0.05, 0, side)), 0.026), mP, p.inner, 'Slat piccolo tube ' + (i + 1));
    });
  });
  /* Zuleitung vom Pylon zum ersten beheizten Vorflügel */
  const L = [];
  SIDES.forEach(side => L.push(tube([engP(2.8, 0.68, 0, side), onW(ZE + 0.4, 0.1, 0, side), onW(4.8, 0.07, 0, side), onW(5.3, 0.06, 0, side)], 0.028)));
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(0.53, 0.035, 10, 60); g.rotateY(PI / 2); g.translate(XE + 0.035, YE, ZE * side);
    c.add(g, mE, null, 'Engine intake lip ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(2.2, 0.36, 0, side), engP(1.6, 0.6, 0, side), engP(0.8, 0.6, 0, side), engP(0.2, 0.57, 0, side), engP(0.06, 0.54, 0, side)], 0.022));
  });
  c.add(merge(L), mP, null, 'Anti-ice bleed ducts');
  /* 3 Cockpitscheiben: dünne Heizfolie knapp über dem Glas; Frontscheiben kräftiger (Eis und Beschlag), Seitenfenster schwach (Beschlag) */
  const fan = (Wn, side, off) => {
    const R = cwRing(Wn, side, 0.03, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), n = R.length, pos = [], idx = [], F = 6;
    const cx = R.reduce((m, r) => m + r[0], 0) / n, ct = R.reduce((m, r) => m + r[1], 0) / n;
    for (let k = 0; k <= F; k++) for (let i = 0; i < n; i++) { const f = k / F, p = fpt(lerp(cx, R[i][0], f), lerp(ct, R[i][1], f), off); pos.push(p[0], p[1], p[2]); }
    for (let k = 0; k < F; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, cc = (k + 1) * n + i, d = (k + 1) * n + (i + 1) % n; idx.push(a, cc, d, a, d, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const mWs = glow(0xff9be0, 0.34), mWf = glow(0xffb5ea, 0.2); ICE.heat.push(mWs, mWf);
  c.add(merge(SIDES.map(side => fan(CWIN[0], side, 0.006))), mWs, null, 'Windshield heating (ice and fogging)', { cast: false });
  c.add(merge([].concat(...SIDES.map(side => CWIN.slice(1).map(Wn => fan(Wn, side, 0.006))))), mWf, null, 'Side window heating (fogging)', { cast: false });
  /* 4 Sonden: Staurohre, Anstellwinkelgeber, statische Anschlüsse */
  const mS = glow(0xff70d0, 0.75), S = []; ICE.heat.push(mS);
  [[2.75, 0.20, 1], [2.75, 0.20, -1], [2.9, -0.15, 1]].forEach(q => {
    const t = tOf(q[0], q[1], q[2]), e = fv3(q[0], t, 0).addScaledVector(fnorm(q[0], t), 0.13);
    S.push(cyl(0.024, 0.024, 0.26, 'x', e.x - 0.11, e.y, e.z, 10));
  });
  SIDES.forEach(side => { const b = fv3(3.35, tOf(3.35, -0.30, side), 0.04); S.push(box(0.15, 0.045, 0.03, b.x, b.y, b.z)); const s2 = fv3(5.25, tOf(5.25, -0.2, side), 0.005); S.push(cyl(0.06, 0.06, 0.012, 'z', s2.x, s2.y, s2.z, 14)); });
  c.add(merge(S), mS, null, 'Probe heating (pitot probes, angle-of-attack sensors, static ports)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Einschübe an den Geräteschränken im Avionikraum (Gangseite), farbig nach Aufgabe. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionics units and flight recorder', short: 'Avionics', cat: 'Avionics and lights', ata: '22 23 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [5.45, -0.8, 0.2],
  text: 'In the electronics bay under the forward cabin floor the units sit as standardised plug-in boxes (ARINC racks). On the 737-200 they are analogue units: autopilot and flight director computers, gyros for attitude and heading (vertical and directional gyro, later an inertial platform), radio navigation receivers, transponder, radio altimeter, stall warning computer, yaw damper and Mach trim. The first-generation flight recorder scratched a few values into a metal foil; flight recorder and voice recorder sit at the rear of the fuselage.',
  facts: [['Autopilot', 'Sperry SP-77, later SP-177'], ['Attitude and heading', 'Vertical gyro, directional gyro with compass system'], ['Navigation', '2 VOR/ILS, ADF, DME, marker, radio altimeter'], ['Option', 'Inertial navigation (INS) or Doppler'], ['Recorders', 'Foil recorder, later digital FDR; CVR in the tail']],
  parts: ['Autopilot computer', 'Flight director', 'Gyros', 'VOR/ILS', 'ADF', 'DME', 'Transponder', 'Radio altimeter', 'Stall warning', 'Yaw damper', 'FDR', 'CVR']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fg', 'Autopilot computer A (SP-77)'], ['fg', 'Flight director captain'], ['ind', 'Vertical gyro 1 · attitude'], ['ind', 'Directional gyro 1 · heading'], ['nav', 'VOR/ILS 1 · receiver'], ['nav', 'Marker receiver']],
    2: [['nav', 'ADF 1 · radio compass'], ['nav', 'DME 1 · distance measuring'], ['nav', 'ATC 1 · Transponder'], ['nav', 'Radio altimeter'], ['com', 'VHF 1 · voice radio'], ['com', 'HF · high frequency radio']],
    3: [['fc', 'Yaw damper computer'], ['fc', 'Mach trim computer'], ['sys', 'Stall warning computer (stick shaker)'], ['sys', 'Landing gear and warning logic'], ['ind', 'Air data computer (later -200s)'], ['sys', 'Spare slot']],
    '-1': [['fg', 'Autopilot computer B (SP-77)'], ['fg', 'Flight director first officer'], ['ind', 'Vertical gyro 2 · attitude'], ['ind', 'Directional gyro 2 · heading'], ['nav', 'VOR/ILS 2 · receiver'], ['nav', 'INS · inertial navigation (option)']],
    '-2': [['nav', 'ADF 2 · radio compass'], ['nav', 'DME 2 · distance measuring'], ['nav', 'ATC 2 · Transponder'], ['nav', 'WXR · weather radar control unit'], ['com', 'VHF 2 · voice radio'], ['com', 'Interphone and cabin call']],
    '-3': [['sys', 'Voltage regulator generator 1'], ['sys', 'Voltage regulator generator 2'], ['sys', 'Transformer rectifier 1'], ['sys', 'Transformer rectifier 2'], ['sys', 'Transformer rectifier 3'], ['sys', 'Static inverter']]
  };
  const XR = [4.95, 5.45, 5.95];
  Object.keys(R).forEach(key => {
    const k = +key, side = k > 0 ? 1 : -1, x0 = XR[Math.abs(k) - 1];
    R[key].forEach((u, j) => {
      const col = j % 3, row = Math.floor(j / 3), x = x0 + (col - 1) * 0.15, y = -0.92 - row * 0.3;
      c.add(rbox(0.13, 0.25, 0.06, 0.008, x, y, side * 0.38), G[u[0]], null, u[1]);
    });
  });
  /* Flugschreiber unter dem Kabinenboden hinten, Notsender oben im Heck */
  const mO = c.m(0xff6a00, { metal: 0.2, rough: 0.5 });
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 22.8, FLOOR - 0.2, 0.42), mO, null, 'FDR · flight data recorder');
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 22.8, FLOOR - 0.2, -0.42), mO, null, 'CVR · cockpit voice recorder');
  c.add(rbox(0.3, 0.12, 0.2, 0.02, 23.8, FT(23.8) - 0.42, 0), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · emergency locator transmitter (later retrofit)');
})();
/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für die Boeing 737-200, gerundet;
   Ausstattung und Zahlen unterscheiden sich je nach Baujahr (Original oder Advanced) und Betreiber. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Air conditioning and pressurisation', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.5, -0.28, 0.82], t: [11.95, -1.5, 0], span: 15 }, act: ['apu', 'eng'],
    kurz: 'Two air conditioning packs under the centre wing turn hot bleed air into cool, dry cabin air. Cabin pressure builds up because air keeps flowing in while the outflow valve at the rear only lets it out in a throttled way. The 737-200 holds a pressure differential of about 7.5 psi: at FL 350 the cabin is at about 8,000 ft.',
    ablauf: [
      'Bleed air from the engines or the APU flows via the pack valves into the air conditioning bay under the centre wing.',
      'In the pack a heat exchanger cools the air with ram air, a compressor raises pressure and temperature, a second heat exchanger cools it again, and in the cooling turbine the air expands and becomes very cold (air cycle machine). A water separator dries it.',
      'A mixing valve adds warm bleed air bypassing the cooling section until the selected temperature is reached. Cockpit and cabin have separate controllers.',
      'The air rises in the side walls and flows via ceiling ducts into the cabin; the cockpit has its own duct.',
      'The pressure controller sets the outflow valve. In automatic mode the crew enters cruise altitude and landing field elevation; the cabin altitude then climbs and descends along with them in a shallow profile.'
    ],
    cockpit: 'Overhead panel: pack switches, temperature selection for cockpit and cabin, bleed switches with duct pressure indication; pressurisation panel with selection of cruise altitude and landing field elevation, indications for cabin altitude, rate of climb and pressure differential, modes AUTO, STANDBY and MANUAL.',
    pruef: [
      'Maximum pressure differential of the 737-200 about 7.5 psi. Safety valves open just above it; a negative pressure relief valve lets air in when the pressure outside is higher than inside.',
      'Cabin altitude normally at most 8,000 ft; from 10,000 ft the cabin altitude warning sounds (intermittent horn); the passenger masks drop at about 14,000 ft.',
      'Time of useful consciousness (TUC) at rest: FL 250 approx. 3–5 min, FL 300 approx. 1–2 min, FL 350 approx. 30–60 s, FL 400 approx. 15–20 s; about half that in a rapid decompression.',
      'Rapid decompression: bang, fog from condensation, cold, flying dust, ear pain. Oxygen masks on, then emergency descent.',
      'If the cabin climbs or descends quickly, the pressure change can strain the ears: the cabin rate of climb is therefore limited (about 500 ft/min up, 350 ft/min down).'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot and flight director', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'The 737-200 has an analogue autopilot (Sperry SP-77, on later Advanced the SP-177) with flight director. It holds attitude, heading and altitude, follows VOR and localizer beams and flies ILS approaches. There was no flight management computer at first: the crew navigates from beacon to beacon, and performance data come from tables. Many -200s later received autothrottle.',
    ablauf: [
      'On the glareshield control panel the crew sets heading, altitude and mode and selects the frequencies on the navigation receivers.',
      'The autopilot works in two loops: the inner one holds attitude using gyros, the outer one guides onto heading, altitude or beam.',
      'The autopilot servos move the control cables and so, visibly, the control wheel and trim wheel; hydraulic system B supplies the force.',
      'The flight director shows two bars in the attitude indicator. When the pilot flies by hand, he follows them; the autopilot follows the same commands.',
      'On an ILS approach the autopilot first captures the localizer, then the glide slope. In the model: select cruise and approach and look at the round dials from the pilot\'s seat.'
    ],
    cockpit: 'Autopilot control panel on the glareshield with engage levers, turn and pitch knob, mode switches (HDG, VOR/LOC, APP, ALT HOLD); flight director switches; disconnect button on the control wheel; A/P DISC warning light in front of each pilot.',
    pruef: [
      'The inner control loop stabilises attitude, the outer loop guides onto heading, altitude or beam.',
      'Fail-passive: a failure disconnects the autopilot without a large deviation, and the pilot takes over. Fail-operational: the landing is completed automatically even after a failure (needs several channels).',
      'Flight director: shows steering commands that the pilot follows by hand; it does not control anything itself.',
      'Yaw damper: a separate channel that moves the rudder against Dutch roll; switched on even without the autopilot.',
      'Watch the trim before disconnecting the autopilot: a trimmed-out aircraft does not jump on disconnect.'
    ] },
  { id: 'funk', ata: '23', name: 'Radio and communication', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.32, 0.72, 0.62], t: [13.55, 0.4, 0], span: 27 }, act: [],
    kurz: 'Two to three VHF radios for voice communication, an HF radio for oceanic flights and selective calling (SELCAL). The antennas sit on the top and bottom, the HF antenna in the leading edge of the fin. Plus interphone, cabin loudspeakers and the cockpit voice recorder.',
    ablauf: [
      'Each pilot selects on his audio panel which radios he hears and on which he transmits.',
      'The frequencies are set on the radio control units in the centre pedestal.',
      'VHF radio only reaches line of sight, about 100 to 200 NM depending on altitude.',
      'HF radio uses reflection from the ionosphere and reaches thousands of kilometres; SELCAL alerts the crew when the ground station calls the aircraft.',
      'The cockpit voice recorder records the last 30 minutes and sits in the tail, where it is most likely to survive a crash.'
    ],
    cockpit: 'Audio panels at captain and first officer; VHF and HF control units in the centre pedestal; transmit button on the control wheel; cabin interphone.',
    pruef: [
      'VHF 118–137 MHz, channel spacing 8.33 kHz or 25 kHz; range approx. 1.23 · (√h₁ + √h₂) NM with h in ft.',
      'HF 2–30 MHz, sky wave; higher frequencies by day, lower at night.',
      'Transponder mode A (identity), C (altitude), S (selective, with data exchange). Codes 7500 hijack, 7600 radio failure, 7700 emergency.',
      'Emergency locator transmitter (ELT) on 121.5 and 406 MHz.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Electrical power', col: 0xb48cff, comps: ['elektrik'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.45, 0.2, 0.87], t: [8.66, -0.8, 0], span: 22 }, act: ['ext', 'apu', 'eng'],
    kurz: 'Two generators on the engines, each behind a constant speed drive (CSD), supply 115 V AC at 400 Hz. A third generator sits on the APU. The two sides do not run in parallel: each generator feeds its own busbar (split bus). Rectifiers turn this into 28 V DC, and the battery keeps the most important consumers alive.',
    ablauf: [
      'On the ground, electricity comes from the ground power unit (receptacle at the front right under the fuselage) or from the APU generator.',
      'After engine start the crew connects the engine generators; the CSD keeps the speed and so the frequency constant despite changing engine speed.',
      'If a generator fails, the bus transfer switches its busbar to the other side, or the crew feeds it with the APU generator.',
      'Transformer rectifiers (TR) supply the 28 V DC busbars; an inverter turns battery power into the standby AC for the most important instruments.',
      'If both generators fail, the battery supplies radio, navigation and basic instruments via standby busbars for about 30 minutes.'
    ],
    cockpit: 'Electrical panel in the overhead with voltmeter, ammeter and frequency meter, generator and bus transfer switches, CSD temperature indication and CSD disconnect switches, battery switch and standby power switch.',
    pruef: [
      'AC 115/200 V, 400 Hz, three phases; the high frequency allows small, light transformers and motors.',
      'CSD: hydromechanical drive that converts the varying engine speed into a constant generator speed. On overheating or loss of oil pressure it is disconnected and can only be reconnected on the ground.',
      'Split bus means: generators are never paralleled, so no phase and load sharing is needed. Later types (e.g. 747), on the other hand, run in parallel.',
      'Nickel-cadmium batteries can go into thermal runaway: monitor the temperature.',
      'On generator failure, shed loads (load shedding), such as galleys.'
    ] },
  { id: 'kabine', ata: '25', name: 'Cabin and emergency equipment', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren'], cut: 'oben', view: 'top', act: [],
    kurz: 'The cabin of the 737-200 has the fuselage cross-section of the 707: six seats per row with a single aisle. Typical are about 115 seats in two classes, at most 130. At the front are galley and lavatory, at the rear a second galley and lavatory. Two overwing emergency exits supplement the four doors.',
    ablauf: [
      'Four doors: two entry doors on the left, two service doors on the right. Many -200s have a built-in stair (airstair) at the front so that they can do without passenger steps.',
      'One overwing emergency exit per side; passengers climb onto the wing and slide down over the trailing edge.',
      'Escape slides are attached to the doors; for an emergency they are hooked into the floor before opening (armed) and inflate when the door is opened.',
      'Emergency lighting with floor path marking leads to the exits in the dark; it has its own batteries.',
      'Fire extinguishers, oxygen bottles, megaphones, first-aid kits and, on flights over water, life jackets and life rafts are distributed in the cabin.'
    ],
    cockpit: 'Switches for seat belt and no smoking signs, emergency lights (ARMED, ON, OFF), call buttons to the cabin; indicator lights for open doors.',
    pruef: [
      'Evacuation within 90 seconds using half of the exits (CS 25.803).',
      'One flight attendant per 50 passenger seats (minimum crew).',
      'The number of seats is limited by the emergency exits, not by the cabin length.',
      'Smoke hoods (PBE) for the crew; halon fire extinguishers for cabin fires.'
    ] },
  { id: 'feuer', ata: '26', name: 'Fire protection', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'apu', 'fracht'],
    view: { dir: [-0.6, 0.38, 0.7], t: [16.55, -0.3, 0.5], span: 26 }, flow: ['fire'], act: [],
    kurz: 'Fire detection loops in each engine nacelle, in the APU and in the wheel well report fire and overheat. Two extinguisher bottles in the main gear well serve either the left or the right engine; the APU has its own bottle. The cargo holds of the -200 were originally built without an extinguishing system: they are so airtight that a fire suffocates from lack of oxygen.',
    ablauf: [
      'A detection loop measures the temperature along the engine. If it gets too high, the fire bell sounds, and the master fire warning and the fire handle light up red.',
      'Pulling the fire handle shuts off fuel, hydraulics and bleed air and disconnects the generator.',
      'Turning the handle left or right discharges one of the two bottles into the engine. If the fire is still burning after about 30 seconds, the second bottle follows.',
      'The APU discharges its bottle at the push of a button, and on the ground in case of fire also automatically via the ground warning.',
      'Lavatories have smoke detectors and a small extinguisher in the waste bin; hand-held fire extinguishers are in the cabin.'
    ],
    cockpit: 'Fire protection panel in the aft centre pedestal with the fire handles for engine 1, APU and engine 2, test switches for loops and bottles, indications for discharged bottles; fire warning lights in front of both pilots.',
    pruef: [
      'Fire classes: A solids, B liquids, C gases, D metals. Water only for class A, halon for A, B and C.',
      'Detection systems: loops with a eutectic salt (resistance drops with heat) or gas (pressure rises); spot detectors (thermal switches). Smoke detectors optical or ionising.',
      'Cargo compartment classes: class D (old) suffocates fire through airtightness, class C with detector and extinguisher. Since 2008 class D compartments must have been converted.',
      'Brake fire: no water on hot brakes; the fire brigade approaches from the front or rear, not from the side (rims can burst).'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flight controls (cables)', col: 0x4d7dff, comps: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk'], ctx: [],
    view: { dir: [-0.3, 0.75, 0.6], t: [17.55, -0.5, 0], span: 29 }, act: ['ctl', 'flaps'],
    kurz: 'Control wheel and pedals move steel cables to hydraulic power control units (PCU) on the ailerons, elevators and rudder. Hydraulic systems A and B work in parallel. If both fail, the ailerons and elevators can be moved directly via the cables and balance tabs (manual reversion): heavy, but flyable. In addition there are flight spoilers, trimmable stabiliser, Krueger flaps, slats and triple-slotted flaps.',
    ablauf: [
      'Roll: the control wheel moves the ailerons; from about 10° of deflection the flight spoilers on the inner wing of the turn also extend and help with roll.',
      'Pitch: the control column moves the elevators. A feel computer (elevator feel) creates a counterforce with the dynamic pressure, so the pilot feels the speed in the controls.',
      'Trim: the whole stabiliser moves electrically via the trim switches on the control wheel, via the autopilot, or by hand via the large trim wheels next to the thrust levers.',
      'Yaw: the pedals move the rudder via a hydraulic unit; a yaw damper damps Dutch roll. As a backup there is a standby unit.',
      'Flaps: a hydraulic motor (system B) drives all flaps via torque tubes and screwjacks; from flaps 1 the Krueger flaps and slats extend fully. As a backup an electric motor extends the flaps slowly.'
    ],
    cockpit: 'Control wheels and pedals; flap lever with detents 0 to 40 and flap indicator; speed brake lever with ARMED position; trim wheels with stabiliser position indicator; trim cutout switches (STAB TRIM CUTOUT); FLIGHT CONTROLS panel with switches for A and B, standby rudder, yaw damper and alternate flaps.',
    pruef: [
      'Manual reversion: without hydraulics, balance tabs move the control surface aerodynamically, and the pilot controls via the cables. There is no rudder backup this way, hence the standby system.',
      'Runaway stabiliser: hold the controls, autopilot off, trim cutout off, hold the trim wheel by hand.',
      'Control effectiveness: deflection effect proportional to dynamic pressure; control forces grow with v².',
      'Aileron reversal at high speed: the wing twists; that is why the spoilers play a larger part at high speed.',
      'Mach trim: as Mach number rises, an actuator moves the elevator neutral position upwards, against Mach tuck.'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Fuel system', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone', 'apu'], view: 'top', act: ['eng', 'apu'],
    kurz: 'Three tanks: one main tank each in the left and right wing and a centre tank in the centre wing, together about 19,500 litres on the Advanced. In each tank two electric pumps deliver fuel. Normally each main tank supplies its own engine; a crossfeed valve connects both sides. Centre tank fuel is used first.',
    ablauf: [
      'Refuelling is through a pressure connection under the right wing leading edge; a control panel regulates the filling of each tank.',
      'Before take-off the centre tank pumps run; they deliver higher pressure than the wing tank pumps and are therefore emptied first.',
      'When the centre tank is empty, the main tank pumps take over: tank 1 supplies engine 1, tank 2 engine 2.',
      'If one side becomes heavier, the crew opens the crossfeed valve and switches off the pumps on the lighter side.',
      'Ahead of the engine a heat exchanger warms the fuel so that ice crystals do not clog the filter (fuel heat).'
    ],
    cockpit: 'Fuel panel with pump switches and LOW PRESSURE warning lights, crossfeed switch with valve indication, quantity indicators per tank, fuel temperature, fuel heat switch and filter bypass indication.',
    pruef: [
      'Jet A-1: freezing point at most −47 °C. Density about 0.8 kg/l.',
      'If both pumps of a tank fail, the engine-driven pump sucks the fuel (suction feed); at high altitude dissolved gas can come out of solution, so an altitude limit applies.',
      'Fuel in the wing relieves the wing root (bending moment): wing tanks are emptied last.',
      'The 737-200 has no fuel jettison system; before an early landing it must hold or land overweight.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulics', col: 0x3fbf5f, comps: ['hyd_g', 'hyd_b', 'hyd_y'], ctx: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'],
    view: 'top', act: ['eng', 'eng1', 'yelec', 'rat'],
    kurz: 'Two main systems at 3,000 psi: system A with two engine-driven pumps and system B with two electric pumps. Together both move the ailerons, elevators and rudder. A small standby system with its own electric pump is the backup for rudder, leading edges and thrust reversers. In the model green is A, blue is B, yellow is standby.',
    ablauf: [
      'System A: as soon as an engine runs, its pump supplies pressure. In the model: "Engine 1 only" shows that one pump holds the system.',
      'System B: the electric pumps run as soon as there is electricity and the crew switches them on, so also on the ground with APU or ground power.',
      'A operates the landing gear, nose wheel steering, ground spoilers, thrust reversers and the alternate brakes; B the flaps, leading edges and normal brakes.',
      'The reservoirs in the main gear well are pressurised with bleed air so that the pumps do not suck in air.',
      'Standby: if A or B fails, the crew switches on the standby pump. It drives the standby rudder unit and can extend the leading edges.'
    ],
    cockpit: 'Hydraulic panel with pump switches and LOW PRESSURE lights for A and B, pressure indicators, reservoir quantity indicators; FLIGHT CONTROLS panel with switches A, B and STBY RUD; brake pressure indicator.',
    pruef: [
      'Pressure p = F / A: small pistons with high pressure produce large forces. The fluid is practically incompressible.',
      'Constant-pressure, variable-delivery pumps (axial piston with swash plate) are standard.',
      'An accumulator smooths pressure peaks and holds pressure for the parking brake.',
      'Hydraulic fluid Skydrol (phosphate ester): fire-resistant, but irritates the skin and damages paint.',
      'Loss of A and B: ailerons and elevators mechanical (manual reversion), rudder via standby, landing gear by gravity, flaps electric.'
    ] },
  { id: 'eis', ata: '30', name: 'Ice and rain protection', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.72, 0.5, 0.48], t: [14.05, -0.6, 6.0], span: 17 }, act: ['ai', 'eng'],
    kurz: 'Hot bleed air de-ices the slats and the engine inlets with lip, inlet guide vanes and hub. The Krueger flaps and the horizontal stabiliser are not heated. The windscreens, pitot probes, static ports, angle-of-attack vanes and temperature probes are heated electrically. Against rain there are wipers and rain repellent.',
    ablauf: [
      'Wing anti-ice opens one valve per side; bleed air flows through perforated tubes (piccolo tubes) into the slats and exits at the bottom.',
      'Engine anti-ice leads air from the high-pressure compressor into the inlet lip, guide vanes and hub of the JT8D.',
      'Window and probe heating run electrically as soon as the crew switches them on; the windows also become softer and therefore more resistant to bird strikes.',
      'Rain: wipers and, at the push of a button, a rain repellent that makes water bead off the windscreen.',
      'In the model: select "Anti-ice on". Without a running engine there is no hot air.'
    ],
    cockpit: 'Overhead panel with WING ANTI-ICE and ENGINE ANTI-ICE switches and valve indications, WINDOW HEAT per window, PITOT/STATIC HEAT with failure lights; wiper switches.',
    pruef: [
      'Icing conditions: TAT below +10 °C with visible moisture (clouds, fog with visibility below 1,600 m, rain, snow); on the ground also on a wet runway.',
      'Anti-icing prevents ice from forming, de-icing removes ice that has formed. The 737 uses hot-air anti-icing on the wing.',
      'Clear ice (large droplets, 0 to −10 °C) is the most dangerous; rime ice (small droplets, colder) forms at the front.',
      'De-icing on the ground: type I fluid removes ice, types II and IV protect for a while (holdover time).',
      'Ice on the leading edge lowers CL,max and the critical angle of attack: the stall warning comes too late.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Instruments, warnings, flight recorder', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Everything is analogue: in front of each pilot is the "T" of airspeed indicator, attitude indicator, altimeter and below them the heading indicator. In the middle are the engine instruments: EPR, N1, EGT, N2 and fuel flow. Warnings come via the red fire warning and the amber master caution with an annunciator panel. A flight data recorder and the voice recorder sit in the tail.',
    ablauf: [
      'The airspeed indicator is a capsule between total and static pressure; a red-and-white needle (barber pole) shows the maximum speed.',
      'Attitude indicator and heading indicator are driven by gyros; a standby horizon sits in the middle.',
      'The master caution lights up amber for every fault; the annunciator next to it shows in which panel the cause lies.',
      'Aural warnings: fire bell, take-off configuration horn (flaps, trim or spoilers wrong when thrust is applied), landing gear horn, overspeed clacker, cabin altitude horn.',
      'Flight recorder: originally a metal foil, later magnetic tape and solid-state memory; the voice recorder holds the last 30 minutes.'
    ],
    cockpit: 'Instrument panel with round dials, master caution and fire warning in front of both pilots, flap indicator and gear lights in the middle; test buttons for the warning lights.',
    pruef: [
      'The airspeed indicator measures dynamic pressure, i.e. IAS; CAS corrects installation and instrument errors; EAS accounts for compressibility; TAS for density.',
      'Static port blocked: altimeter freezes, airspeed indicator over-reads in the climb and under-reads in the descent. Pitot probe blocked with drain open: airspeed drops to zero; with drain closed: the airspeed indicator acts like an altimeter.',
      'Gyro errors: precession, apparent drift due to the earth\'s rotation (15° · sin latitude per hour).',
      'EPR = pressure at the exit / pressure at the inlet: on the JT8D the measure of thrust.',
      'GPWS (ground proximity warning) became mandatory in the USA from 1975 and was retrofitted to many -200s.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Landing gear and brakes', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd_g', 'hyd_b'],
    view: { dir: [-0.62, -0.12, 0.78], t: [11.01, -2.0, 0], span: 19 }, act: ['gear'],
    kurz: 'The main gear retracts inwards into the fuselage without any gear doors: the wheels lie exposed in the well, and the hubcaps sit flush with the fuselage. The nose gear retracts forward and has doors. It is powered by hydraulic system A; in an emergency the gear falls out by gravity.',
    ablauf: [
      'Gear lever UP: hydraulics A unlocks the gears, actuators retract them, uplocks hold them up.',
      'The main gear legs swing in sideways; the outer wheel with its hubcap lies in a rubber seal in the fuselage.',
      'Gear lever DOWN: uplocks open, the gears fall and are extended; side braces lock them. Three green lights mean down and locked.',
      'Manual extension: handles in the cockpit floor pull the uplocks open via cables; the gears fall by gravity and airflow.',
      'Brakes: steel multi-disc brakes, supplied by system B, backup from A; an anti-skid system prevents locking. Many -200 Advanced have autobrake.'
    ],
    cockpit: 'Gear lever with red and green lights in the middle of the instrument panel; manual extension handles in the floor; parking brake lever; nose wheel steering tiller to the left of the captain; anti-skid and autobrake switches.',
    pruef: [
      'Aquaplaning: dynamic hydroplaning from about 9 · √p (kt, p in psi) with a rotating wheel, about 7.7 · √p with a non-rotating one.',
      'Tyres are filled with nitrogen (no oxygen, no moisture). Fusible plugs in the rim release pressure after hot braking.',
      'After a high-energy rejected take-off let the brakes cool; brake energy depends on v².',
      'Nose wheel steering via the tiller up to about ±78°, via the pedals only a few degrees.',
      'For unpaved runways there was a gravel kit: deflector on the nose wheel and blow-away jets ahead of the engines against stone damage.'
    ] },
  { id: 'licht', ata: '33', name: 'Lighting', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights and red rotating beacons on the top and bottom make the aircraft visible. In addition landing lights, runway turnoff lights, taxi light on the nose gear and wing lights with which the crew checks the wing for ice at night.',
    ablauf: [
      'Before engine start the beacon goes on: caution, engines about to run.',
      'When taxiing, the taxi and turnoff lights are added; when lining up on the runway, strobes and landing lights.',
      'Below 10,000 ft the landing lights stay on so others can see the aircraft and birds can avoid it.',
      'In the model: "Lights on" switches the exterior lighting; strobes and beacon flash.'
    ],
    cockpit: 'Light switches in the overhead panel and on the glareshield; interior lighting with dimmers for instruments and panels.',
    pruef: [
      'Navigation lights: red left, green right, each 110° sector; tail light white 140°.',
      'Anti-collision lights (beacon and strobes) are mandatory from engine start.',
      'If you see a red navigation light on the left and a green one on the right, the other aircraft is coming towards you.'
    ] },
  { id: 'navigation', ata: '34', name: 'Air data and navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.5, 0.12, 0.86], t: [2.28, -0.3, 0], span: 8 }, act: ['radar'],
    kurz: 'Pitot probes and static ports at the front of the fuselage provide total and ambient pressure; from these the airspeed indicator, altimeter and vertical speed indicator measure. For navigation the 737-200 has VOR, ILS, DME, ADF and weather radar. For long-haul there was an inertial navigation system or Doppler as an option. Heading gyros are slaved by flux valves in the wingtips.',
    ablauf: [
      'The pitot probes sit left and right ahead of the cockpit windows, the static ports on both sides of the fuselage so that sideslip is compensated.',
      'Two angle-of-attack vanes on the nose control the stall warning (stick shaker).',
      'VOR and ILS receive in the VHF band; the course deviation appears on the HSI, the glide slope on the attitude indicator.',
      'The weather radar antenna in the radome sweeps back and forth; the image appears on a radar screen in the centre pedestal.',
      'A radio altimeter measures the height above ground for the approach.'
    ],
    cockpit: 'Navigation receivers (NAV 1, NAV 2, ADF, DME) in the centre pedestal, course selection on the HSIs, radar control unit and radar screen, transponder.',
    pruef: [
      'VOR: 108–118 MHz, radial from phase comparison. ILS: localizer 108–112 MHz, glide slope in the UHF band, usually 3°.',
      'DME measures slant range via signal travel time; ADF takes bearings on NDBs in the long and medium wave band.',
      'Inertial navigation: accelerometers and gyros, no external aids, drift grows with time.',
      'Altimeter setting: QNH below the transition altitude, 1013.25 hPa (STD) above it.',
      'Weather radar sees precipitation, not clear-air turbulence; tilt the antenna down to distinguish ground returns.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Oxygen', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine'], cut: 'oben', view: { dir: [-0.15, 0.95, 0.27], t: [10.42, 0, 0], span: 17 }, flow: ['oxy'], act: [],
    kurz: 'The pilots have quick-donning masks on a high-pressure cylinder. For the passengers, chemical oxygen generators sit above each seat row; pulling on the mask starts them for about 12 minutes. Early -200s also had oxygen cylinders with a distribution network for the cabin.',
    ablauf: [
      'If the cabin altitude rises above about 14,000 ft, the doors of the service units open and the masks drop down.',
      'Pulling on the mask releases a firing pin: sodium chlorate decomposes and releases oxygen. The generator becomes very hot.',
      'The crew puts on their masks with one hand in a few seconds and speaks via a microphone in the mask.',
      'Immediately afterwards the emergency descent to 10,000 ft or the minimum altitude begins, because the cabin oxygen only lasts a short time.'
    ],
    cockpit: 'Crew masks in stowage boxes next to the seats with cylinder pressure indication; switch to deploy the passenger masks manually.',
    pruef: [
      'Decompression: put your own mask on first, then help others.',
      'Crew masks with diluter demand: mix cabin air and oxygen depending on altitude; 100% setting for smoke.',
      'Chemical generators cannot be switched off and produce heat; as cargo they are dangerous goods.',
      'Hypoxia: euphoria, visual disturbances, poor judgement; those affected often do not notice it themselves.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatics (bleed air)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'apu', 'klima'],
    view: { dir: [-0.45, 0.62, 0.64], t: [13.05, -0.8, 1.8], span: 21 }, act: ['apu', 'eng'],
    kurz: 'The JT8D delivers compressed air from its high-pressure compressor: normally from the 8th stage, at low thrust additionally from the 13th stage so that the pressure is sufficient. Ducts lead the air into the fuselage, an isolation valve couples both sides, and the APU can feed in. Consumers are the air conditioning, wing and engine anti-ice, engine starting and the pressurisation of the hydraulic and water reservoirs.',
    ablauf: [
      'At high thrust the 8th-stage air is sufficient; at idle the 13th-stage valve opens.',
      'A pressure regulating and shutoff valve limits the duct pressure; overheat sensors along the ducts report leaks.',
      'On the ground the APU supplies bleed air for air conditioning and starter; the isolation valve then connects both sides.',
      'The starter is a small air turbine on the engine gearbox: bleed air spins N2 up until ignition and fuel are switched on.'
    ],
    cockpit: 'Bleed air panel with switches for engine and APU bleed, isolation valve, dual-needle duct pressure indicator left and right, warning lights for duct overheat (DUCT OVERHEAT).',
    pruef: [
      'Bleed air costs thrust and increases fuel burn and EGT; for take-off performance the packs are therefore sometimes off (packs off take-off).',
      'Two bleed stages: low stage for economy, high stage for enough pressure at idle.',
      'A leak in a bleed duct can damage cables and structure: overheat warning and shutoff.',
      'Smoke in the cabin from the air conditioning often points to oil in the bleed air (fume event).'
    ] },
  { id: 'wasser', ata: '38', name: 'Water and waste', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine'], view: { dir: [-0.45, 0.4, 0.8], t: [21.22, -0.6, 0], span: 16 }, flow: ['water'], act: [],
    kurz: 'A potable water tank under the cabin floor supplies the galleys and wash basins; compressed air pushes the water through the lines. The lavatories of the 737-200 are recirculating toilets: each has its own tank with chemicals that filters and reuses the flushing water.',
    ablauf: [
      'The water tank is filled on the ground via a connection on the underside of the fuselage.',
      'Bleed air (or a compressor on the ground) pressurises the tank.',
      'Waste water from the wash basins runs out via heated drain masts, where it evaporates immediately.',
      'The toilet tanks are emptied on the ground via a service panel and refilled with chemicals.'
    ],
    cockpit: 'No controls in the cockpit; level indication on the flight attendant panel.',
    pruef: [
      'Lines and drain masts are heated so that nothing freezes.',
      'Later types use vacuum toilets with a central tank; the recirculating toilet needs fewer lines but more maintenance.'
    ] },
  { id: 'apu', ata: '49', name: 'Auxiliary power unit (APU)', col: 0xc9b58a, comps: ['apu'], ctx: ['zapfluft', 'elektrik'], view: { dir: [0.72, 0.28, 0.64], t: [28.13, 0.4, 0], span: 7.5 }, act: ['apu'],
    kurz: 'In the tail cone, behind a firewall, sits a small AiResearch GTCP85 gas turbine. On the ground it supplies electricity and bleed air for air conditioning and engine starting. In flight on the -200 it may usually only supply electricity.',
    ablauf: [
      'Battery on, APU switch to START: the inlet door opens and an electric starter spins up the APU.',
      'At about 10% speed ignition and fuel come in, and the APU accelerates by itself to 100% and holds the speed constant.',
      'At operating speed the ready light comes on; the generator can be connected and the bleed air opened.',
      'On shutdown it runs without load for a while to cool down, then the inlet door closes.'
    ],
    cockpit: 'APU switch (OFF, ON, START), EGT indicator, warning lights for oil pressure, overheat and overspeed; APU fire handle in the fire protection panel.',
    pruef: [
      'APU speed is constant, power is controlled via the fuel quantity; the limit is the EGT.',
      'Bleed air extraction loads the APU more than the generator: at high EGT the bleed air is reduced first.',
      'In case of fire on the ground the APU shuts down by itself and can discharge its bottle automatically.'
    ] },
  { id: 'tueren', ata: '52', name: 'Doors and emergency exits', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: 'side', act: ['door'],
    kurz: 'Four cabin doors as plug doors: cabin pressure presses them into the frame. One overwing emergency exit per side. Two cargo doors at the lower right open inwards and upwards; they are operated by hand.',
    ablauf: [
      'A plug door is larger than its opening. To open it, you first pull it inwards, fold in the upper and lower edges and then swing it outwards.',
      'The escape slide lies in a compartment on the door; before departure its girt bar is hooked into floor fittings (slide armed).',
      'The overwing exit is a plug that you pull inwards and throw out.',
      'Cargo doors: release the handle and push the door inwards and upwards by hand. The cargo is loaded loose; containers do not fit.',
      'In the model: "Open doors".'
    ],
    cockpit: 'Warning lights for open doors and cargo doors on the overhead panel.',
    pruef: [
      'Plug doors cannot be opened under pressure: just 1 psi presses on the door with over a tonne.',
      'Exit types: type I (floor-level door, at least 61 × 122 cm), type III (overwing exit, 51 × 91 cm).',
      'When disarming the slide before opening at the gate, always cross-check.'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'P&W JT8D engines', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'rev'],
    kurz: 'Two Pratt & Whitney JT8Ds, two-spool turbofans with a low bypass ratio (about 1:1). They hang under the wings close to the lower wing surface, without a long pylon. Depending on the version they deliver 64 to 71 kN (14,500 to 16,000 lbf). Control is hydromechanical; the thrust parameter is the engine pressure ratio EPR.',
    ablauf: [
      'Inlet: the air meets a two-stage fan. Part of it flows around the core in the long bypass duct.',
      'The rest goes into the low-pressure compressor (six stages including the fan) and the seven-stage high-pressure compressor.',
      'Nine combustion chambers in a ring (can-annular combustor) burn the fuel.',
      'One high-pressure turbine stage drives the high-pressure compressor (N2), three low-pressure stages drive the fan and low-pressure compressor (N1).',
      'Core and bypass flows mix in a mixer and leave the nozzle together. Thrust reverser: two doors (buckets) close behind the nozzle and turn the jet forward.'
    ],
    cockpit: 'Thrust levers with reverse levers, start switches on the overhead panel (GRD, OFF, FLT), fuel levers below the thrust levers; instruments EPR, N1, EGT, N2, fuel flow, oil pressure, oil temperature, oil quantity, vibration.',
    pruef: [
      'Bypass ratio = air through the bypass duct / air through the core. Low on the JT8D (≈ 1), high on modern fans (5 to 12): less noise, less fuel burn.',
      'EPR = total pressure at the nozzle exit / total pressure at the inlet; on modern engines N1 is the thrust parameter.',
      'Compressor stall: the flow separates on the blades, bang, EGT rises. Bleed valves help during starting and at part load.',
      'Start problems: hot start (EGT too high), hung start (speed stops rising), wet start (no ignition).',
      'Thrust decreases with altitude and temperature; at high temperature the EGT is the limit (flat rating).'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Fuselage, wing and tail', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'Aluminium semi-monocoque construction: frames give the shape, stringers stiffen the skin, the skin carries load too. At the top the fuselage has the cross-section of the 707 and 727. The wing with 25° sweep has two spars and a centre box that is also a tank. The horizontal tail can be adjusted as a whole stabiliser.',
    ablauf: [
      'The fuselage is a pressure vessel: on every flight it is inflated and relaxed again (pressure cycle).',
      'The wings are attached to the centre box; landing gear and engines hang on reinforced ribs and spars.',
      'The engines sit short and close under the wing: this keeps the aircraft low so that it can be loaded without ground equipment.',
      'The fin has a long dorsal fin that improves directional stability at large sideslip angles.'
    ],
    cockpit: 'No controls; monitoring by inspections according to the maintenance programme.',
    pruef: [
      'Safe-life: the part is replaced after a fixed life. Fail-safe: other parts take over. Damage tolerance: cracks grow slowly and are found during inspections.',
      'Load factors for transport aircraft (CS-25): +2.5 g to −1 g, with flaps +2 g to 0 g.',
      'Fatigue from pressure cycles is particularly high on short-haul flights: flight cycles are counted, not just hours. The Aloha 243 accident (1988, a 737-200) showed the consequences of corrosion and multiple site damage.'
    ] }
];
/* ====================== FLUGPHYSIK (ATPL 081): MODELL UND LEKTIONEN ======================
   Vereinfachtes, in sich stimmiges Lehrmodell der Boeing 737-200: ISA-Atmosphäre, Auftriebskurven je Konfiguration mit Machzahleinfluss,
   Widerstandspolare mit Wellenwiderstand, Druckpunkt, Neutralpunkt und Leitwerkslast aus dem Momentengleichgewicht um den Schwerpunkt.
   Alle Zahlen sind gerundete Lehrwerte, keine Herstellerdaten. Winkel in Grad, Anstellwinkel bezogen auf die Rumpflängsachse. */
const KT = 0.514444, G0 = 9.80665, P0 = 101325, A0S = 340.294;
function isa(hft) {
  const h = hft * 0.3048; let Tk, p;
  if (h <= 11000) { Tk = 288.15 - 0.0065 * h; p = P0 * Math.pow(Tk / 288.15, 5.25588); }
  else { Tk = 216.65; p = 22632.1 * Math.exp(-(h - 11000) / 6341.62); }
  return { T: Tk, p, rho: p / (287.053 * Tk), a: Math.sqrt(1.4 * 287.053 * Tk) };
}
const casToM = (v, p) => Math.sqrt(5 * (Math.pow(P0 * (Math.pow(1 + 0.2 * Math.pow(v / A0S, 2), 3.5) - 1) / p + 1, 2 / 7) - 1));
const mToCas = (M, p) => A0S * Math.sqrt(5 * (Math.pow(p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1) / P0 + 1, 2 / 7) - 1));

/* Je Konfiguration: CL bei α = 0, kritischer Anstellwinkel bei kleiner Machzahl, CLmax, CD0-Zuschlag, Cm am aerodynamischen Zentrum */
const AERO = {
  S: 91.04, b: 28.35, k: 0.046, cd0: 0.0205, gear: 0.020, np: 0.48, ys: 1.15,
  /* 737-200: Vorderkante ab Klappen 1 ganz aus, dreifach spaltige Klappen bis 40° */
  conf: [[0.18, 14.0, 1.40, 0, -0.08], [0.36, 20.0, 2.05, 0.010, -0.14], [0.52, 19.5, 2.25, 0.018, -0.18], [0.78, 18.5, 2.55, 0.034, -0.26], [1.08, 17.5, 2.85, 0.062, -0.34], [1.22, 17.0, 2.98, 0.090, -0.38]],
  name: ['UP', '1', '5', '15', '30', '40'],
  /* Faktor auf CLmax mit der Machzahl: Buffet-Grenze sinkt im Transschall */
  mk: pchip([[0, 1], [0.25, 1], [0.45, 0.9], [0.6, 0.74], [0.7, 0.61], [0.76, 0.53], [0.8, 0.46], [0.84, 0.37], [0.86, 0.28], [0.88, 0.2], [0.9, 0.14], [1, 0.1]])
};
/* Mittlere aerodynamische Flügeltiefe aus der Flügelgeometrie des Modells; aerodynamisches Zentrum des Höhenleitwerks */
const MACG = (function () {
  let a = 0, c2 = 0, xl = 0, ys = 0; const n = 600, ds = TIP / n;
  for (let i = 0; i < n; i++) { const s = (i + 0.5) * ds, c = W.ch(s); a += c * ds; c2 += c * c * ds; xl += c * W.le(s) * ds; ys += c * s * ds; }
  let ah = 0, xh = 0; const nh = 200, dh = 5.49 / nh;
  for (let i = 0; i < nh; i++) { const s = (i + 0.5) * dh, c = HT.ch(s); ah += c * dh; xh += c * (HT.le(s) + 0.25 * c) * dh; }
  const mac = c2 / a, xle = xl / a, ym = ys / a;
  return { mac, xle, ym, xht: xh / ah, yR: W.yr(ym) + 0.5, xRef: xle + 0.25 * mac, yRef: -0.55 };
})();

function pfCL(al, k, M) {
  const C = AERO.conf[k], pg = 1 / Math.sqrt(1 - Math.pow(Math.min(M, 0.9) * 0.9063, 2));
  const a = (C[2] - C[0]) / (C[1] - 1.5) * pg, cmax = C[2] * AERO.mk(M), ac = 1.5 + (cmax - C[0]) / a;
  let cl;
  if (al <= ac - 3) cl = C[0] + a * al;
  else if (al <= ac) cl = cmax - 1.5 * a * Math.pow((ac - al) / 3, 2);
  else cl = cmax * (1 - 0.3 * (1 - Math.exp(-(al - ac) / 2.2)));
  return { cl, a, cmax, ac };
}
function pfAlpha(cl, k, M) {
  const r = pfCL(0, k, M), C = AERO.conf[k];
  if (cl >= r.cmax) return r.ac;
  if (cl <= C[0] + r.a * (r.ac - 3)) return (cl - C[0]) / r.a;
  return r.ac - 3 * Math.sqrt((r.cmax - cl) / (1.5 * r.a));
}
const pfMcrit = cl => clamp(0.69 - 0.10 * (cl - 0.5), 0.6, 0.77);   // konventionelles Profil der 1960er, kein superkritisches
/* Machzahl, bei der das Flugzeug mit Anstellwinkel al das geforderte Lastvielfache trägt (jenseits des Abrisses: Abrissgrenze) */
function pfMachFor(al, k, Lr, p, M0) {
  let M = M0 || 0.3;
  for (let i = 0; i < 40; i++) { const r = pfCL(al, k, M), cle = al <= r.ac ? Math.max(0.04, r.cl) : r.cmax; M = lerp(M, Math.min(0.95, Math.sqrt(Lr / (0.7 * p * AERO.S * cle))), 0.55); }
  return M;
}
function pfStallM(k, Lr, p) { let M = 0.3; for (let i = 0; i < 40; i++) M = lerp(M, Math.min(0.95, Math.sqrt(Lr / (0.7 * p * AERO.S * pfCL(0, k, M).cmax))), 0.55); return M; }

/* Gleichgewicht für den eingestellten Zustand st; dAl = Störung des Anstellwinkels (Böe) bei gleicher Fahrt */
function pfSolve(st) {
  const at = isa(st.alt), Wn = st.mass * 1000 * G0, k = st.conf, C = AERO.conf[k], S = AERO.S;
  const cg = Math.cos(st.gam * D2R), nz = cg / Math.cos(st.phi * D2R), Lreq = Wn * nz;
  let M, al, lim = '';
  const alLim = MM => pfCL(0, k, MM).ac;   // 737: keine Anstellwinkel-Begrenzung, nur Warnung (Stick Shaker)
  if (st.prim === 'alpha') {
    al = st.alpha;
    M = pfMachFor(al, k, Lreq, at.p, 0.4);
    
    if (M > 0.92 || mToCas(M, at.p) / KT > 400) { st = Object.assign({}, st, { prim: 'ias', ias: Math.min(400, mToCas(Math.min(M, 0.92), at.p) / KT) }); M = null; }
  }
  if (st.prim === 'ias') {
    M = casToM(clamp(st.ias, 60, 420) * KT, at.p);
    const clr = Lreq / (0.7 * at.p * M * M * S), r = pfCL(0, k, M), lm = alLim(M);
    if (clr >= r.cmax || pfAlpha(clr, k, M) > lm) {
      al = lm; lim = 'vs';
      for (let i = 0; i < 6; i++) { M = pfMachFor(al, k, Lreq, at.p, M); al = alLim(M); }
    } else al = pfAlpha(clr, k, M);
  }
  const aI = al + (st.dAl || 0), r = pfCL(aI, k, M), cl = r.cl, q = 0.7 * at.p * M * M;
  const mc = pfMcrit(cl), sh = sstep(mc, mc + 0.15, M);
  const cd0 = AERO.cd0 + C[3] + (st.gear ? AERO.gear : 0), cdi = AERO.k * cl * cl * (k ? 1.08 : 1), cdw = M > mc ? 20 * Math.pow(M - mc, 4) : 0;
  const cds = Math.min(0.25, aI > r.ac - 2 ? 0.004 * Math.pow(aI - (r.ac - 2), 2) : 0), cd = cd0 + cdi + cdw + cds;
  const L = q * S * cl, D = q * S * cd, Treq = Math.max(0, D + Wn * Math.sin(st.gam * D2R));
  const Tmax = 142000 * (at.rho / 1.225) * (1 - 0.25 * M);
  /* Druckpunkt, Schwerpunkt, Neutralpunkt (x in m ab Radomspitze) und Leitwerkslast aus dem Momentengleichgewicht */
  const xac = MACG.xle + (0.25 + 0.10 * sh) * MACG.mac, cmac = C[4] - 0.06 * sstep(mc, mc + 0.12, M);
  const xcp = Math.min(MACG.xle + MACG.mac, xac - cmac / Math.max(0.12, cl) * MACG.mac + 0.10 * sstep(0, 4, aI - r.ac) * MACG.mac);
  const xcg = MACG.xle + st.cg / 100 * MACG.mac, xnp = MACG.xle + (AERO.np + 0.06 * sh) * MACG.mac;
  const Lt = -(L * (xcp - xcg) - Treq * AERO.ys) / (MACG.xht - xcp);
  const tas = M * at.a, tp = Math.tan(st.phi * D2R);
  const pct = x => (x - MACG.xle) / MACG.mac * 100;
  return {
    at, M, tas, ias: mToCas(M, at.p) / KT, q, nz, Wn, Lreq, L, D, Treq, Tmax, thr: clamp(Treq / Tmax, 0, 1), cl, cd, cd0, cdi, cdw, cds, ld: cl / cd,
    al, aI, ac: r.ac, cmax: r.cmax, a: r.a, stall: aI > r.ac + 0.05, lim, gam: st.gam, phi: st.phi, conf: k,
    vs1: mToCas(pfStallM(k, Wn * cg, at.p), at.p) / KT, vsn: mToCas(pfStallM(k, Lreq, at.p), at.p) / KT,
    mc, shock: sstep(mc, mc + 0.05, M), xs: 0.38 + 0.35 * sstep(mc, mc + 0.18, M), sh,
    xac, xcp, xcg, xnp, acP: pct(xac), cpP: pct(xcp), cgP: st.cg, npP: pct(xnp), sm: (xnp - xcg) / MACG.mac, Lt, Lw: L - Lt,
    buf: cl > r.cmax * 0.985 ? (M > mc + 0.04 ? 'high' : 'low') : null, nBuf: r.cmax * q * S / Wn,
    mmo: M > 0.84, vmo: mToCas(M, at.p) / KT > 350, radius: tp > 1e-4 ? tas * tas / (G0 * tp) : Infinity, rate: tp > 1e-4 ? G0 * tp / tas / D2R : 0,
    prot: { prot: pfAlpha(0.80 * r.cmax, k, M), floor: pfAlpha(0.88 * r.cmax, k, M), max: r.ac }   // 737: Annäherung, Stick Shaker (≈ 1,07 V_S), kritischer Anstellwinkel
  };
}
/* Buffet-Grenzen über der Höhe für Masse m (t) und Lastvielfaches n, glatte Konfiguration */
function pfEnvelope(m, n) {
  const out = [], Wn = m * 1000 * G0 * n;
  for (let h = 10000; h <= 45000; h += 500) {
    const p = isa(h).p, ok = M => 0.7 * p * M * M * AERO.S * AERO.conf[0][2] * AERO.mk(M) >= Wn;
    let lo = null, hi = null;
    for (let M = 0.2; M <= 0.95; M += 0.002) if (ok(M)) { if (lo === null) lo = M; hi = M; }
    out.push({ h, lo, hi });
  }
  return out;
}

/* ---------- Lektionen ---------- */
const LESSONS = [
  { id: 'kraefte', name: 'Forces in flight', sub: 'Lift, weight, thrust, drag', view: 'pside', chart: 'drag',
    set: { prim: 'ias', ias: 270, alt: 35000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In unaccelerated straight flight the four forces cancel out: lift L carries the weight W, and thrust T balances drag D. Lift acts perpendicular to the oncoming flow, drag parallel to it.</p><p>Thrust, drag and tail force are drawn five times larger: in cruise the 737-200 carries about 48 t with only about 3 t of thrust; the L/D ratio is about 15.</p>' +
      '<div class="fx">L = ½ ρ v² S C<sub>L</sub> · D = ½ ρ v² S C<sub>D</sub></div><h3>Remember</h3><ul>' +
      '<li>Climb: L = W · cos γ and T = D + W · sin γ. In the climb lift is smaller than weight, thrust takes the rest.</li>' +
      '<li>The climb angle depends on excess thrust (sin γ = (T − D) / W), the rate of climb on excess power.</li>' +
      '<li>Glide without thrust: glide ratio = L/D. With L/D = 15 you get about 150 km from 33,000 ft (10 km).</li>' +
      '<li>The engines hang below the centre of gravity: more thrust raises the nose, less thrust lowers it.</li></ul>' +
      '<p class="try">Try it: set flight path angle γ to +3° and watch the thrust arrow.</p>' },
  { id: 'winkel', name: 'Angle of attack, attitude, flight path', sub: 'α, θ and γ', view: 'pnose', chart: 'cl',
    set: { prim: 'ias', ias: 140, alt: 2000, mass: 48, cg: 30, conf: 5, gear: true, gam: -3, phi: 0 }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Three angles are often confused. The pitch attitude θ measures the longitudinal axis against the horizon, the flight path angle γ the flight path against the horizon, and the angle of attack α the longitudinal axis against the oncoming flow. Without bank, θ = α + γ.</p><p>On the 3° glide path the 737 descends even though its nose points slightly up: γ is negative, α clearly positive.</p><p class="key">In the picture: <span style="--c:#f2f6fa">horizon</span> white dashed, <span style="--c:#ffe066">flight path</span> yellow, <span style="--c:#9fe8ff">longitudinal axis</span> light blue. The arcs show <span style="--c:#ff8ad1">α</span>, <span style="--c:#9fe8ff">θ</span> and <span style="--c:#ffe066">γ</span>.</p>' +
      '<div class="fx">θ = α + γ</div><h3>Remember</h3><ul>' +
      '<li>Angle of attack always refers to the airflow, not to the horizon.</li>' +
      '<li>Less speed at the same mass needs more angle of attack, because C<sub>L</sub> = 2W / (ρ v² S) must rise.</li>' +
      '<li>The angle of incidence between wing chord and longitudinal axis is built in; here it is included in the fuselage angle of attack.</li>' +
      '<li>In the flare before touchdown α increases and the path becomes flatter.</li></ul>' +
      '<p class="try">Try it: change the flight path angle between −3° and +8°. The angle of attack stays almost the same, the pitch attitude follows the path.</p>' },
  { id: 'stall', name: 'Lift and stall', sub: 'CL-α curve, critical angle of attack', view: 'pwing', chart: 'cl',
    set: { prim: 'alpha', alpha: 8, alt: 5000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Lift grows almost linearly with angle of attack until the flow on the upper surface starts to separate from the trailing edge. At the critical angle of attack C<sub>L,max</sub> is reached; beyond it lift collapses: the stall.</p><p>The wool tufts on the left wing show it: they lie flat while the flow is attached and flutter or point forwards where it has separated.</p>' +
      '<div class="fx">V<sub>S</sub> = √( 2 W / (ρ S C<sub>L,max</sub>) )</div><h3>Remember</h3><ul>' +
      '<li>An aircraft always stalls at the same critical angle of attack, whatever the speed, mass, bank or attitude.</li>' +
      '<li>V<sub>S</sub> grows with √mass and with √n: by 41 % in a 60° bank (n = 2).</li>' +
      '<li>Swept wings tend to stall at the tips. These lie behind the centre of gravity, so the centre of pressure moves forwards and the nose rises (pitch-up). Remedies: washout, slats, wing fences, vortex generators.</li>' +
      '<li>Signs: buffet, stall warning, soft controls, sinking despite the elevator pulled back.</li>' +
      '<li>Recovery: first reduce angle of attack (nose down), then thrust, then wings level.</li></ul>' +
      '<p class="try">Try it: pull the angle of attack beyond the critical value and watch the tufts.</p>' },
  { id: 'cp', name: 'Centre of pressure and neutral point', sub: 'CP, AC, NP in % MAC', view: 'pmid', chart: 'profil',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>The centre of pressure (CP) is the point where the resultant aerodynamic force acts. On a cambered aerofoil it moves forwards as the angle of attack increases and aft as it decreases, because the pressure distribution shifts.</p><p>For stability it is easier to work with the aerodynamic centre (AC): there the pitching moment does not change with angle of attack. In subsonic flow it lies at about 25 % of the mean aerodynamic chord (MAC).</p>' +
      '<div class="fx">x<sub>CP</sub> = x<sub>AC</sub> − C<sub>m,AC</sub> / C<sub>L</sub> · MAC</div><h3>Remember</h3><ul>' +
      '<li>Besides lift, a fixed nose-down moment from the camber acts at the AC (C<sub>m,AC</sub> &lt; 0).</li>' +
      '<li>The neutral point (NP) is the AC of the whole aircraft including the tail; it lies behind the AC of the wing.</li>' +
      '<li>Flaps move the centre of pressure aft and create a nose-down moment.</li>' +
      '<li>In transonic flow AC and CP move aft (see Mach tuck).</li>' +
      '<li>Positions are given in % MAC: 0 % is the leading edge, 100 % the trailing edge of the MAC.</li></ul>' +
      '<p class="try">Try it: reduce speed slowly. The MAC ruler on the left wing and the «Aerofoil» diagram show how the centre of pressure moves forwards.</p>' },
  { id: 'stab', name: 'Centre of gravity and stability', sub: 'Static margin, gust, tail load', view: 'pmid', chart: 'stab',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>An aircraft is longitudinally statically stable if the centre of gravity (CG) lies ahead of the neutral point (NP). If a gust raises the angle of attack, the extra lift acts at the neutral point behind the CG and pushes the nose back.</p><p>The distance between CG and NP in % MAC is called the static margin. Trigger a gust with different CG positions.</p>' +
      '<div class="fx">Static margin = x<sub>NP</sub> − x<sub>CG</sub> (in % MAC)</div><h3>Remember</h3><ul>' +
      '<li>CG forward: very stable, hard to rotate, higher stall speed (more downforce on the tail), more trim drag.</li>' +
      '<li>CG aft: less stable, small control forces, lower fuel burn; unstable behind the NP.</li>' +
      '<li>The horizontal tail usually produces downforce, which the wing has to carry in addition to the weight.</li>' +
      '<li>Statically stable means the aircraft wants to return; dynamically stable means the oscillation dies out.</li>' +
      '<li>The CG limits are in the load and trim sheet; the take-off trim is set from it.</li></ul>' +
      '<p class="try">Try it: set the CG to 20 %, 50 % and 56 % MAC and press «Gust» each time.</p>' },
  { id: 'drag', name: 'Drag and performance', sub: 'VMD, L/D, back side of the curve', view: 'p34', chart: 'drag',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Total drag consists of parasite drag (form, friction, interference), which grows with v², and induced drag as a result of lift, which falls with 1/v². Where both are equal, drag is smallest: at V<sub>MD</sub>. L/D is greatest there as well.</p>' +
      '<div class="fx">C<sub>D</sub> = C<sub>D0</sub> + k · C<sub>L</sub>² · k = 1 / (π · e · Λ)</div><h3>Remember</h3><ul>' +
      '<li>Below V<sub>MD</sub> (back side of the drag curve) flying slower needs more thrust: the speed is unstable.</li>' +
      '<li>More mass moves V<sub>MD</sub> to a higher speed (V<sub>MD</sub> ~ √W); the best L/D stays the same.</li>' +
      '<li>Jet aircraft: longest endurance at V<sub>MD</sub>, longest range at about 1.32 V<sub>MD</sub>.</li>' +
      '<li>Flaps and gear raise C<sub>D0</sub> strongly and lower V<sub>MD</sub>.</li>' +
      '<li>Ground effect within one wingspan of the ground reduces induced drag: the aircraft floats in the flare.</li></ul>' +
      '<p class="try">Try it: change mass and altitude and follow in the diagram how V<sub>MD</sub> moves.</p>' },
  { id: 'turn', name: 'Turning flight', sub: 'Load factor, radius, rate of turn', view: 'pfront', chart: 'turn',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 30 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In a turn, lift tilts with the aircraft. Only its vertical part carries the weight, the horizontal part pulls the aircraft into the turn as centripetal force. To hold altitude, lift must grow: load factor n = 1 / cos φ. In a 60° bank the wing carries twice the weight.</p>' +
      '<div class="fx">n = 1 / cos φ · V<sub>S,turn</sub> = V<sub>S</sub> · √n<br>r = v² / (g · tan φ) · ω = g · tan φ / v</div><h3>Remember</h3><ul>' +
      '<li>Standard rate turn (rate one): 3°/s, 360° in 2 min; bank needed ≈ TAS/10 + 7 (degrees, TAS in kt).</li>' +
      '<li>More speed at the same bank: larger radius, lower rate of turn.</li>' +
      '<li>The 737-200 has no bank angle protection: the pilot respects the limits himself. Permitted are +2.5 g, with flaps +2.0 g.</li>' +
      '<li>In a turn the angle of attack increases; the stall speed grows with √n.</li></ul>' +
      '<p class="try">Try it: set bank to 60°. The load factor doubles.</p>' },
  { id: 'hl', name: 'Leading edge and flaps', sub: 'Krueger, slats, triple-slotted flaps', view: 'pflap', chart: 'cl',
    set: { prim: 'ias', ias: 160, alt: 2000, mass: 48, cg: 30, conf: 3, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>The 737 was built for short runways. Its high-lift system is therefore particularly powerful: inboard, Krueger flaps swing forward under the nose, outboard, slats extend, and at the rear, triple-slotted Fowler flaps run far aft and down. This lets the 737-200 land at about 130 kt.</p><p>The leading edge devices mainly push out the critical angle of attack: high-energy air flows through the slot onto the upper surface and keeps the boundary layer attached longer. The flaps increase camber and area: the whole C<sub>L</sub> curve moves up, and the critical angle of attack becomes slightly smaller.</p><h3>Remember</h3><ul>' +
      '<li>737-200: flap detents 1, 2, 5, 10, 15, 25, 30, 40. From flaps 1 the Krueger flaps and slats extend fully; take-off usually with 5 to 15, landing with 30 or 40.</li>' +
      '<li>With flaps the same speed is flown at a lower angle of attack: the nose is lower and the view on the approach is better.</li>' +
      '<li>Flaps 40 brings a lot of drag: steep approach and short landing, but more thrust and more noise.</li>' +
      '<li>Flaps create a nose-down moment; the centre of pressure moves aft.</li>' +
      '<li>Each detent has a maximum speed (V<sub>FE</sub>), on the 737-200 about 230 kt with flaps 1 down to 162 kt with flaps 40.</li></ul>' +
      '<p class="try">Try it: at the same speed, step the flaps from UP to 40.</p>' },
  { id: 'mach', name: 'Mach tuck and shock wave', sub: 'Mcrit, shock, MMO', view: 'pmach', chart: 'profil',
    set: { prim: 'ias', ias: 270, alt: 35000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, mtrim: false }, show: { forces: 0, angles: 0, ruler: 1, flow: 1 },
    html: '<p>Above the critical Mach number M<sub>crit</sub> the flow over the wing locally reaches the speed of sound although the aircraft flies slower. A shock wave forms. As the Mach number rises it moves aft, and the centre of pressure with it: the aircraft becomes nose-heavy and wants to lower the nose. This is Mach tuck.</p><p>Behind the shock the flow can separate: shaking (high-speed buffet) and a steep rise in wave drag.</p><h3>Remember</h3><ul>' +
      '<li>737-200: M<sub>MO</sub> = 0.84 and V<sub>MO</sub> = 350 kt; above that the overspeed warning clacks. There is no protection that raises the nose.</li>' +
      '<li>Against Mach tuck, the 737\'s Mach trim compensator shifts the elevator neutral position as the Mach number rises. If it has failed, a lower maximum Mach number applies.</li>' +
      '<li>Sweep raises M<sub>crit</sub>: only the Mach number perpendicular to the leading edge counts (M · cos sweep angle).</li>' +
      '<li>The 737-200 still has classic aerofoils; supercritical aerofoils with a flat upper surface (as on more modern jets) weaken the shock and delay the drag rise (M<sub>DD</sub>).</li>' +
      '<li>Climbing at constant IAS makes the Mach number rise steadily; that is why you fly by Mach number up high.</li></ul>' +
      '<p class="try">Try it: Mach trim is off. Increase speed above M 0.84, then switch on the trim.</p>' },
  { id: 'coffin', name: 'High altitude and coffin corner', sub: 'Buffet limits, 1.3 g margin', view: 'pside', chart: 'mach',
    set: { prim: 'ias', ias: 240, alt: 35000, mass: 52, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>At high altitude the air is thin. The required lift needs a high true airspeed or a large angle of attack. The stall speed rises as a Mach number, while the Mach number at which high-speed buffet starts goes down. Where both limits meet is the aerodynamic ceiling: the coffin corner.</p><h3>Remember</h3><ul>' +
      '<li>In airline operation a 0.3 g margin to buffet is kept (1.3 g limit) to leave room for gusts and turns.</li>' +
      '<li>Heavier means lower: optimum and maximum cruise altitude go down with mass.</li>' +
      '<li>Turns at high altitude need more lift (n), and the margin to buffet shrinks: small bank angles.</li>' +
      '<li>The Mach number of the stall speed rises with altitude, because at the same IAS the Mach number increases.</li></ul>' +
      '<p class="try">Try it: increase the mass to 56 t and move the altitude towards FL 370 (service ceiling of the 737-200).</p>' },
  { id: 'wirbel', name: 'Wing tip vortices and wake turbulence', sub: 'Induced drag, wake turbulence', view: 'prear', chart: 'drag',
    set: { prim: 'ias', ias: 185, alt: 3000, mass: 52, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 1 },
    html: '<p>The pressure under the wing is higher than above it. At the wingtips the air therefore flows around the edge from below to above: tip vortices form, which sink behind the aircraft as wake turbulence. They deflect the air at the wing downwards (downwash), tilt the lift backwards and so create induced drag.</p><p>The 737-200 still has round wingtips without winglets. Later 737s received winglets, which weaken the vortices and save a few per cent of fuel.</p><h3>Remember</h3><ul>' +
      '<li>Vortices are strongest behind a heavy, slow aircraft with the flaps retracted (heavy, slow, clean).</li>' +
      '<li>Vortices sink at about 300 to 500 ft/min to roughly 900 ft below the flight path and drift with the wind; on the ground they move apart sideways.</li>' +
      '<li>A light crosswind of about 3 kt is dangerous: it can hold a vortex right over the runway.</li>' +
      '<li>Separation by category: 737-200 = MEDIUM (ICAO), Lower Medium (RECAT-EU).</li>' +
      '<li>A high aspect ratio (span² / area) reduces induced drag.</li></ul>' +
      '<p class="try">Try it: reduce speed or extend the flaps and watch the vortex strength.</p>' },
  { id: 'law', name: 'Stall warning without protection', sub: 'Stick shaker, buffet, critical α', view: 'pnose', chart: 'cl',
    set: { prim: 'alpha', alpha: 9, alt: 5000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, law: true }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>The 737-200 flies with cables and hydraulic power controls, without flight control computers. Nothing prevents the pilot from stalling the aircraft. He is only warned: shortly before the critical angle of attack the stick shaker shakes the control column, followed by aerodynamic buffet.</p><h3>Remember</h3><ul>' +
      '<li>The stick shaker responds to angle of attack, with corrections for flaps and Mach number; it activates well before C<sub>L,max</sub>.</li>' +
      '<li>The reference speed on approach is V<sub>REF</sub> = 1.3 V<sub>S</sub> in the landing configuration.</li>' +
      '<li>Without protection: first reduce angle of attack (control column forward), then thrust, then wings level. With low-slung engines full thrust raises the nose, so apply it with feel.</li>' +
      '<li>Elevator alone cannot always push the nose down: a stabiliser trimmed strongly nose-up needs countermeasures (trim back, reduce thrust).</li>' +
      '<li>For comparison: fly-by-wire types such as the A320 limit the angle of attack to α<sub>max</sub> in normal law.</li></ul>' +
      '<p class="try">Try it: slowly increase the angle of attack. From the stick shaker onwards the status line warns; beyond it the flow separates.</p>' }
];
/* ====================== FLUGPHYSIK: DARSTELLUNG IM 3D-BILD ======================
   Das Flugzeug dreht um den Bezugspunkt (25 % MAC). Kräfte, Winkel und Linien liegen als Überlagerung im Raum und bleiben
   immer sichtbar; Wollfäden, Verdichtungsstoss und MAC-Lineal fliegen im Flugzeugsystem mit. */
const FLY = new T.Group(); scene.add(FLY); FLY.add(root);
const R0 = V(MACG.xRef, MACG.yRef, 0);
FLY.position.copy(R0); root.position.copy(R0).multiplyScalar(-1);
const PF = {
  prim: 'ias', ias: 270, alpha: 2, alt: 35000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, law: false, mtrim: true,
  dAl: 0, dAlV: 0, gust: 0, gustT: 0, lesson: 0, chart: 'drag', t: 0, shT: 0,
  show: { forces: 1, angles: 0, ruler: 0, flow: 1, vortex: 0, shock: 1 }
};
let PR = pfSolve(PF);
const PO = { g: new T.Group(), body: new T.Group(), L: {} };
scene.add(PO.g); root.add(PO.body); PO.g.visible = PO.body.visible = false;
const UPV = V(0, 1, 0), ONE3 = V(1, 1, 1);
const OV = (col, op) => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op == null ? 1 : op, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
const OVK = OV(0x08101a, 0.5);
const PCOL = { L: 0x44d07f, W: 0xffb224, T: 0x38b6ff, D: 0xff6b6b, Lt: 0xc79bff, path: 0xffe066, axis: 0x9fe8ff, hor: 0xf2f6fa, alpha: 0xff8ad1, cg: 0xffb224, cp: 0x44d07f, np: 0xc79bff, ac: 0xb8c4ce };

/* ---------- Bausteine: Pfeil, Linie, Bogen (mit dunkler Kontur für jeden Hintergrund) ---------- */
function mkArrow(col, r, op) {
  const g = new T.Group(), hl = r * 7, mc = OV(col, op == null ? 1 : op), P = [];
  [[OVK, r * 1.9, r * 3.5, hl + r * 1.8, 30], [mc, r, r * 2.5, hl, 31]].forEach(q => {
    const s = new T.Mesh(new T.CylinderGeometry(q[1], q[1], 1, 10), q[0]), h = new T.Mesh(new T.ConeGeometry(q[2], q[3], 16), q[0]);
    s.renderOrder = h.renderOrder = q[4]; s.frustumCulled = h.frustumCulled = false; g.add(s, h); P.push({ s, h, hl: q[3] });
  });
  g.userData = { P, hl, r, mc }; PO.g.add(g); return g;
}
function setArrow(a, p, dir, len) {
  const u = a.userData, k = Math.min(1, len * 0.5 / u.hl), hl = u.hl * k, sl = Math.max(0.001, len - hl), e = u.r;
  a.position.copy(p); a.quaternion.setFromUnitVectors(UPV, dir); a.visible = len > 0.06;
  const o = u.P[0], i = u.P[1];
  i.s.scale.set(1, sl, 1); i.s.position.set(0, sl / 2, 0); i.h.scale.setScalar(k); i.h.position.set(0, sl + hl / 2, 0);
  o.s.scale.set(1, sl + e, 1); o.s.position.set(0, (sl - e) / 2, 0); o.h.scale.setScalar(k); o.h.position.set(0, sl - 0.9 * e * k + o.hl * k / 2, 0);
}
function mkLine(col, len, r, dash) {
  const g = new T.Group(), segs = [];
  if (dash) for (let y = 0; y < len - 0.01; y += dash * 1.75) segs.push([y, Math.min(len, y + dash)]); else segs.push([0, len]);
  [[OVK, r * 2.3, 30], [OV(col, 0.95), r, 31]].forEach(q => {
    const m = new T.Mesh(merge(segs.map(s => { const c = new T.CylinderGeometry(q[1], q[1], s[1] - s[0], 8, 1, true); c.translate(0, (s[0] + s[1]) / 2, 0); return c; })), q[0]);
    m.renderOrder = q[2]; m.frustumCulled = false; g.add(m);
  });
  PO.g.add(g); return g;
}
const setDir = (o, p, dir) => { o.position.copy(p); o.quaternion.setFromUnitVectors(UPV, dir); };
function mkArc(col) {
  const N = 56, A = { g: new T.Group(), N, parts: [] };
  const mk = OVK.clone(), mc = OV(col, 0.95); mk.side = mc.side = T.DoubleSide;
  [[mk, 0.2, 30], [mc, 0.1, 31]].forEach(q => {
    const geo = new T.BufferGeometry(), idx = [];
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3));
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    geo.setIndex(idx); const m = new T.Mesh(geo, q[0]); m.renderOrder = q[2]; m.frustumCulled = false; A.g.add(m); A.parts.push({ m, w: q[1] });
  });
  PO.g.add(A.g); return A;
}
/* Bogen um c mit Radius r von Winkel a0 bis a1 (Bogenmass); Ebene 'xy' (Seitenansicht) oder 'yz' (von vorn, 0 = senkrecht nach oben) */
function setArc(A, c, r, a0, a1, plane, wk) {
  A.parts.forEach(q => {
    const p = q.m.geometry.attributes.position, w = q.w * (wk || 1);
    for (let i = 0; i <= A.N; i++) {
      const a = lerp(a0, a1, i / A.N);
      for (let s = 0; s < 2; s++) {
        const rr = r + (s ? w : -w);
        if (plane === 'yz') p.setXYZ(i * 2 + s, c.x, c.y + rr * Math.cos(a), c.z - rr * Math.sin(a));
        else p.setXYZ(i * 2 + s, c.x + rr * Math.cos(a), c.y + rr * Math.sin(a), c.z);
      }
    }
    p.needsUpdate = true;
  });
  A.g.visible = Math.abs(a1 - a0) > 0.003;
}
function mkDot(col, r) { const g = new T.Group(); [[OVK, r * 1.45, 30], [OV(col), r, 31]].forEach(q => { const m = new T.Mesh(new T.SphereGeometry(q[1], 16, 10), q[0]); m.renderOrder = q[2]; g.add(m); }); return g; }

/* ---------- Überlagerungen anlegen ---------- */
const POV = {
  L: mkArrow(PCOL.L, 0.11), W: mkArrow(PCOL.W, 0.11), T: mkArrow(PCOL.T, 0.08), D: mkArrow(PCOL.D, 0.08), Lt: mkArrow(PCOL.Lt, 0.08),
  Lv: mkArrow(PCOL.L, 0.06, 0.65), Lh: mkArrow(PCOL.L, 0.06, 0.65),
  hor: mkLine(PCOL.hor, 48, 0.045, 0.9), path: mkLine(PCOL.path, 38, 0.05), pathB: mkLine(PCOL.path, 12, 0.04, 0.7), axis: mkLine(PCOL.axis, 50, 0.05),
  vert: mkLine(PCOL.hor, 14, 0.04, 0.7), horZ: mkLine(PCOL.hor, 28, 0.04, 0.7),
  aA: mkArc(PCOL.alpha), aT: mkArc(PCOL.axis), aG: mkArc(PCOL.path), aP: mkArc(PCOL.hor), mom: mkArc(0xff5d5d),
  momH: (function () { const g = new T.Group(); [[OVK, 0.55, 1.5, 30], [OV(0xff5d5d), 0.36, 1.15, 31]].forEach(q => { const m = new T.Mesh(new T.ConeGeometry(q[1], q[2], 14), q[0]); m.renderOrder = q[3]; m.frustumCulled = false; g.add(m); }); PO.g.add(g); return g; })()
};
/* MAC-Lineal über dem linken Flügel an der Station der MAC, mit Marken für Schwerpunkt, Druckpunkt, AC und Neutralpunkt */
const RUL = (function () {
  const g = new T.Group(), y = MACG.yR, z = MACG.ym, x0 = MACG.xle, L = MACG.mac, K = [];
  const bar = new T.Mesh(new T.BoxGeometry(L, 0.07, 0.07), OV(0xe3eaf0, 0.95)); bar.position.set(x0 + L / 2, y, z); bar.renderOrder = 31; K.push(bar);
  const bk = new T.Mesh(new T.BoxGeometry(L + 0.1, 0.16, 0.16), OVK); bk.position.copy(bar.position); bk.renderOrder = 30; K.push(bk);
  [0, 0.25, 0.5, 0.75, 1].forEach(f => { const t = new T.Mesh(new T.BoxGeometry(0.05, f % 0.5 ? 0.2 : 0.34, 0.05), OV(0xe3eaf0, 0.95)); t.position.set(x0 + f * L, y, z); t.renderOrder = 31; K.push(t); });
  K.forEach(o => { o.frustumCulled = false; g.add(o); });
  const M = { cg: mkDot(PCOL.cg, 0.16), cp: mkDot(PCOL.cp, 0.14), ac: mkDot(PCOL.ac, 0.1), np: mkDot(PCOL.np, 0.14) };
  Object.keys(M).forEach(k => { M[k].position.set(x0, y, z); g.add(M[k]); });
  PO.body.add(g); return { g, M, y, z };
})();
/* Wollfäden auf der Oberseite des linken Flügels */
const TUFT = (function () {
  const L = [];
  stepsBy(2.4, 13.6, 1.0).forEach(s => [0.14, 0.27, 0.40, 0.53, 0.65].forEach(f => { const p = fv(W, s, f, 1); p.y += 0.035; L.push({ s, f, p, ph: Math.random() * TAU, sep: 0 }); }));
  const geo = new T.BoxGeometry(0.85, 0.02, 0.075); geo.translate(0.42, 0, 0);
  const im = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0xff3b1f, fog: false, toneMapped: false }), L.length); im.frustumCulled = false; PO.body.add(im);
  return { im, L, m4: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(0, 0, 0, 'YZX') };
})();
/* Verdichtungsstoss und Überschallgebiet auf der Flügeloberseite (beide Seiten) */
const SHK = { m1: new T.MeshBasicMaterial({ color: 0x7fdcff, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), m2: new T.MeshBasicMaterial({ color: 0x2fa8ff, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), sheet: null, zone: null, key: '' };
function buildShock(xs, k) {
  const key = xs.toFixed(3) + '|' + k.toFixed(2); if (key === SHK.key) return; SHK.key = key;
  [SHK.sheet, SHK.zone].forEach(o => { if (o) { o.geometry.dispose(); PO.body.remove(o); } });
  const ss = stepsBy(2.0, 13.9, 0.4), h = 0.10 + 0.45 * k;
  const sheet = gridGeo(ss, [0, 1], (s, u) => { const p = foilPt(W, s, xs, 1); return [p[0], p[1] + 0.01 + u * h * (1 - 0.55 * s / TIP), p[2]]; });
  const zone = gridGeo(ss, range(0.06, xs, 10), (s, f) => { const p = foilPt(W, s, f, 1); return [p[0], p[1] + 0.014 + 0.05 * k * Math.sin(PI * (f - 0.06) / (xs - 0.06)), p[2]]; });
  SHK.sheet = new T.Mesh(both(sheet), SHK.m1); SHK.zone = new T.Mesh(both(zone), SHK.m2);
  SHK.sheet.renderOrder = SHK.zone.renderOrder = 6; SHK.sheet.frustumCulled = SHK.zone.frustumCulled = false; PO.body.add(SHK.sheet, SHK.zone);
}
/* Anströmung: Streifen, die mit der relativen Luftströmung am Flugzeug vorbeiziehen */
const STRK = (function () {
  const n = LOW ? 46 : 80, im = new T.InstancedMesh(new T.BoxGeometry(2.6, 0.04, 0.04), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false, fog: false }), n), P = [];
  const seed = p => { p.set(p.x, lerp(-13, 15, Math.random()), lerp(-26, 26, Math.random())); if (Math.abs(p.z) < 3 && Math.abs(p.y) < 3) p.y += p.y < 0 ? -3.5 : 3.5; return p; };
  for (let i = 0; i < n; i++) P.push(seed(V(lerp(-50, 62, Math.random()), 0, 0)));
  im.frustumCulled = false; im.renderOrder = 4; PO.g.add(im);
  return { im, P, n, seed, m4: new T.Matrix4(), v: V() };
})();
/* Randwirbel: Doppelwendel ab den Sharklet-Spitzen, Achse in Richtung der Anströmung */
const VORT = (function () {
  const curve = ph => { const P = []; for (let x = 0; x <= 90; x += 0.3) { const r = 0.18 + 1.6 * (1 - Math.exp(-x / 14)), a = x * TAU / 6.5 + ph; P.push(V(x, r * Math.cos(a), r * Math.sin(a))); } return new T.CatmullRomCurve3(P); };
  const geo = merge([new T.TubeGeometry(curve(0), 700, 0.05, 5), new T.TubeGeometry(curve(PI), 700, 0.05, 5)]);
  const m = new T.MeshBasicMaterial({ color: 0xf4f9ff, transparent: true, opacity: 0.5, depthWrite: false, fog: false });
  const sp = SD.pt(SD.le(1) + 0.55 * SD.ch(1), 0, 1), tip = V(sp[0], sp[1], sp[2]);
  return { m, tip, g: SIDES.map(side => { const o = new T.Group(), me = new T.Mesh(geo, m); me.frustumCulled = false; o.add(me); PO.g.add(o); return { o, me, side }; }) };
})();

/* ---------- Beschriftungen im Bild ---------- */
const pofLblEl = $('pofLabels');
function plbl(key, col, cls) { const el = document.createElement('div'); el.className = 'plbl' + (cls ? ' ' + cls : ''); el.style.setProperty('--c', hex(col)); pofLblEl.appendChild(el); const o = { el, p: V(), d: V(), hd: false, on: false, txt: '' }; PO.L[key] = o; return o; }
[['aA', PCOL.alpha, 'ang'], ['aT', PCOL.axis, 'ang'], ['aG', PCOL.path, 'ang'], ['aP', PCOL.hor, 'ang'], ['mom', 0xff5d5d, 'warn'],
 ['L', PCOL.L], ['W', PCOL.W], ['T', PCOL.T], ['D', PCOL.D], ['Lt', PCOL.Lt], ['hor', PCOL.hor], ['path', PCOL.path], ['axis', PCOL.axis], ['cg', PCOL.cg, 'mk'], ['cp', PCOL.cp, 'mk'], ['np', PCOL.np, 'mk'], ['ac', PCOL.ac, 'mk'],
 ['Lv', PCOL.L], ['Lh', PCOL.L], ['shock', 0x9fe8ff], ['vort', 0xf4f9ff], ['wind', 0xffffff]].forEach(q => plbl(q[0], q[1], q[2]));
function setL(key, on, p, txt, dir) { const o = PO.L[key]; o.on = !!on; if (on) { o.p.copy(p); o.hd = !!dir; if (dir) o.d.copy(dir).normalize(); if (txt !== o.txt) { o.txt = txt; o.el.textContent = txt; o.w = 0; } } }
const _pv = V(), _pv2 = V();
/* Beschriftung am Punkt; mit Richtung liegt sie jenseits des Punkts (Pfeilspitze, Bogen), ohne ihn zu verdecken */
const LBL_BLOCK = ['pofHud', 'pofBar'].map(id => $(id));
function drawPofLabels(Wd, Hd) {
  /* HUD und Werkzeugleiste gelten als belegt: keine Beschriftung darunter */
  const placed = [], br = pofLblEl.getBoundingClientRect();
  LBL_BLOCK.forEach(el => { const b = el.getBoundingClientRect(); if (b.width) placed.push([b.left - br.left - 4, b.top - br.top - 4, b.right - br.left + 4, b.bottom - br.top + 4]); });
  Object.keys(PO.L).forEach(k => {
    const o = PO.L[k]; let vis = o.on && S.mode === 'pof';
    if (vis) { _pv.copy(o.p).project(camera); vis = _pv.z < 1 && Math.abs(_pv.x) < 1.1 && Math.abs(_pv.y) < 1.1; }
    if (vis) {
      if (!o.w) { o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; }
      const w = o.w, h = o.h; let cx = (_pv.x + 1) / 2 * Wd, cy = (1 - _pv.y) / 2 * Hd;
      if (o.hd) {
        _pv2.copy(o.d).multiplyScalar(4).add(o.p).project(camera);
        let dx = (_pv2.x + 1) / 2 * Wd - cx, dy = (1 - _pv2.y) / 2 * Hd - cy; const l = Math.hypot(dx, dy);
        if (l > 0.5) { dx /= l; dy /= l; const off = Math.min(Math.abs(dx) > 1e-3 ? w / 2 / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-3 ? h / 2 / Math.abs(dy) : 1e9) + 6; cx += dx * off; cy += dy * off; }
      }
      /* am Rand nach innen schieben statt ausblenden */
      const x = Math.round(clamp(cx - w / 2, 2, Wd - 2 - w)), y = Math.round(clamp(cy - h / 2, 2, Hd - 2 - h));
      const r = [x, y, x + w, y + h];
      if (w > Wd - 4 || placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) vis = false;
      else { placed.push(r); o.el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    }
    o.el.style.visibility = vis ? 'visible' : 'hidden';
  });
}

/* ---------- Bild je Zustand aktualisieren ---------- */
const QW = new T.Quaternion(), QB = new T.Quaternion(), _q1 = new T.Quaternion(), _e = new T.Euler(), XA = V(1, 0, 0), ZA = V(0, 0, 1);
const bw = (x, y, z) => V(x, y, z).applyMatrix4(root.matrixWorld);
const kN = n => nf(n / 1000, 0) + ' kN', deg = (v, d) => (v < -0.05 ? '−' : '') + nf(Math.abs(v), d == null ? 1 : d) + '°';
let pofTuck = 0;
const tuckOf = R => PF.mtrim ? 0 : -7 * sstep(R.mc + 0.01, R.mc + 0.16, R.M);
function pofPose() {
  const R = PR;
  pofTuck = tuckOf(R);
  QW.setFromAxisAngle(ZA, -R.gam * D2R).multiply(_q1.setFromAxisAngle(XA, -R.phi * D2R));
  QB.copy(QW).multiply(_q1.setFromAxisAngle(ZA, -(R.aI + pofTuck) * D2R));
  if (!FLY.quaternion.equals(QB)) { FLY.quaternion.copy(QB); PF.shT = Math.max(PF.shT, 0.0001); }
  FLY.updateMatrixWorld(true);
}
function pofOverlay() {
  const R = PR, sh = PF.show, Ls = 6.5, C = R0.clone(), turn = LESSONS[PF.lesson].id === 'turn';
  const up = UPV.clone().applyQuaternion(QW), wind = XA.clone().applyQuaternion(QW), fwd = XA.clone().negate().applyQuaternion(QB);
  /* Kräfte */
  const cpW = bw(R.xcp, RUL.y, RUL.z), cgW = bw(R.xcg, RUL.y, RUL.z), eW = bw(XE - 0.2, YE, ZE), tW = bw(MACG.xht, 1.0, 1.9);
  const f = sh.forces;
  const oL = turn ? C : cpW, oW = turn ? C : cgW, lenL = (turn ? R.L : R.Lw) / R.Wn * Ls;
  setArrow(POV.L, oL, up, f ? lenL : 0); setArrow(POV.W, oW, V(0, -1, 0), f ? Ls : 0);
  setArrow(POV.T, eW, fwd, f && !turn ? R.Treq / R.Wn * Ls * 5 : 0); setArrow(POV.D, cpW, wind, f && !turn ? R.D / R.Wn * Ls * 5 : 0);
  setArrow(POV.Lt, tW, R.Lt < 0 ? up.clone().negate() : up, f && !turn ? Math.abs(R.Lt) / R.Wn * Ls * 5 : 0);
  const dn = V(0, -1, 0), ltd = R.Lt < 0 ? up.clone().negate() : up;
  setL('L', f && lenL > 0.3, oL.clone().addScaledVector(up, lenL), (turn ? 'Lift ' : 'Wing lift ') + kN(turn ? R.L : R.Lw), up);
  setL('W', f, oW.clone().add(V(0, -Ls, 0)), 'Weight ' + kN(R.Wn), dn);
  setL('T', f && !turn, eW.clone().addScaledVector(fwd, R.Treq / R.Wn * Ls * 5), 'Thrust ×5 · ' + kN(R.Treq), fwd);
  setL('D', f && !turn, cpW.clone().addScaledVector(wind, R.D / R.Wn * Ls * 5), 'Drag ×5 · ' + kN(R.D), wind);
  setL('Lt', f && !turn && Math.abs(R.Lt) > 500, tW.clone().addScaledVector(ltd, Math.abs(R.Lt) / R.Wn * Ls * 5), 'Tail ×5 · ' + (R.Lt < 0 ? 'Downforce ' : 'Lift ') + kN(Math.abs(R.Lt)), ltd);
  /* Kurve von vorn: senkrechter und waagrechter Anteil des Auftriebs, Querneigung */
  const tv = f && turn && R.phi > 0.5, Lv = R.L * Math.cos(R.phi * D2R) / R.Wn * Ls, Lh = R.L * Math.sin(R.phi * D2R) / R.Wn * Ls, hz = V(0, 0, -1);
  setArrow(POV.Lv, C, V(0, 1, 0), tv ? Lv : 0); setArrow(POV.Lh, C, hz, tv ? Lh : 0);
  setL('Lv', tv, C.clone().add(V(0, Lv * 0.6, 0)), 'carries the weight', V(0, 0, 1));
  setL('Lh', tv, C.clone().add(V(0, 0, -Lh)), 'Centripetal force', hz);
  POV.vert.visible = POV.horZ.visible = !!(turn && f);
  setDir(POV.vert, C, V(0, 1, 0)); setDir(POV.horZ, C.clone().add(V(0, 0, 10)), hz);
  if (turn && f && R.phi > 0.5) { const hp = R.phi * D2R / 2, rd = V(0, Math.cos(hp), -Math.sin(hp)); setArc(POV.aP, C, 4.8, 0, R.phi * D2R, 'yz', 1.0); setL('aP', true, C.clone().addScaledVector(rd, 5.0), 'φ ' + deg(R.phi, 0), rd); }
  else { POV.aP.g.visible = false; setL('aP', false); }
  /* Winkel in der Seitenansicht: Horizont, Flugbahn, Längsachse */
  const a = !!sh.angles && !turn, th = Math.asin(clamp(fwd.y, -1, 1)) / D2R, g = R.gam;
  [POV.hor, POV.path, POV.pathB, POV.axis].forEach(o => { o.visible = a; });
  if (a) {
    setDir(POV.hor, C.clone().add(V(7, 0, 0)), V(-1, 0, 0));
    const pv = V(-Math.cos(g * D2R), Math.sin(g * D2R), 0); setDir(POV.path, C, pv); setDir(POV.pathB, C, pv.clone().negate());
    setDir(POV.axis, C.clone().addScaledVector(fwd, -9), fwd);
    const aA = (R.aI + pofTuck), rA = 19, rT = 22, rG = 25, eL = 28, vU = V(0, 1, 0), vD = V(0, -1, 0), onL = (d, r) => C.clone().addScaledVector(d, r);
    setArc(POV.aA, C, rA, PI - th * D2R, PI - g * D2R, 'xy', 1.2); setArc(POV.aT, C, rT, PI - th * D2R, PI, 'xy'); setArc(POV.aG, C, rG, PI - g * D2R, PI, 'xy');
    /* Winkelwerte am Bogenende, ausserhalb des Winkels: so bleiben auch kleine Winkel lesbar */
    setL('aA', true, onL(pv, rA), 'α ' + deg(aA), aA >= 0 ? vD : vU);
    setL('aT', Math.abs(th) > 0.05, onL(fwd, rT), 'θ ' + deg(th), th >= 0 ? vU : vD);
    setL('aG', Math.abs(g) > 0.05, onL(pv, rG), 'γ ' + deg(g), g >= 0 ? vU : vD);
    /* Namen der drei Linien an ihren Enden */
    setL('hor', true, C.clone().add(V(-eL, 0, 0)), 'Horizon', V(-1, 0, 0));
    setL('path', true, onL(pv, eL), 'Flight path', pv);
    setL('axis', true, onL(fwd, eL), 'Longitudinal axis', fwd);
  } else { [POV.aA, POV.aT, POV.aG].forEach(o => { o.g.visible = false; }); ['aA', 'aT', 'aG', 'hor', 'path', 'axis'].forEach(k => setL(k, false)); }
  /* MAC-Lineal mit Marken */
  RUL.g.visible = !!sh.ruler;
  const rm = { cg: R.xcg, cp: R.xcp, ac: R.xac, np: R.xnp }, rt = { cg: 'CG ' + nf(R.cgP, 0) + ' %', cp: 'CP ' + nf(R.cpP, 0) + ' %', ac: 'AC ' + nf(R.acP, 0) + ' %', np: 'NP ' + nf(R.npP, 0) + ' %' }, dy = { cg: -0.75, cp: 0.75, ac: -1.4, np: 1.4 };
  /* Marken über dem Lineal rechts daneben, darunter links: so bleiben Auftriebs- und Gewichtspfeil frei */
  Object.keys(rm).forEach(k => { RUL.M[k].position.x = rm[k]; setL(k, sh.ruler, bw(rm[k], RUL.y + dy[k], RUL.z), rt[k], V(dy[k] > 0 ? 1 : -1, 0, 0)); });
  /* Mach Tuck: kopflastiges Moment, solange nicht getrimmt */
  const mo = pofTuck < -0.3;
  POV.mom.g.visible = POV.momH.visible = mo;
  if (mo) {
    const cc = bw(R.xcg, -0.45, 0), r = 3.1, a0 = 0.45, a1 = 2.35; setArc(POV.mom, cc, r, a0, a1, 'xy', 2);
    POV.momH.position.set(cc.x + r * Math.cos(a1), cc.y + r * Math.sin(a1), cc.z); POV.momH.quaternion.setFromUnitVectors(UPV, V(-Math.sin(a1), Math.cos(a1), 0));
    setL('mom', true, cc.clone().add(V(0, r + 1.0, 0)), 'Mach tuck: nose drops');
  } else setL('mom', false);
  /* Stoss */
  const sk = sh.shock ? R.shock : 0;
  if (sk > 0.02) { buildShock(R.xs, sk); SHK.sheet.visible = SHK.zone.visible = true; SHK.m1.opacity = 0.4 + 0.45 * sk; SHK.m2.opacity = 0.18 + 0.27 * sk; setL('shock', true, bw(foilPt(W, 7.5, R.xs, 1)[0], W.yr(7.5) + 0.7, 7.5), 'Shock wave', up); }
  else { if (SHK.sheet) SHK.sheet.visible = SHK.zone.visible = false; setL('shock', false); }
  /* Strömung, Fäden, Wirbel: Sichtbarkeit */
  STRK.im.visible = !!sh.flow; TUFT.im.visible = !!sh.flow;
  VORT.g.forEach(v => { v.o.visible = !!sh.vortex; });
  const vt = bw(VORT.tip.x, VORT.tip.y, VORT.tip.z);
  setL('vort', !!sh.vortex, vt.clone().addScaledVector(wind, 19).add(V(0, 2.4, 0)), 'Tip vortex');
  setL('wind', !!sh.flow && !turn, C.clone().addScaledVector(wind, -29).add(V(0, 6.5, 0)), 'Airflow');
}
/* Animation je Bild: Böe, Streifen, Fäden, Wirbel, Wolken */
function pofFrame(dt) {
  PF.t += dt; let changed = false;
  if (PF.gust) {
    const sm = PR.sm, w0 = TAU / 2.8, K = w0 * w0 / 0.2, Cd = 2 * 0.42 * w0;
    PF.dAlV += (-K * sm * PF.dAl - Cd * PF.dAlV) * dt; PF.dAl = clamp(PF.dAl + PF.dAlV * dt, -14, 14); PF.gustT += dt;
    if (Math.abs(PF.dAl) >= 14) PF.dAlV = 0;
    pofRec();
    if ((Math.abs(PF.dAl) < 0.03 && Math.abs(PF.dAlV) < 0.05 && PF.gustT > 1) || PF.gustT > 12) { PF.gust = 0; PF.dAl = 0; PF.dAlV = 0; }
    changed = true;
  }
  if (changed) { PR = pfSolve(PF); pofSync(); }
  pofPose(); pofOverlay();
  const R = PR, wind = XA.clone().applyQuaternion(QW), v = 10 + R.tas * 0.11;
  /* Streifen ziehen mit der Anströmung vorbei */
  if (STRK.im.visible) {
    for (let i = 0; i < STRK.n; i++) {
      const p = STRK.P[i]; p.x += v * dt; if (p.x > 62) { p.x -= 112; STRK.seed(p); }
      STRK.v.copy(p).applyQuaternion(QW).add(R0); STRK.m4.compose(STRK.v, QW, ONE3); STRK.im.setMatrixAt(i, STRK.m4);
    }
    STRK.im.instanceMatrix.needsUpdate = true;
  }
  /* Fäden: anliegend ruhig, abgelöst flatternd und teils nach vorn */
  if (TUFT.im.visible) {
    const slats = R.conf > 0;
    TUFT.L.forEach((t, i) => {
      const acl = R.ac + (slats ? -1 + 2.5 * t.s / TIP : 1.5 - 3 * t.s / TIP), front = 1 - clamp((R.aI - acl + 2) / 5, 0, 1);
      let tg = t.f > front ? 1 : 0; if (R.buf === 'high' && t.f > R.xs) tg = 1;
      t.sep = lerp(t.sep, tg, Math.min(1, dt * 4));
      const T1 = PF.t, ps = t.sep * (1.5 * Math.sin(T1 * 7.3 + t.ph) + 1.0 * Math.sin(T1 * 12.7 + 2 * t.ph) + PI * 0.55 * (1 + Math.sin(T1 * 1.4 + t.ph))) + (1 - t.sep) * 0.05 * Math.sin(T1 * 9 + t.ph);
      TUFT.e.set(0, ps, t.sep * 0.35 * (0.6 + Math.sin(T1 * 11 + t.ph))); TUFT.q.setFromEuler(TUFT.e); TUFT.m4.compose(t.p, TUFT.q, ONE3); TUFT.im.setMatrixAt(i, TUFT.m4);
    });
    TUFT.im.instanceMatrix.needsUpdate = true;
  }
  /* Wirbel: Stärke ~ Gewicht / (Dichte · Geschwindigkeit) */
  if (PF.show.vortex) {
    const s = clamp(R.Lreq / (R.at.rho * R.tas) / 9000, 0.12, 1.3) * (R.conf >= 3 ? 0.85 : 1);
    VORT.m.opacity = 0.14 + 0.45 * Math.min(1, s);
    VORT.g.forEach(o => { const t = o.side > 0 ? VORT.tip : V(VORT.tip.x, VORT.tip.y, -VORT.tip.z); o.o.position.copy(bw(t.x, t.y, t.z)); o.o.quaternion.copy(QW); o.me.rotation.x -= o.side * dt * 2.6 * s; });
  }
  if (CLOUDS.tex) CLOUDS.tex.offset.x = (CLOUDS.tex.offset.x - dt * R.tas * 0.00004) % 1;
  if (PF.shT > 0) { PF.shT += dt; if (PF.shT > 0.35) { PF.shT = 0; shadowDirty = true; } }
  return true;
}
/* ====================== BEDIENUNG UND DARSTELLUNG ====================== */
let dirty = true;
const S = { sel: null, hit: '', cut: 'aus', cutX: 12, labels: false, preset: 'aussen', view: 'home', inside: false, mode: 'model', doc: null, lblOnly: null };

/* ---------- Bauteile vorbereiten: Werkstoffe einsammeln, Treffer zuordnen ---------- */
byId.verkleidung.clip = true;
const CLIPQ = ['bugfahrwerk'];          // nur beim Querschnitt mitschneiden
const SELC = lin(0x5c3c00);
comps.forEach(c => {
  const set = new Set();
  c.g.traverse(o => { if (o.isMesh) { o.userData.c = c; o.userData.cs0 = o.castShadow; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => set.add(m)); } });
  c.all = Array.from(set);
  c.mats = c.all.filter(m => m.isMeshStandardMaterial);
  c.mats.forEach(m => { m.userData.e0 = m.emissive.clone(); m.userData.o0 = { t: m.transparent, o: m.opacity, d: m.depthWrite }; });
  if (c.clip || CLIPQ.indexOf(c.id) >= 0) c.all.forEach(m => { m.clipShadows = true; if (!m.clippingPlanes) m.clippingPlanes = []; });
});
LIGHTS.forEach(l => { l.m.userData.noHi = true; });

function applyGhost(c) {
  c.mats.forEach(m => {
    const o = m.userData.o0;
    if (o.env == null) { o.env = m.envMapIntensity; o.cc = m.clearcoat || 0; }
    if (c.ghost) { m.transparent = true; m.opacity = Math.min(o.o, 0.13); m.depthWrite = false; m.envMapIntensity = 0.25; if (m.isMeshPhysicalMaterial) m.clearcoat = 0; }
    else { m.transparent = o.t; m.opacity = o.o; m.depthWrite = o.d; m.envMapIntensity = o.env; if (m.isMeshPhysicalMaterial) m.clearcoat = o.cc; }
    if (m.userData.u && m.userData.u.uHatch) m.userData.u.uHatch.value = c.ghost || m.userData.solid === false ? 0 : 1;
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
/* Innere Triebwerksteile nur zeichnen, wenn die Gondel offen oder durchsichtig ist */
function engInner() { const g = byId.gondel, closed = g.vis && !g.ghost; ENG.forEach(E => E.comps.forEach(ec => { if (ec.inner) ec.g.visible = !closed; if (ec.closedOnly) ec.g.visible = closed; })); }
function applyVis() {
  comps.forEach(c => { c.g.visible = c.vis; if (c.row) { c.chk.checked = c.vis; c.row.classList.toggle('off', !c.vis); c.ghBtn.setAttribute('aria-pressed', c.ghost); } });
  engInner(); syncPresets(); syncLegend(); syncOcc(); shadowDirty = true; dirty = true;
}
/* Cockpit innen abgedunkelt, solange der Rumpf geschlossen ist */
function syncOcc() { const r = byId.rumpf; OCC.value = r.vis && !r.ghost && (S.cut === 'aus' || (S.cut === 'quer' && S.cutX < 1.3)) ? 1 : 0; }
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.25)], oben: [new T.Plane(V(0, -1, 0), 0.75)], quer: [new T.Plane(V(1, 0, 0), -12)] };
function applyCut() {
  const pl = CUTS[S.cut]; CUTS.quer[0].constant = -S.cutX;
  comps.forEach(c => { const q = CLIPQ.indexOf(c.id) >= 0; if (c.clip || q) c.all.forEach(m => { m.clippingPlanes = m.userData.fuel ? [FUEL.plane].concat(pl) : (q && S.cut !== 'quer' ? [] : pl); m.needsUpdate = true; }); });
  $('cutX').hidden = S.cut !== 'quer';
  syncOcc(); syncBar(); shadowDirty = true; dirty = true;
}

/* ---------- Systemliste ---------- */
const CAT_ORDER = ['Structure', 'Flight controls', 'Landing gear', 'Engines', 'Systems', 'Cabin and cargo', 'Avionics and lights'];
const listEl = $('list'), infoEl = $('info');
const ICON_GHOST = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/></svg>';
CAT_ORDER.forEach(cat => {
  const ids = comps.filter(c => c.cat === cat); if (!ids.length) return;
  const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3>' + esc(cat) + '</h3><button type="button" data-cat="' + esc(cat) + '">all on/off</button>'; listEl.appendChild(h);
  const ul = document.createElement('ul');
  ids.forEach(c => {
    const li = document.createElement('li'); li.className = 'row'; li.dataset.id = c.id;
    li.innerHTML = '<input type="checkbox" aria-label="' + esc(c.name) + ' show"><button type="button" class="nm"><i class="sw" style="background:' + hex(c.color) + '"></i><span>' + esc(c.name) + '</span><small>' + esc(c.ata) + '</small></button><button type="button" class="gh" aria-pressed="false" aria-label="' + esc(c.name) + ' transparent" title="Transparent">' + ICON_GHOST + '</button>';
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
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'hyd_g', 'hyd_b', 'hyd_y', 'elektrik', 'zapfluft', 'klima', 'apu', 'wasser', 'sauerstoff', 'brandschutz', 'eisschutz', 'rechner'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'], ENGS = ['triebwerk', 'anbau', 'pylone'];
const PRESETS = [
  { id: 'aussen', name: 'Exterior', vis: without(ALL, ['struktur', 'fluegelstruktur'].concat(SYS)).concat(['apu']), ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'X-ray', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Structure', vis: ['rumpf', 'struktur', 'fluegelstruktur', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung', 'gondel'].concat(CTRL, GEARS, ENGS), ghost: ['rumpf', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung'], cut: 'aus', view: 'home' },
  { id: 'systeme', name: 'All systems', vis: SKINS.concat(CTRL, GEARS, ENGS, SYS, ['sensoren', 'licht']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulics', vis: SKINS.concat(CTRL, GEARS, ['triebwerk', 'pylone', 'hyd_g', 'hyd_b', 'hyd_y']), ghost: SKINS, cut: 'aus', view: 'top' },
  { id: 'kraftstoff', name: 'Fuel', vis: SKINS.concat(['triebwerk', 'pylone', 'kraftstoff', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Air and air conditioning', vis: SKINS.concat(['triebwerk', 'pylone', 'zapfluft', 'klima', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Cabin', vis: without(ALL, ['struktur', 'fluegelstruktur'].concat(SYS)).concat(['apu']), ghost: [], cut: 'oben', view: 'top' },
  { id: 'triebwerk', name: 'Engines exposed', vis: without(ALL, ['struktur', 'fluegelstruktur', 'gondel'].concat(SYS)).concat(['apu']), ghost: [], cut: 'aus', view: 'eng' }
];
const presetEl = $('presets');
PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.dataset.p = p.id; presetEl.appendChild(b); p.btn = b; });
function syncPresets() { PRESETS.forEach(p => p.btn.setAttribute('aria-pressed', S.preset === p.id)); }
function runPreset(p, dur) {
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.preset = p.id; S.cut = p.cut; applyCut(); applyVis(); goView(p.view, dur);
  if (S.sel) renderInfo();
}
presetEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) runPreset(PRESETS.filter(p => p.id === b.dataset.p)[0]); });

/* ---------- Kamera ---------- */
const VIEWS = {
  home: { dir: [-0.62, 0.30, 0.72], t: [14.8, 0.0, 0], span: 27 }, side: { dir: [0, 0.03, 1], t: [15.2, 1.4, 0], span: 33 },
  top: { dir: [0.0001, 1, 0.012], t: [15.0, 0, 0], span: 33 }, front: { dir: [-1, 0.1, 0.06], t: [12, 0.8, 0], span: 30 },
  rear: { dir: [1, 0.22, 0.34], t: [15, 1.2, 0], span: 31 }, eng: { dir: [-0.78, 0.12, 0.62], t: [XE + 1.0, YE + 0.2, ZE], span: 6.5 },
  cockpit: { pos: [2.86, 0.80, -0.02], t: [1.90, 0.08, 0], fov: 74 }, pilot: { pos: [2.52, 0.75, 0.51], t: [1.60, 0.585, 0.51], fov: 66 },
  cabin: { pos: [22.0, 0.95, 0.0], t: [6.5, 0.55, 0], fov: 62 }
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
  controls.minDistance = on ? 0.02 : 0.4; controls.maxDistance = on ? 2.0 : S.mode === 'pof' ? 240 : 170; controls.maxPolarAngle = on ? PI * 0.97 : S.mode === 'pof' ? PI * 0.96 : PI * 0.6;
  controls.rotateSpeed = on ? 0.45 : 0.7;
}
function goView(v, dur) {
  const w = VIEWS[v]; if (!w) return; S.view = v;
  const inside = !!w.pos; if (inside || S.inside) dur = 0;      // durch die Rumpfhaut wird nicht geflogen
  if (inside) {
    /* Innenansicht: Rumpf geschlossen und deckend, Innenraum sichtbar */
    ['rumpf', 'tueren', 'cockpit', 'kabine'].forEach(id => { const c = byId[id]; c.vis = true; if (c.ghost) { c.ghost = false; applyGhost(c); } });
    if (S.cut !== 'aus') { S.cut = 'aus'; applyCut(); }
    S.preset = null; applyVis();
  }
  setInside(inside);
  const fov = inside ? w.fov : 30; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (inside) { const p = V(w.pos[0], w.pos[1], w.pos[2]), t = V(w.t[0], w.t[1], w.t[2]); flyTo(p, p.clone().addScaledVector(t.sub(p).normalize(), 0.25), dur); }
  else {
    const portrait = camera.aspect < 0.9, dd = v === 'top' && portrait ? [0.012, 1, 0.0001] : w.dir;      // Draufsicht im Hochformat mit der Nase nach oben
    const d = V(dd[0], dd[1], dd[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]); flyTo(t.clone().addScaledVector(d, distFor(v === 'top' && portrait ? 40 : w.span)), t, dur);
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
const INTRO = '<div class="ih"><h2>Choose a part</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'A tap' : 'A click') + ' on a part in the model or in the list shows its function, data and components. The tick box shows or hides a system, the half circle makes it transparent.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd_g: 'hyd_g', hyd_b: 'hyd_b', hyd_y: 'hyd_y', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack', wasser: 'water', sauerstoff: 'oxy', brandschutz: 'fire', eisschutz: 'wai' };
function renderInfo() {
  const c = S.sel;
  infoEl.hidden = !c && !PHONE.matches;
  if (!c) { infoEl.innerHTML = INTRO; return; }
  infoEl.innerHTML = '<div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Close" title="Close">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span><span>' + esc(c.cat) + '</span></p>' +
    (S.hit ? '<p class="hit">Clicked: ' + esc(S.hit) + '</p>' : '') +
    (FLOWHINT[c.id] ? '<p class="live" id="liveStat"></p>' : '') + '<p class="txt">' + esc(c.text) + '</p>' +
    (c.facts.length ? '<dl class="facts">' + c.facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') +
    (c.parts.length ? '<h3>Components</h3><ul class="parts">' + c.parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    '<div class="acts"><button type="button" class="btn" data-act="focus">Fly to</button><button type="button" class="btn" data-act="iso">Show only this</button>' +
    '<button type="button" class="btn" data-act="ghost" aria-pressed="' + c.ghost + '">' + (c.ghost ? 'Show opaque' : 'Transparent') + '</button><button type="button" class="btn" data-act="hide">' + (c.vis ? 'Hide' : 'Show') + '</button></div>' +
    (c.engine && ENG_URL ? '<p class="src">The engine comes from the cutaway model <a href="' + ENG_URL + '" target="_blank" rel="noopener">LEAP-1A engine 3D</a>; there every module can be cut open on its own.</p>' : '');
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
  if (c) { applyHi(c); if (!fromList && c.row.scrollIntoView) c.row.scrollIntoView({ block: 'nearest' }); if (PHONE.matches) setTab('info'); }
  comps.forEach(x => x.row && x.row.classList.toggle('sel', x === S.sel));
  renderInfo(); syncLegend(); dirty = true;
}
PHONE.addEventListener && PHONE.addEventListener('change', renderInfo);

/* ---------- Ansichtsleiste und Reiter ---------- */
function syncBar() {
  document.querySelectorAll('#cutSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.cut));
  document.querySelectorAll('#lblSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.l === '1') === S.labels));
  const lv = S.mode === 'pof' ? LESSONS[PF.lesson].view : '', own = !!document.querySelector('#pofCam [data-v="' + lv + '"]');
  document.querySelectorAll('#camSeg button, #pofCam button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view || (b.dataset.v === 'lesson' && !own && S.view === lv)));
}
$('cutSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.c; S.preset = null;
  if (S.inside && S.cut !== 'aus') goView('home');
  applyCut(); syncPresets();
});
$('cutX').addEventListener('input', e => { S.cutX = +e.target.value; CUTS.quer[0].constant = -S.cutX; syncOcc(); shadowDirty = true; dirty = true; });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.labels = b.dataset.l === '1'; syncBar(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); dirty = true; }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Flugzeugzustand ---------- */
/* 737-200: Vorderkante (Krüger und Vorflügel) fährt ab Klappen 1 ganz aus; Klappenwinkel = Rastenzahl */
const CONF = [[0, 0, 'UP'], [25, 1, '1'], [25, 5, '5'], [25, 15, '15'], [25, 30, '30'], [25, 40, '40']];
const VFE = [350, 230, 225, 205, 175, 162];        // 737-200: Klappengrenzgeschwindigkeiten (kt, gerundet)
const A = {
  gear: 1, gearCmd: 1, conf: 0, slat: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 2, thsCmd: 2,
  door: 0, doorCmd: 0, eng: [false, false], thr: 0, n1: [0, 0], n2: [0, 0], ang1: [0, 0], ang2: [0, 0], rev: 0, revCmd: 0,
  apu: false, apuN: 0, apuFlap: 0, ext: false, yelec: false, ratCmd: false, rat: 0, ratAng: 0, fuel: 62,
  lights: false, radar: false, air: false, ias: 0, iasCmd: 0, alt: 0, altCmd: 0, hp: [0, 0, 0], ptu: false, t: 0, ai: false
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.5;
const FS = {};   // Strömung je System
function systems(dt) {
  const any = run(0) || run(1), cargoOp = !A.air && A.door > 0.002 && A.door < 0.998;
  const gen = any || A.apuN > 0.95 || A.ext, bleed = any || A.apuN > 0.95;
  /* System A: Triebwerkspumpen; System B: zwei Elektropumpen; Standby: Elektropumpe auf Schalter */
  const tgt = [any ? 3000 : 0, gen && (A.yelec || any) ? 3000 : 0, gen && A.ratCmd ? 3000 : 0];
  A.hp = A.hp.map((p, i) => toward(p, tgt[i], dt * (tgt[i] > p ? 2600 : 700)));
  A.ptu = false; void cargoOp;
  FS.fuel = A.n2[0] > 0.05 || A.n2[1] > 0.05 || A.apuN > 0.1;
  FS.hyd_g = A.hp[0] > 1500; FS.hyd_b = A.hp[1] > 1500; FS.hyd_y = A.hp[2] > 1500;
  FS.elec = gen; FS.bleed = bleed; FS.pack = bleed;
  const df = S.mode === 'sys' && S.doc && S.doc.flow || [];
  FS.water = S.sel === byId.wasser || df.indexOf('water') >= 0; FS.oxy = S.sel === byId.sauerstoff || df.indexOf('oxy') >= 0; FS.fire = S.sel === byId.brandschutz || df.indexOf('fire') >= 0;
  FS.wai = A.ai && (run(0) || run(1));
}
function poseSum() { return A.gear + A.slat + A.flap + A.sb + A.gs + A.roll + A.pitch + A.yaw + A.ths + A.door + A.rev + A.rat + A.apuFlap; }
function step(dt) {
  A.t += dt;
  const before = poseSum();
  A.gear = toward(A.gear, A.gearCmd, dt / 7);
  A.slat = toward(A.slat, CONF[A.conf][0], dt * 9); A.flap = toward(A.flap, CONF[A.conf][1], dt * 6);
  A.sb = toward(A.sb, A.sbCmd, dt * 1.5); A.gs = toward(A.gs, A.gsCmd, dt * 1.5);
  A.roll = toward(A.roll, A.rollCmd, dt * 2.5); A.pitch = toward(A.pitch, A.pitchCmd, dt * 2.5); A.yaw = toward(A.yaw, A.yawCmd, dt * 2.5);
  A.ths = toward(A.ths, A.thsCmd, dt * 2.5);
  A.door = toward(A.door, A.doorCmd, dt / 4);
  A.rev = toward(A.rev, A.revCmd, dt / 2);
  A.rat = toward(A.rat, A.ratCmd ? 1 : 0, dt / 1.4);
  A.apuFlap = toward(A.apuFlap, A.apu || A.apuN > 0.02 ? 1 : 0, dt / 1.6);
  A.apuN = toward(A.apuN, A.apu && A.apuFlap > 0.99 ? 1 : 0, dt * (A.apu ? 0.16 : 0.1));
  for (let k = 0; k < 2; k++) {
    const thrE = A.rev > 0.5 ? 0.62 : A.thr;
    if (A.eng[k]) {
      A.n2[k] = toward(A.n2[k], 0.6 + 0.4 * A.n1[k], dt * 0.12);
      const n1t = A.n2[k] > 0.55 ? 0.2 + 0.72 * thrE : A.n2[k] * 0.3;
      A.n1[k] = toward(A.n1[k], n1t, dt * (n1t > A.n1[k] ? 0.14 : 0.1));
    } else { A.n2[k] = toward(A.n2[k], 0, dt * 0.08); A.n1[k] = toward(A.n1[k], 0, dt * 0.06); }
    A.ang1[k] = (A.ang1[k] + A.n1[k] * 5.2 * dt) % TAU; A.ang2[k] = (A.ang2[k] + A.n2[k] * 9.0 * dt) % TAU;
  }
  if (A.rat > 0.9 && A.air) A.ratAng = (A.ratAng + dt * 24) % TAU;
  A.ias = toward(A.ias, A.iasCmd, dt * 25); A.alt = toward(A.alt, A.altCmd, dt * 2500);
  systems(dt);
  const moved = Math.abs(before - poseSum()) > 1e-7;
  applyAnim();
  const flowing = Object.keys(FS).some(k => FS[k]);
  return { moved, active: moved || A.n1[0] > 0.001 || A.n1[1] > 0.001 || A.n2[0] > 0.001 || A.n2[1] > 0.001 || A.apuN > 0.001 || A.lights || A.radar || A.eng[0] || A.eng[1] || flowing || (A.rat > 0.9 && A.air) };
}
let flowT = 0;
function applyAnim() {
  ANIM.slats.forEach(p => { const k = A.slat / 25, ch = W.ch(Math.abs(p.A.z)); setPivot(p, A.slat * D2R * p.side, V(-0.06 * ch * k, -0.032 * ch * k, 0)); });
  ANIM.kruger.forEach(p => setPivot(p, -KRUG_ANG * sstep(0, 1, A.slat / 25) * D2R * p.side));
  ANIM.flaps.forEach(p => { const k = Math.min(1, A.flap / 30), a = Math.min(A.flap, 30) * 0.85; setPivot(p, -a * D2R * p.side, V(0.85 * p.cf * k, -0.12 * p.cf * k, 0)); });
  ANIM.tabs.forEach(p => { const e = Math.max(0, A.flap - 5) / 35 * 25; setPivot(p, -e * D2R * p.side); });
  ANIM.ail.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 20; setPivot(p, -down * D2R * p.side); });
  ANIM.spoil.forEach(p => {
    /* 737: Flugspoiler (3, 4) helfen beim Rollen und als Speed Brake; am Boden fahren alle aus */
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 3) a = Math.max(a, up * 35, A.sb * 33); a = Math.max(a, A.gs * (p.n >= 3 ? 40 : 45));
    setPivot(p, a * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 30 : A.pitch * 17; setPivot(p, up * D2R * p.side); });
  ANIM.rud.forEach(p => setPivot(p, A.yaw * 25 * D2R));
  poseGear(A.gear);
  const k1 = sstep(0, 0.3, A.door), k2 = sstep(0.25, 1, A.door);
  ANIM.doors.forEach(d => d.g.position.set(-(d.w + 0.12) * k2, 0.05 * k1, d.side * 0.30 * k1));
  ANIM.cargo.forEach(p => setPivot(p, 2.0 * sstep(0.1, 1, A.door)));
  if (APU.flap) setPivot(APU.flap, -0.62 * sstep(0, 1, A.apuFlap));
  ENG.forEach(E => {
    const k = E.no - 1;
    E.comps.forEach(ec => { if (ec.spool) ec.rot.rotation.x = -(ec.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    E.SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    const rv = sstep(0, 1, A.rev) * (A.eng[k] || A.n2[k] > 0.3 ? 1 : 0.0001);
    if (E.revSet !== rv) { E.revSet = rv; E.setReverser(rv); }
    const fm = E.getFlame(); if (fm) fm.opacity = A.eng[k] && A.n2[k] > 0.5 ? (0.3 + 0.4 * A.thr) * (0.9 + 0.1 * Math.sin(A.t * 31)) : Math.max(0, fm.opacity - 0.05);
  });
  RADAR.rotation.y = A.radar ? Math.sin(A.t * 1.3) * 1.0 : RADAR.rotation.y * 0.9;
  const ph = A.t % 1, strobe = A.lights && (ph < 0.05 || (ph > 0.13 && ph < 0.18)), beacon = (A.lights || A.eng[0] || A.eng[1] || A.n2[0] > 0.05 || A.n2[1] > 0.05) && ((A.t * 1.1) % 1) < 0.14;
  LIGHTS.forEach(l => {
    const on = l.kind === 'strobe' ? strobe : l.kind === 'beacon' ? beacon : A.lights;
    l.m.emissiveIntensity = on ? 3 : 0.15; l.sp.visible = on; l.sp.material.opacity = on ? 0.9 : 0;
  });
  /* Cockpit: Hebel, Schalter, Leuchttasten */
  COCKPIT.anim(A);
  /* Strömung in den Leitungen */
  FLOWMATS.forEach(m => { const on = !!FS[m.userData.flowKey]; m.emissiveIntensity = on ? 1.7 : 0; });
  /* Eisschutz: beheizte Zonen glühen, solange sie geheizt werden */
  const engOn = run(0) || run(1), wai = !!FS.wai, eai = A.ai && engOn, heat = engOn || A.ai;
  ICE.wing.forEach(m => { m.emissiveIntensity = wai ? 1.6 : 0; });
  ICE.eng.forEach(m => { m.emissiveIntensity = eai ? 1.6 : 0; });
  ICE.heat.forEach(m => { m.emissiveIntensity = heat ? 1.2 : 0; });
  /* Bodengeräte: Keile und Pylonen nur bei stehenden Triebwerken, Bodenstromgerät nur mit Bodenstrom */
  const gv = !A.air && !A.eng[0] && !A.eng[1], pv = A.ext && !A.air;
  if (ENV.gse.visible !== gv || ENV.gpu.visible !== pv) { ENV.gse.visible = gv; ENV.gpu.visible = pv; shadowDirty = true; }
}

/* ---------- Cockpitanzeigen ---------- */
let duKey = '', duT = -1e9, altPrev = 0, vsF = 0;
const CKC = V(2.60, 0.28, 0);
function drawDU(now) {
  if (now - duT < 120) return; const dts = Math.min(1, Math.max(0.05, (now - duT) / 1000)); duT = now;
  const appr = A.air && A.gearCmd, to = !A.air && run(0) && run(1) && A.thr > 0.5, door = !A.air && A.door > 0.5;
  vsF = lerp(vsF, clamp((A.alt - altPrev) / dts * 60, -6000, 6000), 0.5); altPrev = A.alt;
  const eng = [0, 1].map(k => {
    const n1 = A.n1[k], n2 = A.n2[k], lit = n2 > 0.3;
    return { epr: Math.round((1 + 1.15 * n1 * n1) * 100) / 100, n1: Math.round(n1 * 1000) / 10, n2: Math.round(n2 * 1000) / 10, egt: lit ? Math.round(n2 * 280 + n1 * 310) : Math.round(n2 * 60), ff: lit ? Math.round((0.5 + 7.2 * n1 * n1) * 10) / 10 : 0 };
  });
  const s = {
    ias: Math.round(A.ias), alt: Math.round(A.alt / 10) * 10, vs: Math.round(vsF / 50) * 50,
    roll: A.roll * 25, pitch: (A.pitch * 0.25 + (A.air ? 0.05 : 0)) / D2R * 0.6 + (to ? 8 : 0), hdg: 266, crs: 266, dev: appr ? 0.3 : 0,
    fd: A.air || to, fdp: 0, fdr: 0, ap: A.air && !appr, fire: false, caution: door && (run(0) || run(1)),
    t: now / 1000, eng, flapInd: Math.round(A.flap * 10) / 10, gearDn: A.gear > 0.999, gearTr: A.gear > 0.001 && A.gear < 0.999 || (A.gear > 0.999) !== !!A.gearCmd, le: A.slat / 25
  };
  s.fo = s; s.t = Math.round(s.t);
  const key = JSON.stringify(Object.assign({}, s, { fo: 0 })); if (key === duKey) return; duKey = key;
  drawMIP(s);
  dirty = true;
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, eng: [false, false], thr: 0, revCmd: 0, doorCmd: 0, lights: false, radar: false, apu: true, yelec: false, ratCmd: false, air: false, iasCmd: 0, altCmd: 0, thsCmd: 2 },
  to: { gearCmd: 1, conf: 2, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 1, revCmd: 0, doorCmd: 0, lights: true, radar: true, apu: false, yelec: true, ratCmd: false, air: false, iasCmd: 145, altCmd: 0, thsCmd: 4 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.75, revCmd: 0, doorCmd: 0, lights: false, radar: true, apu: false, yelec: true, ratCmd: false, air: true, iasCmd: 280, altCmd: 33000, thsCmd: 1 },
  ldg: { gearCmd: 1, conf: 4, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.3, revCmd: 0, doorCmd: 0, lights: true, radar: true, apu: false, yelec: true, ratCmd: false, air: true, iasCmd: 138, altCmd: 1500, thsCmd: 3 },
  roll: { gearCmd: 1, conf: 4, sbCmd: 0, gsCmd: 1, eng: [true, true], thr: 0, revCmd: 1, doorCmd: 0, lights: true, radar: false, apu: false, yelec: true, ratCmd: false, air: false, iasCmd: 70, altCmd: 0, thsCmd: 3 }
};
let phase = 'park';
function setPhase(p) { phase = p; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0; syncCtl(); }
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
const ctl = { gear: $('gearBtn'), door: $('doorBtn'), gs: $('gsBtn'), rev: $('revBtn'), light: $('lightBtn'), radar: $('radarBtn') };
const anyCmd = () => { phase = null; syncCtl(); };
ctl.gear.addEventListener('click', () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; if (A.doorCmd) A.doorCmd = 0; } anyCmd(); });
ctl.door.addEventListener('click', () => { A.doorCmd = A.doorCmd ? 0 : 1; anyCmd(); });
ctl.gs.addEventListener('click', () => { A.gsCmd = A.gsCmd ? 0 : 1; anyCmd(); });
ctl.rev.addEventListener('click', () => { A.revCmd = A.revCmd ? 0 : 1; if (A.revCmd) A.thr = 0; anyCmd(); });
ctl.light.addEventListener('click', () => { A.lights = !A.lights; anyCmd(); });
ctl.radar.addEventListener('click', () => { A.radar = !A.radar; anyCmd(); });
$('engBtns').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = +b.dataset.e; A.eng[k] = !A.eng[k]; if (!A.eng[0] && !A.eng[1]) { A.thr = 0; A.revCmd = 0; } anyCmd(); });
$('sysBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
  if (s === 'apu') A.apu = !A.apu; if (s === 'ext') A.ext = !A.ext; if (s === 'yelec') A.yelec = !A.yelec; if (s === 'rat') A.ratCmd = !A.ratCmd;
  anyCmd();
});
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.conf = +b.dataset.f; anyCmd(); });
$('sbS').addEventListener('input', e => { A.sbCmd = e.target.value / 100; anyCmd(); });
$('thrS').addEventListener('input', e => { A.thr = e.target.value / 100; if (A.thr > 0 && !A.eng[0] && !A.eng[1]) A.eng = [true, true]; if (A.thr > 0) A.revCmd = 0; anyCmd(); });
$('thsS').addEventListener('input', e => { A.thsCmd = e.target.value / 10; anyCmd(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; FUEL.plane.constant = lerp(-1.80, 0.05, A.fuel / 100); shadowDirty = true; anyCmd(); });
[['rollS', 'rollCmd'], ['pitchS', 'pitchCmd'], ['yawS', 'yawCmd']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = e.target.value / 100; anyCmd(); }));
$('ctrNeutral').addEventListener('click', () => { A.rollCmd = A.pitchCmd = A.yawCmd = 0; anyCmd(); });
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Part' : t < 0.8 ? 'Climb' : t < 0.97 ? 'MCT' : 'Take-off thrust';
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === phase));
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.conf));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => b.setAttribute('aria-pressed', !!A.eng[+b.dataset.e]));
  const sv = { apu: A.apu, ext: A.ext, yelec: A.yelec, rat: A.ratCmd };
  document.querySelectorAll('#sysBtns [data-s]').forEach(b => b.setAttribute('aria-pressed', !!sv[b.dataset.s]));
  ctl.gear.textContent = A.gearCmd ? 'Retract gear' : 'Extend gear';
  ctl.door.textContent = A.doorCmd ? 'Close doors' : 'Open doors'; ctl.door.setAttribute('aria-pressed', !!A.doorCmd);
  ctl.gs.setAttribute('aria-pressed', !!A.gsCmd); ctl.gs.textContent = A.gsCmd ? 'Retract ground spoilers' : 'Extend ground spoilers';
  ctl.rev.setAttribute('aria-pressed', !!A.revCmd); ctl.light.setAttribute('aria-pressed', A.lights); ctl.light.textContent = A.lights ? 'Lights off' : 'Lights on';
  ctl.radar.setAttribute('aria-pressed', A.radar);
  $('sbS').value = Math.round(A.sbCmd * 100); $('sbOut').textContent = Math.round(A.sbCmd * 100) + ' %';
  $('thrS').value = Math.round(A.thr * 100); $('thrOut').textContent = A.revCmd ? 'REV' : thrName(A.thr);
  $('thsS').value = Math.round(A.thsCmd * 10); $('thsOut').textContent = (A.thsCmd >= 0 ? '' : '−') + nf(Math.abs(A.thsCmd), 1) + '°';
  $('fuelS').value = Math.round(A.fuel); $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  [['rollS', 'rollCmd', 'rollOut'], ['pitchS', 'pitchCmd', 'pitchOut'], ['yawS', 'yawCmd', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  lastLive = ''; dirty = true;
}
let lastLive = '';
function syncLive(force) {
  const g = A.gear >= 0.999 ? 'down' : A.gear <= 0.001 ? 'up' : A.gearCmd ? 'extending …' : 'retracting …';
  const f = CONF[A.conf][2] + (A.conf ? ' | ' + Math.round(A.flap) + '°' : '') + (A.slat > 24.9 ? ' | LE retracted' : A.slat > 0.1 ? ' | LE moving' : '');
  const n = 'N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %';
  const src = [run(0) || run(1) ? 'Engines' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU starting' : '', A.ext ? 'External power' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'battery only';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Navigation lights', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || A.eng[0] || A.eng[1]], ['Landing light', A.lights], ['Thrust reverser', A.rev > 0.5], ['Ground spoilers', A.gs > 0.5]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const dl = S.mode === 'sys' && S.doc ? sysLive(S.doc) : '';
  const key = g + f + n + sys + hp.join() + A.ptu + chips.map(x => x[1] ? 1 : 0).join('') + live + dl;
  if (key === lastLive && !force) return; lastLive = key;
  if (S.mode === 'sys') syncDoc(dl);
  $('gearOut').textContent = g; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = [['A', 0x3fbf5f], ['B', 0x4d7dff], ['Stby', 0xffd23f]].map((h, i) => '<span class="' + (hp[i] > 1500 ? 'on' : '') + '" style="--c:' + hex(h[1]) + '"><b>' + h[0] + '</b>' + hp[i] + ' psi</span>').join('');
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  if (id.indexOf('hyd_') === 0) { const i = ['hyd_g', 'hyd_b', 'hyd_y'].indexOf(id), src = i === 0 ? [run(0) ? 'Engine-driven pump 1' : '', run(1) ? 'Engine-driven pump 2' : ''].filter(Boolean).join(' und ') : i === 1 ? (hp[1] > 1500 ? 'two electric pumps' : '') : (hp[2] > 1500 ? 'Standby electric pump' : '');
    return 'Now: ' + hp[i] + ' psi' + (src ? ', source ' + src : i === 0 ? ', unpressurised. System A only has engine pumps: start an engine.' : i === 1 ? ', unpressurised. Switch on the B pumps under Controls › Systems (needs electricity).' : ', unpressurised. Switch on the standby pump under Controls › Systems.'); }
  if (id === 'kraftstoff') return 'Now: ' + Math.round(A.fuel) + ' % full, ' + (on ? 'pumps feed ' + [run(0) || A.eng[0] ? 'engine 1' : '', run(1) || A.eng[1] ? 'engine 2' : '', A.apuN > 0.1 ? 'APU' : ''].filter(Boolean).join(', ') : 'no user in operation') + '.';
  if (id === 'elektrik') return on ? 'Now: network supplied by ' + [run(0) ? 'Generator 1 (CSD)' : '', run(1) ? 'Generator 2 (CSD)' : '', A.apuN > 0.95 ? 'APU generator' : '', A.ext ? 'External power' : ''].filter(Boolean).join(', ') + '.' : 'Now: battery only. Switch on the APU or external power under Controls › Systems.';
  if (id === 'zapfluft' || id === 'klima') return on ? 'Now: bleed air from ' + [run(0) ? 'engine 1' : '', run(1) ? 'engine 2' : '', A.apuN > 0.95 && !(run(0) || run(1)) ? 'the APU' : ''].filter(Boolean).join(', ') + (id === 'klima' ? '; both packs running.' : '.') : 'Now: no bleed air. Start the APU or an engine.';
  return 'The stripes show the path of the medium while the system is selected.';
}
/* Legende der sichtbaren Systeme mit Strömungszustand */
const LEG = [['kraftstoff', 'fuel', 'Fuel'], ['hyd_g', 'hyd_g', 'Hydraulics A'], ['hyd_b', 'hyd_b', 'Hydraulics B'], ['hyd_y', 'hyd_y', 'Standby hydraulics'], ['elektrik', 'elec', 'Electrics'], ['zapfluft', 'bleed', 'Bleed air'], ['klima', 'pack', 'Conditioned air'], ['eisschutz', 'wai', 'Wing anti-ice']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join();
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'flowing' : 'stopped') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd_g', 'hyd_b', 'hyd_y', 'zapfluft', 'klima', 'elektrik', 'apu', 'wasser', 'sauerstoff', 'brandschutz', 'struktur', 'fluegelstruktur'];
const prio = c => { const i = PRIO.indexOf(c.id); return i < 0 ? 50 + comps.indexOf(c) : i; };
const LBL = comps.filter(c => c.label).sort((a, b) => prio(a) - prio(b)).map(c => { const el = document.createElement('div'); el.className = 'lbl'; el.textContent = c.short || c.name; el.style.setProperty('--c', hex(c.color)); labelsEl.appendChild(el); return { c, el, p: V(c.anchor[0], c.anchor[1], c.anchor[2]), w: 0, h: 0 }; });
const _v = V();
function drawLabels(W, H) {
  const show = S.labels && !S.inside && S.mode !== 'pof', placed = [];
  const order = S.sel ? LBL.slice().sort((a, b) => (b.c === S.sel) - (a.c === S.sel)) : LBL;
  order.forEach(l => {
    let vis = show && l.c.vis && (!S.lblOnly || S.lblOnly.indexOf(l.c.id) >= 0);
    if (vis) { _v.copy(l.p).project(camera); vis = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05; }
    if (vis) {
      if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
      const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H, r = [x - l.w / 2 - 3, y - l.h / 2 - 2, x + l.w / 2 + 3, y + l.h / 2 + 2];
      if (r[0] < 2 || r[2] > W - 2 || r[1] < 2 || r[3] > H - 2 || placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) vis = false;
      else { placed.push(r); l.el.style.transform = 'translate(' + Math.round(x - l.w / 2) + 'px,' + Math.round(y - l.h / 2) + 'px)'; }
    }
    l.el.style.visibility = vis ? 'visible' : 'hidden';
    l.el.classList.toggle('sel', l.c === S.sel);
  });
}

/* ---------- Anklicken ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2();
function pick(ev) {
  if (S.mode === 'pof') return null;
  const r = cv.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); ray.near = camera.near;
  const targets = comps.filter(c => c.vis && !c.ghost).map(c => c.g);
  const hits = ray.intersectObjects(targets, true), pl = CUTS[S.cut];
  for (const h of hits) {
    let o = h.object, ok = true; while (o && o !== root) { if (!o.visible) { ok = false; break; } o = o.parent; }
    if (!ok) continue;
    const c = h.object.userData.c; if (!c || c.ghost) continue;
    if ((c.clip || (S.cut === 'quer' && CLIPQ.indexOf(c.id) >= 0)) && pl.some(p => p.distanceToPoint(h.point) < 0)) continue;
    const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material;
    if (m.userData && m.userData.fuel && FUEL.plane.distanceToPoint(h.point) < 0) continue;
    return { c, sub: h.object.userData.sub || '' };
  }
  return null;
}
let down = null;
cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; $('hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
  down = null; const h = pick(e);
  if (S.mode === 'sys') { if (h) sysPick(h.c, h.sub); return; }
  if (S.mode === 'model') select(h ? h.c : null, h ? h.sub : '');
});
cv.addEventListener('dblclick', e => { if (S.mode === 'pof') return; const h = pick(e); if (!h) return; if (S.mode === 'sys') sysPick(h.c, h.sub); else select(h.c, h.sub); focusComp(h.c); });
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { camAnim = null; if (S.view) { S.view = null; syncBar(); } });

/* ---------- Bildaufbau ---------- */
let CW = 1, CH = 1;
function resize() {
  const r = stage.getBoundingClientRect(); CW = Math.max(1, r.width); CH = Math.max(1, r.height);
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH; camera.updateProjectionMatrix(); dirty = true;
}
const ro = new ResizeObserver(resize); ro.observe(stage); resize();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt), md = modeFrame(dt);
  controls.update();
  if (st.active) syncLive();
  if (byId.cockpit.vis && camera.position.distanceToSquared(CKC) < 400) drawDU(now);
  if (st.moved) shadowDirty = true;
  if (Object.keys(FS).some(k => FS[k])) { flowT += dt; FLOW.offset.x = -flowT * 0.9; }
  if (dirty || st.active || cam || md) {
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); if (S.mode === 'pof') drawPofLabels(CW, CH); dirty = false;
  }
}
/* ====================== MODI: MODELL, SYSTEMFÜHRER, FLUGPHYSIK ====================== */
Object.assign(VIEWS, {
  pside: { dir: [0.02, 0.10, 1], t: [R0.x - 3, 0, 0], span: 41 }, pmid: { dir: [0.03, 0.13, 1], t: [R0.x + 1, 0.3, 0], span: 22 }, pnose: { dir: [0.02, 0.06, 1], t: [0, 0.2, 0], span: 31 },
  p34: { dir: [-0.55, 0.32, 0.77], t: [R0.x - 1.5, 0, 0], span: 36 }, pfront: { dir: [-1, 0.14, 0.06], t: [R0.x, 0.3, 0], span: 34 },
  pwing: { dir: [-0.14, 0.95, 0.30], t: [15.95, -0.9, 7.6], span: 15.5 }, prear: { dir: [0.75, 0.35, 0.56], t: [21.5, 0, 3], span: 43 },
  ptop: { dir: [0.0001, 1, 0.012], t: [R0.x, 0, 0], span: 36 },
  pmach: { dir: [-0.5, 0.55, 0.68], t: [R0.x - 1, -0.4, 2.4], span: 27 }, pflap: { dir: [0.55, 0.6, 0.58], t: [16.95, -1.2, 6.6], span: 13 }
});
const MODE_TABS = { model: ['Parts', 'Info', 'Controls', 'View'], sys: ['Systems', 'Explanation', 'Controls', 'View'], pof: ['Lessons', 'Diagram', 'Controls', 'View'] };
function setMode(m) {
  if (m === S.mode || !MODE_TABS[m]) return;
  if (S.mode === 'pof') leavePof();
  if (S.mode === 'sys') leaveSys();
  S.mode = m; document.body.dataset.mode = m;
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS[m][i]; });
  if (m === 'model') { S.lblOnly = null; select(null); runPreset(PRESETS[0]); }
  if (m === 'sys') enterSys();
  if (m === 'pof') enterPof();
  setTab('teile'); lastLive = ''; syncLive(true); dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS.model[i]; });

/* ====================== SYSTEMFÜHRER ====================== */
const sysListEl = $('sysList'), docEl = $('doc');
const SHELL = SKINS.concat(CTRL);
const SOLID_DOCS = ['licht', 'tueren', 'triebwerke', 'kabine'];      // System liegt aussen: Hülle bleibt deckend
const DOCX = { triebwerke: { ghost: ['gondel'] } };
SYSDOC.forEach((d, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:' + hex(d.col) + '"></i>' + esc(d.ata) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild;
});
sysListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; showSysDoc(SYSDOC[+b.dataset.i]); if (PHONE.matches) { setTab('info'); showTop(docEl); } });
function flyView(w, dur) {
  if (S.inside) { setInside(false); dur = 0; }
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const d = V(w.dir[0], w.dir[1], w.dir[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]);
  flyTo(t.clone().addScaledVector(d, distFor(w.span)), t, dur); S.view = null; syncBar();
}
function showSysDoc(d, keepView) {
  S.doc = d; S.hit = ''; DEMO.id = null;
  const on = new Set(d.comps.concat(d.ctx || [], GEARS)), solid = SOLID_DOCS.indexOf(d.id) >= 0, gh = DOCX[d.id] && DOCX[d.id].ghost || [];
  comps.forEach(c => {
    let vis = on.has(c.id), ghost = false;
    if (!vis && SHELL.indexOf(c.id) >= 0) { vis = true; ghost = !solid; }
    if (gh.indexOf(c.id) >= 0) { vis = true; ghost = true; }
    c.vis = vis; if (c.ghost !== ghost) { c.ghost = ghost; applyGhost(c); }
  });
  S.cut = d.cut || 'aus'; applyCut(); S.preset = null; applyVis();
  S.lblOnly = d.comps.concat(d.ctx || []);
  if (!keepView) { if (typeof d.view === 'string') goView(d.view); else if (d.view) flyView(d.view); else goView('home'); }
  SYSDOC.forEach(x => x.btn.setAttribute('aria-current', x === d));
  if (d.btn.scrollIntoView && !PHONE.matches) d.btn.scrollIntoView({ block: 'nearest' });
  renderDoc(); lastLive = ''; syncLive(true); dirty = true;
}
/* Vorführ-Schaltflächen je System */
const ACTS = {
  apu: { t: () => A.apu ? 'Stop APU' : 'Start APU', on: () => A.apu, run: () => { A.apu = !A.apu; } },
  ext: { t: () => A.ext ? 'Disconnect external power' : 'Connect external power', on: () => A.ext, run: () => { A.ext = !A.ext; } },
  eng: { t: () => A.eng[0] || A.eng[1] ? 'Shut down engines' : 'Start engines', on: () => A.eng[0] && A.eng[1], run: () => { const o = !(A.eng[0] || A.eng[1]); A.eng = [o, o]; if (!o) { A.thr = 0; A.revCmd = 0; } } },
  eng1: { t: () => 'Engine 1 only', on: () => A.eng[0] && !A.eng[1], run: () => { const o = !(A.eng[0] && !A.eng[1]); A.eng = [o, false]; if (!o) A.thr = 0; } },
  yelec: { t: () => 'Electric pumps system B', on: () => A.yelec, run: () => { A.yelec = !A.yelec; } },
  rat: { t: () => 'Standby pump', on: () => A.ratCmd, run: () => { A.ratCmd = !A.ratCmd; } },
  gear: { t: () => A.gearCmd ? 'Retract gear' : 'Extend gear', on: () => !A.gearCmd, run: () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; A.doorCmd = 0; } } },
  door: { t: () => A.doorCmd ? 'Close doors' : 'Open doors', on: () => !!A.doorCmd, run: () => { A.doorCmd = A.doorCmd ? 0 : 1; } },
  light: { t: () => A.lights ? 'Lights off' : 'Lights on', on: () => A.lights, run: () => { A.lights = !A.lights; } },
  radar: { t: () => 'Weather radar', on: () => A.radar, run: () => { A.radar = !A.radar; } },
  ai: { t: () => A.ai ? 'Anti-ice off' : 'Anti-ice on', on: () => A.ai, run: () => { A.ai = !A.ai; } },
  ctl: { t: () => DEMO.id === 'ctl' ? 'Stop demonstration' : 'Demonstrate controls', on: () => DEMO.id === 'ctl', run: () => startDemo('ctl') },
  flaps: { t: () => DEMO.id === 'flaps' ? 'Stop demonstration' : 'Cycle the flaps', on: () => DEMO.id === 'flaps', run: () => startDemo('flaps') },
  rev: { t: () => 'Thrust reverser', on: () => !!A.revCmd, run: () => { if (!A.eng[0] && !A.eng[1]) A.eng = [true, true]; A.revCmd = A.revCmd ? 0 : 1; if (A.revCmd) A.thr = 0; } },
  ph_park: { t: () => 'Parked', on: () => phase === 'park', run: () => setPhase('park') },
  ph_to: { t: () => 'Take-off', on: () => phase === 'to', run: () => setPhase('to') },
  ph_cruise: { t: () => 'Cruise', on: () => phase === 'cruise', run: () => setPhase('cruise') },
  ph_ldg: { t: () => 'Approach', on: () => phase === 'ldg', run: () => setPhase('ldg') }
};
const DEMO = { id: null, t: 0, i: 0 };
const DEMOS = {
  ctl: [[0, { rollCmd: 0, pitchCmd: 0, yawCmd: 0, sbCmd: 0 }], [0.3, { rollCmd: -1 }], [2.3, { rollCmd: 1 }], [4.3, { rollCmd: 0, pitchCmd: 1 }], [6.1, { pitchCmd: -1 }], [7.9, { pitchCmd: 0, yawCmd: 1 }], [9.5, { yawCmd: -1 }], [11.1, { yawCmd: 0, sbCmd: 1 }], [13.0, { sbCmd: 0 }], [14.4, null]],
  flaps: [[0, { conf: 0 }], [0.4, { conf: 1 }], [3.4, { conf: 2 }], [6.0, { conf: 3 }], [8.6, { conf: 4 }], [11.2, { conf: 5 }], [15.0, { conf: 0 }], [20.0, null]]
};
function startDemo(id) { if (DEMO.id === id) { DEMO.id = null; return; } DEMO.id = id; DEMO.t = 0; DEMO.i = 0; }
function stepDemo(dt) {
  if (!DEMO.id) return false;
  DEMO.t += dt; const q = DEMOS[DEMO.id];
  while (DEMO.id && DEMO.i < q.length && q[DEMO.i][0] <= DEMO.t) {
    const o = q[DEMO.i][1]; DEMO.i++;
    if (!o) DEMO.id = null; else Object.assign(A, o);
    syncCtl(); lastLive = '';
  }
  return true;
}
/* Weiter-Leiste (Projektregel: der Weiter-Knopf ist immer sichtbar und bedienbar): liegt fest unten im Menü, am Handy über der
   Reiterleiste. Im Reiter Systems blättert sie die Kapitel, in Flight physics die Lektionen; in den anderen Reitern führt sie zu dem
   zurück, was zuletzt offen war. */
const NX = document.createElement('div'); NX.className = 'rl-away b732-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
let nxLast = '';                                                  // 'sys' oder 'pof': zuletzt gelesen
/* Handy: Anfang des Textes unter das stehende Bild rollen (scrollIntoView würde ihn dahinter verstecken) */
function showTop(el) { window.scrollBy({ top: el.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' }); }
function nextBar() {
  if (S.mode === 'sys' && S.doc) nxLast = 'sys'; else if (S.mode === 'pof') nxLast = 'pof';
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '';
  if (tab === 'controls' && S.mode === 'sys' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';   // sonst bliebe der Reiter leer
  const sys = nxLast === 'sys', list = sys ? SYSDOC : LESSONS, i = sys ? SYSDOC.indexOf(S.doc) : PF.lesson, on = !!nxLast && i >= 0 && !(tab === 'systems' && !S.doc);
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === (sys ? 'systems' : 'physics'), p = list[i - 1], n = list[i + 1], no = k => sys ? 'Chapter ' + (k + 1) : 'Lesson ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), list[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + list.length + '</small><b>' + esc(list[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || list[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, sys = nxLast === 'sys', back = k === (sys ? SYSDOC.indexOf(S.doc) : PF.lesson), t = sys ? 'systems' : 'physics', at = document.querySelector('.ar-tab[aria-selected=true]');
  if (!at || at.dataset.tab !== t) Rahmen.show(t);
  if (!back) { if (sys) showSysDoc(SYSDOC[k]); else loadLesson(k); }
  nextBar();
  const pn = document.querySelector('[data-panel=' + t + ']'), el = sys ? docEl : lesTextEl;
  if (PHONE.matches) showTop(el); else if (pn) pn.scrollTop = sys ? 0 : Math.max(0, el.getBoundingClientRect().top - pn.getBoundingClientRect().top + pn.scrollTop - 12);
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
function renderDoc() {
  const d = S.doc; if (!d) { docEl.innerHTML = ''; nextBar(); return; }
  const i = SYSDOC.indexOf(d), pv = SYSDOC[i - 1], nx = SYSDOC[i + 1], acts = (d.act || []).filter(k => ACTS[k]);
  docEl.innerHTML =
    '<div class="dh"><div><span class="ata"><i style="background:' + hex(d.col) + '"></i>ATA ' + esc(d.ata) + '</span><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p>' + (S.hit ? '<p class="hit">Clicked: ' + esc(S.hit) + '</p>' : '') +
    (acts.length ? '<div class="demo">' + acts.map(k => '<button type="button" class="btn" data-a="' + k + '" aria-pressed="false"></button>').join('') + '</div>' : '') +
    '<p class="live" id="docLive"></p>' +
    '<h3>How it works</h3><ol class="steps">' + d.ablauf.map(t => '<li><span>' + esc(t) + '</span></li>').join('') + '</ol>' +
    '<h3>Im Cockpit</h3><p class="cock">' + esc(d.cockpit) + '</p>' +
    '<h3>ATPL exam knowledge</h3><ul class="exam">' + d.pruef.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h3>In the model</h3><ul class="chips">' + d.comps.map(id => byId[id]).filter(Boolean).map(c => '<li><button type="button" data-c="' + c.id + '" title="Fly to"><i style="--c:' + hex(c.color) + '"></i>' + esc(c.name) + '</button></li>').join('') + '</ul>' +
    '<button type="button" class="btn rpopen" data-a="_ctl" style="width:100%;margin-top:16px">Open full control panel</button>' +
    '<div class="pn"><button type="button" data-n="' + (i - 1) + '"' + (pv ? '' : ' disabled') + '>' + (pv ? '<small>‹ ATA ' + esc(pv.ata) + '</small>' + esc(pv.name) : '') + '</button>' +
    '<button type="button" data-n="' + (i + 1) + '"' + (nx ? '' : ' disabled') + '>' + (nx ? '<small>ATA ' + esc(nx.ata) + ' ›</small>' + esc(nx.name) : '') + '</button></div>';
  docEl.scrollTop = 0; syncDoc(); nextBar();
}
function syncDoc(dl) {
  const d = S.doc; if (!d || S.mode !== 'sys') return;
  const el = $('docLive'); if (el) el.textContent = dl != null ? dl : sysLive(d);
  docEl.querySelectorAll('.demo [data-a]').forEach(b => { const a = ACTS[b.dataset.a], t = a.t(); if (b.textContent !== t) b.textContent = t; b.setAttribute('aria-pressed', !!a.on()); });
}
docEl.addEventListener('click', e => {
  const a = e.target.closest('[data-a]'), n = e.target.closest('[data-n]'), c = e.target.closest('[data-c]');
  if (a) {
    if (a.dataset.a === '_ctl') { document.body.dataset.rp = 'ctl'; return; }
    const k = a.dataset.a; ACTS[k].run(); if (k.indexOf('ph_') === 0) syncCtl(); else anyCmd();
    lastLive = ''; syncLive(true); return;
  }
  if (n) { const d = SYSDOC[+n.dataset.n]; if (d) showSysDoc(d); return; }
  if (c) { const cc = byId[c.dataset.c]; if (cc) { if (!cc.vis) { cc.vis = true; applyVis(); } focusComp(cc); } }
});
$('rpBack').addEventListener('click', () => { delete document.body.dataset.rp; });
function sysPick(c, sub) {
  const d = S.doc && S.doc.comps.indexOf(c.id) >= 0 ? S.doc : SYSDOC.filter(x => x.comps.indexOf(c.id) >= 0)[0];
  if (!d) return;
  if (d !== S.doc) showSysDoc(d, true);
  S.hit = sub || c.name; renderDoc(); delete document.body.dataset.rp;
  if (PHONE.matches) setTab('info');
}
function sysLive(d) {
  const hp = A.hp.map(p => Math.round(p / 50) * 50), eng = run(0) || run(1);
  switch (d.id) {
    case 'hydraulik': return 'Now: system A ' + hp[0] + ' psi, System B ' + hp[1] + ' psi, Standby ' + hp[2] + ' psi.';
    case 'elektrik': return liveText('elektrik', hp);
    case 'klima': return liveText('klima', hp);
    case 'pneumatik': return liveText('zapfluft', hp);
    case 'kraftstoff': return liveText('kraftstoff', hp);
    case 'eis': return 'Now: ' + (FS.wai ? 'Wing and engine intakes are heated with bleed air' : A.ai ? 'Anti-ice selected, but without an engine running there is no hot air' : 'Wing and engine anti-ice off') + (eng || A.ai ? '; probes and windows are heated electrically.' : '; probes are heated only with an engine running.');
    case 'apu': return 'Now: ' + (A.apuN > 0.95 ? 'APU running at 100 % and supplying electricity and bleed air.' : A.apu ? 'APU starting, speed ' + Math.round(A.apuN * 100) + ' %.' : 'APU off' + (A.apuFlap > 0.02 ? ', the air inlet closes.' : '.'));
    case 'triebwerke': return 'Now: N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %, N2 ' + Math.round(A.n2[0] * 100) + ' | ' + Math.round(A.n2[1] * 100) + ' %' + (A.rev > 0.5 ? ', reverser open.' : '.');
    case 'fahrwerk': return 'Now: landing gear ' + (A.gear >= 0.999 ? 'down and locked' : A.gear <= 0.001 ? 'up, doors closed' : A.gearCmd ? 'extending' : 'retracting') + '.';
    case 'tueren': return 'Now: doors ' + (A.door >= 0.999 ? 'open' : A.door <= 0.001 ? 'closed' : A.doorCmd ? 'opening' : 'closing') + '.';
    case 'licht': return 'Now: exterior lights ' + (A.lights ? 'on, strobes and beacon flashing' : 'aus') + (A.radar ? ', the weather radar is scanning' : '') + '.';
    case 'steuerung': return DEMO.id === 'ctl' ? 'Demonstration: ailerons with flight spoilers, elevators, rudder, then speed brake.' : 'Now: flaps ' + CONF[A.conf][2] + ', leading edge ' + (A.slat > 24.9 ? 'extended' : A.slat < 0.1 ? 'retracted' : 'moving') + ', stabiliser trim ' + nf(A.ths, 1) + '°.';
    case 'feuer': return 'The red stripes show the path of the extinguishing agent from the bottles to the engines, APU and cargo hold.';
    case 'sauerstoff': return 'The stripes show the path of the oxygen to the cockpit and cabin.';
    case 'wasser': return 'The stripes show fresh water to galleys and toilets and waste water to the tank.';
    case 'autoflug': case 'anzeigen': return 'Now: ' + ({ park: 'Parked', to: 'Take-off', cruise: 'Cruise', ldg: 'Approach', roll: 'Roll-out' }[phase] || 'freely chosen state') + '. The round dials in the cockpit show the matching state.';
    case 'navigation': return A.radar ? 'Now: the radar antenna in the nose sweeps, and the image appears on the radar screen in the centre pedestal.' : '';
    default: return '';
  }
}
function enterSys() { select(null); showSysDoc(S.doc || SYSDOC[0]); }
function leaveSys() { DEMO.id = null; S.lblOnly = null; S.hit = ''; delete document.body.dataset.rp; }

/* ====================== FLUGPHYSIK ====================== */
const lesListEl = $('lesList'), lesTextEl = $('lesText');
LESSONS.forEach((L, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span>' + (i + 1) + '</span>' + esc(L.name) + '</button>';
  lesListEl.appendChild(li); L.btn = li.firstChild;
});
lesListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; loadLesson(+b.dataset.i); if (PHONE.matches) lesTextEl.scrollIntoView({ block: 'start', behavior: REDUCED ? 'auto' : 'smooth' }); });
lesTextEl.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b && LESSONS[+b.dataset.l]) loadLesson(+b.dataset.l); });
const PF0 = { prim: 'ias', ias: 250, alpha: 2, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, law: true, mtrim: true };
const STAB = { runs: [], cur: null };
const pnHtml = i => {
  const p = LESSONS[i - 1], n = LESSONS[i + 1];
  return '<div class="pn"><button type="button" data-l="' + (i - 1) + '"' + (p ? '' : ' disabled') + '>' + (p ? '<small>‹ Lesson ' + i + '</small>' + esc(p.name) : '') + '</button>' +
    '<button type="button" data-l="' + (i + 1) + '"' + (n ? '' : ' disabled') + '>' + (n ? '<small>Lesson ' + (i + 2) + ' ›</small>' + esc(n.name) : '') + '</button></div>';
};
function loadLesson(i, keepCam) {
  const L = LESSONS[i]; PF.lesson = i;
  Object.assign(PF, PF0, L.set, { dAl: 0, dAlV: 0, gust: 0, gustT: 0 });
  PF.show = Object.assign({ forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 0, shock: 1 }, L.show);
  PF.chart = L.chart; STAB.runs = []; STAB.cur = null;
  lesTextEl.innerHTML = '<h2>' + esc(L.name) + '</h2><p class="sub">Lesson ' + (i + 1) + ' of ' + LESSONS.length + ' · ' + esc(L.sub) + '</p>' + L.html + pnHtml(i);
  lesTextEl.scrollTop = 0;
  LESSONS.forEach((x, k) => x.btn.setAttribute('aria-current', k === i));
  PR = pfSolve(PF); pofSync();
  if (!keepCam) goView(L.view);
  nextBar();
}
/* Flugzeugzustand aus dem Rechenmodell: Klappen, Fahrwerk, Schub, Trimmung, Anzeigen */
function pofSync(skip) {
  const R = PR;
  A.conf = PF.conf; A.gearCmd = PF.gear ? 1 : 0; A.thr = R.thr; A.eng = [true, true]; A.air = true;
  A.thsCmd = clamp(1.5 + (-R.Lt / R.Wn) * 60 + (PF.mtrim ? 4 * R.sh : 0), -4, 13.5);
  A.pitchCmd = R.stall || R.lim ? 0.7 : 0;
  A.iasCmd = A.ias = R.ias; A.altCmd = A.alt = PF.alt;
  syncPofCtl(skip); pofHud(); drawChart(); dirty = true;
}
const SLD = [['pIas', v => { PF.prim = 'ias'; PF.ias = v; }], ['pAl', v => { PF.prim = 'alpha'; PF.alpha = v; }], ['pGam', v => { PF.gam = v; }], ['pPhi', v => { PF.phi = v; }],
  ['pAlt', v => { PF.alt = v; }], ['pMass', v => { PF.mass = v; }], ['pCg', v => { PF.cg = v; }]];
SLD.forEach(q => { const el = $(q[0]); el.addEventListener('input', () => { q[1](+el.value); PR = pfSolve(PF); pofSync(q[0]); }); el.addEventListener('change', () => pofSync()); });
const ftTxt = v => v >= 10000 ? 'FL ' + Math.round(v / 100) : String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ft';
function syncPofCtl(skip) {
  const R = PR, set = (id, v, t) => { if (id !== skip) $(id).value = v; $(id + 'O').textContent = t; };
  set('pIas', Math.round(R.ias), Math.round(R.ias) + ' kt'); set('pAl', Math.round(R.aI * 10) / 10, deg(R.aI));
  set('pGam', PF.gam, deg(PF.gam)); set('pPhi', PF.phi, nf(PF.phi, 0) + '°'); set('pAlt', PF.alt, ftTxt(PF.alt));
  set('pMass', PF.mass, nf(PF.mass, 1) + ' t'); set('pCg', PF.cg, nf(PF.cg, 0) + ' % MAC');
  document.querySelectorAll('#pConf button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === PF.conf));
  $('pConfO').textContent = PF.conf ? 'Flaps ' + AERO.name[PF.conf] + ' · leading edge out' : 'Flaps UP';
  $('pGear').setAttribute('aria-pressed', !!PF.gear); $('pTrim').setAttribute('aria-pressed', !!PF.mtrim); $('pLaw').setAttribute('aria-pressed', !!PF.law);
  document.querySelectorAll('#pofShow [data-k]').forEach(b => b.setAttribute('aria-pressed', !!PF.show[b.dataset.k]));
}
$('pConf').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; PF.conf = +b.dataset.f; PR = pfSolve(PF); pofSync(); });
$('pGear').addEventListener('click', () => { PF.gear = !PF.gear; PR = pfSolve(PF); pofSync(); });
$('pTrim').addEventListener('click', () => { PF.mtrim = !PF.mtrim; PR = pfSolve(PF); pofSync(); });
$('pLaw').addEventListener('click', () => { PF.law = !PF.law; PR = pfSolve(PF); pofSync(); });
$('pofReset').addEventListener('click', () => loadLesson(PF.lesson, true));
$('pGust').addEventListener('click', () => {
  PF.gust = 1; PF.gustT = 0; PF.dAl = 3.5; PF.dAlV = 0;
  STAB.cur = { cg: PF.cg, sm: PR.sm, pts: [[0, 3.5]] }; STAB.runs.push(STAB.cur); if (STAB.runs.length > 4) STAB.runs.shift();
  PF.chart = 'stab'; PR = pfSolve(PF); pofSync();
});
function pofRec() { if (STAB.cur && PF.gust) STAB.cur.pts.push([PF.gustT, PF.dAl]); }
$('pofShow').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; PF.show[k] = PF.show[k] ? 0 : 1; syncPofCtl(); dirty = true; });
$('pofCam').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) goView(b.dataset.v === 'lesson' ? LESSONS[PF.lesson].view : b.dataset.v); });
$('chartSeg').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { PF.chart = b.dataset.c; CHT.hx = null; drawChart(); } });

/* ---------- Werte und Warnungen im Bild ---------- */
const hudEl = $('pofHud');
function pofHud() {
  const R = PR, tk = tuckOf(R), al = R.aI + tk, ga = R.gam * D2R, ph = R.phi * D2R;
  const th = Math.asin(clamp(Math.cos(al * D2R) * Math.sin(ga) + Math.sin(al * D2R) * Math.cos(ph) * Math.cos(ga), -1, 1)) / D2R;
  const cells = [['IAS', Math.round(R.ias) + ' kt'], ['Mach', nf(R.M, 2)], ['Height', ftTxt(PF.alt)], ['Mass', nf(PF.mass, 1) + ' t', 'x'],
    ['α angle of attack', deg(al), '', PCOL.alpha], ['θ attitude', deg(th), '', PCOL.axis], ['γ path', deg(R.gam), '', PCOL.path], ['φ bank', nf(R.phi, 0) + '°', 'x'],
    ['n load', nf(R.nz, 2) + ' g'], ['C<sub>L</sub>', nf(R.cl, 2)], ['L/D', nf(R.ld, 1), 'x'], ['V<sub>S</sub>', Math.round(R.vsn) + ' kt', 'x'],
    ['TAS', Math.round(R.tas / KT) + ' kt', 'x'], ['thrust needed', kN(R.Treq), 'x'], ['Centre of gravity', nf(PF.cg, 0) + ' % MAC', 'x'], ['Static margin', nf(R.sm * 100, 0) + ' % MAC', 'x']];
  const st = [];
  if (R.stall) st.push(['crit', '✕', 'Stall']);
  if (R.lim === 'vs') st.push(['crit', '✕', 'Slower than V_S: altitude cannot be held']);
  if (R.lim === 'amax') st.push(['warn', '!', 'α max: protection limits']);
  else if (PF.law && R.aI >= R.prot.floor) st.push(['warn', '!', 'Stick Shaker']);
  else if (PF.law && R.aI >= R.prot.prot) st.push(['ser', '!', 'Close to the stick shaker']);
  if (R.buf) st.push(['ser', '!', R.buf === 'high' ? 'Buffet from shock' : 'Buffet before the stall']);
  if (tk < -0.3) st.push(['crit', '✕', 'Mach tuck: nose drops']);
  if (R.mmo) st.push(['ser', '!', 'Above M_MO 0.82']);
  if (R.vmo) st.push(['ser', '!', 'Above V_MO 350 kt']);
  if (PF.conf && R.ias > VFE[PF.conf] + 1) st.push(['ser', '!', 'Above V_FE ' + VFE[PF.conf] + ' kt']);
  if (PF.gear && R.ias > 281) st.push(['ser', '!', 'Landing gear: above V_LE 280 kt']);
  if (R.sm < -0.005) st.push(['crit', '✕', 'Unstable: CG behind NP']); else if (R.sm < 0.04) st.push(['warn', '!', 'Barely stable']);
  if (R.nz > 2.5) st.push(['crit', '✕', 'Above 2.5 g']); else if (R.phi > 67) st.push(['warn', '!', 'Bank above 67°']);
  if (R.Treq > R.Tmax) st.push(['warn', '!', 'Not enough thrust']);
  if (!st.length) st.push(['good', '✓', 'In balance · buffet margin ' + nf(R.nBuf, 2) + ' g']);
  if (R.shock > 0.25 && !R.buf) st.push(['info', 'i', 'Shock wave on the wing']);
  hudEl.innerHTML = '<dl>' + cells.map(c => '<div' + (c[2] ? ' class="x"' : '') + '><dt>' + (c[3] && PF.show.angles && LESSONS[PF.lesson].id !== 'turn' ? '<i style="--c:' + hex(c[3]) + '"></i>' : '') + c[0] + '</dt><dd>' + c[1] + '</dd></div>').join('') + '</dl>' +
    '<div class="st">' + st.map(s => '<span class="' + s[0] + '"><b aria-hidden="true">' + s[1] + '</b>' + esc(s[2]).replace(/_(MO|LE|FE|S)/g, '<sub>$1</sub>') + '</span>').join('') + '</div>';
}

/* ---------- Ein- und Ausstieg ---------- */
function enterPof() {
  select(null); S.lblOnly = null; DEMO.id = null;
  runPreset(PRESETS[0], 0); setAir(true); phase = null;
  Object.assign(A, { air: true, eng: [true, true], doorCmd: 0, door: 0, apu: false, apuN: 0, apuFlap: 0, ext: false, yelec: false, ratCmd: false, rat: 0, lights: false,
    revCmd: 0, rev: 0, sbCmd: 0, sb: 0, gsCmd: 0, gs: 0, rollCmd: 0, roll: 0, yawCmd: 0, yaw: 0, ai: false });
  PO.g.visible = PO.body.visible = true; setInside(false);
  loadLesson(PF.lesson || 0);
  A.gear = A.gearCmd; A.slat = CONF[A.conf][0]; A.flap = CONF[A.conf][1]; A.ths = A.thsCmd; A.pitch = A.pitchCmd;
  const n1 = 0.2 + 0.72 * A.thr; A.n1 = [n1, n1]; A.n2 = [0.6 + 0.4 * n1, 0.6 + 0.4 * n1];
  systems(0); applyAnim(); syncCtl(); shadowDirty = true; dirty = true;
}
function leavePof() {
  PO.g.visible = PO.body.visible = false; FLY.quaternion.identity(); FLY.updateMatrixWorld(true);
  PF.gust = 0; PF.dAl = 0; PF.dAlV = 0; CHT.hx = null;
  Object.keys(PO.L).forEach(k => { PO.L[k].on = false; PO.L[k].el.style.visibility = 'hidden'; });
  setAir(false); setPhase('park'); A.gear = 1; A.slat = 0; A.flap = 0; A.pitch = 0; A.ths = A.thsCmd;
  /* am Standplatz sofort im Ruhezustand: Triebwerke stehen, Hydraulik drucklos, Tür offen, APU läuft */
  A.n1 = [0, 0]; A.n2 = [0, 0]; A.hp = [0, 0, 0]; A.door = A.doorCmd; A.apuN = 1; A.apuFlap = 1; A.rev = 0; A.sb = 0; A.gs = 0;
  systems(0); applyAnim(); syncLive(true); shadowDirty = true; dirty = true;
}
function modeFrame(dt) {
  if (S.mode === 'sys') return stepDemo(dt);
  if (S.mode === 'pof') return pofFrame(dt);
  return false;
}

/* ====================== DIAGRAMME ====================== */
const KC = { grid: '#24323f', axis: '#3a4a5a', t1: '#e3eaf0', t2: '#8c9cab', surf: '#121b25', blue: '#338ced', orange: '#e76624', aqua: '#00a888', gray: '#465768', lift: '#44d07f' };
const CHT = { cv: $('pc'), tip: $('pcTip'), leg: $('pcLeg'), cap: $('pcCap'), sub: $('pcSub'), w: 0, h: 0, hx: null, hy: null, tipOn: false, env: {} };
const KF_T = '500 10.5px "IBM Plex Mono", ui-monospace, Menlo, monospace', KF_L = '500 11.5px "Barlow", "Segoe UI", Arial, sans-serif';
function cBegin() {
  const r = CHT.cv.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return null;
  const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (CHT.cv.width !== w || CHT.cv.height !== h) { CHT.cv.width = w; CHT.cv.height = h; }
  const g = CHT.cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
  g.lineJoin = 'round'; g.lineCap = 'round'; CHT.w = r.width; CHT.h = r.height; return g;
}
function cAxes(g, o) {
  const P = { l: o.pl || 38, r: CHT.w - 8, t: 26, b: CHT.h - 34 };
  const X = v => P.l + (v - o.x0) / (o.x1 - o.x0) * (P.r - P.l), Y = v => P.b - (v - o.y0) / (o.y1 - o.y0) * (P.b - P.t);
  g.lineWidth = 1; g.strokeStyle = KC.grid; g.beginPath();
  o.yt.forEach(v => { const y = Math.round(Y(v)) + 0.5; g.moveTo(P.l, y); g.lineTo(P.r, y); });
  o.xt.forEach(v => { const x = Math.round(X(v)) + 0.5; g.moveTo(x, P.t); g.lineTo(x, P.b); });
  g.stroke();
  g.strokeStyle = KC.axis; g.beginPath(); g.moveTo(P.l + 0.5, P.t); g.lineTo(P.l + 0.5, P.b + 0.5); g.lineTo(P.r, P.b + 0.5); g.stroke();
  g.font = KF_T; g.fillStyle = KC.t2; g.textAlign = 'right'; g.textBaseline = 'middle';
  o.yt.forEach(v => g.fillText(o.fy(v), P.l - 5, Y(v)));
  g.textAlign = 'center'; g.textBaseline = 'top';
  /* Randbeschriftungen nach innen ausrichten, damit nichts abgeschnitten wird */
  o.xt.forEach(v => { const t = o.fx(v), x = X(v), hw = g.measureText(t).width / 2; g.textAlign = x + hw > CHT.w - 1 ? 'right' : 'center'; g.fillText(t, g.textAlign === 'right' ? CHT.w - 1 : x, P.b + 5); });
  g.font = KF_L; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText(o.yl, 2, 12);
  g.textAlign = 'right'; g.fillText(o.xl, P.r, CHT.h - 3);
  return { P, X, Y, Xi: px => o.x0 + (px - P.l) / (P.r - P.l) * (o.x1 - o.x0) };
}
function cClip(g, P) { g.save(); g.beginPath(); g.rect(P.l + 1, P.t - 3, P.r - P.l + 2, P.b - P.t + 3); g.clip(); }
function cLine(g, pts, col, w, dash) {
  if (pts.length < 2) return;
  g.save(); g.strokeStyle = col; g.lineWidth = w || 2; if (dash) g.setLineDash(dash);
  g.beginPath(); pts.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); g.restore();
}
function cDot(g, x, y, col, r) { r = r || 4.5; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.fillStyle = KC.surf; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill(); }
/* Beschriftung mit Flächenhintergrund, damit sie über Linien lesbar bleibt */
function cTag(g, s, x, y, al, col, font) {
  g.font = font || KF_T; const w = g.measureText(s).width, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
  g.fillStyle = 'rgba(18,27,37,.9)'; g.fillRect(x0 - 3, y - 7, w + 6, 14);
  g.fillStyle = col || KC.t2; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, x0, y + 0.5);
}
function cCross(g, P, x) { g.save(); g.strokeStyle = 'rgba(227,234,240,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(x) + 0.5, P.t); g.lineTo(Math.round(x) + 0.5, P.b); g.stroke(); g.restore(); }
function cTip(html, x, y) {
  const t = CHT.tip; t.innerHTML = html; t.hidden = false; CHT.tipOn = true;
  const w = t.offsetWidth, h = t.offsetHeight; let left = x + 14; if (left + w > CHT.w - 2) left = x - 14 - w;
  t.style.transform = 'translate(' + Math.round(Math.max(2, left)) + 'px,' + Math.round(clamp(y - h / 2, 2, CHT.h - h - 2)) + 'px)';
}
function cLegend(items) { CHT.leg.innerHTML = items.map(q => '<span><i class="' + (q[2] || '') + '" style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join(''); }
const nice = (v, n) => { const r = v / (n || 4), p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };
const ticks = (a, b, s) => { const t = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) t.push(Math.round(v * 1e6) / 1e6); return t; };
const sub = s => s.replace(/_(\{([^}]*)\}|[A-Za-z]+)/g, (m, a, b) => '<sub>' + (b || a) + '</sub>');
const tipRow = (col, s) => '<div>' + (col ? '<i style="--c:' + col + '"></i>' : '') + s + '</div>';

const CHARTS = {
  /* Auftriebskurven: aktuelle Konfiguration blau, die übrigen grau bei kleiner Machzahl */
  cl(g) {
    const R = PR, M = R.M, k0 = R.conf;
    const A1 = cAxes(g, { x0: -4, x1: 24, y0: -0.4, y1: 3.0, xt: [0, 5, 10, 15, 20], yt: [0, 0.5, 1, 1.5, 2, 2.5, 3], fx: v => v + '°', fy: v => nf(v, 1), xl: 'Angle of attack α', yl: 'Lift coefficient CL' });
    const { P, X, Y } = A1, crv = (k, m) => { const pts = []; for (let a = -4; a <= 24.001; a += 0.25) pts.push([X(a), Y(pfCL(a, k, m).cl)]); return pts; };
    cClip(g, P);
    for (let k = 0; k < 6; k++) if (k !== k0 || M > 0.3) cLine(g, crv(k, 0.2), KC.gray, 1.5);
    const clr = R.Lreq / (R.q * AERO.S);
    cLine(g, [[P.l, Y(clr)], [P.r, Y(clr)]], KC.t2, 1, [4, 4]);
    const vl = [['α crit ' + nf(R.ac, 1) + '°', R.ac]];
    if (PF.law) vl.push(['Stick Shaker', R.prot.floor]);
    vl.forEach(q => cLine(g, [[X(q[1]), P.t], [X(q[1]), P.b]], KC.t2, 1, [4, 4]));
    cLine(g, crv(k0, M), KC.blue, 2);
    g.restore();
    /* Namen am rechten Ende der Kurven, die aktuelle Stellung zuerst; was sich überdecken würde, entfällt */
    const ends = [[AERO.name[k0], Y(pfCL(24, k0, M).cl), KC.t1]];
    for (let k = 5; k >= 0; k--) if (k !== k0 || M > 0.3) ends.push([AERO.name[k], Y(pfCL(24, k, 0.2).cl), KC.t2]);
    const used = [];
    ends.forEach(q => { const y = clamp(q[1], P.t + 6, P.b - 6); if (used.some(u => Math.abs(u - y) < 12)) return; used.push(y); cTag(g, q[0], P.r - 1, y, 'right', q[2]); });
    cTag(g, 'CL needed ' + nf(clr, 2), P.l + 5, Y(clr) + (Y(clr) > P.t + 16 ? -9 : 9), 'left');
    vl.forEach((q, i) => cTag(g, q[0], X(q[1]) + (i ? -3 : 3), P.b - 8 - i * 15, i ? 'right' : 'left'));
    cDot(g, X(R.aI), Y(R.cl), KC.blue, 5);
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const a = clamp(A1.Xi(CHT.hx), -4, 24), c = pfCL(a, k0, M); cCross(g, P, X(a)); cDot(g, X(a), Y(c.cl), KC.blue, 4);
      cTip(tipRow(KC.blue, 'α ' + nf(a, 1) + '° · CL ' + nf(c.cl, 2)) + (a > c.ac ? tipRow(null, 'Flow separated') : ''), X(a), Y(c.cl));
    }
    cLegend([['Flaps ' + AERO.name[k0] + ' at M ' + nf(M, 2), KC.blue], ['other settings, M 0.2', KC.gray], ['CL needed', KC.t2, 'dash'], ['current', KC.blue, 'dot']]);
    CHT.cap.innerHTML = 'Critical angle of attack <b>' + nf(R.ac, 1) + '°</b>, C<sub>L,max</sub> <b>' + nf(R.cmax, 2) + '</b>' + (M > 0.4 ? ' (at low Mach number ' + nf(AERO.conf[k0][2], 2) + ')' : '') + '. For ' + nf(PF.mass, 0) + ' t and ' + Math.round(R.ias) + ' kt you need: C<sub>L</sub> <b>' + nf(clr, 2) + '</b>, so α <b>' + nf(R.al, 1) + '°</b>.';
  },
  /* Widerstand über der Fahrt: gesamt, parasitär, induziert */
  drag(g) {
    const R = PR, st = Object.assign({}, PF, { prim: 'ias', dAl: 0, gust: 0 }), vs = R.vsn;
    const vM = mToCas(0.86, R.at.p) / KT, x0 = Math.max(100, Math.floor((vs - 8) / 20) * 20), x1 = Math.min(380, Math.ceil(Math.max(vM, R.ias + 20) / 20) * 20);
    const pts = []; for (let i = 0; i <= 100; i++) { st.ias = lerp(Math.max(x0, vs), x1, i / 100); const r = pfSolve(st); if (r.lim) continue; pts.push({ v: st.ias, D: r.D / 1000, p: r.q * AERO.S * (r.cd0 + r.cdw) / 1000, i: r.q * AERO.S * r.cdi / 1000, ld: r.ld }); }
    if (pts.length < 3) return;
    const md = pts.reduce((m, s) => s.D < m.D ? s : m, pts[0]), dmax = Math.min(Math.max.apply(null, pts.map(s => s.D)), md.D * 2.6), ys = nice(dmax, 4), y1 = Math.ceil(dmax / ys) * ys;
    const xs = x1 - x0 > 200 ? 50 : 40, A1 = cAxes(g, { x0, x1, y0: 0, y1, xt: ticks(x0, x1, xs), yt: ticks(0, y1, ys), fx: v => String(v), fy: v => String(Math.round(v)), xl: 'Speed IAS (kt)', yl: 'Drag (kN)' });
    const { P, X, Y } = A1;
    g.fillStyle = 'rgba(140,156,171,.07)'; g.fillRect(P.l + 1, P.t, X(md.v) - P.l - 1, P.b - P.t);
    cClip(g, P);
    const refs = [['V_S ' + Math.round(vs), vs]]; if (350 < x1) refs.push(['V_MO', 350]); const mmo = mToCas(0.84, R.at.p) / KT; if (mmo < x1 && mmo < 350) refs.push(['M_MO', mmo]);
    refs.forEach(q => cLine(g, [[X(q[1]), P.t], [X(q[1]), P.b]], KC.t2, 1, [4, 4]));
    cLine(g, pts.map(s => [X(s.v), Y(s.p)]), KC.orange, 2); cLine(g, pts.map(s => [X(s.v), Y(s.i)]), KC.aqua, 2); cLine(g, pts.map(s => [X(s.v), Y(s.D)]), KC.blue, 2);
    g.restore();
    g.font = KF_L; g.fillStyle = KC.t2; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if (X(md.v) - P.l > 70) g.fillText('Back side', P.l + 6, P.t + 12);
    refs.forEach((q, i) => cTag(g, q[0].replace('_', ''), X(q[1]) + 3, P.b - 8 - i * 15, 'left'));
    cDot(g, X(md.v), Y(md.D), KC.blue, 4); cTag(g, 'VMD ' + Math.round(md.v), X(md.v), Y(md.D) + 14, 'center', KC.t1);
    const cd = R.D / 1000; if (!R.lim && R.ias >= x0 && R.ias <= x1) cDot(g, X(R.ias), Y(Math.min(cd, y1)), KC.t1, 5);
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const v = A1.Xi(CHT.hx), s = pts.reduce((m, q) => Math.abs(q.v - v) < Math.abs(m.v - v) ? q : m, pts[0]);
      cCross(g, P, X(s.v)); [[s.p, KC.orange], [s.i, KC.aqua], [s.D, KC.blue]].forEach(q => { if (q[0] <= y1) cDot(g, X(s.v), Y(q[0]), q[1], 3.5); });
      cTip(tipRow(null, Math.round(s.v) + ' kt · L/D ' + nf(s.ld, 1)) + tipRow(KC.blue, 'gesamt ' + nf(s.D, 0) + ' kN') + tipRow(KC.orange, 'parasitär ' + nf(s.p, 0) + ' kN') + tipRow(KC.aqua, 'induziert ' + nf(s.i, 0) + ' kN'), X(s.v), Y(Math.min(s.D, y1)));
    }
    cLegend([['total', KC.blue], ['parasite', KC.orange], ['induced', KC.aqua], ['current', KC.t1, 'dot']]);
    CHT.cap.innerHTML = 'V<sub>MD</sub> ≈ <b>' + Math.round(md.v) + ' kt</b>, there L/D ≈ <b>' + nf(md.ld, 1) + '</b>. Now ' + Math.round(R.ias) + ' kt: L/D <b>' + nf(R.ld, 1) + '</b>, drag <b>' + kN(R.D) + '</b>' +
      (R.ias < md.v - 3 ? '. Back side of the curve: slower means more thrust.' : '.') + (R.cdw * R.q * AERO.S > 2000 ? ' Wave drag <b>' + kN(R.cdw * R.q * AERO.S) + '</b>.' : '');
  },
  /* Buffet-Grenzen über Machzahl und Höhe */
  mach(g) {
    const R = PR, key = PF.mass.toFixed(1);
    if (!CHT.env[key]) CHT.env = { [key]: { a: pfEnvelope(PF.mass, 1), b: pfEnvelope(PF.mass, 1.3) } };
    const E = CHT.env[key], A1 = cAxes(g, { x0: 0.3, x1: 0.9, y0: 100, y1: 450, xt: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], yt: [100, 150, 200, 250, 300, 350, 400, 450], fx: v => nf(v, 1), fy: v => String(v), xl: 'Mach number', yl: 'Flight level FL', pl: 34 });
    const { P, X, Y } = A1, top = e => e.filter(q => q.lo != null).pop();
    const loop = e => { const a = e.filter(q => q.lo != null); return a.map(q => [X(q.lo), Y(q.h / 100)]).concat(a.slice().reverse().map(q => [X(q.hi), Y(q.h / 100)])); };
    cClip(g, P);
    const vmo = []; for (let h = 10000; h <= 45000; h += 500) vmo.push([X(casToM(350 * KT, isa(h).p)), Y(h / 100)]);
    cLine(g, vmo, KC.t2, 1, [4, 4]); cLine(g, [[X(0.84), P.t], [X(0.84), P.b]], KC.t2, 1, [4, 4]);
    cLine(g, loop(E.b), KC.orange, 2); cLine(g, loop(E.a), KC.blue, 2);
    g.restore();
    cTag(g, 'MMO', X(0.84) + 3, P.t + 6, 'left'); cTag(g, 'VMO', X(casToM(350 * KT, isa(14000).p)) - 3, Y(140), 'right');
    const t1 = top(E.a), t2 = top(E.b);
    if (t1) cTag(g, 'FL ' + Math.round(t1.h / 100), X((t1.lo + t1.hi) / 2), Y(t1.h / 100) - 9, 'center', KC.t1);
    const ok = PF.alt >= 10000; if (ok) cDot(g, X(clamp(R.M, 0.3, 0.9)), Y(PF.alt / 100), KC.t1, 5);
    if (CHT.hx != null && CHT.hy != null && CHT.hy > P.t && CHT.hy < P.b) {
      const fl = clamp((P.b - CHT.hy) / (P.b - P.t) * 350 + 100, 100, 450), h = Math.round(fl * 100 / 500) * 500, q1 = E.a.filter(q => q.h === h)[0], q2 = E.b.filter(q => q.h === h)[0];
      g.save(); g.strokeStyle = 'rgba(227,234,240,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(P.l, Math.round(Y(h / 100)) + 0.5); g.lineTo(P.r, Math.round(Y(h / 100)) + 0.5); g.stroke(); g.restore();
      const f = q => q && q.lo != null ? 'M ' + nf(q.lo, 2) + '–' + nf(q.hi, 2) : 'no flight possible';
      cTip(tipRow(null, 'FL ' + Math.round(h / 100)) + tipRow(KC.blue, '1 g: ' + f(q1)) + tipRow(KC.orange, '1.3 g: ' + f(q2)), CHT.hx, Y(h / 100));
    }
    cLegend([['Buffet limits 1 g', KC.blue], ['with 0.3 g margin (1.3 g)', KC.orange], ['MMO, VMO', KC.t2, 'dash'], ['current', KC.t1, 'dot']]);
    CHT.cap.innerHTML = 'At <b>' + nf(PF.mass, 0) + ' t</b> the buffet limits meet at <b>FL ' + (t1 ? Math.round(t1.h / 100) : '–') + '</b>, with 0.3 g margin at <b>FL ' + (t2 ? Math.round(t2.h / 100) : '–') + '</b>.' +
      (ok ? ' Now M ' + nf(R.M, 2) + ' auf ' + ftTxt(PF.alt) + ': buffet starts at <b>' + nf(R.nBuf, 2) + ' g</b>.' : ' Below FL 100 the point is not drawn.');
  },
  /* Kurvenflug: Lastvielfaches und Anstieg der Überziehgeschwindigkeit */
  turn(g) {
    const R = PR, A1 = cAxes(g, { x0: 0, x1: 80, y0: 1, y1: 5, xt: [0, 15, 30, 45, 60, 75], yt: [1, 2, 3, 4, 5], fx: v => v + '°', fy: v => String(v), xl: 'Bank φ', yl: 'Factor' });
    const { P, X, Y } = A1, n = p => 1 / Math.cos(p * D2R), pts = f => { const a = []; for (let p = 0; p <= 80; p += 1) a.push([X(p), Y(Math.min(5.3, f(p)))]); return a; };
    cClip(g, P);
    cLine(g, [[P.l, Y(2.5)], [P.r, Y(2.5)]], KC.t2, 1, [4, 4]); 
    cLine(g, pts(p => Math.sqrt(n(p))), KC.orange, 2); cLine(g, pts(n), KC.blue, 2);
    g.restore();
    cTag(g, '2.5 g', P.l + 4, Y(2.5) - 9, 'left');
    const p0 = R.phi; cDot(g, X(p0), Y(Math.sqrt(n(p0))), KC.orange, 4.5); cDot(g, X(p0), Y(Math.min(5, n(p0))), KC.blue, 5);
    const tasK = R.tas / KT;
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const p = clamp(Math.round(A1.Xi(CHT.hx)), 0, 80), nn = n(p), rr = p > 0 ? R.tas * R.tas / (G0 * Math.tan(p * D2R)) : Infinity;
      cCross(g, P, X(p)); cDot(g, X(p), Y(Math.min(5, nn)), KC.blue, 3.5); cDot(g, X(p), Y(Math.sqrt(nn)), KC.orange, 3.5);
      cTip(tipRow(null, 'φ ' + p + '°') + tipRow(KC.blue, 'n ' + nf(nn, 2) + ' g') + tipRow(KC.orange, 'V_S × ' + nf(Math.sqrt(nn), 2)) + (p > 0 ? tipRow(null, 'Radius ' + nf(rr / 1000, 1) + ' km') : ''), X(p), Y(Math.min(5, nn)));
    }
    cLegend([['Load factor n = 1/cos φ', KC.blue], ['Factor on V_S = √n', KC.orange], ['Load limit 2.5 g', KC.t2, 'dash']].map(q => [sub(q[0]), q[1], q[2]]));
    CHT.cap.innerHTML = 'φ <b>' + nf(p0, 0) + '°</b>: n <b>' + nf(R.nz, 2) + ' g</b>, V<sub>S</sub> <b>' + Math.round(R.vsn) + ' kt</b> instead of ' + Math.round(R.vs1) + ' kt' +
      (p0 > 0.5 ? '. At ' + Math.round(tasK) + ' kt TAS: radius <b>' + nf(R.radius / 1000, 1) + ' km</b>, rate of turn <b>' + nf(R.rate, 1) + '°/s</b>.' : '. Set the bank to see radius and rate of turn.');
  },
  /* Antwort auf eine Böe: Störung des Anstellwinkels über der Zeit */
  stab(g) {
    const R = PR, runs = STAB.runs, big = runs.some(r => r.pts.some(p => Math.abs(p[1]) > 5.5)), ym = big ? 15 : 6;
    const A1 = cAxes(g, { x0: 0, x1: 12, y0: -ym, y1: ym, xt: [0, 2, 4, 6, 8, 10, 12], yt: big ? [-15, -10, -5, 0, 5, 10, 15] : [-6, -4, -2, 0, 2, 4, 6], fx: v => v + ' s', fy: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), xl: 'Time after the gust', yl: 'Change Δα (°)' });
    const { P, X, Y } = A1;
    g.strokeStyle = KC.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(P.l, Math.round(Y(0)) + 0.5); g.lineTo(P.r, Math.round(Y(0)) + 0.5); g.stroke();
    cClip(g, P);
    runs.forEach((r, i) => { if (r !== STAB.cur || i < runs.length - 1) cLine(g, r.pts.map(p => [X(p[0]), Y(p[1])]), KC.gray, 1.5); });
    const cur = runs[runs.length - 1]; if (cur) cLine(g, cur.pts.map(p => [X(p[0]), Y(p[1])]), KC.blue, 2);
    g.restore();
    runs.forEach((r, i) => { const p = r.pts[r.pts.length - 1]; if (p) cTag(g, 'CG ' + nf(r.cg, 0) + ' %', Math.min(X(p[0]) + 4, P.r - 52), clamp(Y(p[1]), P.t + 7, P.b - 7) + (i === runs.length - 1 ? 0 : -12 * (runs.length - 1 - i)), 'left', i === runs.length - 1 ? KC.t1 : KC.t2); });
    if (!runs.length) { g.font = KF_L; g.fillStyle = KC.t2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('«Trigger gust» starts a test.', (P.l + P.r) / 2, Y(ym * 0.55)); }
    if (cur && CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const t = A1.Xi(CHT.hx), p = cur.pts.reduce((m, q) => Math.abs(q[0] - t) < Math.abs(m[0] - t) ? q : m, cur.pts[0]);
      cCross(g, P, X(p[0])); cDot(g, X(p[0]), Y(p[1]), KC.blue, 3.5); cTip(tipRow(KC.blue, nf(p[0], 1) + ' s · Δα ' + deg(p[1])), X(p[0]), Y(p[1]));
    }
    cLegend(runs.length > 1 ? [['last test', KC.blue], ['earlier tests', KC.gray]] : runs.length ? [['Test', KC.blue]] : []);
    const sm = R.sm * 100;
    CHT.cap.innerHTML = 'Static margin now <b>' + nf(sm, 0) + ' % MAC</b> (CG ' + nf(PF.cg, 0) + ' %, NP ' + nf(R.npP, 0) + ' %): ' +
      (sm > 10 ? 'stable, the disturbance dies out quickly.' : sm > 2 ? 'weakly stable, slow and soft return.' : sm > -0.5 ? 'neutral, the disturbance remains.' : 'unstable, the angle of attack keeps growing.');
  },
  /* Profil mit Druckverteilung, Druckpunkt und Stoss */
  profil(g) {
    const R = PR, Wd = CHT.w, Hd = CHT.h, k = R.conf, cf = CONF[k], sl = cf[0] / 25, fl = Math.min(1, cf[1] / 30);
    const c = Math.min(Wd - 70, 250), xo = (Wd - c) / 2 + 10, yo = Hd * 0.6, al = R.aI * D2R, ca = Math.cos(-al), sa = Math.sin(-al);
    const tc = 0.115, cam = x => x < 0.4 ? 0.02 / 0.16 * (0.8 * x - x * x) : 0.02 / 0.36 * (0.2 + 0.8 * x - x * x);
    const yt = x => 5 * tc * (0.2969 * Math.sqrt(Math.max(0, x)) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
    const rot = (p, o, a, t) => { const dx = p[0] - o[0], dy = p[1] - o[1], c1 = Math.cos(a), s1 = Math.sin(a); return [o[0] + dx * c1 - dy * s1 + t[0], o[1] + dx * s1 + dy * c1 + t[1]]; };
    const slatT = p => sl ? rot(p, [0.14, -0.01], -cf[0] * D2R * 0.8, [-0.03 * sl, -0.025 * sl]) : p, flapT = p => fl ? rot(p, [0.74, -0.03], -cf[1] * D2R, [0.07 * fl, -0.02 * fl]) : p;
    const el = x => sl && x < 0.13 ? slatT : fl && x > 0.76 ? flapT : (p => p);
    const pt = (x, s) => { const p = [x, cam(x) + s * yt(x)]; return el(x)(p); };
    const scr = p => { const dx = p[0] - 0.25, dy = p[1]; return [xo + (0.25 + dx * ca - dy * sa) * c, yo - (dx * sa + dy * ca) * c]; };
    const poly = (a, b, close) => { const P2 = []; for (let i = 0; i <= 40; i++) P2.push(scr(pt(lerp(a, b, i / 40), 1))); for (let i = 40; i >= 0; i--) P2.push(scr(pt(lerp(a, b, i / 40), -1))); return P2; };
    /* Druckbeiwerte: Anteil aus dem Anstellwinkel (Spitze an der Vorderkante) und aus der Wölbung, Dickenanteil auf beiden Seiten gleich */
    const cmac = AERO.conf[k][4] - 0.06 * sstep(R.mc, R.mc + 0.12, R.M), clc = 4 * Math.abs(cmac), cla = R.cl - clc;
    const sep = R.aI > R.ac - 2 ? clamp(1 - (R.aI - (R.ac - 2)) / 5, 0.08, 1) : 1, sepS = R.buf === 'high' ? R.xs : 1, xsep = Math.min(sep, sepS);
    const cpS = R.M > 0.3 ? (2 / (1.4 * R.M * R.M)) * (Math.pow((2 + 0.4 * R.M * R.M) / 2.4, 3.5) - 1) : -9;
    const Cp = x => {
      const xx = clamp(x, 0.015, 0.995), dcp = cla * (2 / PI) * Math.sqrt((1 - xx) / xx) + clc * (8 / PI) * Math.sqrt(xx * (1 - xx)), th = 0.22 * Math.sin(PI * xx) * (1 - 0.5 * xx);
      let u = -0.68 * dcp - th; const l = 0.32 * dcp - th;
      if (R.shock > 0.02) { const kk = R.shock; if (xx < R.xs) u = lerp(u, Math.min(u, cpS * 1.15), kk); else u = lerp(u, u * 0.55, kk); }
      if (xx > xsep) { const us = -0.68 * (cla * (2 / PI) * Math.sqrt((1 - xsep) / xsep) + clc * (8 / PI) * Math.sqrt(xsep * (1 - xsep))) - 0.1; u = lerp(u, Math.max(us, -0.6) * 0.5, 1); }
      return [u, l];
    };
    /* Anströmung */
    g.save(); g.strokeStyle = KC.t2; g.fillStyle = KC.t2; g.lineWidth = 1.5;
    [-28, 0, 28].forEach(dy => { const y = yo - 20 + dy, x1 = xo - 14; g.beginPath(); g.moveTo(6, y); g.lineTo(x1 - 6, y); g.stroke(); g.beginPath(); g.moveTo(x1, y); g.lineTo(x1 - 7, y - 3.5); g.lineTo(x1 - 7, y + 3.5); g.closePath(); g.fill(); });
    g.restore();
    /* Sehne und Winkel */
    const le = scr([0, 0]), te = scr([1, 0]);
    cLine(g, [[le[0] - (te[0] - le[0]) * 0.22, le[1] - (te[1] - le[1]) * 0.22], te], KC.t2, 1, [3, 4]);
    /* Druckpfeile */
    const ar = (p, n, L, out, col) => {
      if (L < 1.5) return; const a = out ? p : [p[0] + n[0] * L, p[1] + n[1] * L], b = out ? [p[0] + n[0] * L, p[1] + n[1] * L] : p, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], h = Math.min(5, L * 0.45);
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] - d[0] * h * 0.6, b[1] - d[1] * h * 0.6); g.stroke();
      g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - d[0] * h - d[1] * h * 0.5, b[1] - d[1] * h + d[0] * h * 0.5); g.lineTo(b[0] - d[0] * h + d[1] * h * 0.5, b[1] - d[1] * h - d[0] * h * 0.5); g.closePath(); g.fill();
    };
    const SC = 30, env = { u: [], l: [] };
    const XS = [0.02, 0.045, 0.08, 0.12, 0.17, 0.23, 0.29, 0.35, 0.41, 0.47, 0.53, 0.59, 0.65, 0.71, 0.79, 0.86, 0.93];
    XS.forEach(x => {
      const cp = Cp(x);
      [[1, cp[0]], [-1, cp[1]]].forEach(q => {
        const s = q[0], v = q[1], p = scr(pt(x, s)), p2 = scr(pt(x + 0.004, s)), t = [p2[0] - p[0], p2[1] - p[1]], tl = Math.hypot(t[0], t[1]) || 1;
        let n = [t[1] / tl, -t[0] / tl]; if (s < 0) n = [-n[0], -n[1]];
        const L = Math.min(78, Math.abs(v) * SC), suction = v < 0;
        ar(p, n, L, suction, suction ? KC.blue : KC.orange);
        (s > 0 ? env.u : env.l).push([p[0] + n[0] * L, p[1] + n[1] * L]);
      });
    });
    g.globalAlpha = 0.55; cLine(g, env.u, KC.blue, 1); cLine(g, env.l, KC.orange, 1); g.globalAlpha = 1;
    /* Profil zeichnen */
    const fillP = P2 => { g.beginPath(); P2.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = '#c9d3dc'; g.fill(); g.strokeStyle = '#0c131b'; g.lineWidth = 1; g.stroke(); };
    if (sl) fillP(poly(0, 0.13)); fillP(poly(sl ? 0.035 : 0, fl ? 0.76 : 1)); if (fl) fillP(poly(0.765, 1));
    /* Abgelöste Strömung */
    if (xsep < 0.97) {
      g.save(); g.strokeStyle = KC.t2; g.lineWidth = 1.2; g.beginPath();
      for (let i = 0; i <= 30; i++) { const x = lerp(xsep, 1, i / 30), p = scr(pt(x, 1)), h = 7 + 10 * (x - xsep) / (1 - xsep + 1e-6); g.lineTo(p[0] + Math.sin(i * 1.7) * 2.5, p[1] - h + Math.sin(i * 2.3) * 3); }
      g.stroke(); g.restore(); const p = scr(pt((xsep + 1) / 2, 1)); cTag(g, 'separated', p[0], p[1] - 26, 'center');
    }
    /* Stoss */
    if (R.shock > 0.05) { const p = scr(pt(R.xs, 1)), q = scr([R.xs, 0.32]); cLine(g, [p, [p[0] + (q[0] - p[0]) * 0.55, p[1] + (q[1] - p[1]) * 0.55]], KC.t1, 2.5); cTag(g, 'Shock', p[0] + 4, p[1] - 34, 'left', KC.t1); }
    /* Auftrieb im Druckpunkt, AC */
    const xcp = clamp(R.cpP / 100, -0.2, 1.2), cpp = scr([xcp, 0]), Ll = clamp(R.cl * 46, 14, 96);
    g.strokeStyle = KC.lift; g.fillStyle = KC.lift; g.lineWidth = 3; g.beginPath(); g.moveTo(cpp[0], cpp[1]); g.lineTo(cpp[0], cpp[1] - Ll + 7); g.stroke();
    g.beginPath(); g.moveTo(cpp[0], cpp[1] - Ll); g.lineTo(cpp[0] - 5.5, cpp[1] - Ll + 10); g.lineTo(cpp[0] + 5.5, cpp[1] - Ll + 10); g.closePath(); g.fill();
    cDot(g, cpp[0], cpp[1], KC.lift, 4); const acp = scr([R.acP / 100, 0]); cDot(g, acp[0], acp[1], KC.t2, 3);
    cTag(g, 'CP ' + nf(R.cpP, 0) + ' %', cpp[0] + 8, cpp[1] - Ll + 6, 'left', KC.t1);
    cTag(g, 'AC', acp[0], acp[1] + 14, 'center');
    cTag(g, 'α ' + deg(R.aI), 8, yo + 22, 'left', KC.t1); cTag(g, 'Airflow', 8, yo - 58, 'left');
    if (CHT.hx != null) {
      const x = clamp((CHT.hx - xo) / c, 0.02, 0.98), cp = Cp(x), p = scr(pt(x, 1));
      cCross(g, { t: 4, b: Hd - 4 }, p[0]);
      cTip(tipRow(null, 'x/c ' + nf(x * 100, 0) + ' %') + tipRow(KC.blue, 'Cp upper ' + (cp[0] < 0 ? '−' : '+') + nf(Math.abs(cp[0]), 2)) + tipRow(KC.orange, 'Cp lower ' + (cp[1] < 0 ? '−' : '+') + nf(Math.abs(cp[1]), 2)), p[0], 40);
    }
    cLegend([['Suction (low pressure)', KC.blue], ['Overpressure', KC.orange], ['Lift at the centre of pressure', KC.lift]]);
    CHT.cap.innerHTML = 'C<sub>L</sub> <b>' + nf(R.cl, 2) + '</b>, centre of pressure at <b>' + nf(R.cpP, 0) + ' %</b> of chord, AC at ' + nf(R.acP, 0) + ' %. ' +
      (R.shock > 0.05 ? 'Locally supersonic up to the shock at ' + nf(R.xs * 100, 0) + ' %; behind it the pressure jumps up.' : xsep < 0.97 ? 'The flow separates ' + nf(xsep * 100, 0) + ' % of chord.' : 'More angle of attack moves the centre of pressure forwards.');
  }
};
const CHART_SUB = { cl: 'Lift versus angle of attack', drag: 'Drag versus speed', mach: 'Buffet limits', turn: 'Turning flight', stab: 'Response to a gust', profil: 'Pressure distribution on the aerofoil' };
function drawChart() {
  if (S.mode !== 'pof') return;
  document.querySelectorAll('#chartSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === PF.chart));
  CHT.sub.textContent = CHART_SUB[PF.chart] || '';
  const g = cBegin(); if (!g) return;
  CHT.tipOn = false; (CHARTS[PF.chart] || CHARTS.drag)(g);
  if (!CHT.tipOn) CHT.tip.hidden = true;
}
CHT.cv.addEventListener('pointermove', e => { const r = CHT.cv.getBoundingClientRect(); CHT.hx = e.clientX - r.left; CHT.hy = e.clientY - r.top; drawChart(); });
CHT.cv.addEventListener('pointerleave', () => { CHT.hx = CHT.hy = null; drawChart(); });
new ResizeObserver(() => drawChart()).observe(CHT.cv);
/* ====================== START ====================== */
FUEL.plane.constant = lerp(-1.80, 0.05, A.fuel / 100);
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim(); drawMCDU(DU.mcdu); drawDU(1e9);
/* Startzustand: Parkposition, Türen zu (Dejan 15.12.2026), APU läuft schon */
A.door = 0; A.apuFlap = 1; A.apuN = 1; systems(0); applyAnim(); drawDU(2e9);
$('load').classList.add('done');
window.A321 = {
  camera, controls, scene, renderer, comps, byId, T, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear,
  setMode, showSysDoc, loadLesson, SYSDOC, LESSONS, PF, pr: () => PR, drawChart, setPF: o => { Object.assign(PF, o); PR = pfSolve(PF); pofSync(); },
  touch: () => { shadowDirty = true; dirty = true; }, shadow: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.READY = true;
/* ---------- Bedienung zeigt, was sich bewegt (gemeinsam für die Flugzeugseiten) ----------
   Dejan 16.12.2026: Nach dem Anklicken eines Teils blieb die Kamera dort; fuhr man dann im Reiter «Controls» das
   Fahrwerk aus, sah man es nicht. Jetzt: Ein Knopf der Bedienung blendet die betroffenen Teile ein und fliegt die
   Kamera hin, wenn diese nicht schon gut im Bild sind. Wird von build.sh nach js/*.js in init() angehängt. */
const ZEIGEN = {
  gearBtn: { ids: ['hauptfahrwerk', 'rumpffahrwerk', 'bugfahrwerk'], dir: [-0.5, 0.06, 0.86] },
  doorBtn: { ids: ['tueren'], dir: [-0.25, 0.12, 0.96] },
  gsBtn: { ids: ['spoiler'], dir: [0.55, 0.62, 0.56] },
  revBtn: { ids: ['gondel'], dir: [0.62, 0.18, 0.76] }
};
function zeigeTeile(z) {
  const cs = z.ids.map(id => comps.filter(c => c.id === id)[0]).filter(Boolean); if (!cs.length) return;
  let neu = false;
  cs.forEach(c => { if (!c.vis) { c.vis = true; neu = true; } if (c.ghost) { c.ghost = false; applyGhost(c); neu = true; } });
  if (neu) { S.preset = null; applyVis(); }
  const b = new T.Box3(); cs.forEach(c => b.expandByObject(c.g)); if (b.isEmpty()) return;
  /* schon gut im Bild? Mittelpunkt und Ecken im Sichtfeld, Teil gross genug, Kamera aussen */
  camera.updateMatrixWorld(); const ctr = b.getCenter(V()), size = b.getSize(V()).length();
  let drin = !S.inside;
  if (drin) {
    const pts = [ctr, V(b.min.x, b.min.y, b.min.z), V(b.max.x, b.min.y, b.max.z), V(b.min.x, b.max.y, b.max.z), V(b.max.x, b.max.y, b.min.z)];
    for (const p of pts) { const q = p.clone().project(camera); if (q.z > 1 || Math.abs(q.x) > 0.95 || Math.abs(q.y) > 0.95) { drin = false; break; } }
    if (drin) { const d = camera.position.distanceTo(ctr), px = size / (2 * d * Math.tan(camera.fov * D2R / 2)); if (px < 0.12) drin = false; }
    if (drin) drin = sichtbar(cs);
  }
  if (drin) return;
  if (S.inside) setInside(false);
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const dir = V(z.dir[0], z.dir[1], z.dir[2]).normalize();
  flyTo(ctr.clone().addScaledVector(dir, Math.max(6, distFor(size * 1.15))), ctr); S.view = null; syncBar(); dirty = true;
}
/* verdeckt? Strahlen von der Kamera zu einigen Bauteilen der Gruppe: trifft der erste sichtbare Treffer die Gruppe? */
const zRay = new T.Raycaster();
function sichtbar(cs) {
  const ms = []; cs.forEach(c => c.g.traverseVisible(o => { if (o.isMesh) ms.push(o); })); if (!ms.length) return false;
  const n = Math.min(8, ms.length), alle = comps.filter(c => c.vis).map(c => c.g); let gesehen = 0;
  const offen = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material; return !(m && m.transparent && m.opacity < 0.5); };
  const zuGruppe = o => { for (let x = o; x; x = x.parent) for (const c of cs) if (c.g === x) return true; return false; };
  for (let i = 0; i < n; i++) {
    const m = ms[Math.floor(i * ms.length / n)], p = new T.Box3().setFromObject(m).getCenter(V());
    const d = p.clone().sub(camera.position), L = d.length(); zRay.set(camera.position, d.normalize()); zRay.camera = camera; zRay.far = L + 0.5;
    const h = zRay.intersectObjects(alle, true).filter(x => !x.object.isSprite && offen(x.object))[0];
    if (h && zuGruppe(h.object)) gesehen++;
  }
  return gesehen >= Math.max(1, Math.ceil(n * 0.3));
}
Object.keys(ZEIGEN).forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener('click', () => zeigeTeile(ZEIGEN[id])); });
}
function start() { try { init(); } catch (e) { console.error('INITERR ' + (e && e.stack || e)); var el = document.getElementById('err'); if (el) { el.style.display = 'flex'; } var l = document.getElementById('load'); if (l) l.classList.add('done'); } }
var fl = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('500 40px "Barlow Condensed"')]) : Promise.resolve();
Promise.race([fl, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { requestAnimationFrame(function () { setTimeout(start, 30); }); }, function () { setTimeout(start, 30); });
})();
