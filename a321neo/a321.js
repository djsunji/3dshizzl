/* Airbus A321neo, interaktives Systemmodell. Triebwerk: leap1a-geo.js (aus dem LEAP-1A-Schnittmodell) */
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
const sun = new T.DirectionalLight(0xfff1df, 1.3); sun.position.set(22 - 30 * 1.2, 62 * 1.0, 34 * 1.2); sun.target.position.set(22, -2, 0); scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 2048 : 4096, LOW ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 27, bottom: -27, near: 20, far: 140 });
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
  [[22, 0, 52, 13], [21.5, 0, 16, 40]].forEach(r => { const m = new T.Mesh(new T.PlaneGeometry(r[2], r[3]), mS); m.rotation.x = -PI / 2; m.position.set(r[0], GY + 0.002, r[1]); m.renderOrder = -5; ENV.g.add(m); ENV.contact.push(m); });
})();

/* ---------- Standmarkierung (eine transparente Textur über dem Beton) ----------
   Gelb: Rollführungslinie mit Bogen vom Rollweg, Haltemarke am Bugrad mit Typ, Standnummer. Rot: Geräte-Sperrlinie.
   Weiss: Servicestrasse vor der Nase und Abstellflächen für Bodengeräte. */
const STAND = { name: 'B34', x0: -40, x1: 200, z0: -60, z1: 60, stopX: 5.07 };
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
  txt('A321', STAND.stopX - 1.3, -2.6, 0.9, YEL, -PI / 2);
  txt(STAND.name, 58, 0, 4.2, YEL, -PI / 2, '#22262a');                       // Standnummer auf der Führungslinie, vom Cockpit lesbar
  /* Geräte-Sperrlinie (rot) um die Flugzeugfläche, Servicestrasse vor der Nase */
  poly([[-5, -21], [49, -21], [49, 21], [-5, 21], [-5, -21]], RED, 0.15);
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
  [[26.8, 19.4], [26.8, -19.4], [12.7, 5.75], [12.7, -5.75], [46.0, 0], [-1.6, 0]].forEach(p => {
    cones.push(cyl(0.035, 0.17, 0.72, 'y', p[0], GY + 0.40, p[1], 16)); bands.push(cyl(0.085, 0.115, 0.12, 'y', p[0], GY + 0.47, p[1], 16, true));
    bases.push(box(0.42, 0.04, 0.42, p[0], GY + 0.02, p[1]));
  });
  ENV.gse.add(new T.Mesh(merge(cones), mCone), new T.Mesh(merge(bands), mBand), new T.Mesh(merge(bases), mBase));
  /* Radkeile vor und hinter den Rädern (gelb) */
  const ch = [], mCh = new T.MeshStandardMaterial({ color: lin(0xd9a81c), roughness: 0.7 });
  [[5.07, 0.75]].forEach(p => { [-0.62, 0.62].forEach(dx => ch.push(box(0.22, 0.16, 0.95, p[0] + dx, GY + 0.08, 0))); });
  [3.37, -3.37].forEach(z => [-0.72, 0.72].forEach(dx => ch.push(box(0.26, 0.2, 1.25, 21.97 + dx, GY + 0.10, z))));
  ENV.gse.add(new T.Mesh(merge(ch), mCh));
  ENV.gse.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  /* Bodenstromgerät rechts vor dem Bug mit Kabel zur Steckdose unter dem Bug (nur bei Bodenstrom) */
  const mG = new T.MeshStandardMaterial({ color: lin(0xd8dcdf), roughness: 0.55 }), mD = new T.MeshStandardMaterial({ color: lin(0x2a2e33), roughness: 0.7 });
  ENV.gpu.add(new T.Mesh(merge([rbox(2.6, 1.3, 1.4, 0.08, 1.2, GY + 0.95, -4.6), box(2.5, 0.12, 1.3, 1.2, GY + 0.26, -4.6)]), mG));
  ENV.gpu.add(new T.Mesh(merge([cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -5.28, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -5.28, 12)]), mD));
  const cab = new T.CatmullRomCurve3([V(1.4, GY + 1.0, -3.88), V(2.0, GY + 0.06, -3.1), V(2.75, GY + 0.06, -1.1), V(2.68, GY + 1.2, -0.2), V(2.65, FB(2.65) - 0.01, -0.12)]);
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
  m.rotation.x = -PI / 2; m.position.set(20, -330, 0); m.renderOrder = -8; m.frustumCulled = false; m.visible = false; scene.add(m);
  return { m, tex };
})();
/* Boden oder Flug: Flughafen und Bodengeräte aus, Wolkendecke ein, Dunst weiter weg */
function setAir(on) {
  ENV.g.visible = !on; CLOUDS.m.visible = !!on;
  scene.fog.near = on ? 320 : 160; scene.fog.far = on ? 2300 : 2600;
}
/* ====================== LACKIERUNGEN ====================== */
/* Marke ATPLReady: Wortmarke „ATPL“ (dunkelblau, fett) + „Ready“ (hellblau), dazu der Ring mit dem AR-Monogramm.
   LIVS[0] ist die bisherige Lackierung nach der A350 des Nutzers, 1 bis 3 sind Vorschläge. setLivery(i) malt Rumpfhaut, Schriftzug,
   Leitwerk und Gondellogo neu und färbt Radom, Verkleidung, Gondeln und Sharklets um. Alle Formen sind in der Seitenansicht (x, y) angegeben. */
const LIV = { navy: '#081446', sky: '#0868e2', tail: '#0b1424', white: '#f6f7f8' }, NAVYH = 0x34508f, TAILH = 0x0b1424;
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
const LIVM = { nac: [] };      // umfärbbare Werkstoffe, von den Bauteilen eingetragen
const LIVP = {};               // Malfunktionen der Bauteile: skin, title, fin, logo

/* Ring mit AR-Monogramm um (cx, cy), Ringradius R in Pixeln: A mit steilem rechten Schenkel dicht am R */
function livMono(q, cx, cy, R, col) {
  q.save(); q.strokeStyle = col; q.lineWidth = R * 0.06; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]);                    // A
  line([[-0.47, 0.34], [-0.15, 0.34]]);                              // Querstrich
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);                                   // Bein des R
  q.restore();
}

/* Vorschlag 1 „Horizont“: Oberkante des dunklen Rumpfbodens; hinter dem Flügel steigt sie an und läuft mit der Pfeilung der Seitenflosse über den Rumpfrücken */
const LV1 = pchip([[2.0, -1.95], [4.0, -1.62], [7.0, -1.36], [11, -1.22], [17, -1.16], [24, -1.12], [28.5, -0.95], [31.5, -0.45], [33.6, 0.25], [35.0, 1.05], [36.2, 2.15], [37.0, 3.1], [45, 3.2]]);
const LV1W = x => 0.09 + 0.46 * sstep(19, 35.5, x);                 // Breite des hellblauen Bands darüber
/* Vorschlag 3 „Vier Streifen“: vier schräge Ringe um den Heckrumpf, parallel zur Vorderkante der Seitenflosse (x = c + k y) */
const LV3 = { k: 0.822, c1: 33.9, w: 0.62, g: 0.36, col: ['#5aa9ff', '#0868e2', '#0a3f9f', '#081446'] };

const LIVS = [
  { id: 'std', name: 'So far', base: LIV.white, ring: '#aeb6be', plate: '#e9ecef', plateL: '#7b8591',
    title: { x: 5.82, yB: 1.01, capH: 0.62, c1: LIV.navy, c2: LIV.sky },
    fin: { base: LIV.tail, mono: '#ffffff' },
    mats: { radom: 0xeff0f1, fairing: 0xe3e6e9, mlg: 0xe3e6e9, shark: 0xf4f5f6, apu: 0xe6e8ea, nac: null }, logo: null },
  { id: 'horizont', name: 'Horizon', base: LIV.white, ring: '#aeb6be', plate: '#16224a', plateL: '#3a4873',
    skin: h => { h.band(x => LV1(x) - 0.06, x => LV1(x) + LV1W(x), LIV.sky, 2, LEN); h.below(LV1, '#0b1a47', 2, LEN); },
    title: { x: 5.82, yB: 1.01, capH: 0.62, c1: LIV.navy, c2: LIV.sky },
    fin: { base: '#0b1a47', mono: '#ffffff' },
    mats: { radom: 0xeff0f1, fairing: 0x0b1a47, mlg: 0x0b1a47, shark: 0x0b1a47, apu: 0x0b1a47, nac: 0x0b1a47 }, logo: '#ffffff' },
  { id: 'nachtflug', name: 'Night flight', base: '#0c1c50', ring: '#2b3b68', plate: '#14214b', plateL: '#3a4873',
    title: { x: 6.12, yB: -0.42, capH: 0.78, c1: '#ffffff', c2: '#4d9dff' },
    fin: { base: '#0c1c50', mono: '#ffffff', paint: f => { const g = f.q.createLinearGradient(0, f.Y(2.2), 0, f.Y(8.0)); g.addColorStop(0, '#0c1c50'); g.addColorStop(0.5, '#0a4fc0'); g.addColorStop(1, '#2f8cff'); f.q.fillStyle = g; f.q.fillRect(0, 0, f.N, f.N); } },
    mats: { radom: 0x0c1c50, fairing: 0x0c1c50, mlg: 0x0c1c50, shark: 0x0868e2, apu: 0x0c1c50, nac: 0x0868e2 }, logo: '#ffffff' },
  { id: 'streifen', name: 'Four stripes', base: LIV.white, ring: '#aeb6be', plate: '#e9ecef', plateL: '#7b8591',
    skin: h => { LV3.col.forEach((c, i) => { const b = LV3.c1 - (3 - i) * (LV3.w + LV3.g); h.slant(b - LV3.w, b, LV3.k, c); }); },
    title: { x: 5.82, yB: 1.01, capH: 0.62, c1: LIV.navy, c2: LIV.sky },
    fin: { base: '#081446', mono: '#ffffff' },
    mats: { radom: 0xeff0f1, fairing: 0xe3e6e9, mlg: 0xe3e6e9, shark: 0x081446, apu: 0xe6e8ea, nac: null }, logo: '#081446' }
];
let LIVI = 1;       // gewählte Lackierung: Horizont (Entscheid des Nutzers vom 2026-12-14)
/* Werkstoffe (Radom, Verkleidung, Fahrwerksklappen, Sharklets, APU-Klappe, Gondeln) in die Farben der Lackierung bringen */
function livMats(L) {
  const M = L.mats, set = (m, hex) => { if (m) m.color.copy(lin(hex)); };
  set(LIVM.radom, M.radom); set(LIVM.fairing, M.fairing); set(LIVM.mlg, M.mlg); set(LIVM.shark, M.shark); set(LIVM.apu, M.apu);
  /* Gondeln: auch die Schnittfarben der Rückseiten mitfärben, sonst blitzen sie aus der Ferne hell durch die dünne Haut */
  LIVM.nac.forEach(n => {
    const u = n.m.userData.u;
    if (M.nac == null) { n.m.color.copy(n.c0); u.uCutA.value.copy(n.a0); u.uCutB.value.copy(n.b0); }
    else { const cc = new T.Color(M.nac); n.m.color.copy(lin(M.nac)); u.uCutA.value.copy(cc).lerp(new T.Color(0x0b1118), 0.3); u.uCutB.value.copy(cc).lerp(new T.Color(0xffffff), 0.1); }
  });
}
function setLivery(i) {
  const L = LIVS[i]; if (!L) return;
  LIVI = i; LIVP.skin(L); LIVP.title(L); LIVP.fin(L); LIVP.logo(L); livMats(L);
  document.querySelectorAll('#livSeg button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.l === i)));
  shadowDirty = true; dirty = true;
}
/* ====================== RUMPFHAUT: LACK UND AUSSCHNITTE ====================== */
const ANIM = { slats: [], flaps: [], tabs: [], ail: [], spoil: [], elev: [], rud: [], ths: [], gearM: [], gearN: null, mDoors: [], nDoorsF: [], doors: [], cargo: [], radome: null, rat: null, apuFlap: null, steer: null, wheels: [] };
/* Lackierungen (Farben, Schriftzug, Formen): siehe 01c-livery.js */
const FONT_D = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
/* Türen: Mitte x, Breite, Unter- und Oberkante des Türblatts in der Haut. Die Stationen stehen in den Airbus-Unterlagen
   (Aircraft Characteristics A321, Kapitel 2-7-0, A321neo mit vier Türpaaren): 5,02 m, 13,84 m, 24,79 m und 36,58 m ab der Nase.
   1 und 4 sind Einstiegstüren (lichte Öffnung 0,81 × 1,85 m, das Blatt greift ringsum über den Rahmen), 2 und 3 die schmaleren
   Notausgangstüren (lichte Öffnung 0,76 m breit); unter ihnen sitzt aussen das Fach der Notrutsche (SLIDEBOX) */
const DOORS = [{ n: 1, x: 5.02, w: 0.98, y0: FLOOR + 0.05, y1: FLOOR + 2.055 }, { n: 2, x: 13.84, w: 0.90, y0: FLOOR + 0.05, y1: FLOOR + 1.99 }, { n: 3, x: 24.79, w: 0.90, y0: FLOOR + 0.05, y1: FLOOR + 1.99 }, { n: 4, x: 36.58, w: 0.98, y0: FLOOR + 0.05, y1: FLOOR + 2.055 }];
const SLIDEBOX = { w: 0.92, y0: FLOOR - 0.51, y1: FLOOR - 0.07 };
const CARGO = [{ x0: 7.25, x1: 9.07, y0: CFLOOR, y1: CFLOOR + 1.24, nm: 'Forward cargo door' }, { x0: 28.71, x1: 30.53, y0: CFLOOR, y1: CFLOOR + 1.24, nm: 'Aft cargo door' }, { x0: 32.75, x1: 33.65, y0: -1.50, y1: -0.68, nm: 'Bulk cargo door' }];
/* Kabinenfenster, in der Seitenansicht der Airbus-Unterlagen (Aircraft Characteristics A321, Bild 2-2-0, A321neo) ausgemessen:
   Gruppen im Spantraster von 533 mm, hinter Tür 2 neu angesetzt, über dem Flügel zwei einzelne Fenster mit grösserem Abstand,
   hinter Tür 3 erst nach vier Spanten ohne Fenster; 45 Fenster je Seite. FRX = Spantstationen, mittig zwischen den Fenstern */
const WIN = { y0: 0.46, y1: 0.79, w: 0.23 }, WINX = [], FPITCH = 0.5334;
[[6.20, 13], [14.72, 7], [18.73, 1], [19.52, 1], [20.17, 8], [27.14, 15]].forEach(g => { for (let k = 0; k < g[1]; k++) WINX.push(g[0] + k * FPITCH); });
const FRX = (function () {
  const R = [];
  for (let x = WINX[0] - FPITCH / 2; x > 1.5; x -= FPITCH) R.push(x);
  for (let i = 0; i < WINX.length - 1; i++) {
    const a = WINX[i], b = WINX[i + 1];
    if (Math.round((b - a) / FPITCH) <= 1) { R.push((a + b) / 2); continue; }
    const u = a + FPITCH / 2, v = b - FPITCH / 2, m = Math.max(1, Math.round((v - u) / FPITCH)); for (let k = 0; k <= m; k++) R.push(lerp(u, v, k / m));
  }
  for (let x = WINX[WINX.length - 1] + FPITCH / 2; x < 41.4; x += FPITCH) R.push(x);
  return R.sort((p, q) => p - q);
})();
/* Cockpitfenster der linken Seite, an einem Foto eines A321neo vermessen (Kamera eingemessen an Bugrad, Tür 1, Kabinenfenstern und
   Radom, siehe fit/wz; die Frontscheibe über die Spiegelsymmetrie beider Scheiben). Angegeben ist der Aussenrand der dunklen Dichtung:
   {x, z} auf der Oberseite (Frontscheibe, sie liegt in der Scheibenebene), {x, y} auf der Rumpfseite.
   Frontscheibe: Viereck neben dem Mittelpfosten. Schiebefenster: Trapez mit nach hinten fallender Unterkante und senkrechter Hinterkante.
   Hinteres Fenster: Fünfeck mit schräg geschnittener oberer hinterer Ecke. Zwischen den Scheiben stehen Pfosten von 10 bis 14 cm.
   r = Eckenradius des Glases, ro = Eckenradien aussen, CWF = Breite der Dichtung (alle Abstände d unten zählen ab dem Glasrand),
   CWM = Breite der schwarz lackierten Maske um die Scheiben (wie am Airbus-Hausanstrich; die Pfosten liegen in der Maske) */
const CWF = 0.025, CWM = 0.06, cwDef = (r, ro, p) => { p.r = r; p.ro = ro; return p; };
const CWIN = [
  cwDef(0.05, [0, 0, 0, 0], [{ x: 1.45, z: 0.05 }, { x: 1.948, z: 0.86 }, { x: 2.333, z: 0.731 }, { x: 1.90, z: 0.054 }]),
  Object.assign(cwDef(0.05, [0, 0, 0, 0], [{ x: 1.99, y: 0.52 }, { x: 2.68, y: 0.37 }, { x: 2.68, y: 0.96 }, { x: 2.36, y: 0.94 }]), { ri: [0.05, 0.04, 0.05, 0.07] }),
  Object.assign(cwDef(0.05, [0, 0.10, 0.09, 0.09, 0], [{ x: 2.83, y: 0.38 }, { x: 3.30, y: 0.37 }, { x: 3.245, y: 0.74 }, { x: 3.06, y: 0.95 }, { x: 2.79, y: 0.95 }]), { ri: [0.035, 0.06, 0.015, 0.015, 0.045] })
];
const CW2T = 4;                                                           // obere vordere Ecke des hinteren Fensters
/* Pfosten zwischen den Scheiben: [Fenster A, Ecke unten, Ecke oben, Fenster B, Ecke unten, Ecke oben] */
const CWPOST = [[0, 1, 2, 1, 0, 3], [1, 1, 2, 2, 0, CW2T]];
const cwN = (W, n) => W.length > 8 ? Math.max(2, Math.round(n / 5)) : n;     // Punkte je Kante
const cwPt = (p, side) => p.z != null ? V(p.x, yOfZ(p.x, p.z, true), p.z * side) : V(p.x, p.y, halfW(p.x, p.y) * side);
/* Station x, an der die Haut durch den Punkt (y, z) läuft (die Nase wird nach hinten breiter) */
const xOfYZ = (y, z) => { let a = 0.3, b = 6.0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (halfW(m, y) >= Math.abs(z)) b = m; else a = m; } return b; };
/* Kante als Punktfolge auf der Haut: zwischen zwei Seitenpunkten in der Seitenansicht gerade, zwischen zwei Punkten der Oberseite
   in der Draufsicht, sonst in der Frontansicht gerade. Zu den Ecken hin dichter, damit sie sich sauber runden lassen */
function cwEdge(a, b, side, n) {
  const A = cwPt(a, side), B = cwPt(b, side), R = [];
  for (let k = 0; k < n; k++) {
    const f = (1 - Math.cos(PI * k / n)) / 2;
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
/* Fensterumriss, in der Fensterebene um d über den Glasrand hinaus versetzt (Gehrung an den Ecken); n Punkte je Kante.
   Ecken gerundet mit dem Glasradius W.r oder, mit outer, mit den Radien des dunklen Rands W.ro */
function cwRing(W, side, d, n, outer) {
  n = cwN(W, n); d -= CWF;
  const { c0, nr } = cwPlane(W, side), P0 = cwPt(W[0], side), P1 = cwPt(W[1], side);
  const u = P1.clone().sub(P0); u.addScaledVector(nr, -u.dot(nr)).normalize(); const v = nr.clone().cross(u);
  const D = []; W.forEach((a, i) => D.push(...cwEdge(a, W[(i + 1) % W.length], side, n)));
  const Q0 = D.map(p => { const r = p.clone().sub(c0); return [r.dot(u), r.dot(v), r.dot(nr)]; }), N = Q0.length, Q = Q0.map(q => q.slice());
  if (W.r) for (let c = 0; c < N; c += n) {
    const rc = outer ? (W.ro ? W.ro[c / n] : 0) : (W.ri ? W.ri[c / n] : W.r); if (!rc) continue;
    const P = Q0[c], a = Q0[(c - n + N) % N], b = Q0[(c + n) % N], l1 = Math.hypot(P[0] - a[0], P[1] - a[1]), l2 = Math.hypot(b[0] - P[0], b[1] - P[1]), rr = Math.min(rc * 1.6, l1 * 0.4, l2 * 0.4);
    const A = [P[0] - (P[0] - a[0]) / l1 * rr, P[1] - (P[1] - a[1]) / l1 * rr], B = [P[0] + (b[0] - P[0]) / l2 * rr, P[1] + (b[1] - P[1]) / l2 * rr];
    for (let k = -(n - 1); k < n; k++) {
      const i = (c + k + N) % N, q = Q0[i], sd = Math.hypot(q[0] - P[0], q[1] - P[1]); if (sd >= rr) continue;
      const t = k < 0 ? 0.5 - 0.5 * sd / rr : 0.5 + 0.5 * sd / rr, w0 = (1 - t) * (1 - t), w1 = 2 * t * (1 - t), w2 = t * t;
      Q[i][0] = w0 * A[0] + w1 * P[0] + w2 * B[0]; Q[i][1] = w0 * A[1] + w1 * P[1] + w2 * B[1];
    }
  }
  let a2 = 0; Q.forEach((q, i) => { const r = Q[(i + 1) % N]; a2 += q[0] * r[1] - r[0] * q[1]; }); const sg = a2 > 0 ? 1 : -1;
  return Q.map((q, i) => {
    const a = Q[(i + N - 1) % N], b = Q[(i + 1) % N], l1 = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1e-9, l2 = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1e-9;
    const n1 = [sg * (q[1] - a[1]) / l1, -sg * (q[0] - a[0]) / l1], n2 = [sg * (b[1] - q[1]) / l2, -sg * (b[0] - q[0]) / l2];
    const m = [n1[0] + n2[0], n1[1] + n2[1]], lm = Math.hypot(m[0], m[1]) || 1e-9, k = d / Math.max(0.25, (m[0] * n1[0] + m[1] * n1[1]) / lm);
    return c0.clone().addScaledVector(u, q[0] + m[0] / lm * k).addScaledVector(v, q[1] + m[1] / lm * k).addScaledVector(nr, q[2]);
  });
}
/* Schwarze Maske um die Cockpitscheiben wie am Airbus-Hausanstrich: Umriss der linken Seite als (x, t), t = PI / 2 ist die Mittellinie.
   Durchgehendes Band wie im Airbus-Bild: Hülle der Seitenfenster und des äusseren Teils der Frontscheibe (nicht über das Dach), mit beiden Frontscheiben vereinigt, um 7 cm versetzt, Ecken gerundet (fit/maskband2.py); die Scheiben selbst sind am Foto eines echten A321neo vermessen und liegen darin. */
const MASK_XT = [[1.4448,1.51177], [1.4439,1.5305], [1.4454,1.5708], [1.9078,1.5708], [1.9135,1.55848], [1.9202,1.5474], [1.9386,1.52218], [1.9542,1.50921], [1.9704,1.49241], [2.0543,1.3956], [2.0737,1.3777], [2.0928,1.35718], [2.2057,1.22541], [2.2944,1.11948], [2.3232,1.08174], [2.3338,1.06514], [2.3629,1.01472], [2.3827,0.98752], [2.3965,0.97187], [2.4116,0.95683], [2.4401,0.9328], [2.4653,0.91495], [2.4927,0.89835], [2.522,0.88311], [2.5609,0.86612], [2.635,0.83891], [2.7142,0.8057], [2.7554,0.79062], [2.7897,0.78024], [2.869,0.75976], [2.9039,0.75006], [3.0079,0.71983], [3.0418,0.70896], [3.0667,0.69914], [3.0797,0.69253], [3.0988,0.67912], [3.1156,0.66488], [3.1823,0.59942], [3.2502,0.5345], [3.2596,0.52412], [3.2677,0.51361], [3.2776,0.49694], [3.2846,0.47976], [3.2929,0.45045], [3.3117,0.37366], [3.3167,0.34414], [3.3163,0.31745], [3.314,0.30726], [3.3099,0.2998], [3.3062,0.29534], [3.2958,0.2873], [3.2862,0.28325], [3.2756,0.28037], [3.2627,0.27833], [3.246,0.27741], [3.2213,0.27823], [3.2028,0.27952], [3.175,0.28292], [3.1473,0.28734], [3.0465,0.30617], [2.9374,0.32842], [2.8747,0.34305], [2.7964,0.36523], [2.761,0.37419], [2.7248,0.38162], [2.6421,0.39552], [2.6065,0.40393], [2.5809,0.41162], [2.5556,0.42011], [2.4482,0.45921], [2.3504,0.49683], [2.2623,0.53271], [2.1915,0.5633], [2.1379,0.58838], [2.0864,0.61504], [2.0651,0.62711], [2.045,0.63969], [2.0323,0.64864], [2.0207,0.65798], [2.0104,0.66779], [1.9988,0.68088], [1.9924,0.69138], [1.9859,0.70561], [1.9717,0.74627], [1.9645,0.76356], [1.9558,0.7807], [1.9456,0.79739], [1.9297,0.81905], [1.8891,0.86636], [1.8684,0.89321], [1.7895,1.00866], [1.7201,1.10716], [1.4832,1.43386], [1.4648,1.4614], [1.4553,1.47828], [1.4484,1.49531]];
/* CW_MASK: schwarze Maske wie im Airbus-Rendering (true) oder wie am echten A321neo ohne Maske, weisse Pfosten, schmale dunkle Dichtung (false) */
const CW_MASK = true;
const maskXT = side => MASK_XT.map(p => [p[0], side > 0 ? p[1] : PI - p[1]]);
/* Maskenfelder: je Scheibe das Feld zwischen Dichtung (r1) und Zellengrenze (r2). Die Zelle endet am Maskenrand, in der Pfostenmitte
   oder an der Mittellinie; r2 entsteht aus Strahlen vom Scheibenmittelpunkt durch die Punkte von r1. Gerechnet links, rechts gespiegelt. */
let cwCellMemo = null;
function cwCells(n) {
  if (cwCellMemo && cwCellMemo.n === n) return cwCellMemo.C;
  const xt = q => [q.x, tOfP(q.x, q.y, q.z)], cor = (w, c) => xt(cwPt(CWIN[w][c], 1));
  const R1 = CWIN.map(W => cwRing(W, 1, CWF, n).map(xt)), cen = R1.map(r => [r.reduce((a, p) => a + p[0], 0) / r.length, r.reduce((a, p) => a + p[1], 0) / r.length]);
  const sep = CWIN.map(() => []);
  CWPOST.forEach(p => { const a0 = cor(p[0], p[1]), a1 = cor(p[0], p[2]), b0 = cor(p[3], p[4]), b1 = cor(p[3], p[5]), L = [[(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2], [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2]]; sep[p[0]].push(L); sep[p[3]].push(L); });
  const C = R1.map((r1, w) => {
    const c = cen[w];
    const r2 = r1.map(q => {
      const dx = q[0] - c[0], dy = q[1] - c[1]; let s = 1e9;
      for (let i = 0; i < MASK_XT.length; i++) {
        const a = MASK_XT[i], b = MASK_XT[(i + 1) % MASK_XT.length], ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) continue;
        const u = ((a[0] - c[0]) * ey - (a[1] - c[1]) * ex) / den, v = ((a[0] - c[0]) * dy - (a[1] - c[1]) * dx) / den; if (u > 1e-6 && v >= -1e-9 && v <= 1 + 1e-9 && u < s) s = u;
      }
      sep[w].forEach(L => { const ex = L[1][0] - L[0][0], ey = L[1][1] - L[0][1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) return; const u = ((L[0][0] - c[0]) * ey - (L[0][1] - c[1]) * ex) / den; if (u > 1e-6 && u < s) s = u; });
      s = Math.max(1, s > 1e8 ? 1 : s); return [c[0] + dx * s, c[1] + dy * s];
    });
    return { r1, r2 };
  });
  cwCellMemo = { n, C }; return C;
}
/* Radomfuge nach dem Foto: fast senkrechte Ebene x = RS.a + RS.b * y rund 1 m hinter der Spitze; xSeam(t) = Station der Fuge beim Umfangswinkel t */
const RS = { a: 0.965, b: -0.05 }, xSeamMemo = new Map();
const xSeam = t => { let x = xSeamMemo.get(t); if (x == null) { x = 1.0; for (let i = 0; i < 10; i++) x = RS.a + RS.b * fpt(x, t)[1]; xSeamMemo.set(t, x); } return x; };
const NLG_BAY = { x0: 2.95, x1: 5.6, xm: 4.75, hz: 0.42 }, MLG_BAY = { x0: 21.25, x1: 22.7, yTop: -0.95 };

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
  const cwPoly = (W, side, d, outer) => cwRing(W, side, d, 12, outer).map(q => [PX(q.x), PY(tOfP(q.x, q.y, q.z))]);

  /* Hilfen für die Lackierungen, alle in der Seitenansicht und für beide Rumpfseiten: Fläche unter der Linie y = f(x),
     Band zwischen zwei Linien, schräger Ring zwischen x = a + k y und x = b + k y */
  const cx = x => clamp(x, 0.2, LEN);
  const LH = {
    below: (f, col, x0, x1) => SIDES.forEach(side => { const P = stepsBy(x0, x1, 0.1).map(x => xy(x, f(x), side)), yb = side > 0 ? TH + 2 : -2; P.push([PX(x1), yb], [PX(x0), yb]); fill(C, P, col); }),
    band: (f1, f2, col, x0, x1) => SIDES.forEach(side => { const xs = stepsBy(x0, x1, 0.1), P = xs.map(x => xy(x, f2(x), side)); xs.slice().reverse().forEach(x => P.push(xy(x, f1(x), side))); fill(C, P, col); }),
    slant: (a, b, k, col) => SIDES.forEach(side => { const ys = range(-2.2, 2.2, 88), P = ys.map(y => xy(cx(a + k * y), y, side)); ys.slice().reverse().forEach(y => P.push(xy(cx(b + k * y), y, side))); fill(C, P, col); })
  };
  /* Die Haut für die Lackierung L malen: 1 Lack, 2 Blechstösse, 3 Türen, Fenster und Klappen. Die Ausschnitte (A, G) bleiben dabei gleich */
  function draw(L) {
  C.fillStyle = L.base; C.fillRect(0, 0, TW, TH);
  if (L.skin) L.skin(LH);
  /* 2 Blechstösse */
  C.fillStyle = 'rgba(96,108,122,.30)';
  [6.25, 11.114, 14.6, 26.61, 30.88, 34.8, 38.45, 41.3].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  [0.42, 1.02, -0.5, -1.05].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(6.5), PY(q) - K * 0.7, PX(38.4) - PX(6.5), 1.4 * K)));
  /* 3 Türen, Frachttüren, Klappen */
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2, yw = (WIN.y0 + WIN.y1) / 2 - 0.01, xw = d.x + 0.2 * d.w;
      /* grauer Schwellenbügel unter den Einstiegstüren */
      if (d.n === 1 || d.n === 4) fill(C, [[x0 - 0.10, d.y0 + 0.08], [x0 - 0.10, d.y0 - 0.115], [x1 + 0.10, d.y0 - 0.115], [x1 + 0.10, d.y0 + 0.08], [x1 + 0.045, d.y0 + 0.08], [x1 + 0.045, d.y0 - 0.055], [x0 - 0.045, d.y0 - 0.055], [x0 - 0.045, d.y0 + 0.08]].map(q => xy(q[0], q[1], side)), '#8d969e');
      stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.10, side), '#737d89', 3.5);
      /* rundes Türfenster auf Höhe der Kabinenfenster, hinter der Türmitte; Griffmulde in der Mitte; Regenrinne über der Tür */
      fill(C, rr(xw - 0.092, xw + 0.092, yw - 0.092, yw + 0.092, 0.09, side), '#b9c0c7'); fill(C, rr(xw - 0.072, xw + 0.072, yw - 0.072, yw + 0.072, 0.07, side), '#16202b');
      fill(C, rr(d.x - 0.115, d.x + 0.005, yw - 0.16, yw + 0.01, 0.02, side), '#69747f');
      stroke(C, rr(x0 - 0.22, x1 + 0.22, d.y1 + 0.06, d.y1 + 0.075, 0.005, side), '#8f99a3', 2);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.09, side), '#000');
      /* Fach der Notrutsche unter den Notausgangstüren 2 und 3: Deckel mit Fuge, bündig in der Haut */
      if (d.n === 2 || d.n === 3) stroke(C, rr(d.x - SLIDEBOX.w / 2, d.x + SLIDEBOX.w / 2, SLIDEBOX.y0, SLIDEBOX.y1, 0.11, side), '#737d89', 3);
    });
    WINX.forEach(xx => {
      fill(C, rr(xx - WIN.w / 2 - 0.022, xx + WIN.w / 2 + 0.022, WIN.y0 - 0.022, WIN.y1 + 0.022, 0.09, side), L.ring);
      const h = rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.075, side); fill(A, h, '#000'); fill(G, h, '#fff');
    });
    /* Cockpitfenster: schwarze Maske um die Scheiben, darin die Ausschnitte */
    if (CW_MASK) fill(C, maskXT(side).map(q => [PX(q[0]), PY(q[1])]), '#08090a');
    CWIN.forEach(W => { fill(A, cwPoly(W, side, 0.008), '#000'); fill(G, cwPoly(W, side, 0.016), '#fff'); });
  });
  CARGO.forEach(d => { stroke(C, rr(d.x0 - 0.012, d.x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.07, -1), '#7b8591', 3); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.06, -1), '#000'); fill(C, rr(d.x1 + 0.12, d.x1 + 0.34, d.y0 + 0.2, d.y0 + 0.42, 0.02, -1), '#c2c8ce'); stroke(C, rr(d.x1 + 0.12, d.x1 + 0.34, d.y0 + 0.2, d.y0 + 0.42, 0.02, -1), '#7b8591', 2); });
  /* Bugfahrwerksschacht (offen), Hauptfahrwerksschacht (unter der Verkleidung), Wartungsklappen */
  const nb = NLG_BAY;
  under(nb.x0, nb.x1, nb.hz, -nb.hz).forEach(P => fill(A, P, '#000'));
  SIDES.forEach(side => { const P = []; [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach((x, i) => { const a = xy(x, MLG_BAY.yTop, side), b = [PX(x), PY(side > 0 ? -PI / 2 : 3 * PI / 2)]; if (i) P.push(b, a); else P.push(a, b); }); fill(A, P, '#000'); });
  [[2.42, 2.82, 0.16, -0.16], [5.75, 6.45, 0.3, -0.3], [33.3, 33.9, 0.55, 0.1], [35.3, 35.9, -0.1, -0.5], [nb.x0, nb.xm, nb.hz, -nb.hz]].forEach(q => under(q[0], q[1], q[2], q[3]).forEach(P => stroke(C, P, '#8a949e', 2.5)));
  /* Ausschnitt der Trimmflosse am Heck */
  SIDES.forEach(side => { const p = rr(38.25, 42.3, 0.55, 1.36, 0.3, side); fill(C, p, L.plate); stroke(C, p, L.plateL, 2.5); });
  }
  draw(LIVS[LIVI]);
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas), gTex = new T.CanvasTexture(G.canvas); aTex.anisotropy = gTex.anisotropy = 4;
  LIVP.skin = L => { draw(L); tex.needsUpdate = true; };
  return { tex, aTex, gTex };
})();

/* Schriftzug „ATPLReady“ als eigene Folie auf der Haut, schärfer als die Rumpftextur. Die Folie deckt die Rumpfseite zwischen Tür 1 und Tür 2
   (x0..x1, yL..yT); der Schriftzug wird eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt, damit er von der Seite unverzerrt
   erscheint. Je Seite eine Textur: rechts steht er gespiegelt in der Textur und ist so von aussen lesbar. Die Kabinenfenster bleiben frei. */
const TITLE = (function () {
  const x0 = 5.62, x1 = 13.32, yL = -0.80, yT = 1.86, k = LOW ? 170 : 320;       // Pixel je m
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * k); c.height = Math.ceil((yT - yL) * k); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return { q: c.getContext('2d'), t }; };
  const S2 = [mk(), mk()];
  const rrect = (q, x, y, w, h, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); q.fill(); };
  /* d = { x: Anfang links, yB: Grundlinie, capH: Versalhöhe (alle in m), c1, c2: Farben von „ATPL“ und „Ready“ } */
  function draw(L) {
    const d = L.title;
    S2.forEach((s, i) => {
      const q = s.q, W = q.canvas.width, H = q.canvas.height;
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.textBaseline = 'alphabetic';
      let fs = d.capH / 0.70 * k, w1, w2, gap, w;
      for (let n = 0; n < 2; n++) {       // passt der Schriftzug nicht zwischen die Türen, wird er verkleinert
        q.font = '700 ' + fs + 'px ' + FONT_LIV; w1 = q.measureText('ATPL').width;
        q.font = '600 ' + fs + 'px ' + FONT_LIV; w2 = q.measureText('Ready').width; gap = 0.03 * fs; w = w1 + gap + w2;
        const room = (x1 - 0.12 - d.x) * k; if (w > room) fs *= room / w; else break;
      }
      const X = (d.x - x0) * k, Y = (yT - d.yB) * k;
      if (i) q.setTransform(-1, 0, 0, 1, X + w, Y); else q.setTransform(1, 0, 0, 1, X, Y);
      q.font = '700 ' + fs + 'px ' + FONT_LIV; q.fillStyle = d.c1; q.fillText('ATPL', 0, 0);
      q.font = '600 ' + fs + 'px ' + FONT_LIV; q.fillStyle = d.c2; q.fillText('Ready', w1 + gap, 0);
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000';
      WINX.forEach(xx => rrect(q, (xx - WIN.w / 2 - 0.024 - x0) * k, (yT - WIN.y1 - 0.024) * k, (WIN.w + 0.048) * k, (WIN.y1 - WIN.y0 + 0.048) * k, 0.092 * k));
      q.globalCompositeOperation = 'source-over'; s.t.needsUpdate = true;
    });
  }
  draw(LIVS[LIVI]); LIVP.title = draw;
  return { tex: S2.map(s => s.t), x0, x1, yT, yL };
})();

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [12.5, 2.1, 0.5],
  text: 'The fuselage is a semi-monocoque of aluminium alloys: a thin skin carried by frames and stringers. Compared with the A320, the A321 is stretched by 6.94 m, with one plug ahead of the wing (4.27 m) and one behind it (2.67 m). The pressure cabin runs from the forward pressure bulkhead behind the radome to the dome-shaped bulkhead ahead of the tail. In the model, windows, doors and gear bays are real openings; the cabin lining sits inside.',
  facts: [['Length', '44.51 m'], ['Cross-section', '3.95 m wide, 4.14 m high'], ['Cabin width', '3.70 m'], ['Differential pressure', 'max. approx. 0.56 bar (8.06 psi)'], ['Material', 'Aluminium alloys; tail, flaps and fairings of CFRP']],
  parts: ['Outer skin', 'Window panes', 'Cockpit windows', 'Windshield wipers', 'Inner lining', 'Tail cone']
});
(function () {
  /* Nasenfeld von der Radomfuge bis zum Ende des Nasenbereichs: enge Teilung, oben dreifach, damit die ebenen Scheibenfelder und ihre Knicke scharf bleiben.
     Die Normalen kommen aus der Fläche selbst (fnrm3). An der Naht zum übrigen Rumpf liegen die Zwischenpunkte auf dessen Kanten. */
  const NX0 = WS.x0, NXJ = XZ1, TSN = [];
  TS.forEach((t, j) => { TSN.push(t); if (j < TS.length - 1 && Math.sin((t + TS[j + 1]) / 2) > 0) TSN.push(lerp(t, TS[j + 1], 1 / 3), lerp(t, TS[j + 1], 2 / 3)); });
  const nX = (u, t) => u < NX0 ? lerp(xSeam(t), NX0, (u - 0.8) / (NX0 - 0.8)) : u;
  const nP = (u, t) => {
    if (u < NXJ - 1e-9) return fpt(nX(u, t), t);
    let j = 0; while (j < TS.length - 2 && TS[j + 1] < t - 1e-9) j++;
    const f = clamp((t - TS[j]) / (TS[j + 1] - TS[j]), 0, 1), a = fpt(NXJ, TS[j]), b = fpt(NXJ, TS[j + 1]); return [NXJ, lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  };
  const usN = uniq([].concat(range(0.8, NX0, 8), stepsBy(NX0, 2.61, 0.03), stepsBy(2.61, NXJ, 0.05)));
  const gN = gridGeo(usN, TSN, nP, { uv: (u, t) => skinUV(nX(u, t), t), nrm: (u, t) => fnrm3(nX(u, t), t) });
  const xs = uniq([].concat(stepsBy(NXJ, 6.6, 0.11), stepsBy(6.6, 30.4, 0.7), stepsBy(30.4, LEN, 0.3)));
  const g = merge([gN, gridGeo(xs, TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm3 })]);
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xffffff, { metal: 0.1, rough: 0.75, side: T.BackSide, vc: true });
  /* Innenseite: Grundierung; wo sie durch Fensterausschnitte der Verkleidung sichtbar wird, in Verkleidungsfarbe */
  (function () { const P = g.attributes.position, n = P.count, a = new Float32Array(n * 3), cP = lin(0x8f9c74), cC = lin(0x6f7b87), cK = lin(0xe4e2dc);
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), q = x < 3.95 ? (y > FLOOR + 0.3 ? cC : cP) : (x < 38.4 && y > FLOOR + 0.2 ? cK : cP); a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); })();
  [mO, mI].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  const skin = c.add(g, mO, null, 'Outer skin'); c.add(g, mI, null, 'Outer skin, inside with primer', { cast: false, recv: false });
  /* Schattenwurf mit Fensterausschnitten, damit Sonnenlicht durch die Scheiben fällt */
  skin.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: SKIN.aTex, alphaTest: 0.5 });
  /* Schriftzug: links von vorn nach hinten lesbar, rechts von hinten nach vorn (von aussen ebenfalls lesbar) */
  (function () {
    const xs = stepsBy(TITLE.x0, TITLE.x1, 0.08), xm = (TITLE.x0 + TITLE.x1) / 2;
    SIDES.forEach((side, i) => {
      const m = c.m(0xffffff, { map: TITLE.tex[i], metal: 0, rough: 0.8, side: T.FrontSide, env: 0.3 });
      m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
      const ts = range(tOf(xm, TITLE.yL, side), tOf(xm, TITLE.yT, side), 40);
      const g = gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.002), { flip: side < 0, uv: (xx, t) => [(xx - TITLE.x0) / (TITLE.x1 - TITLE.x0), (fpt(xx, t)[1] - TITLE.yL) / (TITLE.yT - TITLE.yL)] });
      c.add(g, m, null, 'ATPLReady lettering', { cast: false });
    });
  })();
  /* Scheiben: von aussen dunkel spiegelnd, von innen fast klar */
  const gg = gridGeo(uniq(stepsBy(4.3, 6.6, 0.12).concat(stepsBy(6.6, 36.4, 0.6))), TS, (xx, t) => fpt(xx, t, -0.012), { uv: skinUV });
  const mG1 = c.m(0x1c2630, { metal: 0.85, rough: 0.06, op: 0.72, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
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
    const m1 = c.m(0x0a141e, { metal: 0.9, rough: 0.05, op: 0.84, side: T.FrontSide }), m2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
    [m1, m2].forEach(m => { m.envMapIntensity = 1.0; });
    c.add(g, m1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(g, m2, null, 'Cockpit windows', { cast: false, recv: false });
  })();
  c.add(gg, mG1, null, 'Windows', { cast: false, recv: false }); c.add(gg, mG2, null, 'Windows', { cast: false, recv: false });
  /* Cockpitfenster als Geometrie, damit sie auch aus der Nähe scharf bleiben: graue Dichtung um jede Scheibe, darum die matte schwarze Maske
     mit den Pfosten und dem Mittelpfosten */
  (function () {
    const S = [], F = [];
    const CL = cwCells(36), row = range(0, 1, 12);
    SIDES.forEach(side => CWIN.forEach((W, wi) => {
      const uv = R => { const r = R.map(q => [q.x, tOfP(q.x, q.y, q.z)]); r.push(r[0]); return r; }, xt = d => uv(cwRing(W, side, d, 36)), r0 = xt(-0.004), r1 = xt(0.014);
      const mir = R => { const r = R.map(q => [q[0], side > 0 ? q[1] : PI - q[1]]); r.push(r[0]); return r; }, m1 = mir(CL[wi].r1), m2 = mir(CL[wi].r2);
      const ring = (a, b, off, rows) => gridGeo(range(0, a.length - 1, a.length - 1), rows, (i, f) => { const k = Math.round(i); return fpt(lerp(a[k][0], b[k][0], f), lerp(a[k][1], b[k][1], f), off); });
      S.push(ring(r0, r1, 0.006, [0, 0.25, 0.5, 0.75, 1])); if (CW_MASK) F.push(ring(m1, m2, 0.004, row));
    }));
    const mM = c.m(0x050607, { metal: 0, rough: 1, env: 0.05 }), mS = c.m(0x2a2f35, { metal: 0.2, rough: 0.6, env: 0.3 });
    if (F.length) c.add(merge(F), mM, null, 'Cockpit windows', { cast: false }); c.add(merge(S), mS, null, 'Cockpit windows', { cast: false });
  })();
  /* Scheibenwischer: je Frontscheibe ein Arm mit Wischblatt. Ruhelage wie beim Original aufrecht neben dem Mittelpfosten, Drehpunkt unter der Scheibe. */
  (function () {
    const WI = [];
    SIDES.forEach(side => {
      const W = CWIN[0], nr = cwPlane(W, side).nr, Wb = cwPt(W[0], side), e = cwPt(W[3], side).sub(Wb).normalize(), o = nr.clone().cross(e); if (o.z * side < 0) o.negate();
      const at = (a, b, h) => Wb.clone().addScaledVector(o, a).addScaledVector(e, b).addScaledVector(nr, h), piv = at(0.105, -0.045, 0.010);
      WI.push(tube([at(0.085, 0.07, 0.008), at(0.085, 0.60, 0.008)], 0.0042, { rs: 6 }));
      WI.push(tube([at(0.085, 0.12, 0.017), at(0.085, 0.55, 0.017)], 0.0058, { rs: 6 }));
      WI.push(tube([piv, at(0.10, 0.10, 0.030), at(0.086, 0.335, 0.026)], 0.0062, { dens: 40, rs: 6 }));
      WI.push(sph(0.016, piv.x, piv.y, piv.z, 1, 1, 1, 12, 8));
    });
    c.add(merge(WI), c.m(0x1e2226, { metal: 0.35, rough: 0.45 }), null, 'Windshield wipers', { cast: false });
  })();
  /* Innenverkleidung: Kabine hell, Cockpit graublau */
  const mL = c.m(0xdcdad3, { metal: 0, rough: 0.85, side: T.BackSide }), mLc = c.m(0x8793a0, { metal: 0, rough: 0.85, side: T.BackSide });
  [mL, mLc].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  c.add(gridGeo(uniq(stepsBy(3.95, 6.6, 0.15).concat(stepsBy(6.6, 30.4, 0.7), stepsBy(30.4, 38.4, 0.35))), TS, (xx, t) => fpt(xx, t, -0.10), { uv: skinUV }), mL, null, 'Cabin lining', { cast: false, recv: false });
  /* Cockpitverkleidung mit eigener, feiner Maske für die Fensterausschnitte (die Rumpfmaske ist hier zu grob und zeigt Treppenkanten) */
  const CKX0 = 1.15, CKX1 = 3.95, ckUV = (xx, t) => [(xx - CKX0) / (CKX1 - CKX0), clamp(t / PI, 0, 1)];
  mLc.alphaMap = (function () {
    const W = LOW ? 768 : 1536, H = LOW ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.fillStyle = '#000';
    SIDES.forEach(side => CWIN.forEach(Wn => { q.beginPath(); cwRing(Wn, side, 0.003, 24).forEach((p, i) => { const u = ckUV(p.x, tOfP(p.x, p.y, p.z)), X = u[0] * W, Y = (1 - u[1]) * H; if (i) q.lineTo(X, Y); else q.moveTo(X, Y); }); q.closePath(); q.fill(); }));
    const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t;
  })();
  c.add(gridGeo(stepsBy(CKX0, CKX1, 0.05), TS, (xx, t) => fpt(xx, t, -0.07), { uv: ckUV }), mLc, null, 'Cockpit lining', { cast: false, recv: true });
  /* Heckabschluss mit Abgasöffnung der APU */
  const e = sec(LEN);
  c.add(gridGeo([1, 0.62], TS, (r, t) => [LEN - (1 - r) * 0.04, e.yc + e.hh * r * Math.sin(t), e.w * r * Math.cos(t)]), c.m(0x6b7077, { metal: 0.8, rough: 0.35 }), null, 'APU exhaust');
})();

c = comp({
  id: 'radom', name: 'Radome', cat: 'Structure', ata: '53-15', color: 0xe6e8ea, clip: true, cast: true, recv: true, anchor: [0.35, 0.3, 0.3],
  text: 'The nose is a radar-transparent cover of glass-fibre reinforced plastic with a honeycomb core. It protects the weather radar antenna and the ILS antennas (localizer and glide slope). For maintenance it swings up on two hinges. Bonded lightning diverter strips lead strikes to the fuselage structure.',
  facts: [['Material', 'GFRP sandwich with honeycomb core'], ['Inside', 'Weather radar, localizer and glide slope antennas'], ['Open', 'Hinges at the top, swings up'], ['Lightning protection', '6 diverter strips']],
  parts: ['Cover', 'Lightning diverter strips', 'Hinges']
});
(function () {
  /* Teilung als Anteil der Länge bis zur schrägen Fuge */
  const xs = [0, 0.0015, 0.006, 0.014, 0.026, 0.042, 0.062, 0.088, 0.12, 0.16, 0.21, 0.27, 0.34, 0.42, 0.51, 0.61, 0.72, 0.84, 0.97, 1.11, 1.25].map(v => v / 1.25);
  const xt = xSeam(PI / 2), p = pivot(c.g, V(xt, FT(xt) - 0.02, 0.3), V(xt, FT(xt) - 0.02, -0.3), 1); ANIM.radome = p;
  const g = gridGeo(xs, TS, (q, t) => fpt(q * xSeam(t), t), { seam: true });
  LIVM.radom = c.m(0xeff0f1, paint({ rough: 0.46, cc: 0.6, ccr: 0.16 })); c.add(g, LIVM.radom, p.inner, 'Cover');
  c.add(g, c.m(0xbfae7c, { metal: 0, rough: 0.8, side: T.BackSide }), p.inner, 'Honeycomb core, inside', { cast: false, recv: false });
  const L = [];
  for (let k = 0; k < 6; k++) { const t = PI / 6 + k * PI / 3, pts = []; range(0.09, 0.965, 10).forEach(q => pts.push(fpt(q * xSeam(t), t, 0.002))); L.push(tube(pts, 0.003, { rs: 4, dens: 8 })); }
  c.add(merge(L), c.m(0xd4d8dc, { metal: 0.5, rough: 0.45 }), p.inner, 'Lightning diverter strips', { cast: false });
})();

/* ---------- Rumpfstruktur ---------- */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53', color: 0x8fa3b5, clip: true, vis: false, anchor: [30.5, 1.8, 0.9],
  text: 'Ring frames spaced 21 inches (533 mm) apart give the fuselage its shape, stringers running lengthwise stiffen the skin against buckling. Cross beams and struts carry the cabin floor with the seat rails. A flat pressure bulkhead closes the cabin at the front, a dome at the rear. Under the wing the keel beam bridges the main gear bay.',
  facts: [['Frame spacing', '533 mm (21 in)'], ['Pressure bulkheads', 'flat at the front, dome at the rear'], ['Keel beam', 'bridges the main gear bay'], ['Seat rails', '4 continuous rails in the floor']],
  parts: ['Frames', 'Stringers', 'Floor cross beams', 'Seat rails', 'Forward pressure bulkhead', 'Aft pressure dome', 'Keel beam']
});
(function () {
  const F = [], S = [], B = [];
  const frame = (xx, d1, ta, tb) => { const K = [[-0.022, 0.012], [0.022, 0.012], [0.022, d1], [-0.022, d1], [-0.022, 0.012]]; return gridGeo([0, 1, 2, 3, 4], range(ta, tb, Math.max(8, Math.round(72 * (tb - ta) / TAU))), (k, t) => fpt(xx + K[k][0], t, -K[k][1])); };
  /* Im Cockpit laufen Spanten und Stringer nicht durch die Fensteröffnungen: Fensterumrisse in (x, t), Punkt-in-Vieleck */
  const cwTX = [].concat(...SIDES.map(side => CWIN.map(W => cwRing(W, side, CWF + 0.03, 14, true).map(q => [q.x, tOfP(q.x, q.y, q.z)]))));
  const inCW = (x, t) => cwTX.some(P => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > t) !== (P[j][1] > t) && x < (P[j][0] - P[i][0]) * (t - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; });
  const arcs = (xx, d1, ta, tb) => {
    const D = DOORS.filter(d => Math.abs(xx - d.x) < d.w / 2 + 0.035), cw = xx <= 3.7; if (!cw && !D.length) return [frame(xx, d1, ta, tb)];
    const blocked = t => (cw && inCW(xx, t)) || D.some(d => { const y = fpt(xx, t)[1]; return y > d.y0 - 0.06 && y < d.y1 + 0.06; });
    const n = 360, R = []; let a = null; for (let i = 0; i <= n; i++) { const t = ta + (tb - ta) * i / n, free = !blocked(t); if (free && a == null) a = t; if (a != null && (!free || i === n)) { const b = free ? t : ta + (tb - ta) * (i - 1) / n; if (b - a > 0.08) R.push(frame(xx, d1, a, b)); a = null; } } return R; };
  FRX.forEach(xx => {                                               // Spanten mittig zwischen den Kabinenfenstern
    const bay = xx > MLG_BAY.x0 - 0.3 && xx < MLG_BAY.x1 + 0.3, nb = xx > NLG_BAY.x0 && xx < NLG_BAY.x1, d1 = xx < 3 || xx > 39 ? 0.07 : 0.095;
    if (bay) { const tl = tOf(xx, MLG_BAY.yTop, 1); F.push(frame(xx, d1, tl, PI - tl)); }
    else if (nb) { const tl = tOfZ(xx, NLG_BAY.hz + 0.03, false); F.push(...arcs(xx, d1, tl, 3 * PI / 2 - (tl + PI / 2))); }
    else F.push(...arcs(xx, d1, -PI / 2, 3 * PI / 2));
    if (xx > 4.2 && xx < 38.3) {
      const w = halfW(xx, FLOOR - 0.1, 0.1); if (w > 0.3) B.push(box(0.045, 0.15, 2 * w, xx, FLOOR - 0.1, 0));
      if (((xx > 6.9 && xx < 14.8) || (xx > 23.6 && xx < 34.3)) && halfW(xx, CFLOOR - 0.06, 0.1) > 0.3) { B.push(box(0.045, 0.08, 2 * halfW(xx, CFLOOR - 0.06, 0.1), xx, CFLOOR - 0.06, 0)); SIDES.forEach(s => B.push(rod([xx, FLOOR - 0.17, 1.42 * s], [xx, CFLOOR + 0.55, halfW(xx, CFLOOR + 0.55, 0.11) * s], 0.016, 5))); }
    }
  });
  for (let k = 0; k < 34; k++) {
    const t = -PI / 2 + TAU * (k + 0.5) / 34, pts = [];
    let x0 = 1.6; for (let xx = 1.6; xx < 3.7; xx += 0.05) if (inCW(xx, t)) x0 = xx + 0.1;
    for (let xx = x0; xx <= 41.2; xx += 0.9) pts.push(fpt(xx, t, -0.03));
    S.push(tube(pts, 0.012, { rs: 4, dens: 1.2 }));
  }
  [-1.45, -0.55, 0.55, 1.45].forEach(z => B.push(box(34.0, 0.03, 0.05, 21.3, FLOOR - 0.016, z)));
  B.push(box(3.2, 0.42, 0.42, 22.0, -1.86, 0));
  const m = c.m(0x8fa3b5, { metal: 0.55, rough: 0.45 });
  c.add(merge(F), m, null, 'Frames'); c.add(merge(S), m, null, 'Stringers'); c.add(merge(B), c.m(0x7c90a3, { metal: 0.5, rough: 0.5 }), null, 'Cross beams, seat rails, keel beam');
  const mB = c.m(0x9fb1c1, { metal: 0.4, rough: 0.5 }), yB = -0.5, xB = RS.a + RS.b * yB + 0.03;
  c.add(gridGeo(range(0, 1, 6), TS, (r, t) => { const xx = xSeam(t) + 0.03, p = fpt(xx, t, -0.015); return [lerp(xB, xx, r), lerp(yB, p[1], r), p[2] * r]; }), mB, null, 'Forward pressure bulkhead');
  const xb = 38.4, sb = sec(xb);
  c.add(gridGeo(range(0, 1, 10), TS, (r, t) => { const p = fpt(xb, t, -0.02); return [xb + 0.6 * (1 - r * r), lerp(sb.yc, p[1], r), p[2] * r]; }), mB, null, 'Aft pressure dome');
})();

/* ====================== RUMPF-FLÜGEL-VERKLEIDUNG ====================== */
const BF = { x0: 14.2, x1: 27.7, y0: -1.25 };
function bfSec(x) { const k = sstep(BF.x0, 18.2, x) * (1 - sstep(23.0, BF.x1, x)); return { k, hw: lerp(1.45, 2.34, k), hb: lerp(0.73, 1.13, k), ht: lerp(0.3, 0.62, k), n: lerp(2, 3.2, k) }; }
/* Punkt auf der Verkleidung: t wie am Rumpf (0 links, -PI/2 unten) */
function bfPt(x, t, off) {
  const s = bfSec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? 2 : s.n, h = st >= 0 ? s.ht : s.hb, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = BF.y0 + h * b, z = s.hw * a;
  if (off) { const nz = spow(a, n - 1) / s.hw, ny = spow(b, n - 1) / h, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const bfT = (x, z) => { const s = bfSec(x); return -Math.acos(Math.pow(clamp(z / s.hw, 0, 1), s.n / 2)); };   // Unterseite links, z > 0
const MDOOR = { z0: 0.60, z1: 2.0 };
c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53-95', color: 0xdfe2e5, cast: true, recv: true, label: false, anchor: [17.2, -2.3, 1.9],
  text: 'The composite fairing smooths the junction between fuselage and wing. It carries no loads. At the front it houses the two air conditioning packs with their ram air ducts, in the middle the centre wing box and at the rear the main gear bay with the hydraulic equipment. The ram air inlets sit low at the front, the outlets behind them.',
  facts: [['Material', 'GFRP and CFRP sandwich panels'], ['Length', 'approx. 13 m'], ['Inside', 'Air conditioning packs, hydraulic reservoirs, gear bay'], ['Load-carrying', 'no, fairing only']],
  parts: ['Fairing panels', 'Ram air inlets', 'Ram air outlets', 'Gear bay']
});
(function () {
  const tA = bfT(22, MDOOR.z0), tB = bfT(22, MDOOR.z1);
  const xs = uniq(stepsBy(BF.x0, BF.x1, 0.3).concat([MLG_BAY.x0, MLG_BAY.x1, 21.8, 22.15])), ts = uniq(range(-PI / 2, 3 * PI / 2, 80).concat([tA, tB, 0, 0.25, PI, PI - 0.25, PI - tA, PI - tB]));
  const inHole = (x0, x1, t0, t1) => { const xm = (x0 + x1) / 2, tm = (t0 + t1) / 2; return (xm > MLG_BAY.x0 && xm < MLG_BAY.x1 && ((tm > tA && tm < tB) || (tm > PI - tB && tm < PI - tA))) || (xm > 21.8 && xm < 22.15 && ((tm > tB && tm < 0.25) || (tm > PI - 0.25 && tm < PI - tB))); };
  const mP = c.m(0xe3e6e9, paint({ rough: 0.45 })); LIVM.fairing = mP;
  c.add(gridGeo(xs, ts, (xx, t) => bfPt(xx, t), { skip: inHole }), mP, null, 'Fairing panels');
  /* Schacht: dunkle Auskleidung mit Stirnwänden */
  const mD = c.m(0x30363d, { metal: 0.3, rough: 0.7 }), L = [gridGeo([MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05], range(-PI / 2, 3 * PI / 2, 60), (xx, t) => bfPt(xx, t, -0.035))];
  [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach(xx => L.push(gridGeo([0, 1], range(-PI / 2, 3 * PI / 2, 60), (r, t) => { const p = bfPt(xx, t, -0.035); return [xx, lerp(-1.5, p[1], r), p[2] * r]; })));
  c.add(merge(L), mD, null, 'Gear bay', { cast: false, recv: false });
  /* Stauluft-Einlässe (vorn unten) und Auslässe der Klimaaggregate */
  const patch = (x0, x1, z0, z1) => gridGeo(stepsBy(x0, x1, 0.2), [z0, z1], (xx, z) => { const p = bfPt(xx, bfT(xx, Math.abs(z)), 0.004); return [p[0], p[1], z]; });
  const P = []; SIDES.forEach(s => { P.push(patch(15.4, 16.1, 0.45 * s, 0.85 * s), patch(17.3, 17.8, 0.5 * s, 0.95 * s)); });
  c.add(merge(P), c.m(0x1c2126, { metal: 0.4, rough: 0.6 }), null, 'Ram air inlets and outlets', { cast: false });
})();

/* ====================== TÜREN ====================== */
c = comp({
  id: 'tueren', name: 'Doors', cat: 'Structure', ata: '52', color: 0xb8c4cf, clip: true, cast: true, recv: true, label: false, anchor: [5.0, 1.6, 2.0],
  text: 'Four doors on each side: passenger doors 1 and 4 and the smaller emergency exit doors 2 and 3. All are plug doors that cabin pressure presses into the frame. To open, they lift and swing forward parallel to the fuselage on a support arm. Doors 1 and 4 carry their escape slide in the door, doors 2 and 3 in a compartment in the fuselage just below the sill. Low on the right are the cargo doors, which open outwards and up, and the small door to the bulk cargo hold; the yellow hydraulic system moves them. With the «Cabin Flex» cabin, door 2 is deleted and there are overwing exits instead.',
  facts: [['Passenger doors 1 and 4', '0.81 × 1.85 m (type C)'], ['Emergency exit doors 2 and 3', '0.76 × 1.52 m'], ['Cargo doors', '1.82 × 1.24 m, right'], ['Bulk door', 'approx. 0.9 × 0.8 m'], ['Escape slides', 'in doors 1 and 4, below doors 2 and 3']],
  parts: ['Doors 1 to 4 left', 'Doors 1 to 4 right', 'Forward cargo door', 'Aft cargo door', 'Bulk cargo door', 'Escape slides']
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
    const nm = (d.n === 1 || d.n === 4 ? 'Passenger door ' : 'Emergency exit door ') + d.n + (side > 0 ? ' left' : ' right'), L = leaf(x0, x1, d.y0 - 0.006, d.y1 + 0.006, side, 0.11);
    c.add(L.outer, mO, grp, nm); c.add(L.inner, mI, grp, nm, { cast: false });
    const zi = halfW(d.x, d.y0 + 0.35, 0.24) * side;
    /* Notrutsche: in den Einstiegstüren im Türblatt, bei den Notausgangstüren 2 und 3 fest im Fach unter der Schwelle */
    if (d.n === 1 || d.n === 4) c.add(rbox(d.w * 0.82, 0.5, 0.2, 0.05, d.x, d.y0 + 0.33, zi), mS, grp, 'Escape slide in ' + nm, { cast: false });
    else { const ym = (SLIDEBOX.y0 + SLIDEBOX.y1) / 2; c.add(rbox(SLIDEBOX.w * 0.86, 0.34, 0.2, 0.05, d.x, ym, halfW(d.x, ym, 0.16) * side), mS, null, 'Escape slide below ' + nm, { cast: false }); }
    const h = fv3(x0 + 0.06, tOf(x0, d.y0 + 0.95, side), -0.14);
    c.add(merge([box(0.5, 0.12, 0.05, x0 - 0.16, h.y, h.z), box(0.3, 0.05, 0.03, d.x, d.y0 + 1.0, halfW(d.x, d.y0 + 1.0, 0.13) * side)]), mA, grp, 'support arm and handle, ' + nm, { cast: false });
    ANIM.doors.push({ g: grp, side, w: d.w });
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
const SB = 1.98, KINK = 6.3, TIP = 16.6;
const W = {
  le: s => 17.10 + Math.max(0, s - SB) * 0.5095,
  te: s => s <= SB ? 23.17 : s <= KINK ? 23.17 + (s - SB) * 0.0208 : 23.26 + (s - KINK) * 0.29163,
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.152 : s <= KINK ? lerp(0.152, 0.118, (s - SB) / (KINK - SB)) : lerp(0.118, 0.108, (s - KINK) / 10.75),
  /* V-Stellung am Boden nach den Airbus-Bodenabständen (Aircraft Characteristics A321, 2-3-0): Sharklet-Unterkante rund 4,1 m,
     Sharklet-Spitze rund 6,7 m über dem Boden; das ergibt 5,7° */
  yr: s => -1.32 + 0.0994 * s,
  tw: s => s <= SB ? 0.058 : lerp(0.058, -0.012, (s - SB) / (TIP - SB)),   // Einstellwinkel an der Wurzel, Schränkung nach aussen
  cam: 0.018,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
const FLAP_S = [[SB + 0.03, 6.27], [6.33, 12.67]], AIL_S = [12.75, 15.85];
const SLAT_S = [[2.3, 5.35], [6.2, 8.7], [8.7, 11.2], [11.2, 13.7], [13.7, 16.2]];
const SPOIL_S = [[2.45, 4.6], [6.62, 8.08], [8.11, 9.57], [9.6, 11.06], [11.09, 12.58]];
const CF = s => s <= KINK ? 1.25 : lerp(1.25, 0.80, (s - KINK) / (12.67 - KINK));   // Klappentiefe in m
const fFlap = s => 1 - CF(s) / W.ch(s), fTab = s => 1 - 0.3 * CF(s) / W.ch(s), fAil = 0.765;
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inFlap = s => FLAP_S.some(r => s > r[0] && s < r[1]);
/* Sharklet: Station u = 0..1 entlang der hochgebogenen Spannweite; 2,43 m hoch über der Flügeloberseite an der Spitze,
   von der Sehnenebene dort gerechnet 2,55 m (Spitze 6,7 m über dem Boden) */
const SK = (function () {
  const N = 48, cant = PI / 2 - 0.17, pts = [[0, 0]], ph = [0]; let z = 0, y = 0;
  for (let i = 1; i <= N; i++) { const p = cant * sstep(0, 0.46, (i - 0.5) / N); z += Math.cos(p) / N; y += Math.sin(p) / N; pts.push([z, y]); ph.push(cant * sstep(0, 0.46, i / N)); }
  const k = 2.55 / y; return { N, ph, pts: pts.map(q => [q[0] * k, q[1] * k]), span: z * k };
})();
function skAt(u) { const k = clamp(u, 0, 1) * SK.N, i = Math.min(SK.N - 1, Math.floor(k)), f = k - i; return { z: lerp(SK.pts[i][0], SK.pts[i + 1][0], f), y: lerp(SK.pts[i][1], SK.pts[i + 1][1], f), p: lerp(SK.ph[i], SK.ph[i + 1], f) }; }
const SD = {
  le: u => W.le(TIP) + 2.6 * Math.pow(u, 1.2), ch: u => lerp(W.ch(TIP), 0.58, Math.pow(u, 0.8)), tc: u => lerp(0.108, 0.09, u), cam: 0.018, tw: u => W.tw(TIP) * (1 - u),
  pt: (x, h, u) => { const q = skAt(u); return [x, W.yr(TIP) + q.y + Math.cos(q.p) * h, TIP + q.z - Math.sin(q.p) * h]; }
};
/* Höhenleitwerk (trimmbar) und Seitenleitwerk */
/* Höhenleitwerk: Tiefe 3,31 m an der Rumpfseite und 1,24 m an der Spitze (Airbus-Massbild 2-2-0) */
const HT = { le: s => 38.35 + 0.668 * s, ch: s => 3.856 - 0.4203 * s, tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, 0.98 + 0.105 * s + h, s] };
const VT = {
  /* Seitenleitwerk nach der Seitenansicht des Airbus-Massbilds: Tiefe an der Spitze 1,83 m, Ruder rund ein Drittel der Tiefe */
  base: 1.55, H: 6.39, leL: h => 36.57 + 0.822 * h, te: h => 42.307 + 0.218 * h,
  le: h => VT.leL(h) - 2.2 * Math.pow(1 - clamp((h + 0.4) / 2.2, 0, 1), 2.2),            // kleine Rückenflosse am Fuss
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.10 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};

/* Seitenleitwerk in den Farben der Lackierung, mit dem Ring und dem AR-Monogramm, auf beiden Seiten lesbar.
   Die Textur liegt eben in (x, y) über Flosse und Ruder und ist rechts gespiegelt: VTL = Mitte des Rings und Kantenlänge der Textur in m.
   Was eine Lackierung auf die Flosse malt, muss deshalb zur Ringmitte symmetrisch sein oder nur von der Höhe abhängen. */
const VTL = { xc: 40.42, yc: VT.base + 2.75, span: 8.0 };
const VTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'), k = N / VTL.span, X = x => N / 2 + (x - VTL.xc) * k, Y = y => N / 2 - (y - VTL.yc) * k;
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI;
  function draw(L) {
    const f = L.fin; q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = f.base; q.fillRect(0, 0, N, N);
    if (f.paint) f.paint({ q, N, k, X, Y });
    if (f.mono) livMono(q, N / 2, N / 2, 0.9 * k, f.mono);                    // Ring 1,8 m Durchmesser
    t.needsUpdate = true;
  }
  draw(LIVS[LIVI]); LIVP.fin = draw;
  return t;
})();
const vtUV = (s, f, side) => { const x = VT.le(s) + f * VT.ch(s), y = VT.base + s; return [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span]; };

/* Flügeloberfläche: Rippen- und Holmlinien, Tankdeckel auf der Unterseite */
const WTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b3b9bf'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 18)) * N;
  x.strokeStyle = 'rgba(70,80,92,.34)'; x.lineWidth = N / 1024 * 1.4;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(17, up)); x.stroke(); });
    for (let s = SB; s < 16.5; s += 0.61) { x.beginPath(); x.moveTo(U(0.13), Vv(s, up)); x.lineTo(U(0.64), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.3; s < 15.4; s += 0.61) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.035, N * 0.006, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 18];

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [21.2, -0.1, 10.5],
  text: 'The wing is a two-spar aluminium box with 25° sweep and a supercritical aerofoil. The wing box is also the fuel tank. It carries five slats at the front, two flaps and one aileron at the rear and five spoilers on top. The flap track fairings sit under the trailing edge. The A321 is the only family member with double-slotted flaps, because it is much heavier with the same wing.',
  facts: [['Wingspan', '35.80 m with sharklets'], ['Wing area', '122.4 m²'], ['Sweep', '25° (at 25 % chord)'], ['Dihedral', 'approx. 5.7° on the ground'], ['Aspect ratio', 'approx. 10.5']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 0.95, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.05 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.40 * sh - 0.02, w: 0.03 + 0.15 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
const CANOE_S = [6.3, 8.9, 11.6];
(function () {
  const L = [], WB = [0, SB, SB + 0.03, 2.3, 5.35, 6.2, 6.27, 6.33, 12.67, 12.75, 15.85, 16.2, TIP];
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = i === 0 ? 0.64 : inFlap(m) ? (s => fFlap(s) + 0.05) : (m > AIL_S[0] && m < AIL_S[1]) ? fAil + 0.012 : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.8), inSlat(m) ? 0.12 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.035 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'sharklet', name: 'Sharklets', cat: 'Structure', ata: '57-30', color: 0xdfe4ea, cast: true, recv: true, anchor: [26.6, 2.2, 17.6],
  text: 'The 2.43 m tall, upturned wing tips weaken the tip vortex and so reduce induced drag. Airbus quotes up to 4 % less fuel burn on long sectors. They are made of CFRP. They are standard on the A320neo family.',
  facts: [['Height', '2.43 m'], ['Saving', 'up to approx. 4 % fuel'], ['Material', 'CFRP'], ['Span with them', '35.80 m instead of 34.10 m']], parts: ['Winglet box', 'Leading edge', 'Junction with the wing']
});
LIVM.shark = c.m(0xf4f5f6, paint({ rough: 0.4 }));
c.add(both(foilGeo(SD, range(0, 1, 26), 0, 1, { nF: 14 })), LIVM.shark);

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [20.6, -0.6, 8.2],
  text: 'The front and rear spars form the load-carrying wing box together with the machined upper and lower skins. Ribs about 0.6 m apart hold the shape and divide the tank. In the middle of the fuselage the centre wing box joins both halves; it is a tank as well. The main landing gear hangs on the rear spar and an auxiliary spar.',
  facts: [['Spars', '2 (at approx. 15 % and 62 % chord)'], ['Ribs', '27 per side'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Rib 1', 'Fuselage attachment']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 16.4, 0.61)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  P.push(rod(fv(W, 2.2, 0.66, 0), fv(W, 4.4, 0.88, 0), 0.07, 8));
  c.add(both(merge(P)), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Slats', short: 'Slats', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [18.9, -0.4, 4.0],
  text: 'Five slats per side extend forward and down on curved tracks. High-energy air flows through the gap onto the upper surface, so the flow stays attached longer at high angles of attack. The innermost slat sits between fuselage and engine, the four outer ones outboard of the pylon. All hang on a shaft train that a power control unit in the fuselage drives with one green and one blue hydraulic motor.',
  facts: [['Number', '5 per side'], ['Angle', '0° / 18° / 22° / 27°'], ['Drive', 'Power control unit (PCU), hydraulics green and blue'], ['Anti-ice', 'Slats 3 to 5 with bleed air'], ['Protection', 'Wing tip brakes for asymmetry']],
  parts: ['Slats 1 to 5', 'Guide tracks', 'Torque shaft']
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
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [24.2, -1.0, 9.5],
  text: 'One inner and one outer Fowler flap per side extend rearwards and down on tracks. This increases area and camber for take-off and landing. On the A321 each flap carries a second, smaller flap at its trailing edge: two slots form, which raise lift further. They are driven by torque shafts from a power control unit in the fuselage with one green and one yellow hydraulic motor.',
  facts: [['Number', '2 per side, double-slotted'], ['Angle A321', '0° / 10° / 14° / 21° / 25°'], ['Drive', 'Power control unit (PCU), hydraulics green and yellow'], ['Tracks', '4 per side, 3 with visible fairing'], ['Protection', 'Wing tip brakes for asymmetry']],
  parts: ['Inner flap', 'Outer flap', 'Trailing edge flaps', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mf = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.7), nm = i ? 'Outer flap' : 'Inner flap';
    const g = foilGeo(W, ss, fFlap, s => fTab(s) + 0.01, { sc: 0.96, nF: 9, nose: 0.02 }), gt = foilGeo(W, ss, fTab, 1, { sc: 0.96, nF: 6, nose: 0.008 });
    const fair = i ? merge(CANOE_S.map(s => canoe(s, 1))) : null;
    SIDES.forEach(side => {
      const hl = f => [sideV(fv(W, r[0], f(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], f(r[1]) + 0.02, 0), side)];
      const a = hl(fFlap), p = pivot(c.g, a[0], a[1], side);
      c.add(sideGeo(g, side), m, p.inner, nm); if (fair) c.add(sideGeo(fair, side), mf, p.inner, 'Flap track fairing, moving part');
      const b = hl(fTab), pt = pivot(p.inner, b[0], b[1], side);
      c.add(sideGeo(gt, side), m, pt.inner, nm + ', trailing edge flap');
      p.cf = CF((r[0] + r[1]) / 2); ANIM.flaps.push(p); ANIM.tabs.push(pt);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [25.6, 0.25, 14.4],
  text: 'One aileron per side controls roll, helped by spoilers 2 to 5. Each aileron has two electrically signalled hydraulic actuators, one on the green and one on the blue system; one works while the other follows in damped mode. With the flaps extended, both ailerons droop 5° and act as a flap extension.',
  facts: [['Deflection', '±25°'], ['Actuators', '2 per aileron (green, blue)'], ['Control computers', 'ELAC 1 and 2'], ['Droop', '5° with flaps extended'], ['Extra', 'Load alleviation in gusts and manoeuvres']],
  parts: ['Left aileron', 'Right aileron', 'Actuators']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.7), fAil, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fAil + 0.01, 0), side), sideV(fv(W, AIL_S[1], fAil + 0.01, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [23.0, 0.15, 9.3],
  text: 'Five spoilers on each wing upper surface spoil the airflow and dump lift. Spoilers 2 to 5 help with roll, 2 to 4 act as speed brakes in flight, after touchdown all five extend as ground spoilers and press the aircraft onto its wheels. Each spoiler has its own actuator: 1 and 5 green, 2 and 4 yellow, 3 blue. So part of them always survives a hydraulic failure.',
  facts: [['Number', '5 per side'], ['Roll', 'Spoilers 2 to 5, up to 35°'], ['Speed brake', 'Spoilers 2 to 4'], ['Ground spoilers', 'all five, up to 50°'], ['Hydraulics', '1 and 5 green, 2 and 4 yellow, 3 blue'], ['Control computers', 'SEC 1 to 3']],
  parts: ['Spoiler 1', 'Spoiler 2', 'Spoiler 3', 'Spoiler 4', 'Spoiler 5']
});
const spF1 = s => fFlap(s) + 0.056, spF0 = s => spF1(s) - (s < KINK ? 0.62 / W.ch(s) : 0.165);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.005]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.02]); loop.push(loop[0]);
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
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [40.4, 1.35, 4.4],
  text: 'The whole horizontal stabilizer is trimmable (Trimmable Horizontal Stabilizer, THS). It pivots about an axis at the rear spar; at the front a screwjack driven by two hydraulic motors (green and yellow) moves it. In normal operation the flight controls trim automatically; as a backup there is a cable-driven trim wheel in the cockpit. The stabilizer is made of CFRP. The A320 family has no trim tank like the larger Airbus types.',
  facts: [['Wingspan', '12.45 m'], ['Trim range', '13.5° nose up, 4° nose down'], ['Drive', 'Screwjack with 2 hydraulic motors (green, yellow)'], ['Backup', 'mechanical trim wheel'], ['Material', 'CFRP']],
  parts: ['Stabilizer', 'Trim screwjack', 'Pivot at the rear spar']
});
const THS = pivot(c.g, V(40.95, 0.98, -1), V(40.95, 0.98, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 0.95, 1], [0.95, 6.1, 0.70], [6.1, 6.225, 1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], 0.7), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [42.6, 1.3, 3.6],
  text: 'Two elevators control pitch. Each has two actuators: left blue and green, right yellow and blue. The flight control computers turn the sidestick input into a load factor demand and set the elevators to match; the trimmable stabilizer follows, so the elevators stay neutral on average.',
  facts: [['Deflection', '30° up, 17° down'], ['Actuators', 'left blue and green, right yellow and blue'], ['Control computers', 'ELAC 1 and 2, backup SEC 1 and 2']], parts: ['Left elevator', 'Right elevator', 'Actuators']
});
(function () {
  const g = foilGeo(HT, stepsBy(0.97, 6.08, 0.7), 0.69, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(40.95, 0.98, -1), V(40.95, 0.98, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 0.97, 0.70, 0), side), sideV(fv(HT, 6.08, 0.70, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: NAVYH, cast: true, recv: true, anchor: [39.6, 5.6, 0.3],
  text: 'The fin provides directional stability. It was a CFRP part already on the first A320 and is attached to the rear fuselage with six fittings. The VOR antennas sit in its tip, the HF antenna on its leading edge (if installed).',
  facts: [['Height above ground', '11.76 m'], ['Height above fuselage', 'approx. 5.9 m'], ['Material', 'CFRP'], ['Attachment', '6 fittings (3 pairs)']], parts: ['Fin', 'Leading edge', 'Tip with VOR antenna', 'Dorsal fin']
});
c.add(merge([[-0.4, 0, 1], [0, 6.15, 0.675], [6.15, VT.H, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.3), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [43.2, 4.4, 0.3],
  text: 'The rudder controls yaw and counters the turning moment after an engine failure. Three actuators (green, blue, yellow) work in parallel. It is controlled mechanically by cables from the pedals; yaw damper and trim act electrically. A limiter reduces the deflection as speed increases, so the tail is not overloaded.',
  facts: [['Deflection', '±25° (at low speed)'], ['Actuators', '3 in parallel (green, blue, yellow)'], ['Control', 'Cables, plus yaw damper and trim'], ['Limiter', 'controlled by the FACs']], parts: ['Rudder surface', 'Actuators', 'Travel limiter', 'Yaw damper']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.02, 6.13, 0.3), 0.665, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.02, 0.675, 0), fv(VT, 6.13, 0.675, 0), 1);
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
const GEAR = { MP: V(21.97, -1.17, 3.37), MA: V(21.97, GY + 0.635, 3.795), MR: 95 * D2R, NP: V(5.45, -1.45, 0), NA: V(5.07, GY + 0.381, 0), NR: -79.2 * D2R, act: [], brace: null };

c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', cat: 'Landing gear', ata: '32-10', color: 0x9aa7b3, cast: true, recv: true, anchor: [22.2, -2.9, 4.6],
  text: 'Two main gear legs with two wheels each are mounted behind the rear spar in the wing. They swing inwards and lay the wheels flat in the gear bay in the fuselage. Hydraulically operated doors open only while the gear is moving; afterwards they close again, also with the gear down. A leg door on the shock strut covers the slot in the wing. An oil-gas shock strut damps the landing, carbon brakes with anti-skid brake each wheel.',
  facts: [['Track', '7.59 m'], ['Wheelbase', '16.90 m'], ['Tyres', '1270 × 455 R22 (A321)'], ['Brakes', 'Carbon, with anti-skid'], ['Actuation', 'Green hydraulics; free fall extension by gravity']],
  parts: ['Shock strut', 'Piston tube', 'Torque link', 'Brace', 'Actuators', 'Wheels and brakes', 'Leg door', 'Gear doors', 'Gear bay']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x1b1d20, { metal: 0, rough: 0.88 }), mW = c.m(0xb9bec4, { metal: 0.75, rough: 0.32 }), mB = c.m(0x34373b, { metal: 0.6, rough: 0.55 }), mH = c.m(0x2a2d31, { metal: 0.3, rough: 0.5 });
  const P = GEAR.MP, A = GEAR.MA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const S = [], C = [], H = [];
  S.push(rod(at(-0.12), at(1.18), 0.135, 18), sph(0.14, at(1.18).x, at(1.18).y, at(1.18).z, 1, 0.5, 1));                 // Hauptzylinder
  S.push(cyl(0.11, 0.11, 0.95, 'x', P.x, P.y, P.z, 14), box(0.36, 0.3, 0.32, P.x, P.y - 0.02, P.z));                      // Lagerachse vorn/hinten
  C.push(rod(at(1.1), at(L - 0.08), 0.092, 16));                                                                         // Kolbenrohr
  S.push(rod(V(A.x, A.y, A.z - 0.33), V(A.x, A.y, A.z + 0.33), 0.075, 12), box(0.3, 0.22, 0.34, A.x, A.y + 0.06, A.z));   // Achse und Achskopf
  const t1 = at(1.05).add(V(-0.17, 0, 0)), t2 = at(L - 0.18).add(V(-0.17, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(-0.2, 0, 0));
  S.push(rod(at(1.05), t1, 0.03, 6), rod(t1, tk, 0.035, 6), rod(tk, t2, 0.035, 6), rod(t2, at(L - 0.18), 0.03, 6));          // Drehmomentschere
  /* Strebe nach hinten zur Lagerachse und Bremsleitungen */
  S.push(rod(at(0.85), V(P.x + 0.75, P.y + 0.05, P.z), 0.06, 10), rod(at(0.85), V(P.x - 0.62, P.y + 0.05, P.z), 0.05, 10));
  [-1, 1].forEach(k => H.push(tube([at(0.1).add(V(0.12, 0, 0)), at(0.9).add(V(0.15, 0, 0.02 * k)), at(L - 0.25).add(V(0.12, 0, 0.05 * k)), V(A.x + 0.05, A.y + 0.08, A.z + 0.25 * k)], 0.012, { rs: 5 })));
  const T1 = [], W1 = [], B1 = [];
  [-0.4635, 0.4635].forEach(dz => {
    const z = A.z + dz, o = dz > 0 ? 1 : -1;
    const t = tyreGeo(0.635, 0.455, 0.29); t.translate(A.x, A.y, z); T1.push(t);
    const w = wheelGeo(0.635, 0.455, 0.29); if (o < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, z); W1.push(w);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; W1.push(cyl(0.012, 0.012, 0.03, 'z', A.x + 0.2 * Math.cos(a), A.y + 0.2 * Math.sin(a), z + o * 0.13, 6)); }
    B1.push(cyl(0.25, 0.25, 0.2, 'z', A.x, A.y, z - o * 0.08, 24));
  });
  /* Beinklappe: deckt im eingefahrenen Zustand den Schlitz in Flügel und Verkleidung */
  const nrm = V(0, d.z, -d.y), LD = gridGeo([-0.21, 0.21], range(0.04, 1.32, 6), (w, k) => { const q = P.clone().addScaledVector(d, k).addScaledVector(nrm, 0.15); return [q.x + w * (1 - 0.1 * k), q.y, q.z]; });
  const mD = c.m(0xe3e6e9, paint({ side: T.DoubleSide, rough: 0.45 })); LIVM.mlg = mD;
  SIDES.forEach(side => {
    const pv = pivot(c.g, sideV(P, side), sideV(P, side).add(V(1, 0, 0)), side), nm = side > 0 ? ' left' : ' right';
    const add = (list, m, sub) => c.add(sideGeo(merge(list), side), m, pv.inner, sub + nm);
    add(S, mS, 'Shock strut and braces'); add(C, mC, 'Piston tube'); add(H, mH, 'Brake lines'); add(T1, mT, 'Tyres 1270 × 455 R22'); add(W1, mW, 'Rims'); add(B1, mB, 'Carbon brakes');
    c.add(sideGeo(LD, side), mD, pv.inner, 'Leg door' + nm);
    pv.side = side; ANIM.gearM.push(pv);
    /* Einfahrzylinder: Gehäuse fest im Flügel, Kolbenstange am Bein */
    const S1 = sideV(V(22.3, -1.02, 2.5), side), arm = V(0.3, 0, 0);
    const tubeM = stick(mS, 0.07, 12, c.g, 'Retraction actuator' + nm), rodM = stick(mC, 0.04, 10, c.g, 'Retraction actuator' + nm);
    GEAR.act.push({ pv, side, S1, loc: at(0.38).add(arm), tubeM, rodM });
  });
  /* Längen des Einfahrzylinders aus den Endlagen */
  GEAR.act.forEach(a => {
    const p = q => sideV(q, a.side), w = ang => { const v = p(a.loc).sub(a.pv.A); v.applyAxisAngle(V(1, 0, 0), ang * a.side); return v.add(a.pv.A); };
    const d0 = w(0).distanceTo(a.S1), d1 = w(GEAR.MR).distanceTo(a.S1); a.Lt = Math.min(d0, d1) * 0.96; a.Lr = Math.max(Math.max(d0, d1) - a.Lt + 0.06, 0.2); a.w = w;
  });
  /* Fahrwerksklappen an der Verkleidung: innen angeschlagen, öffnen nur während des Fahrens */
  const tA = bfT(22, MDOOR.z0), tB = bfT(22, MDOOR.z1), mI = c.m(0x8f9a8a, { metal: 0.2, rough: 0.7, side: T.BackSide });
  SIDES.forEach(side => {
    const ts = side > 0 ? range(tA, tB, 10) : range(PI - tB, PI - tA, 10);
    const g = gridGeo(stepsBy(MLG_BAY.x0 + 0.01, MLG_BAY.x1 - 0.01, 0.2), ts, (xx, t) => bfPt(xx, t, 0.006));
    const h0 = bfPt(MLG_BAY.x0, side > 0 ? tA : PI - tA, 0.006), pv = pivot(c.g, V(MLG_BAY.x0, h0[1], h0[2]), V(MLG_BAY.x1, h0[1], h0[2]), side);
    c.add(g, mD, pv.inner, 'Gear door' + (side > 0 ? ' left' : ' right')); c.add(g, mI, pv.inner, 'Gear door, inside', { cast: false });
    ANIM.mDoors.push(pv);
  });
})();

c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0x9aa7b3, cast: true, recv: true, anchor: [5.0, -2.9, 0.6],
  text: 'The two-wheel nose gear retracts forwards into the bay below the cockpit; the airflow helps during free fall extension. Steering is hydraulic, up to 75° with the tillers, up to 6° with the pedals. The forward doors close again after extension, the aft doors are linked to the leg and stay open. The taxi and take-off lights and the turn-off lights are mounted on the leg.',
  facts: [['Tyres', '30 × 8.8 R15'], ['Steering', '±75° tiller, ±6° pedals'], ['Retraction', 'forward, green hydraulics'], ['Steering hydraulics', 'gelb'], ['Lights', 'Taxi, take-off and turn-off lights']],
  parts: ['Shock strut', 'Steering', 'Drag strut', 'Wheels', 'Lights', 'Forward doors', 'Aft doors', 'Gear bay']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x1b1d20, { metal: 0, rough: 0.88 }), mW = c.m(0xb9bec4, { metal: 0.75, rough: 0.32 });
  const P = GEAR.NP, A = GEAR.NA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const pv = pivot(c.g, P, P.clone().add(V(0, 0, 1)), 1); ANIM.gearN = pv;
  const S = [rod(at(-0.08), at(1.05), 0.1, 16), cyl(0.07, 0.07, 0.72, 'z', P.x, P.y, P.z, 12), box(0.26, 0.24, 0.3, P.x, P.y, 0)];
  S.push(rod(at(0.55).add(V(0, 0, -0.12)), at(0.55).add(V(0, 0, 0.12)), 0.135, 18));                                      // Lenkmanschette
  SIDES.forEach(s => S.push(rod(at(0.45).add(V(0.05, 0, 0.13 * s)), at(0.62).add(V(-0.28, 0, 0.16 * s)), 0.035, 8)));          // Lenkzylinder
  S.push(rod(V(A.x, A.y, -0.2), V(A.x, A.y, 0.2), 0.05, 10), box(0.2, 0.16, 0.16, A.x, A.y + 0.06, 0), box(0.12, 0.06, 0.08, A.x - 0.17, A.y + 0.02, 0));
  const t1 = at(1.0).add(V(-0.13, 0, 0)), t2 = at(L - 0.13).add(V(-0.13, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(-0.16, 0, 0));
  S.push(rod(at(1.0), t1, 0.022, 6), rod(t1, tk, 0.025, 6), rod(tk, t2, 0.025, 6), rod(t2, at(L - 0.13), 0.022, 6));
  const lp = at(0.95).add(V(-0.2, 0, 0)); S.push(box(0.06, 0.06, 0.42, lp.x + 0.03, lp.y, 0));
  c.add(merge(S), mS, pv.inner, 'Shock strut, steering and axle');
  c.add(rod(at(0.98), at(L - 0.06), 0.068, 14), mC, pv.inner, 'Piston tube');
  const T1 = [], W1 = [];
  [-0.25, 0.25].forEach(dz => { const t = tyreGeo(0.381, 0.224, 0.19); t.translate(A.x, A.y, dz); T1.push(t); const w = wheelGeo(0.381, 0.224, 0.19); if (dz < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, dz); W1.push(w); });
  c.add(merge(T1), mT, pv.inner, 'Tyres 30 × 8.8 R15'); c.add(merge(W1), mW, pv.inner, 'Rims');
  const LT = []; [-0.13, 0.13].forEach(z => LT.push(cyl(0.055, 0.045, 0.1, 'x', lp.x - 0.04, lp.y, z, 14)));
  c.add(merge(LT), c.m(0xf3f0e2, { metal: 0.3, rough: 0.2, glow: 0x6a6658, gi: 0.4 }), pv.inner, 'Taxi and take-off lights');
  /* Knickstrebe: oben vorn im Schacht, unten am Bein */
  GEAR.brace = { S1: V(3.55, -1.12, 0), loc: at(0.45), a: 0, b: 0, m1: stick(mS, 0.045, 10, c.g, 'Drag strut'), m2: stick(mS, 0.045, 10, c.g, 'Drag strut') };
  const B = GEAR.brace, L0 = B.loc.distanceTo(B.S1); B.a = L0 * 0.5; B.b = L0 * 0.5 + 1e-4;
  /* Schacht */
  const nb = NLG_BAY, mBay = c.m(0x3b4249, { metal: 0.3, rough: 0.7 }), Y1 = -0.98, BW = [];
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
/* ====================== TRIEBWERKE (aus dem LEAP-1A-Schnittmodell übernommen) ====================== */
/* Triebwerksbezug (Fan-Ebene) nach den Airbus-Massen (Aircraft Characteristics A321, Bild 2-2-0 und 2-12-0): Oberlippe des Einlaufs
   15,40 m hinter der Nase (XE − 0,80), Achse 5,75 m neben der Rumpfmitte, tiefster Punkt der Gondel rund 0,5 m über dem Boden.
   Die Düsenkante der Gondel (XE + 2,754) liegt damit knapp vor der Flügelvorderkante. PYD = Abstand, um den die Anschlusspunkte
   im flügelfesten Teil des Pylons (Vorkühler, Löschflaschen, Leitungen; pylP in 07-systems.js) hinter den Punkten am Triebwerk liegen. */
const XE = 16.20, YE = -2.08, ZE = 5.75, PYD = 1.0;
const ENG_URL = 'https://claude.ai/artifact/Cnitzuwnu4fzAGr5SPVmML';
comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE - 0.5, YE + 1.35, ZE + 0.7], engine: true,
  text: 'The nacelle wraps the engine: at the front the air intake, anti-iced with bleed air, then two fan cowls that swing up, behind them the thrust reverser with translating sleeves and blocker doors, inside the core cowl. Hide the nacelle or make it transparent and the LEAP-1A is exposed with all its stages.',
  facts: [['Intake', 'Aluminium lip, anti-iced with bleed air'], ['Thrust reverser', 'Cascades with translating sleeves, bypass flow only'], ['Access', 'Fan cowls hinged on the pylon'], ['Size', '2.60 m wide, 2.52 m high'], ['Ground clearance', 'approx. 0.5 m']],
  parts: ['Air intake', 'Fan cowls', 'Thrust reverser', 'Core cowl']
});
comp({
  id: 'triebwerk', name: 'CFM LEAP-1A engine', short: 'LEAP-1A', cat: 'Engines', ata: '72', color: 0x9fb4c8, anchor: [XE + 1.6, YE - 0.15, ZE + 1.2], engine: true,
  text: 'Two twin-spool turbofan engines CFM LEAP-1A with a 3D-woven CFRP fan, 3-stage booster, 10-stage high-pressure compressor, lean annular combustor, 2-stage high-pressure and 7-stage low-pressure turbine. It is the complete cutaway model from the engine page; there it can be cut open and pulled apart on its own. With the nacelle closed, the model hides the inner stages so it runs smoothly.',
  facts: [['Take-off thrust', 'up to approx. 143 kN (LEAP-1A32/33)'], ['Bypass ratio', 'approx. 11 : 1'], ['Fan diameter', '1.98 m'], ['Stages', '1 + 3 + 10 | 2 + 7'], ['Alternative', 'Pratt & Whitney PW1100G-JM']],
  parts: ['Fan', 'Booster', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Shafts and bearings']
});
comp({
  id: 'anbau', name: 'Engine accessories', short: 'Accessories', cat: 'Engines', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.0, YE - 1.0, ZE + 0.6], engine: true,
  text: 'The units that supply and control the engine sit on the fan case and the core: accessory gearbox with generator (IDG), hydraulic pump and fuel pump, air starter, control computer (FADEC/EEC), oil tank, ignition, bleed valves, clearance control and fire detection loops.',
  facts: [['Generator', 'IDG 90 kVA per engine'], ['Hydraulic pump', 'Engine 1 green, engine 2 yellow'], ['Control', 'FADEC with 2 channels'], ['Starting', 'Air starter, bleed air from the APU or the other engine']],
  parts: ['Accessory gearbox', 'Starter', 'EEC', 'Oil tank', 'Ignition', 'Bleed valves', 'Fire detection']
});
c = comp({
  id: 'pylone', name: 'Engine pylons', short: 'Pylon', cat: 'Engines', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 2.6, YE + 1.5, ZE + 0.3], engine: true,
  text: 'The pylons hang the engines ahead of and below the wing and carry thrust and weight into the wing box through forward and aft mounts. Fuel, bleed air, hydraulics and cables run through them; the bleed air precooler sits in the pylon. Under the wing the pylon continues as the aft fairing with a heat shield above the hot core exhaust.',
  facts: [['Attachment', 'forward and aft mounts, thrust links'], ['Lines', 'Fuel, bleed air, hydraulics, electrics'], ['In the pylon', 'Precooler, firewall'], ['Aft fairing', 'with heat shield above the core exhaust']],
  parts: ['Primary structure', 'Mounts', 'Aft pylon fairing', 'Heat shield']
});
(function () {
  /* Pylon wie am A321neo: beginnt als flacher Rücken auf der Fan-Verkleidung, läuft über dem Schubumkehrer waagrecht nach hinten und
     geht an der Flügelvorderkante in den Flügel über; unter dem Flügel folgt die hintere Verkleidung bis gegen die halbe Flügeltiefe.
     s = Abstand hinter dem Triebwerksbezug XE. NAT = Oberseite der Gondel (wie NAO in leap1a-geo.js, oben um 2,2 % gestaucht). */
  const NAT = (f => s => f(Math.min(s, 2.754)) * 0.978)(pchip([[-0.71, 1.030], [-0.547, 1.200], [-0.347, 1.262], [-0.13, 1.292], [0.3, 1.300], [0.9, 1.298], [1.45, 1.276], [1.9, 1.235], [2.27, 1.165], [2.55, 1.050], [2.754, 0.935]]));
  const BYI = pchip([[2.0, 0.730], [2.45, 0.737], [2.754, 0.717], [3.0, 0.668], [3.2, 0.602], [3.43, 0.515], [3.645, 0.465]]);
  const sLE = W.le(ZE) - XE, S1 = 5.35;                                  // Flügelvorderkante am Pylon, Ende der hinteren Verkleidung
  const wy = (s, f, side) => foilPt(W, ZE, clamp((s - sLE) / W.ch(ZE), 0, 1), side)[1] - YE;   // Höhe der Flügelober- oder -unterseite über der Triebwerksachse
  const PT = 1.56;                                                       // Rücken des Pylons über der Triebwerksachse
  const top = s => s < sLE - 0.25 ? lerp(NAT(s) + 0.02, PT, sstep(0.35, 1.45, s)) : lerp(PT, wy(s, 0, 0), sstep(sLE - 0.25, sLE + 0.55, s));
  const bot = s => s <= 2.754 ? NAT(s) - 0.09 : s <= 3.40 ? BYI(s) - 0.012 : lerp(BYI(3.40) - 0.012, wy(S1, 0, -1) + 0.02, Math.pow(sstep(3.40, S1, s), 1.25));
  const wid = s => s < 1.5 ? lerp(0.03, 0.21, sstep(0.35, 1.4, s)) : s < 3.6 ? 0.21 : lerp(0.21, 0.02, Math.pow(sstep(3.6, S1, s), 1.2));
  const secs = uniq(stepsBy(0.35, S1, 0.07).concat([2.754, 2.76])).map(s => ({ x: XE + s, y0: YE + bot(s), y1: YE + Math.max(top(s), bot(s) + 0.02), w: wid(s), z: ZE }));
  const g = loft(secs, 3, 24), m = c.m(0xc6ccd2, paint({ rough: 0.45 }));
  c.add(both(g), m, null, 'Pylon and aft fairing');
  const hs = loft(stepsBy(2.80, 4.7, 0.1).map(s => ({ x: XE + s, y0: YE + bot(s) - 0.012, y1: YE + bot(s) + 0.05, w: wid(s) * 0.92, z: ZE })), 2.4, 16);
  c.add(both(hs), c.m(0x8b8478, { metal: 0.85, rough: 0.4 }), null, 'Heat shield', { cast: false });
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', corecowl: 'gondel', pylon: 'pylone', mounts: 'pylone', agb: 'anbau', start: 'anbau', eec: 'anbau', oil: 'anbau', fuel: 'anbau', ign: 'anbau', bleed: 'anbau', acc: 'anbau', sens: 'anbau', fire: 'anbau' };
/* Innere Baugruppen, die bei geschlossener Gondel unsichtbar sind */
const ENG_INNER = ['booster', 'fanhub', 'hpc', 'comb', 'hpt', 'tcf', 'lpt', 'n1', 'n2', 'brg', 'agb', 'start', 'eec', 'oil', 'fuel', 'ign', 'bleed', 'acc', 'sens', 'fire', 'mounts'];
const ENG_SHADOW = ['inlet', 'fancowl', 'reverser', 'corecowl', 'nozzle'];
const ENG = [];
SIDES.forEach((side, k) => {
  const E = window.buildLEAP1A(DPR); E.no = side > 0 ? 1 : 2; E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  const pl = E.byId.pylon; if (pl && pl.stat.children.length) pl.stat.remove(pl.stat.children[0]);      // eigener Pylon ersetzt den Stummel
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g); ec.g.visible = true; ec.inner = ENG_INNER.indexOf(ec.id) >= 0;
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)');
    const sh = ENG_SHADOW.indexOf(ec.id) >= 0;
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
/* Lackierung der Gondeln: Aussenhaut von Einlauf, Fan-Verkleidung und Schubumkehrer umfärbbar (die Einlauflippe bleibt blank) */
ENG.forEach(E => ['inlet', 'fancowl', 'reverser'].forEach(id => { const ec = E.byId[id], c0 = lin(ec.color); ec.mats.forEach(m => { if (Math.abs(m.color.r - c0.r) + Math.abs(m.color.g - c0.g) + Math.abs(m.color.b - c0.b) < 1e-4) LIVM.nac.push({ m, c0: m.color.clone(), a0: m.userData.u.uCutA.value.clone(), b0: m.userData.u.uCutB.value.clone() }); }); }));
/* Logo auf den Gondeln (bei Lackierungen mit Gondellogo): Ring mit AR-Monogramm beidseits auf der Fan-Verkleidung, als Folie knapp über der Haut */
(function () {
  const N = 512, cvs = document.createElement('canvas'); cvs.width = cvs.height = N; const q = cvs.getContext('2d');
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const Rn = pchip([[-0.347, 1.262], [-0.13, 1.292], [0.3, 1.300], [0.9, 1.298], [1.45, 1.276]]), sc = 0.64, hw = 0.52, fl = y => y * (1 - (y > 0 ? 0.022 : 0.054)), gm = byId.gondel, L = [];
  const m = gm.m(0xffffff, { map: tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 }); m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
  SIDES.forEach(side => [1, -1].forEach(dir => {
    const g = gridGeo(range(sc - hw, sc + hw, 10), range(-hw, hw, 14), (s, a) => { const r = Rn(s) + 0.005, ph = a / 1.3; return [XE + s, YE + fl(r * Math.sin(ph)), ZE * side + dir * r * Math.cos(ph)]; },
      { flip: dir < 0, uv: (s, a) => [0.5 + dir * (s - sc) / (2 * hw), 0.5 + a / (2 * hw)] });
    L.push(gm.add(g, m, null, 'Logo on the nacelle', { cast: false, recv: false }));
  }));
  LIVP.logo = Lv => { q.clearRect(0, 0, N, N); if (Lv.logo) livMono(q, N / 2, N / 2, N * 0.43, Lv.logo); tex.needsUpdate = true; L.forEach(me => { me.visible = !!Lv.logo; }); };
  LIVP.logo(LIVS[LIVI]);
})();
/* ====================== COCKPIT: BILDSCHIRME ======================
   Alle Anzeigen werden in Canvas-Texturen gezeichnet (Einheiten: 512 je Bildschirmbreite)
   und nur neu gezeichnet, wenn sich ihr Inhalt ändert. */
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const GRN = '#3ce46c', CYN = '#33d3ff', AMB = '#ff9d1e', MAG = '#ff55ee', WHT = '#f1f3f5', YEL = '#ffdf1f', RED = '#ff3a33', TAPE = '#5a616b';
const DUR = LOW ? 384 : 512;
function mkDU(w, h, units) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, MAXANI);
  return { cv, x: cv.getContext('2d'), t, k: w / (units || 512) };
}
const DU = {
  pfd: [mkDU(DUR, DUR), mkDU(DUR, DUR)], nd: [mkDU(DUR, DUR), mkDU(DUR, DUR)], ewd: mkDU(DUR, DUR), sd: mkDU(DUR, DUR),
  mcdu: mkDU(DUR, Math.round(DUR * 0.8)), isis: mkDU(DUR / 2, DUR / 2, 256), fcu: mkDU(DUR * 2, DUR / 4, 1024)
};
const FNT = (sz, w) => (w || 500) + ' ' + sz + 'px ' + MONO;
function duBegin(d) { const x = d.x; x.setTransform(d.k, 0, 0, d.k, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, d.cv.width / d.k, d.cv.height / d.k); x.textBaseline = 'middle'; x.lineCap = 'butt'; x.lineJoin = 'round'; x.setLineDash([]); return x; }
const duEnd = d => { d.t.needsUpdate = true; };
function tx(x, s, px, py, col, sz, al, w) { x.fillStyle = col; x.font = FNT(sz, w); x.textAlign = al || 'left'; x.fillText(s, px, py); }
function seg(x, pts, col, lw) { x.strokeStyle = col; x.lineWidth = lw || 2; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); }
function tri(x, ax, ay, bx, by, cx, cy, col, fill) { x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo(cx, cy); x.closePath(); if (fill) { x.fillStyle = col; x.fill(); } else { x.strokeStyle = col; x.stroke(); } }

/* ---------- PFD: Fluglage, Geschwindigkeit, Höhe, Steigrate, Kurs, Flugmodi ---------- */
function drawPFD(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  const CX = 238, CY = 250, PPD = 6.4;
  /* Fluglagekugel */
  x.save();
  x.beginPath(); x.moveTo(134, 132); x.quadraticCurveTo(CX, 100, 342, 132); x.lineTo(342, 368); x.quadraticCurveTo(CX, 400, 134, 368); x.closePath(); x.clip();
  x.translate(CX, CY); x.rotate(-s.roll);
  const py = s.pitch * PPD;
  let gr = x.createLinearGradient(0, py - 260, 0, py); gr.addColorStop(0, '#1576cf'); gr.addColorStop(1, '#2a96ec'); x.fillStyle = gr; x.fillRect(-320, py - 700, 640, 700);
  gr = x.createLinearGradient(0, py, 0, py + 260); gr.addColorStop(0, '#8a5329'); gr.addColorStop(1, '#6a3d1c'); x.fillStyle = gr; x.fillRect(-320, py, 640, 700);
  seg(x, [[-320, py], [320, py]], WHT, 2.5);
  for (let h = -60; h <= 60; h += 10) { const xx = h * 4.2; seg(x, [[xx, py], [xx, py + 7]], WHT, 2); }
  x.save(); x.beginPath(); x.rect(-120, -112, 240, 224); x.clip();
  x.font = FNT(15, 600); x.fillStyle = WHT; x.textBaseline = 'middle';
  for (let k = -12; k <= 12; k++) {
    if (!k) continue; const deg = k * 2.5, yy = py - deg * PPD; if (Math.abs(yy) > 116) continue;
    const w = k % 4 === 0 ? 36 : k % 2 === 0 ? 20 : 9; seg(x, [[-w, yy], [w, yy]], WHT, 2);
    if (k % 4 === 0) { x.textAlign = 'right'; x.fillText(String(Math.abs(deg)), -w - 5, yy + 1); x.textAlign = 'left'; x.fillText(String(Math.abs(deg)), w + 5, yy + 1); }
  }
  x.restore(); x.restore();
  /* Querlageskala, fester Index, bewegter Zeiger mit Schiebeanzeige */
  x.save(); x.translate(CX, CY);
  const R = 126; x.strokeStyle = WHT; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, R, -PI / 2 - 0.80, -PI / 2 + 0.80); x.stroke();
  [-45, -30, -20, -10, 10, 20, 30, 45].forEach(a => { const r = (a - 90) * D2R, l = Math.abs(a) === 30 ? 15 : 9; seg(x, [[R * Math.cos(r), R * Math.sin(r)], [(R + l) * Math.cos(r), (R + l) * Math.sin(r)]], WHT, 2.5); });
  tri(x, 0, -R - 1, -9, -R - 15, 9, -R - 15, YEL, true);
  x.rotate(-s.roll); x.lineWidth = 2.5; tri(x, 0, -R + 3, -10, -R + 19, 10, -R + 19, YEL, false); x.strokeRect(-11 + (s.slip || 0) * 30, -R + 22, 22, 6);
  x.restore();
  /* Flugzeugsymbol und Flugregler-Balken */
  if (s.fd) { seg(x, [[CX - 62, CY + s.fdp], [CX + 62, CY + s.fdp]], GRN, 3.5); seg(x, [[CX + s.fdr, CY - 62], [CX + s.fdr, CY + 62]], GRN, 3.5); }
  [-1, 1].forEach(q => { x.beginPath(); x.moveTo(CX + q * 112, CY - 4); x.lineTo(CX + q * 46, CY - 4); x.lineTo(CX + q * 46, CY + 17); x.lineTo(CX + q * 38, CY + 17); x.lineTo(CX + q * 38, CY + 4); x.lineTo(CX + q * 112, CY + 4); x.closePath(); x.fillStyle = '#000'; x.fill(); x.strokeStyle = YEL; x.lineWidth = 3; x.stroke(); });
  x.fillStyle = '#000'; x.fillRect(CX - 6, CY - 6, 12, 12); x.strokeStyle = YEL; x.lineWidth = 3; x.strokeRect(CX - 5, CY - 5, 10, 10);
  /* Geschwindigkeitsband */
  const S0 = 30, S1 = 104, T0 = 118, T1 = 382, v = Math.max(30, s.ias), KP = 4.1;
  x.fillStyle = TAPE; x.fillRect(S0, T0, S1 - S0, T1 - T0);
  x.save(); x.beginPath(); x.rect(S0, T0, S1 - S0 + 22, T1 - T0); x.clip();
  x.font = FNT(20, 600); x.textAlign = 'right'; x.fillStyle = WHT;
  for (let k = Math.floor((v - 40) / 10) * 10; k <= v + 40; k += 10) { if (k < 30) continue; const yy = CY - (k - v) * KP; seg(x, [[S1 - 13, yy], [S1, yy]], WHT, 2.5); if (k % 20 === 0) x.fillText(String(k).padStart(3, '0'), S1 - 17, yy + 1); }
  if (s.vmax && s.vmax < v + 40) { const yy = CY - (s.vmax - v) * KP; for (let q = yy; q > T0 - 20; q -= 16) { x.fillStyle = RED; x.fillRect(S1 + 1, q - 8, 8, 8); x.fillStyle = '#000'; x.fillRect(S1 + 1, q - 16, 8, 8); } }
  if (s.vls && s.ias > 60) { const yy = CY - (s.vls - v) * KP; x.fillStyle = AMB; x.fillRect(S1 + 1, yy, 4, T1 - yy); }
  if (s.iasT) { const yy = clamp(CY - (s.iasT - v) * KP, T0 + 4, T1 - 4); tri(x, S1 + 2, yy, S1 + 16, yy - 9, S1 + 16, yy + 9, s.spdMan ? CYN : MAG, true); }
  if (s.trend && Math.abs(s.trend) > 2) { const yy = CY - s.trend * KP; seg(x, [[S1 + 6, CY], [S1 + 6, yy]], YEL, 2.5); tri(x, S1 + 6, yy, S1 + 1, yy + Math.sign(s.trend) * 9, S1 + 11, yy + Math.sign(s.trend) * 9, YEL, false); }
  x.restore();
  seg(x, [[S0, T0], [S1 + 18, T0]], WHT, 2); seg(x, [[S0, T1], [S1 + 18, T1]], WHT, 2); seg(x, [[S1, T0], [S1, T1]], WHT, 2);
  x.fillStyle = YEL; x.fillRect(S0 - 6, CY - 2, S1 - S0 + 8, 4); tri(x, S1 + 3, CY, S1 + 17, CY - 9, S1 + 17, CY + 9, YEL, true);
  if (s.mach > 0.5) tx(x, '.' + String(Math.round(s.mach * 100)).padStart(2, '0'), 58, 404, GRN, 22, 'center', 600);
  /* Höhenband mit Trommelanzeige */
  const A0 = 378, A1 = 432, alt = s.alt, FP = 0.112;
  x.fillStyle = TAPE; x.fillRect(A0, T0, A1 - A0, T1 - T0);
  x.save(); x.beginPath(); x.rect(A0, T0, A1 - A0, T1 - T0); x.clip(); x.font = FNT(18, 600); x.textAlign = 'left'; x.fillStyle = WHT;
  for (let k = Math.floor((alt - 1300) / 100) * 100; k <= alt + 1300; k += 100) {
    const yy = CY - (k - alt) * FP; seg(x, [[A0, yy], [A0 + (k % 500 ? 7 : 11), yy]], WHT, 2);
    if (k % 500 === 0 && k >= 0) x.fillText(String(Math.round(k / 100)).padStart(3, '0'), A0 + 13, yy + 1);
  }
  if (s.altT != null) { const yy = CY - (s.altT - alt) * FP; if (yy > T0 && yy < T1) { x.strokeStyle = s.altMan ? CYN : MAG; x.lineWidth = 2.5; x.strokeRect(A0 + 2, yy - 10, 22, 20); } }
  if (s.gnd) { const yy = CY + alt * FP; x.fillStyle = RED; x.fillRect(A1 - 8, yy, 8, T1 - yy); }
  x.restore();
  seg(x, [[A0, T0], [A1, T0]], WHT, 2); seg(x, [[A0, T1], [A1, T1]], WHT, 2);
  x.fillStyle = '#000'; x.fillRect(A0 - 8, CY - 18, 58, 36); x.fillRect(A1 + 2, CY - 31, 34, 62);
  x.strokeStyle = YEL; x.lineWidth = 2.5; x.beginPath(); x.moveTo(A0 - 8, CY - 18); x.lineTo(A1 + 2, CY - 18); x.lineTo(A1 + 2, CY - 31); x.lineTo(A1 + 36, CY - 31); x.lineTo(A1 + 36, CY + 31); x.lineTo(A1 + 2, CY + 31); x.lineTo(A1 + 2, CY + 18); x.lineTo(A0 - 8, CY + 18); x.closePath(); x.stroke();
  tx(x, String(Math.floor(Math.max(0, alt) / 100)).padStart(3, ' '), A1 + 1, CY + 2, GRN, 28, 'right', 600);
  x.save(); x.beginPath(); x.rect(A1 + 3, CY - 30, 32, 60); x.clip(); const tens = (Math.max(0, alt) % 100) / 20;
  for (let q = -2; q <= 2; q++) { const vv = ((Math.round(tens) + q) * 20 + 100) % 100; tx(x, String(vv).padStart(2, '0'), A1 + 19, CY + 2 - q * 24 + (tens - Math.round(tens)) * 24, GRN, 19, 'center', 600); }
  x.restore();
  if (s.altT != null) tx(x, s.altT >= 10000 && !s.gnd ? 'FL' + Math.round(s.altT / 100) : String(s.altT), 405, 104, s.altMan ? CYN : MAG, 19, 'center', 600);
  /* Steigrate */
  x.fillStyle = TAPE; x.beginPath(); x.moveTo(470, 150); x.lineTo(486, 150); x.lineTo(504, 196); x.lineTo(504, 304); x.lineTo(486, 350); x.lineTo(470, 350); x.closePath(); x.fill();
  const vy = vv => { const a = Math.abs(vv), q = a <= 1000 ? a / 1000 * 46 : a <= 2000 ? 46 + (a - 1000) / 1000 * 30 : 76 + Math.min(1, (a - 2000) / 4000) * 20; return CY - Math.sign(vv) * q; };
  [-6000, -2000, -1000, -500, 500, 1000, 2000, 6000].forEach(vv => { const yy = vy(vv); seg(x, [[470, yy], [478, yy]], WHT, 2); if (Math.abs(vv) !== 500) tx(x, String(Math.abs(vv) / 1000), 464, yy + 1, WHT, 14, 'right', 600); });
  seg(x, [[466, CY], [480, CY]], YEL, 3);
  const vs = clamp(s.vs || 0, -6000, 6000); seg(x, [[530, CY], [472, vy(vs)]], Math.abs(vs) > 6000 ? AMB : GRN, 3.5);
  if (Math.abs(vs) >= 200) { const yy = clamp(vy(vs) + (vs > 0 ? -16 : 16), 130, 370); x.fillStyle = '#000'; x.fillRect(476, yy - 10, 30, 20); tx(x, String(Math.round(Math.abs(vs) / 100)).padStart(2, '0'), 491, yy + 1, GRN, 16, 'center', 600); }
  /* Kursband */
  const H0 = 150, H1 = 326, HY0 = 412, HY1 = 442, HP = 4.0, hdg = s.hdg;
  x.fillStyle = TAPE; x.fillRect(H0, HY0, H1 - H0, HY1 - HY0);
  x.save(); x.beginPath(); x.rect(H0, HY0, H1 - H0, HY1 - HY0); x.clip(); x.font = FNT(16, 600); x.textAlign = 'center'; x.fillStyle = WHT;
  for (let k = Math.floor((hdg - 30) / 5) * 5; k <= hdg + 30; k += 5) { const xx = CX + (k - hdg) * HP; seg(x, [[xx, HY0], [xx, HY0 + (k % 10 ? 6 : 10)]], WHT, 2); if (k % 10 === 0) x.fillText(String(((k % 360) + 360) % 360 / 10).padStart(2, '0'), xx, HY0 + 21); }
  x.restore(); seg(x, [[H0, HY0], [H1, HY0]], WHT, 2);
  x.fillStyle = YEL; x.fillRect(CX - 1.5, HY0 - 14, 3, 26);
  /* Flugmodus-Anzeige (FMA) */
  [104, 206, 308, 410].forEach(q => seg(x, [[q, 6], [q, 74]], '#7d838a', 2));
  (s.fma || []).forEach((col, i) => col && col.forEach((r, j) => { if (!r) return; const cx = (i === 4 ? 461 : 53 + i * 102) + (r[3] || 0); tx(x, r[0], cx, 22 + j * 24, r[1], r[0].length > 7 ? 15 : 17, 'center', 600); if (r[2]) { x.strokeStyle = WHT; x.lineWidth = 2; const w = x.measureText(r[0]).width + 10; x.strokeRect(cx - w / 2, 10 + j * 24, w, 24); } }));
  /* Höhenmessereinstellung */
  if (s.std) { tx(x, 'STD', 404, 404, CYN, 22, 'center', 600); x.strokeStyle = YEL; x.lineWidth = 2; x.strokeRect(380, 391, 48, 26); }
  else { tx(x, 'QNH', 386, 404, WHT, 16, 'center', 600); tx(x, '1013', 424, 404, CYN, 20, 'center', 600); }
  if (s.ils) { tx(x, 'ILS26R', 30, 462, MAG, 17, 'left', 600); tx(x, '109.50', 30, 484, MAG, 17, 'left', 600); tx(x, s.ils, 30, 506, MAG, 17, 'left', 600); }
  duEnd(d);
}

/* ---------- ND im ARC-Modus ---------- */
const ROUTE = [{ n: 'ABTOL', b: 271, d: 11 }, { n: 'RIBSU', b: 262, d: 28 }, { n: 'KOVAR', b: 248, d: 46 }, { n: 'ODLIM', b: 251, d: 70 }];
function drawND(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  const CX = 256, CY = 430, R = 336, hdg = s.hdg, rng = s.rng || 40, px = R / rng;
  const P = (b, dist) => { const r = (b - hdg) * D2R; return [CX + Math.sin(r) * dist * px, CY - Math.cos(r) * dist * px]; };
  if (s.wx) {
    x.save(); x.beginPath(); x.arc(CX, CY, R, -PI / 2 - 0.84, -PI / 2 + 0.84); x.lineTo(CX, CY); x.closePath(); x.clip();
    [[258, 33, 70, 0.55], [280, 24, 38, 0.4], [238, 30, 46, 0.45]].forEach((c, i) => { const p = P(c[0], c[1]), g = x.createRadialGradient(p[0], p[1], 2, p[0], p[1], c[2]); g.addColorStop(0, i ? '#e8d81e' : RED); g.addColorStop(0.35, '#d8c81c'); g.addColorStop(0.42, '#1fae3e'); g.addColorStop(1, 'rgba(20,150,50,0)'); x.globalAlpha = 0.8; x.fillStyle = g; x.beginPath(); x.ellipse(p[0], p[1], c[2], c[2] * c[3], 0.3 + i, 0, TAU); x.fill(); });
    x.globalAlpha = 1; x.restore();
  }
  x.strokeStyle = WHT; x.lineWidth = 2.5; x.beginPath(); x.arc(CX, CY, R, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke();
  x.lineWidth = 1.6; x.setLineDash([7, 9]); [0.25, 0.5, 0.75].forEach(f => { x.beginPath(); x.arc(CX, CY, R * f, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke(); }); x.setLineDash([]);
  [0.5, 0.75].forEach(f => tx(x, String(rng * f), CX - R * f * Math.sin(0.70) - 14, CY - R * f * Math.cos(0.70) + 4, CYN, 15, 'center', 500));
  x.font = FNT(16, 600);
  for (let a = Math.ceil((hdg - 50) / 5) * 5; a <= hdg + 50; a += 5) {
    if (Math.abs(a - hdg) > 49) continue; const r = (a - hdg - 90) * D2R, l = a % 10 === 0 ? 16 : 9, c = Math.cos(r), sn = Math.sin(r);
    seg(x, [[CX + R * c, CY + R * sn], [CX + (R - l) * c, CY + (R - l) * sn]], WHT, 2.5);
    if (a % 10 === 0) { const big = a % 30 === 0; tx(x, String(((a % 360) + 360) % 360 / 10), CX + (R - 34) * c, CY + (R - 34) * sn, WHT, big ? 22 : 17, 'center', 600); }
  }
  seg(x, [[CX, CY - R - 16], [CX, CY - R + 16]], YEL, 4);
  const tr = s.trk == null ? 0 : s.trk - hdg; { const r = (tr - 90) * D2R, a = [CX + (R + 6) * Math.cos(r), CY + (R + 6) * Math.sin(r)]; x.save(); x.translate(a[0], a[1]); x.rotate(tr * D2R); x.strokeStyle = GRN; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -8); x.lineTo(6, 0); x.lineTo(0, 8); x.lineTo(-6, 0); x.closePath(); x.stroke(); x.restore(); }
  /* Flugplan */
  x.save(); x.beginPath(); x.rect(0, 70, 512, CY - 30); x.clip();
  const pts = [[CX, CY]].concat(ROUTE.map(w => P(w.b, w.d)));
  x.strokeStyle = GRN; x.lineWidth = 3; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
  ROUTE.forEach((w, i) => { const p = pts[i + 1], c = i ? GRN : WHT; x.save(); x.translate(p[0], p[1]); x.rotate(PI / 4); x.strokeStyle = c; x.lineWidth = 2.5; x.strokeRect(-6, -6, 12, 12); x.restore(); tx(x, w.n, p[0] + 14, p[1] - 12, c, 17, 'left', 600); });
  x.restore();
  /* Flugzeugsymbol */
  x.strokeStyle = YEL; x.lineWidth = 4; x.beginPath(); x.moveTo(CX, CY - 22); x.lineTo(CX, CY + 24); x.moveTo(CX - 22, CY - 4); x.lineTo(CX + 22, CY - 4); x.moveTo(CX - 9, CY + 20); x.lineTo(CX + 9, CY + 20); x.stroke();
  /* Daten oben links und rechts */
  tx(x, 'GS', 10, 20, WHT, 17); tx(x, String(Math.round(s.gs)).padStart(3, ' '), 40, 20, GRN, 21, 'left', 600); tx(x, 'TAS', 100, 20, WHT, 17); tx(x, String(Math.round(s.tas)).padStart(3, ' '), 140, 20, GRN, 21, 'left', 600);
  if (s.air) { tx(x, '248/34', 10, 46, GRN, 19, 'left', 600); x.save(); x.translate(26, 76); x.rotate((248 + 180 - hdg) * D2R); seg(x, [[0, -16], [0, 16]], GRN, 2.5); tri(x, 0, 18, -5, 8, 5, 8, GRN, true); x.restore(); }
  const w0 = ROUTE[0]; tx(x, w0.n, 498, 20, WHT, 19, 'right', 600); tx(x, w0.b + '°', 498, 44, GRN, 19, 'right', 600); tx(x, String(w0.d), 462, 68, GRN, 20, 'right', 600); tx(x, 'NM', 498, 68, CYN, 16, 'right'); tx(x, '10:42', 498, 92, WHT, 18, 'right', 600);
  tx(x, 'VOR1', 10, 470, WHT, 16); tx(x, 'TRA', 10, 492, WHT, 17, 'left', 600); tx(x, 'ADF2', 502, 470, WHT, 16, 'right'); tx(x, 'KLO', 502, 492, WHT, 17, 'right', 600);
  if (s.wx) tx(x, 'WXR', 256, 500, GRN, 15, 'center', 500);
  duEnd(d);
}

/* ---------- E/WD: Triebwerke, Kraftstoff, Klappen, Memos ---------- */
function dial(x, cx, cy, r, a0, a1, f, red, val, big) {
  x.strokeStyle = WHT; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, r, a0, a1); x.stroke();
  if (red) { x.strokeStyle = RED; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, r, a0 + (a1 - a0) * red, a1); x.stroke(); }
  const a = a0 + (a1 - a0) * clamp(f, 0, 1); seg(x, [[cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.18], [cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4)]], GRN, 4);
  if (val != null) { x.strokeStyle = '#8b9096'; x.lineWidth = 2; const w = big ? 76 : 58; x.strokeRect(cx + 4, cy + 4, w, big ? 32 : 26); tx(x, val, cx + 4 + w - 5, cy + (big ? 21 : 18), GRN, big ? 25 : 20, 'right', 600); }
}
function drawEWD(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  const gx = [128, 384];
  for (let i = 0; i < 2; i++) {
    const n1 = s.n1[i], n2 = s.n2[i], run = n2 > 0.5, egt = n2 > 0.05 ? Math.round(340 + n1 * 520 + (1 - n1) * n2 * 80) : 22;
    const a0 = 150 * D2R, a1 = 360 * D2R;
    for (let k = 0; k <= 10; k += 5) { const a = a0 + (a1 - a0) * k / 11; seg(x, [[gx[i] + Math.cos(a) * 66, 96 + Math.sin(a) * 66], [gx[i] + Math.cos(a) * 56, 96 + Math.sin(a) * 56]], WHT, 2.5); if (k) tx(x, String(k), gx[i] + Math.cos(a) * 44, 96 + Math.sin(a) * 44, WHT, 16, 'center', 600); }
    dial(x, gx[i], 96, 66, a0, a1, n1 * 100 / 110, 101 / 110, (n1 * 100).toFixed(1), true);
    if (run) { const a = a0 + (a1 - a0) * clamp(s.thr * 0.95 + 0.2, 0, 1) * 0.96; x.strokeStyle = CYN; x.lineWidth = 2.5; x.beginPath(); x.arc(gx[i] + Math.cos(a) * 72, 96 + Math.sin(a) * 72, 5, 0, TAU); x.stroke(); }
    dial(x, gx[i], 206, 46, PI, TAU, (egt - 0) / 1100, 1060 / 1100, String(egt), false);
    tx(x, (n2 * 100).toFixed(1), gx[i] + 40, 280, GRN, 23, 'right', 600);
    tx(x, String(run ? Math.round(300 + n1 * 2300) : 0), gx[i] + 40, 312, GRN, 23, 'right', 600);
    if (!run && n2 > 0.02) { x.strokeStyle = '#8b9096'; x.lineWidth = 2; x.strokeRect(gx[i] - 40, 266, 86, 28); }
  }
  tx(x, 'N1', 256, 82, WHT, 19, 'center', 600); tx(x, '%', 256, 106, CYN, 18, 'center'); tx(x, 'EGT', 256, 196, WHT, 19, 'center', 600); tx(x, '°C', 256, 220, CYN, 18, 'center');
  tx(x, 'N2', 256, 270, WHT, 18, 'center', 600); tx(x, '%', 256, 291, CYN, 16, 'center'); tx(x, 'FF', 256, 314, WHT, 18, 'center', 600); tx(x, 'KG/H', 256, 335, CYN, 15, 'center');
  if (s.lim) { tx(x, s.lim[0], 498, 20, CYN, 19, 'right', 600); tx(x, s.lim[1], 498, 44, GRN, 21, 'right', 600); }
  tx(x, 'FOB :', 14, 362, WHT, 18, 'left', 600); tx(x, String(s.fob), 160, 362, GRN, 23, 'right', 600); tx(x, 'KG', 168, 362, CYN, 16);
  /* Vorflügel- und Klappenanzeige */
  const fx = 400, fy = 318; x.fillStyle = '#cfd4d8'; x.beginPath(); x.moveTo(fx - 18, fy); x.lineTo(fx + 18, fy - 4); x.lineTo(fx + 18, fy + 4); x.closePath(); x.fill();
  tx(x, 'S', fx - 70, fy - 8, WHT, 17, 'center', 600); tx(x, 'F', fx + 78, fy - 8, WHT, 17, 'center', 600);
  for (let k = 1; k <= 3; k++) { x.fillStyle = WHT; x.fillRect(fx - 20 - k * 14, fy + 3 + k * 5, 3, 3); }
  for (let k = 1; k <= 4; k++) { x.fillStyle = WHT; x.fillRect(fx + 20 + k * 13, fy + 3 + k * 6, 3, 3); }
  const sl = s.slat, fl = s.flap; tri(x, fx - 20 - sl * 42, fy + 4 + sl * 15, fx - 32 - sl * 42, fy + sl * 15, fx - 28 - sl * 42, fy + 10 + sl * 15, GRN, true); tri(x, fx + 20 + fl * 52, fy + 4 + fl * 24, fx + 32 + fl * 52, fy + fl * 24, fx + 28 + fl * 52, fy + 10 + fl * 24, GRN, true);
  if (s.conf !== '0') tx(x, s.conf, fx, fy + 38, CYN, 21, 'center', 600);
  /* Trennlinien und Memos */
  seg(x, [[8, 386], [312, 386]], WHT, 2); seg(x, [[338, 386], [504, 386]], WHT, 2); seg(x, [[325, 396], [325, 504]], WHT, 2);
  (s.memo || []).forEach((m, i) => tx(x, m[0], i < 5 ? 14 : 340, 410 + (i % 5) * 22, m[1], 18, 'left', 600));
  duEnd(d);
}

/* ---------- SD: Hydraulikseite bzw. Türseite, darunter die ständigen Daten ---------- */
function sdBottom(x, s) {
  seg(x, [[0, 452], [512, 452]], WHT, 2); [170, 340].forEach(q => seg(x, [[q, 452], [q, 512]], WHT, 2));
  tx(x, 'TAT', 10, 470, WHT, 16); tx(x, (s.tat > 0 ? '+' : '') + s.tat, 104, 470, GRN, 18, 'right', 600); tx(x, '°C', 110, 470, CYN, 15);
  tx(x, 'SAT', 10, 496, WHT, 16); tx(x, (s.sat > 0 ? '+' : '') + s.sat, 104, 496, GRN, 18, 'right', 600); tx(x, '°C', 110, 496, CYN, 15);
  tx(x, '10', 228, 484, GRN, 22, 'right', 600); tx(x, 'H', 244, 484, CYN, 16, 'center'); tx(x, '42', 260, 484, GRN, 22, 'left', 600);
  tx(x, 'GW', 352, 484, WHT, 16); tx(x, String(s.gw), 470, 484, GRN, 21, 'right', 600); tx(x, 'KG', 476, 484, CYN, 15);
}
function drawSD(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  if (s.page === 'door') {
    tx(x, 'DOOR/OXY', 18, 26, WHT, 21, 'left', 600); seg(x, [[18, 40], [124, 40]], WHT, 2);
    x.strokeStyle = WHT; x.lineWidth = 2.5; x.beginPath(); x.moveTo(256, 54); x.bezierCurveTo(300, 60, 306, 110, 306, 150); x.lineTo(306, 360); x.lineTo(286, 420); x.lineTo(226, 420); x.lineTo(206, 360); x.lineTo(206, 150); x.bezierCurveTo(206, 110, 212, 60, 256, 54); x.stroke();
    [[120, 'FWD', 0], [190, '', 1], [262, '', 1], [384, 'AFT', 0]].forEach((q, i) => [-1, 1].forEach(sd => { const open = s.doors[0] && i === 0 && sd < 0; x.fillStyle = open ? AMB : GRN; x.fillRect(256 + sd * 56 - 6, q[0], 12, q[2] ? 16 : 26); if (open) tx(x, 'CABIN', 256 - 120, q[0] + 13, AMB, 17, 'center', 600); }));
    [[166, 'CARGO', 1], [320, 'CARGO', 2]].forEach(q => { const open = s.doors[q[2]]; x.fillStyle = open ? AMB : GRN; x.fillRect(256 + 50 - 8, q[0], 16, 28); if (open) tx(x, q[1], 256 + 114, q[0] + 14, AMB, 17, 'center', 600); });
    tx(x, 'CKPT OXY', 360, 74, WHT, 16, 'left', 600); tx(x, '1850', 400, 98, GRN, 19, 'left', 600); tx(x, 'PSI', 452, 98, CYN, 15);
    sdBottom(x, s); return duEnd(d);
  }
  tx(x, 'HYD', 20, 26, WHT, 22, 'left', 600); seg(x, [[20, 40], [66, 40]], WHT, 2);
  const cx = [98, 256, 414], nm = ['GREEN', 'BLUE', 'YELLOW'];
  for (let i = 0; i < 3; i++) {
    const p = s.hyd[i], ok = p > 1450, col = ok ? GRN : AMB, X = cx[i];
    tx(x, nm[i], X, 62, col, 20, 'center', 600);
    x.lineWidth = 2.5; tri(x, X, 76, X - 11, 94, X + 11, 94, col, ok);
    tx(x, String(Math.round(p / 50) * 50), X, 116, col, 22, 'center', 600);
    seg(x, [[X, 130], [X, 300]], col, 3);
    const pumpY = i === 1 ? 240 : 230, on = i === 0 ? s.eng[0] : i === 2 ? s.eng[1] : s.bluePump;
    x.strokeStyle = on ? GRN : AMB; x.lineWidth = 2.5; x.fillStyle = '#000'; x.fillRect(X - 19, pumpY - 19, 38, 38); x.strokeRect(X - 19, pumpY - 19, 38, 38);
    if (on) seg(x, [[X, pumpY - 19], [X, pumpY + 19]], GRN, 3); else seg(x, [[X - 11, pumpY], [X + 11, pumpY]], AMB, 3);
    tx(x, i === 1 ? 'ELEC' : String(i ? 2 : 1), X + (i === 1 ? 0 : i ? 34 : -34), i === 1 ? pumpY + 34 : pumpY, WHT, i === 1 ? 16 : 20, 'center', 600);
    x.strokeStyle = GRN; x.lineWidth = 2.5; x.beginPath(); x.arc(X, 330, 12, 0, TAU); x.stroke(); seg(x, [[X, 318], [X, 342]], GRN, 2.5);
    x.strokeStyle = WHT; x.lineWidth = 2; x.strokeRect(X - 9, 362, 18, 70); const lv = i === 1 ? 0.62 : 0.74; x.fillStyle = GRN; x.fillRect(X - 7, 362 + 70 * (1 - lv), 14, 3);
    seg(x, [[X, 342], [X, 362]], col, 3);
  }
  const ptuC = s.ptu ? GRN : WHT; seg(x, [[cx[0], 176], [cx[1] - 26, 176]], ptuC, 2.5); seg(x, [[cx[1] + 26, 176], [cx[2], 176]], ptuC, 2.5);
  tx(x, 'PTU', cx[1], 176, ptuC, 17, 'center', 600); x.lineWidth = 2.5; tri(x, cx[0] + 40, 176, cx[0] + 54, 168, cx[0] + 54, 184, ptuC, s.ptu); tri(x, cx[2] - 40, 176, cx[2] - 54, 168, cx[2] - 54, 184, ptuC, s.ptu);
  tx(x, 'RAT', cx[1] - 50, 198, s.rat ? GRN : WHT, 16, 'center', 600); x.strokeStyle = s.rat ? GRN : WHT; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx[1] - 24, 190); x.lineTo(cx[1] - 8, 206); x.moveTo(cx[1] - 24, 206); x.lineTo(cx[1] - 8, 190); x.stroke(); seg(x, [[cx[1] - 8, 198], [cx[1], 198]], s.rat ? GRN : WHT, 2.5);
  const ye = s.yelec; tx(x, 'ELEC', cx[2] + 64, 268, WHT, 16, 'center', 600); x.strokeStyle = ye ? GRN : WHT; x.lineWidth = 2.5; x.beginPath(); x.arc(cx[2] + 64, 244, 13, 0, TAU); x.stroke(); seg(x, [[cx[2] + 51, 244], [cx[2], 244]], ye ? GRN : WHT, 2.5); if (ye) tx(x, 'ON', cx[2] + 64, 222, GRN, 15, 'center', 600);
  sdBottom(x, s); duEnd(d);
}

/* ---------- MCDU: Flugplanseite ---------- */
function drawMCDU(d) {
  const x = duBegin(d), L = (i, s, col, sz, al) => tx(x, s, al === 'right' ? 504 : al === 'center' ? 256 : 8, 28 + i * 27.2, col, sz || 22, al || 'left', 500);
  L(0, 'FROM', WHT, 18, 'left'); x.fillStyle = WHT; x.font = FNT(22, 500); x.textAlign = 'center'; x.fillText('EDDM', 256, 28);
  L(1, ' FROM', WHT, 16); L(1, 'UTC  SPD/ALT ', WHT, 16, 'right');
  L(2, 'EDDM26R', GRN); L(2, '1018  ---/ 1487', GRN, 22, 'right');
  L(3, ' C262°', GRN, 16); L(3, '6NM   ', WHT, 16, 'right');
  L(4, 'ABTOL', WHT); L(4, '1022  210/ FL110', GRN, 22, 'right');
  L(5, ' C258°', GRN, 16); L(5, '17NM  ', WHT, 16, 'right');
  L(6, 'RIBSU', GRN); L(6, '1026  250/ FL180', GRN, 22, 'right');
  L(7, ' C246°', GRN, 16); L(7, '18NM  ', WHT, 16, 'right');
  L(8, 'KOVAR', GRN); L(8, '1030  .78/ FL350', GRN, 22, 'right');
  L(9, ' C252°', GRN, 16); L(9, '24NM  ', WHT, 16, 'right');
  L(10, 'ODLIM', GRN); L(10, '1034  .78/ FL350', GRN, 22, 'right');
  L(11, ' DEST    UTC   DIST  EFOB', WHT, 16);
  L(12, 'LIRF26  1158    482   7.4', WHT, 22);
  x.fillStyle = '#000'; L(13, '', WHT);
  duEnd(d);
}

/* ---------- Bereitschaftsinstrument (ISIS) ---------- */
function drawISIS(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  x.save(); x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); x.translate(128, 120); x.rotate(-s.roll); const py = s.pitch * 4;
  x.fillStyle = '#2a8de4'; x.fillRect(-300, py - 400, 600, 400); x.fillStyle = '#87522a'; x.fillRect(-300, py, 600, 400); seg(x, [[-300, py], [300, py]], WHT, 2);
  for (let k = -2; k <= 2; k++) if (k) seg(x, [[-14 * (k % 2 ? 1 : 2), py - k * 20], [14 * (k % 2 ? 1 : 2), py - k * 20]], WHT, 2);
  x.restore();
  x.fillStyle = '#4b5159'; x.fillRect(0, 0, 50, 230); x.fillRect(206, 0, 50, 230);
  tx(x, String(Math.round(Math.max(30, s.ias))), 46, 120, WHT, 22, 'right', 600); tx(x, String(Math.round(s.alt / 10) * 10), 252, 120, WHT, 18, 'right', 600);
  x.strokeStyle = YEL; x.lineWidth = 2; x.strokeRect(2, 106, 46, 28); x.strokeRect(208, 106, 46, 28);
  seg(x, [[74, 120], [108, 120], [108, 132]], YEL, 5); seg(x, [[182, 120], [148, 120], [148, 132]], YEL, 5); x.fillStyle = YEL; x.fillRect(124, 116, 8, 8);
  x.fillStyle = '#000'; x.fillRect(0, 230, 256, 26); tx(x, s.std ? 'STD' : '1013 HPA', 128, 243, CYN, 17, 'center', 600);
  duEnd(d);
}

/* ---------- FCU-Fenster (orange Flüssigkristall-Ziffern) ---------- */
const FCU_W = [[0, 200], [212, 412], [424, 744], [756, 1024]];
function drawFCU(s) {
  const d = DU.fcu, x = duBegin(d), O = '#ffab2e', OD = '#3a2508';
  FCU_W.forEach(w => { x.fillStyle = '#100c06'; x.fillRect(w[0], 0, w[1] - w[0], 128); });
  const lab = (t, px, on) => tx(x, t, px, 22, on ? O : OD, 20, 'center', 600);
  const big = (t, px) => tx(x, t, px, 82, O, 58, 'center', 600);
  const dot = px => { x.fillStyle = O; x.beginPath(); x.arc(px, 82, 9, 0, TAU); x.fill(); };
  lab('SPD', 50, true); lab('MACH', 140, false); if (s.spd == null) { big('---', 92); dot(170); } else big(String(s.spd), 100);
  lab('HDG', 260, true); lab('TRK', 318, false); lab('LAT', 376, true); if (s.hdg == null) { big('---', 300); dot(382); } else big(String(s.hdg).padStart(3, '0'), 312);
  lab('ALT', 470, true); seg(x, [[500, 22], [560, 22]], O, 3); lab('LVL/CH', 620, true); seg(x, [[674, 22], [730, 22]], O, 3); big(String(s.alt).padStart(5, '0'), 570); if (s.altMan === false) dot(716);
  lab('V/S', 800, true); lab('FPA', 860, false); big(s.vs == null ? '-----' : (s.vs >= 0 ? '+' : '-') + String(Math.abs(s.vs / 100)).padStart(2, '0') + 'oo', 890);
  duEnd(d);
}
/* ====================== COCKPIT: WERKZEUG FÜR BEDIENFELDER ======================
   Ein Bedienfeld ist eine Fläche (W x H in m) mit eigener Canvas-Textur, gezeichnet in Millimetern
   (x nach rechts, y nach unten, Ursprung oben links). Tasten, Drehknöpfe und Kippschalter entstehen
   zusätzlich als 3D-Körper. Deren UV-Koordinaten kommen aus der Lage auf der Fläche, so liegt die
   gezeichnete Beschriftung genau auf den Kappen. Lokale Achsen: X nach rechts, Y nach oben, Z aus der Fläche.
   Die Fläche kann eben sein oder einem Streckenzug folgen (Instrumentenbrett, Blendschutz). */
const FONT_P = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const PANC = '#5d6c7a', PAND = '#4a5662', GLC = '#23272c', LGD = '#eef1f3', DIM = '#5f666e';
const LB = '#3cb2ff', LG = '#38e070', LA = '#ffa21f', LR = '#ff3b30', LW = '#f4f6f8';
const TXK = LOW ? 0.62 : 1;
const pfont = (sz, w) => (w || 600) + ' ' + sz + 'px ' + FONT_P;

/* Der Pilotenplatz ist in der früheren Lage konstruiert und sitzt als Ganzes 74 cm weiter vorne (Frontscheibe nach dem Airbus-Bild).
   Lokale Koordinaten = Welt minus CKDX. Rumpfmasse fragt man mit ckW und ckY an der lokalen Station ab; Teile an der Rückwand bleiben
   an ihrem Platz in der Welt und bekommen deshalb RW dazu. */
const CKDX = -0.74, RW = -CKDX;
const ckW = (x, y, ins) => halfW(x + CKDX, y, ins), ckY = (x, z) => yOfZ(x + CKDX, z, true);
c = comp({
  id: 'cockpit', name: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x5b6b7c, clip: true, cast: true, recv: true, anchor: [2.4, 1.0, 0.85],
  text: 'Two pilots fly with sidesticks instead of control columns; their inputs go to the flight control computers (fly-by-wire). Six identical screens show attitude (PFD), navigation (ND) and in the middle the ECAM system monitoring with engine display and system pages. The glareshield holds the autopilot control unit (FCU) and the EFIS control panels, the centre pedestal the thrust levers, flap and speed brake levers, trim wheels and the flight management input units (MCDU), and overhead is the overhead panel with the system switches. Following the dark cockpit principle, only what differs from normal is lit there. Displays, levers and push-buttons in the model follow the state of the aircraft.',
  facts: [['Crew', '2 pilots, 2 observer seats'], ['Displays', '6 screens (2 PFD, 2 ND, 2 ECAM) and a standby instrument'], ['Controls', 'Sidesticks, Fly-by-Wire'], ['Thrust levers', 'not motorised, fixed detents (CL, FLX/MCT, TOGA)'], ['Door', 'armoured, with access control']],
  parts: ['Instrument panel', 'Screens', 'Glareshield with FCU', 'Centre pedestal', 'Thrust levers', 'MCDU', 'Overhead panel', 'Sidesticks', 'Pilot seats', 'Cockpit door']
});
c.g.position.x = CKDX;
const CKM = {
  S: c.m(0x56646f, { metal: 0.1, rough: 0.7 }), SD: c.m(0x434e58, { metal: 0.1, rough: 0.75 }), G: c.m(0x202428, { metal: 0.05, rough: 0.86 }),
  BZ: c.m(0x1b1e22, { metal: 0.3, rough: 0.45 }), MET: c.m(0xc3c9cf, { metal: 0.9, rough: 0.28 }), BLK: c.m(0x16191c, { metal: 0.15, rough: 0.5 }),
  GRIP: c.m(0x2a2e33, { metal: 0.1, rough: 0.55 }), RED: c.m(0xd4231c, { metal: 0.05, rough: 0.45 }), WH: c.m(0xdfe3e6, { metal: 0.05, rough: 0.5 }),
  GLASS: c.m(0x05080b, { metal: 0, rough: 0.12, op: 0.16, side: T.FrontSide, env: 1.2 })
};
const CK = { mov: {}, lit: {} };
const ckReg = (o, key, v) => { (o[key] = o[key] || []).push(v); };

function uvLoc(g, P) {
  const p = g.attributes.position, a = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { a[i * 2] = p.getX(i) / P.W; a[i * 2 + 1] = p.getY(i) / P.H; }
  g.setAttribute('uv', new T.BufferAttribute(a, 2)); return g;
}
function Panel(W, H, ppm, bg) {
  const P = { W, H, WM: W * 1000, HM: H * 1000, items: [] };
  const cw = Math.max(8, Math.round(P.WM * ppm * TXK)), ch = Math.max(8, Math.round(P.HM * ppm * TXK));
  P.cv = document.createElement('canvas'); P.cv.width = cw; P.cv.height = ch; P.k = cw / P.WM;
  const x = P.x = P.cv.getContext('2d'); x.scale(cw / P.WM, ch / P.HM);
  x.fillStyle = bg || PANC; x.fillRect(0, 0, P.WM, P.HM); x.textBaseline = 'middle'; x.lineCap = 'round'; x.lineJoin = 'round';
  P.plane = (O, u, v) => stripOf(P, [O.clone(), O.clone().addScaledVector(u, W)], [O.clone().addScaledVector(v, H), O.clone().addScaledVector(u, W).addScaledVector(v, H)]);
  return P;
}
/* Fläche entlang zweier Streckenzüge (Unter- und Oberkante, gleiche Punktzahl) */
function stripOf(P, bot, top) {
  const s = [0]; for (let i = 1; i < bot.length; i++) s.push(s[i - 1] + (bot[i].distanceTo(bot[i - 1]) + top[i].distanceTo(top[i - 1])) / 2);
  const k = P.W / s[s.length - 1]; for (let i = 0; i < s.length; i++) s[i] *= k;
  P.s = s; P.bot = bot; P.top = top;
  P.seg = X => { let i = 0; while (i < s.length - 2 && X > s[i + 1]) i++; return i; };
  P.pt = (X, Y) => { const i = P.seg(X), f = (X - s[i]) / (s[i + 1] - s[i]); const b = bot[i].clone().lerp(bot[i + 1], f), t = top[i].clone().lerp(top[i + 1], f); return b.lerp(t, Y / P.H); };
  P.frameAt = (X, Y) => {
    const i = P.seg(X), u = bot[i + 1].clone().sub(bot[i]).normalize();
    const v = top[i].clone().add(top[i + 1]).sub(bot[i]).sub(bot[i + 1]); v.addScaledVector(u, -v.dot(u)).normalize();
    const n = V().crossVectors(u, v), p = P.pt(X, Y);
    return new T.Matrix4().makeBasis(u, v, n).setPosition(p.addScaledVector(u, -X).addScaledVector(v, -Y));
  };
  return P;
}
/* Fläche an der Cockpitwand beschneiden: je Zeile wird X auf den Bereich innerhalb der Verkleidung begrenzt */
function clipPlate(P, rows, ins) {
  const Ys = range(0, P.H, rows || 6), inW = (X, Y) => { const p = P.pt(X, Y); return Math.abs(p.z) <= ckW(p.x, p.y, ins == null ? 0.072 : ins); };
  const lim = Ys.map(Y => [0, P.W].map(e => { let a = P.W / 2, b = e; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (inW(m, Y)) a = m; else b = m; } return a; }));
  const Xs = uniq(P.s.concat(range(0, P.W, Math.max(1, Math.ceil(P.W / 0.05))))), cx = (X, Y) => { const l = lim[Ys.indexOf(Y)]; return clamp(X, l[0], l[1]); };
  return gridGeo(Xs, Ys, (X, Y) => P.pt(cx(X, Y), Y).toArray(), { uv: (X, Y) => [cx(X, Y) / P.W, Y / P.H] });
}
const plateGeo = (P, d) => gridGeo(uniq(P.s.concat(range(0, P.W, Math.max(1, Math.ceil(P.W / (d || 0.25)))))), [0, P.H], (X, Y) => P.pt(X, Y).toArray(), { uv: (X, Y) => [X / P.W, Y / P.H] });
/* 3D-Teil vormerken: kind base | lit | met | blk | grip | red | wh | bz | dyn */
function pItem(P, g, X, Y, kind, ex) { if (kind === 'base' || kind === 'lit' || (ex && ex.uv)) uvLoc(g, P); P.items.push(Object.assign({ g, X, Y, kind }, ex || {})); return g; }
function buildPanel(P, name, o) {
  o = o || {};
  if (!P.mB) {
    const t = P.tex = new T.CanvasTexture(P.cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI;
    P.mB = c.m(0xffffff, { map: t, metal: 0.04, rough: o.rough || 0.64 });
    P.mL = c.m(0xffffff, { map: t, metal: 0, rough: 0.35 }); P.mL.emissiveMap = t; P.mL.emissive = new T.Color(0xffffff); P.mL.emissiveIntensity = 1.15;
  }
  const L = { base: [o.plate === false ? null : (P.plateG ? P.plateG() : plateGeo(P))], lit: [], met: [], blk: [], grip: [], red: [], wh: [], bz: [] };
  const MM = { base: P.mB, lit: P.mL, met: CKM.MET, blk: CKM.BLK, grip: CKM.GRIP, red: CKM.RED, wh: CKM.WH, bz: CKM.BZ };
  P.items.forEach(it => {
    const M = P.frameAt(it.X, it.Y);
    if (it.kind !== 'dyn') { L[it.kind].push(it.g.clone().applyMatrix4(M)); return; }
    if (it.type === 'light') {
      const m = P.mL.clone(); m.userData.on = 0; c.add(it.g.clone().applyMatrix4(M), m, null, name, { cast: false }); ckReg(CK.lit, it.key, m); setLit(m, false); return;
    }
    if (it.type === 'tex') { c.add(it.g.clone().applyMatrix4(M), it.m, null, name, { cast: false }); return; }
    /* bewegliches Teil: äussere Gruppe trägt Lage auf der Fläche und Drehpunkt, innere Gruppe dreht bzw. verschiebt */
    const og = new T.Group(); og.matrixAutoUpdate = false; og.matrix.copy(M).multiply(new T.Matrix4().makeTranslation(it.px, it.py, it.pz || 0)); c.g.add(og);
    const ig = new T.Group(); og.add(ig);
    (it.parts || [[it.g, it.m || 'met']]).forEach(pp => c.add(pp[0], MM[pp[1]] || pp[1], ig, name, { cast: false }));
    ckReg(CK.mov, it.key, ig); if (it.init) it.init(ig);
  });
  Object.keys(L).forEach(k => { const list = L[k].filter(Boolean); if (list.length) c.add(merge(list), MM[k], null, name, { cast: k === 'base' && !o.noCast }); });
}
function setLit(m, on) { if (m.userData.on === on) return; m.userData.on = on; m.color.setScalar(on ? 1 : 0.3); m.emissiveIntensity = on ? 1.25 : 0; }

/* ---------- Zeichenhilfen (Millimeter) ---------- */
function ptx(P, s, x, y, sz, col, al, w, font) { const c2 = P.x; c2.font = (w || 600) + ' ' + sz + 'px ' + (font || FONT_P); c2.fillStyle = col || LGD; c2.textAlign = al || 'center'; c2.fillText(s, x, y); }
function pln(P, pts, col, lw) { const c2 = P.x; c2.strokeStyle = col || LGD; c2.lineWidth = lw || 0.6; c2.beginPath(); pts.forEach((p, i) => i ? c2.lineTo(p[0], p[1]) : c2.moveTo(p[0], p[1])); c2.stroke(); }
function prr(c2, x, y, w, h, r) { c2.beginPath(); c2.moveTo(x + r, y); c2.arcTo(x + w, y, x + w, y + h, r); c2.arcTo(x + w, y + h, x, y + h, r); c2.arcTo(x, y + h, x, y, r); c2.arcTo(x, y, x + w, y, r); c2.closePath(); }
function shade(P, fn, blur, a) { const c2 = P.x; c2.save(); c2.shadowColor = 'rgba(0,0,0,' + (a || 0.62) + ')'; c2.shadowBlur = (blur || 2.2) * P.k; c2.shadowOffsetY = 0.7 * P.k; fn(c2); c2.restore(); }
function noise(P, x, y, w, h, n, a) { const c2 = P.x; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { c2.fillStyle = r() < 0.5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(0,0,0,' + a + ')'; c2.fillRect(x + r() * w, y + r() * h, 0.5 + r() * 1.2, 0.5 + r() * 1.2); } }
/* Modulplatte mit Schrauben, Kantenlicht und Überschrift */
function mod(P, x, y, w, h, title, o) {
  o = o || {}; const c2 = P.x;
  c2.fillStyle = o.col || PANC; c2.fillRect(x, y, w, h);
  c2.fillStyle = 'rgba(255,255,255,0.10)'; c2.fillRect(x, y, w, 0.8); c2.fillRect(x, y, 0.8, h);
  c2.fillStyle = 'rgba(0,0,0,0.34)'; c2.fillRect(x, y + h - 0.8, w, 0.8); c2.fillRect(x + w - 0.8, y, 0.8, h);
  if (!o.ns) [[x + 3.2, y + 3.2], [x + w - 3.2, y + 3.2], [x + 3.2, y + h - 3.2], [x + w - 3.2, y + h - 3.2]].forEach(p => { c2.fillStyle = '#38424c'; c2.beginPath(); c2.arc(p[0], p[1], 1.4, 0, TAU); c2.fill(); c2.strokeStyle = '#9aa6b0'; c2.lineWidth = 0.35; c2.beginPath(); c2.moveTo(p[0] - 0.9, p[1] - 0.4); c2.lineTo(p[0] + 0.9, p[1] + 0.4); c2.stroke(); });
  if (title) {
    const ts = o.ts || 4, ty = y + (o.ty || 5.5); ptx(P, title, x + w / 2, ty, ts, LGD, 'center', 700);
    if (o.tl !== false) { c2.font = pfont(ts, 700); const tw = c2.measureText(title).width; if (w > tw + 24) { pln(P, [[x + 7, ty], [x + w / 2 - tw / 2 - 2.5, ty]], LGD, 0.45); pln(P, [[x + w / 2 + tw / 2 + 2.5, ty], [x + w - 7, ty]], LGD, 0.45); } }
  }
}
/* Airbus-Leuchttaste: zwei Leuchtfelder (oben, unten). o.t / o.b: Text; o.tc / o.bc: Farbe;
   o.tl / o.bl: leuchtet immer; o.tk / o.bk: Schlüssel für Zustandsanzeige */
function pb(P, x, y, o) {
  o = o || {}; const k = P.pbS || 1, h0 = o.h || 13, w = (o.w || 13) * k, h = h0 * k, c2 = P.x, fs = (o.fs || Math.min(3.1, (o.w || 13) / 4.3)) * k;
  shade(P, q => { q.fillStyle = '#0c0e10'; q.fillRect(x - w / 2 - 0.8, y - h / 2 - 0.8, w + 1.6, h + 1.6); });
  if (o.lens) { c2.fillStyle = o.lens; c2.fillRect(x - w / 2 + 0.9, y - h / 2 + 0.9, w - 1.8, h - 1.8); }
  c2.strokeStyle = '#2a2e33'; c2.lineWidth = 0.5; c2.strokeRect(x - w / 2 + 0.6, y - h / 2 + 0.6, w - 1.2, h - 1.2);
  if (o.lab) { const ld = o.ld || 3.0; ptx(P, o.lab, x, ld < 0 ? y + h / 2 + (-ld - h0) : y - h / 2 - ld, o.ls || 2.9, LGD, 'center', 700); }
  if (o.guard) { c2.strokeStyle = o.guard === true ? '#c92a22' : o.guard; c2.lineWidth = 0.9; c2.strokeRect(x - w / 2 - 2.6, y - h / 2 - 2.6, w + 5.2, h + 5.2); }
  const half = (txt, col, lit, key, dy) => {
    const yy = y + dy * h / 4;
    if (txt) {
      if (txt === '|') { c2.fillStyle = lit || key ? col : DIM; c2.fillRect(x - w * 0.28, yy - 0.7, w * 0.56, 1.4); }
      else ptx(P, txt, x, yy + 0.2, o.big ? fs * 1.25 : fs, o.ink ? (o.ink === true ? LGD : o.ink) : lit || key ? col : DIM, 'center', 700);
    }
    const d = (o.d || 4) / 1000, g = new T.BoxGeometry(w / 1000, h / 2000, d); g.translate(x / 1000, P.H - yy / 1000, d / 2);
    pItem(P, g, x / 1000, P.H - yy / 1000, key ? 'dyn' : lit ? 'lit' : 'base', key ? { type: 'light', key, uv: true } : null);
  };
  half(o.t, o.tc || LA, o.tl, o.tk, -1); half(o.b, o.bc || LW, o.bl, o.bk, 1);
}
/* Drehknopf mit Zeiger, Skalenmarken und Schürze */
function knob(P, x, y, r, o) {
  o = o || {}; const c2 = P.x;
  if (o.marks) o.marks.forEach(m => { const a = (m[0] - 90) * D2R, r0 = r * 1.22 + 1.2; pln(P, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * (r0 + 2.4), y + Math.sin(a) * (r0 + 2.4)]], LGD, 0.55); if (m[1]) ptx(P, m[1], x + Math.cos(a) * (r0 + 4 + (o.mo || 3.6)), y + Math.sin(a) * (r0 + 4 + (o.mo || 3.6)), o.ms || 2.7, LGD, 'center', 600); });
  shade(P, q => { q.fillStyle = '#111316'; q.beginPath(); q.arc(x, y, r * 1.24 + 0.6, 0, TAU); q.fill(); });
  const g = c2.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, o.col ? o.col[0] : '#3a3f45'); g.addColorStop(1, o.col ? o.col[1] : '#15171a'); c2.fillStyle = g; c2.beginPath(); c2.arc(x, y, r * 0.93, 0, TAU); c2.fill();
  c2.strokeStyle = 'rgba(255,255,255,0.18)'; c2.lineWidth = 0.4; c2.beginPath(); c2.arc(x, y, r * 0.93, 0, TAU); c2.stroke();
  if (o.ptr !== false) { const a = ((o.a || 0) - 90) * D2R; pln(P, [[x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2], [x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86]], '#f5f7f8', Math.max(0.6, r * 0.15)); }
  if (o.lab) ptx(P, o.lab, x, y - r * 1.24 - (o.marks ? 10.5 : 3.8), o.ls || 3.0, LGD, 'center', 700);
  const h = (o.h || Math.max(5, r * 1.0)) / 1000, R = r / 1000, X = x / 1000, Y = P.H - y / 1000;
  pItem(P, merge([cyl(R * 1.24, R * 1.28, 0.0024, 'z', X, Y, 0.0012, 24), cyl(R * 0.98, R, h, 'z', X, Y, 0.0024 + h / 2, 24)]), X, Y, 'base');
  if (o.inner) pItem(P, cyl(R * 0.55, R * 0.58, h * 0.6, 'z', X, Y, 0.0024 + h + h * 0.3, 18), X, Y, 'base');
}
/* Kippschalter, wahlweise mit Schlüssel für Zustandsstellung (pos: 1 oben, 0 Mitte, -1 unten) */
function tog(P, x, y, o) {
  o = o || {}; const fs = o.fs || 2.7;
  if (o.up) ptx(P, o.up, x, y - 9.2, fs, LGD, 'center', 600); if (o.dn) ptx(P, o.dn, x, y + 9.4, fs, LGD, 'center', 600); if (o.mid) ptx(P, o.mid, x + 7, y, fs, LGD, 'left', 600);
  if (o.lab) ptx(P, o.lab, x, y - (o.up ? 15.5 : 9), o.ls || 2.9, LGD, 'center', 700);
  shade(P, q => { q.fillStyle = '#8a939b'; q.beginPath(); q.arc(x, y, 4.2, 0, TAU); q.fill(); }, 1.6);
  P.x.fillStyle = '#262a2e'; P.x.beginPath(); P.x.arc(x, y, 2.2, 0, TAU); P.x.fill();
  const X = x / 1000, Y = P.H - y / 1000;
  pItem(P, cyl(0.0036, 0.0040, 0.004, 'z', X, Y, 0.002, 12), X, Y, 'met');
  const lev = merge([cyl(0.0011, 0.0017, 0.015, 'z', 0, 0, 0.0075, 8), sph(0.0022, 0, 0, 0.0155, 1, 1, 1.25, 10, 8)]);
  if (o.key) pItem(P, lev, X, Y, 'dyn', { type: 'mov', key: o.key, px: X, py: Y, pz: 0.004, m: 'met', init: g => { g.rotation.x = -(o.pos || 0) * 0.5; } });
  else { lev.rotateX(-(o.pos == null ? 1 : o.pos) * 0.5); lev.translate(X, Y, 0.004); pItem(P, lev, X, Y, 'met'); }
}
/* Leuchtfenster (Frequenzen, Ziffern) */
function lcd(P, x, y, w, h, s, col, o) {
  o = o || {}; const c2 = P.x; c2.fillStyle = '#050706'; c2.fillRect(x - w / 2, y - h / 2, w, h);
  c2.strokeStyle = '#1d2125'; c2.lineWidth = 0.8; c2.strokeRect(x - w / 2 - 0.4, y - h / 2 - 0.4, w + 0.8, h + 0.8);
  if (s) ptx(P, s, x + (o.dx || 0), y + 0.3, o.fs || h * 0.62, col || LG, o.al || 'center', 500, MONO);
  const g = new T.PlaneGeometry(w / 1000, h / 1000); g.translate(x / 1000, P.H - y / 1000, 0.0003);
  pItem(P, g, x / 1000, P.H - y / 1000, o.key ? 'dyn' : 'lit', o.key ? { type: 'light', key: o.key, uv: true } : null);
}
/* Zeiger- oder Zifferblatt nur als Bild */
function gaugeFace(P, x, y, r, o) {
  o = o || {}; const c2 = P.x; shade(P, q => { q.fillStyle = '#0b0c0d'; q.beginPath(); q.arc(x, y, r + 1.6, 0, TAU); q.fill(); });
  c2.fillStyle = '#050505'; c2.beginPath(); c2.arc(x, y, r, 0, TAU); c2.fill();
  for (let i = 0; i < (o.n || 12); i++) { const a = i / (o.n || 12) * TAU; pln(P, [[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], LGD, i % 3 ? 0.5 : 0.9); }
  (o.hands || []).forEach(h => { const a = (h[0] - 90) * D2R; pln(P, [[x, y], [x + Math.cos(a) * r * h[1], y + Math.sin(a) * r * h[1]]], h[2] || LGD, h[3] || 0.9); });
}

/* Taste mit aufgedruckter Beschriftung (MCDU, ECAM-Bedienfeld) */
function key(P, x, y, w, h, s, o) {
  o = o || {}; const c2 = P.x;
  shade(P, q => { q.fillStyle = o.col || '#1b1e22'; prr(q, x - w / 2, y - h / 2, w, h, 1.1); q.fill(); }, 1.3, 0.7);
  c2.strokeStyle = 'rgba(255,255,255,0.13)'; c2.lineWidth = 0.4; prr(c2, x - w / 2 + 0.4, y - h / 2 + 0.4, w - 0.8, h - 0.8, 0.9); c2.stroke();
  if (s) ptx(P, s, x, y + 0.3, o.fs || Math.min(h * 0.44, w / Math.max(2.0, s.length * 0.52)), o.tc || LGD, 'center', 600);
  const d = (o.d || 3.2) / 1000, g = new T.BoxGeometry(w / 1000, h / 1000, d); g.translate(x / 1000, P.H - y / 1000, d / 2);
  pItem(P, g, x / 1000, P.H - y / 1000, 'base');
}
/* Schlitz für Hebel */
function slot(P, x, y0, y1, w) { shade(P, q => { q.fillStyle = '#08090a'; prr(q, x - w / 2, y0, w, y1 - y0, w / 2); q.fill(); }, 1.5, 0.8); }
/* ====================== COCKPIT: FLÄCHEN UND IHRE BELEGUNG ======================
   Masse nach A320-Vorbild. Instrumentenbrett und Blendschutz folgen einem Streckenzug im Grundriss:
   Mittelteil quer, Pilotenteile leicht zu den Sitzen gedreht, Seitenteile bis zur Wand. */
const CFL = FLOOR;
const MIP_A = 6 * D2R, MIP_CA = Math.cos(MIP_A), MIP_SA = Math.sin(MIP_A), MIP_YT = 0.475, MIP_YB = -0.07, MIP_H = (MIP_YT - MIP_YB) / MIP_CA;
/* Die Aussenstücke laufen gerade weiter bis über die Wand hinaus; die Fläche wird an der Verkleidung beschnitten (clipPlate) */
const MIP_T = [[2.8736, 1.25], [2.830, 1.0], [2.700, 0.255], [2.700, -0.255], [2.830, -1.0], [2.8736, -1.25]];
/* Streckenzug im Grundriss (x, z) auf Höhe y versetzen; d > 0 nach hinten zu den Piloten (Gehrung an den Ecken) */
function offPoly(pts, d, y) {
  const n = pts.length, H = [];
  for (let i = 0; i < n - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz); H.push([-dz / l, dx / l]); }
  return pts.map((p, i) => { let h; if (!i) h = H[0]; else if (i === n - 1) h = H[n - 2]; else { const a = H[i - 1], b = H[i], q = 1 + a[0] * b[0] + a[1] * b[1]; h = [(a[0] + b[0]) / q, (a[1] + b[1]) / q]; } return V(p[0] + h[0] * d, y, p[1] + h[1] * d); });
}
const polyLen = (b, t) => { let s = 0; for (let i = 1; i < b.length; i++) s += (b[i].distanceTo(b[i - 1]) + t[i].distanceTo(t[i - 1])) / 2; return s; };

/* ---------- Flächen anlegen ---------- */
const MIPB = offPoly(MIP_T, MIP_H * MIP_SA, MIP_YB), MIPT = offPoly(MIP_T, 0, MIP_YT);
const MIP = Panel(polyLen(MIPB, MIPT), MIP_H, 1.3, PANC); stripOf(MIP, MIPB, MIPT); MIP.plateG = () => clipPlate(MIP, 8);
const mx = (i, f) => (MIP.s[i] + f * (MIP.s[i + 1] - MIP.s[i])) * 1000;
const myW = y => (MIP_H - (y - MIP_YB) / MIP_CA) * 1000;
const XP1 = mx(1, 0.386 / 0.7563), XN1 = mx(1, 0.609 / 0.7563), XC = mx(2, 0.5), XN2 = mx(3, 0.147 / 0.7563), XP2 = mx(3, 0.370 / 0.7563);
const XI = mx(2, 0.082 / 0.51), XG = mx(2, 0.428 / 0.51), YDU = myW(0.374), YSD = myW(0.152);

/* Der Blendschutz endet vor den Fensterpfosten (dort ist die Nase auf seiner Höhe nur noch gut 1,6 m breit) */
const GS_Z = 0.815, GS_E = [2.700 + 0.130 * (GS_Z - 0.255) / 0.745, GS_Z];
const GSP = [GS_E, MIP_T[2], MIP_T[3], [GS_E[0], -GS_E[1]]];
const GSB = offPoly(GSP, 0.035, 0.485), GST = offPoly(GSP, -0.045, 0.605);
const GSF = Panel(polyLen(GSB, GST), Math.hypot(0.08, 0.12), 1.7, GLC); stripOf(GSF, GSB, GST);
const XF = (GSF.s[1] + GSF.s[2]) / 2 * 1000;

const PED_Y = -0.06, PED_Z = 0.25, PED_X0 = 2.700 + (MIP_YT - 0.05) * Math.tan(MIP_A), PED_Y0 = 0.05, PED_X2 = 3.86;
const PED_X1 = PED_X0 + (PED_Y0 - PED_Y) / Math.tan(28 * D2R);
const MCF = Panel(0.50, Math.hypot(PED_X1 - PED_X0, PED_Y0 - PED_Y), 1.0, PANC); MCF.plane(V(PED_X1, PED_Y, PED_Z), V(0, 0, -1), V(PED_X0 - PED_X1, PED_Y0 - PED_Y, 0).normalize());
const PED = Panel(0.50, PED_X2 - PED_X1, 1.6, PANC); PED.plane(V(PED_X2, PED_Y, PED_Z), V(0, 0, -1), V(-1, 0, 0));
const MCD = Panel(0.146, 0.228, 3.4, '#2a2f35');
/* Überkopfpaneel: beginnt hinter dem oberen Scheibenrahmen und steigt mit dem Dach nach hinten an */
const OVH_O = V(2.32 + RW, 1.06, 0.40), OVH_V = V(Math.cos(24 * D2R), Math.sin(24 * D2R), 0);
const OVH = Panel(0.80, Math.hypot(0.95, 0.245), 1.5, PANC); OVH.plane(OVH_O, V(0, 0, -1), OVH_V); OVH.pbS = 1.3;     // Überkopftasten in Originalgrösse (ca. 2 cm)
const CON_Z = 0.93, CON_W = 0.60;
const CON = SIDES.map(s => { const P = Panel(CON_W, 1.12, 0.9, PAND); P.plane(V(3.95, 0.18, s > 0 ? CON_Z + CON_W : -CON_Z), V(0, 0, -1), V(-1, 0, 0)); P.side = s; return P; });
const CBP = Panel(0.80, 1.05, 1.0, '#39434d'); CBP.plane(V(3.944 + RW, 0.25, -1.30), V(0, 0, 1), V(0, 1, 0));
/* Schrägbild-Hilfen: Stellung der Hebel auf dem Sockel (Drehachse unter der Oberfläche) */
const TL_PX = 3.20, TL_D = 0.16, SB_PX = 3.19, SB_D = 0.14;
const TIL_X = 3.07, TIL_Z = 1.06, OXB_Z = 1.25;                  // Handrad der Bugradlenkung und Maskenkasten auf der Seitenkonsole
const pedY = x => (x - PED_X1) * 1000;                     // mm von der Vorderkante des Sockeldeckels
const tlY = th => pedY(TL_PX - TL_D * Math.tan(th)), lvY = th => pedY(SB_PX - SB_D * Math.tan(th));

/* ====================== INSTRUMENTENBRETT ====================== */
(function () {
  const P = MIP, c2 = P.x, H = P.HM, s1 = P.s[1] * 1000, s4 = P.s[4] * 1000;
  /* Seitenteile dunkler, Kniezone unter den Bildschirmen abgesetzt */
  c2.fillStyle = PAND; c2.fillRect(0, 0, s1, H); c2.fillRect(s4, 0, P.WM - s4, H);
  [[s1, P.s[2] * 1000], [P.s[3] * 1000, s4]].forEach(r => { c2.fillStyle = '#56636f'; c2.fillRect(r[0], 300, r[1] - r[0], H - 300); c2.fillStyle = 'rgba(0,0,0,0.25)'; c2.fillRect(r[0], 299, r[1] - r[0], 1.2); });
  noise(P, 0, 0, P.WM, H, 26000, 0.035);
  P.s.slice(1, -1).forEach(s => { c2.fillStyle = 'rgba(0,0,0,0.3)'; c2.fillRect(s * 1000 - 0.8, 0, 1.6, H); });
  /* Bildschirme (Rahmen, Anzeige, Glas) */
  const scrM = d => new T.MeshBasicMaterial({ map: d.t, toneMapped: false });
  const bezelGeo = (W, S) => { const sh = new T.Shape(); const r = 0.008, a = W / 2; sh.moveTo(-a + r, -a); sh.lineTo(a - r, -a); sh.quadraticCurveTo(a, -a, a, -a + r); sh.lineTo(a, a - r); sh.quadraticCurveTo(a, a, a - r, a); sh.lineTo(-a + r, a); sh.quadraticCurveTo(-a, a, -a, a - r); sh.lineTo(-a, -a + r); sh.quadraticCurveTo(-a, -a, -a + r, -a);
    const h = new T.Path(), b = S / 2; h.moveTo(-b, -b); h.lineTo(-b, b); h.lineTo(b, b); h.lineTo(b, -b); h.lineTo(-b, -b); sh.holes.push(h);
    return new T.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 3 }); };
  const du = (x, y, d, W, S) => {
    W = W || 0.192; S = S || 0.164; const X = x / 1000, Y = H / 1000 - y / 1000;
    shade(P, q => { q.fillStyle = '#121518'; q.fillRect(x - W * 500 - 1, y - W * 500 - 1, W * 1000 + 2, W * 1000 + 2); }, 3, 0.7);
    pItem(P, bezelGeo(W, S).translate(X, Y, 0), X, Y, 'bz');
    pItem(P, new T.PlaneGeometry(S, S).translate(X, Y, 0.0025), X, Y, 'dyn', { type: 'tex', m: scrM(d) });
    pItem(P, new T.PlaneGeometry(S + 0.002, S + 0.002).translate(X, Y, 0.0055), X, Y, 'dyn', { type: 'tex', m: CKM.GLASS });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => pItem(P, cyl(0.0022, 0.0022, 0.002, 'z', X + q[0] * (W / 2 - 0.007), Y + q[1] * (W / 2 - 0.007), 0.0085, 8), X, Y, 'met'));
  };
  du(XP1, YDU, DU.pfd[0]); du(XN1, YDU, DU.nd[0]); du(XC, YDU, DU.ewd); du(XC, YSD, DU.sd); du(XN2, YDU, DU.nd[1]); du(XP2, YDU, DU.pfd[1]);
  /* Bereitschaftsinstrument mit Knopf und Tasten */
  du(XI, YDU - 8, DU.isis, 0.092, 0.066); knob(P, XI + 34, YDU + 30, 5.2, { h: 5 }); ['BUGS', 'LS', 'RST', '+', '-'].forEach((t, i) => key(P, XI - 36 + i * 13.5, YDU + 46, 10, 6, t, { fs: 2.4 }));
  /* Uhr und Bremsdruckanzeige */
  gaugeFace(P, XI, 228, 31, { n: 60, hands: [[318, 0.55, LGD, 1.4], [252, 0.78, LGD, 1.0]] }); lcd(P, XI, 240, 30, 9, '10:42', LG, { fs: 6.4 }); ptx(P, 'CLOCK', XI, 192, 3.0, LGD, 'center', 700);
  key(P, XI - 24, 266, 11, 7, 'CHR', { fs: 2.6 }); key(P, XI + 24, 266, 11, 7, 'RST', { fs: 2.6 });
  shade(P, q => { q.fillStyle = '#050505'; prr(q, XI - 36, 290, 72, 60, 4); q.fill(); }); ptx(P, 'ACCU PRESS', XI, 297, 2.8, LGD, 'center', 600); ptx(P, 'BRAKES', XI, 343, 2.8, LGD, 'center', 600);
  [[XI, 316, 200], [XI - 18, 336, 120], [XI + 18, 336, 240]].forEach(g => { P.x.strokeStyle = LGD; P.x.lineWidth = 0.6; P.x.beginPath(); P.x.arc(g[0], g[1], 9, PI * 0.9, PI * 2.1); P.x.stroke(); const a = (g[2] - 90) * D2R; pln(P, [[g[0], g[1]], [g[0] + Math.cos(a) * 8, g[1] + Math.sin(a) * 8]], LG, 1.1); });
  /* rechte Spalte: Bremsautomatik, Fahrwerksanzeige, Fahrwerkshebel */
  tog(P, XG, 34, { lab: 'A/SKID & N/W STRG', up: 'ON', dn: 'OFF', pos: 1, fs: 2.5 });
  mod(P, XG - 72, 58, 144, 62, 'AUTO/BRK', { ts: 3.2, ns: true, col: '#617180' });
  ['LO', 'MED', 'MAX'].forEach((t, i) => pb(P, XG - 46 + i * 46, 92, { w: 15, h: 14, t: 'DECEL', tc: LG, b: 'ON', bc: LB, bk: 'ab' + t, lab: t }));
  ptx(P, 'LDG GEAR', XG, 136, 3.0, LGD, 'center', 700);
  [-34, 0, 34].forEach(dx => { lcd(P, XG + dx, 150, 24, 11, 'UNLK', LR, { key: 'gearUnlk', fs: 6 }); lcd(P, XG + dx, 162, 24, 11, '', LG, { key: 'gearDown' }); const c3 = P.x; c3.fillStyle = LG; c3.beginPath(); c3.moveTo(XG + dx - 6, 158.5); c3.lineTo(XG + dx + 6, 158.5); c3.lineTo(XG + dx, 165.5); c3.closePath(); c3.fill(); });
  slot(P, XG + 22, 208, 330, 12); ptx(P, 'UP', XG + 44, 214, 3.4, LGD, 'center', 700); ptx(P, 'DOWN', XG + 46, 326, 3.4, LGD, 'center', 700);
  c2.strokeStyle = LR; c2.lineWidth = 0.8; c2.strokeRect(XG + 12, 196, 20, 146);
  pb(P, XG - 34, 232, { w: 14, h: 14, t: 'HOT', b: 'ON', bc: LB, lab: 'BRK FAN' }); pb(P, XG - 34, 292, { w: 14, h: 14, t: 'FAULT', b: 'ON', bc: LB, lab: 'TERR ON ND' });
  { const X = (XG + 22) / 1000, Y = H / 1000 - 270 / 1000;
    pItem(P, null, X, Y, 'dyn', { type: 'mov', key: 'gearLever', px: X, py: Y, pz: 0, parts: [[merge([box(0.010, 0.010, 0.05, 0, 0, 0.025)]), 'met'], [merge([cyl(0.020, 0.020, 0.024, 'z', 0, 0, 0.058, 22), cyl(0.012, 0.016, 0.006, 'z', 0, 0, 0.043, 16)]), 'wh']], init: g => { g.position.y = 0.045; } }); }
  /* Pilotenteile: Knöpfe unter den Bildschirmen, Lautsprecher, Kniezone */
  [[XP1, XN1, 1], [XP2, XN2, -1]].forEach(q => {
    const [xp, xn, sd] = q, out = xp - sd * 96;
    knob(P, xp - sd * 80, 214, 6, { lab: 'PFD', ls: 2.8 }); knob(P, xn + sd * 80, 214, 6, { lab: 'ND', ls: 2.8, inner: true });
    pb(P, (xp + xn) / 2, 216, { w: 12, h: 11, b: '|', bc: LW, lab: 'PFD/ND XFR', ls: 2.6 });
    pb(P, xn + sd * 28, 216, { w: 13, h: 11, t: 'GPWS', tc: LR, b: 'G/S', bc: LA, fs: 2.6 });
    knob(P, out - sd * 40, 216, 7.5, { lab: 'LOUD SPEAKER', ls: 2.7, marks: [[-120, ''], [120, 'MAX']], ms: 2.4 });
    tog(P, out - sd * 40, 270, { lab: 'CONSOLE/FLOOR', up: 'BRT', mid: 'DIM', dn: 'OFF', pos: -1, fs: 2.4 });
    const a0 = Math.min(xp, xn) - 90, a1 = Math.max(xp, xn) + 90;
    shade(P, q2 => { q2.fillStyle = '#3f4a54'; prr(q2, a0, 470, a1 - a0, 28, 3); q2.fill(); }, 2, 0.5); c2.fillStyle = '#1a1e22'; prr(c2, (a0 + a1) / 2 - 40, 480, 80, 8, 3); c2.fill();
    ptx(P, 'PULL', (a0 + a1) / 2, 506, 2.8, LGD, 'center', 700);
  });
  /* Seitenteile: Lautsprechergitter */
  [s1 + 110, s4 - 110].forEach(xc => { for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { if (i * i + j * j > 26) continue; c2.fillStyle = '#20262c'; c2.beginPath(); c2.arc(xc + i * 6, 250 + j * 6, 1.7, 0, TAU); c2.fill(); } });
})();

/* ====================== BLENDSCHUTZ: FCU, EFIS, WARNLEUCHTEN ====================== */
const MFCU = new T.MeshBasicMaterial({ map: DU.fcu.t, toneMapped: false });
(function () {
  const P = GSF, c2 = P.x, H = P.HM;
  noise(P, 0, 0, P.WM, H, 30000, 0.04);
  const fw = (x, y, w, h, wi) => { const X = x / 1000, Y = P.H - y / 1000, g = new T.PlaneGeometry(w / 1000, h / 1000); g.translate(X, Y, 0.0005); const u = g.attributes.uv, a = FCU_W[wi][0] / 1024, b = FCU_W[wi][1] / 1024; for (let i = 0; i < u.count; i++) u.setX(i, a + u.getX(i) * (b - a)); shade(P, q => { q.fillStyle = '#0d0f10'; q.fillRect(x - w / 2 - 1.5, y - h / 2 - 1.5, w + 3, h + 3); }); pItem(P, g, X, Y, 'dyn', { type: 'tex', m: MFCU }); };
  /* FCU */
  shade(P, q => { q.fillStyle = PANC; prr(q, XF - 288, 3, 576, 138, 4); q.fill(); }, 3, 0.7);
  c2.fillStyle = 'rgba(255,255,255,0.10)'; c2.fillRect(XF - 284, 3.5, 568, 0.8);
  fw(XF - 205, 36, 42, 27, 0); fw(XF - 100, 36, 42, 27, 1); fw(XF + 92, 36, 66, 27, 2); fw(XF + 215, 36, 56, 27, 3);
  knob(P, XF - 205, 96, 12.5, { h: 14 }); knob(P, XF - 100, 96, 12.5, { h: 14 }); knob(P, XF + 92, 96, 13.5, { h: 14 }); knob(P, XF + 215, 96, 12.5, { h: 14 });
  knob(P, XF + 140, 116, 5.5, { h: 5, marks: [[-45, '100'], [45, '1000']], ms: 2.4, mo: 2.2 });
  ptx(P, 'PUSH TO LEVEL OFF', XF + 215, 125, 2.6, LGD, 'center', 600); ptx(P, 'SPD', XF - 205, 120, 3, LGD, 'center', 700); ptx(P, 'HDG', XF - 100, 120, 3, LGD, 'center', 700); ptx(P, 'ALT', XF + 92, 120, 3, LGD, 'center', 700); ptx(P, 'V/S', XF + 215, 120, 3, LGD, 'center', 700);
  pb(P, XF - 255, 92, { w: 13, h: 10, b: '|', bc: LG, lab: 'SPD MACH', ls: 2.6 });
  pb(P, XF - 152, 104, { w: 15, h: 11, b: '|', bc: LG, bk: 'fcuLoc', lab: 'LOC', ls: 2.9 });
  pb(P, XF - 52, 92, { w: 13, h: 10, lab: 'HDG V/S', ls: 2.5 }); ptx(P, 'TRK FPA', XF - 52, 105, 2.5, LGD, 'center', 700);
  pb(P, XF - 24, 60, { w: 20, h: 13, b: '|', bc: LG, bk: 'ap1', lab: 'AP1', ls: 3 }); pb(P, XF + 24, 60, { w: 20, h: 13, b: '|', bc: LG, bk: 'ap2', lab: 'AP2', ls: 3 });
  pb(P, XF, 104, { w: 22, h: 13, b: '|', bc: LG, bk: 'athr', lab: 'A/THR', ls: 3 });
  pb(P, XF + 152, 104, { w: 15, h: 11, b: '|', bc: LG, lab: 'EXPED', ls: 2.9 }); pb(P, XF + 150, 66, { w: 12, h: 9, b: '|', bc: LG, lab: 'METRIC ALT', ls: 2.3 });
  pb(P, XF + 258, 104, { w: 15, h: 11, b: '|', bc: LG, bk: 'appr', lab: 'APPR', ls: 2.9 });
  /* EFIS-Bedienfelder beider Piloten */
  [XF - 455, XF + 455].forEach((xe, k) => {
    shade(P, q => { q.fillStyle = PANC; prr(q, xe - 96, 3, 192, 138, 4); q.fill(); }, 3, 0.7);
    shade(P, q => { q.fillStyle = '#0d0f10'; q.fillRect(xe - 77, 26, 44, 20); }); lcd(P, xe - 55, 36, 40, 16, 'h', '#ffab2e', { fs: 11 });
    knob(P, xe - 55, 96, 13, { h: 12, marks: [[-40, 'inHg'], [40, 'hPa']], ms: 2.5, mo: 3.2 });
    pb(P, xe + 6, 34, { w: 14, h: 11, b: '|', bc: LG, bk: 'fd', lab: 'FD', ls: 3 }); pb(P, xe + 34, 34, { w: 14, h: 11, b: '|', bc: LG, lab: 'LS', ls: 3 });
    ['CSTR', 'WPT', 'VOR.D', 'NDB', 'ARPT'].forEach((t, i) => pb(P, xe - 14 + i * 22, 64, { w: 12, h: 9, b: '|', bc: LG, bl: t === 'ARPT', lab: t, ls: 2.4, ld: 2.4 }));
    knob(P, xe + 16, 106, 10, { h: 11, a: 30, marks: [[-60, 'LS'], [-30, 'VOR'], [0, 'NAV'], [30, 'ARC'], [60, 'PLAN']], ms: 2.3, mo: 2.6 });
    knob(P, xe + 70, 106, 10, { h: 11, a: -15, marks: [[-75, '10'], [-45, '20'], [-15, '40'], [15, '80'], [45, '160'], [75, '320']], ms: 2.3, mo: 2.6 });
    /* Hauptwarnleuchten, Autoland, Sidestick-Vorrang, Stoppuhr */
    const xm = k ? XF + 640 : XF - 640, sd = k ? 1 : -1;
    pb(P, xm, 42, { w: 30, h: 24, lens: '#2a0807', t: 'MASTER', b: 'WARN', ink: '#6a1a16', fs: 4.2 }); pb(P, xm, 84, { w: 30, h: 24, lens: '#2a1a05', t: 'MASTER', b: 'CAUT', ink: '#6c4810', fs: 4.2 });
    pb(P, xm + sd * 62, 46, { w: 22, h: 16, lens: '#2a0807', t: 'AUTO', b: 'LAND', ink: '#6a1a16', fs: 3.2 });
    const ar = (x0, y0, col, dir) => { const c3 = P.x; c3.fillStyle = col; c3.beginPath(); c3.moveTo(x0 + dir * 9, y0); c3.lineTo(x0 - dir * 5, y0 - 7); c3.lineTo(x0 - dir * 5, y0 + 7); c3.closePath(); c3.fill(); };
    shade(P, q => { q.fillStyle = '#0b0c0d'; q.fillRect(xm + sd * 62 - 16, 76, 32, 20); }); ar(xm + sd * 62 - 6, 86, '#1b4a22', 1); ar(xm + sd * 62 + 7, 86, '#4a1210', -1);
    ptx(P, 'CAPT', xm + sd * 62, 102, 2.6, LGD, 'center', 700);
    knob(P, xm + sd * 122, 70, 8, { h: 6, ptr: false, col: ['#4a4f55', '#202326'] }); ptx(P, 'CHRONO', xm + sd * 122, 88, 2.6, LGD, 'center', 700);
  });
})();

/* ====================== MITTELSOCKEL ====================== */
(function () {
  const P = PED, c2 = P.x;
  noise(P, 0, 0, P.WM, P.HM, 22000, 0.035);
  /* ECAM-Bedienfeld */
  mod(P, 66, 4, 368, 114, '', { ns: false });
  [['T.O CONFIG', 'ENG', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL', 'EMER CANC'], ['CLR', 'APU', 'COND', 'DOOR', 'WHEEL', 'F/CTL', 'ALL', 'CLR'], ['', 'STS', '', '', '', '', '', 'RCL']].forEach((row, r) => row.forEach((t, i) => {
    if (!t) return; const x = i === 0 ? 104 : i === 7 ? 398 : 146 + (i - 1) * 36, y = 28 + r * 31;
    pb(P, x, y, { w: i === 0 || i === 7 ? 30 : 28, h: 17, t, ink: true, fs: t.length > 6 ? 3 : 3.6, b: '|', bc: t === 'CLR' ? LW : LW, bk: t === 'HYD' ? 'ecpHyd' : t === 'DOOR' ? 'ecpDoor' : null });
  }));
  knob(P, 254, 94, 6, { lab: 'UPPER DISPLAY', ls: 2.4 }); knob(P, 322, 94, 6, { lab: 'LOWER DISPLAY', ls: 2.4 });
  mod(P, 6, 4, 56, 114, 'SWITCHING', { ts: 2.6, ns: true }); ['ATT HDG', 'AIR DATA', 'EIS DMC'].forEach((t, i) => knob(P, 34, 34 + i * 32, 5.5, { lab: t, ls: 2.3, a: 0, marks: [[-50, ''], [50, '']] }));
  mod(P, 438, 4, 56, 114, '', { ns: true }); knob(P, 466, 34, 5.5, { lab: 'ECAM/ND XFR', ls: 2.2 }); pb(P, 466, 74, { w: 12, h: 10, b: '|', lab: 'DFDR EVENT', ls: 2.2 }); pb(P, 466, 102, { w: 12, h: 10, b: '|', lab: 'PRINT', ls: 2.2 });
  /* Schubhebel-Quadrant */
  shade(P, q => { q.fillStyle = '#2b3138'; prr(q, 166, 128, 168, 288, 6); q.fill(); }, 3, 0.6);
  slot(P, 214, tlY(0.40), tlY(-0.56), 10); slot(P, 286, tlY(0.40), tlY(-0.56), 10);
  [['TOGA', 0.35], ['FLX MCT', 0.272], ['CL', 0.1875], ['0', -0.30], ['REV', -0.36], ['FULL', -0.52]].forEach(d => { const y = tlY(d[1]); pln(P, [[196, y], [232, y]], LGD, 0.8); pln(P, [[268, y], [304, y]], LGD, 0.8); ptx(P, d[0], 192, y, 3.2, LGD, 'right', 700); ptx(P, d[0], 308, y, 3.2, LGD, 'left', 700); });
  c2.fillStyle = 'rgba(56,224,112,0.85)'; c2.fillRect(248, tlY(0.1875), 4, tlY(-0.30) - tlY(0.1875)); ptx(P, 'A/THR', 250, tlY(0.1875) - 6, 2.8, LG, 'center', 700);
  ptx(P, '1', 214, 400, 5, LGD, 'center', 700); ptx(P, '2', 286, 400, 5, LGD, 'center', 700); ptx(P, 'THR LVR', 250, 140, 3, LGD, 'center', 700);
  /* Störklappen- und Klappenhebel */
  slot(P, 116, lvY(0.36), lvY(-0.31), 9); ptx(P, 'SPEED BRAKE', 116, 160, 3.2, LGD, 'center', 700);
  [['RET', 0.30], ['1/2', 0.02], ['FULL', -0.25]].forEach(d => { const y = lvY(d[1]); pln(P, [[124, y], [134, y]], LGD, 0.7); ptx(P, d[0], 137, y, 3, LGD, 'left', 700); });
  slot(P, 384, lvY(0.36), lvY(-0.34), 9); ptx(P, 'FLAPS', 384, 160, 3.2, LGD, 'center', 700);
  [['0', 0.28], ['1', 0.14], ['2', 0], ['3', -0.14], ['FULL', -0.28]].forEach(d => { const y = lvY(d[1]); pln(P, [[366, y], [376, y]], LGD, 0.7); ptx(P, d[0], 362, y, 3.2, LGD, 'right', 700); });
  /* Trimmrad-Schlitze und Trimmskala */
  [[16, 40], [484, 460]].forEach(q => { slot(P, q[0], 158, 362, 20); ptx(P, 'UP', q[1], 176, 2.8, LGD, 'center', 700); ptx(P, 'DN', q[1], 344, 2.8, LGD, 'center', 700); c2.fillStyle = 'rgba(56,224,112,0.8)'; c2.fillRect(q[1] - 1.5, 226, 3, 62); for (let i = 0; i <= 8; i++) pln(P, [[q[1] - 4, 188 + i * 18], [q[1] + 4, 188 + i * 18]], LGD, 0.5); ptx(P, 'PITCH TRIM', q[1], 382, 2.4, LGD, 'center', 700); });
  /* Triebwerks-Hauptschalter und Startwahlschalter */
  mod(P, 118, 420, 264, 100, 'ENG', { ts: 3.2 });
  [[205, 'MASTER 1', 160], [295, 'MASTER 2', 340]].forEach((q, k) => {
    ptx(P, q[1], q[0], 433, 3, LGD, 'center', 700); ptx(P, 'ON', q[0] + 15, 449, 2.6, LGD, 'left', 700); ptx(P, 'OFF', q[0] + 15, 482, 2.6, LGD, 'left', 700);
    shade(P, x3 => { x3.fillStyle = '#101214'; x3.fillRect(q[0] - 9, 444, 18, 42); }); pb(P, q[2], 465, { w: 18, h: 20, t: 'FIRE', tc: LR, b: 'FAULT', bc: LA, fs: 3.2 });
    const X = q[0] / 1000, Y = P.H - 465 / 1000;
    pItem(P, merge([box(0.003, 0.038, 0.020, X - 0.011, Y, 0.010), box(0.003, 0.038, 0.020, X + 0.011, Y, 0.010)]), X, Y, 'blk');
    pItem(P, null, X, Y, 'dyn', { type: 'mov', key: 'eng' + (k + 1), px: X, py: Y, pz: 0.004, parts: [[cyl(0.0035, 0.0035, 0.03, 'z', 0, 0, 0.015, 10), 'met'], [merge([cyl(0.0105, 0.0105, 0.020, 'z', 0, 0, 0.038, 18)]), 'blk'], [box(0.0216, 0.003, 0.0202, 0, 0, 0.038), 'wh']], init: g => { g.rotation.x = 0.45; } });
  });
  knob(P, 250, 497, 11, { lab: '', a: 0, marks: [[-55, 'CRANK'], [0, 'NORM'], [55, 'IGN START']], ms: 2.6, mo: 4 }); ptx(P, 'MODE', 250, 515, 2.8, LGD, 'center', 700);
  [[60, 'PED FLOOD'], [440, 'CONSOLE FLOOR']].forEach(q => { mod(P, q[0] - 54, 420, 108, 100, '', { ns: true }); knob(P, q[0], 468, 7, { lab: q[1], ls: 2.6, marks: [[-120, 'OFF'], [120, 'BRT']], ms: 2.4 }); });
  /* Funkbedienteile (RMP), Wetterradar, Audiobedienteile (ACP), Transponder */
  const rmp = (x0, y0, n) => {
    mod(P, x0, y0, 170, 134, 'RMP ' + n, { ts: 2.8, ty: 128 });
    lcd(P, x0 + 44, y0 + 24, 60, 16, '122.800', LG, { fs: 9 }); lcd(P, x0 + 126, y0 + 24, 60, 16, '121.500', LG, { fs: 9 });
    pb(P, x0 + 85, y0 + 24, { w: 14, h: 11, ink: true, t: '↔', fs: 5 }); ptx(P, 'ACTIVE', x0 + 44, y0 + 10, 2.4, LGD, 'center', 700); ptx(P, 'STBY/CRS', x0 + 126, y0 + 10, 2.4, LGD, 'center', 700);
    ['VHF1', 'VHF2', 'VHF3', 'HF1', 'SEL', 'HF2', 'AM'].forEach((t, i) => pb(P, x0 + 19 + i * 22, y0 + 56, { w: 14, h: 10, b: '|', bc: t === 'SEL' ? LA : LG, bl: t === 'VHF1', lab: t, ls: 2.3, ld: 2.2 }));
    ['NAV', 'VOR', 'ILS', 'MLS', 'ADF', 'BFO'].forEach((t, i) => pb(P, x0 + 22 + i * 25, y0 + 86, { w: 14, h: 10, b: '|', bc: LG, lab: t, ls: 2.3, ld: 2.2, guard: t === 'NAV' }));
    tog(P, x0 + 22, y0 + 112, { up: 'ON', dn: '', pos: 1, fs: 2.3 }); knob(P, x0 + 140, y0 + 110, 11, { h: 9, inner: true, ptr: false });
  };
  rmp(8, 526, 1); rmp(322, 526, 2);
  mod(P, 184, 526, 132, 134, 'WXR', { ts: 2.8, ty: 128 });
  tog(P, 214, 568, { lab: 'SYS', up: '1', mid: 'OFF', dn: '2', pos: 1, fs: 2.4 }); tog(P, 262, 568, { lab: 'PWS', up: 'AUTO', dn: 'OFF', pos: 1, fs: 2.4 });
  knob(P, 214, 616, 9, { lab: 'GAIN', ls: 2.5, marks: [[-60, ''], [0, 'CAL'], [60, 'MAX']], ms: 2.2 }); knob(P, 286, 616, 9, { lab: 'MODE', ls: 2.5, a: -40, marks: [[-40, 'WX'], [0, 'WX+T'], [40, 'TURB'], [80, 'MAP']], ms: 2.1, mo: 3.8 });
  knob(P, 250, 645, 6, { h: 5, lab: '', a: 10 }); ptx(P, 'TILT', 268, 652, 2.5, LGD, 'left', 700);
  const acp = (x0, y0) => {
    mod(P, x0, y0, 170, 126, '', { ns: true });
    ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'INT', 'CAB'].forEach((t, i) => pb(P, x0 + 16 + i * 23, y0 + 20, { w: 18, h: 13, t: 'CALL', tc: LA, b: '|', bc: LG, bl: t === 'VHF1', lab: t, ls: 2.3, ld: 2.2, fs: 2.4 }));
    ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'INT', 'CAB', 'PA'].forEach((t, i) => { knob(P, x0 + 15 + i * 20.5, y0 + 62, 5.6, { h: 5, ptr: false, col: ['#5f666e', '#2a2e33'] }); ptx(P, t, x0 + 15 + i * 20.5, y0 + 74, 2.2, LGD, 'center', 700); });
    ['VOR1', 'VOR2', 'MKR', 'ILS', 'ADF1', 'ADF2'].forEach((t, i) => { knob(P, x0 + 18 + i * 27, y0 + 95, 4.5, { h: 4, ptr: false, col: ['#5f666e', '#2a2e33'] }); ptx(P, t, x0 + 18 + i * 27, y0 + 106, 2.2, LGD, 'center', 700); });
    tog(P, x0 + 150, y0 + 113, { up: 'INT', dn: 'RAD', pos: 0, fs: 2.2 });
  };
  acp(8, 666); acp(322, 666);
  mod(P, 184, 666, 132, 126, 'ATC / TCAS', { ts: 2.8, ty: 120 }); lcd(P, 250, 690, 74, 16, '2000', LG, { fs: 10 });
  pb(P, 210, 722, { w: 16, h: 11, t: 'FAIL', tc: LA, lab: 'ATC', ls: 2.3, fs: 2.6 }); pb(P, 290, 722, { w: 16, h: 11, ink: true, t: 'IDENT', fs: 2.6 });
  knob(P, 214, 760, 8.5, { lab: '', a: 0, marks: [[-50, 'STBY'], [0, 'AUTO'], [50, 'ON']], ms: 2.2, mo: 3.4 }); knob(P, 286, 760, 8.5, { lab: '', a: 50, marks: [[-50, 'STBY'], [0, 'TA'], [50, 'TA/RA']], ms: 2.2, mo: 3.4 });
  /* Parkbremse, Seitenrudertrimmung, Cockpittür */
  mod(P, 8, 798, 170, 106, 'PARK BRK', { ts: 3.2 }); ptx(P, 'ON', 140, 832, 3, LGD, 'center', 700); ptx(P, 'OFF', 44, 832, 3, LGD, 'center', 700);
  shade(P, q => { q.fillStyle = '#121416'; q.beginPath(); q.arc(93, 856, 18, 0, TAU); q.fill(); });
  { const X = 0.093, Y = P.H - 0.856; pItem(P, null, X, Y, 'dyn', { type: 'mov', key: 'pbrk', px: X, py: Y, pz: 0, parts: [[cyl(0.007, 0.008, 0.022, 'z', 0, 0, 0.011, 12), 'met'], [rbox(0.062, 0.016, 0.022, 0.006, 0, 0, 0.030), 'grip']], init: g => { g.rotation.z = 0; } }); }
  mod(P, 184, 798, 132, 106, 'RUD TRIM', { ts: 3.2 }); knob(P, 222, 856, 11, { h: 10, marks: [[-60, 'NOSE L'], [60, 'NOSE R']], ms: 2.4, mo: 4.6 }); lcd(P, 284, 840, 46, 14, 'L 0.0', LG, { fs: 8 }); pb(P, 284, 872, { w: 16, h: 11, ink: true, t: 'RESET', fs: 2.6 });
  mod(P, 322, 798, 170, 106, 'COCKPIT DOOR', { ts: 3.2 }); tog(P, 360, 858, { up: 'UNLOCK', mid: 'NORM', dn: 'LOCK', pos: 0, fs: 2.5 }); pb(P, 430, 846, { w: 22, h: 16, t: 'OPEN', tc: LA, b: 'FAULT', bc: LA, fs: 2.8 }); pb(P, 470, 870, { w: 14, h: 10, b: '|', bc: LB, lab: 'VIDEO', ls: 2.4 });
})();

/* ====================== MCDU-Vorderseite (für beide Geräte) ====================== */
(function () {
  const P = MCD, c2 = P.x;
  c2.fillStyle = '#23272c'; prr(c2, 2, 2, 142, 224, 6); c2.fill();
  shade(P, q => { q.fillStyle = '#000'; q.fillRect(17, 9, 112, 90); }, 2, 0.8);
  pItem(P, new T.PlaneGeometry(0.110, 0.088).translate(0.073, P.H - 0.054, 0.0006), 0.073, P.H - 0.054, 'dyn', { type: 'tex', m: new T.MeshBasicMaterial({ map: DU.mcdu.t, toneMapped: false }) });
  for (let i = 0; i < 6; i++) { key(P, 8.5, 22 + i * 13.4, 9, 7, '—', { fs: 3 }); key(P, 137.5, 22 + i * 13.4, 9, 7, '—', { fs: 3 }); }
  [['DIR', 'PROG', 'PERF', 'INIT', 'DATA', ''], ['F-PLN', 'RAD NAV', 'FUEL PRED', 'SEC F-PLN', 'ATC COMM', 'MCDU MENU'], ['AIRPORT', '', '', '', '', '']].forEach((row, r) => row.forEach((t, i) => { if (t || r < 2) key(P, 14 + i * 23.4, 111 + r * 13, 19, 10, t); }));
  [[37.4, 137, '←'], [60.8, 137, '↑'], [14, 150, ''], [37.4, 150, '→'], [60.8, 150, '↓']].forEach(q => key(P, q[0], q[1], 19, 10, q[2], { fs: 5 }));
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '+/-'].forEach((t, i) => key(P, 16 + (i % 3) * 17, 170 + Math.floor(i / 3) * 13.5, 13, 10, t, { fs: 4.6 }));
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['/', 'SP', 'OVFY', 'CLR']).forEach((t, i) => key(P, 79 + (i % 5) * 14.6, 141 + Math.floor(i / 5) * 13.2, 12, 10, t, { fs: t.length > 2 ? 2.6 : 4.4, col: '#2f343a' }));
  ['FAIL', 'FM1', 'IND', 'RDY', 'FM2'].forEach((t, i) => ptx(P, t, 14 + i * 13, 223, 2.4, DIM, 'center', 700)); ptx(P, 'BRT', 130, 223, 2.4, LGD, 'center', 700);
})();

/* ====================== ÜBERKOPFPANEEL ====================== */
(function () {
  const P = OVH, c2 = P.x, L = (pts, w) => pln(P, pts, LGD, w || 0.75);
  noise(P, 0, 0, P.WM, P.HM, 30000, 0.035);
  /* vorderste Reihe: Aussenlicht, APU, Zeichen, Innenlicht */
  mod(P, 6, 884, 328, 92, 'EXT LT');
  [['STROBE', 'ON', 'AUTO', 'OFF', 'tStrobe'], ['BEACON', 'ON', '', 'OFF', 'tBeacon'], ['WING', 'ON', '', 'OFF', ''], ['NAV & LOGO', '1', 'OFF', '2', 'tNav'], ['RWY TURN OFF', 'ON', '', 'OFF', 'tRwy'], ['LAND L', 'ON', 'OFF', 'RETRACT', 'tLand'], ['LAND R', 'ON', 'OFF', 'RETRACT', 'tLand'], ['NOSE', 'T.O', 'TAXI', 'OFF', 'tNose']].forEach((q, i) => tog(P, 30 + i * 40, 938, { lab: q[0], up: q[1], mid: q[2], dn: q[3], key: q[4] || null, pos: q[4] ? -1 : -1, fs: 2.4, ls: 2.5 }));
  mod(P, 338, 884, 110, 92, 'APU');
  pb(P, 365, 936, { w: 17, h: 17, t: 'FAULT', b: 'ON', bc: LB, bk: 'apuOn', lab: 'MASTER SW', ls: 2.6 }); pb(P, 420, 936, { w: 17, h: 17, t: 'ON', tc: LB, tk: 'apuStart', b: 'AVAIL', bc: LG, bk: 'apuAvail', lab: 'START', ls: 2.6 });
  mod(P, 452, 884, 122, 92, 'SIGNS');
  [['SEAT BELTS', 'ON', '', 'OFF', 'tSeat'], ['NO SMOKING', 'ON', 'AUTO', 'OFF', 'tSmoke'], ['EMER EXIT LT', 'ON', 'ARM', 'OFF', 'tExit']].forEach((q, i) => tog(P, 476 + i * 38, 938, { lab: q[0], up: q[1], mid: q[2], dn: q[3], key: q[4], fs: 2.4, ls: 2.4 }));
  mod(P, 578, 884, 216, 92, 'INT LT');
  knob(P, 606, 940, 7, { lab: 'OVHD INTEG LT', ls: 2.4, marks: [[-120, 'OFF'], [120, 'BRT']], ms: 2.2 });
  [['ICE IND & STBY COMPASS', 'ON', '', 'OFF'], ['DOME', 'BRT', 'DIM', 'OFF'], ['ANN LT', 'TEST', 'BRT', 'DIM']].forEach((q, i) => tog(P, 660 + i * 46, 938, { lab: q[0], up: q[1], mid: q[2], dn: q[3], pos: i === 2 ? 0 : -1, fs: 2.4, ls: i ? 2.5 : 2.0 }));
  /* Scheibenwischer, Enteisung, Kabinendruck */
  mod(P, 6, 790, 146, 90, 'WIPER'); knob(P, 42, 842, 8, { marks: [[-60, 'OFF'], [0, 'SLOW'], [60, 'FAST']], ms: 2.4 }); pb(P, 112, 842, { w: 15, h: 15, b: 'ON', bc: LB, lab: 'RAIN RPLNT', ls: 2.5 });
  mod(P, 156, 790, 244, 90, 'ANTI ICE');
  [['WING', 192], ['ENG 1', 246], ['ENG 2', 300]].forEach(q => pb(P, q[1], 842, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, lab: q[0], ls: 2.6 })); pb(P, 362, 842, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, lab: 'PROBE/WINDOW HEAT', ls: 2.3 });
  mod(P, 404, 790, 238, 90, 'CABIN PRESS');
  tog(P, 440, 844, { lab: 'MAN V/S CTL', up: 'UP', dn: 'DN', pos: 0, fs: 2.4, ls: 2.4 }); pb(P, 495, 842, { w: 15, h: 15, t: 'FAULT', b: 'MAN', lab: 'MODE SEL', ls: 2.5 });
  knob(P, 560, 846, 9, { lab: 'LDG ELEV', ls: 2.5, marks: [[-120, 'AUTO'], [-60, '0'], [0, '4'], [60, '8'], [120, '14']], ms: 2.2 }); pb(P, 618, 842, { w: 15, h: 15, b: 'ON', bc: LB, lab: 'DITCHING', ls: 2.5, guard: true });
  mod(P, 646, 790, 148, 90, 'WIPER'); pb(P, 682, 842, { w: 15, h: 15, b: 'ON', bc: LB, lab: 'RAIN RPLNT', ls: 2.5 }); knob(P, 754, 842, 8, { marks: [[-60, 'OFF'], [0, 'SLOW'], [60, 'FAST']], ms: 2.4 });
  /* Klimaanlage mit Leitungsschema */
  mod(P, 6, 600, 146, 62, 'CALLS'); ['MECH', 'FWD', 'AFT', 'ALL'].forEach((t, i) => pb(P, 26 + i * 33, 640, { w: 15, h: 12, ink: true, t, fs: 2.6, b: '|', bc: LB }));
  mod(P, 6, 666, 146, 120, 'OXYGEN'); pb(P, 40, 716, { w: 15, h: 15, b: 'OFF', lab: 'CREW SUPPLY', ls: 2.4 }); pb(P, 112, 716, { w: 15, h: 15, t: 'SYS ON', tc: LW, lab: 'MASK MAN ON', ls: 2.4, guard: true }); pb(P, 76, 762, { w: 15, h: 13, t: 'SYS ON', tc: LW, lab: 'PASSENGER', ls: 2.4 });
  mod(P, 156, 600, 486, 186, 'AIR COND');
  L([[196, 748], [196, 696], [604, 696], [604, 748]]); L([[250, 696], [250, 712]]); L([[550, 696], [550, 712]]); L([[330, 696], [330, 748]]); L([[470, 680], [470, 696]]);
  knob(P, 202, 640, 9, { lab: 'PACK FLOW', ls: 2.5, marks: [[-60, 'LO'], [0, 'NORM'], [60, 'HI']], ms: 2.3 });
  [['COCKPIT', 300], ['FWD CABIN', 380], ['AFT CABIN', 460]].forEach(q => knob(P, q[1], 642, 10, { lab: q[0], ls: 2.6, marks: [[-120, 'COLD'], [0, ''], [120, 'HOT']], ms: 2.3 }));
  pb(P, 568, 642, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'HOT AIR', ls: 2.5 });
  pb(P, 196, 752, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'ENG 1 BLEED', ls: 2.4, ld: -21 }); pb(P, 250, 718, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'PACK 1', ls: 2.5 });
  pb(P, 330, 752, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, bk: 'apuBleed', lab: 'APU BLEED', ls: 2.4, ld: -21 }); knob(P, 400, 722, 8.5, { lab: 'X BLEED', ls: 2.5, marks: [[-60, 'SHUT'], [0, 'AUTO'], [60, 'OPEN']], ms: 2.2 });
  pb(P, 470, 666, { w: 15, h: 15, b: 'ON', bc: LB, lab: 'RAM AIR', ls: 2.5, guard: true }); pb(P, 550, 718, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'PACK 2', ls: 2.5 }); pb(P, 604, 752, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'ENG 2 BLEED', ls: 2.4, ld: -21 });
  mod(P, 646, 600, 148, 62, 'ENG'); ptx(P, 'MAN START', 720, 614, 2.5, LGD, 'center', 700); [['1', 690], ['2', 750]].forEach(q => pb(P, q[1], 640, { w: 15, h: 13, b: 'ON', bc: LB, lab: q[0], ls: 2.5 }));
  mod(P, 646, 666, 148, 120, 'VENTILATION'); [['BLOWER', 682, 712], ['EXTRACT', 756, 712], ['CAB FANS', 719, 760]].forEach(q => pb(P, q[1], q[2], { w: 15, h: 15, t: q[0] === 'CAB FANS' ? '' : 'FAULT', b: q[0] === 'CAB FANS' ? 'OFF' : 'OVRD', lab: q[0], ls: 2.5 }));
  /* Stromversorgung */
  mod(P, 6, 440, 146, 62, 'RCDR'); [['GND CTL', 'ON'], ['CVR ERASE', ''], ['CVR TEST', '']].forEach((q, i) => pb(P, 30 + i * 46, 478, { w: 14, h: 13, b: q[1], bc: LB, ink: !q[1], t: q[1] ? '' : q[0].split(' ')[1], fs: 2.4, lab: q[0], ls: 2.3 }));
  mod(P, 6, 506, 146, 90, 'GPWS'); [['SYS', 'FAULT', 'OFF'], ['G/S MODE', '', 'OFF'], ['FLAP MODE', '', 'OFF']].forEach((q, i) => pb(P, 30 + i * 46, 540, { w: 14, h: 13, t: q[1], b: q[2], lab: q[0], ls: 2.3 })); pb(P, 52, 580, { w: 14, h: 13, b: 'ON', bc: LB, lab: 'LDG FLAP 3', ls: 2.3 }); pb(P, 104, 580, { w: 14, h: 13, t: 'FAULT', b: 'OFF', lab: 'TERR', ls: 2.3 });
  mod(P, 156, 440, 486, 156, 'ELEC');
  L([[230, 548], [560, 548]]); L([[230, 548], [230, 556]]); L([[330, 548], [330, 556]]); L([[470, 548], [470, 556]]); L([[560, 548], [560, 556]]); L([[400, 538], [400, 548]]); L([[260, 494], [260, 548]], 0.5); L([[330, 494], [330, 548]], 0.5);
  [['BAT 1', 262], ['BAT 2', 330]].forEach(q => { lcd(P, q[1], 460, 28, 11, '28.1', LG, { fs: 7.5 }); pb(P, q[1], 486, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: q[0], ls: 2.5, ld: 2.5 }); });
  pb(P, 470, 486, { w: 15, h: 15, t: 'FAULT', b: 'ALTN', lab: 'AC ESS FEED', ls: 2.4 }); pb(P, 560, 486, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'GALY & CAB', ls: 2.4 });
  pb(P, 194, 526, { w: 14, h: 13, t: 'FAULT', lab: 'IDG 1', ls: 2.4, guard: true }); pb(P, 604, 526, { w: 14, h: 13, t: 'FAULT', lab: 'IDG 2', ls: 2.4, guard: true });
  pb(P, 230, 570, { w: 15, h: 15, t: 'FAULT', tk: 'genF1', b: 'OFF', lab: '', ls: 2.5 }); ptx(P, 'GEN 1', 230, 588, 2.5, LGD, 'center', 700);
  pb(P, 330, 570, { w: 15, h: 15, t: 'FAULT', b: 'OFF' }); ptx(P, 'APU GEN', 330, 588, 2.5, LGD, 'center', 700);
  pb(P, 400, 526, { w: 15, h: 15, b: 'OFF', lab: 'BUS TIE', ls: 2.5 });
  pb(P, 470, 570, { w: 15, h: 15, t: 'AVAIL', tc: LG, tk: 'extAvail', b: 'ON', bc: LB, bk: 'extOn' }); ptx(P, 'EXT PWR', 470, 588, 2.5, LGD, 'center', 700);
  pb(P, 560, 570, { w: 15, h: 15, t: 'FAULT', tk: 'genF2', b: 'OFF' }); ptx(P, 'GEN 2', 560, 588, 2.5, LGD, 'center', 700);
  mod(P, 646, 440, 148, 80, 'CARGO SMOKE'); [['DISCH FWD', 682], ['DISCH AFT', 756]].forEach(q => pb(P, q[1], 482, { w: 15, h: 13, t: 'SMOKE', tc: LR, b: 'DISCH', bc: LW, lab: q[0], ls: 2.3, guard: true })); pb(P, 719, 508, { w: 12, h: 9, ink: true, t: 'TEST', fs: 2.4 });
  mod(P, 646, 524, 148, 72, 'CARGO HEAT'); knob(P, 690, 562, 8, { marks: [[-90, 'COLD'], [90, 'HOT']], ms: 2.2 }); pb(P, 752, 562, { w: 14, h: 13, t: 'FAULT', b: 'OFF', lab: 'HOT AIR', ls: 2.3 });
  /* Kraftstoff mit Tankschema */
  mod(P, 6, 300, 146, 136, 'EMER ELEC PWR'); pb(P, 80, 332, { w: 22, h: 12, t: 'RAT & EMER GEN', tc: LR, fs: 2.2 }); pb(P, 42, 384, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, lab: 'MAN ON', ls: 2.4, guard: true }); pb(P, 114, 384, { w: 15, h: 15, b: 'OFF', lab: 'GEN 1 LINE', ls: 2.4 }); pb(P, 80, 420, { w: 12, h: 9, ink: true, t: 'TEST', fs: 2.4 });
  mod(P, 156, 300, 486, 136, 'FUEL');
  [[172, 316], [326, 476], [484, 626]].forEach((q, i) => { c2.strokeStyle = LGD; c2.lineWidth = 0.75; c2.strokeRect(q[0], 352, q[1] - q[0], 72); ptx(P, ['L TK PUMPS', 'CTR TK PUMPS', 'R TK PUMPS'][i], (q[0] + q[1]) / 2, 364, 2.6, LGD, 'center', 700); });
  [[210, '1'], [266, '2'], [366, '1'], [440, '2'], [530, '1'], [588, '2']].forEach(q => pb(P, q[0], 398, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: q[1], ls: 2.4, ld: 2.3 }));
  pb(P, 403, 398, { w: 15, h: 15, t: 'FAULT', b: 'MAN', lab: 'MODE SEL', ls: 2.2 });
  L([[238, 352], [238, 330], [562, 330], [562, 352]]); pb(P, 400, 330, { w: 15, h: 15, t: 'OPEN', tc: LG, b: 'ON', bc: LB, lab: 'X FEED', ls: 2.5, ld: 2.5 });
  mod(P, 646, 300, 148, 136, 'ENG'); ptx(P, 'FADEC GND PWR', 720, 322, 2.5, LGD, 'center', 700); [['1', 690], ['2', 750]].forEach(q => pb(P, q[1], 348, { w: 14, h: 13, b: 'ON', bc: LB, lab: q[0], ls: 2.4 }));
  ptx(P, 'N1 MODE', 720, 384, 2.5, LGD, 'center', 700); [['1', 690], ['2', 750]].forEach(q => pb(P, q[1], 410, { w: 14, h: 13, t: 'FAULT', b: 'ON', bc: LB, lab: q[0], ls: 2.4 }));
  /* Hydraulik */
  mod(P, 6, 170, 146, 62, 'EVAC'); pb(P, 34, 206, { w: 15, h: 13, t: 'EVAC', tc: LR, b: 'ON', bc: LW, lab: 'COMMAND', ls: 2.4, guard: true }); pb(P, 80, 206, { w: 12, h: 9, ink: true, t: 'HORN', fs: 2.2 }); tog(P, 124, 208, { up: 'CAPT', dn: 'CAPT&PURS', pos: 1, fs: 2.0 });
  mod(P, 6, 236, 146, 60, 'FLT CTL'); ['ELAC 1', 'SEC 1', 'FAC 1'].forEach((t, i) => pb(P, 32 + i * 44, 270, { w: 15, h: 14, t: 'FAULT', b: 'OFF', lab: t, ls: 2.4 }));
  mod(P, 156, 170, 486, 126, 'HYD');
  L([[206, 196], [206, 238]]); L([[380, 196], [380, 238]]); L([[560, 196], [560, 238]]); L([[206, 228], [470, 228]], 0.5); L([[470, 228], [560, 228]], 0.5);
  ptx(P, 'GREEN', 206, 190, 2.8, LGD, 'center', 700); ptx(P, 'BLUE', 380, 190, 2.8, LGD, 'center', 700); ptx(P, 'YELLOW', 560, 190, 2.8, LGD, 'center', 700);
  pb(P, 206, 256, { w: 16, h: 16, t: 'FAULT', tk: 'hydF1', b: 'OFF' }); ptx(P, 'ENG 1 PUMP', 206, 276, 2.4, LGD, 'center', 700);
  pb(P, 296, 214, { w: 15, h: 15, lab: 'RAT MAN ON', ls: 2.4, guard: true });
  pb(P, 380, 256, { w: 16, h: 16, t: 'FAULT', b: 'OFF' }); ptx(P, 'ELEC PUMP', 380, 276, 2.4, LGD, 'center', 700);
  pb(P, 470, 210, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'PTU', ls: 2.5 });
  pb(P, 560, 256, { w: 16, h: 16, t: 'FAULT', tk: 'hydF2', b: 'OFF' }); ptx(P, 'ENG 2 PUMP', 560, 276, 2.4, LGD, 'center', 700);
  pb(P, 614, 214, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, bk: 'yElec', lab: 'ELEC PUMP', ls: 2.3 });
  mod(P, 646, 170, 148, 126, 'FLT CTL'); ['ELAC 2', 'SEC 2', 'SEC 3'].forEach((t, i) => pb(P, 676 + i * 44, 210, { w: 15, h: 14, t: 'FAULT', b: 'OFF', lab: t, ls: 2.4 })); pb(P, 720, 264, { w: 15, h: 14, t: 'FAULT', b: 'OFF', lab: 'FAC 2', ls: 2.4 });
  /* Brandschutz, Trägheitsnavigation, Wartung */
  mod(P, 156, 8, 486, 158, 'FIRE');
  [[214, 'ENG 1'], [400, 'APU'], [586, 'ENG 2']].forEach(q => { pb(P, q[0], 62, { w: 40, h: 28, lens: '#3a0b09', t: q[1], b: 'FIRE', ink: '#8a2a24', fs: 4.6, guard: '#d43a30', lab: 'PUSH', ls: 2.6, ld: -36 }); });
  [[186, 'AGENT 1'], [242, 'AGENT 2'], [372, 'AGENT'], [558, 'AGENT 1'], [614, 'AGENT 2']].forEach(q => pb(P, q[0], 132, { w: 15, h: 14, t: 'SQUIB', tc: LW, b: 'DISCH', bc: LA, lab: q[1], ls: 2.3, fs: 2.5 }));
  [[290, 132], [428, 132], [510, 132]].forEach(q => pb(P, q[0], q[1], { w: 13, h: 10, ink: true, t: 'TEST', fs: 2.4 }));
  mod(P, 6, 8, 146, 158, 'ADIRS'); lcd(P, 79, 34, 118, 13, 'TK/GS 266  0', LG, { fs: 7 }); knob(P, 30, 60, 6.5, { lab: 'DATA', ls: 2.2 }); knob(P, 128, 60, 6.5, { lab: 'SYS', ls: 2.2 });
  [['IR 1', 30], ['IR 3', 79], ['IR 2', 128]].forEach(q => { pb(P, q[1], 94, { w: 14, h: 13, t: 'FAULT', b: 'OFF', lab: q[0], ls: 2.3, ld: 2.4 }); knob(P, q[1], 140, 7.5, { a: 0, marks: [[-50, 'OFF'], [0, 'NAV'], [50, 'ATT']], ms: 2.1, mo: 2.4 }); });
  mod(P, 646, 8, 148, 158, 'MAINT'); pb(P, 680, 50, { w: 14, h: 13, b: 'ON', bc: LB, lab: 'BLUE PUMP OVRD', ls: 2.0, guard: true }); pb(P, 756, 50, { w: 14, h: 13, ink: true, t: 'TEST', lab: 'APU AUTO EXTG', ls: 2.0, fs: 2.4 });
  pb(P, 680, 110, { w: 14, h: 13, b: 'ON', bc: LB, lab: 'HIGH ALT LDG', ls: 2.0 }); pb(P, 756, 110, { w: 14, h: 13, b: 'ON', bc: LB, lab: 'CVR MIC', ls: 2.0 });
})();

/* ====================== SEITENKONSOLEN ====================== */
CON.forEach(P => {
  const c2 = P.x, s = P.side, zx = z => s > 0 ? (CON_Z + CON_W - z) * 1000 : (-CON_Z - z) * 1000, xy = x => (x - 2.83) * 1000;
  noise(P, 0, 0, P.WM, P.HM, 16000, 0.04);
  const xs = zx(s * 1.04), ys = xy(3.29);
  shade(P, q => { q.fillStyle = '#2a3036'; prr(q, xs - 52, ys - 58, 104, 116, 10); q.fill(); }, 4, 0.6);
  c2.fillStyle = '#16191c'; c2.beginPath(); c2.arc(xs, ys, 36, 0, TAU); c2.fill(); ptx(P, 'SIDE STICK', xs, ys + 50, 3.2, LGD, 'center', 700);
  const xt = zx(s * TIL_Z), yt = xy(TIL_X);
  mod(P, xt - 60, yt - 62, 120, 124, '', { col: '#53606b' }); c2.strokeStyle = LGD; c2.lineWidth = 0.7; c2.beginPath(); c2.arc(xt, yt, 48, PI * 1.15, PI * 1.85); c2.stroke();
  ptx(P, '75°', xt - 46, yt - 28, 3, LGD, 'center', 700); ptx(P, '75°', xt + 46, yt - 28, 3, LGD, 'center', 700); ptx(P, '0', xt, yt - 54, 3, LGD, 'center', 700); ptx(P, 'STEERING', xt, yt + 52, 3.2, LGD, 'center', 700);
  const xo = zx(s * OXB_Z), yo = xy(3.62);
  shade(P, q => { q.fillStyle = '#1c2024'; q.fillRect(xo - 78, yo - 60, 156, 120); }, 4, 0.6);
  ptx(P, 'OXY', xo, yo - 40, 6, LGD, 'center', 700); ptx(P, 'PRESS TO TEST AND RESET', xo, yo + 44, 3, LGD, 'center', 700);
  c2.fillStyle = '#1a1d20'; c2.beginPath(); c2.arc(zx(s * 1.20), xy(3.42), 34, 0, TAU); c2.fill(); c2.fillStyle = '#0b0c0d'; c2.beginPath(); c2.arc(zx(s * 1.20), xy(3.42), 28, 0, TAU); c2.fill();
  ptx(P, 'CHART', zx(s * 1.12), xy(3.78), 3, LGD, 'center', 700);
});

/* ====================== RÜCKWAND: SICHERUNGSFELD ====================== */
(function () {
  const P = CBP, c2 = P.x; let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  noise(P, 0, 0, P.WM, P.HM, 12000, 0.04);
  for (let gx = 0; gx < 4; gx++) for (let gy = 0; gy < 5; gy++) {
    const x0 = 14 + gx * 196, y0 = 30 + gy * 200; c2.strokeStyle = LGD; c2.lineWidth = 0.7; c2.strokeRect(x0, y0, 182, 180);
    ptx(P, ['AC ESS', 'DC BAT', 'AC 1', 'AC 2', 'DC 1'][gy] + ' ' + (gx + 1), x0 + 91, y0 - 8, 4, LGD, 'center', 700);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) { if (r() < 0.12) continue; const cx = x0 + 14 + i * 22, cy = y0 + 18 + j * 24; c2.fillStyle = '#d9dde0'; c2.beginPath(); c2.arc(cx, cy, 5.2, 0, TAU); c2.fill(); c2.fillStyle = '#111'; c2.beginPath(); c2.arc(cx, cy, 3.8, 0, TAU); c2.fill(); ptx(P, String(1 + Math.floor(r() * 25)), cx, cy + 9.5, 2.8, LGD, 'center', 600); }
  }
})();
/* ====================== COCKPIT: GRUNDKÖRPER, HEBEL, SITZE, LICHT ====================== */
const COCKPIT = { thr: [], sb: null, flap: null, trim: [], stick: [], ped: [] };
(function () {
  const S = [], SD = [], G = [], BK = [], ME = [], GR = [], DK = [];
  const quad = (a, b, c3, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c3, a, c3, d].flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  const fan = pts => { const g = new T.BufferGeometry(), a = []; for (let i = 1; i < pts.length - 1; i++) a.push(pts[0], pts[i], pts[i + 1]); g.setAttribute('position', new T.Float32BufferAttribute(a.flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  const shapeXY = (pts, z) => { const sh = new T.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); return new T.ShapeGeometry(sh).translate(0, 0, z); };
  const beam = (a, b, w, t) => { const d = b.clone().sub(a), L = d.length(), g = new T.BoxGeometry(t, L, w); g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()))); const m = a.clone().add(b).multiplyScalar(0.5); return g.translate(m.x, m.y, m.z); };

  /* Boden mit Teppich, Fussraum, Knieverkleidung */
  const CARPET = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#2b323a'; x.fillRect(0, 0, 256, 256); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 12000; i++) { const v = 26 + (r() * 34 | 0); x.fillStyle = 'rgba(' + v + ',' + (v + 5) + ',' + (v + 12) + ',0.6)'; x.fillRect(r() * 256, r() * 256, 1.4, 1.4); } const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; })();
  c.add(gridGeo(stepsBy(2.50, 3.95 + RW, 0.1), range(-1, 1, 12), (x, u) => [x, CFL + 0.003, u * ckW(x, CFL, 0.072)], { uv: (x, u) => [x * 2.4, u * ckW(x, CFL) * 2.4], flip: true }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.96 }), null, 'Floor', { cast: false });
  SD.push(gridGeo(range(CFL, -0.24, 4), range(-1, 1, 12), (y, u) => [2.52, y, u * Math.min(1.0, ckW(2.52, y, 0.07))]));
  [[1, 2], [3, 4]].forEach(q => { const b0 = MIPB[q[0]], b1 = MIPB[q[1]]; SD.push(quad(b0, b1, V(2.52, -0.24, b1.z), V(2.52, -0.24, b0.z))); });
  SIDES.forEach(s => SD.push(shapeXY([[2.52, CFL], [MIPB[1].x, CFL], [MIPB[1].x, MIP_YB], [2.52, -0.24]], 0.995 * s)));

  /* Mittelsockel: Seitenwände, Front, Rückseite, Kantenleisten */
  const pedSide = [[2.758, CFL], [2.758, MIP_YB], [PED_X0, PED_Y0], [PED_X1, PED_Y], [PED_X2, PED_Y], [PED_X2, CFL]];
  SIDES.forEach(s => { S.push(shapeXY(pedSide, PED_Z * s)); DK.push(rbox(PED_X2 - PED_X1, 0.012, 0.014, 0.005, (PED_X1 + PED_X2) / 2, PED_Y + 0.002, (PED_Z - 0.002) * s)); DK.push(beam(V(PED_X0, PED_Y0 + 0.002, (PED_Z - 0.002) * s), V(PED_X1, PED_Y + 0.002, (PED_Z - 0.002) * s), 0.014, 0.012)); });
  S.push(box(0.004, MIP_YB - CFL, PED_Z * 2, 2.758, (MIP_YB + CFL) / 2, 0), box(0.004, PED_Y - CFL, PED_Z * 2, PED_X2, (PED_Y + CFL) / 2, 0));
  /* MCDU-Gehäuse auf der Schräge */
  const mcdF = [];
  SIDES.forEach(s => { const P = MCF, X = s > 0 ? 0.092 : 0.408, Y = P.H / 2 + 0.002, M = P.frameAt(X, Y); const g = box(0.152, 0.234, 0.012, X, Y, 0.006).applyMatrix4(M); BK.push(g); mcdF.push(M.clone().multiply(new T.Matrix4().makeTranslation(X - 0.073, Y - 0.114, 0.0125))); });

  /* Seitenkonsolen */
  const Y18 = (0.18 - MIP_YB) / MIP_CA;
  CON.forEach(P => {
    const s = P.side, front = [];
    for (let X = 0; X <= MIP.s[2]; X += 0.02) { const p = MIP.pt(s > 0 ? X : MIP.W - X, Y18); if (Math.abs(p.z) >= CON_Z && Math.abs(p.z) <= ckW(p.x, 0.18, 0.072)) front.push(p); }
    front.sort((a, b) => Math.abs(a.z) - Math.abs(b.z)); front.forEach(p => { p.x += 0.004; });
    const end = front[front.length - 1], wall = []; for (let x = end.x; x < 3.95; x += 0.05) wall.push(V(x, 0.18, s * ckW(x, 0.18, 0.072)));
    wall.push(V(3.95, 0.18, s * ckW(3.95, 0.18, 0.072)));
    const poly = [V(3.95, 0.18, CON_Z * s), V(front[0].x, 0.18, CON_Z * s)].concat(front, wall);
    const loc = poly.map(p => [s > 0 ? CON_Z + CON_W - p.z : -CON_Z - p.z, 3.95 - p.x]);
    if (s < 0) loc.reverse();
    const sg = uvLoc(shapeXY(loc, 0), P); P.plateG = () => sg.clone().applyMatrix4(P.frameAt(0.3, 0.5));
    S.push(quad(V(front[0].x, CFL, CON_Z * s), V(3.95, CFL, CON_Z * s), V(3.95, 0.18, CON_Z * s), V(front[0].x, 0.18, CON_Z * s)));
    /* hintere Stirnseite: die Konsole endet hinter dem Sitz, dahinter bleibt der Boden bis zur Rückwand frei */
    S.push(gridGeo(range(CFL, 0.18, 5), [0, 1], (y, f) => [3.95, y, s * lerp(CON_Z, ckW(3.95, y, 0.072), f)]));
    DK.push(rbox(3.95 - front[0].x, 0.014, 0.016, 0.006, (3.95 + front[0].x) / 2, 0.181, CON_Z * s));
  });

  /* Blendschutz: Abdeckung fällt von der Vorderkante zur Unterkante der Frontscheibe ab (so bleibt die Sicht über die Nase frei),
     Kantenwülste, Unterseite und Stirnseiten */
  const H0 = offPoly(GSP, 0, MIP_YT);
  const topPt = X => GSF.pt(X, GSF.H);
  /* vorderste Station, an der die Schürze noch 5 cm unter der Haut und 3 cm innerhalb der Seitenwand liegt */
  const GS_YF = 0.48, gsFront = z => { const az = Math.max(0.03, Math.abs(z)); let a = 1.0, b = 2.8; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (halfW(m, GS_YF) >= az + 0.03 && yOfZ(m, az, true) >= GS_YF + 0.05) b = m; else a = m; } return b + RW; };
  /* Schürze unter der Vorderkante bis zur Haut, damit man von aussen durch den unteren Scheibenrand nicht ins Leere sieht */
  G.push(gridGeo(uniq(GSF.s.concat(range(0, GSF.W, 48))), [0, 1], (X, f) => { const p = topPt(X), xf = Math.min(p.x - 0.05, gsFront(p.z)), xb = xf; return [lerp(xf, xb, f), lerp(GS_YF, 0.30, f), p.z]; }));
  G.push(gridGeo(uniq(GSF.s.concat(range(0, GSF.W, 48))), range(0, 1, 8), (X, f) => { const p = topPt(X), xf = Math.min(p.x - 0.05, gsFront(p.z)), g = f < 0.06 ? f * f / 0.12 : f - 0.03; return [lerp(p.x, xf, f), 0.605 - (0.605 - GS_YF) * g / 0.97, p.z]; }));
  G.push(tube(GST.map(p => p.clone().add(V(0.004, -0.004, 0))), 0.008, { dens: 30, rs: 8, tension: 0.02 }), tube(GSB.map(p => p.clone().add(V(-0.002, 0.002, 0))), 0.0045, { dens: 30, rs: 6, tension: 0.02 }));
  G.push(gridGeo(range(0, GSB.length - 1, (GSB.length - 1) * 6), [0, 1], (t, f) => { const i = Math.min(GSB.length - 2, Math.floor(t)), k = t - i, a = H0[i].clone().lerp(H0[i + 1], k), b = GSB[i].clone().lerp(GSB[i + 1], k); return a.lerp(b, f).toArray(); }));
  [0, GSB.length - 1].forEach(i => { const b = GSB[i], t = GST[i], h = H0[i], xf = Math.min(t.x - 0.05, gsFront(t.z)); G.push(fan([h, b, t, V(xf, GS_YF, t.z)])); });

  /* Überkopfkasten */
  const oy = x => OVH_O.y + (x - OVH_O.x) * OVH_V.y / OVH_V.x, x1 = OVH_O.x + OVH.H * OVH_V.x;
  SIDES.forEach(s => S.push(gridGeo(stepsBy(OVH_O.x, x1, 0.06), [0, 1], (x, f) => [x, lerp(oy(x) - 0.002, ckY(x, 0.40) - 0.06, f), 0.40 * s])));
  [OVH_O.x, x1].forEach(x => S.push(gridGeo(range(-0.40, 0.40, 10), [0, 1], (z, f) => [x, lerp(oy(x), ckY(x, z) - 0.06, f), z])));
  SIDES.forEach(s => DK.push(rod(V(OVH_O.x, OVH_O.y - 0.004, 0.40 * s), V(x1, oy(x1) - 0.004, 0.40 * s), 0.008, 10)));
  [OVH_O.x, x1].forEach(x => DK.push(rod(V(x, oy(x) - 0.004, 0.40), V(x, oy(x) - 0.004, -0.40), 0.008, 10)));
  /* Mittelpfosten: Kompass und Augenpunktanzeige */
  const EYX = (function () { let a = 1.3, b = 2.3; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (FT(m) - 0.07 < 0.90) a = m; else b = m; } return b + RW + 0.02; })();
  BK.push(box(0.05, 0.05, 0.06, 2.06 + RW, 1.045, 0), box(0.012, 0.03, 0.03, EYX, 0.885, 0)); ME.push(sph(0.007, EYX + 0.01, 0.865, 0.013, 1, 1, 1, 10, 8));
  c.add(sph(0.007, EYX + 0.01, 0.865, -0.013, 1, 1, 1, 10, 8), CKM.RED, null, 'Eye position indicator', { cast: false });

  /* Rückwand mit Tür, Beobachtersitz, Feuerlöscher */
  const xb = 3.95 + RW, wall = new T.Shape(); wall.moveTo(-ckW(xb, CFL, 0.06), CFL);
  for (let i = 0; i <= 24; i++) { const y = lerp(CFL, FT(3.95) - 0.06, i / 24); wall.lineTo(-ckW(xb, y, 0.06), y); }
  for (let i = 24; i >= 0; i--) { const y = lerp(CFL, FT(3.95) - 0.06, i / 24); wall.lineTo(ckW(xb, y, 0.06), y); }
  const door = new T.Path(); door.moveTo(-0.41, CFL); door.lineTo(-0.41, CFL + 1.96); door.lineTo(0.41, CFL + 1.96); door.lineTo(0.41, CFL); wall.holes.push(door);
  const wg = new T.ShapeGeometry(wall); wg.rotateY(PI / 2); wg.translate(xb, 0, 0);
  c.add(wg, c.m(0x8a96a1, { metal: 0.05, rough: 0.8 }), null, 'Rear wall', { cast: false });
  const mDoor = c.m(0x6d7a86, { metal: 0.1, rough: 0.6 });
  c.add(merge([box(0.045, 1.95, 0.80, xb + 0.03, CFL + 0.975, 0), box(0.006, 0.62, 0.60, xb + 0.005, CFL + 1.42, 0), box(0.006, 0.70, 0.60, xb + 0.005, CFL + 0.52, 0)]), mDoor, null, 'Cockpit door');
  DK.push(box(0.05, 0.03, 0.86, xb + 0.01, CFL + 1.975, 0), box(0.05, 1.98, 0.03, xb + 0.01, CFL + 0.99, 0.425), box(0.05, 1.98, 0.03, xb + 0.01, CFL + 0.99, -0.425));
  ME.push(box(0.03, 0.025, 0.14, xb - 0.005, CFL + 1.02, -0.27), cyl(0.012, 0.012, 0.02, 'x', xb - 0.002, CFL + 1.55, 0, 12));
  const FAB = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#39465a'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 128; i += 2) { x.fillStyle = i % 4 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'; x.fillRect(i, 0, 1, 128); x.fillRect(0, i, 128, 1); } let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 3000; i++) { x.fillStyle = 'rgba(0,0,0,' + (r() * 0.2) + ')'; x.fillRect(r() * 128, r() * 128, 1, 1); } const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); t.anisotropy = 4; return t; })();
  const mFab = c.m(0xffffff, { map: FAB, metal: 0, rough: 0.95 }), mLeath = c.m(0x1d2127, { metal: 0.05, rough: 0.55 });
  const FB = [], LE = [];
  FB.push(rbox(0.06, 0.42, 0.44, 0.03, 3.91 + RW, 0.06, 0.80), rbox(0.06, 0.52, 0.44, 0.03, 3.915 + RW, 0.62, 0.80), rbox(0.06, 0.18, 0.30, 0.03, 3.915 + RW, 0.98, 0.80));
  ME.push(box(0.03, 0.03, 0.5, 3.925 + RW, -0.20, 0.80));
  c.add(merge([cyl(0.055, 0.055, 0.34, 'y', 3.86 + RW, -0.21, 1.20, 18), sph(0.055, 3.86 + RW, -0.04, 1.20, 1, 0.45, 1, 16, 8)]), CKM.RED, null, 'Fire extinguisher');
  BK.push(cyl(0.02, 0.025, 0.06, 'y', 3.86 + RW, 0.02, 1.20, 10), box(0.06, 0.025, 0.02, 3.835 + RW, 0.05, 1.20)); ME.push(box(0.02, 0.03, 0.14, 3.92 + RW, -0.12, 1.20), box(0.02, 0.03, 0.14, 3.92 + RW, -0.30, 1.20));

  /* Pilotensitze: Gestell auf Schienen, Sitzfläche, Lehne mit Wangen, Kopfstütze, Armlehnen, Gurte */
  SIDES.forEach(s => {
    const zc = 0.56 * s;
    [-1, 1].forEach(q => ME.push(box(0.80, 0.022, 0.04, 3.48, CFL + 0.011, zc + q * 0.17)));
    BK.push(rbox(0.38, 0.34, 0.36, 0.03, 3.52, CFL + 0.19, zc), rbox(0.46, 0.05, 0.44, 0.02, 3.47, -0.04, zc));
    FB.push(rbox(0.50, 0.10, 0.46, 0.04, 3.44, 0.01, zc, { rz: -0.05 }));
    [-1, 1].forEach(q => FB.push(rbox(0.46, 0.06, 0.07, 0.03, 3.44, 0.065, zc + q * 0.215, { rz: -0.05 })));
    const bk = (w, h, d, x, y, z, rz) => rbox(w, h, d, Math.min(0.045, w / 2.2), x, y, z, { rz: rz == null ? -0.2 : rz });
    FB.push(bk(0.13, 0.78, 0.44, 3.745, 0.47, zc), bk(0.11, 0.62, 0.08, 3.705, 0.44, zc + 0.225), bk(0.11, 0.62, 0.08, 3.705, 0.44, zc - 0.225), bk(0.12, 0.20, 0.30, 3.85, 0.97, zc));
    LE.push(bk(0.06, 0.70, 0.46, 3.815, 0.47, zc));
    [-1, 1].forEach(q => { LE.push(rbox(0.34, 0.055, 0.075, 0.025, 3.52, 0.24, zc + q * 0.285)); BK.push(box(0.05, 0.18, 0.03, 3.69, 0.16, zc + q * 0.285)); });
    [-1, 1].forEach(q => { GR.push(beam(V(3.72, 0.86, zc + q * 0.09), V(3.63, 0.13, zc + q * 0.065), 0.045, 0.006), beam(V(3.62, 0.075, zc + q * 0.21), V(3.36, 0.075, zc + q * 0.02), 0.04, 0.006)); });
    GR.push(beam(V(3.22, 0.07, zc), V(3.33, 0.075, zc), 0.04, 0.006)); BK.push(cyl(0.028, 0.028, 0.012, 'y', 3.34, 0.082, zc, 20)); ME.push(cyl(0.011, 0.011, 0.004, 'y', 3.34, 0.09, zc, 14));
  });
  c.add(merge(FB), mFab, null, 'Pilot seats'); c.add(merge(LE), mLeath, null, 'Pilot seats');
  c.add(merge(GR), c.m(0x1f2a36, { metal: 0, rough: 0.85 }), null, 'Harnesses', { cast: false });

  /* Seitenruderpedale */
  SIDES.forEach(s => { const g = new T.Group(); c.g.add(g); COCKPIT.ped.push(g); [-1, 1].forEach(q => { const p = new T.Group(); p.position.set(2.62, -0.30, 0.56 * s + q * 0.09); g.add(p); c.add(rbox(0.024, 0.20, 0.085, 0.01, 0, 0, 0, { rz: 0.35 }), CKM.BLK, p, 'Rudder pedals'); c.add(rod(V(0, 0.02, 0), V(-0.10, 0.04, 0), 0.008, 8), CKM.MET, p, 'Rudder pedals'); p.userData.q = q * s; }); });

  /* Schubhebel, Störklappen- und Klappenhebel, Trimmräder */
  [0.035, -0.035].forEach((z, k) => {
    const g = new T.Group(); g.position.set(TL_PX, PED_Y - TL_D, z); c.g.add(g); COCKPIT.thr.push(g);
    const o = k ? -1 : 1;
    c.add(box(0.016, 0.33, 0.012, 0, 0.165, 0), CKM.MET, g, 'Thrust levers ' + (k + 1));
    c.add(merge([rbox(0.05, 0.08, 0.042, 0.013, 0, 0.35, 0), rbox(0.028, 0.03, 0.044, 0.008, 0.012, 0.395, 0)]), CKM.GRIP, g, 'Thrust levers ' + (k + 1));
    c.add(rbox(0.012, 0.05, 0.034, 0.005, -0.032, 0.334, 0), CKM.BLK, g, 'Reverser latch');
    c.add(cyl(0.0065, 0.0065, 0.006, 'z', 0.004, 0.362, o * 0.0225, 14), CKM.RED, g, 'A/THR disconnect button');
    c.add(box(0.018, 0.003, 0.02, 0, 0.3905, 0), CKM.WH, g, 'Thrust levers ' + (k + 1));
  });
  { const g = new T.Group(); g.position.set(SB_PX, PED_Y - SB_D, 0.134); c.g.add(g); COCKPIT.sb = g; c.add(box(0.012, 0.21, 0.01, 0, 0.105, 0), CKM.MET, g, 'Speed brake lever'); c.add(merge([rbox(0.03, 0.022, 0.066, 0.008, 0, 0.215, 0)]), CKM.GRIP, g, 'Speed brake lever'); }
  { const g = new T.Group(); g.position.set(SB_PX, PED_Y - SB_D, -0.134); c.g.add(g); COCKPIT.flap = g; c.add(box(0.012, 0.21, 0.01, 0, 0.105, 0), CKM.MET, g, 'Flap lever'); c.add(rbox(0.052, 0.028, 0.036, 0.009, 0, 0.215, 0), CKM.WH, g, 'Flap lever'); c.add(box(0.054, 0.006, 0.037, 0, 0.21, 0), CKM.BLK, g, 'Flap lever'); }
  SIDES.forEach(s => {
    const g = new T.Group(); g.position.set(3.21, PED_Y - 0.07, 0.234 * s); c.g.add(g); COCKPIT.trim.push(g);
    const rim = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; rim.push(box(0.012, 0.006, 0.026, Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0, { rz: a })); }
    c.add(merge([cyl(0.117, 0.117, 0.022, 'z', 0, 0, 0, 48)].concat(rim)), CKM.GRIP, g, 'Trim wheel');
    c.add(box(0.03, 0.007, 0.027, 0, 0.121, 0), CKM.WH, g, 'Trim wheel');
  });

  /* Sidesticks, Bugradlenkung, Sauerstoffmasken-Kästen */
  SIDES.forEach(s => {
    const g = new T.Group(); g.position.set(3.29, 0.18, 1.04 * s); c.g.add(g); COCKPIT.stick.push(g);
    c.add(lathe([[0.046, 0], [0.044, 0.008], [0.036, 0.014], [0.038, 0.02], [0.029, 0.027], [0.031, 0.033], [0.022, 0.04], [0.016, 0.05], [0.0001, 0.052]], 24), CKM.BLK, g, 'Sidestick ' + (s > 0 ? 'Captain' : 'Copilot'));
    c.add(cyl(0.011, 0.013, 0.05, 'y', 0, 0.065, 0, 12), CKM.BLK, g, 'Sidestick');
    const grip = new T.Group(); grip.position.set(0, 0.12, 0); grip.rotation.z = 0.2; g.add(grip);
    c.add(merge([sph(0.026, 0, 0, 0, 1.1, 2.6, 1.0, 18, 14), sph(0.024, 0.004, 0.055, 0, 1.15, 0.7, 1.05, 16, 10)]), CKM.GRIP, grip, 'Sidestick');
    c.add(cyl(0.0085, 0.0085, 0.008, 'y', -0.006, 0.072, -0.008 * s, 14), CKM.RED, grip, 'Priority button');
    c.add(rbox(0.012, 0.028, 0.02, 0.004, -0.028, 0.02, 0), CKM.BLK, grip, 'Radio button');
    const t = new T.Group(); t.position.set(TIL_X, 0.18, TIL_Z * s); c.g.add(t);
    c.add(merge([cyl(0.03, 0.036, 0.02, 'y', 0, 0.01, 0, 18), cyl(0.066, 0.066, 0.012, 'y', 0, 0.028, 0, 32), cyl(0.009, 0.009, 0.03, 'y', 0.05, 0.048, 0, 10)]), CKM.BLK, t, 'Nose wheel steering (tiller)');
    BK.push(box(0.12, 0.075, 0.155, 3.62, 0.218, OXB_Z * s)); c.add(merge([box(0.03, 0.004, 0.05, 3.60, 0.257, OXB_Z * s + 0.03), box(0.03, 0.004, 0.05, 3.64, 0.257, OXB_Z * s - 0.03)]), CKM.WH, null, 'Oxygen mask box', { cast: false });
  });

  /* Fensterrahmen: Laibung zwischen Haut und Verkleidung */
  const RV = [];
  SIDES.forEach(side => CWIN.forEach(W => {
    const ring = cwRing(W, side, 0.008, 24).map(q => ({ x: q.x, t: tOfP(q.x, q.y, q.z) }));
    ring.push(ring[0]);
    RV.push(gridGeo(range(0, ring.length - 1, ring.length - 1), [0, 1], (i, f) => { const r = ring[Math.round(i)], q = fpt(r.x, r.t, lerp(-0.004, -0.085, f)); q[0] += RW; return q; }));
  }));
  c.add(merge(RV), c.m(0x2f363e, { metal: 0.1, rough: 0.7 }), null, 'Window frame', { cast: false });

  /* Flächen aufbauen */
  buildPanel(MIP, 'Instrument panel'); buildPanel(GSF, 'Glareshield with FCU and EFIS', { rough: 0.8 }); buildPanel(PED, 'Centre pedestal'); buildPanel(MCF, 'Centre pedestal');
  mcdF.forEach(M => { MCD.frameAt = () => M; MCD.plateG = () => uvLoc(new T.PlaneGeometry(MCD.W, MCD.H).translate(MCD.W / 2, MCD.H / 2, 0), MCD).applyMatrix4(M); buildPanel(MCD, 'MCDU', { noCast: true }); });
  buildPanel(OVH, 'Overhead panel'); CON.forEach(P => buildPanel(P, 'Side console')); buildPanel(CBP, 'Circuit breaker panel', { noCast: true });
  c.add(merge(S), CKM.S, null, 'Instrument panel, pedestal, consoles'); c.add(merge(SD), CKM.SD, null, 'Footwell'); c.add(merge(G), CKM.G, null, 'Glareshield with FCU and EFIS');
  c.add(merge(BK), CKM.BLK, null, 'Cockpit'); c.add(merge(ME), CKM.MET, null, 'Cockpit'); c.add(merge(DK), CKM.SD, null, 'Cockpit');
  /* Raumlicht im Cockpit (immer vorhanden, damit sich die Zahl der Lichter nie ändert) */
  const L = new T.PointLight(0xfff0dc, 0.85, 3.4, 2); L.position.set(3.55 + CKDX, 1.05, 0); scene.add(L); COCKPIT.light = L;
})();

/* Innenraumlicht: Im geschlossenen Cockpit kommt das indirekte Licht (Himmel, Umgebung) nur durch die Scheiben.
   Ein Verdeckungsfeld über der Lage im Cockpit dunkelt Fussraum, Boden und Oberseiten ab; Sonne und Lampen bleiben.
   OCC.value = 1 bei geschlossenem Rumpf, 0 bei Schnitt oder durchsichtigem Rumpf. */
const OCC = { value: 1 };
const OCC_GLSL = `
uniform float uOcc; varying vec3 vOccP; varying vec3 vOccN;
float ckOcc(vec3 p, vec3 n) {
  float h = smoothstep(-0.45, 1.0, p.y), o = mix(0.20, 0.46, h);
  o *= mix(0.50, 1.0, clamp(smoothstep(1.81, 2.41, p.x) + smoothstep(-0.05, 0.30, p.y), 0.0, 1.0));
  o *= 1.0 - 0.38 * max(n.y, 0.0);
  float sz = p.z >= 0.0 ? 1.0 : -1.0;
  o += 0.24 * max(-n.x, 0.0) * smoothstep(0.20, 0.90, p.y);
  o += 0.20 * max(n.z * sz, 0.0) * smoothstep(0.30, 0.95, p.y) * smoothstep(2.00, 2.50, p.x);
  o += 0.12 * max(-n.y, 0.0) * smoothstep(0.90, 1.30, p.y);
  return clamp(o, 0.08, 1.0);
}`;
/* Lichtschleife: Richtungslichter ohne Schatten (Gegenlicht) wirken im geschlossenen Cockpit nur gedämpft */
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
byId.cockpit.g.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(occPatch); });
byId.rumpf.g.traverse(o => { if (o.isMesh && o.userData.sub === 'Cockpit lining') occPatch(o.material); });

/* ---------- Zustand auf Hebel, Schalter und Leuchttasten übertragen ---------- */
COCKPIT.anim = function (A) {
  const run = k => A.n2[k] > 0.5, pwr = A.apuN > 0.95 || A.ext || run(0) || run(1);
  const th = A.rev > 0.05 ? -0.30 - 0.22 * sstep(0, 1, A.rev) : -0.30 + A.thr * 0.65;
  COCKPIT.thr.forEach(g => { g.rotation.z = th; });
  if (COCKPIT.sb) { COCKPIT.sb.rotation.z = 0.30 - 0.55 * A.sb; COCKPIT.sb.position.y = PED_Y - SB_D + (A.gsCmd ? 0.012 : 0); }
  if (COCKPIT.flap) COCKPIT.flap.rotation.z = 0.28 - [0, 1, 1, 2, 3, 4][A.conf] * 0.14;
  COCKPIT.trim.forEach(g => { g.rotation.z = A.ths * 0.9; });
  if (COCKPIT.stick[0]) { COCKPIT.stick[0].rotation.x = -A.roll * 0.28; COCKPIT.stick[0].rotation.z = -A.pitch * 0.28; }
  COCKPIT.ped.forEach(g => g.children.forEach(p => { p.position.x = 2.62 - p.userData.q * A.yaw * 0.03; }));
  const mv = (k, f) => (CK.mov[k] || []).forEach(f);
  mv('gearLever', g => { g.position.y = A.gearCmd ? -0.045 : 0.045; });
  mv('eng1', g => { g.rotation.x = A.eng[0] ? -0.45 : 0.45; }); mv('eng2', g => { g.rotation.x = A.eng[1] ? -0.45 : 0.45; });
  mv('pbrk', g => { g.rotation.z = !A.air && A.ias < 1 && A.thr < 0.05 ? -PI / 2 : 0; });
  const tg = (k, p) => mv(k, g => { g.rotation.x = -p * 0.5; });
  const any = run(0) || run(1);
  tg('tStrobe', A.air ? 1 : 0); tg('tBeacon', any || A.lights ? 1 : -1); tg('tNav', pwr ? 1 : 0); tg('tRwy', A.lights ? 1 : -1); tg('tLand', A.lights ? 1 : -1); tg('tNose', A.lights ? 1 : -1);
  tg('tSeat', any || A.air ? 1 : -1); tg('tSmoke', 0); tg('tExit', any || A.air ? 0 : -1);
  const appr = A.air && A.gearCmd, door = !A.air && A.door > 0.5;
  const LT = {
    apuOn: A.apu, apuStart: A.apu && A.apuN < 0.95, apuAvail: A.apuN > 0.95, apuBleed: A.apuN > 0.95 && !any, extOn: A.ext, extAvail: false, yElec: A.yelec,
    hydF1: !run(0), hydF2: !run(1), genF1: !run(0), genF2: !run(1), gearUnlk: A.gear > 0.01 && A.gear < 0.99, gearDown: A.gear >= 0.99,
    abMAX: !A.air && A.thr > 0.5, abMED: appr, abLO: false, ap1: A.air, ap2: appr, athr: any, fd: true, fcuLoc: appr, appr, ecpHyd: !door, ecpDoor: door
  };
  Object.keys(CK.lit).forEach(k => { const on = pwr && !!LT[k]; CK.lit[k].forEach(m => setLit(m, on)); });
};
/* ====================== KABINE ====================== */
c = comp({
  id: 'kabine', name: 'Passenger cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4b6a8f, clip: true, cast: false, recv: true, anchor: [20, 1.75, 0.5],
  text: 'The example cabin has 16 business seats in 2-2 at the front with 89 cm seat pitch and 190 economy seats in 3-3 behind them with 74 cm. Overhead bins above the rows, the galleys at the front and rear and the lavatories complete the cabin. Seat rails in the floor let airlines choose the layout freely: 180 to 220 seats is typical, 244 at most. Doors 2 and 3 are emergency exits; a wider aisle is kept clear in front of them.',
  facts: [['Typical', '206 seats (16 J, 190 Y)'], ['Maximum', '244 seats'], ['Cabin width', '3.70 m'], ['Seat width economy', 'approx. 46 cm (18 in)'], ['Aisle width', 'approx. 48 cm']],
  parts: ['Cabin floor', 'Business seats', 'Economy seats', 'Overhead bins', 'Ceiling lights', 'Galleys', 'Lavatories', 'Class divider']
});
const CABIN = { j: 0, y: 0 };
/* Economy-Sitzblöcke: [Station der ersten Sitzvorderkante, Reihen]; auch kabine-anim.js liest sie (API.rows) */
const SEATZ = [[9.50, 5], [14.66, 13], [25.62, 13]];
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
  c.add(gridGeo(stepsBy(3.95, 38.35, 0.5), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.1)], { uv: (x, u) => [x * 1.6, u * 3.4] }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.95 }), null, 'Cabin floor with carpet');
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
  for (let r = 0; r < 4; r++) [-1.32, -0.62, 0.62, 1.32].forEach(z => J.push([5.95 + r * 0.89, z]));
  const zones = SEATZ;                                                     // Sitzblöcke zwischen den Türen (Tür 2 bei 13,84 m, Tür 3 bei 24,79 m, Tür 4 bei 36,58 m)
  /* im Heck verjüngt sich die Kabine: wo die äussere Armlehne nicht mehr vor die Wandverkleidung passt, stehen nur vier Sitze */
  zones.forEach(zn => { for (let r = 0; r < zn[1]; r++) { const x = zn[0] + r * 0.737, six = halfW(x + 0.34, FLOOR + 0.66, 0.1) > 1.77; (six ? [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5] : [-1.0, -0.49, 0.49, 1.0]).forEach(z => Y.push([x, z])); } });
  CABIN.j = putSeats(seatGeo(0.62, 0.62, 0x1f2c3f, 0x8a6a4a, true), J, 'Business seats (2-2)', mS);
  CABIN.y = putSeats(seatGeo(0.46, 0.46, 0x34507a, 0xe8eaec, false), Y, 'Economy seats (3-3)', mS);
  /* Gepäckfächer mit Lichtband */
  const prof = [[1.80, 1.12], [1.55, 1.12], [0.62, 1.16], [0.52, 1.28], [0.50, 1.62], [1.25, 1.70], [1.80, 1.70]];
  const shp = new T.Shape(); prof.forEach((p, i) => i ? shp.lineTo(p[0], p[1]) : shp.moveTo(p[0], p[1]));
  const B = [], LS = [], PS = [];
  [[5.62, 9.10], [9.30, 13.05], [14.42, 24.22], [25.40, 34.95]].forEach(r => SIDES.forEach(s => {
    const g = new T.ExtrudeGeometry(shp, { depth: r[1] - r[0], bevelEnabled: false }); g.rotateY(PI / 2); g.scale(1, 1, -1); g.translate(r[0], 0, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = Math.abs(p.getZ(i)), y = p.getY(i); p.setZ(i, Math.min(z, halfW(x, y, 0.1)) * s); }
    const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.31, (p.getY(i) - 1.10) / 0.62);
    g.computeVertexNormals(); B.push(g);
    /* Passagier-Service-Einheit unter dem Fach: Leselampen, Luftdüsen, Anzeigen */
    const pg = gridGeo(stepsBy(r[0], r[1], 0.5), [0.98, 1.30], (x, z) => [x, 1.12 + (1.55 - z) / 0.93 * 0.04 - 0.006, z * s], { uv: (x, z) => [x / 0.737, (z - 0.98) / 0.32] }); PS.push(pg);
    LS.push(box(r[1] - r[0], 0.02, 0.06, (r[0] + r[1]) / 2, 1.72, 0.62 * s));
  }));
  c.add(merge(B), c.m(0xffffff, { map: BIN, metal: 0, rough: 0.5, glow: 0xeceae4, gi: 0.16 }), null, 'Overhead bins');
  c.add(merge(PS), c.m(0xffffff, { map: PSU, metal: 0, rough: 0.6, glow: 0xdedcd6, gi: 0.1 }), null, 'Passenger service units');
  c.add(merge(LS), c.m(0xfff1dc, { glow: 0xfff1dc, gi: 1.6, metal: 0, rough: 1 }), null, 'Ceiling lights');
  c.add(gridGeo(stepsBy(4.6, 36.2, 0.6), [-0.6, 0.6], (x, z) => [x, 1.84 - (1 - (z / 0.6) * (z / 0.6)) * -0.04, z]), c.m(0xf2f0ea, { metal: 0, rough: 0.7, glow: 0xf6f0e4, gi: 0.32 }), null, 'Ceiling panels');
  /* Bordküchen, Waschräume, Klassentrennung */
  /* Einbau an der Kabinenwand: innen eben (z = zi), aussen der Rumpfkontur folgend, damit nichts durch die Haut ragt */
  function wallUnit(x0, x1, zi, side, yTop) {
    const zo = y => Math.max(zi + 0.02, Math.min(halfW(x0, y, 0.11), halfW(x1, y, 0.11)));
    let yT = yTop; while (yT > FLOOR + 0.6 && zo(yT) < zi + 0.18) yT -= 0.03;
    const ys = range(FLOOR + 0.005, yT, 12), P = [gridGeo([x0, x1], ys, (x, y) => [x, y, side * zo(y)]), gridGeo([x0, x1], ys, (x, y) => [x, y, side * zi])];
    [x0, x1].forEach(x => P.push(gridGeo([0, 1], ys, (f, y) => [x, y, side * lerp(zi, zo(y), f)])));
    P.push(gridGeo([x0, x1], [0, 1], (x, f) => [x, yT, side * lerp(zi, zo(yT), f)]));
    return merge(P);
  }
  const G = [], Lv = [], yU = FLOOR + 1.95;
  /* vorn zwischen Cockpitwand und Tür 1: Bordküche rechts, Waschraum links; hinten Waschräume vor Tür 4 und die Bordküche dahinter */
  G.push(wallUnit(4.00, 4.46, 0.40, -1, yU)); SIDES.forEach(s => G.push(wallUnit(37.20, 38.17, 0, s, yU)));
  Lv.push(wallUnit(4.00, 4.46, 0.40, 1, yU));
  SIDES.forEach(s => Lv.push(wallUnit(35.10, 36.00, 0.545, s, yU)));
  c.add(merge(G), c.m(0xbfc6cd, { metal: 0.55, rough: 0.35 }), null, 'Galleys');
  c.add(merge(Lv), c.m(0xe2e4e6, { metal: 0.05, rough: 0.5 }), null, 'Lavatories');
  c.add(merge(SIDES.map(s => box(0.03, 1.3, 1.1, 9.20, FLOOR + 0.65, 1.15 * s))), c.m(0x22344f, { metal: 0, rough: 0.9 }), null, 'Class divider');
})();
byId.kabine.facts.push(['In the model', CABIN.j + ' Business + ' + CABIN.y + ' Economy']);
byId.kabine.text = byId.kabine.text.replace('190 economy seats', CABIN.y + ' Economy seats');

/* ====================== FRACHTRÄUME ====================== */
c = comp({
  id: 'fracht', name: 'Cargo holds', short: 'Cargo', cat: 'Cabin and cargo', ata: '25-50', color: 0xaeb8c1, clip: true, recv: true, anchor: [11.6, -1.0, 1.4],
  text: 'Below the cabin floor are a forward and an aft cargo hold for five LD3-45 containers each, behind them a bulk hold for loose baggage. Roller and ball mats in the floor and a semi-automatic loading system move the containers through the cargo doors on the right side. Smoke detectors monitor all holds; extinguishing agent can be discharged into the forward and aft hold. On the A321LR and XLR, additional tanks take up part of the aft hold.',
  facts: [['Container', '10 × LD3-45'], ['Cargo volume', 'approx. 51.7 m³ (without additional tanks)'], ['LD3-45', '1.56 × 2.44 × 1.14 m'], ['Bulk', 'loose baggage, with net']],
  parts: ['Forward cargo hold', 'Aft cargo hold', 'Bulk cargo hold', 'Container LD3-45', 'Loading rollers', 'Smoke detectors']
});
(function () {
  const F = [], W = [];
  [[6.95, 14.75], [23.65, 31.45], [31.5, 34.3]].forEach(r => {
    F.push(gridGeo(stepsBy(r[0], r[1], 0.4), [-1, 1], (x, u) => [x, CFLOOR, u * halfW(x, CFLOOR, 0.05)]));
    W.push(gridGeo(stepsBy(r[0], r[1], 0.4), range(-1.2, PI + 1.2, 24), (x, t) => { const y = lerp(CFLOOR, FLOOR - 0.2, (Math.sin(t) + 1) / 2), s = Math.cos(t) >= 0 ? 1 : -1; return [x, y, halfW(x, y, 0.06) * s]; }));
  });
  c.add(merge(F), c.m(0x5a646f, { metal: 0.4, rough: 0.6 }), null, 'Cargo floor with rollers');
  const sh = new T.Shape(); [[-0.767, 0], [0.767, 0], [0.767, 0.08], [1.219, 0.53], [1.219, 1.12], [1.19, 1.143], [-1.19, 1.143], [-1.219, 1.12], [-1.219, 0.53], [-0.767, 0.08]].forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
  const ld = new T.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 }); ld.rotateY(PI / 2);
  const L = [];
  for (let i = 0; i < 5; i++) { L.push(ld.clone().translate(7.05 + i * 1.55, CFLOOR + 0.02, 0)); L.push(ld.clone().translate(23.75 + i * 1.55, CFLOOR + 0.02, 0)); }
  c.add(merge(L), c.m(0xb2bcc5, { metal: 0.75, rough: 0.35 }), null, 'Container LD3-45');
  const bags = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) bags.push(tint(rbox(0.5 + rnd() * 0.25, 0.22 + rnd() * 0.12, 0.34 + rnd() * 0.12, 0.05, 31.8 + rnd() * 2.2, CFLOOR + 0.14 + (i % 3) * 0.24, (rnd() - 0.5) * 1.4, { ry: rnd() * 0.6 }), [0x2b3a4e, 0x6b2f2f, 0x3d3d3d, 0x7a6a4f, 0x24485a][i % 5]));
  c.add(merge(bags), c.m(0xffffff, { metal: 0, rough: 0.8, vc: true }), null, 'Loose baggage in the bulk hold');
  c.add(box(0.02, 0.95, 2.2, 31.48, CFLOOR + 0.5, 0), c.m(0x7a8a5a, { metal: 0, rough: 0.9, op: 0.55 }), null, 'Net at the bulk cargo hold');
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
const engP = (s, y, z, side) => V(XE + s, YE + y, ZE * side + z);     // Punkt relativ zum Triebwerk
const pylP = (s, y, z, side) => V(XE + PYD + s, YE + y, ZE * side + z);   // Punkt im flügelfesten Teil des Pylons (PYD hinter dem Triebwerk)
const PIPE = { feed: [], hyd: {} };

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [20.6, -0.7, 9.4],
  text: 'The A321 has one tank in each wing plus the centre tank in the centre wing box; vent surge tanks sit outboard at the wing tips. The engines are fed from the wing tanks only: two electric pumps per side feed through the pylons. Jet pumps empty the centre tank into the wing tanks as soon as there is room. A crossfeed valve connects both sides, and the APU draws fuel through its own line in the tail. Pressure refuelling is through a coupling under the right wing. The A321LR and XLR have additional tanks in the aft cargo hold.',
  facts: [['Standard capacity', 'approx. 23,500 L (wing tanks approx. 7,700 L each, centre tank approx. 8,200 L)'], ['A321LR', 'up to approx. 32,900 L with 3 additional tanks'], ['A321XLR', 'fixed tail tank, up to approx. 39,700 L'], ['Pumps', '2 per wing tank, jet pumps in the centre tank'], ['Refuelling', 'Pressure refuelling under the right wing']],
  parts: ['Wing tanks', 'Centre tank', 'Vent tanks', 'Feed pumps', 'Jet pumps', 'Engine feed lines', 'Crossfeed valve', 'APU line', 'Refuelling coupling']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  const T1 = [[0, SB, 'Centre tank'], [SB + 0.03, 15.85, 'Wing tank'], [15.9, 16.45, 'Vent tank']];
  T1.forEach((t, i) => {
    const g = foilGeo(W, stepsBy(t[0], t[1], 0.7), 0.16, 0.6, { sc: 0.86, nF: 8 }), gb = both(g);
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : ''));
    if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(2.6, 0.2, -0.75, side);
    PIPE.feed.push(tube([pump, onW(ZE - 0.4, 0.18, -0.7, side), onW(ZE, 0.16, -0.6, side), pylP(2.4, 1.17, 0.11, side), engP(2.4, 1.17, 0.11, side), engP(1.9, 1.19, 0.09, side), engP(1.2, 1.05, 0.22, side)], 0.035));
    P.push(cyl(0.07, 0.07, 0.2, 'x', pump.x, pump.y, pump.z, 12), cyl(0.07, 0.07, 0.2, 'x', pump.x + 0.3, pump.y, pump.z, 12));
    L.push(tube([onW(1.2, 0.2, -0.75, side), onW(2.2, 0.2, -0.75, side)], 0.03));                         // Strahlpumpe Mitteltank -> Flügeltank
  });
  L.push(tube([onW(2.6, 0.2, -0.75, 1).setZ(2.3), V(17.95, -1.55, 0.6), V(17.95, -1.55, -0.6), onW(2.6, 0.2, -0.75, -1).setZ(-2.3)], 0.03));   // Querspeiseleitung
  L.push(tube([V(17.95, -1.55, 0.6), V(18.6, -1.5, 1.05), V(24.5, -1.45, 1.05), V(34.5, -1.1, 0.85), V(38.6, -0.55, 0.6), V(40.9, 0.35, 0.25), V(41.4, 0.55, 0.1)], 0.022));   // APU-Leitung
  const rc = onW(7.8, 0.22, -1, -1);
  L.push(tube([rc, onW(6.4, 0.35, -0.6, -1), onW(2.0, 0.35, -0.6, -1), onW(2.0, 0.35, -0.6, 1), onW(9.0, 0.35, -0.6, 1)], 0.03));                      // Betankungsleitung
  PIPE.feed.forEach(g => L.push(g));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.4, 0.08, 0.3, rc.x, rc.y - 0.03, rc.z), cyl(0.12, 0.12, 0.22, 'z', 17.95, -1.55, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, crossfeed valve, refuelling coupling');
})();

/* ====================== HYDRAULIK ====================== */
/* Stellzylinder-Positionen je Verbraucher und System (0 grün, 1 blau, 2 gelb) */
const ACT = { 0: [], 1: [], 2: [] };
(function () {
  const add = (k, p, ax) => ACT[k].push({ p, ax: ax || 'x' });
  SIDES.forEach(side => {
    add(0, onW(13.45, 0.72, 0, side)); add(1, onW(15.0, 0.72, 0, side));                                         // Querruder G + B
    [[0, 0], [1, 2], [2, 1], [3, 2], [4, 0]].forEach(q => { const r = SPOIL_S[q[0]], s = (r[0] + r[1]) / 2; add(q[1], sideV(fv(W, s, spF0(s) - 0.03, 0.4), side)); });   // Spoiler 1,5 G; 2,4 Y; 3 B
    const el = side > 0 ? [1, 0] : [2, 1]; add(el[0], sideV(fv(HT, 1.5, 0.66, 0), side)); add(el[1], sideV(fv(HT, 3.2, 0.66, 0), side));   // Höhenruder L: B+G, R: Y+B
  });
  [0, 1, 2].forEach(k => add(k, fv(VT, 0.7 + k * 0.9, 0.66, 0), 'y'));                                              // Seitenruder G, B, Y
})();
const HYD = [
  { id: 'hyd_g', name: 'Green hydraulics', short: 'Green', col: 0x3fbf5f, k: 0, eng: 1,
    text: 'The green system is supplied by the engine-driven pump on engine 1. It operates the landing gear and its doors, the normal brakes, the thrust reverser of engine 1, slats and flaps (with blue and yellow respectively), the trimmable stabilizer, the ailerons, the left elevator, the rudder and spoilers 1 and 5. The power transfer unit (PTU) couples it with the yellow system without exchanging fluid.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pump', 'Engine-driven pump on engine 1'], ['Users', 'Landing gear, normal brakes, flaps, slats, control surfaces, spoilers 1 and 5'], ['Coupling', 'PTU to the yellow system']],
    parts: ['Engine-driven pump', 'Reservoir', 'PTU', 'Lines', 'Actuators'] },
  { id: 'hyd_b', name: 'Blue hydraulics', short: 'Blue', col: 0x4d7dff, k: 1, eng: 0,
    text: 'The blue system has an electric pump and, as emergency supply, the ram air turbine (RAT), which drops out of the lower fuselage if both engines or the electrical supply fail. It supplies the slats, ailerons, both elevators, the rudder and spoiler 3 and drives the emergency generator when needed.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pump', 'electric; in an emergency the ram air turbine'], ['Users', 'Slats, ailerons, elevators, rudder, spoiler 3, emergency generator']],
    parts: ['Electric pump', 'Ram air turbine (RAT)', 'Reservoir', 'Lines', 'Actuators'] },
  { id: 'hyd_y', name: 'Yellow hydraulics', short: 'Yellow', col: 0xffd23f, k: 2, eng: 2,
    text: 'The yellow system is supplied by the engine-driven pump on engine 2 and an electric pump; a hand pump opens the cargo doors on the ground. It operates the flaps (with green), the trimmable stabilizer, the right elevator, the rudder, spoilers 2 and 4, nose wheel steering, the alternate and parking brake and the thrust reverser of engine 2.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'Engine-driven pump on engine 2, electric pump, hand pump'], ['Users', 'Flaps, control surfaces, spoilers 2 and 4, nose wheel steering, parking brake, cargo doors']],
    parts: ['Engine-driven pump', 'Electric pump', 'Hand pump', 'Reservoir', 'Lines', 'Actuators'] }
];
const RAT = { g: null, blades: null };
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: 'Hydraulics ' + h.short.toLowerCase(), cat: 'Systems', ata: '29', color: h.col, vis: false, clip: true, text: h.text, facts: h.facts, parts: h.parts, anchor: [23.6, -0.75 - h.k * 0.25, -1.6 + h.k * 1.6] });
  const k = h.k, zr = [0.75, 0.25, -0.75][k], res = V(23.55, -1.05, zr), L = [], P = [];
  const mL = flowMat(c, h.col, h.id), mC = c.m(h.col, { metal: 0.5, rough: 0.35 });
  const yk = -1.18 + 0.05 * k, zk = -0.12 + 0.12 * k;                       // Hauptstrang im Rumpf unter dem Boden
  SIDES.forEach(side => {
    const pts = [res, V(23.0, yk, zk * 0.5 + 0.35 * side), onW(2.4, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)];
    stepsBy(3.2, 15.3, 0.9).forEach(s => pts.push(onW(s, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)));
    L.push(tube(pts, 0.026));
  });
  L.push(tube([res, V(24.6, yk, zk), V(35.0, yk + 0.05, zk), V(38.3, -0.15, zk), V(39.8, 0.55, zk * 0.6)], 0.026));             // nach hinten
  SIDES.forEach(side => L.push(tube([V(39.8, 0.55, zk * 0.6), sideV(fv(HT, 1.2, 0.6, 0), side), sideV(fv(HT, 3.4, 0.64, 0), side)], 0.02)));
  L.push(tube([V(39.8, 0.55, zk * 0.6), V(40.3, 1.4, zk * 0.4), fv(VT, 0.6, 0.6, 0.15 * (k - 1)), fv(VT, 0.7 + k * 0.9, 0.62, 0.15 * (k - 1))], 0.02));
  ACT[k].forEach(a => P.push(cyl(0.045, 0.045, 0.34, a.ax, a.p.x - (a.ax === 'x' ? 0.12 : 0), a.p.y, a.p.z, 10)));
  if (k !== 1) {                                                         // Trimmspindel grün + gelb, Klappenantrieb grün + gelb
    P.push(cyl(0.09, 0.09, 0.22, 'x', 40.45, 0.65 + (k ? 0.18 : 0), 0.18 * (k ? -1 : 1), 12));
    const side = h.eng === 1 ? 1 : -1, edp = engP(0.62, -0.62, 1.0, side);
    L.push(tube([edp, engP(0.9, 0.2, 0.75, side), engP(1.7, 1.1, 0.12, side), engP(2.6, 1.26, 0.085, side), pylP(2.6, 1.26, 0.085, side), onW(ZE + 0.1, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)], 0.024));
    P.push(cyl(0.11, 0.11, 0.26, 'x', edp.x, edp.y, edp.z, 12));
  }
  if (k !== 2) P.push(cyl(0.08, 0.08, 0.3, 'y', 21.0, -1.02, 0.25 * (k ? -1 : 1), 12));               // Vorflügelantrieb grün + blau
  if (k === 0) {                                                          // Fahrwerk und Bremsen
    L.push(tube([res, V(22.6, -1.1, 0.9), V(22.3, -1.05, 2.4)], 0.022), tube([res, V(22.6, -1.1, -0.9), V(22.3, -1.05, -2.4)], 0.022));
    L.push(tube([res, V(21.0, yk, 0.3), V(9.0, yk + 0.1, 0.3), V(5.7, -1.2, 0.2)], 0.022));
  }
  if (k === 2) {                                                          // Bugradlenkung, Frachttüren, Park- und Ersatzbremse
    L.push(tube([res, V(21.0, yk, -0.3), V(9.0, yk + 0.12, -0.3), V(5.6, -1.25, -0.15)], 0.022));
    L.push(tube([V(9.0, yk + 0.12, -0.3), V(8.4, -0.95, -1.2), V(8.2, -0.75, -1.65)], 0.018), tube([V(28.0, yk + 0.05, -0.12), V(29.4, -0.95, -1.2), V(29.6, -0.75, -1.65)], 0.018));
    P.push(cyl(0.1, 0.1, 0.3, 'x', 23.9, -1.4, -0.85, 12));
  }
  if (k === 1) {                                                          // Elektropumpe und Stauluftturbine
    P.push(cyl(0.1, 0.1, 0.3, 'x', 23.9, -1.4, 0.85, 12));
    const piv = V(24.35, -1.55, 1.25), rg = pivot(c.g, piv, piv.clone().add(V(0, 0, 1)), 1); RAT.g = rg;
    const tip = V(24.35, -2.85, 1.25);
    c.add(merge([rod(piv, tip, 0.05, 10), cyl(0.1, 0.06, 0.4, 'x', tip.x - 0.05, tip.y, tip.z, 14), sph(0.08, tip.x - 0.27, tip.y, tip.z, 1.4, 1, 1)]), mC, rg.inner, 'Ram air turbine (RAT)');
    const bl = new T.Group(); bl.position.copy(tip).add(V(-0.22, 0, 0)); rg.inner.add(bl); RAT.blades = bl;
    c.add(merge([box(0.03, 0.82, 0.1, 0, 0.41, 0, { ry: 0.3 }), box(0.03, 0.82, 0.1, 0, -0.41, 0, { ry: -0.3 })]), c.m(0x2c3036, { metal: 0.4, rough: 0.5 }), bl, 'RAT propeller');
    L.push(tube([res, V(24.0, -1.4, 1.1), piv], 0.02));
  }
  P.push(cyl(0.2, 0.2, 0.5, 'y', res.x, res.y, res.z, 18));
  if (k === 0) P.push(box(0.36, 0.22, 0.3, 23.0, -1.3, 0.1));             // PTU zwischen grün und gelb
  c.add(merge(L), mL, null, 'Lines');
  c.add(merge(P), mC, null, 'Reservoirs, pumps, actuators');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrics and avionics bay', short: 'Electrics', cat: 'Systems', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [6.3, -0.95, 1.3],
  text: 'One constant-speed generator (IDG) on each engine and one on the APU supply 115 V AC at 400 Hz. Transformer rectifiers turn it into 28 V DC. Two batteries and an emergency generator driven by the blue hydraulic system secure emergency operation. The equipment racks stand in the avionics bay below the cockpit; on the ground, external power is fed in through a receptacle under the nose ahead of the nose gear.',
  facts: [['Generators', '2 × IDG 90 kVA, APU 90 kVA'], ['Alternating current', '115 V, 400 Hz'], ['Direct current', '28 V through 3 transformer rectifiers'], ['Batteries', '2 × 23 Ah'], ['Emergency supply', 'Emergency generator (blue), static inverter']],
  parts: ['Avionics bay', 'Batteries', 'Generator cables', 'Wiring bundles', 'External power receptacle']
});
(function () {
  const mR = c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), R = [];
  [5.95, 6.6, 7.25].forEach(xx => SIDES.forEach(side => R.push(rbox(0.55, 0.95, 0.5, 0.02, xx, -1.3, 0.75 * side))));
  SIDES.forEach(side => R.push(rbox(1.6, 0.75, 0.32, 0.02, 4.4, -1.35, 0.68 * side)));
  c.add(merge(R), mR, null, 'Equipment racks in the avionics bay');
  c.add(merge([rbox(0.3, 0.24, 0.24, 0.02, 6.0, -1.82, 0.16), rbox(0.3, 0.24, 0.24, 0.02, 6.0, -1.82, -0.16)]), mB, null, 'Batteries');
  const L = [];
  SIDES.forEach(side => {
    L.push(tube([engP(0.7, -0.55, 0.9, side), engP(1.2, 0.5, 0.6, side), engP(2.5, 1.265, -0.07, side), pylP(2.75, 1.265, -0.07, side), onW(ZE, 0.2, 0.25, side), onW(2.2, 0.22, 0.3, side), V(17.6, -0.75, 1.5 * side), V(8.0, -0.78, 1.5 * side), V(6.9, -0.9, 0.95 * side)], 0.03));
  });
  L.push(tube([V(41.6, 0.6, -0.2), V(39.5, 0.2, -0.7), V(36.0, -0.75, -1.55), V(18.0, -0.78, -1.6), V(8.0, -0.82, -1.55), V(7.25, -0.95, -1.0)], 0.03));
  L.push(tube([V(2.65, FB(2.65) + 0.06, -0.12), V(3.3, -1.45, -0.55), V(5.7, -1.4, -0.7)], 0.03));
  c.add(merge(L), mW, null, 'Generator and feeder cables');
  c.add(box(0.3, 0.05, 0.2, 2.65, FB(2.65) + 0.02, -0.12), mB, null, 'External power receptacle');
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air (pneumatics)', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [18.4, -0.6, 3.4],
  text: 'Hot compressed air is taken from the high-pressure compressor, normally from the intermediate stage, at low thrust from the high-pressure stage. A precooler in the pylon cools it with fan air to about 200 °C, then ducts along the front spar lead to the fuselage. A crossbleed valve connects both sides, and the APU and a ground connection can feed in. The air supplies the air conditioning, wing anti-ice on slats 3 to 5, the engine starters and the pressure in the hydraulic reservoirs.',
  facts: [['Extraction', 'HP compressor, intermediate and high-pressure stage'], ['Temperature', 'approx. 200 °C after the precooler'], ['Pressure', 'regulated approx. 40 psi'], ['Wing anti-ice', 'Slats 3 to 5'], ['Starting', 'from the APU, ground cart or the other engine']],
  parts: ['Precooler', 'Ducts along the front spar', 'Crossbleed valve', 'APU line', 'Anti-ice ducts', 'Ground connection']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [];
  SIDES.forEach(side => {
    const p = [engP(1.5, 0.75, -0.2, side), engP(2.2, 1.08, -0.06, side), engP(2.75, 1.13, -0.04, side), pylP(2.9, 1.13, -0.04, side)];
    stepsBy(ZE - 0.3, 1.3, 0.7).forEach(s => p.push(onW(s, 0.11, 0.1, side)));
    p.push(V(17.7, -1.25, 0.7 * side), V(17.4, -1.55, 0.55 * side));
    L.push(tube(p, 0.06));
    const wai = [onW(ZE - 0.3, 0.11, 0.1, side), onW(ZE + 0.6, 0.11, 0.1, side)]; stepsBy(8.7, 16.1, 0.7).forEach(s => wai.push(onW(s, 0.06, 0, side)));
    L.push(tube(wai, 0.03));
    P.push(rbox(0.45, 0.22, 0.2, 0.03, XE + PYD + 2.45, YE + 1.11, ZE * side - 0.04));
  });
  L.push(tube([V(17.4, -1.55, 0.55), V(17.4, -1.55, -0.55)], 0.06));
  L.push(tube([V(41.3, 0.5, 0.0), V(39.4, -0.1, 0.75), V(35.5, -1.1, 0.95), V(24.6, -1.25, 0.95), V(18.4, -1.45, 0.62), V(17.4, -1.55, 0.55)], 0.05));
  c.add(merge(L), mD, null, 'Bleed ducts');
  P.push(cyl(0.11, 0.11, 0.3, 'z', 17.4, -1.55, 0, 14), box(0.25, 0.16, 0.25, 18.1, -2.2, 0.4));
  c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Precooler, crossbleed valve, ground connection');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [16.2, -2.25, 1.5],
  text: 'Two air conditioning packs at the front of the wing-to-body fairing cool the bleed air with ram air and a cooling turbine. Filtered recirculated air is added in the mixer unit below the cabin floor; risers in the side walls lead the air to the cabin ceiling, and the cockpit has its own duct. The outflow valve at the rear right controls cabin pressure.',
  facts: [['Packs', '2 air cycle machines'], ['Recirculation', 'approx. 40 %, HEPA filters'], ['Cabin altitude', 'max. approx. 2,400 m (8,000 ft)'], ['Pressure controllers', '2 automatic, 1 manual']],
  parts: ['Pack 1 and 2', 'Ram air inlets', 'Mixer unit', 'Recirculation fans', 'Risers', 'Ceiling ducts', 'Outflow valve']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  SIDES.forEach(side => {
    U.push(rbox(1.9, 0.48, 0.7, 0.06, 16.3, -1.9, 0.85 * side), cyl(0.2, 0.2, 0.36, 'z', 15.7, -1.9, 0.85 * side, 16), cyl(0.22, 0.22, 0.3, 'x', 15.2, -1.05, 0.6 * side, 16));
    L.push(tube([V(17.4, -1.55, 0.55 * side), V(16.9, -1.7, 0.85 * side)], 0.07));
    L.push(tube([V(16.3, -1.62, 0.85 * side), V(15.6, -1.25, 0.55 * side), V(15.0, -1.0, 0.25 * side)], 0.09));
    L.push(tube([V(15.0, -1.0, 0), V(15.1, -0.9, 1.25 * side), V(15.2, -0.2, 1.75 * side), V(15.25, 1.0, 1.72 * side), V(15.3, 1.85, 0.6 * side)], 0.09));
    L.push(tube([V(4.6, 1.88, 0.5 * side), V(36.2, 1.88, 0.5 * side)], 0.07, { dens: 0.6 }));
  });
  U.push(cyl(0.34, 0.34, 0.6, 'y', 15.0, -1.0, 0, 20));
  L.push(tube([V(15.0, -1.0, 0), V(9.0, -0.72, -0.15), V(4.2, -0.72, -0.15), V(3.9, 0.1, -0.15)], 0.07));
  const ov = fpt(34.0, tOf(34.0, -1.05, -1), 0.012); U.push(rbox(0.5, 0.3, 0.06, 0.02, ov[0], ov[1], ov[2]));
  c.add(merge(U), mU, null, 'Packs, mixer unit, recirculation fans, outflow valve');
  c.add(merge(L), mD, null, 'Air ducts');
})();

/* ====================== APU ====================== */
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc9b58a, clip: true, anchor: [42.2, 0.95, 0.75],
  text: 'In the tail cone, behind a firewall, sits a small gas turbine (Honeywell 131-9A or Pratt & Whitney Canada APS 3200). On the ground and in an emergency it supplies electricity through its own generator and bleed air for the air conditioning and engine start. Air enters through an inlet flap on the underside of the tail cone, the exhaust leaves at the tip of the tail.',
  facts: [['Type', 'Honeywell 131-9A or P&WC APS 3200'], ['Generator', '90 kVA'], ['Start limit', 'up to approx. 12,000 m (39,000 ft)'], ['Fire protection', 'Firewall, own fire bottle']],
  parts: ['Gas turbine', 'Gearbox', 'Generator', 'Air intake with flap', 'Exhaust pipe', 'Firewall']
});
const APU = { flap: null };
(function () {
  const mA = c.m(0xc9b58a, { metal: 0.7, rough: 0.35 }), mE = c.m(0x5b5f64, { metal: 0.8, rough: 0.4 });
  const sF = sec(40.6);
  c.add(gridGeo(range(0, 1, 4), TS, (r, t) => { const p = fpt(40.6, t, -0.03); return [40.6, lerp(sF.yc, p[1], r), p[2] * r]; }), c.m(0x9aa3ab, { metal: 0.6, rough: 0.4, op: 0.55 }), null, 'Firewall');
  c.add(merge([cyl(0.3, 0.33, 1.2, 'x', 41.9, 0.72, 0, 24), rbox(0.5, 0.36, 0.48, 0.05, 41.35, 0.45, 0), cyl(0.16, 0.16, 0.36, 'x', 41.15, 0.5, 0.3, 14)]), mA, null, 'Gas turbine, gearbox, generator');
  const end = sec(LEN);
  c.add(merge([tube([V(42.45, 0.74, 0), V(43.5, 0.74, 0), V(LEN - 0.01, end.yc, 0)], 0.15, { rs: 14 }), tube([V(41.25, FB(41.25) + 0.1, -0.05), V(41.4, 0.1, -0.05), V(41.7, 0.42, 0)], 0.13, { rs: 12 })]), mE, null, 'Exhaust pipe and air intake');
  const h0 = V(41.05, FB(41.05) - 0.005, 0), p = pivot(c.g, h0.clone().add(V(0, 0, -0.2)), h0.clone().add(V(0, 0, 0.2)), 1); APU.flap = p;
  c.add(gridGeo(stepsBy(41.05, 41.6, 0.1), [-0.17, 0.17], (x, z) => [x, FB(x) - 0.008, z], { flip: true }), LIVM.apu = c.m(0xe6e8ea, paint({ side: T.DoubleSide })), p.inner, 'Inlet flap');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Water and waste', short: 'Water', cat: 'Systems', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [34.9, -0.9, 1.2],
  text: 'A potable water tank in the aft lower fuselage supplies the galleys and wash basins; compressed air pushes the water through the lines. The vacuum toilets pull waste into a waste tank next to it, which is emptied on the ground through a service panel.',
  facts: [['Potable water', 'approx. 200 L'], ['Waste water', 'approx. 170 L'], ['Toilets', 'Vacuum system'], ['Freeze protection', 'heated lines and drains']],
  parts: ['Potable water tank', 'Waste tank', 'Lines', 'Service connections']
});
(function () {
  c.add(merge([cyl(0.27, 0.27, 1.1, 'x', 34.95, -1.3, 0.42, 18), cyl(0.25, 0.25, 0.95, 'x', 35.2, -1.0, -0.45, 18)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Potable water and waste tank');
  const mL = flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 });
  c.add(merge([tube([V(34.4, -1.2, 0.42), V(20, -0.66, 0.45), V(6.0, -0.66, 0.45), V(4.4, -0.45, 1.05)], 0.02), tube([V(34.4, -1.2, 0.42), V(36.0, -0.6, 0.8), V(37.3, -0.45, 0.6)], 0.02), tube([V(35.8, -0.5, -1.0), V(35.7, -0.8, -0.5)], 0.025), tube([V(4.4, -0.5, 1.0), V(6.8, -0.7, -0.45), V(34.6, -0.95, -0.45)], 0.025)]), mL, null, 'Water and waste lines');
})();
c = comp({
  id: 'sauerstoff', name: 'Oxygen', cat: 'Systems', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [7.0, 1.4, -1.2],
  text: 'In an emergency the pilots breathe from quick-donning masks supplied by a high-pressure bottle in the avionics bay. For the cabin, chemical oxygen generators sit above each seat row in the passenger service units; if cabin pressure is lost, the masks drop out, and pulling a mask starts the generator for about 15 minutes. Portable bottles for the crew complete the system.',
  facts: [['Cockpit', 'High-pressure bottle, quick-donning masks'], ['Cabin', 'chemical generators, approx. 15 min'], ['Deployment', 'automatic above approx. 4,300 m cabin altitude']],
  parts: ['Crew bottle', 'Quick-donning masks', 'Chemical generators', 'Portable bottles']
});
(function () {
  const mB = c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), G = [];
  c.add(merge([cyl(0.12, 0.12, 0.75, 'x', 6.6, -1.62, 1.15, 16), sph(0.12, 6.975, -1.62, 1.15), sph(0.12, 6.225, -1.62, 1.15)]), mB, null, 'Crew oxygen bottle');
  c.add(tube([V(6.6, -1.62, 1.15), V(5.4, -1.0, 1.25), V(3.6, -0.35, 1.30), V(2.98, 0.02, 1.28), V(3.62 + CKDX, 0.19, OXB_Z)], 0.015), flowMat(c, 0x9be86f, 'oxy'), null, 'Line to the quick-donning masks');
  for (let r = 0; r < 36; r++) { const x = r < 4 ? 5.75 + r * 0.91 : r < 9 ? 9.6 + (r - 4) * 0.737 : r < 22 ? 14.45 + (r - 9) * 0.737 : 25.3 + (r - 22) * 0.737; SIDES.forEach(s => G.push(box(0.18, 0.05, 0.42, x, 1.09, 1.0 * s))); }
  c.add(merge(G), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Chemical oxygen generators in the service units');
})();
c = comp({
  id: 'brandschutz', name: 'Fire protection', short: 'Fire protection', cat: 'Systems', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [XE + 2.2, YE + 1.9, ZE + 0.3],
  text: 'Each engine has two fire detection loops and two fire bottles in the pylon; the fire push-button isolates the engine from fuel, hydraulics and bleed air, then the fire is extinguished. The APU has its own bottle in the tail. Smoke detectors monitor the cargo holds, lavatories and the avionics bay; one fire bottle can be discharged into the forward or aft cargo hold.',
  facts: [['Engines', '2 bottles per engine'], ['APU', '1 bottle, extinguishes automatically on the ground'], ['Cargo holds', 'Smoke detectors, 1 fire bottle'], ['Lavatories', 'Smoke detectors, extinguisher in the waste bin']],
  parts: ['Engine fire bottles', 'APU fire bottle', 'Cargo hold fire bottle', 'Smoke detectors', 'Extinguishing lines']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => { [2.05, 2.55].forEach(s => B.push(sph(0.14, XE + PYD + s, YE + 0.86, ZE * side))); L.push(tube([V(XE + PYD + 2.55, YE + 0.86, ZE * side), V(XE + PYD + 2.05, YE + 0.86, ZE * side), V(XE + 2.75, YE + 1.12, ZE * side), V(XE + 2.2, YE + 1.24, ZE * side), V(XE + 1.3, YE + 1.22, ZE * side), V(XE + 0.9, YE + 1.0, ZE * side + 0.5)], 0.015)); });
  B.push(sph(0.13, 40.3, 0.2, 0.55), sph(0.17, 22.7, -0.82, -0.9));
  L.push(tube([V(22.7, -0.82, -0.9), V(14.0, -0.68, -0.9), V(9.0, -0.68, -0.9)], 0.015), tube([V(22.7, -0.82, -0.9), V(25.0, -0.68, -0.9), V(31.0, -0.68, -0.9)], 0.015), tube([V(40.3, 0.2, 0.55), V(41.3, 0.55, 0.35)], 0.015));
  [8.5, 11.5, 13.8, 25.0, 28.0, 30.5, 33.0].forEach(x => B.push(box(0.12, 0.05, 0.12, x, FLOOR - 0.28, 0)));
  c.add(merge(B), mR, null, 'Fire bottles and smoke detectors');
  c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Extinguishing lines');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensors and antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '34', color: 0x6c7a88, clip: true, anchor: [9.4, 2.45, 0.3],
  text: 'The weather radar antenna sweeps inside the radome. At the nose, three pitot probes measure total pressure and static ports the ambient pressure; three angle-of-attack sensors and two temperature probes complete the air data for the three ADIRUs. On the top and bottom of the fuselage sit antennas for radio (VHF), transponder (ATC), collision avoidance (TCAS), distance measuring (DME), GPS and the radio altimeters, and the VOR antennas are in the tip of the fin.',
  facts: [['Air data', '3 pitot, 6 static ports, 3 AoA, 2 TAT'], ['Navigation', '3 ADIRU, GPS, VOR, DME, ILS'], ['Radio', '3 VHF, SATCOM optional'], ['Radar', 'Weather radar with windshear warning']],
  parts: ['Weather radar', 'Pitot probes', 'Angle-of-attack sensors', 'Static ports', 'VHF', 'ATC', 'TCAS', 'DME', 'GPS', 'Radio altimeter', 'VOR']
});
/* Luftdatensonden am Bug, Lage nach dem Airbus-Bild: [x, y, Seite]. Staurohre und Temperaturfühler tief am Bug, Anstellwinkelgeber seitlich
   darüber, Statikplatten vorne unter den Frontscheiben und hinter Tür 1. prb liefert Fusspunkt b, Flächennormale n und Kopfpunkt e. */
const PROBES = {
  pitot: [[2.50, -1.74, 1], [2.50, -1.74, -1], [2.92, -1.66, 1]], aoa: [[3.15, -1.13, 1], [3.15, -1.13, -1], [3.52, -1.24, 1]],
  stat: [[1.84, -0.60, 1], [1.84, -0.60, -1], [5.6, -0.2, 1], [5.6, -0.2, -1]], tat: [[2.14, -1.71, 1], [2.14, -1.71, -1]]
};
const prb = (q, h) => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), n = fnorm(q[0], t); return { t, b, n, e: b.clone().addScaledVector(n, h) }; };
const prbPlate = (q, w, h, off) => { const t = tOf(q[0], q[1], q[2]), r = Math.hypot(q[1] - YCF(q[0]), halfW(q[0], q[1])) || 1, dt = h / 2 / r; return gridGeo(range(q[0] - w / 2, q[0] + w / 2, 3), range(t - dt, t + dt, 3), (x, tt) => fpt(x, tt, off)); };
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  const RY = (FT(0.70) + FB(0.70)) / 2;                                   // Antenne mittig im Radom, Sende-Empfänger vor dem Druckschott
  RADAR.position.set(0.90, RY, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.90, -RY, 0); RADAR.add(ri);
  c.add(merge([cyl(0.34, 0.34, 0.03, 'x', 0.68, RY, 0, 32), box(0.22, 0.08, 0.08, 0.80, RY, 0)]), mA, ri, 'Weather radar antenna');
  c.add(box(0.07, 0.34, 0.36, 0.945, RY, 0), mA, null, 'Radar transceiver');
  const blade = (xx, t, h, len, thick) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * 0.82, h); s.lineTo(len * 0.5, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.03, bevelEnabled: false }); g.translate(-len / 2, -0.02, -(thick || 0.03) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A = [];
  [[6.6, top, 0.07, 0.3], [9.4, top, 0.3, 0.5], [13.2, top, 0.08, 0.25], [30.6, top, 0.3, 0.5], [33.5, top, 0.12, 0.3], [8.3, bot, 0.08, 0.32], [12.2, bot, 0.3, 0.5], [9.1, bot, 0.12, 0.2], [27.2, bot, 0.14, 0.25], [13.9, bot, 0.08, 0.4]].forEach(a => A.push(blade(a[0], a[1], a[2], a[3])));
  c.add(merge(A), mW, null, 'Antennas (VHF, ATC, TCAS, DME, ELT, marker)');
  c.add(merge([sph(0.13, 15.0, FT(15.0), 0, 1, 0.28, 1), sph(0.13, 15.7, FT(15.7), 0, 1, 0.28, 1), box(0.3, 0.03, 0.22, 26.0, FB(26.0) - 0.36, 0.32), box(0.3, 0.03, 0.22, 26.0, FB(26.0) - 0.36, -0.32), box(0.3, 0.03, 0.22, 26.7, FB(26.7) - 0.3, 0)]), mA, null, 'GPS antennas and radio altimeters');
  const P = [];
  PROBES.pitot.forEach(q => { const p = prb(q, 0.075); P.push(rod(p.b, p.e, 0.009, 6), cyl(0.008, 0.008, 0.15, 'x', p.e.x - 0.055, p.e.y, p.e.z, 8)); });
  PROBES.tat.forEach(q => { const p = prb(q, 0.05); P.push(rod(p.b, p.e, 0.011, 6), cyl(0.012, 0.012, 0.05, 'x', p.e.x - 0.012, p.e.y, p.e.z, 8)); });
  PROBES.aoa.forEach(q => { const p = prb(q, 0.022), o = p.b.clone().addScaledVector(p.n, -0.004); P.push(rod(o, p.b.clone().addScaledVector(p.n, 0.005), 0.05, 18), rod(p.b, p.e, 0.011, 8), rod(p.e, p.e.clone().add(V(0.075, 0, 0)), 0.006, 6, 0.002)); });
  PROBES.stat.forEach(q => P.push(prbPlate(q, 0.15, 0.12, 0.002)));
  c.add(merge(P), mP, null, 'Pitot probes, angle-of-attack sensors, static ports');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xff5a5a, label: false, anchor: [26.9, 0.7, 17.4],
  text: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights on the wing tips and tail and red beacons on top and bottom make the aircraft visible; the beacon runs as soon as an engine is running. Landing lights under the wing roots, taxi and take-off lights on the nose gear, logo lights on the horizontal stabilizer and wing inspection lights complete the set.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Strobe', 'Double flash approx. 1 Hz'], ['Beacon', 'red, top and bottom'], ['Landing light', 'under the wing roots']],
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
    add(sideV(fv(W, 2.9, 0.16, -1.1), side), 0xfff3d6, 'land', 4.5, 'Landing lights');
    add(sideV(fv(HT, 1.5, 0.2, 1.1), side), 0xfff3d6, 'logo', 2.0, 'Logo lights');
    add(V(15.6, 0.6, side * (halfW(15.6, 0.6) + 0.01)), 0xfff3d6, 'scan', 1.6, 'Wing inspection light');
  });
  add(V(LEN + 0.03, sec(LEN).yc + 0.12, 0), 0xffffff, 'nav', 1.8, 'White tail light');
  add(V(LEN + 0.03, sec(LEN).yc - 0.12, 0), 0xffffff, 'strobe', 4.5, 'Tail strobe');
  add(V(21.0, FT(21.0) + 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Upper beacon');
  add(V(27.6, FB(27.6) - 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Lower beacon');
})();
/* ====================== EIS- UND REGENSCHUTZ (ATA 30) ======================
   Beheizte Vorflügelnasen 3 bis 5 mit Piccolo-Rohren (fahren mit den Vorflügeln aus), Einlauflippen der Triebwerke,
   beheizte Cockpitscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Ice and rain protection', short: 'Ice protection', cat: 'Systems', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [21.6, -0.55, 11.4],
  text: 'Hot bleed air keeps the leading edges of the three outer slats and the intake lips of both engines free of ice. Electric heaters protect the windshields, side windows, pitot probes, static ports, angle-of-attack sensors and temperature probes. Two wipers deal with rain.',
  facts: [['Wing', 'Bleed air, slats 3 to 5'], ['Engines', 'own high-pressure bleed air for each intake lip'], ['Windows', 'Windshields against ice and fogging, side windows against fogging'], ['Probes', 'electric, automatic with an engine running'], ['Rain', '2 wipers, 2 speeds']],
  parts: ['Piccolo tubes', 'Heated slat leading edges', 'Intake lips', 'Windshield heating', 'Probe heating', 'Windshield wipers']
});
const ICE = { wing: [], eng: [], heat: [] };
(function () {
  const glow = (col, op) => { const m = c.m(col, { metal: 0.1, rough: 0.45, op, glow: 0xff2aa0, gi: 0 }); m.userData.noHi = false; return m; };
  /* 1 Flügel: eigene Gelenke mit derselben Achse wie die Vorflügel 3 bis 5, damit die Heizzone mitfährt */
  const mN = glow(0xff8fd8, 0.42), mP = flowMat(c, 0xff70d0, 'wai', { metal: 0.5, rough: 0.35 });
  ICE.wing.push(mN);
  [2, 3, 4].forEach(i => {
    const r = SLAT_S[i], g = foilGeo(W, stepsBy(r[0] + 0.05, r[1] - 0.05, 0.6), 0, 0.055, { sc: 1.07, nF: 6, caps: false });
    SIDES.forEach(side => {
      const sp = ANIM.slats[i * 2 + (side > 0 ? 0 : 1)], p = pivot(c.g, sp.A, sp.A.clone().add(sp.ax), sp.side); ANIM.slats.push(p);
      c.add(sideGeo(g, side), mN, p.inner, 'Heated slat leading edge ' + (i + 1) + (side > 0 ? ' left' : ' right'));
      c.add(tube(stepsBy(r[0] + 0.1, r[1] - 0.1, 0.45).map(s => onW(s, 0.05, 0, side)), 0.026), mP, p.inner, 'Slat piccolo tube ' + (i + 1));
    });
  });
  /* Zuleitung aus der Zapfluftleitung in der Flügelnase zum ersten beheizten Vorflügel */
  const L = [];
  SIDES.forEach(side => L.push(tube([onW(ZE - 0.3, 0.11, 0.1, side), onW(ZE + 0.5, 0.1, 0, side), onW(8.0, 0.07, 0, side), onW(8.75, 0.06, 0, side)], 0.032)));
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(1.02, 0.045, 10, 72); g.rotateY(PI / 2); g.rotateZ(0.087); g.translate(XE - 0.63, YE, ZE * side);   // Ringkanal in der Lippe, mit dem schräg angeschnittenen Einlauf geneigt
    c.add(g, mE, null, 'Engine intake lip ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(1.75, 0.5, 0, side), engP(1.2, 0.95, 0, side), engP(0.4, 1.12, 0, side), engP(-0.40, 1.1, 0, side), engP(-0.60, 1.03, 0, side)], 0.028));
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
  c.add(merge([].concat(...SIDES.map(side => [fan(CWIN[1], side, 0.006), fan(CWIN[2], side, 0.006)]))), mWf, null, 'Side window heating (fogging)', { cast: false });
  /* 4 Sonden: Staurohre, Anstellwinkelgeber, statische Anschlüsse */
  const mS = glow(0xff70d0, 0.75), S = []; ICE.heat.push(mS);
  PROBES.pitot.forEach(q => { const p = prb(q, 0.075); S.push(cyl(0.02, 0.02, 0.18, 'x', p.e.x - 0.055, p.e.y, p.e.z, 10)); });
  PROBES.tat.forEach(q => { const p = prb(q, 0.05); S.push(cyl(0.024, 0.024, 0.07, 'x', p.e.x - 0.012, p.e.y, p.e.z, 10)); });
  PROBES.aoa.forEach(q => { const p = prb(q, 0.022); S.push(rod(p.b.clone().addScaledVector(p.n, 0.004), p.b.clone().addScaledVector(p.n, 0.03), 0.062, 16)); });
  PROBES.stat.forEach(q => S.push(prbPlate(q, 0.19, 0.16, 0.006)));
  c.add(merge(S), mS, null, 'Probe heating (pitot probes, angle-of-attack sensors, static ports)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Einschübe an den Geräteschränken im Avionikraum (Gangseite), farbig nach Aufgabe. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionics computers and flight recorders', short: 'Computers', cat: 'Avionics and lights', ata: '22 27 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [6.6, -0.75, 0.2],
  text: 'In the avionics bay below the cockpit, the computers sit as standard plug-in units in the equipment racks: flight controls (ELAC, SEC, FAC, SFCC), flight guidance (FMGC), air data and inertial navigation (ADIRU), radio navigation, display and warning computers (DMC, FWC, SDAC) and system computers. The flight data recorder and cockpit voice recorder sit far aft in the fuselage, where they are most likely to survive an impact.',
  facts: [['Flight controls', '2 ELAC, 3 SEC, 2 FAC, 2 SFCC'], ['Flight guidance', '2 FMGC'], ['Navigation', '3 ADIRU, 2 MMR (ILS, GPS), VOR, DME, radio altimeters'], ['Displays', '3 DMC, 2 FWC, 2 SDAC'], ['Recorders', 'FDR and CVR in the tail, orange']],
  parts: ['ELAC', 'SEC', 'FAC', 'SFCC', 'FMGC', 'ADIRU', 'MMR', 'DMC', 'FWC', 'SDAC', 'LGCIU', 'BSCU', 'FDR', 'CVR', 'ELT']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fc', 'ELAC 1 · elevator and aileron computer'], ['fc', 'SEC 1 · spoiler and elevator computer'], ['fc', 'FAC 1 · rudder, yaw damper, flight envelope'],
        ['fg', 'FMGC 1 · flight management and guidance'], ['nav', 'ADIRU 1 · air data and inertial reference'], ['ind', 'DMC 1 · display computer'],
        ['ind', 'FWC 1 · flight warning computer'], ['ind', 'SDAC 1 · system data acquisition'], ['sys', 'LGCIU 1 · landing gear computer']],
    2: [['nav', 'ADIRU 3 · air data and inertial reference (standby)'], ['ind', 'DMC 3 · display computer (standby)'], ['fc', 'SEC 3 · spoiler computer'],
        ['nav', 'MMR 1 · ILS and GPS receiver'], ['nav', 'VOR 1 · VOR receiver'], ['nav', 'DME 1 · distance measuring'],
        ['nav', 'ATC 1 · Transponder Mode S'], ['nav', 'RA 1 · radio altimeter'], ['com', 'VHF 1 · voice radio']],
    3: [['fc', 'SFCC 1 · slat and flap computer'], ['sys', 'BSCU · brake and steering computer'], ['com', 'CIDS 1 · cabin communication'],
        ['sys', 'BMC 1 · bleed computer'], ['fc', 'FCDC 1 · flight control data concentrator'], ['sys', 'EIU 1 · engine interface'],
        ['sys', 'ACSC 1 · air conditioning computer'], ['sys', 'FQIC · fuel quantity computer'], ['ind', 'CFDIU · maintenance computer']],
    '-1': [['fc', 'ELAC 2 · elevator and aileron computer'], ['fc', 'SEC 2 · spoiler and elevator computer'], ['fc', 'FAC 2 · rudder, yaw damper, flight envelope'],
        ['fg', 'FMGC 2 · flight management and guidance'], ['nav', 'ADIRU 2 · air data and inertial reference'], ['ind', 'DMC 2 · display computer'],
        ['ind', 'FWC 2 · flight warning computer'], ['ind', 'SDAC 2 · system data acquisition'], ['sys', 'LGCIU 2 · landing gear computer']],
    '-2': [['nav', 'MMR 2 · ILS and GPS receiver'], ['nav', 'VOR 2 · VOR receiver'], ['nav', 'DME 2 · distance measuring'],
        ['nav', 'ATC 2 · Transponder Mode S'], ['nav', 'RA 2 · radio altimeter'], ['nav', 'TCAS · collision avoidance'],
        ['nav', 'WXR · weather radar computer'], ['nav', 'EGPWS · ground proximity warning'], ['com', 'VHF 2 · voice radio']],
    '-3': [['fc', 'SFCC 2 · slat and flap computer'], ['com', 'CIDS 2 · cabin communication'], ['sys', 'BMC 2 · bleed computer'],
        ['fc', 'FCDC 2 · flight control data concentrator'], ['sys', 'EIU 2 · engine interface'], ['sys', 'ACSC 2 · air conditioning computer'],
        ['com', 'VHF 3 · data link'], ['com', 'ATSU · data link (ACARS, CPDLC)'], ['sys', 'Spare slot']]
  };
  const XR = [5.95, 6.6, 7.25];
  Object.keys(R).forEach(key => {
    const k = +key, side = k > 0 ? 1 : -1, x0 = XR[Math.abs(k) - 1];
    R[key].forEach((u, j) => {
      const col = j % 3, row = Math.floor(j / 3), x = x0 + (col - 1) * 0.17, y = -1.0 - row * 0.3;
      c.add(rbox(0.15, 0.25, 0.06, 0.008, x, y, side * 0.485), G[u[0]], null, u[1]);
    });
  });
  /* Flugschreiber unter dem Kabinenboden hinten, Notsender oben im Heck */
  const mO = c.m(0xff6a00, { metal: 0.2, rough: 0.5 });
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 35.4, FLOOR - 0.2, 0.42), mO, null, 'FDR · flight data recorder');
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 35.4, FLOOR - 0.2, -0.42), mO, null, 'CVR · cockpit voice recorder');
  c.add(rbox(0.3, 0.12, 0.2, 0.02, 37.0, FT(37.0) - 0.42, 0), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · emergency locator transmitter (406 and 121.5 MHz)');
})();
/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für die A320-Familie, gerundet. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Air conditioning and pressurisation', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.5, -0.28, 0.82], t: [16.8, -1.4, 0], span: 21 }, act: ['apu', 'eng'],
    kurz: 'Two air conditioning packs turn hot bleed air into cool, dry cabin air. Cabin pressure builds up because air keeps flowing in and the outflow valve in the tail lets it out only in a throttled way. So the cabin altitude stays at no more than about 8,000 ft even at FL 390.',
    ablauf: [
      'Bleed air from the engines or the APU flows through the flow control valves into the packs in the wing-to-body fairing.',
      'In the pack a heat exchanger cools the air with ram air, a compressor raises pressure and temperature, a second heat exchanger cools it again, and in the cooling turbine the air expands and becomes very cold (air cycle cooling). A water separator dries it.',
      'Filtered recirculated air from the cabin is added in the mixer unit below the cabin floor.',
      'Hot bleed air is mixed in through trim valves: cockpit, forward and aft cabin each get their own temperature.',
      'Two automatic pressure controllers operate the outflow valve, alternating from flight to flight. In the climb the cabin altitude rises slowly, in the descent the controller brings it to the elevation of the destination airport.'
    ],
    cockpit: 'Overhead panel AIR COND with PACK 1 and 2, temperature selection per zone, APU BLEED and X BLEED; panel CABIN PRESS with MODE SEL, MAN V/S CTL and DITCHING (closes all openings below the waterline). ECAM pages BLEED, COND and CAB PRESS.',
    pruef: [
      'Maximum normal differential pressure approx. 8.1 psi. Two safety valves in the aft pressure bulkhead open at approx. 8.6 psi overpressure and at approx. −1 psi, when the outside pressure is higher than inside.',
      'Cabin altitude max. 8,000 ft; warning CAB PR EXCESS CAB ALT from approx. 9,550 ft; passenger masks drop at approx. 14,000 ft.',
      'Time of useful consciousness (TUC) at rest: FL 250 approx. 3–5 min, FL 300 approx. 1–2 min, FL 350 approx. 30–60 s, FL 400 approx. 15–20 s; about half that in a rapid decompression.',
      'Rapid decompression: bang, fog from condensation, cold, flying dust, ear pain. Oxygen masks on, then emergency descent.',
      'RAM AIR valve: emergency ventilation if both packs fail, opens only below 1 psi differential pressure.'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot and flight guidance', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'Two Flight Management and Guidance Computers (FMGC) guide the aircraft. The FM part knows the route, performance data and fuel and computes the whole flight profile; the FG part controls the autopilot (AP), flight director (FD) and autothrust (A/THR). On the FCU the pilots choose whether a value is set by them (selected) or flown by the FMGC (managed).',
    ablauf: [
      'Before the flight the crew enters route, weights, fuel, take-off data and cruise level on the MCDU.',
      'On the FCU each channel (speed, heading, altitude, climb and descent) is pulled (selected, pilot value) or pushed (managed, FMGC profile).',
      'The FMGCs compute the target attitude and target thrust and send them to the flight control computers and the engine controls (FADEC). The autopilot does not move the sidesticks.',
      'Autothrust works without moving the thrust levers: they stay in the CL detent, and thrust varies between idle and that limit.',
      'The flight mode annunciator (FMA) at the top of the PFD shows in five columns what is active (green) and what is armed (blue). In the model: choose cruise or approach and look at the PFD from the pilot seat.'
    ],
    cockpit: 'FCU on the glareshield with AP1, AP2, A/THR, LOC and APPR; two MCDUs on the pedestal; thrust levers with the detents TOGA, FLX/MCT, CL and IDLE; disconnect buttons on the sidestick and the thrust levers.',
    pruef: [
      'The inner control loop stabilises attitude, the outer loop guides onto heading, altitude or beam.',
      'Autoland with two autopilots: fail-passive (CAT 3 SINGLE) means a failure disconnects without a large deviation and the pilot takes over; fail-operational (CAT 3 DUAL) means the landing is completed automatically even after a failure.',
      'Alpha floor: at a very high angle of attack, autothrust sets TOGA thrust by itself (A.FLOOR, then TOGA LK).',
      'Flight director: shows steering commands that the pilot follows by hand.',
      'Managed (pushed): values from the FMGC, shown dashed with a dot on the FCU; selected (pulled): pilot input.'
    ] },
  { id: 'funk', ata: '23', name: 'Radio and communication', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.32, 0.72, 0.62], t: [18, 0.6, 0], span: 38 }, act: [],
    kurz: 'Three VHF radios for voice and data link, and depending on equipment HF for oceanic flights and satellite communication. The antennas sit as flat blade antennas on top and bottom of the fuselage. In the cockpit, frequencies are set on three Radio Management Panels (RMP), and the Audio Control Panel (ACP) selects what you hear and where you transmit.',
    ablauf: [
      'VHF 1 and 2 for voice with air traffic control and the company, VHF 3 usually for data link (ACARS, CPDLC).',
      'On the RMP a frequency is preselected (STBY) and made active with the transfer switch.',
      'Announcements (PA) and interphone run through the cabin data system (CIDS); calls between cockpit and cabin come with a light and a chime.',
      'The emergency locator transmitter (ELT) at the rear of the fuselage transmits automatically after an impact on 406 MHz (satellite) and 121.5 MHz (homing).'
    ],
    cockpit: 'Three RMPs and three ACPs on the pedestal, transmit button on the sidestick, hand microphone, headset; the oxygen mask has its own microphone.',
    pruef: [
      'VHF voice 118.000–136.975 MHz, in Europe with 8.33 kHz spacing; emergency frequency 121.5 MHz.',
      'VHF works only in line of sight: range in NM ≈ 1.23 · (√height transmitter + √height receiver), heights in ft. At FL 350 about 230 NM to a ground station.',
      'HF (2–30 MHz) uses the sky wave reflected by the ionosphere: higher frequencies by day, lower at night.',
      'Transponder codes: 7700 emergency, 7600 radio failure, 7500 unlawful interference.',
      'SELCAL calls the crew with a four-letter code, so they do not have to listen all the time.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Electrical power', col: 0xb48cff, comps: ['elektrik'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.45, 0.2, 0.87], t: [13, -0.9, 0], span: 31 }, act: ['ext', 'apu', 'eng', 'rat'],
    kurz: 'One generator on each engine (IDG), one on the APU and the external power receptacle supply 115 V AC at 400 Hz. Transformer rectifiers (TR) turn it into 28 V DC. Two batteries, a static inverter and an emergency generator driven by the blue hydraulics secure emergency operation.',
    ablauf: [
      'Each engine generator feeds its own side (AC BUS 1 and 2); the sides are separate (split bus).',
      'If a generator fails, bus tie contactors close and another source takes over. Priority: own engine generator, then external power, then APU generator, then the generator of the other side.',
      'TR 1, TR 2 and the essential TR (ESS TR) supply the DC buses; the batteries are on the battery bus.',
      'If both AC buses fail in flight, the ram air turbine (RAT) extends. It drives the blue hydraulics, and its hydraulic motor turns the emergency generator for the most important buses (AC ESS, DC ESS).',
      'Until the emergency generator runs, and at very low speed, the batteries take over; the static inverter then supplies AC for part of the AC ESS bus.'
    ],
    cockpit: 'Overhead panel ELEC with BAT 1 and 2, GEN 1 and 2, APU GEN, EXT PWR, BUS TIE, GALY & CAB and the IDG disconnect switches under guards. ECAM page ELEC.',
    pruef: [
      'AC 115/200 V, 400 Hz, three-phase: at 400 Hz transformers and motors are much smaller and lighter than at 50 Hz.',
      'IDG = generator with a built-in constant speed drive (CSD): the frequency stays fixed although the engine speed varies.',
      'The pilot disconnects an IDG for overheat or loss of oil pressure; it can only be reconnected on the ground.',
      'DC 28 V through TR units; batteries secure emergency supply and APU start.',
      'Load shedding: when power is short, galleys and cabin loads are switched off first.'
    ] },
  { id: 'kabine', ata: '25', name: 'Cabin and emergency equipment', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren'], cut: 'oben', view: 'top', act: [],
    kurz: 'Typically 180 to 220 seats in two classes, 244 at most. Galleys at the front and rear, lavatories, overhead bins and above each seat row a service unit with reading light, air outlet, signs and oxygen masks. The required emergency equipment comes on top.',
    ablauf: [
      'The flight attendant panel (FAP) at door 1 controls lights, temperature, water indication and announcements through the cabin data system (CIDS).',
      'Emergency equipment: life vests under the seats, hand fire extinguishers, first aid kits, megaphones, torches, smoke hoods (PBE), portable oxygen, emergency locator transmitter.',
      'Floor proximity escape path marking glows without power and leads to the exits even in smoke.',
      'The emergency lighting has its own batteries and switches on when power fails.'
    ],
    cockpit: 'Overhead panel SIGNS (seat belts and no smoking), EMER EXIT LT, CALLS, EVAC (evacuation signal) and cabin call.',
    pruef: [
      'At least one cabin crew member per 50 passenger seats (EASA ORO.CC.100).',
      'Evacuation of all occupants within 90 s using half of the exits (CS 25.803).',
      'The smoke hood (PBE) supplies about 15 min of oxygen for firefighting.',
      'Hand fire extinguishers: halon for fires in the cabin, water only for solid materials (class A).'
    ] },
  { id: 'feuer', ata: '26', name: 'Fire protection', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'apu', 'fracht'],
    view: { dir: [-0.6, 0.38, 0.7], t: [22, -0.2, 0.5], span: 34 }, flow: ['fire'], act: [],
    kurz: 'Fires are detected at the engines, the APU, in the cargo holds, the lavatories and the avionics bay. Engines and APU have fixed extinguishing systems with bottles, the cargo hold has its own bottle; hand extinguishers are kept in the cabin and cockpit.',
    ablauf: [
      'Each engine and the APU have two detection loops (A and B). Fire is reported when both respond; if one is faulty, the other is enough.',
      'In a fire: red fire push-button, MASTER WARN and continuous repetitive chime (CRC).',
      'The fire push-button (ENG FIRE) silences the aural warning, closes the fuel low-pressure valve, hydraulic fire valve, bleed and pack valve, disconnects the generator, removes power from the FADEC and arms the squibs.',
      'AGENT 1 discharges the first bottle (in flight after a 10 s wait), AGENT 2 after another 30 s if the fire keeps burning.',
      'On the ground the APU system extinguishes automatically; the cargo extinguisher is triggered from the cockpit after a smoke warning.'
    ],
    cockpit: 'Overhead panel FIRE with ENG 1 FIRE, APU FIRE and ENG 2 FIRE, AGENT buttons and TEST; panel CARGO SMOKE; ECAM warnings with checklist.',
    pruef: [
      'Fire classes: A solids, B liquids, C gases, D metals; for electrical fires remove power first.',
      'Halon interrupts the chemical chain reaction; water cools and is suitable for class A only.',
      'Fire detectors: resistance or capacitance loops (temperature) or gas-filled pneumatic loops; smoke detectors optical or ionisation.',
      'Smoke in the cockpit: oxygen masks at 100 % or overpressure (EMERGENCY), smoke goggles, establish communication.'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flight controls (fly-by-wire)', col: 0x4d7dff, comps: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk', 'rechner'], ctx: [],
    view: { dir: [-0.3, 0.75, 0.6], t: [24, -0.5, 0], span: 40 }, act: ['ctl', 'flaps'],
    kurz: 'Sidesticks and pedals send electrical commands to seven computers: two ELAC (elevators and ailerons), three SEC (spoilers, backup for the elevators) and two FAC (rudder, yaw damper). Hydraulic actuators from three independent systems move the surfaces. In normal law the computers protect the whole flight envelope.',
    ablauf: [
      'In normal law the sidestick does not command a surface deflection but a demand: pitch = load factor (released 1 g, the aircraft holds its path), roll = roll rate.',
      'The computers compare demand and actual values (inertial data from the ADIRUs) and move the actuators; the trimmable stabilizer trims automatically at the same time.',
      'Roll with ailerons and spoilers 2 to 5; spoilers 2 to 4 also act as speed brakes, all five as ground spoilers after landing.',
      'Rudder through the pedals, plus yaw damping and turn coordination by the FACs.',
      'Slats and flaps are driven by torque shafts from one power control unit each; two SFCCs monitor position and synchronisation, wing tip brakes stop them in case of asymmetry.'
    ],
    cockpit: 'Two sidesticks with priority button, pedals, trim wheel (mechanical to the stabilizer), speed brake and flap levers, overhead panel FLT CTL with ELAC, SEC and FAC buttons. ECAM page F/CTL.',
    pruef: [
      'Normal law: load factor +2.5/−1 g (with flaps +2/0 g), pitch attitude +30°/−15°, bank max. 67° (released, back to 33°), angle-of-attack protection and overspeed protection.',
      'Alternate law: some protections are lost, stall warning active. Direct law: the sidestick acts directly on the surfaces, no auto trim (USE MAN PITCH TRIM).',
      'Mechanical backup: rudder through the pedals, stabilizer through the trim wheel.',
      'With the flaps extended, the ailerons droop 5° (aileron droop) and so increase lift.',
      'A321: CONF 1 = 18/0, 1+F = 18/10, 2 = 22/14, 3 = 22/21, FULL = 27/25 (slats/flaps in degrees).'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Fuel system', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone', 'apu'], view: 'top', act: ['eng', 'apu'],
    kurz: 'One tank in each wing and the centre tank in the centre wing box, small vent tanks outboard. The engines are fed from the wing tanks only; the centre tank tops them up through jet pumps. About 23,500 L in total, much more with additional tanks (A321LR, XLR).',
    ablauf: [
      'Two electric pumps per wing tank push the fuel through the low-pressure valve in the pylon to the engine.',
      'The centre tank has no feed pumps: jet pumps, driven by the pump flow of the wing tanks, top up the wing tanks as soon as there is room. The wings stay full for a long time and so relieve the wing root.',
      'The crossfeed valve (X FEED) connects both sides, for example after a pump failure or with an imbalance.',
      'At the engine the high-pressure pump raises the pressure, the metering unit doses the fuel as the FADEC commands; on the way the fuel cools the engine oil and the generator.',
      'Pressure refuelling is done at the coupling under the right wing, automatically up to the preset quantity if required.'
    ],
    cockpit: 'Overhead panel FUEL with pump buttons L1, L2, R1, R2, centre tank transfer and X FEED; ENG MASTER closes the low- and high-pressure valves. ECAM page FUEL, fuel on board (FOB) on the E/WD.',
    pruef: [
      'Jet A-1: freezing point max. −47 °C, density approx. 0.8 kg/L; Jet A (USA) −40 °C; Jet B is a wide-cut fuel with a gasoline fraction.',
      'The A321 cannot jettison fuel: in an emergency a landing above the maximum landing mass is allowed, followed by an inspection.',
      'Vent tanks with NACA inlets keep the tank at ambient pressure and catch overflow.',
      'The maximum zero fuel mass (MZFM) protects the wing root: load in the fuselage bends the wing, fuel in the wing counteracts it.',
      'Bonding during refuelling against sparks from static charge.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulics', col: 0x3fbf5f, comps: ['hyd_g', 'hyd_b', 'hyd_y'], ctx: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'],
    view: 'top', act: ['eng', 'eng1', 'yelec', 'rat'],
    kurz: 'Three independent systems, green, blue and yellow, at 3,000 psi each. Every important control surface has actuators from at least two systems; even after two systems fail, the aircraft stays controllable.',
    ablauf: [
      'Green: engine-driven pump on engine 1. Yellow: engine-driven pump on engine 2, electric pump and hand pump for the cargo doors. Blue: electric pump, in an emergency the ram air turbine.',
      'The PTU (power transfer unit) couples green and yellow without exchanging fluid: if the pressure in one system drops more than 500 psi below the other, the healthy system drives a pump in the weak one. On the ground you hear it as the typical barking.',
      'Priority valves cut off large users at low pressure so the flight controls get priority.',
      'The reservoirs are pressurised with bleed air so the pumps do not cavitate.',
      'In the model: start only engine 1, then the PTU supplies the yellow system.'
    ],
    cockpit: 'Overhead panel HYD with ENG 1 PUMP, ENG 2 PUMP, ELEC PUMP blue and yellow, PTU and RAT MAN ON. ECAM page HYD with pressure, quantity and PTU arrow.',
    pruef: [
      'Pascal: pressure acts equally everywhere, force = pressure × area. 3,000 psi is about 207 bar.',
      'Fluid: synthetic phosphate ester oil (purple), fire-resistant, attacks skin, eyes and paint; never mix with mineral oil (red).',
      'Engine-driven pumps are variable displacement axial piston pumps; they keep the pressure constant.',
      'Accumulators with a nitrogen pre-charge buffer peaks; the brake accumulator holds the parking brake.',
      'If green and yellow fail, blue still powers the elevators, ailerons, rudder and slats; flaps and stabilizer are frozen, and the landing is flown at a higher speed.'
    ] },
  { id: 'eis', ata: '30', name: 'Ice and rain protection', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.72, 0.5, 0.48], t: [19.5, -0.4, 8.5], span: 23 }, act: ['ai', 'eng'],
    kurz: 'Hot bleed air keeps the leading edges of slats 3 to 5 and the engine intake lips free of ice (anti-icing). Windshields, side windows, probes and drain masts are heated electrically. Wipers deal with rain.',
    ablauf: [
      'Wing (WING): bleed air flows through perforated piccolo tubes into the leading edges of the three outer slats and leaves at the bottom. On the ground only a 30 s test runs.',
      'Engines (ENG 1, ENG 2): each engine heats its intake lip with its own high-pressure bleed air, independent of the rest of the bleed system. Idle speed and fuel burn rise slightly.',
      'Windshields are heated against ice and fogging, side windows only against fogging; two controllers (WHC) hold the temperature.',
      'Pitot probes, static ports, angle-of-attack sensors and temperature probes are heated by three probe heat computers (PHC) as soon as an engine runs; on the ground the pitot probes only at low power.',
      'An ice indicator with a light between the windshields shows the crew when ice is building up.'
    ],
    cockpit: 'Overhead panel ANTI ICE with WING, ENG 1, ENG 2 and PROBE/WINDOW HEAT; wiper switch on each side (SLOW, FAST). ECAM memos WING A.ICE and ENG A.ICE.',
    pruef: [
      'Icing conditions: OAT on the ground or TAT in flight at or below 10 °C with visible moisture (clouds, fog with visibility below 1,600 m, rain, snow, slush).',
      'Anti-icing prevents ice from forming (heated continuously), de-icing removes ice that has formed (cyclic, for example with rubber boots).',
      'Clear ice: large supercooled drops near 0 °C, smooth and heavy. Rime ice: small drops at lower temperatures, rough and brittle.',
      'Ice on the wing lowers CLmax and the critical angle of attack and increases drag: the stall can come before the stall warning.',
      'Ground de-icing: type I (hot, thin, short holdover time), types II and IV (thickened, longer). The holdover time starts with the last application.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Displays, warnings, flight recorders', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Six identical screens: one PFD and one ND per pilot, in the middle the ECAM with the E/WD (engines, warnings, memos) and the SD (system pages). Three Display Management Computers (DMC) generate the images; two Flight Warning Computers (FWC) and two System Data Acquisition Concentrators (SDAC) monitor the systems.',
    ablauf: [
      'The SDACs collect system data, the FWCs evaluate it and generate warnings, memos and the checklists on the E/WD.',
      'The SD automatically shows the system page that fits the flight phase or the failure, for example DOOR on the ground or HYD.',
      'Warning levels: level 3 red with MASTER WARN and continuous chime, level 2 amber with MASTER CAUT and single chime, level 1 amber without sound.',
      'During take-off (T.O INHIBIT) and landing (LDG INHIBIT), less important warnings are held back.',
      'The flight data recorder (FDR) stores hundreds of parameters, the cockpit voice recorder (CVR) conversations and sounds in the cockpit. Both sit in the tail and carry underwater locator beacons.'
    ],
    cockpit: 'Glass cockpit with six screens, ECAM control panel on the pedestal (page keys, CLR, RCL, STS, EMER CANC), MASTER WARN and MASTER CAUT on the glareshield, ISIS standby instrument.',
    pruef: [
      'ECAM (Airbus) shows the failure and the remedy together; EICAS (Boeing) shows messages, the checklist is separate.',
      'Colours: red act immediately, amber take note, green normal, blue action or armed, magenta targets and special notes, white titles.',
      'FDR at least 25 h; CVR 25 h on new large aircraft, formerly 2 h; underwater locator beacons now at least 90 days.',
      'Flight recorders are orange and protected against impact, fire and water pressure.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Landing gear and brakes', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd_g', 'hyd_y'],
    view: { dir: [-0.62, -0.12, 0.78], t: [14.5, -2.55, 0], span: 27 }, act: ['gear'],
    kurz: 'Twin-wheel nose gear and two main gears with two wheels each that retract sideways into the fuselage. Retraction and extension are hydraulic through the green system, controlled by two landing gear control interface units (LGCIU). Carbon disc brakes with anti-skid and autobrake.',
    ablauf: [
      'Gear lever up: doors open, the gear retracts, the doors close. This works only in the air, when the shock struts are extended.',
      'Free fall extension: the crank in the cockpit (three turns) unlocks the doors and the gear, which extends by gravity and air loads.',
      'Normal brakes through green with anti-skid and autobrake (BSCU computer); alternate brakes through yellow with an accumulator that also holds the parking brake.',
      'Autobrake LO and MED for landing, MAX for a rejected take-off; the ground spoilers extend at idle and on ground contact.',
      'Nose wheel steering through yellow: up to ±75° with the tiller, ±6° with the pedals.'
    ],
    cockpit: 'Gear lever with three green indications, autobrake buttons LO, MED and MAX, brake pressure indicator, tiller, parking brake on the pedestal. ECAM page WHEEL.',
    pruef: [
      'Limit speeds: VLO extension 250 kt, VLO retraction 220 kt, VLE 280 kt or M 0.67.',
      'Aquaplaning: Vp ≈ 9 · √(tyre pressure in psi) kt with a spinning wheel, ≈ 7.7 · √p when touching down with a non-rotating wheel.',
      'Shock strut: oleo-pneumatic, the gas cushion springs, the oil damps.',
      'The anti-skid system compares wheel speed with the reference speed and releases the brake before the wheel locks.',
      'Fusible plugs in the wheel rims let the air out after heavy braking before a hot tyre bursts.'
    ] },
  { id: 'licht', ata: '33', name: 'Lighting', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'Navigation lights show the direction of flight, strobe lights and the red beacon make the aircraft visible. Landing, taxi and runway turn-off lights light the way, logo and wing lights make the tail and the wing leading edge visible.',
    ablauf: [
      'Beacon: on before an engine starts or the aircraft moves; off after shutdown.',
      'Navigation lights: on as long as the aircraft is in operation.',
      'Strobes: from entering the runway until vacating it after landing.',
      'Landing lights: take-off and landing, usually below 10,000 ft.',
      'Wing lights: checking the wing leading edge for ice at night.'
    ],
    cockpit: 'Overhead panel EXT LT with STROBE, BEACON, WING, NAV & LOGO, RWY TURN OFF, LAND and NOSE (TAXI, T.O).',
    pruef: [
      'Navigation lights: red left, green right (110° each), white aft (140°).',
      'If you see red and green at the same time, the other aircraft is flying straight towards you; white only means you see it from behind.',
      'Anti-collision lights (red beacon, white strobe) are required at night.'
    ] },
  { id: 'navigation', ata: '34', name: 'Air data and navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.5, 0.12, 0.86], t: [4.4, -0.35, 0], span: 11 }, act: ['radar'],
    kurz: 'Three air data and inertial reference systems (ADIRS) provide airspeed, altitude, angle of attack, attitude and position. On top come VOR, DME, ILS and GPS (two multi-mode receivers), radio altimeters, weather radar, transponder, collision avoidance (TCAS) and ground proximity warning (EGPWS).',
    ablauf: [
      'Three pitot probes and six static ports provide total and static pressure, pressure transducers turn them into signals. Three angle-of-attack sensors and two temperature probes complete them.',
      'Each ADIRU combines an air data computer (ADR) and an inertial platform (IR) with laser gyros and accelerometers. On the ground it aligns in about 10 min.',
      'The FMGCs blend inertial, GPS and radio position into the best position and compute its accuracy for RNP procedures.',
      'The ISIS standby instrument has its own sensors and shows attitude, airspeed and altitude even if all screens fail.'
    ],
    cockpit: 'Overhead panel ADIRS (NAV, ATT, OFF), AIR DATA and ATT HDG switching, EFIS control panels on the glareshield, transponder and weather radar control panel on the pedestal.',
    pruef: [
      'Pitot probe blocked, drain open: airspeed drops to zero. Pitot probe and drain blocked: the airspeed indicator acts like an altimeter and over-reads in the climb.',
      'Static port blocked: the altimeter freezes, the VSI shows zero, airspeed under-reads in the climb and over-reads in the descent.',
      'IAS → CAS (position and instrument error) → EAS (compressibility) → TAS (density). At high altitude TAS is much greater than CAS.',
      'ILS: localizer 108.10–111.95 MHz (odd tenths), glide path 329–335 MHz, usually 3°.',
      'TCAS II: traffic advisory (TA) about 40 s, resolution advisory (RA) about 25 s before closest approach. Always follow an RA, even against an ATC instruction.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Oxygen', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine'], cut: 'oben', view: { dir: [-0.15, 0.95, 0.27], t: [12, 0, 0], span: 22 }, flow: ['oxy'], act: [],
    kurz: 'In an emergency the pilots breathe from quick-donning masks supplied by a high-pressure bottle in the avionics bay. For the passengers, chemical oxygen generators sit above each seat row in the service units.',
    ablauf: [
      'Cockpit: the bottle (approx. 1,850 psi) supplies the quick-donning masks through a pressure regulator.',
      'The quick-donning mask can be put on with one hand in under 5 s; selector N (diluted), 100 % and EMERGENCY (overpressure against smoke).',
      'Cabin: above about 14,000 ft cabin altitude the service unit doors open and the masks drop. Only pulling the mask fires the generator; it supplies about 15 min of oxygen and gets hot.',
      'The crew can also release the masks by hand with MASK MAN ON.',
      'Portable bottles and smoke hoods for the cabin crew.'
    ],
    cockpit: 'Overhead panel OXYGEN with CREW SUPPLY, MASK MAN ON and PASSENGER SYS ON; bottle pressure on the ECAM page DOOR/OXY.',
    pruef: [
      'EASA (CAT.IDE.A.235, simplified): the crew needs oxygen all the time above 13,000 ft cabin altitude, and between 10,000 and 13,000 ft after the first 30 min.',
      'Passengers: above 15,000 ft all, between 14,000 and 15,000 ft 30 %, between 10,000 and 14,000 ft 10 % after 30 min.',
      'Aircraft flying above FL 250: quick-donning masks for the pilots and at least 10 min of supply for all passengers.',
      'Hypoxia: hypoxic (altitude), anaemic (too little haemoglobin, for example from carbon monoxide), stagnant (circulation), histotoxic (poisons, alcohol).',
      'Chemical generators (sodium chlorate) cannot be switched off and get very hot.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatics (bleed air)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'apu', 'klima'],
    view: { dir: [-0.45, 0.62, 0.64], t: [19.5, -0.8, 2.2], span: 30 }, act: ['apu', 'eng'],
    kurz: 'Hot compressed air is taken from the high-pressure compressor of both engines, cooled, pressure-limited and distributed to the air conditioning, wing anti-ice, engine starters and reservoirs. On the ground the APU or a ground cart supplies the air.',
    ablauf: [
      'At high rpm the air comes from an intermediate compressor stage; at idle the HP valve opens and takes it from the last stage.',
      'The bleed valve limits the pressure, the precooler in the pylon cools it with fan air to about 200 °C.',
      'Two bleed monitoring computers (BMC) monitor pressure, temperature and leaks; leak detection loops along the ducts trigger the isolation.',
      'When APU bleed is open, the engine valves close and the crossbleed valve opens.',
      'Users: air conditioning and pressurisation, wing anti-ice, engine air starters, pressure in the hydraulic and water reservoirs.'
    ],
    cockpit: 'Overhead panel AIR COND with ENG 1 BLEED, ENG 2 BLEED, APU BLEED and X BLEED (SHUT, AUTO, OPEN). ECAM page BLEED.',
    pruef: [
      'APU bleed: for engine start up to approx. 20,000 ft, for air conditioning up to approx. 22,500 ft.',
      'Bleed air costs thrust and fuel; when take-off performance is tight, the take-off is made with the packs off.',
      'A leak blows hot air onto structure and cables, so it is isolated automatically.',
      'The Boeing 787 needs no bleed air and produces cabin air with electric compressors.'
    ] },
  { id: 'wasser', ata: '38', name: 'Water and waste', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine'], view: { dir: [-0.45, 0.4, 0.8], t: [30, -0.6, 0], span: 22 }, flow: ['water'], act: [],
    kurz: 'A potable water tank in the aft lower fuselage supplies the galleys and wash basins. The toilets work with vacuum and empty into a waste tank next to it.',
    ablauf: [
      'The potable water tank is pressurised with air (bleed air or compressor); that is how the water flows to galleys and wash basins.',
      'Grey water from the wash basins goes overboard through heated drain masts.',
      'The vacuum toilets suck into the waste tank; below approx. 16,000 ft a blower makes the vacuum, above that the difference between cabin and outside air is enough.',
      'On the ground potable water is refilled and waste is pumped out through service panels.'
    ],
    cockpit: 'Quantities on the flight attendant panel (FAP) in the cabin; in the cockpit only fault messages.',
    pruef: [
      'Drain masts are heated so no ice forms that could break off and cause damage.',
      'Grey water goes overboard, toilet waste stays in the tank.'
    ] },
  { id: 'apu', ata: '49', name: 'Auxiliary power unit (APU)', col: 0xc9b58a, comps: ['apu'], ctx: ['zapfluft', 'elektrik'], view: { dir: [0.72, 0.28, 0.64], t: [41.4, 0.55, 0], span: 10 }, act: ['apu'],
    kurz: 'A small gas turbine in the tail cone supplies electricity through its own generator and bleed air for air conditioning and engine start, on the ground and in an emergency. A firewall separates it from the fuselage.',
    ablauf: [
      'APU MASTER SW opens the inlet flap under the tail, START turns the turbine with an electric starter powered by the batteries.',
      'At about 95 % rpm ECAM shows APU AVAIL: generator and bleed air can be used.',
      'The APU control (ECB) regulates speed and exhaust temperature and shuts down if limits are exceeded.',
      'Shutdown: bleed off first, after bleed use a cooling run, then the inlet flap closes.'
    ],
    cockpit: 'Overhead panel APU with MASTER SW and START, APU FIRE, APU GEN and APU BLEED. ECAM page APU with speed, exhaust temperature and flap position.',
    pruef: [
      'Start on batteries up to approx. 25,000 ft, operation up to approx. 39,000 ft; bleed air for engine start up to approx. 20,000 ft, for air conditioning up to approx. 22,500 ft.',
      'In flight the APU is a backup power source; for ETOPS it must start reliably in flight.',
      'Many airports, Zurich among them, limit APU running time on the stand; power and conditioned air then come from the gate.'
    ] },
  { id: 'tueren', ata: '52', name: 'Doors and emergency exits', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: 'side', act: ['door'],
    kurz: 'Four passenger and service doors on each side, plus two large cargo doors low on the right and a door to the aft bulk hold. All fuselage doors are plug doors: cabin pressure presses them into the frame. Cabin versions with overwing exits instead of door 2 also exist.',
    ablauf: [
      'To open, the door lifts, comes free of its stops, swings outwards and folds forward parallel to the fuselage.',
      'Before the flight the slides are armed (ARMED): if the door is opened then, the slide inflates within a few seconds; a pressure cylinder helps to open the door.',
      'The cargo doors open upwards, driven by the yellow hydraulics, on the ground through the electric or hand pump.',
      'The cockpit door is bullet- and intrusion-proof and locked electrically; from outside it opens only after the pilots release it.'
    ],
    cockpit: 'ECAM page DOOR/OXY with every door, slide and hatch; warning with a door open; cockpit door control panel on the pedestal.',
    pruef: [
      'Plug door: larger than its opening, cannot be opened under pressure.',
      'Evacuation within 90 s using half of the exits (CS 25.803).',
      'Depending on equipment, the slides also serve as rafts in a ditching (slide-raft).',
      'Before opening on the ground the cabin must be depressurised, otherwise a door can fly open violently.'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'CFM LEAP-1A engines', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'rev'],
    kurz: 'Two twin-spool turbofans with a bypass ratio of about 11 : 1; most of the thrust comes from the fan. The engine control (FADEC) handles everything from start to shutdown, and the thrust reverser turns only the bypass flow forwards.',
    ablauf: [
      'Low-pressure spool (N1): fan and three-stage booster, driven by the seven-stage low-pressure turbine.',
      'High-pressure spool (N2): ten-stage compressor, driven by the two-stage high-pressure turbine. The combustor (TAPS) burns lean with low nitrogen oxides.',
      'Start: ENG MODE to IGN/START, ENG MASTER ON. The FADEC opens the start valve, bleed air turns the air starter, and with enough N2 ignition and fuel follow. In a hot or hung start the FADEC aborts by itself.',
      'Thrust is controlled by N1: the thrust levers sit in a detent (TOGA, FLX/MCT, CL, IDLE), and the FADEC computes the target from it.',
      'Thrust reverser: translating sleeves move aft, blocker doors close the bypass duct, cascades turn the air forwards; green hydraulics for engine 1, yellow for engine 2.'
    ],
    cockpit: 'ENG MASTER 1 and 2 and ENG MODE on the pedestal, thrust levers with reverser levers, indications N1, EGT, N2 and fuel flow on the E/WD, ECAM page ENG.',
    pruef: [
      'Thrust ≈ air mass flow × increase in velocity: a large fan accelerates a lot of air a little, which is quieter and more economical.',
      'Compressor stall and surge: flow breakdown at the compressor blades; prevented by variable stator vanes (VSV) and bleed valves.',
      'Hot start: EGT above the limit. Hung start: rpm stays below idle. Wet start: no ignition.',
      'Flex take-off: reduced take-off thrust with an assumed temperature, saves the engine.',
      'With altitude, air density and mass flow drop and so does thrust; likewise above the flat rating temperature.'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Fuselage, wing and tail', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'Semi-monocoque construction: frames, stringers and a load-carrying outer skin of aluminium alloys form the fuselage. The wing box of front and rear spars, ribs and stiffened skins is also the fuel tank. The horizontal and vertical tail, fairings and many control surfaces are made of carbon fibre composite.',
    ablauf: [
      'Lift bends the wing upwards; the spar caps and the skin carry the bending, the closed box carries the torsion.',
      'Cabin pressure stretches the fuselage skin; the hoop stress is twice as large as the longitudinal stress.',
      'The forward and aft pressure bulkheads close off the pressure cabin, the aft one as a curved dome.',
      'Fuel in the wing counteracts the bending from lift; that is why the centre tank is emptied first.'
    ],
    cockpit: 'Limits in the manual: maximum masses (MTOM, MLM, MZFM), load factors, differential pressure.',
    pruef: [
      'Limit load must not cause permanent deformation; ultimate load = 1.5 × limit load, at least 3 s without failure.',
      'Safe-life: the part is replaced after a fixed life. Fail-safe: other parts take over. Damage tolerance: cracks grow slowly and are found during inspections.',
      'Load factors for transport aircraft (CS-25): +2.5 g to −1 g, with flaps +2 g to 0 g.',
      'Fatigue from pressure cycles is especially high on short-haul flights: flight cycles are counted, not just hours.'
    ] }
];
/* ====================== FLUGPHYSIK (ATPL 081): MODELL UND LEKTIONEN ======================
   Vereinfachtes, in sich stimmiges Lehrmodell der A321neo: ISA-Atmosphäre, Auftriebskurven je Konfiguration mit Machzahleinfluss,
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
  S: 128, b: 35.8, k: 0.038, cd0: 0.0185, gear: 0.018, np: 0.50, ys: 1.45,
  conf: [[0.20, 14.0, 1.45, 0, -0.08], [0.22, 19.0, 1.90, 0.006, -0.10], [0.50, 18.0, 2.15, 0.016, -0.20], [0.70, 17.5, 2.40, 0.030, -0.26], [0.88, 17.0, 2.55, 0.045, -0.31], [1.10, 16.5, 2.85, 0.075, -0.36]],
  name: ['0', '1', '1+F', '2', '3', 'FULL'],
  /* Faktor auf CLmax mit der Machzahl: Buffet-Grenze sinkt im Transschall */
  mk: pchip([[0, 1], [0.25, 1], [0.45, 0.9], [0.6, 0.74], [0.7, 0.62], [0.76, 0.545], [0.8, 0.475], [0.84, 0.4], [0.86, 0.31], [0.88, 0.22], [0.9, 0.15], [1, 0.1]])
};
/* Mittlere aerodynamische Flügeltiefe aus der Flügelgeometrie des Modells; aerodynamisches Zentrum des Höhenleitwerks */
const MACG = (function () {
  let a = 0, c2 = 0, xl = 0, ys = 0; const n = 600, ds = TIP / n;
  for (let i = 0; i < n; i++) { const s = (i + 0.5) * ds, c = W.ch(s); a += c * ds; c2 += c * c * ds; xl += c * W.le(s) * ds; ys += c * s * ds; }
  let ah = 0, xh = 0; const nh = 200, dh = 6.1 / nh;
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
const pfMcrit = cl => clamp(0.70 - 0.10 * (cl - 0.5), 0.6, 0.78);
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
  const alLim = MM => pfCL(0, k, MM).ac - (st.law ? 1 : 0);
  if (st.prim === 'alpha') {
    al = st.alpha;
    M = pfMachFor(al, k, Lreq, at.p, 0.4);
    if (st.law && al > alLim(M)) { al = alLim(M); lim = 'amax'; M = pfMachFor(al, k, Lreq, at.p, M); }
    if (M > 0.92 || mToCas(M, at.p) / KT > 400) { st = Object.assign({}, st, { prim: 'ias', ias: Math.min(400, mToCas(Math.min(M, 0.92), at.p) / KT) }); M = null; }
  }
  if (st.prim === 'ias') {
    M = casToM(clamp(st.ias, 60, 420) * KT, at.p);
    const clr = Lreq / (0.7 * at.p * M * M * S), r = pfCL(0, k, M), lm = alLim(M);
    if (clr >= r.cmax || pfAlpha(clr, k, M) > lm) {
      al = lm; lim = st.law ? 'amax' : 'vs';
      for (let i = 0; i < 6; i++) { M = pfMachFor(al, k, Lreq, at.p, M); al = alLim(M); }
    } else al = pfAlpha(clr, k, M);
  }
  const aI = al + (st.dAl || 0), r = pfCL(aI, k, M), cl = r.cl, q = 0.7 * at.p * M * M;
  const mc = pfMcrit(cl), sh = sstep(mc, mc + 0.15, M);
  const cd0 = AERO.cd0 + C[3] + (st.gear ? AERO.gear : 0), cdi = AERO.k * cl * cl * (k ? 1.08 : 1), cdw = M > mc ? 20 * Math.pow(M - mc, 4) : 0;
  const cds = Math.min(0.25, aI > r.ac - 2 ? 0.004 * Math.pow(aI - (r.ac - 2), 2) : 0), cd = cd0 + cdi + cdw + cds;
  const L = q * S * cl, D = q * S * cd, Treq = Math.max(0, D + Wn * Math.sin(st.gam * D2R));
  const Tmax = 286000 * (at.rho / 1.225) * (1 - 0.25 * M);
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
    mmo: M > 0.82, vmo: mToCas(M, at.p) / KT > 350, radius: tp > 1e-4 ? tas * tas / (G0 * tp) : Infinity, rate: tp > 1e-4 ? G0 * tp / tas / D2R : 0,
    prot: { prot: r.ac - 3.5, floor: r.ac - 2.2, max: r.ac - 1 }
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
    set: { prim: 'ias', ias: 270, alt: 35000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In unaccelerated straight flight the four forces balance: lift L carries weight W, thrust T balances drag D. Lift acts perpendicular to the airflow, drag parallel to it.</p><p>Thrust, drag and tail force are drawn five times larger: in cruise the A321neo carries about 70 t with only about 4 t of thrust, the ratio L/D is about 17.</p>' +
      '<div class="fx">L = ½ ρ v² S C<sub>L</sub> · D = ½ ρ v² S C<sub>D</sub></div><h3>Remember</h3><ul>' +
      '<li>Climb: L = W · cos γ and T = D + W · sin γ. In the climb lift is smaller than weight, thrust takes the rest.</li>' +
      '<li>The climb angle depends on excess thrust (sin γ = (T − D) / W), the rate of climb on excess power.</li>' +
      '<li>Glide without thrust: glide ratio = L/D. With L/D = 17 you get about 180 km from 35,000 ft (10.7 km).</li>' +
      '<li>The engines hang below the centre of gravity: more thrust raises the nose, less thrust lowers it.</li></ul>' +
      '<p class="try">Try it: set flight path angle γ to +3° and watch the thrust arrow.</p>' },
  { id: 'winkel', name: 'Angle of attack, attitude, flight path', sub: 'α, θ and γ', view: 'pnose', chart: 'cl',
    set: { prim: 'ias', ias: 140, alt: 2000, mass: 70, cg: 30, conf: 5, gear: true, gam: -3, phi: 0 }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Three angles are often confused. Pitch attitude θ measures the longitudinal axis against the horizon, flight path angle γ the flight path against the horizon and angle of attack α the longitudinal axis against the airflow. Without bank, θ = α + γ.</p><p>On the approach on the 3° glide path the A321 descends although its nose points slightly up: γ is negative, α clearly positive.</p><p class="key">In the picture: <span style="--c:#f2f6fa">horizon</span> white dashed, <span style="--c:#ffe066">flight path</span> yellow, <span style="--c:#9fe8ff">longitudinal axis</span> light blue. The arcs show <span style="--c:#ff8ad1">α</span>, <span style="--c:#9fe8ff">θ</span> and <span style="--c:#ffe066">γ</span>.</p>' +
      '<div class="fx">θ = α + γ</div><h3>Remember</h3><ul>' +
      '<li>Angle of attack always refers to the airflow, not to the horizon.</li>' +
      '<li>Less speed at the same mass needs more angle of attack, because C<sub>L</sub> = 2W / (ρ v² S) must rise.</li>' +
      '<li>The angle of incidence between wing chord and longitudinal axis is built in; here it is included in the fuselage angle of attack.</li>' +
      '<li>In the flare before touchdown α increases and the path becomes flatter.</li></ul>' +
      '<p class="try">Try it: change the flight path angle between −3° and +8°. The angle of attack stays almost the same, the pitch attitude follows the path.</p>' },
  { id: 'stall', name: 'Lift and stall', sub: 'CL-α curve, critical angle of attack', view: 'pwing', chart: 'cl',
    set: { prim: 'alpha', alpha: 8, alt: 5000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Lift grows almost linearly with angle of attack until the flow on the upper surface starts to separate from the trailing edge. At the critical angle of attack C<sub>L,max</sub> is reached; beyond it lift collapses: the stall.</p><p>The wool tufts on the left wing show it: they lie flat while the flow is attached and flutter or point forwards where it has separated.</p>' +
      '<div class="fx">V<sub>S</sub> = √( 2 W / (ρ S C<sub>L,max</sub>) )</div><h3>Remember</h3><ul>' +
      '<li>An aircraft always stalls at the same critical angle of attack, whatever the speed, mass, bank or attitude.</li>' +
      '<li>V<sub>S</sub> grows with √mass and with √n: by 41 % in a 60° bank (n = 2).</li>' +
      '<li>Swept wings tend to stall at the tips. These lie behind the centre of gravity, so the centre of pressure moves forwards and the nose rises (pitch-up). Remedies: washout, slats, wing fences, vortex generators.</li>' +
      '<li>Signs: buffet, stall warning, soft controls, sinking despite the elevator pulled back.</li>' +
      '<li>Recovery: first reduce angle of attack (nose down), then thrust, then wings level.</li></ul>' +
      '<p class="try">Try it: pull the angle of attack beyond the critical value and watch the tufts.</p>' },
  { id: 'cp', name: 'Centre of pressure and neutral point', sub: 'CP, AC, NP in % MAC', view: 'pmid', chart: 'profil',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>The centre of pressure (CP) is the point where the resultant aerodynamic force acts. On a cambered aerofoil it moves forwards as the angle of attack increases and aft as it decreases, because the pressure distribution shifts.</p><p>For stability it is easier to work with the aerodynamic centre (AC): there the pitching moment does not change with angle of attack. In subsonic flow it lies at about 25 % of the mean aerodynamic chord (MAC).</p>' +
      '<div class="fx">x<sub>CP</sub> = x<sub>AC</sub> − C<sub>m,AC</sub> / C<sub>L</sub> · MAC</div><h3>Remember</h3><ul>' +
      '<li>Besides lift, a fixed nose-down moment from the camber acts at the AC (C<sub>m,AC</sub> &lt; 0).</li>' +
      '<li>The neutral point (NP) is the AC of the whole aircraft including the tail; it lies behind the AC of the wing.</li>' +
      '<li>Flaps move the centre of pressure aft and create a nose-down moment.</li>' +
      '<li>In transonic flow AC and CP move aft (see Mach tuck).</li>' +
      '<li>Positions are given in % MAC: 0 % is the leading edge, 100 % the trailing edge of the MAC.</li></ul>' +
      '<p class="try">Try it: reduce speed slowly. The MAC ruler on the left wing and the «Aerofoil» diagram show how the centre of pressure moves forwards.</p>' },
  { id: 'stab', name: 'Centre of gravity and stability', sub: 'Static margin, gust, tail load', view: 'pmid', chart: 'stab',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>An aircraft is longitudinally statically stable if the centre of gravity (CG) lies ahead of the neutral point (NP). If a gust raises the angle of attack, the extra lift acts at the neutral point behind the CG and pushes the nose back.</p><p>The distance between CG and NP in % MAC is called the static margin. Trigger a gust with different CG positions.</p>' +
      '<div class="fx">Static margin = x<sub>NP</sub> − x<sub>CG</sub> (in % MAC)</div><h3>Remember</h3><ul>' +
      '<li>CG forward: very stable, hard to rotate, higher stall speed (more downforce on the tail), more trim drag.</li>' +
      '<li>CG aft: less stable, small control forces, lower fuel burn; unstable behind the NP.</li>' +
      '<li>The horizontal tail usually produces downforce, which the wing has to carry in addition to the weight.</li>' +
      '<li>Statically stable means the aircraft wants to return; dynamically stable means the oscillation dies out.</li>' +
      '<li>The CG limits are in the load and trim sheet; the take-off trim is set from it.</li></ul>' +
      '<p class="try">Try it: set the CG to 20 %, 50 % and 56 % MAC and press «Gust» each time.</p>' },
  { id: 'drag', name: 'Drag and performance', sub: 'VMD, L/D, back side of the curve', view: 'p34', chart: 'drag',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Total drag consists of parasite drag (form, friction, interference), which grows with v², and induced drag as a result of lift, which falls with 1/v². Where both are equal, drag is smallest: at V<sub>MD</sub>. L/D is greatest there as well.</p>' +
      '<div class="fx">C<sub>D</sub> = C<sub>D0</sub> + k · C<sub>L</sub>² · k = 1 / (π · e · Λ)</div><h3>Remember</h3><ul>' +
      '<li>Below V<sub>MD</sub> (back side of the drag curve) flying slower needs more thrust: the speed is unstable.</li>' +
      '<li>More mass moves V<sub>MD</sub> to a higher speed (V<sub>MD</sub> ~ √W); the best L/D stays the same.</li>' +
      '<li>Jet aircraft: longest endurance at V<sub>MD</sub>, longest range at about 1.32 V<sub>MD</sub>.</li>' +
      '<li>Flaps and gear raise C<sub>D0</sub> strongly and lower V<sub>MD</sub>.</li>' +
      '<li>Ground effect within one wingspan of the ground reduces induced drag: the aircraft floats in the flare.</li></ul>' +
      '<p class="try">Try it: change mass and altitude and follow in the diagram how V<sub>MD</sub> moves.</p>' },
  { id: 'turn', name: 'Turning flight', sub: 'Load factor, radius, rate of turn', view: 'pfront', chart: 'turn',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 30 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In a turn, lift tilts with the aircraft. Only its vertical part carries the weight, the horizontal part pulls the aircraft into the turn as centripetal force. To hold altitude, lift must grow: load factor n = 1 / cos φ. In a 60° bank the wing carries twice the weight.</p>' +
      '<div class="fx">n = 1 / cos φ · V<sub>S,turn</sub> = V<sub>S</sub> · √n<br>r = v² / (g · tan φ) · ω = g · tan φ / v</div><h3>Remember</h3><ul>' +
      '<li>Standard rate turn (rate one): 3°/s, 360° in 2 min; bank needed ≈ TAS/10 + 7 (degrees, TAS in kt).</li>' +
      '<li>More speed at the same bank: larger radius, lower rate of turn.</li>' +
      '<li>Normal law limits bank to 67°, which corresponds to 2.5 g.</li>' +
      '<li>In a turn the angle of attack increases; the stall speed grows with √n.</li></ul>' +
      '<p class="try">Try it: set bank to 60°. The load factor doubles.</p>' },
  { id: 'hl', name: 'Slats and flaps', sub: 'High lift, CONF 0 to FULL', view: 'pflap', chart: 'cl',
    set: { prim: 'ias', ias: 165, alt: 2000, mass: 70, cg: 30, conf: 3, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Slats and flaps raise C<sub>L,max</sub>, so the A321 can land at about 140 kt instead of more than 200 kt. Slats mainly push the critical angle of attack further out: high-energy air flows through the gap onto the upper surface and keeps the boundary layer attached longer. Flaps increase camber and area: the whole C<sub>L</sub> curve moves up, and the critical angle of attack becomes a little smaller.</p><h3>Remember</h3><ul>' +
      '<li>A321: CONF 1 = 18/0, 1+F = 18/10, 2 = 22/14, 3 = 22/21, FULL = 27/25 (slats/flaps in degrees).</li>' +
      '<li>With flaps the same speed is flown at a lower angle of attack: the nose is lower and the view on the approach is better.</li>' +
      '<li>More drag allows a steeper approach without gaining speed, but needs more thrust.</li>' +
      '<li>Flaps create a nose-down moment; the centre of pressure moves aft.</li>' +
      '<li>The slotted flaps of the A321 extend rearwards (Fowler motion) and so also increase the area.</li></ul>' +
      '<p class="try">Try it: at the same speed, step the configuration from 0 to FULL.</p>' },
  { id: 'mach', name: 'Mach tuck and shock wave', sub: 'Mcrit, shock, MMO', view: 'pmach', chart: 'profil',
    set: { prim: 'ias', ias: 270, alt: 35000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, mtrim: false }, show: { forces: 0, angles: 0, ruler: 1, flow: 1 },
    html: '<p>Above the critical Mach number M<sub>crit</sub> the flow over the wing locally reaches the speed of sound although the aircraft flies slower. A shock wave forms. As the Mach number rises it moves aft, and the centre of pressure with it: the aircraft becomes nose-heavy and wants to lower the nose. This is Mach tuck.</p><p>Behind the shock the flow can separate: shaking (high-speed buffet) and a steep rise in wave drag.</p><h3>Remember</h3><ul>' +
      '<li>A320 family: M<sub>MO</sub> = 0.82 and V<sub>MO</sub> = 350 kt; above that overspeed warning, in normal law the protection raises the nose.</li>' +
      '<li>A Mach trimmer works against Mach tuck; on Airbus aircraft the auto trim in normal law does this.</li>' +
      '<li>Sweep raises M<sub>crit</sub>: only the Mach number perpendicular to the leading edge counts (M · cos sweep angle).</li>' +
      '<li>Supercritical aerofoils with a flat upper surface weaken the shock and push back the drag rise (M<sub>DD</sub>).</li>' +
      '<li>Climbing at constant IAS makes the Mach number rise steadily; that is why you fly by Mach number up high.</li></ul>' +
      '<p class="try">Try it: the Mach trim is off. Increase speed above M 0.82, then switch the trim on.</p>' },
  { id: 'coffin', name: 'High altitude and coffin corner', sub: 'Buffet limits, 1.3 g margin', view: 'pside', chart: 'mach',
    set: { prim: 'ias', ias: 245, alt: 39000, mass: 75, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>At high altitude the air is thin. The required lift needs a high true airspeed or a large angle of attack. The stall speed rises as a Mach number, while the Mach number at which high-speed buffet starts goes down. Where both limits meet is the aerodynamic ceiling: the coffin corner.</p><h3>Remember</h3><ul>' +
      '<li>In airline operation a 0.3 g margin to buffet is kept (1.3 g limit) to leave room for gusts and turns.</li>' +
      '<li>Heavier means lower: optimum and maximum cruise altitude go down with mass.</li>' +
      '<li>Turns at high altitude need more lift (n), and the margin to buffet shrinks: small bank angles.</li>' +
      '<li>The Mach number of the stall speed rises with altitude, because at the same IAS the Mach number increases.</li></ul>' +
      '<p class="try">Try it: raise the mass to 90 t and push the altitude towards FL 410.</p>' },
  { id: 'wirbel', name: 'Wing tip vortices and wake turbulence', sub: 'Induced drag, sharklets', view: 'prear', chart: 'drag',
    set: { prim: 'ias', ias: 185, alt: 3000, mass: 85, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 1 },
    html: '<p>The pressure below the wing is higher than above it. At the wing tips the air therefore flows from below around the edge to the top: tip vortices form, which sink behind the aircraft as wake turbulence. They deflect the air at the wing downwards (downwash), tilt the lift backwards and so create induced drag.</p><p>The sharklets of the A321neo weaken the vortices and save up to about 4 % fuel on long sectors.</p><h3>Remember</h3><ul>' +
      '<li>Vortices are strongest behind a heavy, slow aircraft with the flaps retracted (heavy, slow, clean).</li>' +
      '<li>Vortices sink at about 300 to 500 ft/min to roughly 900 ft below the flight path and drift with the wind; on the ground they move apart sideways.</li>' +
      '<li>A light crosswind of about 3 kt is dangerous: it can hold a vortex right over the runway.</li>' +
      '<li>Wake turbulence separation by category: A321 = MEDIUM (ICAO), Upper Medium (RECAT-EU).</li>' +
      '<li>A high aspect ratio (span² / area) reduces induced drag.</li></ul>' +
      '<p class="try">Try it: reduce speed or extend the flaps and watch the vortex strength.</p>' },
  { id: 'law', name: 'Protection in normal law', sub: 'α prot, α floor, α max', view: 'pnose', chart: 'cl',
    set: { prim: 'alpha', alpha: 9, alt: 5000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, law: true }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>In normal law the flight control computers keep the A321 in the safe envelope. If the pilot pulls the sidestick fully back, the angle of attack only rises to α<sub>max</sub>, just below the critical angle of attack. From α<sub>prot</sub> the aircraft no longer follows the load factor but the angle of attack; shortly after, alpha floor sets TOGA thrust.</p><h3>Remember</h3><ul>' +
      '<li>α<sub>prot</sub>: protection starts, auto trim stops. α<sub>floor</sub>: autothrust sets TOGA. α<sub>max</sub>: highest angle of attack with full sidestick.</li>' +
      '<li>V<sub>LS</sub> (lowest selectable speed) is 23 % above V<sub>S1g</sub> in landing configuration, 13 % for take-off.</li>' +
      '<li>Load factor +2.5/−1 g, with flaps +2/0 g; bank max. 67°; pitch attitude +30°/−15°.</li>' +
      '<li>Overspeed protection: above V<sub>MO</sub>/M<sub>MO</sub> the system raises the nose.</li>' +
      '<li>In alternate and direct law these protections are partly or completely lost; then the stall warning warns.</li></ul>' +
      '<p class="try">Try it: pull the angle of attack to the stop. With «Normal law» off it goes into the stall.</p>' }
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
  stepsBy(3.0, 16.0, 1.3).forEach(s => [0.14, 0.27, 0.40, 0.53, 0.65].forEach(f => { const p = fv(W, s, f, 1); p.y += 0.035; L.push({ s, f, p, ph: Math.random() * TAU, sep: 0 }); }));
  const geo = new T.BoxGeometry(0.85, 0.02, 0.075); geo.translate(0.42, 0, 0);
  const im = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0xff3b1f, fog: false, toneMapped: false }), L.length); im.frustumCulled = false; PO.body.add(im);
  return { im, L, m4: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(0, 0, 0, 'YZX') };
})();
/* Verdichtungsstoss und Überschallgebiet auf der Flügeloberseite (beide Seiten) */
const SHK = { m1: new T.MeshBasicMaterial({ color: 0x7fdcff, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), m2: new T.MeshBasicMaterial({ color: 0x2fa8ff, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), sheet: null, zone: null, key: '' };
function buildShock(xs, k) {
  const key = xs.toFixed(3) + '|' + k.toFixed(2); if (key === SHK.key) return; SHK.key = key;
  [SHK.sheet, SHK.zone].forEach(o => { if (o) { o.geometry.dispose(); PO.body.remove(o); } });
  const ss = stepsBy(2.6, 15.8, 0.45), h = 0.12 + 0.55 * k;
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
  const R = PR, sh = PF.show, Ls = 9, C = R0.clone(), turn = LESSONS[PF.lesson].id === 'turn';
  const up = UPV.clone().applyQuaternion(QW), wind = XA.clone().applyQuaternion(QW), fwd = XA.clone().negate().applyQuaternion(QB);
  /* Kräfte */
  const cpW = bw(R.xcp, RUL.y, RUL.z), cgW = bw(R.xcg, RUL.y, RUL.z), eW = bw(XE - 1.15, YE, ZE), tW = bw(MACG.xht, 1.35, 2.4);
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
  setDir(POV.vert, C, V(0, 1, 0)); setDir(POV.horZ, C.clone().add(V(0, 0, 14)), hz);
  if (turn && f && R.phi > 0.5) { const hp = R.phi * D2R / 2, rd = V(0, Math.cos(hp), -Math.sin(hp)); setArc(POV.aP, C, 6.5, 0, R.phi * D2R, 'yz', 1.3); setL('aP', true, C.clone().addScaledVector(rd, 6.8), 'φ ' + deg(R.phi, 0), rd); }
  else { POV.aP.g.visible = false; setL('aP', false); }
  /* Winkel in der Seitenansicht: Horizont, Flugbahn, Längsachse */
  const a = !!sh.angles && !turn, th = Math.asin(clamp(fwd.y, -1, 1)) / D2R, g = R.gam;
  [POV.hor, POV.path, POV.pathB, POV.axis].forEach(o => { o.visible = a; });
  if (a) {
    setDir(POV.hor, C.clone().add(V(10, 0, 0)), V(-1, 0, 0));
    const pv = V(-Math.cos(g * D2R), Math.sin(g * D2R), 0); setDir(POV.path, C, pv); setDir(POV.pathB, C, pv.clone().negate());
    setDir(POV.axis, C.clone().addScaledVector(fwd, -12), fwd);
    const aA = (R.aI + pofTuck), rA = 26, rT = 30, rG = 34, eL = 38, vU = V(0, 1, 0), vD = V(0, -1, 0), onL = (d, r) => C.clone().addScaledVector(d, r);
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
  const rm = { cg: R.xcg, cp: R.xcp, ac: R.xac, np: R.xnp }, rt = { cg: 'CG ' + nf(R.cgP, 0) + ' %', cp: 'CP ' + nf(R.cpP, 0) + ' %', ac: 'AC ' + nf(R.acP, 0) + ' %', np: 'NP ' + nf(R.npP, 0) + ' %' }, dy = { cg: -0.95, cp: 0.95, ac: -1.8, np: 1.8 };
  /* Marken über dem Lineal rechts daneben, darunter links: so bleiben Auftriebs- und Gewichtspfeil frei */
  Object.keys(rm).forEach(k => { RUL.M[k].position.x = rm[k]; setL(k, sh.ruler, bw(rm[k], RUL.y + dy[k], RUL.z), rt[k], V(dy[k] > 0 ? 1 : -1, 0, 0)); });
  /* Mach Tuck: kopflastiges Moment, solange nicht getrimmt */
  const mo = pofTuck < -0.3;
  POV.mom.g.visible = POV.momH.visible = mo;
  if (mo) {
    const cc = bw(R.xcg, -0.55, 0), r = 4.2, a0 = 0.45, a1 = 2.35; setArc(POV.mom, cc, r, a0, a1, 'xy', 2);
    POV.momH.position.set(cc.x + r * Math.cos(a1), cc.y + r * Math.sin(a1), cc.z); POV.momH.quaternion.setFromUnitVectors(UPV, V(-Math.sin(a1), Math.cos(a1), 0));
    setL('mom', true, cc.clone().add(V(0, r + 1.3, 0)), 'Mach tuck: nose drops');
  } else setL('mom', false);
  /* Stoss */
  const sk = sh.shock ? R.shock : 0;
  if (sk > 0.02) { buildShock(R.xs, sk); SHK.sheet.visible = SHK.zone.visible = true; SHK.m1.opacity = 0.4 + 0.45 * sk; SHK.m2.opacity = 0.18 + 0.27 * sk; setL('shock', true, bw(foilPt(W, 9.5, R.xs, 1)[0], W.yr(9.5) + 0.9, 9.5), 'Shock wave', up); }
  else { if (SHK.sheet) SHK.sheet.visible = SHK.zone.visible = false; setL('shock', false); }
  /* Strömung, Fäden, Wirbel: Sichtbarkeit */
  STRK.im.visible = !!sh.flow; TUFT.im.visible = !!sh.flow;
  VORT.g.forEach(v => { v.o.visible = !!sh.vortex; });
  const vt = bw(VORT.tip.x, VORT.tip.y, VORT.tip.z);
  setL('vort', !!sh.vortex, vt.clone().addScaledVector(wind, 26).add(V(0, 3.2, 0)), 'Tip vortex');
  setL('wind', !!sh.flow && !turn, C.clone().addScaledVector(wind, -40).add(V(0, 9, 0)), 'Airflow');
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
/* Die Stauluftturbine hängt sichtbar am Rumpf, auch wenn die blaue Hydraulik ausgeblendet ist */
if (RAT.g) byId.verkleidung.g.add(RAT.g.g);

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
function syncOcc() { const r = byId.rumpf; OCC.value = r.vis && !r.ghost && (S.cut === 'aus' || (S.cut === 'quer' && S.cutX < 2.3)) ? 1 : 0; }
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
/* Lackierung umschalten (bisherige und drei Vorschläge) */
livMats(LIVS[LIVI]);
if ($('livSeg')) $('livSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setLivery(+b.dataset.l); });

/* ---------- Kamera ---------- */
const VIEWS = {
  home: { dir: [-0.62, 0.30, 0.72], t: [22.0, 0.3, 0], span: 35 }, side: { dir: [0, 0.03, 1], t: [22.2, 1.9, 0], span: 47 },
  top: { dir: [0.0001, 1, 0.012], t: [22.2, 0, 0], span: 46 }, front: { dir: [-1, 0.1, 0.06], t: [18, 1.2, 0], span: 37 },
  rear: { dir: [1, 0.22, 0.34], t: [22, 1.6, 0], span: 40 }, eng: { dir: [-0.78, 0.12, 0.62], t: [XE + 1.4, YE + 0.25, ZE], span: 8.5 },
  cockpit: { pos: [3.72, 1.02, -0.02], t: [2.05, 0.36, 0], fov: 66 }, pilot: { pos: [2.70, 0.88, 0.56], t: [1.96, 0.55, 0.47], fov: 64 },
  cabin: { pos: [34.2, 0.98, 0.25], t: [12, 0.55, 0], fov: 62 }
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
    (c.engine ? '<p class="src">The engine comes from the cutaway model <a href="' + ENG_URL + '" target="_blank" rel="noopener">LEAP-1A engine 3D</a>; there every module can be cut open on its own.</p>' : '');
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
const CONF = [[0, 0, '0'], [18, 0, '1'], [18, 10, '1+F'], [22, 14, '2'], [22, 21, '3'], [27, 25, 'FULL']];
const VFE = [350, 235, 225, 215, 195, 190];        // A321: höchste Fahrt je Klappenstellung (kt)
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
  const gS = run(0), yS = run(1) || A.yelec || cargoOp, bS = any || (A.rat > 0.95 && A.air);
  const ptu = gS !== yS && !cargoOp && (any || A.yelec);
  const tgt = [gS ? 3000 : ptu ? 2950 : 0, bS ? (any ? 3000 : 2500) : 0, yS ? 3000 : ptu ? 2950 : 0];
  A.hp = A.hp.map((p, i) => toward(p, tgt[i], dt * (tgt[i] > p ? 2600 : 700)));
  A.ptu = ptu;
  const gen = any || A.apuN > 0.95 || A.ext, bleed = any || A.apuN > 0.95;
  FS.fuel = A.n2[0] > 0.05 || A.n2[1] > 0.05 || A.apuN > 0.1;
  FS.hyd_g = A.hp[0] > 1500; FS.hyd_b = A.hp[1] > 1500; FS.hyd_y = A.hp[2] > 1500;
  FS.elec = gen; FS.bleed = bleed; FS.pack = bleed;
  const df = S.mode === 'sys' && S.doc && S.doc.flow || [];
  FS.water = S.sel === byId.wasser || df.indexOf('water') >= 0; FS.oxy = S.sel === byId.sauerstoff || df.indexOf('oxy') >= 0; FS.fire = S.sel === byId.brandschutz || df.indexOf('fire') >= 0;
  FS.wai = A.ai && (run(0) || run(1));
  /* Stauluftturbine fährt im Flug von selbst aus, wenn keine Stromquelle mehr läuft */
  if (A.air && !gen && !A.ratCmd) { A.ratCmd = true; syncCtl(); }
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
  ANIM.slats.forEach(p => { const k = A.slat / 27, ch = W.ch(Math.abs(p.A.z)); setPivot(p, A.slat * D2R * p.side, V(-0.05 * ch * k, -0.028 * ch * k, 0)); });
  ANIM.flaps.forEach(p => { const k = A.flap / 25; setPivot(p, -A.flap * D2R * p.side, V(0.8 * p.cf * k, -0.1 * p.cf * k, 0)); });
  ANIM.tabs.forEach(p => { const e = Math.max(0, A.flap - 10) / 15 * 10; setPivot(p, -e * D2R * p.side); });
  const droop = 5 * Math.min(1, A.flap / 10);
  ANIM.ail.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 25 + droop; setPivot(p, -down * D2R * p.side); });
  ANIM.spoil.forEach(p => {
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 2) a = Math.max(a, up * 35); if (p.n >= 2 && p.n <= 4) a = Math.max(a, A.sb * 40); a = Math.max(a, A.gs * 50);
    setPivot(p, a * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 30 : A.pitch * 17; setPivot(p, up * D2R * p.side); });
  ANIM.rud.forEach(p => setPivot(p, A.yaw * 25 * D2R));
  poseGear(A.gear);
  const k1 = sstep(0, 0.3, A.door), k2 = sstep(0.25, 1, A.door);
  ANIM.doors.forEach(d => d.g.position.set(-(d.w + 0.12) * k2, 0.05 * k1, d.side * 0.30 * k1));
  ANIM.cargo.forEach(p => setPivot(p, 2.0 * sstep(0.1, 1, A.door)));
  if (RAT.g) { setPivot(RAT.g, (1 - sstep(0, 1, A.rat)) * PI / 2); RAT.blades.rotation.x = A.ratAng; }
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
const CKC = V(3.0, 0.5, 0);
function drawDU(now) {
  if (now - duT < 120) return; const dts = Math.min(1, Math.max(0.05, (now - duT) / 1000)); duT = now;
  const run = k => A.n2[k] > 0.5, any = run(0) || run(1), pwr = A.apuN > 0.95 || A.ext || any, emer = !pwr && A.rat > 0.5 && A.air;
  const appr = A.air && A.gearCmd, to = !A.air && any && A.thr > 0.5, roll = !A.air && A.rev > 0.05, door = !A.air && A.door > 0.5;
  const fob = Math.round(18700 * A.fuel / 100 / 10) * 10;
  vsF = lerp(vsF, clamp((A.alt - altPrev) / dts * 60, -6000, 6000), 0.5); altPrev = A.alt;
  const tas = A.ias * (1 + A.alt / 1000 * 0.02), sat = Math.round(Math.max(-56, 15 - A.alt / 1000 * 2)), mach = tas / (661 - Math.min(36000, A.alt) / 1000 * 2.4);
  const memo = [];
  if (appr) { memo.push(['LDG GEAR DN', A.gear > 0.99 ? GRN : CYN], ['SIGNS ON', GRN], ['CABIN READY', GRN], ['SPLRS ARM', A.gsCmd ? GRN : CYN], ['FLAPS FULL', A.conf === 5 ? GRN : CYN]); }
  else if (to) { memo.push(['AUTO BRK MAX', GRN], ['SIGNS ON', GRN], ['SPLRS ARM', GRN], ['FLAPS T.O', GRN], ['T.O CONFIG NORMAL', CYN]); }
  else {
    if (A.apuN > 0.95) memo.push(['APU AVAIL', GRN]); else if (A.apu) memo.push(['APU START', WHT]);
    if (!A.air && A.ias < 1 && A.thr < 0.05) memo.push(['PARK BRK', GRN]);
    if (A.ptu) memo.push(['HYD PTU', GRN]);
    if (A.rat > 0.5) memo.push(['RAT OUT', AMB]);
    if (A.gsCmd) memo.push(['GND SPLRS ARMED', GRN]);
    if (any || A.air) memo.push(['SEAT BELTS', GRN], ['NO SMOKING', GRN]);
    if (A.lights) memo.push(['LDG LT', GRN]);
  }
  while (memo.length < 5) memo.push(['', WHT]);
  if (to) memo.push(['T.O INHIBIT', MAG]); else if (appr && A.alt < 1000) memo.push(['LDG INHIBIT', MAG]);
  if (door) memo.push(['DOORS OPEN', AMB]);
  const W = WHT, fma = A.air ? (appr ? [[['SPEED', GRN]], [['G/S', GRN]], [['LOC', GRN]], [['CAT 3', W], ['DUAL', W], ['DH 100', W]], [['AP1+2', W], ['1 FD 2', W], ['A/THR', W]]]
    : [[['MACH', GRN]], [['ALT CRZ', GRN]], [['NAV', GRN]], null, [['AP1', W], ['1 FD 2', W], ['A/THR', W]]])
    : roll ? [null, [['ROLL OUT', GRN, false, 51]], null, null, [null, ['1 FD 2', W]]]
    : to ? [[['MAN', W, true], ['TOGA', W, true]], [['SRS', GRN]], [['RWY', GRN]], null, [null, ['1 FD 2', W], ['A/THR', CYN]]]
    : [null, null, null, null, [null, ['1 FD 2', W]]];
  const s = {
    pwr, roll: A.roll * 0.45, pitch: (A.pitch * 0.25 + (A.air ? 0.05 : 0)) / D2R * 0.6, ias: Math.round(A.ias), alt: Math.round(A.alt / 10) * 10, vs: Math.round(vsF / 50) * 50, hdg: 266, fma,
    iasT: A.air || to ? (A.air ? (appr ? 138 : 275) : 145) : null, spdMan: false, vmax: A.air || to ? VFE[A.conf] : null, vls: A.air ? [210, 165, 160, 150, 140, 128][A.conf] : null,
    trend: Math.round(clamp(A.iasCmd - A.ias, -20, 20)), mach: Math.round(mach * 100) / 100, altT: A.air ? A.altCmd : 5000, altMan: true, gnd: !A.air, std: A.alt > 18000, ils: appr ? '2.8NM' : null,
    fd: A.air || to, fdp: 0, fdr: 0, n1: A.n1.map(v => Math.round(v * 1000) / 1000), n2: A.n2.map(v => Math.round(v * 1000) / 1000), thr: Math.round(A.thr * 100) / 100,
    lim: any ? (A.thr > 0.9 ? ['TOGA', '95.6%'] : ['CL', '89.4%']) : null, fob, slat: Math.round(A.slat / 27 * 50) / 50, flap: Math.round(A.flap / 25 * 50) / 50, conf: CONF[A.conf][2], memo,
    page: door ? 'door' : 'hyd', doors: [door, door, door], hyd: A.hp.map(v => Math.round(v / 10) * 10), ptu: A.ptu, rat: A.rat > 0.5, eng: [run(0), run(1)], bluePump: any, yelec: A.yelec,
    tat: Math.round(sat + 0.2 * mach * mach * (sat + 273)), sat, gw: 58000 + fob, rng: A.air ? (appr ? 20 : 80) : 10, wx: A.radar, air: A.air, gs: tas, tas, trk: A.air ? 268 : 266, emer
  };
  const key = JSON.stringify(s); if (key === duKey) return; duKey = key;
  const s1 = Object.assign({}, s, { pwr: pwr || emer });
  drawPFD(DU.pfd[0], s1); drawPFD(DU.pfd[1], s); drawND(DU.nd[0], s1); drawND(DU.nd[1], s);
  drawEWD(DU.ewd, s1); drawSD(DU.sd, s); drawISIS(DU.isis, { pwr: pwr || emer || true, roll: s.roll, pitch: s.pitch, ias: s.ias, alt: s.alt, std: s.std });
  drawFCU({ spd: A.air || to ? null : 145, hdg: A.air ? null : 266, alt: s.altT, altMan: A.air ? false : true, vs: null });
  dirty = true;
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, eng: [false, false], thr: 0, revCmd: 0, doorCmd: 0, lights: false, radar: false, apu: true, yelec: false, ratCmd: false, air: false, iasCmd: 0, altCmd: 0, thsCmd: 2 },
  to: { gearCmd: 1, conf: 2, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 1, revCmd: 0, doorCmd: 0, lights: true, radar: true, apu: false, yelec: false, ratCmd: false, air: false, iasCmd: 145, altCmd: 0, thsCmd: 4 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.75, revCmd: 0, doorCmd: 0, lights: false, radar: true, apu: false, yelec: false, ratCmd: false, air: true, iasCmd: 275, altCmd: 35000, thsCmd: 1 },
  ldg: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.3, revCmd: 0, doorCmd: 0, lights: true, radar: true, apu: false, yelec: false, ratCmd: false, air: true, iasCmd: 138, altCmd: 1500, thsCmd: 3 },
  roll: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 1, eng: [true, true], thr: 0, revCmd: 1, doorCmd: 0, lights: true, radar: false, apu: false, yelec: false, ratCmd: false, air: false, iasCmd: 70, altCmd: 0, thsCmd: 3 }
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
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; FUEL.plane.constant = lerp(-1.78, 0.62, A.fuel / 100); shadowDirty = true; anyCmd(); });
[['rollS', 'rollCmd'], ['pitchS', 'pitchCmd'], ['yawS', 'yawCmd']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = e.target.value / 100; anyCmd(); }));
$('ctrNeutral').addEventListener('click', () => { A.rollCmd = A.pitchCmd = A.yawCmd = 0; anyCmd(); });
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Part' : t < 0.8 ? 'CL' : t < 0.97 ? 'FLX/MCT' : 'TOGA';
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
  const f = 'CONF ' + CONF[A.conf][2] + ' | ' + Math.round(A.slat) + '°/' + Math.round(A.flap) + '°';
  const n = 'N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %';
  const src = [run(0) || run(1) ? 'Engines' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU starting' : '', A.ext ? 'External power' : '', A.rat > 0.95 && A.air ? 'RAT' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'battery only';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Navigation lights', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || A.eng[0] || A.eng[1]], ['Landing light', A.lights], ['Thrust reverser', A.rev > 0.5], ['Ground spoilers', A.gs > 0.5]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const dl = S.mode === 'sys' && S.doc ? sysLive(S.doc) : '';
  const key = g + f + n + sys + hp.join() + A.ptu + chips.map(x => x[1] ? 1 : 0).join('') + live + dl;
  if (key === lastLive && !force) return; lastLive = key;
  if (S.mode === 'sys') syncDoc(dl);
  $('gearOut').textContent = g; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = [['Green', 0x3fbf5f], ['Blue', 0x4d7dff], ['Yellow', 0xffd23f]].map((h, i) => '<span class="' + (hp[i] > 1500 ? 'on' : '') + '" style="--c:' + hex(h[1]) + '"><b>' + h[0] + '</b>' + hp[i] + ' psi</span>').join('') + '<span class="ptu' + (A.ptu ? ' on' : '') + '">PTU</span>';
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  if (id.indexOf('hyd_') === 0) { const i = ['hyd_g', 'hyd_b', 'hyd_y'].indexOf(id), src = i === 0 ? (run(0) ? 'Engine-driven pump 1' : A.ptu ? 'PTU from the yellow system' : '') : i === 1 ? (run(0) || run(1) ? 'Electric pump' : A.rat > 0.95 && A.air ? 'Ram air turbine' : '') : (run(1) ? 'Engine-driven pump 2' : A.yelec ? 'Electric pump' : A.ptu ? 'PTU from the green system' : A.door > 0.002 && A.door < 0.998 ? 'Electric pump (cargo door)' : '');
    return 'Now: ' + hp[i] + ' psi' + (src ? ', source ' + src : ', no pressure. Pressure comes with an engine running or the yellow electric pump (Controls › Systems).'); }
  if (id === 'kraftstoff') return 'Now: ' + Math.round(A.fuel) + ' % full, ' + (on ? 'pumps feed ' + [run(0) || A.eng[0] ? 'engine 1' : '', run(1) || A.eng[1] ? 'engine 2' : '', A.apuN > 0.1 ? 'APU' : ''].filter(Boolean).join(', ') : 'no user in operation') + '.';
  if (id === 'elektrik') return on ? 'Now: network supplied by ' + [run(0) ? 'IDG 1' : '', run(1) ? 'IDG 2' : '', A.apuN > 0.95 ? 'APU generator' : '', A.ext ? 'External power' : ''].filter(Boolean).join(', ') + '.' : 'Now: battery only. Switch on the APU or external power under Controls › Systems.';
  if (id === 'zapfluft' || id === 'klima') return on ? 'Now: bleed air from ' + [run(0) ? 'engine 1' : '', run(1) ? 'engine 2' : '', A.apuN > 0.95 && !(run(0) || run(1)) ? 'the APU' : ''].filter(Boolean).join(', ') + (id === 'klima' ? '; both packs running.' : '.') : 'Now: no bleed air. Start the APU or an engine.';
  return 'The stripes show the path of the medium while the system is selected.';
}
/* Legende der sichtbaren Systeme mit Strömungszustand */
const LEG = [['kraftstoff', 'fuel', 'Fuel'], ['hyd_g', 'hyd_g', 'Green hydraulics'], ['hyd_b', 'hyd_b', 'Blue hydraulics'], ['hyd_y', 'hyd_y', 'Yellow hydraulics'], ['elektrik', 'elec', 'Electrics'], ['zapfluft', 'bleed', 'Bleed air'], ['klima', 'pack', 'Conditioned air'], ['eisschutz', 'wai', 'Wing anti-ice']];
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
  pside: { dir: [0.02, 0.10, 1], t: [R0.x - 4, 0, 0], span: 58 }, pmid: { dir: [0.03, 0.13, 1], t: [R0.x + 1, 0.4, 0], span: 30 }, pnose: { dir: [0.02, 0.06, 1], t: [0, 0.3, 0], span: 44 },
  p34: { dir: [-0.55, 0.32, 0.77], t: [R0.x - 2, 0, 0], span: 50 }, pfront: { dir: [-1, 0.14, 0.06], t: [R0.x, 0.5, 0], span: 46 },
  pwing: { dir: [-0.14, 0.95, 0.30], t: [21.5, -0.6, 9.5], span: 21 }, prear: { dir: [0.75, 0.35, 0.56], t: [30, 0, 4], span: 60 },
  ptop: { dir: [0.0001, 1, 0.012], t: [R0.x, 0, 0], span: 50 },
  pmach: { dir: [-0.5, 0.55, 0.68], t: [R0.x - 1, -0.3, 3], span: 38 }, pflap: { dir: [0.55, 0.6, 0.58], t: [23, -1.0, 9], span: 17 }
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
sysListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; showSysDoc(SYSDOC[+b.dataset.i]); if (PHONE.matches) setTab('info'); });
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
  yelec: { t: () => 'Yellow electric pump', on: () => A.yelec, run: () => { A.yelec = !A.yelec; } },
  rat: { t: () => A.ratCmd ? 'Stow RAT' : 'Deploy RAT (in flight)', on: () => A.ratCmd, run: () => { A.ratCmd = !A.ratCmd; if (A.ratCmd) A.air = true; else if (!(run(0) || run(1) || A.apuN > 0.95 || A.ext)) A.air = false; } },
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
const NX = document.createElement('div'); NX.className = 'rl-away a321-next'; NX.hidden = true;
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
    case 'hydraulik': return 'Now: green ' + hp[0] + ' psi, blue ' + hp[1] + ' psi, yellow ' + hp[2] + ' psi' + (A.ptu ? ', the PTU is running' : '') + '.';
    case 'elektrik': return liveText('elektrik', hp);
    case 'klima': return liveText('klima', hp);
    case 'pneumatik': return liveText('zapfluft', hp);
    case 'kraftstoff': return liveText('kraftstoff', hp);
    case 'eis': return 'Now: ' + (FS.wai ? 'Wing and engine intakes are heated with bleed air' : A.ai ? 'Anti-ice selected, but without an engine running there is no hot air' : 'Wing and engine anti-ice off') + (eng || A.ai ? '; probes and windows are heated electrically.' : '; probes are heated only with an engine running.');
    case 'apu': return 'Now: ' + (A.apuN > 0.95 ? 'APU running at 100 % and supplying electricity and bleed air.' : A.apu ? 'APU starting, speed ' + Math.round(A.apuN * 100) + ' %.' : 'APU off' + (A.apuFlap > 0.02 ? ', the air inlet closes.' : '.'));
    case 'triebwerke': return 'Now: N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %, N2 ' + Math.round(A.n2[0] * 100) + ' | ' + Math.round(A.n2[1] * 100) + ' %' + (A.rev > 0.5 ? ', reverser open.' : '.');
    case 'fahrwerk': return 'Now: landing gear ' + (A.gear >= 0.999 ? 'down and locked' : A.gear <= 0.001 ? 'up, doors closed' : A.gearCmd ? 'extending' : 'retracting') + '.';
    case 'tueren': return 'Now: doors ' + (A.door >= 0.999 ? 'open' : A.door <= 0.001 ? 'closed' : A.doorCmd ? 'opening' : 'closing') + '.';
    case 'licht': return 'Now: exterior lights ' + (A.lights ? 'on, strobes and beacon flashing' : 'off') + (A.radar ? ', the weather radar is scanning' : '') + '.';
    case 'steuerung': return DEMO.id === 'ctl' ? 'Demonstration: ailerons with spoilers, elevators, rudder, then speed brakes.' : 'Now: CONF ' + CONF[A.conf][2] + ', slats ' + Math.round(A.slat) + '°, flaps ' + Math.round(A.flap) + '°, stabilizer ' + nf(A.ths, 1) + '°.';
    case 'feuer': return 'The red stripes show the path of the extinguishing agent from the bottles to the engines, APU and cargo hold.';
    case 'sauerstoff': return 'The stripes show the path of the oxygen to the cockpit and cabin.';
    case 'wasser': return 'The stripes show fresh water to galleys and toilets and waste water to the tank.';
    case 'autoflug': case 'anzeigen': return 'Now: ' + ({ park: 'Parked', to: 'Take-off', cruise: 'Cruise', ldg: 'Approach', roll: 'Roll-out' }[phase] || 'freely chosen state') + '. The cockpit screens show the matching state.';
    case 'navigation': return A.radar ? 'Now: the radar antenna in the nose sweeps, the picture appears on the ND.' : '';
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
const PF0 = { prim: 'ias', ias: 250, alpha: 2, alt: 10000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, law: false, mtrim: true };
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
  $('pConfO').textContent = 'CONF ' + AERO.name[PF.conf] + ' · ' + CONF[PF.conf][0] + '°/' + CONF[PF.conf][1] + '°';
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
  else if (PF.law && R.aI >= R.prot.floor) st.push(['warn', '!', 'Alpha Floor: TOGA']);
  else if (PF.law && R.aI >= R.prot.prot) st.push(['warn', '!', 'α prot reached']);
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
    if (PF.law) vl.push(['α max', R.prot.max], ['α floor', R.prot.floor], ['α prot', R.prot.prot]);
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
    cLegend([['CONF ' + AERO.name[k0] + ' at M ' + nf(M, 2), KC.blue], ['other settings, M 0.2', KC.gray], ['CL needed', KC.t2, 'dash'], ['current', KC.blue, 'dot']]);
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
    const refs = [['V_S ' + Math.round(vs), vs]]; if (350 < x1) refs.push(['V_MO', 350]); const mmo = mToCas(0.82, R.at.p) / KT; if (mmo < x1 && mmo < 350) refs.push(['M_MO', mmo]);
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
      cTip(tipRow(null, Math.round(s.v) + ' kt · L/D ' + nf(s.ld, 1)) + tipRow(KC.blue, 'gesamt ' + nf(s.D, 0) + ' kN') + tipRow(KC.orange, 'parasite ' + nf(s.p, 0) + ' kN') + tipRow(KC.aqua, 'induziert ' + nf(s.i, 0) + ' kN'), X(s.v), Y(Math.min(s.D, y1)));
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
    cLine(g, vmo, KC.t2, 1, [4, 4]); cLine(g, [[X(0.82), P.t], [X(0.82), P.b]], KC.t2, 1, [4, 4]);
    cLine(g, loop(E.b), KC.orange, 2); cLine(g, loop(E.a), KC.blue, 2);
    g.restore();
    cTag(g, 'MMO', X(0.82) + 3, P.t + 6, 'left'); cTag(g, 'VMO', X(casToM(350 * KT, isa(14000).p)) - 3, Y(140), 'right');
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
      (ok ? ' Now M ' + nf(R.M, 2) + ' at ' + ftTxt(PF.alt) + ': buffet starts at <b>' + nf(R.nBuf, 2) + ' g</b>.' : ' Below FL 100 the point is not drawn.');
  },
  /* Kurvenflug: Lastvielfaches und Anstieg der Überziehgeschwindigkeit */
  turn(g) {
    const R = PR, A1 = cAxes(g, { x0: 0, x1: 80, y0: 1, y1: 5, xt: [0, 15, 30, 45, 60, 75], yt: [1, 2, 3, 4, 5], fx: v => v + '°', fy: v => String(v), xl: 'Bank φ', yl: 'Factor' });
    const { P, X, Y } = A1, n = p => 1 / Math.cos(p * D2R), pts = f => { const a = []; for (let p = 0; p <= 80; p += 1) a.push([X(p), Y(Math.min(5.3, f(p)))]); return a; };
    cClip(g, P);
    cLine(g, [[P.l, Y(2.5)], [P.r, Y(2.5)]], KC.t2, 1, [4, 4]); cLine(g, [[X(67), P.t], [X(67), P.b]], KC.t2, 1, [4, 4]);
    cLine(g, pts(p => Math.sqrt(n(p))), KC.orange, 2); cLine(g, pts(n), KC.blue, 2);
    g.restore();
    cTag(g, '2.5 g', P.l + 4, Y(2.5) - 9, 'left'); cTag(g, '67°', X(67) - 3, P.t + 6, 'right');
    const p0 = R.phi; cDot(g, X(p0), Y(Math.sqrt(n(p0))), KC.orange, 4.5); cDot(g, X(p0), Y(Math.min(5, n(p0))), KC.blue, 5);
    const tasK = R.tas / KT;
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const p = clamp(Math.round(A1.Xi(CHT.hx)), 0, 80), nn = n(p), rr = p > 0 ? R.tas * R.tas / (G0 * Math.tan(p * D2R)) : Infinity;
      cCross(g, P, X(p)); cDot(g, X(p), Y(Math.min(5, nn)), KC.blue, 3.5); cDot(g, X(p), Y(Math.sqrt(nn)), KC.orange, 3.5);
      cTip(tipRow(null, 'φ ' + p + '°') + tipRow(KC.blue, 'n ' + nf(nn, 2) + ' g') + tipRow(KC.orange, 'V_S × ' + nf(Math.sqrt(nn), 2)) + (p > 0 ? tipRow(null, 'Radius ' + nf(rr / 1000, 1) + ' km') : ''), X(p), Y(Math.min(5, nn)));
    }
    cLegend([['Load factor n = 1/cos φ', KC.blue], ['Factor on V_S = √n', KC.orange], ['Normal law limits', KC.t2, 'dash']].map(q => [sub(q[0]), q[1], q[2]]));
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
    const R = PR, Wd = CHT.w, Hd = CHT.h, k = R.conf, cf = CONF[k], sl = cf[0] / 27, fl = cf[1] / 25;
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
FUEL.plane.constant = lerp(-1.78, 0.62, A.fuel / 100);
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim(); drawMCDU(DU.mcdu); drawDU(1e9);
/* Startzustand: Parkposition, Türen zu (Dejan 15.12.2026), APU läuft schon */
A.door = 0; A.apuFlap = 1; A.apuN = 1; systems(0); applyAnim(); drawDU(2e9);
$('load').classList.add('done');
window.A321 = {
  camera, controls, scene, renderer, comps, byId, T, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear,
  setMode, showSysDoc, loadLesson, SYSDOC, LESSONS, PF, setLivery, LIVS, livery: () => LIVI, pr: () => PR, drawChart, setPF: o => { Object.assign(PF, o); PR = pfSolve(PF); pofSync(); },
  touch: () => { shadowDirty = true; dirty = true; }, shadow: () => { shadowDirty = true; dirty = true; },
  G: { FT, FB, FW, YCF, halfW, yOfZ, sec, secPt, fpt, tOfP, xOfYZ, cwRing, CWIN, WS, wsY, COCKPIT }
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
