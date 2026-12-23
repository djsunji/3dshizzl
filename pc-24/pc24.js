/* Pilatus PC-24, interaktives Systemmodell (Lehrmodell, ATPLReady-Lackierung) */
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
const GY = -2.00;                        // Boden (Reifenaufstandsfläche) im Raum
/* Der PC-24 steht am Boden mit rund 1,1° gesenkter Nase (aus Fotos). Das Flugzeug ist in seinen eigenen Achsen gebaut; die Neigung bekommt die Gruppe FLY (07e).
   gyAt = Bodenhöhe im Flugzeugsystem an der Station x */
const TILT = 1.1 * PI / 180, gyAt = x => GY - (x - 8.68) * Math.tan(TILT);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-7, 3.6, 14);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(8.2, 0, 0);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.3; controls.maxDistance = 110;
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

/* ---------- Rumpfstationen ----------
   Rumpf, Türen, Kabine und Anlagen sind auf einem Bauraster x gezeichnet. Die wirklichen Stationen stammen aus vermessenen Fotos
   (Kameralage aus 14 bekannten Punkten zurückgerechnet): XT rechnet Raster in Station um, XO zurück. Solange WARP.on gilt, nehmen die
   Querschnittsfunktionen Rasterwerte an, und comp.add und pivot setzen die fertigen Teile auf die wirkliche Station. */
const WARP = { on: false };
const XTP = [[0, 0], [0.72, 0.72], [1.5, 1.34], [2.0, 1.78], [3.75, 3.53], [4.2, 4.05], [5.05, 4.90], [9.78, 9.20], [11.03, 10.45], [11.25, 10.65], [15.9, 15.20]];
const xMap = (i, o) => v => { if (v <= 0) return v; let k = 0; while (k < XTP.length - 2 && v > XTP[k + 1][i]) k++; const a = XTP[k], b = XTP[k + 1]; return a[o] + (v - a[i]) * (b[o] - a[o]) / (b[i] - a[i]); };
const XT = xMap(0, 1), XO = xMap(1, 0);
const xs_ = x => WARP.on ? XT(x) : x;      // Eingabe der Querschnittsfunktionen in wirkliche Station
function warpGeo(g) { if (g.userData.xt) return g; g.userData.xt = true; const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, XT(p.getX(i))); p.needsUpdate = true; return g; }

/* ---------- Bauteil-Register ---------- */
const comps = [], byId = {};
function comp(d) {
  const c = Object.assign({ vis: true, ghost: false, mats: [], clip: false, label: true, facts: [], parts: [], anchor: [0, 0, 0], color: 0xcccccc, cast: false, recv: false }, d);
  c.g = new T.Group(); c.g.name = c.id; root.add(c.g);
  c.m = (col, o) => { const m = mat(col, o); c.mats.push(m); return m; };
  c.add = (geo, m, parent, sub, o) => {
    if (WARP.on && c.id !== 'cockpit') warpGeo(geo);
    const me = new T.Mesh(geo, m); if (sub) me.userData.sub = sub;
    me.castShadow = o && o.cast != null ? o.cast : c.cast; me.receiveShadow = o && o.recv != null ? o.recv : c.recv;
    (parent || c.g).add(me); return me;
  };
  if (WARP.on) c.anchor = [XT(c.anchor[0]), c.anchor[1], c.anchor[2]];
  comps.push(c); byId[c.id] = c; return c;
}
/* Drehgelenk: Gruppe um die Achse A->B; Teile im inneren Knoten behalten Weltkoordinaten */
function pivot(parent, A, B, side) {
  if (WARP.on) { A = V(XT(A.x), A.y, A.z); B = V(XT(B.x), B.y, B.z); }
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
const LEN = 16.80;
const FLEN = 15.20;                       // Ende des Heckkonus (wirkliche Station); die Höhenflossenspitze reicht bis 16,80 m
/* Radom: glatte Reihe y0 + k0·√x + k1·x (runde Spitze mit Radius k0²/2), zwischen X1 und X2 weich in die Stützpunkte f */
const radSer = (f, y0, k, X1, X2) => x => {
  if (x >= X2) return f(x);
  const q = Math.max(0, x), v = y0 + k[0] * Math.sqrt(q) + k[1] * q;
  if (x <= X1) return v;
  const u = (x - X1) / (X2 - X1);
  return v + (f(x) - v) * u * u * u * (10 - 15 * u + 6 * u * u);
};
/* Pilatus PC-24: Kabinenrumpf rund 1,84 m breit und 1,88 m hoch (innen 1,69 × 1,55 m mit flachem Boden), spitze, gesenkte Nase,
   Heck mit Aufwärtsschwung, stumpf unter dem Seitenruder endend. Länge, Kabinenmasse und Türen nach Pilatus; die Kurven dazwischen sind
   an Fotos der VH-JMU und der HB-VLX mit zurückgerechneter Kameralage abgelesen (Stützpunkte in wirklichen Stationen) */
const RF = 0.94, RW = 0.92, inX = f => x => f(xs_(x));
const FT = inX(radSer(pchip([[0.10, -0.480], [0.25, -0.395], [0.53, -0.265], [1.00, -0.050], [1.40, 0.110], [1.78, 0.262], [2.00, 0.385], [2.30, 0.570], [2.60, 0.725], [2.90, 0.840], [3.25, 0.915], [3.70, RF], [10.9, RF], [12.0, 0.915], [13.0, 0.850], [14.0, 0.750], [14.7, 0.655], [15.20, 0.560]]), -0.63, [0.36, 0.30], 0.10, 0.42));
const FB = inX(radSer(pchip([[0.10, -0.735], [0.25, -0.795], [0.43, -0.838], [0.80, -0.885], [1.30, -0.912], [2.00, -0.930], [3.0, -RF], [10.0, -RF], [10.8, -0.880], [11.7, -0.725], [12.4, -0.555], [13.4, -0.290], [14.2, -0.065], [14.8, 0.110], [15.20, 0.240]]), -0.63, [-0.30, -0.14], 0.10, 0.42));
const FW = inX(radSer(pchip([[0.10, 0.130], [0.25, 0.225], [0.40, 0.305], [0.70, 0.430], [1.05, 0.560], [1.45, 0.680], [1.88, 0.770], [2.38, 0.838], [3.0, 0.890], [3.8, RW], [10.0, RW], [11.0, 0.880], [12.0, 0.770], [13.0, 0.590], [13.9, 0.385], [14.7, 0.215], [15.20, 0.125]]), 0, [0.36, 0.30], 0.10, 0.42));
const NU = inX(pchip([[0, 2], [1.6, 2], [2.6, 2.04], [4.0, 2.18], [10.8, 2.18], [12.9, 2], [17, 2]]));
const NL = inX(pchip([[0, 2], [1.0, 2.1], [2.2, 2.3], [10.4, 2.3], [12.9, 2], [17, 2]]));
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
const FLOOR = -0.68;                      // Oberkante Kabinenboden
const skinUV = (xx, t) => [(WARP.on ? xx : XO(xx)) / LEN, (t + PI / 2) / TAU];
/* PC-24: Kopie von gemeinsam/volumenwolken.js ohne module.exports */
/* ---------- Volumenwolken: Ballen-Liste → 3D-Dichtefeld → Raymarching (Dejan 16.12.2026: nie mehr Wolken aus Kugeln) ----------
     const W = makeVolumenWolke(T, liste, { sun: V(…), uniforms: {…} });   // null ohne WebGL2 → alte Darstellung behalten
     scene.add(W.mesh);
   liste: [[x, y, z, rx, ry, rz, licht 0..1, auftritt 0..1], …] wie bisher für die Ballen (Mittelpunkt und Halbachsen).
   Die Ballen werden nicht gezeichnet: sie werden in ein Gitter (bis 96 Zellen je Achse) eingetragen, das ergibt die
   Grobform. Beim Zeichnen läuft ein Strahl durch den Kasten, die Form wird von 3D-Rauschen (Perlin-Worley) angefressen
   (quellende Ränder statt Kugeln), Licht nach Beer-Lambert zur Sonne, unten grau, oben hell.
   Uniforms, die von aussen gesetzt werden dürfen (gleiche Namen wie bei den alten Ballen-Shadern):
     uOp (Deckkraft), uProg (0..1: Ballen mit auftritt < uProg sind da: die Wolke wächst), uDark (Nachtfarben),
     uFlash (Blitz von innen), uTint (Farbe), uSun (Richtung zur Sonne), uT (Zeit, s).
   Wer schon Uniform-Objekte hat, gibt sie in o.uniforms mit: dieselben Objekte werden übernommen.
   o.density (Auslöschung je Bildeinheit bei voller Dichte, Standard 9 / Grösse des kleinsten Ballens),
   o.noise (Rauschfrequenz je Einheit), o.steps, o.logdepth (true: Chunks für logarithmicDepthBuffer),
   o.colorChunks (true: Tonemapping und Farbraum wie bei Standardmaterialien). Läuft mit three r147 (WebGL2). */
function makeVolumenWolke(T, list, o) {
  o = o || {};
  const D3 = T.Data3DTexture || T.DataTexture3D;
  if (!D3 || !list || !list.length) return null;
  if (o.renderer && o.renderer.capabilities && !o.renderer.capabilities.isWebGL2) return null;
  // ---- Rauschen: 48³, kachelbar, Worley (quellend) gemischt mit Wertrauschen, einmal für alle Wolken ----
  if (!makeVolumenWolke.noise) {
    const N = 48, raw = new Float32Array(N * N * N), data = new Uint8Array(N * N * N);
    let s = 4242; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const grids = [3, 6, 12].map(c => { const a = new Float32Array(c * c * c * 3); for (let i = 0; i < a.length; i++) a[i] = R(); return { c, a }; });
    const worley = (x, y, z, g) => {
      const c = g.c, px = x * c, py = y * c, pz = z * c, ix = Math.floor(px), iy = Math.floor(py), iz = Math.floor(pz); let d = 9;
      for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = ix + i, cy = iy + j, cz = iz + k, w = ((((cz % c) + c) % c * c + ((cy % c) + c) % c) * c + ((cx % c) + c) % c) * 3;
        const dx = cx + g.a[w] - px, dy = cy + g.a[w + 1] - py, dz = cz + g.a[w + 2] - pz, e = dx * dx + dy * dy + dz * dz; if (e < d) d = e;
      }
      return Math.sqrt(d);
    };
    const vh = (x, y, z, p) => { x = ((x % p) + p) % p; y = ((y % p) + p) % p; z = ((z % p) + p) % p; let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const vn = (x, y, z, p) => {
      const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz); let r = 0;
      for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) r += vh(ix + i, iy + j, iz + k, p) * (i ? sx : 1 - sx) * (j ? sy : 1 - sy) * (k ? sz : 1 - sz);
      return r;
    };
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, w = z / N;
      const wf = (1 - worley(u, v, w, grids[0])) * 0.625 + (1 - worley(u, v, w, grids[1])) * 0.25 + (1 - worley(u, v, w, grids[2])) * 0.125;
      const pf = vn(u * 4, v * 4, w * 4, 4) * 0.55 + vn(u * 8, v * 8, w * 8, 8) * 0.3 + vn(u * 16, v * 16, w * 16, 16) * 0.15;
      raw[(z * N + y) * N + x] = wf * 0.7 + pf * 0.3;
    }
    const so = Float32Array.from(raw).sort(), lo = so[Math.floor(so.length * 0.01)], hi = so[Math.floor(so.length * 0.99)];
    for (let i = 0; i < raw.length; i++) data[i] = Math.round(Math.max(0, Math.min(1, (raw[i] - lo) / (hi - lo))) * 255);
    const t = new D3(data, N, N, N); t.format = T.RedFormat; t.type = T.UnsignedByteType;
    t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    makeVolumenWolke.noise = t;
  }
  // ---- Grobform: Ballen ins Gitter eintragen (R Dichte, G Auftritt, B Licht) ----
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; let rmin = 1e9;
  for (const p of list) for (let a = 0; a < 3; a++) { const r = p[3 + a] * 1.25; mn[a] = Math.min(mn[a], p[a] - r); mx[a] = Math.max(mx[a], p[a] + r); }
  { const rs = list.map(p => Math.min(p[3], p[5])).sort((a, b) => a - b); rmin = rs[Math.floor(rs.length / 2)]; }
  const ext = [0, 1, 2].map(a => mx[a] - mn[a]), big = Math.max(...ext), MAXN = o.res || 96;
  const cell = Math.max(big / MAXN, Math.cbrt(ext[0] * ext[1] * ext[2] / 600000));
  const n = ext.map(e => Math.max(4, Math.min(MAXN, Math.ceil(e / cell) + 1)));
  const NX = n[0], NY = n[1], NZ = n[2], den = new Float32Array(NX * NY * NZ), rev = new Float32Array(NX * NY * NZ).fill(2), sh = new Float32Array(NX * NY * NZ);
  const ci = (v, a) => (v - mn[a]) / ext[a] * (n[a] - 1);
  for (const p of list) {
    const [x, y, z, rx, ry, rz, li, rv] = p, k = 1.2;
    const x0 = Math.max(0, Math.floor(ci(x - rx * k, 0))), x1 = Math.min(NX - 1, Math.ceil(ci(x + rx * k, 0)));
    const y0 = Math.max(0, Math.floor(ci(y - ry * k, 1))), y1 = Math.min(NY - 1, Math.ceil(ci(y + ry * k, 1)));
    const z0 = Math.max(0, Math.floor(ci(z - rz * k, 2))), z1 = Math.min(NZ - 1, Math.ceil(ci(z + rz * k, 2)));
    for (let iz = z0; iz <= z1; iz++) for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
      const px = mn[0] + ix / (NX - 1) * ext[0], py = mn[1] + iy / (NY - 1) * ext[1], pz = mn[2] + iz / (NZ - 1) * ext[2];
      const q = Math.sqrt(((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 + ((pz - z) / rz) ** 2);
      if (q >= 1.2) continue;
      const f = q <= 0.5 ? 1 : 1 - (q - 0.5) / 0.7, i = (iz * NY + iy) * NX + ix, ff = f * f * (3 - 2 * f);
      if (ff > 0.25 && (rv || 0) < rev[i]) rev[i] = rv || 0;
      if (ff > den[i]) { den[i] = ff; sh[i] = li === undefined ? 0.7 : li; }
    }
  }
  const tex = new Uint8Array(NX * NY * NZ * 4);
  for (let i = 0; i < den.length; i++) { tex[i * 4] = Math.round(den[i] * 255); tex[i * 4 + 1] = Math.round(Math.min(1, rev[i]) * 255); tex[i * 4 + 2] = Math.round(sh[i] * 255); tex[i * 4 + 3] = 255; }
  const shape = new D3(tex, NX, NY, NZ); shape.format = T.RGBAFormat; shape.type = T.UnsignedByteType;
  shape.magFilter = shape.minFilter = T.LinearFilter; shape.wrapS = shape.wrapT = shape.wrapR = T.ClampToEdgeWrapping; shape.unpackAlignment = 1; shape.needsUpdate = true;
  // ---- Material ----
  const U = o.uniforms || {}, un = (k, v) => U[k] || { value: v };
  const uniforms = {
    uOp: un('uOp', 0.92), uProg: un('uProg', 1), uDark: un('uDark', 0), uFlash: un('uFlash', 0), uTint: un('uTint', new T.Color('#ffffff')),
    uSun: un('uSun', o.sun || new T.Vector3(0.4, 0.7, 0.5).normalize()), uT: un('uT', 0),
    tShape: { value: shape }, tNoise: { value: makeVolumenWolke.noise }, uMin: { value: new T.Vector3(mn[0], mn[1], mn[2]) }, uExt: { value: new T.Vector3(ext[0], ext[1], ext[2]) },
    uDens: { value: o.density || 9 / Math.max(0.05, rmin) }, uNoise: { value: o.noise || 0.55 / Math.max(0.05, rmin) }, uSteps: { value: o.steps || (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 100 : 150) }, uLight: { value: Math.max(cell * 1.5, rmin * 0.35) }
  };
  const LD = !!o.logdepth;
  const vs = `varying vec3 vP; varying vec3 vRo;
${LD ? '#include <common>\n#include <logdepthbuf_pars_vertex>' : ''}
void main(){ vP = position; vRo = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
${LD ? '#include <logdepthbuf_vertex>' : ''} }`;
  const fs = `precision highp sampler3D;
uniform sampler3D tShape; uniform sampler3D tNoise; uniform vec3 uMin; uniform vec3 uExt; uniform float uDens; uniform float uNoise; uniform int uSteps; uniform float uLight;
uniform float uOp; uniform float uProg; uniform float uDark; uniform float uFlash; uniform vec3 uTint; uniform vec3 uSun; uniform float uT;
varying vec3 vP; varying vec3 vRo;
${LD ? '#include <logdepthbuf_pars_fragment>' : ''}
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Dichte und Licht (Grobform) an p
vec2 dens(vec3 p){
  vec4 g = texture(tShape, (p - uMin) / uExt);
  float s = g.r * smoothstep(g.g, g.g + 0.07, uProg);
  if (s < 0.02) return vec2(0.0, g.b);
  vec3 q = p * uNoise + vec3(uT * 0.004, -uT * 0.008, 0.0);
  float nz = texture(tNoise, q).r * 0.62 + texture(tNoise, q * 2.3 + 0.37).r * 0.28 + texture(tNoise, q * 5.1 + 0.71).r * 0.1;
  float d = (nz - (1.0 - s) * 0.9) / max(s, 0.05) * 1.3;
  return vec2(clamp(d, 0.0, 1.0), g.b);
}
void main(){
  vec3 ro = vRo, rd = normalize(vP - vRo), bmax = uMin + uExt;
  vec3 t0 = (uMin - ro) / rd, t1 = (bmax - ro) / rd, tmn = min(t0, t1), tmx = max(t0, t1);
  float tn = max(max(max(tmn.x, tmn.y), tmn.z), 0.0), tf = min(min(tmx.x, tmx.y), tmx.z);
  if (tf <= tn) discard;
  float dt = (tf - tn) / float(uSteps), big = max(dt, length(uExt) / float(uSteps));
  dt = min(dt, big * 0.6);
  float t = tn + dt * hash12(gl_FragCoord.xy);
  vec3 L = normalize(uSun); vec3 col = vec3(0.0); float Tr = 1.0;
  for (int i = 0; i < 400; i++) {
    if (t > tf || Tr < 0.02) break;
    vec3 p = ro + rd * t; vec2 dr = dens(p);
    if (dr.x > 0.001) {
      float sl = 0.0; vec3 lp = p; float ls = uLight;
      for (int k = 0; k < 4; k++) { lp += L * ls; sl += dens(lp).x * ls; ls *= 1.7; }
      float sun = exp(-sl * uDens * 0.35), ms = exp(-sl * uDens * 0.08);
      vec3 base = mix(vec3(0.58, 0.63, 0.73), vec3(1.0, 1.0, 0.98), smoothstep(0.0, 0.85, dr.y));
      vec3 lc = uTint * base * (0.4 + 0.55 * sun + 0.18 * ms);
      lc = mix(lc, lc * vec3(0.34, 0.38, 0.52), uDark);
      lc += vec3(0.72, 0.78, 1.0) * uFlash * (1.1 - dr.y * 0.5);
      float a = 1.0 - exp(-dr.x * uDens * dt);
      col += Tr * a * lc; Tr *= 1.0 - a;
      t += dt;
    } else t += dr.x <= 0.0 && texture(tShape, (p - uMin) / uExt).r < 0.02 ? big : dt;
  }
  float al = (1.0 - Tr) * uOp; if (al < 0.003) discard;
  gl_FragColor = vec4(col * uOp, al);
${o.colorChunks ? '#include <tonemapping_fragment>\n#include <encodings_fragment>' : ''}
${LD ? '#include <logdepthbuf_fragment>' : ''}
}`;
  const mat = new T.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: T.FrontSide,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
  const geo = new T.BoxGeometry(ext[0], ext[1], ext[2]); geo.translate(mn[0] + ext[0] / 2, mn[1] + ext[1] / 2, mn[2] + ext[2] / 2);
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false;
  // Kamera im Kasten: Rückseiten zeichnen, sonst Vorderseiten (dann verdeckt Gelände hinter der Wolke sie nicht)
  const inv = new T.Matrix4(), cp = new T.Vector3();
  mesh.onBeforeRender = (r, s, cam) => {
    inv.copy(mesh.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv);
    const m = 0.02 * big, inside = cp.x > mn[0] - m && cp.x < mx[0] + m && cp.y > mn[1] - m && cp.y < mx[1] + m && cp.z > mn[2] - m && cp.z < mx[2] + m;
    mat.side = inside ? T.BackSide : T.FrontSide;
  };
  return { mesh, material: mat, uniforms, dispose() { geo.dispose(); mat.dispose(); shape.dispose(); } };
}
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
const sun = new T.DirectionalLight(0xfff1df, 1.3); sun.position.set(8.4 - 30 * 0.8, 62 * 0.67, 34 * 0.8); sun.target.position.set(8.4, -1, 0); scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 2048 : 4096, LOW ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -12.5, right: 12.5, top: 11.5, bottom: -11.5, near: 15, far: 110 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.022; sun.shadow.radius = 2.0;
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
  [[8.6, 0, 15.5, 3.6], [8.9, 0, 5.0, 17]].forEach(r => { const m = new T.Mesh(new T.PlaneGeometry(r[2], r[3]), mS); m.rotation.x = -PI / 2; m.position.set(r[0], GY + 0.002, r[1]); m.renderOrder = -5; ENV.g.add(m); ENV.contact.push(m); });
})();

/* ---------- Standmarkierung (eine transparente Textur über dem Beton) ----------
   Gelb: Rollführungslinie mit Bogen vom Rollweg, Haltemarke am Bugrad mit Typ, Standnummer. Rot: Geräte-Sperrlinie.
   Weiss: Servicestrasse vor der Nase und Abstellflächen für Bodengeräte. */
const STAND = { name: 'C21', x0: -40, x1: 200, z0: -60, z1: 60, stopX: 1.62 };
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
  txt('PC24', STAND.stopX - 1.3, -2.6, 0.9, YEL, -PI / 2);
  txt(STAND.name, 58, 0, 4.2, YEL, -PI / 2, '#22262a');                       // Standnummer auf der Führungslinie, vom Cockpit lesbar
  /* Geräte-Sperrlinie (rot) um die Flugzeugfläche, Servicestrasse vor der Nase */
  poly([[-3.5, -11.5], [21, -11.5], [21, 11.5], [-3.5, 11.5], [-3.5, -11.5]], RED, 0.15);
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
  [[9.9, 9.3], [9.9, -9.3], [18.0, 0], [-1.6, -3.0]].forEach(p => {
    cones.push(cyl(0.035, 0.17, 0.72, 'y', p[0], GY + 0.40, p[1], 16)); bands.push(cyl(0.085, 0.115, 0.12, 'y', p[0], GY + 0.47, p[1], 16, true));
    bases.push(box(0.42, 0.04, 0.42, p[0], GY + 0.02, p[1]));
  });
  ENV.gse.add(new T.Mesh(merge(cones), mCone), new T.Mesh(merge(bands), mBand), new T.Mesh(merge(bases), mBase));
  /* Radkeile vor und hinter den Rädern (gelb) */
  const ch = [], mCh = new T.MeshStandardMaterial({ color: lin(0xd9a81c), roughness: 0.7 });
  [-0.30, 0.30].forEach(dx => ch.push(box(0.11, 0.09, 0.34, 1.62 + dx, GY + 0.045, 0)));
  [1.65, -1.65].forEach(z => [-0.39, 0.39].forEach(dx => ch.push(box(0.14, 0.12, 0.60, 8.68 + dx, GY + 0.06, z))));
  ENV.gse.add(new T.Mesh(merge(ch), mCh));
  ENV.gse.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  /* Bodenstromgerät rechts vor dem Bug mit Kabel zur Steckdose unter dem Bug (nur bei Bodenstrom) */
  const mG = new T.MeshStandardMaterial({ color: lin(0xd8dcdf), roughness: 0.55 }), mD = new T.MeshStandardMaterial({ color: lin(0x2a2e33), roughness: 0.7 });
  ENV.gpu.add(new T.Mesh(merge([rbox(1.7, 0.80, 0.95, 0.05, 13.4, GY + 0.72, -4.4), box(1.6, 0.10, 0.85, 13.4, GY + 0.27, -4.4)]), mG));
  ENV.gpu.add(new T.Mesh(merge([[12.8, -3.94], [14.0, -3.94], [12.8, -4.86], [14.0, -4.86]].map(p => cyl(0.2, 0.2, 0.12, 'z', p[0], GY + 0.2, p[1], 18))), mD));
  const cab = new T.CatmullRomCurve3([V(13.0, GY + 0.75, -3.92), V(12.6, GY + 0.04, -3.3), V(12.3, GY + 0.04, -1.9), V(12.05, GY + 0.35, -1.05), V(12.05, -0.30, -(halfW(12.05, -0.30) + 0.02))]);
  ENV.gpu.add(new T.Mesh(new T.TubeGeometry(cab, 40, 0.024, 8, false), mD));
  ENV.gpu.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  ENV.gpu.visible = false;
})();

/* ---------- Im Flug: Land im Dunst weit unten, darüber echte Volumenwolken (3D-Textur, Raymarching) ----------
   Ohne WebGL2 lieber keine Wolken als Kugeln oder gemalte Flecken. */
const CLOUDS = (function () {
  const g = new T.Group(); g.visible = false; scene.add(g);
  let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Felder, Wälder und ein Fluss, vom Dunst aufgehellt */
  const N = 1024, cg = document.createElement('canvas'); cg.width = cg.height = N; const q = cg.getContext('2d');
  q.fillStyle = '#7d8c6c'; q.fillRect(0, 0, N, N);
  for (let i = 0; i < 900; i++) { const w = 14 + rnd() * 60, h = 10 + rnd() * 40, k = rnd(); q.save(); q.translate(rnd() * N, rnd() * N); q.rotate(Math.floor(rnd() * 5) * 0.31); q.fillStyle = k < 0.3 ? '#6f7f58' : k < 0.55 ? '#93996d' : k < 0.75 ? '#a59f78' : k < 0.9 ? '#5b6f4d' : '#4d6146'; q.globalAlpha = 0.75; q.fillRect(-w / 2, -h / 2, w, h); q.restore(); }
  q.globalAlpha = 1; q.strokeStyle = '#7f98ab'; q.lineWidth = 7; q.beginPath(); for (let i = 0; i <= 40; i++) { const x = i / 40 * N, y = N * (0.52 + 0.1 * Math.sin(i * 0.4) + 0.04 * Math.sin(i * 1.1)); if (i) q.lineTo(x, y); else q.moveTo(x, y); } q.stroke();
  const tex = new T.CanvasTexture(cg); tex.encoding = T.sRGBEncoding; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(3, 3); tex.anisotropy = MAXANI;
  const land = new T.Mesh(new T.PlaneGeometry(7000, 7000), new T.MeshBasicMaterial({ map: tex, depthWrite: false }));
  land.rotation.x = -PI / 2; land.position.set(8, -950, 0); land.renderOrder = -8; land.frustumCulled = false; g.add(land);
  const U = { uOp: { value: 0.96 }, uSun: { value: SUN_DIR.clone() } }, forms = [], items = [];
  for (let f = 0; f < 3; f++) {
    const L = [], s = 34 + 12 * f, n = 15 + f * 3;
    for (let k = 0; k < n; k++) { const u = k / (n - 1), a = rnd() * TAU, d = s * (1 - 0.65 * u) * Math.sqrt(rnd()), r = s * (0.44 - 0.2 * u) * (0.8 + 0.4 * rnd()); L.push([Math.cos(a) * d * 1.5, r * 0.4 + s * 0.75 * u, Math.sin(a) * d * 1.2, r * 1.25, r, r * 1.15, 1, 0]); }
    let v = null; try { v = makeVolumenWolke(T, L, { renderer: renderer, uniforms: U, steps: LOW ? 34 : 52, res: 48, colorChunks: true }); } catch (e) { v = null; }
    if (!v) { forms.length = 0; break; }
    /* vor dem Tonemapping entmultiplizieren, damit die Ränder nicht dunkel werden */
    v.material.fragmentShader = v.material.fragmentShader.replace('#include <tonemapping_fragment>\n#include <encodings_fragment>', 'gl_FragColor.rgb /= max(al, 0.001); gl_FragColor = linearToOutputTexel(vec4(gl_FragColor.rgb * 0.92, 1.0)); gl_FragColor = vec4(gl_FragColor.rgb * al, al);');
    v.material.side = T.FrontSide; forms.push(v);
  }
  if (forms.length) [[-700, -430, -900, 5], [-250, -520, -1500, 6], [450, -470, -800, 5], [1100, -540, -1300, 6], [-1250, -500, -250, 6], [-150, -560, 520, 5], [650, -500, 1000, 6], [1400, -470, 250, 5], [-900, -480, 950, 6], [250, -540, -330, 4], [-1600, -540, 1500, 6], [1500, -560, 1600, 6]].forEach((p, i) => {
    const m = forms[i % 3].mesh.clone(); m.scale.multiplyScalar(p[3]); m.position.set(p[0], p[1], p[2]); m.rotation.y = 0; m.renderOrder = 3; m.raycast = () => {}; g.add(m); items.push({ m, x: p[0] });
  });
  /* mit der Fahrt nach hinten ziehen (v in m/s, verkleinert dargestellt) */
  const move = d => { tex.offset.x = (tex.offset.x - d / 2333) % 1; items.forEach(c => { c.x += d; if (c.x > 1900) c.x -= 3800; c.m.position.x = c.x; }); };
  return { g, items, move, volume: forms.length > 0 };
})();
/* Boden oder Flug: Flughafen und Bodengeräte aus, Wolken ein, Dunst weiter weg */
function setAir(on) {
  ENV.g.visible = !on; CLOUDS.g.visible = !!on;
  scene.fog.near = on ? 500 : 160; scene.fog.far = on ? 2300 : 2600;
}
WARP.on = true;                           // ab hier Bauraster, siehe Rumpfstationen in 01-core.js
const FLO = XO(FLEN);
/* ====================== RUMPFHAUT: LACK UND AUSSCHNITTE ====================== */
const ANIM = { flaps: [], tabs: [], ail: [], ailTab: [], rudTab: [], spoil: [], elev: [], rud: [], ths: [], gearM: [], gearN: null, mDoors: [], nDoorsF: [], doors: [], stairs: [], cargo: [], radome: null, steer: null, wheels: [] };
/* Lackierung ATPLReady: weisser Rumpf, Schriftzug ATPL dunkelblau + Ready hellblau, Leitwerk fast schwarzblau mit weissem Ring und AR-Monogramm */
const LIV = { navy: '#081446', sky: '#0868e2', tail: '#0b1a47', night: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Lackierung «Horizont» (ATPLReady): nachtblauer Rumpfboden, darüber ein signalblaues Band, das hinter dem Flügel breiter wird,
   ansteigt und parallel zur Vorderkante der Seitenflosse über den Rücken ins Leitwerk läuft. HZ = Oberkante des dunklen Bodens */
const HZ = pchip([[0.9, -0.86], [1.8, -0.74], [3.0, -0.65], [5.0, -0.58], [7.5, -0.54], [9.4, -0.44], [10.8, -0.20], [11.9, 0.16], [12.8, 0.60], [13.5, 1.05], [14.2, 1.5], [17, 1.7]]);
const HZW = x => 0.035 + 0.15 * sstep(6.5, 12.6, x), NAVYH = 0x34508f, TAILH = 0x0b1424;
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
const FONT_D = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
/* Türen nach Pilatus: Mitte x, Breite, Unter- und Oberkante, Seiten (+1 links, -1 rechts). Links vorn die Fluggasttür mit eingebauter
   Treppe (0,61 × 1,34 m), über dem Flügel je Seite ein Notausstieg mit Fenster. Die Lagen sind aus dem Foto abgeleitet. */
const XRAD = 0.72;                        // Stoss Radom/Rumpf
const DOORS = [
  { n: 1, x: 4.62, w: 0.61, y0: FLOOR, y1: FLOOR + 1.34, s: [1], nm: 'Passenger door with airstair (left)' },
  { n: 2, x: 8.107, w: 0.55, y0: -0.05, y1: 0.64, s: [1, -1], nm: 'Overwing emergency exit' }
];
const doorName = (d, side) => d.nm + (d.n === 2 ? (side > 0 ? ' left' : ' right') : '');
/* Frachttür links hinten: 1,25 × 1,30 m, elektrisch angetrieben, Scharnier oben, schwingt nach oben auf */
const CARGO = [{ x0: 9.78, x1: 11.03, y0: FLOOR, y1: FLOOR + 1.30, nm: 'Cargo door' }];
/* 13 Fenster: 7 rechts, 6 links (dort sitzt hinten die Frachttür) */
const WIN = { y0: 0.11, y1: 0.52, w: 0.34 }, WINX = [5.40, 6.13, 6.86, 7.66, 8.32, 8.94, 9.58].map(XO);     // aus den Fotos, ungleiche Teilung
const winSide = (xx, side) => side < 0 || xx < 9.7, winDoor = xx => DOORS.some(d => Math.abs(xx - d.x) < 0.1);
/* Cockpitfenster der linken Seite als Eckpunkte: {x, y} auf der Rumpfseite, {x, z} auf dem Rücken.
   PC-24: je Seite zwei Scheiben, die grosse gepfeilte Frontscheibe und ein hinten rundes Seitenfenster, zusammen von einem schwarzen Rahmen eingefasst */
const CWIN = [
  [{ x: 2.02, z: 0.035 }, { x: 2.62, y: 0.262 }, { x: 3.05, y: 0.625 }, { x: 2.76, z: 0.035 }],
  /* Seitenfenster: vorn spitz, hinten halbrund */
  [{ x: 2.94, y: 0.262 }, { x: 3.54, y: 0.260 }, { x: 3.595, y: 0.282 }, { x: 3.630, y: 0.325 }, { x: 3.642, y: 0.375 }, { x: 3.632, y: 0.440 }, { x: 3.600, y: 0.500 }, { x: 3.540, y: 0.548 }, { x: 3.440, y: 0.582 }, { x: 3.200, y: 0.614 }, { x: 2.81, y: 0.318 }]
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
/* Fahrwerksschächte in wirklichen Stationen, NLO und MLO dieselben im Bauraster */
const NLG_BAY = { x0: 0.74, x1: 2.06, xm: 1.70, hz: 0.17 }, MLG_BAY = { x0: 8.30, x1: 9.08, yTop: -0.76 };
const rast = b => Object.assign({}, b, { x0: XO(b.x0), x1: XO(b.x1), xm: b.xm && XO(b.xm) }), NLO = rast(NLG_BAY), MLO = rast(MLG_BAY);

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
  SIDES.forEach(side => { const xs = stepsBy(0.9, FLO + 0.3, 0.06), P = xs.map(x => xy(x, HZ(x) + HZW(x), side)); xs.slice().reverse().forEach(x => P.push(xy(x, HZ(x) - 0.03, side))); fill(C, P, LIV.sky); });
  SIDES.forEach(side => { const xs = stepsBy(0.9, FLO + 0.3, 0.06), P = xs.map(x => xy(x, HZ(x), side)), yb = side > 0 ? TH + 2 : -2; P.push([PX(FLO + 0.3), yb], [PX(0.9), yb]); fill(C, P, LIV.night); });
  /* 2 Blechstösse */
  C.fillStyle = 'rgba(96,108,122,.30)';
  [1.85, 4.05, 6.9, 9.55, 11.25, 12.9, 14.6].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  [1.02, -0.42].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(4.05), PY(q) - K * 0.7, PX(11.25) - PX(4.05), 1.4 * K)));
  /* Wartungsklappen beidseits der Nase mit zwei Schnappverschlüssen */
  SIDES.forEach(side => { stroke(C, rr(1.02, 1.98, -0.60, -0.02, 0.12, side), 'rgba(96,108,122,.55)', 2); [[1.20, -0.44], [1.72, -0.22]].forEach(q => fill(C, [xy(q[0], q[1], side), xy(q[0] + 0.10, q[1] + 0.022, side), xy(q[0] + 0.10, q[1] + 0.036, side), xy(q[0], q[1] + 0.014, side)], '#7b8591')); });
  /* 3 Türen, Frachttüren, Klappen */
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      if (d.s.indexOf(side) < 0) return;
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2;
      stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.09, side), '#7b8591', 3);
      if (d.n === 2) { stroke(C, rr(x0 - 0.028, x1 + 0.028, d.y0 - 0.028, d.y1 + 0.028, 0.10, side), LIV.navy, 7); fill(C, rr(d.x - WIN.w / 2 - 0.02, d.x + WIN.w / 2 + 0.02, WIN.y0 - 0.02, WIN.y1 + 0.02, 0.12, side), '#aeb6be'); fill(C, rr(d.x - WIN.w / 2, d.x + WIN.w / 2, WIN.y0, WIN.y1, 0.10, side), '#0d141c'); fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000'); return; }
      fill(C, rr(x0 + 0.08, x0 + 0.22, d.y0 + 0.62, d.y0 + 0.68, 0.015, side), '#69747f');
      fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000');
    });
    WINX.forEach(xx => {
      if (!winSide(xx, side) || winDoor(xx)) return;
      fill(C, rr(xx - WIN.w / 2 - 0.02, xx + WIN.w / 2 + 0.02, WIN.y0 - 0.02, WIN.y1 + 0.02, 0.12, side), '#aeb6be');
      const h = rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.10, side); fill(A, h, '#000'); fill(G, h, '#fff');
    });
    /* Cockpitfenster: gemeinsamer grauer Rahmen, dunkle Dichtung um jede Scheibe */
    CWIN.forEach(W => { fill(C, cwPoly(W, side, 0.085), '#151a22'); });
    CWIN.forEach(W => { C.setLineDash([1.0 * K, 3.2 * K]); stroke(C, cwPoly(W, side, 0.040), '#59616b', 1.1); C.setLineDash([]); fill(C, cwPoly(W, side, 0.014), '#1b1e22'); fill(A, cwPoly(W, side, 0.008), '#000'); fill(G, cwPoly(W, side, 0.016), '#fff'); });
  });
  CARGO.forEach(d => { stroke(C, rr(d.x0 - 0.012, d.x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.07, 1), '#7b8591', 3); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.06, 1), '#000'); fill(C, rr(d.x0 + 0.12, d.x0 + 0.28, d.y0 + 0.16, d.y0 + 0.22, 0.015, 1), '#69747f'); });
  /* Bugfahrwerksschacht (offen), Hauptfahrwerksschacht (unter der Verkleidung), Wartungsklappen */
  const nb = NLO;
  under(nb.x0, nb.x1, nb.hz, -nb.hz).forEach(P => fill(A, P, '#000'));
  SIDES.forEach(side => { const P = []; [MLO.x0 - 0.05, MLO.x1 + 0.05].forEach((x, i) => { const a = xy(x, MLO.yTop, side), b = [PX(x), PY(side > 0 ? -PI / 2 : 3 * PI / 2)]; if (i) P.push(b, a); else P.push(a, b); }); fill(A, P, '#000'); });
  [[2.7, 3.1, 0.16, -0.16], [3.7, 4.05, 0.18, -0.18], [11.6, 12.15, 0.22, -0.22], [12.9, 13.3, 0.14, -0.14], [nb.x0, nb.xm, nb.hz, -nb.hz]].forEach(q => under(q[0], q[1], q[2], q[3]).forEach(P => stroke(C, P, '#8a949e', 2.5)));
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas), gTex = new T.CanvasTexture(G.canvas); aTex.anisotropy = gTex.anisotropy = 4;
  return { tex, aTex, gTex };
})();

/* Schriftzug „ATPLReady“ als eigene Folie auf der Haut, schärfer als die Rumpftextur. Er wird eben in (x, y) gezeichnet und über die Höhe y
   auf die Haut gelegt, damit er von der Seite unverzerrt erscheint. Lage: über den Fenstern hinter der vorderen Tür. */
const TITLE = (function () {
  const capH = 0.155, yB = 0.665, x0 = 5.62, k = LOW ? 340 : 640, fs = capH / 0.70 * k;      // Versalhöhe und Grundlinie in m, Pixel je m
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
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [6.6, 0.95, 0.15],
  text: 'The fuselage is an aluminium alloy semi-monocoque, built in Stans in Switzerland. The cabin has a flat floor without a step in the aisle, unusual in a jet of this size, because the wing passes below the floor and not through the cabin. The pressure cabin reaches from the cockpit to behind the cargo door, so the baggage flies in the same pressure and temperature as the passengers. The PC-24 is certified in the commuter category of CS-23, not as a large aeroplane under CS-25. In the model, windows, doors and gear wells are real openings.',
  facts: [['Overall length', '16.80 m'], ['Cabin', '7.02 m long, 1.69 m wide, 1.55 m high'], ['Cabin volume', '14.1 m³'], ['Differential pressure', 'max. 8.78 psi (8000 ft at FL450)'], ['Windows', '7 right, 6 left'], ['Material', 'Aluminium alloys, composite fairings'], ['First flight', '11 May 2015']],
  parts: ['Outer skin', 'Window panes', 'Cockpit windows', 'Inner lining', 'Tail cone']
});
(function () {
  const xs = uniq([].concat(stepsBy(XRAD, 4.8, 0.05), stepsBy(4.8, 10.4, 0.35), stepsBy(10.4, FLO, 0.1)));
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { uv: skinUV, seam: true });
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xffffff, { metal: 0.1, rough: 0.75, side: T.BackSide, vc: true });
  /* Innenseite: Grundierung; wo sie durch Fensterausschnitte der Verkleidung sichtbar wird, in Verkleidungsfarbe */
  (function () { const P = g.attributes.position, n = P.count, a = new Float32Array(n * 3), cP = lin(0x8f9c74), cC = lin(0x6f7b87), cK = lin(0xe4e2dc);
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), q = x < 3.86 ? (y > FLOOR + 0.3 ? cC : cP) : (x < 11.25 && y > FLOOR + 0.2 ? cK : cP); a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; }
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
  const gg = gridGeo(uniq(stepsBy(5.5, 10.45, 0.3)), TS, (xx, t) => fpt(xx, t, -0.012), { uv: skinUV });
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
    /* schmaler Mittelpfosten im Rahmengrau */
    const W = CWIN[0]; c.add(gridGeo(stepsBy(W[0].x - 0.03, W[3].x + 0.04, 0.02), [-1, 1], (x, u) => fpt(x, tOfZ(x, 0.022 * u, true), 0.0015)), c.m(0x2b3036, { metal: 0.25, rough: 0.45 }), null, 'Cockpit windows', { cast: false });
  })();
  /* Innenverkleidung: Kabine hell, Cockpit graublau */
  const mL = c.m(0xdcdad3, { metal: 0, rough: 0.85, side: T.BackSide }), mLc = c.m(0xbfbbb3, { metal: 0, rough: 0.85, side: T.BackSide });
  [mL, mLc].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  c.add(gridGeo(uniq(stepsBy(3.86, 4.8, 0.1).concat(stepsBy(4.8, 10.4, 0.4), stepsBy(10.4, 11.2, 0.15))), TS, (xx, t) => fpt(xx, t, -0.055), { uv: skinUV }), mL, null, 'Cabin lining', { cast: false, recv: false });
  /* Cockpitverkleidung mit eigener, feiner Maske für die Fensterausschnitte (die Rumpfmaske ist hier zu grob und zeigt Treppenkanten) */
  const CKX0 = XRAD + 0.01, CKX1 = 3.86, ckUV = (xx, t) => [(xx - CKX0) / (CKX1 - CKX0), clamp(t / PI, 0, 1)];
  mLc.alphaMap = (function () {
    const W = LOW ? 768 : 1536, H = LOW ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.fillStyle = '#000';
    const poly = pts => { q.beginPath(); pts.forEach((p, i) => { const u = ckUV(p.x, tOfP(p.x, p.y, p.z)), X = u[0] * W, Y = (1 - u[1]) * H; if (i) q.lineTo(X, Y); else q.moveTo(X, Y); }); q.closePath(); q.fill(); };
    /* Die Verkleidung liegt 5 cm innen: Fensterrand zusätzlich von den Augpunkten beider Piloten und der Cockpitkamera auf die Verkleidung
       projizieren (Vereinigung), sonst verdeckt sie aus dem Sitz den oberen Teil der Scheiben */
    const EYES = [V(3.38, 0.50, 0.40), V(3.38, 0.50, -0.40), V(3.62, 0.56, -0.02)];
    const rho = P => { const s = sec(P.x), a = Math.abs(P.y - s.yc) / s.hh, b = Math.abs(P.z) / s.w, n = P.y >= s.yc ? s.nu : s.nl; return Math.pow(Math.pow(a, n) + Math.pow(b, n), 1 / n); };
    const onLining = (P, E) => {
      const u = E.clone().sub(P).normalize(); let lo = 0, hi = 0.8;
      for (let k = 0; k < 28; k++) { const s = (lo + hi) / 2, L = P.clone().addScaledVector(u, s), M = fv3(L.x, tOfP(L.x, L.y, L.z), -0.05); if (rho(L) > rho(M)) lo = s; else hi = s; }
      return P.clone().addScaledVector(u, (lo + hi) / 2);
    };
    SIDES.forEach(side => CWIN.forEach(Wn => { poly(cwRing(Wn, side, 0.022, 24)); const R = cwRing(Wn, side, 0.012, 24); EYES.forEach(E => poly(R.map(p => onLining(p, E)))); }));
    const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t;
  })();
  c.add(gridGeo(stepsBy(CKX0, CKX1, 0.05), TS, (xx, t) => fpt(xx, t, -0.05), { uv: ckUV }), mLc, null, 'Cockpit lining', { cast: false, recv: true });
  /* Heckabschluss mit weisser Navigationsleuchte (kein APU-Auslass: der PC-24 hat keine APU) */
  const e = sec(FLO);
  c.add(gridGeo([1, 0.5, 0.001], TS, (r, t) => [FLO + 0.05 * Math.sqrt(1 - r * r), e.yc + e.hh * r * Math.sin(t), e.w * r * Math.cos(t)]), c.m(0xf0f2f4, paint({ side: T.DoubleSide })), null, 'Tail cone');
})();

c = comp({
  id: 'radom', name: 'Radome', cat: 'Structure', ata: '53-15', color: 0xe6e8ea, clip: true, cast: true, recv: true, anchor: [0.2, -0.45, 0.15],
  text: 'The nose tip is a radar-transparent composite cover with a honeycomb core. It protects the weather radar antenna and hinges upwards for maintenance. A lightning strike is conducted along the outside to the metal structure behind it.',
  facts: [['Material', 'Composite sandwich'], ['Inside', 'Weather radar antenna'], ['Open', 'Hinges at the top']],
  parts: ['Cover', 'Honeycomb core, inside', 'Radome joint']
});
(function () {
  const xs = [0, 0.0015, 0.006, 0.014, 0.026, 0.042, 0.062, 0.088, 0.12, 0.16, 0.21, 0.27, 0.34, 0.42, 0.52, 0.62, XRAD];
  const p = pivot(c.g, V(XRAD, FT(XRAD), 0.3), V(XRAD, FT(XRAD), -0.3), 1); ANIM.radome = p;
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { seam: true });
  c.add(g, c.m(0xf0f1f2, paint({ rough: 0.5, cc: 0.6, ccr: 0.25 })), p.inner, 'Cover');
  c.add(g, c.m(0xbfae7c, { metal: 0, rough: 0.8, side: T.BackSide }), p.inner, 'Honeycomb core, inside', { cast: false, recv: false });
  /* Stoss zwischen Radom und Rumpf: schmale dunkle Fuge */
  const sp = []; for (let k = 0; k <= 96; k++) sp.push(fpt(XRAD - 0.002, -PI / 2 + k * TAU / 96, 0.0008));
  c.add(tube(sp, 0.003, { rs: 4, dens: 40 }), c.m(0x8e949a, { metal: 0.1, rough: 0.7 }), p.inner, 'Radome joint', { cast: false });
})();

/* ---------- Rumpfstruktur ---------- */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53', color: 0x8fa3b5, clip: true, vis: false, anchor: [13.2, 0.9, 0.2],
  text: 'Ring frames give the fuselage its shape, and longitudinal stringers stiffen the skin against buckling. Floor beams carry the flat cabin floor with the seat tracks. The pressure cabin begins at a flat bulkhead in the nose and ends at the aft pressure bulkhead behind the baggage area. Behind it, unpressurised, lies the aft equipment bay between the engines, with the vapour cycle air conditioning and the engine mount frames. Many large parts are milled from solid blocks instead of being riveted from many small ones.',
  facts: [['Pressure bulkheads', 'forward in the nose, aft behind the baggage area'], ['Aft equipment bay', 'unpressurised, between the engines'], ['Floor', 'flat, 1.16 m wide'], ['Seat rails', 'in the floor, for quick-change seats']],
  parts: ['Frames', 'Stringers', 'Floor cross beams', 'Seat rails', 'Forward pressure bulkhead', 'Aft pressure bulkhead', 'Engine mount frames']
});
(function () {
  const F = [], S = [], B = [];
  const frame = (xx, d1, ta, tb) => { const K = [[-0.022, 0.012], [0.022, 0.012], [0.022, d1], [-0.022, d1], [-0.022, 0.012]]; return gridGeo([0, 1, 2, 3, 4], range(ta, tb, Math.max(8, Math.round(72 * (tb - ta) / TAU))), (k, t) => fpt(xx + K[k][0], t, -K[k][1])); };
  for (let xx = 0.95; xx < 15.6; xx += 0.37) {
    const bay = xx > MLO.x0 - 0.2 && xx < MLO.x1 + 0.2, nb = xx > NLO.x0 && xx < NLO.x1, d1 = xx < 2.4 || xx > 13.5 ? 0.03 : 0.042;
    if (bay) { const tl = tOf(xx, MLO.yTop, 1); F.push(frame(xx, d1, tl, PI - tl)); }
    else if (nb) { const tl = tOfZ(xx, NLO.hz + 0.03, false); F.push(frame(xx, d1, tl, 3 * PI / 2 - (tl + PI / 2))); }
    else F.push(frame(xx, d1, -PI / 2, 3 * PI / 2));
    if (xx > 3.6 && xx < 11.2) { const w = halfW(xx, FLOOR - 0.06, 0.06); if (w > 0.2) B.push(box(0.035, 0.09, 2 * w, xx, FLOOR - 0.06, 0)); }
  }
  for (let k = 0; k < 22; k++) {
    const t = -PI / 2 + TAU * (k + 0.5) / 22, pts = [];
    for (let xx = 0.9; xx <= 15.6; xx += 0.42) pts.push(fpt(xx, t, -0.02));
    S.push(tube(pts, 0.008, { rs: 4, dens: 2.4 }));
  }
  [-0.52, -0.24, 0.24, 0.52].forEach(z => B.push(box(6.4, 0.02, 0.03, 7.6, FLOOR - 0.012, z)));
  const m = c.m(0x8fa3b5, { metal: 0.55, rough: 0.45 });
  c.add(merge(F), m, null, 'Frames'); c.add(merge(S), m, null, 'Stringers'); c.add(merge(B), c.m(0x7c90a3, { metal: 0.5, rough: 0.5 }), null, 'Cross beams and seat rails');
  /* verstärkte Spanten der Triebwerksaufhängung */
  c.add(merge([12.55, 13.35].map(x => frame(x, 0.09, -PI / 2, 3 * PI / 2))), c.m(0xb98a4a, { metal: 0.5, rough: 0.45 }), null, 'Engine mount frames');
  const mB = c.m(0x9fb1c1, { metal: 0.4, rough: 0.5 }), xf = 2.36, s1 = sec(xf);
  c.add(gridGeo(range(0, 1, 6), TS, (r, t) => { const p = fpt(xf, t, -0.015); return [xf, lerp(s1.yc, p[1], r), p[2] * r]; }), mB, null, 'Forward pressure bulkhead');
  const xb = 11.25, sb = sec(xb);
  c.add(gridGeo(range(0, 1, 10), TS, (r, t) => { const p = fpt(xb, t, -0.02); return [xb + 0.18 * (1 - r * r), lerp(sb.yc, p[1], r), p[2] * r]; }), mB, null, 'Aft pressure bulkhead');
})();

/* ====================== RUMPF-FLÜGEL-VERKLEIDUNG ====================== */
const BF = { x0: 3.95, x1: 11.9, y0: -0.90 };
/* Unterkante der Verkleidung in wirklichen Stationen, aus den Fotos */
const BFB = pchip([[3.7, -0.945], [4.2, -0.985], [4.6, -1.065], [5.0, -1.160], [5.5, -1.270], [6.0, -1.345], [6.6, -1.415], [7.4, -1.455], [9.1, -1.455], [9.8, -1.330], [10.5, -1.080], [11.3, -0.850]]);
function bfSec(x) { const k = sstep(BF.x0, 7.0, x) * (1 - sstep(9.7, BF.x1, x)), a = Math.min(1, k * 1.2); const yc = lerp(FB(x) + 0.07, BF.y0, a); return { k, yc, hw: lerp(0.10, 1.34, Math.pow(k, 0.85)), hb: Math.max(0.02, yc - BFB(XT(x))), ht: lerp(0.06, 0.36, k), n: lerp(2, 2.7, k) }; }
/* Punkt auf der Verkleidung: t wie am Rumpf (0 links, -PI/2 unten) */
function bfPt(x, t, off) {
  const s = bfSec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? 2 : s.n, h = st >= 0 ? s.ht : s.hb, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = s.yc + h * b, z = s.hw * a;
  if (off) { const nz = spow(a, n - 1) / s.hw, ny = spow(b, n - 1) / h, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const bfT = (x, z) => { const s = bfSec(x); return -Math.acos(Math.pow(clamp(z / s.hw, 0, 1), s.n / 2)); };   // Unterseite links, z > 0
const MDOOR = { z0: 0.70, z1: 1.31 };
c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53-95', color: 0xdfe2e5, cast: true, recv: true, label: false, anchor: [5.6, -1.2, 0.9],
  text: 'The wing passes below the cabin floor in one piece, so the fuselage gets a large rounded fairing underneath. It smooths the airflow and carries no loads. Inside are the centre wing box, the main gear bay and the brake hydraulic power pack. Two flush air inlets at the front feed cooling air. The outer part of each main gear bay is closed by a door on the leg; the wheels lie flush in the belly.',
  facts: [['Material', 'Composite panels'], ['Inside', 'Centre wing box, main gear bay, brake power pack'], ['Load-carrying', 'no, fairing only'], ['Air inlets', '2 flush inlets at the front']],
  parts: ['Fairing panels', 'Flush air inlets', 'Gear bay']
});
(function () {
  const XM = (MLO.x0 + MLO.x1) / 2, SL = 0.10, tA = bfT(XM, MDOOR.z0), tB = bfT(XM, MDOOR.z1);
  const xs = uniq(stepsBy(BF.x0, BF.x1, 0.12).concat([MLO.x0, MLO.x1, XM - SL, XM + SL])), ts = uniq(range(-PI / 2, 3 * PI / 2, 80).concat([tA, tB, 0, -0.12, PI, PI + 0.12, PI - tA, PI - tB]));
  const inHole = (x0, x1, t0, t1) => { const xm = (x0 + x1) / 2, tm = (t0 + t1) / 2; return (xm > MLO.x0 && xm < MLO.x1 && ((tm > tA && tm < tB) || (tm > PI - tB && tm < PI - tA))) || (xm > XM - SL && xm < XM + SL && ((tm > tB && tm < -0.12) || (tm > PI + 0.12 && tm < PI - tB))); };
  const mP = c.m(NIGHT, paint({ rough: 0.45 }));
  /* bündige Lufteinlässe vorn seitlich: dunkle, nach hinten breiter werdende Öffnung */
  const IN = []; SIDES.forEach(s => IN.push(gridGeo(range(0, 1, 10), range(-1, 1, 6), (u, v) => { const x = 5.32 + u * 0.62, tm = -0.62, h = 0.012 + 0.13 * Math.pow(u, 1.4), t = tm + v * h; return bfPt(x, s > 0 ? t : PI - t, 0.004); })));
  c.add(merge(IN), c.m(0x0c0f13, { metal: 0, rough: 0.95 }), null, 'Flush air inlets', { cast: false });
  /* Oberseite im Rumpf weglassen, sonst stösst sie durch den Kabinenboden */
  const inBody = (x0, x1, t0, t1) => { const xm = (x0 + x1) / 2, p = bfPt(xm, (t0 + t1) / 2); return p[1] > bfSec(xm).yc + 0.02 && Math.abs(p[2]) < halfW(xm, p[1], 0.10); };
  c.add(gridGeo(xs, ts, (xx, t) => bfPt(xx, t), { skip: (a, b, u, v) => inHole(a, b, u, v) || inBody(a, b, u, v) }), mP, null, 'Fairing panels');
  /* Schacht: dunkle Auskleidung mit Stirnwänden */
  const mD = c.m(0x7d868e, { metal: 0.2, rough: 0.7 }), L = [], WY = -0.80, bx = [MLO.x0 - 0.01, MLO.x1 + 0.01], zi = MDOOR.z0 - 0.01, skinY = (x, z) => bfPt(x, bfT(x, z), 0)[1], topY = (x, z) => { const q = bfSec(x); return Math.min(WY, q.yc + q.ht * Math.sqrt(Math.max(0, 1 - z * z / q.hw / q.hw)) - 0.03); };
  SIDES.forEach(s => {
    const zs = range(zi, 1.30, 10);
    L.push(gridGeo(range(bx[0], bx[1], 4), range(zi, 1.30, 8), (x, z) => [x, topY(x, z), z * s]), gridGeo(range(bx[0], bx[1], 6), [0, 1], (x, k) => [x, lerp(skinY(x, zi) + 0.004, WY, k), zi * s]));
    bx.forEach(x => L.push(gridGeo(zs, [0, 1], (z, k) => [x, lerp(skinY(x, z) + 0.004, topY(x, z), k), z * s])));
  });
  c.add(merge(L), mD, null, 'Gear bay', { cast: false, recv: false });
  /* Dichtungen rund um die Radschächte */
  const B = [], ring = (ts, xs2) => { ts.forEach(t => B.push(tube(stepsBy(MLO.x0, MLO.x1, 0.1).map(x => bfPt(x, t, 0.004)), 0.008, { rs: 5 }))); xs2.forEach(x => B.push(tube(range(ts[0], ts[1], 8).map(t => bfPt(x, t, 0.004)), 0.008, { rs: 5 }))); };
  ring([tA, tB], [MLO.x0, MLO.x1]); ring([PI - tB, PI - tA], [MLO.x0, MLO.x1]);
  c.add(merge(B), c.m(0x1c2126, { metal: 0, rough: 0.95 }), null, 'Seals of the gear bay', { cast: false });
})();

/* ====================== TÜREN ====================== */
c = comp({
  id: 'tueren', name: 'Doors', cat: 'Structure', ata: '52', color: 0xb8c4cf, clip: true, cast: true, recv: true, label: false, anchor: [4.6, 0.6, 0.9],
  text: 'The passenger door at the front left is hinged at the bottom, and its inside is the stair, so the aircraft needs no ground equipment. The special feature is at the rear left: a large cargo door with 1.25 by 1.30 m, wide enough for a standard pallet, a motorcycle or a stretcher. An electric motor swings it upwards. It lies just ahead of the left engine, so it must not be used while that engine is running, and it does not count as an emergency exit. Over the wing there is one emergency exit on each side.',
  facts: [['Passenger door', '0.61 × 1.34 m, with airstair'], ['Cargo door', '1.25 × 1.30 m, left, opens upwards by electric motor'], ['Emergency exits', '1 per side above the wing (Type IV)'], ['Cargo door', 'not an emergency exit, left engine off']],
  parts: ['Passenger door with stair', 'Overwing emergency exits', 'Cargo door']
});
const STAIR_ANG = 2.35;                   // Öffnungswinkel der Treppentür (rad)
(function () {
  const mO = c.m(0xffffff, paint({ map: SKIN.tex, side: T.DoubleSide })), mI = c.m(0xd3d8dd, { metal: 0.1, rough: 0.6 }), mA = c.m(0x8d99a5, { metal: 0.7, rough: 0.35 }), mE = c.m(0xf0ede6, { metal: 0, rough: 0.7 }), mP1 = c.m(0x1d2c3a, { metal: 0.75, rough: 0.06, op: 0.88, side: T.FrontSide }), mP2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
  /* Türblatt als Ausschnitt der Rumpfhaut: aussen mit Lack, innen Verkleidung und Rand */
  function leaf(x0, x1, y0, y1, side, dI, win) {
    const us = stepsBy(x0, x1, 0.2), vs = range(0, 1, 10), f = off => (xx, v) => fpt(xx, tOf(xx, lerp(y0, y1, v), side), off);
    const outer = gridGeo(us, vs, f(0.004), { uv: (xx, v) => skinUV(xx, tOf(xx, lerp(y0, y1, v), side)), flip: side < 0 });
    const per = []; us.forEach(xx => per.push([xx, y0])); vs.forEach(v => per.push([x1, lerp(y0, y1, v)])); us.slice().reverse().forEach(xx => per.push([xx, y1])); vs.slice().reverse().forEach(v => per.push([x0, lerp(y0, y1, v)]));
    const rim = gridGeo([0.004, -dI], per.map((_, i) => i), (off, i) => fpt(per[i][0], tOf(per[i][0], per[i][1], side), off));
    if (!win) return { outer, inner: merge([gridGeo(us, vs, f(-dI), { flip: side > 0 }), rim]) };
    /* Ausschnitt mit runden Ecken für das Fenster im Notausgang */
    const ui = uniq(range(x0, x1, 70).concat([win.x - win.w / 2, win.x + win.w / 2])), vi = range(0, 1, 84), inW = (a, b, v0, v1) => { const dx = Math.abs((a + b) / 2 - win.x) / (win.w / 2), dy = Math.abs(lerp(y0, y1, (v0 + v1) / 2) - (win.y0 + win.y1) / 2) / ((win.y1 - win.y0) / 2); return Math.pow(dx, 4) + Math.pow(dy, 4) < 1; };
    const pane = gridGeo(ui, vi, f(-0.012), { flip: side < 0, skip: (a, b) => Math.abs((a + b) / 2 - win.x) > win.w * 0.54 }), fr = []; for (let i = 0; i <= 72; i++) { const a = i * TAU / 72, r = 1.05 * Math.pow(Math.pow(Math.cos(a), 4) + Math.pow(Math.sin(a), 4), -0.25), X = win.x + win.w / 2 * r * Math.cos(a), Y = (win.y0 + win.y1) / 2 + (win.y1 - win.y0) / 2 * r * Math.sin(a); fr.push(fpt(X, tOf(X, Y, side), -dI)); }
    return { pane, outer: gridGeo(ui, vi, f(0.004), { uv: (xx, v) => skinUV(xx, tOf(xx, lerp(y0, y1, v), side)), flip: side < 0, skip: inW }), inner: merge([gridGeo(ui, vi, f(-dI), { flip: side > 0, skip: inW }), rim, tube(fr, 0.012, { rs: 6, dens: 90 })]) };
  }
  DOORS.forEach(d => d.s.forEach(side => {
    const x0 = d.x - d.w / 2 - 0.006, x1 = d.x + d.w / 2 + 0.006, nm = doorName(d, side), L = leaf(x0, x1, d.y0 - 0.006, d.y1 + 0.006, side, 0.05, d.n === 2 ? { x: d.x, w: WIN.w, y0: WIN.y0, y1: WIN.y1 } : null);
    let grp;
    if (d.n === 1) {
      /* Fluggasttür mit Treppe: Scharnier an der Unterkante, klappt nach aussen unten; die Stufen sitzen auf der Innenseite */
      const h = fpt(d.x, tOf(d.x, d.y0, side), 0.01), p = pivot(c.g, V(x0, h[1], h[2]), V(x1, h[1], h[2]), side); grp = p.inner; ANIM.stairs.push(p);
      const TR = [], SG = [], HR = [];
      const skinIn = y => halfW(d.x, y, 0.05);
      for (let k = 0; k < 5; k++) { const y = d.y0 + 0.14 + k * 0.255, z = skinIn(y); TR.push(rbox(d.w * 0.74, 0.03, 0.20, 0.01, d.x, y, z - 0.08, { rx: 0 })); }
      [-1, 1].forEach(q => { const X = d.x + q * d.w * 0.39; for (let k = 0; k < 5; k++) { const y0 = d.y0 + 0.05 + k * 0.245, y1 = y0 + 0.245; SG.push(rod([X, y0, skinIn(y0) - 0.08], [X, y1, skinIn(y1) - 0.08], 0.016, 6)); }
        HR.push(tube([V(X, d.y0 + 0.10, skinIn(d.y0 + 0.1) - 0.05), V(X, d.y0 + 0.22, skinIn(d.y0 + 0.22) - 0.32), V(X, d.y0 + 0.75, skinIn(d.y0 + 0.75) - 0.34), V(X, d.y1 - 0.12, skinIn(d.y1 - 0.12) - 0.08)], 0.010, { rs: 6, tension: 0.3 })); });
      /* Stufen liegen bei offener Tür waagrecht: im geschlossenen Zustand entsprechend geneigt eingebaut */
      const gT = merge(TR.map((g, k) => { const y = d.y0 + 0.14 + k * 0.255, z = skinIn(y) - 0.08; g.translate(0, -y, -z); g.rotateX(-STAIR_ANG); g.translate(0, y, z); return g; }));
      c.add(gT, c.m(0x4a525b, { metal: 0.3, rough: 0.8 }), grp, 'Airstair steps'); c.add(merge(SG), mA, grp, 'Airstair stringers', { cast: false }); c.add(merge(HR), c.m(0xd8b23a, { metal: 0.4, rough: 0.4 }), grp, 'Airstair handrails', { cast: false });
    } else {
      grp = new T.Group(); c.g.add(grp);
      const zz = halfW(d.x, d.y1 - 0.05, 0.06) * side; c.add(box(0.16, 0.025, 0.02, d.x, d.y1 - 0.05, zz), mA, grp, 'Handle, ' + nm, { cast: false });
    }
    c.add(L.outer, mO, grp, nm); c.add(L.inner, d.n === 2 ? mE : mI, grp, nm, { cast: false }); if (L.pane) { c.add(L.pane, mP1, grp, 'Window in the emergency exit', { cast: false, recv: false }); c.add(L.pane, mP2, grp, 'Window in the emergency exit', { cast: false, recv: false }); }
  }));
  CARGO.forEach(d => {
    const h = fpt((d.x0 + d.x1) / 2, tOf((d.x0 + d.x1) / 2, d.y1, 1), 0.006), p = pivot(c.g, V(d.x0, h[1], h[2]), V(d.x1, h[1], h[2]), 1);
    const L = leaf(d.x0 - 0.006, d.x1 + 0.006, d.y0 - 0.006, d.y1 + 0.006, 1, 0.05);
    c.add(L.outer, mO, p.inner, d.nm); c.add(L.inner, mI, p.inner, d.nm, { cast: false });
    p.big = true; ANIM.cargo.push(p);
    /* Gasfedern links und rechts am Türrahmen */
    [d.x0 + 0.05, d.x1 - 0.05].forEach(x => c.add(rod([x, d.y1 - 0.12, halfW(x, d.y1 - 0.12, 0.09)], [x, d.y0 + 0.55, halfW(x, d.y0 + 0.55, 0.09)], 0.012, 8), mA, p.inner, 'Cargo door struts', { cast: false }));
  });
})();
WARP.on = false;                          // Flügel, Leitwerk, Fahrwerk und Triebwerke stehen auf wirklichen Stationen
/* ====================== TRAGFLÄCHEN-PROFILE ====================== */
const NACA = f => 5 * (0.2969 * Math.sqrt(f) - 0.1260 * f - 0.3516 * f * f + 0.2843 * f * f * f - 0.1036 * f * f * f * f);
/* Punkt auf einem Profil: D = Flächendefinition, s = Spannweitenstation, f = Sehnenanteil, side +1 oben, -1 unten, 0 Skelettlinie */
function foilPt(D, s, f, side, sc) {
  f = clamp(f, 0, 1);
  const le = D.le(s), c = D.ch(s), t = D.tc(s), tw = D.tw ? D.tw(s) : 0, cam = D.cam || 0;
  const h = c * (cam * 4 * f * (1 - f) + side * NACA(f) * t * (sc || 1));
  const dx = f * c - 0.25 * c, xq = le + 0.25 * c;
  const p = D.pt(xq + dx * Math.cos(tw) + h * Math.sin(tw), h * Math.cos(tw) - dx * Math.sin(tw), s);
  if (WARP.on) p[0] = XO(p[0]);                                // Anlagen im Bauraster greifen auf den Flügel zu
  return p;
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
    if (o.uv) { const q = loop.map(L => o.uv(s, Math.max(0, fOf(s, L)), L[1])), m = q.reduce((a, b) => [a[0] + b[0] / q.length, a[1] + b[1] / q.length], [0, 0]); g.setAttribute('uv', new T.Float32BufferAttribute([m, ...q].flat(), 2)); }
    parts.push(g);
  });
  return merge(parts);
}

/* ---------- Flügel (Station s = Abstand von der Rumpfmitte, linke Seite) ---------- */
/* PC-24: Spannweite 17,00 m, Flügelfläche 30,91 m², MAC 1,997 m (EASA-Datenblatt A.594). Daraus folgt ein Trapezflügel mit 2,81 m
   Wurzel- und 0,83 m Spitzentiefe; die Vorderkante ist nach den Fotos rund 24° gepfeilt, die Hinterkante rund 12°. SB = Anschluss an die Verkleidung,
   KINK = Trennung der beiden Klappen, TIP = Beginn der Randkappe */
const SB = 1.30, KINK = 3.56, TIP = 8.12;
const W = {
  le: s => 5.62 + 0.4450 * s,
  te: s => 8.427 + 0.2124 * s,
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.150 : lerp(0.150, 0.120, (s - SB) / (TIP - SB)),
  yr: s => -1.165 + 0.069 * s,                               // rund 4° V-Stellung (aus zwei Fotos)
  tw: s => s <= SB ? 0.035 : lerp(0.035, -0.02, (s - SB) / (TIP - SB)),   // Einstellwinkel an der Wurzel, Schränkung nach aussen
  cam: 0.014,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* zwei doppelt geschlitzte Fowlerklappen, aussen das Querruder; keine Vorflügel */
const FLAP_S = [[SB + 0.04, 3.54], [3.58, 5.60]], AIL_S = [5.65, 7.78];
/* je Flügel zwei Bodenspoiler innen, dann zwei Multifunktionsspoiler */
const SPOIL_S = [[1.55, 2.42], [2.45, 3.32], [3.66, 4.50], [4.53, 5.37]];
const SPOIL_NM = ['Inboard ground spoiler', 'Outboard ground spoiler', 'Inboard multifunction spoiler', 'Outboard multifunction spoiler'];
const CF = s => lerp(0.56, 0.47, clamp((s - SB) / (5.60 - SB), 0, 1));   // Klappentiefe in m
const fFlap = s => 1 - CF(s) / W.ch(s), fTab = s => 1 - 0.28 * CF(s) / W.ch(s), fFore = s => 1 - 0.84 * CF(s) / W.ch(s), fAil = 0.74;
const inFlap = s => FLAP_S.some(r => s > r[0] && s < r[1]);
/* Randkappe: u = 0 bis 1 an der Spitze; Vorderkante läuft gerundet nach hinten, keine Winglets */
const WL = (function () {
  const N = 60, P = [[TIP, W.yr(TIP), 0]], len = 0.386; let y = W.yr(TIP), z = TIP;
  for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N, a = lerp(3.95, 9, u) * D2R, d = len / N; y += Math.sin(a) * d; z += Math.cos(a) * d; P.push([z, y, a]); }
  return u => { const k = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(k)), f = k - i, a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
})();
const SD = {
  le: u => W.le(TIP) + 0.12 * u + 0.42 * Math.pow(u, 2.6), ch: u => W.ch(TIP) - 0.09 * u - 0.42 * Math.pow(u, 2.6), tc: u => 0.12 * (1 - 0.55 * u * u), cam: 0.008, tw: u => W.tw(TIP),
  pt: (x, h, u) => { const q = WL(u), a = q[2]; return [x, q[1] + h * Math.cos(a), q[0] - h * Math.sin(a)]; }
};
/* T-Leitwerk: trimmbare Höhenflosse oben auf der gepfeilten Seitenflosse. Höhe über Grund 5,30 m */
const HTY = 2.91, CAPY = 3.20;
const HT = { le: s => 14.42 + 0.318 * s, ch: s => 1.80 - 0.158 * s, tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, HTY + h, s] };     // Spannweite 6,80 m
const HTIP = 3.40, HPIV = 15.55;           // Drehachse am hinteren Holm
const VT = {
  base: 0.40, H: 2.27, leL: h => 11.88 + 0.905 * h, te: h => 15.05 + 0.495 * h,
  le: h => VT.leL(h),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.095 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};

/* Seitenleitwerk in ATPLReady-Farben: fast schwarzes Dunkelblau, weisser Ring mit AR-Monogramm, auf beiden Seiten lesbar.
   Die Textur liegt eben in (x, y) über Flosse und Ruder; VTL = Mitte des Rings und Kantenlänge der Textur in m */
const VTL = { xc: 14.60, yc: 1.80, span: 1.62 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;                      // Ring rund 1 m Durchmesser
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
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 9)) * N;
  x.strokeStyle = 'rgba(70,80,92,.13)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(8.1, up)); x.stroke(); });
    for (let s = SB; s < 8.1; s += 0.62) { x.beginPath(); x.moveTo(U(0.13), Vv(s, up)); x.lineTo(U(0.64), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.3; s < 7.0; s += 0.62) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.035, N * 0.006, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 9];

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [8.8, -0.45, 5.2],
  text: 'The wing is made for two opposite jobs: 440 knots in cruise and landings on short, even unpaved runways. It has little sweep and a wing area of 30.91 m², only 275 kg/m² wing loading, so the stall speed stays low. The upper and lower skins are milled from solid aluminium and form the two wing tanks. There are no slats, fences or vortex generators: the large flaps alone deliver the extra lift. The wing sits low and passes below the cabin; the engines stand above it, so the wing shields their intakes from stones and spray.',
  facts: [['Wingspan', '17.00 m'], ['Wing area', '30.91 m²'], ['Aspect ratio', 'approx. 9.3'], ['MAC', '2.00 m'], ['Leading-edge sweep', 'approx. 24° (from photos)'], ['Wing loading', '275 kg/m² at MTOM']],
  parts: ['Wing box', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
const CANOE = [[1.95, 9.27], [3.45, 9.44], [5.20, 9.72]];     // Station und hinteres Ende der drei grossen Verkleidungen, aus zwei Fotos
function canoe(s, part) {
  const xb = CANOE.find(q => q[0] === s)[1], xa = W.le(s) + 0.50 * W.ch(s), xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 12) : range((xs - xa) / (xb - xa), 1, 16);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.80)), 0.62);
    const yl = foilPt(W, s, f, -1)[1] - 0.10 * Math.max(0, xx - W.te(s));
    secs.push({ x: xx, y1: yl + 0.05 * clamp((1 - f) / 0.25, 0, 1) + 0.004, y0: yl - 0.205 * sh - 0.006, w: 0.010 + 0.072 * sh, z: s });
  });
  return loft(secs, 2.2, 18);
}
const CANOE_S = CANOE.map(q => q[0]);
(function () {
  const L = [], WB = uniq([0, SB, SB + 0.04, FLAP_S[0][1], FLAP_S[1][0], FLAP_S[1][1], AIL_S[0], AIL_S[1], TIP]);
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = i === 0 ? 0.74 : inFlap(m) ? (s => fFlap(s) + 0.05) : (m > AIL_S[0] && m < AIL_S[1]) ? fAil + 0.012 : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.5), 0, f1, { nF: 18, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'fluegelspitze', name: 'Wingtips', cat: 'Structure', ata: '57-30', color: 0xdfe4ea, cast: true, recv: true, anchor: [9.9, 0.05, 8.35],
  text: 'The PC-24 has no winglets. The slender wing with an aspect ratio of about 9.3 keeps the induced drag low by itself, and the rounded tip sweeps back into a thin edge. The navigation lights (red left, green right) and the strobe lights sit in the leading edge of the tip, the static dischargers on the trailing edge.',
  facts: [['Winglets', 'none'], ['Navigation light', 'red left, green right'], ['Static dischargers', '4 per wing']], parts: ['Wingtip', 'Navigation light', 'Static dischargers']
});
c.add(both(foilGeo(SD, range(0, 1, 16), 0, 1, { nF: 14 })), c.m(0xf2f4f6, paint({ rough: 0.4 })), null, 'Wingtip');
SIDES.forEach(side => c.add(sph(0.022, SD.le(0.35) + 0.05, WL(0.35)[1] + 0.012, WL(0.35)[0] * side, 2.6, 1.0, 1.6, 14, 8), c.m(side > 0 ? 0xff3b30 : 0x38e070, { glow: side > 0 ? 0xff2a20 : 0x20d060, gi: 0.9, metal: 0, rough: 0.2 }), null, side > 0 ? 'Red navigation light' : 'Green navigation light', { cast: false }));
c.add(both(merge([].concat([6.9, 7.45, 7.95].map(s => { const p = fv(W, s, 1, 0); return rod(p, p.clone().add(V(0.10, 0, 0)), 0.003, 5); }), [0.6].map(u => { const p = foilPt(SD, u, 1, 0), q = V(p[0], p[1], p[2]); return rod(q, q.clone().add(V(0.10, 0, 0)), 0.003, 5); })))), c.m(0x2a2e33, { metal: 0.3, rough: 0.6 }), null, 'Static dischargers', { cast: false });

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [8.3, -0.7, 4.6],
  text: 'The front and rear spars together with the upper and lower skins form the load-carrying wing box, which runs through below the cabin from tip to tip. The skins are milled from solid plates with their stiffeners in one piece. Ribs hold the shape and divide the tank into cells. The main landing gear is attached behind the rear spar.',
  facts: [['Spars', '2 (at approx. 15 % and 62 % chord, estimated)'], ['Skins', 'milled from solid aluminium'], ['Tank', 'the wing box itself, one tank per side']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 8.0, 0.42)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  P.push(rod(fv(W, 1.32, 0.72, 0), fv(W, 2.1, 0.68, 0), 0.035, 8));
  c.add(both(merge(P)), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorderkante', name: 'Wing leading edge', short: 'Leading edge', cat: 'Structure', ata: '57-40', color: 0xd3d8dc, cast: true, recv: true, label: false, anchor: [7.45, -0.75, 4.0],
  text: 'The polished leading edge is bare metal, because warm bleed air flows behind it: it is the only part of the wing that is heated against ice, and paint would not last. It is a fixed, hard leading edge without slats. That makes the wing simple and light, but it also means that even a little frost or ice on it raises the stall speed.',
  facts: [['Slats', 'none'], ['Anti-ice', 'bleed air from the engines'], ['Surface', 'polished metal']], parts: ['Leading edge skin']
});
c.add(both(foilGeo(W, stepsBy(SB + 0.02, TIP, 0.4), 0, 0.075, { sc: 1.008, nF: 10, caps: false })), c.m(0xdde1e5, { metal: 0.95, rough: 0.2, side: T.FrontSide }), null, 'Leading edge skin');

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [8.95, -0.85, 3.0],
  text: 'An inboard and an outboard double-slotted Fowler flap per wing are the key to the short runways. They first run aft, which makes the wing larger, and then turn down, which adds camber and drag. The slots let fresh air through from below and keep the flow attached. The drive is electric: one power unit turns the shafts to all flaps, and a separate emergency supply can still move them. If the two sides disagree, the system stops so that no asymmetry can build up.',
  facts: [['Number', '2 per wing, double-slotted Fowler flaps'], ['Positions', '0, 8, 15, 33'], ['Take-off', '8 or 15'], ['Landing', '33'], ['V_FE', '200 kt (8 and 15), 175 kt (33)'], ['Drive', 'electric, with emergency power']],
  parts: ['Inboard flap', 'Outboard flap', 'Flap vanes', 'Flap track fairings', 'Drive shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mf = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.7), nm = i ? 'Outboard flap' : 'Inboard flap';
    const g = merge([foilGeo(W, ss, fFlap, s => fFore(s) - 0.004, { sc: 0.96, nF: 7, nose: 0.02 }), foilGeo(W, ss, s => fFore(s) + 0.012, s => fTab(s) + 0.01, { sc: 0.94, nF: 8, nose: 0.012 })]), gt = foilGeo(W, ss, fTab, 1, { sc: 0.96, nF: 6, nose: 0.008 });
    const cs = CANOE_S.filter(q => q > r[0] && q < r[1]), fair = cs.length ? merge(cs.map(q => canoe(q, 1))) : null;
    SIDES.forEach(side => {
      const hl = f => [sideV(fv(W, r[0], f(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], f(r[1]) + 0.02, 0), side)];
      const a = hl(fFlap), p = pivot(c.g, a[0], a[1], side);
      c.add(sideGeo(g, side), m, p.inner, nm); if (fair) c.add(sideGeo(fair, side), mf, p.inner, 'Flap track fairing, moving part');
      const b = hl(fTab), pt = pivot(p.inner, b[0], b[1], side);
      c.add(sideGeo(gt, side), m, pt.inner, nm + ', trailing edge');
      p.cf = CF((r[0] + r[1]) / 2); ANIM.flaps.push(p); ANIM.tabs.push(pt);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Ailerons', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [9.6, -0.2, 6.7],
  text: 'The ailerons are moved by hand: cables and rods run from the control wheel to the surface, without any hydraulics. Balance tabs at the trailing edge move the opposite way and take over part of the hinge moment, so the pilot feels a natural but light force. The left tab can also be set electrically and is the roll trim. When the wheel is turned further than about 27° with the flaps out, the multifunction spoilers help on the down-going wing.',
  facts: [['Drive', 'manual: cables and rods'], ['Travel', '25° up, 15° down'], ['Balance tabs', '1 per aileron, the left one is also the trim'], ['Help in roll', 'multifunction spoilers at low speed']],
  parts: ['Left aileron', 'Right aileron', 'Balance tabs']
});
(function () {
  const TB = [5.85, 6.75], fT = 0.93;
  const g = merge([[AIL_S[0], TB[0], 1], [TB[0], TB[1], fT - 0.004], [TB[1], AIL_S[1], 1]].map(r => foilGeo(W, stepsBy(r[0], r[1], 0.4), fAil, r[2], { sc: 0.97, nF: 9, nose: 0.012 })));
  const gt = foilGeo(W, stepsBy(TB[0] + 0.01, TB[1] - 0.01, 0.4), fT, 1, { sc: 0.96, nF: 5, nose: 0.004 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mt = c.m(0xc6ccd2, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fAil + 0.01, 0), side), sideV(fv(W, AIL_S[1], fAil + 0.01, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
    const q = pivot(p.inner, sideV(fv(W, TB[0], fT, 0), side), sideV(fv(W, TB[1], fT, 0), side), side);
    c.add(sideGeo(gt, side), mt, q.inner, side > 0 ? 'Balance and trim tab, left aileron' : 'Balance tab, right aileron'); ANIM.ailTab.push(q);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [8.55, -0.65, 3.6],
  text: 'Four panels per wing in the model: two multifunction spoilers outboard and two ground spoilers inboard. The multifunction spoilers do three jobs. They help the ailerons at low speed, they act as airbrake in flight (half or full with the lever), and above Mach 0.75 they extend on their own to keep the aircraft from overspeeding. After touchdown all panels spring open: weight on wheels, thrust levers at idle and turning wheels are enough. This lift dump puts the weight on the wheels, which matters because there is no reverse thrust.',
  facts: [['Multifunction', 'roll assist, airbrake, lift dump'], ['Airbrake', '20° half, 35° full'], ['Ground spoilers', '50°, only on the ground'], ['Automatic', 'lift dump after touchdown, airbrake above M 0.75'], ['Panel count', 'per wing as in press reports, positions estimated']],
  parts: SPOIL_NM.slice()
});
const spF1 = s => fFlap(s) + 0.045, spF0 = s => spF1(s) - (s < KINK ? 0.30 / W.ch(s) : 0.26 / W.ch(s));
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.005]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.02]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, SPOIL_NM[i] + (side > 0 ? ' left' : ' right')); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== T-LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [15.5, 3.1, 1.9],
  text: 'The stabiliser sits on top of the fin, clear of the engine jets. The whole surface tilts for pitch trim, moved by an electric actuator in the fin. Black rubber boots on the leading edge are the ice protection: they inflate in short pulses and break the ice off. The weak point of every T-tail is the deep stall: at a very large angle of attack the turbulent wake of the wing covers the elevators. That is why the PC-24 has a stick shaker and a stick pusher.',
  facts: [['Span', '6.80 m'], ['Trim range', '+10° to −5°'], ['Drive', 'electric trim actuator'], ['Ice protection', 'pneumatic boots'], ['Design', 'T-tail'], ['Protection', 'stick shaker and stick pusher']],
  parts: ['Stabilizer', 'De-icing boots', 'Trim actuator', 'Tip fences']
});
const THS = pivot(c.g, V(HPIV, HTY, -1), V(HPIV, HTY, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 0.16, 1], [0.16, 3.12, 0.72], [3.12, HTIP, 1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], 0.4), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
  c.add(both(foilGeo(HT, stepsBy(0.20, HTIP - 0.03, 0.4), 0, 0.065, { nF: 12, sc: 1.05, nose: 0, caps: false })), c.m(0xaeb4ba, { metal: 0.35, rough: 0.38, side: T.FrontSide }), THS.inner, 'De-icing boots', { cast: false });
  /* Randkappe: kleine, nach hinten gezogene Sichel auf der Spitze */
  c.add(both(gridGeo(range(0, 1, 14), range(0, TAU, 12), (u, a) => { const x = lerp(HT.le(HTIP) + 0.20, HT.le(HTIP) + HT.ch(HTIP) + 0.02, u), w = 0.016 * Math.sqrt(Math.max(0, Math.sin(PI * Math.pow(u, 0.6)))) + 0.001, h = 0.060 * Math.pow(Math.sin(PI * Math.pow(clamp(u, 0, 1), 0.55)), 0.8) + 0.001; return [x, HTY + 0.025 + h * Math.sin(a) * 0.9 + 0.018 * (1 - u), HTIP - 0.004 + w * Math.cos(a)]; })), c.m(0x24272b, { metal: 0.05, rough: 0.55, side: T.DoubleSide }), THS.inner, 'Tip fence', { cast: false });
  /* Trimmspindel vorn in der Flosse */
  c.add(merge([rod([14.80, 2.25, 0], [14.76, HTY - 0.02, 0], 0.02, 12), rbox(0.18, 0.18, 0.10, 0.02, 14.81, 2.22, 0)]), c.m(0xc3c9cf, { metal: 0.8, rough: 0.3 }), null, 'Electric trim actuator', { cast: false });
  c.add(both(merge([2.6, 3.2].map(s => { const p = fv(HT, s, 1, 0); return rod(p, p.clone().add(V(0.10, 0, 0)), 0.003, 5); }))), c.m(0x2a2e33, { metal: 0.3, rough: 0.6 }), THS.inner, 'Static dischargers', { cast: false });
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [16.4, 3.05, 1.6],
  text: 'Two elevators control pitch, moved by hand through cables and rods that run up inside the fin. Because the pilot feels the real air loads, an electric device called pitch trim compensation adds force on the column at high Mach numbers, where the nose would otherwise tend to drop. The stick pusher acts on the same linkage: near the stall it pushes the column forward.',
  facts: [['Drive', 'manual: cables and rods'], ['Travel', '25° up, 15° down'], ['Trim', 'the whole stabiliser moves'], ['High speed', 'pitch trim compensation'], ['Stall protection', 'the stick pusher moves the column forward']], parts: ['Left elevator', 'Right elevator']
});
(function () {
  const g = foilGeo(HT, stepsBy(0.18, 3.10, 0.4), 0.71, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HPIV, HTY, -1), V(HPIV, HTY, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 0.18, 0.72, 0), side), sideV(fv(HT, 3.10, 0.72, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: NAVYH, cast: true, recv: true, anchor: [13.6, 1.9, 0.12],
  text: 'The fin is broad and strong: it carries the whole horizontal tail, so bending and torsion are higher than on a conventional tail. In return the stabiliser on top acts like an end plate and makes the fin more effective. A long dorsal spine runs forward along the back; the opening at its front end feeds cooling air to the equipment bay. A small ventral fin under the tail keeps the aircraft directionally stable at large angles of attack, where the wing shadows the main fin.',
  facts: [['Height above ground', '5.30 m'], ['Load', 'carries the horizontal tail'], ['Dorsal spine', 'with cooling air inlet'], ['Ventral fin', 'under the tail cone'], ['Ice protection', 'none on the fin']], parts: ['Fin', 'Dorsal spine with air inlet', 'Ventral fin', 'Fin cap']
});
/* Flossenwurzel und Rückenflosse enden knapp unter der Rumpfhaut */
const SPN = [12.20, 12.42];               // blaues Band auf dem Rückenkiel
const vtClip = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), yl = yOfZ(clamp(x, 0.2, FLEN - 0.05), Math.abs(p.getZ(i)), true) - 0.05; if (y < yl) p.setY(i, yl); } g.computeVertexNormals(); return g; };
(function () {
  const mV = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  c.add(vtClip(merge([[0, 0.30, 1], [0.30, 2.16, 0.74], [2.16, VT.H, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.2), 0, r[2], { nF: 16, inv: true, uv: vtUV })))), mV, null, 'Fin');
  /* Flossenkopf: Die Seitenflosse läuft über die Höhenflosse hinaus und endet in einer flachen Haube mit runder Vorderkante. Hinten ragt
     sie über das Seitenruder hinaus und ist stumpf abgeschnitten. Höchster Punkt am Boden 5,30 m (CAPY + Neigung) */
  const Y0 = VT.base + VT.H - 0.02, leC = pchip([[0, VT.leL(VT.H - 0.02)], [0.30, 13.97], [0.55, 14.10], [0.75, 14.24], [0.90, 14.42], [1, 14.78]]);
  const teC = v => lerp(VT.te(VT.H), 16.80 + 0.12 * v, sstep(0.10, 0.46, v)), topC = x => CAPY - 0.042 * Math.max(0, x - 14.78);
  const cp = (u, v, s) => { const vv = Math.min(v, 1), a = leC(vv), b = teC(vv), x = lerp(a, b, u), y = lerp(Y0, topC(x), vv), t = Math.max(0.055 * NACA(u) * 2.3, 0.010 * sstep(0, 0.02, u)); return [x, y, s * t * Math.sqrt(Math.max(0, 1 - Math.pow(vv, 7)))]; };
  const us = range(0, 1, 34).map(q => 0.5 * (1 - Math.cos(PI * q))), vs = uniq(range(0, 0.9, 18).concat([0.94, 0.97, 0.985, 0.995, 1])), H = SIDES.map(s => gridGeo(us, vs, (u, v) => cp(u, v, s), { flip: s < 0 }));
  H.push(gridGeo([-1, 1], vs, (s, v) => cp(1, v, s), { flip: false }));
  c.add(merge(H), c.m(NIGHT, paint({ rough: 0.4, side: T.DoubleSide })), null, 'Fin cap');
  /* Fuge zwischen Flosse und Haube, Positionsleuchte hinten in der Haube */
  c.add(merge(SIDES.map(s => tube(range(0.01, 0.99, 24).map(u => { const p = cp(u, 0.03, s); p[2] += 0.0015 * s; return p; }), 0.003, { rs: 4 }))), c.m(0x05080f, { metal: 0, rough: 0.9 }), null, 'Fin cap joint', { cast: false });
  /* Rückenkiel vom Kabinenende bis zur Flosse, vorn schräg offen als Kühllufteinlass, geht mit einer Rundung in die Vorderkante über */
  const yS = pchip([[10.52, 0.985], [10.60, 1.075], [10.74, 1.165], [10.95, 1.200], [11.80, 1.305], [12.40, 1.385], [12.70, 1.450], [12.95, 1.600], [13.15, 1.780]]), wS = pchip([[10.52, 0.145], [10.9, 0.150], [11.8, 0.125], [12.5, 0.098], [13.15, 0.060], [14.2, 0.050]]);
  const D = stepsBy(10.52, 13.14, 0.08).map(x => ({ x, y0: FT(x) - 0.12, y1: yS(x), w: wS(x) }));
  const dAt = x => ({ x, y0: FT(x) - 0.12, y1: yS(x), w: wS(x) });
  /* Lackierung wie am Rumpf: weiss, blaues Band, hinten dunkelblau */
  [[0, SPN[0], 0xf4f5f6], [SPN[0], SPN[1], 0x0868e2], [SPN[1], 99, NIGHT]].forEach(q => c.add(loft([dAt(Math.max(q[0], 10.52))].concat(D.filter(d => d.x > q[0] + 0.01 && d.x < q[1] - 0.01), [dAt(Math.min(q[1], 13.14))]), 2.5, 32), c.m(q[2], paint({ rough: 0.4 })), null, 'Dorsal spine'));
  /* Einlass: schräge dunkle Öffnung mit heller Lippe */
  const inl = (k, off) => { const O = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, h = 0.5 + 0.5 * k * spow(Math.sin(a), 0.8), x = lerp(10.535, 10.735, h) - off; O.push([x, lerp(0.985, 1.158, h) + off * 0.7, 0.118 * k * spow(Math.cos(a), 0.8) * lerp(1, 0.72, h)]); } return O; };
  { const O = inl(0.86, 0.006), g = gridGeo([0, 1], range(0, 28, 28), (r, i) => { const p = O[Math.round(i)]; return [lerp(10.635, p[0], r), lerp(1.075, p[1], r), p[2] * r]; });
    c.add(g, c.m(0x0a0c0f, { metal: 0.1, rough: 0.9 }), null, 'Cooling air inlet', { cast: false }); c.add(tube(inl(0.94, 0.004), 0.009, { rs: 6 }), c.m(0xd9dde1, { metal: 0.9, rough: 0.25 }), null, 'Inlet lip', { cast: false }); }
  /* drei schräge Kiemen am Rückenkiel (Abluft) */
  const G = []; SIDES.forEach(s => [0, 1, 2].forEach(i => G.push(gridGeo([0, 1], range(0, 1, 6), (u, v) => { const x = 11.50 + i * 0.115 + u * 0.035 + v * 0.15, y = lerp(1.01, 1.185, v), h = (yS(x) - (FT(x) - 0.12)) / 2, m = yS(x) - h; return [x, y, s * (wS(x) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y - m) / h, 2.5)), 0.4) + 0.002)]; })))); c.add(merge(G), c.m(0x14181c, { metal: 0.1, rough: 0.9, side: T.DoubleSide }), null, 'Cooling air outlet', { cast: false });
  /* kleine Sensorgondel mitten an der Flosse */
  c.add(merge(SIDES.map(s => { const y = 1.80, x = 14.02, f = (x - VT.le(y - VT.base)) / VT.ch(y - VT.base), z = foilPt(VT, y - VT.base, f, 1)[2]; return merge([sph(0.020, x, y, s * (Math.abs(z) + 0.012), 6, 1, 1, 14, 8), rod([x + 0.1, y, s * (Math.abs(z) + 0.012)], [x + 0.26, y, s * (Math.abs(z) + 0.008)], 0.004, 5)]); })), c.m(0xe6e9ec, { metal: 0.2, rough: 0.4 }), null, 'Fin antenna', { cast: false });
  /* Bauchflosse */
  /* lang und tief: Unterkante fast waagrecht, Hinterkante unter dem Heckkonus nach vorn geneigt */
  const VY = [0.02, -0.46], VF = { le: h => lerp(13.9, 12.15, h), te: h => lerp(14.95, 14.62, h), ch: h => VF.te(h) - VF.le(h), tc: h => 0.075 / VF.ch(h), cam: 0, pt: (x, t, h) => [x, h < 0.999 ? lerp(VY[0], yBot(x), h) : yBot(x), t] };
  const yBot = x => -0.60 + 0.052 * (x - 12.15) + 0.10 * sstep(12.6, 14.6, x);
  c.add(foilGeo(VF, range(0, 1, 10), 0, 1, { nF: 18 }), c.m(NIGHT, paint({ rough: 0.4 })), null, 'Ventral fin');
})();
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [15.4, 1.8, 0.12],
  text: 'The pedals move the rudder through cables, again without hydraulics. A tab at the trailing edge lightens the force and is also the rudder trim. A limiter reduces the travel when the flaps are up, because the same deflection would overload the fin at high speed. The yaw damper moves the rudder on its own against Dutch roll and is required above FL300; it also helps the pilot with the first rudder input after an engine failure.',
  facts: [['Travel', '±20° flaps 0, 26° flaps 8, 28° flaps 15 and 33'], ['Drive', 'manual: cables'], ['Tab', 'balance and trim tab'], ['Yaw damper', 'required above FL300']], parts: ['Rudder surface', 'Balance and trim tab', 'Yaw damper']
});
(function () {
  const TB = [0.42, 1.15], fT = 0.90, o = { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV }, fH = 0.74;
  const g = merge([[0.32, TB[0], 1], [TB[0], TB[1], fT - 0.004], [TB[1], 2.14, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.2), fH, r[2], o)));
  const p = pivot(c.g, fv(VT, 0.32, fH + 0.01, 0), fv(VT, 2.14, fH + 0.01, 0), 1), m = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  c.add(g, m, p.inner, 'Rudder surface'); ANIM.rud.push(p);
  const q = pivot(p.inner, fv(VT, TB[0], fT, 0), fv(VT, TB[1], fT, 0), 1);
  c.add(foilGeo(VT, stepsBy(TB[0] + 0.01, TB[1] - 0.01, 0.2), fT, 1, Object.assign({}, o, { nF: 5, nose: 0.004 })), m, q.inner, 'Balance and trim tab'); ANIM.rudTab.push(q);
  c.add(merge([1.45, 1.75, 2.05].map(h => { const a = fv(VT, h, 1, 0); return rod(a, a.clone().add(V(0.10, 0, 0)), 0.003, 5); })), c.m(0x2a2e33, { metal: 0.3, rough: 0.6 }), p.inner, 'Static dischargers', { cast: false });
})();
/* ====================== FAHRWERK ====================== */
/* Reifen als Drehkörper (Achse z, Mitte im Ursprung): R Aussenradius, Wd Breite, rr Felgenradius */
function tyreGeo(R, Wd, rr) {
  /* Querschnitt: Wulst an der Felge, gewölbte Flanke, Schulter und eine leicht ballige Lauffläche mit vier Längsrillen */
  const h = Wd / 2, d = R - rr, P = [], flank = [[0, 0.78], [0.10, 0.93], [0.30, 1.0], [0.55, 0.985], [0.78, 0.90], [0.92, 0.74]];
  const crown = z => R * (1 - 0.014 * Math.pow(z / (0.58 * h), 2)), gw = 0.032 * h, gd = 0.013 * R;
  flank.forEach(q => P.push([rr + q[0] * d, -q[1] * h]));
  P.push([crown(-0.58 * h), -0.58 * h]);
  [-0.36, -0.12, 0.12, 0.36].forEach(k => { const z = k * h; P.push([crown(z - gw), z - gw], [crown(z) - gd, z - gw * 0.55], [crown(z) - gd, z + gw * 0.55], [crown(z + gw), z + gw]); });
  P.push([crown(0.58 * h), 0.58 * h]);
  flank.slice().reverse().forEach(q => P.push([rr + q[0] * d, q[1] * h]));
  return lathe(P, 56, 'z');
}
function wheelGeo(R, Wd, rr) {   // Felge mit Felgenhorn, Tiefbett, Radscheibe und Nabenkappe, Aussenseite +z
  const h = Wd / 2;
  return lathe([[0.001, h * 0.80], [rr * 0.16, h * 0.79], [rr * 0.27, h * 0.70], [rr * 0.30, h * 0.52], [rr * 0.44, h * 0.46], [rr * 0.80, h * 0.46], [rr * 0.86, h * 0.56], [rr * 0.93, h * 0.60], [rr * 0.97, h * 0.84], [rr * 1.05, h * 0.90], [rr * 1.06, h * 0.80], [rr, h * 0.74],
    [rr, -h * 0.74], [rr * 1.06, -h * 0.80], [rr * 1.05, -h * 0.90], [rr * 0.95, -h * 0.84], [rr * 0.90, -h * 0.5], [rr * 0.5, -h * 0.4], [0.001, -h * 0.4]], 40, 'z');
}
/* Zubehör der Felge: Zuganker am Rand, Erleichterungsbohrungen (dunkel) in der Radscheibe, Ventil. o = Aussenseite (+1/-1) */
function wheelBits(rr, Wd, x, y, z, o, nB, nH) {
  const h = Wd / 2, bolts = [], holes = [];
  for (let i = 0; i < nB; i++) { const a = i / nB * TAU; bolts.push(cyl(rr * 0.035, rr * 0.035, 0.012, 'z', x + rr * 0.895 * Math.cos(a), y + rr * 0.895 * Math.sin(a), z + o * (h * 0.585 + 0.004), 6)); }
  for (let i = 0; i < nH; i++) { const a = (i + 0.5) / nH * TAU; holes.push(cyl(rr * 0.115, rr * 0.115, 0.004, 'z', x + rr * 0.62 * Math.cos(a), y + rr * 0.62 * Math.sin(a), z + o * (h * 0.46 + 0.0025), 14)); }
  bolts.push(rod([x + rr * 0.97, y, z + o * h * 0.80], [x + rr * 0.93, y, z + o * (h * 0.80 + 0.035)], 0.005, 5));
  return { bolts, holes };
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
const GEAR = { MP: V(8.22, -1.105, 1.62), MA: V(8.68, GY + 0.300, 1.65), MR: 90 * D2R, NP: V(1.90, -0.62, 0), NA: V(1.62, gyAt(1.62) + 0.222, 0), NR: -86 * D2R, act: [], brace: null };

c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', cat: 'Landing gear', ata: '32-10', color: 0x9aa7b3, cast: true, recv: true, anchor: [9.1, -1.5, 2.0],
  text: 'Each main leg is a trailing link: the wheels hang on a lever behind the leg, and a separate shock strut takes the load. The lever moves up and back over a bump, which makes even grass, gravel and snow bearable. Two wide low-pressure tyres per leg (73 psi) spread the load so that they do not sink in. The gear is not hydraulic: electric actuators with ball screws raise and lower it. In an emergency a lever releases the locks and the actuator brakes, and the legs fall by gravity.',
  facts: [['Design', 'trailing link, twin wheels'], ['Track', '3.30 m'], ['Tyres', '24 × 7.7, 73 psi'], ['Actuation', 'electromechanical, no hydraulics'], ['Brakes', 'hydraulic, steel discs, anti-skid'], ['V_LE | V_LO', '250 kt | 250 kt extend, 200 kt retract']],
  parts: ['Main strut', 'Trailing link', 'Shock strut', 'Electric actuator', 'Wheels and brakes', 'Leg door', 'Gear bay']
});
(function () {
  const mS = c.m(0xe4e7ea, { metal: 0.25, rough: 0.42 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x2d2f32, { metal: 0, rough: 0.9, env: 0.45 }), mW = c.m(0xc9ced3, { metal: 0.55, rough: 0.42 }), mB = c.m(0x2c2e31, { metal: 0.55, rough: 0.6 }), mH = c.m(0x2a2d31, { metal: 0.3, rough: 0.5 });
  const P = GEAR.MP, A = GEAR.MA, K = V(8.33, GY + 0.40, 1.68);        // K = Drehpunkt der Schwinge am unteren Ende des Beins
  const S = [], C = [], H = [], d = K.clone().sub(P), L = d.length(); d.normalize(); const at = k => P.clone().addScaledVector(d, k);
  /* Bein: Lagerachse, schlanker Hauptträger, Gabel für die Schwinge */
  S.push(cyl(0.045, 0.045, 0.46, 'x', P.x, P.y, P.z, 16)); [-0.21, 0.21].forEach(dx => S.push(cyl(0.062, 0.062, 0.05, 'x', P.x + dx, P.y, P.z, 16)));
  S.push(rod(at(-0.05), at(0.16), 0.070, 20), rod(at(0.12), at(L), 0.056, 20, 0.048), rod(at(0.20), at(0.23), 0.063, 20), rod(at(0.24), V(P.x + 0.18, P.y + 0.01, P.z), 0.024, 10));
  S.push(rod(V(K.x, K.y, K.z - 0.085), V(K.x, K.y, K.z + 0.085), 0.045, 16));
  /* Schwinge: zwei Arme vom Drehpunkt nach hinten zum Achsträger */
  [-0.05, 0.05].forEach(dz => S.push(rod(V(K.x, K.y, K.z + dz), V(A.x, A.y, A.z + dz * 0.8), 0.034, 12, 0.030)));
  S.push(rod(V(A.x, A.y, A.z - 0.07), V(A.x, A.y, A.z + 0.07), 0.052, 18), rod(V(A.x, A.y, A.z - 0.25), V(A.x, A.y, A.z + 0.25), 0.028, 14));
  /* Federbein zwischen Beinkopf (hinten) und Schwinge */
  const F0 = V(P.x + 0.14, P.y - 0.10, P.z - 0.004), F1 = V(lerp(K.x, A.x, 0.74), lerp(K.y, A.y, 0.74) + 0.05, lerp(K.z, A.z, 0.74)), fd = F1.clone().sub(F0);
  S.push(rod(F0, F0.clone().addScaledVector(fd, 0.60), 0.042, 18), rod(F0.clone().addScaledVector(fd, 0.57), F0.clone().addScaledVector(fd, 0.63), 0.047, 18), rod(at(0.09), F0, 0.03, 10));
  S.push(rod(F0.clone().add(V(0, 0, -0.05)), F0.clone().add(V(0, 0, 0.05)), 0.022, 10), rod(F1.clone().add(V(0, 0, -0.06)), F1.clone().add(V(0, 0, 0.06)), 0.020, 10), rod(F1, F1.clone().add(V(0, -0.05, 0)), 0.03, 10));
  C.push(rod(F0.clone().addScaledVector(fd, 0.60), F1, 0.027, 16));
  [-1, 1].forEach(k => H.push(tube([at(0.10).add(V(-0.07, 0, 0.02 * k)), at(L * 0.6).add(V(-0.06, 0, 0.025 * k)), V(K.x - 0.02, K.y + 0.06, K.z + 0.07 * k), V(lerp(K.x, A.x, 0.5), K.y + 0.02, A.z + 0.085 * k), V(A.x - 0.07, A.y + 0.03, A.z + 0.10 * k)], 0.005, { rs: 5 })));
  const T1 = [], W1 = [], B1 = [], R = 0.305, WD = 0.193, RR = 0.137;
  [-0.165, 0.165].forEach(dz => {
    const z = A.z + dz, o = dz > 0 ? 1 : -1, t = tyreGeo(R, WD, RR); t.translate(A.x, A.y, z); T1.push(t);
    const w = wheelGeo(R, WD, RR); if (o < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, z); W1.push(w);
    const wb = wheelBits(RR, WD, A.x, A.y, z, o, 9, 9); W1.push(...wb.bolts); B1.push(...wb.holes);
    B1.push(cyl(0.118, 0.118, 0.085, 'z', A.x, A.y, z - o * 0.045, 28), cyl(0.098, 0.098, 0.022, 'z', A.x, A.y, z - o * 0.096, 24));
    for (let i = 0; i < 5; i++) { const q = (i + 0.5) / 5 * TAU; B1.push(cyl(0.018, 0.018, 0.03, 'z', A.x + 0.078 * Math.cos(q), A.y + 0.078 * Math.sin(q), z - o * 0.108, 10)); }
  });
  /* Beinklappe: Platte aussen am Bein, schliesst den Schacht in der Flügelunterseite */
  const LD = gridGeo(range(-0.20, 0.17, 8), range(-0.13, 0.80, 12), (w, k) => { const q = at(k * L / 0.72), n = 1 - 0.32 * sstep(0.35, 0.8, k); return [q.x + w * n + 0.02, q.y, q.z + 0.175 - 0.25 * w * w]; });
  [0.16, 0.45].forEach(k => S.push(rod(at(k), at(k).add(V(0, 0, 0.155)), 0.012, 6)));
  const mD = c.m(0xb3b9bf, paint({ side: T.DoubleSide, rough: 0.46 }));
  SIDES.forEach(side => {
    const pv = pivot(c.g, sideV(P, side), sideV(P, side).add(V(1, 0, 0)), side), nm = side > 0 ? ' left' : ' right';
    const add = (list, m, sub) => c.add(sideGeo(merge(list), side), m, pv.inner, sub + nm);
    add(S, mS, 'Main strut and trailing link'); add(C, mC, 'Shock strut piston'); add(H, mH, 'Brake lines'); add(T1, mT, 'Tyres 24 × 7.7'); add(W1, mW, 'Rims'); add(B1, mB, 'Brakes');
    c.add(sideGeo(LD, side), mD, pv.inner, 'Leg door' + nm);
    pv.side = side; ANIM.gearM.push(pv);
    /* elektrischer Stellantrieb (Kugelgewindetrieb): Gehäuse fest im Flügel, Spindel am Bein */
    const S1 = sideV(V(8.40, -1.13, 1.16), side), arm = V(0.05, 0, -0.05);
    const tubeM = stick(mS, 0.030, 12, c.g, 'Electric gear actuator' + nm), rodM = stick(mC, 0.017, 10, c.g, 'Electric gear actuator' + nm);
    GEAR.act.push({ pv, side, S1, loc: at(0.22).add(arm), tubeM, rodM });
    c.add(cyl(0.04, 0.04, 0.13, 'x', S1.x + 0.06, S1.y + 0.03, S1.z, 14), mH, null, 'Electric motor of the actuator' + nm);
  });
  GEAR.act.forEach(a => {
    const p = q => sideV(q, a.side), w = ang => { const v = p(a.loc).sub(a.pv.A); v.applyAxisAngle(V(1, 0, 0), ang * a.side); return v.add(a.pv.A); };
    const d0 = w(0).distanceTo(a.S1), d1 = w(GEAR.MR).distanceTo(a.S1); a.Lt = Math.min(d0, d1) * 0.96; a.Lr = Math.max(Math.max(d0, d1) - a.Lt + 0.03, 0.1); a.w = w;
  });
})();

c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0x9aa7b3, cast: true, recv: true, anchor: [1.95, -1.45, 0.35],
  text: 'The nose gear has a single wheel in a fork. Its tyre carries a chine: a rubber lip that throws water and slush sideways, away from the engine intakes. The pedals steer the wheel up to about 16° either way; for tighter turns the pilots brake one side, and the wheel then casters freely up to about 60°. That is enough for a U-turn on a strip about 15 m wide. An electric actuator folds the gear forward into the nose, so in an emergency the airflow helps to push it down.',
  facts: [['Tyre', '450 × 190-5 with chine, 58 psi'], ['Steering', '±16° with the pedals, castering to 60°'], ['Turn on the runway', 'approx. 15 m width for 180°'], ['Retraction', 'forward, electric actuator']],
  parts: ['Shock strut', 'Fork', 'Steering', 'Drag strut', 'Wheel with chine tyre', 'Doors', 'Gear bay']
});
(function () {
  const mS = c.m(0xe4e7ea, { metal: 0.25, rough: 0.42 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x2d2f32, { metal: 0, rough: 0.9, env: 0.45 }), mW = c.m(0xc9ced3, { metal: 0.55, rough: 0.42 }), mH = c.m(0x2c2e31, { metal: 0.55, rough: 0.6 });
  const P = GEAR.NP, A = GEAR.NA, F = V(1.745, gyAt(1.70) + 0.50, 0), d = F.clone().sub(P), L = d.length(); d.normalize(); const at = k => P.clone().addScaledVector(d, k);
  const pv = pivot(c.g, P, P.clone().add(V(0, 0, 1)), 1); ANIM.gearN = pv;
  const S = [rod(at(-0.05), at(0.10), 0.055, 18), rod(at(0.06), at(0.56), 0.043, 18), rod(at(0.53), at(0.58), 0.050, 18), cyl(0.032, 0.032, 0.30, 'z', P.x, P.y, P.z, 12)];
  SIDES.forEach(s => S.push(cyl(0.044, 0.044, 0.03, 'z', P.x, P.y, 0.135 * s, 14)));
  S.push(rod(at(0.38).add(V(0, 0, -0.05)), at(0.38).add(V(0, 0, 0.05)), 0.054, 18));
  SIDES.forEach(s => S.push(rod(at(0.30).add(V(0.03, 0, 0.06 * s)), at(0.40).add(V(-0.13, 0, 0.075 * s)), 0.016, 8)));
  /* Gabel: Kopf oben, zwei Arme schräg nach vorn unten zur Achse */
  S.push(rod(at(L - 0.03), at(L + 0.02), 0.052, 16), rod(V(F.x, F.y, -0.125), V(F.x, F.y, 0.125), 0.030, 12), rod(V(A.x, A.y, -0.15), V(A.x, A.y, 0.15), 0.022, 12));
  SIDES.forEach(s => S.push(rod(V(F.x, F.y, 0.125 * s), V(A.x, A.y, 0.128 * s), 0.030, 12, 0.026), sph(0.032, F.x, F.y, 0.125 * s), cyl(0.036, 0.036, 0.02, 'z', A.x, A.y, 0.142 * s, 14)));
  /* Drehmomentschere hinten */
  const t1 = at(0.56).add(V(0.065, 0, 0)), t2 = at(L).add(V(0.065, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(0.10, 0, 0));
  S.push(rod(at(0.56), t1, 0.012, 6), rod(at(L), t2, 0.012, 6));
  [-0.022, 0.022].forEach(dz => { const o = V(0, 0, dz); S.push(rod(t1.clone().add(o), tk.clone().add(o), 0.008, 6), rod(t2.clone().add(o), tk.clone().add(o), 0.008, 6)); });
  c.add(merge(S), mS, pv.inner, 'Shock strut, fork and steering'); c.add(rod(at(0.55), at(L), 0.032, 14), mC, pv.inner, 'Piston tube');
  /* Reifen mit Schmutzlippe (Chine) */
  const R = 0.225, WD = 0.185, RR = 0.088, t = tyreGeo(R, WD, RR); t.translate(A.x, A.y, 0);
  const ch = SIDES.map(s => { const g = lathe([[0.150, 0.088], [0.188, 0.118], [0.200, 0.118], [0.196, 0.078]], 48, 'z'); if (s < 0) { const m = mirrorZ(g); m.translate(A.x, A.y, 0); return m; } g.translate(A.x, A.y, 0); return g; });
  c.add(merge([t].concat(ch)), mT, pv.inner, 'Tyre 450 × 190-5 with chine');
  const w1 = wheelGeo(R, WD, RR), w2 = mirrorZ(w1); [w1, w2].forEach(g => g.translate(A.x, A.y, 0)); c.add(merge([w1, w2]), mW, pv.inner, 'Rim');
  /* Knickstrebe: oben vorn im Schacht, unten am Bein */
  GEAR.brace = { S1: V(1.36, -0.52, 0), loc: at(0.30), a: 0, b: 0, m1: stick(mS, 0.020, 10, c.g, 'Drag strut'), m2: stick(mS, 0.020, 10, c.g, 'Drag strut') };
  const B = GEAR.brace, L0 = B.loc.distanceTo(B.S1); B.a = L0 * 0.5; B.b = L0 * 0.5 + 1e-4;
  /* Schacht */
  const nb = NLG_BAY, mBay = c.m(0x8d969e, { metal: 0.3, rough: 0.7 }), Y1 = -0.44, BW = [], yb = x => FB(x) + 0.02, X = uniq(stepsBy(nb.x0, nb.x1, 0.12));
  BW.push(gridGeo(X, [-nb.hz, nb.hz], (x, z) => [x, Y1, z]));
  SIDES.forEach(s => BW.push(gridGeo(X, [0, 1], (x, k) => [x, lerp(yb(x), Y1, k), nb.hz * s])));
  [nb.x0, nb.x1].forEach(x => BW.push(gridGeo([-nb.hz, nb.hz], [0, 1], (z, k) => [x, lerp(yb(x), Y1, k), z])));
  c.add(merge(BW), mBay, null, 'Gear bay', { cast: false });
  /* Klappen: vorn ein Paar, das nach dem Fahren schliesst; hinten eine Klappe, die mit dem Bein offen bleibt */
  const mD = c.m(0xffffff, paint({ map: SKIN.tex, side: T.FrontSide })), mI = c.m(0xd6dade, { metal: 0.1, rough: 0.6, side: T.BackSide });
  [[nb.x0 + 0.006, nb.xm - 0.006, ANIM.nDoorsF, 'Forward nose gear door'], [nb.xm + 0.006, nb.x1 - 0.006, ANIM.nDoorsA = [], 'Aft nose gear door']].forEach(q => SIDES.forEach(side => {
    const tz = x => tOfZ(x, nb.hz - 0.006, false), tt = (x, k) => side > 0 ? lerp(-PI / 2, tz(x), k) : lerp(-PI / 2, -PI - tz(x), k);
    const g = gridGeo(stepsBy(q[0], q[1], 0.08), range(0, 1, 6), (x, k) => fpt(x, tt(x, k), 0.004), { uv: (x, k) => { const t = tt(x, k); return skinUV(x, t < -PI / 2 ? t + TAU : t); }, flip: side < 0 });
    const a = fpt(q[0], tt(q[0], 1), 0.004), b = fpt(q[1], tt(q[1], 1), 0.004), p = pivot(c.g, V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), side);
    c.add(g, mD, p.inner, q[3] + (side > 0 ? ' left' : ' right')); c.add(g, mI, p.inner, q[3] + ', inside', { cast: false });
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
/* ====================== TRIEBWERKE: WILLIAMS FJ44-4A-QPM (eigenes Schnittmodell) ======================
   Lokale Achsen: x nach hinten ab der Einlauflippe, y oben, z seitlich; Triebwerksmitte (XE, YE, ±ZE) am Heckrumpf.
   Bauform: Zweiwellen-Mantelstrom, 1 Fan-Stufe mit breiten Schaufeln ohne Dämpfer und axiale Mitteldruckstufen (N1),
   einstufiger Radialverdichter (N2), Ringbrennkammer, 1-stufige Hochdruck- und 2-stufige Niederdruckturbine, gemeinsame lange Düse.
   Kein Schubumkehrer. Die Innenteile sind nach der veröffentlichten Bauform der FJ44-Reihe vereinfacht gezeichnet. */
const XE = 10.83, YE = 0.44, ZE = 1.40;
const EN = { R: 0.52, L: 2.85, FN: 2.85, RV: 1.95 };        // grösster Radius, Gesamtlänge, Ende der Düse, Beginn des Düsenteils
/* Gondel nach Fotos: polierte Lippe, bauchige Mitte, stark eingezogen zur kleinen Düse */
const enOut = pchip([[0, 0.318], [0.03, 0.345], [0.12, 0.380], [0.35, 0.440], [0.65, 0.492], [1.00, 0.518], [1.30, 0.517], [1.65, 0.488], [2.00, 0.428], [2.40, 0.335], [2.70, 0.252], [2.85, 0.208]]);
const enIn = pchip([[0, 0.318], [0.04, 0.298], [0.20, 0.290], [0.50, 0.300], [0.74, 0.306], [0.95, 0.312], [1.30, 0.356], [1.75, 0.376], [2.05, 0.352], [2.40, 0.292], [2.85, 0.198]]);
const enCore = pchip([[0.92, 0.178], [1.10, 0.205], [1.40, 0.248], [1.85, 0.245], [2.15, 0.200], [2.40, 0.150]]);
const enPlug = pchip([[2.16, 0.105], [2.28, 0.108], [2.42, 0.085], [2.56, 0.045], [2.64, 0.012]]);
/* Austrittsebene leicht schräg: unten etwas länger als oben (Exact-Düse, lenkt den Strahl bei wenig Fahrt rund 3° nach oben);
   der hintere Teil der Gondel steigt leicht an */
const enScarf = (x, y) => x - 0.05 * sstep(2.3, 2.85, x) * (y / 0.20), enRise = x => 0.055 * sstep(1.5, 2.85, x) + 0.02 * (1 - sstep(0, 0.6, x));
function buildFJ44(no) {
  const root = new T.Group(), comps = [], byId = {}, SPIN = [];
  const mk = (id, name, spool, inner) => { const c = { id, name, spool: spool || 0, g: new T.Group(), stat: new T.Group(), rot: new T.Group(), inner: !!inner }; c.g.add(c.stat, c.rot); root.add(c.g); comps.push(c); byId[id] = c; return c; };
  const add = (c, geo, m, rot) => { const me = new T.Mesh(geo, m); (rot ? c.rot : c.stat).add(me); return me; };
  const scarf = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXY(i, enScarf(x, y), y + enRise(x)); } return g; };
  const shell = (f, x0, x1, n, seg) => scarf(lathe(range(x0, x1, n).map(x => [f(x), x]), seg || 56, 'x'));
  const disc = (x, r0, r1, w) => lathe([[r0, x - w / 2], [r1, x - w / 2], [r1, x + w / 2], [r0, x + w / 2]], 32, 'x');
  /* Schaufelkranz: n Schaufeln von r0 bis r1 in Station x, Sehne ch, Anstellung st */
  function blades(x, r0, r1, n, ch, st, th) {
    const L = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, g = new T.BoxGeometry(ch, r1 - r0, th || 0.004); g.translate(0, (r0 + r1) / 2, 0); g.applyMatrix4(new T.Matrix4().makeRotationY(st)); g.rotateX(a); g.translate(x, 0, 0); L.push(g); }
    return merge(L);
  }
  /* Fan-Schaufel mit breiter Sehne ohne Dämpfer: innen flach, aussen stark verdreht und nach vorn gepfeilt */
  function fanBlades(n) {
    const L = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      L.push(gridGeo(range(0, 1, 10), range(0, 1, 7), (r, f) => {
        const R = lerp(0.105, 0.299, r), ch = lerp(0.105, 0.150, Math.sin(PI * (0.25 + 0.5 * r))), st = lerp(0.38, 1.02, r), k = f - 0.5, b = 0.012 * Math.sin(PI * f);
        const x = 0.74 + 0.035 * Math.sin(PI * r) - 0.02 * r * r + k * ch * Math.cos(st) + b * Math.sin(st), t = k * ch * Math.sin(st) - b * Math.cos(st), q = a + t / R;
        return [x, R * Math.cos(q), R * Math.sin(q)];
      }));
    }
    return merge(L);
  }
  const mPaint = mat(0xf2f4f6, paint({ rough: 0.35, side: T.DoubleSide })), mLip = mat(0xe3e7ea, { metal: 1, rough: 0.12 }), mDuct = mat(0x8a929a, { metal: 0.4, rough: 0.55, side: T.DoubleSide });
  const inlet = mk('inlet', 'Air intake');
  add(inlet, shell(enOut, 0.08, 0.52, 12), mPaint); add(inlet, shell(enIn, 0.08, 0.60, 14), mDuct);
  add(inlet, scarf(lathe(range(0.08, 0, 8).map(x => [enIn(x), x]).concat(range(0, 0.08, 8).slice(1).map(x => [enOut(x), x])), 56, 'x')), mLip);
  const cowl = mk('fancowl', 'Engine cowl');
  add(cowl, shell(enOut, 0.52, EN.RV, 20), mPaint); add(cowl, shell(enIn, 0.60, EN.RV, 18), mDuct);
  [0.52, EN.RV].forEach(x => add(cowl, scarf(lathe([[enOut(x) + 0.0006, x - 0.0025], [enOut(x) + 0.0015, x], [enOut(x) + 0.0006, x + 0.0025]], 56, 'x')), mat(0x7c858d, { metal: 0.6, rough: 0.4 })));
  const noz = mk('nozzle', 'Exact nozzle (no moving parts)');
  add(noz, shell(enOut, EN.RV, EN.FN - 0.10, 16), mPaint); add(noz, shell(enOut, EN.FN - 0.10, EN.FN, 4), mat(0x9a9288, { metal: 0.85, rough: 0.35, side: T.DoubleSide }));
  add(noz, shell(x => lerp(enIn(x), enOut(x), x > 2.80 ? (x - 2.80) / 0.05 * 0.9 : 0), EN.RV, EN.FN, 20), mat(0x6f675f, { metal: 0.75, rough: 0.5, side: T.DoubleSide }));
  const mFan = mat(0x6a737c, { metal: 0.9, rough: 0.28, side: T.DoubleSide }), mLP = mat(0x4f9fd0, { metal: 0.6, rough: 0.35 }), mHP = mat(0x2fb3a8, { metal: 0.6, rough: 0.35, side: T.DoubleSide }), mHot = mat(0xd9643a, { metal: 0.6, rough: 0.4 }), mLPT = mat(0xd39a3a, { metal: 0.6, rough: 0.4 });
  const fan = mk('fan', 'Fan and spinner', 1, false), spN = [[0.001, 0.50], [0.025, 0.525], [0.052, 0.565], [0.080, 0.615], [0.102, 0.675], [0.108, 0.80]];
  add(fan, lathe(spN, 28, 'x'), mat(0x2c3238, { metal: 0.6, rough: 0.35 }), true);
  { const f = pchip(spN), pts = range(0, 1, 30).map(k => { const r = lerp(0.012, 0.095, k), a = k * 5; return V(f(r) - 0.003, r * Math.cos(a), r * Math.sin(a)); });
    add(fan, tube(pts, 0.0035, { rs: 5, dens: 80 }), mat(0xf4f4f0, { metal: 0, rough: 0.6 }), true); }
  add(fan, merge([fanBlades(20), disc(0.74, 0.03, 0.108, 0.11)]), mFan, true);
  const ogv = mk('ogv', 'Outlet guide vanes', 0, false);
  add(ogv, blades(1.02, 0.195, 0.322, 34, 0.07, 0.12, 0.004), mat(0x9aa3ac, { metal: 0.6, rough: 0.4 }));
  const casing = mk('casing', 'Core cowl and case', 0, false);
  add(casing, lathe(range(0.92, 2.40, 20).map(x => [enCore(x), x]), 48, 'x'), mat(0xaab1b8, { metal: 0.75, rough: 0.35, side: T.DoubleSide }));
  const ipc = mk('ipc', 'Intermediate-pressure compressor (axial, on the N1 shaft)', 1, true);
  const I1 = []; [0.98, 1.05, 1.12].forEach((x, i) => { const r1 = 0.165 - i * 0.006, r0 = 0.105 + i * 0.008; I1.push(blades(x, r0, r1, 30 + i * 5, 0.030, 0.65, 0.003), disc(x, 0.045, r0, 0.022)); });
  add(ipc, merge(I1), mLP, true);
  /* Radialverdichter: Rad mit geschwungenen Schaufeln, die Luft tritt vorn ein und aussen aus */
  const hpc = mk('hpc', 'High-pressure compressor (centrifugal)', 2, true);
  { const L = [lathe([[0.045, 1.22], [0.062, 1.24], [0.085, 1.30], [0.125, 1.355], [0.185, 1.385], [0.185, 1.395], [0.10, 1.41], [0.045, 1.42]], 48, 'x')], hub = pchip([[0, 0.055], [0.5, 0.092], [1, 0.182]]), tip = pchip([[0, 0.135], [0.5, 0.148], [1, 0.183]]), hx = pchip([[0, 1.235], [0.5, 1.31], [1, 1.383]]), tx = pchip([[0, 1.235], [0.5, 1.285], [1, 1.355]]);
    for (let i = 0; i < 18; i++) L.push(gridGeo(range(0, 1, 10), [0, 1], (u, v) => { const r = lerp(hub(u), tip(u), v), x = lerp(hx(u), tx(u), v), a = i / 18 * TAU + 0.9 * Math.pow(1 - u, 2) - 0.35 * u; return [x, r * Math.cos(a), r * Math.sin(a)]; }));
    add(hpc, merge(L), mHP, true); }
  const comb = mk('comb', 'Annular combustor', 0, true);
  const flame = new T.Mesh(lathe([[0.115, 1.50], [0.128, 1.54], [0.128, 1.66], [0.120, 1.72], [0.165, 1.72], [0.205, 1.67], [0.210, 1.55], [0.180, 1.50], [0.115, 1.50]], 40, 'x'), mHot); comb.stat.add(flame);
  add(comb, merge([new T.TorusGeometry(0.228, 0.005, 6, 48).rotateY(PI / 2).translate(1.52, 0, 0)].concat(range(0, 1, 1).map(i => { const g = rod(V(1.58, 0.255, 0), V(1.60, 0.19, 0), 0.010, 8); g.rotateX(0.8 + i * 1.2); return g; }))), mat(0xd8b04a, { metal: 0.8, rough: 0.3 }));
  const hpt = mk('hpt', 'High-pressure turbine (1 stage)', 2, true);
  add(hpt, merge([blades(1.80, 0.125, 0.175, 46, 0.032, -0.6, 0.005), disc(1.80, 0.045, 0.125, 0.045)]), mHot, true);
  const lpt = mk('lpt', 'Low-pressure turbine (2 stages)', 1, true), T3 = [];
  [1.92, 2.04].forEach((x, i) => T3.push(blades(x, 0.118, 0.186 + i * 0.012, 48 + i * 6, 0.036, -0.55, 0.0045), disc(x, 0.035, 0.118, 0.028))); add(lpt, merge(T3), mLPT, true);
  const shafts = mk('shafts', 'Shafts N1 and N2', 0, true);
  add(shafts, cyl(0.022, 0.022, 1.34, 'x', 1.40, 0, 0, 14), mat(0x4c8fd9, { metal: 0.7, rough: 0.3 }));
  add(shafts, cyl(0.040, 0.040, 0.58, 'x', 1.52, 0, 0, 16, true), mat(0xe27b3b, { metal: 0.7, rough: 0.3, side: T.DoubleSide }));
  const mixer = mk('mixer', 'Core nozzle and exhaust cone', 0, false);
  add(mixer, lathe(range(2.16, 2.64, 16).map(x => [enPlug(x), x]), 40, 'x'), mat(0x7c746a, { metal: 0.85, rough: 0.45 }));
  add(mixer, lathe(range(2.10, 2.40, 6).map(x => [enCore(x) - 0.010, x]), 40, 'x'), mat(0x4e4740, { metal: 0.8, rough: 0.5, side: T.DoubleSide }));
  /* Anbaugeräte unten am Kerntriebwerk */
  const agb = mk('agb', 'Accessories: gearbox, starter-generator, fuel unit, oil pump and tank', 0, true);
  add(agb, merge([rbox(0.34, 0.05, 0.15, 0.015, 1.42, -0.275, 0), cyl(0.052, 0.052, 0.20, 'x', 1.26, -0.29, 0.045, 18), rbox(0.12, 0.065, 0.075, 0.012, 1.60, -0.29, 0.03), cyl(0.028, 0.028, 0.09, 'x', 1.58, -0.29, -0.05, 14), sph(0.040, 1.40, -0.245, 0.13, 1.9, 1, 1)]), mat(0xd9a54a, { metal: 0.5, rough: 0.45 }));
  return { root, comps, byId, SPIN, getFlame: () => flame, no };
}

comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE + 0.5, YE + 0.52, ZE + 0.2], engine: true,
  text: 'The nacelles sit high on the rear fuselage, above and behind the wing. The wing and the flaps shield the intakes from stones and water thrown up by the wheels, which is a condition for flying from gravel strips. The polished inlet lip is heated with bleed air. At the rear, the "Exact" nozzle has no moving parts: at low airspeed the jet clings to its curved wall and is turned about 3° upwards, which helps with trim and control on take-off; in cruise it flows straight aft. There is no thrust reverser: lift dump, brakes and the low approach speed have to do.',
  facts: [['Position', 'rear fuselage, on short pylons'], ['Intake', 'lip anti-iced with bleed air'], ['Nozzle', 'Exact: turns the jet approx. 3° at low speed, passive'], ['Thrust reverser', 'none']],
  parts: ['Air intake', 'Engine cowl', 'Exact nozzle']
});
comp({
  id: 'triebwerk', name: 'Williams FJ44-4A-QPM engine', short: 'FJ44', cat: 'Engines', ata: '72', color: 0x9fb4c8, anchor: [XE + 2.6, YE + 0.2, ZE + 0.25], engine: true,
  text: 'Two small twin-spool turbofans. The low-pressure spool (N1) carries the fan and axial compressor stages; the high-pressure spool (N2) drives a single centrifugal compressor, which is short and robust. FADEC computers with two channels control the thrust. If one engine fails on take-off, automatic thrust reserve (ATR) raises the other one from 3,420 to 3,600 lbf. The PC-24 has no APU: on the ground the right engine runs in Quiet Power Mode, far below normal idle, and supplies electricity and air.',
  facts: [['Take-off thrust', '15.2 kN (3,420 lbf) each'], ['With ATR', '16.0 kN (3,600 lbf), 10 min, one engine out'], ['Spools', '2: N1 fan and axial stages, N2 centrifugal compressor'], ['Turbines', '1 HP stage, 2 LP stages'], ['ITT limit', '855 °C take-off, 835 °C continuous'], ['Control', 'FADEC, two channels']],
  parts: ['Fan', 'Outlet guide vanes', 'Intermediate-pressure compressor', 'Centrifugal compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Shafts', 'Core nozzle and exhaust cone']
});
comp({
  id: 'anbau', name: 'Engine accessories', short: 'Accessories', cat: 'Engines', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.4, YE - 0.32, ZE + 0.1], engine: true,
  text: 'The N2 spool drives a gearbox below the core. The most important unit on it is the starter-generator: it turns the engine for the start, powered by battery 2 or external power, and becomes a 28 V DC generator once the engine runs. Next to it are the fuel pump and metering unit and the oil pump. A small alternator feeds the FADEC with its own power above about 80 % N2.',
  facts: [['Starter-generator', '28 V DC, up to 400 A per side'], ['Fuel', 'pump and metering unit, controlled by FADEC'], ['Starting', 'electric, light-off at approx. 17 % N2'], ['Ignition', 'two igniters']],
  parts: ['Gearbox', 'Starter-generator', 'Fuel metering unit', 'Oil pump', 'Oil tank']
});
c = comp({
  id: 'pylone', name: 'Engine pylons', short: 'Pylon', cat: 'Engines', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 1.4, YE + 0.1, 0.95], engine: true,
  text: 'A short horizontal pylon connects each nacelle to strong frames in the rear fuselage. Fuel, bleed air and cables cross through it. In a fire the crew presses ENG ISOL, and shut-off valves close the lines at once; FIRE XTING then discharges the bottle.',
  facts: [['Design', 'short horizontal strut to two strong frames'], ['Lines', 'fuel, bleed air, electrics'], ['Fire', 'shut-off valves outside the nacelle']],
  parts: ['Pylon', 'Mount beams']
});
(function () {
  const PY = { le: s => 11.42 + 0.30 * (s - 0.6), ch: s => 1.95 - 0.25 * (s - 0.6), tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, YE - 0.03 + h + 0.03 * (s - 0.6), s] };
  c.add(both(foilGeo(PY, [0.35, 0.6, 0.8, 1.0, 1.15], 0, 1, { nF: 18 })), c.m(0xffffff, paint({ rough: 0.4 })), null, 'Pylon');
  c.add(both(merge([11.95, 12.75].map(x => box(0.055, 0.09, 0.75, x, YE - 0.02, 0.86)))), c.m(0x8a939b, { metal: 0.7, rough: 0.4 }), null, 'Mount beams', { cast: false });
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', nozzle: 'gondel', agb: 'anbau' };
const ENG = [];
SIDES.forEach(side => {
  const E = buildFJ44(side > 0 ? 1 : 2); E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g);
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)'), sh = id === 'gondel';
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
WARP.on = true;                           // Cockpit, Kabine und Anlagen wieder im Bauraster
/* ====================== COCKPIT DES PC-24: PILATUS ACE, VIER BILDSCHIRME IN T-ANORDNUNG, STEUERHÖRNER ======================
   Instrumentenbrett, Überkopfpaneel und Sockel sind Canvas-Texturen (gezeichnet in mm, Ursprung oben links);
   die Bildschirme werden je nach Zustand neu gezeichnet. Augpunkt der Piloten etwa (3.36, 0.47, ±0.40). Aufteilung, Farben und
   Steuerhörner nach Fotos der HB-VVN (AERO Friedrichshafen 2025); kleine Beschriftungen sind vereinfacht. */
const FONT_P = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const GRN = '#3ce46c', CYN = '#33d3ff', AMB = '#ff9d1e', MAG = '#ff55ee', WHT = '#f1f3f5', YEL = '#ffdf1f', RED = '#ff3a33';
const CKPAN = '#7d7a76', CKSTR = '#cfccc6', CKKNE = '#55524f', CKBLK = '#17191c';   // helles, warmes Grau, weisse Leiste, dunkles Kniepaneel, Geräte
const CFL = FLOOR, CKR = 3.84;
const hW = halfW, yZ = (x, z) => yOfZ(x, z, true);
c = comp({
  id: 'cockpit', name: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x5b6b7c, clip: true, cast: true, recv: true, anchor: [2.75, 0.45, 0.5],
  text: 'One pilot can fly the PC-24 alone, and the cockpit is built around that. Four large screens form a T: a primary flight display (PFD) in front of each pilot and two multifunction displays (MFD) one above the other in the middle. Engine gauges sit beside each PFD. The upper middle display shows flight plan and map, the lower one messages and system diagrams. A touchscreen on the pedestal enters routes and frequencies, and a cursor device moves the pointer on the screens. Control wheels move the surfaces through cables and rods. Engine start and the electrical switches sit on the overhead panel.',
  facts: [['Crew', '1 or 2 pilots'], ['Displays', '4 screens of 12 inches: 2 PFD, 2 MFD'], ['Avionics', 'Pilatus ACE (Honeywell Primus Epic 2.0)'], ['Controls', 'control wheels, mechanical'], ['Thrust', 'autothrottle'], ['Stall protection', 'stick shaker, then stick pusher']],
  parts: ['Primary flight displays', 'Upper and lower multifunction display', 'Standby instrument', 'Flight guidance panel', 'Touchscreen controller', 'Thrust levers', 'Flap and speed brake levers', 'Control wheels', 'Overhead panel', 'Pilot seats']
});
const CKM = {
  S: c.m(0x7d7a76, { metal: 0.05, rough: 0.7 }), SD: c.m(0x55524f, { metal: 0.05, rough: 0.8 }), G: c.m(0x1a2136, { metal: 0.02, rough: 0.82 }),
  RED: c.m(0xc3241c, { metal: 0.05, rough: 0.45 }), SIL: c.m(0xe4e6e8, { metal: 0.55, rough: 0.28 }),
  MET: c.m(0xc3c9cf, { metal: 0.9, rough: 0.28 }), BLK: c.m(0x16191c, { metal: 0.15, rough: 0.5 }), GRIP: c.m(0x2a2e33, { metal: 0.1, rough: 0.55 }),
  WH: c.m(0xdfe3e6, { metal: 0.05, rough: 0.5 }), CRM: c.m(0xc9c1a8, { metal: 0.05, rough: 0.6 })
};
const COCKPIT = { thr: [], sb: null, flap: null, yoke: [], col: [], ped: [], gear: null };
/* Zeichenfläche als Textur */
function ckCanvas(wmm, hmm, k) { const cv = document.createElement('canvas'); cv.width = Math.round(wmm * k); cv.height = Math.round(hmm * k); const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return { cv, x, t, w: wmm, h: hmm, k }; }
const ptxt = (x, s, X, Y, sz, col, al, w, f) => { x.font = (w || 600) + ' ' + sz + 'px ' + (f || FONT_P); x.fillStyle = col || '#e6e8e3'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
const pline = (x, pts, col, w, close) => { x.strokeStyle = col; x.lineWidth = w || 1; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (close) x.closePath(); x.stroke(); };
const pbox = (x, X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
/* Bildschirm 270 × 200 mm im schwarzen Rahmen; f zeichnet darin */
const DW = 270, DH = 200;
function screen(x, X, Y, f) {      // (X, Y) = Mitte oben des Rahmens 290 × 205 mm, seitlich je zehn Rahmentasten
  pbox(x, X - 145, Y, 290, 205, CKBLK); x.strokeStyle = '#3c4147'; x.lineWidth = 1.2; x.strokeRect(X - 144, Y + 1, 288, 203);
  for (let i = 0; i < 10; i++) [-1, 1].forEach(q => { pbox(x, X + q * 134 - 6, Y + 17 + i * 17.6, 12, 11, '#2a2f34'); pbox(x, X + q * 134 - 3, Y + 21.5 + i * 17.6, 6, 1.4, '#aeb6bd'); });
  x.save(); x.translate(X - 123, Y + 11); x.scale(246 / DW, 183 / DH); x.beginPath(); x.rect(0, 0, DW, DH); x.clip(); pbox(x, 0, 0, DW, DH, '#030506'); f(x); x.restore();
}
/* Teilfeld eines Bildschirms: Ursprung und Massstab */
const sub2 = (x, X, Y, k, f) => { x.save(); x.translate(X, Y); x.scale(k, k); f(x); x.restore(); };
/* Band mit Skala (Fahrt oder Höhe) */
function tape(x, X, w, v, pxu, step, lab, right) {
  x.save(); x.beginPath(); x.rect(X, 24, w, 112); x.clip(); pbox(x, X, 24, w, 112, '#2a2f35');
  const n0 = Math.floor((v - 56 / pxu) / step), n1 = Math.ceil((v + 56 / pxu) / step);
  for (let n = Math.max(0, n0); n <= n1; n++) { const y = 80 - (n * step - v) * pxu; pline(x, right ? [[X, y], [X + 5, y]] : [[X + w - 5, y], [X + w, y]], WHT, 0.8); const l = lab(n * step); if (l) ptxt(x, l, right ? X + 7 : X + w - 7, y, 8, WHT, right ? 'left' : 'right', 500); }
  x.restore();
}
/* Hauptfluganzeige: Fluglage, Fahrt, Höhe, Steigrate, unten der Kurskreisel */
function drawPFD(x, s) {
  const cx = 92, cy = 80, r = 56;
  x.save(); x.beginPath(); x.rect(cx - 50, 24, 100, 112); x.clip(); x.translate(cx, cy); x.rotate(-s.roll * D2R);
  const k = 2.0, py = s.pitch * k; pbox(x, -120, -200 + py, 240, 200, '#1f7fd6'); pbox(x, -120, py, 240, 200, '#7a4a1f'); pline(x, [[-120, py], [120, py]], WHT, 1);
  for (let p = -30; p <= 30; p += 5) if (p) { const y = py - p * k, w = p % 10 ? 7 : 15; pline(x, [[-w, y], [w, y]], WHT, 0.8); if (p % 10 === 0) ptxt(x, String(Math.abs(p)), w + 7, y, 7, WHT); }
  pline(x, [[0, -r + 4], [-4, -r + 11], [4, -r + 11]], WHT, 1, true); x.restore();
  [-45, -30, -20, -10, 0, 10, 20, 30, 45].forEach(a => { const q = (a - 90) * D2R; pline(x, [[cx + (r - 3) * Math.cos(q), cy + (r - 3) * Math.sin(q)], [cx + (r + 1) * Math.cos(q), cy + (r + 1) * Math.sin(q)]], WHT, 0.8); });
  x.fillStyle = '#050505'; x.strokeStyle = WHT; x.lineWidth = 0.8; [[1], [-1]].forEach(q => { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 34 * q[0], cy + 13); x.lineTo(cx + 22 * q[0], cy + 13); x.closePath(); x.fill(); x.stroke(); });
  if (s.fd) { x.strokeStyle = MAG; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx - 36, cy + 12 - s.fdp); x.lineTo(cx, cy - 1 - s.fdp); x.lineTo(cx + 36, cy + 12 - s.fdp); x.stroke(); }
  if (s.stall) ptxt(x, 'STALL', cx, 42, 13, RED, 'center', 700);
  tape(x, 2, 36, Math.max(40, s.ias), 0.9, 10, v => v % 20 ? '' : String(v));
  if (s.vfe) { const y = 80 - (s.vfe - Math.max(40, s.ias)) * 0.9; if (y > 24) { x.fillStyle = RED; for (let yy = Math.min(136, y); yy > 24; yy -= 7) x.fillRect(35, yy - 4, 3, 4); } }
  pbox(x, 4, 72, 28, 16, '#000'); x.strokeStyle = WHT; x.strokeRect(4, 72, 28, 16); ptxt(x, String(Math.max(40, Math.round(s.ias))), 18, 80.5, 11, WHT, 'center', 600);
  ptxt(x, s.mach > 0.4 ? 'M ' + s.mach.toFixed(2).slice(1) : '', 18, 144, 9, WHT);
  tape(x, 146, 36, s.alt, 0.11, 100, v => v % 200 ? '' : String(v), true);
  pbox(x, 148, 72, 36, 16, '#000'); x.strokeStyle = WHT; x.strokeRect(148, 72, 36, 16); ptxt(x, String(s.alt), 166, 80.5, 10.5, WHT, 'center', 600); ptxt(x, s.alt > 18000 ? 'STD' : '1013', 166, 144, 9, CYN);
  const vy = v => 80 - Math.sign(v) * Math.sqrt(Math.min(1, Math.abs(v) / 4000)) * 46; [-4000, -2000, -1000, 0, 1000, 2000, 4000].forEach(v => pline(x, [[186, vy(v)], [190, vy(v)]], WHT, 0.8)); pline(x, [[198, 80], [188, vy(s.vs)]], GRN, 1.6);
  ptxt(x, s.ap ? 'AP' : '', 92, 7, 9, GRN, 'center', 700); ptxt(x, s.to ? 'TO' : s.fd ? 'HDG' : '', 60, 17, 9, GRN); ptxt(x, s.to ? 'TO' : s.fd ? (s.alt > 3000 ? 'ALTS' : 'GS') : '', 124, 17, 9, GRN);
  /* Kurskreisel */
  const hx = 92, hy = 196, hr = 40; x.save(); x.translate(hx, hy); x.rotate(-s.hdg * D2R); x.strokeStyle = WHT; x.lineWidth = 0.8;
  for (let h = 0; h < 360; h += 10) { const a = h * D2R - PI / 2, b = h % 30 === 0; pline(x, [[(hr - (b ? 6 : 3)) * Math.cos(a), (hr - (b ? 6 : 3)) * Math.sin(a)], [hr * Math.cos(a), hr * Math.sin(a)]], WHT, 0.8); if (b) { x.save(); x.rotate(h * D2R); ptxt(x, { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[h] || String(h / 10), 0, -hr + 11, 8, WHT); x.restore(); } }
  x.rotate(s.crs * D2R); pline(x, [[0, -hr + 14], [0, -14]], GRN, 1.6); pline(x, [[0, 14], [0, hr - 14]], GRN, 1.6); pline(x, [[s.dev * 10, -13], [s.dev * 10, 13]], GRN, 1.6); x.restore();
  pline(x, [[hx, hy - hr - 1], [hx - 3, hy - hr - 6], [hx + 3, hy - hr - 6]], WHT, 1, true); pline(x, [[hx, hy - 5], [hx, hy + 6]], WHT, 1.2); pline(x, [[hx - 5, hy - 1], [hx + 5, hy - 1]], WHT, 1.2);
  ptxt(x, String(s.hdg).padStart(3, '0'), 150, 160, 9, WHT); ptxt(x, s.alt > 3000 ? 'FMS1' : 'LOC1', 22, 162, 9, GRN); ptxt(x, 'CRS ' + s.crs, 22, 174, 8, GRN);
}
/* Kartenanzeige mit Kompassbogen, Route und Wetterradar */
function drawMFD(x, s) {
  const cx = 100, cy = 178, r = 130;
  if (s.radar) [[60, 88, 18, '#0e6b2a'], [66, 84, 11, '#b8a400'], [69, 81, 5, '#c02818'], [146, 118, 13, '#0e6b2a'], [150, 116, 6, '#b8a400']].forEach(q => { x.fillStyle = q[3]; x.beginPath(); x.ellipse(q[0], q[1], q[2], q[2] * 0.7, 0.4, 0, TAU); x.fill(); });
  x.strokeStyle = WHT; x.lineWidth = 0.9; x.beginPath(); x.arc(cx, cy, r, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke();
  x.save(); x.setLineDash([3, 3]); x.beginPath(); x.arc(cx, cy, r / 2, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke(); x.restore();
  for (let h = -50; h <= 50; h += 5) { const hd = Math.round((s.hdg + h) / 5) * 5, a = (hd - s.hdg) * D2R - PI / 2, b = hd % 10 === 0; if (Math.abs(hd - s.hdg) > 48) continue; pline(x, [[cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + (r - (b ? 6 : 3)) * Math.cos(a), cy + (r - (b ? 6 : 3)) * Math.sin(a)]], WHT, 0.8); if (hd % 30 === 0) ptxt(x, String(((hd + 360) % 360) / 10), cx + (r - 12) * Math.cos(a), cy + (r - 12) * Math.sin(a), 8, WHT); }
  const R = [[100, 178], [100, 120], [118, 84], [104, 40]]; pline(x, R, MAG, 1.3); R.slice(1).forEach((p, i) => { x.fillStyle = i ? WHT : MAG; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * PI / 4, q = k % 2 ? 1.6 : 4.5; x[k ? 'lineTo' : 'moveTo'](p[0] + q * Math.cos(a), p[1] + q * Math.sin(a)); } x.fill(); ptxt(x, ['VEBIT', 'TRA', 'KPT'][i], p[0] + 8, p[1] + 1, 8, i ? WHT : MAG, 'left'); });
  pline(x, [[cx, cy - 6], [cx, cy + 8]], WHT, 1.4); pline(x, [[cx - 7, cy], [cx + 7, cy]], WHT, 1.4); pline(x, [[cx - 3, cy + 7], [cx + 3, cy + 7]], WHT, 1.4);
  ptxt(x, 'HDG ' + String(s.hdg).padStart(3, '0'), 100, 30, 10, WHT); ptxt(x, 'FMS1', 4, 10, 10, MAG, 'left'); ptxt(x, 'VEBIT', 4, 22, 9, MAG, 'left'); ptxt(x, s.air ? 'TAS ' + Math.round(s.tas) : 'TAS ---', 196, 10, 9, WHT, 'right'); ptxt(x, s.radar ? 'WX' : 'WX OFF', 196, 22, 9, s.radar ? GRN : CYN, 'right'); ptxt(x, '40', 40, 134, 8, WHT);
  ptxt(x, 'TERM', 4, 222, 8, GRN, 'left');
}
/* PFD; am inneren Rand eine Spalte mit Triebwerksanzeigen und Funk */
function drawPF(x, s, left) {
  sub2(x, left ? 0 : 94, 0, DH / 230, c2 => drawPFD(c2, s));
  const X = left ? 178 : 2, col = '#0b1014'; pbox(x, X, 0, 90, DH, col); pline(x, left ? [[X - 1, 0], [X - 1, DH]] : [[X + 91, 0], [X + 91, DH]], '#3a4a5a', 0.8);
  [0, 1].forEach(e => { const g = s.eng[e], cx = X + 23 + e * 44; arcDial(x, cx, 20, 16, g.n1, 110, 100, g.n1.toFixed(1)); arcDial(x, cx, 58, 16, g.itt, 1000, 855, String(g.itt)); [g.n2.toFixed(1), g.ff, g.oilT, g.oilP].forEach((v, i) => ptxt(x, String(v), cx, 88 + i * 11, 9, GRN)); });
  [['N1', 37], ['ITT', 75], ['N2', 88], ['PPH', 99], ['°C', 110], ['PSI', 121]].forEach(q => ptxt(x, q[0], X + 45, q[1], 6, CYN)); if (s.qpm) ptxt(x, 'QPM', X + 45, 6, 8, GRN, 'center', 700);
  pline(x, [[X + 3, 130], [X + 87, 130]], '#3a4a5a', 0.8);
  [['COM' + (left ? 1 : 2), left ? '118.100' : '121.500', GRN], ['NAV' + (left ? 1 : 2), left ? '110.50' : '113.80', GRN], ['XPDR', '2417', WHT], ['TAS', s.air ? Math.round(s.tas) + ' kt' : '0 kt', WHT], ['FLAPS', String(Math.round(s.flap)) + '°', GRN]].forEach((q, i) => { ptxt(x, q[0], X + 4, 140 + i * 13, 7.5, CYN, 'left'); ptxt(x, q[1], X + 86, 140 + i * 13, 10, q[2], 'right', 500); });
}
/* Rundanzeige eines Triebwerks */
function arcDial(x, X, Y, r, v, max, red, dig, col) {
  const a0 = PI * 0.75, a = q => a0 + PI * 1.4 * clamp(q / max, 0, 1);
  x.lineWidth = 1.4; x.strokeStyle = WHT; x.beginPath(); x.arc(X, Y, r, a0, a(red)); x.stroke(); x.strokeStyle = RED; x.beginPath(); x.arc(X, Y, r, a(red), a(max)); x.stroke();
  for (let i = 0; i <= 10; i++) { const q = a(max * i / 10); pline(x, [[X + r * Math.cos(q), Y + r * Math.sin(q)], [X + (r - 3) * Math.cos(q), Y + (r - 3) * Math.sin(q)]], WHT, 0.7); }
  pline(x, [[X, Y], [X + (r - 3) * Math.cos(a(v)), Y + (r - 3) * Math.sin(a(v))]], col || GRN, 1.8); ptxt(x, dig, X + 3, Y + r * 0.62, 9.5, col || GRN, 'left', 600);
}
/* Oberes MFD: links die Flugplanliste, rechts die Karte mit Route und Wetterradar, darunter das Höhenprofil */
function drawUP(x, s) {
  x.save(); x.beginPath(); x.rect(92, 0, 178, 152); x.clip(); sub2(x, 92, -2, 0.88, c2 => drawMFD(c2, s)); x.restore();
  pbox(x, 0, 0, 90, DH, '#06090c'); ptxt(x, 'ACTIVE FPLN', 45, 8, 8, WHT, 'center', 700); pline(x, [[3, 15], [87, 15]], '#8c9cab', 0.7);
  [['LSZC', '', ''], ['VEBIT', '266°', '12'], ['TRA', '254°', '31'], ['KPT', '180°', '44'], ['MANAG', '191°', '86'], ['LFMN', '205°', '143']].forEach((q, i) => { const y = 25 + i * 18, a = i === 1; ptxt(x, q[0], 4, y, 9.5, a ? MAG : WHT, 'left', 600); ptxt(x, q[1], 58, y, 8.5, a ? MAG : GRN, 'right'); ptxt(x, q[2], 86, y, 8.5, a ? MAG : GRN, 'right'); pline(x, [[4, y + 9], [86, y + 9]], '#2b3640', 0.5); });
  ptxt(x, 'FUEL LB', 45, 138, 7, CYN); ptxt(x, String(s.fq[0]), 24, 150, 10, GRN); ptxt(x, String(s.fq[1]), 68, 150, 10, GRN); ptxt(x, 'TOTAL ' + (s.fq[0] + s.fq[1]), 45, 164, 9, WHT); ptxt(x, 'GS ' + (s.air ? Math.round(s.tas) : 0) + ' KT', 45, 182, 9, WHT);
  x.strokeStyle = '#5a6a78'; x.lineWidth = 0.8; x.strokeRect(92, 154, 176, 44); pbox(x, 93, 155, 174, 42, '#05080a');
  x.fillStyle = '#5b3d1f'; x.beginPath(); x.moveTo(108, 197); [[108, 190], [126, 186], [142, 189], [160, 178], [178, 172], [196, 180], [214, 174], [232, 184], [250, 190], [267, 192]].forEach(q => x.lineTo(q[0], q[1])); x.lineTo(267, 197); x.fill();
  const yA = 194 - 36 * clamp(s.alt / 45000, 0, 1); pline(x, [[108, 156], [108, 197]], WHT, 0.7); pline(x, [[108, yA], [220, yA], [262, 188]], MAG, 1.2); ptxt(x, 'V PROFILE', 240, 160, 6.5, CYN);
}
/* Unteres MFD: links Meldungen (CAS) und Prüfliste, daneben Fahrwerk, Klappen, Trimmung, Kraftstoff, Kabinendruck, unten das Stromnetz */
function drawLO(x, s) {
  pbox(x, 0, 0, 90, DH, '#06090c'); pline(x, [[90, 0], [90, DH]], '#3a4a5a', 0.8); ptxt(x, 'CAS', 45, 7, 8, CYN, 'center', 700);
  s.msgs.forEach((m, i) => { if (i < 7) ptxt(x, m[0], 4, 19 + i * 12, 9, m[1], 'left', 600); });
  pline(x, [[3, 106], [87, 106]], '#3a4a5a', 0.8); ptxt(x, s.air ? 'CRUISE CHECK' : 'TRANSIT CHECK', 45, 114, 8, WHT, 'center', 700);
  (s.air ? [['Seat belts', 1], ['Pressurisation', 1], ['Fuel balance', 1], ['Ice protection', s.ai], ['Altimeters STD', s.alt > 18000]] : [['Loadsheet', 1], ['COM/NAV', 1], ['Pax briefing', 1], ['Cabin signs', 1], ['Start clearance', 0]]).forEach((q, i) => { const y = 127 + i * 13; x.strokeStyle = q[1] ? GRN : WHT; x.lineWidth = 1; x.strokeRect(5, y - 4, 7, 7); if (q[1]) pline(x, [[6, y], [8, y + 2], [13, y - 5]], GRN, 1.2); ptxt(x, q[0], 16, y, 8.5, q[1] ? GRN : WHT, 'left'); });
  /* Fahrwerk und Klappen */
  ptxt(x, 'CONFIGURATION', 134, 7, 6.5, CYN); [[118, 24], [108, 46], [128, 46]].forEach(p => { const g = s.gearTr ? AMB : s.gearDn ? '#19b84a' : '#1a2026'; pbox(x, p[0] - 5, p[1] - 8, 10, 16, g); if (s.gearDn && !s.gearTr) ptxt(x, 'DN', p[0], p[1], 6.5, '#04130a', 'center', 700); });
  const fa = s.flap * D2R; pline(x, [[146, 24], [160, 22]], WHT, 2.4); pline(x, [[161, 22], [161 + 14 * Math.cos(fa), 22 + 14 * Math.sin(fa)]], GRN, 2.4); ptxt(x, Math.round(s.flap) + '°', 160, 46, 10, GRN);
  /* Kraftstoff */
  ptxt(x, 'FUEL LB', 226, 7, 6.5, CYN); [0, 1].forEach(i => { const X = 208 + i * 36, k = clamp(s.fq[i] / 2982, 0, 1); x.strokeStyle = WHT; x.lineWidth = 0.8; x.strokeRect(X - 5, 14, 10, 34); pbox(x, X - 4, 47 - 32 * k, 8, 32 * k, '#22a9d8'); ptxt(x, String(s.fq[i]), X, 57, 8.5, GRN); });
  pline(x, [[92, 64], [268, 64]], '#3a4a5a', 0.8);
  /* Trimmung, Kabinendruck, Bremsdruck */
  [['PITCH', clamp(s.ths / 10, -1, 1), s.ths.toFixed(1)], ['ROLL', 0, '0.0'], ['YAW', 0, '0.0']].forEach((q, i) => { const X = 108 + i * 28, Y = 82; x.strokeStyle = WHT; x.lineWidth = 0.9; x.beginPath(); x.arc(X, Y, 9, PI * 0.75, PI * 2.25); x.stroke(); const a = -PI / 2 + q[1] * 1.6; pline(x, [[X, Y], [X + 9 * Math.cos(a), Y + 9 * Math.sin(a)]], GRN, 1.8); ptxt(x, q[2], X, Y + 14, 7.5, GRN); ptxt(x, q[0], X, 69.5, 5.5, CYN); });
  [['CABIN ALT', s.cabAlt], ['DIFF PSI', s.dp.toFixed(1)], ['BRAKE PSI', s.bp]].forEach((q, i) => { ptxt(x, q[0], 192, 73 + i * 12, 7.5, WHT, 'left'); ptxt(x, String(q[1]), 266, 73 + i * 12, 9, q[0] === 'BRAKE PSI' && s.bp < 2000 ? AMB : GRN, 'right'); });
  pline(x, [[92, 108], [268, 108]], '#3a4a5a', 0.8); ptxt(x, 'ELECTRICAL', 180, 115, 7, CYN);
  const bx = (X, Y, w, t, v, on) => { x.strokeStyle = on ? GRN : '#8c9cab'; x.lineWidth = 1.1; x.strokeRect(X - w / 2, Y - 9, w, 18); ptxt(x, t, X, Y - 3.5, 7, WHT); ptxt(x, v, X, Y + 4.5, 7.5, on ? GRN : '#8c9cab'); };
  const G = s.gen, ln = (p, on) => pline(x, p, on ? GRN : '#55616d', 1.5);
  ln([[118, 138], [118, 148]], G[0]); ln([[242, 138], [242, 148]], G[1]); ln([[180, 142], [180, 148]], s.ext); ln([[104, 149], [256, 149]], s.bus); ln([[118, 150], [118, 158]], true); ln([[242, 150], [242, 158]], true); ln([[180, 150], [180, 158]], true);
  bx(118, 129, 40, 'GEN 1', G[0] ? '28.0 V' : 'OFF', G[0]); bx(242, 129, 40, 'GEN 2', G[1] ? '28.0 V' : 'OFF', G[1]); if (s.ext) bx(180, 132, 34, 'EXT', '28.5 V', true);
  bx(118, 167, 42, 'BAT 1', s.bus ? '27.8 V' : '24.6 V', true); bx(242, 167, 42, 'BAT 2', s.bus ? '27.8 V' : '24.6 V', true); bx(180, 167, 60, 'ESS BUS', 'POWERED', true);
  pline(x, [[92, 180], [268, 180]], '#3a4a5a', 0.8); [['WING', 122], ['ENG', 180], ['TAIL', 238]].forEach(q => ptxt(x, q[0] + ' A/ICE ' + (s.ai ? 'ON' : 'OFF'), q[1], 190, 7.5, s.ai ? GRN : '#8c9cab'));
}
/* ---------- Instrumentenbrett: 1,60 m breit, 0,46 m hoch, Oberkante y = 0,20; X = 800 ist die Mitte ---------- */
const MIPW = 1600, MIPH = 460, MIPK = LOW ? 1.3 : 2.0;
const MIPC = ckCanvas(MIPW, MIPH, MIPK);
const MIP_X0 = 2.60, MIP_X1 = 2.655, MIP_Y0 = 0.20, MIP_Y1 = -0.26, MIP_Z = 0.80;
/* Drehknopf und Tastenreihe */
const pknob = (x, X, Y, r) => { x.fillStyle = '#0c0e10'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.fillStyle = '#3b4046'; x.beginPath(); x.arc(X, Y, r * 0.68, 0, TAU); x.fill(); pline(x, [[X, Y], [X, Y - r * 0.68]], '#dfe3e6', 1.1); };
const plate = (x, X, Y, w, h, L, sz) => { pbox(x, X, Y, w, h, '#222528'); L.forEach((t, i) => ptxt(x, t, X + w / 2, Y + (i + 0.5) * h / L.length, sz || 6, '#d9dcdf', 'center', 500)); };
function drawMIPstatic(x) {
  pbox(x, 0, 0, MIPW, MIPH, CKPAN); pbox(x, 0, 258, MIPW, 104, CKSTR); pbox(x, 0, 362, MIPW, 98, CKKNE);
  x.strokeStyle = 'rgba(30,28,26,.5)'; x.lineWidth = 1.4; [262, 575, 1025, 1338].forEach(X => pline(x, [[X, 362], [X, 460]], 'rgba(20,18,16,.6)', 1.4)); [250, 1350].forEach(X => pline(x, [[X, 0], [X, 258]], 'rgba(40,38,36,.35)', 1.2));
  [[1, 0], [-1, MIPW]].forEach(q => {
    const M = X => q[1] + q[0] * X;
    /* Luftdüse ganz aussen: dunkle Lamellen in heller Blende */
    x.fillStyle = '#c4c7ca'; x.beginPath(); x.moveTo(M(42), 88); x.lineTo(M(126), 78); x.lineTo(M(118), 206); x.lineTo(M(66), 206); x.closePath(); x.fill();
    x.fillStyle = '#0d0f11'; x.beginPath(); x.moveTo(M(52), 97); x.lineTo(M(117), 89); x.lineTo(M(110), 197); x.lineTo(M(73), 197); x.closePath(); x.fill(); for (let k = 0; k < 7; k++) pline(x, [[M(60 + k * 2.4), 106 + k * 13], [M(114 - k * 0.6), 101 + k * 13.6]], '#3f454b', 1.4);
    /* Funk- und Abstimmtasten zwischen Haupt- und Mittelbildschirm */
    pbox(x, M(610) - 25, 16, 50, 200, CKBLK); [30, 120].forEach(Y => { ptxt(x, Y < 60 ? 'BARO' : 'RADIO', M(610), Y - 7, 7, '#d9dcdf'); for (let k = 0; k < 6; k++) { pbox(x, M(610) - 17 + (k % 2) * 20, Y + (k / 2 | 0) * 13, 14, 9, '#2c3136'); pbox(x, M(610) - 14 + (k % 2) * 20, Y + 4 + (k / 2 | 0) * 13, 8, 1.2, '#b9c0c6'); } pknob(x, M(610), Y + 54, 11); });
  });
  /* Leiste: Hinweisschilder, Fahrwerkshebel links vom unteren Bildschirm, Sauerstoffgriff rechts */
  plate(x, 150, 276, 118, 44, ['THIS AIRPLANE MUST BE OPERATED', 'IN ACCORDANCE WITH THE', 'APPROVED FLIGHT MANUAL'], 6.5); plate(x, 1332, 276, 118, 44, ['NO SMOKING', 'FASTEN SEAT BELTS DURING', 'TAKE-OFF AND LANDING'], 6.5);
  [488, 1062].forEach(X => plate(x, X, 266, 62, 88, ['VMO  290 KIAS', 'MMO  0.74', 'VFE 8/15  200', 'VFE 33  175', 'VLO  250', 'VLE  250'], 7.5));
  pbox(x, 566, 268, 60, 86, '#232629'); ptxt(x, 'UP', 578, 278, 8, '#eef0f2'); ptxt(x, 'DN', 578, 345, 8, '#eef0f2'); pbox(x, 592, 274, 9, 74, '#0b0d0f'); ptxt(x, 'GEAR', 613, 311, 7, '#eef0f2');
  ptxt(x, 'OXYGEN', 1005, 268, 8, '#33363a', 'center', 700); ptxt(x, 'PUSH TO ACTIVATE', 1005, 277, 5.5, '#33363a'); pbox(x, 978, 284, 54, 62, '#8f9296'); pbox(x, 982, 288, 46, 24, '#e9eaec'); pbox(x, 982, 316, 46, 26, '#b5b8bb');
  /* Kniepaneel: Haube über der Steuersäule */
  [400, 1200].forEach(X => { x.strokeStyle = 'rgba(20,18,16,.6)'; x.strokeRect(X - 66, 366, 132, 90); });
}
let mipStat = null;
function drawMIP(s) {
  const x = MIPC.x;
  if (!mipStat) { drawMIPstatic(x); mipStat = document.createElement('canvas'); mipStat.width = MIPC.cv.width; mipStat.height = MIPC.cv.height; mipStat.getContext('2d').drawImage(MIPC.cv, 0, 0); } else { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(mipStat, 0, 0); x.restore(); }
  screen(x, 420, 52, c2 => drawPF(c2, s, true)); screen(x, 800, 10, c2 => drawUP(c2, s)); screen(x, 800, 232, c2 => drawLO(c2, s)); screen(x, 1180, 52, c2 => drawPF(c2, s, false));
  /* Master Warning und Master Caution vor jedem Piloten */
  [188, 1412].forEach(X => [['MASTER', 'WARNING', '#4a1210', '#ff3b30', s.warn], ['MASTER', 'CAUTION', '#3d2a06', '#ffaa1f', s.caution]].forEach((w, i) => { pbox(x, X - 28, 26 + i * 30, 56, 25, w[4] ? w[3] : w[2]); [0, 1].forEach(j => ptxt(x, w[j], X, 33.5 + i * 30 + j * 10, 8.5, w[4] ? '#1a0b05' : 'rgba(255,255,255,.55)', 'center', 700)); }));
  /* Ersatzinstrument links aussen neben dem PFD */
  pbox(x, 146, 100, 86, 100, '#0f1113'); x.save(); x.beginPath(); x.rect(153, 108, 72, 74); x.clip(); x.translate(189, 145); x.save(); x.rotate(-s.roll * D2R); const py = s.pitch * 1.5; pbox(x, -90, -150 + py, 180, 150, '#1f7fd6'); pbox(x, -90, py, 180, 150, '#7a4a1f'); x.restore();
  pline(x, [[-16, 0], [-5, 0], [-5, 4]], YEL, 1.6); pline(x, [[16, 0], [5, 0], [5, 4]], YEL, 1.6); pbox(x, -35, -7, 17, 14, '#000'); ptxt(x, String(Math.max(30, Math.round(s.ias))), -26.5, 0.5, 8.5, WHT); pbox(x, 14, -7, 21, 14, '#000'); ptxt(x, String(s.alt), 24.5, 0.5, 7.5, WHT); x.restore(); ptxt(x, 'STANDBY', 189, 191, 8, '#c9ced3');
  MIPC.t.needsUpdate = true;
}
/* ---------- Überkopfpaneel: statische Textur; Leuchttasten sind im Normalzustand dunkel ---------- */
const OVHW = 520, OVHH = 420, OVHC = ckCanvas(OVHW, OVHH, LOW ? 1.2 : 2.0);
(function () {
  const x = OVHC.x; pbox(x, 0, 0, OVHW, OVHH, '#6b6966');
  const box2 = (X, Y, w, h, t) => { x.strokeStyle = '#aeb4ba'; x.lineWidth = 0.8; x.strokeRect(X, Y, w, h); ptxt(x, t, X + w / 2, Y + 10, 10, '#eef0f2', 'center', 700); };
  const sw = (X, Y, l) => { x.fillStyle = '#16191b'; x.beginPath(); x.arc(X, Y, 7, 0, TAU); x.fill(); pbox(x, X - 1.8, Y - 13, 3.6, 13, '#cfd4d6'); ptxt(x, l, X, Y + 15, 8, '#eef0f2'); };
  const pb = (X, Y, l, col) => { pbox(x, X - 17, Y - 11, 34, 22, col || '#111417'); x.strokeStyle = '#8b9299'; x.strokeRect(X - 17, Y - 11, 34, 22); ptxt(x, l, X, Y + 19, 8, '#eef0f2'); };
  box2(12, 12, 244, 120, 'ELECTRICAL'); ['BAT 1', 'BAT 2', 'EXT PWR', 'GEN 1', 'GEN 2'].forEach((t, i) => sw(38 + i * 47, 62, t)); ['CROSS TIE', 'AV BUS', 'CABIN BUS'].forEach((t, i) => sw(62 + i * 70, 105, t));
  box2(264, 12, 244, 120, 'ENGINES'); ['STOP RUN 1', 'START 1', 'START 2', 'STOP RUN 2'].forEach((t, i) => (i % 3 ? pb : sw)(294 + i * 61, 62, t)); ['IGNITION', 'QUIET PWR'].forEach((t, i) => pb(346 + i * 80, 105, t));
  box2(12, 142, 244, 100, 'FIRE TEST'); [['LOOP 1', 0], ['LOOP 2', 0], ['SMOKE', 0], ['LAMPS', 0]].forEach((q, i) => pb(44 + i * 60, 192, q[0], q[1]));
  box2(264, 142, 244, 100, 'FUEL'); ['PUMP L', 'CROSSFEED', 'PUMP R'].forEach((t, i) => sw(310 + i * 76, 192, t));
  box2(12, 252, 244, 74, 'BLEED AIR · CABIN PRESSURE'); ['BLEED 1', 'CROSS', 'BLEED 2', 'DUMP'].forEach((t, i) => sw(44 + i * 60, 297, t));
  box2(264, 252, 244, 74, 'ICE PROTECTION'); ['AUTO', 'WING', 'ENG', 'TAIL', 'WSHLD', 'PROBES'].forEach((t, i) => sw(286 + i * 40, 297, t));
  box2(12, 336, 496, 72, 'LIGHTS'); ['NAV', 'BEACON', 'STROBE', 'LANDING', 'TAXI', 'LOGO', 'WING ICE', 'CABIN', 'BELTS', 'EMER'].forEach((t, i) => sw(38 + i * 49, 380, t));
  OVHC.t.needsUpdate = true;
})();
/* ---------- Mittelsockel: Touchscreen, Hebelfeld, Trimmung, Cursorgerät ---------- */
const PEDC = ckCanvas(300, 760, LOW ? 1.2 : 2.0);
(function () {
  const x = PEDC.x; pbox(x, 0, 0, 300, 760, CKPAN);
  const unit = (X, Y, w, h, t) => { pbox(x, X, Y, w, h, '#232629'); x.strokeStyle = '#565d64'; x.lineWidth = 0.8; x.strokeRect(X, Y, w, h); if (t) ptxt(x, t, X + w / 2, Y + 11, 10.5, '#e2e6ea', 'center', 700); };
  /* Touchscreen-Bediengerät: Flugplanseite; links und rechts davon die Drehschalter für Scheibenheizung, Zapfluft, Eisschutz und Kabinendruck */
  unit(58, 14, 184, 160); pbox(x, 66, 22, 168, 128, '#050b10'); ptxt(x, 'FLIGHT PLAN', 72, 32, 9, WHT, 'left', 700); ptxt(x, 'LSZC → LFMN', 230, 32, 9, CYN, 'right');
  [['VEBIT', '266°', '12 NM'], ['TRA', '254°', '31 NM'], ['KPT', '180°', '44 NM']].forEach((q, i) => { pbox(x, 70, 42 + i * 19, 106, 16, i ? '#14212c' : '#3b1f49'); ptxt(x, q[0], 74, 50 + i * 19, 8.5, i ? WHT : MAG, 'left'); ptxt(x, q[1], 132, 50 + i * 19, 8, GRN, 'right'); ptxt(x, q[2], 172, 50 + i * 19, 8, GRN, 'right'); });
  ['DIRECT', 'PROC', 'RADIO'].forEach((t, i) => { pbox(x, 180, 42 + i * 19, 50, 16, '#1d3345'); ptxt(x, t, 205, 50 + i * 19, 8.5, WHT); }); ['PERF', 'COM/NAV', 'CABIN', 'CHKLIST'].forEach((t, i) => { pbox(x, 70 + i * 40.5, 106, 37, 36, '#1d3345'); ptxt(x, t, 88.5 + i * 40.5, 124, 8, WHT); });
  [90, 150, 210].forEach(X => pknob(x, X, 162, 8));
  [[30, ['WINDSHIELD', 'BLEED', 'IPS']], [270, ['CPCS DUMP', 'MODE', 'CABIN ALT']]].forEach(q => q[1].forEach((t, i) => { ptxt(x, t, q[0], 18 + i * 54, 7.5, '#f2f3f4', 'center', 700); if (t === 'CPCS DUMP') { pbox(x, q[0] - 13, 27, 26, 20, '#c9cccf'); pbox(x, q[0] - 10, 30, 20, 14, '#24282c'); } else pknob(x, q[0], 40 + i * 54, 14); }));
  /* Hebelfeld */
  unit(14, 196, 272, 250); ptxt(x, 'SPEED BRAKE', 52, 210, 9, '#eef0f2'); ptxt(x, 'THRUST', 150, 210, 11, '#eef0f2', 'center', 700); ptxt(x, 'FLAPS', 254, 210, 10, '#eef0f2', 'center', 700);
  ['RET', '20', '35'].forEach((t, i) => ptxt(x, t, 26, 246 + i * 74, 10, '#eef0f2')); ['TO', 'CLB', 'CRU', 'IDLE'].forEach((t, i) => ptxt(x, t, 150, 238 + i * 56, 9, '#c9ced3')); ['0', '8', '15', '33'].forEach((t, i) => ptxt(x, t, 276, 242 + i * 56, 11.5, '#eef0f2'));
  [[48, 226, 200], [122, 226, 200], [178, 226, 200], [252, 226, 200]].forEach(q => pbox(x, q[0] - 2.5, q[1], 5, q[2], '#0c0e10'));
  /* Cursorgerät, Trimmung, Notschalter */
  unit(14, 456, 130, 120, 'CURSOR CONTROL'); x.fillStyle = '#0f1214'; x.beginPath(); x.arc(79, 522, 36, 0, TAU); x.fill(); x.fillStyle = '#3f464d'; x.beginPath(); x.arc(79, 522, 24, 0, TAU); x.fill();
  unit(156, 456, 130, 120, 'TRIM'); ['AIL', 'RUD'].forEach((t, i) => { pbox(x, 172 + i * 56, 484, 42, 40, '#0f1214'); pline(x, [[178 + i * 56, 504], [208 + i * 56, 504]], '#c9ced3', 2); ptxt(x, t, 193 + i * 56, 536, 9.5, '#e2e6ea'); }); ptxt(x, 'ALT STAB TRIM', 221, 560, 9, '#e2e6ea');
  unit(14, 586, 272, 76, 'EMERGENCY'); ['FLAP EMER PWR', 'GEAR EMER', 'PUSHER ICE'].forEach((t, i) => { pbox(x, 36 + i * 84, 606, 60, 28, i === 1 ? '#7a1a14' : '#0f1214'); ptxt(x, t, 66 + i * 84, 648, 8.5, '#e2e6ea'); });
  unit(14, 672, 272, 74, 'PARK / EMERGENCY BRAKE'); pbox(x, 90, 694, 120, 34, '#b3221c');
  PEDC.t.needsUpdate = true;
})();
/* Bedienfeld des Autopiloten auf dem Blendschutz (Flight Guidance Panel) */
const APC = ckCanvas(560, 60, LOW ? 1.8 : 2.6);
(function () {
  const x = APC.x; pbox(x, 0, 0, 560, 60, CKBLK); x.strokeStyle = '#4a5057'; x.lineWidth = 0.8; x.strokeRect(2, 2, 556, 56); [140, 266, 392, 476].forEach(X => pline(x, [[X, 5], [X, 55]], '#aab0b6', 0.7));
  ['FD', 'CRS', 'AT', 'SPD', 'APR', 'HDG', 'NAV', 'AP', 'YD', 'ALT', 'VS', 'VNAV', 'CRS'].forEach((t, i) => { const X = 28 + i * 42; if (/CRS|SPD|HDG|ALT/.test(t)) { x.fillStyle = '#121416'; x.beginPath(); x.arc(X, 23, 11, 0, TAU); x.fill(); x.fillStyle = '#7d848b'; x.beginPath(); x.arc(X, 23, 6.5, 0, TAU); x.fill(); } else { pbox(x, X - 14, 14, 28, 18, '#121416'); pbox(x, X - 8, 17, 16, 2, t === 'YD' ? '#3ce46c' : '#4b5157'); } ptxt(x, t, X, 46, 10, '#eef0f2'); });
  APC.t.needsUpdate = true;
})();
/* Tasten neben dem Autopilotfeld (Feuerlöscher, Triebwerk trennen) und Audiopaneel darunter; side +1 links, -1 rechts */
const isoC = side => { const q = ckCanvas(76, 50, 3), x = q.x; pbox(x, 0, 0, 76, 50, CKPAN); const L = side > 0 ? [['FIRE XTING', CKBLK], ['L ENG ISOL', '#b3221c']] : [['R ENG ISOL', '#b3221c'], ['FIRE XTING', CKBLK]]; L.forEach((t, i) => { pbox(x, 3 + i * 36, 5, 34, 26, CKBLK); pbox(x, 7 + i * 36, 9, 26, 18, '#2f3439'); pbox(x, 3 + i * 36, 34, 34, 11, t[1]); ptxt(x, t[0], 20 + i * 36, 39.8, 5, '#fff', 'center', 700); }); q.t.needsUpdate = true; return q.t; };
const audC = () => { const q = ckCanvas(300, 52, 2.4), x = q.x; pbox(x, 0, 0, 300, 52, CKPAN); pbox(x, 62, 5, 168, 42, CKBLK); ['COM1', 'COM2', 'COM3', 'HF', 'SAT', 'NAV1', 'NAV2', 'ADF', 'DME', 'MKR', 'SPKR', 'INT', 'PA', 'MASK'].forEach((t, i) => { const X = 76 + (i % 7) * 18, Y = 14 + (i / 7 | 0) * 18; pbox(x, X - 7, Y - 5, 14, 7, '#2f3439'); pbox(x, X - 4, Y - 3, 8, 1.4, i === 0 ? '#3ce46c' : '#7d848b'); ptxt(x, t, X, Y + 7, 4.4, '#e4e7ea'); }); pknob(x, 212, 25, 10);
  pbox(x, 24, 20, 24, 27, CKBLK); pbox(x, 27, 23, 18, 10, '#33383d'); pbox(x, 27, 35, 18, 9, '#2a2e33'); plate(x, 18, 4, 36, 12, ['RADIO CALL', 'HB-VAR'], 5); pbox(x, 246, 14, 28, 24, CKBLK); pknob(x, 260, 26, 8); q.t.needsUpdate = true; return q.t; };

const CKDX = XT(2.6) - 2.6;               // das Cockpit wird als Ganzes auf die wirkliche Station geschoben
c.g.position.x = CKDX;
(function () {
  const S = [], SD = [], G = [], BK = [], ME = [];
  const quad = (a, b, c3, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c3, a, c3, d].flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  /* Teppichboden */
  c.add(gridGeo(stepsBy(2.1, CKR, 0.1), range(-1, 1, 10), (x, u) => [x, CFL + 0.002, u * hW(x, CFL, 0.05)], { flip: true }), c.m(0x2b2f34, { metal: 0, rough: 0.96 }), null, 'Cockpit floor');
  /* Instrumentenbrett: leicht nach hinten geneigt; unter den Bildschirmen springt die helle Leiste vor, darunter das Kniepaneel zurück. Textur in mm */
  const PRF = [[0, 0], [256, 0], [259, 0.034], [300, 0.040], [356, 0.034], [364, 0.022], [460, -0.022]], mX = (Y, z) => { let i = 0; while (i < PRF.length - 2 && Y > PRF[i + 1][0]) i++; const a = PRF[i], b = PRF[i + 1]; return lerp(MIP_X0, MIP_X1, Y / MIPH) + lerp(a[1], b[1], (Y - a[0]) / (b[0] - a[0])) + 0.13 * sstep(0.62, 0.82, Math.abs(z)); };
  const mipG = gridGeo(range(-1, 1, 64), range(0, 256, 16).concat(PRF.slice(2).map(q => q[0])), (u, Y) => { const y = MIP_Y0 - Y / 1000, z = -u * Math.min(MIP_Z, hW(MIP_X0 + 0.02, y, 0.035)); return [mX(Y, z), y, z]; }, { uv: (u, Y) => { const k = Math.min(1, hW(MIP_X0 + 0.02, MIP_Y0 - Y / 1000, 0.035) / MIP_Z); return [0.5 + u * k / 2, 1 - Y / MIPH]; }, flip: true });
  const mMip = c.m(0xffffff, { map: MIPC.t, metal: 0, rough: 0.55, glow: 0xffffff, gi: 0.30 }); mMip.emissiveMap = MIPC.t;
  const mipM = c.add(mipG, mMip, null, 'Instrument panel with four displays');
  /* unterer Bildschirm: stärker geneigt, steht vor und geht in den Sockel über */
  const L0 = V(2.668, -0.030, 0), L1 = V(2.742, -0.226, 0);
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(L0.x, L1.x, v) + 0.0015, lerp(L0.y, L1.y, v), lerp(0.145, -0.145, u)], { uv: (u, v) => [lerp(655, 945, u) / MIPW, 1 - lerp(232, 437, v) / MIPH], flip: true }), mMip, null, 'Lower multifunction display');
  BK.push(rbox(0.030, 0.216, 0.300, 0.006, (L0.x + L1.x) / 2 - 0.0165, (L0.y + L1.y) / 2, 0, { rz: Math.atan2(L1.x - L0.x, L0.y - L1.y) }));
  /* Fussraum unter dem Brett */
  SD.push(gridGeo(range(CFL, 0.05, 3), range(-1, 1, 10), (y, u) => [2.16, y, u * hW(2.16, y, 0.05)]));
  /* Blendschutz aus dunkelblauem Leder mit erhöhter Mitte, seitlich nach hinten gezogen; darunter helle Blenden mit Autopilotfeld und Audiopaneelen */
  { const hump = z => 1 - sstep(0.235, 0.315, Math.abs(z)), yA = z => 0.272 + 0.040 * hump(z) - 0.030 * sstep(0.45, 0.80, Math.abs(z)), xA = z => 2.655 + 0.012 * hump(z) + 0.15 * sstep(0.56, 0.82, Math.abs(z));
    const base = z => { let lo = 1.6, hi = 2.75; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (hW(m, 0.250, 0.02) > Math.abs(z)) hi = m; else lo = m; } return Math.max(2.03, hi); };
    const us = range(-1, 1, 48), P = (u, f) => { const x1 = xA(u * 0.8), z1 = u * Math.min(0.80, hW(2.74, 0.24, 0.02)), z0 = u * 0.72, x0 = Math.min(base(z0), xA(z1) - 0.02); const x = lerp(x0, xA(z1), f), z = lerp(z0, z1, f), y = lerp(0.247, yA(z1), sstep(0, 0.75, f)); return [x, y, Math.sign(z) * Math.min(Math.abs(z), hW(x, y, 0.012))]; };
    G.push(gridGeo(us, range(0, 1, 10), P), gridGeo(us, [0, 1, 2, 3], (u, k) => { const p = P(u, 1); return [p[0] + [0, 0.010, 0.006, -0.05][k], p[1] - [0, 0.010, 0.028, 0.034][k], p[2]]; }));
    /* helle Blenden */
    S.push(rbox(0.055, 0.074, 0.50, 0.010, 2.635, 0.236, 0)); SIDES.forEach(s => { S.push(rbox(0.05, 0.070, 0.330, 0.010, 2.632, 0.207, 0.405 * s)); S.push(gridGeo([0, 1], [0, 1], (u, v) => [2.657 - 0.03 * v, lerp(0.268, 0.206, v) - 0.028 * u, s * (0.248 + 0.05 * u)])); });
    const face = (tex, x, y, h, z0, z1, nm) => c.add(gridGeo([0, 1], [0, 1], (u, v) => [x + 0.0012, y + h / 2 - h * v, lerp(z0, z1, u)], { uv: (u, v) => [u, 1 - v], flip: true }), c.m(0xffffff, { map: tex, metal: 0, rough: 0.92, env: 0.25 }), null, nm);
    face(APC.t, 2.6625, 0.238, 0.052, 0.155, -0.155, 'Flight guidance panel (autopilot)');
    face(isoC(1), 2.6625, 0.238, 0.052, 0.238, 0.162, 'FIRE XTING and L ENG ISOL buttons'); face(isoC(-1), 2.6625, 0.238, 0.052, -0.162, -0.238, 'R ENG ISOL and FIRE XTING buttons');
    SIDES.forEach(s => face(audC(), 2.657, 0.205, 0.052, 0.405 * s + 0.150, 0.405 * s - 0.150, 'Audio panel ' + (s > 0 ? 'left' : 'right'))); }
  /* Mittelsockel */
  const PZ = 0.15, PX0 = 2.735, PX1 = 3.48, PY0 = -0.36, PY1 = -0.22;
  SIDES.forEach(sd => S.push(gridGeo([0, 0.65, 1], [0, 1], (u, v) => [lerp(PX0, PX1, u), lerp(CFL, u < 0.7 ? PY1 : PY0, v), PZ * sd])));
  S.push(gridGeo([0, 1], [0, 1], (u, v) => [PX1, lerp(CFL, PY0, u), lerp(-PZ, PZ, v)]));
  c.add(gridGeo([0, 0.35, 1], [0, 1], (v, u) => [lerp(PX1, PX0, v), v > 0.3 ? PY1 + 0.001 : PY0 + 0.001, lerp(PZ, -PZ, u)], { uv: (v, u) => [u, v] }), c.m(0xffffff, { map: PEDC.t, metal: 0, rough: 0.6, side: T.DoubleSide }), null, 'Centre pedestal with touchscreen and levers');
  /* Hinterseite des Sockels: Notgriffe */
  c.add(merge([rbox(0.020, 0.115, 0.034, 0.006, PX1 + 0.008, -0.455, 0.045), rbox(0.014, 0.030, 0.060, 0.005, PX1 + 0.012, -0.505, 0.045)]), CKM.RED, null, 'Emergency ram air handle'); c.add(rbox(0.016, 0.150, 0.052, 0.006, PX1 + 0.004, -0.460, -0.050), CKM.BLK, null, 'Emergency gear handle cover');
  /* heller Mittelpfosten innen mit Kompassgehäuse, grün getönte Sonnenblenden seitlich oben */
  c.add(gridGeo(stepsBy(2.05, 2.95, 0.05), range(-1, 1, 6), (x, u) => [x, yOfZ(x, 0, true) - 0.030 - 0.020 * (1 - u * u), 0.040 * u]), CKM.WH, null, 'Centre post');
  { const x = 2.86, y = yOfZ(x, 0, true) - 0.05; c.add(sph(0.030, x + 0.03, y - 0.020, 0, 1.0, 1.5, 0.75, 20, 14), CKM.WH, null, 'Standby compass'); }
  const mVi = c.m(0x2f5b57, { metal: 0, rough: 0.2, op: 0.42, side: T.DoubleSide });
  SIDES.forEach(s => { const g = gridGeo(range(0, 1, 8), range(0, 1, 6), (u, v) => { const x = lerp(2.98, 2.90, v) + 0.02 * u, y = lerp(0.70, 0.555, v), z = lerp(0.22, 0.52, u) * 1, m = hW(x, y, 0.075); return [x, y - 0.05 * u, s * Math.min(z, m)]; }); c.add(g, mVi, null, 'Sun visor'); });
  /* Überkopfpaneel */
  const OX0 = 3.06, OX1 = 3.48, OY = x => yZ(x, 0.26) - 0.075;
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(OX0, OX1, v), OY(lerp(OX0, OX1, v)), lerp(0.26, -0.26, u)], { uv: (u, v) => [u, 1 - v] }), c.m(0xffffff, { map: OVHC.t, metal: 0, rough: 0.6 }), null, 'Overhead panel with engine start switches');
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => { const x = lerp(OX0, OX1, u); return [x, lerp(OY(x) - 0.002, yZ(x, 0.26), v), 0.26 * sd]; })));
  S.push(gridGeo([-1, 1], [0, 1], (u, v) => [OX0, lerp(OY(OX0) - 0.002, yZ(OX0, 0.26), v), 0.26 * u]));
  /* Schubhebel, Hebel für Speed Brake und Klappen */
  const ly = 0.028;
  [0.028, -0.028].forEach(z => {
    const g = new T.Group(); g.position.set(3.03, PY1 - 0.05, 0); c.g.add(g); COCKPIT.thr.push(g);
    /* breite, silberne Griffe auf schmalen Armen */
    g.add(new T.Mesh(merge([box(0.012, 0.14, 0.014, 0, 0.07, z)]), CKM.BLK)); g.add(new T.Mesh(rbox(0.060, 0.040, 0.052, 0.014, 0.004, 0.155, z, { rz: 0.25, seg: 5 }), CKM.SIL));
    g.add(new T.Mesh(rbox(0.018, 0.012, 0.020, 0.004, 0.036, 0.150, z), CKM.BLK));
  });
  const lev = (z, m, k) => { const g = new T.Group(); g.position.set(3.03, PY1 - 0.05, z); c.g.add(g); g.add(new T.Mesh(merge([box(0.008, 0.12, 0.008, 0, 0.06, 0), k]), m)); return g; };
  COCKPIT.sb = lev(0.102, CKM.MET, rbox(0.03, 0.022, 0.026, 0.008, 0, 0.125, 0)); COCKPIT.flap = lev(-0.102, CKM.WH, rbox(0.016, 0.026, 0.036, 0.006, 0, 0.125, 0));
  /* Fahrwerkshebel am Brett (rechts neben den mittleren Bildschirmen) */
  const gl = new T.Group(); gl.position.set(MIP_X1 + 0.018, -0.135, 0.203); c.g.add(gl); COCKPIT.gear = gl;
  gl.add(new T.Mesh(merge([box(0.045, 0.008, 0.008, 0.022, 0, 0), cyl(0.017, 0.017, 0.022, 'z', 0.052, 0, 0, 20)]), CKM.WH));
  /* Steuersäule aus dem Brett mit Steuerhorn, Pedale, Sitze */
  SIDES.forEach(sd => {
    const z = 0.40 * sd, col = new T.Group(); col.position.set(2.66, -0.12, z); c.g.add(col); COCKPIT.col.push(col);
    col.add(new T.Mesh(rod(V(-0.02, -0.02, 0), V(0.20, 0.045, 0), 0.021, 16), CKM.MET));
    const yk = new T.Group(); yk.position.set(0.21, 0.048, 0); yk.rotation.z = 0.28; col.add(yk); COCKPIT.yoke.push(yk);
    /* Steuerhorn: silberweisse Nabe, nach unten schmaler; schwarze Griffe stehen fast senkrecht an kurzen Armen */
    const hub = gridGeo(range(0, 1, 14), range(0, TAU, 28), (v, a) => { const y = lerp(0.050, -0.088, v), w = lerp(0.074, 0.030, sstep(0.05, 0.85, v)) * (1 - 0.75 * sstep(0.94, 1, v)) * (1 - 0.5 * sstep(0.06, 0, v)), d = 0.021 * (1 - 0.7 * sstep(0.94, 1, v)) * (1 - 0.6 * sstep(0.06, 0, v)); return [0.006 + 0.018 * Math.sin(PI * v) + d * spow(Math.sin(a), 0.7), y, w * spow(Math.cos(a), 0.7)]; }, { seam: true });
    yk.add(new T.Mesh(merge([hub, mirrorZ(hub)]), CKM.SIL));
    const L = [rbox(0.016, 0.115, 0.050, 0.006, 0.033, -0.018, 0)]; SIDES.forEach(q => {
      L.push(tube([V(0.004, 0.030, 0.060 * q), V(0.008, 0.026, 0.092 * q), V(0.014, 0.030, 0.128 * q)], 0.017, { rs: 12 }));
      const G0 = [[0.066, 0.0165, 0.128], [0.050, 0.0205, 0.132], [0.025, 0.0190, 0.139], [0.0, 0.0165, 0.146], [-0.030, 0.0175, 0.152], [-0.062, 0.0185, 0.157], [-0.080, 0.0145, 0.159]];
      const g = gridGeo(range(0, 6, 18), range(0, TAU, 16), (k, a) => { const n = Math.min(5, Math.floor(k)), t = k - n, p = G0[n], r = G0[n + 1], e = k < 0.02 || k > 5.98 ? 0.35 : 1, R = lerp(p[1], r[1], t) * e; return [0.016 + 1.25 * R * Math.cos(a), lerp(p[0], r[0], t), q * lerp(p[2], r[2], t) + R * Math.sin(a)]; }, { seam: true }); L.push(g);
      L.push(rbox(0.020, 0.012, 0.020, 0.004, 0.018, 0.071, 0.128 * q)); });
    yk.add(new T.Mesh(merge(L), CKM.GRIP)); yk.children[1].material = CKM.GRIP;
    yk.add(new T.Mesh(merge([box(0.006, 0.010, 0.010, 0.040, 0.050, 0.1275), box(0.006, 0.010, 0.010, 0.040, 0.050, -0.1275)]), CKM.CRM)); yk.add(new T.Mesh(cyl(0.007, 0.007, 0.006, 'x', 0.030, 0.030, 0.066 * sd, 14), CKM.RED));
    /* graue Haube, aus der die Säule kommt */
    c.add(rbox(0.09, 0.085, 0.105, 0.028, 2.665, -0.150, z, { rz: 0.2, seg: 5 }), CKM.SD, null, 'Control column boot'); c.add(cyl(0.032, 0.040, 0.07, 'x', 2.72, -0.128, z, 20), CKM.BLK, null, 'Control column boot');
    const pd = new T.Group(); c.g.add(pd); COCKPIT.ped.push(pd);
    [-1, 1].forEach(q => { const p = new T.Mesh(rbox(0.03, 0.15, 0.085, 0.012, 0, CFL + 0.15, z + q * 0.085, { rz: 0.35 }), CKM.BLK); p.position.x = 2.52; p.userData.q = q * sd; pd.add(p); });
    const mSt = c.m(0x6f6b68, { metal: 0, rough: 0.95 });
    c.add(merge([rbox(0.44, 0.11, 0.42, 0.045, 3.34, CFL + 0.40, z), rbox(0.11, 0.60, 0.42, 0.045, 3.60, CFL + 0.72, z, { rz: -0.16 }), rbox(0.04, 0.46, 0.24, 0.018, 3.535, CFL + 0.74, z, { rz: -0.16 }), rbox(0.09, 0.17, 0.25, 0.04, 3.66, CFL + 1.10, z, { rz: -0.10 })].concat(SIDES.map(q => rbox(0.28, 0.04, 0.045, 0.016, 3.44, CFL + 0.60, z + q * 0.225)))), mSt, null, sd > 0 ? 'Left pilot seat' : 'Right pilot seat');
    S.push(box(0.30, 0.30, 0.30, 3.36, CFL + 0.17, z));
    /* Schultergurte */
    BK.push(rbox(0.012, 0.46, 0.035, 0.004, 3.512, CFL + 0.76, z + 0.06, { rz: -0.16 }), rbox(0.012, 0.46, 0.035, 0.004, 3.512, CFL + 0.76, z - 0.06, { rz: -0.16 }));
  });
  /* Seitenablagen mit Schnellgreifmasken */
  SIDES.forEach(sd => { S.push(gridGeo(stepsBy(2.75, 3.80, 0.15), [0, 1], (x, v) => [x, -0.18, sd * lerp(0.66, hW(x, -0.18, 0.03), v)], { flip: sd > 0 }), gridGeo(stepsBy(2.75, 3.80, 0.15), [CFL, -0.18], (x, y) => [x, y, sd * 0.66], { flip: sd > 0 })); BK.push(rbox(0.16, 0.05, 0.10, 0.02, 3.45, -0.155, 0.74 * sd)); });
  /* Rückwand mit Durchgang zur Kabine */
  SD.push(gridGeo(range(-1, 1, 24), [0, 1], (u, v) => { const zz = u * 0.86, y = lerp(CFL, yZ(CKR, zz) - 0.045, v); return [CKR, y, Math.sign(u) * Math.min(Math.abs(zz), hW(CKR, y, 0.045))]; }, { skip: (a, b) => Math.abs((a + b) / 2) < 0.36 }));
  c.add(merge(S), CKM.S, null, 'Pedestal, side consoles, panel boxes'); c.add(merge(SD), CKM.SD, null, 'Footwell and rear wall'); c.add(merge(G), CKM.G, null, 'Glareshield');
  c.add(merge(BK), CKM.BLK, null, 'Shoulder harness, quick-donning masks, guidance panel housing');
  const L = new T.PointLight(0xfff0dc, 0.55, 2.2, 2); L.position.set(3.25 + CKDX, 0.66, 0); root.add(L); COCKPIT.light = L;
})();

/* Innenraumlicht: Im geschlossenen Cockpit kommt das indirekte Licht nur durch die Scheiben (OCC = 1 bei geschlossenem Rumpf) */
const OCC = { value: 1 }, OCC_INV = { value: new T.Matrix4() };       // OCC_INV: Welt -> Flugzeugachsen (Bodenlage, Fluglage)
function syncOccInv() { root.updateMatrixWorld(); OCC_INV.value.copy(root.matrixWorld).invert(); }
const OCC_GLSL = `
uniform float uOcc; varying vec3 vOccP; varying vec3 vOccN;
float ckOcc(vec3 p, vec3 n) {
  float h = smoothstep(-0.68, 0.75, p.y), o = mix(0.22, 0.5, h);
  o *= mix(0.55, 1.0, clamp(smoothstep(2.38, 2.73, p.x) + smoothstep(-0.05, 0.28, p.y), 0.0, 1.0));
  o *= 1.0 - 0.35 * max(n.y, 0.0);
  float sz = p.z >= 0.0 ? 1.0 : -1.0;
  o += 0.24 * max(-n.x, 0.0) * smoothstep(-0.10, 0.60, p.y);
  o += 0.20 * max(n.z * sz, 0.0) * smoothstep(0.15, 0.65, p.y) * smoothstep(2.38, 2.73, p.x);
  return clamp(o, 0.08, 1.0);
}`;
const OCC_LFB = (function () {
  const s = T.ShaderChunk.lights_fragment_begin, i = s.indexOf('i < NUM_DIR_LIGHTS'), j = s.indexOf('RE_Direct( directLight', i);
  return s.slice(0, j) + '#if ( UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS )\n\t\tdirectLight.color *= ckK;\n\t\t#endif\n\t\t' + s.slice(j);
})();
function occCompile(sh) {
  sh.uniforms.uOcc = OCC; sh.uniforms.uFlyInv = OCC_INV;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uFlyInv; varying vec3 vOccP; varying vec3 vOccN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nmat4 occM = uFlyInv * modelMatrix; vOccP = (occM * vec4(transformed, 1.0)).xyz; vOccN = mat3(occM) * objectNormal;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + OCC_GLSL)
    .replace('#include <lights_fragment_begin>', 'float ckK = mix(1.0, ckOcc(vOccP, normalize(vOccN) * faceDirection), uOcc);\n' + OCC_LFB)
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= ckK; reflectedLight.indirectSpecular *= ckK;');
}
function occPatch(m) { if (m && m.isMeshStandardMaterial && m.onBeforeCompile !== occCompile) { m.onBeforeCompile = occCompile; m.needsUpdate = true; } }
byId.cockpit.g.traverse(o => { if (o.isMesh && !o.material.map) [].concat(o.material).forEach(occPatch); });
byId.rumpf.g.traverse(o => { if (o.isMesh && o.userData.sub === 'Cockpit lining') occPatch(o.material); });

/* ---------- Zustand auf Hebel und Steuer übertragen ---------- */
COCKPIT.anim = function (A) {
  COCKPIT.thr.forEach(g => { g.rotation.z = -0.42 + A.thr * 0.80; });
  COCKPIT.sb.rotation.z = 0.36 - 0.72 * Math.max(A.sb, A.gs);
  COCKPIT.flap.rotation.z = 0.36 - A.conf / 3 * 0.72;
  COCKPIT.col.forEach(g => { g.position.x = 2.66 + A.pitch * 0.07; });
  COCKPIT.yoke.forEach(g => { g.rotation.x = A.roll * 1.0; });
  COCKPIT.ped.forEach(g => g.children.forEach(p => { p.position.x = 2.52 - p.userData.q * A.yaw * 0.04; }));
  if (COCKPIT.gear) COCKPIT.gear.position.y = A.gearCmd ? -0.137 : -0.084;
};
/* ====================== KABINE ======================
   Executive-Einrichtung mit sechs Sitzen: vorn links Bordküche, rechts die Toilette, dann eine Vierergruppe (Club) und zwei Sitze
   in Flugrichtung, dahinter die bewegliche Trennwand zum Gepäckraum. Masse der Kabine nach Pilatus, Lage der Möbel angenähert. */
const CEIL = FLOOR + 1.55, AFTW = 9.62;                     // Deckenhöhe innen 1,55 m; Station der Trennwand
c = comp({
  id: 'kabine', name: 'Passenger cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4b6a8f, clip: true, cast: false, recv: true, anchor: [7.2, 0.75, 0.3],
  text: 'The flat floor runs from the cockpit to the aft pressure bulkhead without a step. In the executive layout four large seats face each other as a club, with fold-out tables between them, and two more seats stand behind. The galley and the lavatory are at the front, next to the passenger door. The wall to the baggage area can be moved, so the cabin grows or shrinks with the job: business trips, commuter flights with 10 seats, or an ambulance with stretchers that come in through the cargo door.',
  facts: [['Cabin size', '7.02 × 1.69 × 1.55 m (length, width, height)'], ['Volume', '14.1 m³'], ['Seats', '6 to 8 executive, up to 10 commuter'], ['Lavatory', 'front, serviced from outside'], ['In the model', '6 seats']],
  parts: ['Cabin floor', 'Club seats', 'Fold-out tables', 'Side ledges', 'Galley', 'Lavatory', 'Movable aft partition']
});
/* Sitze: [x, z, Blickrichtung] (−1 = in Flugrichtung, +1 = nach hinten) */
const SEATS = [[5.86, 1, 1], [5.86, -1, 1], [7.22, 1, -1], [7.22, -1, -1], [8.66, 1, -1], [8.66, -1, -1]];
(function () {
  const cvT = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  let sd = 5; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CARPET = cvT(256, 256, (x, w, h) => { x.fillStyle = '#4c5158'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { x.fillStyle = rr() < 0.5 ? 'rgba(28,32,38,0.35)' : 'rgba(116,122,130,0.30)'; x.fillRect(rr() * w, rr() * h, 2, 2); } });
  const WOOD = cvT(512, 128, (x, w, h) => { x.fillStyle = '#4b413c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = rr() < 0.5 ? 'rgba(24,18,15,0.40)' : 'rgba(128,112,102,0.26)'; x.lineWidth = 0.6 + rr() * 2.2; const y = rr() * h, a = rr() * 7; x.beginPath(); for (let u = 0; u <= w; u += 16) x.lineTo(u, y + a * Math.sin(u / w * TAU * 2 + i)); x.stroke(); } });
  const mWood = c.m(0xffffff, { map: WOOD, metal: 0.05, rough: 0.28 }), mCream = c.m(0xe9e4da, { metal: 0, rough: 0.6 }), mMet = c.m(0xb9bfc5, { metal: 0.9, rough: 0.3 });
  const X0 = CKR, ZF = x => halfW(x, FLOOR, 0.05);
  c.add(gridGeo(stepsBy(X0, AFTW, 0.3), [-1, 1], (x, u) => [x, FLOOR, u * ZF(x)], { uv: (x, u) => [x * 2, u * 1.4] }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.96 }), null, 'Cabin floor with carpet');

  /* Ledersessel mit Naht, Kopfstütze, Armlehnen und Drehfuss; gebaut mit Blick nach vorn (−x) */
  const seat = () => {
    const F = 0xe9e2d6, D = 0xb5aa9d, L = [], w = 0.56;
    L.push(tint(rbox(0.50, 0.15, w - 0.14, 0.055, -0.02, 0.40, 0, { rz: -0.06 }), F), tint(rbox(0.46, 0.10, w - 0.10, 0.03, -0.01, 0.30, 0), D));
    L.push(tint(rbox(0.15, 0.56, w - 0.12, 0.065, 0.27, 0.68, 0, { rz: -0.22 }), F));
    L.push(tint(rbox(0.12, 0.20, w - 0.24, 0.055, 0.35, 1.00, 0, { rz: -0.16 }), F));
    SIDES.forEach(s => { L.push(tint(rbox(0.46, 0.09, 0.075, 0.03, 0.03, 0.56, s * (w / 2 - 0.035)), F), tint(rbox(0.40, 0.24, 0.05, 0.02, 0.05, 0.42, s * (w / 2 - 0.04)), D)); });
    L.push(tint(rbox(0.36, 0.05, 0.36, 0.02, 0.02, 0.21, 0), 0x3a3d41), tint(cyl(0.09, 0.12, 0.16, 'y', 0.02, 0.11, 0, 18), 0x5a5f65), tint(rbox(0.42, 0.03, 0.40, 0.012, 0.02, 0.018, 0), 0x3a3d41));
    /* Rückenschale mit Tasche */
    L.push(tint(rbox(0.030, 0.54, w - 0.08, 0.014, 0.345, 0.66, 0, { rz: -0.22 }), D), tint(rbox(0.014, 0.17, w - 0.20, 0.006, 0.352, 0.50, 0, { rz: -0.22 }), 0x9a8f83));
    /* Beckengurt */
    L.push(tint(rbox(0.05, 0.012, w - 0.18, 0.005, 0.06, 0.482, 0), 0x3c3a38), tint(rbox(0.06, 0.018, 0.05, 0.005, 0.06, 0.488, 0), 0xc3c9cf));
    return merge(L);
  };
  const mSeat = c.m(0xffffff, { metal: 0, rough: 0.55, vc: true });
  /* gesteppte Einsätze (Rautennaht) auf Rücken und Sitzfläche */
  const QUILT = cvT(256, 256, (x, w, h) => { x.fillStyle = '#ece5da'; x.fillRect(0, 0, w, h); const n = 4, d = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [ox, oy] of [[0, 0], [0.5, 0.5]]) for (const k of [-1, 0]) { const X = (i + ox + 0.5 + k * 0) * d, Y = (j + oy + 0.5) * d, g = x.createRadialGradient(X - 6, Y - 8, 2, X, Y, d * 0.62); g.addColorStop(0, 'rgba(255,252,246,.55)'); g.addColorStop(1, 'rgba(150,138,122,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(X, Y - d / 2); x.lineTo(X + d / 2, Y); x.lineTo(X, Y + d / 2); x.lineTo(X - d / 2, Y); x.fill(); }
    x.strokeStyle = 'rgba(128,114,98,.75)'; x.lineWidth = 2.4; for (let i = -n; i <= 2 * n; i++) { x.beginPath(); x.moveTo(i * d, 0); x.lineTo(i * d + h, h); x.moveTo(i * d, 0); x.lineTo(i * d - h, h); x.stroke(); } });
  const quilt = () => { const bend = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, q[0], q[1], q[2]); } g.computeVertexNormals(); return g; };
    const pl = (a, b) => new T.PlaneGeometry(a, b, 12, 12);
    const back = bend(pl(0.32, 0.46), (x, y) => { const k = 0.012 * (1 - Math.pow(Math.abs(x) / 0.16, 4)) * (1 - Math.pow(Math.abs(y) / 0.23, 4)); return [-0.0765 - k, y, x]; }); back.rotateZ(-0.22); back.translate(0.27, 0.67, 0);
    const seat = bend(pl(0.34, 0.36), (x, y) => { const k = 0.012 * (1 - Math.pow(Math.abs(x) / 0.17, 4)) * (1 - Math.pow(Math.abs(y) / 0.18, 4)); return [y, 0.0765 + k, x]; }); seat.rotateZ(-0.06); seat.translate(-0.05, 0.40, 0); return merge([back, seat]); };
  const mQ = c.m(0xffffff, { map: QUILT, metal: 0, rough: 0.6, side: T.DoubleSide });
  SEATS.forEach((q, i) => [[seat(), mSeat], [quilt(), mQ]].forEach(p => { const g = p[0]; if (q[2] > 0) g.rotateY(PI); g.translate(q[0], FLOOR, 0.475 * q[1]); c.add(g, p[1], null, (i < 4 ? 'Club seat, facing ' : 'Seat, facing ') + (q[2] > 0 ? 'aft' : 'forward')); }));

  /* Seitliche Ablagen unter den Fenstern mit Holzdeckel, Becherhalter und ausgeklappte Tische in der Vierergruppe */
  const LB = [], LT = [], CH = [];
  SIDES.forEach(s => {
    const r = stepsBy(s > 0 ? 5.35 : 5.45, AFTW - 0.03, 0.4), zi = 0.775;
    LB.push(gridGeo(r, [FLOOR, -0.12], (x, y) => [x, y, s * Math.min(zi, ZF(x) + (y - FLOOR) * 0.6)], { flip: s > 0 }));
    LT.push(gridGeo(r, [0, 1], (x, v) => [x, -0.115, s * lerp(zi - 0.012, halfW(x, -0.115, 0.045), v)], { uv: (x, v) => [x * 0.8, v * 0.3], flip: s > 0 }));
    [5.95, 7.15, 8.55].forEach(x => CH.push(cyl(0.036, 0.036, 0.012, 'y', x, -0.110, s * 0.815, 22)));
    LT.push(rbox(0.52, 0.022, 0.44, 0.008, 6.54, -0.03, s * 0.545));
    LB.push(box(0.05, 0.62, 0.02, 6.54, -0.36, s * 0.775));
  });
  c.add(merge(LB), mCream, null, 'Side ledges'); c.add(merge(LT), mWood, null, 'Ledge tops and fold-out tables'); c.add(merge(CH), mMet, null, 'Cup holders');

  /* Decke mit Lichtbändern und Bedienleisten (Leselampen, Luftdüsen) */
  c.add(gridGeo(stepsBy(X0, AFTW, 0.5), range(-0.34, 0.34, 6), (x, z) => [x, CEIL - 0.02 - 0.25 * z * z, z]), c.m(0xf4f2ec, { metal: 0, rough: 0.75, glow: 0xf6f0e4, gi: 0.30, side: T.DoubleSide }), null, 'Ceiling panel');
  const LS = [], PS = [], PD = [];
  SIDES.forEach(s => {
    LS.push(box(AFTW - 5.35, 0.012, 0.03, (AFTW + 5.35) / 2, CEIL - 0.055, 0.365 * s));
    LS.push(rbox(AFTW - 5.40, 0.010, 0.022, 0.004, (AFTW + 5.40) / 2, CEIL - 0.152, 0.548 * s));      // zweites Lichtband an der Unterkante, über den Fenstern
    const xs = stepsBy(5.35, AFTW, 0.5); PS.push(gridGeo(xs, [0.38, 0.54], (x, z) => [x, lerp(CEIL - 0.06, CEIL - 0.145, (z - 0.38) / 0.16), z * s], { flip: s > 0 }));
    SEATS.filter(q => q[1] === s).forEach(q => { [-0.06, 0.06].forEach(d => PD.push(cyl(0.022, 0.022, 0.014, 'y', 0, 0, 0, 16).rotateX(0.49 * s).translate(q[0] + d + 0.1 * q[2], CEIL - 0.1025, 0.46 * s))); });
  });
  /* Lautsprecher und Bedienfelder in der Leiste, je Sitz */
  { const SP = [], TR = [], y = z => lerp(CEIL - 0.06, CEIL - 0.145, (z - 0.38) / 0.16) - 0.0035, disc = (x, z, rx, rz, s) => gridGeo([0, 1], range(0, TAU, 28), (r, a) => { const X = x + r * rx * spow(Math.cos(a), 0.7), Z = z + r * rz * spow(Math.sin(a), 0.7); return [X, y(Z), Z * s]; });
    SEATS.forEach(q => { SP.push(disc(q[0] - 0.26 * q[2], 0.46, 0.055, 0.026, q[1])); TR.push(disc(q[0] + 0.1 * q[2], 0.46, 0.115, 0.036, q[1]), disc(q[0] + 0.33 * q[2], 0.46, 0.075, 0.040, q[1])); });
    c.add(merge(SP), c.m(0x4b4f54, { metal: 0.3, rough: 0.7, side: T.DoubleSide }), null, 'Loudspeakers'); c.add(merge(TR), c.m(0xf1ede5, { metal: 0, rough: 0.5, side: T.DoubleSide }), null, 'Oxygen mask covers'); }
  c.add(merge(LS), c.m(0xfff1dc, { glow: 0xfff1dc, gi: 1.5, metal: 0, rough: 1 }), null, 'Ceiling lights');
  c.add(merge(PS), c.m(0xe4dfd5, { metal: 0, rough: 0.6, side: T.DoubleSide }), null, 'Service panels'); c.add(merge(PD), mMet, null, 'Reading lights and air outlets');

  /* Einbauten: senkrechte Wand quer (x fest) und Kasten entlang der Bordwand, aussen an die Rumpfkontur angepasst */
  const skin = (x, y) => halfW(x, y, 0.045), zTop = CEIL - 0.03;
  const cross = (x, z0, s, top) => gridGeo(range(FLOOR, top || zTop, 8), [0, 1], (y, v) => [x, y, s * lerp(z0, Math.max(z0 + 0.01, skin(x, y)), v)]);
  const cab = (x0, x1, z0, s, top) => merge([cross(x0, z0, s, top), cross(x1, z0, s, top), gridGeo([x0, x1], range(FLOOR, top || zTop, 6), (x, y) => [x, y, z0 * s]), gridGeo([x0, x1], [0, 1], (x, v) => [x, top || zTop, s * lerp(z0, Math.max(z0 + 0.01, skin(x, top || zTop)), v)])]);
  const mWall = c.m(0xe9e4da, { metal: 0, rough: 0.6, side: T.DoubleSide }), mWoodD = c.m(0xffffff, { map: WOOD, metal: 0.05, rough: 0.3, side: T.DoubleSide });
  /* Küche links zwischen Cockpit und Tür */
  c.add(cab(X0 + 0.03, 4.27, 0.33, 1), mWoodD, null, 'Galley');
  c.add(merge([rbox(0.30, 0.012, 0.30, 0.004, 4.06, -0.02, 0.33 + 0.12), box(0.28, 0.30, 0.012, 4.06, 0.20, 0.322), box(0.28, 0.012, 0.014, 4.06, -0.25, 0.322), box(0.28, 0.012, 0.014, 4.06, -0.45, 0.322)]), mMet, null, 'Galley: coffee maker and drawers');
  /* Toilette rechts gegenüber der Tür, mit Schiebetür zum Gang */
  c.add(merge([cross(4.18, 0.30, -1), cross(5.32, 0.30, -1)]), mWall, null, 'Lavatory walls');
  c.add(gridGeo([4.18, 4.42, 5.10, 5.32], [FLOOR, zTop], (x, y) => [x, y, -0.30], { skip: (a, b) => a > 4.3 && b < 5.2 }), mWoodD, null, 'Lavatory front');
  c.add(rbox(0.34, 1.44, 0.02, 0.006, 4.92, FLOOR + 0.73, -0.318), mWoodD, null, 'Lavatory sliding door (half open)');
  c.add(merge([rbox(0.40, 0.36, 0.42, 0.05, 4.52, FLOOR + 0.20, -0.58), cyl(0.15, 0.15, 0.03, 'y', 4.52, FLOOR + 0.395, -0.55, 24)]), c.m(0xf1f1ee, { metal: 0, rough: 0.35 }), null, 'Toilet');
  c.add(merge([rbox(0.30, 0.05, 0.30, 0.02, 5.12, FLOOR + 0.80, -0.62), cyl(0.012, 0.012, 0.12, 'y', 5.20, FLOOR + 0.88, -0.66, 10)]), mMet, null, 'Wash basin');
  c.add(cab(X0 + 0.03, 4.14, 0.33, -1), mWoodD, null, 'Wardrobe');
  /* Bildschirm an der vorderen Wand rechts, dunkelblauer Vorhang am Durchgang zum Cockpit, polierter Boden im Eingang */
  { const TV = cvT(320, 200, (x, w, h) => { x.fillStyle = '#0a1430'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8edf6'; x.font = '600 20px ' + FONT_D; x.fillText('ATPLReady', 14, 28); x.font = '500 15px ' + FONT_D; x.fillText('Zürich – Nice', 14, 50); x.fillStyle = '#16376b'; x.fillRect(14, 62, 292, 124); x.strokeStyle = '#38b6ff'; x.lineWidth = 3; x.beginPath(); x.moveTo(50, 84); x.quadraticCurveTo(120, 120, 250, 168); x.stroke(); x.fillStyle = '#fff'; [[50, 84], [250, 168]].forEach(p => { x.beginPath(); x.arc(p[0], p[1], 5, 0, TAU); x.fill(); }); });
    c.add(rbox(0.018, 0.21, 0.32, 0.008, 5.345, 0.42, -0.50), c.m(0x55504c, { metal: 0.2, rough: 0.5 }), null, 'Cabin display');
    c.add(gridGeo([0, 1], [0, 1], (u, v) => [5.3555, lerp(0.51, 0.33, v), lerp(-0.355, -0.645, u)], { uv: (u, v) => [u, 1 - v], flip: true }), c.m(0xffffff, { map: TV, metal: 0, rough: 0.4, glow: 0xffffff, gi: 0.35, side: T.DoubleSide }), null, 'Cabin display');
    c.add(gridGeo(range(0, 1, 60), range(0, 1, 8), (u, v) => { const n = 1 - 0.35 * Math.sin(PI * Math.pow(v, 1.4)) * 0.9; return [X0 + 0.02 + 0.022 * Math.sin(u * PI * 12), lerp(FLOOR + 0.02, zTop - 0.02, 1 - v), -0.325 + 0.17 * u * n]; }), c.m(0x1f2738, { metal: 0, rough: 0.9, side: T.DoubleSide }), null, 'Cockpit curtain');
    c.add(gridGeo([X0 + 0.02, 5.30], [-1, 1], (x, u) => [x, FLOOR + 0.003, 0.30 * u]), c.m(0x20252e, { metal: 0.25, rough: 0.12 }), null, 'Entrance floor'); }
  /* Trennwand hinter der Tür links (halbhoch) und bewegliche Trennwand zum Gepäckraum mit Durchgang */
  c.add(cross(5.30, 0.42, 1, 0.02), mWoodD, null, 'Divider behind the door');
  c.add(merge([cross(AFTW, 0.27, 1), cross(AFTW, 0.27, -1)]), mWall, null, 'Movable aft partition');
  c.add(merge([rbox(0.02, 1.46, 0.52, 0.006, AFTW + 0.02, FLOOR + 0.74, 0)]), mWoodD, null, 'Door to the baggage area');
})();

/* ====================== GEPÄCKRAUM ====================== */
c = comp({
  id: 'fracht', name: 'Baggage area', short: 'Baggage', cat: 'Cabin and cargo', ata: '25-50', color: 0xaeb8c1, clip: true, recv: true, anchor: [10.4, 0.2, 0.6],
  text: 'The baggage area lies behind the movable partition, inside the pressurised cabin and at the same floor level. In flight the passengers can reach their bags. The large cargo door on the left takes pallets, motorcycles, skis or a stretcher; no other jet of this size has one as standard. Because this area lies far behind the centre of gravity, its load has a strong effect on the balance.',
  facts: [['Volume', '1.4 to 2.5 m³, depending on the partition'], ['Access', 'cargo door 1.25 × 1.30 m, or through the cabin'], ['Pressurised', 'yes, part of the cabin'], ['Fire', 'smoke detector, portable extinguisher']],
  parts: ['Baggage floor with rails', 'Baggage', 'Net', 'Lining']
});
(function () {
  const x0 = AFTW + 0.04, x1 = 11.2;
  c.add(gridGeo(stepsBy(x0, x1, 0.2), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.05)]), c.m(0x5a646f, { metal: 0.4, rough: 0.6 }), null, 'Baggage floor');
  c.add(merge([-0.42, -0.14, 0.14, 0.42].map(z => box(x1 - x0, 0.012, 0.03, (x0 + x1) / 2, FLOOR + 0.006, z))), c.m(0xb9bfc5, { metal: 0.9, rough: 0.35 }), null, 'Floor rails');
  c.add(gridGeo(stepsBy(x0, x1, 0.1), range(-0.45, PI + 0.45, 40), (x, t) => { const p = fpt(x, t, -0.045); return [x, p[1], p[2]]; }, { skip: (a, b, u, v) => { const C = CARGO[0]; return b > C.x0 && a < C.x1 && u < 1.1; } }), c.m(0xd7dadb, { metal: 0, rough: 0.8, side: T.DoubleSide }), null, 'Lining');
  const mB = c.m(0xffffff, { metal: 0, rough: 0.75, vc: true }), B = [];
  /* Koffer mit Griff und Rollen, Reisetaschen */
  const kof = (x, y, z, w, h, d, col, ry) => { const g = merge([tint(rbox(w, h, d, 0.035, 0, h / 2, 0), col), tint(rbox(0.16, 0.02, 0.03, 0.008, 0, h + 0.012, 0), 0x25282b)].concat([-0.18, 0, 0.18].map(q => tint(rbox(0.014, h * 0.94, d + 0.012, 0.005, q * w * 1.6, h / 2, 0), 0x1c1f23)))); g.rotateY(ry || 0); g.translate(x, y, z); return g; };
  B.push(kof(10.75, FLOOR + 0.012, -0.36, 0.46, 0.68, 0.27, 0x24364e, 0.05), kof(10.75, FLOOR + 0.012, -0.05, 0.44, 0.62, 0.25, 0x7a2f2c, -0.04), kof(10.22, FLOOR + 0.012, -0.36, 0.42, 0.55, 0.24, 0x3b4b45, 0.08));
  B.push(tint(rbox(0.52, 0.27, 0.28, 0.10, 10.26, FLOOR + 0.15, -0.02), 0x6d5a3e), tint(rbox(0.50, 0.25, 0.27, 0.10, 10.74, FLOOR + 0.80, -0.30), 0x2f3338));
  c.add(merge(B), mB, null, 'Baggage');
  const N = []; for (let i = 0; i <= 8; i++) { N.push(rod(V(10.0, FLOOR + 0.02 + i * 0.12, -0.60), V(10.0, FLOOR + 0.02 + i * 0.12, 0.20), 0.004, 5), rod(V(10.0, FLOOR, -0.60 + i * 0.1), V(10.0, FLOOR + 0.98, -0.60 + i * 0.1), 0.004, 5)); }
  c.add(merge(N), c.m(0x30353a, { metal: 0, rough: 0.9 }), null, 'Net');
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
const engP = (s, y, z, side) => V(XO(XE + s), YE + y, (ZE + z) * side);     // Punkt relativ zum Triebwerk (z nach aussen)

/* Weg vom Triebwerk durch den Pylon in den hinteren Geräteraum: k versetzt parallele Leitungen */
const viaPylon = (side, k) => [V(12.70 + 0.14 * k, YE - 0.03, 1.12 * side), V(12.70 + 0.14 * k, YE - 0.04, 0.80 * side), V(12.74 + 0.14 * k, 0.32, 0.50 * side)];

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [8.7, -0.5, 4.2],
  text: 'Each wing is one tank; there is no centre tank and no tank in the fuselage. Fuel flows by gravity from the outer cells inwards into a collector next to the wing root, which stays full even in a turn. Jet pumps without moving parts feed the engine on the same side. An electric boost pump helps for the start and for crossfeed. A small difference between the wings is levelled automatically. Warm fuel returning from the engines keeps the tanks from getting too cold.',
  facts: [['Usable fuel', '3,369 L (2,705 kg)'], ['Tanks', '2, one per wing'], ['Feed', 'jet pumps, electric boost pumps for start and crossfeed'], ['Balancing', 'automatic from about 220 lb, limit 330 lb'], ['Refuelling', 'single point at the right wing root, or over the wing']],
  parts: ['Wing tanks', 'Collector tanks', 'Vent tanks', 'Boost pumps', 'Engine feed lines', 'Crossfeed line', 'Refuelling coupling']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2), y0: -1.20, y1: -0.10 };
const setFuel = () => { FUEL.plane.constant = lerp(FUEL.y0, FUEL.y1, A.fuel / 100); };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  [[0.42, SB - 0.02, 'Collector tank'], [SB + 0.02, 7.30, 'Wing tank'], [7.34, 7.95, 'Vent tank']].forEach((t, i) => {
    const g = both(foilGeo(W, stepsBy(t[0], t[1], 0.4), 0.16, 0.6, { sc: 0.86, nF: 8 }));
    c.add(g, shell, null, t[2] + ' (left and right)'); if (i < 2) c.add(g, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const col = onW(0.9, 0.5, -0.1, side);
    P.push(rbox(0.16, 0.10, 0.16, 0.02, col.x, col.y, col.z), cyl(0.035, 0.035, 0.12, 'x', col.x + 0.16, col.y, col.z, 12));
    L.push(tube([col, V(8.9, -0.98, 0.62 * side), V(9.8, -0.84, 0.36 * side), V(11.4, -0.78, 0.34 * side), V(12.2, -0.40, 0.42 * side)].concat(viaPylon(side, 0).reverse(), [engP(1.45, -0.12, -0.30, side), engP(1.60, -0.27, -0.03, side)]), 0.015));
    L.push(tube([onW(7.0, 0.42, -0.3, side), onW(4.0, 0.42, -0.4, side), onW(1.6, 0.45, -0.4, side), col], 0.012));      // Sammelleitung zum Kollektor
  });
  L.push(tube([onW(0.9, 0.5, -0.1, 1), V(8.36, -1.12, 0.3), V(8.36, -1.12, -0.3), onW(0.9, 0.5, -0.1, -1)], 0.013));       // Querverbindung
  const rc = onW(1.42, 0.06, -0.9, -1);
  L.push(tube([rc, onW(1.7, 0.30, -0.3, -1), onW(5.2, 0.30, -0.2, -1)], 0.014), tube([onW(1.7, 0.30, -0.3, -1), V(7.9, -1.08, 0), onW(1.7, 0.30, -0.3, 1), onW(5.2, 0.30, -0.2, 1)], 0.014));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.14, 0.05, 0.12, rc.x, rc.y - 0.01, rc.z), cyl(0.045, 0.045, 0.10, 'z', 8.36, -1.12, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Boost pumps, crossfeed valve, refuelling coupling');
})();

/* ====================== STEUERSEILE UND -STANGEN ====================== */
c = comp({
  id: 'seile', name: 'Control cables and rods', short: 'Control cables', cat: 'Flight controls', ata: '27', color: 0x9ccf6a, vis: false, clip: true, anchor: [6.4, -0.75, 0.2],
  text: 'The ailerons, the elevators and the rudder have no hydraulic actuators. Thin steel cables run from the cockpit under the cabin floor to the wing and up through the fin, and bell cranks and rods move the surfaces. The pilot feels the real air loads, lightened by balance tabs. With no hydraulics and even with all electricity lost, the primary controls still work.',
  facts: [['Primary controls', 'manual, cables and rods'], ['Needs hydraulics', 'no'], ['Needs electricity', 'no; only trim, flaps, spoilers, yaw damper'], ['Routing', 'estimated']],
  parts: ['Aileron cables', 'Elevator cables', 'Rudder cables', 'Bell cranks and pulleys']
});
(function () {
  const L = [], P = [], line = (pts, dz) => SIDES.forEach(s => L.push(tube(pts.map(p => V(p.x, p.y + 0.012 * s, p.z + (dz || 0) * s)), 0.0045, { rs: 5, tension: 0 })));
  const pul = (p, ax) => P.push(cyl(0.035, 0.035, 0.012, ax || 'z', p.x, p.y, p.z, 16));
  /* Querruder: Säule, unter dem Boden zum Hinterholm, im Flügel nach aussen, Stange zum Ruder */
  const a0 = V(2.95, -0.76, 0), a1 = V(8.52, -0.80, 0); line([a0, a1], 0.018); pul(a0, 'y'); pul(a1, 'y');
  SIDES.forEach(side => { const q = onW(6.6, 0.64, 0, side); [0.012, -0.012].forEach(d => L.push(tube([V(8.52 + d, -0.84, 0.04 * side), onW(1.5, 0.63, 0, side), q].map(p => V(p.x + d, p.y, p.z)), 0.0045, { rs: 5, tension: 0 }))); pul(q, 'y'); L.push(rod(q, onW(6.6, 0.76, 0, side), 0.012, 8)); });
  /* Höhenruder (links der Mitte) und Seitenruder (rechts): unter dem Boden nach hinten, in der Flosse nach oben */
  const run1 = z => [V(3.0, -0.78, z), V(10.6, -0.80, z), V(12.6, -0.45, z * 0.8), V(14.3, 0.10, z * 0.5)];
  line(run1(0.10)); line(run1(-0.10)); [0.10, -0.10].forEach(z => run1(z).forEach(p => pul(p)));
  const e1 = V(15.35, 2.72, 0); line([V(14.3, 0.10, 0.05), V(14.75, 0.75, 0.03), e1]); pul(e1);
  SIDES.forEach(side => L.push(rod(e1, sideV(fv(HT, 0.22, 0.74, 0), side), 0.010, 8)));
  const r1 = fv(VT, 0.55, 0.72, 0); line([V(14.3, 0.10, -0.05), r1.clone().add(V(-0.02, 0, 0))]); pul(r1, 'y');
  c.add(merge(L), c.m(0x9ccf6a, { metal: 0.6, rough: 0.35, glow: 0x9ccf6a, gi: 0.25 }), null, 'Cables and rods'); c.add(merge(P), c.m(0xd9dee3, { metal: 0.7, rough: 0.35 }), null, 'Pulleys and bell cranks');
})();

/* ====================== BREMSHYDRAULIK ====================== */
c = comp({
  id: 'hyd', name: 'Brake hydraulics', short: 'Brakes', cat: 'Systems', ata: '29 32', color: 0x4d7dff, vis: false, clip: true, anchor: [8.0, -1.25, 0.4],
  text: 'The PC-24 has only one small hydraulic system, and it does one job: the wheel brakes. An electric power pack in the fairing holds the pressure between 2,700 and 3,100 psi and runs only when needed. Accumulators store enough pressure for several brake applications if the pump or the electricity fails. The brake control unit releases a wheel that is about to lock. A separate handle works the parking and emergency brake from its own accumulator.',
  facts: [['Pressure', '2,700 to 3,100 psi'], ['Pump', 'one electric power pack, runs on demand'], ['Reserve', 'accumulators'], ['Users', 'only the wheel brakes'], ['Protection', 'anti-skid on all four main wheels']],
  parts: ['Electric power pack', 'Accumulators', 'Brake control unit', 'Brake lines', 'Parking and emergency brake valve']
});
(function () {
  const mL = flowMat(c, 0x4d7dff, 'hyd'), mC = c.m(0x4d7dff, { metal: 0.5, rough: 0.35 }), B = V(7.75, -1.18, 0), L = [], P = [];
  P.push(rbox(0.30, 0.12, 0.18, 0.02, B.x, B.y, B.z), cyl(0.05, 0.05, 0.18, 'x', B.x + 0.02, B.y + 0.09, 0.03, 16), cyl(0.045, 0.045, 0.30, 'x', B.x, B.y, 0.22, 16), cyl(0.045, 0.045, 0.30, 'x', B.x, B.y, -0.22, 16), sph(0.045, B.x + 0.15, B.y, 0.22), sph(0.045, B.x + 0.15, B.y, -0.22), rbox(0.14, 0.07, 0.12, 0.01, 8.18, -1.20, 0));
  L.push(tube([B, V(8.18, -1.20, 0)], 0.009));
  SIDES.forEach(side => { L.push(tube([V(8.18, -1.20, 0.03 * side), V(8.50, -1.22, 0.5 * side), V(8.56, -1.10, 1.2 * side), V(XO(GEAR.MP.x), GEAR.MP.y, GEAR.MP.z * side)], 0.008)); L.push(tube([V(B.x, B.y, 0.22 * side), B], 0.008)); });
  L.push(tube([B, V(7.0, -1.05, -0.10), V(5.0, -0.82, -0.14), V(3.3, -0.78, -0.12), V(3.0, -0.5, -0.05)], 0.007));             // Leitung zum Park- und Notbremsventil im Sockel
  c.add(merge(L), mL, null, 'Brake lines'); c.add(merge(P), mC, null, 'Electric power pack, accumulators, brake control unit');
})();

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrical power', short: 'Electrics', cat: 'Systems', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [11.9, -0.1, 0.5],
  text: 'Everything runs on 28 V direct current. A starter-generator on each engine delivers up to 400 A to its own bus; a cross tie joins the buses if one generator fails. Two batteries, one in the nose and one at the rear, start the engines and carry the essential bus for about an hour if both generators are lost. Instead of a wall of circuit breakers, four electronic distribution units switch the loads; the crew sees and resets their breakers on the screen. The landing gear, the flaps, the trim and the air conditioning are all electric.',
  facts: [['Generators', '2 starter-generators, 28 V DC, 400 A each'], ['Batteries', '2, approx. 40 Ah each'], ['Buses', 'left, right and essential, with cross tie'], ['Distribution', '4 units with electronic circuit breakers'], ['Both generators lost', 'approx. 60 min on batteries'], ['External power', '28.5 V DC']],
  parts: ['Power control units', 'Distribution units', 'Battery 1', 'Battery 2', 'Generator cables', 'External power receptacle']
});
const RACKX = [1.46, 1.88];
(function () {
  const mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), mU = c.m(0x7f78a8, { metal: 0.5, rough: 0.4 }), L = [];
  c.add(merge([rbox(0.26, 0.20, 0.16, 0.015, 11.78, -0.30, 0.42), rbox(0.26, 0.20, 0.16, 0.015, 11.78, -0.30, -0.42)]), mU, null, 'Power control units left and right');
  c.add(merge([rbox(0.10, 0.36, 0.26, 0.015, 3.98, -0.30, -0.62), rbox(0.10, 0.36, 0.20, 0.015, 3.98, 0.12, -0.70), rbox(0.24, 0.16, 0.16, 0.015, 11.78, -0.05, 0.42), rbox(0.24, 0.16, 0.16, 0.015, 11.78, -0.05, -0.42)]), mU, null, 'Distribution units with electronic circuit breakers (4)');
  c.add(rbox(0.26, 0.18, 0.16, 0.015, 1.18, -0.28, 0.24), mB, null, 'Battery 1'); c.add(rbox(0.26, 0.18, 0.16, 0.015, 12.25, -0.40, -0.14), mB, null, 'Battery 2');
  SIDES.forEach(side => {
    L.push(tube([engP(1.26, -0.29, -0.02, side), engP(1.45, -0.15, -0.31, side)].concat(viaPylon(side, 1), [V(12.3, -0.05, 0.48 * side), V(11.92, -0.28, 0.44 * side)]), 0.013));
    L.push(tube([V(11.66, -0.30, 0.42 * side), V(11.2, -0.62, 0.40 * side), V(10.4, -0.79, 0.42 * side), V(4.6, -0.78, 0.46 * side), V(3.98, -0.55, 0.58 * side), V(2.6, -0.30, 0.56 * side), V(2.05, -0.20, 0.40 * side)], 0.013));
  });
  L.push(tube([V(11.78, -0.30, 0.36), V(11.78, -0.30, -0.36)], 0.012), tube([V(12.12, -0.40, -0.14), V(11.9, -0.34, -0.34)], 0.011), tube([V(1.30, -0.28, 0.24), V(1.70, -0.30, 0.38), V(2.3, -0.30, 0.50)], 0.010));
  const xp = V(12.05, -0.30, -(halfW(12.05, -0.30) - 0.01)); L.push(tube([xp, V(12.0, -0.30, -0.6), V(11.9, -0.30, -0.48)], 0.012));
  c.add(merge(L), mW, null, 'Generator and feeder cables');
  c.add(rbox(0.16, 0.11, 0.03, 0.01, xp.x, xp.y, xp.z), mB, null, 'External power receptacle');
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air (pneumatics)', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [7.2, -0.8, 0.8],
  text: 'Each engine gives compressed air from its compressor. A precooler built into the engine takes off the first heat, and the pressure is regulated to about 45 to 60 psi. The air does three jobs: it pressurises and heats the cabin, it heats the wing leading edges and engine inlets against ice, and it inflates the rubber boots on the tail. A cross-bleed valve joins both sides, so one engine can supply everything. Unlike in an airliner, the bleed air does not start the engines: that is done electrically.',
  facts: [['Pressure', 'approx. 45 to 60 psi'], ['Users', 'pressurisation, heating, wing and inlet anti-ice, tail boots'], ['Coupling', 'cross-bleed valve'], ['Engine start', 'electric, no bleed air needed']],
  parts: ['Bleed valves with precooler', 'Cross-bleed valve', 'Ducts to the wing', 'Line to the tail boots']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [], N = V(12.95, 0.18, 0);
  SIDES.forEach(side => {
    L.push(tube([engP(1.40, 0.24, -0.06, side), engP(1.45, 0.16, -0.31, side)].concat(viaPylon(side, 2), [V(N.x, N.y, 0.15 * side), N]), 0.024));
    L.push(tube([V(N.x, N.y, 0.15 * side), V(12.3, -0.45, 0.30 * side), V(11.3, -0.80, 0.24 * side), V(9.9, -0.86, 0.26 * side), V(7.3, -0.98, 0.50 * side), V(7.0, -1.02, 0.90 * side), onW(1.45, 0.045, 0, side)], 0.020));
    P.push(rbox(0.12, 0.10, 0.12, 0.02, engP(1.42, 0.22, -0.20, side).x, engP(1.42, 0.22, -0.20, side).y, engP(1.42, 0.22, -0.20, side).z));
  });
  L.push(tube([N, V(13.9, 0.45, 0), V(14.5, 1.2, 0), V(14.92, 2.6, 0), V(14.98, HTY - 0.05, 0)], 0.010));
  L.push(tube([V(N.x, N.y, 0.10), V(12.1, 0.05, 0.10), V(11.5, -0.05, 0.12)], 0.022));
  P.push(cyl(0.040, 0.040, 0.09, 'z', N.x, N.y, 0, 14));
  c.add(merge(L), mD, null, 'Bleed ducts'); c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Bleed valves with precooler, cross-bleed valve');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [8.2, 0.85, 0.3],
  text: 'Cooling works like in a car or a refrigerator: an electric vapour cycle machine in the rear pumps refrigerant between an evaporator in the cabin air and a condenser in the outside air. It also cools on the ground without bleed air. Heat comes from the bleed air and from electric heaters, separately for cockpit and cabin. The bleed air that flows in also builds up the cabin pressure; the outflow valve in the aft pressure bulkhead decides how much may leave. At 45,000 ft the cabin stays at 8,000 ft.',
  facts: [['Cooling', 'electric vapour cycle, approx. 27,000 BTU/h'], ['Heating', 'bleed air, 5 electric heaters'], ['Zones', '2: cockpit and cabin'], ['Differential pressure', 'max. 8.78 psi, relief valve 9.07 psi'], ['Cabin altitude', '8,000 ft at FL450, warning from 9,500 ft']],
  parts: ['Compressor and condenser', 'Evaporator', 'Ceiling ducts', 'Floor ducts', 'Outflow valve', 'Safety valve']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  U.push(cyl(0.085, 0.085, 0.24, 'x', 11.72, 0.30, 0.22, 18), rbox(0.10, 0.34, 0.44, 0.02, 12.08, 0.50, 0), cyl(0.15, 0.15, 0.05, 'x', 12.18, 0.50, 0, 24), rbox(0.24, 0.20, 0.30, 0.03, 11.00, 0.56, 0.0));
  U.push(tube([V(11.72, 0.36, 0.22), V(11.95, 0.55, 0.2), V(12.05, 0.55, 0.12)], 0.010), tube([V(12.05, 0.42, -0.12), V(11.5, 0.52, -0.12), V(11.1, 0.56, -0.08)], 0.010), tube([V(11.4, 1.02, 0), V(11.9, 0.95, 0), V(12.08, 0.66, 0)], 0.06, { rs: 12 }));
  U.push(cyl(0.065, 0.065, 0.05, 'x', 11.24, 0.10, -0.45, 20), cyl(0.05, 0.05, 0.05, 'x', 11.24, 0.10, 0.45, 20));
  SIDES.forEach(side => {
    L.push(tube([V(11.0, 0.64, 0.12 * side), V(10.5, 0.82, 0.20 * side), V(4.3, 0.82, 0.20 * side)], 0.028, { dens: 2 }));
    [5.3, 6.7, 8.1, 9.5].forEach(x => L.push(tube([V(x, 0.82, 0.20 * side), V(x, 0.76, 0.42 * side), V(x, 0.62, 0.60 * side)], 0.014)));
    L.push(tube([V(11.5, -0.05, 0.12 * side), V(11.1, -0.50, 0.40 * side), V(10.6, -0.62, 0.70 * side), V(4.4, -0.62, 0.70 * side)], 0.020, { dens: 2 }));
  });
  L.push(tube([V(4.3, 0.82, 0.20), V(3.9, 0.78, 0.26), V(3.5, 0.72, 0.30)], 0.020), tube([V(4.4, -0.62, 0.70), V(3.4, -0.62, 0.70), V(2.75, -0.30, 0.62)], 0.016));
  c.add(merge(U), mU, null, 'Vapour cycle machine, evaporator, outflow and safety valve'); c.add(merge(L), mD, null, 'Air ducts');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Water and waste', short: 'Water', cat: 'Systems', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [4.6, -0.6, -0.6],
  text: 'A small jet needs little water: a tank for the wash basin and a vacuum lavatory at the front of the cabin. The lavatory is emptied and refilled from outside through a service panel, so nobody has to carry anything through the cabin. Heaters protect lines and drains, because outside air at cruise altitude is far below freezing.',
  facts: [['Lavatory', 'vacuum type, serviced from outside'], ['Position', 'front, opposite the passenger door'], ['Freeze protection', 'heated lines and drains']],
  parts: ['Water tank', 'Waste tank', 'Lines', 'Service panel']
});
(function () {
  const yb = FB(4.7);
  c.add(merge([cyl(0.07, 0.07, 0.34, 'x', 5.15, -0.80, -0.20, 18), rbox(0.30, 0.13, 0.28, 0.03, 4.72, -0.80, -0.20), box(0.14, 0.008, 0.12, 4.72, yb + 0.012, -0.12)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Water tank, waste tank, service panel');
  c.add(merge([tube([V(4.98, -0.78, -0.20), V(4.86, -0.72, -0.45), V(4.80, -0.30, -0.70), V(4.80, 0.05, -0.68)], 0.008), tube([V(4.55, -0.35, -0.55), V(4.55, -0.62, -0.50), V(4.66, -0.76, -0.24)], 0.016)]), flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 }), null, 'Water and waste lines');
})();
c = comp({
  id: 'sauerstoff', name: 'Oxygen', cat: 'Systems', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [5.4, 0.8, -0.4],
  text: 'If cabin pressure is lost, the pilots put on quick-donning masks with one hand. The passenger masks drop from the ceiling when the cabin altitude climbs to about 12,850 ft. An emergency descent mode of the autopilot can take the aircraft down on its own if the crew does not react. At 45,000 ft the time of useful consciousness is only a few seconds, so the masks come first, before any checklist.',
  facts: [['Cockpit', 'quick-donning masks from a high-pressure cylinder'], ['Passenger masks', 'drop automatically at approx. 12,850 ft cabin altitude'], ['Emergency descent', 'automatic mode of the autopilot']],
  parts: ['Oxygen cylinder', 'Line to the masks', 'Passenger mask boxes']
});
(function () {
  c.add(merge([cyl(0.075, 0.075, 0.36, 'x', 1.55, 0.02, -0.12, 18), sph(0.075, 1.73, 0.02, -0.12), sph(0.075, 1.37, 0.02, -0.12)]), c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), null, 'Oxygen cylinder');
  c.add(merge([tube([V(1.75, 0.02, -0.12), V(2.3, -0.28, -0.52), V(3.2, -0.32, -0.74), V(3.7, 0.3, -0.80), V(4.1, 0.78, -0.36), V(9.6, 0.80, -0.32)], 0.006, { dens: 3 }), tube([V(3.2, -0.32, -0.74), V(3.4, -0.10, -0.78)], 0.006)]), flowMat(c, 0x9be86f, 'oxy'), null, 'Oxygen lines');
  c.add(merge([].concat(...[5.75, 6.9, 7.75, 8.9].map(x => SIDES.map(s => box(0.14, 0.03, 0.12, x, 0.77, 0.34 * s))))), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Passenger mask boxes');
})();
c = comp({
  id: 'brandschutz', name: 'Fire protection', short: 'Fire protection', cat: 'Systems', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [12.4, 0.3, 0.3],
  text: 'Two detection loops surround each engine. When one overheats, a red light, a message and a voice warning alert the crew. Pressing ENG ISOL closes the fuel and bleed valves of that engine and switches its generator off; FIRE XTING then discharges the extinguisher into the nacelle. The baggage area belongs to the cabin and has a smoke detector; a fire there is fought by hand with a portable extinguisher.',
  facts: [['Detection', '2 loops per engine'], ['Controls', 'ENG ISOL, then FIRE XTING'], ['Baggage area', 'smoke detector, portable extinguisher']],
  parts: ['Extinguisher bottles', 'Extinguishing lines', 'Fire detection loops', 'Smoke detector']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => {
    B.push(sph(0.065, 12.42, 0.12, 0.18 * side)); L.push(tube([V(12.42, 0.12, 0.18 * side)].concat(viaPylon(side, 0.5).reverse(), [engP(1.35, 0.12, -0.31, side), engP(1.25, 0.27, -0.05, side)]), 0.007));
    [1.15, 1.75].forEach(x => { const g = new T.TorusGeometry(0.29, 0.005, 6, 48); g.rotateY(PI / 2); g.translate(XO(XE + x), YE, ZE * side); L.push(g); });
  });
  B.push(cyl(0.04, 0.04, 0.02, 'y', 10.4, 0.84, 0, 16));
  c.add(merge(B), mR, null, 'Extinguisher bottles, smoke detector'); c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Extinguishing lines and detection loops');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensors and antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '34', color: 0x6c7a88, clip: true, anchor: [6.0, 1.15, 0.05],
  text: 'The weather radar sweeps inside the radome. Pitot-static probes on both sides of the nose measure total and static pressure for the air data computers and the standby instrument. The angle-of-attack vanes feed the stall protection: first the stick shaker, then the stick pusher. Two ice detectors watch for ice on their own. The antennas on top and below serve radio, transponder, TCAS, distance measuring, satellite navigation and the radio altimeter.',
  facts: [['Air data', 'pitot-static probes on both sides'], ['Stall protection', '2 vanes: shaker, pusher'], ['Navigation', 'GPS with SBAS, VOR/ILS, DME, inertial reference'], ['Warnings', 'TCAS II, terrain warning (TAWS)']],
  parts: ['Weather radar', 'Pitot-static probes', 'Angle-of-attack vanes', 'Ice detectors', 'VHF', 'ATC and TCAS', 'DME', 'GPS', 'Radio altimeter']
});
const PROBES = [[2.32, -0.30, 1], [2.32, -0.30, -1]], VANES = [[2.32, -0.09, 1], [2.32, -0.09, -1]];
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  RADAR.position.set(0.60, -0.55, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.60, 0.55, 0); RADAR.add(ri);
  c.add(merge([cyl(0.15, 0.15, 0.02, 'x', 0.50, -0.55, 0, 32), box(0.10, 0.04, 0.04, 0.56, -0.55, 0)]), mA, ri, 'Weather radar antenna');
  c.add(box(0.08, 0.16, 0.18, 0.66, -0.52, 0), mA, null, 'Radar transceiver');
  const blade = (xx, t, h, len, thick, sw) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * (sw || 0.95), h); s.lineTo(len * ((sw || 0.95) - 0.4), h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.018, bevelEnabled: false }); g.translate(-len / 2, -0.015, -(thick || 0.018) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A2 = [];
  [[XO(7.17), top, 0.075, 0.09, 0.012, 1.3], [XO(7.72), top, 0.31, 0.27, 0.022, 1.75], [3.86, bot, 0.31, 0.22, 0.02, 2.3], [4.15, bot, 0.06, 0.12], [11.05, bot, 0.06, 0.12], [11.55, bot, 0.16, 0.18, 0.018, 1.2]].forEach(a => A2.push(blade(a[0], a[1], a[2], a[3], a[4], a[5])));
  c.add(merge(A2), mW, null, 'Antennas (VHF, ATC, TCAS, DME)');
  c.add(merge([sph(0.10, XO(3.99), RF, 0, 1.7, 0.32, 0.9), sph(0.055, XO(4.95), RF, 0, 1.3, 0.45, 1), sph(0.055, XO(5.34), RF, 0, 1.3, 0.45, 1), sph(0.06, XO(6.12), RF, 0, 1.4, 0.4, 1), sph(0.075, XO(8.42), RF, 0, 1.6, 0.4, 0.8), box(0.12, 0.012, 0.09, 12.2, FB(12.2) - 0.003, 0.12), box(0.12, 0.012, 0.09, 12.2, FB(12.2) - 0.003, -0.12)]), mW, null, 'GPS antennas, ELT and radio altimeter antennas');
  const P = [];
  PROBES.forEach(q => {
    const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), n = fnorm(q[0], t), e = b.clone().addScaledVector(n, 0.075);
    P.push(rod(b, b.clone().addScaledVector(n, 0.004), 0.040, 20), rod(b.clone().add(V(0.02, 0, 0)), e, 0.011, 8), cyl(0.0075, 0.0095, 0.17, 'x', e.x - 0.075, e.y, e.z, 10));
  });
  VANES.forEach(q => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0.001), n = fnorm(q[0], t); P.push(rod(b, b.clone().addScaledVector(n, 0.006), 0.034, 22), rod(b, b.clone().addScaledVector(n, 0.035), 0.006, 8), box(0.075, 0.020, 0.008, b.x + 0.032, b.y + n.y * 0.035, b.z + n.z * 0.035)); });
  SIDES.forEach(s => { const t = tOf(2.82, -0.45, s), b = fv3(2.82, t, 0), n = fnorm(2.82, t); P.push(rod(b, b.clone().addScaledVector(n, 0.055), 0.010, 8), rod(b, b.clone().addScaledVector(n, 0.004), 0.026, 18)); });
  c.add(merge(P), mP, null, 'Pitot-static probes, angle-of-attack vanes, ice detectors');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xff5a5a, label: false, anchor: [9.6, 0.05, 8.3],
  text: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights at the wingtips and red beacons on top and bottom make the aircraft visible. Landing and taxi lights shine forward from the wing roots and the gear, logo lights illuminate the fin, and an inspection light lets the crew check the wing leading edge for ice at night.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Strobe', 'white, wingtips'], ['Beacon', '2, red, top and bottom'], ['Landing and taxi lights', '2 landing, 4 taxi'], ['Wing ice light', 'on the leading edge']],
  parts: ['Navigation lights', 'Strobes', 'Beacons', 'Landing lights', 'Taxi lights', 'Logo lights', 'Wing ice light']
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
    /* kleine Linsen statt Kugeln: Landescheinwerfer 11 cm, Warnblinker als flache Kuppel, Positions- und Blitzlichter 4 cm */
    const r = kind === 'land' ? 0.034 : kind === 'taxi' ? 0.024 : kind === 'beacon' ? 0.030 : 0.014;
    c.add(kind === 'beacon' ? sph(r, p.x, p.y, p.z, 1.7, 0.9, 1, 14, 10) : sph(r, p.x, p.y, p.z, 1.5, 1, 1, 12, 8), m, null, nm);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.set(XT(p.x), p.y, p.z); sp.scale.setScalar(size); sp.raycast = () => {}; sp.visible = false; c.g.add(sp);
    LIGHTS.push({ m, sp, kind, col, size });
  };
  SIDES.forEach(side => {
    const tip = V(XO(SD.le(0.35) + 0.03), WL(0.35)[1] + 0.012, (WL(0.35)[0] + 0.012) * side);
    add(tip, side > 0 ? 0xff2a2a : 0x2aff6a, 'nav', 1.3, side > 0 ? 'Red navigation light' : 'Green navigation light');
    add(tip.clone().add(V(0.10, 0.004, 0.02 * side)), 0xffffff, 'strobe', 3.4, 'Strobe');
    add(sideV(fv(W, 1.50, 0.004, 0), side), 0xfff3d6, 'land', 2.6, 'Landing light');
    add(sideV(fv(W, 1.62, 0.004, 0), side), 0xfff3d6, 'taxi', 1.5, 'Taxi light');
    add(sideV(fv(HT, 0.9, 0.35, -1.0), side), 0xfff3d6, 'logo', 1.1, 'Logo light');
  });
  add(V(6.55, 0.02, halfW(6.55, 0.02) + 0.004), 0xfff3d6, 'scan', 0.9, 'Wing ice light');
  add(V(FLO + 0.045, sec(FLO).yc, 0), 0xffffff, 'nav', 1.1, 'White tail light');
  add(V(XO(9.45), RF + 0.012, 0), 0xff2a1a, 'beacon', 1.8, 'Upper beacon');
  add(V(9.6, bfPt(9.6, -PI / 2)[1] - 0.006, 0), 0xff2a1a, 'beacon', 1.8, 'Lower beacon');
})();
/* ====================== EISSCHUTZ (ATA 30) ======================
   Beheizte Flügelnase mit Zapfluft, Einlauflippen der Triebwerke, Gummimatten (Boots) am Höhenleitwerk,
   elektrisch beheizte Frontscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Ice protection', short: 'Ice protection', cat: 'Systems', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [8.0, -0.6, 4.6],
  text: 'Three methods work side by side. Hot bleed air keeps the wing leading edges and the inlet lips of both engines free of ice: this is anti-icing, ice does not form at all. The stabiliser has rubber boots that are inflated in short pulses and break off the ice that has already formed: this is de-icing. Windshields and probes are heated electrically. Two ice detectors switch the protection on automatically. The fin has no protection.',
  facts: [['Wing', 'bleed air (anti-icing)'], ['Engines', 'bleed air, inlet lips'], ['Stabiliser', 'pneumatic boots (de-icing)'], ['Fin', 'none'], ['Windshield and probes', 'electric'], ['Detection', '2 ice detectors, automatic']],
  parts: ['Piccolo tubes', 'Heated wing leading edge', 'Inlet lips', 'Tail boots', 'Windshield heating', 'Probe heating']
});
const ICE = { wing: [], eng: [], heat: [], boots: [] };
(function () {
  const glow = (col, op) => { const m = c.m(col, { metal: 0.1, rough: 0.45, op, glow: 0xff2aa0, gi: 0 }); m.userData.noHi = false; return m; };
  /* 1 Flügel: feste Nase, dahinter das gelochte Piccolo-Rohr */
  const mN = glow(0xff8fd8, 0.42), mP = flowMat(c, 0xff70d0, 'wai', { metal: 0.5, rough: 0.35 }), L = [];
  ICE.wing.push(mN);
  c.add(both(foilGeo(W, stepsBy(SB + 0.05, TIP - 0.05, 0.5), 0, 0.055, { sc: 1.06, nF: 6, caps: false })), mN, null, 'Heated wing leading edge');
  SIDES.forEach(side => L.push(tube(stepsBy(SB + 0.05, TIP - 0.1, 0.5).map(s => onW(s, 0.05, 0, side)), 0.014)));
  /* Gummimatten am Höhenleitwerk: blähen sich in Pulsen (heller = aufgeblasen) */
  const mBt = glow(0xffb35a, 0.5); mBt.emissive = lin(0xff8a20); ICE.boots.push(mBt);
  c.add(both(foilGeo(HT, stepsBy(0.22, HTIP - 0.05, 0.5), 0, 0.075, { sc: 1.09, nF: 7, caps: false })), mBt, null, 'Tail boots');
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(0.312, 0.018, 10, 60); g.rotateY(PI / 2); g.translate(XO(XE + 0.03), YE, ZE * side);
    c.add(g, mE, null, 'Engine intake lip ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(1.35, 0.25, 0, side), engP(1.25, 0.415, 0, side), engP(0.7, 0.40, 0, side), engP(0.2, 0.345, 0, side), engP(0.04, 0.312, 0, side)], 0.012));
  });
  c.add(merge(L), mP, null, 'Piccolo tubes and anti-ice ducts');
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
  PROBES.forEach(q => {
    const t = tOf(q[0], q[1], q[2]), e = fv3(q[0], t, 0).addScaledVector(fnorm(q[0], t), 0.075);
    S.push(cyl(0.015, 0.015, 0.19, 'x', e.x - 0.075, e.y, e.z, 10));
  });
  VANES.forEach(q => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0.035); S.push(box(0.09, 0.03, 0.016, b.x + 0.032, b.y, b.z)); });
  c.add(merge(S), mS, null, 'Probe heating (pitot-static probes, angle-of-attack vanes)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Geräteschränke in der Nase vor dem Cockpit und im hinteren Geräteraum. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionics units and flight recorder', short: 'Avionics', cat: 'Avionics and lights', ata: '22 23 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [1.7, 0.1, 0.3],
  text: 'The electronics sit in the nose ahead of the cockpit and in the rear equipment bay. The Pilatus ACE cockpit is built on the Honeywell Primus Epic 2.0: a few powerful cabinets run many functions, from the autopilot to the displays. The utility management system watches and controls the gear, flaps, fuel, ice protection and air. Each important function exists twice. Voice and data recording share one unit at the rear, where it is most likely to survive an accident.',
  facts: [['System', 'Pilatus ACE, Honeywell Primus Epic 2.0'], ['Autopilot', 'dual channel, with autothrottle'], ['Attitude and heading', 'inertial reference system and AHRS'], ['Navigation', '2 FMS, GPS with SBAS, VOR/ILS, DME'], ['Recorder', 'voice and flight data combined']],
  parts: ['Avionics cabinets', 'Inertial reference', 'VOR/ILS', 'DME', 'Transponder', 'Radio altimeter', 'Stall protection computers', 'Utility management system', 'Recorder']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fc', 'Avionics cabinet 1 · autopilot channel A'], ['fg', 'Display computer 1'], ['nav', 'FMS 1'], ['ind', 'Air data computer 1'], ['nav', 'VOR/ILS 1 · receiver'], ['com', 'VHF 1 · voice radio']],
    2: [['ind', 'Inertial reference system'], ['nav', 'DME · distance measuring'], ['nav', 'Transponder 1'], ['nav', 'Radio altimeter'], ['sys', 'Stall protection computer 1 (shaker and pusher)'], ['com', 'Audio unit']],
    3: [['sys', 'Utility management system, channel A'], ['sys', 'Landing gear control unit'], ['sys', 'Flap control unit'], ['sys', 'Spoiler control unit'], ['sys', 'Brake and anti-skid control unit'], ['sys', 'Fuel control unit']],
    '-1': [['fc', 'Avionics cabinet 2 · autopilot channel B'], ['fg', 'Display computer 2'], ['nav', 'FMS 2'], ['ind', 'Air data computer 2'], ['nav', 'VOR/ILS 2 · receiver'], ['com', 'VHF 2 · voice radio']],
    '-2': [['ind', 'Attitude and heading system (AHRS)'], ['nav', 'GPS receiver with SBAS'], ['nav', 'Transponder 2'], ['nav', 'TCAS II computer'], ['sys', 'Stall protection computer 2 (shaker and pusher)'], ['nav', 'TAWS · terrain warning']],
    '-3': [['sys', 'Utility management system, channel B'], ['sys', 'Generator control unit left'], ['sys', 'Generator control unit right'], ['sys', 'Ice protection controller'], ['sys', 'Cabin pressure controller'], ['sys', 'Air conditioning controller']]
  };
  const XR = [RACKX[0], RACKX[1], 11.62], RK = [];
  Object.keys(R).forEach(key => {
    const k = +key, side = k > 0 ? 1 : -1, n = Math.abs(k), x0 = XR[n - 1], zf = n === 3 ? 0.62 : 0.34, y0 = n === 3 ? 0.30 : -0.02;
    RK.push(rbox(0.38, 0.30, 0.12, 0.01, x0, y0 - 0.075, side * (zf - 0.08)));
    R[key].forEach((u, j) => {
      const col = j % 3, row = Math.floor(j / 3), x = x0 + (col - 1) * 0.122, y = y0 - row * 0.145;
      c.add(rbox(0.108, 0.13, 0.05, 0.006, x, y, side * zf), G[u[0]], null, u[1]);
    });
  });
  c.add(merge(RK), c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), null, 'Equipment racks');
  /* kombinierter Schreiber im hinteren Geräteraum, Notsender oben im Heck */
  c.add(rbox(0.26, 0.12, 0.13, 0.015, 13.55, 0.0, 0.10), c.m(0xff6a00, { metal: 0.2, rough: 0.5 }), null, 'CVFDR · combined voice and flight data recorder');
  c.add(rbox(0.18, 0.08, 0.10, 0.015, 13.4, 0.62, 0), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · emergency locator transmitter');
})();
WARP.on = false;                          // Bauraster zu Ende: ab hier nur noch wirkliche Stationen
/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für den PC-24, gerundet;
   Ausstattung und Zahlen unterscheiden sich je nach Baujahr. Quellen: siehe README. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Air conditioning and pressurisation', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone'],
    view: { dir: [0.35, 0.42, 0.84], t: [10.8, 0.2, 0], span: 7 }, act: ['ext', 'qpm', 'eng'],
    kurz: 'Cooling and pressurisation are separate jobs here. An electric vapour cycle machine cools the air like a refrigerator, also on the ground without engines. Bleed air from the engines warms the cabin and builds up the pressure.',
    ablauf: [
      'Bleed air flows into the cabin all the time. The outflow valve in the aft pressure bulkhead lets it out in a throttled way; that is how pressure builds up.',
      'A pressure controller moves the valve on its own. The crew only enters the landing elevation, or the flight management system does it.',
      'For cooling, a compressor squeezes the refrigerant until it is hot. In the condenser it gives its heat to the outside air and turns liquid.',
      'After the expansion valve the refrigerant is cold and evaporates in the evaporator. The cabin air blown through it gives off its heat and its moisture.',
      'Five electric heaters fine-tune the temperature, one for the cockpit and four for the cabin.'
    ],
    cockpit: 'Temperature for cockpit and cabin is set on the touchscreen or the display page. The lower multifunction display shows cabin altitude and differential pressure; a guarded DUMP switch opens the outflow valve in an emergency.',
    pruef: [
      'Maximum differential pressure 8.78 psi: at FL 450 the cabin is at 8,000 ft. A relief valve opens at 9.07 psi. A CABIN ALTITUDE warning comes from about 9,500 ft.',
      'Safety valves also let air in when the pressure outside is higher (negative differential).',
      'Airliners usually cool with an air cycle machine (bleed air, compressor, turbine). A vapour cycle machine uses a refrigerant and needs electricity instead of bleed air.',
      'Time of useful consciousness: FL 250 approx. 3–5 min, FL 350 approx. 30–60 s, FL 430 and above approx. 9–12 s; shorter in a rapid decompression.',
      'If inflow and outflow are equal, the cabin altitude stays constant. Opening the outflow valve makes the cabin climb.'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot and autothrottle', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'Autopilot, flight director and autothrottle relieve a pilot who may be alone. They follow the route, climb and descend to selected altitudes, and hold the speed. If the cabin loses pressure and nobody reacts, an emergency descent mode brings the aircraft down on its own.',
    ablauf: [
      'On the guidance panel below the windshield the pilot selects heading, altitude, speed and the navigation source.',
      'Two channels calculate the commands and check each other.',
      'The flight director shows the command on the primary flight display (PFD). The autopilot follows the same command.',
      'Electric servos move the control cables, so the control wheels move visibly. A mechanical clutch lets the pilot overpower them.',
      'The autothrottle moves the thrust levers and holds the selected speed. In the model: choose approach and look at the PFD from the pilot\'s seat.'
    ],
    cockpit: 'Guidance panel with FD, AT, SPD, APR, HDG, NAV, AP, YD, ALT, VS and VNAV. Disconnect button on each control wheel. The active modes stand at the top of the PFD.',
    pruef: [
      'The inner control loop stabilises attitude, the outer loop guides onto heading, altitude or beam.',
      'Fail-passive: a failure disconnects the autopilot without a large deviation. Fail-operational: the landing is completed automatically even after a failure.',
      'The yaw damper moves the rudder against Dutch roll. Here it must work above FL 300.',
      'The bank is limited to about 27°, above FL 250 to about 17°, because the buffet margin shrinks at altitude.',
      'Check the mode display, not the button: the button shows what you asked for, the display what the system does.'
    ] },
  { id: 'funk', ata: '23', name: 'Radio and communication', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.42, 0.62, 0.66], t: [6.0, 0.2, 0], span: 11 }, act: [],
    kurz: 'Two VHF radios for voice, a data link for clearances and weather, HF and satellite phone as options. The blade antennas stand on top and below the fuselage.',
    ablauf: [
      'The pilot enters frequencies on the touchscreen or lets the flight management system propose them from the database.',
      'On the audio panel each pilot selects which radio to hear and on which one to transmit.',
      'VHF reaches line of sight: the higher the aircraft, the farther.',
      'With CPDLC, controllers and pilots exchange written messages through a data link.',
      'The recorder at the tail stores the last two hours of cockpit sound together with the flight data.'
    ],
    cockpit: 'Frequencies stand at the edge of the PFD. Audio panels in the instrument panel, push-to-talk switch on each control wheel.',
    pruef: [
      'VHF 118–137 MHz, channel spacing 8.33 kHz or 25 kHz; range approx. 1.23 · (√h₁ + √h₂) NM with h in ft.',
      'HF 2–30 MHz, sky wave; higher frequencies by day, lower at night.',
      'Transponder mode A (identity), C (altitude), S (selective, with data exchange). Codes 7500 hijack, 7600 radio failure, 7700 emergency.',
      'Emergency locator transmitter (ELT) on 121.5 and 406 MHz.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Electrical power', col: 0xb48cff, comps: ['elektrik'], ctx: ['triebwerk', 'pylone'],
    view: { dir: [-0.66, 0.36, 0.66], t: [7.2, -0.1, 0], span: 13.5 }, act: ['ext', 'qpm', 'eng', 'genf'],
    kurz: 'The whole aircraft runs on 28 V direct current. A starter-generator on each engine starts the engine first and then makes electricity. Two batteries carry the essential systems for about an hour if both generators fail.',
    ablauf: [
      'On the ground, electricity comes from an external unit at the receptacle on the right rear, or from the right engine in Quiet Power Mode.',
      'For the engine start the battery turns the starter-generator as a motor. After the start the same machine works as a generator.',
      'The left generator feeds the left bus, the right one the right bus. If one fails, the cross tie connects both buses to the other generator.',
      'Four distribution units switch the loads. Their 41 electronic circuit breakers appear on the screen; the pilot does not have to search for them behind the seat.',
      'If both generators fail, only the essential bus stays alive, on the batteries. In the model: press "Fail both generators" and look at the lower display.'
    ],
    cockpit: 'Overhead panel: BAT 1, BAT 2, EXT PWR, GEN 1, GEN 2 and the bus switches. The lower multifunction display shows generators, buses and batteries as a diagram.',
    pruef: [
      'Small jets use 28 V DC, airliners mostly 115 V / 400 Hz AC, because at high power AC needs lighter cables and machines.',
      'Load shedding: after a generator failure unimportant users such as cabin heating are switched off automatically.',
      'Generators in parallel must share the load equally; a control unit regulates voltage and protects against reverse current.',
      'Battery capacity in Ah: 40 Ah give 40 A for one hour in theory, in practice less at high current and in the cold.',
      'Nickel-cadmium and lithium batteries can go into thermal runaway: temperature is monitored.'
    ] },
  { id: 'kabine', ata: '25', name: 'Cabin and emergency equipment', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren', 'fracht'], cut: 'oben', view: 'cabtop', act: ['door'],
    kurz: 'The cabin has a flat floor and quick-change seats. Six to eight people fly in executive seats, ten in the commuter layout. The aft wall can be moved to trade cabin for baggage space.',
    ablauf: [
      'Passengers enter at the front left over the stairs built into the door.',
      'At the front stand the galley and the lavatory. The first four seats face each other as a club, with fold-out tables between them.',
      'During take-off and landing the tables are stowed and the seat backs upright, so that the way to the exits is clear.',
      'Emergency exits: the passenger door and one exit over each wing. The cargo door does not count as an emergency exit.',
      'As an ambulance aircraft it carries up to three stretchers, loaded level through the cargo door.'
    ],
    cockpit: 'Switches for the seat belt signs and the emergency lights on the overhead panel. Without a cabin crew the pilot gives the safety briefing.',
    pruef: [
      'A cabin crew member is required from 20 passenger seats upwards (one per 50 seats). The PC-24 needs none.',
      'Type IV exits are the smallest emergency exits: at least 48 × 66 cm, over the wing.',
      'The PC-24 is certified as a commuter aircraft under CS-23, not under CS-25 like airliners.',
      'Portable extinguisher, first-aid kit, torch and crash axe belong to the equipment, over water also life jackets.'
    ] },
  { id: 'feuer', ata: '26', name: 'Fire protection', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'fracht'],
    view: { dir: [0.45, 0.42, 0.78], t: [12.2, 0.3, 0.2], span: 6.5 }, flow: ['fire'], act: [],
    kurz: 'Detection loops around each engine report fire or overheat. The pilot isolates the engine with one button and discharges the extinguisher with the next. The baggage area has a smoke detector.',
    ablauf: [
      'Two detection loops per engine measure the temperature along their whole length. Together they confirm a fire and avoid false alarms.',
      'Warning: a red message, MASTER WARNING, a voice and a light in the button of the affected engine.',
      'The crew sets the thrust lever to idle and presses ENG ISOL: fuel and bleed valves close and the generator goes off line.',
      'FIRE XTING discharges the bottle into the nacelle. The agent interrupts the chemical reaction of the fire.',
      'Smoke in the baggage area is fought by hand with the portable extinguisher, because the area can be reached from the cabin.'
    ],
    cockpit: 'L and R ENG ISOL, each with FIRE XTING, beside the flight guidance panel at eye level. Test button for the loops on the overhead panel.',
    pruef: [
      'Fire classes: A solids, B liquids, C gases, D metals. Water only for class A, halon for A, B and C.',
      'Detection loops: with a eutectic salt the resistance drops with heat, with gas the pressure rises. Smoke detectors are optical or ionising.',
      'An engine is only shut down after checking which one is affected: confirm, then act.',
      'Brake fire: the fire brigade approaches from the front or rear, not from the side, because rims can burst.'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flight controls', col: 0x4d7dff, comps: ['seile', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk'], ctx: ['cockpit'],
    view: { dir: [0.46, 0.60, 0.66], t: [9.8, 0.2, 0], span: 17 }, act: ['ctl', 'flaps', 'gs'],
    kurz: 'Muscle power moves the ailerons, elevators and rudder through cables and rods. Electric motors drive flaps, spoilers and trim. Without hydraulics and even without electricity the aircraft can still be steered.',
    ablauf: [
      'Turning the control wheel pulls a cable; bell cranks and rods pass the movement to the aileron. Balance tabs move the opposite way and lighten the force.',
      'From about half wheel travel the multifunction spoilers on the inner wing of the turn help to roll.',
      'The elevators hang on the stabiliser at the top of the fin. For trimming, an electric jackscrew tilts the whole stabiliser between +10° and −5°.',
      'The rudder travel is limited: 20° with flaps in, up to 28° with flaps out. The yaw damper adds small corrections.',
      'Double-slotted Fowler flaps go to 8, 15 or 33°. A second supply (FLAP EMER PWR) moves them if the normal one fails.',
      'After touchdown the inner ground spoilers rise to 50° and the outer ones to 35°: lift disappears and the weight sits on the wheels.'
    ],
    cockpit: 'Control wheels with trim switches; flap lever 0, 8, 15, 33 and speed brake lever on the pedestal; alternate stabiliser trim switch. The lower display shows flaps and trim.',
    pruef: [
      'Reversible controls: the air loads reach the control wheel, so no artificial feel is needed. Irreversible (hydraulic) controls need it.',
      'A balance tab moves opposite to the surface and reduces force; an anti-balance tab moves the same way and increases it.',
      'Runaway trim: hold the column, press the disconnect button, switch the trim off, then use the alternate trim.',
      'Roll spoilers cause little adverse yaw: they add drag on the inside of the turn, while a down-going aileron adds drag on the outside.',
      'Asymmetric flaps cause roll. The system compares both sides and stops the motor.'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Fuel system', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone'], view: { dir: [-0.45, 0.68, 0.58], t: [9.0, 0, 0], span: 17 }, act: ['eng'],
    kurz: 'Both wings are tanks, 3,369 litres in total. Each side feeds its own engine through a collector tank. The system balances small differences by itself.',
    ablauf: [
      'Refuelling: one pressure connection at the right wing root fills both sides, or a filler cap on each wing is used.',
      'Fuel flows downhill along the wing to the collector next to the root. Flap valves stop it from flowing back out in a turn.',
      'For the start an electric boost pump delivers pressure. Then a jet pump takes over, driven by fuel that the engine pump sends back.',
      'From a difference of about 220 lb the system transfers fuel on its own until the wings are level again.',
      'If one engine stops, crossfeed lets the running engine use the fuel of both wings.'
    ],
    cockpit: 'PUMP L, CROSSFEED and PUMP R on the overhead panel, normally in AUTO. Quantity per side and total on the lower multifunction display, warnings in the message list.',
    pruef: [
      'A jet pump has no moving parts: a fast jet pulls fuel along (Venturi principle).',
      'Fuel in the wing relieves the wing root in bending. That is why the maximum zero fuel mass exists.',
      'Maximum imbalance here 330 lb: more would need permanent aileron.',
      'Jet A-1 freezes at −47 °C, Jet A at −40 °C. Warm return fuel helps, otherwise descend or fly faster.',
      'After a leak do not open the crossfeed: the good side would drain through the leak.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulics', col: 0x3fbf5f, comps: ['hyd'], ctx: ['hauptfahrwerk', 'elektrik'],
    view: { dir: [-0.55, 0.42, 0.72], t: [7.9, -1.2, 0], span: 5 }, act: ['ph_roll', 'ph_park'],
    kurz: 'The PC-24 shows how little hydraulics an aircraft needs. Only the wheel brakes work with fluid. Gear, flaps and spoilers are moved by electric motors.',
    ablauf: [
      'An electric motor drives the pump in the power pack in front of the main gear bay.',
      'The pump charges the accumulators to about 3,100 psi and stops. When the pressure drops to about 2,700 psi, it starts again.',
      'In the accumulator nitrogen is compressed behind a piston. It keeps the pressure ready even when the pump stands still.',
      'The brake control unit sends pressure to each wheel, as much as the pedal asks for and the anti-skid allows.',
      'The parking and emergency brake has its own accumulator and its own path. In the model: choose "Roll-out" and watch the pressure fall and the pump start.'
    ],
    cockpit: 'Brake pressure on the lower multifunction display, handle PARK / EMERGENCY BRAKE at the rear of the pedestal.',
    pruef: [
      'Pascal\'s law: pressure acts equally in all directions; force = pressure × area.',
      'Accumulator: stores pressure, dampens shocks and covers sudden demand. It is pre-charged with nitrogen, never with oxygen.',
      'Hydraulic fluid is practically incompressible. Air in the line makes the pedal spongy.',
      'More-electric aircraft: fewer pipes and leaks, simple fault finding, but higher demand for electrical power.',
      'Airliners have two or three hydraulic systems at 3,000 or 5,000 psi, because their controls cannot be moved by hand.'
    ] },
  { id: 'eis', ata: '30', name: 'Ice and rain protection', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.70, 0.46, 0.54], t: [9.4, 0.3, 1.2], span: 15 }, act: ['eng', 'ai'],
    kurz: 'Hot air for the wing and the engine inlets, rubber boots for the tail, electricity for windshields and probes: three methods on one aircraft. Two detectors switch them on automatically.',
    ablauf: [
      'Two ice detectors on the nose sense ice growing on a vibrating probe and start the protection.',
      'Bleed air streams through a perforated pipe (piccolo tube) against the inside of the wing leading edge and leaves at the bottom.',
      'The inlet lips of both engines get hot air of their own, so that no ice breaks off and flies into the fan.',
      'At the stabiliser rubber boots are inflated in turn for a few seconds and break the ice off.',
      'Windshields and probes are heated electrically. The windshield has no wipers: a coating and the airflow clear the rain.'
    ],
    cockpit: 'ICE PROTECTION on the overhead panel: AUTO, WING, ENG, TAIL, WSHLD, PROBES. The lower display shows ON for each heated area.',
    pruef: [
      'Anti-icing prevents ice, de-icing removes ice that is already there. Hot air on the wing is anti-icing, boots are de-icing.',
      'Bleed air for heating costs thrust: take-off and climb performance is lower with ice protection on.',
      'Tailplane stall: ice on the stabiliser can cause a sudden nose-down pitch when the flaps go down. Raise the flaps again and pull.',
      'Clear ice forms from large drops near 0 °C, rime ice from small drops in colder air.',
      'Clean aircraft concept: no take-off with frost, ice or snow on wings and tail. A wing without slats is particularly sensitive.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Displays, warnings, recorders', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Four 12-inch screens in a T: one primary flight display per pilot, two multifunction displays in the middle. If a screen fails, another one takes over its picture. A separate standby instrument has its own sensors and battery supply.',
    ablauf: [
      'Outside: the PFDs with attitude, speed, altitude, compass and autopilot modes, and beside them the engine gauges. The synthetic terrain picture can be shown behind them.',
      'In the middle at the top: flight plan and map with route, traffic, weather and terrain.',
      'In the middle at the bottom: messages of the crew alerting system (CAS) and the diagrams of the aircraft systems.',
      'Messages are sorted by urgency: red warning, amber caution, then advisories and status.',
      'Before take-off the system checks flaps, spoilers and trim. A wrong position gives a NO TAKEOFF message.'
    ],
    cockpit: 'MASTER WARNING and MASTER CAUTION in front of each pilot; pressing them silences the tone and re-arms the system. A cursor device on the pedestal moves the pointer.',
    pruef: [
      'Colours: red = act immediately, amber = be aware and act soon, green = normal, cyan = selected, magenta = guidance.',
      'The standby instrument shows attitude, speed and altitude independently of the main system.',
      'One unit records voice and flight data. It is orange, at the tail, and carries an underwater locator beacon (37.5 kHz).',
      'Terrain warning (TAWS) uses GPS position and a terrain database and looks ahead.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Landing gear and brakes', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd'],
    view: { dir: [-0.62, 0.02, 0.78], t: [5.6, -1.2, 0], span: 10.5 }, act: ['gear'],
    kurz: 'A gear for grass, gravel and snow: twin wheels with low tyre pressure and long, soft trailing links. Three electric motors retract and extend it, one for each leg.',
    ablauf: [
      'The wheels hang on a lever behind the leg (trailing link). On touchdown the lever swings up and presses the shock absorber together softly.',
      'Oil flows through a small hole in the shock absorber and turns the energy into heat; nitrogen acts as the spring.',
      'For retraction electric actuators pull the main legs inwards into the wing and the nose leg forwards into the nose.',
      'If the electrical extension fails, a handle releases the uplocks. The gear falls by gravity and locks down.',
      'Steel discs brake with hydraulic pressure from the power pack. When a wheel turns much slower than the others, the anti-skid releases its brake.'
    ],
    cockpit: 'Landing gear handle beside the centre displays with three lights: green = down and locked, red = moving. Emergency release handle on the pedestal. Steering with the pedals up to 16°, beyond that with differential braking and a free-castoring nose wheel up to 60°.',
    pruef: [
      'V_LE 250 kt is the maximum speed with the gear down, V_LO the maximum for moving it: 250 kt to extend, 200 kt to retract.',
      'Dynamic aquaplaning from about 9 · √p kt (p in psi) when the wheel turns: at 73 psi about 77 kt. Low tyre pressure is good on grass but means earlier aquaplaning.',
      'The chined nose tyre throws water and stones sideways, away from the engine inlets.',
      'Squat switches (weight on wheels) stop the gear from being retracted on the ground and release the ground spoilers.',
      'Anti-skid does not work at walking pace and gives the best braking just below the skid limit.'
    ] },
  { id: 'licht', ata: '33', name: 'Lighting', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'All exterior lights are LEDs. They make the aircraft visible, show its direction and light up runway, taxiway and tail.',
    ablauf: [
      'Navigation lights show the direction of flight: red left, green right, white aft.',
      'Red beacons warn people on the ground that the engines are running or about to start.',
      'White strobes at the wingtips flash from entering the runway.',
      'Landing lights point along the approach path, taxi lights further down and to the sides.',
      'The wing inspection light shines on the leading edge, so the pilot can see ice at night.'
    ],
    cockpit: 'Row of switches on the overhead panel: NAV, BEACON, STROBE, LANDING, TAXI, LOGO, WING ICE.',
    pruef: [
      'Angles: red and green 110° each from straight ahead to the side, white tail light 140° aft.',
      'You see a red light on the left and a green one on the right with nothing between: an aircraft flies away from you. Red right, green left: it comes towards you.',
      'Beacon on before engine start, off after shutdown.',
      'Strobes are switched off in fog and cloud if they dazzle.'
    ] },
  { id: 'navigation', ata: '34', name: 'Air data and navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.62, 0.14, 0.77], t: [1.9, -0.25, 0], span: 5 }, act: ['radar'],
    kurz: 'Probes on the nose measure pressure and angle of attack. Satellite navigation with SBAS guides the aircraft to small aerodromes without an ILS. Weather radar, TCAS and terrain warning watch the surroundings.',
    ablauf: [
      'The probes take in total pressure at the front and static pressure through small holes at the side.',
      'Two air data computers turn that into airspeed, Mach number, altitude and vertical speed.',
      'An inertial reference system and an attitude and heading system supply attitude and heading independently of each other.',
      'Two flight management systems combine GPS, inertial data and radio aids into one position and calculate the route.',
      'The radar in the nose sends pulses in the X band; raindrops reflect them.'
    ],
    cockpit: 'Speed, altitude and vertical speed on the PFD, route and weather on the upper multifunction display, standby instrument left of the centre displays.',
    pruef: [
      'Pitot tube blocked, static open: the airspeed indicator behaves like an altimeter and shows too much in the climb.',
      'Static ports blocked: the altimeter freezes, the vertical speed shows zero, the airspeed reads too low in the climb.',
      'SBAS (EGNOS in Europe) corrects GPS and allows LPV approaches with ILS-like minima.',
      'TCAS II gives traffic advisories (TA) and resolution advisories (RA). Follow an RA at once, even against ATC.',
      'Weather radar shows water, not turbulence itself. Dry hail and clear-air turbulence hardly return an echo.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Oxygen', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine', 'cockpit'], cut: 'oben', view: { dir: [-0.15, 0.9, 0.42], t: [5.6, 0, 0], span: 9.5 }, flow: ['oxy'], act: [],
    kurz: 'At 45,000 ft only a few seconds remain after a decompression. The pilots\' masks can be put on with one hand, and the passenger masks drop on their own.',
    ablauf: [
      'A cylinder in the nose stores gaseous oxygen under high pressure. A regulator lowers it for the line.',
      'The crew masks hang beside the seats. Squeezing the grips inflates the straps, and the mask sits in under five seconds.',
      'When the cabin altitude climbs to about 12,850 ft, the boxes above the seats open. A second switch at about 14,800 ft serves as a backup.',
      'Pulling the mask down starts the flow.',
      'The emergency descent mode takes the aircraft to a breathable altitude.'
    ],
    cockpit: 'Masks beside the seats with the settings NORMAL, 100 % and EMERGENCY; oxygen pressure on the lower display.',
    pruef: [
      'Pressure demand masks are needed above about 40,000 ft: pure oxygen alone no longer gives enough partial pressure.',
      'Above FL 410 one pilot must wear the mask when the other leaves the seat; many operators ask for it earlier.',
      'Demand regulator: supplies only when breathing in. Continuous flow: simple, used for passengers.',
      'Oil and grease near oxygen under pressure can ignite by themselves.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatics (bleed air)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'klima'],
    view: { dir: [-0.35, 0.66, 0.66], t: [10.2, 0.2, 0], span: 11.5 }, act: ['qpm', 'eng', 'eng1'],
    kurz: 'Compressed air from both engines goes to the cabin, the wing leading edges, the inlets and the tail boots. One engine can supply everything.',
    ablauf: [
      'Air is taken from the compressor of each engine.',
      'A precooler and a valve bring it to a usable temperature and to about 45 to 60 psi.',
      'Ducts lead through the pylons into the rear of the fuselage, where a cross-bleed valve connects both sides.',
      'From there one branch goes to the cabin, one under the floor to the wings, a thin line up the fin to the boots.',
      'If a duct leaks, sensors along it report overheat, and the valve on that side closes.'
    ],
    cockpit: 'BLEED 1, CROSS and BLEED 2 on the overhead panel, pressure and valve positions on the display page.',
    pruef: [
      'Bleed air costs thrust and raises the turbine temperature (ITT).',
      'Airliners start their engines with compressed air. Here the starter-generator does it, so no air is needed for the start.',
      'Non-return valves stop the air of one engine from flowing into the other.',
      'Bleed leak: switch off the affected side and open the cross-bleed only if the leak is isolated.'
    ] },
  { id: 'wasser', ata: '38', name: 'Water and waste', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine', 'tueren'], cut: 'laengs', view: { dir: [-0.40, 0.36, 0.84], t: [4.8, -0.2, 0], span: 5 }, flow: ['water'], act: [],
    kurz: 'One lavatory at the front with a wash basin. The waste tank is emptied from outside.',
    ablauf: [
      'Water comes from a small heated tank under the floor.',
      'The lavatory works with vacuum: a valve opens, and air sweeps everything into the waste tank with very little water.',
      'Ground staff empty the tank through a panel under the fuselage and refill the flushing liquid.',
      'In freezing weather, water is drained if the aircraft stays outside overnight.'
    ],
    cockpit: 'Tank levels on the cabin page of the touchscreen.',
    pruef: [
      'Leaking service panels freeze in cruise. Such "blue ice" can fall off and damage an engine at the tail.',
      'Smoke detectors in lavatories are required on airliners.'
    ] },
  { id: 'qpm', ata: '49', name: 'Quiet Power Mode instead of an APU', col: 0xc9b58a, comps: ['triebwerk', 'elektrik', 'zapfluft'], ctx: ['pylone', 'klima'], view: { dir: [0.40, 0.44, -0.80], t: [11.6, 0.2, -0.4], span: 8 }, act: ['qpm', 'ext', 'eng'],
    kurz: 'The PC-24 has no auxiliary power unit. On the ground the right engine takes over that job: in Quiet Power Mode it runs slower than normal idle and supplies electricity and air for the cabin.',
    ablauf: [
      'The pilot starts the right engine and selects QUIET PWR.',
      'The engine control lowers the speed of the high-pressure shaft to about 45 % instead of 53 % at normal idle.',
      'The generator delivers up to about 250 A: enough for avionics, lights and the electric cooling.',
      'The jet blast is weak and the noise low, so passengers can board on the left side. The passenger door and cargo door are on that side too.',
      'For taxiing the pilot switches back to normal idle and starts the left engine.'
    ],
    cockpit: 'Button QUIET PWR in the ENGINES field on the overhead panel. The primary flight displays show QPM beside engine 2.',
    pruef: [
      'APU: a small gas turbine, usually in the tail, for electricity and bleed air on the ground and as a backup in flight.',
      'Without an APU the aircraft saves mass, maintenance and a fire zone, but needs a running engine or external power on the ground.',
      'Hotel mode on turboprops works similarly: a propeller brake holds the propeller while the core runs.',
      'Keep the danger areas in front of and behind a running engine clear, also in quiet mode. The beacon must be on.'
    ] },
  { id: 'tueren', ata: '52', name: 'Doors and emergency exits', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: { dir: [-0.35, 0.14, 0.93], t: [7.8, -0.2, 0], span: 11 }, act: ['door'],
    kurz: 'Two doors on the left: the passenger door with stairs at the front and the large cargo door at the rear, as standard. An emergency exit lies over each wing.',
    ablauf: [
      'The passenger door hinges at the bottom. Its inner side carries the steps, a spring softens the opening.',
      'The cargo door is 1.25 × 1.30 m. An electric motor lifts it upwards, high enough to load a pallet with a forklift.',
      'Locking pins around the edge hold the door closed; the cabin pressure presses it into its seals.',
      'Sensors on the locks report every door that is not closed. In the model the cargo door stays closed while the left engine runs, because it would open right in front of its inlet.',
      'The overwing exits are pushed inwards and thrown out. People climb onto the wing and slide off over the flaps.'
    ],
    cockpit: 'Red message DOOR OPEN when a door is open with an engine running, amber when parked.',
    pruef: [
      'A plug door is larger inside than its frame: cabin pressure closes it. Doors that open outwards need locks and a warning system.',
      'With a cargo door open the mass and balance check matters: baggage behind the wing moves the centre of gravity aft.',
      'Exits must stay clear during taxi, take-off and landing.',
      'The passenger door sill is so low that no slide is needed.'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'Williams FJ44-4A engines', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'ph_to', 'ph_park'],
    kurz: 'Two small two-shaft turbofans with 15.2 kN of thrust each (3,420 lbf). If one fails at take-off, the other automatically gives 5 % more. A fully digital engine control (FADEC) starts, limits and matches them.',
    ablauf: [
      'The fan at the front is machined from one piece of titanium. Most of the air flows past the core.',
      'Behind the fan, axial stages and a centrifugal compressor squeeze the core air. A centrifugal stage saves length in small engines.',
      'In the ring-shaped combustion chamber the fuel burns continuously.',
      'One turbine stage drives the high-pressure shaft, two more stages drive fan and low-pressure compressor.',
      'A mixer joins hot and cold jet before the common nozzle. That lowers noise and improves thrust. The nozzle turns the jet by about 3° to reduce the pitch change with thrust.',
      'Start: the starter-generator turns the high-pressure shaft; at about 17 % the fuel ignites, and the engine runs up to idle.'
    ],
    cockpit: 'STOP RUN and START 1 / 2 on the overhead panel. N1, turbine temperature (ITT), N2, fuel flow and oil beside the primary flight displays. No reverser levers: the aircraft has no thrust reversers.',
    pruef: [
      'N1 is the main thrust indication on this type; ITT limits it: 855 °C for take-off (5 minutes), 835 °C continuous.',
      'Bypass ratio = cold mass flow : hot mass flow. A high ratio means low fuel burn and noise.',
      'Hot start: ITT rises too fast. Hung start: speed stays too low. In both cases shut off the fuel and motor the engine.',
      'Automatic thrust reserve: after an engine failure at take-off the remaining engine rises to 16 kN for up to 10 minutes.',
      'FADEC has two channels per engine and its own small generator, independent of the aircraft network at high speed.'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Fuselage, wing and tail', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'A classic aluminium structure: skin, frames and stringers carry the load together. The wing passes under the cabin, so the floor stays flat. Fairings and other lightly loaded parts are made of composites.',
    ablauf: [
      'The pressure cabin runs from the bulkhead ahead of the cockpit to the domed bulkhead behind the baggage area.',
      'The wing is one piece from tip to tip with spars, ribs and skins that form the fuel tank. It is bolted under the fuselage and covered by the belly fairing.',
      'Two strong frames at the tail carry the engine pylons.',
      'The fin takes the loads of the T-tail: bending and torsion from stabiliser and elevators.',
      'Around windows and doors the skin is thicker, because the stress flows around every hole.'
    ],
    cockpit: 'No indication in flight. Hard landings, overspeed and exceeded load factors are recorded and must be reported for inspection.',
    pruef: [
      'Semi-monocoque: skin, stringers and frames share the load. Monocoque: only the skin.',
      'Hoop stress in a pressurised tube is twice the longitudinal stress: σ = Δp · r / t.',
      'Fail-safe: a second load path takes over. Damage tolerant: a crack is found by inspection before it becomes dangerous. Safe life: replaced after a fixed number of cycles.',
      'Load limits +3.0 / −1.2 g clean; limit load × 1.5 = ultimate load.',
      'T-tail: works in clean air and lets the fin act as if it were taller, but needs a stiff fin and brings the risk of a deep stall.'
    ] }
];
/* ====================== FLUGPHYSIK (ATPL 081): MODELL UND LEKTIONEN ======================
   Vereinfachtes, in sich stimmiges Lehrmodell des PC-24: ISA-Atmosphäre, Auftriebskurven je Konfiguration mit Machzahleinfluss,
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
  S: 30.91, b: 17.0, k: 0.0426, cd0: 0.0240, gear: 0.020, np: 0.47, ys: -0.87,      // ys < 0: Triebwerke über dem Schwerpunkt
  /* PC-24: keine Vorflügel, doppelt geschlitzte Fowlerklappen 8, 15 und 33 Grad. CLmax mit 33 Grad passt zu 83 kt Überziehfahrt */
  conf: [[0.22, 14.5, 1.50, 0, -0.08], [0.45, 14.2, 1.80, 0.010, -0.14], [0.66, 13.8, 2.00, 0.020, -0.19], [1.05, 13.0, 2.32, 0.060, -0.30]],
  name: ['0', '8', '15', '33'],
  /* Faktor auf CLmax mit der Machzahl: Buffet-Grenze sinkt im Transschall */
  mk: pchip([[0, 1], [0.22, 1], [0.39, 0.9], [0.52, 0.78], [0.61, 0.68], [0.66, 0.61], [0.70, 0.54], [0.74, 0.45], [0.77, 0.36], [0.80, 0.24], [0.84, 0.15], [1, 0.1]])
};
/* Mittlere aerodynamische Flügeltiefe: Länge und Lage nach EASA-Datenblatt; aerodynamisches Zentrum des Höhenleitwerks aus der Geometrie */
const MACG = (function () {
  let ah = 0, xh = 0; const nh = 200, dh = HTIP / nh;
  for (let i = 0; i < nh; i++) { const s = (i + 0.5) * dh, c = HT.ch(s); ah += c * dh; xh += c * (HT.le(s) + 0.25 * c) * dh; }
  const mac = 1.997, xle = 7.169, ym = 3.48;
  return { mac, xle, ym, xht: xh / ah, yR: W.yr(ym) + 0.30, xRef: xle + 0.25 * mac, yRef: -0.40 };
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
const pfMcrit = cl => clamp(0.700 - 0.10 * (cl - 0.4), 0.56, 0.72);   // wenig gepfeilter Flügel, Profil für 440 kt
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
  const pushAt = MM => pfAlpha(0.97 * pfCL(0, k, MM).cmax, k, MM);                 // Stick Pusher kurz vor dem kritischen Anstellwinkel
  const alLim = MM => st.law ? pushAt(MM) : pfCL(0, k, MM).ac;
  if (st.prim === 'alpha') {
    al = st.alpha;
    M = pfMachFor(al, k, Lreq, at.p, 0.4);
    if (st.law && al > pushAt(M)) { lim = 'push'; for (let i = 0; i < 6; i++) { al = pushAt(M); M = pfMachFor(al, k, Lreq, at.p, M); } }
    if (M > 0.82 || mToCas(M, at.p) / KT > 340) { st = Object.assign({}, st, { prim: 'ias', ias: Math.min(340, mToCas(Math.min(M, 0.82), at.p) / KT) }); M = null; }
  }
  if (st.prim === 'ias') {
    M = casToM(clamp(st.ias, 50, 340) * KT, at.p);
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
  const Tmax = 30400 * (at.rho / 1.225) * (1 - 0.25 * M);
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
    mmo: M > 0.7405, vmo: mToCas(M, at.p) / KT > 290.5, radius: tp > 1e-4 ? tas * tas / (G0 * tp) : Infinity, rate: tp > 1e-4 ? G0 * tp / tas / D2R : 0,
    prot: { prot: pfAlpha(0.80 * r.cmax, k, M), floor: pfAlpha(0.88 * r.cmax, k, M), max: pushAt(M) },   // Annäherung, Stick Shaker, Stick Pusher
    wake: sstep(25, 31, aI) * (1 - sstep(44, 50, aI))                                         // Höhenleitwerk im Nachlauf des Flügels (Lehrwert aus der Geometrie)
  };
}
/* Buffet-Grenzen über der Höhe für Masse m (t) und Lastvielfaches n, glatte Konfiguration */
function pfEnvelope(m, n) {
  const out = [], Wn = m * 1000 * G0 * n;
  for (let h = 10000; h <= 51000; h += 500) {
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
    set: { prim: 'ias', ias: 180, alt: 41000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In unaccelerated straight flight the four forces cancel out: lift L carries the weight W, and thrust T balances drag D. Lift acts perpendicular to the oncoming flow, drag parallel to it.</p><p>Thrust, drag and tail force are drawn five times larger: in cruise the PC-24 carries 7.5 t with only about half a tonne of thrust; the L/D ratio is about 14.</p>' +
      '<div class="fx">L = ½ ρ v² S C<sub>L</sub> · D = ½ ρ v² S C<sub>D</sub></div><h3>Remember</h3><ul>' +
      '<li>Climb: L = W · cos γ and T = D + W · sin γ. In the climb lift is smaller than weight, thrust takes the rest.</li>' +
      '<li>The climb angle depends on excess thrust (sin γ = (T − D) / W), the rate of climb on excess power.</li>' +
      '<li>Glide without thrust: glide ratio = L/D. With L/D = 15 you get about 150 km from 33,000 ft (10 km).</li>' +
      '<li>The engines sit above the centre of gravity: more thrust lowers the nose. Pilatus lets the exhaust point about 3° away with a specially shaped nozzle, which makes this pitch change smaller.</li></ul>' +
      '<p class="try">Try it: set flight path angle γ to +3° and watch the thrust arrow.</p>' },
  { id: 'winkel', name: 'Angle of attack, attitude, flight path', sub: 'α, θ and γ', view: 'pnose', chart: 'cl',
    set: { prim: 'ias', ias: 100, alt: 2000, mass: 7.5, cg: 25, conf: 3, gear: true, gam: -3, phi: 0 }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Three angles are often confused. The pitch attitude θ measures the longitudinal axis against the horizon, the flight path angle γ the flight path against the horizon, and the angle of attack α the longitudinal axis against the oncoming flow. Without bank, θ = α + γ.</p><p>On the 3° glide path with flaps 33 the nose is almost level although the aircraft descends: γ is negative, α positive.</p><p class="key">In the picture: <span style="--c:#f2f6fa">horizon</span> white dashed, <span style="--c:#ffe066">flight path</span> yellow, <span style="--c:#9fe8ff">longitudinal axis</span> light blue. The arcs show <span style="--c:#ff8ad1">α</span>, <span style="--c:#9fe8ff">θ</span> and <span style="--c:#ffe066">γ</span>.</p>' +
      '<div class="fx">θ = α + γ</div><h3>Remember</h3><ul>' +
      '<li>Angle of attack always refers to the airflow, not to the horizon.</li>' +
      '<li>Less speed at the same mass needs more angle of attack, because C<sub>L</sub> = 2W / (ρ v² S) must rise.</li>' +
      '<li>The angle of incidence between wing chord and longitudinal axis is built in; here it is included in the fuselage angle of attack.</li>' +
      '<li>In the flare before touchdown α increases and the path becomes flatter.</li></ul>' +
      '<p class="try">Try it: change the flight path angle between −3° and +8°. The angle of attack stays almost the same, the pitch attitude follows the path.</p>' },
  { id: 'stall', name: 'Lift and stall', sub: 'CL-α curve, critical angle of attack', view: 'pwing', chart: 'cl',
    set: { prim: 'alpha', alpha: 8, alt: 5000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: false }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Lift grows almost linearly with angle of attack until the flow on the upper surface starts to separate from the trailing edge. At the critical angle of attack C<sub>L,max</sub> is reached; beyond it lift collapses: the stall.</p><p>The wool tufts on the left wing show it: they lie flat while the flow is attached and flutter or point forwards where it has separated. The stick pusher is switched off here, so that you can see the full stall.</p>' +
      '<div class="fx">V<sub>S</sub> = √( 2 W / (ρ S C<sub>L,max</sub>) )</div><h3>Remember</h3><ul>' +
      '<li>In the same configuration an aircraft stalls at the same critical angle of attack, whatever the mass, bank or attitude.</li>' +
      '<li>V<sub>S</sub> grows with √mass and with √n: by 41 % in a 60° bank (n = 2).</li>' +
      '<li>An almost unswept wing like this one stalls at the root first if it is designed well: the ailerons keep working and the wing does not drop suddenly. Strongly swept wings tend to stall at the tips and pitch up.</li>' +
      '<li>Ice or frost on the leading edge lowers both C<sub>L,max</sub> and the critical angle of attack: the wing can stall before the warning comes.</li>' +
      '<li>Recovery: first reduce angle of attack (nose down), then thrust, then wings level.</li></ul>' +
      '<p class="try">Try it: pull the angle of attack beyond the critical value and watch the tufts, first near the fuselage.</p>' },
  { id: 'cp', name: 'Centre of pressure and neutral point', sub: 'CP, AC, NP in % MAC', view: 'pmid', chart: 'profil',
    set: { prim: 'ias', ias: 200, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>The centre of pressure (CP) is the point where the resultant aerodynamic force acts. On a cambered aerofoil it moves forwards as the angle of attack increases and aft as it decreases, because the pressure distribution shifts.</p><p>For stability it is easier to work with the aerodynamic centre (AC): there the pitching moment does not change with angle of attack. In subsonic flow it lies at about 25 % of the mean aerodynamic chord (MAC), which is 2.00 m long on the PC-24.</p>' +
      '<div class="fx">x<sub>CP</sub> = x<sub>AC</sub> − C<sub>m,AC</sub> / C<sub>L</sub> · MAC</div><h3>Remember</h3><ul>' +
      '<li>Besides lift, a fixed nose-down moment from the camber acts at the AC (C<sub>m,AC</sub> &lt; 0).</li>' +
      '<li>The neutral point (NP) is the AC of the whole aircraft including the tail; it lies behind the AC of the wing.</li>' +
      '<li>Flaps move the centre of pressure aft and create a nose-down moment.</li>' +
      '<li>In transonic flow AC and CP move aft (see Mach tuck).</li>' +
      '<li>Positions are given in % MAC: 0 % is the leading edge, 100 % the trailing edge of the MAC.</li></ul>' +
      '<p class="try">Try it: reduce speed slowly. The MAC ruler on the left wing and the «Aerofoil» diagram show how the centre of pressure moves forwards.</p>' },
  { id: 'stab', name: 'Centre of gravity and stability', sub: 'Static margin, gust, tail load', view: 'pmid', chart: 'stab',
    set: { prim: 'ias', ias: 200, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>An aircraft is longitudinally statically stable if the centre of gravity (CG) lies ahead of the neutral point (NP). If a gust raises the angle of attack, the extra lift acts at the neutral point behind the CG and pushes the nose back.</p><p>The distance between CG and NP in % MAC is called the static margin. Trigger a gust with different CG positions.</p>' +
      '<div class="fx">Static margin = x<sub>NP</sub> − x<sub>CG</sub> (in % MAC)</div><h3>Remember</h3><ul>' +
      '<li>CG forward: very stable, hard to rotate, higher stall speed (more downforce on the tail), more trim drag.</li>' +
      '<li>CG aft: less stable, small control forces, lower fuel burn; unstable behind the NP.</li>' +
      '<li>With engines and baggage at the tail, loading changes the CG a lot. A heavy pallet in front of the cargo door moves it aft, passengers in the front seats move it forward.</li>' +
      '<li>Statically stable means the aircraft wants to return; dynamically stable means the oscillation dies out.</li>' +
      '<li>The CG limits are in the flight manual and must hold for the whole flight, also with the fuel burnt.</li></ul>' +
      '<p class="try">Try it: set the CG to 15 %, 45 % and 52 % MAC and press «Gust» each time.</p>' },
  { id: 'drag', name: 'Drag and performance', sub: 'VMD, L/D, back side of the curve', view: 'p34', chart: 'drag',
    set: { prim: 'ias', ias: 200, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Total drag consists of parasite drag (form, friction, interference), which grows with v², and induced drag as a result of lift, which falls with 1/v². Where both are equal, drag is smallest: at V<sub>MD</sub>. L/D is greatest there as well.</p>' +
      '<div class="fx">C<sub>D</sub> = C<sub>D0</sub> + k · C<sub>L</sub>² · k = 1 / (π · e · Λ)</div><h3>Remember</h3><ul>' +
      '<li>Below V<sub>MD</sub> (back side of the drag curve) flying slower needs more thrust: the speed is unstable.</li>' +
      '<li>More mass moves V<sub>MD</sub> to a higher speed (V<sub>MD</sub> ~ √W); the best L/D stays the same.</li>' +
      '<li>Jet aircraft: longest endurance at V<sub>MD</sub>, longest range at about 1.32 V<sub>MD</sub>.</li>' +
      '<li>Flaps and gear raise C<sub>D0</sub> strongly and lower V<sub>MD</sub>.</li>' +
      '<li>Ground effect within one wingspan of the ground reduces induced drag: the aircraft floats in the flare. A low wing feels it more.</li></ul>' +
      '<p class="try">Try it: change mass and altitude and follow in the diagram how V<sub>MD</sub> moves.</p>' },
  { id: 'turn', name: 'Turning flight', sub: 'Load factor, radius, rate of turn', view: 'pfront', chart: 'turn',
    set: { prim: 'ias', ias: 200, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 30 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In a turn, lift tilts with the aircraft. Only its vertical part carries the weight, the horizontal part pulls the aircraft into the turn as centripetal force. To hold altitude, lift must grow: load factor n = 1 / cos φ. In a 60° bank the wing carries twice the weight.</p>' +
      '<div class="fx">n = 1 / cos φ · V<sub>S,turn</sub> = V<sub>S</sub> · √n<br>r = v² / (g · tan φ) · ω = g · tan φ / v</div><h3>Remember</h3><ul>' +
      '<li>Standard rate turn (rate one): 3°/s, 360° in 2 min; bank needed ≈ TAS/10 + 7 (degrees, TAS in kt).</li>' +
      '<li>More speed at the same bank: larger radius, lower rate of turn.</li>' +
      '<li>The autopilot of the PC-24 banks up to about 27° at low altitude and only about 17° above FL 250, to keep the margin to buffet.</li>' +
      '<li>Certified load factors: +3.0 g to −1.2 g clean, only +2.0 g to 0 g with flaps out.</li></ul>' +
      '<p class="try">Try it: set bank to 60°. The load factor doubles.</p>' },
  { id: 'hl', name: 'High lift without slats', sub: 'Camber, area, slots', view: 'pflap', chart: 'cl',
    set: { prim: 'ias', ias: 125, alt: 2000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>The PC-24 lands slowly, but its leading edge is fixed: there are no slats. All the extra lift comes from large double-slotted Fowler flaps. They first run aft, which increases the wing area, then turn down, which increases camber. Air streaming through the two slots gives the boundary layer on the flap new energy and keeps it attached.</p><p>The whole C<sub>L</sub> curve moves up. The critical angle of attack gets a little smaller, because without slats nothing protects the leading edge.</p><h3>Remember</h3><ul>' +
      '<li>Positions 0, 8, 15 and 33. Take-off with 8 or 15, landing normally with 33. An electric motor drives them.</li>' +
      '<li>Flaps move the C<sub>L</sub> curve up, slats extend it to higher angles of attack. Know both effects for the exam.</li>' +
      '<li>With flaps the same speed is flown at a lower angle of attack: the nose is lower and the view on the approach is better.</li>' +
      '<li>Flaps create a nose-down moment; the centre of pressure moves aft.</li>' +
      '<li>Maximum speeds (V<sub>FE</sub>): 200 kt with flaps 8 and 15, 175 kt with 33.</li>' +
      '<li>A fixed leading edge is lighter and easy to heat with bleed air, but very sensitive to ice.</li></ul>' +
      '<p class="try">Try it: at the same speed, step the flaps from 0 to 33.</p>' },
  { id: 'kurz', name: 'Short and unpaved runways', sub: 'Approach speed and stopping distance', view: 'p34', chart: 'cl',
    set: { prim: 'ias', ias: 98, alt: 1000, mass: 7.0, cg: 25, conf: 3, gear: true, gam: -3, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>The energy that the brakes must take away grows with the square of the touchdown speed. A slow approach is therefore the best way to a short landing. The PC-24 has a large, only slightly swept wing and big flaps: it stalls at about 83 kt and approaches at around 95 to 100 kt. It has no thrust reversers.</p>' +
      '<div class="fx">V<sub>REF</sub> ≥ 1.23 V<sub>SR</sub> or 1.3 V<sub>S</sub> · braking distance ≈ v² / (2 a)</div><h3>Remember</h3><ul>' +
      '<li>10 % more speed at touchdown means about 21 % more braking distance.</li>' +
      '<li>Lift dumping: after touchdown ground spoilers rise and destroy the lift. The weight comes onto the wheels, and only then can the brakes work well.</li>' +
      '<li>Twin wheels with low tyre pressure sink in less on grass and gravel. The nose tyre has a chine that throws spray and stones sideways, away from the engines.</li>' +
      '<li>Engines above and behind the wing are shielded from stones by the wing and the flaps.</li>' +
      '<li>Grass and gravel have more rolling drag at take-off and less braking friction on landing: add the factors from the flight manual.</li></ul>' +
      '<p class="try">Try it: change the mass from 5.5 to 7.8 t and read off V<sub>S</sub>. The approach speed changes with √mass.</p>' },
  { id: 'mach', name: 'Mach tuck and shock wave', sub: 'Mcrit, shock, MMO', view: 'pmach', chart: 'profil',
    set: { prim: 'ias', ias: 235, alt: 38000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, mtrim: false }, show: { forces: 0, angles: 0, ruler: 1, flow: 1 },
    html: '<p>Above the critical Mach number M<sub>crit</sub> the flow over the wing locally reaches the speed of sound although the aircraft flies slower. A shock wave forms. As the Mach number rises it moves aft, and the centre of pressure with it: the aircraft becomes nose-heavy and wants to lower the nose. This is Mach tuck.</p><p>Behind the shock the flow can separate: shaking (high-speed buffet) and a steep rise in wave drag.</p><h3>Remember</h3><ul>' +
      '<li>PC-24: M<sub>MO</sub> = 0.74 and V<sub>MO</sub> = 290 kt. If the speed still rises above M 0.751, the speed brakes extend on their own.</li>' +
      '<li>Little sweep means a lower M<sub>crit</sub>. That is the price for the slow landing: fast airliners sweep their wings by 25 to 35° and fly at M 0.78 to 0.85.</li>' +
      '<li>With sweep only the Mach number perpendicular to the leading edge counts (M · cos sweep angle).</li>' +
      '<li>Against Mach tuck many jets have a Mach trim, which moves the stabiliser as the Mach number rises. The button here switches such a trim on and off to show the effect.</li>' +
      '<li>Climbing at constant IAS makes the Mach number rise steadily; that is why you fly by Mach number up high.</li></ul>' +
      '<p class="try">Try it: Mach trim is off. Increase speed above M 0.74, then switch on the trim.</p>' },
  { id: 'coffin', name: 'High altitude and coffin corner', sub: 'Buffet limits, 1.3 g margin', view: 'pside', chart: 'mach',
    set: { prim: 'ias', ias: 185, alt: 43000, mass: 8.0, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>At high altitude the air is thin. The required lift needs a high true airspeed or a large angle of attack. The stall speed rises as a Mach number, while the Mach number at which high-speed buffet starts goes down. Where both limits meet is the aerodynamic ceiling: the coffin corner.</p><p>With 275 kg per square metre the PC-24 has a low wing loading. The coffin corner lies above its certified ceiling of FL 450: thrust and cabin pressure set the limit first.</p><h3>Remember</h3><ul>' +
      '<li>In jet operation a 0.3 g margin to buffet is kept (1.3 g limit) to leave room for gusts and turns.</li>' +
      '<li>Heavier means lower: optimum and maximum cruise altitude go down with mass.</li>' +
      '<li>Turns at high altitude need more lift (n), and the margin to buffet shrinks: small bank angles.</li>' +
      '<li>If the crew climbs too high for the mass or the temperature, the speed bleeds off slowly behind the drag curve, and thrust is no longer enough to recover it without descending.</li></ul>' +
      '<p class="try">Try it: set mass to 8.5 t and altitude to FL 450. The status line shows that thrust runs out before buffet.</p>' },
  { id: 'wirbel', name: 'Wing tip vortices and wake turbulence', sub: 'Induced drag, separation', view: 'prear', chart: 'drag',
    set: { prim: 'ias', ias: 140, alt: 3000, mass: 8.0, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 1 },
    html: '<p>The pressure under the wing is higher than above it. At the wingtips the air therefore flows around the edge from below to above: tip vortices form, which sink behind the aircraft as wake turbulence. They deflect the air at the wing downwards (downwash), tilt the lift backwards and so create induced drag.</p><p>The PC-24 has no winglets. Its wing is slender instead: the aspect ratio of 9.3 keeps the induced drag low.</p><h3>Remember</h3><ul>' +
      '<li>Aspect ratio = span² / area. More span weakens the vortices for the same lift.</li>' +
      '<li>Vortices are strongest behind a heavy, slow aircraft with the flaps retracted (heavy, slow, clean).</li>' +
      '<li>Vortices sink at about 300 to 500 ft/min to roughly 900 ft below the flight path and drift with the wind; on the ground they move apart sideways.</li>' +
      '<li>A light crosswind of about 3 kt is dangerous: it can hold a vortex right over the runway.</li>' +
      '<li>With 8.5 t the PC-24 is just above 7 t and so in the ICAO category MEDIUM, at the very bottom of it. Behind a HEAVY it is in danger itself: at least 5 NM on approach.</li></ul>' +
      '<p class="try">Try it: reduce speed or extend the flaps and watch the vortex strength.</p>' },
  { id: 'law', name: 'Stick shaker and stick pusher', sub: 'Warning, push, critical α', view: 'pnose', chart: 'cl',
    set: { prim: 'alpha', alpha: 9, alt: 5000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: true }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Two vanes on the nose measure the angle of attack. Stall protection computers act in steps: near the limit the stick shaker shakes the control columns, and the autopilot disconnects. If the angle still grows, the stick pusher moves the column forward just before the critical angle of attack.</p><h3>Remember</h3><ul>' +
      '<li>Shaker = warning, pusher = the aircraft pushes the nose down itself. The pusher acts for the pilot only for a moment: then the pilot has to recover.</li>' +
      '<li>The trigger angles depend on flap setting and Mach number, and with ice protection on they are lower, because an iced wing stalls earlier.</li>' +
      '<li>The pilot can overpower the pusher or interrupt it with the disconnect button on the control wheel.</li>' +
      '<li>Recovery: reduce angle of attack, wings level, thrust as needed. Do not hold altitude by pulling.</li>' +
      '<li>With engines above the CG, full thrust does not help to raise the nose but pushes it slightly down.</li></ul>' +
      '<p class="try">Try it: slowly increase the angle of attack. First the shaker warns, then the pusher stops the angle. Switch «Stick pusher» off to go beyond it.</p>' },
  { id: 'tstall', name: 'Deep stall of the T-tail', sub: 'Tail in the wake of the wing', view: 'pdeep', chart: 'cl',
    set: { prim: 'alpha', alpha: 10, alt: 15000, mass: 7.5, cg: 35, conf: 0, gear: false, gam: -4, phi: 0, law: false }, show: { forces: 0, angles: 1, ruler: 0, flow: 1, wake: 1 },
    html: '<p>In normal flight the T-tail works in clean air, high above the wake of the wing. That is its advantage. But if the angle of attack grows far beyond the stall, the broad, slow wake of the separated wing flow rises and reaches the tail. The elevators then lose most of their effect, exactly when the pilots need them to lower the nose. The aircraft can stay locked in this attitude and sink steeply: a deep stall (super stall).</p>' +
      '<div class="fx">wake reaches the tail at about α ≈ 28° (from the model geometry)</div><h3>Remember</h3><ul>' +
      '<li>At risk: a T-tail together with a swept wing whose tips stall first (pitch-up), and engines at the tail whose nacelles add their own wake.</li>' +
      '<li>The pitching moment becomes nose-up or zero at a high angle: a second, stable trim point where nothing brings the nose down.</li>' +
      '<li>The engines can surge or flame out because their inlets lie in the wake as well.</li>' +
      '<li>That is why such aircraft have a stick pusher: it keeps the angle of attack below the critical value, so the deep stall is never reached.</li>' +
      '<li>An aft centre of gravity makes the deep stall more likely.</li></ul>' +
      '<p class="try">Try it: increase the angle of attack slowly to 35° and watch the wake climb to the tail. Then switch the stick pusher on.</p>' }
];
/* ====================== FLUGPHYSIK: DARSTELLUNG IM 3D-BILD ======================
   Das Flugzeug dreht um den Bezugspunkt (25 % MAC). Kräfte, Winkel und Linien liegen als Überlagerung im Raum und bleiben
   immer sichtbar; Wollfäden, Verdichtungsstoss und MAC-Lineal fliegen im Flugzeugsystem mit. */
const FLY = new T.Group(); scene.add(FLY); FLY.add(root);
const R0 = V(MACG.xRef, MACG.yRef, 0);
FLY.position.copy(R0); root.position.copy(R0).multiplyScalar(-1);
/* Lage am Boden: um R0 gedreht (TILT) und so verschoben, dass die Haupträder den Boden (GY) berühren */
function groundPose() {
  FLY.quaternion.setFromAxisAngle(V(0, 0, 1), TILT); FLY.position.copy(R0); FLY.updateMatrixWorld(true);
  FLY.position.y += GY - V(GEAR.MA.x, gyAt(GEAR.MA.x), 0).applyMatrix4(root.matrixWorld).y; FLY.updateMatrixWorld(true); syncOccInv();
}
function flightPose() { FLY.position.copy(R0); FLY.updateMatrixWorld(true); }
groundPose();
const PF = {
  prim: 'ias', ias: 210, alpha: 2, alt: 41000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: false, mtrim: true,
  dAl: 0, dAlV: 0, gust: 0, gustT: 0, lesson: 0, chart: 'drag', t: 0, shT: 0,
  show: { forces: 1, angles: 0, ruler: 0, flow: 1, vortex: 0, shock: 1, wake: 0 }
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
  [[mk, 0.10, 30], [mc, 0.05, 31]].forEach(q => {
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
  L: mkArrow(PCOL.L, 0.058), W: mkArrow(PCOL.W, 0.058), T: mkArrow(PCOL.T, 0.042), D: mkArrow(PCOL.D, 0.042), Lt: mkArrow(PCOL.Lt, 0.042),
  Lv: mkArrow(PCOL.L, 0.032, 0.65), Lh: mkArrow(PCOL.L, 0.032, 0.65),
  hor: mkLine(PCOL.hor, 24, 0.022, 0.45), path: mkLine(PCOL.path, 19, 0.025), pathB: mkLine(PCOL.path, 6, 0.02, 0.35), axis: mkLine(PCOL.axis, 25, 0.025),
  vert: mkLine(PCOL.hor, 7.5, 0.02, 0.35), horZ: mkLine(PCOL.hor, 15, 0.02, 0.35),
  aA: mkArc(PCOL.alpha), aT: mkArc(PCOL.axis), aG: mkArc(PCOL.path), aP: mkArc(PCOL.hor), mom: mkArc(0xff5d5d),
  momH: (function () { const g = new T.Group(); [[OVK, 0.28, 0.76, 30], [OV(0xff5d5d), 0.18, 0.58, 31]].forEach(q => { const m = new T.Mesh(new T.ConeGeometry(q[1], q[2], 14), q[0]); m.renderOrder = q[3]; m.frustumCulled = false; g.add(m); }); PO.g.add(g); return g; })()
};
/* MAC-Lineal über dem linken Flügel an der Station der MAC, mit Marken für Schwerpunkt, Druckpunkt, AC und Neutralpunkt */
const RUL = (function () {
  const g = new T.Group(), y = MACG.yR, z = MACG.ym, x0 = MACG.xle, L = MACG.mac, K = [];
  const bar = new T.Mesh(new T.BoxGeometry(L, 0.04, 0.04), OV(0xe3eaf0, 0.95)); bar.position.set(x0 + L / 2, y, z); bar.renderOrder = 31; K.push(bar);
  const bk = new T.Mesh(new T.BoxGeometry(L + 0.06, 0.09, 0.09), OVK); bk.position.copy(bar.position); bk.renderOrder = 30; K.push(bk);
  [0, 0.25, 0.5, 0.75, 1].forEach(f => { const t = new T.Mesh(new T.BoxGeometry(0.028, f % 0.5 ? 0.12 : 0.2, 0.028), OV(0xe3eaf0, 0.95)); t.position.set(x0 + f * L, y, z); t.renderOrder = 31; K.push(t); });
  K.forEach(o => { o.frustumCulled = false; g.add(o); });
  const M = { cg: mkDot(PCOL.cg, 0.09), cp: mkDot(PCOL.cp, 0.08), ac: mkDot(PCOL.ac, 0.06), np: mkDot(PCOL.np, 0.08) };
  Object.keys(M).forEach(k => { M[k].position.set(x0, y, z); g.add(M[k]); });
  PO.body.add(g); return { g, M, y, z };
})();
/* Wollfäden auf der Oberseite des linken Flügels */
const TUFT = (function () {
  const L = [];
  stepsBy(1.6, 7.6, 0.5).forEach(s => [0.14, 0.27, 0.40, 0.53, 0.65].forEach(f => { const p = fv(W, s, f, 1); p.y += 0.018; L.push({ s, f, p, ph: Math.random() * TAU, sep: 0 }); }));
  const geo = new T.BoxGeometry(0.30, 0.010, 0.032); geo.translate(0.15, 0, 0);
  const im = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0xff3b1f, fog: false, toneMapped: false }), L.length); im.frustumCulled = false; PO.body.add(im);
  return { im, L, m4: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(0, 0, 0, 'YZX') };
})();
/* Verdichtungsstoss und Überschallgebiet auf der Flügeloberseite (beide Seiten) */
const SHK = { m1: new T.MeshBasicMaterial({ color: 0x7fdcff, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), m2: new T.MeshBasicMaterial({ color: 0x2fa8ff, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), sheet: null, zone: null, key: '' };
function buildShock(xs, k) {
  const key = xs.toFixed(3) + '|' + k.toFixed(2); if (key === SHK.key) return; SHK.key = key;
  [SHK.sheet, SHK.zone].forEach(o => { if (o) { o.geometry.dispose(); PO.body.remove(o); } });
  const ss = stepsBy(1.4, 7.8, 0.3), h = 0.06 + 0.26 * k;
  const sheet = gridGeo(ss, [0, 1], (s, u) => { const p = foilPt(W, s, xs, 1); return [p[0], p[1] + 0.01 + u * h * (1 - 0.55 * s / TIP), p[2]]; });
  const zone = gridGeo(ss, range(0.06, xs, 10), (s, f) => { const p = foilPt(W, s, f, 1); return [p[0], p[1] + 0.010 + 0.03 * k * Math.sin(PI * (f - 0.06) / (xs - 0.06)), p[2]]; });
  SHK.sheet = new T.Mesh(both(sheet), SHK.m1); SHK.zone = new T.Mesh(both(zone), SHK.m2);
  SHK.sheet.renderOrder = SHK.zone.renderOrder = 6; SHK.sheet.frustumCulled = SHK.zone.frustumCulled = false; PO.body.add(SHK.sheet, SHK.zone);
}
/* Anströmung: Streifen, die mit der relativen Luftströmung am Flugzeug vorbeiziehen */
const STRK = (function () {
  const n = LOW ? 46 : 80, im = new T.InstancedMesh(new T.BoxGeometry(1.3, 0.02, 0.02), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false, fog: false }), n), P = [];
  const seed = p => { p.set(p.x, lerp(-6.5, 7.5, Math.random()), lerp(-13, 13, Math.random())); if (Math.abs(p.z) < 1.6 && Math.abs(p.y) < 1.6) p.y += p.y < 0 ? -1.8 : 1.8; return p; };
  for (let i = 0; i < n; i++) P.push(seed(V(lerp(-25, 31, Math.random()), 0, 0)));
  im.frustumCulled = false; im.renderOrder = 4; PO.g.add(im);
  return { im, P, n, seed, m4: new T.Matrix4(), v: V() };
})();
/* Randwirbel: Doppelwendel ab den Flügelspitzen, Achse in Richtung der Anströmung */
const VORT = (function () {
  const curve = ph => { const P = []; for (let x = 0; x <= 46; x += 0.15) { const r = 0.07 + 0.9 * (1 - Math.exp(-x / 7)), a = x * TAU / 3.5 + ph; P.push(V(x, r * Math.cos(a), r * Math.sin(a))); } return new T.CatmullRomCurve3(P); };
  const geo = merge([new T.TubeGeometry(curve(0), 700, 0.024, 5), new T.TubeGeometry(curve(PI), 700, 0.024, 5)]);
  const m = new T.MeshBasicMaterial({ color: 0xf4f9ff, transparent: true, opacity: 0.5, depthWrite: false, fog: false });
  const tip = fv(W, TIP, 0.6, 0);
  return { m, tip, g: SIDES.map(side => { const o = new T.Group(), me = new T.Mesh(geo, m); me.frustumCulled = false; o.add(me); PO.g.add(o); return { o, me, side }; }) };
})();

/* Nachlauf des abgelösten Flügels: kurze, zitternde Striche hinter dem Flügel; ihre Bahn folgt der Anströmung, die Dicke wächst mit der Ablösung */
const WAKE = (function () {
  const n = LOW ? 150 : 260, im = new T.InstancedMesh(new T.BoxGeometry(0.36, 0.024, 0.024), new T.MeshBasicMaterial({ color: 0xffa24a, transparent: true, opacity: 0.75, depthWrite: false, fog: false, toneMapped: false }), n), P = [];
  for (let i = 0; i < n; i++) P.push({ x: Math.random() * 10, h: Math.random(), s: lerp(1.4, 6.5, Math.random()) * (i % 2 ? 1 : -1), ph: Math.random() * TAU });
  im.frustumCulled = false; im.renderOrder = 5; im.visible = false; PO.g.add(im);
  return { im, P, n, m4: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(), sc: V(1, 1, 1) };
})();

/* ---------- Beschriftungen im Bild ---------- */
const pofLblEl = $('pofLabels');
function plbl(key, col, cls) { const el = document.createElement('div'); el.className = 'plbl' + (cls ? ' ' + cls : ''); el.style.setProperty('--c', hex(col)); pofLblEl.appendChild(el); const o = { el, p: V(), d: V(), hd: false, on: false, txt: '' }; PO.L[key] = o; return o; }
[['aA', PCOL.alpha, 'ang'], ['aT', PCOL.axis, 'ang'], ['aG', PCOL.path, 'ang'], ['aP', PCOL.hor, 'ang'], ['mom', 0xff5d5d, 'warn'],
 ['L', PCOL.L], ['W', PCOL.W], ['T', PCOL.T], ['D', PCOL.D], ['Lt', PCOL.Lt], ['hor', PCOL.hor], ['path', PCOL.path], ['axis', PCOL.axis], ['cg', PCOL.cg, 'mk'], ['cp', PCOL.cp, 'mk'], ['np', PCOL.np, 'mk'], ['ac', PCOL.ac, 'mk'],
 ['Lv', PCOL.L], ['Lh', PCOL.L], ['shock', 0x9fe8ff], ['vort', 0xf4f9ff], ['wake', 0xffa24a, 'warn'], ['wind', 0xffffff]].forEach(q => plbl(q[0], q[1], q[2]));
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
const tuckOf = R => PF.mtrim ? 0 : -7 * sstep(R.mc + 0.01, R.mc + 0.13, R.M);
function pofPose() {
  const R = PR;
  pofTuck = tuckOf(R);
  QW.setFromAxisAngle(ZA, -R.gam * D2R).multiply(_q1.setFromAxisAngle(XA, -R.phi * D2R));
  QB.copy(QW).multiply(_q1.setFromAxisAngle(ZA, -(R.aI + pofTuck) * D2R));
  if (!FLY.quaternion.equals(QB)) { FLY.quaternion.copy(QB); PF.shT = Math.max(PF.shT, 0.0001); }
  FLY.updateMatrixWorld(true); syncOccInv();
}
function pofOverlay() {
  const R = PR, sh = PF.show, Ls = 3.3, C = R0.clone(), turn = LESSONS[PF.lesson].id === 'turn';
  const up = UPV.clone().applyQuaternion(QW), wind = XA.clone().applyQuaternion(QW), fwd = XA.clone().negate().applyQuaternion(QB);
  /* Kräfte */
  const cpW = bw(R.xcp, RUL.y, RUL.z), cgW = bw(R.xcg, RUL.y, RUL.z), eW = bw(XE - 0.2, YE, ZE), tW = bw(MACG.xht, HTY, 1.0);
  const f = sh.forces;
  const oL = turn ? C : cpW, oW = turn ? C : cgW, lenL = (turn ? R.L : R.Lw) / R.Wn * Ls;
  setArrow(POV.L, oL, up, f ? lenL : 0); setArrow(POV.W, oW, V(0, -1, 0), f ? Ls : 0);
  setArrow(POV.T, eW, fwd, f && !turn ? R.Treq / R.Wn * Ls * 5 : 0); setArrow(POV.D, cpW, wind, f && !turn ? R.D / R.Wn * Ls * 5 : 0);
  setArrow(POV.Lt, tW, R.Lt < 0 ? up.clone().negate() : up, f && !turn ? Math.abs(R.Lt) / R.Wn * Ls * 5 : 0);
  const dn = V(0, -1, 0), ltd = R.Lt < 0 ? up.clone().negate() : up;
  setL('L', f && lenL > 0.15, oL.clone().addScaledVector(up, lenL), (turn ? 'Lift ' : 'Wing lift ') + kN(turn ? R.L : R.Lw), up);
  setL('W', f, oW.clone().add(V(0, -Ls, 0)), 'Weight ' + kN(R.Wn), dn);
  setL('T', f && !turn, eW.clone().addScaledVector(fwd, R.Treq / R.Wn * Ls * 5), 'Thrust ×5 · ' + kN(R.Treq), fwd);
  setL('D', f && !turn, cpW.clone().addScaledVector(wind, R.D / R.Wn * Ls * 5), 'Drag ×5 · ' + kN(R.D), wind);
  setL('Lt', f && !turn && Math.abs(R.Lt) > 150, tW.clone().addScaledVector(ltd, Math.abs(R.Lt) / R.Wn * Ls * 5), 'Tail ×5 · ' + (R.Lt < 0 ? 'Downforce ' : 'Lift ') + kN(Math.abs(R.Lt)), ltd);
  /* Kurve von vorn: senkrechter und waagrechter Anteil des Auftriebs, Querneigung */
  const tv = f && turn && R.phi > 0.5, Lv = R.L * Math.cos(R.phi * D2R) / R.Wn * Ls, Lh = R.L * Math.sin(R.phi * D2R) / R.Wn * Ls, hz = V(0, 0, -1);
  setArrow(POV.Lv, C, V(0, 1, 0), tv ? Lv : 0); setArrow(POV.Lh, C, hz, tv ? Lh : 0);
  setL('Lv', tv, C.clone().add(V(0, Lv * 0.6, 0)), 'carries the weight', V(0, 0, 1));
  setL('Lh', tv, C.clone().add(V(0, 0, -Lh)), 'Centripetal force', hz);
  POV.vert.visible = POV.horZ.visible = !!(turn && f);
  setDir(POV.vert, C, V(0, 1, 0)); setDir(POV.horZ, C.clone().add(V(0, 0, 7.5)), hz);
  if (turn && f && R.phi > 0.5) { const hp = R.phi * D2R / 2, rd = V(0, Math.cos(hp), -Math.sin(hp)); setArc(POV.aP, C, 2.5, 0, R.phi * D2R, 'yz', 1.0); setL('aP', true, C.clone().addScaledVector(rd, 2.6), 'φ ' + deg(R.phi, 0), rd); }
  else { POV.aP.g.visible = false; setL('aP', false); }
  /* Winkel in der Seitenansicht: Horizont, Flugbahn, Längsachse */
  const a = !!sh.angles && !turn, th = Math.asin(clamp(fwd.y, -1, 1)) / D2R, g = R.gam;
  [POV.hor, POV.path, POV.pathB, POV.axis].forEach(o => { o.visible = a; });
  if (a) {
    setDir(POV.hor, C.clone().add(V(3.5, 0, 0)), V(-1, 0, 0));
    const pv = V(-Math.cos(g * D2R), Math.sin(g * D2R), 0); setDir(POV.path, C, pv); setDir(POV.pathB, C, pv.clone().negate());
    setDir(POV.axis, C.clone().addScaledVector(fwd, -8.5), fwd);
    const aA = (R.aI + pofTuck), rA = 10, rT = 11.5, rG = 13, eL = 14.5, vU = V(0, 1, 0), vD = V(0, -1, 0), onL = (d, r) => C.clone().addScaledVector(d, r);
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
  const rm = { cg: R.xcg, cp: R.xcp, ac: R.xac, np: R.xnp }, rt = { cg: 'CG ' + nf(R.cgP, 0) + ' %', cp: 'CP ' + nf(R.cpP, 0) + ' %', ac: 'AC ' + nf(R.acP, 0) + ' %', np: 'NP ' + nf(R.npP, 0) + ' %' }, dy = { cg: -0.4, cp: 0.4, ac: -0.75, np: 0.75 };
  /* Marken über dem Lineal rechts daneben, darunter links: so bleiben Auftriebs- und Gewichtspfeil frei */
  Object.keys(rm).forEach(k => { RUL.M[k].position.x = rm[k]; setL(k, sh.ruler, bw(rm[k], RUL.y + dy[k], RUL.z), rt[k], V(dy[k] > 0 ? 1 : -1, 0, 0)); });
  /* Mach Tuck: kopflastiges Moment, solange nicht getrimmt */
  const mo = pofTuck < -0.3;
  POV.mom.g.visible = POV.momH.visible = mo;
  if (mo) {
    const cc = bw(R.xcg, -0.35, 0), r = 1.7, a0 = 0.45, a1 = 2.35; setArc(POV.mom, cc, r, a0, a1, 'xy', 2);
    POV.momH.position.set(cc.x + r * Math.cos(a1), cc.y + r * Math.sin(a1), cc.z); POV.momH.quaternion.setFromUnitVectors(UPV, V(-Math.sin(a1), Math.cos(a1), 0));
    setL('mom', true, cc.clone().add(V(0, r + 0.5, 0)), 'Mach tuck: nose drops');
  } else setL('mom', false);
  /* Stoss */
  const sk = sh.shock ? R.shock : 0;
  if (sk > 0.02) { buildShock(R.xs, sk); SHK.sheet.visible = SHK.zone.visible = true; SHK.m1.opacity = 0.4 + 0.45 * sk; SHK.m2.opacity = 0.18 + 0.27 * sk; setL('shock', true, bw(foilPt(W, 4.5, R.xs, 1)[0], W.yr(4.5) + 0.45, 4.5), 'Shock wave', up); }
  else { if (SHK.sheet) SHK.sheet.visible = SHK.zone.visible = false; setL('shock', false); }
  /* Nachlauf und Höhenleitwerk */
  const wk = sh.wake && R.aI > R.ac - 1; WAKE.im.visible = !!wk;
  setL('wake', !!sh.wake, bw(HPIV + 0.3, HTY + 0.45, 0), R.wake > 0.5 ? 'Tail in the wake: elevators lose effect' : wk ? 'Tail still in clean air, wake below' : 'Tail in clean air', V(0, 1, 0));
  /* Strömung, Fäden, Wirbel: Sichtbarkeit */
  STRK.im.visible = !!sh.flow; TUFT.im.visible = !!sh.flow;
  VORT.g.forEach(v => { v.o.visible = !!sh.vortex; });
  const vt = bw(VORT.tip.x, VORT.tip.y, VORT.tip.z);
  setL('vort', !!sh.vortex, vt.clone().addScaledVector(wind, 9).add(V(0, 1.3, 0)), 'Tip vortex');
  setL('wind', !!sh.flow && !turn, C.clone().addScaledVector(wind, -13).add(V(0, 3.4, 0)), 'Airflow');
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
  const R = PR, wind = XA.clone().applyQuaternion(QW), v = 5 + R.tas * 0.06;
  /* Streifen ziehen mit der Anströmung vorbei */
  if (STRK.im.visible) {
    for (let i = 0; i < STRK.n; i++) {
      const p = STRK.P[i]; p.x += v * dt; if (p.x > 31) { p.x -= 56; STRK.seed(p); }
      STRK.v.copy(p).applyQuaternion(QW).add(R0); STRK.m4.compose(STRK.v, QW, ONE3); STRK.im.setMatrixAt(i, STRK.m4);
    }
    STRK.im.instanceMatrix.needsUpdate = true;
  }
  /* Fäden: anliegend ruhig, abgelöst flatternd und teils nach vorn */
  if (TUFT.im.visible) {
    TUFT.L.forEach((t, i) => {
      const acl = R.ac + (-1 + 3 * t.s / TIP), front = 1 - clamp((R.aI - acl + 2) / 5, 0, 1);
      let tg = t.f > front ? 1 : 0; if (R.buf === 'high' && t.f > R.xs) tg = 1;
      t.sep = lerp(t.sep, tg, Math.min(1, dt * 4));
      const T1 = PF.t, ps = t.sep * (1.5 * Math.sin(T1 * 7.3 + t.ph) + 1.0 * Math.sin(T1 * 12.7 + 2 * t.ph) + PI * 0.55 * (1 + Math.sin(T1 * 1.4 + t.ph))) + (1 - t.sep) * 0.05 * Math.sin(T1 * 9 + t.ph);
      TUFT.e.set(0, ps, t.sep * 0.35 * (0.6 + Math.sin(T1 * 11 + t.ph))); TUFT.q.setFromEuler(TUFT.e); TUFT.m4.compose(t.p, TUFT.q, ONE3); TUFT.im.setMatrixAt(i, TUFT.m4);
    });
    TUFT.im.instanceMatrix.needsUpdate = true;
  }
  /* Wirbel: Stärke ~ Gewicht / (Dichte · Geschwindigkeit) */
  if (PF.show.vortex) {
    const s = clamp(R.Lreq / (R.at.rho * R.tas) / 2100, 0.12, 1.3) * (R.conf >= 2 ? 0.85 : 1);
    VORT.m.opacity = 0.14 + 0.45 * Math.min(1, s);
    VORT.g.forEach(o => { const t = o.side > 0 ? VORT.tip : V(VORT.tip.x, VORT.tip.y, -VORT.tip.z); o.o.position.copy(bw(t.x, t.y, t.z)); o.o.quaternion.copy(QW); o.me.rotation.x -= o.side * dt * 2.6 * s; });
  }
  /* Nachlauf: Anfang an der Flügelhinterkante, dann mit der Anströmung nach hinten; je grösser der Anstellwinkel, desto dicker */
  if (WAKE.im.visible) {
    const thick = 0.25 + 1.9 * sstep(R.ac - 1, R.ac + 12, R.aI);
    WAKE.P.forEach((p, i) => {
      p.x += dt * (2 + 2.6 * (1 - p.h * 0.3)); if (p.x > 10) p.x -= 10;
      const s = Math.abs(p.s), a = foilPt(W, s, 0.35 + 0.6 * p.h, 1), T1 = PF.t;
      STRK.v.set(a[0], a[1], p.s).applyMatrix4(root.matrixWorld).addScaledVector(wind, p.x);
      _pv.copy(UPV).applyQuaternion(QW); STRK.v.addScaledVector(_pv, (p.h - 0.35) * thick * (0.35 + p.x / 7) + 0.09 * Math.sin(T1 * 5 + p.ph));
      WAKE.e.set(0, 0.9 * Math.sin(T1 * 4.1 + p.ph), 1.1 * Math.sin(T1 * 5.3 + 2 * p.ph)); WAKE.q.setFromEuler(WAKE.e).premultiply(QW);
      WAKE.sc.setScalar(sstep(0, 0.8, p.x) * (1 - sstep(8, 10, p.x)) + 0.001); WAKE.m4.compose(STRK.v, WAKE.q, WAKE.sc); WAKE.im.setMatrixAt(i, WAKE.m4);
    });
    WAKE.im.instanceMatrix.needsUpdate = true;
  }
  CLOUDS.move(dt * R.tas * 0.25);
  if (PF.shT > 0) { PF.shT += dt; if (PF.shT > 0.35) { PF.shT = 0; shadowDirty = true; } }
  return true;
}
/* ====================== BEDIENUNG UND DARSTELLUNG ====================== */
let dirty = true;
const S = { sel: null, hit: '', cut: 'aus', cutX: 7, labels: false, preset: 'aussen', view: 'home', inside: false, mode: 'model', doc: null, lblOnly: null };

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
function engInner() { const g = byId.gondel, closed = g.vis && !g.ghost; ENG.forEach(E => E.comps.forEach(ec => { if (ec.inner) ec.g.visible = !closed; })); }
function applyVis() {
  comps.forEach(c => { c.g.visible = c.vis; if (c.row) { c.chk.checked = c.vis; c.row.classList.toggle('off', !c.vis); c.ghBtn.setAttribute('aria-pressed', c.ghost); } });
  engInner(); syncPresets(); syncLegend(); syncOcc(); shadowDirty = true; dirty = true;
}
/* Cockpit innen abgedunkelt, solange der Rumpf geschlossen ist */
function syncOcc() { const r = byId.rumpf; OCC.value = r.vis && !r.ghost && (S.cut === 'aus' || (S.cut === 'quer' && S.cutX < 1.6)) ? 1 : 0; }
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.17)], oben: [new T.Plane(V(0, -1, 0), 0.40)], quer: [new T.Plane(V(1, 0, 0), -12)] };
/* Schnittebenen gelten in Flugzeugachsen; three.js schneidet in Weltachsen, darum Kopien mit der Lage des Flugzeugs (im Flug gedreht) */
const CUTW = {}; Object.keys(CUTS).forEach(k => { CUTW[k] = CUTS[k].map(p => p.clone()); });
const FUELW = FUEL.plane.clone();
function syncPlanes() {
  root.updateMatrixWorld(); CUTS.quer[0].constant = -S.cutX;
  Object.keys(CUTS).forEach(k => CUTS[k].forEach((p, i) => CUTW[k][i].copy(p).applyMatrix4(root.matrixWorld)));
  FUELW.copy(FUEL.plane).applyMatrix4(root.matrixWorld);
}
function applyCut() {
  syncPlanes(); const pl = CUTW[S.cut];
  comps.forEach(c => { const q = CLIPQ.indexOf(c.id) >= 0; if (c.clip || q) c.all.forEach(m => { m.clippingPlanes = m.userData.fuel ? [FUELW].concat(pl) : (q && S.cut !== 'quer' ? [] : pl); m.needsUpdate = true; }); });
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
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'vorderkante', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'seile', 'hyd', 'elektrik', 'zapfluft', 'klima', 'wasser', 'sauerstoff', 'brandschutz', 'eisschutz', 'rechner'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'], ENGS = ['triebwerk', 'anbau', 'pylone'];
const OUT = without(ALL, ['struktur', 'fluegelstruktur'].concat(SYS));
const PRESETS = [
  { id: 'aussen', name: 'Exterior', vis: OUT, ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'X-ray', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Structure', vis: ['struktur', 'fluegelstruktur'].concat(SKINS, CTRL, GEARS, ENGS), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'systeme', name: 'All systems', vis: SKINS.concat(CTRL, GEARS, ENGS, SYS, ['sensoren', 'licht']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'steuerung', name: 'Flight controls', vis: SKINS.concat(CTRL, GEARS, ENGS, ['seile', 'cockpit']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kraftstoff', name: 'Fuel', vis: SKINS.concat(GEARS, ENGS, ['kraftstoff']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Air and air conditioning', vis: SKINS.concat(GEARS, ENGS, ['zapfluft', 'klima', 'eisschutz']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Cabin', vis: OUT, ghost: [], cut: 'oben', view: 'cabtop' },
  { id: 'triebwerk', name: 'Engines exposed', vis: without(OUT, ['gondel']), ghost: [], cut: 'aus', view: 'eng' }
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
  home: { dir: [-0.66, 0.24, 0.71], t: [8.4, 0.2, 0], span: 13 }, side: { dir: [0, 0.03, 1], t: [8.4, 0.7, 0], span: 18.5 },
  top: { dir: [0.0001, 1, 0.012], t: [8.4, 0, 0], span: 21 }, front: { dir: [-1, 0.08, 0.05], t: [6, 0.55, 0], span: 17.5 },
  rear: { dir: [1, 0.20, 0.45], t: [10.5, 0.5, 0], span: 14.5 }, eng: { dir: [-0.78, 0.26, 0.62], t: [XE + 1.4, YE, ZE - 0.3], span: 4.4 },
  cabtop: { dir: [-0.10, 1, 0.42], t: [7.3, -0.2, 0], span: 9.5 },
  cockpit: { pos: [3.80 + CKDX, 0.42, 0.0], t: [2.60 + CKDX, 0.02, 0], fov: 74 }, pilot: { pos: [3.36 + CKDX, 0.47, 0.40], t: [2.60 + CKDX, 0.17, 0.30], fov: 80 },
  cabin: { pos: [XT(9.45), 0.42, 0.0], t: [5, -0.10, 0], fov: 68 }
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
  controls.minDistance = on ? 0.02 : 0.3; controls.maxDistance = on ? 1.6 : 110; controls.maxPolarAngle = on ? PI * 0.97 : S.mode === 'pof' ? PI * 0.96 : PI * 0.6;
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
  if (inside) { root.updateMatrixWorld(); const p = V(w.pos[0], w.pos[1], w.pos[2]).applyMatrix4(root.matrixWorld), t = V(w.t[0], w.t[1], w.t[2]).applyMatrix4(root.matrixWorld); flyTo(p, p.clone().addScaledVector(t.sub(p).normalize(), 0.25), dur); }
  else {
    const portrait = camera.aspect < 0.9, dd = v === 'top' && portrait ? [0.012, 1, 0.0001] : w.dir;      // Draufsicht im Hochformat mit der Nase nach oben
    const d = V(dd[0], dd[1], dd[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]); flyTo(t.clone().addScaledVector(d, distFor(v === 'top' && portrait ? 21 : v === 'home' && camera.aspect < 1.15 ? 16 : w.span)), t, dur);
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
  flyTo(ctr.clone().addScaledVector(dir, Math.max(1.2, distFor(size * 0.72))), ctr); S.view = null; syncBar();
}

/* ---------- Infokarte ---------- */
const INTRO = '<div class="ih"><h2>Choose a part</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'A tap' : 'A click') + ' on a part in the model or in the list shows its function, data and components. The tick box shows or hides a system, the half circle makes it transparent.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd: 'hyd', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack', wasser: 'water', sauerstoff: 'oxy', brandschutz: 'fire', eisschutz: 'wai' };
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
    '';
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
$('cutX').addEventListener('input', e => { S.cutX = +e.target.value; syncPlanes(); syncOcc(); shadowDirty = true; dirty = true; });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.labels = b.dataset.l === '1'; syncBar(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); dirty = true; }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Flugzeugzustand ---------- */
/* PC-24: keine Vorflügel; Klappenstellungen 0, 8, 15 und 33 Grad */
const CONF = [[0, 0, '0'], [0, 8, '8'], [0, 15, '15'], [0, 33, '33']];
const VFE = [290, 200, 200, 175], VLE = 250;        // Grenzgeschwindigkeiten nach EASA-Datenblatt (kt)
/* qpm = Quiet Power Mode: das rechte Triebwerk läuft am Boden gedrosselt als Stromquelle; genf = beide Generatoren ausgefallen; bp = Bremsdruck */
const A = {
  gear: 1, gearCmd: 1, conf: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 0, thsCmd: 0,
  door: 0, doorCmd: 0, cargo: 0, eng: [false, false], thr: 0, n1: [0, 0], n2: [0, 0], ang1: [0, 0], ang2: [0, 0],
  qpm: false, ext: false, genf: false, bat: 100, fuel: 62,
  lights: false, radar: false, air: false, ias: 0, iasCmd: 0, alt: 0, altCmd: 0, bp: 3000, pump: false, t: 0, ai: false
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.43;
const genOn = k => run(k) && !A.genf, busOn = () => genOn(0) || genOn(1) || A.ext;
const FS = {};   // Strömung je System
function systems(dt) {
  const any = run(0) || run(1), bus = busOn();
  /* Bremshydraulik: die elektrische Pumpe läuft nur, wenn der Druck unter 2700 psi sinkt, und stoppt bei 3100 psi. Fahrwerk am Boden: Bremsen verbraucht Druck */
  if (A.bp < 2700) A.pump = true; if (A.bp > 3090) A.pump = false;
  const braking = phase === 'roll' ? 60 : 8;
  A.bp = clamp(A.bp + (A.pump ? 420 : -braking) * dt, 0, 3100);
  A.bat = bus ? Math.min(100, A.bat + dt * 2) : Math.max(0, A.bat - dt * 100 / 3600);
  FS.fuel = A.n2[0] > 0.05 || A.n2[1] > 0.05;
  FS.hyd = A.pump; FS.elec = bus; FS.bleed = any; FS.pack = any || bus;
  const df = S.mode === 'sys' && S.doc && S.doc.flow || [];
  FS.water = S.sel === byId.wasser || df.indexOf('water') >= 0; FS.oxy = S.sel === byId.sauerstoff || df.indexOf('oxy') >= 0; FS.fire = S.sel === byId.brandschutz || df.indexOf('fire') >= 0;
  FS.wai = A.ai && any;
}
function poseSum() { return A.gear + A.flap * 1.01 + A.sb + A.gs + A.roll * 1.03 + A.pitch * 1.07 + A.yaw * 1.09 + A.ths + A.door + A.cargo; }
function step(dt) {
  A.t += dt;
  const before = poseSum();
  A.gear = toward(A.gear, A.gearCmd, dt / 7);
  A.flap = toward(A.flap, CONF[A.conf][1], dt * 5);
  A.sb = toward(A.sb, A.sbCmd, dt * 1.5); A.gs = toward(A.gs, A.gsCmd, dt * 1.5);
  A.roll = toward(A.roll, A.rollCmd, dt * 2.5); A.pitch = toward(A.pitch, A.pitchCmd, dt * 2.5); A.yaw = toward(A.yaw, A.yawCmd, dt * 2.5);
  A.ths = toward(A.ths, A.thsCmd, dt * 2.5);
  A.door = toward(A.door, A.doorCmd, dt / 4);
  A.cargo = toward(A.cargo, A.doorCmd && A.n2[0] < 0.1 && !A.eng[0] ? 1 : 0, dt / 5);      // nicht bei laufendem linkem Triebwerk
  for (let k = 0; k < 2; k++) {
    const q = k === 1 && A.qpm && !A.eng[1] && !A.air;
    if (A.eng[k] || q) {
      const n2t = q ? 0.45 : 0.534 + 0.466 * clamp((A.n1[k] - 0.25) / 0.75, 0, 1);
      A.n2[k] = toward(A.n2[k], n2t, dt * 0.12);
      const n1t = q ? A.n2[k] * 0.40 : A.n2[k] > 0.50 ? 0.25 + 0.73 * A.thr : A.n2[k] * 0.45;
      A.n1[k] = toward(A.n1[k], n1t, dt * (n1t > A.n1[k] ? 0.14 : 0.1));
    } else { A.n2[k] = toward(A.n2[k], 0, dt * 0.08); A.n1[k] = toward(A.n1[k], 0, dt * 0.08); }
    A.ang1[k] = (A.ang1[k] + A.n1[k] * 5.2 * dt) % TAU; A.ang2[k] = (A.ang2[k] + A.n2[k] * 9.0 * dt) % TAU;
  }
  A.ias = toward(A.ias, A.iasCmd, dt * 25); A.alt = toward(A.alt, A.altCmd, dt * 2500);
  systems(dt);
  const moved = Math.abs(before - poseSum()) > 1e-7;
  applyAnim();
  const flowing = Object.keys(FS).some(k => FS[k]);
  return { moved, active: moved || A.n1[0] > 0.001 || A.n1[1] > 0.001 || A.n2[0] > 0.001 || A.n2[1] > 0.001 || A.lights || A.radar || A.eng[0] || A.eng[1] || A.qpm || flowing };
}
let flowT = 0;
function applyAnim() {
  /* Doppelspalt-Fowlerklappe: zuerst nach hinten, dann nach unten; der hintere Teil dreht zusätzlich */
  ANIM.flaps.forEach(p => { const k = sstep(0, 17, A.flap), a = A.flap * 0.80; setPivot(p, -a * D2R * p.side, V(0.42 * p.cf * k, -0.10 * p.cf * k, 0)); });
  ANIM.tabs.forEach(p => { const e = Math.max(0, A.flap - 6) / 27 * 16; setPivot(p, -e * D2R * p.side); });
  ANIM.ail.forEach((p, i) => { const u = p.side > 0 ? A.roll : -A.roll, down = u * (u > 0 ? 15 : 25); setPivot(p, -down * D2R * p.side); setPivot(ANIM.ailTab[i], down * 0.55 * D2R * p.side); });
  ANIM.spoil.forEach(p => {
    /* Multifunktionsspoiler (3, 4) helfen ab halbem Ausschlag beim Rollen und dienen als Luftbremse; am Boden fahren alle aus */
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 3) a = Math.max(sstep(0.3, 1, up) * 35, A.sb * 35, A.gs * 35); else a = A.gs * 50;
    setPivot(p, a * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 25 : A.pitch * 15; setPivot(p, up * D2R * p.side); });
  const rm = CONF[A.conf][1] < 1 ? 20 : CONF[A.conf][1] < 10 ? 26 : 28; ANIM.rud.forEach(p => setPivot(p, A.yaw * rm * D2R)); ANIM.rudTab.forEach(p => setPivot(p, -A.yaw * rm * 0.5 * D2R));
  poseGear(A.gear);
  ANIM.stairs.forEach(p => setPivot(p, STAIR_ANG * sstep(0, 1, A.door)));
  ANIM.cargo.forEach(p => setPivot(p, -1.75 * sstep(0, 1, A.cargo)));
  ENG.forEach(E => {
    const k = E.no - 1;
    E.comps.forEach(ec => { if (ec.spool) ec.rot.rotation.x = -(ec.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    E.SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    const fm = E.getFlame().material; fm.emissive.setHex(0xff5a10); fm.emissiveIntensity = A.n2[k] > 0.4 && (A.eng[k] || A.qpm) ? 0.8 + 0.9 * A.thr + 0.08 * Math.sin(A.t * 31) : 0;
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
  ICE.boots.forEach(m => { const h = A.ai && (A.t % 6) < 2.2; m.emissiveIntensity = eai ? (h ? 1.7 : 0.45) : 0; });
  ICE.heat.forEach(m => { m.emissiveIntensity = heat ? 1.2 : 0; });
  /* Bodengeräte: Keile und Pylonen nur bei stehenden Triebwerken, Bodenstromgerät nur mit Bodenstrom */
  const gv = !A.air && !A.eng[0] && !A.eng[1] && !A.qpm, pv = A.ext && !A.air;
  if (ENV.gse.visible !== gv || ENV.gpu.visible !== pv) { ENV.gse.visible = gv; ENV.gpu.visible = pv; shadowDirty = true; }
}

/* ---------- Cockpitanzeigen ---------- */
let duKey = '', duT = -1e9, altPrev = 0, vsF = 0;
const CKC = V(2.62 + CKDX, 0.05, 0);
function drawDU(now) {
  if (now - duT < 120) return; const dts = Math.min(1, Math.max(0.05, (now - duT) / 1000)); duT = now;
  const appr = A.air && A.gearCmd, any = run(0) || run(1), to = !A.air && run(0) && run(1) && A.thr > 0.5, elec = FS.elec;
  vsF = lerp(vsF, clamp((A.alt - altPrev) / dts * 60, -6000, 6000), 0.5); altPrev = A.alt;
  const eng = [0, 1].map(k => { const n1 = A.n1[k], n2 = A.n2[k], lit = n2 > 0.3; return { n1: Math.round(n1 * 1000) / 10, n2: Math.round(n2 * 1000) / 10, itt: lit ? Math.round((455 + n1 * 370) / 5) * 5 : Math.round(20 + n2 * 300), ff: lit ? Math.round((150 + 1350 * n1 * n1) / 10) * 10 : 0, oilT: lit ? 82 : 21, oilP: lit ? Math.round(25 + 40 * n2) : 0 }; });
  const at = isa(A.alt), mach = casToM(Math.max(0, A.ias) * KT, at.p), gearDn = A.gear > 0.999, gearTr = A.gear > 0.001 && A.gear < 0.999;
  /* CAS-Meldungen: rot Warnung, bernstein Vorsicht, grün Hinweis, weiss Status */
  const m = [], add = (t, col) => m.push([t, col]);
  if (!any && A.air) add('ENG 1+2 FAIL', RED); if ((A.door > 0.02 || A.cargo > 0.02) && any) add('DOOR OPEN', RED); if (to && (A.conf < 1 || A.conf > 2)) add('NO TAKEOFF FLAPS', RED); if (to && A.gs > 0.1) add('NO TAKEOFF SPLR', RED);
  if (A.genf && (any || A.air)) add('GEN 1+2 OFF', RED);
  if (A.air && any && !(run(0) && run(1))) add('ENG ' + (run(0) ? '2' : '1') + ' FAIL', AMB); if (A.door > 0.02 && !any) add('PAX DOOR', AMB); if (A.cargo > 0.02 && !any) add('CARGO DOOR', AMB);
  if (A.fuel < 12) add('FUEL LOW', AMB); if (A.bp < 2000) add('BRAKE PRESS LOW', AMB);
  if (!elec && !A.genf) add('ON BATTERY', AMB); if (A.ai && any) add('ICE PROT ON', GRN);
  if (A.gs > 0.5) add('GND SPOILERS', GRN); if (A.sb > 0.05) add('SPEED BRAKE', GRN); if (phase === 'park') add('PARK BRAKE ON', GRN);
  if (A.qpm && run(1)) add('QUIET POWER', GRN); if (A.ext) add('EXT PWR ON', WHT);
  const fq = [0, 1].map(() => Math.round(2982 * A.fuel / 100 / 10) * 10);                         // lb je Flügel
  const s = {
    ias: Math.round(A.ias), mach: Math.round(mach * 100) / 100, tas: Math.round(mach * at.a / KT), alt: Math.round(A.alt / 10) * 10, vs: Math.round(vsF / 50) * 50, air: A.air, radar: A.radar,
    roll: A.roll * 25, pitch: Math.round(((A.air ? (appr ? 1.5 : 2.2) : 0) + A.pitch * 8) * 10) / 10, hdg: 266, crs: 266, dev: appr ? 0.3 : 0,
    fd: A.air || to, fdp: to ? 14 : 0, to, ap: A.air && !appr, stall: false, vfe: A.air ? (A.conf ? VFE[A.conf] : mach > 0.5 ? Math.round(Math.min(290, mToCas(0.74, at.p) / KT)) : 290) : 0, warn: m.some(q => q[1] === RED), caution: m.some(q => q[1] === AMB) && (any || A.air),
    eng, msgs: m, qpm: A.qpm && run(1), ext: A.ext, gen: [genOn(0), genOn(1)], bus: elec, ai: FS.wai, bp: Math.round(A.bp / 100) * 100, flap: Math.round(A.flap), gearDn, gearTr, fq, ths: Math.round(A.ths * 10) / 10,
    cabAlt: Math.round(clamp(A.alt / 45000, 0, 1) * 80) * 100, dp: Math.round(clamp((isa(clamp(A.alt / 45000, 0, 1) * 8000).p - at.p) / 6894.8, 0, 8.78) * 10) / 10
  };
  const key = JSON.stringify(s); if (key === duKey) return; duKey = key;
  drawMIP(s);
  dirty = true;
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, eng: [false, false], thr: 0, doorCmd: 0, lights: false, radar: false, qpm: false, genf: false, air: false, iasCmd: 0, altCmd: 0, thsCmd: 0 },
  to: { gearCmd: 1, conf: 2, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 1, doorCmd: 0, lights: true, radar: true, qpm: false, ext: false, genf: false, air: false, iasCmd: 95, altCmd: 0, thsCmd: 1.5 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.80, doorCmd: 0, lights: false, radar: true, qpm: false, ext: false, genf: false, air: true, iasCmd: 210, altCmd: 41000, thsCmd: 0.5 },
  ldg: { gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.32, doorCmd: 0, lights: true, radar: true, qpm: false, ext: false, genf: false, air: true, iasCmd: 100, altCmd: 1500, thsCmd: 3 },
  roll: { gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 1, eng: [true, true], thr: 0, doorCmd: 0, lights: true, radar: false, qpm: false, ext: false, genf: false, air: false, iasCmd: 60, altCmd: 0, thsCmd: 3 }
};
let phase = 'park';
function setPhase(p) { phase = p; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0; syncCtl(); }
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
const ctl = { gear: $('gearBtn'), door: $('doorBtn'), gs: $('gsBtn'), light: $('lightBtn'), radar: $('radarBtn') };
const anyCmd = () => { phase = null; syncCtl(); };
ctl.gear.addEventListener('click', () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; A.ext = false; if (A.doorCmd) A.doorCmd = 0; } anyCmd(); });
ctl.door.addEventListener('click', () => { A.doorCmd = A.doorCmd ? 0 : 1; anyCmd(); });
ctl.gs.addEventListener('click', () => { A.gsCmd = A.gsCmd ? 0 : 1; anyCmd(); });
ctl.light.addEventListener('click', () => { A.lights = !A.lights; anyCmd(); });
ctl.radar.addEventListener('click', () => { A.radar = !A.radar; anyCmd(); });
$('engBtns').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = +b.dataset.e; A.eng[k] = !A.eng[k]; if (!A.eng[0] && !A.eng[1]) A.thr = 0; anyCmd(); });
$('sysBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
  if (s === 'qpm') { A.qpm = !A.qpm; if (A.qpm) { A.air = false; A.eng[1] = false; } } if (s === 'ext') { A.ext = !A.ext; if (A.ext) A.air = false; } if (s === 'genf') A.genf = !A.genf;
  anyCmd();
});
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.conf = +b.dataset.f; anyCmd(); });
$('sbS').addEventListener('input', e => { A.sbCmd = e.target.value / 100; anyCmd(); });
$('thrS').addEventListener('input', e => { A.thr = e.target.value / 100; if (A.thr > 0 && !A.eng[0] && !A.eng[1]) A.eng = [true, true]; anyCmd(); });
$('thsS').addEventListener('input', e => { A.thsCmd = e.target.value / 10; anyCmd(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; setFuel(); syncPlanes(); shadowDirty = true; anyCmd(); });
[['rollS', 'rollCmd'], ['pitchS', 'pitchCmd'], ['yawS', 'yawCmd']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = e.target.value / 100; anyCmd(); }));
$('ctrNeutral').addEventListener('click', () => { A.rollCmd = A.pitchCmd = A.yawCmd = 0; anyCmd(); });
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Part' : t < 0.85 ? 'Cruise' : t < 0.97 ? 'Climb' : 'Take-off';
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === phase));
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.conf));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => b.setAttribute('aria-pressed', !!A.eng[+b.dataset.e]));
  const sv = { qpm: A.qpm, ext: A.ext, genf: A.genf };
  document.querySelectorAll('#sysBtns [data-s]').forEach(b => b.setAttribute('aria-pressed', !!sv[b.dataset.s]));
  ctl.gear.textContent = A.gearCmd ? 'Retract gear' : 'Extend gear';
  ctl.door.textContent = A.doorCmd ? 'Close doors' : 'Open doors'; ctl.door.setAttribute('aria-pressed', !!A.doorCmd);
  ctl.gs.setAttribute('aria-pressed', !!A.gsCmd); ctl.gs.textContent = A.gsCmd ? 'Retract ground spoilers' : 'Extend ground spoilers';
  ctl.light.setAttribute('aria-pressed', A.lights); ctl.light.textContent = A.lights ? 'Lights off' : 'Lights on';
  ctl.radar.setAttribute('aria-pressed', A.radar);
  $('sbS').value = Math.round(A.sbCmd * 100); $('sbOut').textContent = Math.round(A.sbCmd * 100) + ' %';
  $('thrS').value = Math.round(A.thr * 100); $('thrOut').textContent = thrName(A.thr);
  $('thsS').value = Math.round(A.thsCmd * 10); $('thsOut').textContent = (A.thsCmd > 0.04 ? '+' : A.thsCmd < -0.04 ? '−' : '') + nf(Math.abs(A.thsCmd), 1) + '°';
  $('fuelS').value = Math.round(A.fuel); $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  [['rollS', 'rollCmd', 'rollOut'], ['pitchS', 'pitchCmd', 'pitchOut'], ['yawS', 'yawCmd', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  lastLive = ''; dirty = true;
}
let lastLive = '';
function syncLive(force) {
  const g = A.gear >= 0.999 ? 'down' : A.gear <= 0.001 ? 'up' : A.gearCmd ? 'extending …' : 'retracting …';
  const f = CONF[A.conf][2] + (A.conf ? ' | ' + Math.round(A.flap) + '°' : '') + '';
  const n = 'N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %';
  const src = [[0, 1].filter(genOn).map(k => k && A.qpm && !A.eng[1] ? 'Quiet Power Mode' : 'Generator ' + (k + 1)).join(' + '), A.ext ? 'External power' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'batteries only';
  const hp = Math.round(A.bp / 100) * 100;
  const chips = [['Navigation lights', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || A.eng[0] || A.eng[1]], ['Landing light', A.lights], ['Speed brake', A.sb > 0.05], ['Ground spoilers', A.gs > 0.5]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const dl = S.mode === 'sys' && S.doc ? sysLive(S.doc) : '';
  const key = g + f + n + sys + hp + A.pump + chips.map(x => x[1] ? 1 : 0).join('') + live + dl;
  if (key === lastLive && !force) return; lastLive = key;
  if (S.mode === 'sys') syncDoc(dl);
  $('gearOut').textContent = g; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = '<span class="' + (hp > 2000 ? 'on' : '') + '" style="--c:' + hex(0x4d7dff) + '"><b>Brakes</b>' + hp + ' psi' + (A.pump ? ', pump on' : '') + '</span>';
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  const E = [run(0) ? 'engine 1' : '', run(1) ? 'engine 2' : ''].filter(Boolean).join(' and ');
  if (id === 'hyd') return 'Now: ' + hp + ' psi, ' + (on ? 'the electric pump is running.' : 'the pump rests; it starts again below 2,700 psi.');
  if (id === 'kraftstoff') return 'Now: ' + Math.round(A.fuel) + ' % full, ' + (on ? 'feeding ' + ([A.n2[0] > 0.05 ? 'engine 1' : '', A.n2[1] > 0.05 ? 'engine 2' : ''].filter(Boolean).join(' and ')) : 'no engine running') + '.';
  if (id === 'elektrik') return on ? 'Now: supplied by ' + [genOn(0) ? 'generator 1' : '', genOn(1) ? 'generator 2' + (A.qpm && !A.eng[1] ? ' in Quiet Power Mode' : '') : '', A.ext ? 'external power' : ''].filter(Boolean).join(', ') + '.' : 'Now: batteries only, ' + Math.round(A.bat) + ' % left, enough for about ' + Math.round(A.bat * 0.6) + ' min. Connect external power or start an engine.';
  if (id === 'zapfluft') return on ? 'Now: bleed air from ' + E + '.' : 'Now: no bleed air. Start an engine.';
  if (id === 'klima') return E ? 'Now: bleed air from ' + E + ' builds up the cabin pressure, electric cooling available.' : on ? 'Now: electric cooling and heating on external power, no pressurisation.' : 'Now: off. It needs an engine or external power.';
  return 'The stripes show the path of the medium while the system is selected.';
}
/* Legende der sichtbaren Systeme mit Strömungszustand */
const LEG = [['kraftstoff', 'fuel', 'Fuel'], ['hyd', 'hyd', 'Brake hydraulics'], ['elektrik', 'elec', 'Electrics'], ['zapfluft', 'bleed', 'Bleed air'], ['klima', 'pack', 'Conditioned air'], ['eisschutz', 'wai', 'Ice protection']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join();
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'flowing' : 'stopped') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd', 'seile', 'zapfluft', 'klima', 'elektrik', 'wasser', 'sauerstoff', 'brandschutz', 'struktur', 'fluegelstruktur'];
const prio = c => { const i = PRIO.indexOf(c.id); return i < 0 ? 50 + comps.indexOf(c) : i; };
const LBL = comps.filter(c => c.label).sort((a, b) => prio(a) - prio(b)).map(c => { const el = document.createElement('div'); el.className = 'lbl'; el.textContent = c.short || c.name; el.style.setProperty('--c', hex(c.color)); labelsEl.appendChild(el); return { c, el, p: V(c.anchor[0], c.anchor[1], c.anchor[2]), w: 0, h: 0 }; });
const _v = V();
function drawLabels(W, H) {
  const show = S.labels && !S.inside && S.mode !== 'pof', placed = [];
  const order = S.sel ? LBL.slice().sort((a, b) => (b.c === S.sel) - (a.c === S.sel)) : LBL;
  order.forEach(l => {
    let vis = show && l.c.vis && (!S.lblOnly || S.lblOnly.indexOf(l.c.id) >= 0);
    if (vis) { _v.copy(l.p).applyMatrix4(root.matrixWorld).project(camera); vis = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05; }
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
  const hits = ray.intersectObjects(targets, true), pl = CUTW[S.cut];
  for (const h of hits) {
    let o = h.object, ok = true; while (o && o !== root) { if (!o.visible) { ok = false; break; } o = o.parent; }
    if (!ok) continue;
    const c = h.object.userData.c; if (!c || c.ghost) continue;
    if ((c.clip || (S.cut === 'quer' && CLIPQ.indexOf(c.id) >= 0)) && pl.some(p => p.distanceToPoint(h.point) < 0)) continue;
    const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material;
    if (m.userData && m.userData.fuel && FUELW.distanceToPoint(h.point) < 0) continue;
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
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH;
  /* Flugphysik am Handy: Bildmitte nach unten, unter die Werte */
  if (S.mode === 'pof' && CW < 640) camera.setViewOffset(CW, CH, 0, -0.09 * CH, CW, CH); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); dirty = true;
}
const ro = new ResizeObserver(resize); ro.observe(stage); resize();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt), md = modeFrame(dt);
  controls.update();
  if (st.active) syncLive();
  if (byId.cockpit.vis && camera.position.distanceToSquared(CKC) < 150) drawDU(now);
  if (st.moved) shadowDirty = true;
  if (Object.keys(FS).some(k => FS[k])) { flowT += dt; FLOW.offset.x = -flowT * 0.9; }
  if (dirty || st.active || cam || md) {
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); if (S.mode === 'pof') drawPofLabels(CW, CH); dirty = false;
  }
}
/* ====================== MODI: MODELL, SYSTEMFÜHRER, FLUGPHYSIK ====================== */
Object.assign(VIEWS, {
  pside: { dir: [0.02, 0.10, 1], t: [R0.x - 0.7, 0.3, 0], span: 22 }, pmid: { dir: [0.03, 0.13, 1], t: [R0.x + 0.4, 0.2, 0], span: 11 }, pnose: { dir: [0.02, 0.06, 1], t: [R0.x - 6.5, 0.2, 0], span: 18 },
  p34: { dir: [-0.55, 0.32, 0.77], t: [R0.x - 0.2, 0, 0], span: 20 }, pfront: { dir: [-1, 0.14, 0.06], t: [R0.x, 0.3, 0], span: 19 },
  pwing: { dir: [-0.14, 0.95, 0.30], t: [8.5, -0.8, 4.4], span: 8.8 }, prear: { dir: [0.72, 0.38, 0.58], t: [11.5, 0, 1.4], span: 24 },
  ptop: { dir: [0.0001, 1, 0.012], t: [R0.x, 0, 0], span: 21 }, pdeep: { dir: [0.10, 0.07, 1], t: [11.6, 1.2, 0], span: 15 },
  pmach: { dir: [-0.5, 0.55, 0.68], t: [R0.x, -0.4, 1.4], span: 15 }, pflap: { dir: [0.55, 0.6, 0.58], t: [9.4, -0.9, 3.4], span: 6.5 }
});
const MODE_TABS = { model: ['Parts', 'Info', 'Controls', 'View'], sys: ['Systems', 'Explanation', 'Controls', 'View'], pof: ['Lessons', 'Diagram', 'Controls', 'View'] };
function setMode(m) {
  if (m === S.mode || !MODE_TABS[m]) return;
  if (S.mode === 'pof') leavePof();
  if (S.mode === 'sys') leaveSys();
  S.mode = m; document.body.dataset.mode = m; resize();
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
  flyTo(t.clone().addScaledVector(d, distFor(w.span * (camera.aspect < 1.15 && w.span > 30 ? 1.1 : 1))), t, dur); S.view = null; syncBar();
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
  renderDoc(); const pn = docEl.closest('[data-panel]'); if (pn && !PHONE.matches) pn.scrollTop = 0;      // Kapitel von oben lesen, auch nach einem Klick in der Liste darunter
  lastLive = ''; syncLive(true); dirty = true;
}
/* Vorführ-Schaltflächen je System */
const ACTS = {
  qpm: { t: () => A.qpm ? 'End Quiet Power Mode' : 'Quiet Power Mode', on: () => A.qpm, run: () => { if (A.air) setPhase('park'); A.qpm = !A.qpm; if (A.qpm) { A.eng = [false, false]; A.thr = 0; } } },
  ext: { t: () => A.ext ? 'Disconnect external power' : 'Connect external power', on: () => A.ext, run: () => { if (A.air) setPhase('park'); A.ext = !A.ext; } },
  eng: { t: () => A.eng[0] || A.eng[1] ? 'Shut down engines' : 'Start engines', on: () => A.eng[0] && A.eng[1], run: () => { const o = !(A.eng[0] || A.eng[1]); A.eng = [o, o]; if (!o) A.thr = 0; else A.qpm = false; } },
  eng1: { t: () => 'Engine 1 only', on: () => A.eng[0] && !A.eng[1], run: () => { const o = !(A.eng[0] && !A.eng[1]); A.eng = [o, false]; if (!o) A.thr = 0; } },
  genf: { t: () => A.genf ? 'Restore generators' : 'Fail both generators', on: () => A.genf, run: () => { A.genf = !A.genf; if (A.genf && !A.air) { setPhase('cruise'); A.gear = 0; A.genf = true; } } },
  gear: { t: () => A.gearCmd ? 'Retract gear' : 'Extend gear', on: () => !A.gearCmd, run: () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; A.ext = false; A.doorCmd = 0; } } },
  door: { t: () => A.doorCmd ? 'Close doors' : 'Open doors', on: () => !!A.doorCmd, run: () => { A.doorCmd = A.doorCmd ? 0 : 1; } },
  light: { t: () => A.lights ? 'Lights off' : 'Lights on', on: () => A.lights, run: () => { A.lights = !A.lights; } },
  radar: { t: () => 'Weather radar', on: () => A.radar, run: () => { A.radar = !A.radar; } },
  ai: { t: () => A.ai ? 'Anti-ice off' : 'Anti-ice on', on: () => A.ai, run: () => { A.ai = !A.ai; } },
  ctl: { t: () => DEMO.id === 'ctl' ? 'Stop demonstration' : 'Demonstrate controls', on: () => DEMO.id === 'ctl', run: () => startDemo('ctl') },
  flaps: { t: () => DEMO.id === 'flaps' ? 'Stop demonstration' : 'Cycle the flaps', on: () => DEMO.id === 'flaps', run: () => startDemo('flaps') },
  sb: { t: () => A.sbCmd ? 'Speed brake in' : 'Speed brake out', on: () => !!A.sbCmd, run: () => { A.sbCmd = A.sbCmd ? 0 : 1; } },
  gs: { t: () => A.gsCmd ? 'Retract ground spoilers' : 'Extend ground spoilers', on: () => !!A.gsCmd, run: () => { A.gsCmd = A.gsCmd ? 0 : 1; } },
  ph_park: { t: () => 'Parked', on: () => phase === 'park', run: () => setPhase('park') },
  ph_to: { t: () => 'Take-off', on: () => phase === 'to', run: () => setPhase('to') },
  ph_cruise: { t: () => 'Cruise', on: () => phase === 'cruise', run: () => setPhase('cruise') },
  ph_roll: { t: () => 'Roll-out', on: () => phase === 'roll', run: () => setPhase('roll') },
  ph_ldg: { t: () => 'Approach', on: () => phase === 'ldg', run: () => setPhase('ldg') }
};
const DEMO = { id: null, t: 0, i: 0 };
const DEMOS = {
  ctl: [[0, { rollCmd: 0, pitchCmd: 0, yawCmd: 0, sbCmd: 0 }], [0.3, { rollCmd: -1 }], [2.3, { rollCmd: 1 }], [4.3, { rollCmd: 0, pitchCmd: 1 }], [6.1, { pitchCmd: -1 }], [7.9, { pitchCmd: 0, yawCmd: 1 }], [9.5, { yawCmd: -1 }], [11.1, { yawCmd: 0, sbCmd: 1 }], [13.0, { sbCmd: 0 }], [14.4, null]],
  flaps: [[0, { conf: 0 }], [0.4, { conf: 1 }], [3.4, { conf: 2 }], [6.4, { conf: 3 }], [12.0, { conf: 0 }], [19.0, null]]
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
const NX = document.createElement('div'); NX.className = 'rl-away pc-next'; NX.hidden = true;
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
  const acts = (d.act || []).filter(k => ACTS[k]);
  docEl.innerHTML =
    '<div class="dh"><div><span class="ata"><i style="background:' + hex(d.col) + '"></i>ATA ' + esc(d.ata) + '</span><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p>' + (S.hit ? '<p class="hit">Clicked: ' + esc(S.hit) + '</p>' : '') +
    (acts.length ? '<div class="demo">' + acts.map(k => '<button type="button" class="btn" data-a="' + k + '" aria-pressed="false"></button>').join('') + '</div>' : '') +
    '<p class="live" id="docLive"></p>' +
    '<h3>How it works</h3><ol class="steps">' + d.ablauf.map(t => '<li><span>' + esc(t) + '</span></li>').join('') + '</ol>' +
    '<h3>In the cockpit</h3><p class="cock">' + esc(d.cockpit) + '</p>' +
    '<h3>ATPL exam knowledge</h3><ul class="exam">' + d.pruef.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h3>In the model</h3><ul class="chips">' + d.comps.map(id => byId[id]).filter(Boolean).map(c => '<li><button type="button" data-c="' + c.id + '" title="Fly to"><i style="--c:' + hex(c.color) + '"></i>' + esc(c.name) + '</button></li>').join('') + '</ul>' +
    '<button type="button" class="btn rpopen" data-a="_ctl" style="width:100%;margin-top:16px">Open full control panel</button>';
  docEl.scrollTop = 0; syncDoc(); nextBar();
}
function syncDoc(dl) {
  const d = S.doc; if (!d || S.mode !== 'sys') return;
  const el = $('docLive'); if (el) el.textContent = dl != null ? dl : sysLive(d);
  docEl.querySelectorAll('.demo [data-a]').forEach(b => { const a = ACTS[b.dataset.a], t = a.t(); if (b.textContent !== t) b.textContent = t; b.setAttribute('aria-pressed', !!a.on()); });
}
docEl.addEventListener('click', e => {
  const a = e.target.closest('[data-a]'), c = e.target.closest('[data-c]');
  if (a) {
    if (a.dataset.a === '_ctl') { document.body.dataset.rp = 'ctl'; return; }
    const k = a.dataset.a; ACTS[k].run(); if (k.indexOf('ph_') === 0) syncCtl(); else anyCmd();
    lastLive = ''; syncLive(true); return;
  }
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
  const hp = Math.round(A.bp / 100) * 100, eng = run(0) || run(1);
  switch (d.id) {
    case 'hydraulik': return liveText('hyd', hp);
    case 'elektrik': return liveText('elektrik', hp);
    case 'klima': return liveText('klima', hp);
    case 'pneumatik': return liveText('zapfluft', hp);
    case 'kraftstoff': return liveText('kraftstoff', hp);
    case 'eis': return 'Now: ' + (FS.wai ? 'wing and inlets are heated with bleed air, the tail boots pulse' : A.ai ? 'selected, but without a running engine there is no hot air' : 'wing, inlets and tail off') + (eng || A.ai ? '; probes and windshields are heated electrically.' : '.');
    case 'qpm': return 'Now: ' + (A.qpm && run(1) ? 'right engine in Quiet Power Mode at ' + Math.round(A.n2[1] * 100) + ' % N2, it supplies electricity and air.' : A.qpm ? 'right engine starting, N2 ' + Math.round(A.n2[1] * 100) + ' %.' : A.ext && !eng ? 'external power connected.' : eng ? 'engines running normally.' : 'aircraft on batteries.');
    case 'triebwerke': return 'Now: N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %, N2 ' + Math.round(A.n2[0] * 100) + ' | ' + Math.round(A.n2[1] * 100) + ' %.';
    case 'fahrwerk': return 'Now: landing gear ' + (A.gear >= 0.999 ? 'down and locked' : A.gear <= 0.001 ? 'up, doors closed' : A.gearCmd ? 'extending' : 'retracting') + '.';
    case 'tueren': return 'Now: doors ' + (A.door >= 0.999 ? 'open' : A.door <= 0.001 ? 'closed' : A.doorCmd ? 'opening' : 'closing') + '.';
    case 'licht': return 'Now: exterior lights ' + (A.lights ? 'on, strobes and beacon flashing' : 'off') + (A.radar ? ', the weather radar is scanning' : '') + '.';
    case 'steuerung': return DEMO.id === 'ctl' ? 'Demonstration: ailerons with multifunction spoilers and tabs, elevators, rudder, then speed brake.' : 'Now: flaps ' + CONF[A.conf][2] + ', stabiliser ' + (A.ths > 0.04 ? '+' : A.ths < -0.04 ? '−' : '') + nf(Math.abs(A.ths), 1) + '°.';
    case 'feuer': return 'The red stripes show the path of the extinguishing agent from the bottles to the engines.';
    case 'sauerstoff': return 'The stripes show the path of the oxygen to the cockpit and cabin.';
    case 'wasser': return 'The stripes show fresh water on its way to the lavatory.';
    case 'autoflug': case 'anzeigen': return 'Now: ' + ({ park: 'Parked', to: 'Take-off', cruise: 'Cruise', ldg: 'Approach', roll: 'Roll-out' }[phase] || 'freely chosen state') + '. The screens in the cockpit show the matching state.';
    case 'navigation': return A.radar ? 'Now: the radar antenna in the nose sweeps, and the image appears on the upper multifunction display.' : 'Now: weather radar off.';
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
lesListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; loadLesson(+b.dataset.i); if (PHONE.matches) showTop(lesTextEl); });
const PF0 = { prim: 'ias', ias: 200, alpha: 2, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: true, mtrim: true };
const STAB = { runs: [], cur: null };
function loadLesson(i, keepCam) {
  const L = LESSONS[i]; PF.lesson = i;
  Object.assign(PF, PF0, L.set, { dAl: 0, dAlV: 0, gust: 0, gustT: 0 });
  PF.show = Object.assign({ forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 0, shock: 1, wake: 0 }, L.show);
  PF.chart = L.chart; STAB.runs = []; STAB.cur = null;
  lesTextEl.innerHTML = '<h2>' + esc(L.name) + '</h2><p class="sub">Lesson ' + (i + 1) + ' of ' + LESSONS.length + ' · ' + esc(L.sub) + '</p>' + L.html;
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
  A.thsCmd = clamp(0.3 + (-R.Lt / R.Wn) * 40 + (PF.mtrim ? 2 * R.sh : 0), -5, 10);
  A.pitchCmd = R.lim === 'push' ? -0.5 : R.stall || R.lim ? 0.7 : 0;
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
  $('pConfO').textContent = PF.conf ? 'Flaps ' + AERO.name[PF.conf] + '°' : 'Flaps 0';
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
  if (R.stall) st.push(['crit', '✕', R.wake > 0.5 ? 'Deep stall: tail in the wake' : 'Stall']);
  if (R.lim === 'vs') st.push(['crit', '✕', 'Slower than V_S: altitude cannot be held']);
  if (R.lim === 'push') st.push(['crit', '!', 'Stick pusher: nose is pushed down']);
  else if (PF.law && R.aI >= R.prot.floor) st.push(['warn', '!', 'Stick shaker']);
  else if (PF.law && R.aI >= R.prot.prot) st.push(['ser', '!', 'Close to the stick shaker']);
  if (R.buf) st.push(['ser', '!', R.buf === 'high' ? 'Buffet from shock' : 'Buffet before the stall']);
  if (tk < -0.3) st.push(['crit', '✕', 'Mach tuck: nose drops']);
  if (R.mmo) st.push(['ser', '!', 'Above M_MO 0.74']);
  if (R.vmo) st.push(['ser', '!', 'Above V_MO 290 kt']);
  if (PF.conf && R.ias > VFE[PF.conf] + 1) st.push(['ser', '!', 'Above V_FE ' + VFE[PF.conf] + ' kt']);
  if (PF.gear && R.ias > 251) st.push(['ser', '!', 'Landing gear: above V_LE 250 kt']);
  if (R.sm < -0.005) st.push(['crit', '✕', 'Unstable: CG behind NP']); else if (R.sm < 0.04) st.push(['warn', '!', 'Barely stable']);
  if (R.nz > (PF.conf ? 2 : 3) + 0.005) st.push(['crit', '✕', 'Above ' + (PF.conf ? 2 : 3) + ' g']); else if (R.phi > 60) st.push(['warn', '!', 'Bank above 60°']);
  if (R.Treq > R.Tmax) st.push(['warn', '!', 'Not enough thrust']);
  if (!st.length) st.push(['good', '✓', 'In balance · buffet margin ' + nf(R.nBuf, 2) + ' g']);
  if (R.shock > 0.25 && !R.buf) st.push(['info', 'i', 'Shock wave on the wing']);
  hudEl.innerHTML = '<dl>' + cells.map(c => '<div' + (c[2] ? ' class="x"' : '') + '><dt>' + (c[3] && PF.show.angles && LESSONS[PF.lesson].id !== 'turn' ? '<i style="--c:' + hex(c[3]) + '"></i>' : '') + c[0] + '</dt><dd>' + c[1] + '</dd></div>').join('') + '</dl>' +
    '<div class="st">' + st.map(s => '<span class="' + s[0] + '"><b aria-hidden="true">' + s[1] + '</b>' + esc(s[2]).replace(/_(MO|LE|FE|S)/g, '<sub>$1</sub>') + '</span>').join('') + '</div>';
}

/* ---------- Ein- und Ausstieg ---------- */
function enterPof() {
  select(null); S.lblOnly = null; DEMO.id = null;
  runPreset(PRESETS[0], 0); flightPose(); setAir(true); phase = null;
  Object.assign(A, { air: true, eng: [true, true], doorCmd: 0, door: 0, cargo: 0, qpm: false, ext: false, genf: false, lights: false,
    sbCmd: 0, sb: 0, gsCmd: 0, gs: 0, rollCmd: 0, roll: 0, yawCmd: 0, yaw: 0, ai: false });
  PO.g.visible = PO.body.visible = true; setInside(false);
  loadLesson(PF.lesson || 0);
  A.gear = A.gearCmd; A.flap = CONF[A.conf][1]; A.ths = A.thsCmd; A.pitch = A.pitchCmd;
  const n1 = 0.25 + 0.73 * A.thr, n2 = 0.534 + 0.466 * clamp((n1 - 0.25) / 0.75, 0, 1); A.n1 = [n1, n1]; A.n2 = [n2, n2];
  systems(0); applyAnim(); syncCtl(); shadowDirty = true; dirty = true;
}
function leavePof() {
  PO.g.visible = PO.body.visible = false; groundPose(); syncPlanes();
  PF.gust = 0; PF.dAl = 0; PF.dAlV = 0; CHT.hx = null;
  Object.keys(PO.L).forEach(k => { PO.L[k].on = false; PO.L[k].el.style.visibility = 'hidden'; });
  setAir(false); setPhase('park'); A.gear = 1; A.flap = 0; A.pitch = 0; A.ths = A.thsCmd;
  /* am Standplatz sofort im Ruhezustand */
  A.n1 = [0, 0]; A.n2 = [0, 0]; A.door = A.doorCmd; A.cargo = 0; A.sb = 0; A.gs = 0;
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
    const R = PR, M = R.M, k0 = R.conf, xm = R.aI > 23.5 || LESSONS[PF.lesson].id === 'tstall' ? 40 : 24;
    const A1 = cAxes(g, { x0: -4, x1: xm, y0: -0.4, y1: 2.5, xt: xm > 24 ? [0, 10, 20, 30, 40] : [0, 5, 10, 15, 20], yt: [0, 0.5, 1, 1.5, 2, 2.5], fx: v => v + '°', fy: v => nf(v, 1), xl: 'Angle of attack α', yl: 'Lift coefficient CL' });
    const { P, X, Y } = A1, crv = (k, m) => { const pts = []; for (let a = -4; a <= xm + 0.001; a += 0.25) pts.push([X(a), Y(pfCL(a, k, m).cl)]); return pts; };
    cClip(g, P);
    for (let k = 0; k < 4; k++) if (k !== k0 || M > 0.3) cLine(g, crv(k, 0.2), KC.gray, 1.5);
    const clr = R.Lreq / (R.q * AERO.S);
    cLine(g, [[P.l, Y(clr)], [P.r, Y(clr)]], KC.t2, 1, [4, 4]);
    const vl = [['α crit ' + nf(R.ac, 1) + '°', R.ac]];
    if (PF.law) vl.push(['Shaker', R.prot.floor], ['Pusher', R.prot.max]);
    vl.forEach(q => cLine(g, [[X(q[1]), P.t], [X(q[1]), P.b]], KC.t2, 1, [4, 4]));
    cLine(g, crv(k0, M), KC.blue, 2);
    g.restore();
    /* Namen am rechten Ende der Kurven, die aktuelle Stellung zuerst; was sich überdecken würde, entfällt */
    const ends = [[AERO.name[k0], Y(pfCL(xm, k0, M).cl), KC.t1]];
    for (let k = 3; k >= 0; k--) if (k !== k0 || M > 0.3) ends.push([AERO.name[k], Y(pfCL(xm, k, 0.2).cl), KC.t2]);
    const used = [];
    ends.forEach(q => { const y = clamp(q[1], P.t + 6, P.b - 6); if (used.some(u => Math.abs(u - y) < 12)) return; used.push(y); cTag(g, q[0], P.r - 1, y, 'right', q[2]); });
    cTag(g, 'CL needed ' + nf(clr, 2), P.l + 5, Y(clr) + (Y(clr) > P.t + 16 ? -9 : 9), 'left');
    vl.forEach((q, i) => cTag(g, q[0], X(q[1]) + (i ? -3 : 3), P.b - 8 - i * 15, i ? 'right' : 'left'));
    cDot(g, X(R.aI), Y(R.cl), KC.blue, 5);
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const a = clamp(A1.Xi(CHT.hx), -4, xm), c = pfCL(a, k0, M); cCross(g, P, X(a)); cDot(g, X(a), Y(c.cl), KC.blue, 4);
      cTip(tipRow(KC.blue, 'α ' + nf(a, 1) + '° · CL ' + nf(c.cl, 2)) + (a > c.ac ? tipRow(null, 'Flow separated') : ''), X(a), Y(c.cl));
    }
    cLegend([['Flaps ' + AERO.name[k0] + ' at M ' + nf(M, 2), KC.blue], ['other settings, M 0.2', KC.gray], ['CL needed', KC.t2, 'dash'], ['current', KC.blue, 'dot']]);
    CHT.cap.innerHTML = 'Critical angle of attack <b>' + nf(R.ac, 1) + '°</b>, C<sub>L,max</sub> <b>' + nf(R.cmax, 2) + '</b>' + (M > 0.4 ? ' (at low Mach number ' + nf(AERO.conf[k0][2], 2) + ')' : '') + '. For ' + nf(PF.mass, 1) + ' t and ' + Math.round(R.ias) + ' kt you need: C<sub>L</sub> <b>' + nf(clr, 2) + '</b>, so α <b>' + nf(R.al, 1) + '°</b>.';
  },
  /* Widerstand über der Fahrt: gesamt, parasitär, induziert */
  drag(g) {
    const R = PR, st = Object.assign({}, PF, { prim: 'ias', dAl: 0, gust: 0 }), vs = R.vsn;
    const vM = mToCas(0.78, R.at.p) / KT, x0 = Math.max(60, Math.floor((vs - 8) / 20) * 20), x1 = Math.min(320, Math.ceil(Math.max(vM, R.ias + 20) / 20) * 20);
    const pts = []; for (let i = 0; i <= 100; i++) { st.ias = lerp(Math.max(x0, vs), x1, i / 100); const r = pfSolve(st); if (r.lim) continue; pts.push({ v: st.ias, D: r.D / 1000, p: r.q * AERO.S * (r.cd0 + r.cdw) / 1000, i: r.q * AERO.S * r.cdi / 1000, ld: r.ld }); }
    if (pts.length < 3) return;
    const md = pts.reduce((m, s) => s.D < m.D ? s : m, pts[0]), dmax = Math.min(Math.max.apply(null, pts.map(s => s.D)), md.D * 2.6), ys = nice(dmax, 4), y1 = Math.ceil(dmax / ys) * ys;
    const xs = x1 - x0 > 200 ? 50 : 40, A1 = cAxes(g, { x0, x1, y0: 0, y1, xt: ticks(x0, x1, xs), yt: ticks(0, y1, ys), fx: v => String(v), fy: v => ys < 1 ? nf(v, 1) : String(Math.round(v)), xl: 'Speed IAS (kt)', yl: 'Drag (kN)' });
    const { P, X, Y } = A1;
    g.fillStyle = 'rgba(140,156,171,.07)'; g.fillRect(P.l + 1, P.t, X(md.v) - P.l - 1, P.b - P.t);
    cClip(g, P);
    const refs = [['V_S ' + Math.round(vs), vs]]; if (290 < x1) refs.push(['V_MO', 290]); const mmo = mToCas(0.74, R.at.p) / KT; if (mmo < x1 && mmo < 290) refs.push(['M_MO', mmo]);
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
      cTip(tipRow(null, Math.round(s.v) + ' kt · L/D ' + nf(s.ld, 1)) + tipRow(KC.blue, 'total ' + nf(s.D, 1) + ' kN') + tipRow(KC.orange, 'parasite ' + nf(s.p, 1) + ' kN') + tipRow(KC.aqua, 'induced ' + nf(s.i, 1) + ' kN'), X(s.v), Y(Math.min(s.D, y1)));
    }
    cLegend([['total', KC.blue], ['parasite', KC.orange], ['induced', KC.aqua], ['current', KC.t1, 'dot']]);
    CHT.cap.innerHTML = 'V<sub>MD</sub> ≈ <b>' + Math.round(md.v) + ' kt</b>, there L/D ≈ <b>' + nf(md.ld, 1) + '</b>. Now ' + Math.round(R.ias) + ' kt: L/D <b>' + nf(R.ld, 1) + '</b>, drag <b>' + kN(R.D) + '</b>' +
      (R.ias < md.v - 3 ? '. Back side of the curve: slower means more thrust.' : '.') + (R.cdw * R.q * AERO.S > 400 ? ' Wave drag <b>' + kN(R.cdw * R.q * AERO.S) + '</b>.' : '');
  },
  /* Buffet-Grenzen über Machzahl und Höhe */
  mach(g) {
    const R = PR, key = PF.mass.toFixed(1);
    if (!CHT.env[key]) CHT.env = { [key]: { a: pfEnvelope(PF.mass, 1), b: pfEnvelope(PF.mass, 1.3) } };
    const E = CHT.env[key], A1 = cAxes(g, { x0: 0.3, x1: 0.9, y0: 100, y1: 500, xt: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], yt: [100, 150, 200, 250, 300, 350, 400, 450, 500], fx: v => nf(v, 1), fy: v => String(v), xl: 'Mach number', yl: 'Flight level FL', pl: 34 });
    const { P, X, Y } = A1, top = e => e.filter(q => q.lo != null).pop();
    const loop = e => { const a = e.filter(q => q.lo != null); return a.map(q => [X(q.lo), Y(q.h / 100)]).concat(a.slice().reverse().map(q => [X(q.hi), Y(q.h / 100)])); };
    cClip(g, P);
    const vmo = []; for (let h = 10000; h <= 51000; h += 500) vmo.push([X(casToM(290 * KT, isa(h).p)), Y(h / 100)]);
    cLine(g, vmo, KC.t2, 1, [4, 4]); cLine(g, [[X(0.74), P.t], [X(0.74), P.b]], KC.t2, 1, [4, 4]);
    cLine(g, loop(E.b), KC.orange, 2); cLine(g, loop(E.a), KC.blue, 2);
    g.restore();
    cTag(g, 'MMO', X(0.74) + 3, P.t + 6, 'left'); cTag(g, 'VMO', X(casToM(290 * KT, isa(14000).p)) - 3, Y(140), 'right');
    const t1 = top(E.a), t2 = top(E.b);
    if (t1) cTag(g, 'FL ' + Math.round(t1.h / 100), X((t1.lo + t1.hi) / 2), Y(t1.h / 100) - 9, 'center', KC.t1);
    const ok = PF.alt >= 10000; if (ok) cDot(g, X(clamp(R.M, 0.3, 0.9)), Y(PF.alt / 100), KC.t1, 5);
    if (CHT.hx != null && CHT.hy != null && CHT.hy > P.t && CHT.hy < P.b) {
      const fl = clamp((P.b - CHT.hy) / (P.b - P.t) * 400 + 100, 100, 500), h = Math.round(fl * 100 / 500) * 500, q1 = E.a.filter(q => q.h === h)[0], q2 = E.b.filter(q => q.h === h)[0];
      g.save(); g.strokeStyle = 'rgba(227,234,240,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(P.l, Math.round(Y(h / 100)) + 0.5); g.lineTo(P.r, Math.round(Y(h / 100)) + 0.5); g.stroke(); g.restore();
      const f = q => q && q.lo != null ? 'M ' + nf(q.lo, 2) + '–' + nf(q.hi, 2) : 'no flight possible';
      cTip(tipRow(null, 'FL ' + Math.round(h / 100)) + tipRow(KC.blue, '1 g: ' + f(q1)) + tipRow(KC.orange, '1.3 g: ' + f(q2)), CHT.hx, Y(h / 100));
    }
    cLegend([['Buffet limits 1 g', KC.blue], ['with 0.3 g margin (1.3 g)', KC.orange], ['MMO, VMO', KC.t2, 'dash'], ['current', KC.t1, 'dot']]);
    CHT.cap.innerHTML = 'At <b>' + nf(PF.mass, 1) + ' t</b> the buffet limits meet at <b>FL ' + (t1 ? Math.round(t1.h / 100) : '–') + '</b>, with 0.3 g margin at <b>FL ' + (t2 ? Math.round(t2.h / 100) : '–') + '</b>.' +
      (ok ? ' Now M ' + nf(R.M, 2) + ' at ' + ftTxt(PF.alt) + ': buffet starts at <b>' + nf(R.nBuf, 2) + ' g</b>.' : ' Below FL 100 the point is not drawn.');
  },
  /* Kurvenflug: Lastvielfaches und Anstieg der Überziehgeschwindigkeit */
  turn(g) {
    const R = PR, A1 = cAxes(g, { x0: 0, x1: 80, y0: 1, y1: 5, xt: [0, 15, 30, 45, 60, 75], yt: [1, 2, 3, 4, 5], fx: v => v + '°', fy: v => String(v), xl: 'Bank φ', yl: 'Factor' });
    const { P, X, Y } = A1, n = p => 1 / Math.cos(p * D2R), pts = f => { const a = []; for (let p = 0; p <= 80; p += 1) a.push([X(p), Y(Math.min(5.3, f(p)))]); return a; };
    cClip(g, P);
    cLine(g, [[P.l, Y(3)], [P.r, Y(3)]], KC.t2, 1, [4, 4]); 
    cLine(g, pts(p => Math.sqrt(n(p))), KC.orange, 2); cLine(g, pts(n), KC.blue, 2);
    g.restore();
    cTag(g, '3 g', P.l + 4, Y(3) - 9, 'left');
    const p0 = R.phi; cDot(g, X(p0), Y(Math.sqrt(n(p0))), KC.orange, 4.5); cDot(g, X(p0), Y(Math.min(5, n(p0))), KC.blue, 5);
    const tasK = R.tas / KT;
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const p = clamp(Math.round(A1.Xi(CHT.hx)), 0, 80), nn = n(p), rr = p > 0 ? R.tas * R.tas / (G0 * Math.tan(p * D2R)) : Infinity;
      cCross(g, P, X(p)); cDot(g, X(p), Y(Math.min(5, nn)), KC.blue, 3.5); cDot(g, X(p), Y(Math.sqrt(nn)), KC.orange, 3.5);
      cTip(tipRow(null, 'φ ' + p + '°') + tipRow(KC.blue, 'n ' + nf(nn, 2) + ' g') + tipRow(KC.orange, 'V_S × ' + nf(Math.sqrt(nn), 2)) + (p > 0 ? tipRow(null, 'Radius ' + nf(rr / 1000, 1) + ' km') : ''), X(p), Y(Math.min(5, nn)));
    }
    cLegend([['Load factor n = 1/cos φ', KC.blue], ['Factor on V_S = √n', KC.orange], ['Load limit 3 g', KC.t2, 'dash']].map(q => [sub(q[0]), q[1], q[2]]));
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
    const R = PR, Wd = CHT.w, Hd = CHT.h, k = R.conf, cf = CONF[k], sl = 0, fl = Math.min(1, cf[1] / 30);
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
setFuel(); syncPlanes();
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim(); drawDU(0);
systems(0); applyAnim(); duT = -1e9; drawDU(0);
$('load').classList.add('done');
window.PC24 = {
  camera, controls, scene, renderer, comps, byId, T, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, groundPose,
  setMode, showSysDoc, loadLesson, SYSDOC, LESSONS, PF, pr: () => PR, drawChart, setPF: o => { Object.assign(PF, o); PR = pfSolve(PF); pofSync(); },
  adv: (n, dt) => { for (let i = 0; i < n; i++) { step(dt || 0.05); stepCam(dt || 0.05); } shadowDirty = true; dirty = true; syncLive(); },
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
