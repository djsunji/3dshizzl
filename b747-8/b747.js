/* Boeing 747-8, interaktives Lehrmodell */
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
   zur Zeichnung höchstens 4 cm). Der erste Meter (Radom) folgt einer glatten Kuppe h = a·Wurzel(x) + b·x,
   die bei x = 1 m in Wert und Steigung an die Tabelle anschliesst: Die Zeichnung zeigt dort eine runde Kappe ohne Absatz. Der Querschnitt hat eine untere Hälfte (fast kreisrund) und eine obere Hälfte, die im Buckel zu dem
   eiförmigen Profil aus Bild 2.5.2 wird: Die Seitenwände des Oberdecks laufen schräg nach innen, oben ein runder Scheitel. */
const LEN = 74.22, LOA = 76.25;           // Rumpflänge; Gesamtlänge bis zur Hinterkante der Seitenflossenspitze
const FT_T = [[0.0,-0.02],[0.001,0.0077],[0.003,0.0283],[0.006,0.0489],[0.01,0.0696],[0.016,0.0943],[0.022,0.1151],[0.031,0.1418],[0.04,0.1652],[0.051,0.1909],[0.062,0.2143],[0.076,0.2415],[0.09,0.2668],[0.106,0.2936],[0.122,0.3189],[0.141,0.3471],[0.16,0.3738],[0.181,0.4019],[0.203,0.4299],[0.226,0.458],[0.25,0.486],[0.276,0.5152],[0.302,0.5433],[0.331,0.5736],[0.36,0.6027],[0.391,0.6329],[0.422,0.6621],[0.456,0.6932],[0.49,0.7233],[0.526,0.7543],[0.562,0.7844],[0.601,0.8162],[0.64,0.847],[0.681,0.8786],[0.723,0.9101],[0.766,0.9415],[0.81,0.9728],[0.856,1.0047],[0.902,1.0358],[0.951,1.0681],[1.0,1.0996],[1.051,1.1317],[1.103,1.1645],[1.156,1.1976],[1.21,1.2313],[1.266,1.2652],[1.323,1.2995],[1.381,1.3341],[1.44,1.3689],[1.501,1.4038],[1.562,1.4389],[1.626,1.4741],[1.69,1.5092],[1.756,1.5444],[1.823,1.5795],[1.891,1.6146],[1.96,1.6499],[2.031,1.6853],[2.103,1.7209],[2.176,1.7568],[2.25,1.7931],[2.326,1.8298],[2.402,1.867],[2.481,1.9047],[2.56,1.943],[2.641,1.982],[2.723,2.0218],[2.806,2.0623],[2.89,2.1037],[2.976,2.1461],[3.062,2.1894],[3.151,2.2338],[3.24,2.2793],[3.331,2.326],[3.422,2.374],[3.516,2.4233],[3.61,2.4739],[3.706,2.5259],[3.803,2.5793],[3.901,2.6341],[4.0,2.6903],[4.101,2.7479],[4.202,2.807],[4.306,2.8675],[4.41,2.9295],[4.516,2.9944],[4.622,3.0647],[4.731,3.1429],[4.84,3.2316],[4.951,3.3301],[5.062,3.4332],[5.176,3.5357],[5.29,3.6323],[5.406,3.7205],[5.522,3.8008],[5.641,3.8735],[5.76,3.9392],[5.881,3.9982],[6.003,4.0511],[6.126,4.0982],[6.25,4.1402],[6.376,4.1774],[6.503,4.2103],[6.631,4.2394],[6.76,4.2652],[6.891,4.288],[7.022,4.3084],[7.156,4.3268],[7.29,4.3437],[7.426,4.3592],[7.562,4.3736],[7.701,4.3867],[7.84,4.3986],[7.981,4.4094],[8.123,4.4191],[8.266,4.4278],[8.41,4.433],[23.5,4.433],[24.0,4.4281],[24.5,4.4093],[25.0,4.3871],[25.5,4.3611],[26.0,4.3312],[26.5,4.2973],[27.0,4.2591],[27.5,4.217],[28.0,4.1712],[28.5,4.1221],[29.0,4.07],[29.5,4.0153],[30.0,3.9582],[30.5,3.8991],[31.0,3.8384],[31.5,3.7766],[32.0,3.7148],[32.5,3.6541],[33.0,3.5959],[33.5,3.5411],[34.0,3.4899],[34.5,3.4423],[35.0,3.4],[35.5,3.4],[69.5,3.398],[70.0,3.3496],[71.5,3.3496],[72.0,3.3486],[72.5,3.2931],[73.0,3.1847],[73.5,3.0071],[74.22,2.3806]];
const FB_T = [[0.0,-0.02],[0.001,-0.0474],[0.003,-0.0675],[0.006,-0.0872],[0.01,-0.1067],[0.016,-0.1298],[0.022,-0.1488],[0.031,-0.173],[0.04,-0.1939],[0.051,-0.2166],[0.062,-0.2369],[0.076,-0.2604],[0.09,-0.2818],[0.106,-0.3044],[0.122,-0.3255],[0.141,-0.3488],[0.16,-0.3707],[0.181,-0.3935],[0.203,-0.4161],[0.226,-0.4385],[0.25,-0.4609],[0.276,-0.4841],[0.302,-0.5063],[0.331,-0.5301],[0.36,-0.5531],[0.391,-0.5768],[0.422,-0.5998],[0.456,-0.6242],[0.49,-0.648],[0.526,-0.6725],[0.562,-0.6963],[0.601,-0.7216],[0.64,-0.7463],[0.681,-0.7718],[0.723,-0.7974],[0.766,-0.8231],[0.81,-0.8491],[0.856,-0.8758],[0.902,-0.9021],[0.951,-0.9299],[1.0,-0.9573],[1.051,-0.9858],[1.103,-1.015],[1.156,-1.045],[1.21,-1.0756],[1.266,-1.1068],[1.323,-1.1385],[1.381,-1.1705],[1.44,-1.203],[1.501,-1.2356],[1.562,-1.2685],[1.626,-1.3014],[1.69,-1.3344],[1.756,-1.3674],[1.823,-1.4002],[1.891,-1.4329],[1.96,-1.4656],[2.031,-1.4981],[2.103,-1.5305],[2.176,-1.5628],[2.25,-1.5949],[2.326,-1.6269],[2.402,-1.6587],[2.481,-1.6904],[2.56,-1.722],[2.641,-1.7533],[2.723,-1.7845],[2.806,-1.8155],[2.89,-1.8464],[2.976,-1.877],[3.062,-1.9075],[3.151,-1.9377],[3.24,-1.9677],[3.331,-1.9975],[3.422,-2.0271],[3.516,-2.0565],[3.61,-2.0856],[3.706,-2.1145],[3.803,-2.1431],[3.901,-2.1715],[4.0,-2.1997],[4.101,-2.2275],[4.202,-2.2552],[4.306,-2.2825],[4.41,-2.3096],[4.516,-2.3365],[4.622,-2.3631],[4.731,-2.3893],[4.84,-2.4154],[4.951,-2.4411],[5.062,-2.4666],[5.176,-2.4918],[5.29,-2.5168],[5.406,-2.5414],[5.522,-2.5657],[5.641,-2.5898],[5.76,-2.6136],[5.881,-2.6371],[6.003,-2.6603],[6.126,-2.6832],[6.25,-2.7058],[6.376,-2.7281],[6.503,-2.75],[6.631,-2.7717],[6.76,-2.7931],[6.891,-2.8142],[7.022,-2.8349],[7.156,-2.8553],[7.29,-2.8755],[7.426,-2.8953],[7.562,-2.9147],[7.701,-2.9339],[7.84,-2.9527],[7.981,-2.9712],[8.123,-2.9894],[8.266,-3.0072],[8.41,-3.0247],[8.556,-3.0418],[8.703,-3.0586],[8.851,-3.0751],[9.0,-3.0912],[9.151,-3.107],[9.303,-3.1224],[9.456,-3.1374],[9.61,-3.1521],[9.766,-3.1664],[9.922,-3.1803],[10.081,-3.1939],[10.24,-3.2071],[10.5,-3.2212],[11.0,-3.2572],[11.5,-3.2892],[12.0,-3.3176],[12.5,-3.3424],[13.0,-3.3639],[13.5,-3.3823],[14.0,-3.405],[14.5,-3.422],[15.0,-3.429],[15.5,-3.43],[49.5,-3.43],[50.0,-3.4107],[50.5,-3.3648],[51.0,-3.3154],[51.5,-3.2625],[52.0,-3.206],[52.5,-3.1457],[53.0,-3.0816],[53.5,-3.0137],[54.0,-2.9416],[54.5,-2.8655],[55.0,-2.7852],[55.5,-2.7006],[56.0,-2.6116],[56.5,-2.5181],[57.0,-2.42],[57.5,-2.3173],[58.0,-2.2106],[58.5,-2.1013],[59.0,-1.9904],[59.5,-1.8793],[60.0,-1.7691],[60.5,-1.6612],[61.0,-1.5562],[61.5,-1.4532],[62.0,-1.3509],[62.5,-1.248],[63.0,-1.1433],[63.5,-1.0366],[64.0,-0.9281],[64.5,-0.8181],[65.0,-0.7071],[65.5,-0.5952],[66.0,-0.4828],[66.5,-0.3701],[67.0,-0.2576],[67.5,-0.1454],[68.0,-0.0337],[68.5,0.0772],[69.0,0.1872],[69.5,0.2961],[70.0,0.4037],[70.5,0.5099],[71.0,0.6145],[71.5,0.7172],[72.0,0.818],[72.5,0.917],[73.0,1.0378],[73.5,1.2408],[74.22,2.296]];
const FW_T = [[0.0,0.0],[0.001,0.0294],[0.003,0.051],[0.006,0.0722],[0.01,0.0935],[0.016,0.1185],[0.022,0.1393],[0.031,0.1658],[0.04,0.1887],[0.051,0.2136],[0.062,0.2361],[0.076,0.262],[0.09,0.2858],[0.106,0.3109],[0.122,0.3343],[0.141,0.3603],[0.16,0.3847],[0.181,0.4101],[0.203,0.4353],[0.226,0.4604],[0.25,0.4853],[0.276,0.5111],[0.302,0.5359],[0.331,0.5623],[0.36,0.5878],[0.391,0.614],[0.422,0.6393],[0.456,0.6661],[0.49,0.692],[0.526,0.7187],[0.562,0.7445],[0.601,0.7717],[0.64,0.7981],[0.681,0.8251],[0.723,0.8521],[0.766,0.8791],[0.81,0.906],[0.856,0.9334],[0.902,0.9603],[0.951,0.9882],[1.0,1.0156],[1.051,1.0433],[1.103,1.0711],[1.156,1.0987],[1.21,1.1263],[1.266,1.1538],[1.323,1.1812],[1.381,1.2085],[1.44,1.2357],[1.501,1.2628],[1.562,1.2897],[1.626,1.3165],[1.69,1.3432],[1.756,1.3697],[1.823,1.396],[1.891,1.4221],[1.96,1.4481],[2.031,1.4739],[2.103,1.4995],[2.176,1.5249],[2.25,1.5501],[2.326,1.5752],[2.402,1.6001],[2.481,1.6249],[2.56,1.6495],[2.641,1.674],[2.723,1.6984],[2.806,1.7226],[2.89,1.7468],[2.976,1.7708],[3.062,1.7947],[3.151,1.8185],[3.24,1.8423],[3.331,1.8659],[3.422,1.8895],[3.516,1.913],[3.61,1.9364],[3.706,1.9598],[3.803,1.9832],[3.901,2.0064],[4.0,2.0296],[4.101,2.0527],[4.202,2.0758],[4.306,2.0987],[4.41,2.1216],[4.516,2.1443],[4.622,2.167],[4.731,2.1896],[4.84,2.2121],[4.951,2.2344],[5.062,2.2567],[5.176,2.2788],[5.29,2.3008],[5.406,2.3226],[5.522,2.3444],[5.641,2.366],[5.76,2.3874],[5.881,2.4087],[6.003,2.4299],[6.126,2.4509],[6.25,2.4717],[6.376,2.4924],[6.503,2.5129],[6.631,2.5333],[6.76,2.5534],[6.891,2.5734],[7.022,2.5932],[7.156,2.6128],[7.29,2.6323],[7.426,2.6515],[7.562,2.6705],[7.701,2.6893],[7.84,2.7079],[7.981,2.7263],[8.123,2.7444],[8.266,2.7624],[8.41,2.7801],[8.556,2.7975],[8.703,2.8148],[8.851,2.8317],[9.0,2.8485],[9.151,2.865],[9.303,2.8812],[9.456,2.8972],[9.61,2.9129],[9.766,2.9283],[9.922,2.9435],[10.081,2.9584],[10.24,2.973],[10.5,2.9912],[11.0,3.0333],[11.5,3.0716],[12.0,3.1059],[12.5,3.136],[13.0,3.1619],[13.5,3.1836],[14.0,3.2015],[14.5,3.2161],[15.0,3.2276],[15.5,3.2365],[16.0,3.2429],[16.5,3.2474],[17.0,3.25],[52.5,3.25],[53.0,3.2445],[53.5,3.2336],[54.0,3.222],[54.5,3.2097],[55.0,3.1934],[55.5,3.1651],[56.0,3.1257],[56.5,3.0793],[57.0,3.03],[57.5,2.9794],[58.0,2.927],[58.5,2.8724],[59.0,2.8149],[59.5,2.7541],[60.0,2.6895],[60.5,2.6206],[61.0,2.5477],[61.5,2.4711],[62.0,2.3913],[62.5,2.3087],[63.0,2.2239],[63.5,2.1371],[64.0,2.0489],[64.5,1.9596],[65.0,1.8698],[65.5,1.7799],[66.0,1.6902],[66.5,1.6013],[67.0,1.5136],[67.5,1.4274],[68.0,1.3427],[68.5,1.2584],[69.0,1.1737],[69.5,1.0878],[70.0,0.9996],[70.5,0.9083],[71.0,0.813],[71.5,0.7128],[72.0,0.6067],[72.5,0.4939],[73.0,0.3734],[73.5,0.2443],[74.22,0.0416]];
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
  if (off) { const e = 1e-3, a = fptS(x, s, t + e), b = fptS(x, s, t - e), dy = a[1] - b[1], dz = a[2] - b[2], l = Math.hypot(dy, dz) || 1; p[1] -= off * dz / l; p[2] += off * dy / l; }   /* (-dz, dy) zeigt nach aussen */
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
const CARGO = [{ x0: 11.98, x1: 14.62, y0: CFLOOR + 0.02, y1: CFLOOR + 1.70, nm: 'Forward cargo door' }, { x0: 49.35, x1: 51.99, y0: CFLOOR + 0.02, y1: CFLOOR + 1.70, nm: 'Aft cargo door' }, { x0: 53.72, x1: 54.84, y0: -2.55, y1: -1.36, nm: 'Bulk cargo door' }];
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
  { n: 'Windshield', p: [{ x: 4.80, z: 0.07 }, { x: 5.05, y: 3.10 }, { x: 5.32, y: 3.08 }, { x: 5.55, y: 3.50 }, { x: 5.25, z: 0.07 }] },
  { n: 'Side window 2', p: [{ x: 5.42, y: 3.07 }, { x: 5.96, y: 2.97 }, { x: 5.98, y: 3.50 }, { x: 5.64, y: 3.52 }] },
  { n: 'Side window 3', p: [{ x: 6.08, y: 2.96 }, { x: 6.42, y: 2.97 }, { x: 6.42, y: 3.44 }, { x: 6.08, y: 3.50 }] }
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
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 4.3, 1.0],
  text: 'The 747 fuselage is an aluminium semi-monocoque: skin, frames and stringers. Its trademark is the hump: at the front, a second deck, the upper deck, sits above the main deck, with the cockpit right at its front. In the late 1960s Boeing designed the 747 so that the freighter could have a nose door; that is why the cockpit is not in the way but above it. The 747-8 is stretched by 5.6 m compared with the 747-400 (4.1 m ahead of and 1.5 m behind the wing) and has a longer upper deck.',
  facts: [['Overall length', '76.25 m (fuselage alone 74.22 m)'], ['Fuselage width', '6.50 m'], ['Fuselage height with hump', '7.84 m'], ['Main deck cabin width', 'approx. 6.1 m'], ['Material', 'Aluminium alloys, steel and titanium at highly loaded points']],
  parts: ['Outer skin', 'Main deck cabin windows', 'Upper deck windows', 'Cockpit windows', 'Tail cone', 'Inside']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(1.10, 7.0, 0.05).concat(stepsBy(7.0, XN, 0.2))), TS, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 23.0, 0.5).concat(stepsBy(23.0, 36.5, 0.25), stepsBy(36.5, 50.0, 0.8), stepsBy(50.0, 72.5, 0.3), stepsBy(72.5, LEN, 0.1))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Outer skin, nose section'); c.add(gN, mIN, null, 'Inside of the skin', { cast: false, recv: false });
  c.add(gM, mM, null, 'Outer skin'); c.add(gM, mIM, null, 'Inside of the skin', { cast: false, recv: false });
  /* Heckschneide: der Konus endet in einer senkrechten Kante */
  c.add(gridGeo([0, 1], TS, (k, t) => { const p = fpt(LEN, t); return k ? [LEN + 0.05, p[1], 0] : p; }), c.m(NIGHT, paint({ side: T.DoubleSide })), null, 'Tail cone');
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Type designation 747-8' : 'ATPLReady lettering', { cast: false });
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
  c.add(gCab, mG1, null, 'Cabin windows', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Cabin windows', { cast: false, recv: false });
  c.add(gCk, mG1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpit windows', { cast: false, recv: false });
  c.add(merge(FR), c.m(0x23282e, { metal: 0.3, rough: 0.5, side: T.DoubleSide }), null, 'Cockpit window frames', { cast: false });
  /* Mittelpfosten und Scheibenwischer */
  const wip = [];
  SIDES.forEach(side => { const P = [4.83, 4.97, 5.10, 5.22].map(x => s3(x, tOfZ(x, 0.17 * side, true), 0.028)); wip.push(rod(P[0], P[1], 0.011, 6), rod(P[1], P[3], 0.007, 5), rod(P[1].clone().add(V(0, 0, 0.012 * side)), P[3].clone().add(V(0, 0, 0.012 * side)), 0.009, 5), sph(0.025, P[0].x, P[0].y, P[0].z)); });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Windshield wipers', { cast: false });
  /* Heck: Auslass der APU in der Spitze des Heckkonus */
  /* Abgasrohr der APU: offenes, angelaufenes Stahlrohr, das aus der Spitze des Heckkonus ragt, innen dunkel */
  { const ex = lathe([[0.20, LEN - 0.75], [0.27, LEN - 0.35], [0.275, LEN + 0.10], [0.255, LEN + 0.115], [0.245, LEN + 0.09], [0.24, LEN - 0.30]], 28, 'x'); ex.translate(0, YC(LEN), 0);
    c.add(ex, c.m(0x8b8a86, { metal: 0.85, rough: 0.38 }), null, 'APU exhaust');
    c.add(cyl(0.245, 0.245, 0.02, 'x', LEN - 0.28, YC(LEN), 0, 24), c.m(0x0c0d0e, { metal: 0.2, rough: 0.9 }), null, 'APU exhaust', { cast: false }); }
})();

c = comp({
  id: 'radom', name: 'Radome', short: 'Radome', cat: 'Avionics and lights', ata: '53', color: 0xd9dde2, cast: true, anchor: [0.5, 0.1, 0.7],
  text: 'The composite nose cap is transparent to radar waves. Behind it the weather radar antenna turns; below it sits the glide slope receiver. The radome swings up for maintenance.',
  facts: [['Material', 'Glass-fibre sandwich'], ['Behind it', 'Weather radar with windshear warning, glide slope antennas']],
  parts: ['Radome', 'Weather radar antenna']
});
(function () {
  const xs = uniq([1e-6, 0.0003, 0.001, 0.003, 0.006, 0.01, 0.02, 0.035, 0.06, 0.08].concat(stepsBy(0.1, 1.10, 0.04)));   // endet genau am ersten Ring der Bugsektion
  c.add(gridGeo(xs, TS, (xx, t) => fpt(xx, t), { nrm: fnrm }), c.m(0xf6f7f8, paint()), null, 'Radome');
})();
const RADAR = new T.Group(); RADAR.position.set(0.95, 0.02, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.42, 0.42, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Doors', short: 'Doors', cat: 'Cabin and cargo', ata: '52', color: 0xe2e6ea, cast: true, anchor: [22.9, 0.6, 3.3],
  text: 'The 747-8 has five large doors per side on the main deck (opening 1.07 × 1.93 m) and one smaller door on the upper deck. The doors are plug doors: cabin pressure presses them into the frame. To open, they lift, swing outwards and slide forward along the fuselage; on the 747 they move up along the ceiling. Low on the right are the cargo doors for the forward and aft holds and the bulk compartment.',
  facts: [['Main deck doors', '1.07 × 1.93 m, 5 per side'], ['Door sill', '4.8 to 5.2 m above ground'], ['Upper deck', '1 door per side (emergency exit)'], ['Forward and aft cargo door', '2.64 × 1.68 m each'], ['Bulk cargo door', '1.12 × 1.19 m'], ['Escape slides', 'in every door, dual-lane; upper deck single-lane']],
  parts: ['Cabin doors 1–5', 'Upper deck doors', 'Cargo doors', 'Escape slide packs']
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
  /* Umriss aus der Boeing-Seitenansicht (Bild 2.3.2): Bauch bis 0,2 m unter dem Rumpf, vorn weich aus dem Kiel, hinten in eine Spitze */
  const yb = pchip([[20.5, -3.05], [23.0, -3.32], [26.0, -3.47], [29.0, -3.56], [32.5, -3.64], [39.5, -3.66], [41.3, -3.58], [43.0, -3.42], [45.0, -3.12], [46.4, -2.8]]);
  const yt = pchip([[20.5, -1.6], [38.5, -1.6], [41.5, -1.85], [44.0, -2.2], [46.4, -2.55]]);
  const wd = pchip([[20.5, 2.6], [23.0, 3.1], [26.0, 3.45], [29.0, 3.62], [33.0, 3.70], [40.0, 3.70], [42.5, 3.5], [44.5, 3.1], [46.4, 2.5]]);
  const secs = stepsBy(20.5, 46.4, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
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


/* Normalen an den Stössen zusammengesetzter Netze angleichen: Ecken am selben Ort, deren Normalen weniger als acos(cmin) auseinander liegen,
   bekommen die gemittelte Normale. So zeichnen sich die Abschnittsgrenzen des Flügels nicht als Kanten ab; scharfe Kanten bleiben. */
function weldN(g, cmin) {
  const p = g.attributes.position, n = g.attributes.normal, map = new Map(), a = V(), b = V();
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 2000) + '_' + Math.round(p.getY(i) * 2000) + '_' + Math.round(p.getZ(i) * 2000); const l = map.get(k); if (l) l.push(i); else map.set(k, [i]); }
  const out = new Float32Array(n.array);
  map.forEach(l => { if (l.length < 2) return; l.forEach(i => { a.fromBufferAttribute(n, i); const s = a.clone(); l.forEach(j => { if (j !== i) { b.fromBufferAttribute(n, j); if (a.dot(b) > cmin) s.add(b); } }); s.normalize(); out[i * 3] = s.x; out[i * 3 + 1] = s.y; out[i * 3 + 2] = s.z; }); });
  n.array.set(out); n.needsUpdate = true; return g;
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
  x.strokeStyle = 'rgba(70,80,92,.13)'; x.lineWidth = N / 1024 * 1.2;   // Rippen- und Holmnähte nur angedeutet: am lackierten Flügel sieht man sie kaum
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
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [42, 0.2, 20],
  text: 'For the 747-8 Boeing redesigned the wing of the 747-400: it is thicker, has a new aerofoil and a raked wingtip instead of winglets. This raised the span to 68.40 m and the area to 554 m². Spars and skins are still aluminium; flaps, spoilers and ailerons are partly composite. Two engines hang under each wing; the wing box is also a tank.',
  facts: [['Wingspan', '68.40 m (747-400: 64.4 m)'], ['Wing area', '554 m²'], ['Sweep', '37.5° at 25% chord'], ['Dihedral', 'about 7°'], ['Material', 'Aluminium, control surfaces partly CFRP']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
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
  const L = [], WB = uniq([1.0, SB, 3.5, 4.6].concat(FLAP_S[0], FLAP_S[1], FLPR_S, AIL_S, [KINK, RAKE]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    if (m > RAKE) continue;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, b <= 4.6 ? 0.1 : 0.9), 0, f1, { nF: 16, uv: wingUV }));   // an der Wurzel fein: dort läuft die Vorderkante im Bogen in den Rumpf
  }
  c.add(both(weldN(merge(L), 0.8)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'fluegelspitze', name: 'Raked Wingtip', short: 'Wing tip', cat: 'Structure', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [53.5, 1.6, 33.4],
  text: 'The 747-8 no longer has winglets like the 747-400 but a more swept, rearward-extended tip (raked wingtip), as Boeing uses on the 767-400 and the 777. It extends the span, lowers induced drag in the climb and is lighter than a winglet. The navigation lights and strobes sit at its end.',
  facts: [['Form', 'more swept, extended tip'], ['Wingspan', '68.40 m overall'], ['Effect', 'less induced drag, especially in the climb'], ['Lights', 'Navigation and strobe light']],
  parts: ['Left wing tip', 'Right wing tip']
});
(function () {
  const g = foilGeo(W, stepsBy(RAKE, TIP, 0.2), 0, 1, { nF: 16, uv: wingUV, caps: true }), m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Spitzen nachtblau
  SIDES.forEach(side => c.add(sideGeo(g, side), m, null, side > 0 ? 'Left wing tip' : 'Right wing tip'));
})();

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [40, -1.0, 14],
  text: 'The front and rear spars together with the upper and lower skins form the load-carrying wing box, which is also a tank. Ribs divide it into sections. In the middle of the fuselage the centre wing box joins both halves. The two wing gears hang behind the rear spar, and the pylons of the four engines under the wing.',
  facts: [['Spars', '2, aluminium (approx. 13% and 62% chord)'], ['Spar length', 'about 31 m per side'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Ribs', 'about 40 per side']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, TIP - 1.0, 0.62)));
  [0.13, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.13, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'krueger', name: 'Krueger flaps (leading edge)', short: 'Krueger flaps', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [37, -1.2, 18],
  text: 'The 747 has no slats but Krueger flaps along the whole leading edge. Retracted, they lie flat in the lower wing surface. To extend, they swing forward and down about a hinge at the wing nose and so lengthen the leading edge. Inboard there are three simple flaps per side; between and outboard of the engines ten variable camber flaps: when extending, the panel bends into a cambered profile. They are driven by pneumatic motors using bleed air, electrically in an emergency.',
  facts: [['Number', '13 per side (3 inboard, 10 variable camber)'], ['Extension', 'from flap position 1'], ['Drive', 'pneumatic drives, electric backup'], ['Special feature', 'no gap, camber adapts']],
  parts: ['Inboard Krueger flaps', 'Variable camber Krueger flaps', 'Rotary actuators']
});
const KF0 = 0.012, KF1 = 0.13;      // Lage der eingefahrenen Klappe auf der Unterseite (Anteil der Tiefe)
(function () {
  /* eingefahren liegen die Klappen bündig in der Flügelunterseite und sind grau lackiert wie diese (blankes Metall spiegelte den dunklen Boden und wirkte wie ein Loch) */
  const m = c.m(0xb9bfc5, paint({ rough: 0.46, side: T.DoubleSide })), mI = c.m(0xb1b7bd, paint({ rough: 0.48, side: T.DoubleSide }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, -0.008]); for (let i = 0; i <= 6; i++) loop.push([i / 6, 0.03]); loop.push(loop[0]);
  KRU_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0] + 0.02, r[1] - 0.02, 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(KF0, KF1, loop[k][0]), -1); p[1] += loop[k][1]; return p; });
    const vc = i >= 3;
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], KF0, -1), side), sideV(fv(W, r[1], KF0, -1), side), side);
      c.add(sideGeo(g, side), vc ? m : mI, p.inner, vc ? 'Variable camber Krueger flap' : 'Inboard Krueger flap'); p.vc = vc; ANIM.kru.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [47, -0.6, 17],
  text: 'Per side, an inboard and an outboard flap run aft and down on tracks. The 747-400 had triple-slotted flaps; the 747-8 makes do with simpler ones: double-slotted inboard (behind the main panel a second slot opens to a smaller aft flap), single-slotted outboard. This saves weight and parts; the new wing still provides the lift. Flap positions on the lever: 1, 5, 10, 20, 25 and 30.',
  facts: [['Number', '2 per side: double-slotted inboard, single-slotted outboard'], ['Settings', 'UP, 1, 5, 10, 20, 25, 30'], ['Take-off', 'usually 10 or 20'], ['Landing', '25 or 30'], ['Drive', 'hydraulic drive units, torque tubes']],
  parts: ['Inboard flap, main and aft panel', 'Outer flap', 'Flap track fairings', 'Torque shaft']
});
const fSplit = s => fFlap(s) + 0.64 * CFK(s);
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), m2 = c.m(0xa9afb6, paint({ rough: 0.48 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = i ? 'Outer flap' : 'Inner flap';
    const g1 = foilGeo(W, ss, fFlap, i ? 1 : fSplit, { sc: 0.96, nF: 10, nose: 0.02 }), g2 = foilGeo(W, ss, s => fSplit(s) + 0.006, 1, { sc: 0.92, nF: 8, nose: 0.012 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g1, side), m, p.inner, i ? nm : nm + ', main panel'); if (fair.attributes) c.add(sideGeo(fair, side), m, p.inner, 'Flap track fairing, moving part');
      let q = null;
      if (!i) { q = pivot(p.inner, sideV(fv(W, r[0], fSplit(r[0]) + 0.012, 0), side), sideV(fv(W, r[1], fSplit(r[1]) + 0.012, 0), side), side); c.add(sideGeo(g2, side), m2, q.inner, nm + ', aft panel'); }
      p.cf = CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2); p.aft = q; ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'innenquerruder', name: 'Inboard ailerons', short: 'Inner aileron', cat: 'Flight controls', ata: '27-10', color: 0xf2c94c, cast: true, recv: true, anchor: [43.2, -1.0, 12.9],
  text: 'Between the inboard and outboard flap, directly behind the inboard engine, sits the inboard aileron on each side. It works at all speeds. Because it is further inboard, it hardly twists the wing at high speed. New on the 747-8: ailerons and spoilers are controlled electrically (fly-by-wire); elevators and rudders still hang on control cables.',
  facts: [['Position', 'behind the inboard engine'], ['Operation', 'at all speeds'], ['Control', 'Fly-by-wire, hydraulic actuators'], ['Hydraulics', '2 systems per surface']],
  parts: ['Inboard aileron left', 'Inboard aileron right']
});
(function () {
  const g = foilGeo(W, stepsBy(FLPR_S[0], FLPR_S[1], 0.6), fFlap, 1, { sc: 0.96, nF: 9, nose: 0.015 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, FLPR_S[0], fFlap(FLPR_S[0]) + 0.015, 0), side), sideV(fv(W, FLPR_S[1], fFlap(FLPR_S[1]) + 0.015, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Inboard aileron left' : 'Inboard aileron right'); ANIM.flaperon.push(p);
  });
})();

c = comp({
  id: 'querruder', name: 'Outboard ailerons', short: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [50.5, 0.4, 26.4],
  text: 'The outboard ailerons work only with the flaps extended, that is in slow flight. With the flaps retracted, a mechanism locks them in neutral: far out on the long, flexible wing they would twist it at high speed and reverse their effect (aileron reversal). The inboard ailerons and the spoilers then roll the aircraft.',
  facts: [['Position', 'outboard, ahead of the wing tip'], ['Operation', 'only with flaps extended'], ['Reason', 'avoid aileron reversal on the flexible wing'], ['Control', 'Fly-by-wire, hydraulic actuators']],
  parts: ['Left aileron', 'Right aileron', 'Actuators']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fFlap(AIL_S[0]) + 0.012, 0), side), sideV(fv(W, AIL_S[1], fFlap(AIL_S[1]) + 0.012, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [45, 0.0, 17],
  text: 'Six spoilers on each upper wing surface destroy lift. The four outer ones above the outboard flap are flight spoilers: they help with roll and act as a speed brake in flight. The two inner ones above the inboard flap are ground spoilers only. After touchdown all twelve extend fully and press the aircraft onto its wheels so the brakes can grip.',
  facts: [['Number', '6 per side'], ['Flight spoilers', '4 outer: roll and speed brake'], ['Ground spoilers', '2 inner, ground only'], ['Am Boden', 'all, up to approx. 60°']],
  parts: ['Ground spoilers 1 and 2', 'Flight spoilers 3 to 6']
});
const spF1 = s => fFlap(s) + 0.04, spF0 = s => spF1(s) - 1.10 / W.ch(s);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.006]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.03]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, i < 2 ? 'Ground spoilers ' + (i + 1) : 'Flight spoilers ' + (i + 1)); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [72, 2.6, 7],
  text: 'The whole horizontal stabiliser is trimmable. It pivots on a bearing at the rear of the tail; at the front a ball screw with two hydraulic motors moves it. As on the 747-400 it is also a tank and extends the range. On the first 747-8s the horizontal stabiliser tank stayed closed because of a flutter tendency, costing 300 to 500 nm of range; since 2014 it has been approved and can be retrofitted.',
  facts: [['Wingspan', '22.0 m'], ['Dihedral', 'about 7°'], ['Drive', 'Ball screw, 2 hydraulic motors'], ['Tank', 'yes, approved again since 2014'], ['Control surfaces', '4 elevators, 2 per side']],
  parts: ['Stabilizer', 'Horizontal stabiliser tank', 'Trim screwjack', 'Pivot']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 1.9, 1, 0.6], [1.9, 10.5, s => fEl(s) - 0.004, 0.6], [10.5, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(weldN(merge(L), 0.8)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.2, 2.4, 6.4],
  text: 'Four elevators control pitch, an inboard and an outboard one per side. Each has its own actuator on a different one of the four hydraulic systems, so enough elevator remains even after two systems fail. The pilots fly with control columns; the input goes via control cables and feel units to the actuators.',
  facts: [['Number', '4 (2 per side)'], ['Control', 'Control cables, hydraulic'], ['Hydraulics', 'each surface on a different one of the 4 systems']], parts: ['Inner elevator', 'Outer elevator', 'Actuators']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  [[1.95, 6.0, 'Inner elevator'], [6.04, 10.45, 'Outer elevator']].forEach(r => {
    const g = foilGeo(HT, stepsBy(r[0], r[1], 0.6), fEl, 1, { sc: 0.96, nF: 8, nose: 0.012 });
    SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, r[0], fEl(r[0]) + 0.005, 0), side), sideV(fv(HT, r[1], fEl(r[1]) + 0.005, 0), side), side); c.add(sideGeo(g, side), m, p.inner, r[2] + (side > 0 ? ' links' : ' rechts')); ANIM.elev.push(p); });
  });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [71, 10.5, 0.4],
  text: 'The fin provides directional stability and must absorb the yawing moment when an outboard engine fails. At 19.4 m above the ground the 747-8 is as tall as a six-storey building; compared with the 747-400 the fin is only slightly changed.',
  facts: [['Height above ground', 'approx. 19.4 m'], ['Height above fuselage', 'approx. 10 m'], ['Sweep', 'Leading edge approx. 50°'], ['Rudder', 'upper and lower rudder'], ['In the tip', 'VOR antennas']], parts: ['Fin', 'Dorsal fin', 'Tip']
});
c.add(merge([[-0.8, 0.45, 1, 0.22], [0.45, 2.6, h => fRud(h) + 0.012, 0.2], [2.6, VT.H - 0.45, h => fRud(h) + 0.012, 0.5], [VT.H - 0.45, VT.H, 1, 0.15]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.4, 7, 0.4],
  text: 'Two rudders, one above the other, control yaw, each with its own actuators on different hydraulic systems. Two yaw dampers suppress Dutch roll and coordinate turns; a ratio changer reduces the deflection as speed increases.',
  facts: [['Number', '2 (top and bottom)'], ['Control', 'Pedals, control cables, hydraulic'], ['Yaw damper', '2, one per rudder'], ['Limiter', 'depends on speed']], parts: ['Upper rudder', 'Lower rudder', 'Actuators']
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
  c.add(merge(L), mL, o.p.inner, 'Shock strut, braces and bogie'); c.add(merge(CH), mC, o.p.inner, 'Piston rod'); c.add(merge(tires), mT, o.p.inner, 'Tyres'); c.add(merge(hubs), mH, o.p.inner, 'Rims'); c.add(merge(dk), mB, o.p.inner, 'Carbon brakes');
  return M;
}
c = comp({
  id: 'hauptfahrwerk', name: 'Wing gear', short: 'Wing gear', cat: 'Landing gear', ata: '32-10', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.wing, -4.3, 6.6],
  text: 'The 747 stands on four main gears with four wheels each; so the take-off mass of up to 448 t is spread over 16 wheels and the runway is loaded no more than by smaller aircraft. The two wing gears are mounted on the wing behind the rear spar and retract inwards into wells in the belly. Every wheel has a carbon brake.',
  facts: [['Wheels', '8 (2 × 4)'], ['Tyres', '52 × 21.0R22'], ['Track', '10.99 m'], ['Wheelbase', '30.6 m (nose to wing gear)'], ['Retraction', 'inwards'], ['Brakes', 'Carbon, with anti-skid']],
  parts: ['Shock strut', 'Bogie', 'Wheels and brakes', 'Side braces', 'Shock strut door']
});
const GMATS = c => ({ mL: c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC: c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT: c.m(0x17191b, { metal: 0, rough: 0.9 }), mH: c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 }), mB: c.m(0x4c535a, { metal: 0.6, rough: 0.5 }) });
(function () {
  const mats = GMATS(c), mD = c.m(NIGHT, paint());
  SIDES.forEach(side => {
    const zt = (MG.z - 0.2) * side, p = pivot(c.g, V(MG.x - 1, MG.top, zt), V(MG.x + 1, MG.top, zt), side);
    const M = mainLeg(c, mats, { p, x: MG.x, z: MG.z * side, xt: MG.x, zt, top: MG.top, braces: [V(MG.x - 2.3, MG.top + 0.1, (MG.z - 0.2) * side), V(MG.x + 0.1, MG.top + 0.05, (MG.z - 2.4) * side)] });
    c.add(rod(V(MG.x - 0.9, MG.top + 0.05, zt), V(MG.x + 0.9, MG.top + 0.05, zt), 0.16, 14), mats.mL, p.inner, 'Hinge axis');
    const dz = MG.z * side + 0.30 * side, dg = gridGeo([0, 1], [0, 1], (u, v) => [MG.x - 0.7 + 1.4 * u + 0.12 * v * (u < 0.5 ? 1 : -1), lerp(MG.top - 0.6, M.y - 0.35, v), dz + 0.10 * side * (1 - v)], { flip: side < 0 });
    c.add(dg, mD, p.inner, 'Shock strut door'); c.add(dg, c.m(0xd9dcdf, { rough: 0.6, side: T.BackSide }), p.inner, 'Shock strut door');
    GEAR.main.push(p);
  });
})();
c = comp({
  id: 'rumpffahrwerk', name: 'Body gear', short: 'Body gear', cat: 'Landing gear', ata: '32-10', color: 0x8d949c, cast: true, recv: true, anchor: [GEARX.body, -4.5, 2.2],
  text: 'The two body gears stand slightly behind the wing gears near the fuselage centre line and retract forward into the fuselage. When taxiing in tight turns they steer opposite to the nose wheel (body gear steering, from about 20° of nose wheel angle) so the tyres do not scrub across the concrete. After lift-off the bogie tilts up by 7° so it fits into the well.',
  facts: [['Wheels', '8 (2 × 4)'], ['Track', '3.83 m'], ['Steering', 'with the nose wheel, from approx. 20° angle'], ['Retraction', 'forward into the fuselage']],
  parts: ['Shock strut', 'Bogie', 'Steering actuator', 'Wheels and brakes']
});
(function () {
  const mats = GMATS(c);
  SIDES.forEach(side => {
    const zt = BG.z * side, p = pivot(c.g, V(BG.xt, BG.top, zt - 0.5), V(BG.xt, BG.top, zt + 0.5), side);
    mainLeg(c, mats, { p, x: BG.x, z: zt, xt: BG.xt, zt, top: BG.top, braces: [V(BG.xt + 2.4, BG.top + 0.1, zt)] });
    c.add(rod(V(BG.xt, BG.top + 0.04, zt - 0.6), V(BG.xt, BG.top + 0.04, zt + 0.6), 0.15, 14), mats.mL, p.inner, 'Hinge axis');
    GEAR.body.push(p);
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', short: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.nose, -4.4, 0.8],
  text: 'The two-wheel nose gear steers the aircraft on the ground: via the hand wheel (tiller) up to ±70°, via the pedals a few degrees. It retracts forward into the well under the main deck so that in an emergency the airflow pushes it into the lock. Because the 747 is so long, the pilots on the upper deck sit about 8.7 m above the ground and 2.3 m ahead of the nose wheel; when turning they must taxi well past the centre line.',
  facts: [['Wheels', '2'], ['Tyres', '49 × 19.0-20'], ['Steering', 'Tiller ±70°, pedals ±7°'], ['Retraction', 'forwards'], ['Eye reference point', '8.7 m above ground, 2.3 m ahead of the nose wheel']],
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
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [ENGS[0].x + 2.2, ENGS[0].y + 1.0, ENGS[0].z + 1.6],
  text: 'The GEnx-2B nacelle measures about 3.5 m in diameter. At the front the inlet with heated lip, then the fan cowls, which hinge up for maintenance, at the rear the thrust reverser: a translating sleeve moves aft and uncovers cascades, blocker doors close the bypass duct and turn the air forward at an angle. Hallmarks of the 747-8 are the serrated edges (chevrons) on the nacelle and core nozzle: they mix the jet more gently with the ambient air and make the engine quieter.',
  facts: [['Outer diameter', 'approx. 3.5 m'], ['Length', 'approx. 5.5 m'], ['Fan diameter', '2.66 m (105 in)'], ['Thrust reverser', 'Translating sleeve with cascades, bypass flow only'], ['Chevrons', 'on nacelle and core nozzle'], ['Ground clearance', 'inboard approx. 0.8 m, outboard approx. 2 m']],
  parts: ['Intake', 'Fan cowls', 'Nacelle chine', 'Thrust reverser translating sleeve', 'Cascades', 'Core cowl', 'Core nozzle with chevrons']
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
    c.add(eTr(latheX(NAC_OUT), E), mN, null, 'Fan cowl'); c.add(eTr(latheX([[1.80, 0.07], [1.86, 0.0], [1.94, 0.07], [2.0, 0.24]]), E), mLip, null, 'Intake lip (heated)');
    c.add(eTr(latheX(inner.slice(2).reverse()), E), mIn, null, 'Intake duct');
    c.add(eTr(latheX([[1.76, 2.6], [1.80, 5.1]]), E), mIn, null, 'Bypass duct');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), E), mN, E.sleeve, 'Thrust reverser translating sleeve'); c.add(eTr(latheX([[1.74, 6.55], [1.80, 5.5], [1.84, 5.1], [2.19, 5.06]]), E), mIn, E.sleeve, 'Thrust reverser, inside');
    c.add(eTr(cyl(2.0, 2.0, 0.72, 'x', 5.46, 0, 0, 48, true), E), mCas, null, 'Cascades');
    const core = [];
    stepsBy(2.45, 7.7, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), E), mC, null, 'Core cowl'); c.add(eTr(latheX([[0.80, 7.7], [0.76, 7.56], [0.72, 7.0]]), E), mC, null, 'Core nozzle');
    /* gezackte Kerndüse (Chevrons) */
    c.add(eTr(gridGeo(range(0, 1, 96), [0, 1], (u, v) => { const a = u * TAU, tooth = Math.abs(((u * 14) % 1) - 0.5) * 2, x = 7.0 + v * (0.08 + 0.34 * (1 - tooth)), r = CORE_R(Math.min(x, 7.7)) + 0.01 - 0.05 * v * (1 - tooth); return [x, r * Math.sin(a), r * Math.cos(a)]; }, {}), E), mCd, null, 'Core nozzle with chevrons');
    /* gezackte Hinterkante der Gondel (Chevrons) an der Schiebehülse */
    c.add(eTr(gridGeo(range(0, 1, 192), [0, 1], (u, v) => { const a = u * TAU, tooth = Math.abs(((u * 16) % 1) - 0.5) * 2, x = 6.45 + v * (0.05 + 0.55 * (1 - tooth)), r = 1.80 - 0.24 * (x - 6.45) + 0.004; return [x, r * Math.sin(a), r * Math.cos(a)]; }, {}), E), mNd, E.sleeve, 'Nacelle chevrons');
    /* Wirbelblech (Chine) auf der Innenseite jeder Gondel: Bei grossem Anstellwinkel legt sein Wirbel die Strömung über dem Flügel hinter der Gondel wieder an */
    c.add(eTr(gridGeo(range(0, 1, 18), [0, 1], (u, v) => { const x = lerp(1.15, 3.55, u), r = NAC_R(x) - 0.01 + v * 0.34 * Math.pow(Math.sin(PI * Math.pow(u, 0.7)), 0.7), a = 0.87 + 0.05 * u; return [x, r * Math.sin(a), -side * r * Math.cos(a)]; }), E), mNd, null, 'Nacelle chine');
    E.setReverser = v => { E.sleeve.position.x = 0.95 * EKX * (E.rev ? v : 0); };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'GEnx-2B engines', short: 'GEnx-2B', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [ENGS[1].x + 1.4, ENGS[1].y - 0.7, ENGS[1].z - 1.1],
  text: 'Four GEnx-2B engines from GE Aerospace power the 747-8, each with about 66,500 lbf (296 kN) of thrust. The GEnx-2B is the smaller sister of the 787\'s GEnx-1B: fan 2.66 m instead of 2.82 m so that it fits under the 747 wing, and with bleed air for the air conditioning (the 787 does without). The fan has 18 wide CFRP blades with titanium leading edges and a CFRP case, followed by 3 booster stages, a 10-stage high-pressure compressor, a lean combustor (TAPS) with low nitrogen oxides, 2 high-pressure and 6 low-pressure turbine stages. Compared with the CF6-80C2 of the 747-400 it uses about 15% less fuel.',
  facts: [['Thrust', 'approx. 66,500 lbf (296 kN) per engine'], ['Fan', '2.66 m (105 in), 18 CFRP blades'], ['Compressor', '3 booster + 10 HP stages'], ['Turbine', '2 HP + 6 LP stages'], ['Bypass ratio', 'approx. 8:1'], ['Numbers', '1 and 2 left, 3 and 4 right (counted from outboard)'], ['Special feature', 'Bleed air for air conditioning and anti-icing']],
  parts: ['Fan and spinner', 'Guide vanes', 'Booster', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});
(function () {
  const mFan = c.m(0x1c1f23, { metal: 0.25, rough: 0.42 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0xe9ebed, { metal: 0.3, rough: 0.3 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0xd2b48c, { metal: 0.1, rough: 0.6 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  /* Fanschaufel des GEnx: breit, gewölbt und verwunden. An der Nabe steht sie fast in Achsrichtung, an der Spitze fast in Drehrichtung
     (Staffelungswinkel tw gegen die Achse), darum überdecken sich die 18 Schaufeln von vorn gesehen aussen fast lückenlos.
     Die Vorderkante ist in der Mitte nach vorn gewölbt und zur Spitze hin zurückgepfeilt. v = 0 Vorderkante, 1 Hinterkante. */
  function bladeP(u, v, a0) {
    const r = lerp(0.56, EG.Rf - 0.012, u), ch = lerp(0.50, 0.84, sstep(0, 0.75, u)) * (1 - 0.10 * sstep(0.88, 1, u)), tw = lerp(0.40, 1.08, Math.pow(u, 0.85));
    const le = -0.07 * Math.sin(PI * Math.min(1, u * 1.25)) + 0.20 * u * u * u, s = v * ch, cam = 0.10 * ch * (1 - 0.5 * u) * (1 - (2 * v - 1) * (2 * v - 1));
    const th = a0 + (s * Math.sin(tw) - cam * Math.cos(tw)) / r;
    return [EG.fan - 0.16 + le + s * Math.cos(tw) + cam * Math.sin(tw), r * Math.cos(th), r * Math.sin(th)];
  }
  const blade = a0 => gridGeo(range(0, 1, 16), range(0, 1, 8), (u, v) => bladeP(u, v, a0));
  ENG.forEach(E => {
    const side = E.side, at = V(E.x, E.y, E.z);
    const fan = new T.Group(); fan.position.copy(at); fan.scale.set(EKX, EKR, EKR); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); hp.scale.set(EKX, EKR, EKR); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fan blades (18, CFRP)');
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; ED.push(gridGeo(range(0, 1, 16), [0, 0.07], (u, v) => { const q = bladeP(u, v, a); q[0] -= 0.004; return q; })); }
    c.add(merge(ED), mEdge, fan, 'Titanium leading edges of the fan blades');
    c.add(latheX([[0.60, 1.95], [0.62, 2.3]]), mDisk, fan, 'Fan hub');
    const sp = latheX([[0.001, 0.62], [0.2, 0.78], [0.38, 1.0], [0.52, 1.3], [0.58, 1.62], [0.6, 1.95]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.7, 1.5, u), r = [[0.62, 0.001], [0.78, 0.2], [1.0, 0.38], [1.3, 0.52], [1.62, 0.58]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0x1b1e22, { rough: 0.6 }), fan, 'Spinner spiral');
    /* Booster (3 Stufen) und ND-Turbine (6 Stufen) auf der Niederdruckwelle */
    const LP = [], HP = [];
    [2.55, 2.75, 2.95].forEach((x, i) => LP.push(cyl(0.88 - i * 0.04, 0.88 - i * 0.04, 0.07, 'x', x, 0, 0, 40), cyl(0.6, 0.6, 0.12, 'x', x, 0, 0, 24)));
    for (let i = 0; i < 6; i++) { const x = 5.95 + i * 0.22, r = 0.6 + i * 0.03; LP.push(cyl(r, r, 0.08, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.12, 0.12, 5.9, 'x', 4.35, 0, 0, 16));
    LP.forEach(g => g.translate(0, 0, 0));
    c.add(merge(LP.slice(0, 6)), mDisk, fan, 'Booster, 3 stages'); c.add(merge(LP.slice(6, 12)), mHot, fan, 'Low-pressure turbine, 6 stages'); c.add(LP[12], mShaft, fan, 'Low-pressure shaft');
    for (let i = 0; i < 11; i++) { const x = 3.2 + i * 0.13, r = lerp(0.66, 0.42, i / 10); HP.push(cyl(r, r, 0.06, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.42, 0.66, 1.5, 'x', 3.85, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'High-pressure compressor, 11 stages');
    c.add(merge([cyl(0.6, 0.6, 0.08, 'x', 5.45, 0, 0, 36), cyl(0.62, 0.62, 0.08, 'x', 5.65, 0, 0, 36), cyl(0.25, 0.25, 2.0, 'x', 4.6, 0, 0, 16)]), mHot, hp, 'High-pressure turbine, 2 stages');
    c.add(eTr(lathe([[0.48, 4.75], [0.62, 4.85], [0.66, 5.1], [0.58, 5.3], [0.5, 5.3], [0.46, 5.1], [0.48, 4.75]].map(p => [p[0], p[1]]), 36, 'x'), E), mCmc, null, 'Combustor with CMC liner');
    c.add(eTr(latheX([[0.62, 7.25], [0.54, 7.75], [0.36, 8.12], [0.13, 8.36], [0.001, 8.42]]), E), mPlug, null, 'Exhaust cone');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.22, 0.68, 0.025, 2.45, 1.36 * Math.cos(a), 1.36 * Math.sin(a), { rx: a }); })), E), mDisk, null, 'Outlet guide vanes (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [ENGS[1].x + 4.6, ENGS[1].y + 2.0, ENGS[1].z + 0.4],
  text: 'Each of the four pylons carries an engine of about 5.8 t under the wing and transfers thrust, weight and gyroscopic forces into the wing box. Fuel, hydraulic and bleed air lines as well as cables run inside it. The inboard engines hang low and far forward, the outboard ones higher because the wing is already higher there due to dihedral.',
  facts: [['Number', '4'], ['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, bleed air, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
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
/* ====================== ANTENNEN, ABLEITER, ABLAUFMASTEN ======================
   Kleinteile der Aussenhaut, die auf jedem Foto einer 747-8 zu sehen sind. Lage nach Fotos der 747-8 Intercontinental geschätzt
   (Boeing nennt dafür im Flughafenhandbuch keine Masse): Schwertantennen für Sprechfunk oben und unten auf der Rumpfmitte,
   flache Haube der Satellitenantenne auf dem Buckel, kurze Schwerter für Transponder und DME unter dem Bug, Ablaufmasten unter
   dem Bauch und Entladerstäbe (static dischargers) an den festen Hinterkanten von Flügelspitze, Höhen- und Seitenleitwerk. */
c = comp({
  id: 'antennen', name: 'Antennas and static dischargers', short: 'Antennas', cat: 'Avionics and lights', ata: '23', color: 0xf0c674, cast: true, anchor: [20.8, 4.75, 0],
  text: 'Blade antennas on the top and bottom of the fuselage serve the three VHF radios; the lower ones keep contact on the ground, the upper ones are free of shadowing in flight. The flat fairing on the hump covers the satellite antenna (SATCOM) for voice and data over the oceans. Short blades under the nose belong to the transponders, TCAS and DME. Static dischargers on the trailing edges of the wingtips and the tail bleed off the charge the airframe picks up in precipitation, so that it does not disturb the radios. Drain masts under the belly let waste water from the galleys and washbasins run off; they are heated.',
  facts: [['VHF', '3 radios, blade antennas top and bottom'], ['SATCOM', 'flat antenna on the upper deck'], ['Transponder, TCAS, DME', 'short blades and plates, top and bottom'], ['Static dischargers', 'on wingtips, stabilizer and fin'], ['Drain masts', '2, electrically heated']],
  parts: ['VHF blade antennas', 'SATCOM antenna fairing', 'Transponder and DME antennas', 'TCAS antennas', 'Static dischargers', 'Drain masts']
});
(function () {
  const mW = c.m(0xf2f3f4, paint({ side: T.DoubleSide })), mN = c.m(NIGHT, paint({ side: T.DoubleSide })), mD = c.m(0x1c1e21, { metal: 0.2, rough: 0.7 }), mG = c.m(0xb9bec3, { metal: 0.6, rough: 0.4 });
  /* Schwert auf der Rumpfmitte: x = Vorderkante am Fuss, up = +1 oben, -1 unten; h Höhe, ch Tiefe am Fuss, sw Pfeilung der Spitze nach hinten */
  function blade(x, up, h, ch, sw, th) {
    const yb = (up > 0 ? FT(x + ch / 2) : FB(x + ch / 2)) - up * 0.03;
    return gridGeo(range(0, 1, 6), range(0, 1, 12), (v, a) => {
      const u = 0.5 * (1 - Math.cos(TAU * a)), k = 1 - 0.45 * v, top = v > 0.999 ? 0 : 1;
      return [x + sw * v + u * ch * k, yb + up * (0.03 + h) * v, (th || 0.018) * Math.sin(TAU * a) * k * top];
    }, { flip: up < 0 });
  }
  const top = [], bot = [];
  [[14.2, 1], [31.5, 1]].forEach(q => top.push(blade(q[0], 1, 0.36, 0.34, 0.22)));
  [[21.5, -1], [47.6, -1]].forEach(q => bot.push(blade(q[0], -1, 0.36, 0.34, 0.22)));
  c.add(merge(top), mW, null, 'VHF blade antennas'); c.add(merge(bot), mN, null, 'VHF blade antennas');
  /* Transponder und DME: kurze Schwerter unter dem Bug, links und rechts der Mitte */
  const small = [];
  [[8.9, 0.35], [8.9, -0.35], [10.3, 0.3], [10.3, -0.3]].forEach(q => { const g = blade(q[0], -1, 0.10, 0.12, 0.04, 0.008); g.translate(0, yOfZ(q[0], q[1], false) - FB(q[0] + 0.06), q[1]); small.push(g); });
  c.add(merge(small), mN, null, 'Transponder and DME antennas');
  /* TCAS: flache Platten oben auf dem Buckel und unter dem Bug */
  c.add(merge([rbox(0.34, 0.03, 0.22, 0.012, 9.2, FT(9.2) + 0.005, 0), rbox(0.34, 0.03, 0.22, 0.012, 12.2, FB(12.2) - 0.005, 0)]), mD, null, 'TCAS antennas', { cast: false });
  /* SATCOM: flache, lange Haube auf dem Scheitel des Buckels */
  { const X0 = 19.6, L = 2.3, g = gridGeo(range(0, 1, 24), range(-1, 1, 12), (u, v) => { const x = X0 + u * L, e = Math.pow(Math.sin(PI * u), 0.55), z = v * 0.36 * e, h = 0.13 * e * Math.pow(Math.max(0, 1 - v * v), 0.6); return [x, yOfZ(x, z, true) - 0.01 + h, z]; }, { flip: true });
    c.add(g, mW, null, 'SATCOM antenna fairing'); }
  /* Ablaufmasten unter dem Bauch (vorn und hinten), schräg nach hinten */
  c.add(merge([[17.6, 0.5], [56.9, -0.4]].map(q => { const g = blade(q[0], -1, 0.24, 0.16, 0.16, 0.014); g.translate(0, yOfZ(q[0], q[1], false) - FB(q[0] + 0.08), q[1]); return g; })), mG, null, 'Drain masts');
  /* Entladerstäbe: dünne Stäbe an den festen Hinterkanten, zeigen nach hinten */
  const wick = (p, L) => rod(p, V(p.x + L, p.y - 0.01, p.z), 0.006, 5, 0.003);
  const WK = [], HK = [], VK = [];
  SIDES.forEach(side => {
    [RAKE + 0.5, RAKE + 1.1, RAKE + 1.7, TIP - 0.25].forEach(s => WK.push(wick(sideV(fv(W, s, 0.995, 0), side), 0.24)));
    WK.push(wick(sideV(fv(W, TIP - 0.01, 0.9, 0), side), 0.22));
    [HT_TIP - 0.05, HT_TIP - 0.3].forEach((s, i) => HK.push(wick(sideV(fv(HT, s, i ? 0.999 : 0.85, 0), side), 0.22)));
  });
  [VT.H - 0.08, VT.H - 0.3].forEach(h => { const p = foilPt(VT, h, 0.999, 0); VK.push(wick(V(p[0], p[1], p[2]), 0.22)); });
  c.add(merge(WK.concat(VK)), mD, null, 'Static dischargers', { cast: false });
  /* die Stäbe am Höhenleitwerk trimmen mit: eigene Gruppe am Leitwerk, sichtbar wie dieses Bauteil */
  const hg = new T.Group(), own = c.g; Object.defineProperty(hg, 'visible', { get: () => own.visible, set: () => {} }); THS.inner.add(hg);
  c.add(merge(HK), mD, hg, 'Static dischargers', { cast: false });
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
  id: 'cockpit', name: 'Cockpit', short: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x8dc8ff, clip: true, anchor: [6.2, 3.3, 1.2],
  text: 'The 747 cockpit is on the upper deck, about 8.7 m above the ground. The 747-8 takes over the two-crew cockpit of the 747-400 with six large displays and adds technology from the 777: electronic checklists, a vertical situation display in the navigation display and electronic flight bags. So a short differences course is enough for 747-400 pilots. It is flown with control columns; elevators and rudders hang on control cables, ailerons and spoilers are controlled electrically.',
  facts: [['Crew', '2 pilots, plus seats for observers'], ['Displays', '6 large LCDs, as on the 747-400'], ['Controls', 'Control column; cables, ailerons fly-by-wire'], ['Eye reference point', '8.71 m above ground'], ['Rest area', 'Crew rest just behind the cockpit']],
  parts: ['Main instrument panel', 'Glareshield with MCP', 'Centre pedestal with thrust levers', 'Overhead panel', 'Pilot seats', 'Control columns']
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
  /* Die Haube beginnt erst dort, wo die Rumpfoberseite über ihr liegt, und bleibt 6 cm unter der Haut (sonst sticht sie vor den Scheiben durch die Nase) */
  const gxs = stepsBy(GX0, X + 0.24, 0.06).filter(x => FT(x) - gy(x) > 0.10), gw = x => Math.min(1.5, halfW(x, gy(x) + 0.05, 0.07));
  const P = [gridGeo(gxs, range(-1, 1, 16), (x, u) => [x, gy(x), u * gw(x)], { flip: true })];
  P.push(gridGeo(gxs, range(-1, 1, 16), (x, u) => [x, gy(x) - 0.05, u * gw(x)]));
  P.push(gridGeo(range(-1, 1, 16), [0, 1], (u, v) => [X + 0.24, gy(X + 0.24) - 0.05 * v, u * gw(X + 0.24)]));
  /* Dunkle Verkleidung von der Haube bis knapp über die Scheibenunterkante: wie im Original liegt unter den Scheiben kein helles Wandstück */
  const coamY = pchip([[1.10, 0.645], [1.51, 0.64], [1.82, 0.61], [2.41, 0.49], [2.62, 0.47]]);
  SIDES.forEach(e => P.push(gridGeo(stepsBy(1.12, 2.62, 0.05).filter(x => FT(x) - gy(Math.max(GX0, x)) > 0.10), range(0, 1, 6), (x, v) => {
    const ya = gy(Math.max(GX0, x)) - 0.06, yb = Math.max(ya, Math.min(coamY(x), FT(x) - 0.04)), q = fpt(x, tOf(x, lerp(ya, yb, v), e), -0.03); return q;
  }, { flip: e > 0 })));
  c.add(merge(P), mHood, G, 'Glareshield');
  /* Hauptinstrumententafel, leicht nach vorn geneigt */
  const PY0 = y0 + 0.28, PY1 = 0.49, px = y => X + 0.20 - (y - 0.12) * 0.10;
  c.add(gridGeo(range(-1, 1, 2), range(PY0, PY1, 8), (u, y) => [px(y), y, u * halfW(px(y), y, 0.04)]), mPanel, G, 'Main instrument panel');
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
    c.add(g, m, G, 'Display ' + ['PFD left', 'ND left', 'EICAS', 'ND right', 'PFD right'][i]);
  });
  /* Mittelkonsole mit unterer Anzeige, CDU, Schubhebeln, Klappen- und Bremsklappenhebel */
  const cs = [box(1.05, 0.50, 0.50, X + 0.74, y0 + 0.25, 0), box(0.30, 0.34, 0.50, X + 0.36, y0 + 0.36, 0, { rz: 0.5 })];
  c.add(merge(cs), mPanel, G, 'Centre pedestal');
  { const m = c.m(0xffffff, { map: duTex('mfd'), glow: 0xffffff, gi: 0.85, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.34, 0.25); g.rotateY(PI / 2); g.rotateZ(1.07); g.translate(X + 0.40, y0 + 0.495, 0); c.add(g, m, G, 'Lower multifunction display');
    SIDES.forEach(s => { const g2 = new T.PlaneGeometry(0.13, 0.17); g2.rotateX(-PI / 2); g2.rotateY(PI / 2); g2.translate(X + 0.66, y0 + 0.503, 0.14 * s); c.add(g2, m, G, 'CDU'); }); }
  const lev = [];
  SIDES.forEach(s => lev.push(rod(V(X + 0.92, y0 + 0.5, 0.05 * s), V(X + 0.86, y0 + 0.68, 0.05 * s), 0.016, 6), rbox(0.05, 0.05, 0.075, 0.02, X + 0.855, y0 + 0.70, 0.05 * s)));
  lev.push(rod(V(X + 1.02, y0 + 0.5, 0.19), V(X + 1.0, y0 + 0.62, 0.19), 0.012, 6), rbox(0.04, 0.03, 0.07, 0.012, X + 1.0, y0 + 0.63, 0.19), rod(V(X + 0.9, y0 + 0.5, -0.19), V(X + 0.87, y0 + 0.62, -0.19), 0.012, 6), rbox(0.04, 0.03, 0.05, 0.012, X + 0.87, y0 + 0.63, -0.19));
  c.add(merge(lev), mGrey, G, 'Thrust levers, flap lever, speed brake lever');
  /* Überkopfpaneel unter der Decke */
  const oy = x => FT(x) - 0.20;
  c.add(gridGeo(stepsBy(E - 0.02, E + 0.82, 0.14), [-1, 1], (x, u) => [x, oy(x), u * 0.36]), mPanel, G, 'Overhead panel');
  /* Seitenkonsolen mit Tiller */
  const YS = y0 + 0.58, sc = [], cxs = stepsBy(X + 0.26, BK - 0.05, 0.12), cz = (x, k) => Math.max(0.3, halfW(x, YS, 0.03) - 0.30 * k);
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
    /* Steuerhorn: Säule und hornförmiges Rad */
    const cx = X + 0.52, cy = y0 + 0.68;
    Y.push(rod(V(cx + 0.10, y0, z), V(cx, cy - 0.06, z), 0.03, 8), cyl(0.04, 0.04, 0.07, 'x', cx, cy - 0.04, z, 10));
    const ring = new T.TorusGeometry(0.15, 0.017, 6, 20, PI * 1.25); ring.rotateZ(PI * 0.875 + PI); ring.rotateY(PI / 2); ring.translate(cx + 0.02, cy + 0.02, z); Y.push(ring);
    Y.push(box(0.03, 0.035, 0.28, cx + 0.02, cy - 0.035, z));
    /* Seitenruderpedale */
    [-0.16, 0.16].forEach(d => Y.push(box(0.03, 0.14, 0.10, X + 0.02, y0 + 0.17, z + d, { rz: 0.5 })));
  });
  c.add(merge(S2), mSeat, G, 'Pilot seats'); c.add(merge(S3), mFleece, G, 'Seat cover'); c.add(merge(Y), mDark, G, 'Control columns and pedals');
  /* Trennwand mit Cockpittür */
  c.add(gridGeo(range(-1, 1, 30), range(0, 1, 16), (u, v) => { const y = lerp(y0, FT(BK) - 0.06, v); return [BK, y, u * halfW(BK, y, 0.06)]; }), mWall, G, 'Partition');
  c.add(box(0.03, 1.9, 0.62, BK - 0.02, y0 + 0.96, 0), c.m(0x8d8a82, { rough: 0.8 }), G, 'Cockpit door');
})();

c = comp({
  id: 'kabine', name: 'Cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4f8fd8, clip: true, anchor: [40, 0.3, 1.8],
  text: 'The 747 has two passenger decks. On the main deck economy sits 10 abreast (3-4-3), with first class in the nose and business class behind door 1. A straight staircase leads to the upper deck in the hump; on the 747-8 it is 4.1 m longer than on the 747-400 and usually fitted with business class 2-2. Boeing quotes about 410 seats in three classes. New compared with the 747-400 is the 787-style interior with larger overhead bins and LED lighting.',
  facts: [['Seats', 'about 410 in three classes (Boeing)'], ['Economy', '10 abreast, 3-4-3'], ['Cabin width', 'approx. 6.1 m main deck'], ['Upper deck', 'to x 29.8 m, 4.1 m longer than 747-400'], ['In the model', '']],
  parts: ['First class in the nose', 'Business suites', 'Economy seats', 'Staircase to the upper deck', 'Upper deck', 'Overhead bins', 'Galleys and toilets', 'Cabin floors']
});
(function () {
  const y0 = FLOOR, F = [], ECO = [], BUS = [], BIN = [], GAL = [], STR = [];
  /* Breite an der schmaleren der beiden Kanten: im Heck wird der Rumpf nach unten enger, die Unterseite des Bodens stach dort durch die Haut */
  const fw = x => Math.min(halfW(x, y0, 0.05), halfW(x, y0 - 0.05, 0.05));
  F.push(gridGeo(stepsBy(2.6, 63.8, 0.5), [-1, 1], (x, u) => [x, y0, u * fw(x)], { flip: true }), gridGeo(stepsBy(2.6, 63.8, 0.5), [-1, 1], (x, u) => [x, y0 - 0.05, u * fw(x)]));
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
  c.add(merge(F), c.m(0x39414f, { rough: 0.95 }), null, 'Main deck cabin floor');
  c.add(merge(UPPER), c.m(0x39414f, { rough: 0.95, side: T.DoubleSide }), null, 'Upper deck');
  c.add(merge(BUS), c.m(0x6b7a8c, { rough: 0.7 }), null, 'First and business seats');
  c.add(merge(ECO), c.m(0x1f3c78, { rough: 0.8 }), null, 'Economy seats'); c.add(merge(HEAD), c.m(0x9fb0c8, { rough: 0.8 }), null, 'Headrests'); c.add(merge(LEGS), c.m(0x55595e, { metal: 0.6, rough: 0.4 }), null, 'Seat frames');
  c.add(merge(STR), c.m(0x8a8f96, { metal: 0.4, rough: 0.5 }), null, 'Staircase to the upper deck');
  const lit = (col, gi) => { const m = c.m(col, { rough: 0.7, side: T.DoubleSide, glow: col, gi }); m.userData.noHi = true; return m; };
  c.add(merge(CEIL), lit(0xf4f2ee, 0.42), null, 'Cabin ceiling');
  c.add(merge(BIN), lit(0xe9e7e2, 0.30), null, 'Overhead bins');
  c.add(merge(LED), lit(0xfff6e6, 1.4), null, 'LED light strips');
  c.add(merge(GAL), c.m(0xcfd3d6, { metal: 0.3, rough: 0.5 }), null, 'Galleys and toilets');
  c.nb = nb; c.ne = ne; c.nf = nf; c.facts[4][1] = nf + ' First, ' + nb + ' Business, ' + ne + ' Economy = ' + (nf + nb + ne) + ' Seats';
})();

c = comp({
  id: 'fracht', name: 'Cargo holds', short: 'Cargo', cat: 'Cabin and cargo', ata: '25-50', color: 0xc08a4e, clip: true, anchor: [18, -2.2, 1.0],
  text: 'Under the main deck are a forward and an aft cargo hold for containers and pallets and a bulk compartment for loose baggage. LD-1 and LD-3 containers stand two abreast; roller tracks and drive rollers in the floor move them. Between the holds are the centre wing box and the wells of the four main gears. All cargo doors are on the right.',
  facts: [['Forward cargo hold', 'x 11 to 24 m (16 containers in the model)'], ['Aft cargo hold', 'x 41 to 53 m (14 containers in the model)'], ['Bulk', 'aft, for loose baggage and animals'], ['Cargo doors', 'right: 2.64 m forward and aft, 1.12 m bulk']],
  parts: ['Forward cargo hold', 'Aft cargo hold', 'Bulk cargo hold', 'Container', 'Cargo floor']
});
(function () {
  const L = [], Fl = [];
  const ld3 = (x, z) => { const s = Math.sign(z), g = new T.BoxGeometry(1.53, 1.6, 1.56); g.translate(x, CFLOOR + 0.8, z); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < CFLOOR + 0.5 && Math.abs(p.getZ(i)) > Math.abs(z) + 0.5) p.setZ(i, z + s * 0.28); } g.computeVertexNormals(); return g; };
  for (let x = 11.6; x < 23.8; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  for (let x = 41.6; x < 52.8; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  /* Frachtboden: folgt an jeder Station der Rumpfbreite auf Höhe seiner Unterkante. Vorher ein Quader mit der Breite aus der Mitte des
     Frachtraums, der vorn und hinten, wo der Rumpf schmaler wird, bis 0,76 m durch die Haut ragte. */
  [[10.8, 24.2], [40.9, 53.5]].forEach(r => { const xs = stepsBy(r[0], r[1], 0.4), cw = x => halfW(x, CFLOOR - 0.055, 0.04);
    Fl.push(gridGeo(xs, [-1, 1], (x, u) => [x, CFLOOR - 0.005, u * cw(x)], { flip: true }), gridGeo(xs, [-1, 1], (x, u) => [x, CFLOOR - 0.055, u * cw(x)])); });
  c.add(merge(L), c.m(0xb9bec4, { metal: 0.6, rough: 0.45 }), null, 'Container');
  c.add(merge(Fl), c.m(0x55595e, { rough: 0.9 }), null, 'Cargo floor');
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
  text: 'The 747-8 Intercontinental holds about 243,000 litres of fuel. The centre tank is in the centre wing box; each wing has two main tanks (inboard main tank 2 or 3, outboard 1 or 4) and a reserve tank, with a surge tank at the tip; plus the tank in the horizontal stabiliser. Normally each main tank feeds its own engine (tank to engine); via a crossfeed line any tank can supply any engine. The centre and stabiliser tanks are emptied first; the fuel in the stabiliser is pumped into the centre tank for this. Jettison nozzles near the wingtips allow fuel dumping.',
  facts: [['Usable fuel', 'approx. 243,000 l (747-8I)'], ['Tanks', 'Centre tank, 4 main tanks, 2 reserve tanks, stabiliser tank, 2 surge tanks'], ['Supply', 'Tank to engine, crossfeed possible'], ['Fuel jettison', 'Nozzles near the wing tips'], ['Refuelling', 'Pressure refuelling under the left wing']],
  parts: ['Centre tank', 'Main tanks 1 to 4', 'Reserve tanks', 'Horizontal stabiliser tank', 'Vent tanks', 'Feed pumps', 'Crossfeed line', 'Fuel jettison nozzles', 'Refuelling station']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 3.5, 'Centre tank', 1], [3.55, 16.6, 'Main tanks 2 and 3', 1], [16.65, 26.2, 'Main tanks 1 and 4', 1], [26.25, 28.8, 'Reserve tanks', 1], [28.85, 30.8, 'Vent tanks', 0]].forEach(t => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.60, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2]); if (t[3]) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const gh = both(foilGeo(HT, stepsBy(1.8, 9.0, 0.9), 0.14, 0.62, { sc: 0.8, nF: 8 }));
  /* Der Tank dreht mit dem Höhenleitwerk mit, gehört aber zum Kraftstoffsystem: Er ist nur sichtbar, wenn dieses eingeblendet ist
     (vorher blieb er immer an und schaute am Heck neben der Leitwerkswurzel aus dem Rumpf) */
  const hTank = new T.Group(), fuelG = c.g; Object.defineProperty(hTank, 'visible', { get: () => fuelG.visible, set: () => {} }); THS.inner.add(hTank);
  c.add(gh, shell, hTank, 'Horizontal stabiliser tank'); c.add(gh, mFuel, hTank, 'Stabiliser tank, fuel');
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
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 30.5, -2.55, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, valves, refuelling station');
})();

/* ====================== HYDRAULIK: VIER SYSTEME ====================== */
const HYDTXT = 'Each system has an engine-driven pump (EDP) on its engine and a demand pump that runs on bleed air or electricity when more power is needed or the engine is stopped. Every control surface hangs on several systems, so the 747 stays controllable even with only one intact system.';
const HYD = [
  { id: 'hyd_1', name: 'Hydraulics 1', short: 'Hyd 1', col: 0x3fbf5f, k: 0, text: 'System 1 is driven by engine 1 (left outboard). Among other things it operates the landing gear and alternate brakes as well as control surface actuators. ' + HYDTXT,
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'EDP on engine 1, demand pump'], ['Users', 'Landing gear, alternate brakes, flight controls']], parts: ['Engine-driven pump', 'Demand pump', 'Reservoir', 'Lines'] },
  { id: 'hyd_2', name: 'Hydraulics 2', short: 'Hyd 2', col: 0x4d7dff, k: 1, text: 'System 2 is driven by engine 2 (left inboard) and supplies control surface actuators. ' + HYDTXT,
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'EDP on engine 2, demand pump'], ['Users', 'Flight controls']], parts: ['Engine-driven pump', 'Demand pump', 'Reservoir', 'Lines'] },
  { id: 'hyd_3', name: 'Hydraulics 3', short: 'Hyd 3', col: 0xffd23f, k: 2, text: 'System 3 is driven by engine 3 (right inboard) and supplies control surface actuators. ' + HYDTXT,
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'EDP on engine 3, demand pump'], ['Users', 'Flight controls']], parts: ['Engine-driven pump', 'Demand pump', 'Reservoir', 'Lines'] },
  { id: 'hyd_4', name: 'Hydraulics 4', short: 'Hyd 4', col: 0xe0566e, k: 3, text: 'System 4 is driven by engine 4 (right outboard). Among other things it operates the landing gear and normal brakes as well as control surface actuators. ' + HYDTXT,
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'EDP on engine 4, demand pump'], ['Users', 'Landing gear, normal brakes, flight controls']], parts: ['Engine-driven pump', 'Demand pump', 'Reservoir', 'Lines'] }
];
const RAT = {};                                   // die 747 hat keine Stauluftturbine
HYD.forEach(h => {
  const D = ENGS[h.k], side = Math.sign(D.z);
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systems', ata: '29', color: h.col, clip: true, vis: false, anchor: [D.x + 5, D.y - 0.6, D.z + 1.2 * side], text: h.text, facts: h.facts, parts: h.parts });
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
  c.add(merge(L), mL, null, 'Hydraulic lines');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps and reservoirs');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrical system', short: 'Electrics', cat: 'Systems', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [11, -1.6, 1.6],
  text: 'Each of the four engines drives a constant-speed generator (IDG) for 115 V AC, plus two generators on the APU and two ground power connections. The four busbars normally run in parallel, so a generator can fail without any consumer noticing. Rectifiers supply 28 V DC, and batteries keep the most important equipment alive in an emergency. The electronics sit in the main equipment centre under the main deck behind the nose gear.',
  facts: [['Main generators', '4 IDGs, 90 kVA each'], ['APU', '2 generators'], ['External power', '2 receptacles under the nose'], ['Network', '115 V AC, 28 V DC'], ['Electronics bay', 'below the main deck at the front']],
  parts: ['Generators (IDG)', 'APU generators', 'Electronics bay', 'Main lines', 'Batterie']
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
  c.add(merge(L), mL, null, 'Main lines'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generators and electronics bay');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air and anti-ice', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [33, -1.0, 9],
  text: 'Hot compressed air is taken from the high-pressure compressor of each GEnx-2B, cooled in the precooler in the pylon and led through a manifold along the wing leading edge to the centre of the fuselage. There it feeds the three air conditioning packs, the air-driven hydraulic demand pumps, the Krueger flap drives and engine starting. A branch heats the wing leading edge (wing anti-ice). On the ground the APU supplies the bleed air.',
  facts: [['Source', '4 engines, APU on the ground'], ['Precooler', 'in the pylon'], ['Users', '3 packs, demand pumps, Krueger drives, anti-icing, engine start'], ['Manifold', 'along the leading edge, across the fuselage']],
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
    L.push(tube([onW(21.18, 0.08, 0.1, side), onW(11.93, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(24.8, -2.2, 1.2 * side)], RT * 1.2));
    A.push(tube([onW(12.6, 0.05, 0.25, side), onW(31.0, 0.05, 0.25, side)], RT * 0.8));
  });
  L.push(tube([V(24.8, -2.2, 1.2), V(24.8, -2.2, -1.2)], RT * 1.2));
  L.push(tube([V(24.8, -2.2, 0), V(30, -2.4, 0.6), V(45, -2.6, 0.6), V(58, -1.4, 0.6), V(65, 0.5, 0.5), V(70.0, ycAt(70) - 0.3, 0.3)], RT));
  c.add(merge(L), mL, null, 'Bleed ducts'); c.add(merge(A), mW, null, 'Wing anti-ice'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Precooler');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [22, -2.9, -2.4],
  text: 'Three air conditioning packs under the main deck ahead of the centre wing box cool the bleed air in air cycle machines with turbine and heat exchangers. In the mix manifold it is mixed with filtered cabin air and distributed via risers into the ceiling ducts of the main and upper decks. Two outflow valves at the rear control the cabin pressure.',
  facts: [['Packs', '3 ahead of the centre wing'], ['Cabin pressure altitude', 'at most 8,000 ft'], ['Air mixing', 'about 50 % fresh air, HEPA filters'], ['Zones', 'several temperature zones, main and upper deck']],
  parts: ['Air conditioning packs', 'Mixer unit', 'Risers', 'Ceiling ducts', 'Outflow valves']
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
  c.add(merge(L), mL, null, 'Air distribution'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs and mixer unit');
})();
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc77dff, clip: true, anchor: [71.5, 2.6, 1.0],
  text: 'A small gas turbine (auxiliary power unit) sits in the tail cone. On the ground it supplies electricity and bleed air for air conditioning and engine starting; in flight it serves as a backup for electrical power. Before starting, the inlet door opens; the exhaust leaves the aircraft through the opening at the end of the tail. A firewall separates it from the fuselage.',
  facts: [['Position', 'Tail cone, behind the pressure bulkhead'], ['Power', '2 generators and bleed air'], ['Exhaust', 'Outlet at the tail end']],
  parts: ['Gas turbine', 'Generators', 'Inlet flap', 'Exhaust pipe', 'Firewall']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 }), y0 = ycAt(71.4);
  c.add(merge([cyl(0.4, 0.4, 1.3, 'x', 71.0, y0, 0, 20), cyl(0.24, 0.4, 0.5, 'x', 71.9, y0, 0, 18), tube([V(72.1, y0, 0), V(72.9, lerp(y0, ycAt(LEN), 0.5), 0), V(LEN - 0.05, ycAt(LEN), 0)], 0.16, { rs: 12 })]), m, null, 'Gas turbine and exhaust pipe');
  const yb = ycAt(70.0); c.add(box(0.05, 2.0, 1.6, 70.0, yb, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Firewall');
  const xa = 70.6, xb = 71.6, tA = 0.70, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Inlet flap');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xffe066, anchor: [54.6, 1.4, 34.6],
  text: 'Navigation lights on the wingtips (red left, green right, white aft) sit at the end of the raked wingtips. In addition white strobes flash, and red beacons on the top and bottom of the fuselage show that engines are running or about to start. Landing and taxi lights sit in the wing root and on the nose gear.',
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
  lamp(V(LEN + 0.07, ycAt(LEN) + 0.25, 0), 0xffffff, 'strobe'); lamp(V(41, FT(41) + 0.05, 0), 0xff2020, 'beacon'); lamp(V(33, -3.70, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, -3.5, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Air data sensors', short: 'Sensors', cat: 'Avionics and lights', ata: '34', color: 0x7ee0c2, anchor: [4.0, -0.6, 2.6],
  text: 'At the nose, pitot probes measure total pressure, static ports the ambient pressure, and angle-of-attack sensors and temperature probes the state of the air. From these the air data computers calculate airspeed, altitude, Mach number and angle of attack for the displays, autopilot and flight controls.',
  facts: [['Pitot probes', '3, heated'], ['Angle-of-attack sensors', '2'], ['Temperature probes', 'TAT probe'], ['Computers', 'Air data and inertial reference system']],
  parts: ['Pitot probes', 'Angle-of-attack sensors', 'Static ports', 'TAT probe']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[3.9, -0.35, 1], [3.9, -0.85, 1], [3.9, -0.35, -1], [3.9, -0.85, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(5.2, -1.1, side), a = fv3(5.2, t, 0), b = fv3(5.2, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Pitot probes and angle-of-attack sensors');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [52, 2.4, 2.6],
  text: 'Frames about 0.6 m apart give the fuselage its shape, and longitudinal stringers stiffen the skin. The cabin floor rests on floor beams, with the cargo floor below. A second floor carries the upper deck in the hump. At the front the pressure bulkhead behind the radome, and at the rear a domed pressure bulkhead ahead of the tail cone, close off the pressurised area.',
  facts: [['Frame spacing', 'approx. 0.6 m'], ['Pressure bulkheads', 'flat at the front, domed at the rear'], ['Differential pressure', 'approx. 0.6 bar'], ['Floors', 'Main deck, upper deck, cargo hold']], parts: ['Frames', 'Stringers', 'Floor beams', 'Upper deck floor', 'Pressure bulkheads']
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
const CTRL = ['krueger', 'klappen', 'innenquerruder', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const HYDS = ['hyd_1', 'hyd_2', 'hyd_3', 'hyd_4'];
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
  { id: 'triebwerk', name: 'GEnx-2B open', vis: without(ALL, SYS).concat(['apu']), ghost: ['gondel'], cut: 'aus', view: 'eng' }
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
  hl: { dir: [0.72, 0.34, 0.6], t: [46.5, -0.3, 16], span: 26 }, hump: { dir: [-0.5, 0.16, 0.85], t: [15.5, 1.6, 0], span: 36, vspan: 13 },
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
const INTRO = '<div class="ih"><h2>Choose a part</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'A tap' : 'A click') + ' on a part in the model or in the list shows its function, data and components. The tick box shows or hides a system, the half circle makes it transparent. The tour at the top leads through the special features of the 747-8.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd_1: 'hyd_1', hyd_2: 'hyd_2', hyd_3: 'hyd_3', hyd_4: 'hyd_4', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack' };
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
  const f = 'Flaps ' + CONF[A.conf][2] + ' | Krueger ' + (A.kru < 0.02 ? 'retracted' : A.kru > 0.98 ? 'extended' : 'moving …');
  const n = 'N1 ' + A.n1.map(v => Math.round(v * 100)).join(' | ') + ' %';
  const src = [anyRun() ? 'Engines' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU starting' : '', A.ext ? 'External power' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'battery only';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Navigation lights', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || anyEng()], ['Thrust reverser', A.rev > 0.5], ['Ground spoilers', A.gs > 0.5], ['Outboard ailerons locked', A.flap < 0.5]];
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
  if (id.indexOf('hyd_') === 0) { const i = HYDS.indexOf(id); return 'Now: ' + hp[i] + ' psi' + (hp[i] > 1500 ? '.' : ', no pressure. Pressure comes with an engine running or the demand pumps (Controls › Systems).'); }
  if (id === 'kraftstoff') return 'Now: ' + Math.round(A.fuel) + ' % full, ' + (on ? 'pumps feed.' : 'no user in operation.');
  if (id === 'elektrik') return on ? 'Now: network supplied by ' + [[0, 1, 2, 3].filter(run).map(k => 'IDG ' + (k + 1)).join(', '), A.apuN > 0.95 ? 'APU generators' : '', A.ext ? 'External power' : ''].filter(Boolean).join(', ') + '.' : 'Now: battery only. Switch on the APU or external power under Controls › Systems.';
  return on ? 'Now: bleed air from ' + [[0, 1, 2, 3].filter(run).length ? 'Engine ' + [0, 1, 2, 3].filter(run).map(k => k + 1).join(', ') : '', A.apuN > 0.95 && !anyRun() ? 'the APU' : ''].filter(Boolean).join(', ') + '.' : 'Now: no bleed air. Start the APU or an engine.';
}
const LEG = [['kraftstoff', 'fuel', 'Fuel'], ['hyd_1', 'hyd_1', 'Hydraulics 1'], ['hyd_2', 'hyd_2', 'Hydraulics 2'], ['hyd_3', 'hyd_3', 'Hydraulics 3'], ['hyd_4', 'hyd_4', 'Hydraulics 4'], ['elektrik', 'elec', 'Electrics'], ['zapfluft', 'bleed', 'Bleed air'], ['klima', 'pack', 'Conditioned air']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join() + S.preset;
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'flowing' : 'stopped') + '</em></span>').join('') : '';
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
/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 747-8 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'The last and longest 747', tag: 'Dimensions', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'At 76.25 m the 747-8 is the longest 747 and was the longest airliner until the 777-9. The orange outline shows an A321neo at the same stop position for comparison.',
    html: '<p>The 747-8 is the third generation of the jumbo: stretched by 5.6 m compared with the 747-400, with a new wing, new engines and a 787-style cabin. It was built as the 747-8 Intercontinental passenger aircraft (shown in the model) and as the 747-8F freighter. The last of 1,574 747s built went to Atlas Air in January 2023.</p><dl class="facts"><div><dt>Length</dt><dd>76.25 m</dd></div><div><dt>Wingspan</dt><dd>68.40 m</dd></div><div><dt>Height</dt><dd>19.4 m</dd></div><div><dt>Maximum take-off mass</dt><dd>447.7 t</dd></div><div><dt>Engines</dt><dd>4 × GEnx-2B</dd></div></dl><ul class="exam"><li>Four engines: no ETOPS needed; with an engine failure 75% of thrust remains.</li><li>ICAO aerodrome code F because of the span over 65 m.</li></ul>' },
  { name: 'Upper deck and hump', tag: '53', view: 'hump', preset: 'aussen', set: { phase: 'park', doorCmd: 1 },
    kurz: 'The hump is the hallmark of the 747. It houses the cockpit and the upper deck, which on the 747-8 is about 4.1 m longer than on the 747-400.',
    html: '<p>The 747 was originally conceived as a freighter: the nose was meant to swing up, which is why the cockpit sits above the main deck. The airlines use the space behind it as an upper deck with its own door and a staircase behind door 1. In cross-section you see the egg-shaped upper deck profile above the almost round main deck.</p><dl class="facts"><div><dt>Main deck doors</dt><dd>5 per side</dd></div><div><dt>Upper deck</dt><dd>1 door per side, ends at x 29.8 m</dd></div><div><dt>Eye point</dt><dd>8.71 m above ground</dd></div></dl><p>With Fuselage cut › Cross and the slider you can see how the upper deck, main deck and cargo hold lie on top of each other.</p>' },
  { name: 'New wing with raked wingtip', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Instead of the winglets of the 747-400 the 747-8 has a more swept, rearward-extended wingtip. The span grows to 68.40 m.',
    html: '<p>The wing was redesigned: thicker, with a new aerofoil and more area (554 m²), but still made of aluminium. The raked wingtips lower induced drag, especially in the climb, and are lighter than winglets.</p><ul class="exam"><li>Larger span ⇒ lower induced drag.</li><li>Wing sweep 37.5° at 25% chord ⇒ high cruise Mach number (Mach 0.855).</li><li>The outboard ailerons are locked with the flaps retracted to avoid aileron reversal.</li></ul>' },
  { name: 'Four GEnx-2B engines', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true, true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'The GEnx-2B is the 747 version of the 787 engine: smaller fan (2.66 m), but with bleed air. Serrated edges (chevrons) on the nacelle and core nozzle make it quieter.',
    html: '<p>The nacelle is transparent here: you can see the spinner, 18 CFRP fan blades, outlet guide vanes, the booster stages, the high-pressure compressor, the combustor and the turbines. The fan turns with the low-pressure shaft (N1), the compressor with the high-pressure shaft (N2).</p><dl class="facts"><div><dt>Thrust</dt><dd>approx. 66,500 lbf per engine</dd></div><div><dt>Fan</dt><dd>2.66 m, 18 blades</dd></div><div><dt>Numbers</dt><dd>1 left outboard to 4 right outboard</dd></div></dl><ul class="exam"><li>Bleed air from the high-pressure compressor feeds air conditioning, anti-icing and demand pumps.</li><li>Critical engine on failure: an outboard one, because its lever arm is the largest.</li></ul>' },
  { name: 'High lift: Krueger flaps and trailing edge flaps', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true },
    kurz: 'For landing (flaps 30) the Krueger flaps swing forward under the leading edge, and the trailing edge flaps move aft and down: double-slotted inboard, single-slotted outboard.',
    html: '<p>The 747 has no slats but Krueger flaps along the whole leading edge; ten of them change their camber as they extend (variable camber). The triple-slotted flaps of the 747-400 were replaced by simpler ones on the 747-8; the larger wing makes up for it.</p><ul class="exam"><li>Krueger flap: extends the leading edge from below, raises the maximum lift coefficient and the critical angle of attack.</li><li>Slotted flap: high-energy air through the slot keeps the flow attached to the flap.</li><li>The inboard aileron behind the inboard engine always works, the outboard one only with flaps extended.</li></ul>' },
  { name: '18 wheels on five landing gears', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Nose, two wing and two body gears carry 18 wheels in total. The body gears steer in tight turns so the tyres do not scrub.',
    html: '<p>Four main gears with four wheels each spread up to 448 t so that the runway loading stays within limits. The wing gears retract inwards, the body gears forward into the fuselage. Body gear steering engages from about 20° of nose wheel angle.</p><dl class="facts"><div><dt>Wing gear track</dt><dd>10.99 m</dd></div><div><dt>Body gear track</dt><dd>3.83 m</dd></div><div><dt>Main tyres</dt><dd>52 × 21.0R22</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit on the upper deck', tag: '31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The pilots sit 8.7 m above the ground and only 2.3 m ahead of the nose wheel. The two-crew cockpit of the 747-400 was supplemented with 777 technology.',
    html: '<p>Six large displays, electronic checklists and a vertical situation display in the navigation display. A short differences course is enough for 747-400 pilots. It is controlled with control columns: elevators and rudders hang on control cables, while on the 747-8 ailerons and spoilers are controlled electrically.</p><ul class="exam"><li>High seating position: when taxiing, go well past the turn (oversteering), otherwise the main gear cuts the corner.</li></ul>' },
  { name: 'Two decks and cargo', tag: '25', view: 'topf', preset: 'oberdeck', set: { phase: 'park' },
    kurz: 'Upper deck cut open: business class 2-2 in the hump. Below, on the main deck, economy sits ten abreast, and containers stand in the cargo hold underneath.',
    html: '<p>With Fuselage cut › Main deck you see first class in the nose, business class behind door 1 with the staircase to the upper deck, and economy 3-4-3. New compared with the 747-400 is the 787-style interior with larger overhead bins and LED lighting.</p><p>The view Camera › Upper deck places the viewer on the upper deck.</p>' },
  { name: 'Systems overview', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Four hydraulic systems at 3,000 psi, one per engine, bleed air for three air conditioning packs, four generators and the APU. The stripes show where something is flowing.',
    html: '<p>The 747 systems are fourfold: each engine drives a hydraulic pump and a generator. If an engine fails, its system\'s demand pump takes over.</p><ul class="exam"><li>Hydraulics 1 to 4: one engine pump and one demand pump each.</li><li>Fuel: centre tank, four main tanks, two reserve tanks and stabiliser tank; normally tank to engine.</li><li>Electricity: 4 IDGs, 2 APU generators, ground power.</li></ul><p>In model mode, engines, APU, ground power and demand pumps can be switched individually under Controls.</p>' }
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
/* ---------- Weiter-Leiste ----------
   Dejans Regel: «Weiter» ist immer sichtbar und bedienbar. Die Leiste steht fest unter dem Menü (Handy: über der Reiterleiste), in jedem
   Reiter: Im Reiter Tour blättert sie die Stationen, in den anderen führt sie zur offenen Station zurück oder gleich zur nächsten.
   (Vorher standen Back und Next am Ende des Textes, auf dem Handy also unter dem Bildrand; aufgebaut wie die Leiste der CRJ900-Seite.) */
const NX = document.createElement('div'); NX.className = 'rl-away b747-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
function showTop(el) { window.scrollBy({ top: el.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' }); }
function nextBar() {
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '';
  /* Reiter Controls aus der Tour heraus wäre sonst leer, und der Reiter Tour nach «Open controls» ebenso */
  if (S.mode === 'sys') { if (tab === 'controls' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl'; else if (tab === 'systems' && document.body.dataset.rp === 'ctl') document.body.dataset.rp = ''; }
  const i = TOUR.indexOf(S.stop), on = i >= 0;
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === 'systems', p = TOUR[i - 1], n = TOUR[i + 1], no = k => 'Station ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), TOUR[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + TOUR.length + '</small><b>' + esc(TOUR[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || TOUR[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, back = k === TOUR.indexOf(S.stop), at = document.querySelector('.ar-tab[aria-selected=true]');
  if (document.body.dataset.rp === 'ctl') document.body.dataset.rp = '';
  if ((!at || at.dataset.tab !== 'systems') && window.Rahmen) window.Rahmen.show('systems');
  if (S.mode !== 'sys') setMode('sys');
  if (!back) showStop(TOUR[k]);
  nextBar();
  const pn = document.querySelector('[data-panel=systems]');
  if (PHONE.matches) showTop(docEl); else if (pn) pn.scrollTop = 0;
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
window.B747 = {
  camera, controls, scene, renderer, comps, byId, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, setMode, showStop, TOUR, setCompare, flyView,
  touch: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.B747.dbg = { fpt, tOf, tOfZ, halfW, FT, FB, FW, sec, CWIN, s3, W, HT, VT, gnd, root, ENV, foilPt };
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
