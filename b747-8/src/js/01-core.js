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

