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
const GY = -3.82;                        // Boden (Reifenaufstandsfläche), Rumpfmitte = 0
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-22, 10, 40);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(21, -0.8, 0);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.4; controls.maxDistance = 170;
controls.zoomSpeed = 1.0; controls.rotateSpeed = 0.7; controls.screenSpacePanning = true;
controls.maxPolarAngle = PI * 0.6;

let shadowDirty = true;
/* Licht, Himmel, Spiegelungen und Vorfeld: siehe 01b-zurich.js */

const root = new T.Group(); scene.add(root);

/* ---------- Geometrie-Helfer ---------- */
/* Gitterfläche: f(u,v) -> [x,y,z]; Dreiecke so gewickelt, dass (du x dv) die Vorderseite ist.
   o.uv(u,v) Texturkoordinaten, o.skip(u0,u1,v0,v1) lässt Felder aus, o.seam mittelt die Normalen der ersten und letzten v-Reihe,
   o.nrm(u,v) gibt die Normalen vor (für Flächen mit scharfen Knicken) */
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
  g.setIndex(idx);
  if (o.nrm) { const nr = new Float32Array(nu * nv * 3); let q = 0; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const n = o.nrm(us[i], vs[j]); nr[q++] = n[0]; nr[q++] = n[1]; nr[q++] = n[2]; } g.setAttribute('normal', new T.BufferAttribute(nr, 3)); return g; }
  g.computeVertexNormals();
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
const LEN = 44.51;
/* Nase nach dem Airbus-Bild des A321neo (Abgleich in fit/nose2.py). Haube (H), Kabinenaufbau (C) und die ebenen Frontscheiben sind
   eigene Flächen: im Nasenbereich gilt für die Oberseite y = max(H, min(C, Scheibenebene)); die Ebene zählt nur hinter der Scheibenunterkante. */
const NTIP = -0.7596, NCAP = 0.12;
const capFn = f => { const fc = f(NCAP); return x => x < NCAP ? NTIP + (fc - NTIP) * Math.sqrt(Math.max(0, x) / NCAP) : f(x); };
/* Haubenrücken; hinter dem Fuss des Mittelpfostens (x 1,43) läuft er verdeckt unter den Frontscheiben weiter, so hoch, dass die Haube
   knapp unter der Unterkante der Scheiben an die Scheibenebene stösst */
const FTH = capFn(pchip([[0.12, -0.2808], [0.3, -0.1133], [0.55, 0.1324], [0.85, 0.2944], [1.12, 0.430], [1.2, 0.4624], [1.35, 0.5016], [1.43, 0.5226], [1.55, 0.515], [1.73, 0.577], [1.91, 0.72], [1.95, 0.772], [2.4, 0.97], [3.2, 1.15], [45, 1.15]]));
/* Dachlinie der Kabine; vor dem Scheibenfirst (x 1,95) nur gedacht */
const FTC = pchip([[1.0, 0.70], [1.2, 0.78], [1.5, 0.90], [1.8, 1.02], [1.95, 1.085], [2.2, 1.24], [2.5, 1.405], [2.9, 1.565], [3.3, 1.70], [3.8, 1.815], [4.4, 1.92], [5.0, 2.0], [5.8, 2.065], [6.5, 2.07], [33, 2.07], [36, 2.03], [38, 1.93], [40, 1.75], [42, 1.42], [43.5, 1.08], [44.51, 0.86]]);
const FB = capFn(pchip([[0.12, -0.937], [0.3, -1.0979], [0.6, -1.3066], [1.0, -1.4677], [1.5, -1.6137], [2.0, -1.7266], [2.5, -1.8084], [3.0, -1.8709], [4.0, -1.9644], [5.0, -2.0192], [6.0, -2.0569], [7.0, -2.07], [30.5, -2.07], [32, -1.98], [34, -1.72], [36, -1.33], [38, -0.86], [40, -0.38], [42, 0.10], [43.5, 0.42], [44.51, 0.56]]));
const FW = (f => { const fc = f(NCAP); return x => x < NCAP ? fc * Math.sqrt(Math.max(0, x) / NCAP) : f(x); })(pchip([[0.12, 0.31], [0.3, 0.50], [0.6, 0.70], [1.0, 0.90], [1.5, 1.10], [1.9, 1.23], [2.5, 1.40], [3.0, 1.54], [3.6, 1.68], [4.5, 1.84], [5.5, 1.94], [6.5, 1.975], [30.5, 1.975], [33, 1.90], [36, 1.66], [38, 1.42], [40, 1.10], [42, 0.72], [43.5, 0.40], [44.51, 0.17]]));
/* Höhe der grössten Breite: in der Nase tiefer als die Mitte, weil der Kabinenaufbau oben aufsitzt */
const YCN = capFn(pchip([[0.12, -0.607], [0.3, -0.606], [0.6, -0.58], [1.0, -0.557], [1.5, -0.50], [2.0, -0.43], [2.5, -0.375], [3.0, -0.28], [4.0, -0.12], [5.0, -0.025], [6.5, 0], [7, 0]]));
const YCF = x => x >= 7 ? (FTC(x) + FB(x)) / 2 : YCN(x);
const NUH = pchip([[0, 2], [1.2, 2], [1.912, 2.4], [2.4, 1.85], [2.7, 1.99], [3.2, 2.15], [45, 2.15]]);
const NUC = pchip([[0, 1.95], [1.912, 1.95], [2.15, 1.98], [2.379, 2.0], [2.7, 2.05], [3.2, 2.15], [4.2, 2.3], [5.2, 2.15], [6.5, 2], [45, 2]]);
const NL = pchip([[0, 2], [1.2, 2], [3.0, 2.25], [5.0, 2.1], [6.5, 2], [45, 2]]);
/* Frontscheibe als Ebene y = y0 + sx (x - x0) - k |z|, am Foto eines A321neo über die Spiegelsymmetrie der beiden Scheiben vermessen
   (fit/wz): First (Mittelpfosten) ab (x0, y0) mit 43° Neigung, bis er bei x1 das Dach trifft. Die Ebene gilt erst hinter der Linie
   von (xb, 0) nach (xd, zd), der Unterkante des Scheibenrahmens. A = (xa, za) = obere Aussenecke; XZ1 = Ende des Nasenbereichs */
const WS = { x0: 1.43, y0: 0.5226, sx: 0.94, k: 0.53, x1: 2.18, xb: 1.37, xd: 1.922, zd: 0.9, xa: 2.31, za: 0.74 }, XZ1 = 3.2;
const wsY = (x, az) => WS.y0 + WS.sx * (x - WS.x0) - WS.k * az;
const NUP = x => x <= WS.x0 ? NUH(x) : x >= XZ1 ? NUC(x) : lerp(NUH(WS.x0), NUC(XZ1), sstep(WS.x0, XZ1, x));   // Exponent der Umfangsteilung
/* Höhe der Oberseite im Nasenbereich bei seitlichem Abstand az */
function upS(s, az) {
  const q = Math.min(1, az / s.w), sh = s.yc + s.hH * Math.pow(1 - Math.pow(q, s.nh), 1 / s.nh), sc = s.yc + s.hC * Math.pow(1 - Math.pow(q, s.nc), 1 / s.nc);
  const xb = WS.xb + (WS.xd - WS.xb) * Math.min(1, az / WS.zd);
  /* weiches Minimum zwischen Dach und Scheibenebene (runde Stirn über den Scheiben); vor der Rahmenunterkante läuft der Aufbau auf
     14 cm in die Haube aus (f), dahinter weiches Maximum zwischen Haube und Aufbau */
  const f = sstep(xb - 0.12, xb + 0.02, s.x); if (f <= 0) return sh;
  const pl = s.p0 - WS.k * az, g = Math.max(0, 0.06 - Math.abs(sc - pl)), can = sh + (Math.min(sc, pl) - g * g / 0.24 - sh) * f, h = Math.max(0, 0.04 - Math.abs(sh - can));
  return Math.max(sh, can) + f * h * h * 6.25;
}
/* Querschnitt bei x: w halbe Breite auf Höhe yc, hu/hl Höhe darüber/darunter, nu/nl Exponenten; zone = Nasenbereich mit Verbundfläche */
function sec(x) {
  const yc = YCF(x), s = { x, w: FW(x), yc, hl: yc - FB(x), nl: NL(x), zone: x > WS.x0 && x < XZ1 };
  if (s.zone) { s.hH = FTH(x) - yc; s.nh = NUH(x); s.hC = FTC(x) - yc; s.nc = NUC(x); s.p0 = WS.y0 + WS.sx * (x - WS.x0); s.nu = NUP(x); s.hu = upS(s, 0) - yc; }
  else if (x <= WS.x0) { s.nu = NUH(x); s.hu = FTH(x) - yc; }
  else { s.nu = NUC(x); s.hu = FTC(x) - yc; }
  s.hh = s.hu; return s;
}
const FT = x => { const s = sec(x); return s.yc + s.hu; };   // Scheitellinie (Haube, First, Dach)
/* Punkt des Querschnitts als [y, z] */
function secPt(s, t) {
  const st = Math.sin(t), ct = Math.cos(t);
  if (st >= 0) { const e = 2 / s.nu, z = s.w * spow(ct, e); return [s.zone ? upS(s, Math.abs(z)) : s.yc + s.hu * Math.pow(st, e), z]; }
  const e = 2 / s.nl; return [s.yc - s.hl * Math.pow(-st, e), s.w * spow(ct, e)];
}
/* Aussennormale in der Querschnittsebene als [ny, nz] */
function secN(s, t) {
  const st = Math.sin(t), ct = Math.cos(t);
  if (s.zone && st >= 0) { const d = 2e-3, a = secPt(s, t - d), b = secPt(s, t + d), ty = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(ty, tz) || 1; return [-tz / l, ty / l]; }
  const n = st >= 0 ? s.nu : s.nl, h = st >= 0 ? s.hu : s.hl, e = 2 / n, nz = spow(spow(ct, e), n - 1) / s.w, ny = spow(spow(st, e), n - 1) / h, l = Math.hypot(nz, ny) || 1; return [ny / l, nz / l];
}
/* Punkt auf der Rumpfhaut: t = Umfangswinkel (0 = links, PI/2 = oben, PI = rechts, -PI/2 = unten), off = Abstand nach aussen */
function fpt(x, t, off) {
  const s = sec(x), p = secPt(s, t);
  if (off) { const n = secN(s, t); p[0] += off * n[0]; p[1] += off * n[1]; }
  return [x, p[0], p[1]];
}
const fv3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
/* Aussennormale in der Querschnittsebene */
function fnorm(x, t) { const n = secN(sec(x), t); return V(0, n[0], n[1]); }
/* Aussennormale der Haut im Raum (Zahlendifferenzen; an Knicken gilt die Seite, auf der der Punkt liegt) */
function fnrm3(x, t) {
  const dx = 2e-3, dt = 2e-3, a = fpt(Math.max(1e-3, x - dx), t), b = fpt(Math.min(LEN, x + dx), t), c = fpt(x, t - dt), d = fpt(x, t + dt);
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vy = d[1] - c[1], vz = d[2] - c[2];
  const nx = uy * vz - uz * vy, ny = -ux * vz, nz = ux * vy, l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l];
}
/* halbe Rumpfbreite auf Höhe y, wahlweise um inset nach innen */
function halfW(x, y, inset) {
  const s = sec(x); let z;
  if (y >= s.yc) {
    if (s.zone) { if (y >= s.yc + s.hu) z = 0; else { let a = 0, b = s.w; for (let i = 0; i < 36; i++) { const m = (a + b) / 2; if (upS(s, m) > y) a = m; else b = m; } z = (a + b) / 2; } }
    else { const q = (y - s.yc) / s.hu; z = q >= 1 ? 0 : s.w * Math.pow(1 - Math.pow(q, s.nu), 1 / s.nu); }
  } else { const q = (s.yc - y) / s.hl; z = q >= 1 ? 0 : s.w * Math.pow(1 - Math.pow(q, s.nl), 1 / s.nl); }
  return z <= 0 ? 0 : Math.max(0, z - (inset || 0));
}
/* Höhe der Haut über (up) oder unter der Mitte bei seitlichem Abstand z */
function yOfZ(x, z, up) {
  const s = sec(x), az = Math.min(s.w, Math.abs(z)); if (up && s.zone) return upS(s, az);
  const n = up ? s.nu : s.nl, h = (up ? s.hu : s.hl) * Math.pow(1 - Math.pow(az / s.w, n), 1 / n); return up ? s.yc + h : s.yc - h;
}
/* Umfangswinkel für Höhe y auf einer Seite (+1 links, -1 rechts) */
function tOf(x, y, side) {
  const s = sec(x); let a;
  if (y >= s.yc) a = s.zone ? Math.acos(Math.pow(clamp(halfW(x, y) / s.w, 0, 1), s.nu / 2)) : Math.asin(Math.pow(clamp((y - s.yc) / s.hu, 0, 1), s.nu / 2));
  else a = -Math.asin(Math.pow(clamp((s.yc - y) / s.hl, 0, 1), s.nl / 2));
  return side > 0 ? a : PI - a;
}
/* Umfangswinkel für seitlichen Abstand z auf der Ober- oder Unterseite */
function tOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, a = Math.acos(spow(clamp(z / s.w, -1, 1), n / 2)); return up ? a : (-a < -PI / 2 ? TAU - a : -a); }
/* Umfangswinkel des Hautpunkts, der einem beliebigen Raumpunkt am nächsten liegt (im Nasenbereich senkrecht oder waagrecht gelotet, sonst radial) */
function tOfP(x, y, z) {
  const s = sec(x);
  if (s.zone && y > s.yc) { const az = Math.min(s.w, Math.abs(z)); return Math.abs(y - upS(s, az)) <= Math.abs(az - halfW(x, y)) ? tOfZ(x, z, true) : tOf(x, y, z >= 0 ? 1 : -1); }
  const up = y >= s.yc, a = (y - s.yc) / (up ? s.hu : s.hl), b = z / s.w, n = up ? s.nu : s.nl; let t = Math.atan2(spow(a, n / 2), spow(b, n / 2)); if (t < -PI / 2) t += TAU; return t;
}
const NT = LOW ? 104 : 136;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const FLOOR = -0.43;                      // Oberkante Kabinenboden
const CFLOOR = -1.80;                     // Frachtraumboden
const skinUV = (xx, t) => [xx / LEN, (t + PI / 2) / TAU];
