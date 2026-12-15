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
/* Bodenlage nach Boeing (D6-58333, Bild 2.3.2): Das Flugzeug steht leicht kopflastig. Die Bodenlinie der Zeichnung liegt an der Nase
   4,59 m und am Heck 5,43 m unter der Rumpfachse. Das Vorfeld wird darum um GPITCH gegen das Flugzeug geneigt (siehe 01b-env). */
const GY = -4.592, GPITCH = 0.01358;
const gnd = x => GY - GPITCH * x;        // Bodenhöhe unter der Station x, im Flugzeugsystem
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-19, 7.5, 33);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(27, -0.6, 0);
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
   Achsen: x nach hinten (0 = Radomspitze), y nach oben (0 = Rumpfachse), z nach links (Backbord).
   Boeing 787-9: Rumpf 62,00 m lang (Seitenansicht Bild 2.2.2), Gesamtlänge 62,81 m bis zu den Spitzen des Höhenleitwerks;
   Querschnitt leicht oval, 5,77 m breit und 5,94 m hoch. */
const LEN = 62.00, LOA = 62.81;
/* Umriss aus den Boeing-Zeichnungen (D6-58333 Rev Q) abgegriffen: Oberkante FT und Unterkante FB aus der Seitenansicht Bild 2.3.2
   (30,49 px/m, an den vier Türmassen geeicht), halbe Breite FW aus der Draufsicht 1:500 (Bild 9.2.2).
   Die Nasenspitze liegt tief, 1,35 m unter der Rumpfachse; das Heck endet in der runden Auslassöffnung der APU.
   Bug bis x = 3 (Runde 5, Dez. 2026): gemeinsamer Ausgleich aus sechs Fotos (zwei genau von vorn: Radomnaht rundum, Radompol,
   Fensterecken) und der Boeing-Seiten- und Draufsicht. Von vorn ist die Radomnaht fast kreisrund (Breite/Höhe 0,95). Die Spitze ist eine
   runde Kappe (oben, unten und seitlich gleicher Radius 0,36 m) und geht bis x = 0,4 in die Ausgleichsform über; die Tabellen bis x = 3
   sind ein glattes Polynom in Wurzel(x), damit die Haut ohne Wellen und ohne Knick an der Spitze spiegelt. */
const RH = 2.97, RW = 2.885;
/* Im Bug wird über u = Wurzel(x) interpoliert: so ist die Radomspitze rund statt spitz */
const sqTab = pts => { const f = pchip(pts.map(p => [Math.sqrt(p[0]), p[1]])); return x => f(Math.sqrt(Math.max(0, x))); };
const FT_N = sqTab([[0, -1.3504], [0.01, -1.2621], [0.03, -1.2058], [0.06, -1.137], [0.1, -1.0525], [0.15, -0.9558], [0.21, -0.8519], [0.28, -0.745], [0.36, -0.638], [0.45, -0.5314], [0.56, -0.4142], [0.68, -0.2958], [0.81, -0.1734], [0.95, -0.0447], [1.1, 0.0912], [1.26, 0.2344], [1.43, 0.3839], [1.61, 0.5387], [1.8, 0.698], [2, 0.8615], [2.21, 1.0292], [2.43, 1.201], [2.66, 1.3738], [2.9, 1.5388], [3, 1.5991], [3.28, 1.75], [3.77, 1.96], [4.26, 2.14], [4.75, 2.29], [5.28, 2.42], [5.77, 2.52], [6.26, 2.615], [6.76, 2.7], [7.28, 2.77], [8, 2.85], [8.7, 2.91], [9.5, 2.95], [10.5, RH], [11.5, RH]]);
const FB_N = sqTab([[0, -1.3504], [0.01, -1.4312], [0.03, -1.4987], [0.06, -1.5634], [0.1, -1.6235], [0.15, -1.6788], [0.21, -1.7306], [0.28, -1.7803], [0.36, -1.8295], [0.45, -1.8792], [0.56, -1.9349], [0.68, -1.9913], [0.81, -2.0478], [0.95, -2.1038], [1.1, -2.1584], [1.26, -2.2109], [1.43, -2.261], [1.61, -2.3087], [1.8, -2.3547], [2, -2.3997], [2.21, -2.4449], [2.43, -2.4909], [2.66, -2.5371], [2.9, -2.5812], [3, -2.5973], [3.5, -2.66], [4.2, -2.74], [5, -2.82], [5.8, -2.88], [6.6, -2.925], [7.4, -2.955], [8.4, -2.97], [9.5, -RH], [11.5, -RH]]);
const FW_N = sqTab([[0, 0], [0.01, 0.0839], [0.03, 0.1468], [0.06, 0.2085], [0.1, 0.2696], [0.15, 0.3304], [0.21, 0.3916], [0.28, 0.4544], [0.36, 0.52], [0.45, 0.5894], [0.56, 0.6707], [0.68, 0.7561], [0.81, 0.8453], [0.95, 0.9368], [1.1, 1.0291], [1.26, 1.1203], [1.43, 1.2087], [1.61, 1.293], [1.8, 1.373], [2, 1.449], [2.21, 1.5223], [2.43, 1.5944], [2.66, 1.6665], [2.9, 1.7377], [3, 1.7653], [3.42, 1.8704], [4.06, 2.0639], [4.71, 2.2707], [5.35, 2.4421], [6, 2.58], [6.65, 2.69], [7.29, 2.77], [7.94, 2.83], [8.6, 2.865], [9.4, 2.88], [10.5, RW], [11.5, RW]]);
const FT_T = pchip([[11, RH], [46.8, RH], [48.0, 2.925], [49.1, 2.887], [50.3, 2.81], [51.56, 2.735], [52.55, 2.655], [53.5, 2.56], [54.5, 2.43], [55.5, 2.29], [56.5, 2.125], [57.5, 1.965], [58.45, 1.775], [59.4, 1.585], [60.3, 1.40], [61.21, 1.205], [62.0, 0.99]]);
const FB_T = pchip([[11, -RH], [45.6, -RH], [46.5, -2.91], [47.6, -2.79], [48.6, -2.625], [49.6, -2.46], [50.6, -2.30], [51.56, -2.10], [52.55, -1.92], [53.5, -1.72], [54.5, -1.51], [55.5, -1.28], [56.5, -1.05], [57.5, -0.79], [58.5, -0.525], [59.44, -0.23], [60.42, 0.066], [61.4, 0.361], [62.0, 0.53]]);
const FW_T = pchip([[11, RW], [46.2, RW], [47.0, 2.835], [48.0, 2.75], [49.0, 2.645], [50.0, 2.52], [51.0, 2.375], [52.0, 2.205], [53.0, 2.01], [54.0, 1.80], [55.0, 1.595], [56.0, 1.415], [57.0, 1.27], [58.0, 1.13], [59.0, 0.96], [60.0, 0.74], [61.0, 0.48], [62.0, 0.235]]);
const noseMix = (fn, ft) => x => x >= 11.4 ? ft(x) : x <= 10.8 ? fn(x) : lerp(fn(x), ft(x), sstep(10.8, 11.4, x));
const FT = noseMix(FT_N, FT_T), FB = noseMix(FB_N, FB_T), FW = noseMix(FW_N, FW_T);
/* Exponent der Superellipse: 2 = Ellipse. Über dem Cockpit ist der Querschnitt wegen der ebenen Scheiben schlanker (aus den Fensterecken ermittelt). */
const NU = pchip([[0, 2.262], [0.5, 2.262], [1.5, 1.767], [3, 2.216], [5, 2.64], [8, 2], [62, 2]]);
const NL = pchip([[0, 1.911], [0.5, 1.911], [1.5, 2.111], [3, 2.401], [5, 2.518], [8, 2], [62, 2]]);   // Mehrbild-Ausgleich an Fotos
/* Im Bug liegt die breiteste Stelle tiefer als die Mitte zwischen Ober- und Unterkante (Fotos von vorn: breites, rundes Radom unten,
   schmaler Cockpitaufbau oben). YK = Anteil der halben Höhe, um den die Breitenlinie nach unten rückt. */
const YK = pchip([[0, 0.018], [0.5, 0.018], [1.5, -0.087], [3, -0.348], [5, -0.185], [7.5, 0], [62, 0]]);
function sec(x) { const t = FT(x), b = FB(x), yc = (t + b) / 2, hh = Math.max(1e-4, (t - b) / 2), ym = yc + YK(x) * hh; return { w: Math.max(1e-4, FW(x)), yc, hh, ym, hu: Math.max(1e-4, t - ym), hl: Math.max(1e-4, ym - b), nu: NU(x), nl: NL(x) }; }
/* Punkt auf der Rumpfhaut: t = Umfangswinkel (0 = links, PI/2 = oben, PI = rechts, -PI/2 = unten), off = Abstand nach aussen */
function fpt(x, t, off) {
  const s = sec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? s.nu : s.nl, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  const hv = st >= 0 ? s.hu : s.hl; let y = s.ym + hv * b, z = s.w * a;
  if (off) { const nz = spow(a, n - 1) / s.w, ny = spow(b, n - 1) / hv, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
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
function halfW(x, y, inset) { const s = sec(x), q = (y - s.ym) / (y >= s.ym ? s.hu : s.hl), n = q >= 0 ? s.nu : s.nl, aq = Math.abs(q); return aq >= 1 ? 0 : Math.max(0, s.w * Math.pow(1 - Math.pow(aq, n), 1 / n) - (inset || 0)); }
function yOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, q = Math.min(1, Math.abs(z) / s.w), h = (up ? s.hu : s.hl) * Math.pow(1 - Math.pow(q, n), 1 / n); return up ? s.ym + h : s.ym - h; }
function tOf(x, y, side) { const s = sec(x), q = clamp((y - s.ym) / (y >= s.ym ? s.hu : s.hl), -1, 1), n = q >= 0 ? s.nu : s.nl, a = Math.asin(spow(q, n / 2)); return side > 0 ? a : PI - a; }
function tOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, a = Math.acos(spow(clamp(z / s.w, -1, 1), n / 2)); return up ? a : (-a < -PI / 2 ? TAU - a : -a); }
function tOfP(x, y, z) { const s = sec(x), a = (y - s.ym) / (y >= s.ym ? s.hu : s.hl), b = z / s.w, n = a >= 0 ? s.nu : s.nl; let t = Math.atan2(spow(a, n / 2), spow(b, n / 2)); if (t < -PI / 2) t += TAU; return t; }
const NT = LOW ? 112 : 160;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const FLOOR = -0.38;                      // Oberkante Kabinenboden (Hauptdeck); Türschwelle in der Zeichnung 0,36 m unter der Achse
const CFLOOR = -2.25;                     // Frachtraumboden (Schwelle der vorderen Frachttür 2,34 bis 2,82 m über Grund)
/* Radomnaht als Ebene x = SEAM_A + SEAM_B * y (aus sechs Fotos gemeinsam ausgeglichen, davon zwei genau von vorn, Dez. 2026) */
const SEAM_A = 1.037, SEAM_B = -0.131;
const XN = 9.0;                           // Stoss zwischen Bugsektion (eigene, feinere Textur) und Rumpf
const skinUV = (xx, t) => [(xx - XN) / (LEN - XN), (t + PI / 2) / TAU];
const noseUV = (xx, t) => [xx / XN, (t + PI / 2) / TAU];
const GEARX = { nose: 5.41, main: 31.24 };   // Bugrad 5,41 m hinter der Nase, Radstand 25,83 m (Bild 2.2.2)
