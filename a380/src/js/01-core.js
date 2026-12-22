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

