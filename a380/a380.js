/* Airbus A380, interaktives Lehrmodell */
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
/* Bodenlage nach Airbus (AC A380, Bodenfreiheiten Bild 2-3-0, MRW mit vorderem Schwerpunkt): Rumpfoberkante 10,75 m (vorn) bis 10,83 m
   (hinten), Türschwellen M1 5,10 m bis M5 5,20 m über Grund, also rund 0,13° kopflastig. Das Vorfeld wird um GPITCH gegen das Flugzeug geneigt. */
const GPITCH = 0.0022, GY = -6.37 + GPITCH * 14;
const gnd = x => GY - GPITCH * x;        // Bodenhöhe unter der Station x, im Flugzeugsystem
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-22, 10, 42);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(34, 0.5, 0);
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
   Achsen: x nach hinten (0 = Radomspitze), y nach oben (0 = Höhe der grössten Rumpfbreite, 6,40 m über Grund), z nach links (Backbord).
   Airbus A380-800: Gesamtlänge 72,73 m, Rumpf 70,40 m, Rumpf 7,14 m breit und 8,41 m hoch, durchgehend zweistöckig.
   Quelle: Airbus «A380 Aircraft Characteristics – Airport and Maintenance Planning» (Dez. 2026): Seitenansicht und Vorderansicht Bild 2-2-0
   Blatt 1, Draufsicht Blatt 2, Bodenfreiheiten 2-3-0, Türen 2-7-0. Die Zeichnungen sind mit 900 dpi gerendert (63,5 Pixel je Meter)
   und Oberkante FT, Unterkante FB und halbe Breite FW Linie für Linie abgegriffen (fit/prof2.py, fit/topw.py, fit/mktab.py).
   Die Unterhälfte ist auf die bemasste Rumpfhöhe 8,41 m gestaucht: Die Seitenansicht zeigt 8,56 m, Vorderansicht und Bodenfreiheit F1
   (2,34 m) bestätigen 8,41 m. */
const LEN = 70.40, LOA = 72.73;           // Rumpflänge; Gesamtlänge bis zur Spitze des Höhenleitwerks
/* Bug bis x 1,25 geglättet (Kubik in Wurzel x, an die Zeichnung angepasst): runde Radomkappe ohne Wellen */
const FT_T = [[0,-1.5875],[0.02,-1.3989],[0.05,-1.2837],[0.1,-1.1494],[0.15,-1.0433],[0.2,-0.952],[0.3,-0.7953],[0.4,-0.66],[0.5,-0.5388],[0.6,-0.4277],[0.75,-0.2752],[0.9,-0.1356],[1,-0.0483],[1.25,0.1541],[1.5,0.3],[1.75,0.489],[2,0.701],[2.25,0.906],[2.5,1.142],[2.75,1.378],[3,1.599],[3.25,1.796],[3.5,1.985],[3.75,2.158],[4,2.331],[4.25,2.465],[4.5,2.606],[4.75,2.74],[5,2.858],[5.25,2.976],[5.5,3.079],[5.75,3.173],[6,3.268],[6.25,3.346],[6.5,3.425],[6.75,3.488],[7,3.551],[7.25,3.614],[7.5,3.661],[7.75,3.709],[8,3.764],[8.25,3.803],[8.5,3.858],[8.75,3.898],[9,3.945],[9.25,3.992],[9.5,4.024],[9.75,4.055],[10,4.094],[10.25,4.118],[10.5,4.15],[10.75,4.181],[11,4.213],[11.25,4.236],[11.5,4.26],[11.75,4.275],[12,4.299],[12.25,4.323],[12.5,4.338],[12.75,4.354],[13,4.354],[13.25,4.37],[13.5,4.378],[13.75,4.386],[14.5,4.39],[51,4.39],[52,4.376],[53,4.325],[54,4.265],[56,4.15],[58,3.96],[60,3.74],[62,3.5],[64,3.29],[66,3.05],[68,2.62],[69.5,2.26],[70.4,1.88]];
const FB_T = [[0,-1.5875],[0.02,-1.7714],[0.05,-1.8759],[0.1,-1.9914],[0.15,-2.0783],[0.2,-2.1504],[0.3,-2.269],[0.4,-2.3666],[0.5,-2.4506],[0.6,-2.525],[0.75,-2.6233],[0.9,-2.7097],[1,-2.7621],[1.25,-2.8791],[1.5,-2.9795],[1.75,-3.0705],[2,-3.147],[2.25,-3.2234],[2.5,-3.2844],[2.75,-3.3299],[3,-3.3754],[3.25,-3.4209],[3.5,-3.4674],[3.75,-3.5129],[4,-3.5429],[4.25,-3.5816],[5.75,-3.7413],[6,-3.7568],[6.25,-3.7791],[6.5,-3.8023],[6.75,-3.8178],[7,-3.8323],[7.25,-3.8478],[7.5,-3.8633],[7.75,-3.8788],[8,-3.8933],[8.25,-3.9088],[8.5,-3.9243],[8.75,-3.9243],[9,-3.9398],[9.25,-3.9543],[9.5,-3.9543],[9.75,-3.9698],[10,-3.9853],[10.25,-3.9853],[10.5,-4.0007],[10.75,-4.0007],[11,-4.0085],[11.25,-4.0153],[11.5,-4.0153],[11.75,-4.023],[12,-4.0308],[12.25,-4.0308],[12.5,-4.0308],[12.75,-4.0308],[13,-4.0308],[13.25,-4.0308],[13.5,-4.0385],[13.75,-4.0385],[14.5,-4.0385],[45,-4.0346],[46,-4.0172],[47,-3.9398],[48,-3.8178],[49,-3.6494],[50,-3.4742],[51,-3.2989],[52,-3.116],[54,-2.7656],[56,-2.3997],[58,-1.9728],[60,-1.5614],[62,-1.1345],[64,-0.6776],[66,-0.1287],[67,0.15],[68,0.449],[69,0.748],[70,1.032],[70.4,1.13]];
const FW_T = [[0,0],[0.02,0.1829],[0.05,0.2919],[0.1,0.4164],[0.15,0.5129],[0.2,0.5947],[0.3,0.7325],[0.4,0.8486],[0.5,0.9507],[0.6,1.0424],[0.75,1.1656],[0.9,1.2755],[1,1.3428],[1.25,1.4945],[1.5,1.627],[2,1.843],[2.5,2.032],[3,2.198],[3.5,2.347],[4,2.473],[5,2.71],[6,2.902],[7,3.064],[8,3.206],[9,3.32],[10,3.41],[11,3.485],[12,3.536],[13,3.564],[14,3.572],[50,3.572],[52,3.474],[54,3.273],[56,3.013],[57,2.79],[58,2.55],[60,2.14],[62,1.85],[64,1.6],[66,1.36],[68,0.87],[69,0.58],[70,0.27],[70.4,0.22]];
const tabFn = a => { const f = pchip(a.map(p => [Math.sqrt(p[0]), p[1]])); return x => f(Math.sqrt(clamp(x, 0, LEN))); };
const FT = tabFn(FT_T), FB = tabFn(FB_T), FW0 = tabFn(FW_T), FW = x => Math.max(0, FW0(x));
/* Höhe der grössten Breite: im zylindrischen Rumpf y = 0 (Mitte zwischen Hauptdeck-Fenstern und Oberdeck-Boden), an Bug und Heck läuft sie
   mit der Mitte des Querschnitts zur Radomspitze bzw. zum APU-Auslass */
const YC = x => { const m = (FT(x) + FB(x)) / 2; return m - 0.165 * sstep(0, 12, x) * (1 - sstep(56, 70.4, x)); };
/* Querschnitt (Vorderansicht Bild 2-2-0): Oberhälfte nach der Zeichnung (halbe Breite relativ zur grössten Breite über der Höhe q,
   0 = grösste Breite, 1 = Scheitel), Unterhälfte eine Superellipse; das Oberdeck ist schmaler (Kabine 5,80 m statt 6,54 m) */
const PU_T = pchip([[0, 1], [0.091, 0.996], [0.182, 0.987], [0.273, 0.969], [0.364, 0.942], [0.479, 0.901], [0.587, 0.845], [0.66, 0.789], [0.75, 0.704], [0.858, 0.563], [0.927, 0.423], [0.974, 0.282], [0.993, 0.15], [1, 0]]);
const NL = 2.15;
const ELL = q => Math.sqrt(Math.max(0, 1 - q * q));
/* Bug oben: Die Cockpitscheiben sitzen auf schmaleren, nach vorn geneigten Flächen (Ecken der Scheiben aus Seiten-, Vorder- und Draufsicht
   von Bild 2-2-0, am Seitenfoto A6-EDU geprüft). Darum ist die Oberhälfte von x 0,5 bis rund 9 m eine spitzere Superellipse (Exponent NOSE.nu < 2);
   erst danach geht sie in den Querschnitt des Oberdecks über. */
const NOSE = { nu: 1.47, n0: 0.5, n1: 1.8, k0: 4.5, k1: 10.0 };
const NKU = x => sstep(NOSE.k0, NOSE.k1, x);
function sec(x) {
  const t = FT(x), b = FB(x), yc = YC(x), w = Math.max(1e-4, FW(x)), hu = Math.max(1e-4, t - yc), hl = Math.max(1e-4, yc - b);
  return { w, yc, hu, hl, k: sstep(1.0, 6.0, x) * (1 - sstep(64, 70, x)), ku: NKU(x) * (1 - sstep(64, 70, x)), nu: lerp(2, NOSE.nu, sstep(NOSE.n0, NOSE.n1, x)) };
}
/* Breitenfaktor über der Höhe q (0..1): oben zwischen Ellipse (Radom, Heckkonus) und Querschnitt der Zeichnung, unten Superellipse */
const SEL = (q, n) => Math.pow(Math.max(0, 1 - Math.pow(q, n)), 1 / n);
const prof = (s, q, up) => { q = clamp(q, 0, 1); return up ? lerp(SEL(q, s.nu), Math.max(0, PU_T(q)), s.ku) : Math.pow(Math.max(0, 1 - Math.pow(q, lerp(2, NL, s.k))), 1 / lerp(2, NL, s.k)); };
function profInv(s, r, up) { if (r >= 1) return 0; if (r <= 0) return 1; let a = 0, b = 1; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (prof(s, m, up) > r) a = m; else b = m; } return (a + b) / 2; }
/* Punkt auf der Rumpfhaut: t = Umfangswinkel (0 = links, PI/2 = oben, PI = rechts, -PI/2 = unten), off = Abstand nach aussen */
function fptS(x, s, t) { const st = Math.sin(t), up = st >= 0, q = Math.abs(st), sg = Math.cos(t) >= 0 ? 1 : -1; return [x, s.yc + (up ? s.hu : -s.hl) * q, sg * s.w * prof(s, q, up)]; }
function fpt(x, t, off) {
  const s = sec(x), p = fptS(x, s, t);
  if (off) { const e = 1e-3, a = fptS(x, s, t + e), b = fptS(x, s, t - e), dy = a[1] - b[1], dz = a[2] - b[2], l = Math.hypot(dy, dz) || 1; p[1] -= off * dz / l; p[2] += off * dy / l; }   // off > 0 liegt ausserhalb der Haut
  return p;
}
/* Flächennormale der Rumpfhaut aus der Formel: keine sichtbaren Kanten an den Stössen getrennter Netze */
function fnrm(x, t) {
  const e = 2e-3, a = fpt(x, t + e), b = fpt(x, t - e), c = fpt(Math.min(LEN, x + e), t), d = fpt(Math.max(1e-4, x - e), t);
  const ux = c[0] - d[0], uy = c[1] - d[1], uz = c[2] - d[2], vy = a[1] - b[1], vz = a[2] - b[2];
  const nx = uy * vz - uz * vy, ny = -ux * vz, nz = ux * vy, l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}
const fv3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
function halfW(x, y, inset) { const s = sec(x), up = y >= s.yc, q = (y - s.yc) / (up ? s.hu : s.hl); return Math.abs(q) >= 1 ? 0 : Math.max(0, s.w * prof(s, Math.abs(q), up) - (inset || 0)); }
function yOfZ(x, z, up) { const s = sec(x), q = profInv(s, Math.abs(z) / s.w, up); return up ? s.yc + q * s.hu : s.yc - q * s.hl; }
function tOf(x, y, side) { const s = sec(x), up = y >= s.yc, q = clamp((y - s.yc) / (up ? s.hu : s.hl), -1, 1), a = Math.asin(q); return side > 0 ? a : PI - a; }
function tOfZ(x, z, up) { const s = sec(x), a = Math.asin(profInv(s, clamp(Math.abs(z) / s.w, 0, 1), up)); return up ? (z >= 0 ? a : PI - a) : (z >= 0 ? -a : PI + a); }
function tOfP(x, y, z) { return tOf(x, y, z >= 0 ? 1 : -1); }
const NT = LOW ? 128 : 192;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const FLOOR = -1.29;                      // Oberkante Hauptdeck-Boden (Türschwellen M1 bis M5 5,10 bis 5,20 m über Grund)
const UFLOOR = 1.46;                      // Boden des Oberdecks (Schwellen U1 bis U3 7,87 bis 7,94 m über Grund)
const CFLOOR = -3.31;                     // Frachtraumboden (Schwelle der Frachttüren 3,05 bis 3,24 m über Grund)
const XN = 12.0;                          // Stoss zwischen Bugsektion (eigene, feinere Textur) und Rumpf
const skinUV = (xx, t) => [(xx - XN) / (LEN - XN), (t + PI / 2) / TAU];
const noseUV = (xx, t) => [xx / XN, (t + PI / 2) / TAU];
/* Fahrwerk (Airbus Bild 2-2-0): Bugfahrwerk 4,97 m hinter der Nase (Achse 5,12 m), Flügelfahrwerk 33,58 m, Rumpffahrwerk 36,85 m */
const GEARX = { nose: 5.12, wing: 33.58, body: 36.85, main: 35.2 };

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
  txt('A380', STAND.stopX - 1.3, -3.2, 0.9, YEL, -PI / 2);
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
  [[56.2, 35.6], [56.2, -35.6], [25.0, 11.9], [25.0, -11.9], [33.6, 21.2], [33.6, -21.2], [79.5, 0], [-1.6, 0]].forEach(p => {
    cones.push(cyl(0.035, 0.17, 0.72, 'y', p[0], GY + 0.40, p[1], 16)); bands.push(cyl(0.085, 0.115, 0.12, 'y', p[0], GY + 0.47, p[1], 16, true));
    bases.push(box(0.42, 0.04, 0.42, p[0], GY + 0.02, p[1]));
  });
  ENV.gse.add(new T.Mesh(merge(cones), mCone), new T.Mesh(merge(bands), mBand), new T.Mesh(merge(bases), mBase));
  /* Radkeile vor und hinter den Rädern (gelb) */
  const ch = [], mCh = new T.MeshStandardMaterial({ color: lin(0xd9a81c), roughness: 0.7 });
  [[GEARX.nose, 0.75]].forEach(p => { [-0.72, 0.72].forEach(dx => ch.push(box(0.22, 0.16, 1.2, p[0] + dx - 0.05, GY + 0.08, 0))); });
  [[GEARX.wing, 5.50], [GEARX.wing, -5.50], [GEARX.body, 1.915], [GEARX.body, -1.915]].forEach(p => [-1.55, 1.55].forEach(dx => ch.push(box(0.3, 0.22, 1.6, p[0] + dx - 0.05, GY + 0.11, p[1]))));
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
   Gondeln, Bauchverkleidung und Klappspitzen nachtblau; Ring mit AR-Monogramm auf Leitwerk und Gondeln. */
const LIV = { navy: '#081446', sky: '#0868e2', night: '#0b1a47', tail: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Oberkante des dunklen Rumpfbodens in der Seitenansicht (x, y); hinter dem Flügel steigt sie mit der Pfeilung der Seitenflosse an */
const HZ = pchip([[2.4, -3.05], [6, -2.80], [10, -2.62], [16, -2.52], [26, -2.46], [38, -2.42], [45.5, -2.36], [47.6, -1.95], [49.6, -0.25], [51.6, 1.95], [53.3, 3.85], [54.2, 4.7], [73, 4.9]]);
const HZW = x => 0.16 + 0.80 * sstep(28, 52, x);                   // Höhe des hellblauen Bands darüber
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
/* Türen nach dem Airbus-Handbuch (Bild 2-7-0, Blatt 2): Mitte x ab Nase. Hauptdeck M1 bis M5 (M3 über dem Flügel ist nur Notausgang),
   Oberdeck U1 bis U3; Öffnung 1,07 × 1,90 m (Oberdeck 1,92 m). */
const DOORS = [6.32, 16.50, 32.68, 44.74, 53.63].map((x, i) => ({ n: 'M' + (i + 1), x, w: 1.07, h: 1.90, y0: FLOOR + 0.02 }));
[20.94, 40.30, 49.19].forEach((x, i) => DOORS.push({ n: 'U' + (i + 1), x, w: 1.07, h: 1.92, y0: UFLOOR + 0.02, up: true }));
DOORS.forEach(d => { d.y1 = d.y0 + d.h; });
/* Frachttüren auf der rechten Seite (Bild 2-7-0): vorn Mitte 11,73 m, hinten 48,07 m, je 2,70 × 1,70 m; Bulk 51,09 m, 0,95 × 0,95 m */
const CARGO = [{ x0: 10.38, x1: 13.08, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, nm: 'Forward cargo door' }, { x0: 46.72, x1: 49.42, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, nm: 'Aft cargo door' }, { x0: 50.62, x1: 51.56, y0: CFLOOR + 0.21, y1: CFLOOR + 1.16, nm: 'Bulk cargo door' }];
/* Kabinenfenster: in der Seitenansicht (Bild 2-2-0) einzeln ausgemessen (fit/wins.py), Teilung rund 0,635 m (25 Zoll), 0,30 × 0,44 m.
   Jeweils [x des ersten Fensters, Anzahl, Teilung]. WINU: Fenster des Oberdecks. */
const WIN = { y0: FLOOR + 0.83, y1: FLOOR + 1.27, w: 0.30 }, WINX = [];
[[7.956, 12, 0.6345], [18.135, 22, 0.6467], [33.656, 16, 0.6467], [46.375, 10, 0.6333]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * g[2]); });
const WINU = { y0: UFLOOR + 0.86, y1: UFLOOR + 1.26, w: 0.30 }, WINUX = [];
[[13.042, 11, 0.6345], [22.552, 26, 0.6480], [41.919, 10, 0.6436], [50.815, 5, 0.634]].forEach(g => { for (let i = 0; i < g[1]; i++) WINUX.push(g[0] + i * g[2]); });
/* Cockpitfenster der linken Seite (x, y, z), Runde 4: gemeinsamer Ausgleich über drei Fotos (fit/mv/fit3.py, Ergebnis fit3_b.json):
   Frontfoto A6-EEA (300 m Tele), Frontnahaufnahme Airbus.A380.Headshot, Seitenfoto A6-EDU (Pose aus 22 Kabinenfenstern). Jedes Fenster ist
   ein gerundetes Vieleck auf der Haut: gerade Glaskanten, Ecken als Schnittpunkte, Radius je Ecke; Restfehler 1 px (vorn) bis 3 px (Seite).
   Ecken (x, y, z): Frontscheibe (1.75 0.48 0.08) (1.93 0.44 0.50) (2.52 0.58 1.00) (2.76 0.98 0.81) (2.30 0.94 0.07); Schiebefenster (2.60 0.44 1.23) (3.11 0.23 1.76) (3.22 1.01 1.21) (2.87 1.03 0.86); Festes Seitenfenster (3.24 0.26 1.82) (3.91 0.32 2.10) (3.62 0.99 1.50) (3.33 1.02 1.28) */
const CW_PTS = {
  'Windshield': [[1.888, 0.594, 0.074], [1.849, 0.559, 0.079], [1.822, 0.532, 0.093], [1.805, 0.511, 0.117], [1.800, 0.496, 0.150], [1.805, 0.487, 0.192], [1.822, 0.481, 0.242], [1.826, 0.480, 0.251], [1.830, 0.480, 0.260], [1.833, 0.479, 0.269], [1.837, 0.478, 0.278], [1.841, 0.478, 0.287], [1.845, 0.477, 0.296], [1.848, 0.476, 0.305], [1.852, 0.475, 0.314], [1.856, 0.474, 0.323], [1.859, 0.473, 0.332], [1.863, 0.472, 0.340], [1.867, 0.471, 0.349], [1.871, 0.470, 0.358], [1.874, 0.468, 0.367], [1.895, 0.463, 0.411], [1.920, 0.461, 0.454], [1.947, 0.461, 0.494], [1.977, 0.464, 0.532], [2.011, 0.469, 0.569], [2.047, 0.477, 0.602], [2.076, 0.484, 0.627], [2.105, 0.490, 0.651], [2.133, 0.497, 0.675], [2.162, 0.503, 0.700], [2.191, 0.509, 0.724], [2.219, 0.515, 0.748], [2.248, 0.522, 0.772], [2.276, 0.529, 0.796], [2.305, 0.536, 0.821], [2.334, 0.543, 0.846], [2.362, 0.550, 0.870], [2.391, 0.557, 0.895], [2.419, 0.564, 0.920], [2.448, 0.570, 0.944], [2.470, 0.577, 0.961], [2.491, 0.587, 0.972], [2.510, 0.600, 0.978], [2.528, 0.616, 0.979], [2.545, 0.635, 0.976], [2.560, 0.657, 0.967], [2.572, 0.677, 0.957], [2.584, 0.697, 0.948], [2.596, 0.717, 0.938], [2.609, 0.737, 0.929], [2.621, 0.757, 0.919], [2.633, 0.777, 0.910], [2.645, 0.796, 0.900], [2.658, 0.816, 0.890], [2.670, 0.836, 0.880], [2.682, 0.855, 0.871], [2.694, 0.875, 0.861], [2.706, 0.894, 0.851], [2.719, 0.914, 0.841], [2.731, 0.933, 0.831], [2.739, 0.948, 0.822], [2.744, 0.960, 0.812], [2.745, 0.970, 0.801], [2.743, 0.977, 0.789], [2.737, 0.982, 0.775], [2.728, 0.985, 0.761], [2.700, 0.990, 0.719], [2.671, 0.993, 0.676], [2.643, 0.996, 0.633], [2.614, 0.998, 0.589], [2.585, 0.999, 0.544], [2.557, 1.000, 0.498], [2.528, 0.999, 0.452], [2.499, 0.998, 0.405], [2.471, 0.995, 0.357], [2.442, 0.991, 0.309], [2.414, 0.985, 0.260], [2.385, 0.978, 0.210], [2.356, 0.968, 0.160], [2.328, 0.956, 0.110], [2.320, 0.952, 0.098], [2.311, 0.947, 0.087], [2.302, 0.940, 0.080], [2.292, 0.932, 0.074], [2.282, 0.923, 0.070], [2.271, 0.914, 0.069], [2.243, 0.890, 0.070], [2.216, 0.866, 0.070], [2.189, 0.843, 0.070], [2.162, 0.821, 0.070], [2.134, 0.798, 0.071], [2.107, 0.776, 0.071], [2.080, 0.754, 0.072], [2.052, 0.732, 0.072], [2.025, 0.710, 0.073], [1.998, 0.688, 0.073], [1.970, 0.664, 0.074], [1.943, 0.641, 0.074], [1.916, 0.618, 0.074]],
  'Sliding window': [[2.671, 0.602, 1.139], [2.653, 0.551, 1.173], [2.647, 0.507, 1.210], [2.651, 0.469, 1.250], [2.668, 0.439, 1.293], [2.695, 0.414, 1.338], [2.734, 0.395, 1.387], [2.750, 0.390, 1.403], [2.765, 0.384, 1.420], [2.780, 0.378, 1.437], [2.795, 0.372, 1.453], [2.811, 0.367, 1.469], [2.826, 0.361, 1.486], [2.841, 0.355, 1.502], [2.856, 0.348, 1.518], [2.872, 0.342, 1.533], [2.887, 0.336, 1.549], [2.902, 0.329, 1.565], [2.917, 0.323, 1.580], [2.933, 0.316, 1.595], [2.948, 0.309, 1.611], [2.997, 0.293, 1.655], [3.040, 0.291, 1.682], [3.075, 0.305, 1.694], [3.103, 0.334, 1.691], [3.123, 0.378, 1.672], [3.136, 0.438, 1.637], [3.141, 0.470, 1.616], [3.146, 0.503, 1.594], [3.151, 0.536, 1.572], [3.155, 0.569, 1.550], [3.160, 0.601, 1.528], [3.165, 0.633, 1.505], [3.170, 0.665, 1.482], [3.174, 0.697, 1.459], [3.179, 0.729, 1.436], [3.184, 0.760, 1.412], [3.189, 0.791, 1.388], [3.193, 0.822, 1.364], [3.198, 0.853, 1.340], [3.203, 0.883, 1.316], [3.206, 0.923, 1.281], [3.201, 0.956, 1.246], [3.188, 0.983, 1.210], [3.168, 1.003, 1.174], [3.140, 1.017, 1.137], [3.104, 1.024, 1.100], [3.099, 1.024, 1.094], [3.093, 1.025, 1.089], [3.087, 1.026, 1.084], [3.082, 1.026, 1.078], [3.076, 1.027, 1.073], [3.071, 1.027, 1.068], [3.065, 1.028, 1.062], [3.060, 1.028, 1.057], [3.054, 1.028, 1.052], [3.048, 1.029, 1.046], [3.043, 1.029, 1.041], [3.037, 1.030, 1.035], [3.032, 1.030, 1.030], [3.026, 1.030, 1.024], [2.974, 1.028, 0.979], [2.927, 1.013, 0.948], [2.884, 0.987, 0.934], [2.845, 0.951, 0.935], [2.810, 0.904, 0.953], [2.779, 0.846, 0.987], [2.771, 0.829, 0.998], [2.763, 0.812, 1.009], [2.756, 0.794, 1.020], [2.748, 0.777, 1.032], [2.740, 0.760, 1.043], [2.733, 0.743, 1.054], [2.725, 0.725, 1.065], [2.717, 0.708, 1.075], [2.709, 0.690, 1.086], [2.702, 0.673, 1.097], [2.694, 0.655, 1.108], [2.686, 0.638, 1.118], [2.679, 0.620, 1.129]],
  'Fixed side window': [[3.251, 0.330, 1.780], [3.251, 0.310, 1.793], [3.255, 0.294, 1.805], [3.263, 0.282, 1.817], [3.276, 0.275, 1.829], [3.293, 0.271, 1.841], [3.314, 0.272, 1.852], [3.347, 0.275, 1.867], [3.379, 0.278, 1.882], [3.412, 0.281, 1.897], [3.444, 0.284, 1.912], [3.477, 0.287, 1.926], [3.509, 0.290, 1.940], [3.542, 0.292, 1.954], [3.574, 0.295, 1.968], [3.607, 0.297, 1.981], [3.639, 0.299, 1.994], [3.672, 0.301, 2.007], [3.704, 0.303, 2.020], [3.737, 0.305, 2.034], [3.769, 0.307, 2.047], [3.810, 0.314, 2.062], [3.841, 0.326, 2.069], [3.862, 0.343, 2.068], [3.872, 0.367, 2.060], [3.872, 0.396, 2.043], [3.862, 0.431, 2.019], [3.846, 0.470, 1.988], [3.830, 0.509, 1.957], [3.814, 0.547, 1.926], [3.798, 0.585, 1.894], [3.783, 0.623, 1.861], [3.767, 0.661, 1.828], [3.751, 0.698, 1.795], [3.735, 0.735, 1.761], [3.719, 0.771, 1.726], [3.703, 0.807, 1.692], [3.687, 0.843, 1.656], [3.671, 0.879, 1.621], [3.655, 0.913, 1.584], [3.639, 0.948, 1.548], [3.632, 0.961, 1.532], [3.623, 0.972, 1.518], [3.612, 0.982, 1.504], [3.599, 0.989, 1.490], [3.584, 0.995, 1.477], [3.568, 0.998, 1.464], [3.559, 0.999, 1.457], [3.549, 1.001, 1.450], [3.540, 1.002, 1.443], [3.530, 1.003, 1.436], [3.521, 1.005, 1.428], [3.511, 1.006, 1.421], [3.501, 1.007, 1.414], [3.492, 1.008, 1.407], [3.482, 1.009, 1.399], [3.473, 1.010, 1.392], [3.463, 1.012, 1.385], [3.454, 1.013, 1.377], [3.444, 1.014, 1.370], [3.435, 1.015, 1.362], [3.402, 1.015, 1.339], [3.375, 1.009, 1.325], [3.353, 0.997, 1.321], [3.336, 0.978, 1.325], [3.324, 0.954, 1.339], [3.317, 0.923, 1.363], [3.313, 0.883, 1.395], [3.308, 0.842, 1.427], [3.303, 0.801, 1.459], [3.299, 0.760, 1.490], [3.294, 0.718, 1.521], [3.289, 0.676, 1.551], [3.284, 0.634, 1.581], [3.280, 0.591, 1.611], [3.275, 0.548, 1.640], [3.270, 0.505, 1.669], [3.265, 0.462, 1.698], [3.260, 0.418, 1.725], [3.256, 0.374, 1.753]],
};
const s3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
/* Umfangswinkel t des Hautpunkts, der (x, y, z) am nächsten liegt (am Scheitel ist z genauer als y) */
function tNear(x, y, z) { let a = 0, b = PI / 2; const f = t => { const q = fpt(x, t); return (q[1] - y) ** 2 + (q[2] - z) ** 2; }; for (let i = 0; i < 60; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (f(m1) < f(m2)) b = m2; else a = m1; } return (a + b) / 2; }
/* Umlaufsinn wie bei den früheren Umrissen (positive Fläche in x, t), sonst zeigen Scheibe und Innenseite nach der falschen Seite. */
const areaXT = P => P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
const CWIN = Object.keys(CW_PTS).map(n => { let P = CW_PTS[n].map(p => [p[0], tNear(p[0], p[1], p[2])]); if (areaXT(P) < 0) P = P.reverse(); const c = P.reduce((m, p) => [m[0] + p[0] / P.length, m[1] + p[1] / P.length], [0, 0]); return { n, P, c }; });
const NLG_BAY = { x0: 3.15, x1: 7.35, hz: 0.72 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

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
  [XN, 19.6, 27.9, 41.2, 50.5, 57.6, 64.4].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 70; x += 2.54) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(Math.max(xa, 4.4)), PY(q) - K * 0.7, PX(70) - PX(Math.max(xa, 4.4)), 1.4 * K)));
  /* Längsnaht im dunklen Bauch: dort dunkel und schmal, ein heller Strich sähe wie eine aufgesetzte Leiste aus */
  C.fillStyle = 'rgba(2,5,20,.45)'; [-1.12, PI + 1.12].forEach(q => C.fillRect(PX(Math.max(xa, 4.4)), PY(q) - K * 0.35, PX(70) - PX(Math.max(xa, 4.4)), 0.7 * K));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* schmales Türfenster in der Türmitte auf Höhe der Kabinenfenster */
      fill(C, rr(d.x - 0.10, d.x + 0.10, d.y0 + 0.86, d.y0 + 1.22, 0.08, side), '#9aa3ad'); fill(C, rr(d.x - 0.078, d.x + 0.078, d.y0 + 0.882, d.y0 + 1.198, 0.07, side), '#101820');
      fill(C, rr(x0 + 0.12, x0 + 0.40, d.y0 + 0.80, d.y0 + 0.90, 0.02, side), '#5b6670');
      stroke(C, rr(x0 + 0.06, x1 - 0.06, d.y0 + 0.02, d.y0 + 0.30, 0.03, side), 'rgba(92,104,118,.35)', 1.6);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.12, side), '#000');
    });
    [[WIN, WINX], [WINU, WINUX]].forEach(G => G[1].forEach(xx => {
      const Wd = G[0]; if (!inX(xx - 0.3, xx + 0.3)) return;
      fill(C, rr(xx - Wd.w / 2 - 0.03, xx + Wd.w / 2 + 0.03, Wd.y0 - 0.03, Wd.y1 + 0.03, 0.165, side), '#c3c9cf');
      fill(C, rr(xx - Wd.w / 2 - 0.012, xx + Wd.w / 2 + 0.012, Wd.y0 - 0.012, Wd.y1 + 0.012, 0.15, side), '#6f7a85');
      fill(A, rr(xx - Wd.w / 2, xx + Wd.w / 2, Wd.y0, Wd.y1, 0.135, side), '#000');
    }));
    if (inX(1.5, 4.0)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(3, 6)) [[4.15, -0.85], [4.35, -0.85], [4.25, -1.1]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  /* APU-Auslass links am Heckkonus */
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, -1), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, -1), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[14.0, 15.4], [24.0, 25.2], [55.0, 56.1]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt: «ATPLReady» zwischen Haupt- und Oberdeckfenstern,
   kleinere Zeile „A380“ hinter Tür M4 */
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
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 7.5, 0.62, 1.10);
const TYPE = decal([['A380', LIV.navy, '700']], 41.4, 0.70, 0.62);

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 4.3, 1.0],
  text: 'The A380 fuselage has two storeys along its whole length: main deck below, upper deck above, and the cargo hold underneath. The cross-section is not a circle but a tall oval (7.14 m wide, 8.41 m high), so both decks have standing height and full width. The cockpit sits between the decks, at about half height, and is reached from the main deck by a short staircase. The skin is mostly aluminium; the forward upper fuselage shell is made of GLARE, a laminate of aluminium and glass fibre that slows cracks.',
  facts: [['Overall length', '72.73 m (fuselage alone 70.40 m)'], ['Fuselage width', '7.14 m'], ['Fuselage height', '8.41 m'], ['Cabin width', 'Main deck 6.54 m, upper deck 5.80 m'], ['Material', 'Aluminium, GLARE in the upper fuselage shell, CFRP at the tail and pressure bulkhead']],
  parts: ['Outer skin', 'Main deck cabin windows', 'Upper deck windows', 'Cockpit windows', 'Tail cone', 'Inside']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(0.60, 5.0, 0.04).concat(stepsBy(5.0, XN, 0.2))), TS, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 50.0, 0.5).concat(stepsBy(50.0, 68.5, 0.3), stepsBy(68.5, LEN, 0.1))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Outer skin, nose section'); c.add(gN, mIN, null, 'Inside of the skin', { cast: false, recv: false });
  c.add(gM, mM, null, 'Outer skin'); c.add(gM, mIM, null, 'Inside of the skin', { cast: false, recv: false });
  /* Heckschneide: der Konus endet in einer senkrechten Kante */
  c.add(gridGeo([0, 1], TS, (k, t) => { const p = fpt(LEN, t); return k ? [LEN + 0.05, p[1], 0] : p; }), c.m(NIGHT, paint({ side: T.DoubleSide })), null, 'Tail cone');
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Type designation A380' : 'ATPLReady lettering', { cast: false });
    });
  });
  /* Scheiben: aussen dunkel spiegelnd, innen fast klar. Kabinenfenster als kleine Felder hinter den Ausschnitten */
  const mG1 = c.m(0x0a1016, { metal: 0.85, rough: 0.05, op: 0.92, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.10, side: T.BackSide });
  mG1.envMapIntensity = 0.8; FUS.glass = [mG1, mG2];   // auf den Fotos wirken die Scheiben fast schwarz
  const G = [];
  SIDES.forEach(side => [[WIN, WINX], [WINU, WINUX]].forEach(Gr => Gr[1].forEach(xx => {
    const Wd = Gr[0], ts = range(tOf(xx, Wd.y0 - 0.03, side), tOf(xx, Wd.y1 + 0.03, side), 2);
    G.push(gridGeo([xx - Wd.w / 2 - 0.03, xx, xx + Wd.w / 2 + 0.03], ts, (x, t) => fpt(x, t, -0.03), { flip: side < 0 }));
  })));
  /* Cockpitscheiben und Rahmen als eigene Geometrie über dem Ausschnitt */
  const FR = [], GC = [];
  SIDES.forEach(side => CWIN.forEach(W => {
    const n = W.P.length, idx = range(0, n, n).map(i => i % n), T2 = t => side > 0 ? t : PI - t;
    const at = (i, k, off) => { const p = W.P[i], x = lerp(W.c[0], p[0], k), t = lerp(W.c[1], p[1], k); return fpt(x, T2(t), off); };
    const kk = i => 0.021 / (s3(W.P[i][0], W.P[i][1]).distanceTo(s3(W.c[0], W.c[1])) || 1);
    FR.push(gridGeo(idx, [0, 1, 2, 3], (i, j) => { const k = kk(i); return at(i, [1 + k * 0.9, 1 + k * 0.5, 1 - k * 0.5, 1 - k * 1.1][j], [0.001, 0.012, 0.012, -0.02][j]); }, { flip: side > 0 }));
    GC.push(gridGeo(idx, [0, 0.3, 0.6, 0.85, 1.02], (i, k) => at(i, Math.max(k, 0.001), -0.02), { flip: side > 0 }));
  }));
  const gCab = merge(G), gCk = merge(GC);
  c.add(gCab, mG1, null, 'Cabin windows', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Cabin windows', { cast: false, recv: false });
  c.add(gCk, mG1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpit windows', { cast: false, recv: false });
  c.add(merge(FR), c.m(0xf2f3f4, paint({ side: T.DoubleSide })), null, 'Cockpit window frames', { cast: false });   // Pfosten in Rumpffarbe, nur die Dichtung dunkel (Foto 9V-SKA)
  /* Mittelpfosten und Scheibenwischer */
  const wip = [];
  /* Wischer liegen in Ruhe waagrecht unter der Frontscheibe, Drehpunkt innen beim Mittelpfosten (Fotos 9V-SKA, A6-EEA) */
  const xOnSkin = (y, z) => { let a = 0.8, b = 3.5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (halfW(m, y) < z) a = m; else b = m; } return (a + b) / 2; };
  const WE = pchip([[0.15, 0.470], [0.30, 0.452], [0.50, 0.447], [0.70, 0.490], [0.86, 0.540]]), wEdge = z => WE(z) - 0.035, wp = (z, o) => { const y = wEdge(z), x = xOnSkin(y, z), p = fpt(x, tOfZ(x, z, true), o); return V(p[0], p[1], p[2]); };
  SIDES.forEach(side => {
    const S = (z, o) => { const v = wp(z, o); v.z *= side; return v; };
    wip.push(sph(0.026, ...S(0.15, 0.012).toArray()), rod(S(0.15, 0.03), S(0.46, 0.03), 0.011, 6));
    for (let i = 0; i < 6; i++) wip.push(rod(S(0.22 + i * 0.1, 0.022), S(0.32 + i * 0.1, 0.022), 0.008, 5), rod(S(0.22 + i * 0.1, 0.034), S(0.32 + i * 0.1, 0.034), 0.006, 5));
  });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Windshield wipers', { cast: false });
  /* Heck: Auslass der APU in der Spitze des Heckkonus */
  c.add(merge([cyl(0.30, 0.30, 0.10, 'x', LEN + 0.02, YC(LEN), 0, 24), cyl(0.24, 0.24, 0.12, 'x', LEN + 0.03, YC(LEN), 0, 24)]), c.m(0x8d949b, { metal: 0.7, rough: 0.4 }), null, 'APU exhaust');
})();

c = comp({
  id: 'radom', name: 'Radome', short: 'Radome', cat: 'Avionics and lights', ata: '53', color: 0xd9dde2, cast: true, anchor: [0.5, 0.1, 0.7],
  text: 'The composite nose cap is transparent to radar waves. Behind it the weather radar antenna turns; below it sits the glide slope receiver. The radome swings up for maintenance.',
  facts: [['Material', 'Glass-fibre sandwich'], ['Behind it', 'Weather radar with windshear warning, glide slope antennas']],
  parts: ['Radome', 'Weather radar antenna']
});
(function () {
  const xs = uniq([1e-6, 0.0003, 0.001, 0.003, 0.006, 0.01, 0.02, 0.035, 0.06, 0.08].concat(stepsBy(0.1, 0.60, 0.025)));   // endet genau am ersten Ring der Bugsektion
  c.add(gridGeo(xs, TS, (xx, t) => fpt(xx, t), { nrm: fnrm }), c.m(0xf6f7f8, paint()), null, 'Radome');
})();
const RADAR = new T.Group(); RADAR.position.set(0.75, -1.40, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.42, 0.42, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Doors', short: 'Doors', cat: 'Cabin and cargo', ata: '52', color: 0xe2e6ea, cast: true, anchor: [22.9, 0.6, 3.3],
  text: 'The A380 has five doors on the main deck (M1 to M5) and three on the upper deck (U1 to U3) on each side, 16 passenger doors in all. All are plug doors: cabin pressure presses them into the frame. They open electrically: first they lift, then they swing outwards and forwards against the fuselage. Door M3 over the wing is an emergency exit. Low on the right are the cargo doors for the forward and aft holds and the bulk hold.',
  facts: [['Main and upper deck doors', '1.07 × 1.90 m, 5 + 3 per side'], ['Door sill', 'Main deck about 5.1 m, upper deck about 7.9 m above ground'], ['Escape slides', 'in every door, dual lane; on the upper deck up to 8 m high'], ['Forward and aft cargo door', '2.70 × 1.70 m each'], ['Bulk cargo door', '0.95 × 0.95 m']],
  parts: ['Cabin doors M1–M5', 'Upper deck doors U1–U3', 'Cargo doors', 'Escape slide packs'],
});
const ANIM = { doors: [], cargo: [], slats: [], kru: [], flaps: [], flaperon: [], ail: [], spoil: [], elev: [], ths: [], rud: [], fold: [] };
(function () {
  const mIn = c.m(0xd2ccc0, { rough: 0.7, side: T.BackSide }); FUS.doorMat = [SKIN_N, SKIN].map(S => c.m(0xffffff, paint({ map: S.tex })));
  SIDES.forEach(side => DOORS.forEach(d => {
    const g = new T.Group(); c.g.add(g);
    /* Der Ausschnitt in der Haut liegt zwischen zwei Höhen; im verjüngten Heck gehört dazu an jeder Stelle ein anderer Umfangswinkel */
    const xs = range(d.x - d.w / 2, d.x + d.w / 2, 6), tt = (xx, v) => lerp(tOf(xx, d.y0, side), tOf(xx, d.y1, side), v), UV = d.x < XN ? noseUV : skinUV;
    const geo = gridGeo(xs, range(0, 1, 14), (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: side < 0, uv: (xx, v) => UV(xx, tt(xx, v)) });
    c.add(geo, FUS.doorMat[d.x < XN ? 0 : 1], g, 'Door ' + d.n + (side > 0 ? ' left' : ' right')); c.add(geo, mIn, g, 'Door ' + d.n);
    ANIM.doors.push({ g, w: d.w, side });
  }));
  const mC = FUS.doorMat[1];   // Frachttüren tragen die Hauttextur: Band und dunkler Bauch laufen über sie hinweg
  CARGO.forEach(d => {
    const tTop = tOf((d.x0 + d.x1) / 2, d.y1, -1), A = fv3(d.x0, tTop, 0.01), B = fv3(d.x1, tTop, 0.01);
    const p = pivot(c.g, B, A); const vs = range(0, 1, 10), tt = (xx, v) => lerp(tOf(xx, d.y0, -1), tOf(xx, d.y1, -1), v);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true, uv: (xx, v) => skinUV(xx, tt(xx, v)) }), mC, p.inner, d.nm);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true }), mIn, p.inner, d.nm);
    ANIM.cargo.push(p);
  });
})();

c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [33, -3.4, 2.8],
  text: 'The large belly fairing smooths the junction between wing and fuselage. Below it lie the centre wing box, the bays of the wing and body gears, three air conditioning packs and many lines. It is made of light composite panels and carries no loads.',
  facts: [['Length', 'approx. 22 m'], ['Material', 'Composite sandwich'], ['Below it', 'Centre wing box, gear bays, 3 packs']],
  parts: ['Belly fairing', 'Access panels']
});
(function () {
  /* Umriss aus der Airbus-Seiten- und Vorderansicht: Bauch bis 0,7 m unter dem Kiel, rund 8,3 m breit */
  /* Unterkante nach der Seitenansicht (Bild 2-2-0) und der Bodenfreiheit BF1 = 1,66 m: 0,6 m unter dem Kiel zwischen den Fahrwerken */
  const yb = pchip([[17.0, -3.98], [18.5, -4.10], [20, -4.17], [22, -4.35], [24, -4.49], [26, -4.61], [28, -4.68], [30, -4.71], [36, -4.71], [38, -4.62], [40, -4.51], [42, -4.39], [44, -4.23], [45.5, -4.10], [47, -3.98]]);
  const yt = pchip([[17.0, -1.9], [36, -1.9], [42, -2.2], [47, -2.9]]);
  const wd = pchip([[17.0, 2.0], [18.5, 2.7], [20, 3.1], [22, 3.5], [26, 3.95], [30, 4.12], [37, 4.12], [40, 3.85], [42, 3.55], [44.5, 2.95], [47, 2.1]]);
  const secs = stepsBy(17.0, 47.0, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
  const g = loft(secs, 2.4, 48);
  c.add(g, c.m(NIGHT, paint()), null, 'Belly fairing');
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


/* ---------- Flügel der A380 (Station s = Abstand von der Rumpfmitte, linke Seite) ----------
   Grundriss aus der Airbus-Draufsicht (AC A380, Bild 2-2-0, 63,48 px/m bei 900 dpi) Spalte für Spalte ausgelesen: Vorderkante innen
   mit 0,825 m je m Spannweite (39,5°), ausserhalb des inneren Triebwerks 0,735 (36,3°); Hinterkante innen fast gerade (0,27), aussen 0,42.
   Spannweite 79,75 m bis zu den Wingtip Fences. Höhe und Dicke aus der Vorderansicht: Oberseite an der Wurzel 5,05 m, an der Spitze 7,85 m
   über Grund, Unterseite an der Wurzel 2,6 m. Der Flügel ist innen sehr dick (rund 14 %) und hebt sich innen stärker als aussen. */
const SB = 3.57, KINK = 12.0, RAKE = 39.875, TIP = 39.875;
const W_LE = pchip([[3.57, 18.50], [3.7, 18.73], [4, 19.21], [5, 20.41], [6, 21.27], [8, 22.92], [10, 24.56], [12, 26.22], [14, 27.87], [17, 30.15], [20, 32.36], [25, 36.04], [30, 39.72], [35, 43.39], [38, 45.60], [39, 46.50], [39.5, 47.25], [39.875, 48.30]]);
const W_TE = pchip([[3.57, 36.92], [5, 37.31], [8, 38.12], [12, 39.26], [13, 39.67], [16, 40.87], [20, 42.47], [25, 44.49], [30, 46.65], [34, 48.40], [38, 50.14], [39.5, 50.79], [39.875, 50.95]]);
const W_Y = pchip([[0, -2.80], [3.57, -2.75], [5, -2.62], [8, -1.985], [10, -1.58], [12, -1.205], [18, -0.43], [23, 0.04], [28, 0.415], [34, 0.845], [38, 1.14], [39.875, 1.30]]);
const W_TC = pchip([[0, 0.145], [3.57, 0.145], [5, 0.139], [8, 0.112], [12, 0.093], [18, 0.087], [39.875, 0.085]]);
const W = {
  le: s => W_LE(clamp(s, SB, TIP)), te: s => W_TE(clamp(s, SB, TIP)),
  ch: s => W.te(s) - W.le(s),
  tc: s => W_TC(clamp(s, 0, TIP)),
  yr: s => W_Y(s),
  tw: s => lerp(0.012, -0.012, clamp((s - SB) / (TIP - SB), 0, 1)),
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* Hinterkante (Draufsicht): drei einfach spaltige Klappen je Seite, aussen drei Querruder; vor den Klappen acht Spoiler.
   Die äussere Klappe reicht bis hinter das äussere Triebwerk (26,2 m), dort sitzt die Klappenschiene 6 (Draufsicht Bild 2-2-0).
   T1 = Vorderkante der Spoiler bzw. der sichtbaren Innenklappe, T2 = Hinterkante der Spoiler (beides aus der Zeichnung). */
const FLAP_S = [[4.55, 11.55], [11.65, 19.45], [19.55, 26.2]], AIL_S = [[26.6, 28.4], [28.45, 31.0], [31.05, 34.9]];
const SPOIL_S = [[6.85, 9.2], [9.25, 11.55], [11.65, 13.45], [13.5, 15.35], [15.4, 17.25], [17.3, 19.45], [19.5, 21.55], [21.6, 24.85]];
const T1 = pchip([[3.5, 33.79], [4.55, 34.05], [11.6, 35.95], [25.0, 42.42], [26, 42.9], [26.5, 43.14]]), T2 = pchip([[6.0, 35.80], [6.8, 36.0], [11.6, 37.17], [25.0, 42.92], [26, 43.35]]);
const AILH = s => lerp(43.50, 47.65, (s - 26.55) / (34.9 - 26.55));           // Drehachse der Querruder (Zeichnung)
const fOf = (s, x) => (x - W.le(s)) / W.ch(s);
const fFlap = s => s > 26.4 ? fOf(s, AILH(s)) : fOf(s, T1(s));
const CFK = s => 1 - fFlap(s);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || AIL_S.some(r => s > r[0] && s < r[1]);
/* Vorderkante: innen zwei Droop Noses (Nase klappt nach unten), ausserhalb des inneren Triebwerks sechs Vorflügel (Slats).
   Teilung nach den Strichen auf der Vorderkante der Draufsicht. */
const DN_S = [[7.3, 10.3], [10.35, 14.0]], SLAT_S = [[14.6, 18.45], [18.5, 21.6], [21.65, 24.65], [26.6, 30.2], [30.25, 33.9], [33.95, 38.1]];
/* Triebwerke: Einlauflippe x, Achse y und z (Airbus Seitenansicht und Vorderansicht; innen 3,08 m, aussen 4,23 m Achshöhe über Grund).
   Nummern von links aussen nach rechts aussen. */
const ENGS = [{ no: 1, x: 30.00, y: -2.17, z: 25.70 }, { no: 2, x: 22.35, y: -3.32, z: 14.80 }, { no: 3, x: 22.35, y: -3.32, z: -14.80 }, { no: 4, x: 30.00, y: -2.17, z: -25.70 }];
const XE = ENGS[1].x, YE = ENGS[1].y, ZE = ENGS[1].z;           // inneres linkes Triebwerk, für Ansichten
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 40)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.12, 0.64].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(40, up)); x.stroke(); });
    for (let s = SB; s < TIP - 1; s += 0.66) { x.beginPath(); x.moveTo(U(0.11), Vv(s, up)); x.lineTo(U(0.65), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.6; s < 34; s += 1.32) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.026, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 40];

/* Höhenleitwerk (Draufsicht): Vorderkante 57,29 + 0,765·s, Hinterkante 67,09 + 0,361·s, Halbspanne 15,18 m (30,37 m gesamt).
   Höhe aus der Vorderansicht: Mitte an der Wurzel 7,68 m, an der Spitze 8,95 m über Grund (rund 6° V-Stellung).
   Seitenleitwerk (Seitenansicht): Vorderkante 0,963 m je m Höhe (44°), Hinterkante 0,464, Spitze 24,17 m über Grund. h = Höhe über VT.base. */
const HT_TIP = 15.18, HT_PIV = 65.0, HT_Y = 0.94;
const HT = { le: s => 57.29 + 0.765 * s, te: s => 67.09 + 0.361 * s, ch: s => HT.te(s) - HT.le(s), tc: s => lerp(0.10, 0.08, s / HT_TIP), cam: 0, pt: (x, h, s) => [x, HT_Y + 0.098 * s + h, s], tw: () => 0 };
const fEl = s => (64.15 + 0.4825 * s - HT.le(s)) / HT.ch(s);     // Drehachse der Höhenruder als Anteil der Profiltiefe
const VT = {
  base: 3.40, H: 14.37, leL: h => 54.27 + 0.963 * h, te: h => 66.15 + 0.464 * h,
  le: h => VT.leL(h) - 1.2 * Math.pow(1 - clamp((h - 0.2) / 1.6, 0, 1), 2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.10 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (62.47 + 0.63 * h - VT.le(h)) / VT.ch(h);   // Drehachse der Seitenruder als Anteil der Profiltiefe
const RUD_H = [[0.5, 7.22], [7.22, VT.H - 0.35]];                 // unteres und oberes Seitenruder
const VTL = { xc: 66.3, yc: VT.base + 7.6, span: 6.6 };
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
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [40, 0.0, 22],
  text: 'The A380 wing is the largest of any airliner: 845 m² of area, 17.7 m chord at the root and over 2 m thick. It was made this big so the A380 can climb high enough with a full load and could carry a later, heavier version. The span stayed just under 80 m so the aircraft fits the airports\' 80 m box. The skins are aluminium, the ribs partly CFRP. The wing box is also the tank; two engines hang below each side.',
  facts: [['Wingspan', '79.75 m'], ['Wing area', '845 m²'], ['Sweep', 'about 33.5° at 25 % chord'], ['Root chord', '17.7 m'], ['Material', 'Aluminium, ribs and parts of the trailing edge of CFRP']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 2.0, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s);
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12), secs = [];
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    const k = lerp(1, 0.72, clamp((s - 9) / 17, 0, 1));   // nach aussen werden die Verkleidungen schlanker
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.80 * k * sh - 0.02, w: 0.04 + 0.27 * k * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
/* Klappenschienen 2 bis 6 nach der bemassten Draufsicht (AC A380, Bild 2-2-0 Blatt 2); Schiene 1 liegt in der Bauchverkleidung */
const CANOE_S = [9.36, 13.49, 17.65, 21.87, 25.97];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.8].concat(FLAP_S[0], FLAP_S[1], FLAP_S[2], AIL_S[0], AIL_S[1], AIL_S[2], [KINK, 36, 38, 39, 39.5, TIP]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, b > 39 ? 0.12 : 0.9), 0, f1, { nF: 16, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'fluegelspitze', name: 'Wingtip Fence', short: 'Wingtip Fence', cat: 'Structure', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [50.5, 2.2, 39.9],
  text: 'At the end of the wing sits a wingtip fence: a plate that extends as far up as down, similar to the A310 and the older A320s. It weakens the tip vortex and so reduces induced drag. A large winglet would have done more but would have pushed the span beyond the airports\' 80 m limit. The navigation and strobe lights sit in the fence.',
  facts: [['Form', 'Plate up and down, about 2.3 m high'], ['Wingspan', '79.75 m overall'], ['Effect', 'weaker tip vortex, less induced drag'], ['Lights', 'Navigation and strobe light']],
  parts: ['Left wingtip fence', 'Right wingtip fence']
});
(function () {
  /* Umriss aus der Draufsicht (47,0 bis 52,1 m) und der Vorderansicht (6,6 bis 8,9 m über Grund): oben und unten gepfeilte Platten */
  const y0 = W.yr(TIP), zz = TIP + 0.03, P = [];
  const plate = (pts) => {   // pts: [x, y] im Uhrzeigersinn, Dicke 0,09 m, Kanten gerundet
    const n = pts.length, pos = [], idx = [];
    pts.forEach(p => pos.push(p[0], p[1], zz + 0.045)); pts.forEach(p => pos.push(p[0], p[1], zz - 0.045));
    for (let i = 1; i < n - 1; i++) { idx.push(0, i, i + 1); idx.push(n, n + i + 1, n + i); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(i, n + i, j, j, n + i, n + j); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed();
  };
  P.push(plate([[46.97, y0], [48.6, y0 + 0.55], [50.55, y0 + 1.15], [51.15, y0 + 1.22], [52.07, y0 + 0.30], [51.4, y0]]));
  P.push(plate([[47.4, y0], [51.4, y0], [51.75, y0 - 0.25], [51.25, y0 - 1.05], [50.65, y0 - 1.10], [48.9, y0 - 0.45]]));
  const g = merge(P); g.computeVertexNormals();
  const m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Fences nachtblau
  SIDES.forEach(side => c.add(sideGeo(g, side), m, null, side > 0 ? 'Left wingtip fence' : 'Right wingtip fence'));
})();

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [38, -1.0, 16],
  text: 'Three spars (front, a mid spar inboard, rear) form the load-carrying wing box with the upper and lower skins; it is also the tank. About 50 ribs per side divide it into sections; many of them are CFRP. The centre wing box below the cabin floor was the first large CFRP part of its kind at Airbus. The two wing gears hang behind the rear spar, the pylons of the four engines below the wing.',
  facts: [['Spars', 'Front and rear spar, plus a mid spar inboard'], ['Centre box', 'CFRP, below the cabin floor, also a tank'], ['Ribs', 'about 50 per side, partly CFRP'], ['Gear support beam', 'behind the rear spar']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, TIP - 1.0, 0.66)));
  [0.12, 0.64].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.12, 0.64, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Slats and droop noses', short: 'Slats', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [33, -0.2, 20],
  text: 'The leading edge has two kinds of device. Inboard, between the fuselage and the inner engine, there are two droop noses per side: the whole nose of the aerofoil hinges down without a gap. Outboard six slats extend forward and down on curved tracks and open a gap through which high-energy air flows onto the wing upper surface. They are driven through torque shafts from central motors; the droop noses electrically, the slats hydraulically or electrically.',
  facts: [['Droop Noses', '2 per side, inboard'], ['Slats', '6 per side, outboard'], ['Deflection', 'about 20° (CONF 1 to 2), 23° (CONF 3 and FULL)'], ['Drive', 'Torque shafts, motors in the fuselage']],
  parts: ['Droop Noses', 'Slats 1 to 6', 'Tracks', 'Torque shaft']
});
const SLF = 0.11;      // Tiefe der Vorflügel als Anteil der Profiltiefe
(function () {
  /* Vorflügel und Droop Noses sind unlackiert: blankes, beheiztes Aluminium */
  const m = c.m(0xd9dcdf, { metal: 0.72, rough: 0.27, side: T.FrontSide, env: 1.0 }), mD = m;
  const loop = []; for (let i = 8; i >= 0; i--) loop.push([SLF * (1 - Math.cos(PI / 2 * i / 8)), 1]); for (let i = 1; i <= 6; i++) loop.push([0.035 * (1 - Math.cos(PI / 2 * i / 6)), -1]); loop.push(loop[0]);
  const nose = (r, sc) => gridGeo(stepsBy(r[0] + 0.02, r[1] - 0.02, 0.5), loop.map((_, k) => k), (s, k) => foilPt(W, s, loop[k][0], loop[k][1], sc), { flip: true });
  DN_S.forEach((r, i) => {
    const g = nose(r, 1.012);
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], SLF, 1), side), sideV(fv(W, r[1], SLF, 1), side), side);
      c.add(sideGeo(g, side), mD, p.inner, 'Droop Nose ' + (i + 1)); p.kind = 'dn'; ANIM.kru.push(p);
    });
  });
  SLAT_S.forEach((r, i) => {
    const g = nose(r, 1.03);
    SIDES.forEach(side => {
      /* Drehpunkt hinter und unter der Nase: Der Vorflügel läuft auf einem Kreisbogen nach vorn unten */
      const ctr = s => { const p = foilPt(W, s, 0.30, -1); p[1] -= 0.10 * W.ch(s); return V(p[0], p[1], p[2]); };
      const p = pivot(c.g, sideV(ctr(r[0]), side), sideV(ctr(r[1]), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Slats ' + (i + 1)); p.kind = 'slat'; ANIM.kru.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [42, -1.4, 15],
  text: 'Three single-slotted Fowler flaps per side extend rearwards and down on tracks: first the wing area grows, then the camber. The flaps are CFRP. With the flap lever the pilots select a configuration (CONF) of slat and flap position: 1 (slats only), 1+F, 2, 3 and FULL. In 1+F the flap retracts automatically above 212 kt after take-off.',
  facts: [['Number', '3 per side, single-slotted'], ['Flap tracks', '6 per side; tracks 2 to 6 under the wing in fairings, track 1 in the belly fairing'], ['Settings', 'CONF 0, 1, 1+F, 2, 3, FULL'], ['Take-off', 'CONF 1+F, 2 or 3'], ['Landing', 'CONF 3 or FULL'], ['VFE', '1: 263 kt, 1+F: 222, 2: 220, 3: 196, FULL: 182']],
  parts: ['Inner flap', 'Middle flap', 'Outer flap', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = ['Inner flap', 'Middle flap', 'Outer flap'][i];
    const g1 = foilGeo(W, ss, fFlap, 1, { sc: 0.95, nF: 10, nose: 0.02 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g1, side), m, p.inner, nm + (side > 0 ? ' left' : ' right')); if (fair.attributes) c.add(sideGeo(fair, side), m, p.inner, 'Flap track fairing, moving part');
      p.cf = Math.max(2.6, CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2)); ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Aileron', short: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [46, 0.6, 30.5],
  text: 'Three ailerons per side sit on the outer wing behind the outer engine. The flight control computers command them by fly-by-wire; each surface has two actuators on different power sources: hydraulic (green or yellow) and, as a backup, electro-hydrostatic (EHA), that is with its own electric motor and its own small hydraulic system. The spoilers help with roll. In addition the ailerons deflect symmetrically in gusts and relieve the wing.',
  facts: [['Number', '3 per side'], ['Control', 'Fly-by-Wire, Sidestick'], ['Actuators', '2 each: hydraulic and EHA'], ['Load alleviation', 'symmetric deflection in gusts and manoeuvres']],
  parts: ['Inner aileron', 'Middle aileron', 'Outer aileron', 'Actuators']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), nm = ['Inner aileron', 'Middle aileron', 'Outer aileron'];
  AIL_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0], r[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.012, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.012, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, nm[i] + (side > 0 ? ' left' : ' right')); ANIM.ail.push(p);
    });
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [40, 0.2, 16],
  text: 'Eight spoilers on each wing upper surface dump lift. In flight they help with roll and act as speed brakes; after touchdown all 16 extend fully, press the aircraft onto its wheels and let the brakes bite (ground spoilers). The spoilers are moved hydraulically, some have an electric backup actuator (EBHA).',
  facts: [['Number', '8 per side'], ['In flight', 'Roll and speed brake'], ['On the ground', 'all 16 as ground spoilers'], ['Drive', 'hydraulic, some with EBHA']],
  parts: ['Spoilers 1 to 8']
});
const spF0 = s => fOf(s, T1(s) - 0.05), spF1 = s => fOf(s, T2(s));
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.006]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.03]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Spoiler ' + (8 - i)); p.n = 8 - i; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [66, 2.2, 9],
  text: 'With a span of 30.4 m the horizontal stabilizer (Trimmable Horizontal Stabilizer, THS) is almost as wide as the wing of an A320. It is fully movable: at the front a ballscrew with two hydraulic motors and one electric motor moves it about a bearing in the tail. The stabilizer is largely CFRP and contains a trim tank, which moves the centre of gravity aft in cruise and so saves fuel.',
  facts: [['Wingspan', '30.37 m'], ['Dihedral', 'about 6°'], ['Drive', 'Ballscrew: 2 hydraulic motors, 1 electric motor'], ['Trim tank', 'yes, CG shift in cruise'], ['Elevators', '4, 2 per side']],
  parts: ['Stabilizer', 'Trim tank', 'Trim screwjack', 'Pivot']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 1.5, 1, 0.5], [1.5, 14.6, s => fEl(s) - 0.004, 0.6], [14.6, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
  /* blanke Vorderkante */
  const lp = []; for (let i = 6; i >= 0; i--) lp.push([0.045 * (1 - Math.cos(PI / 2 * i / 6)), 1]); for (let i = 1; i <= 6; i++) lp.push([0.045 * (1 - Math.cos(PI / 2 * i / 6)), -1]);
  c.add(both(gridGeo(stepsBy(1.6, HT_TIP - 0.5, 0.6), lp.map((_, k) => k), (s, k) => foilPt(HT, s, lp[k][0], lp[k][1], 1.035), { flip: true })), c.m(0xd9dcdf, { metal: 0.72, rough: 0.27, side: T.FrontSide, env: 1.0 }), THS.inner, 'Leading edge');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [69.5, 2.2, 8.4],
  text: 'Four elevators control pitch, one inner and one outer per side. Each has two actuators: one hydraulic (green or yellow) and one electro-hydrostatic (EHA) as backup. With the sidestick the pilots command a load factor or pitch rate; the flight control computers move the elevators and the stabilizer so the aircraft follows it.',
  facts: [['Number', '4 (2 per side)'], ['Control', 'Fly-by-Wire, Sidestick'], ['Actuators', '1 hydraulic, 1 EHA each']], parts: ['Inner elevator', 'Outer elevator', 'Actuators']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2p = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2p);
  [[1.55, 5.40, 'Inner elevator'], [5.48, 14.55, 'Outer elevator']].forEach(r => {
    const g = foilGeo(HT, stepsBy(r[0], r[1], 0.6), fEl, 1, { sc: 0.96, nF: 8, nose: 0.012 });
    SIDES.forEach(side => { const p = pivot(T2p.inner, sideV(fv(HT, r[0], fEl(r[0]) + 0.005, 0), side), sideV(fv(HT, r[1], fEl(r[1]) + 0.005, 0), side), side); c.add(sideGeo(g, side), m, p.inner, r[2] + (side > 0 ? ' left' : ' right')); ANIM.elev.push(p); });
  });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [64, 11.5, 0.5],
  text: 'The fin provides directional stability and must counter the yawing moment if an outer engine fails. Its tip is 24.1 m above the ground, as high as an eight-storey building. The fin is made of CFRP and is bolted to the tail.',
  facts: [['Height above ground', '24.1 m'], ['Height above fuselage', 'about 14 m'], ['Sweep', 'Leading edge about 44°'], ['Material', 'CFRP'], ['Rudder', 'upper and lower rudder']], parts: ['Fin', 'Tip']
});
c.add(merge([[-0.8, 0.5, 1, 0.22], [0.5, 2.6, h => fRud(h) + 0.012, 0.2], [2.6, VT.H - 0.35, h => fRud(h) + 0.012, 0.5], [VT.H - 0.35, VT.H, 1, 0.12]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [71, 9, 0.4],
  text: 'Two rudders, one above the other, control yaw. Each has two electrical backup actuators of the EBHA type: normally they work hydraulically, if the pressure is lost an electric motor drives their own small pump. The flight control computers damp Dutch roll, coordinate turns and limit the deflection as speed increases.',
  facts: [['Number', '2 (top and bottom)'], ['Control', 'Pedals, fly-by-wire'], ['Actuators', 'EBHA (hydraulic with electric backup)'], ['Limiter', 'depends on speed']], parts: ['Upper rudder', 'Lower rudder', 'Actuators']
});
(function () {
  const mR = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  RUD_H.forEach((r, i) => {
    const g = foilGeo(VT, stepsBy(r[0], r[1], 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
    const p = pivot(c.g, fv(VT, r[0], fRud(r[0]) + 0.005, 0), fv(VT, r[1], fRud(r[1]) + 0.005, 0), 1);
    c.add(g, mR, p.inner, i ? 'Upper rudder' : 'Lower rudder'); ANIM.rud.push(p);
  });
})();
/* ====================== FAHRWERK ====================== */
/* Airbus A380: 22 Räder. Bugfahrwerk mit 2 Rädern (1270 × 455 R22), Federbein x 4,97 m, Achse 5,12 m. Zwei Flügelfahrwerke mit je 4 Rädern
   (2 Achsen, x 33,58 m, Spur 12,46 m, schwenken nach innen ein) und zwei Rumpffahrwerke mit je 6 Rädern (3 Achsen, x 36,85 m, Spur 5,26 m,
   schwenken nach hinten ein, hintere Achse lenkt). Hauptreifen 1400 × 530 R23. Achs- und Radabstände aus Seiten- und Vorderansicht (AC Bild 2-2-0). */
const MG = { x: GEARX.wing, z: 6.23, top: -2.85, R: 0.70, W: 0.53, ax: 1.65, dz: 0.65, nAx: 2 }, BG = { x: GEARX.body, z: 2.63, top: -3.05, xt: GEARX.body - 0.9, R: 0.70, W: 0.53, ax: 1.60, dz: 0.78, nAx: 3 };
const NG = { x: GEARX.nose, xt: 4.97, top: FB(4.97) + 1.0, R: 0.635, W: 0.455, dz: 0.40 };
const GEAR = { main: [], body: [], nose: null, steer: [] };
function wheelGeo(R, W, x, y, z) {
  /* Lauffläche mit vier Längsrillen, wie bei Flugzeugreifen üblich */
  const h = W / 2, tr = [], gr = [-0.36, -0.12, 0.12, 0.36];
  for (let i = -10; i <= 10; i++) { const q = i / 10 * 0.62, d = Math.min.apply(null, gr.map(g => Math.abs(q - g))), cr = 1 - 0.012 * q * q / 0.3844; tr.push([R * (cr - (d < 0.03 ? 0.016 : 0)), h * q]); }
  const tire = lathe([[R * 0.60, -h * 0.92], [R * 0.80, -h], [R * 0.93, -h * 0.9]].concat(tr, [[R * 0.93, h * 0.9], [R * 0.80, h], [R * 0.60, h * 0.92]]), 40, 'z');
  tire.translate(x, y, z);
  const face = sg => lathe([[0.001, h * 0.62 * sg], [R * 0.16, h * 0.62 * sg], [R * 0.2, h * 0.38 * sg], [R * 0.46, h * 0.46 * sg], [R * 0.56, h * 0.8 * sg], [R * 0.61, h * 0.9 * sg]], 28, 'z').translate(x, y, z);
  return { tire, hub: merge([face(1), face(-1)]) };
}
/* Ein Hauptfahrwerksbein mit Drehgestell (G.nAx Achsen). xt/zt/top: Lagerpunkt oben, x/z: Mitte des Drehgestells. braces: Streben zum Flugzeug.
   brk(i): Achse i gebremst; die hintere Achse der Rumpffahrwerke ist ungebremst und lenkt. */
function mainLeg(c, mats, o, G) {
  const { mL, mC, mT, mH, mB } = mats, L = [], CH = [], tires = [], hubs = [], dk = [];
  const T0 = V(o.xt, o.top, o.zt), yB = gnd(o.x) + G.R + 0.32, B = V(o.x, yB, o.z), M = T0.clone().lerp(B, 0.62), span = G.ax * (G.nAx - 1);
  L.push(rod(T0, M, 0.30, 20), cyl(0.34, 0.34, 0.16, 'y', M.x, M.y + 0.05, M.z, 20), cyl(0.32, 0.32, 0.12, 'y', lerp(T0.x, M.x, 0.45), lerp(T0.y, M.y, 0.45), lerp(T0.z, M.z, 0.45), 20));
  CH.push(rod(M, B, 0.18, 18));
  const sA = V(lerp(o.xt, o.x, 0.6), M.y + 0.35, M.z);
  o.braces.forEach(q => { L.push(rod(sA, q, 0.10, 10)); L.push(rod(sA.clone().lerp(q, 0.5), T0.clone().lerp(sA, 0.35), 0.055, 8)); });
  L.push(rod(V(o.x + 0.30, M.y - 0.05, o.z), V(o.x + 0.70, lerp(M.y, yB, 0.5), o.z), 0.06, 8), rod(V(o.x + 0.70, lerp(M.y, yB, 0.5), o.z), V(o.x + 0.28, yB + 0.14, o.z), 0.06, 8));   // Drehmomentschere
  L.push(rod(V(o.x - span / 2 - 0.25, yB - 0.10, o.z), V(o.x + span / 2 + 0.25, yB - 0.10, o.z), 0.19, 16), cyl(0.25, 0.25, 0.46, 'z', o.x, yB - 0.06, o.z, 18));   // Drehgestellträger
  L.push(rod(V(o.x - 0.5, yB + 0.08, o.z), V(o.x - 0.24, M.y - 0.1, o.z), 0.07, 8));                                  // Neigungszylinder
  for (let i = 0; i < G.nAx; i++) {
    const xa = o.x - span / 2 + i * G.ax, ya = gnd(xa) + G.R, braked = !(G.nAx === 3 && i === G.nAx - 1);
    L.push(cyl(0.11, 0.11, G.dz * 2 + 0.2, 'z', xa, ya, o.z, 14), rod(V(xa, ya, o.z), V(xa, yB - 0.10, o.z), 0.11, 8));
    [-1, 1].forEach(e => { const w = wheelGeo(G.R, G.W, xa, ya, o.z + e * G.dz); tires.push(w.tire); hubs.push(w.hub); if (braked) dk.push(cyl(G.R * 0.52, G.R * 0.52, 0.24, 'z', xa, ya, o.z + e * (G.dz - 0.28), 18)); });
  }
  c.add(merge(L), mL, o.p.inner, 'Shock strut, braces and bogie'); c.add(merge(CH), mC, o.p.inner, 'Piston rod'); c.add(merge(tires), mT, o.p.inner, 'Tyres'); c.add(merge(hubs), mH, o.p.inner, 'Rims'); c.add(merge(dk), mB, o.p.inner, 'Carbon brakes');
  return M;
}
c = comp({
  id: 'hauptfahrwerk', name: 'Wing gear', short: 'Wing gear', cat: 'Landing gear', ata: '32-10', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.wing, -4.6, 7.2],
  text: 'The A380 stands on four main gears with 20 wheels in all; this spreads the take-off mass of up to 575 t over so many tyres that the runway is not loaded more than by a 747. The two four-wheel wing gears are mounted on the wing behind the rear spar and swing inwards into the fuselage belly to retract. All four wheels have carbon brakes.',
  facts: [['Wheels', '8 (2 × 4)'], ['Tyres', '1400 × 530 R23'], ['Track', '12.46 m'], ['Wheelbase', '28.5 m (nose to wing gear)'], ['Retraction', 'inwards'], ['Brakes', 'Carbon, with anti-skid']],
  parts: ['Shock strut', 'Bogie', 'Wheels and brakes', 'Side braces', 'Shock strut door']
});
const GMATS = c => ({ mL: c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC: c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT: c.m(0x17191b, { metal: 0, rough: 0.9 }), mH: c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 }), mB: c.m(0x4c535a, { metal: 0.6, rough: 0.5 }) });
(function () {
  const mats = GMATS(c), mD = c.m(NIGHT, paint());
  SIDES.forEach(side => {
    const zt = (MG.z - 0.2) * side, p = pivot(c.g, V(MG.x - 1, MG.top, zt), V(MG.x + 1, MG.top, zt), side);
    const M = mainLeg(c, mats, { p, x: MG.x, z: MG.z * side, xt: MG.x, zt, top: MG.top, braces: [V(MG.x - 2.3, MG.top + 0.1, (MG.z - 0.2) * side), V(MG.x + 0.1, MG.top + 0.05, (MG.z - 2.4) * side)] }, MG);
    c.add(rod(V(MG.x - 0.9, MG.top + 0.05, zt), V(MG.x + 0.9, MG.top + 0.05, zt), 0.16, 14), mats.mL, p.inner, 'Hinge axis');
    const dz = MG.z * side + 0.30 * side, dg = gridGeo([0, 1], [0, 1], (u, v) => [MG.x - 0.7 + 1.4 * u + 0.12 * v * (u < 0.5 ? 1 : -1), lerp(MG.top - 0.6, M.y - 0.35, v), dz + 0.10 * side * (1 - v)], { flip: side > 0 });   // Aussenseite in Bauchfarbe, Innenseite grau
    c.add(dg, mD, p.inner, 'Shock strut door'); c.add(dg, c.m(0xd9dcdf, { rough: 0.6, side: T.BackSide }), p.inner, 'Shock strut door');
    GEAR.main.push(p);
  });
})();
c = comp({
  id: 'rumpffahrwerk', name: 'Body gear', short: 'Body gear', cat: 'Landing gear', ata: '32-10', color: 0x8d949c, cast: true, recv: true, anchor: [GEARX.body, -4.8, 2.6],
  text: 'The two body gears stand behind the wing gears near the middle of the fuselage. Each has a bogie with three axles and six wheels; the front four are braked, the rear axle is unbraked and steers in the opposite direction in tight turns while taxiing (body wheel steering), so the tyres do not scrub over the concrete. To retract, the legs swing rearwards into the fuselage.',
  facts: [['Wheels', '12 (2 × 6)'], ['Track', '5.26 m'], ['Braked', '4 of 6 wheels per leg'], ['Steering', 'rear axle, depending on nose wheel angle'], ['Retraction', 'rearwards into the fuselage']],
  parts: ['Shock strut', 'Bogie', 'Steering actuator', 'Wheels and brakes']
});
(function () {
  const mats = GMATS(c);
  SIDES.forEach(side => {
    const zt = BG.z * side, p = pivot(c.g, V(BG.xt, BG.top, zt - 0.5), V(BG.xt, BG.top, zt + 0.5), side);
    mainLeg(c, mats, { p, x: BG.x, z: zt, xt: BG.xt, zt, top: BG.top, braces: [V(BG.xt - 2.4, BG.top + 0.1, zt)] }, BG);
    c.add(rod(V(BG.xt, BG.top + 0.04, zt - 0.6), V(BG.xt, BG.top + 0.04, zt + 0.6), 0.15, 14), mats.mL, p.inner, 'Hinge axis');
    GEAR.body.push(p);
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', short: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.nose, -4.6, 0.8],
  text: 'The two-wheel nose gear steers the aircraft on the ground: up to ±70° with the tiller, a few degrees with the pedals. It retracts forwards into the bay below the cockpit, so in an emergency the airflow pushes it into the lock. The pilots sit about 7.1 m above the ground, about 2.5 m ahead of the nose wheel. A camera in the fin and one under the fuselage show the wheels on the screen while taxiing.',
  facts: [['Wheels', '2'], ['Tyres', '1270 × 455 R22'], ['Steering', 'Tiller ±70°, pedals ±6°'], ['Retraction', 'forwards'], ['Taxi cameras', 'in the fin and under the fuselage']],
  parts: ['Shock strut', 'Steering actuator', 'Wheels', 'Flaps']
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
  c.add(merge(L), mL, p.inner, 'Shock strut with steering'); c.add(merge(CH), mC, p.inner, 'Piston rod'); c.add(merge(tires), mT, p.inner, 'Tyres'); c.add(merge(hubs), mH, p.inner, 'Rims');
  GEAR.nose = p;
  /* Knickstreben nach hinten: oben fest am Schacht, unten am Federbein; sie folgen dem Bein beim Einfahren */
  GEAR.nbrace = SIDES.map(e => {
    const me = c.add(new T.CylinderGeometry(0.05, 0.05, 1, 8).translate(0, 0.5, 0), mL, null, 'Drag strut');
    return { me, H: V(NG.xt + 2.0, NG.top + 0.12, 0.34 * e), Q: V(M.x + 0.02, M.y + 0.45, 0.12 * e) };
  });
  /* Schachtklappen unter dem Bug: die vorderen schliessen nach dem Ausfahren wieder, die hinteren bleiben am Boden offen */
  const dm = c.m(0xffffff, paint({ map: SKIN_N.tex })), dmI = c.m(0xb9c0c8, { metal: 0.2, rough: 0.6, side: T.BackSide }), XS = 7.0;   // aussen die Rumpfhaut selbst (gleiche Textur), innen grau
  const mk = (xa, xb) => SIDES.map(side => {
    const yh = yOfZ((xa + xb) / 2, NLG_BAY.hz, false), q = pivot(c.g, V(xa, yh, NLG_BAY.hz * side), V(xb, yh, NLG_BAY.hz * side), side);
    const dg = gridGeo(stepsBy(xa, xb, 0.2), range(0, 1, 4), (x, f) => fpt(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false), 0.004), { flip: side > 0, uv: (x, f) => noseUV(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)), nrm: (x, f) => fnrm(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)) });
    c.add(dg, dm, q.inner, 'Gear bay door'); c.add(dg, dmI, q.inner, 'Gear bay door, inside', { cast: false });
    return q;
  });
  GEAR.ndoors = mk(NLG_BAY.x0, XS); GEAR.ndoorsAft = mk(XS, NLG_BAY.x1);
})();
function poseGear(k) {
  const e = sstep(0, 1, 1 - k);                 // 0 = ausgefahren, 1 = eingefahren
  /* Flügelfahrwerk schwenkt nach innen in den Rumpfbauch. Das Lager sitzt im Modell höher und weiter aussen als am Flugzeug; darum
     wandert das Bein beim Einfahren nach unten und innen, sonst stünden die Räder über dem Flügel aus der Rumpfseite. */
  GEAR.main.forEach(p => setPivot(p, 1.52 * e * p.side, V(0, -0.78 * e, -0.95 * e * p.side)));
  GEAR.body.forEach(p => setPivot(p, 1.50 * e, V(0, -0.5 * e, -0.45 * e * p.side)));   // Rumpffahrwerk schwenkt nach hinten
  /* Eingefahren liegen die Hauptfahrwerke hinter geschlossenen Klappen: Das Modell hat dort die geschlossene Bauchverkleidung, also
     werden die Beine ausgeblendet. Ohne das ragten Räder durch Rumpfseite und Verkleidung, auch in den Lektions-Apps im Flug. */
  GEAR.main.concat(GEAR.body).forEach(p => { p.g.visible = e < 0.985; });
  setPivot(GEAR.nose, -1.70 * e);
  GEAR.nbrace.forEach(b => {
    const q = b.Q.clone().sub(GEAR.nose.A).applyQuaternion(GEAR.nose.g.quaternion).add(GEAR.nose.A), d = q.sub(b.H), l = d.length();
    b.me.position.copy(b.H); b.me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.me.scale.set(1, l, 1);
  });
  const d = k > 0.999 || k < 0.001 ? 0 : sstep(0, 0.15, Math.min(1 - k, k * 4));
  GEAR.ndoors.forEach(q => setPivot(q, -1.45 * d * q.side));
  GEAR.ndoorsAft.forEach(q => setPivot(q, -1.5 * sstep(0, 0.2, k) * q.side));
}
/* ====================== TRIEBWERKE ROLLS-ROYCE TRENT 900 ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 2,95 m (116 in), 24 hohle, gepfeilte Titanschaufeln, Nebenstromverhältnis rund 8,5:1.
   Die Teile werden in einem Grundmass gebaut und mit eMap auf die Trent-900-Gondel der Airbus-Zeichnung gebracht: radial × 0,83
   (Gondel 3,88 m Aussendurchmesser), bis zur Hinterkante der Fanhaube axial × 0,93 (6,1 m), dahinter gestreckt, so dass die Kerndüse
   8,2 m hinter der Lippe endet (Seitenansicht Bild 2-2-0, äusseres Triebwerk). Unterkante der inneren Gondel 1,1 m über Grund. */
const EG = { fan: 1.55, Rf: 1.76, NB: 24 };
/* Längen nach Airbus «Nacelle Dimensions – Trent 900» (AC A380, Bild 2-12-0): Nose Cowl 1,30 m unten und 1,63 m oben (der Einlauf ist
   schräg angeschnitten, die Oberlippe steht 0,33 m weiter vorn), Fan Cowl 2,18 m, Schubumkehrer 2,39 m, Kerndüse und Konus 2,19 m.
   Ab der Mitte der Lippe gemessen: Stoss Nose Cowl 1,465 m, Stoss Fan Cowl/Umkehrer 3,645 m, Ende der Gondel 6,035 m, Kerndüse rund 6,8 m,
   Spitze des Konus 8,22 m. */
const EKR = 0.83, EKX = 0.93, EX1 = 6.55, EX2 = 7.7, EX3 = 8.42, EXN = 6.80, EXP = 8.22, SCARF = 0.085;
const NAC_S1 = 1.465 / EKX, NAC_S2 = 3.645 / EKX;          // Stösse der Hauben im Grundmass
const eX = x => x <= EX1 ? EKX * x : x <= EX2 ? lerp(EKX * EX1, EXN, (x - EX1) / (EX2 - EX1)) : EXN + (EXP - EXN) * (x - EX2) / (EX3 - EX2);
const eXi = xl => xl <= EKX * EX1 ? xl / EKX : xl <= EXN ? EX1 + (EX2 - EX1) * (xl - EKX * EX1) / (EXN - EKX * EX1) : EX2 + (EX3 - EX2) * (xl - EXN) / (EXP - EXN);
/* schräger Einlauf: vor dem Fan wird die Gondel geschert, oben nach vorn, unten nach hinten */
function eMap(g) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = eX(a.getX(i)), y = a.getY(i) * EKR; a.setXYZ(i, x - SCARF * y * (1 - sstep(0, 1.42, x)), y, a.getZ(i) * EKR); } a.needsUpdate = true; g.computeVertexNormals(); return g; }
const ENG = [];
const eTr = (g, E) => { eMap(g); g.translate(E.x, E.y, E.z); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_R = pchip([[1.86, 0.0], [1.96, 0.10], [2.03, 0.42], [2.14, 1.0], [2.275, 2.0], [2.335, 2.9], [2.34, 3.5], [2.305, 4.3], [2.235, 5.0], [2.14, 5.6], [1.99, 6.05], [1.78, 6.55]].map(p => [p[1], p[0]]));
const nacProf = (a, b, d) => stepsBy(a, b, d || 0.12).map(x => [NAC_R(x), x]);
const LIP_X = 0.46;                                         // blanke, beheizte Einlauflippe reicht aussen so weit nach hinten
const NAC_OUT = nacProf(LIP_X, NAC_S2 - 0.012), NAC_SLV = nacProf(NAC_S2 + 0.012, 6.55);
const CORE_R = pchip([[2.45, 0.98], [2.9, 1.08], [3.6, 1.14], [5.0, 1.16], [6.2, 1.10], [6.9, 0.92], [7.7, 0.68]]);
c = comp({
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [ENGS[0].x + 2.2, ENGS[0].y + 1.0, ENGS[0].z + 1.6],
  text: 'The Trent 900 nacelle is about 3.9 m in diameter, as much as the fuselage of an A320. At the front the intake with its heated lip, then the fan cowls, which swing up for maintenance. Only the two inner engines have thrust reversers: a translating sleeve moves aft, exposes cascades, and blocker doors turn the bypass flow forwards at an angle. The outer engines hang so far outboard and so high that their reversed flow would throw up stones and dirt from the runway edge; it also saves weight.',
  facts: [['Outer diameter', 'approx. 3.9 m'], ['Nacelle length', 'approx. 6.1 m, 8.2 m to the core nozzle'], ['Fan diameter', '2.95 m (116 in)'], ['Thrust reverser', 'engines 2 and 3 only, translating sleeve with cascades'], ['Ground clearance', 'inner approx. 1.1 m, outer approx. 2.2 m']],
  parts: ['Intake', 'Fan cowls', 'Thrust reverser translating sleeve', 'Cascades', 'Core cowl', 'Core nozzle']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mNd = c.m(NIGHT, paint({ rough: 0.36, side: T.DoubleSide })), mIn = c.m(0x9aa2aa, { metal: 0.6, rough: 0.45 }), mLip = c.m(0xd4d7da, { metal: 0.9, rough: 0.2 }), mLin = c.m(0x24282d, { metal: 0.2, rough: 0.78 }), mSeam = c.m(0x04091f, { metal: 0.2, rough: 0.6, side: T.FrontSide }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCd = c.m(0x9299a1, { metal: 0.85, rough: 0.36, side: T.DoubleSide }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.75, S = 2.0, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  ENGS.forEach(D => {
    const side = D.z > 0 ? 1 : -1, E = { no: D.no, side, x: D.x, y: D.y, z: D.z, rev: D.no === 2 || D.no === 3, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), E), mLogo, null, 'Logo ATPLReady', { cast: false }));
    const inner = [[1.74, 6.55], [1.80, 5.4], [1.76, 2.6], [1.72, 1.4], [1.73, 0.7], [1.76, 0.28], [1.80, 0.07], [1.86, 0.0]];
    c.add(eTr(latheX(NAC_OUT), E), mN, null, 'Nose cowl and fan cowls');
    c.add(eTr(latheX([[1.745, 0.34], [1.76, 0.2], [1.78, 0.11], [1.805, 0.05], [1.83, 0.012], [1.86, 0.0], [1.895, 0.012], [1.93, 0.045], [1.96, 0.10], [1.99, 0.2], [2.012, 0.32]].concat(nacProf(0.38, LIP_X, 0.04))), E), mLip, null, 'Intake lip (heated)');
    c.add(eTr(latheX([[1.745, 0.34], [1.73, 0.7], [1.72, 1.15]]), E), mLin, null, 'Intake duct with acoustic liner');
    c.add(eTr(latheX([[1.72, 1.15], [1.72, 1.4], [1.76, 2.6]]), E), mIn, null, 'Fan case');
    c.add(eTr(latheX([[NAC_R(NAC_S1) + 0.004, NAC_S1 - 0.012], [NAC_R(NAC_S1) + 0.004, NAC_S1 + 0.012]]), E), mSeam, null, 'Nose cowl joint', { cast: false });
    /* Strake innen oben an der Gondel: sein Wirbel hält bei grossem Anstellwinkel die Strömung hinter dem Pylon am Flügel */
    { const PH = 0.72, x0 = 1.95, L = 1.7, zs = -side;
      const sg = gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const x = x0 + L * u, h = 0.42 * Math.pow(Math.sin(PI * Math.pow(u, 0.62)), 0.8), r = NAC_R(x) - 0.02 + v * h; return [x, r * Math.sin(PH), zs * r * Math.cos(PH)]; });
      c.add(eTr(sg, E), mNd, null, 'Nacelle strake'); }
    c.add(eTr(latheX([[1.76, 2.6], [1.80, 5.1]]), E), mIn, null, 'Bypass duct');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), E), mN, E.sleeve, E.rev ? 'Thrust reverser translating sleeve' : 'Fan cowl, aft part'); c.add(eTr(latheX([[1.74, 6.55], [1.80, 5.5], [1.84, NAC_S2 + 0.1], [NAC_R(NAC_S2) - 0.02, NAC_S2 + 0.03]]), E), mIn, E.sleeve, E.rev ? 'Thrust reverser, inside' : 'Bypass duct');
    if (E.rev) c.add(eTr(cyl(2.04, 2.04, 0.92, 'x', NAC_S2 + 0.52, 0, 0, 48, true), E), mCas, null, 'Cascades');
    const core = [];
    stepsBy(2.45, 7.7, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), E), mC, null, 'Core cowl'); 
    c.add(eTr(latheX([[0.70, 7.66], [0.68, 7.7], [0.66, 7.66]]), E), mCd, null, 'Core nozzle');
    E.setReverser = v => { E.sleeve.position.x = 0.95 * EKX * (E.rev ? v : 0); };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'Trent 900 engines', short: 'Trent 900', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [ENGS[1].x + 1.4, ENGS[1].y - 0.7, ENGS[1].z - 1.1],
  text: 'Most A380s fly with the Rolls-Royce Trent 900 (the other choice was the Engine Alliance GP7200). It is a three-shaft engine: the fan sits alone on the low-pressure shaft with 5 turbine stages, an 8-stage intermediate-pressure compressor and a 6-stage high-pressure compressor run on their own shafts with one turbine stage each. The high-pressure shaft turns in the opposite direction. This lets the engine manage with fewer stages and stay short and stiff. The fan has 24 hollow, swept titanium blades.',
  facts: [['Thrust', '70,000 to 76,500 lbf (311 to 340 kN) per engine'], ['Fan', '2.95 m (116 in), 24 hollow titanium blades'], ['Shafts', '3: low, intermediate and high pressure'], ['Compressor', '8 IP + 6 HP stages'], ['Turbine', '1 HP + 1 IP + 5 LP stages'], ['Bypass ratio', 'approx. 8.5:1'], ['Numbers', '1 and 2 left, 3 and 4 right (counted from outboard)']],
  parts: ['Fan and spinner', 'Guide vanes', 'Intermediate-pressure compressor', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});
(function () {
  const mFan = c.m(0x565c64, { metal: 0.8, rough: 0.36 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0x15171a, { metal: 0.2, rough: 0.42 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0xd2b48c, { metal: 0.1, rough: 0.6 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  /* Fanschaufel: breite, gepfeilte und verwundene Fläche */
  /* Die Vorderkante läuft von der Nabe erst nach vorn und zur Spitze hin deutlich nach hinten (Säbelform), die Schaufel lehnt sich in Drehrichtung */
  const bladeCh = u => lerp(0.60, 0.84, Math.sin(u * PI * 0.72));
  function bladeP(u, s, a0) {
    const r = lerp(0.56, EG.Rf - 0.01, u), tw = lerp(1.0, 0.40, u), sw = -0.07 * Math.sin(PI * Math.min(1, u * 1.25)) + 0.30 * u * u * u, lean = -0.16 * Math.sin(PI * u * 0.85) + 0.10 * u * u;   // negativer Winkel = Drehrichtung (von vorn gesehen gegen den Uhrzeiger)
    const th = a0 + lean + (s * Math.sin(tw)) / r;
    return [EG.fan + 0.06 + sw + s * Math.cos(tw), r * Math.cos(th), r * Math.sin(th)];
  }
  function blade(a0) {
    const us = range(0, 1, 14), vs = range(0, 1, 8);
    return gridGeo(us, vs, (u, v) => bladeP(u, (v - 0.5) * bladeCh(u), a0));
  }
  ENG.forEach(E => {
    const side = E.side, at = V(E.x, E.y, E.z);
    const fan = new T.Group(); fan.position.copy(at); fan.scale.set(EKX, EKR, EKR); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); hp.scale.set(EKX, EKR, EKR); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fan blades (24, titanium)');
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => bladeP(u, -bladeCh(u) / 2 + v * 0.04, a))); }
    c.add(merge(ED), mEdge, fan, 'Fan blade leading edges');
    const sp = latheX([[0.001, 0.62], [0.2, 0.78], [0.38, 1.0], [0.52, 1.3], [0.58, 1.62], [0.6, 1.95]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.7, 1.5, u), r = [[0.62, 0.001], [0.78, 0.2], [1.0, 0.38], [1.3, 0.52], [1.62, 0.58]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0xe9e1bf, { metal: 0, rough: 0.6 }), fan, 'Spinner spiral');
    /* Booster (3 Stufen) und ND-Turbine (6 Stufen) auf der Niederdruckwelle */
    const LP = [], HP = [];
    [2.55, 2.75, 2.95].forEach((x, i) => LP.push(cyl(0.88 - i * 0.04, 0.88 - i * 0.04, 0.07, 'x', x, 0, 0, 40), cyl(0.6, 0.6, 0.12, 'x', x, 0, 0, 24)));
    for (let i = 0; i < 6; i++) { const x = 5.95 + i * 0.22, r = 0.6 + i * 0.03; LP.push(cyl(r, r, 0.08, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.12, 0.12, 5.9, 'x', 4.35, 0, 0, 16));
    LP.forEach(g => g.translate(0, 0, 0));
    c.add(merge(LP.slice(0, 6)), mDisk, fan, 'Intermediate-pressure compressor (simplified)'); c.add(merge(LP.slice(6, 12)), mHot, fan, 'Low-pressure turbine'); c.add(LP[12], mShaft, fan, 'Low-pressure shaft');
    for (let i = 0; i < 11; i++) { const x = 3.2 + i * 0.13, r = lerp(0.66, 0.42, i / 10); HP.push(cyl(r, r, 0.06, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.42, 0.66, 1.5, 'x', 3.85, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'High-pressure compressor');
    c.add(merge([cyl(0.6, 0.6, 0.08, 'x', 5.45, 0, 0, 36), cyl(0.62, 0.62, 0.08, 'x', 5.65, 0, 0, 36), cyl(0.25, 0.25, 2.0, 'x', 4.6, 0, 0, 16)]), mHot, hp, 'High- and intermediate-pressure turbine');
    c.add(eTr(lathe([[0.48, 4.75], [0.62, 4.85], [0.66, 5.1], [0.58, 5.3], [0.5, 5.3], [0.46, 5.1], [0.48, 4.75]].map(p => [p[0], p[1]]), 36, 'x'), E), mCmc, null, 'Annular combustor');
    c.add(eTr(latheX([[0.62, 7.25], [0.56, 7.7], [0.36, 8.12], [0.13, 8.36], [0.001, 8.42]]), E), mPlug, null, 'Exhaust cone');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.22, 0.68, 0.025, 2.45, 1.36 * Math.cos(a), 1.36 * Math.sin(a), { rx: a }); })), E), mDisk, null, 'Outlet guide vanes (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [ENGS[1].x + 4.6, ENGS[1].y + 2.0, ENGS[1].z + 0.4],
  text: 'Each of the four pylons carries an engine of about 6.3 t under the wing and transfers thrust, weight and gyroscopic loads into the wing box. Fuel, hydraulic and bleed air lines and cables run through it. The inner engines hang low and far forward, the outer ones higher, because the wing is already higher there due to the dihedral.',
  facts: [['Number', '4'], ['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, bleed air, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase und unter dem Flügel nach hinten; unten folgt er der Kernverkleidung. */
  const nacR = xl => EKR * NAC_R(clamp(eXi(xl), 0, 6.55)), coreR = xl => EKR * CORE_R(clamp(eXi(xl), 2.45, 7.7));
  const m = c.m(0xe6e9ec, paint()), G = [];
  ENGS.filter(D => D.z > 0).forEach(D => {
    const s = D.z, XE = D.x, YE = D.y, xLE = W.le(s), fW = x => clamp((x - xLE) / W.ch(s), 0, 1), yTop = foilPt(W, s, 0.07, 1)[1] + 0.03;
    const X0 = XE + 1.3, X1 = Math.min(XE + 9.6, W.te(s) - 0.4), xN = EKX * EX1 - 0.05, xC = eX(7.6);
    const yLow = x => x < XE + xN ? YE + nacR(x - XE) - 0.25 : x < XE + xC ? YE + coreR(x - XE) - 0.05 : lerp(YE + coreR(xC) - 0.05, foilPt(W, s, fW(X1), -1)[1] + 0.02, sstep(XE + xC, X1, x));
    const yUp = x => x < xLE + 0.55 ? lerp(YE + nacR(x - XE) + 0.05, yTop, sstep(XE + 2.6, xLE + 0.55, x)) : foilPt(W, s, fW(x), -1)[1] + 0.2;
    const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.54, xLE + 0.56])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.30 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.03 }; });
    const g = loft(secs, 3.2, 20); G.push(g.clone().translate(0, 0, s), g.clone().translate(0, 0, -s));
  });
  c.add(merge(G), m, null, 'Pylon');
})();
/* ====================== ANTENNEN, ENTLADER, DRAINMASTEN ====================== */
/* Lage nach Airbus «Antennas and Probes – Location» (AC A380, Bild 2-11-0), aus der Seitenansicht abgegriffen (8,7 Pixel je Meter bei
   110 dpi, also auf rund ±0,3 m): oben GPS 1/2, TCAS 1/2, VHF 1, SATCOM, ADF 1/2, VHF 3 und ELT; unten TCAS 1/2, DME 1/2, Marker, VHF 2
   und die Radarhöhenmesser hinter der Bauchverkleidung. HF sitzt in der Vorderkante der Seitenflosse, VOR in ihrer Spitze, Localizer und
   Gleitweg hinter dem Radom: von aussen sieht man davon nichts. */
c = comp({
  id: 'antennen', name: 'Antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '23/34', color: 0x7ee0c2, cast: true, anchor: [15.4, 4.75, 0.1],
  text: 'The antennas sit along the top and bottom of the fuselage. Blade antennas serve the three VHF radios: VHF 1 and VHF 3 on top, VHF 2 below, so that at least one always has a clear view of the ground station. The flat SATCOM antenna on top points at the satellites; GPS antennas need a clear view upwards too. TCAS has one directional antenna on top and one below. DME, marker and radio altimeter antennas look down and therefore sit on the belly. The HF antenna is built into the leading edge of the fin, the VOR antenna into its tip; localizer and glide slope antennas sit behind the radome.',
  facts: [['VHF', '3 blade antennas: 2 on top, 1 below'], ['HF', 'in the fin leading edge'], ['SATCOM', 'flat antenna on top of the fuselage'], ['GPS', '2 antennas on top'], ['TCAS', 'top and bottom, 2 each'], ['Radio altimeters', '3, antennas under the aft fuselage'], ['VOR / LOC / glide slope', 'fin tip / behind the radome']],
  parts: ['VHF blade antennas', 'SATCOM antenna', 'GPS and TCAS antennas', 'ADF antennas', 'DME and marker antennas', 'Radio altimeter antennas', 'ELT antenna', 'Drain masts']
});
(function () {
  const mW = c.m(0xf1f2f3, paint({ side: T.DoubleSide })), mG = c.m(0xb9bfc5, { metal: 0.3, rough: 0.5 }), mD = c.m(NIGHT, paint({ side: T.DoubleSide }));
  const yTop = x => FT(x), yBot = x => FB(x);
  /* Schwertantenne: gepfeiltes, dünnes Blatt; up = +1 auf dem Rücken, -1 am Bauch */
  const blade = (x, up, h, ch) => {
    const secs = range(0, 1, 10).map(u => { const k = Math.pow(Math.sin(PI * Math.min(1, 0.04 + u * 0.96) * 0.5 + (u > 0.5 ? (u - 0.5) * PI : 0) * 0), 0.6) * (1 - 0.82 * Math.pow(Math.max(0, u - 0.25) / 0.75, 1.6));
      const xx = x + ch * (u - 0.3), base = (up > 0 ? yTop(xx) : yBot(xx)) - up * 0.02, tip = base + up * (0.02 + h * clamp(k, 0.02, 1));
      return { x: xx, y0: Math.min(base, tip), y1: Math.max(base, tip), w: 0.008 + 0.022 * Math.sin(PI * clamp(u, 0.02, 0.98)) }; });
    return loft(secs, 2.2, 10);
  };
  const puck = (x, up, r, h, z) => { const zz = z || 0, y = up > 0 ? yOfZ(x, zz, true) : yOfZ(x, zz, false); return cyl(r * 0.8, r, h, 'y', x, y + up * (h / 2 - 0.01), zz, 20); };
  const plate = (x, up, l, w, h) => rbox(l, h, w, h * 0.45, x, (up > 0 ? yTop(x) : yBot(x)) + up * (h / 2 - 0.012), 0);
  const hump = (x, l, w, h) => loft(range(0, 1, 14).map(u => { const k = Math.pow(Math.sin(PI * clamp(u, 0.01, 0.99)), 0.55), xx = x + l * (u - 0.5); return { x: xx, y0: yTop(xx) - 0.03, y1: yTop(xx) + h * k, w: 0.02 + w * k }; }), 2.6, 16);
  c.add(merge([blade(15.4, 1, 0.40, 0.50), blade(31.3, 1, 0.40, 0.50)]), mW, null, 'VHF blade antennas'); c.add(blade(16.6, -1, 0.40, 0.50), mD, null, 'VHF blade antennas');
  c.add(hump(17.9, 1.9, 0.42, 0.16), mW, null, 'SATCOM antenna');
  c.add(merge([puck(8.5, 1, 0.07, 0.035), puck(9.1, 1, 0.07, 0.035), plate(11.4, 1, 0.34, 0.20, 0.035), plate(13.2, 1, 0.34, 0.20, 0.035)]), mG, null, 'GPS and TCAS antennas'); c.add(merge([plate(9.2, -1, 0.34, 0.20, 0.035), plate(11.4, -1, 0.34, 0.20, 0.035)]), mD, null, 'GPS and TCAS antennas');
  c.add(merge([plate(28.8, 1, 0.62, 0.30, 0.04), plate(30.2, 1, 0.62, 0.30, 0.04)]), mW, null, 'ADF antennas');
  c.add(merge([blade(10.1, -1, 0.13, 0.22), blade(12.5, -1, 0.13, 0.22), plate(15.9, -1, 0.5, 0.16, 0.03)]), mD, null, 'DME and marker antennas');
  c.add(merge([48.3, 48.8, 49.6, 50.1, 50.9, 51.4].map(x => plate(x, -1, 0.26, 0.20, 0.022))), mG, null, 'Radio altimeter antennas');
  c.add(blade(52.8, 1, 0.16, 0.24), mD, null, 'ELT antenna');
  c.add(merge([blade(14.6, -1, 0.24, 0.30), blade(55.4, -1, 0.24, 0.30)]), mD, null, 'Drain masts');
})();
/* Statische Entlader: dünne Stäbe an den Hinterkanten von Querrudern, Flügelspitzen, Höhen- und Seitenruder. Sie geben die elektrische
   Aufladung des Flugzeugs still an die Luft ab, damit der Funk nicht gestört wird. Sie hängen an den Rudern und schlagen mit aus. */
(function () {
  const wick = p => rod(V(p[0] - 0.03, p[1], p[2]), V(p[0] + 0.24, p[1] - 0.012, p[2]), 0.006, 5, 0.003);
  const mk = cc => cc.m(0x23272c, { metal: 0.3, rough: 0.6 });
  { const cc = byId.querruder, m = mk(cc);
    AIL_S.forEach((r, i) => SIDES.forEach((side, k) => { const ss = stepsBy(r[0] + 0.5, r[1] - 0.4, 1.3), g = merge(ss.map(s => wick(foilPt(W, s, 1, 0)))); cc.add(sideGeo(g, side), m, ANIM.ail[i * 2 + k].inner, 'Static dischargers', { cast: false }); })); }
  { const cc = byId.fluegelspitze, m = mk(cc), y0 = W.yr(TIP), g = merge([[52.05, y0 + 0.30, TIP], [51.2, y0 + 1.2, TIP], [51.72, y0 - 0.25, TIP], [51.25, y0 - 1.03, TIP]].map(wick));
    SIDES.forEach(side => cc.add(sideGeo(g, side), m, null, 'Static dischargers', { cast: false })); }
  { const cc = byId.hoehenruder, m = mk(cc);
    [[2.4, 3.5, 4.6], [6.5, 8.2, 9.9, 11.6, 13.3, 14.3]].forEach((ss, i) => SIDES.forEach((side, k) => cc.add(sideGeo(merge(ss.map(s => wick(foilPt(HT, s, 1, 0)))), side), m, ANIM.elev[i * 2 + k].inner, 'Static dischargers', { cast: false }))); }
  { const cc = byId.seitenruder, m = mk(cc);
    [[1.6, 3.4, 5.2, 6.8], [8.2, 10.0, 11.8, 13.4]].forEach((hs, i) => cc.add(merge(hs.map(h => wick(foilPt(VT, h, 1, 0)))), m, ANIM.rud[i].inner, 'Static dischargers', { cast: false })); }
})();
/* ====================== COCKPIT, KABINE, FRACHT ====================== */
/* Auge des Piloten: Cockpitfenster nach der Airbus-Seitenansicht (Scheibenunterkante 6,85 m über Grund), Augpunkt rund 7,15 m über Grund
   (Bodenfreiheit CP1 7,13 m), 1,2 m hinter der Unterkante der Frontscheibe. Das Cockpit liegt zwischen Haupt- und Oberdeck.
   Die Einbauten werden in einem örtlichen System gebaut (Auge bei 2,30 / 0,78) und als Ganzes um DX, DY an den richtigen Ort geschoben;
   Rumpfabfragen (halfW, FT, fpt, tOf) rechnen dafür in der Cockpit-Gruppe um. */
const CK = { DX: 0.75, DY: -0.03, panelX: 1.46 + 0.75, eyeX: 3.05, eyeY: 0.75, eyeZ: 0.53, bulk: 4.30 + 0.75, fl: -0.48 - 0.03 };
const _halfW = halfW, _FT = FT, _fpt = fpt, _tOf = tOf;
/* Anzeigen: einfache Canvas-Bilder im Stil des 777X-Cockpits (PFD, ND, EICAS, Mitte unten Multifunktion) */
function duTex(kind) {
  const N = 256, cv = document.createElement('canvas'); cv.width = N * 2; cv.height = Math.round(N * 0.72) * 2; const q = cv.getContext('2d'), H = cv.height / 2; q.scale(2, 2);
  q.fillStyle = '#05070a'; q.fillRect(0, 0, N, H);
  if (kind === 'pfd') {
    q.fillStyle = '#2b6fd6'; q.fillRect(70, 20, 116, 66); q.fillStyle = '#8a5a2b'; q.fillRect(70, 86, 116, 66);
    q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(70, 86); q.lineTo(186, 86); q.stroke();
    q.strokeStyle = '#ffd400'; q.lineWidth = 4; q.beginPath(); q.moveTo(100, 88); q.lineTo(120, 88); q.moveTo(136, 88); q.lineTo(156, 88); q.stroke();
    q.fillStyle = '#3a3f46'; q.fillRect(14, 20, 44, 132); q.fillRect(198, 20, 44, 132);
    q.fillStyle = '#fff'; q.font = '600 15px monospace'; q.fillText('300', 18, 92); q.fillText('3500', 200, 92); q.fillStyle = '#36e05a'; q.fillText('SPEED  ALT CRZ  NAV', 70, 14);
  } else if (kind === 'nd') {
    q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.beginPath(); q.arc(N / 2, H - 10, 140, PI * 1.15, PI * 1.85); q.stroke();
    q.strokeStyle = '#d34cd3'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(N / 2, H - 14); q.lineTo(N / 2 + 20, 70); q.lineTo(N / 2 - 30, 20); q.stroke();
    q.fillStyle = '#36e05a'; for (let i = 0; i < 14; i++) { q.globalAlpha = 0.5; q.beginPath(); q.arc(60 + (i * 37) % 140, 40 + (i * 23) % 70, 6 + i % 3 * 3, 0, TAU); q.fill(); } q.globalAlpha = 1;
    q.fillStyle = '#fff'; q.beginPath(); q.moveTo(N / 2, H - 22); q.lineTo(N / 2 - 8, H - 6); q.lineTo(N / 2 + 8, H - 6); q.fill();
  } else if (kind === 'eicas') {
    [[60, 'N1'], [150, 'N1']].forEach(p => { q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(p[0], 50, 32, PI * 0.8, PI * 2.2); q.stroke(); q.strokeStyle = '#36e05a'; q.beginPath(); q.moveTo(p[0], 50); q.lineTo(p[0] + 25, 32); q.stroke(); q.fillStyle = '#fff'; q.font = '600 13px monospace'; q.fillText('92.4', p[0] - 14, 98); });
    q.fillStyle = '#5bd2ff'; q.font = '600 12px monospace'; ['SEAT BELTS', 'APU AVAIL', 'FOB 182.4'].forEach((t, i) => q.fillText(t, 20, 128 + i * 15));
  } else {
    q.fillStyle = '#0d1a2a'; q.fillRect(8, 8, N - 16, H - 16); q.strokeStyle = '#5bd2ff'; q.strokeRect(8, 8, N - 16, H - 16);
    q.fillStyle = '#fff'; q.font = '600 13px monospace'; ['ACTIVE/F-PLN', 'LSZH  VEBIT3S', 'VEBIT  FL380', 'OMDB  M.85'].forEach((t, i) => q.fillText(t, 18, 32 + i * 22));
  }
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
}
c = comp({
  id: 'cockpit', name: 'Cockpit', short: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x8dc8ff, clip: true, anchor: [6.2, 3.3, 1.2],
  text: 'The A380 cockpit lies between the main and upper decks, about 7 m above the ground. The pilots fly with sidesticks on the side consoles; in front of each a table with keyboard folds out. Eight identical screens show flight and navigation data, engines and systems; two multifunction displays and keyboards on the centre pedestal replace the old FMS control units, and two onboard information terminals (OIT) on the outside show charts and manuals. The cockpit is so similar to those of the A320 to A350 that pilots can switch with short conversion training (cross crew qualification).',
  facts: [['Crew', '2 pilots, plus seats for observers'], ['Displays', '8 large LCDs plus 2 MFD and 2 OIT'], ['Controls', 'Sidestick, Fly-by-Wire'], ['Eye reference point', 'about 7.1 m above ground'], ['Rest area', 'Crew-Rest hinter dem Cockpit']],
  parts: ['Main instrument panel', 'Glareshield with FCU', 'Centre pedestal with thrust levers', 'Overhead panel', 'Pilot seats', 'Sidesticks and fold-out tables']
});
(function () {
  const mDark = c.m(0x30353b, { metal: 0.2, rough: 0.7 }), mPanel = c.m(0x4a5057, { metal: 0.2, rough: 0.65 }), mGrey = c.m(0x7b838b, { metal: 0.3, rough: 0.5 }), mSeat = c.m(0x3a4048, { metal: 0, rough: 0.85 }), mFleece = c.m(0x9a9488, { metal: 0, rough: 0.95 }), mFloor = c.m(0x3b3f44, { rough: 0.9 }), mWall = c.m(0xb9b4a8, { rough: 0.85 });
  const DX = CK.DX, DY = CK.DY, G = new T.Group(); G.position.set(DX, DY, 0); c.g.add(G);
  const halfW = (x, y, i) => _halfW(x + DX, y + DY, i), FT = x => _FT(x + DX) - DY, tOf = (x, y, sd) => _tOf(x + DX, y + DY, sd);
  const fpt = (x, t, o) => { const p = _fpt(x + DX, t, o); return [p[0] - DX, p[1] - DY, p[2]]; };
  const y0 = CK.fl - DY, X = CK.panelX - DX, E = CK.eyeX - DX, BK = CK.bulk - DX;
  c.add(gridGeo(stepsBy(1.15, BK, 0.15), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), mFloor, G, 'Cockpit floor');
  /* Blendschutz: Haube von der Scheibenunterkante bis über die Instrumente, folgt der Rumpfwand */
  const GX0 = 1.24, gy = x => lerp(0.505, 0.535, (x - GX0) / (X + 0.24 - GX0)), mHood = c.m(0x1b1e22, { metal: 0, rough: 0.95 });
  const P = [gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x), u * Math.min(1.5, halfW(x, gy(x), 0.05))], { flip: true })];
  P.push(gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x) - 0.05, u * Math.min(1.5, halfW(x, gy(x), 0.05))]));
  P.push(gridGeo(range(-1, 1, 16), [0, 1], (u, v) => [X + 0.24, gy(X + 0.24) - 0.05 * v, u * Math.min(1.5, halfW(X + 0.24, gy(X + 0.24), 0.05))]));
  /* Dunkle Verkleidung von der Haube bis knapp über die Scheibenunterkante: wie im Original liegt unter den Scheiben kein helles Wandstück.
     Stützpunkte = Unterkante der Scheiben aus CW_PTS (Frontscheibe, dann Schiebefenster) plus 4 cm, örtlich (x - DX, y - DY).
     fpt(…, -0.03) liegt 3 cm innerhalb der Haut (negativer Abstand zeigt nach innen). */
  const coamY = pchip([[1.10, 0.53], [1.65, 0.57], [1.80, 0.64], [1.95, 0.50], [2.25, 0.35], [2.62, 0.34]]);
  SIDES.forEach(e => P.push(gridGeo(stepsBy(1.12, 2.62, 0.05), range(0, 1, 6), (x, v) => {
    const ya = gy(Math.max(GX0, x)) - 0.06, yb = Math.max(ya, Math.min(coamY(x), FT(x) - 0.003)), q = fpt(x, tOf(x, lerp(ya, yb, v), e), -0.03); return q;
  }, { flip: e > 0 })));
  c.add(merge(P), mHood, G, 'Glareshield');
  /* Hauptinstrumententafel, leicht nach vorn geneigt */
  const PY0 = y0 + 0.28, PY1 = 0.49, px = y => X + 0.20 - (y - 0.12) * 0.10;
  c.add(gridGeo(range(-1, 1, 2), range(PY0, PY1, 8), (u, y) => [px(y), y, u * halfW(px(y), y, 0.04)]), mPanel, G, 'Main instrument panel');
  c.add(box(0.07, 0.085, 0.86, X + 0.235, 0.415, 0), mDark, G, 'Flight Control Unit (FCU)');
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 104; const q = cv.getContext('2d');
    q.fillStyle = '#3b4047'; q.fillRect(0, 0, 1024, 104); q.strokeStyle = '#20242a'; q.lineWidth = 3; q.strokeRect(2, 2, 1020, 100);
    [['SPD', '300', 150], ['HDG', '274', 400], ['ALT', '38000', 640], ['V/S', '-----', 850]].forEach(k => {
      q.fillStyle = '#0a0c0e'; q.fillRect(k[2] - 62, 12, 124, 34); q.fillStyle = '#ffb347'; q.font = '700 27px monospace'; q.textAlign = 'center'; q.fillText(k[1], k[2], 39);
      q.fillStyle = '#cfd5dc'; q.font = '600 13px sans-serif'; q.fillText(k[0], k[2] - 84, 34);
      q.fillStyle = '#15181c'; q.beginPath(); q.arc(k[2], 74, 17, 0, TAU); q.fill(); q.strokeStyle = '#8b939c'; q.lineWidth = 2; q.stroke(); });
    [40, 250, 300, 495, 690, 890, 940, 985].forEach((x, i) => { q.fillStyle = '#23272d'; q.fillRect(x - 17, 58, 34, 30); q.strokeStyle = '#8b939c'; q.lineWidth = 1.5; q.strokeRect(x - 17, 58, 34, 30); q.fillStyle = i % 3 === 0 ? '#36e05a' : '#4a5057'; q.fillRect(x - 11, 62, 22, 4); });
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 8; const m = c.m(0xffffff, { map: tx, glow: 0xffffff, gi: 0.55, rough: 0.5, side: T.FrontSide }); m.emissiveMap = tx; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.84, 0.082); g.rotateY(PI / 2); g.translate(X + 0.2715, 0.415, 0); c.add(g, m, G, 'Flight Control Unit (FCU)'); }
  /* Die äusseren Bordrechner-Bildschirme (OIT) sind kleiner und sitzen so weit aussen, wie die schmale Nase es erlaubt */
  const DUY = 0.145, OY = DUY - 0.03, OZ = halfW(px(OY + 0.10), OY + 0.10, 0.03) - 0.12;
  const kinds = [['mfd', OZ], ['pfd', 0.79], ['nd', 0.395], ['eicas', 0], ['nd', -0.395], ['pfd', -0.79], ['mfd', -OZ]];
  kinds.forEach((k, i) => {
    const m = c.m(0xffffff, { map: duTex(k[0]), glow: 0xffffff, gi: 0.95, rough: 0.3, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const oit = k[0] === 'mfd', yy = oit ? OY : DUY, g = oit ? new T.PlaneGeometry(0.24, 0.18) : new T.PlaneGeometry(0.36, 0.27); g.rotateY(PI / 2); g.rotateZ(0.10); g.translate(px(yy) + 0.006, yy, k[1]);
    c.add(g, m, G, 'Display ' + ['OIT left', 'PFD left', 'ND left', 'EWD and SD', 'ND right', 'PFD right', 'OIT right'][i]);
  });
  /* Mittelkonsole mit unterer Anzeige, CDU, Schubhebeln, Klappen- und Bremsklappenhebel */
  const cs = [box(1.05, 0.50, 0.50, X + 0.74, y0 + 0.25, 0), box(0.30, 0.34, 0.50, X + 0.36, y0 + 0.36, 0, { rz: 0.5 })];
  c.add(merge(cs), mPanel, G, 'Centre pedestal');
  { const m = c.m(0xffffff, { map: duTex('mfd'), glow: 0xffffff, gi: 0.85, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.34, 0.25); g.rotateY(PI / 2); g.rotateZ(1.07); g.translate(X + 0.40, y0 + 0.495, 0); c.add(g, m, G, 'Lower multifunction display');
    SIDES.forEach(s => { const g2 = new T.PlaneGeometry(0.13, 0.17); g2.rotateX(-PI / 2); g2.rotateY(PI / 2); g2.translate(X + 0.66, y0 + 0.503, 0.14 * s); c.add(g2, m, G, 'Keyboard and cursor control unit (KCCU)'); }); }
  const lev = [];
  SIDES.forEach(s => lev.push(rod(V(X + 0.92, y0 + 0.5, 0.05 * s), V(X + 0.86, y0 + 0.68, 0.05 * s), 0.016, 6), rbox(0.05, 0.05, 0.075, 0.02, X + 0.855, y0 + 0.70, 0.05 * s)));
  lev.push(rod(V(X + 1.02, y0 + 0.5, 0.19), V(X + 1.0, y0 + 0.62, 0.19), 0.012, 6), rbox(0.04, 0.03, 0.07, 0.012, X + 1.0, y0 + 0.63, 0.19), rod(V(X + 0.9, y0 + 0.5, -0.19), V(X + 0.87, y0 + 0.62, -0.19), 0.012, 6), rbox(0.04, 0.03, 0.05, 0.012, X + 0.87, y0 + 0.63, -0.19));
  c.add(merge(lev), mGrey, G, 'Thrust levers, flap lever, speed brake lever');
  /* Decke des Cockpits: darüber liegen Crew-Rest und Oberdeck, nicht die Rumpfhaut */
  const CKC = 1.62 - DY, cyl2 = x => Math.min(FT(x) - 0.06, CKC);
  c.add(gridGeo(stepsBy(E - 0.6, BK, 0.15), range(-1, 1, 12), (x, u) => [x, cyl2(x), u * halfW(x, cyl2(x), 0.06)], { flip: true }), c.m(0x6c727a, { rough: 0.85, side: T.DoubleSide }), G, 'Cockpit ceiling');
  /* Überkopfpaneel unter der Decke: beginnt wie im Original gleich über der Frontscheibe */
  const oy = x => cyl2(x) - 0.14, OW = x => Math.min(0.42, halfW(x, oy(x), 0.08));
  c.add(gridGeo(stepsBy(E - 0.62, E + 0.82, 0.08), [-1, 1], (x, u) => [x, oy(x), u * OW(x)]), mPanel, G, 'Overhead panel');
  /* Seitenkonsolen mit Tiller */
  const YS = y0 + 0.58, sc = [], cxs = stepsBy(X + 0.26, BK - 0.05, 0.12), cz = (x, k) => Math.max(0.3, halfW(x, YS, 0.03) - 0.46 * k);
  SIDES.forEach(s => {
    sc.push(gridGeo(cxs, [0, 1], (x, k) => [x, YS, cz(x, k) * s], { flip: s > 0 }), gridGeo(cxs, [0, 1], (x, k) => [x, lerp(YS, y0, k), cz(x, 1) * s], { flip: s > 0 }));
    sc.push(cyl(0.05, 0.05, 0.06, 'y', E - 0.42, YS + 0.04, (halfW(E - 0.42, YS, 0.04) - 0.16) * s, 14));
  });
  c.add(merge(sc), mPanel, G, 'Side consoles with nose wheel steering (tiller)');
  /* Sitze: Piloten vorn, zwei Beobachter dahinter */
  const S2 = [], S3 = [], Y = [];
  const seat = (x, z, sc2) => { S2.push(rbox(0.50, 0.12, 0.50, 0.05, x, y0 + 0.48, z), rbox(0.13, 0.66, 0.48, 0.05, x + 0.27, y0 + 0.86, z, { rz: -0.14 }), rbox(0.11, 0.20, 0.28, 0.05, x + 0.335, y0 + 1.30, z, { rz: -0.14 }), cyl(0.10, 0.16, 0.40, 'y', x + 0.02, y0 + 0.21, z, 12));
    S2.push(rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z + 0.27), rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z - 0.27));
    S3.push(rbox(0.44, 0.03, 0.42, 0.015, x - 0.01, y0 + 0.55, z), rbox(0.03, 0.5, 0.40, 0.015, x + 0.205, y0 + 0.88, z, { rz: -0.14 })); };
  SIDES.forEach(side => {
    const z = CK.eyeZ * side;
    seat(E + 0.14, z); seat(E + 1.08, 0.36 * side);
    /* Sidestick an der Seitenkonsole aussen und Klapptisch mit Tastatur vor dem Piloten */
    const sz = (Math.min(halfW(E - 0.30, YS, 0.04), halfW(E - 0.34, YS + 0.32, 0.04)) - 0.17) * side;
    Y.push(cyl(0.035, 0.05, 0.05, 'y', E - 0.30, YS + 0.025, sz, 12), rod(V(E - 0.30, YS + 0.04, sz), V(E - 0.33, YS + 0.20, sz), 0.022, 8), rbox(0.07, 0.12, 0.05, 0.02, E - 0.335, YS + 0.24, sz));
    Y.push(box(0.36, 0.02, 0.52, X + 0.58, y0 + 0.74, z), box(0.15, 0.012, 0.40, X + 0.56, y0 + 0.755, z));
    /* Seitenruderpedale */
    [-0.16, 0.16].forEach(d => Y.push(box(0.03, 0.14, 0.10, X + 0.02, y0 + 0.17, z + d, { rz: 0.5 })));
  });
  c.add(merge(S2), mSeat, G, 'Pilot seats'); c.add(merge(S3), mFleece, G, 'Seat cover'); c.add(merge(Y), mDark, G, 'Sidesticks, tables and pedals');
  /* Trennwand mit Cockpittür */
  c.add(gridGeo(range(-1, 1, 30), range(0, 1, 16), (u, v) => { const y = lerp(y0, FT(BK) - 0.06, v); return [BK, y, u * halfW(BK, y, 0.06)]; }), mWall, G, 'Partition');
  c.add(box(0.03, 1.9, 0.62, BK - 0.02, y0 + 0.96, 0), c.m(0x8d8a82, { rough: 0.8 }), G, 'Cockpit door');
})();

c = comp({
  id: 'kabine', name: 'Cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4f8fd8, clip: true, anchor: [40, 0.3, 1.8],
  text: 'The A380 has two passenger decks along its whole length. The main deck is 6.54 m wide with 10 seats abreast in economy (3-4-3), the upper deck is 5.80 m wide, with 8 seats (2-4-2) or business class. At the front a wide straight staircase links the decks, at the rear a spiral staircase. Airbus counts about 555 seats in three classes; most airlines fit fewer, with suites, bars and showers instead. The A380 is certified for up to 853 passengers.',
  facts: [['Seats', 'about 555 in three classes (Airbus), max. 853'], ['Economy', 'Main deck 10 (3-4-3), upper deck 8 (2-4-2)'], ['Cabin width', 'Main deck 6.54 m, upper deck 5.80 m'], ['Stairs', 'straight at the front, spiral staircase at the rear'], ['In the model', '']],
  parts: ['First Class', 'Business class on the upper deck', 'Economy seats', 'Forward staircase', 'Aft spiral staircase', 'Upper deck', 'Overhead bins', 'Galleys and toilets', 'Cabin floors']
});
(function () {
  const y0 = FLOOR, F = [], ECO = [], BUS = [], BIN = [], GAL = [], STR = [];
  F.push(gridGeo(stepsBy(2.9, 56.4, 0.5), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), gridGeo(stepsBy(2.9, 56.4, 0.5), [-1, 1], (x, u) => [x, y0 - 0.05, u * halfW(x, y0, 0.05)]));
  let nb = 0, ne = 0, nf = 0;
  const suite = (x, z, w, y) => { BUS.push(rbox(0.95, 0.12, w, 0.04, x, y + 0.48, z), rbox(0.16, 0.7, w, 0.04, x + 0.42, y + 0.86, z), box(1.05, 1.05, 0.05, x - 0.05, y + 0.52, z + (z > 0 ? -1 : 1) * (w / 2 + 0.03))); };
  /* First Class 1-2-1 im Hauptdeck vorn, hinter der Treppe; Suiten mit Wänden */
  for (let x = 11.0; x < 15.6; x += 1.55) [2.45, 0.5, -0.5, -2.45].forEach(z => { if (halfW(x, y0 + 0.6) < Math.abs(z) + 0.55) return; suite(x, z, 0.70, y0); nf++; });
  for (let x = 18.0; x < 21.2; x += 1.55) [2.45, 0.5, -0.5, -2.45].forEach(z => { suite(x, z, 0.70, y0); nf++; });
  /* Economy 3-4-3 im Hauptdeck */
  const EZ = [2.72, 2.25, 1.78, 0.75, 0.26, -0.26, -0.75, -1.78, -2.25, -2.72], EZU = [2.05, 1.58, 0.75, 0.26, -0.26, -0.75, -1.58, -2.05];
  const HEAD = [], LEGS = [];
  const seat = (x, z, y) => { ECO.push(rbox(0.46, 0.11, 0.44, 0.04, x, y + 0.44, z), rbox(0.09, 0.70, 0.44, 0.035, x + 0.25, y + 0.82, z, { rz: -0.12 })); HEAD.push(rbox(0.07, 0.17, 0.30, 0.025, x + 0.275, y + 1.08, z, { rz: -0.12 })); LEGS.push(box(0.4, 0.3, 0.04, x, y + 0.2, z)); };
  const eco = (xa, xb, y, ZZ) => { for (let x = xa; x < xb; x += 0.81) ZZ.forEach(z => { if (halfW(x, y + 0.9) < Math.abs(z) + 0.32 || halfW(x, y + 0.2) < Math.abs(z) + 0.2) return; seat(x, z, y); ne++; }); };
  eco(22.4, 31.7, y0, EZ); eco(34.1, 43.9, y0, EZ); eco(46.2, 50.6, y0, EZ);
  /* Vordere Treppe: gerade, in der Mitte hinter Tür 1; hintere Wendeltreppe vor Tür 5 */
  const NS = 16, SX0 = 7.4, SX1 = 10.4;
  for (let i = 0; i < NS; i++) { const x = lerp(SX0, SX1, i / NS), y = lerp(y0, UFLOOR, (i + 1) / NS); STR.push(box((SX1 - SX0) / NS + 0.01, 0.05, 1.3, x + (SX1 - SX0) / NS / 2, y - 0.025, 0)); }
  SIDES.forEach(e => STR.push(rod(V(SX0, y0 + 0.95, 0.68 * e), V(SX1, UFLOOR + 0.95, 0.68 * e), 0.025, 6)));
  const SPX = 52.0, SPZ = 0;
  for (let i = 0; i < 18; i++) { const a = i / 18 * 1.6 * PI, y = lerp(y0, UFLOOR, (i + 1) / 18); STR.push(box(0.9, 0.05, 0.32, SPX + 0.55 * Math.cos(a), y - 0.025, SPZ + 0.55 * Math.sin(a), { ry: -a })); }
  STR.push(cyl(0.08, 0.08, UFLOOR - y0 + 1.0, 'y', SPX, (y0 + UFLOOR + 1.0) / 2, SPZ, 10));
  /* Oberdeck auf ganzer Länge: Business 1-2-1 vorn, Economy 2-4-2 hinten */
  const yu = UFLOOR, UX0 = 7.6, UX1 = 56.3, UPPER = [], CEIL = [], LED = [];
  const uw = x => halfW(x, yu, 0.05), holeF = x => x > SX0 - 0.1 && x < SX1 + 0.1;
  UPPER.push(gridGeo(stepsBy(UX0, UX1, 0.3), [-1, 1], (x, u) => [x, yu, u * uw(x)], { flip: true }), gridGeo(stepsBy(UX0, UX1, 0.3), [-1, 1], (x, u) => [x, yu - 0.06, u * uw(x)]));
  for (let x = 12.0; x < 31.0; x += 1.35) [1.95, 0.5, -0.5, -1.95].forEach(z => { if (halfW(x, yu + 0.7) < Math.abs(z) + 0.36) return; BUS.push(rbox(0.7, 0.12, 0.56, 0.04, x, yu + 0.46, z), rbox(0.14, 0.76, 0.56, 0.04, x + 0.38, yu + 0.86, z, { rz: -0.15 })); nb++; });
  eco(33.0, 39.6, yu, EZU); eco(42.0, 48.4, yu, EZU); eco(53.2, 54.7, yu, EZU);
  const uc = x => Math.min(FT(x) - 0.30, yu + 2.15);
  CEIL.push(gridGeo(stepsBy(UX0 + 0.4, UX1, 0.4), range(-1, 1, 8), (x, u) => [x, uc(x), u * Math.max(0, halfW(x, uc(x), 0.12))], { flip: true }));
  /* Gepäckfächer und Decke im Hauptdeck: Querschnitt als Linienzug (z, Höhe über Boden), entlang der Kabine gezogen */
  const XB0 = 10.6, XB1 = 56.2, ext = (prof, sgn, xa, xb) => gridGeo(stepsBy(xa == null ? XB0 : xa, xb == null ? XB1 : xb, 1.0), prof.map((_, i) => i), (x, i) => [x, y0 + prof[i][1], Math.sign(prof[i][0]) * Math.min(Math.abs(prof[i][0]), halfW(x, y0 + prof[i][1], 0.07)) * sgn], { flip: sgn < 0 });
  const PB = [[3.20, 1.62], [2.70, 1.62], [2.42, 1.68], [2.28, 1.84], [2.26, 2.05], [2.35, 2.17], [2.60, 2.22]], PC = [[0.78, 2.10], [0.86, 1.88], [0.76, 1.74], [0.42, 1.69], [0, 1.68], [-0.42, 1.69], [-0.76, 1.74], [-0.86, 1.88], [-0.78, 2.10]];
  LED.length = 0;
  SIDES.forEach(sg => {
    BIN.push(ext(PB, sg));
    CEIL.push(ext(range(0, 1, 10).map(u => [lerp(2.35, 0.78, u), 2.17 + lerp(0, -0.07, u) + 0.08 * Math.sin(PI * u)]), sg));
    LED.push(box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.185, 2.33 * sg), box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.115, 0.81 * sg));
  });
  BIN.push(ext(PC, 1));
  /* Bordküchen und Toiletten an den Türen, unten und oben */
  [[5.2, 0.7], [17.0, 0.9], [33.3, 0.9], [45.4, 0.9], [54.3, 0.9], [55.85, 0.8]].forEach(q => GAL.push(box(q[1], 1.95, 2.0, q[0], y0 + 0.98, 0)));
  [[11.1, 0.8], [21.6, 0.9], [40.9, 0.9], [49.9, 0.9], [55.75, 0.9]].forEach(q => GAL.push(box(q[1], 1.9, 1.8, q[0], yu + 0.95, 0)));
  c.add(merge(F), c.m(0x39414f, { rough: 0.95 }), null, 'Main deck cabin floor');
  c.add(merge(UPPER), c.m(0x39414f, { rough: 0.95, side: T.DoubleSide }), null, 'Upper deck');
  c.add(merge(BUS), c.m(0x6b7a8c, { rough: 0.7 }), null, 'First and business seats');
  c.add(merge(ECO), c.m(0x1f3c78, { rough: 0.8 }), null, 'Economy seats'); c.add(merge(HEAD), c.m(0x9fb0c8, { rough: 0.8 }), null, 'Headrests'); c.add(merge(LEGS), c.m(0x55595e, { metal: 0.6, rough: 0.4 }), null, 'Seat frames');
  c.add(merge(STR), c.m(0x8a8f96, { metal: 0.4, rough: 0.5 }), null, 'Stairs to the upper deck');
  const lit = (col, gi) => { const m = c.m(col, { rough: 0.7, side: T.DoubleSide, glow: col, gi }); m.userData.noHi = true; return m; };
  c.add(merge(CEIL), lit(0xf4f2ee, 0.42), null, 'Cabin ceiling');
  c.add(merge(BIN), lit(0xe9e7e2, 0.30), null, 'Overhead bins');
  c.add(merge(LED), lit(0xfff6e6, 1.4), null, 'LED light strips');
  c.add(merge(GAL), c.m(0xcfd3d6, { metal: 0.3, rough: 0.5 }), null, 'Galleys and toilets');
  c.nb = nb; c.ne = ne; c.nf = nf; c.facts[4][1] = nf + ' First, ' + nb + ' Business, ' + ne + ' Economy = ' + (nf + nb + ne) + ' Seats';
})();

c = comp({
  id: 'fracht', name: 'Cargo holds', short: 'Cargo', cat: 'Cabin and cargo', ata: '25-50', color: 0xc08a4e, clip: true, anchor: [18, -2.2, 1.0],
  text: 'Below the main deck are a forward and an aft cargo hold for containers and pallets and a bulk hold for loose baggage. The LD-3 containers sit two abreast; roller tracks and drive rollers in the floor move them. Between them lie the centre wing box and the bays of the four main gears. All cargo doors are on the right. Because so many passengers sit above, with a full cabin there is less room for cargo below than on a 777.',
  facts: [['Forward cargo hold', 'up to 22 LD-3 (14 in the model)'], ['Aft cargo hold', 'up to 16 LD-3 (12 in the model)'], ['Bulk', 'aft, for loose baggage and animals'], ['Cargo doors', 'right: 2.70 m forward and aft, bulk 0.95 m']],
  parts: ['Forward cargo hold', 'Aft cargo hold', 'Bulk cargo hold', 'Container', 'Cargo floor']
});
(function () {
  const L = [], Fl = [];
  const ld3 = (x, z) => { const s = Math.sign(z), g = new T.BoxGeometry(1.53, 1.6, 1.56); g.translate(x, CFLOOR + 0.8, z); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < CFLOOR + 0.5 && Math.abs(p.getZ(i)) > Math.abs(z) + 0.5) p.setZ(i, z + s * 0.28); } g.computeVertexNormals(); return g; };
  for (let x = 9.8; x < 21.0; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  for (let x = 39.6; x < 49.2; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  /* Boden folgt der Rumpfbreite: als Quader mit fester Breite ragte er am schmalen Bug (x 9) 0,3 m durch die Haut */
  [[9.0, 21.4], [38.8, 50.4]].forEach(r => Fl.push(gridGeo(stepsBy(r[0], r[1], 0.4), [-1, 1], (x, u) => [x, CFLOOR - 0.005, u * halfW(x, CFLOOR - 0.005, 0.04)])));
  c.add(merge(L), c.m(0xb9bec4, { metal: 0.6, rough: 0.45 }), null, 'Container');
  c.add(merge(Fl), c.m(0x55595e, { rough: 0.9, side: T.DoubleSide }), null, 'Cargo floor');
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
const engP = (D, x, y, z) => V(D.x + x, D.y + y, D.z + z * Math.sign(D.z));   // Punkt am Triebwerk D, z positiv = nach aussen
const RT = 0.06;                                 // Rohrdicke im Modell (übertrieben, damit man sie sieht)
const ycAt = x => sec(x).yc;

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [36, -2.2, 14],
  text: 'The A380 carries up to about 320,000 litres of fuel (about 254 t) in eleven tanks. It has no centre tank: each wing contains an inner tank, a mid tank, an outer tank and two feed tanks that supply the engines; on top comes the trim tank in the horizontal stabilizer. In flight the computers transfer fuel between the tanks, keep the feed tanks full, relieve the wing and move the centre of gravity aft. On the ground pressure refuelling is through couplings under both wings.',
  facts: [['Fuel', 'up to approx. 320,000 L'], ['Tanks', '11: inner, mid, outer tank and 2 feed tanks per wing, plus the trim tank'], ['Supply', 'feed tank to engine, crossfeed possible'], ['Fuel jettison', 'Nozzles at the wing trailing edges'], ['Refuelling', 'Pressure refuelling under both wings']],
  parts: ['Inner tanks', 'Feed tanks 1 to 4', 'Mid tanks', 'Outer tanks', 'Trim tank', 'Vent tanks', 'Feed pumps', 'Crossfeed line', 'Fuel jettison nozzles', 'Refuelling couplings']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[3.6, 9.6, 'Inner tanks', 1], [9.65, 17.3, 'Feed tanks 2 and 3', 1], [17.35, 23.0, 'Mid tanks', 1], [23.05, 29.3, 'Feed tanks 1 and 4', 1], [29.35, 35.8, 'Outer tanks', 1], [35.85, 38.4, 'Vent tanks', 0]].forEach(t => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.60, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2]); if (t[3]) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const gh = both(foilGeo(HT, stepsBy(1.8, 12.5, 0.9), 0.14, 0.62, { sc: 0.8, nF: 8 }));
  c.add(gh, shell, THS.inner, 'Trim tank'); c.add(gh, mFuel, THS.inner, 'Trim tank, fuel');
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z), sp = D.no === 2 || D.no === 3 ? 12.5 : 27.5, pump = onW(sp, 0.2, -0.7, side);
    L.push(tube([pump, onW((sp + s) / 2, 0.18, -0.7, side), onW(s, 0.15, -0.6, side), engP(D, 5.0, 1.55, 0), engP(D, 3.6, 1.15, 0), engP(D, 3.0, 0.8, 0.25)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(4.5, 0.58, -0.7, side), onW(30.4, 0.58, -0.7, side), onW(31.0, 0.85, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    const j = onW(31.0, 0.92, -1, side); P.push(cyl(0.08, 0.04, 0.4, 'x', j.x, j.y, j.z, 10));
  });
  L.push(tube([onW(27.5, 0.24, -0.6, 1), onW(12.5, 0.24, -0.6, 1), onW(5.0, 0.24, -0.6, 1), V(28.0, -3.0, 1.2), V(28.0, -3.0, -1.2), onW(5.0, 0.24, -0.6, -1), onW(12.5, 0.24, -0.6, -1), onW(27.5, 0.24, -0.6, -1)], RT));   // Querspeiseleitung
  L.push(tube([V(28.0, -3.0, 0.6), V(40, -3.3, 0.9), V(52, -2.9, 0.9), V(60, -1.0, 0.8), V(65.5, 1.0, 0.4)], RT * 0.7));   // Umpumpleitung zum Trimmtank und zur APU
  const rc = onW(18.0, 0.3, -1, 1);
  L.push(tube([rc, onW(16.5, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, -1), onW(16.5, 0.35, -0.6, -1), onW(18.0, 0.3, -1, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Fuel lines');
  SIDES.forEach(e => { const r2 = onW(18.0, 0.3, -1, e); P.push(box(0.7, 0.12, 0.5, r2.x, r2.y - 0.05, r2.z)); }); P.push(cyl(0.2, 0.2, 0.3, 'z', 28.0, -3.0, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, valves, refuelling station');
})();

/* ====================== HYDRAULIK: ZWEI SYSTEME, 5000 PSI ====================== */
const HYDTXT = 'The A380 works at 5,000 psi instead of the usual 3,000 psi: lines, actuators and fluid quantity become smaller and lighter. There are only two hydraulic systems, green and yellow. The two electrical networks serve as the third and fourth power sources: electro-hydrostatic actuators (EHA, EBHA) with their own motor and their own small hydraulic system move the control surfaces if both systems fail (2H/2E architecture).';
const HYD = [
  { id: 'hyd_g', name: 'Green hydraulics', short: 'Green', col: 0x3fbf5f, ks: [0, 1], text: 'The green system is driven by the two left engines, with two pumps (EDP) per engine; on the ground two electric pumps help. Among other things it operates the landing gear, the normal brakes and flight control actuators. ' + HYDTXT,
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', '4 EDP on engines 1 and 2, 2 electric pumps'], ['Users', 'Landing gear, brakes, flight controls']], parts: ['Engine-driven pumps', 'Electric pumps', 'Reservoir', 'Lines'] },
  { id: 'hyd_y', name: 'Yellow hydraulics', short: 'Yellow', col: 0xffd23f, ks: [2, 3], text: 'The yellow system is driven by the two right engines, with two pumps (EDP) per engine; on the ground two electric pumps help, which also move the cargo doors. Among other things it operates the alternate brakes, the cargo doors and flight control actuators. ' + HYDTXT,
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', '4 EDP on engines 3 and 4, 2 electric pumps'], ['Users', 'Alternate brakes, cargo doors, flight controls']], parts: ['Engine-driven pumps', 'Electric pumps', 'Reservoir', 'Lines'] }
];
const RAT = {};                                   // die Stauluftturbine der A380 liefert nur Strom (für EHA/EBHA) und ist hier nicht gebaut
HYD.forEach((h, hk) => {
  const side = hk ? -1 : 1, D0 = ENGS[h.ks[0]];
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systems', ata: '29', color: h.col, clip: true, vis: false, anchor: [D0.x + 5, D0.y - 0.6, D0.z + 1.2 * side], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], dy = (hk - 0.5) * 0.2, zt = side * 0.3;
  const hub = V(35.0, -2.9 + dy, 1.6 * side);
  h.ks.forEach((k, ii) => {
    const D = ENGS[k], s = Math.abs(D.z), f = 0.66 + ii * 0.02;
    L.push(tube([engP(D, 2.7, -1.0, 0.2), engP(D, 4.6, 1.4, 0.15), engP(D, 6.7, 1.75, 0), onW(s, f, -0.3, side), onW(s * 0.5 + 1.5, f, -0.3, side), onW(SB + 0.3, f, -0.3, side), hub], RT));
    P.push(cyl(0.15, 0.15, 0.38, 'x', D.x + 2.7, D.y - 1.0, D.z + 0.2 * side, 14), cyl(0.15, 0.15, 0.38, 'x', D.x + 3.2, D.y - 1.0, D.z + 0.2 * side, 14));
  });
  L.push(tube([hub, V(46, -3.2 + dy, zt), V(56, -1.9 + dy, zt), V(62, 0.0 + dy, zt * 0.6), V(64.6, 1.2 + dy, 0)], RT));
  L.push(tube([V(64.6, 1.2 + dy, 0), V(65.0, 3.0, 0.08 * side), fv(VT, 3.0 + hk * 5.5, fRud(3.0 + hk * 5.5) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(e => L.push(tube([V(64.6, 1.2 + dy, 0), sideV(fv(HT, 3.0 + hk * 5.0, fEl(3.0 + hk * 5.0) - 0.03, 0), e)], RT * 0.8)));
  L.push(tube([onW(9, 0.67, -0.3, side), onW(20, 0.69, -0.3, side), onW(31, 0.71, -0.3, side)], RT * 0.8));
  if (!hk) {
    SIDES.forEach(e => L.push(tube([hub, V(MG.x, -2.6, (MG.z - 1.0) * e), V(BG.x, -2.9, BG.z * e)], RT * 0.8)));
    L.push(tube([hub, V(30, -3.4, 0.3), V(15, -3.4, 0.3), V(8.5, -3.0, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
  } else L.push(tube([hub, V(40, -3.4, -1.6), V(48.1, -3.0, -2.2)], RT * 0.8), tube([V(30, -3.4, -1.0), V(11.7, -3.0, -2.2)], RT * 0.8));
  P.push(cyl(0.26, 0.26, 0.7, 'x', 34.0, -2.9, 1.6 * side, 16), cyl(0.18, 0.18, 0.5, 'x', 33.0, -3.2, 2.2 * side, 14), cyl(0.18, 0.18, 0.5, 'x', 33.0, -3.2, 1.0 * side, 14));
  c.add(merge(L), mL, null, 'Hydraulic lines');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps and reservoirs');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrical system', short: 'Electrics', cat: 'Systems', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [11, -1.6, 1.6],
  text: 'Each of the four engines drives a variable frequency generator (VFG) for 115 V AC: the frequency follows the engine speed (360 to 800 Hz), and the heavy constant speed drive is not needed. On top come two generators on the APU, four external power receptacles and a ram air turbine (RAT) as emergency power source. On the A380 electricity also powers the flight controls: the electro-hydrostatic actuators (EHA, EBHA) are connected to the two AC essential networks.',
  facts: [['Main generators', '4 VFG, 150 kVA each, 360 to 800 Hz'], ['APU', '2 generators, 120 kVA each'], ['External power', '4 receptacles'], ['Emergency power', 'RAT with 70 kVA, batteries'], ['Network', '115 V AC, 28 V DC'], ['Electronics bay', 'below the main deck at the front']],
  parts: ['Generators (VFG)', 'APU generators', 'Electronics bay', 'Main lines', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    P.push(cyl(0.24, 0.24, 0.5, 'x', D.x + 3.0, D.y - 1.0, D.z - 0.3 * side, 16));
    L.push(tube([engP(D, 3.0, -1.0, -0.3), engP(D, 4.9, 1.35, -0.1), engP(D, 7.1, 1.8, 0), onW(s, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(18, -2.4, 1.6 * side), V(12, -2.3, 1.5 * side), V(10.5, -2.2, 1.1 * side)], RT * 0.8));
  });
  L.push(tube([V(68.3, ycAt(68.3) - 0.2, 0.3), V(63, ycAt(63) - 0.6, 1.0), V(50, -1.6, 2.6), V(30, -1.6, 2.9), V(14, -1.6, 2.6), V(10.5, -2.2, 1.1)], RT * 0.8));
  L.push(tube([V(10.5, -2.2, 0), V(8, -1.6, 0.5), V(4.6, -0.7, 0.8), V(3.4, -0.4, 0.7)], RT * 0.7));
  for (let i = 0; i < 8; i++) P.push(box(0.55, 1.1, 0.5, 7.3 + (i % 4) * 0.65, -2.2, i < 4 ? 0.7 : -0.7));
  P.push(box(0.5, 0.3, 0.4, 7.2, -2.95, 0));
  c.add(merge(L), mL, null, 'Main lines'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generators and electronics bay');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air and anti-ice', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [33, -1.0, 9],
  text: 'Hot compressed air is taken from the intermediate- or high-pressure compressor of each Trent 900, cooled in the precooler in the pylon and led through a manifold along the wing leading edge to the middle of the fuselage. There it feeds the two air conditioning packs, the wing anti-ice (only on the three outer slats on each side) and engine start. On the ground the APU supplies the air.',
  facts: [['Source', '4 engines, APU on the ground'], ['Precooler', 'in the pylon'], ['Users', '2 packs, wing anti-ice, engine start'], ['Manifold', 'along the leading edge, across the fuselage']],
  parts: ['Bleed valves', 'Precooler', 'Manifold', 'Crossfeed', 'Wing anti-ice']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    L.push(tube([engP(D, 4.0, 0.7, 0), engP(D, 5.7, 1.5, 0), engP(D, 6.9, 1.75, 0), onW(s, 0.08, 0.1, side)], RT * 1.2));
    P.push(box(0.7, 0.4, 0.45, D.x + 6.0, D.y + 1.75, D.z));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(25.7, 0.08, 0.1, side), onW(14.8, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(21.5, -2.9, 1.2 * side)], RT * 1.2));
    A.push(tube([onW(26.6, 0.05, 0.25, side), onW(38.0, 0.05, 0.25, side)], RT * 0.8));
  });
  L.push(tube([V(21.5, -2.9, 1.2), V(21.5, -2.9, -1.2)], RT * 1.2), tube([V(21.5, -2.9, 0), V(19.6, -3.3, 0)], RT * 1.2));
  L.push(tube([V(21.5, -2.9, 0), V(30, -3.3, 0.6), V(45, -3.3, 0.6), V(56, -2.0, 0.6), V(62, 0.0, 0.5), V(67.2, ycAt(67.2) - 0.3, 0.3)], RT));
  c.add(merge(L), mL, null, 'Bleed ducts'); c.add(merge(A), mW, null, 'Wing anti-ice'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Precooler');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [22, -2.9, -2.4],
  text: 'Two large air conditioning packs in the belly fairing ahead of the wing, each with two cooling turbines, cool the bleed air. In the mixer unit it is mixed with filtered cabin air and distributed through risers into the ceiling ducts of the main and upper decks. The cabin is divided into many temperature zones. Four outflow valves control the cabin pressure; at cruise altitude the A380 keeps a cabin pressure altitude of about 5,000 to 6,000 ft.',
  facts: [['Packs', '2, each with 2 cooling turbines'], ['Cabin pressure altitude', 'about 5,000 to 6,000 ft in cruise'], ['Air mixing', 'about 50 % fresh air, HEPA filters'], ['Outflow valves', '4']],
  parts: ['Air conditioning packs (2)', 'Mixer unit', 'Risers', 'Ceiling ducts', 'Outflow valves']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(k => {
    P.push(rbox(2.8, 0.85, 1.3, 0.15, 18.9, -3.45, 1.45 * k));
    L.push(tube([V(18.9, -3.0, 1.45 * k), V(19.9, -2.4, 0.7 * k), V(20.5, -2.0, 0)], RT * 1.2));
  });
  SIDES.forEach(side => {
    L.push(tube([V(20.5, -2.0, 0), V(20.3, -1.5, 2.9 * side), V(20.3, 0.85, 2.8 * side), V(20.3, 0.98, 1.4 * side), V(8, 0.98, 1.4 * side)], RT * 1.1));
    L.push(tube([V(20.3, 0.98, 1.4 * side), V(55.6, 0.98, 1.4 * side)], RT * 1.1));
    L.push(tube([V(20.3, 0.85, 2.8 * side), V(20.3, 2.9, 2.5 * side), V(20.3, 3.45, 1.2 * side)], RT), tube([V(8.5, 3.45, 1.2 * side), V(55.6, 3.45, 1.2 * side)], RT));
  });
  P.push(box(1.0, 0.7, 1.2, 20.5, -2.1, 0));
  c.add(merge(L), mL, null, 'Air distribution'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs and mixer unit');
})();
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc77dff, clip: true, anchor: [68.4, 2.4, 0.9],
  text: 'A Pratt & Whitney Canada gas turbine (PW980A) sits in the tail cone, the largest APU in an airliner. On the ground it supplies electricity (two generators of 120 kVA each) and bleed air for the air conditioning and engine start. Before starting, the inlet flap opens; the exhaust leaves the aircraft at the end of the tail. A firewall separates it from the fuselage.',
  facts: [['Type', 'PW980A, about 1,300 kW'], ['Position', 'Tail cone, behind the pressure bulkhead'], ['Power', '2 generators of 120 kVA each and bleed air'], ['Exhaust', 'Outlet at the tail end']],
  parts: ['Gas turbine', 'Generators', 'Inlet flap', 'Exhaust pipe', 'Firewall']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 }), y0 = ycAt(67.8);
  c.add(merge([cyl(0.42, 0.42, 1.3, 'x', 67.6, y0, 0, 20), cyl(0.24, 0.42, 0.5, 'x', 68.5, y0, 0, 18), tube([V(68.7, y0, 0), V(69.5, lerp(y0, ycAt(LEN), 0.5), 0), V(LEN - 0.05, ycAt(LEN), 0)], 0.15, { rs: 12 })]), m, null, 'Gas turbine and exhaust pipe');
  const yb = ycAt(66.6); c.add(box(0.05, 1.8, 1.6, 66.6, yb, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Firewall');
  const xa = 67.2, xb = 68.2, tA = 0.70, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(NIGHT, paint()), p.inner, 'Inlet flap');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xffe066, anchor: [50.0, 1.6, 39.6],
  text: 'The navigation lights (red left, green right, white aft) sit on the wingtip fences. White strobes flash as well, and red beacons on top and bottom of the fuselage show that engines are running or about to start. Landing and taxi lights sit in the wing root and on the nose gear.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Beacons', 'top and bottom, red'], ['Strobes', 'Wing tips and tail, white'], ['Lights', 'Wing root, nose gear']],
  parts: ['Navigation lights', 'Strobes', 'Beacons', 'Landing lights']
});
const LIGHTS = [];
const GLOW = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); })();
(function () {
  const lamp = (pos, col, kind, parent) => {
    const m = c.m(col, { glow: col, gi: 0.15, rough: 0.3 }); m.userData.noHi = true;
    const me = c.add(sph(0.06, pos.x, pos.y, pos.z, 1, 1, 1, 12, 8), m, parent, kind === 'nav' ? 'Navigation light' : kind === 'strobe' ? 'Strobe' : kind === 'beacon' ? 'Beacon' : 'Lights', { cast: false });
    const sm = new T.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const sp = new T.Sprite(sm); sp.position.copy(pos); sp.scale.set(1.0, 1.0, 1); sp.visible = false; (parent || c.g).add(sp);
    LIGHTS.push({ m, sp, kind });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.03, 0.3, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.05, 0.8, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN + 0.07, ycAt(LEN) + 0.25, 0), 0xffffff, 'strobe'); lamp(V(41, FT(41) + 0.05, 0), 0xff2020, 'beacon'); lamp(V(30, -4.76, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, FB(NG.x) - 0.35, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Air data sensors', short: 'Sensors', cat: 'Avionics and lights', ata: '34', color: 0x7ee0c2, anchor: [3.2, -0.6, 2.4],
  text: 'The A380 measures the air with combined probes at the nose. Three multi-function probes (MFP) each measure total pressure, angle of attack and total air temperature in one unit. Three side-slip angle probes (SSA) sit further forward, six integrated static probes (ISP) flush in the skin measure the ambient pressure. A standby pitot and standby static probes feed the standby instruments directly. From these the air data computers calculate airspeed, altitude, Mach number and angle of attack for the displays, autopilot and flight controls. All probes are heated; two ice detectors report ice build-up.',
  facts: [['Multi-function probes (MFP)', '3: total pressure, angle of attack, temperature'], ['Side-slip angle probes (SSA)', '3'], ['Integrated static probes (ISP)', '6, flush in the skin'], ['Standby', '1 pitot probe, 2 static probes'], ['Ice detectors', '2'], ['Computers', 'Air data and inertial reference system (ADIRS)']],
  parts: ['Multi-function probes', 'Side-slip angle probes', 'Static probes', 'Standby pitot', 'Ice detectors']
});
(function () {
  /* Lage nach Airbus «Antennas and Probes» (AC A380, Bild 2-11-0): MFP 1 links, MFP 2 und 3 rechts, SSA am Bug, ISP weiter hinten */
  const P = [], D = [], mS = c.m(0xa9b0b7, { metal: 0.85, rough: 0.28 }), mP = c.m(0x8a9199, { metal: 0.6, rough: 0.4 });
  const out = (x, y, side, o) => fv3(x, tOf(x, y, side), o);
  const pitot = (x, y, side) => { const a = out(x, y, side, -0.01), b = out(x, y, side, 0.17), t = b.clone().add(V(-0.26, 0, 0)); P.push(rod(a, b, 0.016, 8, 0.028), rod(b, t, 0.014, 8, 0.008), sph(0.02, b.x, b.y, b.z, 1, 1, 1, 8, 6)); };
  const vane = (x, y, side) => { const a = out(x, y, side, -0.01), b = out(x, y, side, 0.10); P.push(rod(a, b, 0.014, 8), box(0.17, 0.012, 0.05, b.x + 0.05, b.y, b.z)); D.push(disc(x, y, side, 0.07)); };
  function disc(x, y, side, r) { const o = out(x, y, side, 0.004), n = V().fromArray(fnrm(x, tOf(x, y, side))), g = new T.CircleGeometry(r, 18); g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n))); g.translate(o.x, o.y, o.z); return g; }
  [[2.95, -0.62, 1], [3.35, -0.50, -1], [3.35, -1.02, -1]].forEach(q => { pitot(q[0], q[1], q[2]); vane(q[0] + 0.32, q[1] - 0.04, q[2]); });   // MFP 1 bis 3: Staurohr mit Anstellwinkelfahne
  pitot(3.05, -1.12, 1);                                                                                         // Standby-Pitot
  [[1.35, -1.25, 1], [1.35, -1.25, -1], [1.35, -1.75, -1]].forEach(q => vane(q[0], q[1], q[2]));                 // SSA 1 bis 3
  SIDES.forEach(side => { [[8.3, -0.2], [9.0, -2.0], [9.3, -2.3]].forEach(q => D.push(disc(q[0], q[1], side, 0.075))); D.push(disc(1.9, -1.55, side, 0.05)); });   // ISP und Standby-Statik
  SIDES.forEach(side => { const a = out(5.3, -1.9, side, -0.01), b = out(5.3, -1.9, side, 0.09); P.push(rod(a, b, 0.012, 6)); });   // Eisdetektoren
  c.add(merge(P), mS, null, 'Multi-function probes, side-slip probes, standby pitot'); c.add(merge(D), mP, null, 'Static probes', { cast: false });
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [52, 2.4, 2.6],
  text: 'Frames about 0.64 m apart give the oval fuselage its shape, stringers running lengthwise stiffen the skin. Two floors on cross beams carry the main and upper decks, with the cargo floor below. The upper fuselage shell is partly made of GLARE, a laminate of thin aluminium sheets and glass fibre layers that slows cracks. At the front the pressure bulkhead behind the radome closes the pressurised area, at the rear a domed CFRP pressure bulkhead ahead of the tail cone.',
  facts: [['Frame spacing', 'approx. 0.64 m'], ['Pressure bulkheads', 'flat at the front, domed CFRP at the rear'], ['Materials', 'Aluminium, GLARE in the upper shell, CFRP at the tail'], ['Floors', 'Main deck, upper deck, cargo hold']], parts: ['Frames', 'Stringers', 'Floor beams', 'Upper deck floor', 'Pressure bulkheads']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 70; x += 1.28) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(uniq(stepsBy(2.2, 14, 0.25).concat(stepsBy(14, 64, 1.0))), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  { const xb = 56.3, sb = sec(xb); F.push(lathe(range(0, 1, 10).map(u => [(sb.w - 0.08) * Math.sin(u * PI / 2) + 0.01, xb + 0.9 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, (sb.hu + sb.hl) / 2 / sb.w, 1).translate(0, sb.yc + (sb.hu - sb.hl) / 2, 0)); }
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
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.3)], oben: [new T.Plane(V(0, -1, 0), 0.25)], ober: [new T.Plane(V(0, -1, 0), 3.30)], quer: [new T.Plane(V(1, 0, 0), -30)] };
function applyCut() {
  const pl = CUTS[S.cut]; CUTS.quer[0].constant = -S.cutX;
  comps.forEach(c => { if (c.clip) c.all.forEach(m => { m.clippingPlanes = m.userData.fuel ? [FUEL.plane].concat(pl) : pl; m.needsUpdate = true; }); });
  $('cutX').hidden = S.cut !== 'quer';
  syncBar(); shadowDirty = true; dirty = true;
}

/* ---------- Bauteilliste ---------- */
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
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const HYDS = ['hyd_g', 'hyd_y'];
const SYS = ['kraftstoff'].concat(HYDS, ['elektrik', 'zapfluft', 'klima', 'apu', 'struktur', 'fluegelstruktur']);
const GEARS = ['hauptfahrwerk', 'rumpffahrwerk', 'bugfahrwerk'], ENGP = ['triebwerk', 'pylone'];
const PRESETS = [
  { id: 'aussen', name: 'Exterior', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'X-ray', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Structure', vis: ['rumpf', 'struktur', 'fluegelstruktur', 'fluegel', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung', 'gondel'].concat(CTRL, GEARS, ENGP), ghost: ['rumpf', 'fluegel', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung'], cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulics', vis: SKINS.concat(CTRL, GEARS, ['triebwerk', 'pylone'], HYDS), ghost: SKINS, cut: 'aus', view: 'top' },
  { id: 'kraftstoff', name: 'Fuel', vis: SKINS.concat(['triebwerk', 'pylone', 'kraftstoff', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Air and electricity', vis: SKINS.concat(['triebwerk', 'pylone', 'zapfluft', 'klima', 'elektrik', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Main deck', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'oben', view: 'top' },
  { id: 'oberdeck', name: 'Upper deck', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'ober', view: 'topf' },
  { id: 'triebwerk', name: 'Trent 900 open', vis: without(ALL, SYS).concat(['apu']), ghost: ['gondel'], cut: 'aus', view: 'eng' }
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
  home: { dir: [-0.76, 0.17, 0.62], t: [35, 2.0, 0], span: 68, vspan: 30 }, side: { dir: [0, 0.03, 1], t: [36.4, 5.0, 0], span: 78, vspan: 32 },
  top: { dir: [0.0001, 1, 0.012], t: [36.4, 0, 0], span: 84 }, topf: { dir: [0.0001, 1, 0.012], t: [32.5, 0, 0], span: 56 }, front: { dir: [-1, 0.1, 0.06], t: [30, 4.5, 0], span: 86, vspan: 30 },
  rear: { dir: [1, 0.22, 0.34], t: [40, 4.5, 0], span: 84, vspan: 36 }, eng: { dir: [-0.78, 0.12, 0.62], t: [XE + 2.6, YE + 0.2, ZE], span: 10 },
  tip: { dir: [-0.5, 0.35, 0.79], t: [W.le(38.5) + 1.6, W.yr(38.5) + 0.2, 38.3], span: 11 }, gear: { dir: [0.42, 0.03, 0.91], t: [35.4, -4.9, 4.6], span: 14 },
  hl: { dir: [0.72, 0.34, 0.6], t: [43.5, 0.0, 20], span: 32 },
  cockpit: { pos: [CK.bulk - 0.35, CK.eyeY + 0.15, -0.02], t: [CK.panelX - 0.5, CK.eyeY - 0.45, 0], fov: 70 }, pilot: { pos: [CK.eyeX, CK.eyeY, CK.eyeZ], t: [CK.eyeX - 3, CK.eyeY - 1.12, CK.eyeZ * 0.55], fov: 72 },
  cabin: { pos: [53.3, FLOOR + 1.62, 1.25], t: [20, FLOOR + 0.9, 1.1], fov: 66 }, upper: { pos: [55.1, UFLOOR + 1.45, 0.3], t: [10, UFLOOR + 0.9, 0.3], fov: 66 }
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
const INTRO = '<div class="ih"><h2>Choose a part</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'A tap' : 'A click') + ' on a part in the model or in the list shows its function, data and components. The tick box shows or hides a system, the half circle makes it transparent. The tour at the top leads through the special features of the A380.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd_g: 'hyd_g', hyd_y: 'hyd_y', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack' };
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
    '<button type="button" class="btn" data-act="ghost" aria-pressed="' + c.ghost + '">' + (c.ghost ? 'Show opaque' : 'Transparent') + '</button><button type="button" class="btn" data-act="hide">' + (c.vis ? 'Hide' : 'Show') + '</button></div>';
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
/* A380: Klappenhebel 0, 1, 1+F, 2, 3, FULL. Einträge: [Vorflügel 0..1 (1 = 23°), Klappenwinkel, Anzeige] */
const CONF = [[0, 0, '0'], [20 / 23, 0, '1'], [20 / 23, 8, '1+F'], [20 / 23, 17, '2'], [1, 26, '3'], [1, 33, 'FULL']];
const A = {
  gear: 1, gearCmd: 1, conf: 0, kru: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 2, thsCmd: 2,
  door: 0, doorCmd: 0, eng: [false, false, false, false], thr: 0, n1: [0, 0, 0, 0], n2: [0, 0, 0, 0], ang1: [0, 0, 0, 0], ang2: [0, 0, 0, 0], rev: 0, revCmd: 0,
  apu: false, apuN: 0, apuFlap: 0, ext: false, dem: false, ratCmd: false, rat: 0, ratAng: 0, fuel: 60,
  lights: false, air: false, ias: 0, iasCmd: 0, hp: [0, 0], ai: false, t: 0
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.5, anyRun = () => [0, 1, 2, 3].some(run), anyEng = () => A.eng.some(Boolean);
const FS = {};
function systems(dt) {
  const any = anyRun(), gen = any || A.apuN > 0.95 || A.ext, bleed = any || A.apuN > 0.95;
  const tgt = [[0, 1], [2, 3]].map(ks => ks.some(run) || (A.dem && gen) ? 5000 : 0);
  A.hp = A.hp.map((p, i) => toward(p, tgt[i], dt * (tgt[i] > p ? 4300 : 1100)));
  FS.fuel = A.n2.some(n => n > 0.05) || A.apuN > 0.1;
  HYDS.forEach((id, i) => { FS[id] = A.hp[i] > 2500; });
  FS.elec = gen; FS.bleed = bleed; FS.pack = bleed; FS.wai = A.ai && any;
}
function poseSum() { return A.gear + A.kru + A.flap + A.sb + A.gs + A.roll + A.pitch + A.yaw + A.ths + A.door + A.rev + A.apuFlap; }
function step(dt) {
  A.t += dt;
  const before = poseSum();
  A.gear = toward(A.gear, A.gearCmd, dt / 8);
  A.kru = toward(A.kru, CONF[A.conf][0], dt / 3); A.flap = toward(A.flap, CONF[A.conf][1], dt * 4);
  A.sb = toward(A.sb, A.sbCmd, dt * 1.5); A.gs = toward(A.gs, A.gsCmd, dt * 1.5);
  A.roll = toward(A.roll, A.rollCmd, dt * 2.5); A.pitch = toward(A.pitch, A.pitchCmd, dt * 2.5); A.yaw = toward(A.yaw, A.yawCmd, dt * 2.5);
  A.ths = toward(A.ths, A.thsCmd, dt * 2.5);
  A.door = toward(A.door, A.doorCmd, dt / 4);
  A.rev = toward(A.rev, A.revCmd, dt / 2);
  A.apuFlap = toward(A.apuFlap, A.apu || A.apuN > 0.02 ? 1 : 0, dt / 1.6);
  A.apuN = toward(A.apuN, A.apu && A.apuFlap > 0.99 ? 1 : 0, dt * (A.apu ? 0.16 : 0.1));
  for (let k = 0; k < 4; k++) {
    const thrE = A.rev > 0.5 ? 0.62 : A.thr;
    if (A.eng[k]) {
      A.n2[k] = toward(A.n2[k], 0.6 + 0.4 * A.n1[k], dt * 0.12);
      const n1t = A.n2[k] > 0.55 ? 0.2 + 0.72 * thrE : A.n2[k] * 0.3;
      A.n1[k] = toward(A.n1[k], n1t, dt * (n1t > A.n1[k] ? 0.14 : 0.1));
    } else { A.n2[k] = toward(A.n2[k], 0, dt * 0.08); A.n1[k] = toward(A.n1[k], 0, dt * 0.06); }
    A.ang1[k] = (A.ang1[k] + A.n1[k] * 3.6 * dt) % TAU; A.ang2[k] = (A.ang2[k] + A.n2[k] * 9.0 * dt) % TAU;
  }
  A.ias = toward(A.ias, A.iasCmd, dt * 25);
  systems(dt);
  const moved = Math.abs(before - poseSum()) > 1e-7;
  applyAnim();
  const flowing = Object.keys(FS).some(k => FS[k]);
  return { moved, active: moved || A.n1.some(n => n > 0.001) || A.n2.some(n => n > 0.001) || A.apuN > 0.001 || A.lights || anyEng() || flowing };
}
let flowT = 0;
function applyAnim() {
  const kr = sstep(0, 1, A.kru);
  ANIM.kru.forEach(p => setPivot(p, kr * (p.kind === 'dn' ? 20 : 23) * D2R * p.side));   // Droop Nose klappt nach unten, Vorflügel läuft auf dem Bogen nach vorn unten
  ANIM.flaps.forEach(p => { const k = A.flap / 33; setPivot(p, -A.flap * 0.95 * D2R * p.side, V(0.70 * p.cf * k, -0.10 * p.cf * k, 0)); });
  ANIM.ail.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 22; setPivot(p, -down * D2R * p.side); });
  ANIM.spoil.forEach(p => {
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n <= 7) a = Math.max(up * 35, A.sb * 30); a = Math.max(a, A.gs * 60);
    setPivot(p, a * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 28 : A.pitch * 20; setPivot(p, up * D2R * p.side); });
  ANIM.rud.forEach(p => setPivot(p, A.yaw * 27 * D2R));
  poseGear(A.gear);
  const k1 = sstep(0, 0.3, A.door), k2 = sstep(0.25, 1, A.door);
  ANIM.doors.forEach(d => d.g.position.set(-(d.w + 0.15) * k2, 0.06 * k1, d.side * 0.35 * k1));
  ANIM.cargo.forEach(p => setPivot(p, -1.9 * sstep(0.1, 1, A.door)));
  if (APU.flap) setPivot(APU.flap, -0.5 * sstep(0, 1, A.apuFlap));
  ENG.forEach(E => {
    const k = E.no - 1;
    E.SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    E.setReverser(sstep(0, 1, A.rev) * (A.eng[k] || A.n2[k] > 0.3 ? 1 : 0));
  });
  RADAR.rotation.y = anyEng() ? Math.sin(A.t * 1.3) * 1.0 : RADAR.rotation.y * 0.9;
  const ph = A.t % 1, strobe = A.lights && (ph < 0.05 || (ph > 0.13 && ph < 0.18)), beacon = (A.lights || anyEng() || A.n2.some(n => n > 0.05)) && ((A.t * 1.1) % 1) < 0.14;
  LIGHTS.forEach(l => {
    const on = l.kind === 'strobe' ? strobe : l.kind === 'beacon' ? beacon : A.lights;
    l.m.emissiveIntensity = on ? 3 : 0.15; l.sp.visible = on; l.sp.material.opacity = on ? 0.9 : 0;
  });
  FLOWMATS.forEach(m => { const on = !!FS[m.userData.flowKey]; m.emissiveIntensity = on ? 1.7 : 0; });
  const gv = !A.air && !anyEng(), pv = A.ext && !A.air;
  if (ENV.gse.visible !== gv || ENV.gpu.visible !== pv) { ENV.gse.visible = gv; ENV.gpu.visible = pv; shadowDirty = true; }
  if (ENV.g.visible === A.air) { setAir(A.air); shadowDirty = true; }
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, eng: [false, false, false, false], thr: 0, revCmd: 0, doorCmd: 0, lights: false, apu: true, dem: false, ratCmd: false, air: false, iasCmd: 0, thsCmd: 2 },
  taxi: { gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 0, eng: [true, true, true, true], thr: 0.05, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 15, thsCmd: 4 },
  to: { gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 0, eng: [true, true, true, true], thr: 1, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 160, thsCmd: 4 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true, true, true], thr: 0.75, revCmd: 0, doorCmd: 0, lights: false, apu: false, dem: false, ratCmd: false, air: true, iasCmd: 290, thsCmd: 1 },
  ldg: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 0, eng: [true, true, true, true], thr: 0.3, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: true, iasCmd: 150, thsCmd: 3 },
  roll: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 1, eng: [true, true, true, true], thr: 0, revCmd: 1, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 70, thsCmd: 3 }
};
let phase = 'park';
function setPhase(p) {
  phase = p; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0;
  /* im Flug laufen die Triebwerke schon: keine Anlaufphase, sonst fiele kurz der Strom aus */
  if (A.air) for (let k = 0; k < 4; k++) if (A.eng[k]) { A.n1[k] = 0.2 + 0.72 * A.thr; A.n2[k] = 0.6 + 0.4 * A.n1[k]; }
  if (A.air) A.hp = [5000, 5000];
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
$('engBtns').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = +b.dataset.e; A.eng[k] = !A.eng[k]; if (!anyEng()) { A.thr = 0; A.revCmd = 0; } anyCmd(); });
$('sysBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
  if (s === 'apu') A.apu = !A.apu; if (s === 'ext') A.ext = !A.ext; if (s === 'dem') A.dem = !A.dem; if (s === 'ai') A.ai = !A.ai;
  anyCmd();
});
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.conf = +b.dataset.f; anyCmd(); });
$('sbS').addEventListener('input', e => { A.sbCmd = e.target.value / 100; anyCmd(); });
$('thrS').addEventListener('input', e => { A.thr = e.target.value / 100; if (A.thr > 0 && !anyEng()) A.eng = [true, true, true, true]; if (A.thr > 0) A.revCmd = 0; anyCmd(); });
$('thsS').addEventListener('input', e => { A.thsCmd = e.target.value / 10; anyCmd(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; setFuel(); anyCmd(); });
[['rollS', 'rollCmd'], ['pitchS', 'pitchCmd'], ['yawS', 'yawCmd']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = e.target.value / 100; anyCmd(); }));
$('ctrNeutral').addEventListener('click', () => { A.rollCmd = A.pitchCmd = A.yawCmd = 0; anyCmd(); });
/* Füllstand: Ebene so legen, dass der sichtbare Anteil ungefähr dem Füllgrad entspricht (Flügel mit V-Stellung) */
function setFuel() { FUEL.plane.constant = lerp(-3.05, 0.6, Math.pow(A.fuel / 100, 0.8)); shadowDirty = true; dirty = true; }
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Part' : t < 0.8 ? 'CLB' : t < 0.97 ? 'CON' : 'TO';
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === phase));
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.conf));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => b.setAttribute('aria-pressed', !!A.eng[+b.dataset.e]));
  const sv = { apu: A.apu, ext: A.ext, dem: A.dem, ai: A.ai };
  document.querySelectorAll('#sysBtns [data-s]').forEach(b => b.setAttribute('aria-pressed', !!sv[b.dataset.s]));
  ctl.gear.textContent = A.gearCmd ? 'Retract gear' : 'Extend gear';
  ctl.door.textContent = A.doorCmd ? 'Close doors' : 'Open doors'; ctl.door.setAttribute('aria-pressed', !!A.doorCmd);
  ctl.gs.setAttribute('aria-pressed', !!A.gsCmd); ctl.gs.textContent = A.gsCmd ? 'Retract ground spoilers' : 'Extend ground spoilers';
  ctl.rev.setAttribute('aria-pressed', !!A.revCmd); ctl.light.setAttribute('aria-pressed', A.lights); ctl.light.textContent = A.lights ? 'Lights off' : 'Lights on';
  $('sbS').value = Math.round(A.sbCmd * 100); $('sbOut').textContent = Math.round(A.sbCmd * 100) + ' %';
  $('thrS').value = Math.round(A.thr * 100); $('thrOut').textContent = A.revCmd ? 'REV' : thrName(A.thr);
  $('thsS').value = Math.round(A.thsCmd * 10); $('thsOut').textContent = nf(A.thsCmd, 1) + ' Unit';
  $('fuelS').value = Math.round(A.fuel); $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  [['rollS', 'rollCmd', 'rollOut'], ['pitchS', 'pitchCmd', 'pitchOut'], ['yawS', 'yawCmd', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  lastLive = ''; dirty = true;
}
let lastLive = '';
function syncLive(force) {
  const g = A.gear >= 0.999 ? 'down' : A.gear <= 0.001 ? 'up' : A.gearCmd ? 'extending …' : 'retracting …';
  const f = 'CONF ' + CONF[A.conf][2] + ' | ' + Math.round(A.kru * 23) + '°/' + Math.round(A.flap) + '°';
  const n = 'N1 ' + A.n1.map(v => Math.round(v * 100)).join(' | ') + ' %';
  const src = [anyRun() ? 'Engines' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU starting' : '', A.ext ? 'External power' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'battery only';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Navigation lights', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || anyEng()], ['Thrust reverser', A.rev > 0.5], ['Ground spoilers', A.gs > 0.5], ['Body Wheel Steering', !A.air && A.gear > 0.99]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const key = g + f + n + sys + hp.join() + chips.map(x => x[1] ? 1 : 0).join('') + live;
  if (key === lastLive && !force) return; lastLive = key;
  $('gearOut').textContent = g; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = [['Green', 0x3fbf5f], ['Yellow', 0xffd23f]].map((h, i) => '<span class="' + (hp[i] > 2500 ? 'on' : '') + '" style="--c:' + hex(h[1]) + '"><b>' + h[0] + '</b>' + hp[i] + ' psi</span>').join('');
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  if (id.indexOf('hyd_') === 0) { const i = HYDS.indexOf(id); return 'Now: ' + hp[i] + ' psi' + (hp[i] > 2500 ? '.' : ', no pressure. Pressure comes with an engine running or the electric pumps (Controls › Systems).'); }
  if (id === 'kraftstoff') return 'Now: ' + Math.round(A.fuel) + ' % full, ' + (on ? 'pumps feed.' : 'no user in operation.');
  if (id === 'elektrik') return on ? 'Now: network supplied by ' + [[0, 1, 2, 3].filter(run).map(k => 'VFG ' + (k + 1)).join(', '), A.apuN > 0.95 ? 'APU generators' : '', A.ext ? 'External power' : ''].filter(Boolean).join(', ') + '.' : 'Now: battery only. Switch on the APU or external power under Controls › Systems.';
  return on ? 'Now: bleed air from ' + [[0, 1, 2, 3].filter(run).length ? 'Engine ' + [0, 1, 2, 3].filter(run).map(k => k + 1).join(', ') : '', A.apuN > 0.95 && !anyRun() ? 'the APU' : ''].filter(Boolean).join(', ') + '.' : 'Now: no bleed air. Start the APU or an engine.';
}
const LEG = [['kraftstoff', 'fuel', 'Fuel'], ['hyd_g', 'hyd_g', 'Green hydraulics'], ['hyd_y', 'hyd_y', 'Yellow hydraulics'], ['elektrik', 'elec', 'Electrics'], ['zapfluft', 'bleed', 'Bleed air'], ['klima', 'pack', 'Conditioned air']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join() + S.preset;
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'flowing' : 'stopped') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'fluegelspitze', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'rumpffahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd_g', 'hyd_y', 'zapfluft', 'klima', 'elektrik', 'apu'];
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
    if (m.alphaTest && h.uv && h.object.userData.sub === 'Outer skin') { /* Fenster sind Löcher: trotzdem Rumpf */ }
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
/* ====================== RUNDGANG: DIE BESONDERHEITEN DER A380 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'The largest passenger aircraft', tag: 'Dimensions', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'The A380 is 72.7 m long, almost 80 m wide and 24 m high, and it has two passenger decks along its whole length. For comparison, the orange outline shows an A321neo at the same stopping point.',
    html: '<p>The A380-800 first flew in 2005 and entered service with Singapore Airlines in 2007. Exactly 251 were built up to 2021, most of them for Emirates. The span stayed just under 80 m so the A380 fits the airports\' 80 m box (ICAO aerodrome code F).</p><dl class="facts"><div><dt>Length</dt><dd>72.73 m</dd></div><div><dt>Wingspan</dt><dd>79.75 m</dd></div><div><dt>Height</dt><dd>24.1 m</dd></div><div><dt>Maximum take-off mass</dt><dd>up to 575 t</dd></div><div><dt>Engines</dt><dd>4 × Trent 900 or GP7200</dd></div></dl><ul class="exam"><li>Code F: span 65 to 80 m, main gear track up to 16 m.</li><li>ICAO wake turbulence category: Super (J), larger separation behind it.</li></ul>' },
  { name: 'Two full decks', tag: '53', view: 'side', preset: 'aussen', set: { phase: 'park', doorCmd: 1 },
    kurz: 'Unlike the 747, the A380 has two decks along its whole length. That is why the fuselage is not a circle but a tall oval: 7.14 m wide and 8.41 m high.',
    html: '<p>The main and upper decks each have their own doors: five below and three above on each side, 16 in all. The upper deck doors are almost 8 m above the ground; their escape slides are correspondingly long. At the front a wide straight staircase leads up, at the rear a spiral staircase. The cockpit lies between the decks.</p><dl class="facts"><div><dt>Doors</dt><dd>5 below, 3 above per side</dd></div><div><dt>Sill height</dt><dd>below about 5.1 m, above about 7.9 m</dd></div><div><dt>Fuselage</dt><dd>7.14 × 8.41 m</dd></div></dl><p>With Fuselage cut › Cross and the slider you can see how upper deck, main deck and cargo hold lie on top of each other.</p>' },
  { name: 'Huge wing with wingtip fence', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The wing has an area of 845 m² and is over 2 m thick at the root. There is no winglet at the end but a small fence, so the span stays below 80 m.',
    html: '<p>For the size of the A380 the span is rather short; that is why the wing is very deep and thick. This gives a lot of room for fuel, but also drag. The wingtip fence extends up and down and weakens the tip vortex.</p><ul class="exam"><li>Higher aspect ratio ⇒ less induced drag; the A380 has a comparatively low aspect ratio of about 7.5.</li><li>Sweep about 33.5° at 25 % chord ⇒ cruise Mach 0.85, MMO 0.89.</li><li>The ailerons deflect symmetrically in gusts and so relieve the wing (load alleviation).</li></ul>' },
  { name: 'Four Trent 900 engines', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true, true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'The Trent 900 is a three-shaft engine with a 2.95 m fan. Only the two inner engines have thrust reversers.',
    html: '<p>The nacelle is transparent here: you can see the spinner, 24 titanium fan blades, guide vanes, the compressors, the combustor and the turbines. On the Trent the fan turns alone with the low-pressure shaft (N1); the intermediate- and high-pressure parts run on their own shafts.</p><dl class="facts"><div><dt>Thrust</dt><dd>70,000 to 76,500 lbf per engine</dd></div><div><dt>Fan</dt><dd>2.95 m, 24 blades</dd></div><div><dt>Numbers</dt><dd>1 left outer to 4 right outer</dd></div></dl><ul class="exam"><li>Thrust reversers on 2 and 3 only: the outer engines hang over the runway edge and would ingest foreign objects; it also saves weight.</li><li>Critical engine in a failure: an outer one, because its lever arm is largest.</li></ul>' },
  { name: 'High lift: droop noses, slats, flaps', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true },
    kurz: 'For landing (CONF FULL) the droop noses hinge down inboard, six slats extend outboard, and three Fowler flaps per side move back and down.',
    html: '<p>The flap lever has five positions: 1, 1+F, 2, 3 and FULL. In 1 only the slats extend, from 1+F also the flaps. The inboard droop noses hinge down without a gap, the outboard slats open a gap.</p><dl class="facts"><div><dt>VFE</dt><dd>1: 263 kt, 1+F: 222, 2: 220, 3: 196, FULL: 182</dd></div><div><dt>Spoilers</dt><dd>8 per side</dd></div><div><dt>Ailerons</dt><dd>3 per side</dd></div></dl><ul class="exam"><li>Slat: opens a gap at the nose, raises the maximum lift coefficient and the critical angle of attack.</li><li>Fowler flap: first increases the area, then the camber.</li></ul>' },
  { name: '22 wheels on five gears', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The nose gear, two wing gears and two body gears carry 22 wheels in all. The rear axle of the body gears steers in tight turns.',
    html: '<p>The wing gears have four wheels each, the body gears six each. This spreads up to 575 t so that the runway loading is no higher than that of a 747. The wing gears retract inwards, the body gears rearwards into the fuselage. Of the 20 main wheels, 16 are braked.</p><dl class="facts"><div><dt>Wing gear track</dt><dd>12.46 m</dd></div><div><dt>Body gear track</dt><dd>5.26 m</dd></div><div><dt>Main tyres</dt><dd>1400 × 530 R23</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit between the decks', tag: '31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The pilots sit about 7 m above the ground, between the main and upper decks. They fly with sidesticks; the controls are like the rest of the Airbus family.',
    html: '<p>Eight identical screens, two multifunction displays with keyboard and trackball instead of the old FMS control units, and two onboard information screens on the outside. The flight controls are fly-by-wire with flight envelope protection (normal law).</p><ul class="exam"><li>Long aircraft: the main gear is almost 30 m behind the pilots. When taxiing, overshoot the turn by a wide margin, otherwise the gear cuts the corner; taxi cameras help.</li><li>Cross crew qualification: short conversion between A380 and A350 possible.</li></ul>' },
  { name: 'Two decks and cargo', tag: '25', view: 'topf', preset: 'oberdeck', set: { phase: 'park' },
    kurz: 'Upper deck cut open: business class at the front, economy 2-4-2 at the rear. Below on the main deck economy sits ten abreast, with containers underneath.',
    html: '<p>With Fuselage cut › Main deck you see first class at the front, the straight staircase behind door 1 and economy 3-4-3. At the rear a spiral staircase leads up. The cabin is quiet because the engines hang far from the fuselage.</p><p>The view Camera › Upper deck puts the viewer on the upper deck.</p>' },
  { name: 'Systems overview', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Only two hydraulic systems, but at 5,000 psi, with electric actuators as backup. Plus eleven tanks, four variable frequency generators, two packs and the APU.',
    html: '<p>The A380 is the first Airbus airliner with the 2H/2E architecture: two hydraulic systems (green left, yellow right) and two electrical networks, which can also move control surfaces through EHA and EBHA.</p><ul class="exam"><li>Hydraulics: 5,000 psi, two pumps per engine, electric pumps on the ground.</li><li>Fuel: no centre tank; five tanks per wing, plus the trim tank in the horizontal stabilizer.</li><li>Electricity: 4 VFG with 360 to 800 Hz, 2 APU generators, external power, RAT.</li></ul><p>In Model mode, engines, APU, external power and electric pumps can be switched individually under Controls.</p>' }
];
const MODE_TABS = { model: ['Parts', 'Info', 'Controls', 'View'], sys: ['Stations', 'Explanation', 'Controls', 'View'] };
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
  gear: () => '<button type="button" class="btn prim" data-a="gear">' + (A.gearCmd ? 'Retract gear' : 'Extend gear') + '</button>'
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
  docEl.innerHTML = '<div class="dh"><div><p class="ata" style="--c:#ffb224"><i></i>Station ' + (i + 1) + ' of ' + TOUR.length + ' · ' + esc(d.tag) + '</p><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p>' + (d.act ? '<div class="demo">' + STOP_ACTS[d.act]() + '</div>' : '') + d.html +
    '<button type="button" class="btn" data-a="ctl" style="width:100%">Open controls</button>';
  docEl.scrollTop = 0; nextBar();
}
/* Weiter-Leiste: steht fest unter dem Seitenfeld (auf dem Handy über der Reiterleiste) und ist in jedem Reiter sichtbar und bedienbar.
   Im Reiter Tour blättert sie die Stationen, in den anderen Reitern führt sie zur Station zurück. */
const NX = document.createElement('div'); NX.className = 'rl-away a380-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
function nextBar() {
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '', d = S.stop, i = TOUR.indexOf(d);
  if (tab === 'controls' && S.mode === 'sys' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';   // sonst bliebe der Reiter Controls aus der Tour heraus leer
  if (tab === 'systems' && S.mode === 'sys' && document.body.dataset.rp === 'ctl') delete document.body.dataset.rp;
  const on = !!d && i >= 0; NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === 'systems', p = TOUR[i - 1], n = TOUR[i + 1], no = k => 'Station ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), d.name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + TOUR.length + '</small><b>' + esc(d.name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || TOUR[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, at = document.querySelector('.ar-tab[aria-selected=true]');
  if ((!at || at.dataset.tab !== 'systems') && window.Rahmen && Rahmen.show) Rahmen.show('systems');
  if (S.mode !== 'sys') setMode('sys');
  showStop(TOUR[k]); nextBar();
  if (PHONE.matches) window.scrollBy({ top: docEl.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' });
  else { const pn = document.querySelector('[data-panel=systems]'); if (pn) pn.scrollTop = 0; }
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
docEl.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, i = TOUR.indexOf(S.stop);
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
window.A380 = {
  camera, controls, scene, renderer, comps, byId, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, setMode, showStop, TOUR, setCompare, flyView,
  touch: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.A380.dbg = { NOSE, fpt, tOf, tOfZ, halfW, FT, FB, FW, sec, CWIN, s3, W, HT, VT, gnd, root, ENV, foilPt };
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
var fl = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('700 40px "Montserrat"'), document.fonts.load('600 40px "Montserrat"')]) : Promise.resolve();
Promise.race([fl, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { requestAnimationFrame(function () { setTimeout(start, 30); }); }, function () { setTimeout(start, 30); });
})();
