/* Airbus A350-900, interaktives Lehrmodell */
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
/* Bodenlage nach Airbus (Bodenfreiheiten Bild 2-3-0, 140 t): Türschwellen 5,04 m (Tür 1) bis 5,28 m (Tür 4) über Grund, Rumpfunterkante 2,45 m,
   Radom 3,95 m. Das Flugzeug steht also leicht kopflastig; das Vorfeld wird um GPITCH gegen das Flugzeug geneigt (siehe 01b-env). */
const GY = -5.43, GPITCH = 0.0044;
const gnd = x => GY - GPITCH * x;        // Bodenhöhe unter der Station x, im Flugzeugsystem
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-20, 8, 35);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(28, -0.6, 0);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.4; controls.maxDistance = 300;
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
  if (o.nrm) { const n = g.attributes.normal; let q = 0; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const v = o.nrm(us[i], vs[j]); n.setXYZ(q++, v[0], v[1], v[2]); } }
  else if (o.seam) {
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
   Airbus A350-900: Gesamtlänge 66,80 m (bis zu den Spitzen des Höhenleitwerks), Rumpf 65,26 m lang, 5,96 m breit und 6,09 m hoch.
   Umriss aus dem Airbus-Handbuch «Aircraft Characteristics – Airport and Maintenance Planning» (Rev. 17, Juli 2026) abgegriffen:
   Seitenansicht Bild 2-2-0 Blatt 1 (Oberkante FT, Unterkante FB), Draufsicht Blatt 2 (halbe Breite FW). Die Seitenansicht ist rund 0,6 %
   zu lang gezeichnet und wurde auf die bemasste Rumpflänge gestaucht (Türpositionen stimmen danach auf 5 cm). */
const LEN = 65.26, LOA = 66.80;
/* Bug bis x = 12 m im Abstand 0,2 m abgegriffen (leicht geglättet); die Radomspitze liegt 1,45 m unter der Rumpfmitte (Airbus: Radom 3,95 m
   über Grund). Für eine runde Spitze ohne Knick wird über u = Wurzel(x) interpoliert. */
const rootTab = a => { const f = pchip(a.map(p => [Math.sqrt(p[0]), p[1]])); return x => f(Math.sqrt(Math.max(0, x))); };
const FT_N = rootTab([[0, -1.45], [0.01, -1.3362], [0.025, -1.273], [0.05, -1.2037], [0.1, -1.1063], [0.15, -1.0293], [0.2, -0.9621], [0.25, -0.9028], [0.3, -0.8486], [0.35, -0.7964], [0.4, -0.7443], [0.45, -0.6912], [0.5, -0.6384], [0.55, -0.587], [0.6, -0.538], [0.8, -0.35], [1, -0.18], [1.2, -0.029], [1.4, 0.123], [1.6, 0.293], [1.8, 0.471], [2, 0.659], [2.2, 0.873], [2.4, 1.096], [2.6, 1.293], [2.8, 1.462], [3, 1.605], [3.2, 1.73], [3.4, 1.846], [3.6, 1.945], [3.8, 2.034], [4, 2.114], [4.2, 2.195], [4.4, 2.284], [4.6, 2.355], [4.8, 2.409], [5, 2.462], [5.2, 2.516], [5.4, 2.57], [5.6, 2.614], [5.8, 2.659], [6, 2.712], [6.2, 2.757], [6.4, 2.784], [6.6, 2.802], [6.8, 2.829], [7, 2.864], [7.2, 2.9], [7.4, 2.927], [7.6, 2.945], [7.8, 2.962], [8, 2.98], [8.2, 2.998], [8.6, 3.01], [9, 3.035], [9.4, 3.045], [12, 3.045]]);
const FB_N = rootTab([[0, -1.45], [0.01, -1.5644], [0.025, -1.6265], [0.05, -1.6879], [0.1, -1.7596], [0.15, -1.8089], [0.2, -1.8498], [0.25, -1.8855], [0.3, -1.9172], [0.35, -1.9471], [0.4, -1.9763], [0.45, -2.0053], [0.5, -2.0339], [0.55, -2.0618], [0.6, -2.0887], [0.65, -2.115], [0.7, -2.1408], [0.75, -2.1658], [0.8, -2.1898], [0.85, -2.2129], [0.9, -2.2351], [0.95, -2.2568], [1, -2.2782], [1.05, -2.2991], [1.1, -2.3197], [1.15, -2.3398], [1.2, -2.3595], [1.25, -2.3788], [1.3, -2.3977], [1.35, -2.4161], [1.4, -2.4339], [1.45, -2.4511], [1.5, -2.4677], [1.55, -2.484], [1.6, -2.5001], [1.65, -2.516], [1.7, -2.5317], [1.75, -2.5472], [1.8, -2.5626], [1.85, -2.5778], [1.9, -2.5929], [1.95, -2.6078], [2, -2.6223], [2.05, -2.6367], [2.1, -2.6508], [2.15, -2.6645], [2.2, -2.6774], [2.25, -2.6897], [2.3, -2.7015], [2.35, -2.7126], [2.4, -2.723], [2.6, -2.759], [2.8, -2.785], [3, -2.803], [3.2, -2.83], [3.4, -2.861], [3.6, -2.884], [3.8, -2.902], [4, -2.92], [4.4, -2.955], [4.8, -2.991], [5.2, -3.012], [5.6, -3.024], [6, -3.04], [6.4, -3.045], [12, -3.045]]);
const FW_N = rootTab([[0, 0], [0.01, 0.108], [0.025, 0.1683], [0.05, 0.2325], [0.1, 0.3169], [0.15, 0.3791], [0.2, 0.4311], [0.25, 0.4761], [0.3, 0.5164], [0.35, 0.5542], [0.4, 0.5908], [0.45, 0.627], [0.5, 0.6624], [0.55, 0.6967], [0.6, 0.7297], [0.65, 0.7614], [0.7, 0.7922], [0.75, 0.8221], [0.8, 0.8512], [0.85, 0.8796], [0.9, 0.9074], [0.95, 0.9344], [1, 0.9608], [1.05, 0.9865], [1.1, 1.0116], [1.15, 1.0361], [1.2, 1.0602], [1.25, 1.0838], [1.3, 1.107], [1.35, 1.1298], [1.4, 1.152], [1.6, 1.238], [1.8, 1.312], [2, 1.386], [2.2, 1.468], [2.4, 1.542], [2.6, 1.607], [2.8, 1.672], [3, 1.738], [3.2, 1.796], [3.4, 1.845], [3.6, 1.902], [3.8, 1.96], [4, 2.009], [4.2, 2.066], [4.4, 2.124], [4.6, 2.173], [4.8, 2.222], [5, 2.267], [5.2, 2.308], [5.4, 2.349], [5.6, 2.39], [5.8, 2.427], [6, 2.468], [6.2, 2.517], [6.4, 2.558], [6.6, 2.591], [6.8, 2.624], [7, 2.657], [7.2, 2.689], [7.4, 2.718], [7.6, 2.743], [7.8, 2.767], [8, 2.792], [8.2, 2.821], [8.4, 2.845], [8.8, 2.878], [9.2, 2.911], [9.6, 2.936], [10, 2.956], [10.4, 2.975], [10.8, 2.98], [12, 2.98]]);
/* Heck: Oberkante sinkt ab x = 49 unter die Seitenflosse, Unterkante steigt ab x = 44 gerade an (Bodenfreiheit beim Rotieren); der Konus
   endet in einer kleinen senkrechten Schneide mit dem APU-Auslass (y 1,0 bis 1,55). */
const FT_T = pchip([[12, 3.045], [48.5, 3.045], [50, 3.035], [52, 2.97], [54, 2.83], [56, 2.66], [58, 2.48], [60, 2.29], [62, 2.07], [64, 1.80], [65.26, 1.55]]);
const FB_T = pchip([[12, -3.045], [44.0, -3.045], [45.5, -3.01], [47, -2.91], [48.5, -2.76], [50, -2.55], [52, -2.20], [54, -1.75], [56, -1.28], [58, -0.79], [60, -0.32], [62, 0.17], [64, 0.67], [65.26, 1.0]]);
const FW_T = pchip([[12, 2.98], [49.5, 2.98], [50.5, 2.93], [51.5, 2.83], [52.5, 2.69], [53.5, 2.52], [54.5, 2.33], [55.5, 2.12], [56.5, 1.90], [57.5, 1.68], [58.5, 1.46], [59.5, 1.25], [60.5, 1.05], [61.5, 0.86], [62.5, 0.68], [63.5, 0.51], [64.5, 0.35], [65.26, 0.22]]);
const tailMix = (fn, ft) => x => x <= 12 ? fn(x) : ft(x);
const FT = tailMix(FT_N, FT_T), FB = tailMix(FB_N, FB_T), FW = tailMix(FW_N, FW_T);
/* Exponent der Superellipse: 2 = Ellipse, oben wie unten. Geprüft an den Cockpitfenstern: Foto von vorn und Airbus-Rendering von der
   Seite passen nur mit der Ellipse zusammen (ein schlankerer Querschnitt schob die Seitenfenster 15 bis 30 cm nach hinten). */
const NU = pchip([[0, 2.0], [65.26, 2.0]]);
const NL = pchip([[0, 2.0], [65.26, 2.0]]);
function sec(x) { const t = FT(x), b = FB(x); return { w: Math.max(1e-4, FW(x)), yc: (t + b) / 2, hh: Math.max(1e-4, (t - b) / 2), nu: NU(x), nl: NL(x) }; }
/* Punkt auf der Rumpfhaut: t = Umfangswinkel (0 = links, PI/2 = oben, PI = rechts, -PI/2 = unten), off = Abstand nach aussen */
function fpt(x, t, off) {
  const s = sec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? s.nu : s.nl, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = s.yc + s.hh * b, z = s.w * a;
  if (off) { const nz = spow(a, n - 1) / s.w, ny = spow(b, n - 1) / s.hh, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
/* Flächennormale der Rumpfhaut aus der Formel: keine sichtbaren Kanten an den Stössen getrennter Netze */
function fnrm(x, t) {
  const e = 2e-3, a = fpt(x, t + e), b = fpt(x, t - e), c = fpt(Math.min(LEN, x + e), t), d = fpt(Math.max(1e-4, x - e), t);
  const ux = c[0] - d[0], uy = c[1] - d[1], uz = c[2] - d[2], vy = a[1] - b[1], vz = a[2] - b[2];
  const nx = uy * vz - uz * vy, ny = -ux * vz, nz = ux * vy, l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}
const fv3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
function halfW(x, y, inset) { const s = sec(x), q = (y - s.yc) / s.hh, n = q >= 0 ? s.nu : s.nl, aq = Math.abs(q); return aq >= 1 ? 0 : Math.max(0, s.w * Math.pow(1 - Math.pow(aq, n), 1 / n) - (inset || 0)); }
function yOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, q = Math.min(1, Math.abs(z) / s.w), h = s.hh * Math.pow(1 - Math.pow(q, n), 1 / n); return up ? s.yc + h : s.yc - h; }
function tOf(x, y, side) { const s = sec(x), q = clamp((y - s.yc) / s.hh, -1, 1), n = q >= 0 ? s.nu : s.nl, a = Math.asin(spow(q, n / 2)); return side > 0 ? a : PI - a; }
function tOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, a = Math.acos(spow(clamp(z / s.w, -1, 1), n / 2)); return up ? a : (-a < -PI / 2 ? TAU - a : -a); }
function tOfP(x, y, z) { const s = sec(x), a = (y - s.yc) / s.hh, b = z / s.w, n = a >= 0 ? s.nu : s.nl; let t = Math.atan2(spow(a, n / 2), spow(b, n / 2)); if (t < -PI / 2) t += TAU; return t; }
const NT = LOW ? 112 : 160;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const FLOOR = -0.40;                      // Oberkante Kabinenboden (Airbus-Querschnitt Bild 2-5-0); Türschwellen 5,0 bis 5,3 m über Grund
const CFLOOR = -2.45;                     // Frachtraumboden (Schwelle der Frachttüren 3,08 bzw. 3,31 m über Grund)
const XN = 9.0;                           // Stoss zwischen Bugsektion (eigene, feinere Textur) und Rumpf
const skinUV = (xx, t) => [(xx - XN) / (LEN - XN), (t + PI / 2) / TAU];
const noseUV = (xx, t) => [xx / XN, (t + PI / 2) / TAU];
const GEARX = { nose: 4.63, main: 33.29 };   // Bugrad 4,63 m hinter der Nase, Radstand 28,66 m (Airbus Bild 2-2-0)
/* ====================== UMGEBUNG: STANDPLATZ AM FLUGHAFEN ZÜRICH ======================
   Klarer Tag. Aussenstandplatz auf dem Vorfeld: Betonplatten, gelbe Rollführungslinie mit Haltemarke, rote Geräte-Sperrlinie,
   Servicestrasse. Dahinter ein Dock, der Tower, Hangars, bewaldete Hügel und am Horizont die Alpen im Dunst.
   Die Umgebung bleibt gedämpft und ruhig, damit das Flugzeug im Vordergrund steht. */
const ENV = { g: new T.Group(), gse: new T.Group(), gpu: new T.Group() };
scene.add(ENV.g); ENV.g.add(ENV.gse, ENV.gpu);
ENV.g.rotation.z = -GPITCH;                // das Flugzeug steht leicht kopflastig: das Vorfeld ist im Flugzeugsystem um 0,55° geneigt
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
const sun = new T.DirectionalLight(0xfff1df, 1.3); sun.position.set(38 - 30 * 1.9, 62 * 1.6, 34 * 1.9); sun.target.position.set(38, -3, 0); scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 2048 : 4096, LOW ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 46, bottom: -46, near: 40, far: 240 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.045; sun.shadow.radius = 2.0;
const rim = new T.DirectionalLight(0xbcd4f0, 0.35); rim.position.set(70, 18, -55); scene.add(rim);

/* ---------- Boden: Gras, Rollwege, Vorfeld aus Betonplatten ---------- */
const APRON = { x0: -90, x1: 200, z0: -170, z1: 170 };
(function () {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Gras und Rollwege als grosse, grobe Textur */
  const N = 1024, S = 3400, cg = document.createElement('canvas'); cg.width = cg.height = N; const q = cg.getContext('2d');
  q.fillStyle = '#5f6d4e'; q.fillRect(0, 0, N, N);
  for (let i = 0; i < 26000; i++) { const g = rnd(); q.fillStyle = g < 0.5 ? 'rgba(84,98,64,.18)' : 'rgba(140,150,110,.12)'; q.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 4, 2 + rnd() * 4); }
  const W2P = (x, z) => [(x + S / 2) / S * N, (z + S / 2) / S * N];
  const rect = (x0, x1, z0, z1, col) => { const a = W2P(x0, z0), b = W2P(x1, z1); q.fillStyle = col; q.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
  rect(APRON.x0 - 30, APRON.x1 + 20, APRON.z0 - 120, APRON.z1 + 160, '#73777b');      // weitere Vorfeldflächen
  rect(160, 205, -1200, 1200, '#7d8186');                                               // Rollweg hinter dem Stand
  rect(420, 480, -1200, 1200, '#6f7378');                                               // Piste in der Ferne
  rect(-300, -100, -1200, 1200, '#7f8387');                                             // Vorfeld vor dem Dock
  const tg = new T.CanvasTexture(cg); tg.encoding = T.sRGBEncoding; tg.anisotropy = MAXANI;
  const gnd = new T.Mesh(new T.PlaneGeometry(S, S), new T.MeshStandardMaterial({ map: tg, roughness: 0.96, metalness: 0 }));
  gnd.rotation.x = -PI / 2; gnd.position.set(0, GY - 0.03, 0); gnd.receiveShadow = true; ENV.g.add(gnd);

  /* Betonplatten 5 m x 5 m mit Fugen, leicht fleckig; eine Kachel = 20 m */
  const M = 1024, cc = document.createElement('canvas'); cc.width = cc.height = M; const x = cc.getContext('2d');
  x.fillStyle = '#74787d'; x.fillRect(0, 0, M, M);
  for (let i = 0; i < 16; i++) { const px = (i % 4) * M / 4, pz = Math.floor(i / 4) * M / 4, g = 112 + rnd() * 18 | 0; x.fillStyle = 'rgba(' + g + ',' + (g + 3) + ',' + (g + 6) + ',.55)'; x.fillRect(px, pz, M / 4, M / 4); }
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
  [[38, 0, 86, 17], [38, 0, 26, 74]].forEach(r => { const m = new T.Mesh(new T.PlaneGeometry(r[2], r[3]), mS); m.rotation.x = -PI / 2; m.position.set(r[0], GY + 0.002, r[1]); m.renderOrder = -5; ENV.g.add(m); ENV.contact.push(m); });
})();

/* ---------- Standmarkierung (eine transparente Textur über dem Beton) ----------
   Gelb: Rollführungslinie mit Bogen vom Rollweg, Haltemarke am Bugrad mit Typ, Standnummer. Rot: Geräte-Sperrlinie.
   Weiss: Servicestrasse vor der Nase und Abstellflächen für Bodengeräte. */
const STAND = { name: 'E27', x0: -40, x1: 260, z0: -70, z1: 70, stopX: GEARX.nose };
(function () {
  const K = LOW ? 10 : 16, W = (STAND.x1 - STAND.x0) * K, H = (STAND.z1 - STAND.z0) * K;
  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const q = cvs.getContext('2d');
  const P = (x, z) => [(x - STAND.x0) * K, (STAND.z1 - z) * K];
  const YEL = '#e7b21a', RED = '#c8322c', WHT = '#eceeef';
  const poly = (pts, col, w, dash) => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.strokeStyle = col; q.lineWidth = w * K; q.setLineDash(dash ? dash.map(v => v * K) : []); q.stroke(); q.setLineDash([]); };
  q.lineCap = 'butt'; q.lineJoin = 'round';
  /* Rollführungslinie: vom Rollweg (x = 182) im Bogen auf die Mittellinie, gerade bis zur Haltemarke */
  const lead = [[STAND.stopX, 0]]; for (let a = 0; a <= 40; a++) { const t = a / 40 * PI / 2; lead.push([182 + 50 * Math.sin(t), -50 + 50 * Math.cos(t)]); }
  poly(lead, 'rgba(25,26,28,.30)', 0.40); poly(lead, YEL, 0.18);
  poly([[232, -70], [232, 70]], 'rgba(25,26,28,.30)', 0.40); poly([[232, -70], [232, 70]], YEL, 0.18);     // Mittellinie des Rollwegs, dunkel eingefasst
  /* Haltemarke quer zur Linie, mit Typenbezeichnung für den Piloten lesbar (Blick nach vorn = -x) */
  poly([[STAND.stopX, -1.6], [STAND.stopX, 1.6]], YEL, 0.25);
  const txt = (s, x, z, size, col, rot, bg) => {
    const r = P(x, z); q.save(); q.translate(r[0], r[1]); q.rotate(rot); q.font = '700 ' + size * K + 'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
    q.textAlign = 'center'; q.textBaseline = 'middle';
    if (bg) { const w = q.measureText(s).width + size * K * 0.5; q.fillStyle = bg; q.fillRect(-w / 2, -size * K * 0.62, w, size * K * 1.24); }
    q.fillStyle = col; q.fillText(s, 0, 0); q.restore();
  };
  txt('A350-900', STAND.stopX - 1.3, -3.2, 0.9, YEL, -PI / 2);
  txt(STAND.name, 100, 0, 5.0, YEL, -PI / 2, '#22262a');                       // Standnummer auf der Führungslinie, vom Cockpit lesbar
  /* Geräte-Sperrlinie (rot) um die Flugzeugfläche, Servicestrasse vor der Nase */
  poly([[-5, -40], [84, -40], [84, 40], [-5, 40], [-5, -40]], RED, 0.15);
  poly([[-9, -60], [-9, 60]], WHT, 0.15); poly([[-19, -60], [-19, 60]], WHT, 0.15); poly([[-14, -60], [-14, 60]], WHT, 0.12, [3, 3]);
  /* Abstellflächen für Bodengeräte, weiss umrandet mit Schrägschraffur */
  [[10, 28, 44, 54], [28, 46, 44, 54], [10, 28, -54, -44]].forEach(b => {
    poly([[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]], [b[0], b[2]]], WHT, 0.12);
  });
  txt('GSE', 19, 49, 1.6, WHT, 0); txt('GSE', 37, 49, 1.6, WHT, 0); txt('GSE', 19, -49, 1.6, WHT, PI);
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
  [[47.0, 33.6], [47.0, -33.6], [19.0, 9.8], [19.0, -9.8], [67.6, 0], [-1.6, 0]].forEach(p => {
    cones.push(cyl(0.035, 0.17, 0.72, 'y', p[0], GY + 0.40, p[1], 16)); bands.push(cyl(0.085, 0.115, 0.12, 'y', p[0], GY + 0.47, p[1], 16, true));
    bases.push(box(0.42, 0.04, 0.42, p[0], GY + 0.02, p[1]));
  });
  ENV.gse.add(new T.Mesh(merge(cones), mCone), new T.Mesh(merge(bands), mBand), new T.Mesh(merge(bases), mBase));
  /* Radkeile vor und hinter den Rädern (gelb) */
  const ch = [], mCh = new T.MeshStandardMaterial({ color: lin(0xd9a81c), roughness: 0.7 });
  [[GEARX.nose, 0.75]].forEach(p => { [-0.72, 0.72].forEach(dx => ch.push(box(0.22, 0.16, 1.2, p[0] + dx - 0.05, GY + 0.08, 0))); });
  [5.30, -5.30].forEach(z => [-1.80, 1.80].forEach(dx => ch.push(box(0.3, 0.22, 2.2, GEARX.main + dx - 0.05, GY + 0.11, z))));
  ENV.gse.add(new T.Mesh(merge(ch), mCh));
  ENV.gse.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  /* Bodenstromgerät rechts vor dem Bug mit Kabel zur Steckdose unter dem Bug (nur bei Bodenstrom) */
  const mG = new T.MeshStandardMaterial({ color: lin(0xd8dcdf), roughness: 0.55 }), mD = new T.MeshStandardMaterial({ color: lin(0x2a2e33), roughness: 0.7 });
  ENV.gpu.add(new T.Mesh(merge([rbox(2.6, 1.3, 1.4, 0.08, 1.2, GY + 0.95, -4.6), box(2.5, 0.12, 1.3, 1.2, GY + 0.26, -4.6)]), mG));
  ENV.gpu.add(new T.Mesh(merge([cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -5.28, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -5.28, 12)]), mD));
  const cab = new T.CatmullRomCurve3([V(1.4, GY + 1.0, -3.88), V(2.4, GY + 0.06, -3.2), V(3.6, GY + 0.06, -1.4), V(3.9, -2.7, -0.9)]);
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
  m.rotation.x = -PI / 2; m.position.set(38, -330, 0); m.renderOrder = -8; m.frustumCulled = false; m.visible = false; scene.add(m);
  return { m, tex };
})();
/* Boden oder Flug: Flughafen und Bodengeräte aus, Wolkendecke ein, Dunst weiter weg */
function setAir(on) {
  ENV.g.visible = !on; CLOUDS.m.visible = !!on;
  scene.fog.near = on ? 320 : 160; scene.fog.far = on ? 2300 : 2600;
}
/* ====================== RUMPF, RADOM, TÜREN, VERKLEIDUNG ====================== */
/* Lackierung ATPLReady «Horizont», von Dejan am 14.12.2026 für alle Flugzeuge gewählt (Vorlage: A321neo des Projekts): weisser Rumpf über
   nachtblauem Bauch, ein signalblaues Band wird nach hinten breiter und steigt vor der Seitenflosse über den Rumpfrücken; Heck, Leitwerk,
   Gondeln, Bauchverkleidung und Flügelspitzen nachtblau; Ring mit AR-Monogramm auf Leitwerk und Gondeln. */
const LIV = { navy: '#081446', sky: '#0868e2', night: '#0b1a47', tail: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Oberkante des dunklen Rumpfbodens in der Seitenansicht (x, y); hinter dem Flügel steigt sie mit der Pfeilung der Seitenflosse an */
const HZ = pchip([[2.0, -2.55], [4.0, -2.36], [7, -2.08], [11, -1.88], [17, -1.78], [26, -1.72], [36, -1.68], [42, -1.64], [46.5, -1.38], [49.8, -0.72], [52.3, 0.28], [54.3, 1.42], [56.0, 2.68], [57.4, 3.95], [70, 4.1]]);
const HZW = x => 0.13 + 0.66 * sstep(26, 51, x);                   // Höhe des hellblauen Bands darüber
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
const FUS = {};
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
/* Türen nach dem Airbus-Handbuch (Bild 2-2-0 und 2-7-0): Mitte x ab Nase; Türrahmen 1,26 m breit, Tür aussen rund 1,16 × 2,05 m.
   Vier Türpaare (Typ A). */
const DOORS = [{ n: 1, x: 6.82, w: 1.16, h: 2.05 }, { n: 2, x: 18.86, w: 1.16, h: 2.05 }, { n: 3, x: 37.93, w: 1.16, h: 2.05 }, { n: 4, x: 52.55, w: 1.16, h: 2.05 }];
DOORS.forEach(d => { d.y0 = FLOOR - 0.02; d.y1 = d.y0 + d.h; });
/* Frachttüren: vorn und hinten rechts (Öffnung 2,40 × 1,76 m, Mitte 11,68 bzw. 47,30 m), Bulk-Tür links (0,95 × 0,76 m, Mitte 49,99 m).
   Schwellen nach den Bodenfreiheiten: 3,08 m (vorn) und 3,31 m (hinten) über Grund. */
const CARGO = [{ x0: 10.405, x1: 12.955, y0: -2.40, y1: -0.64, side: -1, nm: 'Vordere Frachttür' }, { x0: 46.025, x1: 48.575, y0: -2.33, y1: -0.57, side: -1, nm: 'Hintere Frachttür' }, { x0: 49.515, x1: 50.465, y0: -2.30, y1: -1.50, side: 1, nm: 'Bulk-Frachttür' }];
/* Kabinenfenster: Teilung 0,635 m (25 Zoll), rund 0,29 × 0,46 m; Gruppen in der Airbus-Seitenansicht ausgemessen. [x des ersten Fensters, Anzahl] */
const WIN = { y0: FLOOR + 0.82, y1: FLOOR + 1.28, w: 0.29 }, WINX = [];
[[8.34, 13], [20.41, 27], [39.51, 19]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * 0.635); });
/* Cockpitfenster der linken Seite, alles aus einem Airbus-Foto genau von vorn (A350-900 im Hangar; Kamera aus Triebwerken, Fahrwerk,
   Seitenleitwerk und Rumpfumriss eingemessen, auf 2 px genau): Frontscheibe, Dichtungen der beiden Seitenfenster und Umriss der schwarzen
   Maske auf die Rumpfhaut zurückprojiziert, beide Seiten gemittelt (links und rechts auf 4 bis 10 mm gleich). Restabstand zu den
   Dichtungen im Foto im Mittel unter 1 cm. Gegenprobe am Airbus-Rendering von der Seite: Dessen Kamera lässt sich mit Bugumriss,
   Frontscheibe und Seitenfenstern gemeinsam einmessen (Seitenfenster auf 1 bis 2 cm, der Bugumriss wird dabei sogar genauer); die
   schwarze Maske, die dafür nicht benutzt wird, liegt dann auf 1 bis 5 cm auf dem Rendering (fit3/rpose10.py, resid.py, darkcmp.py).
   Die Seitenansicht der Airbus-Zeichnung ist hier schematisch (Seitenfenster rund 10 cm zu weit hinten). Pfosten zwischen den
   Seitenfenstern 7 cm wie im Rendering. Punkte (x, Umfangswinkel t), t = PI/2 oben, 0 links. Werkzeuge fit3/ (sidewin.py, rpose10.py). */
const CW_N = ["Frontscheibe", "Seitenfenster", "Hinteres Seitenfenster"];
const CW_PTS = [
  [[2.669,1.0965],[2.661,1.1174],[2.644,1.1396],[2.625,1.1619],[2.603,1.1843],[2.581,1.2070],[2.558,1.2300],[2.536,1.2534],[2.515,1.2772],[2.495,1.3014],[2.476,1.3259],[2.458,1.3506],[2.441,1.3758],[2.424,1.4011],[2.407,1.4268],[2.388,1.4530],[2.363,1.4783],[2.334,1.4976],[2.301,1.5099],[2.269,1.5150],[2.238,1.5172],[2.209,1.5177],[2.180,1.5177],[2.152,1.5177],[2.123,1.5176],[2.094,1.5173],[2.066,1.5169],[2.037,1.5162],[2.009,1.5155],[1.981,1.5141],[1.954,1.5111],[1.928,1.5062],[1.907,1.4966],[1.891,1.4822],[1.884,1.4612],[1.883,1.4369],[1.887,1.4098],[1.894,1.3817],[1.905,1.3527],[1.919,1.3232],[1.936,1.2938],[1.955,1.2644],[1.975,1.2351],[1.997,1.2063],[2.020,1.1779],[2.044,1.1497],[2.069,1.1221],[2.094,1.0953],[2.121,1.0690],[2.148,1.0428],[2.176,1.0177],[2.204,0.9932],[2.232,0.9694],[2.261,0.9462],[2.291,0.9250],[2.325,0.9090],[2.356,0.9027],[2.386,0.9055],[2.411,0.9147],[2.435,0.9250],[2.458,0.9361],[2.480,0.9473],[2.502,0.9589],[2.523,0.9709],[2.544,0.9830],[2.565,0.9953],[2.585,1.0079],[2.604,1.0207],[2.623,1.0338],[2.641,1.0471],[2.657,1.0615],[2.669,1.0776]],
  [[2.748,1.0057],[2.716,0.9950],[2.687,0.9805],[2.662,0.9643],[2.637,0.9474],[2.614,0.9301],[2.590,0.9126],[2.567,0.8951],[2.544,0.8772],[2.523,0.8586],[2.506,0.8388],[2.495,0.8184],[2.490,0.7982],[2.490,0.7787],[2.496,0.7606],[2.507,0.7442],[2.521,0.7292],[2.538,0.7154],[2.556,0.7023],[2.574,0.6895],[2.592,0.6770],[2.610,0.6646],[2.629,0.6524],[2.648,0.6406],[2.667,0.6291],[2.687,0.6179],[2.707,0.6069],[2.727,0.5961],[2.747,0.5853],[2.767,0.5748],[2.788,0.5646],[2.810,0.5549],[2.832,0.5455],[2.853,0.5362],[2.875,0.5271],[2.899,0.5187],[2.924,0.5120],[2.954,0.5092],[2.988,0.5156],[3.007,0.5321],[3.013,0.5494],[3.015,0.5664],[3.016,0.5831],[3.014,0.5996],[3.011,0.6158],[3.008,0.6322],[3.007,0.6489],[3.007,0.6659],[3.008,0.6831],[3.009,0.7004],[3.011,0.7177],[3.013,0.7352],[3.018,0.7530],[3.025,0.7709],[3.032,0.7888],[3.038,0.8067],[3.042,0.8246],[3.045,0.8425],[3.045,0.8601],[3.041,0.8772],[3.032,0.8935],[3.020,0.9090],[3.006,0.9237],[2.989,0.9377],[2.970,0.9509],[2.949,0.9633],[2.926,0.9749],[2.902,0.9854],[2.875,0.9945],[2.846,1.0021],[2.815,1.0076],[2.782,1.0097]],
  [[3.184,0.8186],[3.160,0.8050],[3.149,0.7883],[3.144,0.7715],[3.141,0.7548],[3.137,0.7382],[3.133,0.7216],[3.129,0.7050],[3.126,0.6885],[3.125,0.6722],[3.124,0.6561],[3.124,0.6401],[3.124,0.6241],[3.123,0.6081],[3.122,0.5921],[3.121,0.5761],[3.120,0.5603],[3.120,0.5446],[3.121,0.5291],[3.123,0.5139],[3.130,0.4996],[3.140,0.4864],[3.154,0.4747],[3.172,0.4645],[3.193,0.4560],[3.218,0.4494],[3.244,0.4444],[3.272,0.4404],[3.301,0.4369],[3.330,0.4338],[3.360,0.4312],[3.390,0.4289],[3.420,0.4269],[3.451,0.4257],[3.482,0.4256],[3.515,0.4268],[3.548,0.4298],[3.581,0.4353],[3.613,0.4443],[3.639,0.4567],[3.656,0.4713],[3.665,0.4863],[3.668,0.5010],[3.668,0.5153],[3.665,0.5294],[3.661,0.5433],[3.656,0.5571],[3.650,0.5705],[3.642,0.5837],[3.633,0.5967],[3.623,0.6095],[3.611,0.6220],[3.599,0.6342],[3.585,0.6463],[3.571,0.6582],[3.557,0.6702],[3.543,0.6824],[3.529,0.6945],[3.513,0.7060],[3.495,0.7166],[3.475,0.7269],[3.456,0.7373],[3.436,0.7476],[3.415,0.7576],[3.393,0.7671],[3.371,0.7766],[3.348,0.7859],[3.325,0.7951],[3.300,0.8038],[3.275,0.8118],[3.248,0.8185],[3.217,0.8221]]
];
const MASK_PTS = [[3.509,2.7328],[3.415,2.7423],[3.324,2.7413],[3.237,2.7339],[3.154,2.7225],[3.073,2.7078],[2.995,2.6900],[2.921,2.6691],[2.852,2.6453],[2.787,2.6186],[2.726,2.5898],[2.667,2.5592],[2.611,2.5268],[2.557,2.4926],[2.504,2.4568],[2.452,2.4200],[2.400,2.3818],[2.348,2.3426],[2.296,2.3021],[2.244,2.2604],[2.191,2.2175],[2.137,2.1732],[2.082,2.1281],[2.026,2.0810],[1.972,2.0308],[1.919,1.9773],[1.870,1.9203],[1.828,1.8588],[1.793,1.7921],[1.769,1.7202],[1.756,1.6436],[1.753,1.5647],[1.758,1.4859],[1.771,1.4097],[1.797,1.3385],[1.833,1.2727],[1.877,1.2121],[1.927,1.1557],[1.980,1.1028],[2.035,1.0532],[2.090,1.0064],[2.145,0.9615],[2.199,0.9174],[2.252,0.8745],[2.304,0.8330],[2.355,0.7925],[2.406,0.7531],[2.458,0.7151],[2.511,0.6785],[2.565,0.6433],[2.619,0.6095],[2.675,0.5774],[2.734,0.5469],[2.796,0.5185],[2.862,0.4923],[2.932,0.4689],[3.007,0.4484],[3.085,0.4310],[3.166,0.4166],[3.250,0.4056],[3.337,0.3989],[3.429,0.3996],[3.523,0.4115],[3.608,0.4359],[3.673,0.4713],[3.708,0.5127],[3.715,0.5550],[3.702,0.5956],[3.675,0.6338],[3.639,0.6699],[3.596,0.7046],[3.547,0.7381],[3.491,0.7705],[3.431,0.8021],[3.366,0.8335],[3.298,0.8651],[3.229,0.8971],[3.159,0.9295],[3.091,0.9626],[3.022,0.9967],[2.955,1.0319],[2.889,1.0686],[2.826,1.1073],[2.766,1.1482],[2.708,1.1914],[2.654,1.2369],[2.604,1.2854],[2.560,1.3370],[2.523,1.3918],[2.493,1.4500],[2.475,1.5117],[2.469,1.5758],[2.476,1.6396],[2.497,1.7009],[2.528,1.7585],[2.567,1.8126],[2.612,1.8636],[2.663,1.9116],[2.718,1.9568],[2.776,1.9995],[2.837,2.0400],[2.900,2.0785],[2.965,2.1152],[3.031,2.1505],[3.100,2.1846],[3.169,2.2174],[3.239,2.2497],[3.308,2.2816],[3.376,2.3131],[3.440,2.3444],[3.500,2.3760],[3.555,2.4085],[3.604,2.4420],[3.646,2.4768],[3.680,2.5133],[3.705,2.5521],[3.715,2.5932],[3.704,2.6356],[3.665,2.6765],[3.597,2.7105]];
const s3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
/* Umrisse mit geschlossenem Catmull-Rom-Spline verdichten (3 Punkte je Abschnitt, geht durch alle Messpunkte):
   runde Ecken ohne sichtbare Knicke, auch aus der Naehe vom Pilotensitz */
const smoothLoop = (P, k) => { const n = P.length, out = []; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n];
  for (let j = 0; j < k; j++) { const u = j / k, u2 = u * u, u3 = u2 * u; out.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u3))); } } return out; };
const ptsOutline = (n, P0) => { const P = smoothLoop(P0, 3); return { n, P, c: P.reduce((m, p) => [m[0] + p[0] / P.length, m[1] + p[1] / P.length], [0, 0]) }; };
const CWIN = CW_PTS.map((P, i) => ptsOutline(CW_N[i], P)), CMASK = ptsOutline('Maske', MASK_PTS);
const NLG_BAY = { x0: 3.30, x1: 6.25, hz: 0.55 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

/* Hauttextur für einen Rumpfabschnitt xa..xb: Farbe und Ausschnitte (Alpha). Der Bug bekommt eine eigene, feinere Textur. */
function makeSkin(xa, xb, TW, TH) {
  const K = TW / (xb - xa) / 107;
  const mk = col => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, TW, TH); return q; };
  const C = mk(LIV.white), A = mk('#fff');
  const PX = x => (x - xa) / (xb - xa) * TW, PY = t => (1 - (t + PI / 2) / TAU) * TH;
  const inX = (x0, x1) => x1 > xa - 0.5 && x0 < xb + 0.5;
  const path = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); };
  const xy = (x, y, side) => [PX(x), PY(tOf(x, y, side))];
  const fill = (q, pts, col) => { path(q, pts); q.fillStyle = col; q.fill(); };
  const stroke = (q, pts, col, w) => { path(q, pts); q.strokeStyle = col; q.lineWidth = w * K; q.lineJoin = 'round'; q.stroke(); };
  function rr(x0, x1, y0, y1, r, side) {
    const P = [], n = 6, arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + PI / 2 * i / n; P.push(xy(cx + r * Math.cos(a), cy + r * Math.sin(a), side)); } };
    arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, PI / 2); arc(x0 + r, y0 + r, PI); arc(x1 - r, y0 + r, 3 * PI / 2); return P;
  }
  /* Feld auf der Rumpfunterseite, symmetrisch zur Mitte: die Naht der Textur liegt am Kiel, darum zwei Hälften */
  const under = (x0, x1, hz) => [1, -1].map(sg => { const P = []; stepsBy(x0, x1, 0.1).forEach(x => P.push([PX(x), PY(tOfZ(x, hz * sg, false))])); stepsBy(x1, x0, 0.1).forEach(x => P.push([PX(x), sg > 0 ? TH + 4 : -4])); return P; });
  /* Bauch leicht abgedunkelt: gibt dem weissen Rumpf Tiefe */
  [[0, 0.2, 0], [1, 0.8, TH]].forEach(g => { const gr = C.createLinearGradient(0, g[2], 0, g[1] * TH); gr.addColorStop(0, 'rgba(150,160,172,.50)'); gr.addColorStop(0.55, 'rgba(170,180,190,.16)'); gr.addColorStop(1, 'rgba(190,198,206,0)'); C.fillStyle = gr; C.fillRect(0, Math.min(g[2], g[1] * TH), TW, 0.2 * TH); });
  /* Am Radom (eigenes Netz ohne Textur) beginnt die Abdunklung weich, sonst zeichnet sich der Stoss am Kinn ab */
  if (xa < 1) { const gr = C.createLinearGradient(0, 0, PX(4.8), 0); gr.addColorStop(0, LIV.white); gr.addColorStop(0.24, LIV.white); gr.addColorStop(1, 'rgba(246,247,248,0)'); C.fillStyle = gr; C.fillRect(0, 0, PX(4.8), TH); }
  /* Lackierung «Horizont»: Band und dunkler Bauch auf beiden Seiten; f0 = Unterkante (ohne: bis zum Kiel), f1 = Oberkante */
  const hzX = stepsBy(Math.max(2.0, xa - 0.3), Math.min(LEN, xb), 0.1);
  const hzFill = (f0, f1, col) => SIDES.forEach(side => {
    const P = hzX.map(x => xy(x, f1(x), side));
    hzX.slice().reverse().forEach(x => P.push(f0 ? xy(x, f0(x), side) : [PX(x), side > 0 ? TH + 4 : -4]));
    fill(C, P, col);
  });
  hzFill(x => HZ(x) - 0.08, x => HZ(x) + HZW(x), LIV.sky); hzFill(null, HZ, LIV.night);
  /* Blechstösse: Rumpfsektionen und Längsnähte */
  C.fillStyle = 'rgba(92,104,118,.30)';
  [XN, 17.4, 24.6, 41.2, 49.6, 57.6].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 62; x += 2.54) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42, -1.12].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(4.4), PY(q) - K * 0.7, PX(62) - PX(4.4), 1.4 * K)));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* Türfenster mittig auf Höhe der Kabinenfenster */
      fill(C, rr(d.x - 0.12, d.x + 0.12, d.y0 + 0.90, d.y0 + 1.30, 0.09, side), '#9aa3ad'); fill(C, rr(d.x - 0.097, d.x + 0.097, d.y0 + 0.922, d.y0 + 1.278, 0.08, side), '#101820');
      fill(C, rr(x0 + 0.12, x0 + 0.40, d.y0 + 0.80, d.y0 + 0.90, 0.02, side), '#5b6670');
      stroke(C, rr(x0 + 0.06, x1 - 0.06, d.y0 + 0.02, d.y0 + 0.30, 0.03, side), 'rgba(92,104,118,.35)', 1.6);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.12, side), '#000');
    });
    WINX.forEach(xx => {
      if (!inX(xx - 0.3, xx + 0.3)) return;
      fill(C, rr(xx - WIN.w / 2 - 0.03, xx + WIN.w / 2 + 0.03, WIN.y0 - 0.03, WIN.y1 + 0.03, 0.14, side), '#c3c9cf');
      fill(C, rr(xx - WIN.w / 2 - 0.012, xx + WIN.w / 2 + 0.012, WIN.y0 - 0.012, WIN.y1 + 0.012, 0.125, side), '#6f7a85');
      fill(A, rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.115, side), '#000');
    });
    if (inX(1.1, 4.6)) { const P = CMASK.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); fill(C, P, '#15191e'); }
    if (inX(1.1, 4)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(3, 6)) [[5.15, -0.55], [5.35, -0.55], [5.25, -0.80]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, d.side), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, d.side), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[12.2, 13.4], [16.4, 17.4], [55.0, 55.9]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt; kleinere Zeile „A350-900“ zwischen Tür 3 und 4 */
function decal(lines, x0, yB, capH) {
  const k = LOW ? 110 : 200, q0 = document.createElement('canvas').getContext('2d');
  const W = lines.map(l => { q0.font = l[2] + ' ' + capH / 0.70 * k + 'px ' + FONT_LIV; return q0.measureText(l[0]).width; });
  const gap = 0.03 * capH / 0.7 * k, pad = 0.05 * k, yT = yB + capH * 1.12, yL = yB - capH * 0.40;
  const cvs = document.createElement('canvas'); cvs.width = Math.ceil(W.reduce((a, b) => a + b, 0) + gap * (W.length - 1) + 2 * pad); cvs.height = Math.ceil((yT - yL) * k);
  const q = cvs.getContext('2d'), by = (yT - yB) * k; let x = pad;
  lines.forEach((l, i) => { q.font = l[2] + ' ' + capH / 0.70 * k + 'px ' + FONT_LIV; q.fillStyle = l[1]; q.fillText(l[0], x, by); x += W[i] + gap; });
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  return { tex, x0, x1: x0 + cvs.width / k, yT, yL };
}
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 8.9, FLOOR + 1.58, 0.98);
const TYPE = decal([['A350-900', LIV.navy, '700']], 43.6, FLOOR + 1.54, 0.42);

let c;
c = comp({
  id: 'rumpf', name: 'Rumpfhaut', short: 'Rumpf', cat: 'Struktur', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 3.1, 1.0],
  text: 'Der Rumpf der A350 besteht zu einem grossen Teil aus kohlefaserverstärktem Kunststoff (CFK): Jede Rumpfsektion setzt sich aus vier grossen CFK-Schalen zusammen, die auf CFK-Spanten genietet sind. Der Werkstoff ermüdet kaum und korrodiert nicht; darum darf die Kabine auf 6000 ft Druckhöhe gehalten werden und die Luft feuchter sein. Insgesamt besteht das Flugzeug zu 53 % aus Verbundwerkstoffen.',
  facts: [['Gesamtlänge', '66,80 m (Rumpf allein 65,26 m)'], ['Rumpfbreite', '5,96 m'], ['Rumpfhöhe', '6,09 m'], ['Kabinenbreite', '5,61 m'], ['Werkstoff', 'CFK-Schalen auf CFK-Spanten, Böden aus Aluminium-Lithium']],
  parts: ['Aussenhaut', 'Kabinenfenster', 'Cockpitscheiben', 'Heckkonus', 'Innenseite']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(1.10, 4.2, 0.05).concat(stepsBy(4.2, XN, 0.2))), TS, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 56.8, 0.8).concat(stepsBy(56.8, LEN, 0.3))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Aussenhaut Bugsektion'); c.add(gN, mIN, null, 'Innenseite der Haut', { cast: false, recv: false });
  c.add(gM, mM, null, 'Aussenhaut'); c.add(gM, mIM, null, 'Innenseite der Haut', { cast: false, recv: false });
  /* Heckkonus: endet im runden Auslass der APU */
  { const S = sec(LEN); c.add(gridGeo([0, 0.25, 0.6, 1], TS, (k, t) => { const p = fpt(LEN, t), f = 1 - [0, 0.06, 0.12, 1][[0, 0.25, 0.6, 1].indexOf(k)]; return [LEN + [0, 0.01, 0.0, -0.25][[0, 0.25, 0.6, 1].indexOf(k)], S.yc + (p[1] - S.yc) * f, p[2] * f]; }), c.m(0x3a3f45, { metal: 0.6, rough: 0.45, side: T.DoubleSide }), null, 'APU-Auslass'); }
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Typenbezeichnung A350-900' : 'Schriftzug ATPLReady', { cast: false });
    });
  });
  /* Scheiben: aussen dunkel spiegelnd, innen fast klar. Kabinenfenster als kleine Felder hinter den Ausschnitten */
  const mG1 = c.m(0x0b131c, { metal: 0.85, rough: 0.05, op: 0.86, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.10, side: T.BackSide });
  mG1.envMapIntensity = 1.5; FUS.glass = [mG1, mG2];
  const G = [];
  SIDES.forEach(side => WINX.forEach(xx => {
    const ts = range(tOf(xx, WIN.y0 - 0.03, side), tOf(xx, WIN.y1 + 0.03, side), 2);
    G.push(gridGeo([xx - WIN.w / 2 - 0.03, xx, xx + WIN.w / 2 + 0.03], ts, (x, t) => fpt(x, t, -0.03), { flip: side < 0 }));
  }));
  /* Cockpitscheiben und Rahmen als eigene Geometrie über dem Ausschnitt */
  const FR = [], GC = [];
  SIDES.forEach(side => CWIN.forEach(W => {
    const n = W.P.length, idx = range(0, n, n).map(i => i % n), T2 = t => side > 0 ? t : PI - t;
    const at = (i, k, off) => { const p = W.P[i], x = lerp(W.c[0], p[0], k), t = lerp(W.c[1], p[1], k); return fpt(x, T2(t), off); };
    /* schmaler, fast bündiger Rand (Dichtung) wie auf den Fotos: Scheibe nur wenige Millimeter versenkt */
    const kk = i => 0.016 / (s3(W.P[i][0], W.P[i][1]).distanceTo(s3(W.c[0], W.c[1])) || 1);
    FR.push(gridGeo(idx, [0, 1, 2, 3], (i, j) => { const k = kk(i); return at(i, [1 + k * 0.7, 1 + k * 0.3, 1 - k * 0.3, 1 - k * 0.9][j], [0.001, 0.004, 0.004, -0.008][j]); }, { flip: side > 0 }));
    GC.push(gridGeo(idx, [0, 0.3, 0.6, 0.85, 1.02], (i, k) => at(i, Math.max(k, 0.001), -0.008), { flip: side > 0 }));
  }));
  const gCab = merge(G), gCk = merge(GC);
  c.add(gCab, mG1, null, 'Kabinenfenster', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Kabinenfenster', { cast: false, recv: false });
  /* Cockpitglas dunkler und stärker spiegelnd als die Kabinenfenster (Airbus-Bilder: dunkles, blaugraues Glas) */
  const mGC = c.m(0x0c1520, { metal: 0.9, rough: 0.04, op: 0.92, side: T.FrontSide }); mGC.envMapIntensity = 1.9; FUS.glass.push(mGC);
  c.add(gCk, mGC, null, 'Cockpitscheiben', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpitscheiben', { cast: false, recv: false });
  c.add(merge(FR), c.m(0x59616b, { metal: 0.5, rough: 0.35, side: T.DoubleSide }), null, 'Fensterrahmen Cockpit', { cast: false });
  /* Scheibenwischer: in Ruhe senkrecht am Mittelpfosten geparkt (Airbus-Rendering), Drehpunkt unten neben dem Pfosten */
  const wip = [], WS = CWIN[0].P.map(p => fpt(p[0], p[1], 0)).filter(q => q[2] < 0.18);
  const wLo = WS.reduce((a, b) => b[1] < a[1] ? b : a), wHi = WS.reduce((a, b) => b[1] > a[1] ? b : a);
  SIDES.forEach(side => {
    const P = [0.10, 0.30, 0.55, 0.84].map(u => { const x = lerp(wLo[0], wHi[0], u); return s3(x, tOfZ(x, 0.115 * side, true), 0.03); });
    wip.push(rod(P[0], P[1], 0.012, 6), rod(P[1], P[3], 0.007, 5), rod(P[1].clone().add(V(0, 0, 0.014 * side)), P[3].clone().add(V(0, 0, 0.014 * side)), 0.009, 5), sph(0.026, P[0].x, P[0].y, P[0].z));
  });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Scheibenwischer', { cast: false });
})();

c = comp({
  id: 'radom', name: 'Radom', short: 'Radom', cat: 'Avionik und Licht', ata: '53', color: 0xd9dde2, cast: true, anchor: [0.5, 0.1, 0.7],
  text: 'Die Nasenkappe aus Verbundwerkstoff ist für Radarwellen durchlässig. Dahinter dreht sich die Antenne des Wetterradars; darunter sitzt der Gleitwegempfänger. Das Radom klappt zur Wartung nach oben auf.',
  facts: [['Werkstoff', 'Glasfaser-Sandwich'], ['Dahinter', 'Wetterradar mit Windscherungswarnung, Gleitweg-Antennen']],
  parts: ['Radom', 'Wetterradar-Antenne']
});
(function () {
  const xs = uniq([1e-6, 0.0003, 0.001, 0.003, 0.006, 0.01, 0.02, 0.035, 0.06, 0.08].concat(stepsBy(0.1, 1.10, 0.04)));   // endet genau am ersten Ring der Bugsektion
  c.add(gridGeo(xs, TS, (xx, t) => fpt(xx, t), { nrm: fnrm }), c.m(0xf6f7f8, paint()), null, 'Radom');
})();
const RADAR = new T.Group(); RADAR.position.set(1.12, -1.20, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.34, 0.34, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Türen', short: 'Türen', cat: 'Kabine und Fracht', ata: '52', color: 0xe2e6ea, cast: true, anchor: [18.86, 0.6, 3.1],
  text: 'Die A350-900 hat je Seite vier grosse Türen vom Typ A. Es sind Stopfentüren: Der Kabinendruck presst sie in den Rahmen. Zum Öffnen hebt sich die Tür, schwenkt an einem Arm nach aussen und legt sich nach vorn an den Rumpf; ein Hilfsantrieb öffnet sie im Notfall selbsttätig und die Notrutsche bläst sich auf. Rechts unten liegen die grossen Frachttüren für den vorderen und hinteren Frachtraum, links hinten die kleine Tür zum Bulk-Frachtraum.',
  facts: [['Türen', 'Typ A, Rahmen 1,26 × 2,16 m, je Seite 4'], ['Türschwelle', '5,0 bis 5,3 m über Grund'], ['Frachttür vorn', 'Öffnung 2,40 × 1,76 m, rechts'], ['Frachttür hinten', 'Öffnung 2,40 × 1,75 m, rechts'], ['Bulk-Tür', '0,95 × 0,76 m, links'], ['Notrutschen', 'in jeder Tür, doppelspurig']],
  parts: ['Kabinentüren 1–4', 'Frachttüren', 'Notrutschenpakete']
});
const ANIM = { doors: [], cargo: [], slats: [], kru: [], flaps: [], flaperon: [], ail: [], spoil: [], elev: [], ths: [], rud: [], fold: [] };
(function () {
  const mIn = c.m(0xd2ccc0, { rough: 0.7, side: T.BackSide }); FUS.doorMat = [SKIN_N, SKIN].map(S => c.m(0xffffff, paint({ map: S.tex })));
  SIDES.forEach(side => DOORS.forEach(d => {
    const g = new T.Group(); c.g.add(g);
    /* Der Ausschnitt in der Haut liegt zwischen zwei Höhen; im verjüngten Heck gehört dazu an jeder Stelle ein anderer Umfangswinkel */
    const xs = range(d.x - d.w / 2, d.x + d.w / 2, 6), tt = (xx, v) => lerp(tOf(xx, d.y0, side), tOf(xx, d.y1, side), v), UV = d.x < XN ? noseUV : skinUV;
    const geo = gridGeo(xs, range(0, 1, 14), (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: side < 0, uv: (xx, v) => UV(xx, tt(xx, v)) });
    c.add(geo, FUS.doorMat[d.x < XN ? 0 : 1], g, 'Tür ' + d.n + (side > 0 ? ' links' : ' rechts')); c.add(geo, mIn, g, 'Tür ' + d.n);
    ANIM.doors.push({ g, w: d.w, side });
  }));
  const mC = FUS.doorMat[1];   // Frachttüren tragen die Hauttextur: Band und dunkler Bauch laufen über sie hinweg
  CARGO.forEach(d => {
    const sd = d.side, tTop = tOf((d.x0 + d.x1) / 2, d.y1, sd), A = fv3(d.x0, tTop, 0.01), B = fv3(d.x1, tTop, 0.01);
    const p = sd < 0 ? pivot(c.g, B, A) : pivot(c.g, A, B); const vs = range(0, 1, 10), tt = (xx, v) => lerp(tOf(xx, d.y0, sd), tOf(xx, d.y1, sd), v);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: sd < 0, uv: (xx, v) => skinUV(xx, tt(xx, v)) }), mC, p.inner, d.nm);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: sd < 0 }), mIn, p.inner, d.nm);
    ANIM.cargo.push(p);
  });
})();

c = comp({
  id: 'verkleidung', name: 'Flügel-Rumpf-Verkleidung', short: 'Verkleidung', cat: 'Struktur', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [31, -3.3, 2.6],
  text: 'Die grosse Bauchverkleidung (Belly Fairing) glättet den Übergang zwischen Flügel und Rumpf. Darunter liegen der Mittelflügelkasten, die Fahrwerksschächte, die Klimaaggregate (Packs) und viele Leitungen. Sie besteht aus leichten Verbund-Paneelen und trägt keine Lasten.',
  facts: [['Länge', 'ca. 22 m (x 20,5 bis 42,5 m)'], ['Werkstoff', 'Verbund-Sandwich'], ['Darunter', 'Mittelflügelkasten, Hauptfahrwerksschacht, Packs']],
  parts: ['Bauchverkleidung', 'Wartungsklappen']
});
(function () {
  /* Umriss aus der Airbus-Seitenansicht und Draufsicht: Bauch bis 0,6 m unter dem Rumpf, hinten läuft die Verkleidung in den Rumpf aus */
  const yb = pchip([[20.5, -2.95], [21, -3.1], [23, -3.35], [25, -3.5], [28, -3.62], [32, -3.62], [35, -3.58], [38, -3.42], [40, -3.25], [41.5, -3.1], [42.5, -2.95]]);
  const yt = pchip([[20.5, -1.30], [38.0, -1.30], [40.5, -1.60], [42.5, -2.25]]);
  const wd = pchip([[20.5, 2.2], [22, 2.8], [24, 3.2], [27, 3.4], [36, 3.4], [39, 3.2], [41, 2.7], [42.5, 2.0]]);
  const secs = stepsBy(20.5, 42.5, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
  const g = loft(secs, 2.4, 48);
  c.add(g, c.m(NIGHT, paint()), null, 'Bauchverkleidung');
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

/* ---------- Flügel der A350-900 (Station s = Bogenlänge von der Rumpfmitte entlang der Flügelebene, linke Seite) ----------
   Grundriss aus der Airbus-Draufsicht (Bild 2-2-0 Blatt 2) abgegriffen: Spannweite 64,75 m, Vorderkante rund 35° gepfeilt mit kleinem
   Übergangsbogen an der Wurzel (x 22,5 m), Hinterkante innen fast gerade bis zum Knick hinter dem Triebwerk (s ≈ 11 m), dann 22° gepfeilt.
   Höhe aus der Vorderansicht (Blatt 1): V-Stellung rund 5,6°, ab s = 29,5 m biegt sich die Spitze in einem Bogen nach oben
   (gebogene Flügelspitze, Airbus nennt sie «curved wingtip»); die Spitze liegt 9,45 m über Grund. */
const SB = 2.70, KINK = 11.0, TIPS = 29.5;
/* Bogen der Flügelspitze in der Vorderansicht (z, y), aus der Zeichnung; daraus Bogenlänge und Neigung */
const WCURVE = (function () {
  const y0 = s => -1.18 + 0.098 * (s - 5);
  const P = [[TIPS - 1.5, y0(TIPS - 1.5)], [TIPS, y0(TIPS)], [30.4, 1.33], [31.0, 1.48], [31.5, 1.70], [31.9, 2.06], [32.15, 2.55], [32.30, 3.05], [32.37, 3.45]].map(p => V(p[0], p[1], 0));
  const cu = new T.CatmullRomCurve3(P, false, 'centripetal'), N = 240, pts = cu.getSpacedPoints(N);
  const i0 = pts.findIndex(p => p.x >= TIPS), L = []; let acc = 0;
  for (let i = i0; i <= N; i++) { if (i > i0) acc += pts[i].distanceTo(pts[i - 1]); L.push([acc, pts[i].x, pts[i].y]); }
  const len = acc;
  return { y0, len, at: u => { u = clamp(u, 0, len); let k = 1; while (k < L.length - 1 && L[k][0] < u) k++; const a = L[k - 1], b = L[k], t = (u - a[0]) / Math.max(1e-6, b[0] - a[0]);
    return { z: lerp(a[1], b[1], t), y: lerp(a[2], b[2], t), ang: Math.atan2(b[2] - a[2], b[1] - a[1]) }; } };
})();
const TIP = TIPS + WCURVE.len;                        // Bogenlänge bis zur Spitze
const wC = s => s <= TIPS ? { z: s, y: WCURVE.y0(s), ang: Math.atan(0.098) } : WCURVE.at(s - TIPS);
const W_Y = s => wC(s).y;
const tipU = s => clamp((s - TIPS) / WCURVE.len, 0, 1);
const W = {
  le: s => { s = Math.max(s, SB); return s <= TIPS ? 30.58 + 0.6986 * (s - 14) - 0.75 * Math.pow(1 - clamp((s - SB) / 2.2, 0, 1), 2) : 41.79 + 0.80 * (s - TIPS) + 1.25 * Math.pow(tipU(s), 2.2); },
  te: s => s <= TIPS ? (s <= KINK ? 35.75 + 0.025 * Math.max(0, s - SB) + 0.55 * Math.pow(clamp((s - 8.5) / 2.5, 0, 1), 2) : 36.36 + 0.406 * (s - KINK)) : 43.87 + 0.45 * (s - TIPS) + 1.08 * Math.pow(tipU(s), 2),
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.13 : s <= KINK ? lerp(0.13, 0.11, (s - SB) / (KINK - SB)) : s <= TIPS ? lerp(0.11, 0.09, (s - KINK) / (TIPS - KINK)) : 0.09,
  yr: s => W_Y(s),
  tw: s => s <= SB ? 0.035 : lerp(0.035, -0.03, clamp((s - SB) / (TIPS - SB), 0, 1)),
  cam: 0.02,
  pt: (x, h, s) => { const c = wC(s), sa = Math.sin(c.ang), ca = Math.cos(c.ang); return [x, c.y + h * ca, c.z - h * sa]; }
};
/* Hinterkante: Innenklappe (bis hinter das Triebwerk), Aussenklappe, zwei Querruder. Die A350 hat keine Flaperons. */
const FLAP_S = [[SB + 0.05, 11.2], [11.3, 22.4]], AIL_S = [[22.5, 26.0], [26.1, 29.3]];
/* Vorderkante: Droop-Nose-Klappen innen, sechs Vorflügel aussen */
const DND_S = [[3.6, 6.6], [6.65, 8.8]];
const SLAT_S = [[12.3, 15.2], [15.25, 18.15], [18.2, 21.1], [21.15, 24.05], [24.1, 26.9], [26.95, 29.4]];
const SPOIL_S = [[3.4, 5.9], [5.95, 8.4], [11.5, 13.6], [13.65, 15.75], [15.8, 17.9], [17.95, 20.05], [20.1, 22.2]];
const CFK = s => s <= KINK ? 0.27 : s < AIL_S[0][0] - 0.05 ? 0.27 : 0.24;   // Klappentiefe als Anteil der Profiltiefe
const fFlap = s => 1 - CFK(s);
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]) || DND_S.some(r => s > r[0] && s < r[1]);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || AIL_S.some(r => s > r[0] && s < r[1]);
/* Triebwerk Trent XWB: Einlauflippe 21,97 m hinter der Nase, Achse 10,50 m neben der Mitte (Airbus Bild 2-2-0), Gondel 0,76 m über Grund */
const XE = 21.97, YE = -2.95, ZE = 10.50;
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 34)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(34, up)); x.stroke(); });
    for (let s = SB; s < TIPS; s += 0.7) { x.beginPath(); x.moveTo(U(0.14), Vv(s, up)); x.lineTo(U(0.63), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.4; s < 28; s += 1.4) { x.beginPath(); x.ellipse(U(0.4), Vv(s, false), N * 0.03, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 34];

/* Höhenleitwerk: Spannweite 18,79 m, Wurzeltiefe 6,21 m, Spitzentiefe 2,46 m; Vorderkante 37° gepfeilt (Draufsicht), Spitzen bei x 66,80 m.
   Seitenleitwerk: 9,42 m hoch über der Wurzellinie, Vorderkante 44° gepfeilt, Spitzentiefe 3,04 m, Oberkante 17,26 m über Grund.
   h = Höhe über VT.base. */
const HT = { le: s => 57.08 + 0.765 * s + 0.55 * Math.pow(Math.max(0, s - 8.75) / 0.645, 2.4), te: s => 63.29 + 0.37 * s, ch: s => HT.te(s) - HT.le(s), tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, 1.05 + 0.10 * s + h, s], tw: () => 0 };
const HT_TIP = 9.395, HT_PIV = 61.4, HT_Y = 1.30;
const VT = {
  base: 1.95, H: 9.65, leL: h => 55.77 + 0.959 * (h + 1.95 - 3.5), te: h => 62.86 + 0.46 * (h + 1.95 - 3.5),
  le: h => VT.leL(h) - 2.6 * Math.pow(1 - clamp((h - 0.3) / 1.8, 0, 1), 2) + 0.9 * Math.pow(clamp((h - 9.0) / 0.65, 0, 1), 2.2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.10 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (60.56 + 0.623 * (h + 1.95 - 3.5) - VT.le(h)) / VT.ch(h);   // Drehachse des Seitenruders als Anteil der Profiltiefe
const VTL = { xc: 61.0, yc: VT.base + 5.0, span: 4.6 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;
  q.strokeStyle = '#fff'; q.lineWidth = N * 0.024; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]); line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const vtUV = (s, f, side) => { const x = VT.le(s) + f * VT.ch(s), y = VT.base + s; return [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span]; };

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Tragflügel aus CFK', short: 'Flügel', cat: 'Struktur', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [37, 0.9, 18],
  text: 'Der Flügel der A350 ist der erste Airbus-Flügel, dessen Schalen und Holme fast ganz aus kohlenstofffaserverstärktem Kunststoff (CFK) bestehen. Jede Oberschale ist mit rund 32 m Länge eines der grössten CFK-Bauteile der Luftfahrt. Er ist für Mach 0,85 ausgelegt, stark gepfeilt und verwindet sich im Flug: Die Flugsteuerrechner passen die Wölbung über Klappen und Spoiler laufend an (variable camber), um die Last nach innen zu verlagern und Widerstand zu sparen.',
  facts: [['Spannweite', '64,75 m'], ['Flügelfläche', '443 m²'], ['Pfeilung', 'Vorderkante ca. 35°, 25 %-Linie ca. 31,9°'], ['Streckung', 'ca. 9,5'], ['Werkstoff', 'CFK-Schalen und -Holme, Rippen teils Metall']],
  parts: ['Flügelkasten', 'Feste Vorderkante', 'Hinterkante', 'Schienenverkleidungen']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 1.4, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.55 * sh - 0.02, w: 0.04 + 0.20 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
const CANOE_S = [7.86, 12.75, 17.02, 21.3];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.0, 3.4].concat(...SLAT_S, ...DND_S, ...FLAP_S, ...AIL_S, [KINK, TIPS]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.9), inSlat(m) ? 0.11 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.03 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Flügelkasten und feste Kanten');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Schienenverkleidung, fester Teil');
})();

c = comp({
  id: 'spitze', name: 'Gebogene Flügelspitzen', short: 'Flügelspitze', cat: 'Struktur', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [44.6, 2.8, 32.2],
  text: 'Statt eines angesetzten Winglets läuft der Flügel der A350 in einer weichen Kurve nach oben aus. Die gebogene Spitze (Airbus: «curved wingtip») schwächt den Randwirbel und damit den induzierten Widerstand, ohne die Spannweite zu vergrössern; die A350 bleibt so mit 64,75 m im Flughafencode E. Die Spitze ragt 9,45 m über den Boden und trägt die Positionslichter.',
  facts: [['Höhe über Grund', 'ca. 9,45 m'], ['Bogen', 'beginnt rund 3 m vor dem Flügelende'], ['Nutzen', 'weniger induzierter Widerstand'], ['Flughafencode', 'E (Spannweite unter 65 m)']],
  parts: ['Flügelspitze links', 'Flügelspitze rechts', 'Positionslichter']
});
(function () {
  const g = foilGeo(W, stepsBy(TIPS, TIP - 0.01, 0.12), 0, 1, { nF: 16, uv: wingUV }), m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Spitzen nachtblau
  c.add(both(g), m, null, 'Flügelspitze');
})();

c = comp({
  id: 'fluegelstruktur', name: 'Flügelstruktur', cat: 'Struktur', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [34, -0.4, 14],
  text: 'Vorder- und Hinterholm aus CFK bilden mit Ober- und Unterschale den Flügelkasten, der zugleich Tank ist. Rippen teilen ihn in Abschnitte; in der Rumpfmitte verbindet der Mittelflügelkasten beide Hälften. Hinter dem Hinterholm hängt das Hauptfahrwerk an einem eigenen Träger.',
  facts: [['Holme', '2 aus CFK'], ['Oberschale', 'ca. 32 × 6 m, ein Stück'], ['Mittelkasten', 'unter dem Kabinenboden, zugleich Mitteltank'], ['Fertigung', 'Stade (Schalen), Broughton (Endmontage)']],
  parts: ['Vorderholm', 'Hinterholm', 'Rippen', 'Mittelflügelkasten', 'Fahrwerksträger']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, TIPS, 0.7)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Vorflügel und Droop-Nose-Klappen', short: 'Vorflügel', cat: 'Flugsteuerung', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [33.8, 0.6, 16],
  text: 'Innen zwischen Rumpf und Triebwerk sitzen je Seite zwei Droop-Nose-Klappen: Sie kippen die Flügelnase nach unten, ohne einen Spalt zu öffnen, das ist leiser. Aussen fahren sechs Vorflügel auf gebogenen Schienen nach vorn unten; für den Start liegen sie dicht an (abgedichtet), für die Landung öffnen sie einen Spalt. Angetrieben werden alle über eine Wellenkette von einer Antriebseinheit im Rumpf.',
  facts: [['Innen', '2 Droop-Nose-Klappen je Seite, spaltlos'], ['Aussen', '6 Vorflügel je Seite'], ['Stellungen', 'eingefahren, abgedichtet (Start), mit Spalt (Landung)'], ['Antrieb', 'Antriebseinheit mit Hydraulik- und Elektromotor, Wellenkette']],
  parts: ['Droop-Nose-Klappen', 'Vorflügel 1 bis 6', 'Führungsschienen', 'Drehwelle']
});
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide });
  DND_S.concat(SLAT_S).forEach((r, i) => {
    const dnd = i < DND_S.length, g = foilGeo(W, stepsBy(r[0] + 0.015, r[1] - 0.015, 0.8), 0, 0.115, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.11, 0), side), sideV(fv(W, r[1], 0.11, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, dnd ? 'Droop-Nose-Klappe ' + (i + 1) : 'Vorflügel ' + (i - DND_S.length + 1)); p.dnd = dnd; ANIM.slats.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Landeklappen', short: 'Klappen', cat: 'Flugsteuerung', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [40.5, 0.4, 16],
  text: 'Je Seite eine innere und eine äussere Fowler-Klappe. Airbus nennt das Prinzip «Adaptive Dropped Hinge Flap»: Die Klappe dreht nur um ein tief liegendes Gelenk, dafür senken sich die Spoiler darüber mit ab und formen den Spalt. Das spart Schienen, Gewicht und Lärm. Im Reiseflug fahren die Klappen um wenige Grad aus und ein, um die Wölbung anzupassen; ein Getriebe erlaubt sogar, innen und aussen verschieden weit zu fahren (Differential Flap Setting). Die Stellungen am Hebel heissen 1, 1+F, 2, 3 und FULL.',
  facts: [['Anzahl', '2 je Seite'], ['Bauart', 'Adaptive Dropped Hinge Flap'], ['Hebel', '0, 1, 1+F, 2, 3, FULL'], ['Im Reiseflug', 'Wölbungsanpassung und Differential Flap Setting'], ['Antrieb', 'Antriebseinheit, Drehwellen']],
  parts: ['Innere Klappe', 'Äussere Klappe', 'Schienenverkleidungen', 'Drehwelle']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = i ? 'Äussere Landeklappe' : 'Innere Landeklappe';
    const g = foilGeo(W, ss, fFlap, 1, { sc: 0.96, nF: 10, nose: 0.02 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, nm); c.add(sideGeo(fair, side), m, p.inner, 'Schienenverkleidung, beweglicher Teil');
      p.cf = CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2); ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Querruder', cat: 'Flugsteuerung', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [44.0, 1.4, 26.5],
  text: 'Zwei Querruder je Flügel liegen aussen hinter der Aussenklappe. Sie steuern mit den äusseren Spoilern das Rollen. Mit ausgefahrenen Klappen hängen sie etwas nach unten und helfen beim Auftrieb; im Reiseflug dienen sie auch der Lastabminderung bei Böen. Jedes Querruder hat zwei Stellzylinder, einer davon elektrohydrostatisch (EHA).',
  facts: [['Anzahl', '2 je Seite'], ['Ansteuerung', 'Fly-by-Wire, Sidestick'], ['Stellzylinder', 'je ein hydraulischer und ein EHA'], ['Zusatz', 'Böen- und Manöverlastabminderung']],
  parts: ['Inneres Querruder', 'Äusseres Querruder', 'Stellzylinder']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  AIL_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0], r[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.012, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.012, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, (i ? 'Äusseres' : 'Inneres') + ' Querruder ' + (side > 0 ? 'links' : 'rechts')); ANIM.ail.push(p);
    });
  });
})();

c = comp({
  id: 'spoiler', name: 'Störklappen (Spoiler)', short: 'Spoiler', cat: 'Flugsteuerung', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [38.6, 0.9, 16.5],
  text: 'Sieben Spoiler je Flügeloberseite vernichten Auftrieb. Die äusseren helfen beim Rollen, im Flug wirken alle als Luftbremse, nach dem Aufsetzen fahren sie als Bodenspoiler voll aus. Mit ausgefahrenen Klappen senken sie sich ein wenig ab (Droop) und schliessen den Spalt über der Klappe, ein Teil des Dropped-Hinge-Prinzips.',
  facts: [['Anzahl', '7 je Seite'], ['Rollen', 'äussere Spoiler'], ['Luftbremse', 'im Flug, Hebel am Mittelsockel'], ['Bodenspoiler', 'alle, vollausschlag'], ['Droop', 'senken sich mit den Klappen']],
  parts: ['Spoiler 1 bis 7']
});
const spF1 = s => fFlap(s) + 0.04, spF0 = s => spF1(s) - 1.05 / W.ch(s);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.006]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.03]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Spoiler ' + (i + 1)); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Höhenleitwerk (Trimmflosse)', short: 'Höhenleitwerk', cat: 'Struktur', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [62.5, 1.9, 6],
  text: 'Die ganze Höhenflosse ist trimmbar (Trimmable Horizontal Stabilizer, THS). Sie dreht um ein Lager am Hinterholm, vorn verstellt sie eine Spindel mit zwei Hydraulikmotoren und einem Elektromotor. Wie das ganze Leitwerk ist sie aus CFK. Im Flug trimmt die Fly-by-Wire-Steuerung selbsttätig, die Piloten sehen die Stellung nur am Anzeiger und am Rad am Mittelsockel.',
  facts: [['Spannweite', '18,79 m'], ['Pfeilung', 'Vorderkante ca. 37°'], ['Werkstoff', 'CFK'], ['Antrieb', 'Spindel, 2 Hydraulikmotoren und 1 Elektromotor'], ['Trimmung', 'selbsttätig in Normal Law']],
  parts: ['Höhenflosse', 'Trimmspindel', 'Drehlager am Hinterholm']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
const ELV_F = 0.70;
(function () {
  const L = [[0, 1.6, 1, 0.8], [1.6, 8.75, ELV_F + 0.01, 0.7], [8.75, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Höhenflosse');
})();
c = comp({
  id: 'hoehenruder', name: 'Höhenruder', cat: 'Flugsteuerung', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [65.0, 1.8, 5.0],
  text: 'Zwei Höhenruder steuern das Nicken. Der Pilot gibt mit dem Sidestick eine Nickrate beziehungsweise ein Lastvielfaches vor (Normal Law, C*-Gesetz); die Rechner bewegen die Ruder über je einen hydraulischen und einen elektrohydrostatischen Stellzylinder.',
  facts: [['Ansteuerung', 'Fly-by-Wire, Sidestick'], ['Steuergesetz', 'Normal Law (Lastvielfaches)'], ['Stellzylinder', 'je Ruder 1 hydraulisch, 1 EHA']], parts: ['Höhenruder links', 'Höhenruder rechts', 'Stellzylinder']
});
(function () {
  const g = foilGeo(HT, stepsBy(1.65, 8.70, 0.7), ELV_F, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 1.65, ELV_F + 0.01, 0), side), sideV(fv(HT, 8.70, ELV_F + 0.01, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Höhenruder links' : 'Höhenruder rechts'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Seitenleitwerk', short: 'Seitenflosse', cat: 'Struktur', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [60.5, 8.5, 0.4],
  text: 'Die Seitenflosse aus CFK sorgt für Richtungsstabilität und muss beim Ausfall eines Triebwerks das Giermoment auffangen. Ihre Spitze liegt gut 17 m über dem Boden.',
  facts: [['Höhe über Boden', '17,05 bis 17,3 m'], ['Höhe über Wurzel', '9,42 m'], ['Pfeilung', 'Vorderkante ca. 44°'], ['Werkstoff', 'CFK'], ['In der Spitze', 'VOR- und Funkantennen']], parts: ['Seitenflosse', 'Rückenflosse', 'Spitze']
});
c.add(merge([[-0.7, 0.4, 1, 0.22], [0.4, 2.5, h => fRud(h) + 0.012, 0.2], [2.5, 8.9, h => fRud(h) + 0.012, 0.5], [8.9, VT.H - 0.5, h => fRud(h) + 0.012, 0.12], [VT.H - 0.5, VT.H, 1, 0.1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Seitenruder', cat: 'Flugsteuerung', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [63.8, 6, 0.4],
  text: 'Das Seitenruder steuert das Gieren. Fällt ein Triebwerk aus, hilft die Flugsteuerung beim Ausgleich; ein Gierdämpfer unterdrückt das Taumeln (Dutch Roll), ein Begrenzer verkleinert den Ausschlag mit steigender Fahrt. Drei Stellzylinder bewegen es: zwei hydraulische und ein elektrisch gespeister (EBHA).',
  facts: [['Ansteuerung', 'Fly-by-Wire, Pedale'], ['Stellzylinder', '2 hydraulisch, 1 EBHA'], ['Begrenzer', 'abhängig von der Fahrt'], ['Gierdämpfer', 'in den Flugsteuerrechnern']], parts: ['Ruderblatt', 'Stellzylinder']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.405, VT.H - 0.51, 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.405, fRud(0.405) + 0.005, 0), fv(VT, VT.H - 0.51, fRud(VT.H - 0.51) + 0.005, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
/* ====================== FAHRWERK ====================== */
/* Hauptfahrwerk: je Seite ein Drehgestell mit 2 Achsen und 4 Rädern (1400 × 530R23), Spurweite 10,60 m (Aussenkante Reifen 12,87 m),
   Radabstand quer 1,735 m, Achsabstand 2,04 m, Radstand 28,665 m (Airbus Bild 2-2-0 und 7-2). Bugfahrwerk: 2 Räder (1050 × 395R16) im
   Abstand 0,748 m, fährt nach vorn ein. */
const MG = { x: GEARX.main, z: 5.30, top: -1.30, R: 0.70, W: 0.53, ax: 1.02, dz: 0.8675 }, NG = { x: GEARX.nose, xt: GEARX.nose + 0.30, top: -2.20, R: 0.525, W: 0.40, dz: 0.374 };
const GEAR = { main: [], nose: null, steer: [] };
function wheelGeo(R, W, x, y, z) {
  const h = W / 2, tire = lathe([[R * 0.60, -h * 0.92], [R * 0.80, -h], [R * 0.93, -h * 0.9], [R * 0.99, -h * 0.62], [R, -h * 0.3], [R, h * 0.3], [R * 0.99, h * 0.62], [R * 0.93, h * 0.9], [R * 0.80, h], [R * 0.60, h * 0.92]], 36, 'z');
  tire.translate(x, y, z);
  const face = sg => lathe([[0.001, h * 0.62 * sg], [R * 0.16, h * 0.62 * sg], [R * 0.2, h * 0.38 * sg], [R * 0.46, h * 0.46 * sg], [R * 0.56, h * 0.8 * sg], [R * 0.61, h * 0.9 * sg]], 28, 'z').translate(x, y, z);
  return { tire, hub: merge([face(1), face(-1)]) };
}
c = comp({
  id: 'hauptfahrwerk', name: 'Hauptfahrwerk', short: 'Hauptfahrwerk', cat: 'Fahrwerk', ata: '32-10', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.main, -4.2, 6.4],
  text: 'Zwei Hauptfahrwerke mit je einem vierrädrigen Drehgestell tragen über 90 % der Masse. Die Beine sind am Flügel hinter dem Hinterholm gelagert und schwenken zum Einfahren nach innen in den Schacht unter der Bauchverkleidung; der Schacht bleibt offen, die Räder schliessen ihn mit ihren Flanken fast bündig ab. Jedes Rad hat eine Carbon-Bremse, die elektrisch angesteuert und hydraulisch betätigt wird, mit Antiblockiersystem und Autobrake. Die A350 ist für bis zu 283 t Abflugmasse zugelassen.',
  facts: [['Räder', '8 (2 × 4)'], ['Reifen', '1400 × 530R23'], ['Spurweite', '10,60 m (Aussenkante Reifen 12,87 m)'], ['Radstand', '28,67 m'], ['Achsabstand', '2,04 m'], ['Bremsen', 'Carbon, mit Antiblockiersystem und Autobrake']],
  parts: ['Federbein', 'Drehgestell', 'Räder und Bremsen', 'Seitenstreben', 'Fahrwerksschacht']
});
(function () {
  const mL = c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC = c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT = c.m(0x17191b, { metal: 0, rough: 0.9 }), mH = c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 }), mB = c.m(0x4c535a, { metal: 0.6, rough: 0.5 }), mD = c.m(NIGHT, paint());
  SIDES.forEach(side => {
    const z0 = MG.z * side, T0 = V(MG.x, MG.top, (MG.z - 0.25) * side);
    const p = pivot(c.g, V(MG.x - 1, MG.top, T0.z), V(MG.x + 1, MG.top, T0.z), side);
    const yB = gnd(MG.x) + MG.R + 0.30, B = V(MG.x, yB, z0), M = T0.clone().lerp(B, 0.62), L = [], CH = [], tires = [], hubs = [], dk = [];
    L.push(rod(T0, M, 0.29, 20), cyl(0.33, 0.33, 0.16, 'y', M.x, M.y + 0.05, M.z, 20), cyl(0.31, 0.31, 0.12, 'y', lerp(T0.x, M.x, 0.45), lerp(T0.y, M.y, 0.45), lerp(T0.z, M.z, 0.45), 20));   // Federbein
    CH.push(rod(M, B, 0.17, 18));                                                                                   // verchromter Kolben
    L.push(rod(V(MG.x - 0.95, MG.top + 0.05, T0.z), V(MG.x + 0.95, MG.top + 0.05, T0.z), 0.17, 14));                  // Lagerachse
    const sA = V(MG.x, M.y + 0.35, M.z), dT = V(MG.x - 2.5, MG.top + 0.12, (MG.z - 0.2) * side), sT = V(MG.x + 0.1, MG.top + 0.18, (MG.z - 2.5) * side);
    L.push(rod(sA, dT, 0.095, 10), rod(sA, sT, 0.095, 10));                                                           // Knickstrebe vorn, Seitenstrebe innen
    L.push(rod(sA.clone().lerp(dT, 0.5), V(MG.x - 0.6, MG.top + 0.1, T0.z), 0.05, 8), rod(sA.clone().lerp(sT, 0.5), V(MG.x, MG.top + 0.1, T0.z - 0.5 * side), 0.05, 8));
    L.push(rod(V(MG.x + 0.30, M.y - 0.05, z0), V(MG.x + 0.72, lerp(M.y, yB, 0.5), z0), 0.06, 8), rod(V(MG.x + 0.72, lerp(M.y, yB, 0.5), z0), V(MG.x + 0.28, yB + 0.14, z0), 0.06, 8));   // Drehmomentschere
    L.push(rod(V(MG.x - MG.ax - 0.22, yB - 0.10, z0), V(MG.x + MG.ax + 0.22, yB - 0.10, z0), 0.17, 16), cyl(0.24, 0.24, 0.40, 'z', MG.x, yB - 0.06, z0, 18));   // Drehgestellträger
    L.push(rod(V(MG.x - MG.ax, yB + 0.16, z0 - 0.3 * side), V(MG.x + MG.ax, yB + 0.16, z0 - 0.3 * side), 0.03, 6));     // Bremsgestänge
    L.push(rod(V(MG.x - 0.5, yB + 0.08, z0), V(MG.x - 0.25, M.y - 0.1, z0), 0.07, 8));                               // Stellzylinder der Drehgestellneigung
    [-1, 1].forEach(k => {
      const xa = MG.x + k * MG.ax, ya = gnd(xa) + MG.R;
      L.push(cyl(0.10, 0.10, MG.dz * 2 + 0.2, 'z', xa, ya, z0, 14), rod(V(xa, ya, z0), V(xa, yB - 0.10, z0), 0.10, 8));
      [-1, 1].forEach(e => { const w = wheelGeo(MG.R, MG.W, xa, ya, z0 + e * MG.dz); tires.push(w.tire); hubs.push(w.hub); dk.push(cyl(MG.R * 0.52, MG.R * 0.52, 0.30, 'z', xa, ya, z0 + e * (MG.dz - 0.34), 18)); });
    });
    /* Federbeinklappe aussen am Bein (trägt oft die Flottennummer) */
    const dz = z0 + 0.32 * side, dg = gridGeo([0, 1], [0, 1], (u, v) => [MG.x - 0.75 + 1.5 * u + 0.12 * v * (u < 0.5 ? 1 : -1), lerp(MG.top - 0.85, M.y - 0.35, v), dz + 0.10 * side * (1 - v)], { flip: side < 0 });
    c.add(merge(L), mL, p.inner, 'Federbein, Streben und Drehgestell'); c.add(merge(CH), mC, p.inner, 'Kolbenstange'); c.add(merge(tires), mT, p.inner, 'Reifen'); c.add(merge(hubs), mH, p.inner, 'Felgen'); c.add(merge(dk), mB, p.inner, 'Carbon-Bremsen');
    c.add(dg, mD, p.inner, 'Federbeinklappe'); c.add(dg, c.m(0xd9dcdf, { rough: 0.6, side: T.BackSide }), p.inner, 'Federbeinklappe');
    GEAR.main.push(p);
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Bugfahrwerk', short: 'Bugfahrwerk', cat: 'Fahrwerk', ata: '32-20', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.nose, -4.4, 0.8],
  text: 'Das Bugfahrwerk mit zwei Rädern lenkt das Flugzeug am Boden: über die beiden Handräder (Tiller) an den Seitenkonsolen bis ±70°, über die Seitenruderpedale wenige Grad. Es fährt nach vorn in den Schacht unter dem Cockpit ein, so dass der Fahrtwind es beim freien Ausfahren (Gravity Extension) in die Verriegelung drückt. Beim Schleppen wird die Lenkung abgekoppelt.',
  facts: [['Räder', '2, Abstand 0,75 m'], ['Reifen', '1050 × 395R16'], ['Lenkung', 'Tiller ±70°, Pedale ±6°'], ['Einfahren', 'nach vorn'], ['Lage', '4,63 m hinter der Nase']],
  parts: ['Federbein', 'Lenkzylinder', 'Räder', 'Klappen']
});
(function () {
  const mL = c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC = c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT = c.m(0x17191b, { metal: 0, rough: 0.9 }), mH = c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 });
  const p = pivot(c.g, V(NG.xt, NG.top, -1), V(NG.xt, NG.top, 1), 1);
  const ya = gnd(NG.x) + NG.R, T0 = V(NG.xt, NG.top, 0), B = V(NG.x, ya + 0.02, 0), M = T0.clone().lerp(B, 0.60), L = [], CH = [];
  L.push(rod(T0, M, 0.155, 16), cyl(0.19, 0.19, 0.22, 'y', M.x, M.y + 0.12, M.z, 16), rod(V(NG.xt, NG.top, -0.42), V(NG.xt, NG.top, 0.42), 0.09, 10));
  CH.push(rod(M, B, 0.095, 14));
  L.push(cyl(0.085, 0.085, NG.dz * 2 + 0.16, 'z', NG.x, ya, 0, 12));
  SIDES.forEach(e => {
    L.push(cyl(0.045, 0.045, 0.34, 'x', M.x + 0.02, M.y + 0.16, 0.24 * e, 8));                                         // Lenkzylinder
  });
  L.push(rod(V(M.x - 0.14, M.y - 0.02, 0), V(M.x - 0.40, lerp(M.y, ya, 0.5), 0), 0.035, 6), rod(V(M.x - 0.40, lerp(M.y, ya, 0.5), 0), V(B.x - 0.12, ya + 0.14, 0), 0.035, 6));   // Drehmomentschere vorn
  const tires = [], hubs = [];
  SIDES.forEach(e => { const w = wheelGeo(NG.R, NG.W, NG.x, ya, e * NG.dz); tires.push(w.tire); hubs.push(w.hub); });
  c.add(merge(L), mL, p.inner, 'Federbein mit Lenkung'); c.add(merge(CH), mC, p.inner, 'Kolbenstange'); c.add(merge(tires), mT, p.inner, 'Reifen'); c.add(merge(hubs), mH, p.inner, 'Felgen');
  GEAR.nose = p;
  /* Knickstreben nach hinten: oben fest am Schacht, unten am Federbein; sie folgen dem Bein beim Einfahren */
  GEAR.nbrace = SIDES.map(e => {
    const me = c.add(new T.CylinderGeometry(0.05, 0.05, 1, 8).translate(0, 0.5, 0), mL, null, 'Knickstrebe');
    return { me, H: V(NG.xt + 2.0, NG.top + 0.12, 0.34 * e), Q: V(M.x + 0.02, M.y + 0.45, 0.12 * e) };
  });
  /* Schachtklappen unter dem Bug: die vorderen schliessen nach dem Ausfahren wieder, die hinteren bleiben am Boden offen */
  const dm = c.m(0xffffff, paint({ map: SKIN_N.tex })), dmI = c.m(0xb9c0c8, { metal: 0.2, rough: 0.6, side: T.BackSide }), XS = 4.80;   // aussen die Rumpfhaut selbst (gleiche Textur), innen grau
  const mk = (xa, xb) => SIDES.map(side => {
    const yh = yOfZ((xa + xb) / 2, NLG_BAY.hz, false), q = pivot(c.g, V(xa, yh, NLG_BAY.hz * side), V(xb, yh, NLG_BAY.hz * side), side);
    const dg = gridGeo(stepsBy(xa, xb, 0.2), range(0, 1, 4), (x, f) => fpt(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false), 0.004), { flip: side > 0, uv: (x, f) => noseUV(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)), nrm: (x, f) => fnrm(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)) });
    c.add(dg, dm, q.inner, 'Schachtklappe'); c.add(dg, dmI, q.inner, 'Schachtklappe innen', { cast: false });
    return q;
  });
  GEAR.ndoors = mk(NLG_BAY.x0, XS); GEAR.ndoorsAft = mk(XS, NLG_BAY.x1);
})();
function poseGear(k) {
  const e = sstep(0, 1, 1 - k);                 // 0 = ausgefahren, 1 = eingefahren
  GEAR.main.forEach(p => setPivot(p, 1.50 * e * p.side));   // Lagerachse liegt im Flügel hinter dem Hinterholm; das Bein schwenkt in Flügelwurzel und Rumpf
  setPivot(GEAR.nose, -1.70 * e);
  GEAR.nbrace.forEach(b => {
    const q = b.Q.clone().sub(GEAR.nose.A).applyQuaternion(GEAR.nose.g.quaternion).add(GEAR.nose.A), d = q.sub(b.H), l = d.length();
    b.me.position.copy(b.H); b.me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.me.scale.set(1, l, 1);
  });
  const d = k > 0.999 || k < 0.001 ? 0 : sstep(0, 0.15, Math.min(1 - k, k * 4));
  GEAR.ndoors.forEach(q => setPivot(q, -1.45 * d * q.side));
  GEAR.ndoorsAft.forEach(q => setPivot(q, -1.5 * sstep(0, 0.2, k) * q.side));
}
/* ====================== TRIEBWERKE ROLLS-ROYCE TRENT XWB ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 3,00 m (118 in), 22 Titan-Hohlschaufeln, Nebenstromverhältnis ca. 9,3:1.
   Gondel nach dem Airbus-Handbuch (Bild 2-12-0): 6,06 m von der Lippe bis zur Fandüse, grösster Durchmesser 3,94 m, Kerndüse bei 6,65 m,
   Konusspitze bei 8,1 m; Unterkante 1,94 m unter der Triebwerksachse. */
const EG = { fan: 1.60, Rf: 1.50 };
const ENG = [];
const eTr = (g, side) => { g.translate(XE, YE, ZE * side); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_OUT = [[1.70, 0.0], [1.79, 0.09], [1.855, 0.38], [1.92, 0.9], [1.962, 1.7], [1.972, 2.5], [1.958, 3.3], [1.918, 4.0], [1.862, 4.6]];
const NAC_SLV = [[1.852, 4.66], [1.78, 5.2], [1.665, 5.65], [1.52, 6.06]];
const NAC_R = pchip(NAC_OUT.concat(NAC_SLV).map(p => [p[1], p[0]]));
const CORE_R = pchip([[2.2, 0.84], [2.6, 0.94], [3.4, 1.01], [4.8, 1.04], [5.8, 0.98], [6.3, 0.88], [6.65, 0.74]]);
c = comp({
  id: 'gondel', name: 'Triebwerksgondel', short: 'Gondel', cat: 'Triebwerke', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.4, YE + 1.2, ZE + 2.0],
  text: 'Die Gondel des Trent XWB ist knapp 4 m dick, fast so viel wie der Rumpf eines A320 (3,95 m). Vorn der Einlauf mit beheizter Lippe, dann die Fanhauben, die sich zur Wartung nach oben klappen lassen, hinten die Schubumkehr: Eine Schiebehülse fährt nach hinten und legt Gitter frei, Klappen sperren den Nebenstromkanal und lenken die Luft schräg nach vorn. Innen läuft die Kernverkleidung bis zur Kerndüse, aus der der zentrale Konus ragt.',
  facts: [['Aussendurchmesser', 'ca. 3,94 m'], ['Länge', '6,06 m bis zur Fandüse, 8,1 m bis zur Konusspitze'], ['Fandurchmesser', '3,00 m (118 in)'], ['Schubumkehr', 'Schiebehülse mit Gittern, nur im Nebenstrom'], ['Achse', '10,50 m neben der Rumpfmitte, 21,97 m hinter der Nase']],
  parts: ['Einlauf', 'Fanhauben', 'Schubumkehr-Schiebehülse', 'Umlenkgitter', 'Kernverkleidung', 'Kerndüse']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mIn = c.m(0x9aa2aa, { metal: 0.6, rough: 0.45 }), mLip = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.55, S = 1.70, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  SIDES.forEach((side, k) => {
    const E = { no: side > 0 ? 1 : 2, side, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), side), mLogo, null, 'Logo ATPLReady', { cast: false }));
    const inner = [[1.48, 6.06], [1.55, 5.0], [1.54, 2.4], [1.51, 1.6], [1.53, 0.9], [1.58, 0.3], [1.64, 0.07], [1.70, 0.0]];
    c.add(eTr(latheX(NAC_OUT), side), mN, null, 'Fanhaube'); c.add(eTr(latheX([[1.64, 0.07], [1.70, 0.0], [1.78, 0.07], [1.83, 0.24]]), side), mLip, null, 'Einlauflippe (beheizt)');
    c.add(eTr(latheX(inner.slice(2).reverse()), side), mIn, null, 'Einlaufkanal');
    c.add(eTr(latheX([[1.54, 2.4], [1.56, 4.6]]), side), mIn, null, 'Nebenstromkanal');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), side), mN, E.sleeve, 'Schubumkehr-Schiebehülse'); c.add(eTr(latheX([[1.48, 6.06], [1.55, 5.0], [1.58, 4.7], [1.80, 4.66]]), side), mIn, E.sleeve, 'Schubumkehr, Innenseite');
    c.add(eTr(cyl(1.70, 1.70, 0.62, 'x', 4.97, 0, 0, 48, true), side), mCas, null, 'Umlenkgitter');
    const core = [];
    stepsBy(2.2, 6.65, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), side), mC, null, 'Kernverkleidung'); c.add(eTr(latheX([[0.74, 6.65], [0.70, 6.52], [0.66, 6.0]]), side), mC, null, 'Kerndüse');
    /* Wirbelbleche (Chines) beidseits oben an der Fanhaube: halten bei grossem Anstellwinkel die Strömung über dem Flügel an */
    [0.62, PI - 0.62].forEach(a => { const g = gridGeo([0, 0.5, 1], [0, 1], (u, v) => { const x = lerp(1.6, 3.1, u), r = NAC_R(x) - 0.012 + v * 0.26 * Math.sin(PI * Math.pow(u, 0.6)); return [x, r * Math.sin(a), r * Math.cos(a)]; }); c.add(eTr(g, side), mLip, null, 'Wirbelblech (Chine)'); });
    E.setReverser = v => { E.sleeve.position.x = 0.80 * v; };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'Trent XWB Triebwerk', short: 'Trent XWB', cat: 'Triebwerke', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.4, YE - 0.7, ZE - 1.1],
  text: 'Das Rolls-Royce Trent XWB ist das einzige Triebwerk für die A350. Wie alle Trents hat es drei Wellen: Der Fan sitzt auf der Niederdruckwelle (6 Turbinenstufen), dahinter laufen ein 8-stufiger Mitteldruckverdichter mit 2 Turbinenstufen und ein 6-stufiger Hochdruckverdichter mit einer einzigen Turbinenstufe. Drei kürzere Wellen statt zwei langer halten das Triebwerk steif und erlauben jeder Stufengruppe ihre beste Drehzahl. Die 22 Fanschaufeln sind hohle, diffusionsgeschweisste Titanschaufeln.',
  facts: [['Schub (A350-900)', 'XWB-84: 84 200 lbf (375 kN)'], ['Fan', '3,00 m, 22 Titan-Hohlschaufeln'], ['Verdichter', '8 MD- + 6 HD-Stufen'], ['Turbine', '1 HD + 2 MD + 6 ND'], ['Gesamtdruckverhältnis', 'ca. 50:1'], ['Nebenstromverhältnis', 'ca. 9,3:1'], ['Wellen', 'drei (Fan, MD, HD)']],
  parts: ['Fan und Spinner', 'Leitschaufeln', 'Mitteldruckverdichter', 'Hochdruckverdichter', 'Brennkammer', 'Hochdruckturbine', 'Mitteldruckturbine', 'Niederdruckturbine', 'Schubdüsenkonus']
});
(function () {
  const mFan = c.m(0x2c3138, { metal: 0.55, rough: 0.35 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0xe9ebed, { metal: 0.3, rough: 0.3 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0x9c8a74, { metal: 0.5, rough: 0.5 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  /* Fanschaufel: breite, gepfeilte und verwundene Fläche */
  function blade(a0) {
    const us = range(0, 1, 14), vs = range(0, 1, 8);
    return gridGeo(us, vs, (u, v) => {
      const r = lerp(0.50, EG.Rf - 0.01, u), ch = lerp(0.50, 0.62, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.40, u), sw = 0.14 * u * u;
      const s = (v - 0.5) * ch, xx = EG.fan + sw + s * Math.cos(tw), th = a0 + (s * Math.sin(tw)) / r;
      return [xx, r * Math.cos(th), r * Math.sin(th)];
    });
  }
  ENG.forEach(E => {
    const side = E.side, at = V(XE, YE, ZE * side);
    const fan = new T.Group(); fan.position.copy(at); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fanschaufeln (22, Titan hohl)');
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const r = lerp(0.50, EG.Rf - 0.01, u), ch = lerp(0.50, 0.62, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.40, u), sw = 0.14 * u * u, s = -ch / 2 + v * 0.04; return [EG.fan + sw + s * Math.cos(tw), r * Math.cos(a + s * Math.sin(tw) / r), r * Math.sin(a + s * Math.sin(tw) / r)]; })); }
    c.add(merge(ED), mEdge, fan, 'Vorderkanten der Fanschaufeln');
    const sp = latheX([[0.001, 0.80], [0.17, 0.93], [0.32, 1.12], [0.44, 1.38], [0.50, 1.65], [0.52, 1.95]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.86, 1.55, u), r = [[0.80, 0.001], [0.93, 0.17], [1.12, 0.32], [1.38, 0.44], [1.65, 0.50]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0x1b1e22, { rough: 0.6 }), fan, 'Spinner-Spirale');
    /* Niederdruckwelle: Fan vorn, ND-Turbine (6 Stufen) hinten. Mittel- und Hochdruckwelle drehen schneller (zweite Gruppe). */
    const LP = [], IP = [], HP = [];
    for (let i = 0; i < 6; i++) { const x = 5.25 + i * 0.18, r = 0.56 + i * 0.03; LP.push(cyl(r, r, 0.07, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.10, 0.10, 4.9, 'x', 3.75, 0, 0, 16));
    c.add(merge(LP.slice(0, 6)), mHot, fan, 'Niederdruckturbine, 6 Stufen'); c.add(LP[6], mShaft, fan, 'Niederdruckwelle');
    for (let i = 0; i < 8; i++) { const x = 2.35 + i * 0.11, r = lerp(0.74, 0.56, i / 7); IP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    IP.push(cyl(0.48, 0.42, 0.9, 'x', 2.75, 0, 0, 24, true));
    c.add(merge(IP), mDisk, hp, 'Mitteldruckverdichter, 8 Stufen');
    for (let i = 0; i < 6; i++) { const x = 3.35 + i * 0.12, r = lerp(0.52, 0.40, i / 5); HP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.38, 0.46, 0.8, 'x', 3.65, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'Hochdruckverdichter, 6 Stufen');
    c.add(merge([cyl(0.50, 0.50, 0.08, 'x', 4.62, 0, 0, 36), cyl(0.18, 0.18, 1.4, 'x', 3.9, 0, 0, 16)]), mHot, hp, 'Hochdruckturbine, 1 Stufe');
    c.add(merge([cyl(0.53, 0.53, 0.07, 'x', 4.82, 0, 0, 36), cyl(0.55, 0.55, 0.07, 'x', 4.98, 0, 0, 36)]), mHot, hp, 'Mitteldruckturbine, 2 Stufen');
    c.add(eTr(lathe([[0.44, 4.15], [0.58, 4.22], [0.62, 4.42], [0.54, 4.56], [0.46, 4.56], [0.42, 4.40], [0.44, 4.15]].map(p => [p[0], p[1]]), 36, 'x'), side), mCmc, null, 'Ringbrennkammer');
    c.add(eTr(latheX([[0.58, 6.3], [0.56, 6.75], [0.48, 7.2], [0.32, 7.65], [0.12, 7.98], [0.001, 8.1]]), side), mPlug, null, 'Schubdüsenkonus');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.20, 0.62, 0.022, 2.2, 1.20 * Math.cos(a), 1.20 * Math.sin(a), { rx: a }); })), side), mDisk, null, 'Leitschaufeln (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Triebwerksaufhängung (Pylon)', short: 'Pylon', cat: 'Triebwerke', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 5.4, YE + 2.7, ZE + 0.4],
  text: 'Der Pylon trägt das rund 7,3 t schwere Triebwerk unter dem Flügel und leitet Schub, Gewicht und Kreiselkräfte in den Flügelkasten. In ihm laufen Kraftstoff-, Hydraulik- und Zapfluftleitungen sowie Kabel. Damit der grosse Fan genug Bodenfreiheit hat, sitzt das Trent XWB weit vor der Flügelvorderkante und hoch, eng an den Flügel gekoppelt.',
  facts: [['Anschluss', 'vorderer und hinterer Beschlag am Flügelkasten'], ['Leitungen', 'Kraftstoff, Hydraulik, Zapfluft, Strom'], ['Brandschott', 'trennt Triebwerk und Flügel']], parts: ['Pylon-Kasten', 'Aerodynamische Verkleidung', 'Brandschott']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase: das Trent XWB sitzt so weit vorn und oben, dass der Gondelscheitel
     etwa auf Höhe der Flügeloberseite liegt. Unten folgt er der Kernverkleidung und läuft unter dem Flügel aus. */
  const xLE = W.le(ZE), fW = x => clamp((x - xLE) / W.ch(ZE), 0, 1), yTop = foilPt(W, ZE, 0.07, 1)[1] + 0.03, X0 = XE + 1.3, X1 = XE + 10.8 - 0.0;
  const yLow = x => x < XE + 5.9 ? YE + NAC_R(x - XE) - 0.3 : x < XE + 6.6 ? YE + CORE_R(x - XE) - 0.06 : lerp(YE + CORE_R(6.6) - 0.06, foilPt(W, ZE, fW(X1), -1)[1] + 0.02, sstep(XE + 6.6, X1, x));
  const yUp = x => x < xLE + 0.65 ? lerp(YE + NAC_R(x - XE) + 0.05, yTop, sstep(XE + 3.2, xLE + 0.65, x)) : foilPt(W, ZE, fW(x), -1)[1] + 0.22;
  const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.64, xLE + 0.66])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.36 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.035 }; });
  const g = loft(secs, 3.2, 20);
  c.add(merge([g.clone().translate(0, 0, ZE), g.clone().translate(0, 0, -ZE)]), c.m(0xe6e9ec, paint()), null, 'Pylon');
})();
/* ====================== COCKPIT, KABINE, FRACHT ====================== */
/* Auge des Piloten nach Airbus (Bild 4-4-0): 3,04 m hinter der Nase, 0,53 m neben der Mitte; Höhe aus der Sicht 20° nach unten
   über die Scheibenunterkante, der Boden ist ab 14,20 m vor der Nase sichtbar */
/* Auge des Piloten: 3,04 m hinter der Nase und 0,53 m seitlich (Airbus 4-4-0). Höhe aus «20° nach unten, Boden ab 14,20 m vor der Nase
   sichtbar»: 6,27 m über Grund. Gegenprobe mit der Airbus-Sichtkarte (Bild 4-4-0-991-002): die Scheiben des Modells liegen von hier aus
   im Mittel 1 bis 3 Grad neben den Airbus-Umrissen (fit3/eyefit.py). */
const CK = { panelX: 2.30, eyeX: 3.04, eyeY: 0.87, eyeZ: 0.53, bulk: 4.70, fl: FLOOR };
/* Anzeigen: einfache Canvas-Bilder im Stil des A350-Cockpits (PFD, ND, EWD, Mitte unten SD) */
function duTex(kind) {
  const N = 256, cv = document.createElement('canvas'); cv.width = N * 2; cv.height = Math.round(N * 0.72) * 2; const q = cv.getContext('2d'), H = cv.height / 2; q.scale(2, 2);
  q.fillStyle = '#05070a'; q.fillRect(0, 0, N, H);
  if (kind === 'pfd') {
    q.fillStyle = '#2b6fd6'; q.fillRect(70, 20, 116, 66); q.fillStyle = '#8a5a2b'; q.fillRect(70, 86, 116, 66);
    q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(70, 86); q.lineTo(186, 86); q.stroke();
    q.strokeStyle = '#ffd400'; q.lineWidth = 4; q.beginPath(); q.moveTo(100, 88); q.lineTo(120, 88); q.moveTo(136, 88); q.lineTo(156, 88); q.stroke();
    q.fillStyle = '#3a3f46'; q.fillRect(14, 20, 44, 132); q.fillRect(198, 20, 44, 132);
    q.fillStyle = '#fff'; q.font = '600 15px monospace'; q.fillText('300', 18, 92); q.fillText('3500', 200, 92); q.fillStyle = '#36e05a'; q.fillText('SPEED  ALT  NAV', 70, 14);
  } else if (kind === 'nd') {
    q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.beginPath(); q.arc(N / 2, H - 10, 140, PI * 1.15, PI * 1.85); q.stroke();
    q.strokeStyle = '#d34cd3'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(N / 2, H - 14); q.lineTo(N / 2 + 20, 70); q.lineTo(N / 2 - 30, 20); q.stroke();
    q.fillStyle = '#36e05a'; for (let i = 0; i < 14; i++) { q.globalAlpha = 0.5; q.beginPath(); q.arc(60 + (i * 37) % 140, 40 + (i * 23) % 70, 6 + i % 3 * 3, 0, TAU); q.fill(); } q.globalAlpha = 1;
    q.fillStyle = '#fff'; q.beginPath(); q.moveTo(N / 2, H - 22); q.lineTo(N / 2 - 8, H - 6); q.lineTo(N / 2 + 8, H - 6); q.fill();
  } else if (kind === 'eicas') {
    [[60, 'N1'], [150, 'N1']].forEach(p => { q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(p[0], 50, 32, PI * 0.8, PI * 2.2); q.stroke(); q.strokeStyle = '#36e05a'; q.beginPath(); q.moveTo(p[0], 50); q.lineTo(p[0] + 25, 32); q.stroke(); q.fillStyle = '#fff'; q.font = '600 13px monospace'; q.fillText('92.4', p[0] - 14, 98); });
    q.fillStyle = '#5bd2ff'; q.font = '600 12px monospace'; ['SEAT BELTS', 'APU AVAIL', 'FOB 104.2'].forEach((t, i) => q.fillText(t, 20, 128 + i * 15));
  } else {
    q.fillStyle = '#0d1a2a'; q.fillRect(8, 8, N - 16, H - 16); q.strokeStyle = '#5bd2ff'; q.strokeRect(8, 8, N - 16, H - 16);
    q.fillStyle = '#fff'; q.font = '600 13px monospace'; ['ACTIVE/F-PLN', 'LSZH  VEBIT2W', 'GERSA  FL350', 'WSSS  M.85'].forEach((t, i) => q.fillText(t, 18, 32 + i * 22));
  }
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
}
c = comp({
  id: 'cockpit', name: 'Cockpit', short: 'Cockpit', cat: 'Kabine und Fracht', ata: '31', color: 0x8dc8ff, clip: true, anchor: [4.4, 0.8, 1.4],
  text: 'Das Cockpit der A350 folgt der Airbus-Familie: Fly-by-Wire mit Sidesticks und denselben Steuergesetzen und Abläufen wie in A320 und A330; mit der A330 teilt die A350 sogar die Musterberechtigung (Unterschiedsschulung rund 8 Tage). Sechs gleich grosse 15-Zoll-Bildschirme zeigen PFD, ND, Triebwerks- und Warnanzeige (EWD) und die Systemseiten (SD); bedient wird über Tastatur und Trackball (KCCU). Head-up-Displays gibt es als Option.',
  facts: [['Besatzung', '2 Piloten, 2 Beobachterplätze'], ['Anzeigen', '6 LCD zu je 15 Zoll'], ['Steuerung', 'Sidestick, Fly-by-Wire'], ['Bedienung', 'KCCU: Tastatur mit Trackball'], ['Musterberechtigung', 'gemeinsam mit der A330']],
  parts: ['Hauptinstrumententafel', 'Blendschutz mit FCU', 'Mittelkonsole mit Schubhebeln', 'Überkopfpaneel', 'Pilotensitze', 'Sidesticks']
});
(function () {
  const mDark = c.m(0x30353b, { metal: 0.2, rough: 0.7 }), mPanel = c.m(0x4a5057, { metal: 0.2, rough: 0.65 }), mGrey = c.m(0x7b838b, { metal: 0.3, rough: 0.5 }), mSeat = c.m(0x3a4048, { metal: 0, rough: 0.85 }), mFleece = c.m(0x9a9488, { metal: 0, rough: 0.95 }), mFloor = c.m(0x3b3f44, { rough: 0.9 }), mWall = c.m(0xb9b4a8, { rough: 0.85 });
  const y0 = CK.fl, X = CK.panelX, E = CK.eyeX;
  c.add(gridGeo(stepsBy(1.95, CK.bulk, 0.15), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), mFloor, null, 'Cockpitboden');
  /* Blendschutz: Haube knapp unter der Unterkante der Frontscheibe bis über die Instrumente, folgt der Rumpfwand */
  const GX0 = 1.92, gy = x => lerp(0.515, 0.40, clamp((x - GX0) / (X + 0.24 - GX0), 0, 1)), mHood = c.m(0x1b1e22, { metal: 0, rough: 0.95 });
  const P = [gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x), u * Math.min(1.5, halfW(x, gy(x), 0.05))], { flip: true })];
  P.push(gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x) - 0.05, u * Math.min(1.5, halfW(x, gy(x), 0.05))]));
  P.push(gridGeo(range(-1, 1, 16), [0, 1], (u, v) => [X + 0.24, gy(X + 0.24) - 0.05 * v, u * Math.min(1.5, halfW(X + 0.24, gy(X + 0.24), 0.05))]));
  /* Dunkle Verkleidung von der Haube bis knapp über die Scheibenunterkante (1,5 cm): unter den Scheiben liegt kein helles Wandstück.
     Stützpunkte = Unterkanten von Frontscheibe, Seitenfenster und hinterem Fenster (02-fuselage CW_PTS) */
  const coamY = pchip([[1.92, 0.545], [2.06, 0.57], [2.20, 0.60], [2.33, 0.625], [2.42, 0.62], [2.50, 0.575], [2.57, 0.545], [2.67, 0.512], [2.77, 0.477], [2.87, 0.456], [2.95, 0.452], [3.02, 0.47], [3.09, 0.50], [3.17, 0.46], [3.27, 0.46], [3.37, 0.475], [3.47, 0.495], [3.57, 0.53], [3.70, 0.60]]);
  /* endet unter dem Pfosten zwischen Schiebefenster und hinterem Fenster: unter dem hinteren Fenster nur die helle Wand (vorher schwarzer Keil) */
  SIDES.forEach(e => P.push(gridGeo(stepsBy(1.95, 3.08, 0.025), range(0, 1, 6), (x, v) => {
    const ya = gy(Math.max(GX0, x)) - 0.06, yb = Math.max(ya, Math.min(coamY(x), FT(x) - 0.003)), q = fpt(x, tOf(x, lerp(ya, yb, v), e), -0.03); return q;
  }, { flip: e > 0 })));
  c.add(merge(P), mHood, null, 'Blendschutz');
  /* Hauptinstrumententafel, leicht nach vorn geneigt */
  const PY0 = y0 + 0.28, PY1 = 0.38, px = y => X + 0.20 - (y - 0.12) * 0.10;
  c.add(gridGeo(range(-1, 1, 2), range(PY0, PY1, 8), (u, y) => [px(y), y, u * halfW(px(y), y, 0.04)]), mPanel, null, 'Hauptinstrumententafel');
  c.add(box(0.07, 0.085, 0.86, X + 0.235, 0.445, 0), mDark, null, 'Flight Control Unit (FCU)');
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 104; const q = cv.getContext('2d');
    q.fillStyle = '#3b4047'; q.fillRect(0, 0, 1024, 104); q.strokeStyle = '#20242a'; q.lineWidth = 3; q.strokeRect(2, 2, 1020, 100);
    [['SPD', '300', 150], ['HDG', '274', 400], ['ALT', '35000', 620], ['V/S', '-----', 850]].forEach(k => {
      q.fillStyle = '#0a0c0e'; q.fillRect(k[2] - 62, 12, 124, 34); q.fillStyle = '#ffb347'; q.font = '700 27px monospace'; q.textAlign = 'center'; q.fillText(k[1], k[2], 39);
      q.fillStyle = '#cfd5dc'; q.font = '600 13px sans-serif'; q.fillText(k[0], k[2] - 84, 34);
      q.fillStyle = '#15181c'; q.beginPath(); q.arc(k[2], 74, 17, 0, TAU); q.fill(); q.strokeStyle = '#8b939c'; q.lineWidth = 2; q.stroke(); });
    [40, 250, 300, 495, 690, 890, 940, 985].forEach((x, i) => { q.fillStyle = '#23272d'; q.fillRect(x - 17, 58, 34, 30); q.strokeStyle = '#8b939c'; q.lineWidth = 1.5; q.strokeRect(x - 17, 58, 34, 30); q.fillStyle = i % 3 === 0 ? '#36e05a' : '#4a5057'; q.fillRect(x - 11, 62, 22, 4); });
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 8; const m = c.m(0xffffff, { map: tx, glow: 0xffffff, gi: 0.55, rough: 0.5, side: T.FrontSide }); m.emissiveMap = tx; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.84, 0.082); g.rotateY(PI / 2); g.translate(X + 0.2715, 0.445, 0); c.add(g, m, null, 'Flight Control Unit (FCU)'); }
  const kinds = [['pfd', 0.82], ['nd', 0.41], ['eicas', 0], ['nd', -0.41], ['pfd', -0.82]], DY = 0.20;
  kinds.forEach((k, i) => {
    const m = c.m(0xffffff, { map: duTex(k[0]), glow: 0xffffff, gi: 0.95, rough: 0.3, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.38, 0.29); g.rotateY(PI / 2); g.rotateZ(0.10); g.translate(px(DY) + 0.006, DY, k[1]);
    c.add(g, m, null, 'Anzeige ' + ['PFD links', 'ND links', 'EWD', 'ND rechts', 'PFD rechts'][i]);
  });
  /* Mittelkonsole mit Systemanzeige (SD), KCCU, Schubhebeln, Klappen- und Bremsklappenhebel */
  const cs = [box(1.05, 0.50, 0.50, X + 0.74, y0 + 0.25, 0), box(0.30, 0.34, 0.50, X + 0.36, y0 + 0.36, 0, { rz: 0.5 })];
  c.add(merge(cs), mPanel, null, 'Mittelkonsole');
  { const m = c.m(0xffffff, { map: duTex('mfd'), glow: 0xffffff, gi: 0.85, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.34, 0.25); g.rotateY(PI / 2); g.rotateZ(1.07); g.translate(X + 0.40, y0 + 0.495, 0); c.add(g, m, null, 'Systemanzeige (SD)');
    SIDES.forEach(s => { const g2 = new T.PlaneGeometry(0.13, 0.17); g2.rotateX(-PI / 2); g2.rotateY(PI / 2); g2.translate(X + 0.66, y0 + 0.503, 0.14 * s); c.add(g2, m, null, 'KCCU'); }); }
  const lev = [];
  SIDES.forEach(s => lev.push(rod(V(X + 0.92, y0 + 0.5, 0.05 * s), V(X + 0.86, y0 + 0.68, 0.05 * s), 0.016, 6), rbox(0.05, 0.05, 0.075, 0.02, X + 0.855, y0 + 0.70, 0.05 * s)));
  lev.push(rod(V(X + 1.02, y0 + 0.5, 0.19), V(X + 1.0, y0 + 0.62, 0.19), 0.012, 6), rbox(0.04, 0.03, 0.07, 0.012, X + 1.0, y0 + 0.63, 0.19), rod(V(X + 0.9, y0 + 0.5, -0.19), V(X + 0.87, y0 + 0.62, -0.19), 0.012, 6), rbox(0.04, 0.03, 0.05, 0.012, X + 0.87, y0 + 0.63, -0.19));
  c.add(merge(lev), mGrey, null, 'Schubhebel, Klappenhebel, Bremsklappenhebel');
  /* Überkopfpaneel unter der Decke */
  const oy = x => FT(x) - 0.20;
  c.add(gridGeo(stepsBy(E - 0.02, E + 0.82, 0.14), [-1, 1], (x, u) => [x, oy(x), u * 0.36]), mPanel, null, 'Überkopfpaneel');
  /* Seitenkonsolen mit Tiller */
  const YS = y0 + 0.58, sc = [], cxs = stepsBy(X + 0.26, CK.bulk - 0.05, 0.12), cz = (x, k) => Math.max(0.3, halfW(x, YS, 0.03) - 0.30 * k);
  SIDES.forEach(s => {
    sc.push(gridGeo(cxs, [0, 1], (x, k) => [x, YS, cz(x, k) * s], { flip: s > 0 }), gridGeo(cxs, [0, 1], (x, k) => [x, lerp(YS, y0, k), cz(x, 1) * s], { flip: s > 0 }));
    sc.push(cyl(0.05, 0.05, 0.06, 'y', E - 0.42, YS + 0.04, (halfW(E - 0.42, YS, 0.04) - 0.16) * s, 14));
  });
  c.add(merge(sc), mPanel, null, 'Seitenkonsolen mit Bugradsteuerung (Tiller)');
  /* Sitze: Piloten vorn, zwei Beobachter dahinter */
  const S2 = [], S3 = [], Y = [];
  const seat = (x, z, sc2) => { S2.push(rbox(0.50, 0.12, 0.50, 0.05, x, y0 + 0.48, z), rbox(0.13, 0.66, 0.48, 0.05, x + 0.27, y0 + 0.86, z, { rz: -0.14 }), rbox(0.11, 0.20, 0.28, 0.05, x + 0.335, y0 + 1.30, z, { rz: -0.14 }), cyl(0.10, 0.16, 0.40, 'y', x + 0.02, y0 + 0.21, z, 12));
    S2.push(rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z + 0.27), rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z - 0.27));
    S3.push(rbox(0.44, 0.03, 0.42, 0.015, x - 0.01, y0 + 0.55, z), rbox(0.03, 0.5, 0.40, 0.015, x + 0.205, y0 + 0.88, z, { rz: -0.14 })); };
  SIDES.forEach(side => {
    const z = CK.eyeZ * side;
    seat(E + 0.14, z); seat(E + 1.08, 0.36 * side);
    /* Sidestick auf der Seitenkonsole aussen neben dem Piloten, davor der Klapptisch */
    const sx = E - 0.12, sz = (halfW(sx, YS, 0.03) - 0.16) * side;
    Y.push(cyl(0.05, 0.06, 0.04, 'y', sx, YS + 0.02, sz, 12), rod(V(sx, YS + 0.03, sz), V(sx - 0.02, YS + 0.20, sz), 0.016, 8), rbox(0.07, 0.12, 0.05, 0.02, sx - 0.025, YS + 0.25, sz, { rz: 0.15 }));
    Y.push(box(0.30, 0.02, 0.44, X + 0.48, y0 + 0.74, z));
    /* Seitenruderpedale */
    [-0.16, 0.16].forEach(d => Y.push(box(0.03, 0.14, 0.10, X + 0.02, y0 + 0.17, z + d, { rz: 0.5 })));
  });
  c.add(merge(S2), mSeat, null, 'Pilotensitze'); c.add(merge(S3), mFleece, null, 'Sitzbezug'); c.add(merge(Y), mDark, null, 'Sidesticks, Klapptische und Pedale');
  /* Trennwand mit Cockpittür */
  c.add(gridGeo(range(-1, 1, 30), range(0, 1, 16), (u, v) => { const y = lerp(y0, FT(CK.bulk) - 0.06, v); return [CK.bulk, y, u * halfW(CK.bulk, y, 0.06)]; }), mWall, null, 'Trennwand');
  c.add(box(0.03, 1.9, 0.62, CK.bulk - 0.02, y0 + 0.96, 0), c.m(0x8d8a82, { rough: 0.8 }), null, 'Cockpittür');
})();

c = comp({
  id: 'kabine', name: 'Kabine', short: 'Kabine', cat: 'Kabine und Fracht', ata: '25', color: 0x4f8fd8, clip: true, anchor: [30, 0.3, 1.8],
  text: 'Die A350-900 hat typisch 300 bis 350 Sitze in zwei oder drei Klassen, zugelassen sind bis 440. Die Economy sitzt 9 nebeneinander (3-3-3) mit rund 18 Zoll Sitzbreite; die Business Class meist in Suiten 1-2-1 mit direktem Gangzugang. Weil der CFK-Rumpf kaum ermüdet und nicht korrodiert, darf die Kabinendruckhöhe höchstens 6 000 ft betragen und die Luft feuchter sein; dazu kommen LED-Licht mit Farbstimmungen und grosse Gepäckfächer.',
  facts: [['Sitze', '300–350 typisch, höchstens 440'], ['Economy', '9 nebeneinander, 3-3-3'], ['Kabinenbreite', '5,61 m'], ['Kabinenhöhe (Druck)', 'höchstens 6 000 ft'], ['Im Modell', '']],
  parts: ['Business-Suiten', 'Economy-Sitze', 'Gepäckfächer', 'Bordküchen und Toiletten', 'Kabinenboden']
});
(function () {
  const y0 = FLOOR, F = [], ECO = [], BUS = [], BIN = [], GAL = [];
  F.push(gridGeo(stepsBy(CK.bulk, 56.0, 0.5), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), gridGeo(stepsBy(CK.bulk, 56.0, 0.5), [-1, 1], (x, u) => [x, y0 - 0.05, u * halfW(x, y0, 0.05)]));
  /* Business: 1-2-1 Suiten */
  let nb = 0, ne = 0;
  for (let x = 9.0; x < 17.6; x += 1.12) [[2.2, 0.62], [0.40, 0.55], [-0.40, 0.55], [-2.2, 0.62]].forEach(q => { const z = q[0]; if (Math.abs(z) > 2 && halfW(x, y0 + 0.6) < 2.65) return; BUS.push(rbox(0.95, 0.12, q[1], 0.04, x, y0 + 0.48, z), rbox(0.16, 0.7, q[1], 0.04, x + 0.42, y0 + 0.86, z), box(1.05, 1.05, 0.05, x - 0.05, y0 + 0.52, z + (z > 0 ? -1 : 1) * (q[1] / 2 + 0.03))); nb++; });
  /* Economy 3-3-3 */
  const EZ = [2.34, 1.88, 1.42, 0.46, 0, -0.46, -1.42, -1.88, -2.34];
  const HEAD = [], LEGS = [];
  const eco = (xa, xb) => { for (let x = xa; x < xb; x += 0.79) EZ.forEach(z => { if (halfW(x, y0 + 0.9) < Math.abs(z) + 0.3) return; ECO.push(rbox(0.46, 0.11, 0.42, 0.04, x, y0 + 0.44, z), rbox(0.09, 0.70, 0.42, 0.035, x + 0.25, y0 + 0.82, z, { rz: -0.12 })); HEAD.push(rbox(0.07, 0.17, 0.30, 0.025, x + 0.275, y0 + 1.08, z, { rz: -0.12, seg: 1 })); LEGS.push(box(0.05, 0.38, 0.05, x, y0 + 0.19, z)); ne++; }); };
  eco(20.6, 36.3); eco(39.7, 50.9);
  /* Gepäckfächer und Decke: Querschnitt als Linienzug (z, Höhe über Boden), entlang der Kabine gezogen */
  const XB0 = 8.4, XB1 = 54.6, ext = (prof, sgn, xa, xb) => gridGeo(stepsBy(xa == null ? XB0 : xa, xb == null ? XB1 : xb, 1.0), prof.map((_, i) => i), (x, i) => [x, y0 + prof[i][1], Math.sign(prof[i][0]) * Math.min(Math.abs(prof[i][0]), halfW(x, y0 + prof[i][1], 0.07)) * sgn], { flip: sgn < 0 });
  const PB = [[2.63, 1.60], [2.21, 1.60], [1.94, 1.66], [1.80, 1.82], [1.78, 2.04], [1.87, 2.17], [2.11, 2.22]], PC = [[0.74, 2.10], [0.82, 1.88], [0.72, 1.74], [0.40, 1.69], [0, 1.68], [-0.40, 1.69], [-0.72, 1.74], [-0.82, 1.88], [-0.74, 2.10]];
  const CEIL = [], LED = [];
  SIDES.forEach(sg => {
    BIN.push(ext(PB, sg));
    CEIL.push(ext(range(0, 1, 10).map(u => [lerp(1.87, 0.74, u), 2.17 + lerp(0, -0.07, u) + 0.13 * Math.sin(PI * u)]), sg));
    LED.push(box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.185, 1.85 * sg), box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.115, 0.77 * sg));
  });
  BIN.push(ext(PC, 1));
  [XB0, XB1].forEach(x => { BIN.push(box(0.04, 0.44, 1.5, x, y0 + 1.90, 0)); const zo = Math.min(2.62, halfW(x, y0 + 2.22, 0.07)); SIDES.forEach(sg => BIN.push(box(0.04, 0.6, zo - 1.80, x, y0 + 1.92, (zo + 1.80) / 2 * sg))); });
  /* Bordküchen und Toiletten an den Türen */
  [[5.25, 1.0], [7.85, 0.7], [20.0, 0.8], [36.75, 0.8], [39.1, 0.7], [51.4, 0.8], [54.3, 1.2]].forEach(q => GAL.push(box(q[1], 1.95, 1.3, q[0], y0 + 0.98, 0)));
  c.add(merge(F), c.m(0x39414f, { rough: 0.95 }), null, 'Kabinenboden');
  c.add(merge(BUS), c.m(0x6b7a8c, { rough: 0.7 }), null, 'Business-Suiten');
  c.add(merge(ECO), c.m(0x1f3c78, { rough: 0.8 }), null, 'Economy-Sitze'); c.add(merge(HEAD), c.m(0x9fb0c8, { rough: 0.8 }), null, 'Kopfstützen'); c.add(merge(LEGS), c.m(0x55595e, { metal: 0.6, rough: 0.4 }), null, 'Sitzgestelle');
  const lit = (col, gi) => { const m = c.m(col, { rough: 0.7, side: T.DoubleSide, glow: col, gi }); m.userData.noHi = true; return m; };
  c.add(merge(CEIL), lit(0xf4f2ee, 0.42), null, 'Kabinendecke');
  c.add(merge(BIN), lit(0xe9e7e2, 0.30), null, 'Gepäckfächer');
  c.add(merge(LED), lit(0xfff6e6, 1.4), null, 'LED-Lichtbänder');
  c.add(merge(GAL), c.m(0xcfd3d6, { metal: 0.3, rough: 0.5 }), null, 'Bordküchen und Toiletten');
  c.nb = nb; c.ne = ne; c.facts[4][1] = nb + ' Business-Suiten, ' + ne + ' Economy-Sitze';
})();

c = comp({
  id: 'fracht', name: 'Frachträume', short: 'Fracht', cat: 'Kabine und Fracht', ata: '25-50', color: 0xc08a4e, clip: true, anchor: [14, -2.0, 1.0],
  text: 'Unter dem Kabinenboden liegen ein vorderer und ein hinterer Frachtraum für Container und Paletten sowie ein Bulk-Raum für loses Gepäck. Die Standard-Container LD3 stehen zu zweit nebeneinander; Rollenbahnen und Antriebsrollen im Boden bewegen sie. Zwischen den Räumen liegen der Mittelflügelkasten und die Fahrwerksschächte.',
  facts: [['Vorderer Frachtraum', 'bis 20 LD3 (im Modell 20)'], ['Hinterer Frachtraum', 'bis 16 LD3 (im Modell 14)'], ['Bulk', 'hinten links, für loses Gepäck und Tiere'], ['Frachttüren', 'rechts vorn und hinten 2,40 × 1,76 m, Bulk links']],
  parts: ['Vorderer Frachtraum', 'Hinterer Frachtraum', 'Bulk-Frachtraum', 'LD3-Container', 'Frachtboden']
});
(function () {
  const L = [], Fl = [];
  const ld3 = (x, z) => { const s = Math.sign(z), g = new T.BoxGeometry(1.53, 1.6, 1.56); g.translate(x, CFLOOR + 0.8, z); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < CFLOOR + 0.5 && Math.abs(p.getZ(i)) > Math.abs(z) + 0.5) p.setZ(i, z + s * 0.28); } g.computeVertexNormals(); return g; };
  for (let i = 0, x = 7.3; i < 10; i++, x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  for (let i = 0, x = 37.0; i < 7; i++, x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  Fl.push(box(16.2, 0.05, 2 * halfW(6.5, CFLOOR - 0.06), 14.6, CFLOOR - 0.03, 0), box(13.6, 0.05, 2 * halfW(50.0, CFLOOR - 0.06), 43.2, CFLOOR - 0.03, 0));
  c.add(merge(L), c.m(0xb9bec4, { metal: 0.6, rough: 0.45 }), null, 'LD3-Container');
  c.add(merge(Fl), c.m(0x55595e, { rough: 0.9 }), null, 'Frachtboden');
})();
/* ====================== SYSTEME ====================== */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.7, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (x, y, z, side) => V(XE + x, YE + y, ZE * side + z * side);
const RT = 0.06;                                 // Rohrdicke im Modell (übertrieben, damit man sie sieht)

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [36, -1.4, 15],
  text: 'Die A350-900 tankt rund 141 000 Liter in drei Tanks: je einen Flügeltank links und rechts und den Mitteltank im Mittelflügelkasten. Aussen liegen Entlüftungstanks (Surge Tanks). Jeder Flügeltank hat Förderpumpen in einem Sammelbehälter nahe dem Triebwerk; der Mitteltank wird zuerst in die Flügeltanks umgepumpt. Ein Kraftstoffmengen-Messsystem mit Ultraschall- statt kapazitiven Sonden misst den Inhalt, und eine Inertgasanlage füllt die Tanks mit stickstoffreicher Luft gegen Explosionen.',
  facts: [['Nutzbarer Kraftstoff', 'ca. 141 000 L (rund 111 t)'], ['Tanks', '2 Flügeltanks, Mitteltank, 2 Entlüftungstanks'], ['Pumpen', 'je Flügeltank im Sammelbehälter, Transferpumpen im Mitteltank'], ['Inertisierung', 'stickstoffreiche Luft (FTIS)'], ['Betankung', 'Druckbetankung unter dem rechten Flügel']],
  parts: ['Flügeltanks', 'Mitteltank', 'Entlüftungstanks', 'Förderpumpen', 'Querspeiseventile', 'Schnellablassdüsen', 'APU-Leitung', 'Betankungsstation']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 5.5, 'Mitteltank'], [5.55, 26.6, 'Flügeltank'], [26.65, 28.9, 'Entlüftungstank']].forEach((t, i) => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.64, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2] + (i ? ' (links und rechts)' : '')); if (i < 2) c.add(gb, mFuel, null, t[2] + ', Kraftstoff');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(7.0, 0.2, -0.7, side);
    L.push(tube([pump, onW(ZE - 0.5, 0.2, -0.7, side), onW(ZE, 0.15, -0.6, side), engP(6.5, 2.0, 0, side), engP(5.0, 1.6, 0.0, side), engP(4.2, 1.15, 0.3, side)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
    L.push(tube([onW(8.0, 0.62, -0.7, side), onW(27.0, 0.62, -0.7, side), onW(27.6, 0.85, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    P.push(cyl(0.08, 0.04, 0.4, 'x', onW(27.6, 0.95, -1, side).x, onW(27.6, 0.95, -1, side).y, onW(27.6, 0.95, -1, side).z, 10));
  });
  L.push(tube([onW(7.0, 0.2, -0.7, 1), V(28.5, -2.6, 1.2), V(28.5, -2.6, -1.2), onW(7.0, 0.2, -0.7, -1)], RT));         // Querspeiseleitung
  L.push(tube([V(28.5, -2.6, 1.2), V(31, -2.7, 1.5), V(42, -2.4, 1.5), V(52, -1.6, 1.0), V(58, -0.2, 0.6), V(61.6, 0.95, 0.3)], RT * 0.7));   // APU-Leitung
  const rc = onW(15.0, 0.3, -1, -1);
  L.push(tube([rc, onW(13.0, 0.35, -0.6, -1), onW(4.0, 0.35, -0.6, -1), onW(4.0, 0.35, -0.6, 1), onW(15, 0.35, -0.6, 1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Kraftstoffleitungen');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 28.5, -2.6, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen, Ventile, Betankungsstation');
})();

/* ====================== HYDRAULIK: GRÜN UND GELB (2H/2E) ====================== */
/* Zwei unabhängige Systeme mit 5 000 psi, dazu elektrische Rückfallebenen (EHA, EBHA): «2H/2E». Grün hängt am linken, Gelb am rechten
   Triebwerk, jedes mit zwei triebwerksgetriebenen Pumpen (EDP) und einer elektrischen Pumpe (EMP) für den Boden. */
const HYD = [
  { id: 'hyd_g', name: 'Hydraulik Grün', short: 'Grün', col: 0x3fbf5f, k: 0,
    text: 'Das grüne System hat zwei triebwerksgetriebene Pumpen (EDP) am linken Trent XWB und eine elektrische Pumpe (EMP) für den Bodenbetrieb. Mit 5 000 psi statt 3 000 psi kommen dünnere Leitungen und kleinere Stellzylinder aus; das spart Gewicht. Es versorgt unter anderem das Fahrwerk, die Bugradlenkung, die Normalbremsen, Flugsteuerungs-Stellzylinder und die linke Schubumkehr.',
    facts: [['Druck', '5 000 psi (345 bar)'], ['Pumpen', '2 EDP links, 1 EMP'], ['Verbraucher', 'Fahrwerk, Lenkung, Normalbremsen, Ruder, Schubumkehr links']], parts: ['Triebwerkspumpen', 'Elektropumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_y', name: 'Hydraulik Gelb', short: 'Gelb', col: 0xffd23f, k: 2,
    text: 'Das gelbe System ist gleich aufgebaut, mit zwei EDP am rechten Trent XWB und einer EMP. Es versorgt Ersatzbremsen, Flugsteuerungs-Stellzylinder, die Frachttüren und die rechte Schubumkehr. Fallen beide Hydrauliksysteme aus, bewegen elektrohydraulische Stellzylinder (EHA, EBHA) mit eigener kleiner Pumpe die Ruder weiter: Strom statt zentraler Hydraulik. Darum treibt die Stauluftturbine der A350 nur einen Generator an.',
    facts: [['Druck', '5 000 psi (345 bar)'], ['Pumpen', '2 EDP rechts, 1 EMP'], ['Verbraucher', 'Ersatzbremsen, Ruder, Frachttüren, Schubumkehr rechts'], ['Rückfallebene', 'EHA und EBHA an den Rudern']], parts: ['Triebwerkspumpen', 'Elektropumpe', 'Behälter', 'Leitungen'] }
];
const RAT = {};
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systeme', ata: '29', color: h.col, clip: true, vis: false, anchor: h.k === 0 ? [38, -1.0, 11] : [38, -1.0, -11], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.70 + h.k * 0.025, dy = (h.k - 1) * 0.12, side = h.k === 0 ? 1 : -1;
  const wingRun = sd => [onW(SB + 0.3, f, -0.3, sd), onW(11, f, -0.3, sd), onW(18, f + 0.01, -0.3, sd), onW(26, f + 0.02, -0.3, sd)];
  const hub = V(31.5, -2.4 + dy, 0.4 * side);
  const trunk = [hub, V(40, -2.55 + dy, 0.4 * side), V(50, -1.8 + dy, 0.3 * side), V(55.5, 0.2 + dy, 0.2 * side), V(57.8, 1.1 + dy, 0)];
  L.push(tube(trunk, RT)); L.push(tube([V(57.8, 1.1 + dy, 0), V(58.4, 2.4, 0.1 * side), fv(VT, 3 + h.k * 1.5, fRud(3 + h.k * 1.5) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(s => L.push(tube([V(57.8, 1.1 + dy, 0), sideV(fv(HT, 2.5 + h.k * 1.5, 0.68, 0), s)], RT * 0.8)));
  L.push(tube([engP(2.9, -1.20, 0.2, side), engP(4.8, 1.5, 0.15, side), engP(7.2, 1.75, 0, side), onW(ZE, f, -0.3, side)].concat(wingRun(side).slice(1)), RT));
  L.push(tube([onW(ZE, f, -0.3, side), onW(5.5, f, -0.3, side), hub], RT));
  L.push(tube(wingRun(-side), RT * 0.8));
  if (h.k === 0) {
    SIDES.forEach(s => L.push(tube([hub, V(MG.x, -2.1, (MG.z - 1.2) * s)], RT * 0.8)));
    L.push(tube([hub, V(26, -2.8, 0), V(14, -2.9, 0.3), V(6.5, -2.5, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
  } else L.push(tube([hub, V(30, -2.6, -1.0), V(12, -2.6, -1.9)], RT * 0.7));
  P.push(cyl(0.17, 0.17, 0.42, 'x', XE + 2.9, YE - 1.20, (ZE + 0.2) * side, 14), cyl(0.17, 0.17, 0.42, 'x', XE + 3.45, YE - 1.18, (ZE + 0.1) * side, 14));
  P.push(cyl(0.3, 0.3, 0.8, 'x', 30.5, -2.4, side * 1.4, 16), cyl(0.18, 0.18, 0.45, 'x', 29.4, -2.7, side * 1.0, 12));
  c.add(merge(L), mL, null, 'Hydraulikleitungen');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen und Behälter');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Elektrische Anlage', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [9, -1.6, 1.6],
  text: 'Jedes Trent XWB treibt zwei Generatoren mit variabler Frequenz (VFG, je 100 kVA, 230 V Wechselstrom) direkt an, ohne Konstantdrehzahlgetriebe; dazu kommt der Generator der APU mit 150 kVA. Die höhere Spannung spart Kupfer. Im Notfall klappt rechts aus der Bauchverkleidung die Stauluftturbine (RAT) aus; sie treibt bei der A350 nur einen Generator an, denn die Ruder laufen dann über elektrische Rückfall-Stellzylinder. Batterien überbrücken die Umschaltzeit.',
  facts: [['Hauptgeneratoren', '4 VFG zu je 100 kVA, 230 V AC'], ['APU-Generator', '150 kVA'], ['Notstrom', 'RAT mit Generator, Batterien'], ['Gleichstrom', '28 V DC über Gleichrichter'], ['Elektronikraum', 'unter dem Cockpit']],
  parts: ['Generatoren (VFG)', 'APU-Generator', 'Stauluftturbine (RAT)', 'Elektronikraum', 'Hauptleitungen', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(cyl(0.26, 0.26, 0.5, 'x', XE + 3.1, YE - 1.1, (ZE - 0.40) * side, 16), cyl(0.26, 0.26, 0.5, 'x', XE + 3.7, YE - 1.1, (ZE - 0.45) * side, 16));
    L.push(tube([engP(3.1, -1.1, -0.40, side), engP(5.0, 1.45, -0.1, side), engP(7.4, 1.8, 0, side), onW(ZE, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(24, -1.4, 1.0 * side), V(12, -1.0, 1.6 * side), V(7.6, -1.2, 1.2 * side)], RT * 0.8));
  });
  L.push(tube([V(62.0, 1.15, 0.3), V(57, 0.4, 1.2), V(45, -0.5, 2.2), V(25, -0.4, 2.4), V(10, -0.6, 2.0), V(7.6, -1.2, 1.2)], RT * 0.8));
  L.push(tube([V(7.6, -1.2, 0), V(7.2, -0.7, 0.5), V(4.4, -0.7, 0.8), V(2.6, -0.2, 0.7)], RT * 0.7));
  L.push(tube([V(39.5, -2.75, -2.2), V(36, -2.0, -1.6), V(24, -1.4, -1.0)], RT * 0.7));
  for (let i = 0; i < 6; i++) P.push(box(0.55, 1.3, 0.5, 6.4 + (i % 3) * 0.65, -1.4, i < 3 ? 0.65 : -0.65));
  P.push(box(0.5, 0.3, 0.4, 5.8, -1.95, 0), cyl(0.18, 0.18, 0.35, 'x', 61.9, 1.15, 0.45, 14));
  c.add(merge(L), mL, null, 'Hauptleitungen'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generatoren und Elektronikraum');
  /* Stauluftturbine rechts in der Bauchverkleidung (Airbus: Zugang 39,48 m hinter der Nase, 2,50 m rechts): liegt eingefahren nach vorn, klappt nach unten aus */
  const A0 = V(39.5, -2.75, -2.5), p = pivot(c.g, V(39.5, -2.75, -2.9), V(39.5, -2.75, -2.1), 1);
  const g = merge([rod(A0, V(39.5, -4.1, -2.5), 0.07, 10), cyl(0.16, 0.16, 0.36, 'x', 39.4, -4.2, -2.5, 14), sph(0.14, 39.17, -4.2, -2.5, 1.2, 1, 1)]);
  c.add(g, c.m(0x6b737b, { metal: 0.7, rough: 0.4 }), p.inner, 'Stauluftturbine (RAT)');
  const bl = new T.Group(); bl.position.set(39.17, -4.2, -2.5); p.inner.add(bl);
  c.add(merge([box(0.04, 1.0, 0.14, 0, 0, 0), box(0.04, 0.14, 1.0, 0, 0, 0)]), c.m(0x30353a, { rough: 0.5 }), bl, 'RAT-Propeller');
  RAT.g = p; RAT.blades = bl;
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Zapfluft und Enteisung', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [30, -0.6, 8.5],
  text: 'Die A350 nutzt wie die meisten Verkehrsflugzeuge Zapfluft: Heisse, verdichtete Luft wird am Mittel- oder Hochdruckverdichter des Trent XWB entnommen, im Vorkühler am Pylon abgekühlt und über Leitungen in der Flügelvorderkante zur Rumpfmitte geführt. Dort speist sie die Klimaaggregate, die Druckbeaufschlagung der Hydraulikbehälter und die Flügelenteisung der Vorflügel. Am Boden liefert die APU die Luft.',
  facts: [['Quelle', 'MD-/HD-Verdichter Trent XWB, am Boden APU'], ['Vorkühler', 'im Pylon'], ['Verbraucher', 'Packs, Flügel- und Triebwerksenteisung'], ['Querverbindung', 'Crossbleed-Ventil in der Rumpfmitte']],
  parts: ['Zapfluftventile', 'Vorkühler', 'Leitungen in der Vorderkante', 'Querverbindung', 'Enteisungsleitung der Vorflügel']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  SIDES.forEach(side => {
    L.push(tube([engP(4.2, 0.9, 0, side), engP(6.0, 1.6, 0, side), engP(7.4, 1.85, 0, side), onW(ZE, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(27.5, -2.2, 1.2 * side)], RT * 1.2));
    P.push(box(0.8, 0.45, 0.5, XE + 6.4, YE + 1.85, ZE * side));
    A.push(tube([onW(12.3, 0.06, 0.2, side), onW(29.0, 0.06, 0.2, side)], RT * 0.8));
  });
  L.push(tube([V(27.5, -2.2, 1.2), V(27.5, -2.2, -1.2)], RT * 1.2));
  L.push(tube([V(27.5, -2.2, 0), V(36, -2.5, 0.6), V(47, -2.2, 0.6), V(55, -0.3, 0.5), V(61.6, 1.0, 0.4)], RT));
  c.add(merge(L), mL, null, 'Zapfluftleitungen'); c.add(merge(A), mW, null, 'Flügelenteisung der Vorflügel'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Vorkühler');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druck', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [27.5, -2.9, -2.4],
  text: 'Zwei Klimaaggregate (Packs) unter der Bauchverkleidung kühlen die Zapfluft in Luftkreisläufen mit Turbine und Wärmetauschern. In der Mischkammer wird sie mit gefilterter Kabinenluft gemischt und über Steigleitungen in die Deckenkanäle verteilt. Die A350 hält den Kabinendruck auf höchstens 6 000 ft Druckhöhe; zwei Ausflussventile regeln den Druck.',
  facts: [['Packs', '2 unter dem Mittelflügel'], ['Kabinendruckhöhe', 'höchstens 6 000 ft'], ['Luftmischung', 'rund 50 % Frischluft, HEPA-Filter'], ['Zonen', 'mehrere Temperaturzonen']],
  parts: ['Klimaaggregate', 'Mischkammer', 'Steigleitungen', 'Deckenkanäle', 'Ausflussventile']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(rbox(3.0, 0.9, 1.3, 0.15, 27.6, -2.95, 1.6 * side));
    L.push(tube([V(27.6, -2.5, 1.6 * side), V(26.2, -1.5, 0.6 * side), V(25.6, -1.1, 0)], RT * 1.2));
    L.push(tube([V(25.6, -1.1, 0), V(25.4, -0.7, 2.6 * side), V(25.4, 1.9, 2.1 * side), V(25.4, 2.35, 1.2 * side), V(7, 2.35, 1.2 * side)], RT * 1.1));
    L.push(tube([V(25.4, 2.35, 1.2 * side), V(54.5, 2.35, 1.2 * side)], RT * 1.1));
  });
  P.push(box(1.0, 0.8, 1.2, 25.6, -1.2, 0));
  c.add(merge(L), mL, null, 'Luftverteilung'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs und Mischkammer');
})();
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0xc77dff, clip: true, anchor: [62.5, 1.6, 1.0],
  text: 'Im Heckkonus sitzt eine kleine Gasturbine (Auxiliary Power Unit, Honeywell HGT1700). Am Boden liefert sie Strom und Zapfluft für Klima und Triebwerksstart, im Flug dient sie als Reserve, auch für ETOPS-Langstrecken über Wasser. Vor dem Start öffnet sich die Einlassklappe oben rechts am Konus; die Abgase verlassen das Flugzeug durch die runde Öffnung ganz hinten an der Heckspitze.',
  facts: [['Lage', 'Heckkonus, hinter dem Druckschott'], ['Typ', 'Honeywell HGT1700'], ['Generator', '150 kVA'], ['Abgas', 'runder Auslass an der Heckspitze'], ['ETOPS', 'Start im Flug möglich']],
  parts: ['Gasturbine', 'Generator', 'Einlassklappe', 'Abgasrohr', 'Brandschott']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 });
  const yc = sec(LEN).yc;
  c.add(merge([cyl(0.40, 0.40, 1.3, 'x', 62.4, 1.12, 0, 20), cyl(0.24, 0.40, 0.45, 'x', 63.28, 1.14, 0, 18), tube([V(63.5, 1.15, 0), V(64.3, 1.22, 0), V(65.2, yc, 0)], 0.17, { rs: 12 })]), m, null, 'Gasturbine und Abgasrohr');
  c.add(box(0.05, 1.3, 1.1, 61.4, sec(61.4).yc, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Brandschott');
  const xa = 61.8, xb = 62.8, tA = PI - 0.95, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA - 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA - 0.32, tA, 6), (x, t) => fpt(x, t, 0.012)), c.m(NIGHT, paint()), p.inner, 'Einlassklappe');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xffe066, anchor: [43, 2.6, 32],
  text: 'Positionslichter an den Flügelspitzen (links rot, rechts grün, hinten weiss) sitzen bei der A350 an der Hinterkante der hochgebogenen Spitzen. Dazu blitzen weisse Strobes, oben und unten am Rumpf rote Beacons, die anzeigen, dass Triebwerke laufen oder gleich starten. Lande- und Rollscheinwerfer sitzen in der Flügelwurzel und am Bugfahrwerk.',
  facts: [['Positionslichter', 'rot links, grün rechts, weiss hinten'], ['Beacons', 'oben und unten, rot'], ['Strobes', 'Flügelspitzen und Heck, weiss'], ['Scheinwerfer', 'Flügelwurzel, Bugfahrwerk']],
  parts: ['Positionslichter', 'Strobes', 'Beacons', 'Landescheinwerfer']
});
const LIGHTS = [];
const GLOW = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); })();
(function () {
  const lamp = (pos, col, kind, parent) => {
    const m = c.m(col, { glow: col, gi: 0.15, rough: 0.3 }); m.userData.noHi = true;
    const me = c.add(sph(0.06, pos.x, pos.y, pos.z, 1, 1, 1, 12, 8), m, parent, kind === 'nav' ? 'Positionslicht' : kind === 'strobe' ? 'Strobe' : kind === 'beacon' ? 'Beacon' : 'Scheinwerfer', { cast: false });
    const sm = new T.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const sp = new T.Sprite(sm); sp.position.copy(pos); sp.scale.set(1.0, 1.0, 1); sp.visible = false; (parent || c.g).add(sp);
    LIGHTS.push({ m, sp, kind });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.05, 0.3, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.1, 0.75, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN - 0.4, FT(LEN - 0.4) + 0.05, 0), 0xffffff, 'strobe'); lamp(V(34, 3.09, 0), 0xff2020, 'beacon'); lamp(V(31, -3.66, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, FB(NG.x + 0.3) - 0.02, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Luftdaten-Sensoren', short: 'Sensoren', cat: 'Avionik und Licht', ata: '34', color: 0x7ee0c2, anchor: [1.9, -0.8, 1.8],
  text: 'Am Bug messen Staurohre (Pitot) den Gesamtdruck, statische Druckabnehmer den Umgebungsdruck, Anstellwinkelgeber und Temperaturfühler den Luftzustand. Die Luftdatenrechner berechnen daraus Fahrt, Höhe, Mach und Anstellwinkel für Anzeigen und Fly-by-Wire.',
  facts: [['Staurohre', '3, beheizt'], ['Anstellwinkelgeber', '2'], ['Temperaturfühler', 'TAT-Sonde'], ['Rechner', 'Luftdaten- und Trägheitsreferenzsystem']],
  parts: ['Staurohre', 'Anstellwinkelgeber', 'Statische Druckabnehmer', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  /* je Seite drei Sonden senkrecht untereinander unter der Vorderkante der Frontscheibe (Airbus-Renderings, Flugfoto F-WXWB):
     oben und unten Staurohr (kurzer Schaft, Rohr nach vorn), dazwischen Anstellwinkelgeber (Fahne nach hinten) */
  SIDES.forEach(side => {
    [-0.58, -1.24].forEach(y => { const t = tOf(1.85, y, side), a = fv3(1.85, t, 0), b = fv3(1.85, t, 0.13); P.push(rod(a, b, 0.022, 6), rod(b, b.clone().add(V(-0.17, 0, 0)), 0.014, 6)); });
    const t = tOf(1.85, -0.86, side), a = fv3(1.85, t, 0), b = fv3(1.85, t, 0.09); P.push(rod(a, b, 0.018, 6), box(0.13, 0.016, 0.05, b.x + 0.05, b.y, b.z));
  });
  c.add(merge(P), mS, null, 'Staurohre und Anstellwinkelgeber');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Rumpfstruktur', short: 'Spanten', cat: 'Struktur', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [46, 2.4, 2.6],
  text: 'CFK-Spanten im Abstand von rund 0,64 m geben dem Rumpf die Form, Stringer in Längsrichtung versteifen die Haut. Der Kabinenboden liegt auf Querträgern, darunter der Frachtboden. Vorn schliesst das Druckschott hinter dem Radom, hinten ein gewölbtes Druckschott vor dem Heckkonus den druckbelüfteten Bereich ab.',
  facts: [['Spantabstand', 'ca. 0,64 m'], ['Druckschotte', 'vorn eben, hinten gewölbt'], ['Druckdifferenz', 'ca. 0,6 bar']], parts: ['Spanten', 'Stringer', 'Bodenträger', 'Druckschotte']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 64.8; x += 1.27) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.2, 60, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  F.push(lathe(range(0, 1, 10).map(u => [1.74 * Math.sin(u * PI / 2) + 0.01, 57.0 + 0.7 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, 1.02, 1).translate(0, sec(57).yc, 0));
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
/* ====================== BEDIENUNG UND DARSTELLUNG ====================== */
let dirty = true;
const S = { sel: null, hit: '', cut: 'aus', cutX: 30, labels: false, preset: 'aussen', view: 'home', inside: false, mode: 'model', stop: null, lblOnly: null, cmp: false };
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
if (RAT.g) byId.verkleidung.g.add(RAT.g.g);

function applyGhost(c) {
  c.mats.forEach(m => {
    const o = m.userData.o0;
    if (o.env == null) { o.env = m.envMapIntensity; o.cc = m.clearcoat || 0; o.at = m.alphaTest || 0; }
    if (c.ghost) { m.transparent = true; m.opacity = Math.min(o.o, 0.2); m.depthWrite = false; m.envMapIntensity = 0.25; m.alphaTest = o.at ? 0.02 : 0; if (m.isMeshPhysicalMaterial) m.clearcoat = 0; }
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
function applyVis() {
  comps.forEach(c => { c.g.visible = c.vis; if (c.row) { c.chk.checked = c.vis; c.row.classList.toggle('off', !c.vis); c.ghBtn.setAttribute('aria-pressed', c.ghost); } });
  syncPresets(); syncLegend(); shadowDirty = true; dirty = true;
}
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.3)], oben: [new T.Plane(V(0, -1, 0), 1.08)], quer: [new T.Plane(V(1, 0, 0), -30)] };
function applyCut() {
  const pl = CUTS[S.cut]; CUTS.quer[0].constant = -S.cutX;
  comps.forEach(c => { if (c.clip) c.all.forEach(m => { m.clippingPlanes = m.userData.fuel ? [FUEL.plane].concat(pl) : pl; m.needsUpdate = true; }); });
  $('cutX').hidden = S.cut !== 'quer';
  syncBar(); shadowDirty = true; dirty = true;
}

/* ---------- Bauteilliste ---------- */
const CAT_ORDER = ['Struktur', 'Flugsteuerung', 'Fahrwerk', 'Triebwerke', 'Systeme', 'Kabine und Fracht', 'Avionik und Licht'];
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
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'spitze', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'hyd_g', 'hyd_y', 'elektrik', 'zapfluft', 'klima', 'apu', 'struktur', 'fluegelstruktur'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'], ENGS = ['triebwerk', 'pylone'];
const PRESETS = [
  { id: 'aussen', name: 'Aussen', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'Röntgen', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Struktur', vis: ['rumpf', 'struktur', 'fluegelstruktur', 'fluegel', 'spitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung', 'gondel'].concat(CTRL, GEARS, ENGS), ghost: ['rumpf', 'fluegel', 'spitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung'], cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulik', vis: SKINS.concat(CTRL, GEARS, ['triebwerk', 'pylone', 'hyd_g', 'hyd_y']), ghost: SKINS, cut: 'aus', view: 'top' },
  { id: 'kraftstoff', name: 'Kraftstoff', vis: SKINS.concat(['triebwerk', 'pylone', 'kraftstoff', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Luft und Strom', vis: SKINS.concat(['triebwerk', 'pylone', 'zapfluft', 'klima', 'elektrik', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Kabine', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'oben', view: 'top' },
  { id: 'triebwerk', name: 'Trent XWB offen', vis: without(ALL, SYS).concat(['apu']), ghost: ['gondel'], cut: 'aus', view: 'eng' },
  { id: 'spitze', name: 'Flügelspitze', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'aus', view: 'tip' }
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
  home: { dir: [-0.76, 0.17, 0.62], t: [31, 0.6, 0], span: 55, vspan: 23 }, side: { dir: [0, 0.03, 1], t: [33.4, 2.4, 0], span: 71, vspan: 27 },
  top: { dir: [0.0001, 1, 0.012], t: [33.4, 0, 0], span: 70 }, front: { dir: [-1, 0.1, 0.06], t: [28, 2.0, 0], span: 68, vspan: 26 },
  rear: { dir: [1, 0.22, 0.34], t: [35, 3, 0], span: 66, vspan: 30 }, eng: { dir: [-0.78, 0.12, 0.62], t: [XE + 2.8, YE + 0.2, ZE], span: 10.5 },
  tip: { dir: [-0.62, 0.18, 0.76], t: [45.2, 1.9, 30.6], span: 9.5 }, gear: { dir: [-0.55, 0.05, 0.84], t: [MG.x, -3.8, MG.z], span: 8.5 },
  hl: { dir: [0.72, 0.34, 0.6], t: [39.5, 0.4, 15], span: 24 }, nose: { dir: [-0.72, 0.22, 0.66], t: [3.0, 0.2, 0], span: 9.5 },
  cockpit: { pos: [CK.bulk - 0.35, CK.eyeY + 0.15, -0.02], t: [CK.panelX - 0.5, CK.eyeY - 0.45, 0], fov: 70 }, pilot: { pos: [CK.eyeX, CK.eyeY, CK.eyeZ], t: [CK.eyeX - 3, CK.eyeY - 0.8, CK.eyeZ * 0.55], fov: 72 },
  cabin: { pos: [53.6, FLOOR + 1.62, 0.94], t: [15, FLOOR + 0.9, 0.9], fov: 66 }
};
let camAnim = null;
function flyTo(pos, tgt, dur) {
  if (REDUCED || dur === 0) { camera.position.copy(pos); controls.target.copy(tgt); camAnim = null; dirty = true; return; }
  camAnim = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, k: 0, dur: dur || 1.2 };
}
function stepCam(dt) {
  if (!camAnim) return false;
  camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k);
  camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e);
  if (camAnim.k >= 1) camAnim = null; return true;
}
function distFor(span, vspan) {
  const vf = camera.fov * D2R / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  return Math.max(span / 2 / Math.tan(hf), (vspan || span) / 2 / Math.tan(vf)) * 1.06 + span * 0.06;
}
function setInside(on) {
  S.inside = on; document.body.classList.toggle('inside', on);
  camera.near = on ? 0.03 : 0.1; camera.updateProjectionMatrix();
  controls.minDistance = on ? 0.02 : 0.4; controls.maxDistance = on ? 2.0 : 300; controls.maxPolarAngle = on ? PI * 0.97 : PI * 0.6;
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
    const d = V(dd[0], dd[1], dd[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]); flyTo(t.clone().addScaledVector(d, v === 'top' && portrait ? distFor(74, 82) : distFor(w.span, w.vspan)), t, dur);
  }
  syncBar(); dirty = true;
}
function flyView(w, dur) {
  if (S.inside) { setInside(false); dur = 0; }
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const d = V(w.dir[0], w.dir[1], w.dir[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]);
  flyTo(t.clone().addScaledVector(d, distFor(w.span, w.vspan)), t, dur); S.view = null; syncBar();
}
function focusComp(c) {
  if (S.inside) setInside(false);
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const b = new T.Box3(); c.g.traverseVisible(o => { if (o.isMesh) b.expandByObject(o); });
  if (b.isEmpty()) b.setFromObject(c.g); if (b.isEmpty()) return;
  const ctr = b.getCenter(V()), size = b.getSize(V()).length();
  const dir = camera.position.clone().sub(controls.target).normalize();
  flyTo(ctr.clone().addScaledVector(dir, Math.max(4, distFor(size * 0.72))), ctr); S.view = null; syncBar();
}

/* ---------- Infokarte ---------- */
const INTRO = '<div class="ih"><h2>Bauteil wählen</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'Ein Tipp' : 'Ein Klick') + ' auf ein Bauteil im Modell oder in der Liste zeigt Aufgabe, Kenndaten und Bestandteile. Mit dem Häkchen blendet man ein System ein oder aus, der Halbkreis macht es durchsichtig. Der Rundgang oben führt durch die Besonderheiten der A350.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd_g: 'hyd_g', hyd_y: 'hyd_y', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack' };
function renderInfo() {
  const c = S.sel;
  infoEl.hidden = !c && !PHONE.matches;
  if (!c) { infoEl.innerHTML = INTRO; return; }
  infoEl.innerHTML = '<div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Schliessen" title="Schliessen">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span><span>' + esc(c.cat) + '</span></p>' +
    (S.hit ? '<p class="hit">Angeklickt: ' + esc(S.hit) + '</p>' : '') +
    (FLOWHINT[c.id] ? '<p class="live" id="liveStat"></p>' : '') + '<p class="txt">' + esc(c.text) + '</p>' +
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
  if (c) { applyHi(c); if (!fromList && c.row.scrollIntoView) c.row.scrollIntoView({ block: 'nearest' }); if (PHONE.matches) setTab('info'); }
  comps.forEach(x => x.row && x.row.classList.toggle('sel', x === S.sel));
  renderInfo(); syncLegend(); dirty = true;
}
PHONE.addEventListener && PHONE.addEventListener('change', renderInfo);

/* ---------- Ansichtsleiste und Reiter ---------- */
function syncBar() {
  document.querySelectorAll('#cutSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.cut));
  document.querySelectorAll('#lblSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.l === '1') === S.labels));
  document.querySelectorAll('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  document.querySelectorAll('#cmpSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.k === '1') === S.cmp));
}
$('cutSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.c; S.preset = null;
  if (S.inside && S.cut !== 'aus') goView('home');
  applyCut(); syncPresets();
});
$('cutX').addEventListener('input', e => { S.cutX = +e.target.value; CUTS.quer[0].constant = -S.cutX; shadowDirty = true; dirty = true; });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.labels = b.dataset.l === '1'; syncBar(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
$('cmpSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setCompare(b.dataset.k === '1'); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); dirty = true; }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Grössenvergleich: Umriss einer A321neo (44,51 m lang, 35,80 m Spannweite) am selben Stand ---------- */
const CMP = (function () {
  const g = new T.Group(), y = GY + 3.82, m = new T.MeshBasicMaterial({ color: 0xffb224, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide });
  const L = [];
  L.push(lathe([[0.001, 0], [0.9, 0.8], [1.6, 2.2], [1.97, 4.5], [1.98, 33], [1.6, 39], [0.9, 43], [0.3, 44.51]], 28, 'x').translate(0, y, 0));
  const wing = (sp, x0, c0, x1, c1, dy, th) => { const sh = new T.Shape(); sh.moveTo(x0, 0); sh.lineTo(x0 + c0, 0); sh.lineTo(x1 + c1, sp); sh.lineTo(x1, sp); sh.closePath(); const ge = new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); ge.rotateX(PI / 2); ge.translate(0, dy, 0); return ge; };
  SIDES.forEach(s => { const w = wing(17.9, 17.1, 6.1, 26.2, 1.5, y - 1.1, 0.25); if (s < 0) w.scale(1, 1, -1); L.push(w); const h = wing(6.2, 38.4, 3.9, 42.5, 1.2, y + 1.0, 0.12); if (s < 0) h.scale(1, 1, -1); L.push(h); });
  const v = wing(5.9, 36.6, 5.3, 41.8, 1.3, 0, 0.15); v.rotateX(PI / 2); v.translate(0, y + 1.9, 0); L.push(v);
  SIDES.forEach(s => L.push(cyl(1.0, 1.0, 3.6, 'x', 16.25, y - 2.05, 5.75 * s, 20)));
  const me = new T.Mesh(merge(L), m); me.renderOrder = 5; g.add(me);
  const lm = new T.LineBasicMaterial({ color: 0xffb224, transparent: true, opacity: 0.9 });
  const ed = new T.LineSegments(new T.EdgesGeometry(me.geometry, 35), lm); g.add(ed);
  g.visible = false; scene.add(g); return g;
})();
function setCompare(on) { S.cmp = on; CMP.visible = on; syncBar(); dirty = true; }

/* ---------- Flugzeugzustand ---------- */
/* A350: Klappenhebel 0, 1, 2, 3, FULL; in Stellung 1 fahren am Boden auch die Klappen aus (1+F). Werte [Vorflügel, Klappen] in Grad,
   gerundet und für das Modell vereinfacht. Die Droop-Nose innen bleibt ohne Spalt, die äusseren Vorflügel öffnen ab Stellung 3 einen Spalt. */
const CONF = [[0, 0, '0'], [20, 0, '1'], [20, 9, '1+F'], [23, 15, '2'], [27, 22, '3'], [27, 32, 'FULL']];
const A = {
  gear: 1, gearCmd: 1, conf: 0, slat: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 2, thsCmd: 2,
  door: 0, doorCmd: 0, eng: [false, false], thr: 0, n1: [0, 0], n2: [0, 0], ang1: [0, 0], ang2: [0, 0], rev: 0, revCmd: 0,
  apu: false, apuN: 0, apuFlap: 0, ext: false, dem: false, ratCmd: false, rat: 0, ratAng: 0, fuel: 60,
  lights: false, air: false, ias: 0, iasCmd: 0, hp: [0, 0], ai: false, t: 0
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.5;
const FS = {};
function systems(dt) {
  const any = run(0) || run(1), gen = any || A.apuN > 0.95 || A.ext, bleed = any || A.apuN > 0.95;
  /* zwei Systeme mit 5 000 psi: Grün am linken, Gelb am rechten Triebwerk, sonst die elektrischen Pumpen (EMP). Die RAT liefert nur Strom. */
  const tgt = [run(0) || (A.dem && gen) ? 5000 : 0, run(1) || (A.dem && gen) ? 5000 : 0];
  A.hp = A.hp.map((p, i) => toward(p, tgt[i], dt * (tgt[i] > p ? 4300 : 1100)));
  FS.fuel = A.n2[0] > 0.05 || A.n2[1] > 0.05 || A.apuN > 0.1;
  FS.hyd_g = A.hp[0] > 2500; FS.hyd_y = A.hp[1] > 2500;
  FS.elec = gen || (A.rat > 0.95 && A.air); FS.bleed = bleed; FS.pack = bleed; FS.wai = A.ai && any;
  if (A.air && !gen && !A.ratCmd && !A.eng[0] && !A.eng[1]) { A.ratCmd = true; syncCtl(); }
}
function poseSum() { return A.gear + A.slat + A.flap + A.sb + A.gs + A.roll + A.pitch + A.yaw + A.ths + A.door + A.rev + A.rat + A.apuFlap; }
function step(dt) {
  A.t += dt;
  const before = poseSum();
  A.gear = toward(A.gear, A.gearCmd, dt / 8);
  A.slat = toward(A.slat, CONF[A.conf][0], dt * 8); A.flap = toward(A.flap, CONF[A.conf][1], dt * 5);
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
    A.ang1[k] = (A.ang1[k] + A.n1[k] * 3.6 * dt) % TAU; A.ang2[k] = (A.ang2[k] + A.n2[k] * 9.0 * dt) % TAU;
  }
  if (A.rat > 0.9 && A.air) A.ratAng = (A.ratAng + dt * 24) % TAU;
  A.ias = toward(A.ias, A.iasCmd, dt * 25);
  systems(dt);
  const moved = Math.abs(before - poseSum()) > 1e-7;
  applyAnim();
  const flowing = Object.keys(FS).some(k => FS[k]);
  return { moved, active: moved || A.n1[0] > 0.001 || A.n1[1] > 0.001 || A.n2[0] > 0.001 || A.n2[1] > 0.001 || A.apuN > 0.001 || A.lights || A.eng[0] || A.eng[1] || flowing || (A.rat > 0.9 && A.air) };
}
let flowT = 0;
function applyAnim() {
  ANIM.slats.forEach(p => { const k = A.slat / 27, ch = W.ch(Math.abs(p.A.z)), gap = sstep(23, 27, A.slat); if (p.dnd) setPivot(p, A.slat * D2R * p.side); else setPivot(p, A.slat * D2R * p.side, V(-(0.045 + 0.02 * gap) * ch * k, -0.03 * ch * k, 0)); });
  ANIM.flaps.forEach(p => { const k = A.flap / 30; setPivot(p, -A.flap * D2R * p.side, V(0.55 * p.cf * k, -0.08 * p.cf * k, 0)); });
  ANIM.ail.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 22 + Math.min(A.flap, 30) * 0.15; setPivot(p, -down * D2R * p.side); });
  const droop = 6 * Math.min(1, A.flap / 20);
  ANIM.spoil.forEach(p => {
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 3) a = Math.max(a, up * 35); a = Math.max(a, A.sb * 30, A.gs * 60);
    setPivot(p, (a > 0.5 ? a : -droop) * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 28 : A.pitch * 20; setPivot(p, up * D2R * p.side); });
  ANIM.rud.forEach(p => setPivot(p, A.yaw * 27 * D2R));
  poseGear(A.gear);
  const k1 = sstep(0, 0.3, A.door), k2 = sstep(0.25, 1, A.door);
  ANIM.doors.forEach(d => d.g.position.set(-(d.w + 0.15) * k2, 0.06 * k1, d.side * 0.35 * k1));
  ANIM.cargo.forEach(p => setPivot(p, -1.9 * sstep(0.1, 1, A.door)));
  if (RAT.g) { setPivot(RAT.g, -(1 - sstep(0, 1, A.rat)) * PI / 2); RAT.blades.rotation.x = A.ratAng; }
  if (APU.flap) setPivot(APU.flap, -0.5 * sstep(0, 1, A.apuFlap));
  ENG.forEach(E => {
    const k = E.no - 1;
    E.SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    E.setReverser(sstep(0, 1, A.rev) * (A.eng[k] || A.n2[k] > 0.3 ? 1 : 0));
  });
  RADAR.rotation.y = A.eng[0] || A.eng[1] ? Math.sin(A.t * 1.3) * 1.0 : RADAR.rotation.y * 0.9;
  const ph = A.t % 1, strobe = A.lights && (ph < 0.05 || (ph > 0.13 && ph < 0.18)), beacon = (A.lights || A.eng[0] || A.eng[1] || A.n2[0] > 0.05 || A.n2[1] > 0.05) && ((A.t * 1.1) % 1) < 0.14;
  LIGHTS.forEach(l => {
    const on = l.kind === 'strobe' ? strobe : l.kind === 'beacon' ? beacon : A.lights;
    l.m.emissiveIntensity = on ? 3 : 0.15; l.sp.visible = on; l.sp.material.opacity = on ? 0.9 : 0;
  });
  FLOWMATS.forEach(m => { const on = !!FS[m.userData.flowKey]; m.emissiveIntensity = on ? 1.7 : 0; });
  const gv = !A.air && !A.eng[0] && !A.eng[1], pv = A.ext && !A.air;
  if (ENV.gse.visible !== gv || ENV.gpu.visible !== pv) { ENV.gse.visible = gv; ENV.gpu.visible = pv; shadowDirty = true; }
  if (ENV.g.visible === A.air) { setAir(A.air); shadowDirty = true; }
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, eng: [false, false], thr: 0, revCmd: 0, doorCmd: 0, lights: false, apu: true, dem: false, ratCmd: false, air: false, iasCmd: 0, thsCmd: 2 },
  taxi: { gearCmd: 1, conf: 2, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.05, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 15, thsCmd: 4 },
  to: { gearCmd: 1, conf: 2, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 1, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 160, thsCmd: 4 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.75, revCmd: 0, doorCmd: 0, lights: false, apu: false, dem: false, ratCmd: false, air: true, iasCmd: 290, thsCmd: 1 },
  ldg: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.3, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: true, iasCmd: 150, thsCmd: 3 },
  roll: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 1, eng: [true, true], thr: 0, revCmd: 1, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 70, thsCmd: 3 }
};
let phase = 'park';
function setPhase(p) {
  phase = p; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0;
  /* im Flug laufen die Triebwerke schon: keine Anlaufphase, sonst fiele kurz der Strom aus */
  if (A.air) for (let k = 0; k < 2; k++) if (A.eng[k]) { A.n1[k] = 0.2 + 0.72 * A.thr; A.n2[k] = 0.6 + 0.4 * A.n1[k]; }
  if (A.air) { A.hp = [5000, 5000]; A.ratCmd = false; }
  syncCtl();
}
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
const ctl = { gear: $('gearBtn'), door: $('doorBtn'), gs: $('gsBtn'), rev: $('revBtn'), light: $('lightBtn') };
const anyCmd = () => { phase = null; syncCtl(); };
ctl.gear.addEventListener('click', () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; A.doorCmd = 0; } anyCmd(); });
ctl.door.addEventListener('click', () => { A.doorCmd = A.doorCmd ? 0 : 1; anyCmd(); });
ctl.gs.addEventListener('click', () => { A.gsCmd = A.gsCmd ? 0 : 1; anyCmd(); });
ctl.rev.addEventListener('click', () => { A.revCmd = A.revCmd ? 0 : 1; if (A.revCmd) A.thr = 0; anyCmd(); });
ctl.light.addEventListener('click', () => { A.lights = !A.lights; anyCmd(); });
$('engBtns').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = +b.dataset.e; A.eng[k] = !A.eng[k]; if (!A.eng[0] && !A.eng[1]) { A.thr = 0; A.revCmd = 0; } anyCmd(); });
$('sysBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
  if (s === 'apu') A.apu = !A.apu; if (s === 'ext') A.ext = !A.ext; if (s === 'dem') A.dem = !A.dem; if (s === 'rat') A.ratCmd = !A.ratCmd; if (s === 'ai') A.ai = !A.ai;
  anyCmd();
});
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.conf = +b.dataset.f; anyCmd(); });
$('sbS').addEventListener('input', e => { A.sbCmd = e.target.value / 100; anyCmd(); });
$('thrS').addEventListener('input', e => { A.thr = e.target.value / 100; if (A.thr > 0 && !A.eng[0] && !A.eng[1]) A.eng = [true, true]; if (A.thr > 0) A.revCmd = 0; anyCmd(); });
$('thsS').addEventListener('input', e => { A.thsCmd = e.target.value / 10; anyCmd(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; setFuel(); anyCmd(); });
[['rollS', 'rollCmd'], ['pitchS', 'pitchCmd'], ['yawS', 'yawCmd']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = e.target.value / 100; anyCmd(); }));
$('ctrNeutral').addEventListener('click', () => { A.rollCmd = A.pitchCmd = A.yawCmd = 0; anyCmd(); });
/* Füllstand: Ebene so legen, dass der sichtbare Anteil ungefähr dem Füllgrad entspricht (Flügel mit V-Stellung) */
function setFuel() { FUEL.plane.constant = lerp(-3.05, 0.6, Math.pow(A.fuel / 100, 0.8)); shadowDirty = true; dirty = true; }
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Teil' : t < 0.8 ? 'CLB' : t < 0.97 ? 'CON' : 'TO';
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === phase));
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.conf));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => b.setAttribute('aria-pressed', !!A.eng[+b.dataset.e]));
  const sv = { apu: A.apu, ext: A.ext, dem: A.dem, rat: A.ratCmd, ai: A.ai };
  document.querySelectorAll('#sysBtns [data-s]').forEach(b => b.setAttribute('aria-pressed', !!sv[b.dataset.s]));
  ctl.gear.textContent = A.gearCmd ? 'Fahrwerk einfahren' : 'Fahrwerk ausfahren';
  ctl.door.textContent = A.doorCmd ? 'Türen schliessen' : 'Türen öffnen'; ctl.door.setAttribute('aria-pressed', !!A.doorCmd);
  ctl.gs.setAttribute('aria-pressed', !!A.gsCmd); ctl.gs.textContent = A.gsCmd ? 'Bodenspoiler einfahren' : 'Bodenspoiler ausfahren';
  ctl.rev.setAttribute('aria-pressed', !!A.revCmd); ctl.light.setAttribute('aria-pressed', A.lights); ctl.light.textContent = A.lights ? 'Licht aus' : 'Licht ein';
  $('sbS').value = Math.round(A.sbCmd * 100); $('sbOut').textContent = Math.round(A.sbCmd * 100) + ' %';
  $('thrS').value = Math.round(A.thr * 100); $('thrOut').textContent = A.revCmd ? 'REV' : thrName(A.thr);
  $('thsS').value = Math.round(A.thsCmd * 10); $('thsOut').textContent = nf(A.thsCmd, 1) + ' Einh.';
  $('fuelS').value = Math.round(A.fuel); $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  [['rollS', 'rollCmd', 'rollOut'], ['pitchS', 'pitchCmd', 'pitchOut'], ['yawS', 'yawCmd', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  lastLive = ''; dirty = true;
}
let lastLive = '';
function syncLive(force) {
  const g = A.gear >= 0.999 ? 'ausgefahren' : A.gear <= 0.001 ? 'eingefahren' : A.gearCmd ? 'fährt aus …' : 'fährt ein …';
  const fo = A.door >= 0.999 ? 'offen' : A.door <= 0.001 ? 'geschlossen' : A.doorCmd ? 'öffnen …' : 'schliessen …';
  const f = 'Flaps ' + CONF[A.conf][2] + ' | Slats ' + (A.slat < 1 ? 'ein' : A.slat < 24 ? 'Start' : 'Landung');
  const n = 'N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %';
  const src = [run(0) || run(1) ? 'Triebwerke' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU startet' : '', A.ext ? 'Bodenstrom' : '', A.rat > 0.95 && A.air ? 'RAT' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'nur Batterie';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Positionslichter', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || A.eng[0] || A.eng[1]], ['Schubumkehr', A.rev > 0.5], ['Bodenspoiler', A.gs > 0.5]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const key = g + fo + f + n + sys + hp.join() + chips.map(x => x[1] ? 1 : 0).join('') + live;
  if (key === lastLive && !force) return; lastLive = key;
  $('gearOut').textContent = g; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = [['G', 0x3fbf5f], ['Y', 0xffd23f]].map((h, i) => '<span class="' + (hp[i] > 2500 ? 'on' : '') + '" style="--c:' + hex(h[1]) + '"><b>' + h[0] + '</b>' + hp[i] + ' psi</span>').join('');
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  if (id.indexOf('hyd_') === 0) { const i = ['hyd_g', 'hyd_y'].indexOf(id); return 'Jetzt: ' + hp[i] + ' psi' + (hp[i] > 2500 ? '.' : ', drucklos. Druck gibt es mit laufendem Triebwerk oder den elektrischen Pumpen (Bedienung › Systeme).'); }
  if (id === 'kraftstoff') return 'Jetzt: ' + Math.round(A.fuel) + ' % Füllung, ' + (on ? 'Pumpen fördern.' : 'kein Verbraucher in Betrieb.');
  if (id === 'elektrik') return on ? 'Jetzt: Netz versorgt über ' + [run(0) ? 'VFG 1 und 2 (links)' : '', run(1) ? 'VFG 3 und 4 (rechts)' : '', A.apuN > 0.95 ? 'APU-Generator' : '', A.ext ? 'Bodenstrom' : '', A.rat > 0.95 && A.air ? 'RAT-Generator' : ''].filter(Boolean).join(', ') + '.' : 'Jetzt: nur Batterie. APU oder Bodenstrom unter Bedienung › Systeme einschalten.';
  return on ? 'Jetzt: Zapfluft von ' + [run(0) ? 'Triebwerk links' : '', run(1) ? 'Triebwerk rechts' : '', A.apuN > 0.95 && !(run(0) || run(1)) ? 'der APU' : ''].filter(Boolean).join(', ') + '.' : 'Jetzt: keine Zapfluft. APU oder ein Triebwerk starten.';
}
const LEG = [['kraftstoff', 'fuel', 'Kraftstoff'], ['hyd_g', 'hyd_g', 'Hydraulik Grün'], ['hyd_y', 'hyd_y', 'Hydraulik Gelb'], ['elektrik', 'elec', 'Elektrik'], ['zapfluft', 'bleed', 'Zapfluft'], ['klima', 'pack', 'Klimaluft']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join() + S.preset;
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'fliesst' : 'steht') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'spitze', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd_g', 'hyd_y', 'zapfluft', 'klima', 'elektrik', 'apu'];
const prio = c => { const i = PRIO.indexOf(c.id); return i < 0 ? 50 + comps.indexOf(c) : i; };
const LBL = comps.filter(c => c.label).sort((a, b) => prio(a) - prio(b)).map(c => { const el = document.createElement('div'); el.className = 'lbl'; el.textContent = c.short || c.name; el.style.setProperty('--c', hex(c.color)); labelsEl.appendChild(el); return { c, el, p: V(c.anchor[0], c.anchor[1], c.anchor[2]), w: 0, h: 0 }; });
const _v = V();
function drawLabels(W2, H2) {
  const show = (S.labels || (S.mode === 'sys' && !!S.lblOnly)) && !S.inside, placed = [];
  const order = S.sel ? LBL.slice().sort((a, b) => (b.c === S.sel) - (a.c === S.sel)) : LBL;
  order.forEach(l => {
    let vis = show && l.c.vis && (!S.lblOnly || S.lblOnly.indexOf(l.c.id) >= 0);
    if (vis) { _v.copy(l.p).project(camera); vis = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05; }
    if (vis) {
      if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
      const x = (_v.x + 1) / 2 * W2, y = (1 - _v.y) / 2 * H2, r = [x - l.w / 2 - 3, y - l.h / 2 - 2, x + l.w / 2 + 3, y + l.h / 2 + 2];
      if (r[0] < 2 || r[2] > W2 - 2 || r[1] < 2 || r[3] > H2 - 2 || placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) vis = false;
      else { placed.push(r); l.el.style.transform = 'translate(' + Math.round(x - l.w / 2) + 'px,' + Math.round(y - l.h / 2) + 'px)'; }
    }
    l.el.style.visibility = vis ? 'visible' : 'hidden';
    l.el.classList.toggle('sel', l.c === S.sel);
  });
}

/* ---------- Anklicken ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2();
function pick(ev) {
  const r = cv.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); ray.near = camera.near;
  const targets = comps.filter(c => c.vis && !c.ghost).map(c => c.g);
  const hits = ray.intersectObjects(targets, true), pl = CUTS[S.cut];
  for (const h of hits) {
    let o = h.object, ok = true; while (o && o !== root) { if (!o.visible) { ok = false; break; } o = o.parent; }
    if (!ok) continue;
    const c = h.object.userData.c; if (!c || c.ghost) continue;
    if (c.clip && pl.some(p => p.distanceToPoint(h.point) < 0)) continue;
    const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material;
    if (m.userData && m.userData.fuel && FUEL.plane.distanceToPoint(h.point) < 0) continue;
    if (m.alphaTest && h.uv && h.object.userData.sub === 'Aussenhaut') { /* Fenster sind Löcher: trotzdem Rumpf */ }
    return { c, sub: h.object.userData.sub || '' };
  }
  return null;
}
let down = null;
cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; $('hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
  down = null; const h = pick(e);
  if (S.mode === 'model') select(h ? h.c : null, h ? h.sub : '');
});
cv.addEventListener('dblclick', e => { const h = pick(e); if (!h) return; if (S.mode === 'model') select(h.c, h.sub); focusComp(h.c); });
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { camAnim = null; if (S.view) { S.view = null; syncBar(); } });
/* ====================== RUNDGANG: DIE BESONDERHEITEN DER A350-900 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'Die A350-900 im Überblick', tag: 'Masse', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'Die A350-900 ist 66,80 m lang und hat 64,75 m Spannweite. Der orange Umriss zeigt zum Vergleich eine A321neo am selben Haltepunkt.',
    html: '<p>Die A350 XWB (Extra Wide Body) ist das erste Airbus-Verkehrsflugzeug, dessen Rumpf und Flügel überwiegend aus kohlenstofffaserverstärktem Kunststoff bestehen. Erstflug war am 14. Juni 2013, im Januar 2015 ging sie bei Qatar Airways in Dienst. Zur Familie gehören die A350-900, die gestreckte A350-1000 und der Frachter A350F.</p><dl class="facts"><div><dt>Länge</dt><dd>66,80 m</dd></div><div><dt>Spannweite</dt><dd>64,75 m</dd></div><div><dt>Rumpf</dt><dd>5,96 m breit, 6,09 m hoch</dd></div><div><dt>Höchstabflugmasse</dt><dd>bis 283 t</dd></div><div><dt>Kraftstoff</dt><dd>ca. 141 000 L</dd></div><div><dt>Triebwerke</dt><dd>2 × Rolls-Royce Trent XWB-84</dd></div><div><dt>Sitze</dt><dd>300–350 typisch</dd></div><div><dt>Verbundwerkstoff</dt><dd>53 % der Struktur</dd></div></dl><p class="fine">Masse nach dem Airbus-Handbuch «Aircraft Characteristics – Airport and Maintenance Planning», Rev. Juli 2026.</p>' },
  { name: 'Der Bug mit der schwarzen Maske', tag: '53 / 56', view: 'nose', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Die sechs Cockpitscheiben sitzen in einem schwarz lackierten Band, das hinten rund endet und dessen Unterkante zur Mitte hin ansteigt: das Erkennungszeichen der A350, oft «Waschbärmaske» genannt.',
    html: '<p>Die schwarze Fläche lässt die Scheiben grösser wirken und verdeckt die Rahmen. Die Frontscheiben laufen von der Mitte schräg nach hinten aussen; das hinterste Seitenfenster ist hinten rund. Unter dem Bug sitzen Staurohre, Anstellwinkelgeber und die statischen Druckabnehmer, dahinter der Schacht des Bugfahrwerks.</p><ul class="exam"><li>Auge des Piloten: 3,04 m hinter der Nase, 0,53 m neben der Mitte (Airbus).</li><li>Sicht nach vorn unten: rund 20°, der Boden ist ab rund 14 m vor der Nase sichtbar.</li></ul>' },
  { name: 'Der CFK-Flügel', tag: '57', view: 'top', preset: 'struktur', set: { phase: 'park' },
    kurz: 'Der Flügel ist aus CFK gebaut, rund 31,9° gepfeilt und hat 442 m² Fläche. Die Schalen entstehen in Stade, ausgerüstet wird der Flügel in Broughton (Wales).',
    html: '<p>CFK erlaubt eine schlanke, stark gewölbte Form mit grosser Streckung bei geringem Gewicht. Der Mittelflügelkasten ist ebenfalls aus CFK. Im Reiseflug passt der Flügel seine Wölbung an: Die Klappen fahren dazu um kleine Winkel aus (Variable Camber), um Auftriebsverteilung und Wurzelbiegemoment zu optimieren.</p><ul class="exam"><li>Grössere Streckung ⇒ kleinerer induzierter Widerstand.</li><li>CFK ermüdet kaum und korrodiert nicht ⇒ längere Wartungsintervalle.</li><li>Die Hinterkante knickt innen (Yehudi): Platz für Fahrwerk und grosse innere Klappen.</li></ul>' },
  { name: 'Die hochgebogene Flügelspitze', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Statt eines angesetzten Winglets biegt sich die Spitze in einer weichen Kurve rund 2 m nach oben. Sie verringert die Randwirbel und damit den induzierten Widerstand.',
    html: '<p>Ein Randwirbel entsteht, weil die Luft an der Spitze von der Unterseite (Überdruck) zur Oberseite (Unterdruck) strömt. Die hochgebogene Spitze vergrössert die wirksame Spannweite, ohne die Spannweite am Boden zu vergrössern: Mit 64,75 m bleibt die A350-900 in ICAO Code E und passt an dieselben Gates wie die 777 und die A330.</p><p>An der Hinterkante der Spitze sitzen das Positionslicht und das Blitzlicht (Strobe).</p>' },
  { name: 'Trent XWB: drei Wellen', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'Das Rolls-Royce Trent XWB-84 liefert 84 200 lbf Schub. Der Fan misst 3,00 m und hat 22 hohle Titanschaufeln.',
    html: '<p>Die Gondel ist hier durchsichtig: Man sieht Spinner, Fan, Leitschaufeln, den 8-stufigen Mitteldruckverdichter, den 6-stufigen Hochdruckverdichter, die Ringbrennkammer und die Turbinen. Der Fan dreht mit der Niederdruckwelle (N1), Mittel- und Hochdruckwelle (N2, N3) drehen schneller.</p><dl class="facts"><div><dt>Schub</dt><dd>84 200 lbf (375 kN)</dd></div><div><dt>Nebenstromverhältnis</dt><dd>ca. 9,3:1</dd></div><div><dt>Verdichter</dt><dd>Fan, 8 MD, 6 HD</dd></div><div><dt>Turbine</dt><dd>1 HD, 2 MD, 6 ND</dd></div><div><dt>Gondel</dt><dd>3,94 m Durchmesser</dd></div></dl><ul class="exam"><li>Drei Wellen: jede Verdichtergruppe läuft mit ihrer besten Drehzahl, die Wellen sind kurz und steif.</li><li>Im ECAM erscheinen darum N1, N2 und N3.</li></ul>' },
  { name: 'Hochauftrieb: Droop Nose, Vorflügel, Klappen', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true }, ghost: [],
    kurz: 'Für die Landung (CONF FULL) senkt sich innen die spaltlose Droop-Nose-Klappe, aussen fahren Vorflügel mit Spalt aus, die Klappen gehen nach hinten unten, und die Spoiler senken sich auf die Klappen.',
    html: '<p>Die A350 hat einfach spaltige Klappen (Adaptive Dropped Hinge Flaps). Den Spalt zwischen Flügel und Klappe formen die Spoiler, die mit den Klappen nach unten schwenken (Droop Spoilers). Die Droop Nose innen ist spaltlos und leiser als ein Vorflügel.</p><ul class="exam"><li>Klappenhebel 0, 1, 2, 3, FULL; am Boden gibt Stellung 1 auch Klappen frei (1+F).</li><li>Im Reiseflug: kleine Klappenausschläge für Variable Camber und Differential Flap Setting (innen und aussen verschieden).</li><li>Zwei Querruder je Flügel, beide hängen mit den Klappen leicht mit (Aileron Droop).</li></ul>' },
  { name: 'Vierrad-Hauptfahrwerk', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Zwei Drehgestelle mit je vier Rädern tragen die Masse. Spurweite 10,60 m, Radstand 28,67 m, Achsabstand im Drehgestell 2,04 m.',
    html: '<p>Die Beine sind am Flügel hinter dem Hinterholm gelagert und schwenken zum Einfahren nach innen in den Schacht unter der Bauchverkleidung; das Bugfahrwerk fährt nach vorn ein. Bremsen aus Carbon mit Antiblockiersystem und Autobrake; dazu Brake-to-Vacate, das die Bremsung auf einen gewählten Abrollweg ausrichtet.</p><dl class="facts"><div><dt>Spurweite</dt><dd>10,60 m</dd></div><div><dt>Radstand</dt><dd>28,67 m</dd></div><div><dt>Hauptreifen</dt><dd>1400 × 530R23</dd></div><div><dt>Bugreifen</dt><dd>1050 × 395R16</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit: Sidestick und Steuergesetze', tag: '22 / 27', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Wie alle Fly-by-Wire-Airbusse fliegt die A350 mit Sidesticks. Die Steuergesetze Normal, Alternate und Direct sind dieselben wie in A320 und A330.',
    html: '<p>Im Normal Law befiehlt der Sidestick im Nicken ein Lastvielfaches, im Rollen eine Rollrate. Die Schutzfunktionen sind hart: Anstellwinkel, Querlage, Lastvielfaches und Geschwindigkeit lassen sich nicht überschreiten. Fallen Rechner oder Sensoren aus, geht die Steuerung in Alternate und zuletzt in Direct Law.</p><ul class="exam"><li>Gemeinsame Musterberechtigung mit der A330 (Cross Crew Qualification).</li><li>Sechs gleiche 15-Zoll-Anzeigen, Bedienung über KCCU mit Trackball.</li><li>Die Sidesticks sind nicht gekoppelt; bei gleichzeitiger Eingabe werden die Ausschläge addiert (DUAL INPUT).</li></ul>' },
  { name: 'Kabine und Fracht', tag: '25', view: 'top', preset: 'kabine', set: { phase: 'park' },
    kurz: 'Oben aufgeschnitten: Business-Suiten 1-2-1 vorn, dahinter Economy 3-3-3 mit neun Sitzen pro Reihe. Unter dem Boden stehen LD3-Container im vorderen und hinteren Frachtraum.',
    html: '<p>Die Kabine ist 5,61 m breit. Mit CFK-Rumpf darf die Kabinendruckhöhe höchstens 6 000 ft betragen, und die Luft kann feuchter bleiben; das mindert Müdigkeit auf Langstrecken. Der vordere Frachtraum fasst bis 20, der hintere bis 16 LD3-Container.</p><p>Mit dem Querschnitt (Rumpfschnitt › Quer) sieht man, wie Kabine, Frachtraum und Flügelkasten übereinander liegen.</p>' },
  { name: 'Systeme: 2H/2E', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Zwei Hydrauliksysteme (Grün und Gelb) mit 5 000 psi, dazu elektrische Rückfall-Stellzylinder: «2H/2E». Strom liefern vier Generatoren, Zapfluft speist Klima und Enteisung.',
    html: '<p>Die A350 ersetzt das dritte Hydrauliksystem durch elektrische Stellzylinder mit eigener kleiner Pumpe (EHA und EBHA). Der höhere Systemdruck von 5 000 psi spart Leitungsgewicht. Jedes Triebwerk treibt zwei Generatoren mit variabler Frequenz an.</p><ul class="exam"><li>Grün: 2 Pumpen am linken Triebwerk, Gelb: 2 Pumpen am rechten, beide mit Elektropumpe für den Boden.</li><li>RAT: liefert bei der A350 nur Strom, keine Hydraulik.</li><li>Kraftstoff: zwei Flügeltanks, Mitteltank, Inertisierung mit Stickstoff.</li></ul><p>Im Modus „Modell“ lässt sich jedes System einzeln einblenden und anklicken.</p>' }
];
const MODE_TABS = { model: ['Teile', 'Info', 'Bedienung', 'Ansicht'], sys: ['Stationen', 'Erklärung', 'Bedienung', 'Ansicht'] };
const sysListEl = $('sysList'), docEl = $('doc');
TOUR.forEach((d, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:#ffb224"></i>Nr. ' + (i + 1) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild;
});
sysListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; showStop(TOUR[+b.dataset.i]); if (PHONE.matches) setTab('info'); });
function setMode(m) {
  if (m === S.mode || !MODE_TABS[m]) return;
  S.mode = m; document.body.dataset.mode = m; document.body.dataset.rp = '';
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS[m][i]; });
  if (m === 'model') { S.lblOnly = null; select(null); setCompare(false); runPreset(PRESETS[0]); }
  if (m === 'sys') { select(null); showStop(S.stop || TOUR[0]); }
  setTab('teile'); lastLive = ''; syncLive(true); dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS.model[i]; });
const STOP_ACTS = {
  gear: () => '<button type="button" class="btn prim" data-a="gear">' + (A.gearCmd ? 'Fahrwerk einfahren' : 'Fahrwerk ausfahren') + '</button>'
};
function showStop(d) {
  S.stop = d;
  const p = PRESETS.filter(q => q.id === d.preset)[0];
  if (d.set.phase) setPhase(d.set.phase);
  Object.keys(d.set).forEach(k => { if (k !== 'phase') A[k] = Array.isArray(d.set[k]) ? d.set[k].slice() : d.set[k]; });
  syncCtl();
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.preset = p.id; S.cut = p.cut; applyCut(); applyVis(); setCompare(!!d.cmp);
  goView(d.view);
  TOUR.forEach(x => x.btn.setAttribute('aria-current', x === d));
  renderStop(); dirty = true;
}
function renderStop() {
  const d = S.stop, i = TOUR.indexOf(d);
  docEl.innerHTML = '<div class="dh"><div><p class="ata" style="--c:#ffb224"><i></i>Station ' + (i + 1) + ' von ' + TOUR.length + ' · ' + esc(d.tag) + '</p><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p>' + (d.act ? '<div class="demo">' + STOP_ACTS[d.act]() + '</div>' : '') + d.html +
    '<div class="demo"><button type="button" class="btn" data-a="prev"' + (i ? '' : ' disabled') + '>‹ Zurück</button><button type="button" class="btn prim" data-a="next"' + (i < TOUR.length - 1 ? '' : ' disabled') + '>Weiter ›</button></div>' +
    '<button type="button" class="btn" data-a="ctl" style="width:100%">Bedienung öffnen</button>';
  docEl.scrollTop = 0;
}
docEl.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, i = TOUR.indexOf(S.stop);
  if (a === 'next' && i < TOUR.length - 1) showStop(TOUR[i + 1]);
  if (a === 'prev' && i > 0) showStop(TOUR[i - 1]);
  if (a === 'gear') { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) A.air = true; anyCmd(); renderStop(); }
  if (a === 'ctl') { document.body.dataset.rp = 'ctl'; if (PHONE.matches) setTab('bed'); }
});
$('rpBack').addEventListener('click', () => { document.body.dataset.rp = ''; });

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
  const st = step(dt), cam = stepCam(dt);
  controls.update();
  if (st.active) syncLive();
  if (st.moved) shadowDirty = true;
  if (Object.keys(FS).some(k => FS[k])) { flowT += dt; FLOW.offset.x = -flowT * 0.9; }
  if (dirty || st.active || cam) {
    /* Nahebene mit dem Abstand mitführen: feinere Tiefenauflösung aus der Ferne, kein Flimmern an Schrift und Fenstern */
    if (!S.inside) { const n = clamp(camera.position.distanceTo(controls.target) * 0.012, 0.1, 0.6); if (Math.abs(n - camera.near) > 0.02) { camera.near = n; camera.updateProjectionMatrix(); } }
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); dirty = false;
  }
}
/* ====================== START ====================== */
setFuel();
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim();
A.door = 0; A.apuFlap = 1; A.apuN = 1; systems(0); applyAnim();
$('load').classList.add('done');
window.A350 = {
  camera, controls, scene, renderer, comps, byId, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, setMode, showStop, TOUR, setCompare, flyView,
  touch: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.A350.dbg = { fpt, tOf, tOfZ, halfW, FT, FB, FW, NU, CWIN, CMASK, s3, W, HT, VT, gnd, root, ENV, foilPt };
window.READY = true;
}
function start() { try { init(); } catch (e) { console.error('INITERR ' + (e && e.stack || e)); var el = document.getElementById('err'); if (el) { el.style.display = 'flex'; } var l = document.getElementById('load'); if (l) l.classList.add('done'); } }
var fl = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('700 40px "Montserrat"'), document.fonts.load('600 40px "Montserrat"')]) : Promise.resolve();
Promise.race([fl, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { requestAnimationFrame(function () { setTimeout(start, 30); }); }, function () { setTimeout(start, 30); });
})();
