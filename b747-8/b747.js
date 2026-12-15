/* Boeing 747-8, interaktives Lehrmodell */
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
/* Bodenlage nach Boeing (Bild 4.4): im Stand rund 0,5° kopflastig; unter der Mitte des Hauptfahrwerks liegt der Boden 5,76 m unter der Rumpfmitte.
   Das Vorfeld wird darum um GPITCH gegen das Flugzeug geneigt (siehe 01b-env). */
const GPITCH = 0.0087, GY = -5.76 + GPITCH * 37.40;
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
   Achsen: x nach hinten (0 = Radomspitze), y nach oben (0 = Mitte des Hauptdeck-Rumpfs), z nach links (Backbord).
   Boeing 747-8 (Intercontinental): Gesamtlänge 76,25 m, Rumpf 74,22 m, Rumpfbreite 6,50 m, Rumpf mit Buckel 7,84 m hoch.
   Quelle: Boeing «747-8 Airplane Characteristics for Airport Planning» D6-58326-3 Rev E (Jan. 2026): Seitenansicht Bild 2.3.2,
   Draufsicht 1:500 Bild 9.1.2, Querschnitt Bild 2.5.2, Türpositionen Bild 2.7.1, Pilotenauge Bild 4.4.
   Oberkante FT, Unterkante FB und halbe Breite FW sind aus den Zeichnungen abgegriffen und über u = Wurzel(x) geglättet (Abweichung
   zur Zeichnung höchstens 4 cm). Der Querschnitt hat eine untere Hälfte (fast kreisrund) und eine obere Hälfte, die im Buckel zu dem
   eiförmigen Profil aus Bild 2.5.2 wird: Die Seitenwände des Oberdecks laufen schräg nach innen, oben ein runder Scheitel. */
const LEN = 74.22, LOA = 76.25;           // Rumpflänge; Gesamtlänge bis zur Hinterkante der Seitenflossenspitze
const FT_T = [[0.0,0.0219],[0.001,0.0541],[0.003,0.0826],[0.006,0.1059],[0.01,0.1257],[0.016,0.1422],[0.022,0.1562],[0.031,0.1682],[0.04,0.1788],[0.051,0.1886],[0.062,0.1982],[0.076,0.2082],[0.09,0.2193],[0.106,0.2319],[0.122,0.2467],[0.141,0.2643],[0.16,0.2853],[0.181,0.3103],[0.203,0.3399],[0.226,0.3738],[0.25,0.4113],[0.276,0.4515],[0.302,0.4934],[0.331,0.5361],[0.36,0.5788],[0.391,0.6205],[0.422,0.6604],[0.456,0.698],[0.49,0.7335],[0.526,0.7672],[0.562,0.7994],[0.601,0.8304],[0.64,0.8604],[0.681,0.8898],[0.723,0.9189],[0.766,0.9478],[0.81,0.977],[0.856,1.0066],[0.902,1.0369],[0.951,1.0679],[1.0,1.0996],[1.051,1.1317],[1.103,1.1645],[1.156,1.1976],[1.21,1.2313],[1.266,1.2652],[1.323,1.2995],[1.381,1.3341],[1.44,1.3689],[1.501,1.4038],[1.562,1.4389],[1.626,1.4741],[1.69,1.5092],[1.756,1.5444],[1.823,1.5795],[1.891,1.6146],[1.96,1.6499],[2.031,1.6853],[2.103,1.7209],[2.176,1.7568],[2.25,1.7931],[2.326,1.8298],[2.402,1.867],[2.481,1.9047],[2.56,1.943],[2.641,1.982],[2.723,2.0218],[2.806,2.0623],[2.89,2.1037],[2.976,2.1461],[3.062,2.1894],[3.151,2.2338],[3.24,2.2793],[3.331,2.326],[3.422,2.374],[3.516,2.4233],[3.61,2.4739],[3.706,2.5259],[3.803,2.5793],[3.901,2.6341],[4.0,2.6903],[4.101,2.7479],[4.202,2.807],[4.306,2.8675],[4.41,2.9295],[4.516,2.9944],[4.622,3.0647],[4.731,3.1429],[4.84,3.2316],[4.951,3.3301],[5.062,3.4332],[5.176,3.5357],[5.29,3.6323],[5.406,3.7205],[5.522,3.8008],[5.641,3.8735],[5.76,3.9392],[5.881,3.9982],[6.003,4.0511],[6.126,4.0982],[6.25,4.1402],[6.376,4.1774],[6.503,4.2103],[6.631,4.2394],[6.76,4.2652],[6.891,4.288],[7.022,4.3084],[7.156,4.3268],[7.29,4.3437],[7.426,4.3592],[7.562,4.3736],[7.701,4.3867],[7.84,4.3986],[7.981,4.4094],[8.123,4.4191],[8.266,4.4278],[8.41,4.433],[23.5,4.433],[24.0,4.4281],[24.5,4.4093],[25.0,4.3871],[25.5,4.3611],[26.0,4.3312],[26.5,4.2973],[27.0,4.2591],[27.5,4.217],[28.0,4.1712],[28.5,4.1221],[29.0,4.07],[29.5,4.0153],[30.0,3.9582],[30.5,3.8991],[31.0,3.8384],[31.5,3.7766],[32.0,3.7148],[32.5,3.6541],[33.0,3.5959],[33.5,3.5411],[34.0,3.4899],[34.5,3.4423],[35.0,3.4],[35.5,3.4],[69.5,3.398],[70.0,3.3496],[71.5,3.3496],[72.0,3.3486],[72.5,3.2931],[73.0,3.1847],[73.5,3.0071],[74.22,2.3806]];
const FB_T = [[0.0,0.0219],[0.051,0.0219],[0.062,-0.055],[0.076,-0.1385],[0.09,-0.1978],[0.106,-0.2317],[0.122,-0.2469],[0.141,-0.2502],[0.181,-0.2502],[0.203,-0.2578],[0.226,-0.278],[0.25,-0.3076],[0.276,-0.3446],[0.302,-0.3868],[0.331,-0.4323],[0.36,-0.479],[0.391,-0.5247],[0.422,-0.5677],[0.456,-0.6066],[0.49,-0.642],[0.526,-0.6742],[0.562,-0.7039],[0.601,-0.7313],[0.64,-0.7571],[0.681,-0.7817],[0.723,-0.8056],[0.766,-0.8292],[0.81,-0.853],[0.856,-0.8775],[0.902,-0.9031],[0.951,-0.9297],[1.0,-0.9573],[1.051,-0.9858],[1.103,-1.015],[1.156,-1.045],[1.21,-1.0756],[1.266,-1.1068],[1.323,-1.1385],[1.381,-1.1705],[1.44,-1.203],[1.501,-1.2356],[1.562,-1.2685],[1.626,-1.3014],[1.69,-1.3344],[1.756,-1.3674],[1.823,-1.4002],[1.891,-1.4329],[1.96,-1.4656],[2.031,-1.4981],[2.103,-1.5305],[2.176,-1.5628],[2.25,-1.5949],[2.326,-1.6269],[2.402,-1.6587],[2.481,-1.6904],[2.56,-1.722],[2.641,-1.7533],[2.723,-1.7845],[2.806,-1.8155],[2.89,-1.8464],[2.976,-1.877],[3.062,-1.9075],[3.151,-1.9377],[3.24,-1.9677],[3.331,-1.9975],[3.422,-2.0271],[3.516,-2.0565],[3.61,-2.0856],[3.706,-2.1145],[3.803,-2.1431],[3.901,-2.1715],[4.0,-2.1997],[4.101,-2.2275],[4.202,-2.2552],[4.306,-2.2825],[4.41,-2.3096],[4.516,-2.3365],[4.622,-2.3631],[4.731,-2.3893],[4.84,-2.4154],[4.951,-2.4411],[5.062,-2.4666],[5.176,-2.4918],[5.29,-2.5168],[5.406,-2.5414],[5.522,-2.5657],[5.641,-2.5898],[5.76,-2.6136],[5.881,-2.6371],[6.003,-2.6603],[6.126,-2.6832],[6.25,-2.7058],[6.376,-2.7281],[6.503,-2.75],[6.631,-2.7717],[6.76,-2.7931],[6.891,-2.8142],[7.022,-2.8349],[7.156,-2.8553],[7.29,-2.8755],[7.426,-2.8953],[7.562,-2.9147],[7.701,-2.9339],[7.84,-2.9527],[7.981,-2.9712],[8.123,-2.9894],[8.266,-3.0072],[8.41,-3.0247],[8.556,-3.0418],[8.703,-3.0586],[8.851,-3.0751],[9.0,-3.0912],[9.151,-3.107],[9.303,-3.1224],[9.456,-3.1374],[9.61,-3.1521],[9.766,-3.1664],[9.922,-3.1803],[10.081,-3.1939],[10.24,-3.2071],[10.5,-3.2212],[11.0,-3.2572],[11.5,-3.2892],[12.0,-3.3176],[12.5,-3.3424],[13.0,-3.3639],[13.5,-3.3823],[14.0,-3.405],[14.5,-3.422],[15.0,-3.429],[15.5,-3.43],[49.5,-3.43],[50.0,-3.4107],[50.5,-3.3648],[51.0,-3.3154],[51.5,-3.2625],[52.0,-3.206],[52.5,-3.1457],[53.0,-3.0816],[53.5,-3.0137],[54.0,-2.9416],[54.5,-2.8655],[55.0,-2.7852],[55.5,-2.7006],[56.0,-2.6116],[56.5,-2.5181],[57.0,-2.42],[57.5,-2.3173],[58.0,-2.2106],[58.5,-2.1013],[59.0,-1.9904],[59.5,-1.8793],[60.0,-1.7691],[60.5,-1.6612],[61.0,-1.5562],[61.5,-1.4532],[62.0,-1.3509],[62.5,-1.248],[63.0,-1.1433],[63.5,-1.0366],[64.0,-0.9281],[64.5,-0.8181],[65.0,-0.7071],[65.5,-0.5952],[66.0,-0.4828],[66.5,-0.3701],[67.0,-0.2576],[67.5,-0.1454],[68.0,-0.0337],[68.5,0.0772],[69.0,0.1872],[69.5,0.2961],[70.0,0.4037],[70.5,0.5099],[71.0,0.6145],[71.5,0.7172],[72.0,0.818],[72.5,0.917],[73.0,1.0378],[73.5,1.2408],[74.22,2.296]];
const FW_T = [[0.0,-0.016],[0.001,0.0049],[0.003,0.0269],[0.006,0.0487],[0.01,0.0712],[0.016,0.0937],[0.022,0.1168],[0.031,0.14],[0.04,0.1637],[0.051,0.1875],[0.062,0.2117],[0.076,0.2361],[0.09,0.2608],[0.106,0.2857],[0.122,0.3109],[0.141,0.3362],[0.16,0.3619],[0.181,0.3877],[0.203,0.4137],[0.226,0.4399],[0.25,0.4663],[0.276,0.4929],[0.302,0.5196],[0.331,0.5464],[0.36,0.5735],[0.391,0.6006],[0.422,0.6278],[0.456,0.6551],[0.49,0.6826],[0.526,0.7101],[0.562,0.7377],[0.601,0.7654],[0.64,0.7931],[0.681,0.8209],[0.723,0.8487],[0.766,0.8765],[0.81,0.9043],[0.856,0.9322],[0.902,0.96],[0.951,0.9878],[1.0,1.0156],[1.051,1.0433],[1.103,1.0711],[1.156,1.0987],[1.21,1.1263],[1.266,1.1538],[1.323,1.1812],[1.381,1.2085],[1.44,1.2357],[1.501,1.2628],[1.562,1.2897],[1.626,1.3165],[1.69,1.3432],[1.756,1.3697],[1.823,1.396],[1.891,1.4221],[1.96,1.4481],[2.031,1.4739],[2.103,1.4995],[2.176,1.5249],[2.25,1.5501],[2.326,1.5752],[2.402,1.6001],[2.481,1.6249],[2.56,1.6495],[2.641,1.674],[2.723,1.6984],[2.806,1.7226],[2.89,1.7468],[2.976,1.7708],[3.062,1.7947],[3.151,1.8185],[3.24,1.8423],[3.331,1.8659],[3.422,1.8895],[3.516,1.913],[3.61,1.9364],[3.706,1.9598],[3.803,1.9832],[3.901,2.0064],[4.0,2.0296],[4.101,2.0527],[4.202,2.0758],[4.306,2.0987],[4.41,2.1216],[4.516,2.1443],[4.622,2.167],[4.731,2.1896],[4.84,2.2121],[4.951,2.2344],[5.062,2.2567],[5.176,2.2788],[5.29,2.3008],[5.406,2.3226],[5.522,2.3444],[5.641,2.366],[5.76,2.3874],[5.881,2.4087],[6.003,2.4299],[6.126,2.4509],[6.25,2.4717],[6.376,2.4924],[6.503,2.5129],[6.631,2.5333],[6.76,2.5534],[6.891,2.5734],[7.022,2.5932],[7.156,2.6128],[7.29,2.6323],[7.426,2.6515],[7.562,2.6705],[7.701,2.6893],[7.84,2.7079],[7.981,2.7263],[8.123,2.7444],[8.266,2.7624],[8.41,2.7801],[8.556,2.7975],[8.703,2.8148],[8.851,2.8317],[9.0,2.8485],[9.151,2.865],[9.303,2.8812],[9.456,2.8972],[9.61,2.9129],[9.766,2.9283],[9.922,2.9435],[10.081,2.9584],[10.24,2.973],[10.5,2.9912],[11.0,3.0333],[11.5,3.0716],[12.0,3.1059],[12.5,3.136],[13.0,3.1619],[13.5,3.1836],[14.0,3.2015],[14.5,3.2161],[15.0,3.2276],[15.5,3.2365],[16.0,3.2429],[16.5,3.2474],[17.0,3.25],[52.5,3.25],[53.0,3.2445],[53.5,3.2336],[54.0,3.222],[54.5,3.2097],[55.0,3.1934],[55.5,3.1651],[56.0,3.1257],[56.5,3.0793],[57.0,3.03],[57.5,2.9794],[58.0,2.927],[58.5,2.8724],[59.0,2.8149],[59.5,2.7541],[60.0,2.6895],[60.5,2.6206],[61.0,2.5477],[61.5,2.4711],[62.0,2.3913],[62.5,2.3087],[63.0,2.2239],[63.5,2.1371],[64.0,2.0489],[64.5,1.9596],[65.0,1.8698],[65.5,1.7799],[66.0,1.6902],[66.5,1.6013],[67.0,1.5136],[67.5,1.4274],[68.0,1.3427],[68.5,1.2584],[69.0,1.1737],[69.5,1.0878],[70.0,0.9996],[70.5,0.9083],[71.0,0.813],[71.5,0.7128],[72.0,0.6067],[72.5,0.4939],[73.0,0.3734],[73.5,0.2443],[74.22,0.0416]];
const tabFn = a => { const f = pchip(a.map(p => [Math.sqrt(p[0]), p[1]])); return x => f(Math.sqrt(clamp(x, 0, LEN))); };
const FT = tabFn(FT_T), FB = tabFn(FB_T), FW0 = tabFn(FW_T), FW = x => Math.max(0, FW0(x));
/* Höhe der grössten Breite: im ganzen Rumpf auf Mitte Hauptdeck, im Heckkonus steigt sie mit */
const YC = x => x <= 52 ? 0 : sstep(52, 62, x) * (FT(x) + FB(x)) / 2;
/* Profil des Buckels (Bild 2.5.2): halbe Breite relativ zur grössten Breite über der Höhe q (0 = grösste Breite, 1 = Scheitel) */
const HUMP = pchip([[0, 1], [0.0915, 0.994], [0.153, 0.982], [0.215, 0.966], [0.277, 0.938], [0.339, 0.902], [0.40, 0.858], [0.462, 0.818], [0.524, 0.775], [0.586, 0.735], [0.648, 0.694], [0.709, 0.652], [0.771, 0.598], [0.832, 0.532], [0.894, 0.438], [0.956, 0.294], [0.985, 0.17], [1, 0]]);
const ELL = q => Math.sqrt(Math.max(0, 1 - q * q));
function sec(x) {
  const t = FT(x), b = FB(x), yc = YC(x), w = Math.max(1e-4, FW(x)), hu = Math.max(1e-4, t - yc), hl = Math.max(1e-4, yc - b);
  return { w, yc, hu, hl, k: clamp((hu / w - 1.07) / (1.345 - 1.07), 0, 1) };
}
/* Breitenfaktor über der Höhe q (0..1): unten Ellipse, oben je nach Buckelanteil k zwischen Ellipse und Buckelprofil */
const prof = (s, q, up) => { q = clamp(q, 0, 1); return up && s.k > 0 ? lerp(ELL(q), Math.max(0, HUMP(q)), s.k) : ELL(q); };
function profInv(s, r, up) { if (r >= 1) return 0; if (r <= 0) return 1; let a = 0, b = 1; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (prof(s, m, up) > r) a = m; else b = m; } return (a + b) / 2; }
/* Punkt auf der Rumpfhaut: t = Umfangswinkel (0 = links, PI/2 = oben, PI = rechts, -PI/2 = unten), off = Abstand nach aussen */
function fptS(x, s, t) { const st = Math.sin(t), up = st >= 0, q = Math.abs(st), sg = Math.cos(t) >= 0 ? 1 : -1; return [x, s.yc + (up ? s.hu : -s.hl) * q, sg * s.w * prof(s, q, up)]; }
function fpt(x, t, off) {
  const s = sec(x), p = fptS(x, s, t);
  if (off) { const e = 1e-3, a = fptS(x, s, t + e), b = fptS(x, s, t - e), dy = a[1] - b[1], dz = a[2] - b[2], l = Math.hypot(dy, dz) || 1; p[1] += off * dz / l; p[2] -= off * dy / l; }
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
const FLOOR = -0.66;                      // Oberkante Hauptdeck-Boden (Türschwellen 4,8 bis 5,2 m über Grund, Boeing Bild 2.3.2)
const UFLOOR = 1.97;                      // Boden des Oberdecks und des Cockpits
const CFLOOR = -2.75;                     // Frachtraumboden (Schwelle der Frachttüren 2,75 bis 3,1 m über Grund)
const XN = 12.0;                          // Stoss zwischen Bugsektion (eigene, feinere Textur) und Rumpf
const skinUV = (xx, t) => [(xx - XN) / (LEN - XN), (t + PI / 2) / TAU];
const noseUV = (xx, t) => [xx / XN, (t + PI / 2) / TAU];
/* Fahrwerk (Boeing Bild 2.2.2): Bugrad 7,74 m hinter der Nase; Radstand 29,66 m bis zur Mitte zwischen Flügel- und Rumpffahrwerk,
   die 3,07 m auseinander stehen */
const GEARX = { nose: 7.74, wing: 35.87, body: 38.94, main: 37.40 };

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
  txt('B747-8', STAND.stopX - 1.3, -3.2, 0.9, YEL, -PI / 2);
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
const HZ = pchip([[3.0, -2.72], [6, -2.36], [10, -2.10], [16, -1.98], [26, -1.92], [40, -1.86], [50, -1.80], [53.2, -1.58], [55.5, -0.95], [57.5, 0.52], [59.5, 2.15], [61.2, 3.45], [62.6, 4.6], [76, 4.8]]);
const HZW = x => 0.14 + 0.72 * sstep(30, 57, x);                   // Höhe des hellblauen Bands darüber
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
/* Türen nach dem Boeing-Flughafenhandbuch (D6-58326-3, Bild 2.7.1): Mitte x ab Nase. Fünf Türpaare auf dem Hauptdeck,
   Öffnung 1,07 × 1,93 m (Tür 1,19 m breit); dazu je Seite eine kleinere Tür im Oberdeck (Notausstieg, Seitenansicht Bild 2.3.2). */
const DOORS = [9.5, 22.9, 34.7, 46.3, 60.8].map((x, i) => ({ n: i + 1, x, w: 1.07, h: 1.93, y0: FLOOR + 0.02 }));
DOORS.push({ n: 'O', x: 15.35, w: 0.86, h: 1.62, y0: UFLOOR + 0.03, up: true });
DOORS.forEach(d => { d.y1 = d.y0 + d.h; });
/* Frachttüren auf der rechten Seite (Bild 2.7.1, 2.7.4 bis 2.7.6): vorn Mitte 13,3 m, hinten 50,67 m, je 2,64 × 1,68 m; Bulk 54,28 m, 1,12 × 1,19 m */
const CARGO = [{ x0: 11.98, x1: 14.62, y0: CFLOOR + 0.02, y1: CFLOOR + 1.70, nm: 'Vordere Frachttür' }, { x0: 49.35, x1: 51.99, y0: CFLOOR + 0.02, y1: CFLOOR + 1.70, nm: 'Hintere Frachttür' }, { x0: 53.72, x1: 54.84, y0: -2.55, y1: -1.36, nm: 'Bulk-Frachttür' }];
/* Kabinenfenster: Teilung 0,508 m (Spantabstand 20 Zoll), 0,25 × 0,38 m; Gruppen in der Boeing-Seitenansicht (Bild 2.3.2) ausgezählt.
   Jeweils [x des ersten Fensters, Anzahl]. WINU: Fenster des Oberdecks im Buckel. */
const WIN = { y0: FLOOR + 0.82, y1: FLOOR + 1.20, w: 0.25 }, WINX = [];
[[1.59, 14], [10.76, 22], [24.01, 12], [30.61, 1], [31.62, 1], [32.64, 2], [36.5, 16], [47.39, 25]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * 0.508); });
const WINU = { y0: UFLOOR + 0.88, y1: UFLOOR + 1.26, w: 0.25 }, WINUX = [];
[[9.76, 10], [16.36, 20]].forEach(g => { for (let i = 0; i < g[1]; i++) WINUX.push(g[0] + i * 0.508); });
/* Cockpitfenster der linken Seite (Seitenansicht Bild 2.3.2: Fensterband 3,06 bis 3,56 m über der Rumpfmitte, x 4,85 bis 6,44 m;
   Pfosten bei 5,35 und 6,03 m). Das Cockpit liegt im Buckel über dem Hauptdeck: Frontscheibe (Nr. 1) auf der schrägen Nase,
   dahinter Seitenfenster Nr. 2 und Nr. 3. Ecken als x mit Höhe y oder Abstand z von der Mitte. */
const CW_DEF = [
  { n: 'Frontscheibe', p: [{ x: 4.80, z: 0.07 }, { x: 5.05, y: 3.10 }, { x: 5.32, y: 3.08 }, { x: 5.55, y: 3.50 }, { x: 5.25, z: 0.07 }] },
  { n: 'Seitenfenster 2', p: [{ x: 5.42, y: 3.07 }, { x: 5.96, y: 2.97 }, { x: 5.98, y: 3.50 }, { x: 5.64, y: 3.52 }] },
  { n: 'Seitenfenster 3', p: [{ x: 6.08, y: 2.96 }, { x: 6.42, y: 2.97 }, { x: 6.42, y: 3.44 }, { x: 6.08, y: 3.50 }] }
];
const s3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
function outline(def, r) {
  const P = def.p.map(p => [p.x, p.z != null ? tOfZ(p.x, p.z, true) : tOf(p.x, p.y, 1)]), n = P.length, out = [];
  /* Kanten als gerade Strecken im Raum, auf die Haut gelegt: ebene Scheiben haben gerade Kanten, von aussen wie von innen */
  const d3 = (a, b) => s3(a[0], a[1]).distanceTo(s3(b[0], b[1])), mix = (a, b, k) => { const q = s3(a[0], a[1]).lerp(s3(b[0], b[1]), k); return [q.x, tOfP(q.x, q.y, q.z)]; };
  for (let i = 0; i < n; i++) {
    const v = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], ka = Math.min(0.45, r / d3(v, a)), kb = Math.min(0.45, r / d3(v, b)), pa = mix(v, a, ka), pb = mix(v, b, kb);
    for (let j = 0; j <= 6; j++) { const u = j / 6, q0 = mix(pa, v, u), q1 = mix(v, pb, u); out.push(mix(q0, q1, u)); }
    const e0 = pb, e1 = mix(b, v, Math.min(0.45, r / d3(b, v))), m = Math.max(1, Math.round(d3(e0, e1) / 0.05));
    for (let j = 1; j < m; j++) out.push(mix(e0, e1, j / m));
  }
  const c = out.reduce((m, p) => [m[0] + p[0] / out.length, m[1] + p[1] / out.length], [0, 0]);
  return { n: def.n, P: out, c };
}
const CWIN = CW_DEF.map(d => outline(d, 0.06));
const NLG_BAY = { x0: 5.05, x1: 8.75, hz: 0.66 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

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
  [XN, 20.2, 29.6, 43.2, 56.0, 63.6, 69.8].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 70; x += 2.54) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42, -1.12].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(Math.max(xa, 4.4)), PY(q) - K * 0.7, PX(70) - PX(Math.max(xa, 4.4)), 1.4 * K)));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* schmales Türfenster, in der Boeing-Zeichnung 0,30 m hinter der Türmitte auf Höhe der Kabinenfenster */
      fill(C, rr(d.x - 0.10, d.x + 0.10, d.y0 + 0.86, d.y0 + 1.22, 0.08, side), '#9aa3ad'); fill(C, rr(d.x - 0.078, d.x + 0.078, d.y0 + 0.882, d.y0 + 1.198, 0.07, side), '#101820');
      fill(C, rr(x0 + 0.12, x0 + 0.40, d.y0 + 0.80, d.y0 + 0.90, 0.02, side), '#5b6670');
      stroke(C, rr(x0 + 0.06, x1 - 0.06, d.y0 + 0.02, d.y0 + 0.30, 0.03, side), 'rgba(92,104,118,.35)', 1.6);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.12, side), '#000');
    });
    [[WIN, WINX], [WINU, WINUX]].forEach(G => G[1].forEach(xx => {
      const Wd = G[0]; if (!inX(xx - 0.3, xx + 0.3)) return;
      fill(C, rr(xx - Wd.w / 2 - 0.03, xx + Wd.w / 2 + 0.03, Wd.y0 - 0.03, Wd.y1 + 0.03, 0.125, side), '#c3c9cf');
      fill(C, rr(xx - Wd.w / 2 - 0.012, xx + Wd.w / 2 + 0.012, Wd.y0 - 0.012, Wd.y1 + 0.012, 0.11, side), '#6f7a85');
      fill(A, rr(xx - Wd.w / 2, xx + Wd.w / 2, Wd.y0, Wd.y1, 0.10, side), '#000');
    }));
    if (inX(4.5, 6.6)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(4, 7)) [[5.55, -0.95], [5.75, -0.95], [5.65, -1.2]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  /* APU-Auslass links am Heckkonus */
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, -1), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, -1), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[16.0, 17.4], [26.0, 27.2], [57.5, 58.6]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt: «ATPLReady» zwischen Haupt- und Oberdeckfenstern,
   kleinere Zeile „747-8“ hinter Tür 4 */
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
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 11.4, 0.92, 1.15);
const TYPE = decal([['747-8', LIV.navy, '700']], 50.2, 0.86, 0.46);

let c;
c = comp({
  id: 'rumpf', name: 'Rumpfhaut', short: 'Rumpf', cat: 'Struktur', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 4.3, 1.0],
  text: 'Der Rumpf der 747 ist eine Halbschale aus Aluminium: Haut, Spanten und Stringer. Sein Markenzeichen ist der Buckel: Vorn liegt über dem Hauptdeck ein zweites Deck, das Oberdeck, und darin ganz vorn das Cockpit. Boeing hatte die 747 Ende der 1960er-Jahre so ausgelegt, dass sie als Frachter eine Bugklappe haben kann; deshalb sitzt das Cockpit nicht im Weg, sondern darüber. Die 747-8 ist gegenüber der 747-400 um 5,6 m gestreckt (4,1 m vor und 1,5 m hinter dem Flügel) und hat ein längeres Oberdeck.',
  facts: [['Gesamtlänge', '76,25 m (Rumpf allein 74,22 m)'], ['Rumpfbreite', '6,50 m'], ['Rumpfhöhe mit Buckel', '7,84 m'], ['Kabinenbreite Hauptdeck', 'ca. 6,1 m'], ['Werkstoff', 'Aluminiumlegierungen, Stahl und Titan an hoch belasteten Stellen']],
  parts: ['Aussenhaut', 'Kabinenfenster Hauptdeck', 'Fenster Oberdeck', 'Cockpitscheiben', 'Heckkonus', 'Innenseite']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(1.10, 7.0, 0.05).concat(stepsBy(7.0, XN, 0.2))), TS, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 23.0, 0.5).concat(stepsBy(23.0, 36.5, 0.25), stepsBy(36.5, 50.0, 0.8), stepsBy(50.0, 72.5, 0.3), stepsBy(72.5, LEN, 0.1))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Aussenhaut Bugsektion'); c.add(gN, mIN, null, 'Innenseite der Haut', { cast: false, recv: false });
  c.add(gM, mM, null, 'Aussenhaut'); c.add(gM, mIM, null, 'Innenseite der Haut', { cast: false, recv: false });
  /* Heckschneide: der Konus endet in einer senkrechten Kante */
  c.add(gridGeo([0, 1], TS, (k, t) => { const p = fpt(LEN, t); return k ? [LEN + 0.05, p[1], 0] : p; }), c.m(NIGHT, paint({ side: T.DoubleSide })), null, 'Heckkonus');
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Typenbezeichnung 747-8' : 'Schriftzug ATPLReady', { cast: false });
    });
  });
  /* Scheiben: aussen dunkel spiegelnd, innen fast klar. Kabinenfenster als kleine Felder hinter den Ausschnitten */
  const mG1 = c.m(0x0b131c, { metal: 0.85, rough: 0.05, op: 0.86, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.10, side: T.BackSide });
  mG1.envMapIntensity = 1.5; FUS.glass = [mG1, mG2];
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
  c.add(gCab, mG1, null, 'Kabinenfenster', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Kabinenfenster', { cast: false, recv: false });
  c.add(gCk, mG1, null, 'Cockpitscheiben', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpitscheiben', { cast: false, recv: false });
  c.add(merge(FR), c.m(0x23282e, { metal: 0.3, rough: 0.5, side: T.DoubleSide }), null, 'Fensterrahmen Cockpit', { cast: false });
  /* Mittelpfosten und Scheibenwischer */
  const wip = [];
  SIDES.forEach(side => { const P = [4.83, 4.97, 5.10, 5.22].map(x => s3(x, tOfZ(x, 0.17 * side, true), 0.028)); wip.push(rod(P[0], P[1], 0.011, 6), rod(P[1], P[3], 0.007, 5), rod(P[1].clone().add(V(0, 0, 0.012 * side)), P[3].clone().add(V(0, 0, 0.012 * side)), 0.009, 5), sph(0.025, P[0].x, P[0].y, P[0].z)); });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Scheibenwischer', { cast: false });
  /* Heck: Auslass der APU in der Spitze des Heckkonus */
  c.add(merge([cyl(0.30, 0.30, 0.10, 'x', LEN + 0.02, YC(LEN), 0, 24), cyl(0.24, 0.24, 0.12, 'x', LEN + 0.03, YC(LEN), 0, 24)]), c.m(0x8d949b, { metal: 0.7, rough: 0.4 }), null, 'APU-Auslass');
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
const RADAR = new T.Group(); RADAR.position.set(0.95, 0.02, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.42, 0.42, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Türen', short: 'Türen', cat: 'Kabine und Fracht', ata: '52', color: 0xe2e6ea, cast: true, anchor: [22.9, 0.6, 3.3],
  text: 'Die 747-8 hat je Seite fünf grosse Türen auf dem Hauptdeck (Öffnung 1,07 × 1,93 m) und eine kleinere Tür im Oberdeck. Die Türen sind Stopfentüren: Der Kabinendruck presst sie in den Rahmen. Zum Öffnen heben sie sich, schwenken nach aussen und gleiten nach vorn an den Rumpf; auf der 747 laufen sie dabei an der Decke entlang nach oben weg. Unten rechts liegen die Frachttüren für den vorderen und hinteren Frachtraum und den Bulk-Raum.',
  facts: [['Türen Hauptdeck', '1,07 × 1,93 m, je Seite 5'], ['Türschwelle', '4,8 bis 5,2 m über Grund'], ['Oberdeck', 'je Seite 1 Tür (Notausstieg)'], ['Frachttür vorn und hinten', 'je 2,64 × 1,68 m'], ['Bulk-Frachttür', '1,12 × 1,19 m'], ['Notrutschen', 'in jeder Tür, doppelspurig; Oberdeck einspurig']],
  parts: ['Kabinentüren 1–5', 'Oberdecktüren', 'Frachttüren', 'Notrutschenpakete']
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
    const tTop = tOf((d.x0 + d.x1) / 2, d.y1, -1), A = fv3(d.x0, tTop, 0.01), B = fv3(d.x1, tTop, 0.01);
    const p = pivot(c.g, B, A); const vs = range(0, 1, 10), tt = (xx, v) => lerp(tOf(xx, d.y0, -1), tOf(xx, d.y1, -1), v);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true, uv: (xx, v) => skinUV(xx, tt(xx, v)) }), mC, p.inner, d.nm);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true }), mIn, p.inner, d.nm);
    ANIM.cargo.push(p);
  });
})();

c = comp({
  id: 'verkleidung', name: 'Flügel-Rumpf-Verkleidung', short: 'Verkleidung', cat: 'Struktur', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [33, -3.4, 2.8],
  text: 'Die grosse Bauchverkleidung glättet den Übergang zwischen Flügel und Rumpf. Darunter liegen der Mittelflügelkasten, die Schächte der Flügel- und Rumpffahrwerke, drei Klimaaggregate (Packs) und viele Leitungen. Sie besteht aus leichten Verbund-Paneelen und trägt keine Lasten.',
  facts: [['Länge', 'ca. 22 m'], ['Werkstoff', 'Verbund-Sandwich'], ['Darunter', 'Mittelflügelkasten, Fahrwerksschächte, 3 Packs']],
  parts: ['Bauchverkleidung', 'Wartungsklappen']
});
(function () {
  /* Umriss aus der Boeing-Seitenansicht (Bild 2.3.2): Bauch bis 0,2 m unter dem Rumpf, vorn weich aus dem Kiel, hinten in eine Spitze */
  const yb = pchip([[20.5, -3.05], [23.0, -3.32], [26.0, -3.47], [29.0, -3.56], [32.5, -3.64], [39.5, -3.66], [41.3, -3.58], [43.0, -3.42], [45.0, -3.12], [46.4, -2.8]]);
  const yt = pchip([[20.5, -1.6], [38.5, -1.6], [41.5, -1.85], [44.0, -2.2], [46.4, -2.55]]);
  const wd = pchip([[20.5, 2.6], [23.0, 3.1], [26.0, 3.45], [29.0, 3.62], [33.0, 3.70], [40.0, 3.70], [42.5, 3.5], [44.5, 3.1], [46.4, 2.5]]);
  const secs = stepsBy(20.5, 46.4, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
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


/* ---------- Flügel der 747-8 (Station s = Abstand von der Rumpfmitte, linke Seite) ----------
   Grundriss aus der Boeing-Draufsicht Bild 4.6 (Sichtfeld aus dem Cockpit), mit den Boeing-Massen geprüft: Spannweite 68,40 m,
   Vorderkante rund 41° gepfeilt, Hinterkante mit Knick hinter dem inneren Triebwerk, nach hinten ausgezogene Spitze (Raked Wingtip)
   bis x 55,34 m. Höhe aus der Vorderansicht Bild 2.3.2 (Flügel am Boden, Spitze 6,5 bis 6,8 m über Grund). */
const SB = 3.25, KINK = 12.6, RAKE = 31.6, TIP = 34.2;
const W_LE = pchip([[3.25, 24.2], [3.4, 24.5], [3.6, 24.86], [4, 25.25], [5, 26.17], [6, 27.1], [8, 28.94], [10, 30.79], [14, 34.48], [16, 36.33], [18, 38.17], [24, 43.38], [26, 45.10], [28, 46.81], [30, 48.49], [31, 49.33], [32, 50.38], [33, 51.97], [33.5, 52.89], [34, 53.86], [34.2, 54.5]]);
const W_TE = pchip([[3.25, 39.2], [6, 40.14], [9, 41.15], [12, 42.2], [13, 42.7], [16, 44.36], [20, 46.66], [24, 48.97], [28, 51.27], [30, 52.42], [32, 53.62], [33, 54.3], [34, 55.05], [34.2, 55.34]]);
const W_Y = pchip([[0, -2.0], [3.25, -1.9], [6.65, -1.71], [12, -1.19], [17.5, -0.66], [23, -0.13], [28.4, 0.27], [34.2, 0.89]]);
const W = {
  le: s => W_LE(clamp(s, SB, TIP)), te: s => W_TE(clamp(s, SB, TIP)),
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.135 : lerp(0.135, 0.08, Math.pow((Math.min(s, TIP) - SB) / (TIP - SB), 0.8)),
  yr: s => W_Y(s),
  tw: s => s <= SB ? 0.04 : lerp(0.04, -0.03, (s - SB) / (TIP - SB)),
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* Hinterkante: doppelt spaltige Innen- und Aussenklappe, dazwischen das innere Querruder (hinter dem inneren Triebwerk), aussen das äussere Querruder.
   Vorderkante: 3 einfache Krüger-Klappen innen, 10 Krüger-Klappen mit veränderlicher Wölbung zwischen und ausserhalb der Triebwerke. */
const FLAP_S = [[3.8, 12.2], [13.65, 22.6]], FLPR_S = [12.25, 13.6], AIL_S = [23.0, 29.8];
const KRU_S = [[3.9, 6.3], [6.35, 8.7], [8.75, 11.1], [12.75, 14.65], [14.7, 16.6], [16.65, 18.5], [18.55, 20.4], [21.95, 23.6], [23.65, 25.3], [25.35, 27.0], [27.05, 28.7], [28.75, 30.4], [30.45, 32.0]];
const SPOIL_S = [[5.4, 8.2], [8.25, 11.0], [14.2, 16.2], [16.25, 18.25], [18.3, 20.3], [20.35, 22.35]];
const CFK = s => s <= FLAP_S[0][1] + 0.02 ? 0.30 : s < FLPR_S[1] + 0.03 ? 0.29 : s < AIL_S[0] - 0.05 ? 0.27 : 0.22;   // Klappentiefe als Anteil der Profiltiefe
const fFlap = s => 1 - CFK(s);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || (s > FLPR_S[0] && s < FLPR_S[1]) || (s > AIL_S[0] && s < AIL_S[1]);
/* Triebwerke GEnx-2B: Einlauflippe x, Achse y und z (Boeing Bild 2.3.1 und 2.3.2). Nummern von links aussen nach rechts aussen. */
const ENGS = [{ no: 1, x: 35.86, y: -1.95, z: 21.18 }, { no: 2, x: 27.25, y: -3.12, z: 11.93 }, { no: 3, x: 27.25, y: -3.12, z: -11.93 }, { no: 4, x: 35.86, y: -1.95, z: -21.18 }];
const XE = ENGS[1].x, YE = ENGS[1].y, ZE = ENGS[1].z;           // inneres linkes Triebwerk, für Ansichten
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 36)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.13, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(36, up)); x.stroke(); });
    for (let s = SB; s < RAKE; s += 0.62) { x.beginPath(); x.moveTo(U(0.12), Vv(s, up)); x.lineTo(U(0.63), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.5; s < 29; s += 1.24) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.028, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 36];

/* Höhenleitwerk: Spannweite 22,0 m, ganz trimmbar, mit 7° V-Stellung. Vorder- und Hinterkante aus der Draufsicht, Höhe aus der Seitenansicht.
   Seitenleitwerk: Vorderkante rund 50° gepfeilt mit Rückenflosse, Oberkante 19,4 m über Grund. h = Höhe über VT.base (Rumpfoberkante am Heck). */
const HT = { le: s => 66.36 + 0.94 * (s - 4), te: s => 72.46 + 0.274 * s, ch: s => HT.te(s) - HT.le(s), tc: s => lerp(0.10, 0.085, s / 11), cam: 0, pt: (x, h, s) => [x, 1.70 + 0.127 * s + h, s], tw: () => 0 };
const HT_TIP = 11.0, HT_PIV = 70.0, HT_Y = 1.70;
const fEl = s => (69.35 + 0.53 * s - HT.le(s)) / HT.ch(s);     // Drehachse der Höhenruder als Anteil der Profiltiefe
const VT = {
  base: 3.40, H: 10.04, leL: h => 60.36 + 1.183 * h, te: h => 72.23 + 0.40 * h,
  le: h => VT.leL(h) - 2.6 * Math.pow(1 - clamp((h - 0.2) / 2.4, 0, 1), 2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.09 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (69.17 + (h - 1.0) * 0.629 - VT.le(h)) / VT.ch(h);   // Drehachse der Seitenruder als Anteil der Profiltiefe
const RUD_H = [[0.45, 3.0], [3.04, VT.H - 0.45]];                     // unteres und oberes Seitenruder
const VTL = { xc: 70.7, yc: VT.base + 5.3, span: 5.0 };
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
  id: 'fluegel', name: 'Tragflügel', short: 'Flügel', cat: 'Struktur', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [42, 0.2, 20],
  text: 'Für die 747-8 hat Boeing den Flügel der 747-400 neu gerechnet: Er ist dicker, hat eine neue Profilform und eine nach hinten ausgezogene Spitze (Raked Wingtip) statt der Winglets. So stieg die Spannweite auf 68,40 m und die Fläche auf 554 m². Holme und Schalen sind weiterhin aus Aluminium; Klappen, Spoiler und Querruder teilweise aus Verbundwerkstoff. Unter jedem Flügel hängen zwei Triebwerke; der Flügelkasten ist zugleich Tank.',
  facts: [['Spannweite', '68,40 m (747-400: 64,4 m)'], ['Flügelfläche', '554 m²'], ['Pfeilung', '37,5° auf 25 % Tiefe'], ['V-Stellung', 'rund 7°'], ['Werkstoff', 'Aluminium, Steuerflächen teils CFK']],
  parts: ['Flügelkasten', 'Feste Vorderkante', 'Hinterkante', 'Schienenverkleidungen']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 1.7, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.66 * sh - 0.02, w: 0.04 + 0.24 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
const CANOE_S = [6.9, 10.4, 15.6, 19.0, 22.3];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.5].concat(FLAP_S[0], FLAP_S[1], FLPR_S, AIL_S, [KINK, RAKE]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    if (m > RAKE) continue;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.9), 0, f1, { nF: 16, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Flügelkasten und feste Kanten');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Schienenverkleidung, fester Teil');
})();

c = comp({
  id: 'fluegelspitze', name: 'Raked Wingtip', short: 'Flügelspitze', cat: 'Struktur', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [53.5, 1.6, 33.4],
  text: 'Die 747-8 hat keine Winglets mehr wie die 747-400, sondern eine stärker gepfeilte, nach hinten ausgezogene Spitze (Raked Wingtip), wie sie Boeing von der 767-400 und der 777 kennt. Sie verlängert die Spannweite, senkt den induzierten Widerstand im Steigflug und ist leichter als ein Winglet. Am Ende sitzen die Positionslichter und Strobes.',
  facts: [['Form', 'stärker gepfeilte, ausgezogene Spitze'], ['Spannweite', '68,40 m gesamt'], ['Wirkung', 'weniger induzierter Widerstand, vor allem im Steigflug'], ['Lichter', 'Positions- und Blitzlicht']],
  parts: ['Flügelspitze links', 'Flügelspitze rechts']
});
(function () {
  const g = foilGeo(W, stepsBy(RAKE, TIP, 0.2), 0, 1, { nF: 16, uv: wingUV, caps: true }), m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Spitzen nachtblau
  SIDES.forEach(side => c.add(sideGeo(g, side), m, null, side > 0 ? 'Flügelspitze links' : 'Flügelspitze rechts'));
})();

c = comp({
  id: 'fluegelstruktur', name: 'Flügelstruktur', cat: 'Struktur', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [40, -1.0, 14],
  text: 'Vorder- und Hinterholm bilden mit den Ober- und Unterschalen den tragenden Flügelkasten, der zugleich Tank ist. Rippen teilen ihn in Abschnitte. In der Rumpfmitte verbindet der Mittelflügelkasten beide Hälften. Hinter dem Hinterholm hängen die beiden Flügelfahrwerke, unter dem Flügel die Pylone der vier Triebwerke.',
  facts: [['Holme', '2 aus Aluminium (ca. 13 % und 62 % der Tiefe)'], ['Länge Holm', 'rund 31 m je Seite'], ['Mittelkasten', 'unter dem Kabinenboden, zugleich Mitteltank'], ['Rippen', 'rund 40 je Seite']],
  parts: ['Vorderholm', 'Hinterholm', 'Rippen', 'Mittelflügelkasten', 'Fahrwerksträger']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, TIP - 1.0, 0.62)));
  [0.13, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.13, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'krueger', name: 'Krüger-Klappen (Vorderkante)', short: 'Krüger-Klappen', cat: 'Flugsteuerung', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [37, -1.2, 18],
  text: 'Die 747 hat keine Vorflügel, sondern Krüger-Klappen über die ganze Vorderkante. Eingefahren liegen sie flach in der Flügelunterseite. Zum Ausfahren schwenken sie um ein Scharnier an der Flügelnase nach vorn unten und verlängern so die Profilnase. Innen sitzen je drei einfache Klappen, zwischen und ausserhalb der Triebwerke zehn Klappen mit veränderlicher Wölbung (Variable Camber): Beim Ausfahren biegt sich das Blatt zu einem gewölbten Profil. Angetrieben werden sie von pneumatischen Motoren mit Zapfluft, im Notfall elektrisch.',
  facts: [['Anzahl', '13 je Seite (3 innen, 10 mit veränderlicher Wölbung)'], ['Ausfahren', 'ab Klappenstellung 1'], ['Antrieb', 'pneumatische Antriebe, elektrischer Rückfall'], ['Besonderheit', 'kein Spalt, Wölbung passt sich an']],
  parts: ['Innere Krüger-Klappen', 'Krüger-Klappen mit veränderlicher Wölbung', 'Drehantriebe']
});
const KF0 = 0.012, KF1 = 0.13;      // Lage der eingefahrenen Klappe auf der Unterseite (Anteil der Tiefe)
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.8, rough: 0.34, side: T.DoubleSide }), mI = c.m(0x8e979f, { metal: 0.5, rough: 0.5, side: T.DoubleSide });
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, -0.008]); for (let i = 0; i <= 6; i++) loop.push([i / 6, 0.03]); loop.push(loop[0]);
  KRU_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0] + 0.02, r[1] - 0.02, 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(KF0, KF1, loop[k][0]), -1); p[1] += loop[k][1]; return p; });
    const vc = i >= 3;
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], KF0, -1), side), sideV(fv(W, r[1], KF0, -1), side), side);
      c.add(sideGeo(g, side), vc ? m : mI, p.inner, vc ? 'Krüger-Klappe mit veränderlicher Wölbung' : 'Innere Krüger-Klappe'); p.vc = vc; ANIM.kru.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Landeklappen', short: 'Klappen', cat: 'Flugsteuerung', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [47, -0.6, 17],
  text: 'Je Seite eine innere und eine äussere Klappe fahren auf Schienen nach hinten unten. Die 747-400 hatte dreifach spaltige Klappen; die 747-8 kommt mit einfacheren aus: innen doppelt spaltig (hinter dem Hauptelement öffnet sich ein zweiter Spalt zu einer kleineren Hinterklappe), aussen einfach spaltig. Das spart Gewicht und Teile, der neue Flügel liefert den Auftrieb trotzdem. Klappenstellungen am Hebel: 1, 5, 10, 20, 25 und 30.',
  facts: [['Anzahl', '2 je Seite: innen doppelt, aussen einfach spaltig'], ['Stellungen', 'UP, 1, 5, 10, 20, 25, 30'], ['Start', 'meist 10 oder 20'], ['Landung', '25 oder 30'], ['Antrieb', 'hydraulische Antriebseinheiten, Drehwellen']],
  parts: ['Innere Klappe, Haupt- und Hinterelement', 'Äussere Klappe', 'Schienenverkleidungen', 'Drehwelle']
});
const fSplit = s => fFlap(s) + 0.64 * CFK(s);
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), m2 = c.m(0xa9afb6, paint({ rough: 0.48 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = i ? 'Äussere Landeklappe' : 'Innere Landeklappe';
    const g1 = foilGeo(W, ss, fFlap, i ? 1 : fSplit, { sc: 0.96, nF: 10, nose: 0.02 }), g2 = foilGeo(W, ss, s => fSplit(s) + 0.006, 1, { sc: 0.92, nF: 8, nose: 0.012 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g1, side), m, p.inner, i ? nm : nm + ', Hauptelement'); if (fair.attributes) c.add(sideGeo(fair, side), m, p.inner, 'Schienenverkleidung, beweglicher Teil');
      let q = null;
      if (!i) { q = pivot(p.inner, sideV(fv(W, r[0], fSplit(r[0]) + 0.012, 0), side), sideV(fv(W, r[1], fSplit(r[1]) + 0.012, 0), side), side); c.add(sideGeo(g2, side), m2, q.inner, nm + ', Hinterelement'); }
      p.cf = CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2); p.aft = q; ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'innenquerruder', name: 'Innere Querruder', short: 'Inneres Querruder', cat: 'Flugsteuerung', ata: '27-10', color: 0xf2c94c, cast: true, recv: true, anchor: [43.2, -1.0, 12.9],
  text: 'Zwischen innerer und äusserer Klappe, direkt hinter dem inneren Triebwerk, sitzt je Seite das innere Querruder. Es arbeitet in jeder Geschwindigkeit. Weil es weiter innen liegt, verwindet es den Flügel bei hoher Fahrt kaum. Neu bei der 747-8: Querruder und Spoiler werden elektrisch angesteuert (Fly-by-Wire); Höhen- und Seitenruder hängen weiterhin an Seilzügen.',
  facts: [['Lage', 'hinter dem inneren Triebwerk'], ['Betrieb', 'in jeder Geschwindigkeit'], ['Ansteuerung', 'Fly-by-Wire, hydraulische Stellzylinder'], ['Hydraulik', '2 Systeme je Ruder']],
  parts: ['Inneres Querruder links', 'Inneres Querruder rechts']
});
(function () {
  const g = foilGeo(W, stepsBy(FLPR_S[0], FLPR_S[1], 0.6), fFlap, 1, { sc: 0.96, nF: 9, nose: 0.015 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, FLPR_S[0], fFlap(FLPR_S[0]) + 0.015, 0), side), sideV(fv(W, FLPR_S[1], fFlap(FLPR_S[1]) + 0.015, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Inneres Querruder links' : 'Inneres Querruder rechts'); ANIM.flaperon.push(p);
  });
})();

c = comp({
  id: 'querruder', name: 'Äussere Querruder', short: 'Querruder', cat: 'Flugsteuerung', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [50.5, 0.4, 26.4],
  text: 'Die äusseren Querruder arbeiten nur bei ausgefahrenen Klappen, also im Langsamflug. Sind die Klappen eingefahren, blockiert ein Mechanismus sie in Neutralstellung: Weit aussen am langen, elastischen Flügel würden sie ihn bei hoher Fahrt verdrehen und die Wirkung umkehren (Querruderumkehr). Dann rollen die inneren Querruder und die Spoiler das Flugzeug.',
  facts: [['Lage', 'aussen, vor der Flügelspitze'], ['Betrieb', 'nur mit ausgefahrenen Klappen'], ['Grund', 'Querruderumkehr am elastischen Flügel vermeiden'], ['Ansteuerung', 'Fly-by-Wire, hydraulische Stellzylinder']],
  parts: ['Querruder links', 'Querruder rechts', 'Stellzylinder']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fFlap(AIL_S[0]) + 0.012, 0), side), sideV(fv(W, AIL_S[1], fFlap(AIL_S[1]) + 0.012, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Querruder links' : 'Querruder rechts'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Störklappen (Spoiler)', short: 'Spoiler', cat: 'Flugsteuerung', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [45, 0.0, 17],
  text: 'Sechs Störklappen je Flügeloberseite vernichten Auftrieb. Die vier äusseren über der Aussenklappe sind Flugspoiler: Sie helfen beim Rollen und wirken im Flug als Luftbremse. Die zwei inneren über der Innenklappe sind reine Bodenspoiler. Nach dem Aufsetzen fahren alle zwölf voll aus und drücken das Flugzeug auf die Räder, damit die Bremsen greifen.',
  facts: [['Anzahl', '6 je Seite'], ['Flugspoiler', '4 äussere: Rollen und Luftbremse'], ['Bodenspoiler', '2 innere, nur am Boden'], ['Am Boden', 'alle, bis ca. 60°']],
  parts: ['Bodenspoiler 1 und 2', 'Flugspoiler 3 bis 6']
});
const spF1 = s => fFlap(s) + 0.04, spF0 = s => spF1(s) - 1.10 / W.ch(s);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.006]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.03]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, i < 2 ? 'Bodenspoiler ' + (i + 1) : 'Flugspoiler ' + (i + 1)); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Höhenleitwerk (Trimmflosse)', short: 'Höhenleitwerk', cat: 'Struktur', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [72, 2.6, 7],
  text: 'Die ganze Höhenflosse ist trimmbar. Sie dreht um ein Lager hinten im Heck, vorn verstellt sie eine Kugelspindel mit zwei Hydraulikmotoren. Wie bei der 747-400 ist sie zugleich Tank und verlängert die Reichweite. Bei den ersten 747-8 blieb der Höhenleitwerkstank wegen einer Flatterneigung verschlossen und kostete 300 bis 500 nm Reichweite; seit 2014 ist er freigegeben und lässt sich nachrüsten.',
  facts: [['Spannweite', '22,0 m'], ['V-Stellung', 'rund 7°'], ['Antrieb', 'Kugelspindel, 2 Hydraulikmotoren'], ['Tank', 'ja, seit 2014 wieder freigegeben'], ['Ruder', '4 Höhenruder, je 2 pro Seite']],
  parts: ['Höhenflosse', 'Höhenleitwerkstank', 'Trimmspindel', 'Drehlager']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 1.9, 1, 0.6], [1.9, 10.5, s => fEl(s) - 0.004, 0.6], [10.5, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Höhenflosse');
})();
c = comp({
  id: 'hoehenruder', name: 'Höhenruder', cat: 'Flugsteuerung', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.2, 2.4, 6.4],
  text: 'Vier Höhenruder steuern das Nicken, je ein inneres und ein äusseres pro Seite. Jedes hat einen eigenen Stellzylinder an einem anderen der vier Hydrauliksysteme, so dass auch nach dem Ausfall von zwei Systemen genug Ruder bleibt. Die Piloten fliegen mit Steuerhörnern; die Eingabe geht über Seilzüge und Kraftsimulatoren an die Stellzylinder.',
  facts: [['Anzahl', '4 (2 je Seite)'], ['Ansteuerung', 'Seilzüge, hydraulisch'], ['Hydraulik', 'je Ruder ein anderes der 4 Systeme']], parts: ['Inneres Höhenruder', 'Äusseres Höhenruder', 'Stellzylinder']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  [[1.95, 6.0, 'Inneres Höhenruder'], [6.04, 10.45, 'Äusseres Höhenruder']].forEach(r => {
    const g = foilGeo(HT, stepsBy(r[0], r[1], 0.6), fEl, 1, { sc: 0.96, nF: 8, nose: 0.012 });
    SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, r[0], fEl(r[0]) + 0.005, 0), side), sideV(fv(HT, r[1], fEl(r[1]) + 0.005, 0), side), side); c.add(sideGeo(g, side), m, p.inner, r[2] + (side > 0 ? ' links' : ' rechts')); ANIM.elev.push(p); });
  });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Seitenleitwerk', short: 'Seitenflosse', cat: 'Struktur', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [71, 10.5, 0.4],
  text: 'Die Seitenflosse sorgt für Richtungsstabilität und muss beim Ausfall eines äusseren Triebwerks das Giermoment auffangen. Mit 19,4 m Höhe über Grund ist die 747-8 so hoch wie ein sechsstöckiges Haus; gegenüber der 747-400 ist die Flosse nur wenig verändert.',
  facts: [['Höhe über Boden', 'ca. 19,4 m'], ['Höhe über Rumpf', 'ca. 10 m'], ['Pfeilung', 'Vorderkante ca. 50°'], ['Ruder', 'oberes und unteres Seitenruder'], ['In der Spitze', 'VOR-Antennen']], parts: ['Seitenflosse', 'Rückenflosse', 'Spitze']
});
c.add(merge([[-0.8, 0.45, 1, 0.22], [0.45, 2.6, h => fRud(h) + 0.012, 0.2], [2.6, VT.H - 0.45, h => fRud(h) + 0.012, 0.5], [VT.H - 0.45, VT.H, 1, 0.15]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Seitenruder', cat: 'Flugsteuerung', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.4, 7, 0.4],
  text: 'Zwei Seitenruder übereinander steuern das Gieren, jedes mit eigenen Stellzylindern an verschiedenen Hydrauliksystemen. Zwei Gierdämpfer unterdrücken das Taumeln (Dutch Roll) und koordinieren Kurven, ein Verhältnisgeber verkleinert den Ausschlag mit steigender Fahrt.',
  facts: [['Anzahl', '2 (oben und unten)'], ['Ansteuerung', 'Pedale, Seilzüge, hydraulisch'], ['Gierdämpfer', '2, je einer pro Ruder'], ['Begrenzer', 'abhängig von der Fahrt']], parts: ['Oberes Seitenruder', 'Unteres Seitenruder', 'Stellzylinder']
});
(function () {
  const mR = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  RUD_H.forEach((r, i) => {
    const g = foilGeo(VT, stepsBy(r[0], r[1], 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
    const p = pivot(c.g, fv(VT, r[0], fRud(r[0]) + 0.005, 0), fv(VT, r[1], fRud(r[1]) + 0.005, 0), 1);
    c.add(g, mR, p.inner, i ? 'Oberes Seitenruder' : 'Unteres Seitenruder'); ANIM.rud.push(p);
  });
})();
/* ====================== FAHRWERK ====================== */
/* Boeing 747-8: 18 Räder. Bugfahrwerk mit 2 Rädern (49 × 19.0-20), x 7,74 m. Vier Hauptfahrwerke mit je einem Drehgestell aus 2 Achsen
   und 4 Rädern (52 × 21.0R22): zwei Flügelfahrwerke (x 35,87 m, Spur 10,99 m, schwenken nach innen ein) und zwei Rumpffahrwerke
   (x 38,94 m, Spur 3,83 m, schwenken nach vorn ein, lenken beim Rollen mit). Achsabstand 1,47 m, Radabstand quer 1,12 m (Boeing Bild 2.3.1, 7.2). */
const MG = { x: GEARX.wing, z: 5.50, top: -1.92, R: 0.66, W: 0.53, ax: 1.47, dz: 0.56 }, BG = { x: GEARX.body, z: 1.915, top: -1.80, xt: GEARX.body + 0.15 };
const NG = { x: GEARX.nose, xt: GEARX.nose + 0.30, top: -1.95, R: 0.62, W: 0.45, dz: 0.43 };
const GEAR = { main: [], body: [], nose: null, steer: [] };
function wheelGeo(R, W, x, y, z) {
  const h = W / 2, tire = lathe([[R * 0.60, -h * 0.92], [R * 0.80, -h], [R * 0.93, -h * 0.9], [R * 0.99, -h * 0.62], [R, -h * 0.3], [R, h * 0.3], [R * 0.99, h * 0.62], [R * 0.93, h * 0.9], [R * 0.80, h], [R * 0.60, h * 0.92]], 36, 'z');
  tire.translate(x, y, z);
  const face = sg => lathe([[0.001, h * 0.62 * sg], [R * 0.16, h * 0.62 * sg], [R * 0.2, h * 0.38 * sg], [R * 0.46, h * 0.46 * sg], [R * 0.56, h * 0.8 * sg], [R * 0.61, h * 0.9 * sg]], 28, 'z').translate(x, y, z);
  return { tire, hub: merge([face(1), face(-1)]) };
}
/* Ein Hauptfahrwerksbein mit Drehgestell (2 Achsen, 4 Räder). xt/zt/top: Lagerpunkt oben, x/z: Mitte des Drehgestells. braces: Streben zum Flugzeug */
function mainLeg(c, mats, o) {
  const { mL, mC, mT, mH, mB } = mats, L = [], CH = [], tires = [], hubs = [], dk = [];
  const T0 = V(o.xt, o.top, o.zt), yB = gnd(o.x) + MG.R + 0.30, B = V(o.x, yB, o.z), M = T0.clone().lerp(B, 0.62);
  L.push(rod(T0, M, 0.27, 20), cyl(0.31, 0.31, 0.16, 'y', M.x, M.y + 0.05, M.z, 20), cyl(0.29, 0.29, 0.12, 'y', lerp(T0.x, M.x, 0.45), lerp(T0.y, M.y, 0.45), lerp(T0.z, M.z, 0.45), 20));
  CH.push(rod(M, B, 0.16, 18));
  const sA = V(o.x, M.y + 0.35, M.z);
  o.braces.forEach(q => { L.push(rod(sA, q, 0.09, 10)); L.push(rod(sA.clone().lerp(q, 0.5), T0.clone().lerp(sA, 0.35), 0.05, 8)); });
  L.push(rod(V(o.x + 0.30, M.y - 0.05, o.z), V(o.x + 0.68, lerp(M.y, yB, 0.5), o.z), 0.06, 8), rod(V(o.x + 0.68, lerp(M.y, yB, 0.5), o.z), V(o.x + 0.28, yB + 0.14, o.z), 0.06, 8));   // Drehmomentschere
  L.push(rod(V(o.x - MG.ax / 2 - 0.22, yB - 0.10, o.z), V(o.x + MG.ax / 2 + 0.22, yB - 0.10, o.z), 0.17, 16), cyl(0.23, 0.23, 0.44, 'z', o.x, yB - 0.06, o.z, 18));   // Drehgestellträger
  L.push(rod(V(o.x - 0.45, yB + 0.08, o.z), V(o.x - 0.22, M.y - 0.1, o.z), 0.07, 8));                                  // Neigungszylinder
  [-0.5, 0.5].forEach(k => {
    const xa = o.x + k * MG.ax, ya = gnd(xa) + MG.R;
    L.push(cyl(0.10, 0.10, MG.dz * 2 + 0.2, 'z', xa, ya, o.z, 14), rod(V(xa, ya, o.z), V(xa, yB - 0.10, o.z), 0.10, 8));
    [-1, 1].forEach(e => { const w = wheelGeo(MG.R, MG.W, xa, ya, o.z + e * MG.dz); tires.push(w.tire); hubs.push(w.hub); dk.push(cyl(MG.R * 0.52, MG.R * 0.52, 0.24, 'z', xa, ya, o.z + e * (MG.dz - 0.28), 18)); });
  });
  c.add(merge(L), mL, o.p.inner, 'Federbein, Streben und Drehgestell'); c.add(merge(CH), mC, o.p.inner, 'Kolbenstange'); c.add(merge(tires), mT, o.p.inner, 'Reifen'); c.add(merge(hubs), mH, o.p.inner, 'Felgen'); c.add(merge(dk), mB, o.p.inner, 'Carbon-Bremsen');
  return M;
}
c = comp({
  id: 'hauptfahrwerk', name: 'Flügelfahrwerk', short: 'Flügelfahrwerk', cat: 'Fahrwerk', ata: '32-10', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.wing, -4.3, 6.6],
  text: 'Die 747 steht auf vier Hauptfahrwerken mit je vier Rädern; so verteilt sich die Abflugmasse von bis zu 448 t auf 16 Räder und die Piste wird nicht stärker belastet als von kleineren Flugzeugen. Die beiden Flügelfahrwerke sind hinter dem Hinterholm am Flügel gelagert und schwenken zum Einfahren nach innen in Schächte im Rumpfbauch. Jedes Rad hat eine Carbon-Bremse.',
  facts: [['Räder', '8 (2 × 4)'], ['Reifen', '52 × 21.0R22'], ['Spurweite', '10,99 m'], ['Radstand', '30,6 m (Bug bis Flügelfahrwerk)'], ['Einfahren', 'nach innen'], ['Bremsen', 'Carbon, mit Antiblockiersystem']],
  parts: ['Federbein', 'Drehgestell', 'Räder und Bremsen', 'Seitenstreben', 'Federbeinklappe']
});
const GMATS = c => ({ mL: c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC: c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT: c.m(0x17191b, { metal: 0, rough: 0.9 }), mH: c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 }), mB: c.m(0x4c535a, { metal: 0.6, rough: 0.5 }) });
(function () {
  const mats = GMATS(c), mD = c.m(NIGHT, paint());
  SIDES.forEach(side => {
    const zt = (MG.z - 0.2) * side, p = pivot(c.g, V(MG.x - 1, MG.top, zt), V(MG.x + 1, MG.top, zt), side);
    const M = mainLeg(c, mats, { p, x: MG.x, z: MG.z * side, xt: MG.x, zt, top: MG.top, braces: [V(MG.x - 2.3, MG.top + 0.1, (MG.z - 0.2) * side), V(MG.x + 0.1, MG.top + 0.05, (MG.z - 2.4) * side)] });
    c.add(rod(V(MG.x - 0.9, MG.top + 0.05, zt), V(MG.x + 0.9, MG.top + 0.05, zt), 0.16, 14), mats.mL, p.inner, 'Lagerachse');
    const dz = MG.z * side + 0.30 * side, dg = gridGeo([0, 1], [0, 1], (u, v) => [MG.x - 0.7 + 1.4 * u + 0.12 * v * (u < 0.5 ? 1 : -1), lerp(MG.top - 0.6, M.y - 0.35, v), dz + 0.10 * side * (1 - v)], { flip: side < 0 });
    c.add(dg, mD, p.inner, 'Federbeinklappe'); c.add(dg, c.m(0xd9dcdf, { rough: 0.6, side: T.BackSide }), p.inner, 'Federbeinklappe');
    GEAR.main.push(p);
  });
})();
c = comp({
  id: 'rumpffahrwerk', name: 'Rumpffahrwerk', short: 'Rumpffahrwerk', cat: 'Fahrwerk', ata: '32-10', color: 0x8d949c, cast: true, recv: true, anchor: [GEARX.body, -4.5, 2.2],
  text: 'Die beiden Rumpffahrwerke stehen etwas hinter den Flügelfahrwerken nahe der Rumpfmitte und schwenken nach vorn in den Rumpf ein. Beim Rollen in engen Kurven lenken sie gegensinnig zum Bugrad mit (Body Gear Steering, ab rund 20° Bugradeinschlag), damit die Reifen nicht über den Beton radieren. Nach dem Abheben kippt das Drehgestell um 7° nach oben, damit es in den Schacht passt.',
  facts: [['Räder', '8 (2 × 4)'], ['Spurweite', '3,83 m'], ['Lenkung', 'mit dem Bugrad, ab ca. 20° Einschlag'], ['Einfahren', 'nach vorn in den Rumpf']],
  parts: ['Federbein', 'Drehgestell', 'Lenkzylinder', 'Räder und Bremsen']
});
(function () {
  const mats = GMATS(c);
  SIDES.forEach(side => {
    const zt = BG.z * side, p = pivot(c.g, V(BG.xt, BG.top, zt - 0.5), V(BG.xt, BG.top, zt + 0.5), side);
    mainLeg(c, mats, { p, x: BG.x, z: zt, xt: BG.xt, zt, top: BG.top, braces: [V(BG.xt + 2.4, BG.top + 0.1, zt)] });
    c.add(rod(V(BG.xt, BG.top + 0.04, zt - 0.6), V(BG.xt, BG.top + 0.04, zt + 0.6), 0.15, 14), mats.mL, p.inner, 'Lagerachse');
    GEAR.body.push(p);
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Bugfahrwerk', short: 'Bugfahrwerk', cat: 'Fahrwerk', ata: '32-20', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.nose, -4.4, 0.8],
  text: 'Das Bugfahrwerk mit zwei Rädern lenkt das Flugzeug am Boden: über das Handrad (Tiller) bis ±70°, über die Pedale wenige Grad. Es fährt nach vorn in den Schacht unter dem Hauptdeck ein, so dass der Fahrtwind es im Notfall in die Verriegelung drückt. Weil die 747 so lang ist, sitzen die Piloten im Oberdeck rund 8,7 m über dem Boden und 2,3 m vor dem Bugrad; beim Abbiegen müssen sie weit über die Mittellinie hinausrollen.',
  facts: [['Räder', '2'], ['Reifen', '49 × 19.0-20'], ['Lenkung', 'Tiller ±70°, Pedale ±7°'], ['Einfahren', 'nach vorn'], ['Augpunkt', '8,7 m über Grund, 2,3 m vor dem Bugrad']],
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
  const dm = c.m(0xffffff, paint({ map: SKIN_N.tex })), dmI = c.m(0xb9c0c8, { metal: 0.2, rough: 0.6, side: T.BackSide }), XS = 7.0;   // aussen die Rumpfhaut selbst (gleiche Textur), innen grau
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
  GEAR.main.forEach(p => setPivot(p, 1.52 * e * p.side));   // Flügelfahrwerk schwenkt nach innen in den Rumpfbauch
  GEAR.body.forEach(p => setPivot(p, -1.50 * e));            // Rumpffahrwerk schwenkt nach vorn
  setPivot(GEAR.nose, -1.70 * e);
  GEAR.nbrace.forEach(b => {
    const q = b.Q.clone().sub(GEAR.nose.A).applyQuaternion(GEAR.nose.g.quaternion).add(GEAR.nose.A), d = q.sub(b.H), l = d.length();
    b.me.position.copy(b.H); b.me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.me.scale.set(1, l, 1);
  });
  const d = k > 0.999 || k < 0.001 ? 0 : sstep(0, 0.15, Math.min(1 - k, k * 4));
  GEAR.ndoors.forEach(q => setPivot(q, -1.45 * d * q.side));
  GEAR.ndoorsAft.forEach(q => setPivot(q, -1.5 * sstep(0, 0.2, k) * q.side));
}
/* ====================== TRIEBWERKE GEnx-2B ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 2,66 m (105 in), 18 CFK-Schaufeln, Nebenstromverhältnis ca. 8:1.
   Die Teile werden in einem Grundmass gebaut und mit eMap auf das GEnx-2B gebracht: radial × 0,74 (Gondel 3,46 m Aussendurchmesser),
   bis zur Hinterkante der Gondel axial × 0,84 (5,5 m), dahinter gestreckt, so dass der Düsenkonus 7,8 m hinter der Lippe endet
   (Boeing-Seitenansicht Bild 2.3.2). Unterkante der inneren Gondel 0,8 m über Grund. */
const EG = { fan: 1.55, Rf: 1.70, NB: 18 };
const EKR = 0.74, EKX = 0.84, EX1 = 6.55, EKX2 = (7.8 - EKX * EX1) / (8.42 - EX1);
const eX = x => x <= EX1 ? EKX * x : EKX * EX1 + EKX2 * (x - EX1);
function eMap(g) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, eX(a.getX(i)), a.getY(i) * EKR, a.getZ(i) * EKR); a.needsUpdate = true; g.computeVertexNormals(); return g; }
const ENG = [];
const eTr = (g, E) => { eMap(g); g.translate(E.x, E.y, E.z); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_OUT = [[1.86, 0.0], [1.96, 0.10], [2.03, 0.42], [2.14, 1.0], [2.275, 2.0], [2.335, 2.9], [2.34, 3.5], [2.305, 4.3], [2.235, 5.0]];
const NAC_SLV = [[2.225, 5.06], [2.14, 5.6], [1.99, 6.05], [1.78, 6.55]];
const NAC_R = pchip(NAC_OUT.concat(NAC_SLV).map(p => [p[1], p[0]]));
const CORE_R = pchip([[2.45, 0.98], [2.9, 1.08], [3.6, 1.14], [5.0, 1.16], [6.2, 1.08], [7.0, 0.94], [7.7, 0.80]]);
c = comp({
  id: 'gondel', name: 'Triebwerksgondel', short: 'Gondel', cat: 'Triebwerke', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [ENGS[0].x + 2.2, ENGS[0].y + 1.0, ENGS[0].z + 1.6],
  text: 'Die Gondel des GEnx-2B misst rund 3,5 m im Durchmesser. Vorn der Einlauf mit beheizter Lippe, dann die Fanhauben, die sich zur Wartung nach oben klappen lassen, hinten die Schubumkehr: Eine Schiebehülse fährt nach hinten und legt Gitter frei, Klappen sperren den Nebenstromkanal und lenken die Luft schräg nach vorn. Erkennungszeichen der 747-8 sind die gezackten Ränder (Chevrons) an Gondel und Kerndüse: Sie mischen den Strahl sanfter mit der Umgebungsluft und machen das Triebwerk leiser.',
  facts: [['Aussendurchmesser', 'ca. 3,5 m'], ['Länge', 'ca. 5,5 m'], ['Fandurchmesser', '2,66 m (105 in)'], ['Schubumkehr', 'Schiebehülse mit Gittern, nur im Nebenstrom'], ['Chevrons', 'an Gondel und Kerndüse'], ['Bodenfreiheit', 'innen ca. 0,8 m, aussen ca. 2 m']],
  parts: ['Einlauf', 'Fanhauben', 'Schubumkehr-Schiebehülse', 'Umlenkgitter', 'Kernverkleidung', 'Kerndüse mit Chevrons']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mNd = c.m(NIGHT, paint({ rough: 0.36, side: T.DoubleSide })), mIn = c.m(0x9aa2aa, { metal: 0.6, rough: 0.45 }), mLip = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCd = c.m(0x9299a1, { metal: 0.85, rough: 0.36, side: T.DoubleSide }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.75, S = 2.0, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  ENGS.forEach(D => {
    const side = D.z > 0 ? 1 : -1, E = { no: D.no, side, x: D.x, y: D.y, z: D.z, rev: true, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), E), mLogo, null, 'Logo ATPLReady', { cast: false }));
    const inner = [[1.74, 6.55], [1.80, 5.4], [1.76, 2.6], [1.72, 1.4], [1.73, 0.7], [1.76, 0.28], [1.80, 0.07], [1.86, 0.0]];
    c.add(eTr(latheX(NAC_OUT), E), mN, null, 'Fanhaube'); c.add(eTr(latheX([[1.80, 0.07], [1.86, 0.0], [1.94, 0.07], [2.0, 0.24]]), E), mLip, null, 'Einlauflippe (beheizt)');
    c.add(eTr(latheX(inner.slice(2).reverse()), E), mIn, null, 'Einlaufkanal');
    c.add(eTr(latheX([[1.76, 2.6], [1.80, 5.1]]), E), mIn, null, 'Nebenstromkanal');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), E), mN, E.sleeve, 'Schubumkehr-Schiebehülse'); c.add(eTr(latheX([[1.74, 6.55], [1.80, 5.5], [1.84, 5.1], [2.19, 5.06]]), E), mIn, E.sleeve, 'Schubumkehr, Innenseite');
    c.add(eTr(cyl(2.0, 2.0, 0.72, 'x', 5.46, 0, 0, 48, true), E), mCas, null, 'Umlenkgitter');
    const core = [];
    stepsBy(2.45, 7.7, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), E), mC, null, 'Kernverkleidung'); c.add(eTr(latheX([[0.80, 7.7], [0.76, 7.56], [0.72, 7.0]]), E), mC, null, 'Kerndüse');
    /* gezackte Kerndüse (Chevrons) */
    c.add(eTr(gridGeo(range(0, 1, 96), [0, 1], (u, v) => { const a = u * TAU, tooth = Math.abs(((u * 14) % 1) - 0.5) * 2, x = 7.0 + v * (0.08 + 0.34 * (1 - tooth)), r = CORE_R(Math.min(x, 7.7)) + 0.01 - 0.05 * v * (1 - tooth); return [x, r * Math.sin(a), r * Math.cos(a)]; }, {}), E), mCd, null, 'Kerndüse mit Chevrons');
    /* gezackte Hinterkante der Gondel (Chevrons) an der Schiebehülse */
    c.add(eTr(gridGeo(range(0, 1, 192), [0, 1], (u, v) => { const a = u * TAU, tooth = Math.abs(((u * 16) % 1) - 0.5) * 2, x = 6.45 + v * (0.05 + 0.55 * (1 - tooth)), r = 1.80 - 0.24 * (x - 6.45) + 0.004; return [x, r * Math.sin(a), r * Math.cos(a)]; }, {}), E), mNd, E.sleeve, 'Gondel-Chevrons');
    E.setReverser = v => { E.sleeve.position.x = 0.95 * EKX * (E.rev ? v : 0); };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'GEnx-2B Triebwerke', short: 'GEnx-2B', cat: 'Triebwerke', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [ENGS[1].x + 1.4, ENGS[1].y - 0.7, ENGS[1].z - 1.1],
  text: 'Vier GEnx-2B von GE Aerospace treiben die 747-8 an, je rund 66 500 lbf (296 kN) Schub. Das GEnx-2B ist die kleinere Schwester des GEnx-1B der 787: Fan 2,66 m statt 2,82 m, damit es unter den 747-Flügel passt, und mit Zapfluft für die Klimaanlage (die 787 kommt ohne aus). Der Fan hat 18 breite Schaufeln aus CFK mit Titan-Vorderkante und ein Gehäuse aus CFK, dahinter folgen 3 Booster-Stufen, ein 10-stufiger Hochdruckverdichter, eine magere Brennkammer (TAPS) mit wenig Stickoxiden, 2 Hochdruck- und 6 Niederdruckturbinenstufen. Gegenüber dem CF6-80C2 der 747-400 braucht es rund 15 % weniger Kraftstoff.',
  facts: [['Schub', 'ca. 66 500 lbf (296 kN) je Triebwerk'], ['Fan', '2,66 m (105 in), 18 CFK-Schaufeln'], ['Verdichter', '3 Booster + 10 HD-Stufen'], ['Turbine', '2 HD + 6 ND'], ['Nebenstromverhältnis', 'ca. 8:1'], ['Nummern', '1 und 2 links, 3 und 4 rechts (von aussen gezählt)'], ['Besonderes', 'Zapfluft für Klima und Enteisung']],
  parts: ['Fan und Spinner', 'Leitschaufeln', 'Booster', 'Hochdruckverdichter', 'Brennkammer', 'Hochdruckturbine', 'Niederdruckturbine', 'Schubdüsenkonus']
});
(function () {
  const mFan = c.m(0x2c3138, { metal: 0.55, rough: 0.35 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0xe9ebed, { metal: 0.3, rough: 0.3 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0xd2b48c, { metal: 0.1, rough: 0.6 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  /* Fanschaufel: breite, gepfeilte und verwundene Fläche */
  function blade(a0) {
    const us = range(0, 1, 14), vs = range(0, 1, 8);
    return gridGeo(us, vs, (u, v) => {
      const r = lerp(0.56, EG.Rf - 0.01, u), ch = lerp(0.62, 0.78, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.42, u), sw = 0.18 * u * u;
      const s = (v - 0.5) * ch, xx = EG.fan + sw + s * Math.cos(tw), th = a0 + (s * Math.sin(tw)) / r;
      return [xx, r * Math.cos(th), r * Math.sin(th)];
    });
  }
  ENG.forEach(E => {
    const side = E.side, at = V(E.x, E.y, E.z);
    const fan = new T.Group(); fan.position.copy(at); fan.scale.set(EKX, EKR, EKR); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); hp.scale.set(EKX, EKR, EKR); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fanschaufeln (18, CFK)');
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const r = lerp(0.56, EG.Rf - 0.01, u), ch = lerp(0.62, 0.78, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.42, u), sw = 0.18 * u * u, s = -ch / 2 + v * 0.04; return [EG.fan + sw + s * Math.cos(tw), r * Math.cos(a + s * Math.sin(tw) / r), r * Math.sin(a + s * Math.sin(tw) / r)]; })); }
    c.add(merge(ED), mEdge, fan, 'Stahl-Vorderkanten der Fanschaufeln');
    const sp = latheX([[0.001, 0.62], [0.2, 0.78], [0.38, 1.0], [0.52, 1.3], [0.58, 1.62], [0.6, 1.95]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.7, 1.5, u), r = [[0.62, 0.001], [0.78, 0.2], [1.0, 0.38], [1.3, 0.52], [1.62, 0.58]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0x1b1e22, { rough: 0.6 }), fan, 'Spinner-Spirale');
    /* Booster (3 Stufen) und ND-Turbine (6 Stufen) auf der Niederdruckwelle */
    const LP = [], HP = [];
    [2.55, 2.75, 2.95].forEach((x, i) => LP.push(cyl(0.88 - i * 0.04, 0.88 - i * 0.04, 0.07, 'x', x, 0, 0, 40), cyl(0.6, 0.6, 0.12, 'x', x, 0, 0, 24)));
    for (let i = 0; i < 6; i++) { const x = 5.95 + i * 0.22, r = 0.6 + i * 0.03; LP.push(cyl(r, r, 0.08, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.12, 0.12, 5.9, 'x', 4.35, 0, 0, 16));
    LP.forEach(g => g.translate(0, 0, 0));
    c.add(merge(LP.slice(0, 6)), mDisk, fan, 'Booster, 3 Stufen'); c.add(merge(LP.slice(6, 12)), mHot, fan, 'Niederdruckturbine, 6 Stufen'); c.add(LP[12], mShaft, fan, 'Niederdruckwelle');
    for (let i = 0; i < 11; i++) { const x = 3.2 + i * 0.13, r = lerp(0.66, 0.42, i / 10); HP.push(cyl(r, r, 0.06, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.42, 0.66, 1.5, 'x', 3.85, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'Hochdruckverdichter, 11 Stufen');
    c.add(merge([cyl(0.6, 0.6, 0.08, 'x', 5.45, 0, 0, 36), cyl(0.62, 0.62, 0.08, 'x', 5.65, 0, 0, 36), cyl(0.25, 0.25, 2.0, 'x', 4.6, 0, 0, 16)]), mHot, hp, 'Hochdruckturbine, 2 Stufen');
    c.add(eTr(lathe([[0.48, 4.75], [0.62, 4.85], [0.66, 5.1], [0.58, 5.3], [0.5, 5.3], [0.46, 5.1], [0.48, 4.75]].map(p => [p[0], p[1]]), 36, 'x'), E), mCmc, null, 'Brennkammer mit CMC-Auskleidung');
    c.add(eTr(latheX([[0.62, 7.25], [0.54, 7.75], [0.36, 8.12], [0.13, 8.36], [0.001, 8.42]]), E), mPlug, null, 'Schubdüsenkonus');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.22, 0.68, 0.025, 2.45, 1.36 * Math.cos(a), 1.36 * Math.sin(a), { rx: a }); })), E), mDisk, null, 'Leitschaufeln (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Triebwerksaufhängung (Pylon)', short: 'Pylon', cat: 'Triebwerke', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [ENGS[1].x + 4.6, ENGS[1].y + 2.0, ENGS[1].z + 0.4],
  text: 'Jeder der vier Pylone trägt ein rund 5,8 t schweres Triebwerk unter dem Flügel und leitet Schub, Gewicht und Kreiselkräfte in den Flügelkasten. In ihm laufen Kraftstoff-, Hydraulik- und Zapfluftleitungen sowie Kabel. Die inneren Triebwerke hängen tief und weit vorn, die äusseren höher, weil der Flügel dort durch die V-Stellung schon höher liegt.',
  facts: [['Anzahl', '4'], ['Anschluss', 'vorderer und hinterer Beschlag am Flügelkasten'], ['Leitungen', 'Kraftstoff, Hydraulik, Zapfluft, Strom'], ['Brandschott', 'trennt Triebwerk und Flügel']], parts: ['Pylon-Kasten', 'Aerodynamische Verkleidung', 'Brandschott']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase und unter dem Flügel nach hinten; unten folgt er der Kernverkleidung. */
  const eXi = xl => xl <= EKX * EX1 ? xl / EKX : EX1 + (xl - EKX * EX1) / EKX2;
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
/* ====================== COCKPIT, KABINE, FRACHT ====================== */
/* Auge des Piloten nach Boeing (Bild 2.6.1): 2,28 m vor dem Bugrad, 0,53 m neben der Mitte, 8,71 m über Grund. Das Cockpit liegt im Oberdeck.
   Die Einbauten werden in einem örtlichen System gebaut (Auge bei 2,30 / 0,78) und als Ganzes um DX, DY an den richtigen Ort geschoben;
   Rumpfabfragen (halfW, FT, fpt, tOf) rechnen dafür in der Cockpit-Gruppe um. */
const CK = { DX: 3.16, DY: 2.45, panelX: 1.46 + 3.16, eyeX: 5.46, eyeY: 3.23, eyeZ: 0.53, bulk: 4.30 + 3.16, fl: UFLOOR };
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
    q.fillStyle = '#fff'; q.font = '600 15px monospace'; q.fillText('300', 18, 92); q.fillText('3500', 200, 92); q.fillStyle = '#36e05a'; q.fillText('SPD  VNAV  LNAV', 70, 14);
  } else if (kind === 'nd') {
    q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.beginPath(); q.arc(N / 2, H - 10, 140, PI * 1.15, PI * 1.85); q.stroke();
    q.strokeStyle = '#d34cd3'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(N / 2, H - 14); q.lineTo(N / 2 + 20, 70); q.lineTo(N / 2 - 30, 20); q.stroke();
    q.fillStyle = '#36e05a'; for (let i = 0; i < 14; i++) { q.globalAlpha = 0.5; q.beginPath(); q.arc(60 + (i * 37) % 140, 40 + (i * 23) % 70, 6 + i % 3 * 3, 0, TAU); q.fill(); } q.globalAlpha = 1;
    q.fillStyle = '#fff'; q.beginPath(); q.moveTo(N / 2, H - 22); q.lineTo(N / 2 - 8, H - 6); q.lineTo(N / 2 + 8, H - 6); q.fill();
  } else if (kind === 'eicas') {
    [[60, 'N1'], [150, 'N1']].forEach(p => { q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(p[0], 50, 32, PI * 0.8, PI * 2.2); q.stroke(); q.strokeStyle = '#36e05a'; q.beginPath(); q.moveTo(p[0], 50); q.lineTo(p[0] + 25, 32); q.stroke(); q.fillStyle = '#fff'; q.font = '600 13px monospace'; q.fillText('92.4', p[0] - 14, 98); });
    q.fillStyle = '#5bd2ff'; q.font = '600 12px monospace'; ['SEATBELTS ON', 'APU RUNNING', 'FUEL 162.4'].forEach((t, i) => q.fillText(t, 20, 128 + i * 15));
  } else {
    q.fillStyle = '#0d1a2a'; q.fillRect(8, 8, N - 16, H - 16); q.strokeStyle = '#5bd2ff'; q.strokeRect(8, 8, N - 16, H - 16);
    q.fillStyle = '#fff'; q.font = '600 13px monospace'; ['ACT RTE 1 LEGS', 'ZRH   VIRGA1A', 'ARTIP  FL350', 'DOH   M.85'].forEach((t, i) => q.fillText(t, 18, 32 + i * 22));
  }
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
}
c = comp({
  id: 'cockpit', name: 'Cockpit', short: 'Cockpit', cat: 'Kabine und Fracht', ata: '31', color: 0x8dc8ff, clip: true, anchor: [6.2, 3.3, 1.2],
  text: 'Das Cockpit der 747 liegt im Oberdeck, rund 8,7 m über dem Boden. Die 747-8 übernimmt das Zwei-Mann-Cockpit der 747-400 mit sechs grossen Bildschirmen und ergänzt Technik aus der 777: elektronische Checklisten, eine Vertikalprofil-Anzeige im Navigationsdisplay und Electronic Flight Bags. So reicht für 747-400-Piloten ein kurzer Differenzkurs. Geflogen wird mit Steuerhörnern; Höhen- und Seitenruder hängen an Seilzügen, Querruder und Spoiler sind elektrisch angesteuert.',
  facts: [['Besatzung', '2 Piloten, dazu Plätze für Beobachter'], ['Anzeigen', '6 grosse LCD, wie 747-400'], ['Steuerung', 'Steuerhorn; Seilzüge, Querruder Fly-by-Wire'], ['Augpunkt', '8,71 m über Grund'], ['Ruheraum', 'Crew-Rest gleich hinter dem Cockpit']],
  parts: ['Hauptinstrumententafel', 'Blendschutz mit MCP', 'Mittelkonsole mit Schubhebeln', 'Überkopfpaneel', 'Pilotensitze', 'Steuerhörner']
});
(function () {
  const mDark = c.m(0x30353b, { metal: 0.2, rough: 0.7 }), mPanel = c.m(0x4a5057, { metal: 0.2, rough: 0.65 }), mGrey = c.m(0x7b838b, { metal: 0.3, rough: 0.5 }), mSeat = c.m(0x3a4048, { metal: 0, rough: 0.85 }), mFleece = c.m(0x9a9488, { metal: 0, rough: 0.95 }), mFloor = c.m(0x3b3f44, { rough: 0.9 }), mWall = c.m(0xb9b4a8, { rough: 0.85 });
  const DX = CK.DX, DY = CK.DY, G = new T.Group(); G.position.set(DX, DY, 0); c.g.add(G);
  const halfW = (x, y, i) => _halfW(x + DX, y + DY, i), FT = x => _FT(x + DX) - DY, tOf = (x, y, sd) => _tOf(x + DX, y + DY, sd);
  const fpt = (x, t, o) => { const p = _fpt(x + DX, t, o); return [p[0] - DX, p[1] - DY, p[2]]; };
  const y0 = CK.fl - DY, X = CK.panelX - DX, E = CK.eyeX - DX, BK = CK.bulk - DX;
  c.add(gridGeo(stepsBy(1.15, BK, 0.15), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), mFloor, G, 'Cockpitboden');
  /* Blendschutz: Haube von der Scheibenunterkante bis über die Instrumente, folgt der Rumpfwand */
  const GX0 = 1.24, gy = x => lerp(0.505, 0.535, (x - GX0) / (X + 0.24 - GX0)), mHood = c.m(0x1b1e22, { metal: 0, rough: 0.95 });
  const P = [gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x), u * Math.min(1.5, halfW(x, gy(x), 0.05))], { flip: true })];
  P.push(gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x) - 0.05, u * Math.min(1.5, halfW(x, gy(x), 0.05))]));
  P.push(gridGeo(range(-1, 1, 16), [0, 1], (u, v) => [X + 0.24, gy(X + 0.24) - 0.05 * v, u * Math.min(1.5, halfW(X + 0.24, gy(X + 0.24), 0.05))]));
  /* Dunkle Verkleidung von der Haube bis knapp über die Scheibenunterkante: wie im Original liegt unter den Scheiben kein helles Wandstück */
  const coamY = pchip([[1.10, 0.645], [1.51, 0.64], [1.82, 0.61], [2.41, 0.49], [2.62, 0.47]]);
  SIDES.forEach(e => P.push(gridGeo(stepsBy(1.12, 2.62, 0.05), range(0, 1, 6), (x, v) => {
    const ya = gy(Math.max(GX0, x)) - 0.06, yb = Math.max(ya, Math.min(coamY(x), FT(x) - 0.003)), q = fpt(x, tOf(x, lerp(ya, yb, v), e), -0.03); return q;
  }, { flip: e > 0 })));
  c.add(merge(P), mHood, G, 'Blendschutz');
  /* Hauptinstrumententafel, leicht nach vorn geneigt */
  const PY0 = y0 + 0.28, PY1 = 0.49, px = y => X + 0.20 - (y - 0.12) * 0.10;
  c.add(gridGeo(range(-1, 1, 2), range(PY0, PY1, 8), (u, y) => [px(y), y, u * halfW(px(y), y, 0.04)]), mPanel, G, 'Hauptinstrumententafel');
  c.add(box(0.07, 0.085, 0.86, X + 0.235, 0.415, 0), mDark, G, 'Mode Control Panel (MCP)');
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 104; const q = cv.getContext('2d');
    q.fillStyle = '#3b4047'; q.fillRect(0, 0, 1024, 104); q.strokeStyle = '#20242a'; q.lineWidth = 3; q.strokeRect(2, 2, 1020, 100);
    [['IAS', '300', 150], ['HDG', '274', 400], ['V/S', '', 590], ['ALT', '35000', 790]].forEach(k => {
      q.fillStyle = '#0a0c0e'; q.fillRect(k[2] - 62, 12, 124, 34); q.fillStyle = '#ffb347'; q.font = '700 27px monospace'; q.textAlign = 'center'; q.fillText(k[1], k[2], 39);
      q.fillStyle = '#cfd5dc'; q.font = '600 13px sans-serif'; q.fillText(k[0], k[2] - 84, 34);
      q.fillStyle = '#15181c'; q.beginPath(); q.arc(k[2], 74, 17, 0, TAU); q.fill(); q.strokeStyle = '#8b939c'; q.lineWidth = 2; q.stroke(); });
    [40, 250, 300, 495, 690, 890, 940, 985].forEach((x, i) => { q.fillStyle = '#23272d'; q.fillRect(x - 17, 58, 34, 30); q.strokeStyle = '#8b939c'; q.lineWidth = 1.5; q.strokeRect(x - 17, 58, 34, 30); q.fillStyle = i % 3 === 0 ? '#36e05a' : '#4a5057'; q.fillRect(x - 11, 62, 22, 4); });
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 8; const m = c.m(0xffffff, { map: tx, glow: 0xffffff, gi: 0.55, rough: 0.5, side: T.FrontSide }); m.emissiveMap = tx; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.84, 0.082); g.rotateY(PI / 2); g.translate(X + 0.2715, 0.415, 0); c.add(g, m, G, 'Mode Control Panel (MCP)'); }
  const kinds = [['pfd', 0.80], ['nd', 0.40], ['eicas', 0], ['nd', -0.40], ['pfd', -0.80]], DUY = 0.145;
  kinds.forEach((k, i) => {
    const m = c.m(0xffffff, { map: duTex(k[0]), glow: 0xffffff, gi: 0.95, rough: 0.3, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.37, 0.27); g.rotateY(PI / 2); g.rotateZ(0.10); g.translate(px(DUY) + 0.006, DUY, k[1]);
    c.add(g, m, G, 'Anzeige ' + ['PFD links', 'ND links', 'EICAS', 'ND rechts', 'PFD rechts'][i]);
  });
  /* Mittelkonsole mit unterer Anzeige, CDU, Schubhebeln, Klappen- und Bremsklappenhebel */
  const cs = [box(1.05, 0.50, 0.50, X + 0.74, y0 + 0.25, 0), box(0.30, 0.34, 0.50, X + 0.36, y0 + 0.36, 0, { rz: 0.5 })];
  c.add(merge(cs), mPanel, G, 'Mittelkonsole');
  { const m = c.m(0xffffff, { map: duTex('mfd'), glow: 0xffffff, gi: 0.85, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.34, 0.25); g.rotateY(PI / 2); g.rotateZ(1.07); g.translate(X + 0.40, y0 + 0.495, 0); c.add(g, m, G, 'Multifunktionsanzeige unten');
    SIDES.forEach(s => { const g2 = new T.PlaneGeometry(0.13, 0.17); g2.rotateX(-PI / 2); g2.rotateY(PI / 2); g2.translate(X + 0.66, y0 + 0.503, 0.14 * s); c.add(g2, m, G, 'CDU'); }); }
  const lev = [];
  SIDES.forEach(s => lev.push(rod(V(X + 0.92, y0 + 0.5, 0.05 * s), V(X + 0.86, y0 + 0.68, 0.05 * s), 0.016, 6), rbox(0.05, 0.05, 0.075, 0.02, X + 0.855, y0 + 0.70, 0.05 * s)));
  lev.push(rod(V(X + 1.02, y0 + 0.5, 0.19), V(X + 1.0, y0 + 0.62, 0.19), 0.012, 6), rbox(0.04, 0.03, 0.07, 0.012, X + 1.0, y0 + 0.63, 0.19), rod(V(X + 0.9, y0 + 0.5, -0.19), V(X + 0.87, y0 + 0.62, -0.19), 0.012, 6), rbox(0.04, 0.03, 0.05, 0.012, X + 0.87, y0 + 0.63, -0.19));
  c.add(merge(lev), mGrey, G, 'Schubhebel, Klappenhebel, Bremsklappenhebel');
  /* Überkopfpaneel unter der Decke */
  const oy = x => FT(x) - 0.20;
  c.add(gridGeo(stepsBy(E - 0.02, E + 0.82, 0.14), [-1, 1], (x, u) => [x, oy(x), u * 0.36]), mPanel, G, 'Überkopfpaneel');
  /* Seitenkonsolen mit Tiller */
  const YS = y0 + 0.58, sc = [], cxs = stepsBy(X + 0.26, BK - 0.05, 0.12), cz = (x, k) => Math.max(0.3, halfW(x, YS, 0.03) - 0.30 * k);
  SIDES.forEach(s => {
    sc.push(gridGeo(cxs, [0, 1], (x, k) => [x, YS, cz(x, k) * s], { flip: s > 0 }), gridGeo(cxs, [0, 1], (x, k) => [x, lerp(YS, y0, k), cz(x, 1) * s], { flip: s > 0 }));
    sc.push(cyl(0.05, 0.05, 0.06, 'y', E - 0.42, YS + 0.04, (halfW(E - 0.42, YS, 0.04) - 0.16) * s, 14));
  });
  c.add(merge(sc), mPanel, G, 'Seitenkonsolen mit Bugradsteuerung (Tiller)');
  /* Sitze: Piloten vorn, zwei Beobachter dahinter */
  const S2 = [], S3 = [], Y = [];
  const seat = (x, z, sc2) => { S2.push(rbox(0.50, 0.12, 0.50, 0.05, x, y0 + 0.48, z), rbox(0.13, 0.66, 0.48, 0.05, x + 0.27, y0 + 0.86, z, { rz: -0.14 }), rbox(0.11, 0.20, 0.28, 0.05, x + 0.335, y0 + 1.30, z, { rz: -0.14 }), cyl(0.10, 0.16, 0.40, 'y', x + 0.02, y0 + 0.21, z, 12));
    S2.push(rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z + 0.27), rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z - 0.27));
    S3.push(rbox(0.44, 0.03, 0.42, 0.015, x - 0.01, y0 + 0.55, z), rbox(0.03, 0.5, 0.40, 0.015, x + 0.205, y0 + 0.88, z, { rz: -0.14 })); };
  SIDES.forEach(side => {
    const z = CK.eyeZ * side;
    seat(E + 0.14, z); seat(E + 1.08, 0.36 * side);
    /* Steuerhorn: Säule und hornförmiges Rad */
    const cx = X + 0.52, cy = y0 + 0.68;
    Y.push(rod(V(cx + 0.10, y0, z), V(cx, cy - 0.06, z), 0.03, 8), cyl(0.04, 0.04, 0.07, 'x', cx, cy - 0.04, z, 10));
    const ring = new T.TorusGeometry(0.15, 0.017, 6, 20, PI * 1.25); ring.rotateZ(PI * 0.875 + PI); ring.rotateY(PI / 2); ring.translate(cx + 0.02, cy + 0.02, z); Y.push(ring);
    Y.push(box(0.03, 0.035, 0.28, cx + 0.02, cy - 0.035, z));
    /* Seitenruderpedale */
    [-0.16, 0.16].forEach(d => Y.push(box(0.03, 0.14, 0.10, X + 0.02, y0 + 0.17, z + d, { rz: 0.5 })));
  });
  c.add(merge(S2), mSeat, G, 'Pilotensitze'); c.add(merge(S3), mFleece, G, 'Sitzbezug'); c.add(merge(Y), mDark, G, 'Steuerhörner und Pedale');
  /* Trennwand mit Cockpittür */
  c.add(gridGeo(range(-1, 1, 30), range(0, 1, 16), (u, v) => { const y = lerp(y0, FT(BK) - 0.06, v); return [BK, y, u * halfW(BK, y, 0.06)]; }), mWall, G, 'Trennwand');
  c.add(box(0.03, 1.9, 0.62, BK - 0.02, y0 + 0.96, 0), c.m(0x8d8a82, { rough: 0.8 }), G, 'Cockpittür');
})();

c = comp({
  id: 'kabine', name: 'Kabine', short: 'Kabine', cat: 'Kabine und Fracht', ata: '25', color: 0x4f8fd8, clip: true, anchor: [40, 0.3, 1.8],
  text: 'Die 747 hat zwei Passagierdecks. Auf dem Hauptdeck sitzt die Economy mit 10 Sitzen nebeneinander (3-4-3), vorn in der Nase und hinter Tür 1 die erste und die Business Class. Eine gerade Treppe führt ins Oberdeck im Buckel; bei der 747-8 ist es 4,1 m länger als bei der 747-400 und meist mit Business Class 2-2 bestuhlt. Boeing nennt rund 410 Sitze in drei Klassen. Neu gegenüber der 747-400 sind die Innenausstattung im Stil der 787 mit grösseren Gepäckfächern und LED-Licht.',
  facts: [['Sitze', 'rund 410 in drei Klassen (Boeing)'], ['Economy', '10 nebeneinander, 3-4-3'], ['Kabinenbreite', 'ca. 6,1 m Hauptdeck'], ['Oberdeck', 'bis x 29,8 m, 4,1 m länger als 747-400'], ['Im Modell', '']],
  parts: ['First Class in der Nase', 'Business-Suiten', 'Economy-Sitze', 'Treppe zum Oberdeck', 'Oberdeck', 'Gepäckfächer', 'Bordküchen und Toiletten', 'Kabinenböden']
});
(function () {
  const y0 = FLOOR, F = [], ECO = [], BUS = [], BIN = [], GAL = [], STR = [];
  F.push(gridGeo(stepsBy(2.6, 63.8, 0.5), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), gridGeo(stepsBy(2.6, 63.8, 0.5), [-1, 1], (x, u) => [x, y0 - 0.05, u * halfW(x, y0, 0.05)]));
  let nb = 0, ne = 0, nf = 0;
  const suite = (x, z, w, y) => { BUS.push(rbox(0.95, 0.12, w, 0.04, x, y + 0.48, z), rbox(0.16, 0.7, w, 0.04, x + 0.42, y + 0.86, z), box(1.05, 1.05, 0.05, x - 0.05, y + 0.52, z + (z > 0 ? -1 : 1) * (w / 2 + 0.03))); };
  /* First Class in der Nase: Suiten an den Wänden, die der Rumpf zum Bug hin enger werden lässt */
  for (let x = 3.6; x < 8.6; x += 1.45) [1.25, 0.45, -0.45, -1.25].forEach(z => { if (halfW(x, y0 + 0.6) < Math.abs(z) + 0.55) return; suite(x, z, 0.62, y0); nf++; });
  /* Business 1-2-1 hinter Tür 1; links lässt sie Platz für die Treppe */
  for (let x = 10.7; x < 21.4; x += 1.15) [[2.3, 0.62], [0.42, 0.55], [-0.42, 0.55], [-2.3, 0.62]].forEach(q => { const z = q[0]; if (z > 2 && x < 13.6) return; if (Math.abs(z) > 2 && halfW(x, y0 + 0.6) < 2.75) return; suite(x, z, q[1], y0); nb++; });
  /* Economy 3-4-3 */
  const EZ = [2.5, 2.04, 1.58, 0.69, 0.23, -0.23, -0.69, -1.58, -2.04, -2.5];
  const HEAD = [], LEGS = [];
  const seat = (x, z, y) => { ECO.push(rbox(0.46, 0.11, 0.42, 0.04, x, y + 0.44, z), rbox(0.09, 0.70, 0.42, 0.035, x + 0.25, y + 0.82, z, { rz: -0.12 })); HEAD.push(rbox(0.07, 0.17, 0.30, 0.025, x + 0.275, y + 1.08, z, { rz: -0.12 })); LEGS.push(box(0.4, 0.3, 0.04, x, y + 0.2, z)); };
  const eco = (xa, xb) => { for (let x = xa; x < xb; x += 0.79) EZ.forEach(z => { if (halfW(x, y0 + 0.9) < Math.abs(z) + 0.3) return; seat(x, z, y0); ne++; }); };
  eco(24.4, 33.9); eco(36.0, 44.9); eco(48.2, 59.6);
  /* Treppe vom Hauptdeck ins Oberdeck, links hinter Tür 1 */
  const NS = 15, SX0 = 10.6, SX1 = 13.3;
  for (let i = 0; i < NS; i++) { const x = lerp(SX0, SX1, i / NS), y = lerp(y0, UFLOOR, (i + 1) / NS); STR.push(box((SX1 - SX0) / NS + 0.01, 0.05, 0.9, x + (SX1 - SX0) / NS / 2, y - 0.025, 2.15)); }
  STR.push(rod(V(SX0, y0 + 0.95, 1.68), V(SX1, UFLOOR + 0.95, 1.68), 0.025, 6));
  /* Oberdeck: Boden, Business 2-2, Decke */
  const yu = UFLOOR, UX0 = 8.2, UX1 = 29.4, UPPER = [], CEIL = [], LED = [];
  UPPER.push(gridGeo(stepsBy(UX0, UX1, 0.3), [-1, 1], (x, u) => [x, yu, u * halfW(x, yu, 0.05)], { flip: true }), gridGeo(stepsBy(UX0, UX1, 0.3), [-1, 1], (x, u) => [x, yu - 0.06, u * halfW(x, yu, 0.05)]));
  for (let x = 14.2; x < 28.4; x += 1.25) [1.05, 0.5, -0.5, -1.05].forEach(z => { if (halfW(x, yu + 0.7) < Math.abs(z) + 0.32) return; BUS.push(rbox(0.6, 0.12, 0.5, 0.04, x, yu + 0.46, z), rbox(0.14, 0.72, 0.5, 0.04, x + 0.34, yu + 0.84, z, { rz: -0.15 })); nb++; });
  const uc = x => Math.min(FT(x) - 0.30, yu + 2.05);
  CEIL.push(gridGeo(stepsBy(9.8, UX1, 0.4), range(-1, 1, 8), (x, u) => [x, uc(x), u * Math.max(0, halfW(x, uc(x), 0.12))], { flip: true }));
  /* Gepäckfächer und Decke im Hauptdeck: Querschnitt als Linienzug (z, Höhe über Boden), entlang der Kabine gezogen */
  const XB0 = 10.4, XB1 = 60.2, ext = (prof, sgn, xa, xb) => gridGeo(stepsBy(xa == null ? XB0 : xa, xb == null ? XB1 : xb, 1.0), prof.map((_, i) => i), (x, i) => [x, y0 + prof[i][1], Math.sign(prof[i][0]) * Math.min(Math.abs(prof[i][0]), halfW(x, y0 + prof[i][1], 0.07)) * sgn], { flip: sgn < 0 });
  const PB = [[2.85, 1.60], [2.40, 1.60], [2.12, 1.66], [1.98, 1.82], [1.96, 2.04], [2.05, 2.17], [2.30, 2.22]], PC = [[0.74, 2.10], [0.82, 1.88], [0.72, 1.74], [0.40, 1.69], [0, 1.68], [-0.40, 1.69], [-0.72, 1.74], [-0.82, 1.88], [-0.74, 2.10]];
  LED.length = 0;
  SIDES.forEach(sg => {
    BIN.push(ext(PB, sg, sg > 0 ? 13.6 : XB0));
    CEIL.push(ext(range(0, 1, 10).map(u => [lerp(2.05, 0.74, u), 2.17 + lerp(0, -0.07, u) + 0.13 * Math.sin(PI * u)]), sg));
    LED.push(box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.185, 2.03 * sg), box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.115, 0.77 * sg));
  });
  BIN.push(ext(PC, 1));
  /* Bordküchen und Toiletten an den Türen */
  [[9.0, 0.6], [22.2, 0.9], [23.7, 0.7], [35.4, 0.9], [45.4, 0.9], [47.2, 0.7], [62.2, 1.4]].forEach(q => GAL.push(box(q[1], 1.95, 2.0, q[0], y0 + 0.98, 0)));
  GAL.push(box(0.9, 1.9, 1.6, 29.0, yu + 0.95, 0));
  c.add(merge(F), c.m(0x39414f, { rough: 0.95 }), null, 'Kabinenboden Hauptdeck');
  c.add(merge(UPPER), c.m(0x39414f, { rough: 0.95, side: T.DoubleSide }), null, 'Oberdeck');
  c.add(merge(BUS), c.m(0x6b7a8c, { rough: 0.7 }), null, 'First- und Business-Sitze');
  c.add(merge(ECO), c.m(0x1f3c78, { rough: 0.8 }), null, 'Economy-Sitze'); c.add(merge(HEAD), c.m(0x9fb0c8, { rough: 0.8 }), null, 'Kopfstützen'); c.add(merge(LEGS), c.m(0x55595e, { metal: 0.6, rough: 0.4 }), null, 'Sitzgestelle');
  c.add(merge(STR), c.m(0x8a8f96, { metal: 0.4, rough: 0.5 }), null, 'Treppe zum Oberdeck');
  const lit = (col, gi) => { const m = c.m(col, { rough: 0.7, side: T.DoubleSide, glow: col, gi }); m.userData.noHi = true; return m; };
  c.add(merge(CEIL), lit(0xf4f2ee, 0.42), null, 'Kabinendecke');
  c.add(merge(BIN), lit(0xe9e7e2, 0.30), null, 'Gepäckfächer');
  c.add(merge(LED), lit(0xfff6e6, 1.4), null, 'LED-Lichtbänder');
  c.add(merge(GAL), c.m(0xcfd3d6, { metal: 0.3, rough: 0.5 }), null, 'Bordküchen und Toiletten');
  c.nb = nb; c.ne = ne; c.nf = nf; c.facts[4][1] = nf + ' First, ' + nb + ' Business, ' + ne + ' Economy = ' + (nf + nb + ne) + ' Sitze';
})();

c = comp({
  id: 'fracht', name: 'Frachträume', short: 'Fracht', cat: 'Kabine und Fracht', ata: '25-50', color: 0xc08a4e, clip: true, anchor: [18, -2.2, 1.0],
  text: 'Unter dem Hauptdeck liegen ein vorderer und ein hinterer Frachtraum für Container und Paletten sowie ein Bulk-Raum für loses Gepäck. Die Container LD-1 und LD-3 stehen zu zweit nebeneinander; Rollenbahnen und Antriebsrollen im Boden bewegen sie. Zwischen den Räumen liegen der Mittelflügelkasten und die Schächte der vier Hauptfahrwerke. Alle Frachttüren sitzen rechts.',
  facts: [['Vorderer Frachtraum', 'x 11 bis 24 m (im Modell 16 Container)'], ['Hinterer Frachtraum', 'x 41 bis 53 m (im Modell 14 Container)'], ['Bulk', 'hinten, für loses Gepäck und Tiere'], ['Frachttüren', 'rechts: 2,64 m vorn und hinten, 1,12 m Bulk']],
  parts: ['Vorderer Frachtraum', 'Hinterer Frachtraum', 'Bulk-Frachtraum', 'Container', 'Frachtboden']
});
(function () {
  const L = [], Fl = [];
  const ld3 = (x, z) => { const s = Math.sign(z), g = new T.BoxGeometry(1.53, 1.6, 1.56); g.translate(x, CFLOOR + 0.8, z); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < CFLOOR + 0.5 && Math.abs(p.getZ(i)) > Math.abs(z) + 0.5) p.setZ(i, z + s * 0.28); } g.computeVertexNormals(); return g; };
  for (let x = 11.6; x < 23.8; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  for (let x = 41.6; x < 52.8; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  Fl.push(box(13.4, 0.05, 2 * halfW(17.5, CFLOOR), 17.5, CFLOOR - 0.03, 0), box(12.6, 0.05, 2 * halfW(47, CFLOOR), 47.2, CFLOOR - 0.03, 0));
  c.add(merge(L), c.m(0xb9bec4, { metal: 0.6, rough: 0.45 }), null, 'Container');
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
const engP = (D, x, y, z) => V(D.x + x, D.y + y, D.z + z * Math.sign(D.z));   // Punkt am Triebwerk D, z positiv = nach aussen
const RT = 0.06;                                 // Rohrdicke im Modell (übertrieben, damit man sie sieht)
const ycAt = x => sec(x).yc;

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [36, -2.2, 14],
  text: 'Die 747-8 Intercontinental tankt rund 243 000 Liter. Im Mittelflügelkasten liegt der Mitteltank, in jedem Flügel zwei Haupttanks (innen Haupttank 2 bzw. 3, aussen 1 bzw. 4) und ein Reservetank, an der Spitze ein Entlüftungstank; dazu kommt der Tank im Höhenleitwerk. Normal speist jeder Haupttank sein Triebwerk (Tank zu Triebwerk); über eine Querspeiseleitung kann jeder Tank jedes Triebwerk versorgen. Mitteltank und Höhenleitwerkstank werden zuerst geleert, der Kraftstoff im Höhenleitwerk wird dazu in den Mitteltank umgepumpt. Ablassdüsen nahe den Flügelspitzen erlauben Schnellablass.',
  facts: [['Nutzbarer Kraftstoff', 'ca. 243 000 l (747-8I)'], ['Tanks', 'Mitteltank, 4 Haupttanks, 2 Reservetanks, Höhenleitwerkstank, 2 Entlüftungstanks'], ['Speisung', 'Tank zu Triebwerk, Querspeisung möglich'], ['Schnellablass', 'Düsen nahe den Flügelspitzen'], ['Betankung', 'Druckbetankung unter dem linken Flügel']],
  parts: ['Mitteltank', 'Haupttanks 1 bis 4', 'Reservetanks', 'Höhenleitwerkstank', 'Entlüftungstanks', 'Förderpumpen', 'Querspeiseleitung', 'Schnellablassdüsen', 'Betankungsstation']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 3.5, 'Mitteltank', 1], [3.55, 16.6, 'Haupttank 2 und 3', 1], [16.65, 26.2, 'Haupttank 1 und 4', 1], [26.25, 28.8, 'Reservetanks', 1], [28.85, 30.8, 'Entlüftungstanks', 0]].forEach(t => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.60, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2]); if (t[3]) c.add(gb, mFuel, null, t[2] + ', Kraftstoff');
  });
  const gh = both(foilGeo(HT, stepsBy(1.8, 9.0, 0.9), 0.14, 0.62, { sc: 0.8, nF: 8 }));
  c.add(gh, shell, THS.inner, 'Höhenleitwerkstank'); c.add(gh, mFuel, THS.inner, 'Höhenleitwerkstank, Kraftstoff');
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z), sp = D.no === 2 || D.no === 3 ? 9.0 : 20.5, pump = onW(sp, 0.2, -0.7, side);
    L.push(tube([pump, onW((sp + s) / 2, 0.18, -0.7, side), onW(s, 0.15, -0.6, side), engP(D, 5.0, 1.55, 0), engP(D, 3.6, 1.15, 0), engP(D, 3.0, 0.8, 0.25)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(4.5, 0.58, -0.7, side), onW(30.4, 0.58, -0.7, side), onW(31.0, 0.8, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    const j = onW(31.0, 0.9, -1, side); P.push(cyl(0.08, 0.04, 0.4, 'x', j.x, j.y, j.z, 10));
  });
  L.push(tube([onW(20.5, 0.24, -0.6, 1), onW(9.0, 0.24, -0.6, 1), V(30.5, -2.55, 1.2), V(30.5, -2.55, -1.2), onW(9.0, 0.24, -0.6, -1), onW(20.5, 0.24, -0.6, -1)], RT));   // Querspeiseleitung
  L.push(tube([V(30.5, -2.55, 0.6), V(36, -2.7, 0.9), V(50, -2.6, 0.9), V(62, -0.4, 0.8), V(69.5, 1.2, 0.4)], RT * 0.7));   // Umpumpleitung Höhenleitwerk und APU
  const rc = onW(14.0, 0.3, -1, 1);
  L.push(tube([rc, onW(12.5, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, -1), onW(14, 0.35, -0.6, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Kraftstoffleitungen');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 30.5, -2.55, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen, Ventile, Betankungsstation');
})();

/* ====================== HYDRAULIK: VIER SYSTEME ====================== */
const HYDTXT = 'Jedes System hat eine triebwerksgetriebene Pumpe (EDP) an seinem Triebwerk und eine Bedarfspumpe, die mit Zapfluft oder Strom läuft, wenn mehr Leistung gebraucht wird oder das Triebwerk steht. Jedes Ruder hängt an mehreren Systemen, so dass die 747 auch mit nur einem intakten System steuerbar bleibt.';
const HYD = [
  { id: 'hyd_1', name: 'Hydraulik 1', short: 'Hyd 1', col: 0x3fbf5f, k: 0, text: 'System 1 wird vom Triebwerk 1 (links aussen) angetrieben. Es betätigt unter anderem Fahrwerk und Ersatzbremsen sowie Ruder-Stellzylinder. ' + HYDTXT,
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP am Triebwerk 1, Bedarfspumpe'], ['Verbraucher', 'Fahrwerk, Ersatzbremsen, Flugsteuerung']], parts: ['Triebwerkspumpe', 'Bedarfspumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_2', name: 'Hydraulik 2', short: 'Hyd 2', col: 0x4d7dff, k: 1, text: 'System 2 wird vom Triebwerk 2 (links innen) angetrieben und versorgt Ruder-Stellzylinder. ' + HYDTXT,
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP am Triebwerk 2, Bedarfspumpe'], ['Verbraucher', 'Flugsteuerung']], parts: ['Triebwerkspumpe', 'Bedarfspumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_3', name: 'Hydraulik 3', short: 'Hyd 3', col: 0xffd23f, k: 2, text: 'System 3 wird vom Triebwerk 3 (rechts innen) angetrieben und versorgt Ruder-Stellzylinder. ' + HYDTXT,
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP am Triebwerk 3, Bedarfspumpe'], ['Verbraucher', 'Flugsteuerung']], parts: ['Triebwerkspumpe', 'Bedarfspumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_4', name: 'Hydraulik 4', short: 'Hyd 4', col: 0xe0566e, k: 3, text: 'System 4 wird vom Triebwerk 4 (rechts aussen) angetrieben. Es betätigt unter anderem Fahrwerk und Normalbremsen sowie Ruder-Stellzylinder. ' + HYDTXT,
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP am Triebwerk 4, Bedarfspumpe'], ['Verbraucher', 'Fahrwerk, Normalbremsen, Flugsteuerung']], parts: ['Triebwerkspumpe', 'Bedarfspumpe', 'Behälter', 'Leitungen'] }
];
const RAT = {};                                   // die 747 hat keine Stauluftturbine
HYD.forEach(h => {
  const D = ENGS[h.k], side = Math.sign(D.z);
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systeme', ata: '29', color: h.col, clip: true, vis: false, anchor: [D.x + 5, D.y - 0.6, D.z + 1.2 * side], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.66 + h.k * 0.02, dy = (h.k - 1.5) * 0.1, zt = (1.5 - h.k) * 0.25;
  const hub = V(37.2, -2.45 + dy, zt), s = Math.abs(D.z);
  L.push(tube([engP(D, 2.7, -1.0, 0.2), engP(D, 4.6, 1.4, 0.15), engP(D, 6.7, 1.65, 0), onW(s, f, -0.3, side), onW(s * 0.5 + 1.5, f, -0.3, side), onW(SB + 0.3, f, -0.3, side), hub], RT));
  L.push(tube([hub, V(46, -2.6 + dy, zt), V(58, -1.5 + dy, zt), V(65, 0.4 + dy, zt * 0.6), V(68.6, 1.3 + dy, 0)], RT));
  L.push(tube([V(68.6, 1.3 + dy, 0), V(69.2, 3.0, 0.08 * (h.k - 1.5)), fv(VT, 1.5 + h.k * 2.2, fRud(1.5 + h.k * 2.2) - 0.03, 0)], RT * 0.8));
  L.push(tube([V(68.6, 1.3 + dy, 0), sideV(fv(HT, 2.6 + (h.k % 2) * 4.2, fEl(2.6 + (h.k % 2) * 4.2) - 0.03, 0), side)], RT * 0.8));
  L.push(tube([onW(s * 0.5 + 1.5, f, -0.3, side), onW(Math.max(s + 4, 20), f + 0.02, -0.3, side), onW(27, f + 0.04, -0.3, side)], RT * 0.8));
  if (h.k === 0 || h.k === 3) {
    L.push(tube([hub, V(MG.x, -2.2, (MG.z - 1.0) * side), V(BG.x, -2.2, BG.z * side)], RT * 0.8));
    if (h.k === 0) L.push(tube([hub, V(30, -2.9, 0.2), V(15, -2.9, 0.3), V(9.5, -2.3, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
  }
  P.push(cyl(0.15, 0.15, 0.38, 'x', D.x + 2.7, D.y - 1.0, D.z + 0.2 * side, 14));
  P.push(cyl(0.26, 0.26, 0.7, 'x', 35.6, -2.55, side * (0.9 + (h.k === 0 || h.k === 3 ? 0.8 : 0)), 16));
  c.add(merge(L), mL, null, 'Hydraulikleitungen');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen und Behälter');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Elektrische Anlage', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [11, -1.6, 1.6],
  text: 'Jedes der vier Triebwerke treibt einen Generator mit konstanter Drehzahl (IDG) für 115 V Wechselstrom an, dazu kommen zwei Generatoren an der APU und zwei Bodenstromanschlüsse. Die vier Sammelschienen arbeiten normal parallel, so dass ein Generator ausfallen kann, ohne dass ein Verbraucher es merkt. Gleichrichter liefern 28 V Gleichstrom, Batterien halten die wichtigsten Geräte im Notfall am Leben. Die Elektronik sitzt im Hauptelektronikraum unter dem Hauptdeck hinter dem Bugfahrwerk.',
  facts: [['Hauptgeneratoren', '4 IDG, je 90 kVA'], ['APU', '2 Generatoren'], ['Bodenstrom', '2 Anschlüsse unter dem Bug'], ['Netz', '115 V AC, 28 V DC'], ['Elektronikraum', 'unter dem Hauptdeck vorn']],
  parts: ['Generatoren (IDG)', 'APU-Generatoren', 'Elektronikraum', 'Hauptleitungen', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    P.push(cyl(0.24, 0.24, 0.5, 'x', D.x + 3.0, D.y - 1.0, D.z - 0.3 * side, 16));
    L.push(tube([engP(D, 3.0, -1.0, -0.3), engP(D, 4.9, 1.35, -0.1), engP(D, 7.1, 1.7, 0), onW(s, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(26, -1.6, 1.1 * side), V(15, -1.3, 1.5 * side), V(10.5, -1.4, 1.1 * side)], RT * 0.8));
  });
  L.push(tube([V(71.5, ycAt(71.5) - 0.2, 0.3), V(66, ycAt(66) - 0.5, 1.0), V(50, -0.9, 2.2), V(30, -0.9, 2.5), V(14, -0.9, 2.2), V(10.5, -1.4, 1.1)], RT * 0.8));
  L.push(tube([V(10.5, -1.4, 0), V(10, -0.9, 0.5), V(4.6, -0.9, 0.8), V(3.0, -0.4, 0.7)], RT * 0.7));
  for (let i = 0; i < 8; i++) P.push(box(0.55, 1.1, 0.5, 9.3 + (i % 4) * 0.65, -1.55, i < 4 ? 0.7 : -0.7));
  P.push(box(0.5, 0.3, 0.4, 9.2, -2.3, 0));
  c.add(merge(L), mL, null, 'Hauptleitungen'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generatoren und Elektronikraum');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Zapfluft und Enteisung', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [33, -1.0, 9],
  text: 'Heisse, verdichtete Luft wird am Hochdruckverdichter jedes GEnx-2B entnommen, im Vorkühler im Pylon abgekühlt und über eine Sammelleitung entlang der Flügelvorderkante zur Rumpfmitte geführt. Dort speist sie die drei Klimaaggregate, die luftgetriebenen Hydraulik-Bedarfspumpen, die Antriebe der Krüger-Klappen und das Anlassen der Triebwerke. Ein Abzweig heizt die Flügelvorderkante (Flügelenteisung). Am Boden liefert die APU die Zapfluft.',
  facts: [['Quelle', '4 Triebwerke, am Boden APU'], ['Vorkühler', 'im Pylon'], ['Verbraucher', '3 Packs, Bedarfspumpen, Krüger-Antriebe, Enteisung, Triebwerksstart'], ['Sammelleitung', 'entlang der Vorderkante, quer durch den Rumpf']],
  parts: ['Zapfluftventile', 'Vorkühler', 'Sammelleitung', 'Querverbindung', 'Flügelenteisung']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    L.push(tube([engP(D, 4.0, 0.7, 0), engP(D, 5.7, 1.5, 0), engP(D, 6.9, 1.75, 0), onW(s, 0.08, 0.1, side)], RT * 1.2));
    P.push(box(0.7, 0.4, 0.45, D.x + 6.0, D.y + 1.75, D.z));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(21.18, 0.08, 0.1, side), onW(11.93, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(24.8, -2.2, 1.2 * side)], RT * 1.2));
    A.push(tube([onW(12.6, 0.05, 0.25, side), onW(31.0, 0.05, 0.25, side)], RT * 0.8));
  });
  L.push(tube([V(24.8, -2.2, 1.2), V(24.8, -2.2, -1.2)], RT * 1.2));
  L.push(tube([V(24.8, -2.2, 0), V(30, -2.4, 0.6), V(45, -2.6, 0.6), V(58, -1.4, 0.6), V(65, 0.5, 0.5), V(70.0, ycAt(70) - 0.3, 0.3)], RT));
  c.add(merge(L), mL, null, 'Zapfluftleitungen'); c.add(merge(A), mW, null, 'Flügelenteisung'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Vorkühler');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druck', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [22, -2.9, -2.4],
  text: 'Drei Klimaaggregate (Packs) unter dem Hauptdeck vor dem Mittelflügelkasten kühlen die Zapfluft in Luftkreisläufen mit Turbine und Wärmetauschern. In der Mischkammer wird sie mit gefilterter Kabinenluft gemischt und über Steigleitungen in die Deckenkanäle von Haupt- und Oberdeck verteilt. Zwei Ausflussventile hinten regeln den Kabinendruck.',
  facts: [['Packs', '3 vor dem Mittelflügel'], ['Kabinendruckhöhe', 'höchstens 8 000 ft'], ['Luftmischung', 'rund 50 % Frischluft, HEPA-Filter'], ['Zonen', 'mehrere Temperaturzonen, Haupt- und Oberdeck']],
  parts: ['Klimaaggregate', 'Mischkammer', 'Steigleitungen', 'Deckenkanäle', 'Ausflussventile']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  [1, 0, -1].forEach(k => {
    P.push(rbox(2.6, 0.8, 1.1, 0.15, 22.0, -2.75 + Math.abs(k) * 0.15, 1.35 * k));
    L.push(tube([V(22.0, -2.3, 1.35 * k), V(20.6, -1.6, 0.6 * k), V(20.0, -1.25, 0)], RT * 1.2));
  });
  SIDES.forEach(side => {
    L.push(tube([V(20.0, -1.25, 0), V(19.8, -0.9, 2.7 * side), V(19.8, 1.35, 2.6 * side), V(19.8, 1.75, 1.4 * side), V(8, 1.75, 1.4 * side)], RT * 1.1));
    L.push(tube([V(19.8, 1.75, 1.4 * side), V(60, 1.75, 1.4 * side)], RT * 1.1));
    L.push(tube([V(19.8, 1.75, 1.4 * side), V(19.8, 3.4, 1.2 * side), V(19.8, 3.95, 0.9 * side)], RT), tube([V(9.6, 3.95, 0.9 * side), V(28.6, 3.95, 0.9 * side)], RT));
  });
  P.push(box(1.0, 0.7, 1.2, 20.0, -1.3, 0));
  c.add(merge(L), mL, null, 'Luftverteilung'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs und Mischkammer');
})();
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0xc77dff, clip: true, anchor: [71.5, 2.6, 1.0],
  text: 'Im Heckkonus sitzt eine kleine Gasturbine (Auxiliary Power Unit). Am Boden liefert sie Strom und Zapfluft für Klima und Triebwerksstart, im Flug dient sie als Reserve für den Strom. Vor dem Start öffnet sich die Einlassklappe; die Abgase verlassen das Flugzeug durch die Öffnung am Heckende. Ein Brandschott trennt sie vom Rumpf.',
  facts: [['Lage', 'Heckkonus, hinter dem Druckschott'], ['Leistung', '2 Generatoren und Zapfluft'], ['Abgas', 'Auslass am Heckende']],
  parts: ['Gasturbine', 'Generatoren', 'Einlassklappe', 'Abgasrohr', 'Brandschott']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 }), y0 = ycAt(71.4);
  c.add(merge([cyl(0.4, 0.4, 1.3, 'x', 71.0, y0, 0, 20), cyl(0.24, 0.4, 0.5, 'x', 71.9, y0, 0, 18), tube([V(72.1, y0, 0), V(72.9, lerp(y0, ycAt(LEN), 0.5), 0), V(LEN - 0.05, ycAt(LEN), 0)], 0.16, { rs: 12 })]), m, null, 'Gasturbine und Abgasrohr');
  const yb = ycAt(70.0); c.add(box(0.05, 2.0, 1.6, 70.0, yb, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Brandschott');
  const xa = 70.6, xb = 71.6, tA = 0.70, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Einlassklappe');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xffe066, anchor: [54.6, 1.4, 34.6],
  text: 'Positionslichter an den Flügelspitzen (links rot, rechts grün, hinten weiss) sitzen am Ende der Raked Wingtips. Dazu blitzen weisse Strobes, oben und unten am Rumpf rote Beacons, die anzeigen, dass Triebwerke laufen oder gleich starten. Lande- und Rollscheinwerfer sitzen in der Flügelwurzel und am Bugfahrwerk.',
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
    const tip = sideV(fv(W, TIP - 0.03, 0.3, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.05, 0.8, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN + 0.07, ycAt(LEN) + 0.25, 0), 0xffffff, 'strobe'); lamp(V(41, FT(41) + 0.05, 0), 0xff2020, 'beacon'); lamp(V(33, -3.70, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, -3.5, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Luftdaten-Sensoren', short: 'Sensoren', cat: 'Avionik und Licht', ata: '34', color: 0x7ee0c2, anchor: [4.0, -0.6, 2.6],
  text: 'Am Bug messen Staurohre (Pitot) den Gesamtdruck, statische Druckabnehmer den Umgebungsdruck, Anstellwinkelgeber und Temperaturfühler den Luftzustand. Die Luftdatenrechner berechnen daraus Fahrt, Höhe, Mach und Anstellwinkel für Anzeigen, Autopilot und Flugsteuerung.',
  facts: [['Staurohre', '3, beheizt'], ['Anstellwinkelgeber', '2'], ['Temperaturfühler', 'TAT-Sonde'], ['Rechner', 'Luftdaten- und Trägheitsreferenzsystem']],
  parts: ['Staurohre', 'Anstellwinkelgeber', 'Statische Druckabnehmer', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[3.9, -0.35, 1], [3.9, -0.85, 1], [3.9, -0.35, -1], [3.9, -0.85, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(5.2, -1.1, side), a = fv3(5.2, t, 0), b = fv3(5.2, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Staurohre und Anstellwinkelgeber');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Rumpfstruktur', short: 'Spanten', cat: 'Struktur', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [52, 2.4, 2.6],
  text: 'Spanten im Abstand von rund 0,6 m geben dem Rumpf die Form, Stringer in Längsrichtung versteifen die Haut. Der Kabinenboden liegt auf Querträgern, darunter der Frachtboden. Ein zweiter Boden trägt das Oberdeck im Buckel. Vorn schliesst das Druckschott hinter dem Radom, hinten ein gewölbtes Druckschott vor dem Heckkonus den druckbelüfteten Bereich ab.',
  facts: [['Spantabstand', 'ca. 0,6 m'], ['Druckschotte', 'vorn eben, hinten gewölbt'], ['Druckdifferenz', 'ca. 0,6 bar'], ['Böden', 'Hauptdeck, Oberdeck, Frachtraum']], parts: ['Spanten', 'Stringer', 'Bodenträger', 'Oberdeckboden', 'Druckschotte']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 73; x += 1.2) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.2, 66, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  { const xb = 63.6, sb = sec(xb); F.push(lathe(range(0, 1, 10).map(u => [(sb.w - 0.08) * Math.sin(u * PI / 2) + 0.01, xb + 0.9 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, (sb.hu + sb.hl) / 2 / sb.w, 1).translate(0, sb.yc + (sb.hu - sb.hl) / 2, 0)); }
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
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.3)], oben: [new T.Plane(V(0, -1, 0), 1.08)], ober: [new T.Plane(V(0, -1, 0), 3.62)], quer: [new T.Plane(V(1, 0, 0), -30)] };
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
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['krueger', 'klappen', 'innenquerruder', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const HYDS = ['hyd_1', 'hyd_2', 'hyd_3', 'hyd_4'];
const SYS = ['kraftstoff'].concat(HYDS, ['elektrik', 'zapfluft', 'klima', 'apu', 'struktur', 'fluegelstruktur']);
const GEARS = ['hauptfahrwerk', 'rumpffahrwerk', 'bugfahrwerk'], ENGP = ['triebwerk', 'pylone'];
const PRESETS = [
  { id: 'aussen', name: 'Aussen', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'Röntgen', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Struktur', vis: ['rumpf', 'struktur', 'fluegelstruktur', 'fluegel', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung', 'gondel'].concat(CTRL, GEARS, ENGP), ghost: ['rumpf', 'fluegel', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung'], cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulik', vis: SKINS.concat(CTRL, GEARS, ['triebwerk', 'pylone'], HYDS), ghost: SKINS, cut: 'aus', view: 'top' },
  { id: 'kraftstoff', name: 'Kraftstoff', vis: SKINS.concat(['triebwerk', 'pylone', 'kraftstoff', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Luft und Strom', vis: SKINS.concat(['triebwerk', 'pylone', 'zapfluft', 'klima', 'elektrik', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Hauptdeck', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'oben', view: 'top' },
  { id: 'oberdeck', name: 'Oberdeck', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'ober', view: 'topf' },
  { id: 'triebwerk', name: 'GEnx-2B offen', vis: without(ALL, SYS).concat(['apu']), ghost: ['gondel'], cut: 'aus', view: 'eng' }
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
  home: { dir: [-0.76, 0.17, 0.62], t: [37, 1.0, 0], span: 66, vspan: 27 }, side: { dir: [0, 0.03, 1], t: [38.1, 2.6, 0], span: 80, vspan: 30 },
  top: { dir: [0.0001, 1, 0.012], t: [38.1, 0, 0], span: 78 }, topf: { dir: [0.0001, 1, 0.012], t: [19.5, 0, 0], span: 30 }, front: { dir: [-1, 0.1, 0.06], t: [30, 2.5, 0], span: 74, vspan: 30 },
  rear: { dir: [1, 0.22, 0.34], t: [40, 3, 0], span: 72, vspan: 34 }, eng: { dir: [-0.78, 0.12, 0.62], t: [XE + 2.6, YE + 0.2, ZE], span: 10 },
  tip: { dir: [-0.5, 0.35, 0.79], t: [W.le(32.5) + 1.0, W.yr(32.5), 32.0], span: 10 }, gear: { dir: [0.42, 0.03, 0.91], t: [37.6, -4.0, 3.6], span: 11 },
  hl: { dir: [0.72, 0.34, 0.6], t: [46.5, -0.3, 16], span: 26 },
  cockpit: { pos: [CK.bulk - 0.35, CK.eyeY + 0.15, -0.02], t: [CK.panelX - 0.5, CK.eyeY - 0.45, 0], fov: 70 }, pilot: { pos: [CK.eyeX, CK.eyeY, CK.eyeZ], t: [CK.eyeX - 3, CK.eyeY - 1.12, CK.eyeZ * 0.55], fov: 72 },
  cabin: { pos: [59.6, FLOOR + 1.62, 1.13], t: [20, FLOOR + 0.9, 1.0], fov: 66 }, upper: { pos: [27.7, UFLOOR + 1.45, 0.2], t: [10, UFLOOR + 0.9, 0.2], fov: 66 }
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
const INTRO = '<div class="ih"><h2>Bauteil wählen</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'Ein Tipp' : 'Ein Klick') + ' auf ein Bauteil im Modell oder in der Liste zeigt Aufgabe, Kenndaten und Bestandteile. Mit dem Häkchen blendet man ein System ein oder aus, der Halbkreis macht es durchsichtig. Der Rundgang oben führt durch die Besonderheiten der 747-8.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd_1: 'hyd_1', hyd_2: 'hyd_2', hyd_3: 'hyd_3', hyd_4: 'hyd_4', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack' };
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
/* 747-8: Klappenhebel UP, 1, 5, 10, 20, 25, 30; Krüger-Klappen ab 1 ganz ausgefahren. Einträge: [Krüger 0..1, Klappenwinkel, Anzeige] */
const CONF = [[0, 0, 'UP'], [1, 1, '1'], [1, 5, '5'], [1, 10, '10'], [1, 20, '20'], [1, 25, '25'], [1, 30, '30']];
const A = {
  gear: 1, gearCmd: 1, conf: 0, kru: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 2, thsCmd: 2,
  door: 0, doorCmd: 0, eng: [false, false, false, false], thr: 0, n1: [0, 0, 0, 0], n2: [0, 0, 0, 0], ang1: [0, 0, 0, 0], ang2: [0, 0, 0, 0], rev: 0, revCmd: 0,
  apu: false, apuN: 0, apuFlap: 0, ext: false, dem: false, ratCmd: false, rat: 0, ratAng: 0, fuel: 60,
  lights: false, air: false, ias: 0, iasCmd: 0, hp: [0, 0, 0, 0], ai: false, t: 0
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.5, anyRun = () => [0, 1, 2, 3].some(run), anyEng = () => A.eng.some(Boolean);
const FS = {};
function systems(dt) {
  const any = anyRun(), gen = any || A.apuN > 0.95 || A.ext, bleed = any || A.apuN > 0.95;
  const tgt = [0, 1, 2, 3].map(k => run(k) || (A.dem && (gen || bleed)) ? 3000 : 0);
  A.hp = A.hp.map((p, i) => toward(p, tgt[i], dt * (tgt[i] > p ? 2600 : 700)));
  FS.fuel = A.n2.some(n => n > 0.05) || A.apuN > 0.1;
  HYDS.forEach((id, i) => { FS[id] = A.hp[i] > 1500; });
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
  ANIM.kru.forEach(p => setPivot(p, -kr * (p.vc ? 2.15 : 1.95) * p.side));       // Krüger-Klappe schwenkt um die Nase nach vorn unten
  ANIM.flaps.forEach(p => { const k = A.flap / 30; setPivot(p, -A.flap * (p.aft ? 0.62 : 0.9) * D2R * p.side, V(0.62 * p.cf * k, -0.10 * p.cf * k, 0)); if (p.aft) setPivot(p.aft, -A.flap * 0.6 * D2R * p.side); });
  const outLock = A.flap < 0.5;                                                     // äussere Querruder bei eingefahrenen Klappen blockiert
  ANIM.flaperon.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 20; setPivot(p, -down * D2R * p.side); });
  ANIM.ail.forEach(p => { const down = outLock ? 0 : (p.side > 0 ? A.roll : -A.roll) * 22; setPivot(p, -down * D2R * p.side); });
  ANIM.spoil.forEach(p => {
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 3) a = Math.max(up * 35, A.sb * 30); a = Math.max(a, A.gs * 60);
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
  taxi: { gearCmd: 1, conf: 4, sbCmd: 0, gsCmd: 0, eng: [true, true, true, true], thr: 0.05, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 15, thsCmd: 4 },
  to: { gearCmd: 1, conf: 4, sbCmd: 0, gsCmd: 0, eng: [true, true, true, true], thr: 1, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 160, thsCmd: 4 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true, true, true], thr: 0.75, revCmd: 0, doorCmd: 0, lights: false, apu: false, dem: false, ratCmd: false, air: true, iasCmd: 290, thsCmd: 1 },
  ldg: { gearCmd: 1, conf: 6, sbCmd: 0, gsCmd: 0, eng: [true, true, true, true], thr: 0.3, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: true, iasCmd: 150, thsCmd: 3 },
  roll: { gearCmd: 1, conf: 6, sbCmd: 0, gsCmd: 1, eng: [true, true, true, true], thr: 0, revCmd: 1, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 70, thsCmd: 3 }
};
let phase = 'park';
function setPhase(p) {
  phase = p; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0;
  /* im Flug laufen die Triebwerke schon: keine Anlaufphase, sonst fiele kurz der Strom aus */
  if (A.air) for (let k = 0; k < 4; k++) if (A.eng[k]) { A.n1[k] = 0.2 + 0.72 * A.thr; A.n2[k] = 0.6 + 0.4 * A.n1[k]; }
  if (A.air) A.hp = [3000, 3000, 3000, 3000];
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
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Teil' : t < 0.8 ? 'CLB' : t < 0.97 ? 'CON' : 'TO';
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === phase));
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.conf));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => b.setAttribute('aria-pressed', !!A.eng[+b.dataset.e]));
  const sv = { apu: A.apu, ext: A.ext, dem: A.dem, ai: A.ai };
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
  const f = 'Flaps ' + CONF[A.conf][2] + ' | Krüger ' + (A.kru < 0.02 ? 'ein' : A.kru > 0.98 ? 'aus' : 'fahren …');
  const n = 'N1 ' + A.n1.map(v => Math.round(v * 100)).join(' | ') + ' %';
  const src = [anyRun() ? 'Triebwerke' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU startet' : '', A.ext ? 'Bodenstrom' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'nur Batterie';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Positionslichter', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || anyEng()], ['Schubumkehr', A.rev > 0.5], ['Bodenspoiler', A.gs > 0.5], ['Äussere Querruder blockiert', A.flap < 0.5]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const key = g + f + n + sys + hp.join() + chips.map(x => x[1] ? 1 : 0).join('') + live;
  if (key === lastLive && !force) return; lastLive = key;
  $('gearOut').textContent = g; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = [['1', 0x3fbf5f], ['2', 0x4d7dff], ['3', 0xffd23f], ['4', 0xe0566e]].map((h, i) => '<span class="' + (hp[i] > 1500 ? 'on' : '') + '" style="--c:' + hex(h[1]) + '"><b>' + h[0] + '</b>' + hp[i] + ' psi</span>').join('');
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  if (id.indexOf('hyd_') === 0) { const i = HYDS.indexOf(id); return 'Jetzt: ' + hp[i] + ' psi' + (hp[i] > 1500 ? '.' : ', drucklos. Druck gibt es mit laufendem Triebwerk oder den Bedarfspumpen (Bedienung › Systeme).'); }
  if (id === 'kraftstoff') return 'Jetzt: ' + Math.round(A.fuel) + ' % Füllung, ' + (on ? 'Pumpen fördern.' : 'kein Verbraucher in Betrieb.');
  if (id === 'elektrik') return on ? 'Jetzt: Netz versorgt über ' + [[0, 1, 2, 3].filter(run).map(k => 'IDG ' + (k + 1)).join(', '), A.apuN > 0.95 ? 'APU-Generatoren' : '', A.ext ? 'Bodenstrom' : ''].filter(Boolean).join(', ') + '.' : 'Jetzt: nur Batterie. APU oder Bodenstrom unter Bedienung › Systeme einschalten.';
  return on ? 'Jetzt: Zapfluft von ' + [[0, 1, 2, 3].filter(run).length ? 'Triebwerk ' + [0, 1, 2, 3].filter(run).map(k => k + 1).join(', ') : '', A.apuN > 0.95 && !anyRun() ? 'der APU' : ''].filter(Boolean).join(', ') + '.' : 'Jetzt: keine Zapfluft. APU oder ein Triebwerk starten.';
}
const LEG = [['kraftstoff', 'fuel', 'Kraftstoff'], ['hyd_1', 'hyd_1', 'Hydraulik 1'], ['hyd_2', 'hyd_2', 'Hydraulik 2'], ['hyd_3', 'hyd_3', 'Hydraulik 3'], ['hyd_4', 'hyd_4', 'Hydraulik 4'], ['elektrik', 'elec', 'Elektrik'], ['zapfluft', 'bleed', 'Zapfluft'], ['klima', 'pack', 'Klimaluft']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join() + S.preset;
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'fliesst' : 'steht') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'fluegelspitze', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'rumpffahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd_1', 'hyd_2', 'hyd_3', 'hyd_4', 'zapfluft', 'klima', 'elektrik', 'apu'];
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
/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 747-8 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'Die letzte und längste 747', tag: 'Masse', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'Mit 76,25 m ist die 747-8 die längste 747 und war bis zur 777-9 das längste Verkehrsflugzeug. Der orange Umriss zeigt zum Vergleich eine A321neo am selben Haltepunkt.',
    html: '<p>Die 747-8 ist die dritte Generation des Jumbos: gegenüber der 747-400 um 5,6 m gestreckt, mit neuem Flügel, neuen Triebwerken und einer Kabine im Stil der 787. Es gab sie als Passagierflugzeug 747-8 Intercontinental (hier im Modell) und als Frachter 747-8F. Die letzte von 1 574 gebauten 747 ging im Januar 2023 an Atlas Air.</p><dl class="facts"><div><dt>Länge</dt><dd>76,25 m</dd></div><div><dt>Spannweite</dt><dd>68,40 m</dd></div><div><dt>Höhe</dt><dd>19,4 m</dd></div><div><dt>Höchstabflugmasse</dt><dd>447,7 t</dd></div><div><dt>Triebwerke</dt><dd>4 × GEnx-2B</dd></div></dl><ul class="exam"><li>Vier Triebwerke: kein ETOPS nötig, beim Triebwerksausfall bleiben 75 % Schub.</li><li>ICAO-Flughafencode F wegen der Spannweite über 65 m.</li></ul>' },
  { name: 'Oberdeck und Buckel', tag: '53', view: 'side', preset: 'aussen', set: { phase: 'park', doorCmd: 1 },
    kurz: 'Der Buckel ist das Erkennungszeichen der 747. Darin liegen das Cockpit und das Oberdeck, das bei der 747-8 rund 4,1 m länger ist als bei der 747-400.',
    html: '<p>Ursprünglich war die 747 als Frachter gedacht: Die Nase sollte sich hochklappen lassen, darum sitzt das Cockpit über dem Hauptdeck. Den Raum dahinter nutzen die Airlines als Oberdeck mit eigener Tür und einer Treppe hinter Tür 1. Im Querschnitt sieht man das eiförmige Oberdeckprofil über dem fast runden Hauptdeck.</p><dl class="facts"><div><dt>Türen Hauptdeck</dt><dd>5 je Seite</dd></div><div><dt>Oberdeck</dt><dd>1 Tür je Seite, Ende bei x 29,8 m</dd></div><div><dt>Augpunkt</dt><dd>8,71 m über Grund</dd></div></dl><p>Mit Rumpfschnitt › Quer und dem Regler sieht man, wie Oberdeck, Hauptdeck und Frachtraum übereinander liegen.</p>' },
  { name: 'Neuer Flügel mit Raked Wingtip', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Statt der Winglets der 747-400 hat die 747-8 eine stärker gepfeilte, nach hinten ausgezogene Flügelspitze. Die Spannweite wächst auf 68,40 m.',
    html: '<p>Der Flügel wurde neu gerechnet: dicker, mit neuem Profil und mehr Fläche (554 m²), aber weiterhin aus Aluminium. Die Raked Wingtips senken den induzierten Widerstand vor allem im Steigflug und sind leichter als Winglets.</p><ul class="exam"><li>Grössere Spannweite ⇒ kleinerer induzierter Widerstand.</li><li>Flügelpfeilung 37,5° auf 25 % Tiefe ⇒ hohe Reisemachzahl (Mach 0,855).</li><li>Die äusseren Querruder sind bei eingefahrenen Klappen blockiert, um Querruderumkehr zu vermeiden.</li></ul>' },
  { name: 'Vier GEnx-2B', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true, true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'Das GEnx-2B ist die 747-Version des 787-Triebwerks: kleinerer Fan (2,66 m), dafür mit Zapfluft. Gezackte Ränder (Chevrons) an Gondel und Kerndüse machen es leiser.',
    html: '<p>Die Gondel ist hier durchsichtig: Man sieht Spinner, 18 CFK-Fanschaufeln, Leitschaufeln, die Booster-Stufen, den Hochdruckverdichter, die Brennkammer und die Turbinen. Der Fan dreht mit der Niederdruckwelle (N1), der Verdichter mit der Hochdruckwelle (N2).</p><dl class="facts"><div><dt>Schub</dt><dd>ca. 66 500 lbf je Triebwerk</dd></div><div><dt>Fan</dt><dd>2,66 m, 18 Schaufeln</dd></div><div><dt>Nummern</dt><dd>1 links aussen bis 4 rechts aussen</dd></div></dl><ul class="exam"><li>Zapfluft vom Hochdruckverdichter speist Klima, Enteisung und Bedarfspumpen.</li><li>Kritisches Triebwerk bei Ausfall: ein äusseres, weil sein Hebelarm am grössten ist.</li></ul>' },
  { name: 'Hochauftrieb: Krüger-Klappen und Landeklappen', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true },
    kurz: 'Für die Landung (Flaps 30) schwenken die Krüger-Klappen unter der Vorderkante nach vorn, die Landeklappen fahren nach hinten unten: innen doppelt, aussen einfach spaltig.',
    html: '<p>Die 747 hat keine Vorflügel, sondern Krüger-Klappen über die ganze Vorderkante; zehn davon verändern beim Ausfahren ihre Wölbung (Variable Camber). Die dreifach spaltigen Klappen der 747-400 wurden bei der 747-8 durch einfachere ersetzt; der grössere Flügel gleicht das aus.</p><ul class="exam"><li>Krüger-Klappe: verlängert die Profilnase von unten, erhöht den maximalen Auftriebsbeiwert und den kritischen Anstellwinkel.</li><li>Spaltklappe: energiereiche Luft durch den Spalt hält die Strömung auf der Klappe anliegend.</li><li>Inneres Querruder hinter dem inneren Triebwerk arbeitet immer, das äussere nur mit ausgefahrenen Klappen.</li></ul>' },
  { name: '18 Räder auf fünf Fahrwerken', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Bug, zwei Flügel- und zwei Rumpffahrwerke tragen zusammen 18 Räder. Die Rumpffahrwerke lenken in engen Kurven mit, damit die Reifen nicht radieren.',
    html: '<p>Vier Hauptfahrwerke mit je vier Rädern verteilen bis zu 448 t so, dass die Pistenbelastung im Rahmen bleibt. Die Flügelfahrwerke schwenken nach innen, die Rumpffahrwerke nach vorn in den Rumpf ein. Die Rumpffahrwerkslenkung (Body Gear Steering) schaltet ab rund 20° Bugradeinschlag zu.</p><dl class="facts"><div><dt>Spur Flügelfahrwerk</dt><dd>10,99 m</dd></div><div><dt>Spur Rumpffahrwerk</dt><dd>3,83 m</dd></div><div><dt>Hauptreifen</dt><dd>52 × 21.0R22</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit im Oberdeck', tag: '31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Die Piloten sitzen 8,7 m über dem Boden und nur 2,3 m vor dem Bugrad. Das Zwei-Mann-Cockpit der 747-400 wurde mit Technik der 777 ergänzt.',
    html: '<p>Sechs grosse Bildschirme, elektronische Checklisten und eine Vertikalprofil-Anzeige im Navigationsdisplay. Für 747-400-Piloten reicht ein kurzer Differenzkurs. Gesteuert wird mit Steuerhörnern: Höhen- und Seitenruder hängen an Seilzügen, Querruder und Spoiler werden bei der 747-8 elektrisch angesteuert.</p><ul class="exam"><li>Hohe Sitzposition: beim Rollen weit über die Kurve hinausfahren (Oversteering), sonst schneidet das Hauptfahrwerk die Kurve.</li></ul>' },
  { name: 'Zwei Decks und Fracht', tag: '25', view: 'topf', preset: 'oberdeck', set: { phase: 'park' },
    kurz: 'Oberdeck aufgeschnitten: Business Class 2-2 im Buckel. Unten im Hauptdeck sitzt die Economy mit zehn Sitzen pro Reihe, darunter stehen Container im Frachtraum.',
    html: '<p>Mit Rumpfschnitt › Hauptdeck sieht man die First Class in der Nase, die Business Class hinter Tür 1 mit der Treppe ins Oberdeck und die Economy 3-4-3. Neu gegenüber der 747-400 ist die Innenausstattung im Stil der 787 mit grösseren Gepäckfächern und LED-Licht.</p><p>Die Ansicht Kamera › Oberdeck stellt den Betrachter in das Oberdeck.</p>' },
  { name: 'Systeme im Überblick', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Vier Hydrauliksysteme mit 3 000 psi, je eines pro Triebwerk, Zapfluft für drei Klimaaggregate, vier Generatoren und die APU. Die Streifen zeigen, wo gerade etwas fliesst.',
    html: '<p>Die Systeme der 747 sind vierfach angelegt: Jedes Triebwerk treibt eine Hydraulikpumpe und einen Generator. Fällt ein Triebwerk aus, übernimmt die Bedarfspumpe seines Systems.</p><ul class="exam"><li>Hydraulik 1 bis 4: je eine Triebwerkspumpe und eine Bedarfspumpe.</li><li>Kraftstoff: Mitteltank, vier Haupttanks, zwei Reservetanks und Höhenleitwerkstank; normal Tank zu Triebwerk.</li><li>Strom: 4 IDG, 2 APU-Generatoren, Bodenstrom.</li></ul><p>Im Modus Modell lassen sich unter Bedienung Triebwerke, APU, Bodenstrom und Bedarfspumpen einzeln schalten.</p>' }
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
window.B747 = {
  camera, controls, scene, renderer, comps, byId, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, setMode, showStop, TOUR, setCompare, flyView,
  touch: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.B747.dbg = { fpt, tOf, tOfZ, halfW, FT, FB, FW, sec, CWIN, s3, W, HT, VT, gnd, root, ENV, foilPt };
window.READY = true;
}
function start() { try { init(); } catch (e) { console.error('INITERR ' + (e && e.stack || e)); var el = document.getElementById('err'); if (el) { el.style.display = 'flex'; } var l = document.getElementById('load'); if (l) l.classList.add('done'); } }
var fl = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('700 40px "Montserrat"'), document.fonts.load('600 40px "Montserrat"')]) : Promise.resolve();
Promise.race([fl, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { requestAnimationFrame(function () { setTimeout(start, 30); }); }, function () { setTimeout(start, 30); });
})();
