/* GE Aerospace GE9X, interaktives Schnittmodell. Quellen: src/js/00-core.js bis 60-start.js, zusammengefügt von src/build.sh */
(function () {
"use strict";
const T = window.THREE;
const TAU = Math.PI * 2, PI = Math.PI;
const H2R = PI / 6;                       // Uhrposition (Stunden, von hinten gesehen) -> Radiant
const stage = document.getElementById('stage'), cv = document.getElementById('cv');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { document.getElementById('err').style.display = 'flex'; throw e; }
const DPR = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(DPR);
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.localClippingEnabled = true;
renderer.setClearColor(0x000000, 0);
renderer.autoClear = false;

const scene = new T.Scene(), bgScene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.08, 340);
const HOME = { p: new T.Vector3(-8.3, 4.2, 11.6), t: new T.Vector3(2.1, -0.2, 0) };
camera.position.copy(HOME.p);
const controls = new T.OrbitControls(camera, cv);
controls.target.copy(HOME.t);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 1.0; controls.maxDistance = 60;
controls.zoomSpeed = 0.9; controls.rotateSpeed = 0.8;

/* Umgebung für Metallreflexe: Hangar mit Lichtbändern */
(function () {
  const es = new T.Scene();
  const sky = new T.Mesh(new T.SphereGeometry(40, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const p = sky.geometry.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 40, k = Math.max(0, h);
    col[i * 3] = 0.05 + 0.22 * k; col[i * 3 + 1] = 0.07 + 0.27 * k; col[i * 3 + 2] = 0.10 + 0.34 * k;
    if (h < 0) { col[i * 3] = 0.05 + 0.05 * -h; col[i * 3 + 1] = 0.06 + 0.05 * -h; col[i * 3 + 2] = 0.07 + 0.05 * -h; }
  }
  sky.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); es.add(sky);
  const pane = (x, y, z, w, h, i, tint) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i * (tint ? tint[0] : 1), i * (tint ? tint[1] : 1), i * (tint ? tint[2] : 1)), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m);
  };
  pane(0, 22, 0, 30, 9, 7); pane(-10, 20, 12, 5, 16, 5); pane(12, 20, -10, 5, 16, 5);
  pane(-22, 5, 8, 9, 12, 2.4, [1, .96, .9]); pane(22, 6, -6, 9, 14, 2.0, [.85, .93, 1]);
  pane(0, 4, 26, 18, 7, 2.2); pane(0, 3, -26, 18, 7, 1.4, [.8, .9, 1]); pane(0, -16, 0, 40, 40, .35);
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0.035).texture;
  pm.dispose();
})();
scene.add(new T.HemisphereLight(0xdcebf8, 0x202a35, 0.42));
const sun = new T.DirectionalLight(0xfff6ea, 0.95); sun.position.set(-5, 7, 8); scene.add(sun);
const rim = new T.DirectionalLight(0x9cc8ff, 0.4); rim.position.set(7, 3, -7); scene.add(rim);

/* Hallenboden: 0,85 m unter der Gondel, wie am Flügel der 777-9 (Boeing, Flughafenplanungsdaten 777X, Tabelle der Bodenabstände: 0,84 bis 0,86 m) */
const FLOOR = -3.19;
(function () {
  const g = new T.GridHelper(60, 60, 0x24384a, 0x1b2a38); g.position.y = FLOOR;
  g.material.transparent = true; g.material.opacity = 0.5; bgScene.add(g);
  bgScene.fog = new T.Fog(0x0d151d, 12, 32);
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const sh = new T.Mesh(new T.PlaneGeometry(15.5, 8.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cvs), transparent: true, depthWrite: false }));
  sh.rotation.x = -PI / 2; sh.position.set(2.3, FLOOR + 0.006, 0); bgScene.add(sh);
})();

const root = new T.Group(); scene.add(root);

/* ---------- Mathe-Helfer ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function P3(s, r, h) { const a = h * H2R; return new T.Vector3(s, r * Math.cos(a), -r * Math.sin(a)); }
/* glatte Kurve durch Stützpunkte [s,r] -> n+1 Punkte gleichmässig über die Bogenlänge */
function sp(pts, n) {
  if (pts.length < 3) return pts.map(p => [p[0], p[1]]);
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal');
  return c.getSpacedPoints(n || 32).map(p => [p.x, p.y]);
}
/* r(s) aus Stützpunkten: glatt (Spline) oder linear; n = Zahl der Zwischenpunkte der Spline (für enge Rundungen mehr) */
function curveFn(pts, linear, n) {
  const d = linear ? pts.map(p => [p[0], p[1]]) : sp(pts, n || Math.max(60, pts.length * 14)), last = d.length - 1;
  for (let i = 1; i <= last; i++) if (d[i][0] < d[i - 1][0]) d[i][0] = d[i - 1][0];
  return function (s) {
    if (s <= d[0][0]) return d[0][1];
    if (s >= d[last][0]) return d[last][1];
    let lo = 0, hi = last;                                   // d[lo][0] < s <= d[hi][0]
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (s <= d[mid][0]) hi = mid; else lo = mid; }
    const a = d[lo], b = d[hi], w = b[0] - a[0];
    return w < 1e-9 ? b[1] : a[1] + (b[1] - a[1]) * (s - a[0]) / w;
  };
}
function sample(fn, s0, s1, n) { const o = []; for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; o.push([s, fn(s)]); } return o; }

/* ---------- Geometrie: Rotationskörper ----------
   pts: geschlossener Linienzug [s,r] (Querschnitt). Aussenflächen zeigen automatisch nach aussen.
   o: seg, a0/a1 (Uhrwinkel in rad, Teilring mit Deckeln), inv (Hohlraum), crease (Grad), colorFn(s,r)->[r,g,b], uvFn(s,r,u)->[u,v] */
function revolve(pts, o) {
  o = o || {};
  let P = [];
  pts.forEach(p => { const q = [p[0], Math.max(p[1], 0)]; if (!P.length || Math.hypot(q[0] - P[P.length - 1][0], q[1] - P[P.length - 1][1]) > 1e-6) P.push(q); });
  if (P.length > 2 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6) P.pop();
  let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; }
  if ((A < 0) !== !!o.inv) P.reverse();
  const n = P.length, a0 = o.a0 || 0, a1 = o.a1 == null ? a0 + TAU : o.a1, full = Math.abs(Math.abs(a1 - a0) - TAU) < 1e-6;
  const seg = o.seg || (full ? 96 : Math.max(4, Math.round(96 * Math.abs(a1 - a0) / TAU)));
  const cc = Math.cos((o.crease == null ? 30 : o.crease) * PI / 180);
  const en = [];
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], ds = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(ds, dr) || 1; en.push([dr / l, -ds / l]); }
  const pos = [], nor = [], uv = [], col = o.colorFn ? [] : null, idx = [];
  const nrm = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const flip = a1 < a0;
  let vc = 0;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n];
    if (a[1] < 1e-6 && b[1] < 1e-6) continue;
    const e = en[i], ep = en[(i + n - 1) % n], ex = en[(i + 1) % n];
    const ns = (ep[0] * e[0] + ep[1] * e[1] > cc && a[1] > 1e-6) ? nrm(ep, e) : e;
    const ne = (ex[0] * e[0] + ex[1] * e[1] > cc && b[1] > 1e-6) ? nrm(ex, e) : e;
    const c = col ? o.colorFn((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) : null;
    const base = vc;
    for (let j = 0; j <= seg; j++) {
      const u = j / seg, th = a0 + (a1 - a0) * u, cs = Math.cos(th), sn = Math.sin(th);
      pos.push(a[0], a[1] * cs, -a[1] * sn, b[0], b[1] * cs, -b[1] * sn);
      nor.push(ns[0], ns[1] * cs, -ns[1] * sn, ne[0], ne[1] * cs, -ne[1] * sn);
      if (o.uvFn) { const q = o.uvFn(a[0], a[1], u), w = o.uvFn(b[0], b[1], u); uv.push(q[0], q[1], w[0], w[1]); }
      else uv.push(u, i / n, u, (i + 1) / n);
      if (col) col.push(c[0], c[1], c[2], c[0], c[1], c[2]);
      vc += 2;
    }
    for (let j = 0; j < seg; j++) {
      const A0 = base + 2 * j, B0 = A0 + 1, A1 = A0 + 2, B1 = A0 + 3;
      if (flip) idx.push(A0, B0, B1, A0, B1, A1); else idx.push(A0, B1, B0, A0, A1, B1);
    }
  }
  if (!full && !o.open) {
    const tris = T.ShapeUtils.triangulateShape(P.map(p => new T.Vector2(p[0], p[1])), []);
    [a0, a1].forEach((th, k) => {
      const cs = Math.cos(th), sn = Math.sin(th), sg = (k === 1 ? 1 : -1) * (flip ? -1 : 1);
      const nx = 0, ny = -sn * sg, nz = -cs * sg, base = vc;
      P.forEach(p => { pos.push(p[0], p[1] * cs, -p[1] * sn); nor.push(nx, ny, nz); uv.push(0, 0); if (col) { const c = o.colorFn(p[0], p[1]); col.push(c[0], c[1], c[2]); } vc++; });
      tris.forEach(t => {
        const p0 = P[t[0]], p1 = P[t[1]], p2 = P[t[2]];
        const cr = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0]);   // >0: CCW in (s,r)
        /* (s,r)-Ebene bei Winkel th: Normale von CCW-Dreiecken zeigt in Richtung -Tangente */
        if ((cr > 0) === (sg < 0)) idx.push(base + t[0], base + t[1], base + t[2]); else idx.push(base + t[0], base + t[2], base + t[1]);
      });
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (col) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
/* dünnwandige Schale entlang r(s): Dicke t nach aussen (t>0) oder innen (t<0) */
function shellPts(fn, s0, s1, t, n) {
  const a = sample(fn, s0, s1, n || 20), b = a.map(p => [p[0], p[1] + t]).reverse();
  return a.concat(b);
}
/* Gehäuse entlang r(s) mit Flanschen: fl = [[s, höhe, breite], ...] */
function casePts(fn, s0, s1, t, fl, n) {
  const a = sample(fn, s0, s1, n || 24);
  const F = (fl || []).map(f => ({ a: Math.max(s0, f[0] - f[2] / 2), b: Math.min(s1, f[0] + f[2] / 2), h: f[1] }));
  let S = a.map(p => p[0]); F.forEach(f => { S.push(f.a, f.b); });
  S = Array.from(new Set(S.map(x => +x.toFixed(6)))).sort((x, y) => y - x);
  const hAt = s => { let h = 0; F.forEach(f => { if (s > f.a && s < f.b) h = Math.max(h, f.h); }); return h; };
  const top = [];
  S.forEach((s, i) => {
    const hp = i === 0 ? 0 : hAt(s + 1e-5), hm = i === S.length - 1 ? 0 : hAt(s - 1e-5), r = fn(s) + t;
    top.push([s, r + hp]); if (hm !== hp) top.push([s, r + hm]);
  });
  return a.concat(top);
}
/* Geometrien zusammenfassen (indiziert, position/normal/uv[/color]) */
function merge(list) {
  let nv = 0, ni = 0;
  list.forEach(g => { if (!g.index) { const c = g.attributes.position.count, ix = []; for (let i = 0; i < c; i++) ix.push(i); g.setIndex(ix); } nv += g.attributes.position.count; ni += g.index.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  const hasCol = list.every(g => g.attributes.color), col = hasCol ? new Float32Array(nv * 3) : null;
  let vo = 0, io = 0;
  list.forEach(g => {
    pos.set(g.attributes.position.array, vo * 3); nor.set(g.attributes.normal.array, vo * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, vo * 2);
    if (col) col.set(g.attributes.color.array, vo * 3);
    const ix = g.index.array; for (let k = 0; k < ix.length; k++) idx[io + k] = ix[k] + vo;
    vo += g.attributes.position.count; io += ix.length;
  });
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3));
  out.setAttribute('uv', new T.BufferAttribute(uv, 2)); if (col) out.setAttribute('color', new T.BufferAttribute(col, 3));
  out.setIndex(new T.BufferAttribute(idx, 1));
  return out;
}
/* Volumenvorzeichen: stellt sicher, dass Aussenflächen nach aussen zeigen (für geschlossene Körper) */
function fixWinding(g) {
  const p = g.attributes.position, ix = g.index.array; let v = 0;
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i], b = ix[i + 1], c = ix[i + 2];
    const ax = p.getX(a), ay = p.getY(a), az = p.getZ(a), bx = p.getX(b), by = p.getY(b), bz = p.getZ(b), cx = p.getX(c), cy = p.getY(c), cz = p.getZ(c);
    v += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
  }
  if (v < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.index.needsUpdate = true; }
  return g;
}

/* ---------- Geometrie: Schaufel (Profil mit Wölbung, Verwindung, Pfeilung) ----------
   o: s (Fädelachse), n? ; chord/stag/camber/thick: Zahl | [Nabe,Spitze] | f(v)
   stag: Staffelungswinkel (rad, + in Drehrichtung), camber: Wölbung als Anteil der Sehne (+ = Bauch in Drehrichtung)
   rh(s), rt(s): Nabe/Gehäuse; embed, gap; sweep(v) axial, lean(v) tangential; nu, nv; colorFn(x,v) */
function prm(p, v) { return typeof p === 'function' ? p(v) : Array.isArray(p) ? (p.length === 2 ? lerp(p[0], p[1], v) : (v < .5 ? lerp(p[0], p[1], v * 2) : lerp(p[1], p[2], v * 2 - 1))) : p; }
function bladeGeo(o) {
  const nu = o.nu || 6, nv = o.nv || 4, M = 2 * nu, pos = [], idx = [], col = o.colorFn ? [] : null;
  const xs = []; for (let k = 0; k <= nu; k++) xs.push(0.5 * (1 - Math.cos(PI * k / nu)));
  const yt = (x, t) => t / 0.2 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x) + 0.0015;
  const embed = o.embed == null ? 0.004 : o.embed, gap = o.gap || 0;
  const loop = []; for (let k = nu; k >= 0; k--) loop.push([xs[k], 1]); for (let k = 1; k < nu; k++) loop.push([xs[k], -1]);
  function pt(x, sd, v) {
    const c = prm(o.chord, v), g = prm(o.stag, v), m = prm(o.camber || 0, v), t = prm(o.thick, v);
    const X = (x - (o.pivot == null ? 0.5 : o.pivot)) * c, Y = (4 * m * x * (1 - x) + sd * yt(x, t)) * c;
    const ax = X * Math.cos(g) - Y * Math.sin(g), tg = X * Math.sin(g) + Y * Math.cos(g);
    const s = o.s + ax + (o.sweep ? o.sweep(v) : 0), TT = tg + (o.lean ? o.lean(v) : 0);
    const rh = o.rh(s) - embed, rt = o.rt(s) - gap, r = rh + (rt - rh) * v, th = TT / Math.max(r, 0.02);
    return [s, r * Math.cos(th), -r * Math.sin(th)];
  }
  for (let j = 0; j <= nv; j++) {
    const v = j / nv;
    for (let k = 0; k < M; k++) { const q = pt(loop[k][0], loop[k][1], v); pos.push(q[0], q[1], q[2]); if (col) { const c = o.colorFn(loop[k][0], v); col.push(c[0], c[1], c[2]); } }
  }
  const V = i => new T.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  const triN = (a, b, c) => { const A = V(a); return V(b).sub(A).cross(V(c).sub(A)); };
  /* Seitenflächen: Orientierung an der Dickenrichtung prüfen */
  const km = Math.max(1, Math.round(nu / 2)), ja = 0;
  const up = V(ja * M + km), lo = V(ja * M + (M - km) % M);
  const sideFlip = triN(ja * M + km, ja * M + km + 1, ja * M + km + 1 + M).dot(up.clone().sub(lo)) < 0;
  for (let j = 0; j < nv; j++) for (let k = 0; k < M; k++) {
    const a = j * M + k, b = j * M + (k + 1) % M, c = a + M, d = b + M;
    if (sideFlip) idx.push(a, d, b, a, c, d); else idx.push(a, b, d, a, d, c);
  }
  /* Deckel an Fuss und Spitze */
  const span = V(nv * M + km).sub(V(km));
  [0, nv].forEach((j, e) => {
    const base = pos.length / 3, v = j / nv, out = e ? 1 : -1;
    for (let k = 0; k < M; k++) { const q = pt(loop[k][0], loop[k][1], v); pos.push(q[0], q[1], q[2]); if (col) { const c = o.colorFn(loop[k][0], v); col.push(c[0], c[1], c[2]); } }
    const tri = (a, b, c) => { if (triN(a, b, c).dot(span) * out < 0) idx.push(a, c, b); else idx.push(a, b, c); };
    for (let k = 0; k < nu; k++) {
      const u0 = base + k, u1 = base + k + 1, l0 = base + (M - k) % M, l1 = base + (M - k - 1) % M;
      if (k === 0) tri(u0, u1, l1); else if (k === nu - 1) tri(u0, u1, l0); else { tri(u0, u1, l1); tri(u0, l1, l0); }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  if (col) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  return g;
}

/* ---------- Geometrie: Rohr entlang Stützpunkten [s, r, Uhr] ---------- */
function pipeGeo(path, rad, o) {
  o = o || {};
  const pts = path.map(p => p.isVector3 ? p : P3(p[0], p[1], p[2]));
  const c = pts.length === 2 ? new T.LineCurve3(pts[0], pts[1]) : new T.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
  const len = c.getLength();
  const g = new T.TubeGeometry(c, o.seg || Math.max(8, Math.round(len / 0.05)), rad, o.rs || 8, false);
  /* Enden schliessen */
  const caps = [];
  [0, 1].forEach(e => {
    const p = c.getPointAt(e), t = c.getTangentAt(e), d = new T.CircleGeometry(rad, o.rs || 8);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), e ? t : t.clone().negate());
    d.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q).setPosition(p)); caps.push(d);
  });
  return merge([g].concat(caps));
}
/* Punkte entlang eines Bogens bei festem s und r: von Uhr h0 nach h1 */
function arc(s, r, h0, h1, n) { const o = []; n = n || Math.max(2, Math.round(Math.abs(h1 - h0) * 2)); for (let i = 0; i <= n; i++) o.push([s, r, lerp(h0, h1, i / n)]); return o; }
function boxAt(w, h, d, s, r, hr, o) {   // w axial, h radial, d tangential; Mittelpunkt (s,r,Uhr)
  const g = new T.BoxGeometry(w, h, d); if (o && o.rz) g.rotateZ(o.rz); if (o && o.ry) g.rotateY(o.ry);
  g.translate(s, r, 0); g.rotateX(-hr * H2R); return g;
}
function cylAt(rad, len, s, r, hr, o) {  // Achse axial (Standard), radial (o.ax='r') oder tangential ('t')
  const g = new T.CylinderGeometry(o && o.r2 != null ? o.r2 : rad, rad, len, (o && o.seg) || 16);
  if (!o || !o.ax || o.ax === 's') g.rotateZ(-PI / 2); else if (o.ax === 't') g.rotateX(PI / 2);
  g.translate(s, r, 0); g.rotateX(-hr * H2R); return g;
}
function torusAt(R, rad, s, o) { const g = new T.TorusGeometry(R, rad, (o && o.rs) || 8, (o && o.seg) || 64, (o && o.arc) || TAU); g.rotateY(PI / 2); if (o && o.a0) g.rotateX(o.a0); g.translate(s, 0, 0); return g; }

/* Drehteil: Profil [[x, Radius], ...] um eine Achse durch (s, r, Uhr); ax: 's' axial (x nach hinten), 'r' radial (x nach aussen), 't' tangential */
function latheAt(prof, s, r, hr, o) {
  o = o || {};
  const pts = [[prof[0][0], 0]].concat(prof, [[prof[prof.length - 1][0], 0]]);
  const g = revolve(pts, { seg: o.seg || 20, crease: o.crease == null ? 35 : o.crease });
  if (o.ax === 'r') g.rotateZ(PI / 2); else if (o.ax === 't') g.rotateY(-PI / 2);
  g.translate(s, r, 0); g.rotateX(-hr * H2R); return g;
}
function pathCurve(path) {
  const pts = path.map(p => p.isVector3 ? p : P3(p[0], p[1], p[2]));
  return pts.length === 2 ? new T.LineCurve3(pts[0], pts[1]) : new T.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
}
/* Klappenventil auf einer Leitung: at = Bogenlängenanteil 0..1 oder {s: Achsposition}; o.dir: 'out' | 'in' | 'aft' | 'fwd' | 'tan' (Richtung des Stellantriebs) */
function valveOn(path, at, rad, o) {
  o = o || {};
  const c = pathCurve(path);
  let t = at;
  if (typeof at === 'object') { t = 0.5; let prev = c.getPointAt(0).x; for (let i = 1; i <= 400; i++) { const x = c.getPointAt(i / 400).x; if ((prev - at.s) * (x - at.s) <= 0) { t = (i - 0.5) / 400; if (!at.last) break; } prev = x; } }
  const p = c.getPointAt(t), tg = c.getTangentAt(t).normalize();
  const L = rad * 2.8, R = rad * 1.4, f = rad * 0.32;
  const body = revolve([[-L / 2, 0], [-L / 2, R * 1.14], [-L / 2 + f, R * 1.14], [-L / 2 + f, R], [L / 2 - f, R], [L / 2 - f, R * 1.14], [L / 2, R * 1.14], [L / 2, 0]], { seg: 14 });
  const act = new T.CylinderGeometry(rad * 0.72, rad * 0.72, rad * 2.0, 10); act.translate(0, R + rad * 0.9, 0);
  const cap = new T.BoxGeometry(rad * 1.7, rad * 0.7, rad * 1.7); cap.translate(0, R + rad * 2.1, 0);
  const g = merge([body, act, cap]);
  const radial = new T.Vector3(0, p.y, p.z).normalize();
  let y = o.dir === 'in' ? radial.clone().negate() : o.dir === 'aft' ? new T.Vector3(1, 0, 0) : o.dir === 'fwd' ? new T.Vector3(-1, 0, 0) : o.dir === 'tan' ? new T.Vector3(1, 0, 0).cross(radial) : radial.clone();
  y.sub(tg.clone().multiplyScalar(y.dot(tg)));
  if (y.lengthSq() < 1e-4) { y.copy(radial).sub(tg.clone().multiplyScalar(radial.dot(tg))); }
  y.normalize();
  const z = new T.Vector3().crossVectors(tg, y);
  g.applyMatrix4(new T.Matrix4().makeBasis(tg, y, z).setPosition(p));
  return g;
}
/* geschlossener Körper aus Querschnitten: secs = [{s, y0, y1, w}] (abgerundete Rechtecke in der y-z-Ebene) */
function loftGeo(secs, n) {
  const pos = [], idx = [], e = 0.42;
  secs.forEach(q => {
    const yc = (q.y0 + q.y1) / 2, h = (q.y1 - q.y0) / 2;
    for (let k = 0; k < n; k++) { const a = k / n * TAU, cs = Math.cos(a), sn = Math.sin(a); pos.push(q.s, yc + h * Math.sign(sn) * Math.pow(Math.abs(sn), e), q.w * Math.sign(cs) * Math.pow(Math.abs(cs), e)); }
  });
  for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n, c2 = a + n, d = b + n; idx.push(a, d, b, a, c2, d); }
  [0, secs.length - 1].forEach((i, end) => {
    const base = pos.length / 3, q = secs[i]; pos.push(q.s, (q.y0 + q.y1) / 2, 0);
    for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; if (end) idx.push(base, b, a); else idx.push(base, a, b); }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  return g;
}
/* ---------- Werkstoffe: Standardmaterial mit schraffierten Schnittflächen ---------- */
const U_PX = { value: DPR };
const WEDGE = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), 0)];
const AXCUT = new T.Plane(new T.Vector3(1, 0, 0), 0);
const lin = hex => new T.Color(hex).convertSRGBToLinear();
function hatchShader(sh) {
  const u = this.userData.u;
  sh.uniforms.uCutA = u.uCutA; sh.uniforms.uCutB = u.uCutB; sh.uniforms.uHatch = u.uHatch; sh.uniforms.uPx = u.uPx;
  sh.fragmentShader = 'uniform vec3 uCutA;\nuniform vec3 uCutB;\nuniform float uHatch;\nuniform float uPx;\n' +
    sh.fragmentShader.replace('#include <dithering_fragment>',
      '#include <dithering_fragment>\n\tif ( ! gl_FrontFacing && uHatch > 0.5 ) {\n\t\tfloat st = step( 0.5, fract( ( gl_FragCoord.x + gl_FragCoord.y ) / ( 8.0 * uPx ) ) );\n\t\tgl_FragColor = vec4( mix( uCutA, uCutB, st ), gl_FragColor.a );\n\t}');
}
function makeMat(color, o) {
  o = o || {};
  const m = new T.MeshStandardMaterial({
    color: o.vc ? 0xffffff : lin(color), metalness: o.metal == null ? 0.72 : o.metal, roughness: o.rough == null ? 0.42 : o.rough,
    side: T.DoubleSide, vertexColors: !!o.vc, map: o.map || null
  });
  if (o.glow) { m.emissive = lin(o.glow); m.emissiveIntensity = o.gi == null ? 1 : o.gi; }
  const cc = new T.Color(o.cut != null ? o.cut : color);
  m.userData = {
    clip: !!o.clip, rotor: !!o.rotor, solid: o.solid !== false, glow: m.emissive.clone(),
    u: { uCutA: { value: cc.clone().lerp(new T.Color(0x0b1118), 0.5) }, uCutB: { value: cc.clone().lerp(new T.Color(0xffffff), 0.18) }, uHatch: { value: o.solid === false ? 0 : 1 }, uPx: U_PX }
  };
  m.onBeforeCompile = hatchShader;
  return m;
}

/* ---------- Bauteil-Register ---------- */
const comps = [], byId = {};
function comp(d) {
  const c = Object.assign({ vis: true, ghost: false, mats: [], spool: 0, ex: [0, 0, 0], lift: 30, label: true, facts: [], parts: [] }, d);
  c.g = new T.Group(); c.stat = new T.Group(); c.rot = new T.Group(); c.g.add(c.stat, c.rot); root.add(c.g);
  c.ms = (col, o) => { const m = makeMat(col, Object.assign({ clip: true }, o)); c.mats.push(m); return m; };              // stehend, wird geschnitten
  c.mr = (col, o) => { const m = makeMat(col, Object.assign({ rotor: true }, o)); c.mats.push(m); return m; };             // drehend
  c.mp = (col, o) => { const m = makeMat(col, Object.assign({ clip: true, solid: false, metal: .55, rough: .45 }, o)); c.mats.push(m); return m; }; // Rohre
  c.spin = sp => { const g = new T.Group(); c.g.add(g); SPIN.push({ g, spool: sp }); return g; };
  c.add = (geo, mat, parent) => { const me = new T.Mesh(geo, mat); (parent || (mat.userData.rotor ? c.rot : c.stat)).add(me); return me; };
  comps.push(c); byId[c.id] = c; return c;
}
const _m4 = new T.Matrix4();
/* n Kopien gleichmässig um die Achse */
function ring(parent, geo, mat, n, phase, a0, span) {
  const im = new T.InstancedMesh(geo, mat, n);
  for (let i = 0; i < n; i++) { _m4.makeRotationX(-((a0 || 0) + (i + (phase || 0)) / n * (span || TAU))); im.setMatrixAt(i, _m4); }
  im.frustumCulled = false; parent.add(im); return im;
}
/* Kopien an beliebigen Uhrpositionen (Stunden) */
function ringAt(parent, geo, mat, hours) {
  const im = new T.InstancedMesh(geo, mat, hours.length);
  hours.forEach((h, i) => { _m4.makeRotationX(-h * H2R); im.setMatrixAt(i, _m4); });
  im.frustumCulled = false; parent.add(im); return im;
}

/* ---------- Strömungskanal (Achse s in m; Fan-Nabe vorn bei s = 0; Spinnerspitze bis hinterer Flansch 5,69 m) ----------
   Eckwerte aus öffentlichen Angaben: Fan 3,40 m, Länge 5,69 m, Gondel 4,67 m (184 in) an der breitesten Stelle, Abgassystem 2,2 m lang. Alle inneren Konturen sind angenähert. */
const X = {
  spin: -0.60, fanS: 0.27, split: 0.60, boo1: 1.10, hpc0: 1.72, hpc1: 2.90, hpt0: 3.38, hpt1: 3.64, lpt0: 4.02, lpt1: 4.82, trf1: 5.09, noz: 6.05, plug: 7.29,
  lip: -1.42, fcA: -0.22, fcB: 1.20, ogv1: 1.75, fnz: 4.10, RFAN: 1.702
};
const HUBF = [[-0.60, 0], [-0.592, 0.03], [-0.56, 0.082], [-0.49, 0.155], [-0.38, 0.238], [-0.24, 0.315], [-0.10, 0.374], [0, 0.41],
  [0.14, 0.458], [0.28, 0.502], [0.42, 0.545], [0.52, 0.576], [0.60, 0.60], [0.66, 0.616], [0.78, 0.638], [0.92, 0.650], [1.02, 0.654], [1.10, 0.654],
  [1.20, 0.636], [1.30, 0.585], [1.40, 0.498], [1.50, 0.39], [1.58, 0.30], [1.65, 0.236], [1.70, 0.21], [1.745, 0.204],
  [1.86, 0.218], [2.0, 0.242], [2.2, 0.27], [2.4, 0.292], [2.6, 0.308], [2.75, 0.316], [2.90, 0.32]];
const TIPF = [[0.60, 0.808], [0.63, 0.806], [0.78, 0.796], [0.92, 0.788], [1.02, 0.781], [1.10, 0.775],
  [1.20, 0.756], [1.30, 0.712], [1.40, 0.636], [1.50, 0.548], [1.58, 0.495], [1.65, 0.468], [1.70, 0.459], [1.745, 0.455],
  [1.86, 0.447], [2.0, 0.434], [2.2, 0.413], [2.4, 0.391], [2.6, 0.369], [2.75, 0.355], [2.90, 0.345]];
const HUBT = [[3.38, 0.396], [3.46, 0.394], [3.54, 0.392], [3.60, 0.398], [3.64, 0.405], [3.70, 0.432], [3.80, 0.515], [3.90, 0.60], [3.97, 0.645], [4.02, 0.665],
  [4.15, 0.69], [4.30, 0.715], [4.45, 0.737], [4.60, 0.755], [4.72, 0.766], [4.82, 0.772], [4.95, 0.765], [5.09, 0.75]];
const TIPT = [[3.38, 0.434], [3.46, 0.438], [3.54, 0.447], [3.60, 0.468], [3.64, 0.49], [3.70, 0.522], [3.80, 0.615], [3.90, 0.71], [3.97, 0.76], [4.02, 0.785],
  [4.15, 0.83], [4.30, 0.875], [4.45, 0.92], [4.60, 0.955], [4.72, 0.978], [4.82, 0.99], [4.95, 0.985], [5.09, 0.97]];
const PLUG = [[5.09, 0.75], [5.30, 0.742], [5.60, 0.685], [5.95, 0.545], [6.35, 0.36], [6.75, 0.20], [7.05, 0.10], [7.22, 0.058], [7.29, 0.045]];
const NOZI = [[5.09, 0.97], [5.35, 0.935], [5.65, 0.85], [5.90, 0.765], [6.05, 0.725]];
const BYI = [[0.60, 0.808], [0.616, 0.83], [0.68, 0.866], [0.85, 0.928], [1.10, 1.0], [1.40, 1.07], [1.80, 1.13], [2.4, 1.172], [3.0, 1.186], [3.6, 1.182], [4.1, 1.165], [4.6, 1.14], [5.0, 1.09], [5.4, 0.965], [5.75, 0.845], [6.05, 0.75]];
const BYO = [[-1.42, 1.775], [-1.4185, 1.755], [-1.413, 1.735], [-1.40, 1.712], [-1.37, 1.68], [-1.33, 1.657], [-1.20, 1.627], [-1.0, 1.633], [-0.65, 1.666], [-0.22, 1.708], [0, 1.708], [0.5, 1.708], [1.2, 1.716], [1.75, 1.726], [2.5, 1.735], [3.2, 1.725], [3.7, 1.70], [4.10, 1.66]];
const NAO = [[-1.42, 1.775], [-1.4185, 1.803], [-1.414, 1.832], [-1.405, 1.865], [-1.37, 1.931], [-1.33, 1.97], [-1.08, 2.124], [-0.65, 2.248], [-0.22, 2.313], [0.5, 2.333], [1.3, 2.333], [1.8, 2.300], [2.3, 2.225], [2.8, 2.113], [3.1, 2.032], [3.6, 1.874], [3.85, 1.785], [4.10, 1.69]];
const fHubF = curveFn(HUBF), fTipF = curveFn(TIPF), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT), fPlug = curveFn(PLUG), fNozI = curveFn(NOZI);
const fByI = curveFn(BYI), fByO = curveFn(BYO, false, 640), fNaO = curveFn(NAO, false, 640);
/* Kernstrom innen/aussen über die ganze Länge */
function fHub(s) { return s <= X.hpc1 ? fHubF(s) : s < X.hpt0 ? lerp(0.32, 0.396, sstep(X.hpc1, X.hpt0, s)) : s <= X.trf1 ? fHubT(s) : fPlug(s); }
function fTip(s) { return s < X.split ? 0.808 : s <= X.hpc1 ? fTipF(s) : s < X.hpt0 ? lerp(0.345, 0.434, sstep(X.hpc1, X.hpt0, s)) : s <= X.trf1 ? fTipT(s) : fNozI(Math.min(s, X.noz)); }

/* ---------- Rotor mit Scheiben: rim = Aussenkontur [[s,r]...] (vorn -> hinten), discs = [{s, bore, web, wb}] ---------- */
function discRotorPts(rim, discs, t, neck) {
  const rimFn = curveFn(rim, true), s0 = rim[0][0], s1 = rim[rim.length - 1][0], rin = s => rimFn(s) - t;
  const out = rim.map(p => [p[0], p[1]]);
  const D = discs.slice().sort((a, b) => b.s - a.s);
  let cur = s1; out.push([s1, rin(s1)]);
  const walk = to => { const n = Math.max(1, Math.round((cur - to) / 0.032)); for (let i = 1; i <= n; i++) { const s = cur + (to - cur) * i / n; out.push([s, rin(s)]); } cur = to; };
  D.forEach(d => {
    const ww = d.web || 0.011, wb = d.wb || 0.04, wr = Math.max(ww * 2.4, 0.03), hb = d.hb || 0.042, nk = neck == null ? 0.022 : neck;
    const sa = Math.min(d.s + wr / 2, cur), sb = Math.max(d.s - wr / 2, s0);
    walk(sa);
    out.push([d.s + ww / 2, rin(d.s) - nk], [d.s + ww / 2, d.bore + hb], [d.s + wb / 2, d.bore + hb * 0.45], [d.s + wb / 2, d.bore],
      [d.s - wb / 2, d.bore], [d.s - wb / 2, d.bore + hb * 0.45], [d.s - ww / 2, d.bore + hb], [d.s - ww / 2, rin(d.s) - nk], [sb, rin(sb)]);
    cur = sb;
  });
  walk(s0);
  return out;
}
/* ---------- Wälzlager: Ringe + Kugeln/Rollen ---------- */
function bearing(c, rotG, s, rm, kind, size, mIn, mOut, mBall) {
  const b = size || 0.018, w = kind === 'B' ? b * 2.0 : b * 2.6;
  rotG.add(new T.Mesh(revolve([[s - w / 2, rm - b * 1.75], [s + w / 2, rm - b * 1.75], [s + w / 2, rm - b * 0.75], [s - w / 2, rm - b * 0.75]], { seg: 48 }), mIn));
  c.stat.add(new T.Mesh(revolve([[s - w / 2, rm + b * 0.75], [s + w / 2, rm + b * 0.75], [s + w / 2, rm + b * 1.75], [s - w / 2, rm + b * 1.75]], { seg: 48 }), mOut));
  const n = Math.floor(TAU * rm / (b * 2.5));
  let g;
  if (kind === 'B') { g = new T.SphereGeometry(b * 0.82, 12, 8); g.translate(s, rm, 0); }
  else { g = new T.CylinderGeometry(b * 0.72, b * 0.72, w * 0.8, 10); g.rotateZ(PI / 2); g.translate(s, rm, 0); }
  ring(rotG, g, mBall, n);
}
/* Schraubenkranz an einem Flansch */
function bolts(c, s, r, n, o) {
  o = o || {};
  if (!c._bm) c._bm = c.ms(0xd7dde2, { metal: 0.9, rough: 0.3 });
  return ring(c.stat, cylAt(o.size || 0.006, o.len || 0.04, s, r, 0, { seg: 6 }), c._bm, n, 0.25);
}
/* ====================== FAN-MODUL ====================== */
let c, m, m2, m3, g;
const SPIN = [];                                   // {g, spool}
const VSV = [];                                    // verstellbare Leitschaufelreihen
const C_STEEL = lin(0xb4bcc4), C_CARBON = lin(0x171b20), C_GLASS = lin(0x262c33);

c = comp({
  id: 'spinner', name: 'Spinner', cat: 'Fan-Modul', ata: '72-21', color: 0x2f363e, spool: 1, ex: [-5, 0, 0], anchor: [-0.33, 0.27, 0], lift: 34,
  text: 'The spinner guides the air smoothly onto the blade roots. Next to the 3.40 m fan it looks small. The white spiral shows the ground crew from far away whether the fan is turning.',
  facts: [['Shaft', 'N1'], ['Marking', 'Spiral as rotation warning'], ['Reference point', 'Its tip is the start of the 5.69 m engine length']]
});
(function () {
  const CW = 1024, CH = 512, cvs = document.createElement('canvas'); cvs.width = CW; cvs.height = CH;
  const x = cvs.getContext('2d'); x.fillStyle = '#2b3138'; x.fillRect(0, 0, CW, CH); x.fillStyle = '#eef1f3';
  const L = -X.spin, r0 = 0.02, r1 = 0.25, TURNS = 1.05;
  for (let y = 0; y < CH; y++) {
    const r = fHubF(X.spin + L * (y / (CH - 1)));
    /* Spirale mit einer guten Umdrehung: der Strich ist aussen breit und läuft zur Spitze hin schmal aus, die halbe Strichbreite hw gilt radial */
    const hw = lerp(0.004, 0.04, Math.pow(clamp((r - r0) / (r1 - r0), 0, 1), 0.9));
    const ta = Math.max(0, (r - hw - r0) / (r1 - r0)), tb = Math.min(1, (r + hw - r0) / (r1 - r0));
    if (tb <= ta) continue;
    const xa = TURNS * ta * CW, w = TURNS * (tb - ta) * CW, x0 = xa % CW;
    x.fillRect(x0, y, w, 1); if (x0 + w > CW) x.fillRect(x0 - CW, y, w, 1);
  }
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.wrapS = T.RepeatWrapping; tex.anisotropy = 4;
  const out = sample(fHubF, X.spin, 0, 30), inn = [];
  for (let i = out.length - 1; i >= 3; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.013)]);
  inn.push([X.spin + 0.022, 0]);
  m = c.mr(0xffffff, { map: tex, metal: 0.3, rough: 0.4, cut: 0x59626c });
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50, uvFn: (s, r, u) => [u, 1 - (s - X.spin) / L] }), m);
})();

c = comp({
  id: 'fan', name: 'Fan', cat: 'Fan-Modul', ata: '72-21', color: 0x23292f, spool: 1, ex: [-4.7, 0, 0], anchor: [0.27, 1.34, 0], lift: 46,
  text: 'The largest fan of any production engine produces by far the largest part of the thrust. It needs only 16 blades, where the GE90 has 22 and the GEnx 18. The wide, strongly swept fourth-generation blades are made of carbon-fibre composite. Their leading edge is steel instead of titanium and can therefore be thinner; the glass-fibre trailing edge copes better with deformation in a bird strike. The platforms between the blade roots are composite too. At take-off the fan swallows about 1.7 tonnes of air every second.',
  facts: [['Blades', '16, carbon-fibre composite (4th generation)'], ['Leading edge', 'Steel'], ['Trailing edge', 'Glass-fibre composite'], ['Diameter', '3.40 m (134 in)'], ['Airflow at take-off', 'about 1,746 kg/s'], ['Fan-Scheibe', 'by Safran Aero Boosters'], ['Shaft', 'N1, 100 % = 2,355 rpm']],
  parts: ['Fan blades', 'Platforms', 'Fan-Scheibe']
});
m = c.mr(0xffffff, { vc: true, metal: 0.5, rough: 0.33, cut: 0x4a535c });
g = bladeGeo({
  s: X.fanS, nu: 12, nv: 20, embed: 0.022,
  chord: v => lerp(0.47, 0.76, Math.pow(v, 0.72)) - 0.07 * Math.pow(v, 7),
  stag: v => -(0.22 + 0.95 * Math.pow(v, 0.85)),
  camber: v => -lerp(0.105, 0.01, Math.pow(v, 0.7)),
  thick: v => lerp(0.078, 0.016, Math.pow(v, 0.6)),
  rh: fHubF, rt: () => X.RFAN,
  sweep: v => -0.095 * Math.sin(PI * Math.pow(v, 1.3)) + 0.085 * v * v * v,
  lean: v => 0.06 * Math.sin(PI * v),
  colorFn: (x, v) => { const e = x < 0.034 + 0.034 * v || (v > 0.965 && x < 0.3) ? C_STEEL : x > 0.9 ? C_GLASS : C_CARBON; return [e.r, e.g, e.b]; }
});
ring(c.rot, g, m, 16);
c.add(revolve(shellPts(fHubF, 0.0, 0.535, -0.018, 14), { seg: 72 }), c.mr(0x2d343b, { metal: 0.25, rough: 0.5 }));
c.add(revolve([[0.05, 0.402], [0.50, 0.546], [0.50, 0.47], [0.36, 0.40], [0.33, 0.27], [0.40, 0.225], [0.40, 0.165], [0.16, 0.165], [0.16, 0.225], [0.25, 0.27], [0.22, 0.36], [0.05, 0.342]], { seg: 72 }), c.mr(0x9aa6b1, { metal: 0.85, rough: 0.35 }));

c = comp({
  id: 'fancase', name: 'Fan case', cat: 'Fan-Modul', ata: '72-23', color: 0x2c3239, ex: [-3.3, 0, 0], anchor: [0.75, 1.78, 0], lift: 26,
  text: 'The case is made entirely of carbon-fibre composite and safely holds a released fan blade (containment). Safran Aircraft Engines makes the front part from three-dimensionally woven fibres, as known from the LEAP fan. An abradable liner sits over the blade tips; honeycomb panels in front of and behind it absorb fan noise. Composite is much lighter here than a metal case.',
  facts: [['Material', 'Carbon-fibre composite'], ['Front case', '3D-woven, Safran Aircraft Engines'], ['Task', 'Blade containment, noise reduction'], ['Inner diameter', 'just over 3.4 m']],
  parts: ['Containment ring', 'Abradable liner', 'Acoustic panels']
});
c.add(revolve(casePts(fByO, X.fcA, X.fcB, 0.045, [[X.fcA + 0.01, 0.05, 0.02], [X.fcB - 0.01, 0.05, 0.02], [0.27, 0.034, 0.66], [-0.15, 0.022, 0.012], [0.68, 0.026, 0.012], [0.82, 0.026, 0.012], [0.96, 0.026, 0.012], [1.09, 0.026, 0.012]], 16), {}), c.ms(c.color, { metal: 0.25, rough: 0.5 }));
c.add(revolve([[0.03, X.RFAN + 0.003], [0.53, X.RFAN + 0.003], [0.53, 1.7115], [0.03, 1.7115]], {}), c.ms(0xa8c9b2, { metal: 0.05, rough: 0.8 }));
c.add(revolve([[0.58, 1.704], [1.18, fByO(1.18) - 0.004], [1.18, fByO(1.18) + 0.004], [0.58, 1.712]], {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));
c.add(revolve([[X.fcA + 0.012, fByO(X.fcA + 0.012) - 0.004], [0.0, 1.704], [0.0, 1.712], [X.fcA + 0.012, fByO(X.fcA + 0.012) + 0.004]], {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));

c = comp({
  id: 'ogv', name: 'Fan frame with outlet guide vanes', cat: 'Fan-Modul', ata: '72-23', color: 0x3a424b, ex: [-1.25, 0, 0], anchor: [1.50, 1.58, 0], lift: 30,
  text: 'The vanes behind the fan (outlet guide vanes) take the swirl out of the bypass flow and straighten it axially. On the GE9X they are, for the first time at GE, made of composite and at the same time load-bearing: they connect the fan case to the hub of the fan frame and carry the loads of the fan into the frame.',
  facts: [['Abbreviation', 'Fan frame, outlet guide vanes'], ['Material', 'Composite, load-bearing'], ['Task', 'Straighten the flow, carry loads'], ['Hub', 'Fan hub frame']]
});
m = c.ms(c.color, { metal: 0.35, rough: 0.45 });
g = bladeGeo({ s: 1.44, nu: 6, nv: 8, chord: [0.30, 0.35], stag: [0.26, 0.2], camber: 0.055, thick: 0.06, rh: fByI, rt: fByO, embed: 0.01, gap: -0.01, sweep: v => 0.15 * v });
ring(c.stat, g, m, 48, 0);
c.add(revolve(casePts(fByO, X.fcB, X.ogv1, 0.05, [[X.fcB + 0.01, 0.045, 0.02], [X.ogv1 - 0.01, 0.05, 0.02]], 8), {}), c.ms(0x9aa7b3, { metal: 0.6, rough: 0.4 }));

/* ====================== BOOSTER ====================== */
const BOO = { V: [0.652, 0.792, 0.932, 1.072], R: [0.722, 0.862, 1.002] };
c = comp({
  id: 'booster', name: 'Low-pressure compressor (booster)', cat: 'Compressor', ata: '72-21', color: 0x5aa6d8, spool: 1, ex: [-1.8, 0, 0], anchor: [0.86, 0.80, 0], lift: 62,
  text: 'Three titanium rotor stages right behind the fan hub pre-compress the core flow, with stator rows in between to straighten it. The booster is bolted to the fan disc and turns with it on the low-pressure shaft. The GE90-115B still needs four stages for this. Booster and fan disc come from Safran Aero Boosters in Belgium.',
  facts: [['Rotor stages', '3, titanium'], ['Shaft', 'N1'], ['Type', 'axial, drum rotor'], ['Manufacturer', 'Safran Aero Boosters']]
});
m = c.mr(c.color, { metal: 0.8, rough: 0.32 }); m2 = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 });
BOO.R.forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 5, nv: 3, chord: 0.064, stag: [-0.55, -0.80], camber: [-0.075, -0.04], thick: 0.075, rh: fHubF, rt: fTipF, gap: 0.003 }), m, 74 + i * 6));
BOO.V.forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: i ? 0.054 : 0.048, stag: i ? [0.42, 0.48] : [0.12, 0.15], camber: i ? 0.085 : 0.045, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0025, gap: -0.006 }), m2, 98 + i * 8, 0.5));
c.add(revolve(shellPts(fHubF, 0.56, 1.105, -0.014, 18), { seg: 72 }), c.mr(0x4f93c2, { metal: 0.8, rough: 0.35 }));
c.add(revolve([[0.50, 0.546], [0.56, fHubF(0.56) - 0.001], [0.56, fHubF(0.56) - 0.02], [0.50, 0.52]], { seg: 72 }), c.mats[c.mats.length - 1]);
c.add(revolve(casePts(fTipF, 0.612, 1.105, 0.016, [[0.622, 0.018, 0.016], [1.094, 0.022, 0.018]], 14), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));

/* ====================== FAN-HUB-RAHMEN ====================== */
c = comp({
  id: 'fanhub', name: 'Fan hub frame with bleed valves', cat: 'Compressor', ata: '72-23', color: 0x9ca7b0, ex: [0, 0, 0], anchor: [1.50, 0.72, 0], lift: 96,
  text: 'The hub of the fan frame is the load-bearing backbone of the front engine. Its gooseneck duct leads the core flow steeply inwards from the booster to the high-pressure compressor; its struts carry the forward bearing sump. Inside it also sit the gearboxes that take the accessory drive off the high-pressure shaft. Between booster and high-pressure compressor are the variable bleed valves. On the GE9X they have two jobs: at low power they dump surplus booster air into the bypass duct, and they throw sand, hail and water out of the core before it reaches the compressor. At the front sits the flow splitter, which divides the air into core and bypass flow.',
  facts: [['Abbreviation', 'Fan hub frame (FHF)'], ['Variable bleed valves (VBV)', 'between booster and high-pressure compressor'], ['Job of the VBV', 'Unload the compressor, separate debris'], ['In the frame', 'Sump A, inlet gearbox, transfer gearbox'], ['Assembly', 'Avio Aero, Pomigliano']],
  parts: ['Flow splitter', 'Struts', 'Variable bleed valves (VBV)', 'Gooseneck duct']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.42 });
const VBV = [], HUBX = { d0: 1.168, d1: 1.262, w0: 1.20, w1: 1.665, strut: 1.47 };
c.add(revolve(shellPts(fByI, X.split, HUBX.w0, -0.012, 18), {}), m);                       // Strömungsteiler
c.add(revolve(shellPts(fByI, HUBX.w0, X.ogv1, -0.018, 12), {}), m);                        // Nabenaussenhaut
[HUBX.w0, HUBX.w1].forEach(s => c.add(revolve([[s, fTipF(s) + 0.016], [s + 0.02, fTipF(s + 0.02) + 0.016], [s + 0.02, fByI(s + 0.02) - 0.015], [s, fByI(s) - 0.015]], {}), m));
c.add(revolve(shellPts(fHubF, X.boo1 + 0.005, X.hpc0, -0.018, 26), {}), m);                // Kanal innen
c.add(revolve(shellPts(fTipF, X.boo1 + 0.005, HUBX.d0 - 0.003, 0.016, 4), {}), m);         // Kanal aussen vorn
c.add(revolve(shellPts(fTipF, HUBX.d1 + 0.003, X.hpc0, 0.016, 20), {}), m);                // Kanal aussen hinten
ring(c.stat, bladeGeo({ s: HUBX.strut, nu: 6, nv: 5, chord: 0.34, stag: 0, camber: 0, thick: 0.14, rh: fHubF, rt: fTipF, embed: 0.006, gap: -0.006 }), m, 12, 0.5);
/* VBV-Band: 12 Klappen + 12 feste Felder */
(function () {
  const NV = 12, door = shellPts(fTipF, HUBX.d0, HUBX.d1, 0.012, 3), half = 9.5 * PI / 180, hy = fTipF(HUBX.d0);
  const md = c.ms(0xd7a23c, { metal: 0.6, rough: 0.4 });
  const fixed = [];
  for (let i = 0; i < NV; i++) {
    const th = i * TAU / NV;                                                           // eine Klappe liegt genau in der Schnittebene
    fixed.push(revolve(shellPts(fTipF, HUBX.d0 - 0.003, HUBX.d1 + 0.003, 0.016, 3), { a0: th + half + 0.01, a1: th + TAU / NV - half - 0.01, seg: 4 }));
    const dg = revolve(door, { a0: -half, a1: half, seg: 8 }); dg.translate(-HUBX.d0, -hy, 0);
    const grp = new T.Group(); grp.rotation.x = -th;
    const piv = new T.Group(); piv.position.set(HUBX.d0, hy, 0); grp.add(piv);
    piv.add(new T.Mesh(dg, md)); c.stat.add(grp); VBV.push(piv);
  }
  c.add(merge(fixed), m);
  /* Austrittsgitter im Nebenstromkanal, Stellring und Zylinder */
  const lou = [], sl = 1.56, slope = Math.atan2(fByI(sl + 0.08) - fByI(sl - 0.08), 0.16);
  for (let i = 0; i < NV; i++) lou.push(boxAt(0.15, 0.008, 0.2, sl, fByI(sl) + 0.001, (i + 0.5) * 12 / NV, { rz: slope }));
  c.add(merge(lou), c.ms(0x30383f, { metal: 0.4, rough: 0.6 }));
  c.add(torusAt(fTipF(1.33) + 0.085, 0.011, 1.33, { seg: 72 }), c.ms(0xc9d0d6, { metal: 0.85, rough: 0.3 }));
  c.add(merge([cylAt(0.026, 0.2, 1.36, 0.86, 3.75), cylAt(0.026, 0.2, 1.36, 0.86, 9.75)]), c.mats[c.mats.length - 1]);
})();
/* ====================== HOCHDRUCKVERDICHTER ====================== */
const HPC = (function () {
  const p = [], base = [], R = [], S = []; let s = 1.768;
  for (let i = 0; i < 11; i++) { const pi = 0.149 * Math.pow(0.92, i); p.push(pi); base.push(s); R.push(s + 0.28 * pi); S.push(s + 0.76 * pi); s += pi; }
  /* nVar: verstellbare Leitradstufen hinter dem Eintrittsleitrad (Annahme); bl: Zapfluftkammern am Gehäuse (Annahme) */
  return { p, base, R, S, end: s, igv: 1.745, nIgv: 34, nVar: 5, nR: [28, 32, 36, 42, 48, 54, 60, 64, 68, 72, 76], nS: [38, 44, 50, 56, 62, 68, 76, 84, 90, 96, 100], bl: [2.455, 2.69] };
})();
c = comp({
  id: 'hpc', name: 'High-pressure compressor', cat: 'Core engine', ata: '72-30', color: 0x39bfb4, spool: 2, ex: [0.75, 0, 0], anchor: [2.25, 0.34, 0], lift: 124,
  text: 'Eleven stages compress the air 27 times. Together with fan and booster this gives an overall pressure ratio of 60 : 1. The rotors of the first five stages are blisks, disc and blades in one piece. At the end of the compressor the blades are only about 25 mm tall. The rear stages are made of a powder-metallurgy nickel alloy, because the air there is already several hundred degrees hot. The inlet guide vanes and the vanes of the front stages are variable (VSV): actuation rings and levers on the case turn them with speed so that the compressor does not surge. How many rows are variable is assumed in the model.',
  facts: [['Stages', '11'], ['Pressure ratio', '27 : 1'], ['Blisks', 'Stages 1 to 5'], ['Rear stages', 'Powder-metal nickel alloy'], ['Blade height at the exit', 'about 25 mm'], ['Variable stator vanes', 'Inlet guide vanes and front stages'], ['Shaft', 'N2, 100 % = 9,561 rpm'], ['Maximum speed', '11,119 rpm (116.3 %), GE figure']],
  parts: ['Blisks 1 to 5', 'Rotors 6 to 11', 'Variable stator vanes (VSV)', 'Actuation rings', 'Case with bleed manifolds']
});
(function () {
  const mF = c.mr(0x4fb3d1, { metal: 0.85, rough: 0.3 }), mA = c.mr(0xb89a62, { metal: 0.85, rough: 0.34 });
  const mV = c.ms(0xbcc9d1, { metal: 0.8, rough: 0.35 }), mS = c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 });
  const vane = (s, n, ch, stag, cam, variable, ph) => {
    const geo = bladeGeo({ s: variable ? 0 : s, nu: 5, nv: 3, chord: ch, stag, camber: cam, thick: 0.075, rh: x => fHubF(x + (variable ? s : 0)), rt: x => fTipF(x + (variable ? s : 0)), embed: -0.0025, gap: -0.006 });
    const im = ring(c.stat, geo, variable ? mV : mS, n, ph);
    if (variable) VSV.push({ im, s, n, ph });
  };
  vane(HPC.igv, HPC.nIgv, 0.046, [0.08, 0.10], 0.04, true, 0);
  for (let i = 0; i < 11; i++) {
    const pi = HPC.p[i];
    ring(c.rot, bladeGeo({ s: HPC.R[i], nu: 5, nv: i < 4 ? 4 : 3, chord: [0.5 * pi, 0.56 * pi], stag: [-0.5, -0.95], camber: [-0.08, -0.03], thick: [0.075, 0.045], rh: fHubF, rt: fTipF, gap: 0.0025, embed: 0.006 }), i < 5 ? mF : mA, HPC.nR[i]);
    vane(HPC.S[i], HPC.nS[i], 0.40 * pi, [0.45, 0.5], 0.09, i < HPC.nVar, 0.5);
  }
  /* Rotor: Blisks vorn, Scheiben hinten */
  const rim = sample(fHubF, 1.772, 2.884, 44);
  const discs = HPC.R.map((s, i) => ({ s, bore: lerp(0.105, 0.135, i / 10), web: i < 5 ? 0.012 : 0.010, wb: lerp(0.046, 0.034, i / 10), hb: lerp(0.03, 0.05, i / 10) }));
  c.add(revolve(discRotorPts(rim, discs, 0.012, 0.014), { seg: 72 }), c.mr(0x3d9fb5, { metal: 0.85, rough: 0.36, cut: 0x3d9fb5 }));
  /* Gehäuse mit Flanschen und zwei Zapfluftkammern */
  c.add(revolve(casePts(fTipF, X.hpc0, 2.899, 0.018, [[1.731, 0.034, 0.02], [2.889, 0.07, 0.02], [HPC.bl[0], 0.04, 0.085], [HPC.bl[1], 0.034, 0.065]], 40), {}), c.ms(0x6f8189, { metal: 0.75, rough: 0.42 }));
  /* VSV-Stellringe, Hebel, Verbindungsbalken und Stellzylinder */
  const mR = c.ms(0xd9dee2, { metal: 0.9, rough: 0.28 }), rows = [[HPC.igv, HPC.nIgv]];
  for (let i = 0; i < HPC.nVar; i++) rows.push([HPC.S[i], HPC.nS[i]]);
  const rings = [];
  rows.forEach(r => {
    const s = r[0], rc = fTipF(s) + 0.018;
    rings.push(torusAt(rc + 0.05, 0.011, s - 0.04, { seg: 72, rs: 6 }));
    const lv = merge([boxAt(0.05, 0.007, 0.015, s - 0.02, rc + 0.05, 0), cylAt(0.0075, 0.056, s, rc + 0.024, 0, { ax: 'r', seg: 6 })]);
    ring(c.stat, lv, mR, r[1], r[0] === HPC.igv ? 0 : 0.5);
  });
  c.add(merge(rings), mR);
  const act = [], sA = HPC.igv - 0.04, sB = HPC.S[HPC.nVar - 1], rB = fTipF((sA + sB) / 2) + 0.018 + 0.078;
  [2.6, 8.6].forEach(h => { act.push(cylAt(0.028, 0.26, 1.99, rB + 0.052, h), boxAt(sB - sA + 0.06, 0.02, 0.024, (sA + sB) / 2, rB, h + 0.22, { rz: Math.atan2(fTipF(sB) - fTipF(sA), sB - sA) })); });
  c.add(merge(act), c.ms(0x9aa4ad, { metal: 0.8, rough: 0.35 }));
})();

/* ====================== BRENNKAMMER ====================== */
let flame, flameMat;
const COMB = { dome: 0.4125, nz: 28, sN: 3.02 };      // Dommitte (Radius), Zahl der Düsen, Achsposition der Düsenschäfte
/* Innenkontur des Brennkammer-Aussengehäuses */
const fCombO = curveFn([[2.90, 0.43], [2.93, 0.44], [3.0, 0.53], [3.065, 0.568], [3.27, 0.568], [3.38, 0.47]], true);
c = comp({
  id: 'comb', name: 'Combustor', cat: 'Core engine', ata: '72-40', color: 0xe39a45, ex: [1.5, 0, 0], anchor: [3.2, 0.42, 0], lift: 150,
  text: 'The annular combustor of the third TAPS generation (twin annular premixing swirler) premixes fuel and air lean before the flame. This lowers the peak temperatures and so the nitrogen oxide emissions. 28 fuel nozzles sit in the dome; their tips are additively manufactured, built up from metal powder. The inner and outer liners are made of ceramic matrix composite (CMC). It withstands higher temperatures than metal and so needs less cooling air, which is then available for combustion.',
  facts: [['Type', 'Annular combustor, TAPS III'], ['Fuel nozzles', '28, tips additively manufactured'], ['Liners', 'inner and outer made of CMC'], ['Principle', 'lean premixing'], ['Benefit', 'less nitrogen oxides']],
  parts: ['Diffuser', 'Outer and inner case', 'Dome with 28 swirlers', 'CMC liners', 'Fuel nozzles']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  const oc = fCombO;
  c.add(revolve(casePts(oc, 2.90, 3.38, 0.016, [[2.911, 0.012, 0.022], [3.368, 0.036, 0.02]], 18), {}), mC);
  /* Diffusor: Aussenwand mit Steg zum Gehäuse, Innenwand mit Innengehäuse */
  c.add(revolve([[2.90, 0.345], [3.0, 0.378], [3.0, 0.39], [2.922, 0.3645], [2.922, oc(2.922)], [2.90, oc(2.90)]], {}), mC);
  c.add(revolve([[2.90, 0.32], [3.0, 0.316], [3.008, 0.305], [3.062, 0.247], [3.262, 0.247], [3.345, 0.36], [3.38, 0.394], [3.38, 0.376], [3.356, 0.352], [3.27, 0.234], [3.056, 0.234], [2.997, 0.298], [2.90, 0.308]], {}), mC);
  /* Flammrohre, Dom und Hauben */
  const lo = sp([[3.072, 0.515], [3.20, 0.52], [3.30, 0.495], [3.376, 0.444]], 14), li = sp([[3.072, 0.31], [3.20, 0.305], [3.30, 0.345], [3.376, 0.388]], 14);
  c.add(revolve(lo.concat(lo.map(p => [p[0], p[1] + 0.006]).reverse()), {}), mL);
  c.add(revolve(li.concat(li.map(p => [p[0], p[1] - 0.006]).reverse()), {}), mL);
  c.add(revolve([[3.066, 0.31], [3.078, 0.31], [3.078, 0.515], [3.066, 0.515]], {}), mL);
  const co = sp([[3.072, 0.521], [3.04, 0.51], [3.012, 0.474]], 6), ci = sp([[3.072, 0.304], [3.04, 0.315], [3.012, 0.351]], 6);
  c.add(revolve(co.concat(co.map(p => [p[0] - 0.005, p[1] + 0.005]).reverse()), {}), mL);
  c.add(revolve(ci.concat(ci.map(p => [p[0] - 0.005, p[1] - 0.005]).reverse()), {}), mL);
  /* 28 Drallkörper und Kraftstoffdüsen */
  const sw = merge([revolve([[3.034, 0.036], [3.106, 0.036], [3.106, 0.046], [3.034, 0.046]], { seg: 18 }), revolve([[3.026, 0.012], [3.09, 0.012], [3.09, 0.02], [3.026, 0.02]], { seg: 12 })]);
  sw.translate(0, COMB.dome, 0);
  ring(c.stat, sw, c.ms(0xb9bfc4, { metal: 0.85, rough: 0.35 }), COMB.nz);
  const rN = oc(COMB.sN) + 0.016;
  const nz = merge([cylAt(0.012, rN + 0.02 - COMB.dome, COMB.sN, (rN + 0.02 + COMB.dome) / 2, 0, { ax: 'r', seg: 8 }), cylAt(0.034, 0.026, COMB.sN, rN + 0.016, 0, { ax: 'r', seg: 10 }), cylAt(0.0135, 0.052, COMB.sN + 0.022, COMB.dome, 0, { seg: 8 })]);
  ring(c.stat, nz, mN, COMB.nz);
  /* Flamme */
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  flame = new T.Mesh(revolve(sp([[3.112, 0.335], [3.21, 0.333], [3.364, 0.398], [3.364, 0.432], [3.21, 0.498], [3.112, 0.494]], 18), { seg: 72 }), flameMat);
  flame.userData.nopick = true; c.stat.add(flame);
})();

/* ====================== HOCHDRUCKTURBINE ====================== */
const HPT = { V: [3.405, 3.515], B: [3.455, 3.575], rc: s => fTipT(s) + 0.016 + 0.018 };     // rc: Aussenradius des Gehäuses
c = comp({
  id: 'hpt', name: 'High-pressure turbine', cat: 'Core engine', ata: '72-50', color: 0xe8563f, spool: 2, ex: [2.25, 0, 0], anchor: [3.52, 0.42, 0], lift: 104,
  text: 'Two stages take the power for the high-pressure compressor and the accessories out of the hot gas. The nozzle guide vanes of both stages and the shrouds over the first rotor are made of ceramic matrix composite (CMC). It weighs only about a third of a nickel alloy and stands more heat, so it needs less cooling air. The rotor blades are air-cooled from the inside. Additively manufactured separators keep sand and dust out of this cooling air, and the control adapts the amount of cooling air to the flight phase.',
  facts: [['Stages', '2'], ['Shaft', 'N2'], ['Nozzle guide vanes stage 1 and 2', 'CMC'], ['Shroud stage 1', 'CMC'], ['Particle separators', 'additively manufactured'], ['Cooling air', 'metered by the control']],
  parts: ['Vane 1', 'Blade row 1', 'Vane 2', 'Blade row 2', 'Discs', 'CMC-Mantelringe']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  const ngv = (s, n, ph) => ring(c.stat, bladeGeo({ s, nu: 6, nv: 3, chord: 0.06, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.0015, gap: -0.006 }), mV, n, ph);
  const rot = (s, n) => ring(c.rot, bladeGeo({ s, nu: 6, nv: 3, chord: 0.05, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0025, embed: 0.012 }), mB, n);
  ngv(HPT.V[0], 40, 0); rot(HPT.B[0], 64); ngv(HPT.V[1], 48, 0.5); rot(HPT.B[1], 68);
  c.add(revolve(discRotorPts([[3.418, 0.388], [3.612, 0.388]], [{ s: HPT.B[0], bore: 0.125, web: 0.024, wb: 0.085, hb: 0.07 }, { s: HPT.B[1], bore: 0.13, web: 0.022, wb: 0.075, hb: 0.07 }], 0.018, 0.02), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  const shroud = (s, w) => [[s - w, fTipT(s - w) + 0.0008], [s + w, fTipT(s + w) + 0.0008], [s + w, fTipT(s + w) + 0.016], [s - w, fTipT(s - w) + 0.016]];
  c.add(revolve(shroud(HPT.B[0], 0.031), {}), c.ms(0xebe4d2, { metal: 0.05, rough: 0.75 }));
  c.add(revolve(shroud(HPT.B[1], 0.03), {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.016, 3.38, 3.64, 0.018, [[3.392, 0.04, 0.02], [3.628, 0.036, 0.02]], 10), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== TURBINENZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'tcf', name: 'Turbine intermediate case', cat: 'Core engine', ata: '72-55', color: 0xa9917c, ex: [2.9, 0, 0], anchor: [3.83, 0.59, 0], lift: 72,
  text: 'The transition duct (turbine center frame) leads the gas steeply outwards from the small diameter of the high-pressure turbine to the low-pressure turbine. Faired struts carry the bearing support inside and lead oil and air lines through the hot gas. The frame is developed and built by MTU Aero Engines, which holds four per cent of the GE9X programme with it.',
  facts: [['Abbreviation', 'Turbine center frame (TCF)'], ['Manufacturer', 'MTU Aero Engines'], ['MTU programme share', '4 %'], ['Carries in the model', 'rear bearing of the high-pressure shaft']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 3.64, 4.02, 0.02, [[3.652, 0.04, 0.02], [4.009, 0.036, 0.02]], 16), {}), m);
c.add(revolve(shellPts(fHubT, 3.64, 4.02, -0.016, 16), {}), m);
ring(c.stat, bladeGeo({ s: 3.83, nu: 6, nv: 5, chord: 0.28, stag: -0.06, camber: 0.02, thick: 0.2, rh: fHubT, rt: fTipT, embed: 0.006, gap: -0.008 }), m, 12, 0.5);

/* ====================== NIEDERDRUCKTURBINE ====================== */
const LPT = (function () {
  const p = [], base = [], V = [], B = []; let s = X.lpt0;
  for (let i = 0; i < 6; i++) { const pi = 0.1176 * Math.pow(1.05, i); p.push(pi); base.push(s); V.push(s + 0.27 * pi); B.push(s + 0.74 * pi); s += pi; }
  /* Schaufelzahlen angenähert; fest steht nur: Stufe 5 und 6 haben zusammen 228 Laufschaufeln */
  return { p, base, V, B, end: s, nV: [80, 84, 88, 92, 96, 100], nB: [92, 98, 104, 108, 112, 116], rc: s => fTipT(s) + 0.008 + 0.015 };
})();
c = comp({
  id: 'lpt', name: 'Low-pressure turbine', cat: 'Low-pressure turbine', ata: '72-56', color: 0xdc9c3a, spool: 1, ex: [3.65, 0, 0], anchor: [4.4, 0.82, 0], lift: 44,
  text: 'Six stages drive fan and booster through the low-pressure shaft. Because the huge fan turns slowly, the turbine needs many stages and a large diameter. The blades of stages 5 and 6 are made of titanium aluminide (TiAl), only half as heavy as the usual nickel alloys. They are additively manufactured, built up layer by layer from metal powder, 228 of them in all. The turbine is assembled by Avio Aero in Pomigliano near Naples; IHI from Japan supplies further parts.',
  facts: [['Stages', '6'], ['Shaft', 'N1, 100 % = 2,355 rpm'], ['Blades stage 5 and 6', 'Titanium aluminide, additively manufactured'], ['Number in stages 5 and 6', '228 in all'], ['Case', 'one piece, by Avio Aero, Brindisi'], ['Assembly', 'Avio Aero, Pomigliano'], ['Parts', 'also by IHI']],
  parts: ['6 stator rows', '6 rotor stages', 'Discs and shaft cone', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  for (let i = 0; i < 6; i++) {
    const pi = LPT.p[i];
    ring(c.stat, bladeGeo({ s: LPT.V[i], nu: 5, nv: 3, chord: 0.46 * pi, stag: 0.6, camber: -0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.0015, gap: -0.006 }), mV, LPT.nV[i], 0.5);
    ring(c.rot, bladeGeo({ s: LPT.B[i], nu: 5, nv: 3, chord: 0.40 * pi, stag: -0.55, camber: 0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.01, embed: 0.019 }), mB, LPT.nB[i]);
    sh.push(revolve(shellPts(s => fTipT(s) - 0.0025, LPT.B[i] - 0.19 * pi, LPT.B[i] + 0.19 * pi, -0.012, 2), { seg: 72 }));
  }
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.018, rim = sample(rimF, 4.07, 4.812, 26);
  const discs = LPT.B.map((s, i) => ({ s, bore: rimF(s) - lerp(0.17, 0.22, i / 5), web: 0.01, wb: 0.03, hb: 0.036 }));
  c.add(revolve(discRotorPts(rim, discs, 0.01, 0.016), { seg: 72 }), mD);
  /* Wellenkonus von der vierten Scheibe zur Niederdruckwelle */
  const d4 = discs[3];
  c.add(revolve([[d4.s - 0.012, d4.bore + 0.006], [d4.s + 0.014, d4.bore + 0.006], [4.905, 0.118], [4.95, 0.118], [4.95, 0.077], [4.885, 0.077]], { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.008, X.lpt0, X.lpt1, 0.015, [[4.031, 0.036, 0.02], [4.809, 0.04, 0.02]], 22), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== HINTERES TURBINENGEHÄUSE ====================== */
c = comp({
  id: 'trf', name: 'Turbine rear frame', cat: 'Low-pressure turbine', ata: '72-56', color: 0x8f867a, ex: [4.5, 0, 0], anchor: [4.955, 0.86, 0], lift: 78,
  text: 'The struts of the turbine rear frame straighten the exhaust flow and carry the rear bearing of the low-pressure shaft. In the model the aft engine mount attaches here at the top. The aft flange is the end of the official engine length of 5.69 m. The frame is built by Safran Aircraft Engines.',
  facts: [['Abbreviation', 'Turbine rear frame (TRF)'], ['Manufacturer', 'Safran Aircraft Engines'], ['Reference point', 'aft flange, end of the engine length'], ['Carries in the model', 'rear bearing of the low-pressure shaft']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, X.lpt1, X.trf1, 0.022, [[4.831, 0.036, 0.02], [5.079, 0.02, 0.02]], 8), {}), m);
c.add(revolve(shellPts(fHubT, X.lpt1, X.trf1, -0.02, 8), {}), m);
ring(c.stat, bladeGeo({ s: 4.955, nu: 6, nv: 5, chord: 0.2, stag: 0.14, camber: 0.03, thick: 0.11, rh: fHubT, rt: fTipT, embed: 0.006, gap: -0.008 }), m, 14, 0.5);

/* ====================== ABGAS ====================== */
c = comp({
  id: 'nozzle', name: 'Core nozzle and exhaust cone', cat: 'Low-pressure turbine', ata: '78-11', color: 0x7e7872, ex: [5.3, 0, 0], anchor: [6.0, 0.52, 0], lift: 40,
  text: 'The core nozzle accelerates the hot exhaust one last time; the long centre body shapes the annular cross-section. The exhaust system is made of titanium, is 2.2 m long and comes from Safran Nacelles. Its walls are acoustically treated. A vent tube ends in the tip of the centre body. The core jet gives only a small part of the total thrust; the cold bypass flow makes the rest.',
  facts: [['Abbreviation', 'Exhaust nozzle, centre body'], ['Manufacturer', 'Safran Nacelles'], ['Material', 'Titanium'], ['Length', '2.2 m'], ['Diameter', '1.4 m'], ['Design', 'acoustically treated']],
  parts: ['Core nozzle', 'Exhaust cone', 'Vent tube']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.5 });
c.add(revolve(sample(fNozI, X.trf1, X.noz, 14).concat(sample(fByI, X.trf1, X.noz, 14).reverse()), {}), m);
(function () {
  const o = sample(fPlug, X.trf1, X.plug, 30), i = o.map(p => [p[0] - 0.003, Math.max(0.03, p[1] - 0.012)]).reverse();
  c.add(revolve(o.concat(i), { seg: 72 }), c.ms(0xb4b6b8, { metal: 0.92, rough: 0.3, cut: 0x8d8f92 }));
  c.add(revolve([[7.14, 0.03], [7.36, 0.03], [7.36, 0.043], [7.14, 0.043]], { seg: 24 }), c.ms(0x9aa0a5, { metal: 0.8, rough: 0.4 }));
})();
/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'n1', name: 'Low-pressure shaft (N1)', cat: 'Shafts and bearings', ata: '72-00', color: 0x4c8fd9, spool: 1, ex: [0, 0, 0], anchor: [2.6, 0.077, 0], lift: 20,
  text: 'The long, thin shaft runs through the whole engine and connects the low-pressure turbine with fan and booster. At the front it sits in the fan shaft with a spline. It turns inside the hollow high-pressure shaft without touching it. At 100 % N1 it makes 2,355 revolutions per minute; the fan blade tips then move at about 420 m/s, faster than sound. The shaft between fan and turbine (fan mid shaft) is supplied by IHI from Japan.',
  facts: [['Connects', 'Low-pressure turbine with fan and booster'], ['100 % N1', '2,355 rpm'], ['Maximum speed', '2,510 rpm (106.6 %), GE figure'], ['Fan blade tips', 'about 420 m/s at 100 % N1'], ['Fan mid shaft', 'by IHI'], ['Bearings', 'assumed in the model']],
  parts: ['Fan shaft', 'Low-pressure shaft (fan mid shaft)']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.40, 0.215], [0.50, 0.215], [0.57, 0.18], [0.67, 0.18], [0.90, 0.155], [1.07, 0.14], [1.17, 0.14], [1.30, 0.108], [1.50, 0.10],
  [1.50, 0.08], [1.30, 0.088], [1.17, 0.12], [1.07, 0.12], [0.90, 0.135], [0.67, 0.16], [0.57, 0.16], [0.50, 0.195], [0.40, 0.195]], { seg: 48 }), m);
c.add(revolve([[1.38, 0.077], [4.955, 0.077], [4.965, 0.09], [5.05, 0.09], [5.06, 0.077], [5.06, 0.058], [1.38, 0.058]], { seg: 40 }), c.mr(0x3f7fc6, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'n2', name: 'High-pressure shaft (N2)', cat: 'Shafts and bearings', ata: '72-00', color: 0xe27b3b, spool: 2, ex: [0.75, 0, 0], anchor: [3.15, 0.205, 0], lift: 46,
  text: 'The short, stiff hollow shaft connects the high-pressure turbine with the high-pressure compressor. Together with the combustor they form the core engine, the gas generator. At the front sits the bevel gear of the inlet gearbox, which drives the accessories through the radial shaft and, during the start, turns the spool up in the opposite direction. At 100 % N2 the shaft turns at 9,561 revolutions per minute, about four times as fast as the fan.',
  facts: [['Connects', 'High-pressure turbine with high-pressure compressor'], ['100 % N2', '9,561 rpm'], ['Maximum speed', '11,119 rpm (116.3 %), GE figure'], ['Bearings', 'assumed in the model']],
  parts: ['Front shaft', 'Seal drum', 'Rear shaft']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[1.53, 0.108], [1.53, 0.1335], [1.67, 0.1335], [1.772, 0.198], [1.772, 0.18], [1.68, 0.112], [1.55, 0.108]], { seg: 48 }), m);
c.add(revolve([[2.884, 0.292], [2.915, 0.292], [3.02, 0.205], [3.30, 0.205], [3.443, 0.31], [3.443, 0.285], [3.31, 0.185], [3.01, 0.185], [2.905, 0.274], [2.884, 0.274]], { seg: 48 }), m);
c.add(revolve([[3.586, 0.25], [3.61, 0.25], [3.72, 0.1265], [3.86, 0.1265], [3.86, 0.105], [3.705, 0.105], [3.586, 0.225]], { seg: 48 }), m);

/* Lager: [Welle, s, mittlerer Radius, Art, Grösse] */
const BRG = [[1, 0.62, 0.215, 'B', 0.02], [1, 1.12, 0.175, 'R', 0.02], [2, 1.57, 0.165, 'B', 0.018], [2, 1.63, 0.165, 'R', 0.018], [2, 3.80, 0.158, 'R', 0.018], [1, 4.995, 0.125, 'R', 0.02]];
c = comp({
  id: 'brg', name: 'Main bearings and sumps', cat: 'Shafts and bearings', ata: '72-00 / 79', color: 0xf3c44f, ex: [0, 0, 0], anchor: [0.62, 0.25, 0], lift: 34,
  text: 'Rolling bearings carry the two spools: ball bearings take the axial thrust, roller bearings allow for the thermal growth of the shafts. The bearings sit in sealed sumps. Oil lubricates and cools them, and seal air keeps it in the sumps. The model shows a layout that is usual for large two-spool engines: two bearings on the fan shaft, a ball and a roller bearing at the front of the high-pressure shaft and one roller bearing at the rear of each shaft. The exact bearing layout of the GE9X is assumed here.',
  facts: [['Ball bearings', 'take the axial thrust'], ['Roller bearings', 'allow for thermal growth'], ['Sumps', 'front in the fan hub frame, rear in the turbine frames'], ['Lubrication', 'pressure oil, sealed with seal air'], ['Layout', 'assumed in the model']]
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2);
  BRG.forEach(b => bearing(c, b[0] === 1 ? g1 : g2, b[1], b[2], b[3], b[4], mIn, mOut, mB));
  /* Lagerträger: Konus und Stege zu den Rahmen */
  const mS = c.ms(0x8b959d, { metal: 0.7, rough: 0.45 });
  const parts = [
    [[0.595, 0.25], [0.645, 0.25], [1.14, 0.598], [1.14, 0.62], [1.12, 0.62], [0.64, 0.27], [0.595, 0.27]],
    [[1.095, 0.21], [1.145, 0.21], [1.145, 0.23], [1.20, 0.60], [1.18, 0.604], [1.125, 0.23], [1.095, 0.23]],
    [[1.545, 0.1965], [1.66, 0.1965], [1.66, 0.212], [1.545, 0.212]],
    [[1.585, 0.212], [1.605, 0.212], [1.60, 0.262], [1.58, 0.275]],
    [[3.77, 0.1895], [3.83, 0.1895], [3.83, 0.21], [3.812, 0.21], [3.83, 0.52], [3.81, 0.503], [3.79, 0.21], [3.77, 0.21]],
    [[4.965, 0.16], [5.025, 0.16], [5.025, 0.182], [5.008, 0.182], [5.045, 0.735], [5.025, 0.735], [4.985, 0.182], [4.965, 0.182]]
  ];
  c.add(merge(parts.map(p => revolve(p, { seg: 64 }))), mS);
})();
/* ====================== GONDEL ====================== */
c = comp({
  id: 'inlet', name: 'Air intake', cat: 'Nacelle', ata: '71-60', color: 0xcdd4da, ex: [-3.1, 0, 0], anchor: [-0.85, fNaO(-0.85), 0], lift: 34,
  text: 'The intake leads the air evenly and with little loss to the fan. The lip is rounded so that the flow stays attached in crosswind and at high angles of attack. In flight hot air from the compressor keeps it free of ice; the routing of the duct is assumed in the model. The inner wall carries sound-absorbing honeycomb panels. Boeing designed the nacelle itself. At take-off thrust the suction is so strong that a hazard area with a radius of 14.3 m applies in front of the intake.',
  facts: [['Abbreviation', 'Inlet cowl'], ['Nacelle design', 'Boeing'], ['Anti-ice', 'hot bleed air in the lip'], ['Inner wall', 'Acoustic panels'], ['Hazard area at take-off thrust', '14.3 m in front of the intake']],
  parts: ['Intake lip', 'Enteisungs-Ringkanal', 'Acoustic panels', 'Outer skin']
});
const INL = { sL: -1.18 };                      // hinteres Ende der Einlauflippe (Schott)
(function () {
  const sL = INL.sL, n = 18, lipS = i => X.lip + (sL - X.lip) * Math.pow(i / n, 2);
  /* Lippe mit Ringkanal: zur Nase hin dichter abgetastet, damit sie rund wird */
  const a = [], b = [];
  for (let i = n; i >= 0; i--) a.push([lipS(i), fByO(lipS(i))]);
  for (let i = 1; i <= n; i++) b.push([lipS(i), fNaO(lipS(i))]);
  const ci = sample(s => fByO(s) + 0.018, X.lip + 0.03, sL - 0.012, 10).reverse(), co = sample(s => fNaO(s) - 0.016, X.lip + 0.03, sL - 0.012, 10);
  c.add(merge([revolve(a.concat(b), { crease: 50 }), revolve(ci.concat(co), { inv: true, crease: 50 })]), c.ms(0xcfd6dc, { metal: 0.95, rough: 0.22 }));
  /* Fass mit Hohlraum */
  const ib = sample(fByO, sL, X.fcA, 14), ob = sample(fNaO, sL, X.fcA, 14).reverse();
  const hi = sample(s => fByO(s) + 0.05, sL + 0.014, X.fcA - 0.02, 12), ho = sample(s => fNaO(s) - 0.016, sL + 0.014, X.fcA - 0.02, 12).reverse();
  c.add(merge([revolve(ib.concat(ob), {}), revolve(hi.concat(ho), { inv: true })]), c.ms(c.color, { metal: 0.15, rough: 0.42 }));
  c.add(revolve(shellPts(s => fByO(s) - 0.0025, sL + 0.03, X.fcA - 0.03, 0.006, 12), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 }));
})();

c = comp({
  id: 'fancowl', name: 'Fan cowl', cat: 'Nacelle', ata: '71-13', color: 0xc8cfd6, ex: [-1.8, 4.6, 0], anchor: [0.8, fNaO(0.8), 0], lift: 56,
  text: 'Two cowl doors enclose the fan case. They are hinged at the top, latched at the bottom and can be opened upwards for maintenance. Underneath, in the model, are the engine control unit and the oil tank. At its widest point the nacelle measures 4.67 m, about 90 cm wider than the fuselage of a Boeing 737.',
  facts: [['Abbreviation', 'Fan cowl doors'], ['Largest nacelle diameter', '4.67 m (184 in)'], ['For comparison', 'Boeing 737 fuselage: 3.76 m, GE90 nacelle: 4.22 m'], ['Access', 'Units on the fan case']]
});
m = c.ms(c.color, { metal: 0.15, rough: 0.42 });
c.add(revolve(shellPts(fNaO, X.fcA + 0.002, X.ogv1 - 0.002, -0.03, 22), {}), m);

/* hohle Trennwand im Nebenstromkanal (Bifurkation) bei einer Uhrposition. Grundriss: Nase bei s0, volle Halbbreite hw von n bis s1, Hinterkante bei s2.
   Unten und oben folgt sie den Kanalwänden rb(s) und rt(s) */
function bifurcation(hw, hour, o) {
  const t = 0.014;
  const outline = (w, s0, s2) => {
    const up = [];
    for (let i = 0; i <= 10; i++) { const a = PI / 2 * i / 10; up.push([o.n - (o.n - s0) * Math.cos(a), w * Math.pow(Math.sin(a), 0.75)]); }
    const nm = Math.max(2, Math.round((o.s1 - o.n) / 0.16)), nt = Math.max(2, Math.round((o.s2 - o.s1) / 0.14));
    for (let i = 1; i <= nm; i++) up.push([lerp(o.n, o.s1, i / nm), lerp(w, w * 0.8, i / nm)]);
    for (let i = 1; i <= nt; i++) up.push([lerp(o.s1, s2, i / nt), lerp(w * 0.8, 0, i / nt)]);
    return up.concat(up.slice(1, -1).reverse().map(p => [p[0], -p[1]]));          // Umlauf: Nase, +z-Seite, Hinterkante, -z-Seite
  };
  const A = outline(hw, o.s0, o.s2), B = outline(hw - t, o.s0 + t, o.s2 - 3 * t), N = A.length, pos = [], idx = [];
  const add = (L, top) => L.map(p => { pos.push(p[0], top ? o.rt(p[0]) : o.rb(p[0]), p[1]); return pos.length / 3 - 1; });
  const Ab = add(A, 0), At = add(A, 1), Bb = add(B, 0), Bt = add(B, 1);                // Wände
  const cAt = add(A, 1), cBt = add(B, 1), cAb = add(A, 0), cBb = add(B, 0);            // eigene Punkte für die Ränder oben und unten
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    idx.push(Ab[i], Ab[j], At[j], Ab[i], At[j], At[i]);
    idx.push(Bb[i], Bt[j], Bb[j], Bb[i], Bt[i], Bt[j]);
    idx.push(cAt[i], cAt[j], cBt[j], cAt[i], cBt[j], cBt[i]);
    idx.push(cAb[i], cBb[j], cAb[j], cAb[i], cBb[i], cBb[j]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  g.rotateX(-hour * H2R);
  return g;
}
/* gewölbte Klappe entlang r(s) von s0 bis s1: Dicke t nach innen, halbe Winkelbreite hw(u) mit u = 0 (vorn) bis 1 (hinten) */
function panelGeo(fn, s0, s1, t, hw, ns, na) {
  const pos = [], idx = [];
  const grid = dr => { const G = []; for (let i = 0; i <= ns; i++) { const u = i / ns, s = s0 + (s1 - s0) * u, h = hw(u), r = fn(s) + dr, row = []; for (let j = 0; j <= na; j++) { const a = -h + 2 * h * j / na; pos.push(s, r * Math.cos(a), -r * Math.sin(a)); row.push(pos.length / 3 - 1); } G.push(row); } return G; };
  const quad = (a, b, c2, d) => { idx.push(a, b, c2, a, c2, d); };
  const A = grid(0), B = grid(-t);
  for (let i = 0; i < ns; i++) for (let j = 0; j < na; j++) { quad(A[i][j], A[i + 1][j], A[i + 1][j + 1], A[i][j + 1]); quad(B[i][j], B[i][j + 1], B[i + 1][j + 1], B[i + 1][j]); }
  for (let j = 0; j < na; j++) { quad(A[0][j], A[0][j + 1], B[0][j + 1], B[0][j]); quad(A[ns][j + 1], A[ns][j], B[ns][j], B[ns][j + 1]); }
  for (let i = 0; i < ns; i++) { quad(A[i][0], B[i][0], B[i + 1][0], A[i + 1][0]); quad(A[i][na], A[i + 1][na], B[i + 1][na], B[i][na]); }
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g = g.toNonIndexed(); g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  return g;
}

/* ---------- Schubumkehrer ---------- */
const TR = { doors: [], links: [], rods: [], sleeve: null, D: 0.95, sH: 1.95, a: 0.42, len: 0.52, F: [2.517, 0], L: 0, rH: 0, phMax: 1.3, sRod: 2.40, cas: [1.955, 2.885] };
const BIF = { s0: 1.80, s1: 3.6, s2: 4.06, rb: s => fByI(s) - 0.008, rt: s => fByO(s) + 0.008 };
c = comp({
  id: 'reverser', name: 'Thrust reverser', cat: 'Nacelle', ata: '78-30', color: 0xc2cad2, ex: [-0.5, 4.6, 0], anchor: [2.9, fNaO(2.9), 0], lift: 34,
  text: 'The rear nacelle consists of two halves that open like doors. They form the outer wall of the bypass duct and the bypass nozzle. On landing the translating sleeve moves aft and uncovers the cascades. At the same time blocker doors swing into the duct and turn the cold fan stream outwards and forwards; in the model drag links pull them. Only the bypass flow is reversed; the core jet stays as it is. The thrust reverser is built in Middle River near Baltimore, and Woodward supplies the actuation. The nozzle edge is smooth: the chevron edge planned at first was dropped.',
  facts: [['Type', 'Cascade thrust reverser with translating sleeve'], ['Manufacturer', 'Middle River Aerostructure Systems'], ['Actuation', 'Woodward'], ['Acts on', 'the bypass flow only'], ['Nozzle edge', 'smooth, no chevrons'], ['Number of doors and actuators', 'assumed in the model']],
  parts: ['Translating sleeve', 'Cascades', 'Blocker doors', 'Drag links', 'Actuators', 'Lower bifurcation']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.15, rough: 0.42 }), mK = c.ms(0x9aa6b1, { metal: 0.7, rough: 0.4 }), mD = c.ms(0x7f8b95, { metal: 0.4, rough: 0.55 });
  const mRod = c.ms(0xd7dde2, { metal: 0.9, rough: 0.25 });
  /* fester Vorderrahmen (Torque Box) */
  const s0 = X.ogv1, sT = 1.87;
  c.add(revolve([[s0, fByO(s0)], [sT, fByO(sT)], [sT, fByO(sT) + 0.03], [s0 + 0.04, fByO(s0) + 0.03], [s0 + 0.04, fNaO(sT) - 0.05], [sT, fNaO(sT) - 0.05], [sT, fNaO(sT) - 0.012], [s0, fNaO(s0) - 0.012]], {}), mK);
  c.add(revolve(shellPts(fNaO, s0, sT, -0.012, 3), {}), mS);
  /* Kaskadengitter */
  const cas = [], r0 = 1.815, r1 = 1.885;
  for (let i = 0; i < 15; i++) { const s = TR.cas[0] + i * 0.062; cas.push(revolve([[s, r0], [s + 0.008, r0], [s - 0.022, r1], [s - 0.03, r1]], { seg: 72 })); }
  cas.push(revolve([[TR.cas[1] - 0.025, r0 - 0.01], [TR.cas[1], r0 - 0.01], [TR.cas[1], r1 + 0.01], [TR.cas[1] - 0.025, r1 + 0.01]], { seg: 72 }));
  c.add(merge(cas), mK);
  ring(c.stat, boxAt(0.97, 0.078, 0.02, 2.385, (r0 + r1) / 2, 0), mK, 24, 0.5);
  /* Schiebehülse */
  const sl = new T.Group(); c.stat.add(sl); TR.sleeve = sl;
  const sA = 1.885, sB = 1.91, sE = X.fnz;
  const O = sample(fNaO, sA, sE, 30), I = sample(fByO, sB, sE, 24).reverse();
  const c1 = sample(s => fByO(s) + 0.02, sB, 2.95, 12), c2 = sample(s => fNaO(s) - 0.022, sA, 2.95, 14).reverse();
  const q1 = sample(s => fByO(s) + 0.02, 3.0, 3.96, 10), q2 = sample(s => fNaO(s) - 0.02, 3.0, 3.96, 10).reverse();
  sl.add(new T.Mesh(merge([revolve(O.concat(I, c1, c2), {}), revolve(q1.concat(q2), { inv: true })]), mS));
  sl.add(new T.Mesh(revolve(shellPts(s => fByO(s) - 0.0025, 2.55, 4.0, 0.006, 12), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 })));
  /* Sperrklappen mit Lenkern: nach hinten schmaler, damit sie sich ausgeschwenkt nicht berühren */
  TR.rH = fByO(TR.sH) - 0.008;
  const A0 = [TR.sH + TR.a, TR.rH]; TR.F[1] = fByI(TR.F[0]); TR.L = Math.hypot(A0[0] - TR.F[0], A0[1] - TR.F[1]);
  const dg = panelGeo(s => fByO(s) - 0.002, TR.sH, TR.sH + TR.len, 0.016, u => lerp(12.6, 9.2, u) * PI / 180, 6, 8); dg.translate(-TR.sH, -TR.rH, 0);
  const lg = new T.CylinderGeometry(0.013, 0.013, 1, 8); lg.translate(0, 0.5, 0);
  for (let k = 0; k < 12; k++) {
    const th = (k < 6 ? 1 : -1) * (20 + 28.4 * (k % 6)) * PI / 180, grp = new T.Group(); grp.rotation.x = -th; c.stat.add(grp);
    const piv = new T.Group(); piv.position.set(TR.sH, TR.rH, 0); grp.add(piv); piv.add(new T.Mesh(dg, mD));
    const lk = new T.Mesh(lg, mRod); grp.add(lk);
    TR.doors.push(piv); TR.links.push(lk);
  }
  /* Stellzylinder: Gehäuse fest, Kolbenstange fährt mit der Hülse */
  const body = [], rg = new T.CylinderGeometry(0.018, 0.018, 1, 8); rg.rotateZ(-PI / 2); rg.translate(0.5, 0, 0);
  [1, 3, 5, 7, 9, 11].forEach(h => {
    body.push(cylAt(0.036, 0.6, TR.sRod - 0.3, 2.0, h));
    const rod = new T.Mesh(rg, mRod), gq = new T.Group(); gq.rotation.x = -h * H2R; rod.position.set(TR.sRod, 2.0, 0); gq.add(rod); c.stat.add(gq); TR.rods.push(rod);
  });
  c.add(merge(body), mK);
  /* untere Trennwand (Bifurkation) */
  c.add(bifurcation(0.09, 6, Object.assign({ n: 2.5 }, BIF)), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
})();
/* Stellung des Schubumkehrers: k = 0 (verstaut) .. 1 (ausgefahren) */
function setReverser(k) {
  const d = TR.D * k; TR.sleeve.position.x = d;
  /* Klappenwinkel aus der Lenkerlänge (Bisektion) */
  let lo = 0, hi = TR.phMax;
  const err = ph => Math.hypot(TR.sH + d + TR.a * Math.cos(ph) - TR.F[0], TR.rH - TR.a * Math.sin(ph) - TR.F[1]) - TR.L;
  if (d < 1e-4) hi = 0; else for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (err(mid) > 0) lo = mid; else hi = mid; }
  const ph = hi, ax = TR.sH + d + TR.a * Math.cos(ph), ay = TR.rH - TR.a * Math.sin(ph);
  TR.doors.forEach(p => { p.position.x = TR.sH + d; p.rotation.z = -ph; });
  TR.links.forEach(l => { l.position.set(TR.F[0], TR.F[1], 0); l.scale.y = Math.hypot(ax - TR.F[0], ay - TR.F[1]); l.rotation.z = Math.atan2(ay - TR.F[1], ax - TR.F[0]) - PI / 2; });
  TR.rods.forEach(r => { r.scale.x = 0.06 + d; });
}

c = comp({
  id: 'corecowl', name: 'Core cowl', cat: 'Nacelle', ata: '78-30 / 71-13', color: 0xb6c0c9, ex: [3.1, 4.6, 0], anchor: [4.6, 1.14, 0], lift: 84,
  text: 'The core cowl wraps the core engine and forms the inner wall of the bypass duct. It belongs to the two opening halves of the rear nacelle. The space between it and the cases is the core zone. In the model the accessory gearbox with its units, pipes, valves and the ignition system are there. About ten of every eleven parts of the air flow past it on the outside, through the bypass duct.',
  facts: [['Abbreviation', 'Core cowl'], ['Share of air outside', 'about 10 of 11 parts'], ['Underneath', 'Core zone with accessories and pipes'], ['Position of the units', 'assumed in the model']]
});
c.add(revolve(shellPts(fByI, X.ogv1, X.trf1 + 0.015, -0.02, 50), {}), c.ms(c.color, { metal: 0.3, rough: 0.45 }));

setReverser(0);
/* ====================== FLANSCHVERSCHRAUBUNGEN UND KLEINTEILE ====================== */
(function () {
  const B = (id, s, r, n, o) => bolts(byId[id], s, r, n, o);
  B('fancase', X.fcA + 0.01, fByO(X.fcA + 0.01) + 0.045 + 0.027, 72, { size: 0.011, len: 0.07 });           // zum Einlauf
  B('fancase', X.fcB, fByO(X.fcB) + 0.072, 96, { size: 0.0085, len: 0.072 });                             // Fan-Gehäuse an Fan-Rahmen
  B('ogv', X.ogv1 - 0.01, fByO(X.ogv1 - 0.01) + 0.05 + 0.027, 96, { size: 0.0085, len: 0.046 });
  B('hpc', 1.731, fTipF(1.731) + 0.018 + 0.019, 48, { size: 0.006, len: 0.042 });
  B('hpc', 2.90, 0.405, 60, { size: 0.006, len: 0.066 });                                                 // Verdichter an Brennkammergehäuse
  B('comb', 3.38, 0.5025, 60, { size: 0.0058, len: 0.062 });                                              // Brennkammer an Hochdruckturbine
  B('hpt', 3.64, 0.537, 60, { size: 0.006, len: 0.062 });
  B('tcf', 4.02, 0.825, 96, { size: 0.0062, len: 0.062 });
  B('lpt', 4.82, 1.031, 120, { size: 0.0065, len: 0.062 });
  B('trf', 5.079, fTipT(5.079) + 0.022 + 0.0105, 96, { size: 0.0052, len: 0.042 });
  /* Verschlüsse der Fan-Verkleidung an der Unterseite */
  const fc = byId.fancowl;
  fc.add(merge([0.0, 0.5, 1.0, 1.5].map(s => boxAt(0.14, 0.02, 0.085, s, fNaO(s) + 0.002, 6))), fc.ms(0x6f7a84, { metal: 0.6, rough: 0.4 }));
})();
/* ====================== ANBAUGERÄTE UND SYSTEME ======================
   Lage der Geräte und Verlauf der Leitungen sind angenommen: Geräteträger unter dem Kerntriebwerk, Regelrechner und Öltank am Fan-Gehäuse,
   Leitungen zwischen Fan-Gehäuse und Kern durch die dicke Strebe auf 6 Uhr, Leitungen zum Flugzeug durch die obere Trennwand */
const AGB = { s0: 2.36, s1: 2.62, r0: 0.60, r1: 0.84, rm: 0.72, h0: 4.2, h1: 7.8 };
const STRUT = { s: 1.47, sw: 0.15 };
/* Achslage in der gepfeilten Versorgungsstrebe beim Radius r, d = Versatz in Sehnenrichtung */
const sStrut = (r, d) => STRUT.s + STRUT.sw * clamp((r - fByI(1.5)) / (fByO(1.6) - fByI(1.5)), 0, 1.1) + (d || 0);
const strutRun = (d, h, up) => { const q = [1.2, 1.5, 1.8].map(r => [sStrut(r, d), r, h]); return up ? q : q.reverse(); };
(function () {
  const o = byId.ogv, h = byId.fanhub;
  ringAt(o.stat, bladeGeo({ s: STRUT.s, nu: 8, nv: 6, chord: 0.44, stag: 0, camber: 0, thick: 0.34, rh: fByI, rt: fByO, embed: 0.01, gap: -0.01, sweep: v => STRUT.sw * v }), o.mats[0], [0, 6]);
  ringAt(h.stat, bladeGeo({ s: 1.49, nu: 8, nv: 5, chord: 0.32, stag: 0, camber: 0, thick: 0.34, rh: fHubF, rt: fTipF, embed: 0.006, gap: -0.006 }), h.mats[0], [6]);
})();

c = comp({
  id: 'agb', name: 'Accessory gearbox and drive', cat: 'Accessories and systems', ata: '72-60', color: 0x7f8b97, ex: [1.5, -4.8, 0], anchor: [2.49, 0.84, 6.9], lift: 30, label: false,
  text: 'At the front of the high-pressure shaft sits a bevel gearbox (inlet gearbox). From there the radial shaft runs outwards through a strut to the transfer gearbox. Both gearboxes sit in the middle of the fan hub frame. Another shaft drives the accessory gearbox. Its maker Avio Aero calls it the largest and at the same time most compact accessory gearbox the company has ever built: ten drive pads serve nine accessories, where the GE90 has eleven pads for eight. As usual it drives generators, hydraulic pumps, fuel and oil pumps. During the start the power flows the other way: the air starter turns the high-pressure spool up through the same chain of shafts. In the model the gearbox hangs below the core engine; its position and the units on it are assumed.',
  facts: [['Manufacturer', 'Avio Aero, Rivalta di Torino'], ['Drive pads', '10'], ['Accessories', '9'], ['Drive', 'High-pressure shaft (N2)'], ['Inlet and transfer gearbox', 'in the middle of the fan hub frame'], ['Position of the gearbox', 'assumed in the model']],
  parts: ['Inlet gearbox (IGB)', 'Radial shaft', 'Transfer gearbox (TGB)', 'Drive shaft', 'Accessory gearbox (AGB)', 'Generators', 'Hydraulic pumps']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 }), A = AGB;
  c.add(revolve([[A.s0 + 0.02, A.r0], [A.s1 - 0.02, A.r0], [A.s1, A.r0 + 0.02], [A.s1, A.r1 - 0.02], [A.s1 - 0.02, A.r1], [A.s0 + 0.02, A.r1], [A.s0, A.r1 - 0.02], [A.s0, A.r0 + 0.02]], { a0: A.h0 * H2R, a1: A.h1 * H2R, seg: 22 }), mG);
  /* Transfer Gearbox im Fan Hub Frame, Halter des Geräteträgers am Verdichtergehäuse */
  const fix = [boxAt(0.2, 0.2, 0.22, 1.50, A.rm, 6), cylAt(0.06, 0.03, 1.50, A.rm - 0.115, 6, { ax: 'r' }), cylAt(0.045, 0.06, 1.63, A.rm, 6)];
  [4.5, 6, 7.5].forEach(h => fix.push(pipeGeo([P3(2.49, A.r0 + 0.005, h), P3(2.49, fTipF(2.49) + 0.018, h)], 0.012, { seg: 2 })));
  c.add(merge(fix), mG);
  /* Radialwelle und Antriebswelle zum Geräteträger, Ritzel und Kegelrad des Inlet Gearbox */
  c.add(merge([pipeGeo([P3(1.505, 0.19, 6), P3(1.50, A.rm - 0.13, 6)], 0.018, { seg: 2 }), pipeGeo([P3(1.66, A.rm, 6), P3(A.s0, A.rm, 6)], 0.022, { seg: 2 }),
    cylAt(0.034, 0.05, 1.505, 0.19, 6, { ax: 'r', r2: 0.02, seg: 12 })]), mSh);
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[1.48, 0.137], [1.53, 0.137], [1.53, 0.165], [1.48, 0.182]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  /* Stromerzeuger vorn und hinten, Hydraulikpumpen, Generator der Regelung */
  const gen = [[-0.42, 0.06], [-0.41, 0.095], [-0.37, 0.105], [-0.15, 0.105], [-0.14, 0.115], [-0.115, 0.115], [-0.105, 0.095], [-0.05, 0.095], [-0.044, 0.118], [-0.014, 0.118], [-0.007, 0.085], [0, 0.085]];
  const hyd = [[-0.30, 0.03], [-0.29, 0.055], [-0.25, 0.062], [-0.20, 0.062], [-0.19, 0.078], [-0.05, 0.078], [-0.044, 0.095], [-0.014, 0.095], [-0.007, 0.065], [0, 0.065]];
  const aft = p => p.map(q => [-q[0], q[1]]).reverse();
  c.add(merge([latheAt(gen, A.s0, A.rm, 4.6), latheAt(aft(gen), A.s1, A.rm, 7.3)]), c.ms(0x5d7fa8, { metal: 0.6, rough: 0.4 }));
  c.add(merge([latheAt(hyd, A.s0, A.rm, 5.3), latheAt(aft(hyd), A.s1, A.rm, 4.6)]), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(latheAt([[-0.13, 0.03], [-0.12, 0.06], [-0.03, 0.06], [-0.024, 0.075], [-0.008, 0.075], [-0.004, 0.05], [0, 0.05]], A.s0, A.rm, 6.65), c.ms(0x6f7c88, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'start', name: 'Start system', cat: 'Accessories and systems', ata: '80', color: 0xf08a3c, ex: [1.5, -4.8, 0], anchor: [2.2, 0.84, 7.35], lift: 30, label: false,
  text: 'Compressed air from the APU, the other engine or a ground cart flows through the pylon to the starter air valve and on into the air starter. Its turbine turns the high-pressure spool up through the accessory gearbox and the radial shaft until combustion accelerates the engine by itself. Then the valve closes and the starter disengages. Honeywell supplies the air starter and the starter valve. The sequence in the model follows the usual pattern; the switching points are approximate.',
  facts: [['Air starter', 'Air turbine starter by Honeywell'], ['Starter valve', 'Starter air valve by Honeywell'], ['Air sources', 'APU, other engine, ground cart'], ['Switching points in the model', 'approximate'], ['Position', 'assumed in the model']],
  parts: ['Air starter', 'Starter valve', 'Starter air duct']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 }), A = AGB, hS = 7.35;
  c.add(latheAt([[-0.40, 0.07], [-0.39, 0.095], [-0.32, 0.105], [-0.27, 0.105], [-0.255, 0.12], [-0.10, 0.12], [-0.085, 0.095], [-0.05, 0.095], [-0.044, 0.13], [-0.014, 0.13], [-0.007, 0.09], [0, 0.09]], A.s0, A.rm, hS), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[2.2, 1.09, 11.75], [2.16, 1.08, 11.3]].concat(arc(2.12, 1.07, 10.8, 8.5, 8), [[2.09, 1.0, 8.0], [2.02, 0.87, 7.6], [1.955, 0.77, 7.4], [1.95, A.rm + 0.01, hS]]);
  c.add(pipeGeo(path, 0.055, { rs: 10 }), mD);
  c.add(valveOn(path, 0.62, 0.055, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
  c.dep = [{ o: c.add(pipeGeo([[2.2, 1.09, 11.75], [2.21, 1.3, 11.85], [2.24, 1.52, 11.92], [2.3, 1.72, 11.96]], 0.055, { rs: 10 }), mD), host: 'pylon' }];   // Stück in der oberen Trennwand
})();

c = comp({
  id: 'eec', name: 'Engine control (FADEC)', cat: 'Accessories and systems', ata: '73-20', color: 0x45525f, ex: [1.5, -4.8, 0], anchor: [0.92, 1.92, 1.5], lift: 34, label: false,
  text: 'The full authority digital engine control (FADEC) has two separate channels that monitor each other. It controls fuel flow, variable stator vanes, bleed valves, turbine cooling air, start and thrust reverse. It is developed by FADEC Alliance, a joint venture of GE Aerospace and FADEC International, which is owned by Safran and BAE Systems. In the model the computer sits on the fan case, where it is cool and vibration is low. Its position is assumed.',
  facts: [['Type', 'Two-channel FADEC'], ['Manufacturer', 'FADEC Alliance'], ['Controls', 'fuel, vanes, valves, cooling air, start, reverser'], ['Position', 'assumed in the model']],
  parts: ['Control unit', 'Connectors channel A and B', 'Harnesses']
});
const EEC = { s: 0.92, h: 1.5, r: fByO(0.92) + 0.045 + 0.03 + 0.065 };
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), mC = c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 });
  const sE = EEC.s, rE = EEC.r, hE = EEC.h, b = [], k = [];
  b.push(boxAt(0.52, 0.13, 0.46, sE, rE, hE));
  for (let i = -4; i <= 4; i++) b.push(boxAt(0.46, 0.02, 0.02, sE, rE + 0.075, hE + i * 0.026));                                  // Kühlrippen
  [-0.2, 0.2].forEach(d => [-0.07, 0.07].forEach(hd => b.push(boxAt(0.06, 0.04, 0.06, sE + d, rE - 0.085, hE + hd))));             // Halter mit Schwingungsdämpfern
  [-1, 1].forEach(sd => { for (let i = 0; i < 3; i++) k.push(cylAt(0.028, 0.05, sE - 0.285, rE, hE + sd * (0.03 + 0.034 * i))); });  // Stecker Kanal A und B
  c.add(merge(b), mB); c.add(merge(k), mC);
  /* Kabelbäume: am Fan-Gehäuse entlang zur Strebe auf 12 Uhr und um das Gehäuse herum */
  c.add(merge([
    pipeGeo([[sE - 0.31, rE, hE - 0.09], [sE - 0.38, rE - 0.03, hE - 0.3]].concat(arc(sE - 0.42, rE - 0.05, 1.0, 0.25, 4), [[0.75, rE - 0.05, 0.1], [1.3, 1.81, 0.05], [1.6, 1.81, 0.04]]), 0.014, { rs: 6 }),
    pipeGeo([[sE - 0.31, rE, hE + 0.09], [sE - 0.40, rE - 0.03, hE + 0.3]].concat(arc(sE - 0.46, rE - 0.05, 2.0, 4.7, 8)), 0.012, { rs: 6 })
  ]), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Oil system', cat: 'Accessories and systems', ata: '79', color: 0xe3b53a, ex: [1.5, -4.8, 0], anchor: [0.92, 1.985, 7.9], lift: 30, label: false,
  text: 'The pressure pump delivers oil from the tank to the bearings in the sumps and to the gearboxes; scavenge pumps suck it out again. The hot return oil gives its heat to the fuel and warms it up. One of the GE9X heat exchangers is additively manufactured, printed in one piece. Avio Aero supplies the oil tank. In the model the tank sits on the fan case and the pump unit on the accessory gearbox; the pipes run through the lower strut of the fan frame. Positions and routing are assumed.',
  facts: [['Oil tank', 'by Avio Aero'], ['Heat exchanger', 'additively manufactured'], ['Tasks', 'lubricate and cool bearings and gearboxes'], ['Heat rejection', 'to the fuel'], ['Position of the parts', 'assumed in the model']],
  parts: ['Oil tank', 'Pump unit', 'Fuel-oil heat exchanger', 'Oil pipes']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 }), A = AGB, rc = s => LPT.rc(s) + 0.064;
  /* Satteltank, dem Fan-Gehäuse nachgeformt, mit zwei Spannbändern */
  c.add(revolve([[0.76, 1.80], [1.08, 1.80], [1.13, 1.84], [1.13, 1.94], [1.08, 1.985], [0.76, 1.985], [0.71, 1.94], [0.71, 1.84]], { a0: 7.45 * H2R, a1: 8.35 * H2R, seg: 14 }), mT);
  c.add(merge([
    latheAt([[0, 0.035], [0.02, 0.035], [0.024, 0.05], [0.05, 0.05], [0.054, 0.02]], 0.92, 1.983, 7.9, { ax: 'r', seg: 14 }),                                                             // Einfüllstutzen
    revolve([[0.80, 1.796], [0.83, 1.796], [0.83, 1.991], [0.80, 1.991]], { a0: 7.42 * H2R, a1: 8.38 * H2R, seg: 14 }), revolve([[1.01, 1.796], [1.04, 1.796], [1.04, 1.991], [1.01, 1.991]], { a0: 7.42 * H2R, a1: 8.38 * H2R, seg: 14 }),   // Spannbänder
    latheAt([[0, 0.07], [0.006, 0.095], [0.03, 0.095], [0.036, 0.082], [0.20, 0.082], [0.21, 0.09], [0.24, 0.09], [0.25, 0.06], [0.26, 0.03]], A.s1, A.rm, 5.3),                           // Pumpeneinheit
    latheAt([[-0.15, 0.03], [-0.142, 0.07], [-0.12, 0.085], [-0.09, 0.085], [-0.086, 0.093], [-0.074, 0.093], [-0.07, 0.085], [0.07, 0.085], [0.074, 0.093], [0.086, 0.093], [0.09, 0.085], [0.12, 0.085], [0.142, 0.07], [0.15, 0.03]], 3.08, 0.80, 5.3)   // Wärmetauscher
  ]), c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 }));
  const P = [];
  P.push(pipeGeo([[1.13, 1.87, 7.7], [1.25, 1.84, 7.5], [1.42, 1.83, 7.0], [1.52, 1.83, 6.4]].concat(strutRun(-0.11, 6.02), [[1.37, 1.0, 6.02], [1.45, 0.94, 5.95], [1.68, 0.93, 5.8], [2.1, 0.93, 5.6], [2.5, 0.93, 5.45], [2.75, 0.9, 5.38], [2.82, 0.81, 5.33]]), 0.02));   // Tank -> Pumpe
  P.push(pipeGeo([[3.2, 0.9, 5.5], [3.12, 1.02, 5.8], [2.85, 1.08, 6.15], [2.3, 1.06, 6.3], [1.75, 1.0, 6.2], [1.5, 0.98, 6.1], [1.43, 1.02, 6.0]].concat(strutRun(0.06, 5.98, true), [[1.71, 1.86, 6.3], [1.6, 1.87, 7.0], [1.3, 1.88, 7.7], [1.13, 1.9, 8.05]]), 0.02));   // Wärmetauscher -> Tank
  P.push(pipeGeo([[2.75, 0.82, 5.1], [2.6, 0.9, 4.95], [2.2, 0.92, 4.9], [1.72, 0.9, 5.0], [1.55, 0.8, 5.25], [1.5, 0.62, 5.5], [1.5, 0.585, 5.5]], 0.013));                               // vordere Lagerkammer
  P.push(pipeGeo([[2.86, 0.8, 5.0], [2.95, 0.86, 4.8], [3.3, 0.8, 4.6], [3.6, 0.7, 4.6], [3.8, 0.665, 4.6]], 0.013));                                                                    // Lager im Turbinenzwischengehäuse
  P.push(pipeGeo([[2.84, 0.8, 5.55], [2.95, 0.9, 5.65], [3.3, 0.9, 5.7], [3.9, 0.89, 5.7], [4.1, rc(4.1), 5.7], [4.3, rc(4.3), 5.7], [4.5, rc(4.5), 5.7], [4.7, rc(4.7), 5.7], [4.86, 1.045, 5.7], [4.93, 1.032, 5.7]], 0.013));   // Lager im hinteren Turbinengehäuse
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Fuel system', cat: 'Accessories and systems', ata: '73', color: 0xd13a3a, ex: [1.5, -4.8, 0], anchor: [2.77, 0.94, 6.2], lift: 30, label: false,
  text: 'The fuel pump on the accessory gearbox pressurises the fuel. On the way it takes heat from the oil, is filtered and metered in the fuel metering unit. Manifolds on the combustor case distribute it to the 28 nozzles. Their tips are additively manufactured: printed in one piece, they contain fine passages that could hardly be made any other way. On engines of this kind, fuel under pressure also serves as hydraulic fluid for actuators such as the variable stator vanes. Positions of the units and routing of the pipes are assumed in the model.',
  facts: [['Nozzles', '28'], ['Nozzle tips', 'additively manufactured'], ['Combustion', 'TAPS III, lean premixing'], ['Supply', 'from the aircraft through the pylon'], ['Position and routing', 'assumed in the model']],
  parts: ['Fuel pump', 'Fuel metering unit', 'Flow meter', 'Manifolds', 'Lines to the nozzles']
});
const FUELR = [[2.968, 0.638], [2.996, 0.652]];      // Ringleitungen [s, r]
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 }), A = AGB;
  c.add(merge([
    latheAt([[0, 0.08], [0.006, 0.11], [0.03, 0.11], [0.036, 0.092], [0.16, 0.092], [0.17, 0.105], [0.26, 0.105], [0.275, 0.08], [0.285, 0.05]], A.s1, A.rm, 6.2),                         // Pumpe
    boxAt(0.2, 0.11, 0.2, 2.77, 0.885, 6.2),                                                                                                                                            // Zumesseinheit
    latheAt([[-0.09, 0.022], [-0.082, 0.048], [-0.05, 0.048], [-0.046, 0.038], [0.046, 0.038], [0.05, 0.048], [0.082, 0.048], [0.09, 0.022]], 3.07, 0.78, 7.0)                             // Durchflussmesser
  ]), mU);
  const P = [];
  P.push(pipeGeo([[2.60, 1.10, 0.25]].concat(arc(2.78, 1.09, 0.6, 4.9, 8), [[2.85, 1.0, 5.4], [2.93, 0.95, 5.9], [2.96, 0.86, 6.15], [2.93, 0.76, 6.2], [2.905, 0.73, 6.2]]), 0.026));     // vom Pylon zur Pumpe
  P.push(pipeGeo([[2.87, 0.9, 6.3], [2.93, 0.9, 6.55], [2.96, 0.84, 6.85], [2.98, 0.78, 7.0]], 0.02));                                                                                     // dosierter Kraftstoff
  P.push(pipeGeo([[3.16, 0.78, 7.0], [3.2, 0.76, 7.15], [3.15, 0.72, 7.3], [3.03, 0.685, 7.35], [FUELR[1][0], FUELR[1][1], 7.35]], 0.02));
  P.push(pipeGeo([[FUELR[1][0], FUELR[1][1], 7.35], [FUELR[0][0], FUELR[0][1], 7.42]], 0.014, { seg: 2 }));
  FUELR.forEach(q => P.push(torusAt(q[1], 0.011, q[0], { seg: 72, rs: 6 })));
  c.add(merge(P), mP);
  const rN = fCombO(COMB.sN) + 0.016 + 0.03;
  ring(c.stat, pipeGeo([P3(FUELR[1][0], FUELR[1][1], 0), P3(COMB.sN - 0.005, FUELR[1][1] - 0.012, 0), P3(COMB.sN, rN, 0)], 0.0075, { seg: 6, rs: 5 }), mP, COMB.nz);
  c.dep = [{ o: c.add(pipeGeo([[2.60, 1.10, 0.25], [2.6, 1.3, 0.18], [2.62, 1.52, 0.12], [2.66, 1.72, 0.08]], 0.026), mP), host: 'pylon' }];
})();

c = comp({
  id: 'ign', name: 'Ignition system', cat: 'Accessories and systems', ata: '74', color: 0xa173e0, ex: [1.5, -4.8, 0], anchor: [2.76, 0.482, 8.6], lift: 30, label: false,
  text: 'The ignition system has two independent circuits, as usual on airliners: each with an exciter, a shielded ignition lead and an igniter plug in the combustor. The igniters light the mixture during the start; after that the flame keeps burning by itself. If the control detects a flameout, it switches the ignition on again. Positions of the parts and switching points are assumed in the model.',
  facts: [['Ignition circuits', '2, independent of each other'], ['Per circuit', 'exciter, ignition lead, igniter plug'], ['Positions and switching points', 'assumed in the model']],
  parts: ['Exciters', 'Ignition leads', 'Igniter plugs']
});
(function () {
  const mU = c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.5, rough: 0.4 });
  const plug = [[-0.1, 0.01], [-0.092, 0.018], [0.03, 0.018], [0.034, 0.032], [0.08, 0.032], [0.084, 0.02], [0.105, 0.02]], sX = 2.76, rX = fTipF(sX) + 0.018 + 0.065, sI = 3.14;
  c.add(merge([boxAt(0.22, 0.09, 0.15, sX, rX, 3.4), boxAt(0.22, 0.09, 0.15, sX, rX, 8.6), latheAt(plug, sI, 0.58, 4.4, { ax: 'r', seg: 10 }), latheAt(plug, sI, 0.58, 7.6, { ax: 'r', seg: 10 })]), mU);
  c.add(merge([pipeGeo([[sX + 0.11, rX, 3.4], [2.98, 0.585, 3.7], [3.08, 0.65, 4.1], [sI, 0.68, 4.4]], 0.011, { rs: 6 }),
    pipeGeo([[sX + 0.11, rX, 8.6], [2.98, 0.585, 8.3], [3.08, 0.65, 7.9], [sI, 0.68, 7.6]], 0.011, { rs: 6 })]), mP);
})();

c = comp({
  id: 'bleed', name: 'Bleed air and anti-ice', cat: 'Accessories and systems', ata: '36 / 30', color: 0x9cc4e4, ex: [1.5, -4.8, 0], anchor: [2.5, 0.85, 0.4], lift: 40, label: false,
  text: 'Air for the aircraft is taken from the high-pressure compressor: for air conditioning, pressurisation and anti-ice. The ducts lead through the pylon to the aircraft. Like its predecessor, the 777X uses bleed air from the engines. Another duct takes hot air to the intake lip and keeps it free of ice. The stages the air is taken from and the routing of the ducts are assumed in the model.',
  facts: [['Use', 'Air conditioning, pressurisation, ice protection'], ['Route to the aircraft', 'through the pylon'], ['Intake anti-ice', 'hot air in the lip'], ['Bleed stages and routing', 'assumed in the model']],
  parts: ['Bleed ducts to the pylon', 'Control valves', 'Intake anti-ice duct']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const r1 = fTipF(HPC.bl[0]) + 0.018 + 0.04, r2 = fTipF(HPC.bl[1]) + 0.018 + 0.034;
  const pIP = [[HPC.bl[0], r1, 0.7], [2.47, 0.62, 0.6], [2.5, 0.85, 0.4], [2.55, 1.0, 0.25], [2.6, 1.1, 0.15]];
  const pHP = [[HPC.bl[1], r2, 1.7], [2.67, 0.58, 1.5], [2.62, 0.75, 1.1], [2.56, 0.9, 0.55]];
  const pNAI = [[HPC.bl[0], r1, 3.6], [2.44, 0.62, 3.6], [2.38, 0.85, 3.7], [2.2, 0.99, 4.0], [1.9, 1.0, 4.8], [1.75, 0.99, 5.3], [1.6, 0.98, 5.75], [1.5, 1.0, 5.95]]
    .concat(strutRun(-0.02, 6.0, true), [[1.58, 1.87, 5.7], [1.4, 1.88, 5.3], [1.1, 1.88, 5.05], [0.6, 1.88, 5.0], [0.2, 1.88, 5.0], [X.fcA, 1.87, 5.0]]);
  const pNAIf = [[X.fcA, 1.87, 5.0], [-0.5, 1.86, 5.0], [-0.9, 1.80, 5.0], [-1.12, 1.74, 5.0], [INL.sL - 0.005, 1.725, 5.0]];
  c.add(merge([pipeGeo(pIP, 0.06, { rs: 10 }), pipeGeo(pHP, 0.045, { rs: 10 }), pipeGeo(pNAI, 0.035, { rs: 10 })]), mP);
  c.dep = [{ o: c.add(pipeGeo(pNAIf, 0.035, { rs: 10 }), mP), host: 'inlet' },                                                         // Stück im Einlauf, nur mit dem Einlauf sichtbar
    { o: c.add(pipeGeo([[2.6, 1.1, 0.15], [2.63, 1.3, 0.1], [2.68, 1.5, 0.06], [2.75, 1.72, 0.03]], 0.06, { rs: 10 }), mP), host: 'pylon' }];   // Stück in der oberen Trennwand
  c.add(merge([valveOn(pIP, 0.55, 0.06, { dir: 'aft' }), valveOn(pHP, 0.5, 0.045, { dir: 'aft' }), valveOn(pNAI, { s: 0.85 }, 0.035, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'acc', name: 'Clearance control and turbine cooling', cat: 'Accessories and systems', ata: '75-20', color: 0x7ed0b8, ex: [1.5, -4.8, 0], anchor: [4.4, LPT.rc(4.4) + 0.077, 8.5], lift: 30, label: false,
  text: 'Turbine cases expand when hot, the gap over the blade tips grows and efficiency is lost. So the model shows active clearance control, as is usual on large turbofans: cool fan air is blown onto the outside of the high- and low-pressure turbine cases so that they close tightly around the rotors in cruise. What is documented for the GE9X is that the control meters the cooling air of the high-pressure turbine according to the flight phase. In cruise the turbine needs less cooling air than at take-off, which saves fuel.',
  facts: [['High-pressure turbine cooling air', 'metered by the control'], ['Clearance control', 'usual pattern, in the model'], ['Coolant', 'fan air from the bypass duct'], ['Routing', 'assumed in the model']],
  parts: ['Air duct and manifold on the high-pressure turbine', 'Spray rings on the low-pressure turbine', 'Control valves']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.75, rough: 0.32 }), mV = c.ms(0x4fa58c, { metal: 0.7, rough: 0.4 }), rc = s => LPT.rc(s) + 0.045;
  const pH = [[3.05, 1.13, 2.5], [3.12, 0.95, 2.5], [3.25, 0.75, 2.5], [3.4, 0.6, 2.5], [3.46, HPT.rc(3.46) + 0.04, 2.5]];
  const pL = [[3.3, 1.14, 8.5], [3.5, 1.0, 8.5], [3.8, 0.9, 8.5], [4.0, 0.9, 8.5], [4.1, rc(4.1), 8.5], [4.4, rc(4.4), 8.5], [4.72, rc(4.72), 8.5]];
  const P = [pipeGeo(pH, 0.045, { rs: 10 }), pipeGeo(pL, 0.032, { rs: 10 })];
  LPT.V.forEach(s => P.push(torusAt(LPT.rc(s) + 0.03, 0.011, s, { seg: 72, rs: 6 })));
  c.add(merge(P), mP);
  c.add(revolve([[3.41, HPT.rc(3.41) + 0.01], [3.61, HPT.rc(3.61) + 0.01], [3.61, HPT.rc(3.61) + 0.03], [3.41, HPT.rc(3.41) + 0.03]], {}), mP);
  const vb = [[-0.06, 0.02], [-0.05, 0.036], [0.05, 0.036], [0.06, 0.02]], rV = fCombO(3.3) + 0.016 + 0.05;
  c.add(merge([valveOn(pH, 0.3, 0.045, { dir: 'tan' }), valveOn(pL, { s: 3.65 }, 0.032, { dir: 'tan' }), latheAt(vb, 3.3, rV, 2.0, { ax: 'r', seg: 12 }), latheAt(vb, 3.3, rV, 8.0, { ax: 'r', seg: 12 })]), mV);
})();

c = comp({
  id: 'sens', name: 'Sensors', cat: 'Accessories and systems', ata: '77 / 73-21', color: 0xff4fa3, ex: [1.5, -4.8, 0], anchor: [3.975, 0.85, 0.75], lift: 34, label: false,
  text: 'The control needs speeds, temperatures and pressures along the whole engine, the most important ones measured twice. In the cockpit the crew mainly sees N1, exhaust gas temperature (EGT), N2 and fuel flow. The exhaust gas temperature is not measured at the combustor exit, where it would be too hot, but further aft in the turbine. On the GE9X the T25 sensor at the high-pressure compressor inlet is additively manufactured. Number and position of the sensors are assumed in the model.',
  facts: [['T12', 'Air temperature in the intake'], ['T25', 'High-pressure compressor inlet, additively manufactured'], ['T3', 'HP compressor exit'], ['EGT', 'Exhaust gas temperature, measured in the turbine'], ['N1 and N2', 'Speeds of the two shafts'], ['Number and position', 'assumed in the model']],
  parts: ['T12', 'T25', 'T3', 'EGT probes', 'N1-Geber', 'N2-Geber', 'Vibration pick-ups']
});
const EGT = { s: 3.975, h: [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25] };
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const t12 = c.add(merge([boxAt(0.085, 0.11, 0.02, -0.6, fByO(-0.6) - 0.05, 1), boxAt(0.085, 0.05, 0.07, -0.6, fByO(-0.6) + 0.03, 1)]), mS);          // T12 (gehört zum Einlauf)
  c.dep = [{ o: t12, host: 'inlet' }];
  const L = [];
  L.push(cylAt(0.012, 0.13, 1.64, fTipF(1.64) - 0.02, 3, { ax: 'r', seg: 8 }), boxAt(0.06, 0.05, 0.06, 1.64, fTipF(1.64) + 0.065, 3));                 // T25
  L.push(cylAt(0.012, 0.16, 2.96, 0.45, 8, { ax: 'r', seg: 8 }), boxAt(0.06, 0.05, 0.06, 2.96, 0.555, 8));                                              // T3
  L.push(cylAt(0.01, 0.52, 1.36, 0.46, 4.5, { ax: 'r', seg: 8 }), boxAt(0.06, 0.05, 0.06, 1.36, 0.735, 4.5));                                          // N1
  L.push(cylAt(0.02, 0.08, 2.49, AGB.r1 + 0.03, 6.9, { ax: 'r', seg: 8 }));                                                                             // N2
  L.push(boxAt(0.06, 0.04, 0.06, 0.70, 0.33, 1), boxAt(0.07, 0.045, 0.07, 3.83, fTipT(3.83) + 0.02 + 0.024, 1));                                        // Schwingung
  L.push(cylAt(0.02, 0.05, 3.2, fCombO(3.2) + 0.016 + 0.02, 1.3, { ax: 'r', seg: 8 }));                                                                 // Brennkammerdruck
  c.add(merge(L), mS);
  const rT = fTipT(EGT.s);
  ringAt(c.stat, merge([cylAt(0.0095, 0.19, EGT.s, rT - 0.008, 0, { ax: 'r', seg: 6 }), boxAt(0.05, 0.046, 0.05, EGT.s, rT + 0.066, 0)]), mS, EGT.h);
  c.add(torusAt(rT + 0.078, 0.008, EGT.s - 0.035, { seg: 72, rs: 5 }), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Fire detection', cat: 'Accessories and systems', ata: '26', color: 0xff8c5a, ex: [1.5, -4.8, 0], anchor: [3.33, 0.74, 4], lift: 30, label: false,
  text: 'Detector loops watch the fire zones of the engine, above all the core zone with the hot cases and the area around the accessory gearbox. Two loops laid in parallel are usual, so that a single fault does not trigger a false alarm. If both report fire, the fire warning comes on in the cockpit. The crew can then shut the engine down and discharge extinguishing agent. The routing of the loops is assumed in the model.',
  facts: [['Loops', 'usually 2, laid in parallel'], ['Watches', 'core zone and accessories'], ['Routing', 'assumed in the model']],
  parts: ['Detector loops in the core zone', 'Detector loops at the gearbox']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.4, rough: 0.4 });
  const P = [];
  [0, 0.024].forEach(d => {
    P.push(pipeGeo(arc(3.33 + d, 0.74, 1.2, 10.8, 30), 0.006, { rs: 5 }));
    P.push(pipeGeo([[3.33 + d, 0.74, 1.2], [2.9, 0.62 + d, 1.15], [2.3, 0.57 + d, 1.15], [2.0, 0.57 + d, 1.15]], 0.006, { rs: 5 }));
    P.push(pipeGeo(arc(2.33 + d, 0.88, 4.4, 7.9, 12), 0.006, { rs: 5 }));
  });
  c.add(merge(P), mP);
  c.add(merge([boxAt(0.07, 0.035, 0.05, 1.98, 0.582, 1.15), boxAt(0.07, 0.035, 0.05, 3.342, 0.74, 10.86), boxAt(0.07, 0.035, 0.05, 2.342, 0.88, 7.96)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();

c = comp({
  id: 'mounts', name: 'Engine mounts', cat: 'Nacelle', ata: '71-20', color: 0xc9a25a, ex: [1.5, -4.8, 0], anchor: [1.95, 1.515, 0], lift: 44, label: false,
  text: 'Two mounts connect the engine to the pylon: the forward one attaches at the top behind the fan frame, the aft one at the turbine rear frame. In the model two long thrust links carry the thrust from the hub of the fan frame back to the aft mount. Together the mounts carry over 9.6 tonnes of engine and, at take-off, a thrust equal to the weight of about 50 tonnes. The detailed layout is assumed.',
  facts: [['Front', 'behind the fan frame, 12 o\'clock'], ['Rear', 'turbine rear frame, 12 o\'clock'], ['Engine mass', '9,630 kg'], ['Take-off thrust', '489 kN'], ['Layout', 'assumed in the model']],
  parts: ['Front mount', 'Thrust links', 'Rear mount']
});
(function () {
  const mM = makeMat(c.color, { metal: 0.85, rough: 0.35 }); c.mats.push(mM);
  const L = [], bolt4 = (s, r, k) => [-0.22, -0.08, 0.08, 0.22].forEach(z => L.push(cylAt(0.018, 0.09, s, r, 0, { ax: 'r', seg: 8 }).translate(0, 0, z * k)));
  /* vorn: Lagerbock hinter dem Fan-Rahmen, Hauptträger, zwei Lenker. Alles bleibt schmal genug für die obere Trennwand */
  L.push(boxAt(0.12, 0.1, 0.2, 1.75, fByI(1.75) + 0.045, 0), boxAt(0.3, 0.13, 0.34, 1.96, 1.45, 0));
  [0.2, -0.2].forEach(h => L.push(pipeGeo([P3(1.75, fByI(1.75) + 0.08, h), P3(1.92, 1.4, h * 0.7)], 0.035, { seg: 2 })));
  bolt4(1.96, 1.54, 0.55);
  /* zwei Schubstreben von der Nabe des Fan-Rahmens zur hinteren Aufhängung, hinten treten sie oben durch die Kernverkleidung in den Pylon */
  [1, -1].forEach(sd => {
    L.push(pipeGeo([P3(1.70, 0.95, 1.2 * sd), P3(4.80, 1.13, 0.2 * sd)], 0.03, { seg: 2 }));
    L.push(boxAt(0.09, 0.08, 0.1, 1.675, 0.95, 1.2 * sd));
  });
  L.push(boxAt(0.08, 0.07, 0.32, 4.80, 1.15, 0));
  /* hinten: zwei Lenker und Sicherungspunkt am hinteren Turbinengehäuse, Träger */
  const sT = 4.955, rT = fTipT(sT) + 0.022;
  L.push(boxAt(0.09, 0.09, 0.09, sT, rT + 0.035, 0.3), boxAt(0.09, 0.09, 0.09, sT, rT + 0.035, -0.3), boxAt(0.09, 0.1, 0.09, sT, rT + 0.04, 0));
  [0.3, -0.3].forEach(h => L.push(pipeGeo([P3(sT, rT + 0.05, h), P3(sT, 1.26, h * 0.45)], 0.028, { seg: 2 })));
  L.push(boxAt(0.3, 0.12, 0.5, sT, 1.31, 0), boxAt(0.1, 0.2, 0.1, 4.83, 1.22, 0));
  bolt4(sT, 1.39, 1);
  c.add(merge(L), mM);
})();

c = comp({
  id: 'pylon', name: 'Pylon', cat: 'Nacelle', ata: '54', color: 0xc3cad1, vis: false, ex: [0.3, 7.8, 0], anchor: [3.6, 2.86, 0], lift: 30,
  text: 'The pylon connects the engine to the wing and carries thrust, weight and torque. Fuel, bleed air, hydraulics and wiring run through it. Its lower part divides the bypass duct as the upper bifurcation. In the model it is shown as a stub up to just below the wing; its shape is approximate.',
  facts: [['Lines', 'Fuel, bleed air, hydraulics, electrics'], ['Upper bifurcation', 'divides the bypass duct'], ['Shown', 'as a stub, shape approximate']],
  parts: ['Pylon body', 'Upper bifurcation']
});
(function () {
  const top = curveFn([[0.5, 2.317], [0.85, 2.49], [1.4, 2.66], [2.1, 2.78], [3.1, 2.86], [4.5, 2.86], [5.6, 2.81], [6.3, 2.69], [6.7, 2.51]]);
  const wid = curveFn([[0.5, 0.05], [0.8, 0.15], [1.4, 0.26], [2.4, 0.33], [4.5, 0.33], [5.6, 0.26], [6.3, 0.17], [6.7, 0.08]], true);
  /* hinter der Nebenstromdüse taucht die Unterseite etwas in die Kernverkleidung ein und deckt die hintere Aufhängung ab */
  const sN = X.fnz, sR = 5.4, bR = fByI(sR) - 0.05;
  const bot = s => s <= sN ? fNaO(s) - 0.06 : s <= sR ? fByI(s) - 0.05 : lerp(bR, 2.37, sstep(sR, 6.7, s) * 0.5 + 0.5 * (s - sR) / (6.7 - sR));
  const S = []; for (let i = 0; i <= 28; i++) S.push(0.5 + (sN - 0.001 - 0.5) * i / 28); S.push(sN + 0.001); for (let i = 1; i <= 20; i++) S.push(sN + 0.001 + (6.7 - sN - 0.001) * i / 20);
  const g = loftGeo(S.map(s => ({ s, y0: bot(s), y1: Math.max(top(s), bot(s) + 0.03), w: wid(s) })), 20);
  const mPy = makeMat(c.color, { metal: 0.2, rough: 0.45 }); c.mats.push(mPy);
  c.add(g, mPy);
  c.add(bifurcation(0.22, 0, Object.assign({}, BIF, { s0: 1.62, n: 2.1 })), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
})();
/* ====================== GRÖSSENVERGLEICH ======================
   Eine 1,80 m grosse Figur steht vor dem Einlauf auf dem Hallenboden. Sie ist kein Bauteil: kein Schnitt, keine Auswahl, keine Explosion.
   Gezeichnet wird sie mit dem Boden (bgScene), damit der Querschnitt sie nicht kappt. Ein unsichtbarer Zwilling in der Hauptszene
   deckt im Hilfsbild die Bauteile hinter ihr ab, damit kein Schild auf die Figur zeigt. */
const FIG = (function () {
  const HGT = 1.80, at = new T.Vector3(0, FLOOR, 0), YAW = Math.atan2(-0.64, 0.72);   // Blick zur Kamera der Schrägansicht
  /* Körperteil aus waagrechten Ellipsen [x, y, z, Halbachse quer, Halbachse längs], von unten nach oben, an beiden Enden geschlossen */
  function loft(secs, n) {
    const pos = [], idx = [], m = secs.length;
    secs.forEach(q => { for (let k = 0; k < n; k++) { const a = k / n * TAU; pos.push(q[0] + q[3] * Math.cos(a), q[1], q[2] + q[4] * Math.sin(a)); } });
    for (let i = 0; i < m - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; idx.push(a, b + n, b, a, a + n, b + n); }
    [0, m - 1].forEach((i, top) => {
      const c = pos.length / 3, q = secs[i]; pos.push(q[0], q[1], q[2]);
      for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; if (top) idx.push(c, b, a); else idx.push(c, a, b); }
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    fixWinding(g); g.computeVertexNormals(); return g;
  }
  function ball(cx, cy, cz, rx, ry, rz) { const g = new T.SphereGeometry(1, 18, 12); g.scale(rx, ry, rz); g.translate(cx, cy, cz); return g; }
  const mir = secs => secs.map(q => [-q[0], q[1], q[2], q[3], q[4]]);
  /* Masse eines 1,80 m grossen Erwachsenen: Schritt 0,84, Hüfte 0,95, Schulter 1,46, Kinn 1,57, Handgelenk 0,88, Knie 0,50 */
  const TORSO = [[0, 0.800, 0, 0.060, 0.050], [0, 0.840, 0, 0.130, 0.090], [0, 0.900, 0, 0.165, 0.108], [0, 0.960, 0, 0.172, 0.112], [0, 1.040, 0, 0.158, 0.104],
    [0, 1.120, 0.005, 0.142, 0.096], [0, 1.220, 0.010, 0.158, 0.106], [0, 1.320, 0.012, 0.176, 0.116], [0, 1.400, 0.008, 0.190, 0.112], [0, 1.445, 0.004, 0.192, 0.102],
    [0, 1.474, 0.002, 0.160, 0.086], [0, 1.496, 0, 0.100, 0.068], [0, 1.516, 0, 0.056, 0.054], [0, 1.600, 0.005, 0.047, 0.050]];
  /* Arm von der Fingerspitze bis zur Schulterkuppe; die Hand ist ein flacher Fäustling */
  const ARM = [[0.292, 0.700, 0.052, 0.004, 0.008], [0.292, 0.708, 0.052, 0.012, 0.024], [0.292, 0.735, 0.050, 0.018, 0.036], [0.291, 0.780, 0.046, 0.021, 0.043],
    [0.288, 0.835, 0.040, 0.023, 0.041], [0.283, 0.885, 0.032, 0.027, 0.031], [0.270, 1.030, 0.006, 0.039, 0.040], [0.260, 1.115, -0.004, 0.039, 0.040],
    [0.252, 1.160, -0.005, 0.042, 0.043], [0.238, 1.300, 0, 0.050, 0.052], [0.226, 1.385, 0, 0.056, 0.058], [0.218, 1.430, 0, 0.055, 0.057],
    [0.210, 1.458, 0, 0.047, 0.050], [0.202, 1.476, 0, 0.034, 0.038], [0.196, 1.486, 0, 0.016, 0.020]];
  const LEG = [[0.110, 0.050, 0.004, 0.040, 0.050], [0.110, 0.095, 0, 0.036, 0.042], [0.108, 0.200, -0.004, 0.042, 0.048], [0.106, 0.330, -0.006, 0.054, 0.062],
    [0.104, 0.420, 0, 0.052, 0.058], [0.102, 0.490, 0.006, 0.054, 0.058], [0.100, 0.560, 0.004, 0.060, 0.064], [0.098, 0.700, 0.002, 0.074, 0.080],
    [0.094, 0.840, 0, 0.084, 0.090], [0.090, 0.905, 0, 0.080, 0.086]];
  const foot = sg => { const g = new T.SphereGeometry(1, 14, 10); g.scale(0.050, 0.045, 0.130); g.translate(0, 0.045, 0.062); g.rotateY(sg * 0.14); g.translate(sg * 0.112, 0, 0); return g; };
  const geo = merge([loft(TORSO, 20), ball(0, HGT - 0.115, 0.012, 0.078, 0.115, 0.096), loft(ARM, 14), loft(mir(ARM), 14), loft(LEG, 14), loft(mir(LEG), 14), foot(1), foot(-1)]);
  geo.computeBoundingBox(); geo.computeBoundingSphere();

  const grp = new T.Group(); grp.rotation.y = YAW; bgScene.add(grp);
  const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ color: lin(0xd6dde4), emissive: lin(0x2a3138), fog: false })); grp.add(mesh);
  /* weicher Schatten unter den Füssen */
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 64;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const sh = new T.Mesh(new T.PlaneGeometry(1.25, 0.95), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cvs), transparent: true, depthWrite: false }));
  sh.rotation.x = -PI / 2; sh.position.y = 0.008; grp.add(sh);
  /* dasselbe Licht wie in der Hauptszene */
  bgScene.add(new T.HemisphereLight(0xdcebf8, 0x202a35, 0.42));
  const l1 = new T.DirectionalLight(0xfff6ea, 0.95); l1.position.copy(sun.position); bgScene.add(l1);
  const l2 = new T.DirectionalLight(0x9cc8ff, 0.4); l2.position.copy(rim.position); bgScene.add(l2);

  /* Zwilling für das Hilfsbild: schreibt die Nummer 255 und die Tiefe, sonst unsichtbar. Ohne Schnittebenen, wie die Figur selbst */
  const occ = new T.Mesh(geo, new T.ShaderMaterial({
    vertexShader: 'void main() {\n\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n}',
    fragmentShader: 'void main() {\n\tfloat z = gl_FragCoord.z * 255.0;\n\tgl_FragColor = vec4( 1.0, floor( z ) / 255.0, fract( z ), 1.0 );\n}'
  }));
  occ.rotation.y = YAW; occ.visible = false; occ.userData.occ = true; scene.add(occ);

  /* Standort. Dazu die Stützpunkte für das Einpassen der Kamera: Figur samt Masslinie und Schild daneben */
  const pts = new Float32Array(48);
  function place(x, z) {
    at.set(x, FLOOR, z); grp.position.copy(at); occ.position.copy(at); grp.updateMatrixWorld(true); occ.updateMatrixWorld(true);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, cs = Math.cos(a), sn = Math.sin(a); pts.set([x + 0.5 * cs, FLOOR, z + 0.5 * sn, x + 0.62 * cs, FLOOR + HGT + 0.14, z + 0.62 * sn], i * 6); }
  }
  /* vorn vor dem Einlauf, auf der von der Schrägansicht abgewandten Seite: dort steht sie im Bild unten links neben dem Einlaufring,
     fast gleich weit weg wie die breiteste Stelle der Gondel, und verdeckt nichts vom aufgeschnittenen Teil */
  place(-2.25, -1.15);
  return { HGT, at, grp, mesh, occ, pts, place };
})();
/* ====================== BEDIENUNG, SIMULATION, DARSTELLUNG ====================== */
const $ = id => document.getElementById(id);
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const PHONE = window.matchMedia ? window.matchMedia('(max-width: 820px)') : { matches: false };
const TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
const S = { wedge: 90, cutRot: false, ax: null, explode: 0, exTo: null, lbl: 'teile', lblSys: false, flow: true, fig: true, sel: null, selT: 0, rotOnly: false, iso: null, preset: 'cut' };
let dirty = true;
const fmt = (x, d) => { const p = Math.abs(x).toFixed(d || 0).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (x < 0 ? '−' : '') + p.join('.'); };
const hex = n => '#' + ('00000' + n.toString(16)).slice(-6);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const _v = new T.Vector3(), _m4b = new T.Matrix4(), _m4c = new T.Matrix4(), _col = new T.Color(), _sph = new T.Spherical();

const CATS = [
  ['Fan and booster', ['spinner', 'fan', 'fancase', 'ogv', 'booster', 'fanhub']],
  ['Core engine', ['hpc', 'comb', 'hpt']],
  ['Turbine and exhaust', ['tcf', 'lpt', 'trf', 'nozzle']],
  ['Shafts and bearings', ['n1', 'n2', 'brg']],
  ['Nacelle and mounts', ['inlet', 'fancowl', 'reverser', 'corecowl', 'mounts', 'pylon']],
  ['Accessories and systems', ['agb', 'start', 'eec', 'oil', 'fuel', 'ign', 'bleed', 'acc', 'sens', 'fire']]
];
const SHORT = { booster: 'Booster', ogv: 'Outlet guide vanes', fanhub: 'Fan hub with VBV', nozzle: 'Core nozzle', brg: 'Bearings', n1: 'N1 shaft', n2: 'N2 shaft', agb: 'Accessory gearbox', bleed: 'Bleed air', acc: 'Clearance control', eec: 'FADEC', mounts: 'Mounts', hpc: 'HP compressor', hpt: 'HP turbine', lpt: 'LP turbine', comb: 'Combustor', fancase: 'Fan case', inlet: 'Air intake', fancowl: 'Fan cowl', reverser: 'Thrust reverser', corecowl: 'Core cowl', tcf: 'Turbine centre frame', trf: 'Turbine rear frame' };
CATS.forEach(g => g[1].forEach(id => { byId[id].cat = g[0]; }));

/* ---------- Bauteile vorbereiten ---------- */
scene.updateMatrixWorld(true);
VSV.forEach(v => { v.im.userData.sOff = v.s; });
function compBox(c) {
  const box = new T.Box3(), tmp = new T.Box3();
  c.g.traverse(o => {
    if (!o.isMesh || o.userData.nopick || o.userData.dep) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox;
    if (o.isInstancedMesh && o.count > 2) {
      const R = Math.max(Math.hypot(b.max.y, b.max.z), Math.hypot(b.min.y, b.min.z), Math.hypot(b.max.y, b.min.z), Math.hypot(b.min.y, b.max.z)), so = o.userData.sOff || 0;
      tmp.min.set(b.min.x + so, -R, -R); tmp.max.set(b.max.x + so, R, R);
    } else tmp.copy(b).applyMatrix4(o.matrixWorld);
    box.union(tmp);
  });
  return box;
}
/* Stützpunkte der Aussenform für das Einpassen der Kamera: Drehkörper als Kreise, alles andere als ausgedünnte Eckpunkte */
function compPts(c) {
  const out = [], v = new T.Vector3(), BINS = 10;
  const circle = (x, R) => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; out.push(x, R * Math.cos(a), R * Math.sin(a)); } };
  c.g.traverse(o => {
    if (!o.isMesh || o.userData.nopick || o.userData.dep) return;
    const g = o.geometry, pa = g.attributes.position, n = pa.count; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox, so = o.userData.sOff || 0, e = o.matrixWorld.elements;
    if (o.isInstancedMesh && o.count > 5) {
      const R = Math.max(Math.hypot(b.max.y, b.max.z), Math.hypot(b.min.y, b.min.z), Math.hypot(b.max.y, b.min.z), Math.hypot(b.min.y, b.max.z));
      circle(b.min.x + so, R); circle(b.max.x + so, R); return;
    }
    if (o.isInstancedMesh) {
      const st = Math.max(1, Math.floor(n / 40));
      for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, _m4b); _m4b.premultiply(o.matrixWorld); for (let i = 0; i < n; i += st) { v.fromBufferAttribute(pa, i).applyMatrix4(_m4b); out.push(v.x, v.y, v.z); } }
      return;
    }
    const sy = b.max.y - b.min.y, sz = b.max.z - b.min.z, ident = Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) + Math.abs(e[12]) + Math.abs(e[13]) + Math.abs(e[14]) < 1e-6;
    if (ident && Math.abs(b.min.y + b.max.y) < 0.06 * sy + 0.01 && Math.abs(b.min.z + b.max.z) < 0.06 * sz + 0.01 && Math.abs(sy - sz) < 0.1 * sy + 0.01) {
      const R = new Float32Array(BINS), L = (b.max.x - b.min.x) || 1e-6;
      for (let i = 0; i < n; i++) { const k = Math.min(BINS - 1, ((pa.getX(i) - b.min.x) / L * BINS) | 0), r = Math.hypot(pa.getY(i), pa.getZ(i)); if (r > R[k]) R[k] = r; }
      for (let k = 0; k < BINS; k++) if (R[k] > 0) { circle(b.min.x + L * k / BINS, R[k]); circle(b.min.x + L * (k + 1) / BINS, R[k]); }
      return;
    }
    const st = Math.max(1, Math.floor(n / 220));
    for (let i = 0; i < n; i += st) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); out.push(v.x, v.y, v.z); }
  });
  return new Float32Array(out);
}
comps.forEach(c => {
  if (c.dep) c.dep.forEach(d => d.o.traverse(x => { x.userData.dep = true; }));
  c.pts = compPts(c);
  c.g.traverse(o => { if (o.isMesh) o.userData.cid = c.id; });
  c.planes = [new T.Plane(), new T.Plane()]; c.off = new T.Vector3();
  c.anchorV = P3(c.anchor[0], c.anchor[1], c.anchor[2]);
  c.box = compBox(c);
});
/* Explosionsbild in drei Reihen: oben die Gondel, in der Mitte die Module auf der Achse, unten die Systeme als Ganzes */
const EXKIT = [1.5, -4.8, 0];
const EX = { spinner: [-5.0, 0, 0], fan: [-4.7, 0, 0], fancase: [-3.3, 0, 0], booster: [-1.8, 0, 0], ogv: [-1.25, 0, 0], fanhub: [0, 0, 0], hpc: [0.75, 0, 0], n2: [0.75, 0, 0], comb: [1.5, 0, 0], hpt: [2.25, 0, 0], tcf: [2.9, 0, 0], lpt: [3.65, 0, 0], trf: [4.5, 0, 0], nozzle: [5.3, 0, 0], n1: [0, 0, 0], brg: [0, 0, 0], inlet: [-3.1, 4.6, 0], fancowl: [-1.8, 4.6, 0], reverser: [-0.5, 4.6, 0], corecowl: [3.1, 4.6, 0], pylon: [0.3, 7.8, 0] };
comps.forEach(c => { c.ex = EX[c.id] || EXKIT; });
byId.comb.mats[1].userData.hot = 0.5; byId.hpt.mats[0].userData.hot = 0.3; byId.hpt.mats[1].userData.hot = 0.36;
const HOTC = lin(0xff5a14), SELC = lin(0x9a6400);

/* ---------- Triebwerkszustand ---------- */
const E = { master: false, lit: false, starting: false, lever: 0, n1: 0, n2: 0, egt: 15, ff: 0, sav: false, ign: false, fuel: false, tFuel: 0, heat: 0, rev: 0, revCmd: 0, revSet: -1, vbv: 1, vsvSet: -1, ang1: 0, ang2: 0 };
/* Richtwerte: Leerlauf am Boden N1 20 %, N2 63 %; Startschub N1 100 %, N2 108 %. Der Schubhebel hat wie bei Boeing keine Rasten */
const IDLE1 = 0.20, IDLE2 = 0.63, SPAN1 = 0.80, SPAN2 = 0.45;
function n1Cmd() {
  const L = E.lever;
  if (E.revCmd) return IDLE1 + (0.70 - IDLE1) * L;
  return IDLE1 + SPAN1 * L;
}
const n2Of = n1 => IDLE2 + SPAN2 * Math.pow(clamp((n1 - IDLE1) / SPAN1, 0, 1), 0.55);
const n1Of = n2 => n2 >= IDLE2 ? IDLE1 + SPAN1 * Math.pow(clamp((n2 - IDLE2) / SPAN2, 0, 1), 1 / 0.55) : IDLE1 * Math.pow(Math.max(n2, 0) / IDLE2, 1.9);
function setVSV(k) {
  if (Math.abs(k - E.vsvSet) < 0.004) return; E.vsvSet = k;
  const AMP = [0.62, 0.54, 0.46, 0.38, 0.3, 0.22];
  VSV.forEach((v, j) => {
    _m4b.makeTranslation(v.s, 0, 0); _m4c.makeRotationY(k * AMP[j]); _m4b.multiply(_m4c);
    for (let i = 0; i < v.n; i++) { _m4.makeRotationX(-(i + (v.ph || 0)) / v.n * TAU).multiply(_m4b); v.im.setMatrixAt(i, _m4); }
    v.im.instanceMatrix.needsUpdate = true;
  });
}
function stepEngine(dt) {
  if (E.master) {
    if (!E.lit) {
      E.starting = true; E.sav = true;
      E.n2 += ((0.34 - E.n2) * 0.30 + 0.012) * dt;
      if (E.n2 >= 0.15) E.ign = true;
      if (E.n2 >= 0.20) { E.fuel = true; E.tFuel += dt; if (E.tFuel > 0.9) E.lit = true; }
    } else {
      const tgt = E.starting ? IDLE2 : n2Of(n1Cmd()), rate = E.starting ? 0.08 : (tgt > E.n2 ? 0.10 : 0.13);
      E.n2 += clamp(tgt - E.n2, -rate * dt, rate * dt);
      if (E.starting) { if (E.n2 >= 0.55) E.ign = false; if (E.n2 >= 0.60) E.sav = false; if (E.n2 >= IDLE2 - 0.001) E.starting = false; }
    }
  } else {
    E.lit = E.fuel = E.ign = E.sav = E.starting = false; E.tFuel = 0;
    E.n2 = Math.max(0, E.n2 - (E.n2 * 0.42 + 0.004) * dt);
  }
  const n1e = n1Of(E.n2); E.n1 += (n1e - E.n1) * Math.min(1, dt * (n1e > E.n1 ? 1.6 : 0.8));
  if (!E.master && E.n1 < 0.0015) E.n1 = 0;
  const P = clamp((E.n1 - IDLE1) / SPAN1, 0, 1);
  const egtT = E.lit ? (E.starting ? 600 : 430 + 560 * Math.pow(P, 0.8)) : 15;
  E.egt += (egtT - E.egt) * Math.min(1, dt * (E.lit ? (egtT > E.egt ? 1.1 : 0.5) : 0.16));
  const ffT = E.fuel ? (E.lit ? (E.starting ? lerp(520, 1000, clamp((E.n2 - 0.25) / 0.38, 0, 1)) : 1000 + 11800 * Math.pow(P, 1.5)) : 480) : 0;
  E.ff += (ffT - E.ff) * Math.min(1, dt * 4);
  E.heat += ((E.lit ? 0.3 + 0.7 * P : 0) - E.heat) * Math.min(1, dt * 0.5);
  E.vbv = clamp((0.62 - E.n1) / 0.36, 0, 1);
  VBV.forEach(p => { p.rotation.z = E.vbv * 0.55; });
  setVSV(clamp((1.0 - E.n2) / 0.5, 0, 1));
  if (E.rev !== E.revCmd) { E.rev += clamp(E.revCmd - E.rev, -dt / 1.8, dt / 1.8); }
  if (E.rev !== E.revSet) { E.revSet = E.rev; setReverser(sstep(0, 1, E.rev)); }
  E.ang1 = (E.ang1 + E.n1 * 5.2 * dt) % TAU; E.ang2 = (E.ang2 + E.n2 * 9.0 * dt) % TAU;
  if (flameMat) flameMat.opacity = E.lit ? (0.34 + 0.4 * P) * (0.9 + 0.1 * Math.sin(performance.now() * 0.031) * Math.sin(performance.now() * 0.0173)) : Math.max(0, flameMat.opacity - dt * 2);
}
const engineActive = () => E.master || E.n1 > 0.0005 || E.n2 > 0.0005 || E.rev !== E.revCmd || E.egt > 16 || (flameMat && flameMat.opacity > 0.001);

/* ---------- Schnitte, Sichtbarkeit, Explosion ---------- */
function applyCut() {
  const w = S.wedge, tb = (360 - w) * PI / 180;
  WEDGE[1].normal.set(0, Math.sin(tb), Math.cos(tb));
  comps.forEach(c => {
    for (let i = 0; i < 2; i++) { c.planes[i].normal.copy(WEDGE[i].normal); c.planes[i].constant = -WEDGE[i].normal.dot(c.off); }
    c.mats.forEach(m => { const on = w > 0 && (m.userData.clip || (m.userData.rotor && S.cutRot)); m.clippingPlanes = on ? c.planes : null; m.clipIntersection = w <= 180; });
  });
  dirty = true;
}
function applyGhost(c) {
  c.mats.forEach(m => { m.transparent = c.ghost; m.opacity = c.ghost ? 0.1 : 1; m.depthWrite = !c.ghost; m.userData.u.uHatch.value = (c.ghost || !m.userData.solid) ? 0 : 1; m.needsUpdate = true; });
  dirty = true;
}
function applyVis() {
  comps.forEach(c => { c.g.visible = c.vis; c.stat.visible = !(S.rotOnly && c.spool); if (c.dep) c.dep.forEach(d => { d.o.visible = byId[d.host].vis; }); });
  syncUI(); dirty = true;
}
function applyExplode() {
  const k = sstep(0, 1, S.explode);
  comps.forEach(c => { c.off.set(c.ex[0] * k, c.ex[1] * k, c.ex[2] * k); c.g.position.copy(c.off); });
  applyCut();
}
function emissive(c) {
  const k = S.sel === c ? 0.45 + 0.55 * Math.exp(-(performance.now() - S.selT) / 260) : 0;
  c.mats.forEach(m => {
    m.emissive.copy(m.userData.glow);
    if (m.userData.hot) m.emissive.add(_col.copy(HOTC).multiplyScalar(m.userData.hot * E.heat));
    if (k) m.emissive.add(_col.copy(SELC).multiplyScalar(k));
  });
}

/* ---------- Kamera ---------- */
const VIEWS = { home: [-0.64, 0.27, 0.72], side: [0, 0.04, 1], front: [-1, 0.08, 0.3], rear: [1, 0.14, 0.42], sys: [0.46, -0.3, 0.84], exp: [-0.5, 0.33, 0.8], rotor: [-0.45, 0.2, 0.87], core: [-0.55, 0.3, 0.78] };
let camAnim = null;
function flyTo(pos, tgt, dur) {
  controls.enableDamping = false; controls.update(); controls.enableDamping = true;      // Restschwung der Maus verwerfen
  if (REDUCED || dur === 0) { camera.position.copy(pos); controls.target.copy(tgt); controls.update(); camAnim = null; dirty = true; return; }
  const s0 = new T.Spherical().setFromVector3(_v.copy(camera.position).sub(controls.target)), s1 = new T.Spherical().setFromVector3(_v.copy(pos).sub(tgt));
  let dth = s1.theta - s0.theta; while (dth > PI) dth -= TAU; while (dth < -PI) dth += TAU;
  camAnim = { s0, s1, dth, t0: controls.target.clone(), t1: tgt.clone(), t: 0, d: dur || 0.9 };
}
function stepCam(dt) {
  if (!camAnim) return;
  const a = camAnim; a.t += dt; const k = sstep(0, 1, Math.min(1, a.t / a.d));
  controls.target.lerpVectors(a.t0, a.t1, k);
  _sph.set(lerp(a.s0.radius, a.s1.radius, k), lerp(a.s0.phi, a.s1.phi, k), a.s0.theta + a.dth * k);
  camera.position.setFromSpherical(_sph).add(controls.target);
  if (a.t >= a.d) camAnim = null; dirty = true;
}
function fitView(dir, tgt, W, H, dur) {
  const d = Math.max(H / 2, W / (2 * camera.aspect)) / Math.tan(camera.fov * PI / 360);
  flyTo(tgt.clone().addScaledVector(dir.clone().normalize(), clamp(d, controls.minDistance, controls.maxDistance)), tgt, dur);
}
/* Kamera so stellen, dass alle sichtbaren Bauteile in die freie Fläche über der Ansichtsleiste passen */
const UPV = new T.Vector3(0, 1, 0);
function fitCore(dirArr, Wo, Ho, bbo, fg) {
  const k = sstep(0, 1, S.exTo != null ? S.exTo : S.explode), cut = S.ax != null && Math.abs(dirArr[0]) > 0.15 ? (dirArr[0] < 0 ? 1 : -1) : 0;
  let n = fg ? fg.length : 0; comps.forEach(c => { if (c.vis) n += c.pts.length; });
  const P = new Float32Array(n); let m = 0;
  const lo = new T.Vector3(1e9, 1e9, 1e9), hi = new T.Vector3(-1e9, -1e9, -1e9);
  comps.forEach(c => {
    if (!c.vis) return; const q = c.pts, ox = c.ex[0] * k, oy = c.ex[1] * k, oz = c.ex[2] * k;
    for (let i = 0; i < q.length; i += 3) {
      const x = q[i] + ox, y = q[i + 1] + oy, z = q[i + 2] + oz; if (cut && (x - S.ax) * cut < 0) continue;
      P[m++] = x; P[m++] = y; P[m++] = z; if (x < lo.x) lo.x = x; if (x > hi.x) hi.x = x; if (y < lo.y) lo.y = y; if (y > hi.y) hi.y = y; if (z < lo.z) lo.z = z; if (z > hi.z) hi.z = z;
    }
  });
  if (!m) return null;
  if (fg) for (let i = 0; i < fg.length; i += 3) { const x = fg[i], y = fg[i + 1], z = fg[i + 2]; P[m++] = x; P[m++] = y; P[m++] = z; if (x < lo.x) lo.x = x; if (x > hi.x) hi.x = x; if (y < lo.y) lo.y = y; if (y > hi.y) hi.y = y; if (z < lo.z) lo.z = z; if (z > hi.z) hi.z = z; }
  n = m / 3;
  const dir = new T.Vector3(dirArr[0], dirArr[1], dirArr[2]).normalize(), f = dir.clone().negate(), r = new T.Vector3().crossVectors(f, UPV).normalize(), u = new T.Vector3().crossVectors(r, f);
  const W = Wo || stage.clientWidth || 1, H = Ho || stage.clientHeight || 1, bb = bbo === undefined ? barBox : bbo, tv = Math.tan(camera.fov * PI / 360), th = tv * W / H, g = clamp(Math.min(W, H) / 700, 0.45, 1);
  const mS = 40 * g, mT = 70 * g, mB = Math.min(0.4 * H, (bb && bb.y > H * 0.45 ? H - bb.y : 0) + 24 * g);
  const x1 = th * (1 - 2 * mS / W), x0 = -x1, y0 = -tv * (1 - 2 * mB / H), y1 = tv * (1 - 2 * mT / H);
  const tgt = lo.add(hi).multiplyScalar(0.5), X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
  let D = 1;
  for (let it = 0; it < 7; it++) {
    D = 0;
    for (let i = 0, j = 0; i < n; i++, j += 3) {
      const ax = P[j] - tgt.x, ay = P[j + 1] - tgt.y, az = P[j + 2] - tgt.z, x = X[i] = ax * r.x + ay * r.y + az * r.z, y = Y[i] = ax * u.x + ay * u.y + az * u.z, z = Z[i] = ax * f.x + ay * f.y + az * f.z;
      const d = Math.max(x / x1, x / x0, y / y1, y / y0) - z; if (d > D) D = d;
    }
    if (it === 6) break;
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) { const d = Z[i] + D, tx = X[i] / d, ty = Y[i] / d; if (tx < a0) a0 = tx; if (tx > a1) a1 = tx; if (ty < b0) b0 = ty; if (ty > b1) b1 = ty; }
    tgt.addScaledVector(r, (a0 - x0 + a1 - x1) / 2 * D).addScaledVector(u, (b0 - y0 + b1 - y1) / 2 * D);
  }
  D = clamp(D, controls.minDistance, controls.maxDistance);
  return { pos: tgt.clone().addScaledVector(dir, D), tgt, D };
}
/* Die Figur zählt nur mit, wenn sie von der gefundenen Kamera aus neben dem Triebwerk zu sehen ist; steht sie dahinter, bleibt das Bild so gross wie ohne sie */
function fitPose(dirArr, Wo, Ho, bbo) {
  const f = fitCore(dirArr, Wo, Ho, bbo, null);
  return f && figOn(true) && figClear(f.pos) ? fitCore(dirArr, Wo, Ho, bbo, FIG.pts) : f;
}
function fitVisible(dirArr, dur) { const f = fitPose(dirArr); if (f) flyTo(f.pos, f.tgt, dur); }
function goView(v, dur) { fitVisible(VIEWS[v] || v, dur); }
/* führt fn aus und passt die Kamera neu ein, wenn das Triebwerk vorher als Ganzes im Bild war */
function reframe(fn) {
  const d = _v.copy(camera.position).sub(controls.target), cur = d.length(), dir = [d.x, d.y, d.z], f0 = camAnim ? null : fitPose(dir);
  fn();
  if (f0 && cur >= f0.D * 0.85 && cur <= f0.D * 1.25) { const f1 = fitPose(dir); if (f1) flyTo(f1.pos, f1.tgt, 0.6); }
}
/* ---------- Grössenvergleich ---------- */
/* Die Figur steht nur da, wenn vom vorderen, grossen Teil des Triebwerks etwas gezeigt wird und nichts auseinandergezogen ist.
   goal: Zustand am Ende einer laufenden Explosionsfahrt (für das Einpassen der Kamera) */
const LARGE = ['inlet', 'fancowl', 'reverser', 'fancase', 'fan', 'ogv'].map(id => byId[id]);
function figOn(goal) {
  if (!S.fig || !LARGE.some(c => c.vis)) return false;
  return goal ? (S.exTo != null ? S.exTo : S.explode) < 0.02 : S.explode < 0.02 && !(S.exTo > 0);
}
/* Von unterhalb des Bodens gesehen (Ansicht «Systeme») bleibt sie weg: dort stünde sie kopfüber im Bild */
const figSeenBy = cam => figOn() && cam.position.y > FLOOR + 0.1;
/* Sieht man die Figur von diesem Kamerastandort, oder steht sie hinter dem Triebwerk? Grob geprüft an der Hüllkurve von Gondel und Fan:
   von Knie, Hüfte und Kopf geht ein Strahl zur Kamera; trifft einer nichts, ist sie zu sehen */
const HULL = [['inlet', X.lip, X.fcA, fNaO], ['fancowl', X.fcA, 1.95, fNaO], ['reverser', 1.95, X.fnz, fNaO], ['corecowl', X.ogv1, X.noz, fByI], ['fancase', X.fcA, X.fcB, () => 1.8], ['fan', 0, 0.5, () => X.RFAN], ['ogv', X.fcB, X.ogv1, () => 1.6]];
function figClear(cam) {
  if (cam.y <= FLOOR + 0.1) return false;
  const hull = HULL.filter(q => byId[q[0]].vis);
  if (!hull.length) return true;
  return [0.3, 0.95, 1.65].some(h => {
    const y0 = FLOOR + h, dx = cam.x - FIG.at.x, dy = cam.y - y0, dz = cam.z - FIG.at.z, l = Math.hypot(dx, dy, dz) || 1;
    for (let t = 0.3; t < l - 0.5; t += 0.12) {
      const x = FIG.at.x + dx / l * t, r = Math.hypot(y0 + dy / l * t, FIG.at.z + dz / l * t);
      if (hull.some(q => x >= q[1] && x <= q[2] && r < q[3](x))) return false;
    }
    return true;
  });
}
/* Masslinie: steht quer zur Blickrichtung neben der Figur, side = -1 links, +1 rechts im Bild. a = Fusspunkt, b = Kopfhöhe */
const _fr = new T.Vector3(), _fa = new T.Vector3(), _fb = new T.Vector3();
function figDim(cam, side, a, b) {
  _fr.setFromMatrixColumn(cam.matrixWorld, 0); _fr.y = 0; _fr.normalize();
  a.copy(FIG.at).addScaledVector(_fr, 0.46 * side); b.copy(a); b.y += FIG.HGT;
}
function focusComp(c) {
  const ctr = c.box.getCenter(new T.Vector3()).add(c.off), r = Math.max(0.34, c.box.getSize(new T.Vector3()).length() / 2), rad = Math.hypot(ctr.y, ctr.z);
  let dir = _v.copy(camera.position).sub(controls.target).normalize().clone();
  if (rad > 0.43) { fitView(new T.Vector3(-0.5, ctr.y / rad * 0.85 + 0.12, ctr.z / rad * 0.85).normalize(), ctr, r * 2.5, r * 2.5); return; }
  /* Teile um die Achse: auf das fahren, was davon gerade zu sehen ist, nicht auf die oft verdeckte Mitte */
  const vb = c.seen && !c.ghost ? VISB.bounds(c) : null;
  if (!vb) { fitView(dir, ctr, r * 2.5, r * 2.5); return; }
  /* Bildausschnitt: das Sichtbare plus etwas Umgebung; der Abstand rechnet die Tiefe des Teils ein, das Ziel sitzt etwas tiefer, weil unten die Leiste liegt */
  const s = clamp(1.2 * Math.max(vb.w / camera.aspect, vb.h * 1.15) + 0.77, 1.0, r * 2.5);
  const d = clamp(s / 2 / Math.tan(camera.fov * PI / 360) + vb.dz, controls.minDistance, controls.maxDistance);
  const tgt = vb.p.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), -0.06 * s);
  flyTo(tgt.clone().addScaledVector(dir, d), tgt);
}

/* ---------- Liste, Ansichten, Info ---------- */
const listEl = $('list'), infoEl = $('info');
const ICON_GHOST = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/></svg>';
CATS.forEach((g, gi) => {
  const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3>' + esc(g[0]) + '</h3><button type="button" data-g="' + gi + '">Hide all</button>'; listEl.appendChild(h); g.btn = h.lastChild;
  const ul = document.createElement('ul');
  g[1].forEach(id => {
    const c = byId[id], li = document.createElement('li'); li.className = 'row'; li.dataset.id = id;
    li.innerHTML = '<input type="checkbox" id="v-' + id + '" aria-label="' + esc(c.name) + ' visible"><button type="button" class="nm"><i class="sw" style="background:' + hex(c.color) + '"></i><span>' + esc(c.name) + '</span></button><button type="button" class="gh" aria-pressed="false" aria-label="' + esc(c.name) + ' see-through" title="See-through">' + ICON_GHOST + '</button>';
    ul.appendChild(li); c.row = li; c.chk = li.firstChild; c.ghBtn = li.lastChild;
  });
  listEl.appendChild(ul);
});
const NAC = ['inlet', 'fancowl', 'reverser', 'corecowl'], ALLID = comps.map(c => c.id), without = (a, b) => a.filter(x => b.indexOf(x) < 0);
const PRESETS = [
  { id: 'cut', name: 'Cutaway', vis: without(ALLID, ['pylon']), ghost: [], wedge: 90, dir: 'home' },
  { id: 'full', name: 'Complete', vis: ALLID, ghost: [], wedge: 0, dir: 'home' },
  { id: 'glass', name: 'Glass nacelle', vis: without(ALLID, ['pylon']), ghost: NAC.concat(['fancase']), wedge: 0, dir: 'home' },
  { id: 'bare', name: 'No nacelle', vis: without(ALLID, NAC.concat(['pylon'])), ghost: [], wedge: 0, dir: 'home' },
  { id: 'core', name: 'Core engine', vis: ['hpc', 'comb', 'hpt', 'n2'], ghost: [], wedge: 90, dir: 'core' },
  { id: 'sys', name: 'Systems', vis: without(ALLID, NAC.concat(['pylon'])), ghost: [], wedge: 0, dir: 'sys', lblSys: true },
  { id: 'n1', name: 'N1 spool', vis: ['spinner', 'fan', 'booster', 'n1', 'lpt'], ghost: [], wedge: 0, rotOnly: true, dir: 'rotor' },
  { id: 'n2', name: 'N2 spool', vis: ['hpc', 'n2', 'hpt'], ghost: [], wedge: 0, rotOnly: true, dir: 'rotor' },
  { id: 'ex', name: 'Exploded', vis: without(ALLID, ['pylon']), ghost: [], wedge: 0, explode: 1, dir: 'exp' }
];
const presetEl = $('presets');
PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.dataset.p = p.id; b.setAttribute('aria-pressed', 'false'); presetEl.appendChild(b); p.btn = b; });
function setWedge(w) { S.wedge = w; applyCut(); syncUI(); }
function setAx(s) { S.ax = s; syncUI(); dirty = true; }
function runPreset(p, dur) {
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.rotOnly = !!p.rotOnly; S.iso = null; S.preset = p.id; S.cutRot = false; S.ax = null; S.wedge = p.wedge; S.lblSys = !!p.lblSys;
  if (REDUCED || dur === 0) { S.explode = p.explode || 0; S.exTo = null; } else S.exTo = p.explode || 0;
  applyExplode(); applyVis();
  goView(p.dir, dur);
}
presetEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; runPreset(PRESETS.filter(p => p.id === b.dataset.p)[0]); });
$('rotOnly').addEventListener('click', () => { S.rotOnly = false; S.preset = null; applyVis(); });
listEl.addEventListener('change', e => { const li = e.target.closest('.row'); if (!li) return; byId[li.dataset.id].vis = e.target.checked; S.iso = null; S.preset = null; applyVis(); });
listEl.addEventListener('click', e => {
  const gb = e.target.closest('[data-g]');
  if (gb) { const ids = CATS[+gb.dataset.g][1], any = ids.some(id => byId[id].vis); ids.forEach(id => { byId[id].vis = !any; }); S.iso = null; S.preset = null; applyVis(); return; }
  const li = e.target.closest('.row'); if (!li) return; const c = byId[li.dataset.id];
  if (e.target.closest('.gh')) { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); S.preset = null; applyVis(); }
  else if (e.target.closest('.nm')) select(c, true);
});
/* Bedienhilfe im Reiter Info */
$('howTo').innerHTML = [
  ['Checkbox', 'Show or hide a part'], ['Half circle', 'Make a part see-through'],
  ['Longitudinal cut', 'Cut a wedge out of the static parts, and if you like out of the rotors too (View)'],
  ['Cross-section', 'Slide a cutting plane across the engine axis (View)'],
  ['Run', 'Start the engine, set thrust, deploy the reverser'],
  ['Scale', 'A person 1.80 m tall stands in front of the intake for size' + (TOUCH ? '' : '; key G shows or hides it') + '. As on the Boeing 777-9, the ground is about 85 cm below the nacelle'],
  [TOUCH ? 'Double tap' : 'Double-click', 'The camera moves close to the part'],
  [TOUCH ? 'Hide menu' : 'Key M', 'Hide or show the menu; the engine then fills the whole screen']
].map(r => '<li><b>' + r[0] + '</b><span>' + r[1] + '</span></li>').join('');
if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
function renderInfo() {
  const c = S.sel;
  if (!c) { infoEl.innerHTML = ''; return; }
  const sp = c.spool === 1 ? '<span class="n1">turns with N1</span>' : c.spool === 2 ? '<span class="n2">turns with N2</span>' : '<span>static</span>';
  infoEl.innerHTML = '<div class="card selc"><div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Clear selection" title="Clear selection">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span>' + sp + '<span>' + esc(c.cat) + '</span></p><p class="occ" hidden>Hidden behind other parts right now. «Show alone» shows the part by itself.</p><p class="txt">' + esc(c.text) + '</p>' +
    (c.facts.length ? '<dl class="facts">' + c.facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') +
    (c.parts.length ? '<h3>Components</h3><ul class="parts">' + c.parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    '<div class="acts"><button type="button" class="btn" data-act="focus">Zoom to part</button><button type="button" class="btn" data-act="iso"></button><button type="button" class="btn" data-act="ghost"></button><button type="button" class="btn" data-act="hide"></button></div></div>';
  syncActs(); syncSeen();
}
function syncSeen() { const el = infoEl.querySelector('.occ'), c = S.sel; if (el && c) el.hidden = !c.vis || c.seen !== false; }
function syncActs() {
  const c = S.sel; if (!c) return;
  const q = a => infoEl.querySelector('[data-act="' + a + '"]');
  if (!q('iso')) return;
  q('iso').textContent = S.iso && S.iso.c === c ? 'Show all again' : 'Show alone'; q('iso').setAttribute('aria-pressed', !!(S.iso && S.iso.c === c));
  q('ghost').textContent = c.ghost ? 'Show solid' : 'See-through'; q('ghost').setAttribute('aria-pressed', c.ghost);
  q('hide').textContent = c.vis ? 'Hide' : 'Show';
}
infoEl.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'), c = S.sel; if (!b || !c) return;
  const a = b.dataset.act;
  if (a === 'close') { select(null); return; }
  if (a === 'focus') { if (!c.vis) { c.vis = true; applyVis(); } focusComp(c); return; }
  if (a === 'iso') { if (S.iso && S.iso.c === c) { comps.forEach((x, i) => { x.vis = S.iso.prev[i]; }); S.iso = null; } else { S.iso = { c, prev: S.iso ? S.iso.prev : comps.map(x => x.vis) }; comps.forEach(x => { x.vis = x === c; }); } }
  if (a === 'ghost') { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); }
  if (a === 'hide') { c.vis = !c.vis; S.iso = null; }
  S.preset = null; applyVis();
});
/* quiet: Auswahl aus einer Lektion, ohne den Reiter zu wechseln */
function showInfo() {
  Rahmen.show('parts', true);
  requestAnimationFrame(() => { const side = document.querySelector('.ar-panel[data-panel=parts]'); if (!PHONE.matches && side) side.scrollTop = Math.max(0, infoEl.offsetTop - side.offsetTop - 12); });
}
function select(c, fromList, quiet) {
  const prev = S.sel; if (prev === c) { if (c && !quiet) showInfo(); return; }
  S.sel = c || null; S.selT = performance.now();
  if (prev) emissive(prev);
  if (c) emissive(c);
  renderInfo(); syncUI(); dirty = true;
  if (c && !fromList && !quiet) showInfo();
}
function syncUI() {
  comps.forEach(c => { c.chk.checked = c.vis; c.row.classList.toggle('off', !c.vis); c.row.classList.toggle('sel', S.sel === c); c.ghBtn.setAttribute('aria-pressed', c.ghost); });
  CATS.forEach(g => { g.btn.textContent = g[1].some(id => byId[id].vis) ? 'Hide all' : 'Show all'; });
  PRESETS.forEach(p => p.btn.setAttribute('aria-pressed', S.preset === p.id));
  $('rotOnly').classList.toggle('on', S.rotOnly);
  document.querySelectorAll('#wedgeSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === S.wedge));
  $('cutRot').checked = S.cutRot; $('cutRot').disabled = S.wedge === 0;
  document.querySelectorAll('#lblSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.lbl));
  $('flowBtn').checked = S.flow; $('figBtn').checked = S.fig;
  $('axBtn').checked = S.ax != null; $('axS').disabled = S.ax == null;
  $('axOut').textContent = S.ax == null ? 'off' : region(S.ax) + ' · ' + fmt(S.ax, 2) + ' m';
  $('exS').value = Math.round(S.explode * 100); $('exOut').textContent = Math.round(S.explode * 100) + ' %';
  syncActs();
}
function region(s) {
  const R = [[INL.sL, 'Intake lip'], [-0.05, 'Intake'], [X.split, 'Fan'], [X.boo1, 'Booster'], [X.hpc0, 'Fan-Rahmen'], [X.hpc1, 'High-pressure compressor'], [X.hpt0, 'Combustor'], [X.hpt1, 'High-pressure turbine'], [X.lpt0, 'Turbine intermediate case'], [X.lpt1, 'Low-pressure turbine'], [X.trf1, 'Turbine rear frame'], [X.noz, 'Core nozzle']];
  for (let i = 0; i < R.length; i++) if (s < R[i][0]) return R[i][1];
  return 'Exhaust cone';
}

/* ---------- Ansichtsleiste ---------- */
$('wedgeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.preset = null; setWedge(+b.dataset.w); } });
$('cutRot').addEventListener('change', e => { S.cutRot = e.target.checked; applyCut(); syncUI(); });
$('axBtn').addEventListener('change', e => { setAx(e.target.checked ? +$('axS').value / 100 : null); });
$('axS').addEventListener('input', e => { setAx(+e.target.value / 100); });
$('exS').addEventListener('input', e => { S.exTo = null; S.explode = +e.target.value / 100; S.preset = null; applyExplode(); syncUI(); });
/* nach dem Loslassen des Reglers nachführen, falls Teile aus dem Bild gewandert sind oder alles winzig geworden ist */
$('exS').addEventListener('change', () => { const d = _v.copy(camera.position).sub(controls.target), cur = d.length(), f = fitPose([d.x, d.y, d.z]); if (f && (f.D > cur * 1.03 || f.D < cur * 0.6)) flyTo(f.pos, f.tgt); });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.lbl = b.dataset.l; if (S.lbl === 'stationen' && S.wedge === 0 && S.ax == null) { S.preset = null; setWedge(90); } syncUI(); dirty = true; } });
$('flowBtn').addEventListener('change', e => { S.flow = e.target.checked; syncUI(); dirty = true; });
$('figBtn').addEventListener('change', e => { reframe(() => { S.fig = e.target.checked; }); syncUI(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });

/* ---------- Triebwerksbedienung ---------- */
const G = { n1: $('gN1'), egt: $('gEGT'), n2: $('gN2'), ff: $('gFF') }, gTxt = {}, gW = {};
function gauge(k, txt, frac) {
  if (gTxt[k] !== txt) { gTxt[k] = txt; G[k].querySelector('.gv').textContent = txt; }
  const w = Math.round(clamp(frac, 0, 1) * 1000) / 10; if (gW[k] !== w) { gW[k] = w; G[k].querySelector('.gb i').style.width = w + '%'; }
}
const chipEls = {}; document.querySelectorAll('#chips span').forEach(s => { chipEls[s.dataset.k] = s; });
let phaseTxt = '', masterTxt = '', leverTxt = '';
function syncEngineUI() {
  gauge('n1', fmt(E.n1 * 100, 1), E.n1 / 1.1); gauge('egt', fmt(E.egt, 0), E.egt / 1200); gauge('n2', fmt(E.n2 * 100, 1), E.n2 / 1.2); gauge('ff', fmt(Math.round(E.ff / 10) * 10, 0), E.ff / 14000);
  const on = { sav: E.sav, ign: E.ign, fuel: E.fuel, vbv: E.vbv > 0.05, vsv: E.vsvSet >= 0 && E.vsvSet < 0.15, rev: E.rev > 0.02 };
  for (const k in on) chipEls[k].classList.toggle('on', !!on[k]);
  const P = clamp((E.n1 - IDLE1) / SPAN1, 0, 1);
  let ph, cls = 'pill';
  if (E.master && !E.lit) { ph = E.fuel ? 'Light-up' : 'Starting'; cls += ' start'; }
  else if (E.starting) { ph = 'Spooling up'; cls += ' start'; }
  else if (E.lit) { ph = E.rev > 0.5 ? 'Reverse thrust' : P < 0.015 ? 'Idle' : 'Thrust ' + Math.round(P * 100) + ' %'; cls += ' run'; }
  else ph = E.n2 > 0.002 ? 'Spooling down' : 'Off';
  if (ph !== phaseTxt) { phaseTxt = ph; $('phase').textContent = ph; $('phase').className = cls; }
  const mt = E.master ? 'Shut down engine' : 'Start engine';
  if (mt !== masterTxt) { masterTxt = mt; $('master').textContent = mt; $('master').classList.toggle('prim', !E.master); }
  const L = E.lever;
  const lt = E.revCmd ? (L < 0.02 ? 'Reverse idle' : L > 0.98 ? 'Maximum reverse' : 'Reverse thrust ' + Math.round(L * 100) + ' %')
    : L < 0.02 ? 'Idle' : L > 0.985 ? 'Take-off thrust, N1 target 100 %' : 'N1 target ' + Math.round(n1Cmd() * 100) + ' %';
  if (lt !== leverTxt) { leverTxt = lt; $('leverOut').textContent = lt; }
}
$('master').addEventListener('click', () => { E.master = !E.master; if (!E.master) { E.lever = 0; $('lever').value = 0; } dirty = true; });
$('revBtn').addEventListener('click', () => { E.revCmd = E.revCmd ? 0 : 1; E.lever = 0; $('lever').value = 0; $('revBtn').setAttribute('aria-pressed', !!E.revCmd); $('ticks').style.visibility = E.revCmd ? 'hidden' : 'visible'; dirty = true; });
$('lever').addEventListener('input', e => { E.lever = +e.target.value / 100; });
$('lever').addEventListener('change', e => { e.target.value = Math.round(E.lever * 100); });

/* ---------- Luftstrom: Punkte mit Schweif, blau = kalte Luft, gelb bis rot = heisses Gas ---------- */
const FLOW = (function () {
  const NC = 800, NB = 1700, N = NC + NB;
  const hp = new Float32Array(N * 3), hc = new Float32Array(N * 4), lp = new Float32Array(N * 6), lc = new Float32Array(N * 8);
  const ph = new Float32Array(N), rv = new Float32Array(N), th = new Float32Array(N), sp = new Float32Array(N), rx = new Float32Array(N);
  for (let i = 0; i < N; i++) { ph[i] = Math.random(); rv[i] = Math.random(); th[i] = Math.random(); sp[i] = 0.75 + Math.random() * 0.5; rx[i] = Math.random(); }
  const gH = new T.BufferGeometry(); gH.setAttribute('position', new T.BufferAttribute(hp, 3)); gH.setAttribute('color', new T.BufferAttribute(hc, 4));
  const gL = new T.BufferGeometry(); gL.setAttribute('position', new T.BufferAttribute(lp, 3)); gL.setAttribute('color', new T.BufferAttribute(lc, 4));
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 64;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const mH = new T.PointsMaterial({ size: 0.036, map: new T.CanvasTexture(cvs), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, toneMapped: false });
  const mL = new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });
  const grp = new T.Group(), pts = new T.Points(gH, mH), lns = new T.LineSegments(gL, mL);
  pts.frustumCulled = lns.frustumCulled = false; pts.renderOrder = 4; lns.renderOrder = 3; grp.add(lns, pts); grp.visible = false; scene.add(grp);
  /* Stromröhren: Innen- und Aussenradius über der Achse */
  const RSPL = fTipF(X.split), RNOZ = fNozI(X.noz), RLIP = fByO(X.lip), RFNZ = fByO(X.fnz);
  const cIn = s => s < X.plug ? fHub(s) : 0;
  const cOut = s => s < -0.9 ? 0.91 : s < X.split ? lerp(0.91, RSPL, sstep(-0.9, X.split, s)) : s <= X.noz ? fTip(s) : Math.max(0.5, RNOZ - 0.05 * (s - X.noz));
  const bIn = s => s < X.split ? cOut(s) + 0.01 : s <= X.noz ? fByI(s) : Math.max(0.5, fByI(X.noz) - 0.05 * (s - X.noz));
  const bOut = s => s < X.lip ? RLIP + 0.2 * (X.lip - s) : s <= X.fnz ? fByO(s) : RFNZ - 0.04 * (s - X.fnz);
  const CS = [-2.5, 8.0], BS = [-2.5, 7.3];
  const stops = [[-2.5, 0x4fb0f0], [0.5, 0x4fb0f0], [1.15, 0x55c8ea], [X.hpc0, 0x5fd9c4], [X.hpc1, 0xf2d060], [3.1, 0xffa030], [X.hpt0, 0xff6a20], [X.lpt0, 0xff7a2a], [X.trf1, 0xf08a3a], [8.0, 0xc07a4a]].map(q => [q[0], lin(q[1])]);
  const LUT = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const s = CS[0] + (CS[1] - CS[0]) * i / 255; let k = 0; while (k < stops.length - 2 && s > stops[k + 1][0]) k++;
    const a = stops[k], b = stops[k + 1], t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    LUT[i * 3] = lerp(a[1].r, b[1].r, t); LUT[i * 3 + 1] = lerp(a[1].g, b[1].g, t); LUT[i * 3 + 2] = lerp(a[1].b, b[1].b, t);
  }
  const CB = lin(0x3aa0f0), CR = lin(0x7fd0ff), o = { s: 0, r: 0, f: 0 };
  let REV = false;
  /* Der Strom wird nur gezeichnet, wo das Bauteil sichtbar ist, das ihn führt. Dahinter läuft er als kurzer Freistrahl aus */
  const SEGC = [[-9, X.fcA, ['inlet']], [X.fcA, X.split, ['fan', 'fancase']], [X.split, X.boo1, ['booster']], [X.boo1, X.hpc0, ['fanhub']], [X.hpc0, X.hpc1, ['hpc']], [X.hpc1, X.hpt0, ['comb']], [X.hpt0, X.hpt1, ['hpt']], [X.hpt1, X.lpt0, ['tcf']], [X.lpt0, X.lpt1, ['lpt']], [X.lpt1, X.trf1, ['trf']], [X.trf1, 14, ['nozzle']]];
  const SEGB = [[-9, X.fcA, ['inlet']], [X.fcA, X.fcB, ['fan', 'fancase']], [X.fcB, X.ogv1, ['ogv']], [X.ogv1, 14, ['reverser', 'corecowl']]];
  const vC = new Float32Array(256), vB = new Float32Array(256);
  function hostLut(lut, segs, R) {
    lut.fill(0);
    segs.forEach(g => {
      if (!g[2].some(id => byId[id].vis)) return;
      for (let i = 0; i < 256; i++) { const s = R[0] + (R[1] - R[0]) * i / 255, f = s < g[0] ? 1 - (g[0] - s) / 0.5 : s > g[1] ? 1 - (s - g[1]) / 0.95 : 1; if (f > lut[i]) lut[i] = f; }
    });
  }
  function sr(i, p) {
    if (i < NC) { const s = CS[0] + (CS[1] - CS[0]) * p, ri = cIn(s), ro = cOut(s); o.s = s; o.r = Math.sqrt(lerp(ri * ri, ro * ro, 0.04 + 0.92 * rv[i])); o.f = sstep(0, 0.07, p) * (1 - sstep(0.86, 1, p)); return; }
    if (REV && p > 0.62) {
      const sx = lerp(TR.cas[0], TR.cas[1], rx[i]), t = (p - 0.62) / 0.38, ri = bIn(sx), ro = bOut(sx), r0 = Math.sqrt(lerp(ri * ri, ro * ro, 0.04 + 0.92 * rv[i]));
      o.r = lerp(r0, 3.75, Math.pow(t, 0.85)); o.s = sx - 1.8 * Math.pow(t, 1.5); o.f = 1 - sstep(0.8, 1, p); return;
    }
    const q = REV ? p / 0.62 : p, s1 = REV ? lerp(TR.cas[0], TR.cas[1], rx[i]) : BS[1], s = BS[0] + (s1 - BS[0]) * q, ri = bIn(s), ro = bOut(s);
    o.s = s; o.r = Math.sqrt(lerp(ri * ri, ro * ro, 0.04 + 0.92 * rv[i])); o.f = sstep(0, 0.07, p) * (REV ? 1 : 1 - sstep(0.86, 1, p));
  }
  function update(dt) {
    const vis = S.flow && !S.rotOnly && S.explode < 0.02 && (E.n1 > 0.004 || E.n2 > 0.02);
    grp.visible = vis; if (!vis) return;
    hostLut(vC, SEGC, CS); hostLut(vB, SEGB, BS); const revOn = byId.reverser.vis ? 1 : 0, kC = 255 / (CS[1] - CS[0]), kB = 255 / (BS[1] - BS[0]);
    const w = S.wedge, D = PI / 180, aA = (360 - w + 0.8) * D, aB = 359.2 * D, band = Math.min(5.5, w / 2 - 1) * D;
    _v.copy(camera.position).sub(controls.target).normalize();
    const fA = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aA) + _v.z * Math.cos(aA))), fB = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aB) + _v.z * Math.cos(aB)));
    const vc = (0.42 + 2.4 * E.n2) * dt / (CS[1] - CS[0]), vb = (0.3 + 4.6 * E.n1) * dt / (BS[1] - BS[0]);
    const ac = clamp(E.n2 * 3, 0, 1), ab = clamp(E.n1 * 6, 0, 1), tc = 0.016 + 0.02 * E.n2, tb = 0.014 + 0.034 * E.n1;
    REV = E.rev > 0.5;
    for (let i = 0; i < N; i++) {
      const core = i < NC; let p = ph[i] + (core ? vc : vb) * sp[i]; if (p >= 1) { p -= 1; rv[i] = Math.random(); th[i] = Math.random(); } ph[i] = p;
      const t2 = th[i] * 2, a = w <= 0 ? th[i] * TAU : t2 < 1 ? aA + band * t2 : aB - band * (t2 - 1), cs = Math.cos(a), sn = Math.sin(a), j3 = i * 3, j4 = i * 4, j6 = i * 6, j8 = i * 8;
      sr(i, p); const s = o.s, r = o.r, hv = core ? vC[clamp(((s - CS[0]) * kC + 0.5) | 0, 0, 255)] : REV && p > 0.62 ? revOn : vB[clamp(((s - BS[0]) * kB + 0.5) | 0, 0, 255)];
      const al = o.f * hv * (t2 < 1 ? fA : fB) * (core ? ac : ab) * (0.3 + 0.7 * sstep(-1.6, 0.6, s));
      let cr, cg, cb;
      if (core) { const li = clamp(((s - CS[0]) / (CS[1] - CS[0]) * 255) | 0, 0, 255) * 3; cr = LUT[li]; cg = LUT[li + 1]; cb = LUT[li + 2]; }
      else if (REV && p > 0.62) { cr = CR.r; cg = CR.g; cb = CR.b; } else { cr = CB.r; cg = CB.g; cb = CB.b; }
      hp[j3] = s; hp[j3 + 1] = r * cs; hp[j3 + 2] = -r * sn; hc[j4] = cr; hc[j4 + 1] = cg; hc[j4 + 2] = cb; hc[j4 + 3] = al;
      lp[j6] = s; lp[j6 + 1] = r * cs; lp[j6 + 2] = -r * sn; lc[j8] = cr; lc[j8 + 1] = cg; lc[j8 + 2] = cb; lc[j8 + 3] = al * 0.9;
      sr(i, Math.max(0, p - (core ? tc : tb)));
      lp[j6 + 3] = o.s; lp[j6 + 4] = o.r * cs; lp[j6 + 5] = -o.r * sn; lc[j8 + 4] = cr; lc[j8 + 5] = cg; lc[j8 + 6] = cb; lc[j8 + 7] = 0;
    }
    gH.attributes.position.needsUpdate = gH.attributes.color.needsUpdate = gL.attributes.position.needsUpdate = gL.attributes.color.needsUpdate = true;
  }
  return { update, grp, cIn, cOut, bIn, bOut };
})();

/* ---------- Was ist im Bild wirklich zu sehen? Hilfsbild mit Bauteilnummer und Tiefe je Bildpunkt ---------- */
const VISB = (function () {
  const BW = 300, N = comps.length;
  const VS = '#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <begin_vertex>\n\t#include <project_vertex>\n\t#include <clipping_planes_vertex>\n}';
  const FS = 'uniform float uId;\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\t#include <clipping_planes_fragment>\n\tfloat z = gl_FragCoord.z * 255.0;\n\tgl_FragColor = vec4( uId, floor( z ) / 255.0, fract( z ), 1.0 );\n}';
  const mk = i => new T.ShaderMaterial({ uniforms: { uId: { value: (i + 1) / 255 } }, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, clipping: true });
  const meshes = [], others = [];
  scene.traverse(o => { if (o.userData.occ) return; if (o.isMesh && o.userData.cid) meshes.push(o); else if (o.isMesh || o.isLine || o.isPoints) others.push(o); });
  comps.forEach((c, i) => { c.idm = [mk(i), mk(i), mk(i), mk(i)]; c.seen = false; c.dyn = null; c.cur = c.anchorV.clone(); });
  const NX = new Float32Array(N), NY = new Float32Array(N), cnt = new Int32Array(N), bA = new Float32Array(N), bI = new Float32Array(N), bJ = new Float32Array(N), pA = new Int32Array(N), pI = new Int32Array(N), pJ = new Int32Array(N), X0 = new Int32Array(N), X1 = new Int32Array(N), Y0 = new Int32Array(N), Y1 = new Int32Array(N), ZS = new Float64Array(N), ZN = new Float64Array(N), sv = [];
  /* Das Hilfsbild wird ausgelesen, ohne auf die Grafikkarte zu warten (WebGL 2): das Ergebnis kommt ein, zwei Bilder später
     und gehört zum Kamerastand vcam. Ohne WebGL 2 wird wie früher sofort gelesen */
  const gl = renderer.getContext(), GL2 = !!(renderer.capabilities.isWebGL2 && gl.fenceSync && gl.getBufferSubData), vcam = camera.clone(), ncam = camera.clone();
  let rt = null, buf = null, w = 0, h = 0, pbo = null, sync = null, cost = 0;
  const depth = j => (buf[j + 1] + buf[j + 2] / 255) / 255;
  function run() {
    const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return true;
    if (sync) return false;
    const t0 = performance.now();
    const nh = Math.max(16, Math.round(BW * H / W));
    if (!rt || nh !== h) { if (rt) rt.dispose(); w = BW; h = nh; rt = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); buf = new Uint8Array(w * h * 4); }
    sv.length = 0;
    for (let i = 0; i < meshes.length; i++) {
      const o = meshes[i], c = byId[o.userData.cid], rm = o.material; sv.push(rm, o.visible);
      if (o.userData.nopick || c.ghost) { o.visible = false; continue; }
      const pl = rm.clippingPlanes, cl = pl && pl.length ? 1 : 0, im = c.idm[cl + (o.isInstancedMesh ? 2 : 0)];
      if (cl) { im.clippingPlanes = pl; im.clipIntersection = rm.clipIntersection; }
      o.material = im;
    }
    for (let i = 0; i < others.length; i++) { sv.push(others[i].visible); others[i].visible = false; }
    FIG.occ.visible = figSeenBy(camera);
    (GL2 ? ncam : vcam).copy(camera, false);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
    if (GL2) {
      if (!pbo) pbo = gl.createBuffer();
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, w * h * 4, gl.STREAM_READ);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    } else renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
    renderer.setRenderTarget(null);
    for (let i = 0; i < meshes.length; i++) { meshes[i].material = sv[2 * i]; meshes[i].visible = sv[2 * i + 1]; }
    for (let i = 0; i < others.length; i++) others[i].visible = sv[2 * meshes.length + i];
    FIG.occ.visible = false;
    if (!GL2) analyse();
    cost = performance.now() - t0; return true;
  }
  /* jedes Bild nachsehen, ob das Hilfsbild fertig ist */
  function poll() {
    if (!sync) return;
    const st = gl.clientWaitSync(sync, 0, 0); if (st === gl.TIMEOUT_EXPIRED) return;
    gl.deleteSync(sync); sync = null; if (st === gl.WAIT_FAILED) return;
    const t0 = performance.now();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, buf); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    vcam.copy(ncam, false); analyse(); cost += performance.now() - t0;
  }
  function near(v, id) {
    _v.copy(v).project(vcam); const px = Math.round((_v.x * 0.5 + 0.5) * w - 0.5), py = Math.round((_v.y * 0.5 + 0.5) * h - 0.5);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = px + dx, y = py + dy; if (x >= 0 && x < w && y >= 0 && y < h && buf[(y * w + x) * 4] === id) return true; }
    return false;
  }
  /* freier Punkt im Raum: liegt nichts davor? */
  function free(v) {
    const d = vcam.position.distanceTo(v), tol = 2.5e-5 + 0.05 * vcam.near / (d * d);
    _v.copy(v).project(vcam); if (_v.z < -1 || _v.z > 1) return false;
    const px = Math.round((_v.x * 0.5 + 0.5) * w - 0.5), py = Math.round((_v.y * 0.5 + 0.5) * h - 0.5), zp = _v.z * 0.5 + 0.5;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = px + dx, y = py + dy; if (x < 0 || x >= w || y < 0 || y >= h) continue; const j = (y * w + x) * 4; if (!buf[j] || zp <= depth(j) + tol) return true; }
    return false;
  }
  function analyse() {
    for (let k = 0; k < N; k++) { const c = comps[k]; _v.copy(c.anchorV).add(c.off).project(vcam); NX[k] = (_v.x * 0.5 + 0.5) * w - 0.5; NY[k] = (_v.y * 0.5 + 0.5) * h - 0.5; cnt[k] = 0; bA[k] = bI[k] = bJ[k] = 1e12; pA[k] = pI[k] = pJ[k] = -1; X0[k] = Y0[k] = 1e9; X1[k] = Y1[k] = -1; ZS[k] = 0; ZN[k] = 1e9; }
    const w8 = 8 * w, w20 = 20 * w, fn2 = 2 * vcam.far * vcam.near, fpn = vcam.far + vcam.near, fmn = vcam.far - vcam.near;
    for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) {
      const id = buf[j]; if (!id || id > N) continue; const k = id - 1; cnt[k]++;
      if (x < X0[k]) X0[k] = x; if (x > X1[k]) X1[k] = x; if (y < Y0[k]) Y0[k] = y; if (y > Y1[k]) Y1[k] = y; const zl = fn2 / (fpn - (depth(j) * 2 - 1) * fmn); ZS[k] += zl; if (zl < ZN[k]) ZN[k] = zl;
      const dx = x - NX[k], dy = y - NY[k], d = dx * dx + dy * dy;
      if (d < bA[k]) { bA[k] = d; pA[k] = j; }
      if (d < bI[k] && x > 1 && x < w - 2 && y > 1 && y < h - 2 && buf[j - 8] === id && buf[j + 8] === id && buf[j - w8] === id && buf[j + w8] === id) { bI[k] = d; pI[k] = j; }
      if (d < bJ[k] && x > 4 && x < w - 5 && y > 4 && y < h - 5 && buf[j - 20] === id && buf[j + 20] === id && buf[j - w20] === id && buf[j + w20] === id) { bJ[k] = d; pJ[k] = j; }
    }
    comps.forEach((c, k) => {
      if (c.ghost) { c.seen = c.vis; c.dyn = null; return; }
      c.seen = cnt[k] >= 5;
      if (!c.seen || bA[k] <= 4) { c.dyn = null; return; }                  // Soll-Ankerpunkt ist zu sehen: höchstens zwei Bildpunkte daneben, so prüft es auch near()
      if (c.dyn && near(_v.copy(c.dyn).add(c.off), k + 1)) return;          // bisheriger Ersatzpunkt ist noch zu sehen
      const j = pJ[k] >= 0 ? pJ[k] : pI[k] >= 0 ? pI[k] : pA[k], q = j / 4, x = q % w, y = (q - x) / w;
      _v.set((x + 0.5) / w * 2 - 1, (y + 0.5) / h * 2 - 1, depth(j) * 2 - 1).unproject(vcam).sub(c.off);
      c.dyn = (c.dyn || new T.Vector3()).copy(_v);
    });
    /* Stationen sitzen auf der Schnittfläche bei 12 Uhr; ist der Punkt dort verdeckt, weicht das Schild auf eine andere Schnittfläche aus */
    STN.forEach(q => { let v = free(q.cv[0]) ? q.cv[0] : free(q.v) ? q.v : null; for (let i = 1; i < 4 && !v; i++) if (free(q.cv[i])) v = q.cv[i]; q.seen = !!v; if (v) q.v = v; });
    /* Masslinie der Figur: nur zeigen, wenn sie von oben bis unten frei steht */
    if (figSeenBy(vcam)) { figDim(vcam, FIGL.to, _fa, _fb); FIGL.seen = free(_fa) && free(_fb) && free(_fa.lerp(_fb, 0.5)); } else FIGL.seen = false;
    syncSeen();
  }
  /* was von einem Bauteil im letzten Durchgang zu sehen war: Mittelpunkt im Raum und Ausdehnung quer zur Blickrichtung */
  function bounds(c) {
    const k = comps.indexOf(c); if (k < 0 || cnt[k] < 12) return null;
    const D = ZS[k] / cnt[k], th = Math.tan(vcam.fov * PI / 360), f = vcam.far, n = vcam.near;
    const p = new T.Vector3((X0[k] + X1[k] + 1) / w - 1, (Y0[k] + Y1[k] + 1) / h - 1, (f + n - 2 * f * n / D) / (f - n)).unproject(vcam);
    return { p, w: (X1[k] - X0[k] + 1) / w * 2 * D * th * vcam.aspect, h: (Y1[k] - Y0[k] + 1) / h * 2 * D * th, dz: D - ZN[k] };
  }
  function probe(v) { _v.copy(v).project(vcam); const px = Math.round((_v.x * 0.5 + 0.5) * w - 0.5), py = Math.round((_v.y * 0.5 + 0.5) * h - 0.5), j = (py * w + px) * 4; return { id: buf[j] ? (comps[buf[j] - 1] || { id: 'figur' }).id : null, zb: depth(j), zp: _v.z * 0.5 + 0.5, free: free(v), px, py }; }
  return { run, poll, bounds, probe, busy: () => !!sync, cost: () => cost, at: c => near(_v.copy(c.cur).add(c.off), comps.indexOf(c) + 1) };
})();

/* ---------- Beschriftung und Stationen ---------- */
const labelsEl = $('labels'), ov = $('ov'), octx = ov.getContext('2d');
const LBL = comps.map(c => { const el = document.createElement('button'); el.type = 'button'; el.className = 'lbl'; el.textContent = SHORT[c.id] || c.name; el.dataset.id = c.id; el.tabIndex = -1; labelsEl.appendChild(el); return { c, el, w: 0, h: 0, shown: false }; });
const STN = [
  { n: '12', t: 'Fan-Eintritt', p: [-0.42, 1.30], lift: 70 }, { n: '13', t: 'Fan exit, bypass', p: [1.79, 1.43], lift: 60 },
  { n: '25', t: 'HP compressor inlet', p: [1.722, 0.33], lift: 215 }, { n: '3', t: 'HP compressor exit', p: [2.915, 0.333], lift: 75 },
  { n: '4', t: 'HP turbine inlet', p: [3.386, 0.415], lift: 118 }, { n: '45', t: 'LP turbine inlet', p: [3.99, 0.71], lift: 66 },
  { n: '5', t: 'LP turbine exit', p: [4.955, 0.875], lift: 40 }
].map(q => { const el = document.createElement('div'); el.className = 'stn'; el.innerHTML = '<b>' + q.n + '</b><span>' + esc(q.t) + '</span><em></em>'; labelsEl.appendChild(el); q.el = el; q.em = el.lastChild; q.cv = [0, 9, 6, 3].map(h => P3(q.p[0], q.p[1], h)); q.v = q.cv[0]; q.w = 0; q.h = 0; q.shown = false; q.txt = ''; return q; });
const KITL = (function () { const el = document.createElement('div'); el.className = 'lbl grp'; el.textContent = 'Accessories and systems'; labelsEl.appendChild(el); return { el, w: 0, h: 0, shown: false, kit: true }; })();
const FIGL = (function () { const el = document.createElement('div'); el.className = 'lbl dim'; el.textContent = '1.80 m'; labelsEl.appendChild(el); return { el, w: 0, h: 0, shown: false, ok: false, seen: false, side: -1, to: -1 }; })();
const KITO = ['mounts', 'bleed', 'start', 'agb', 'fuel', 'oil', 'eec', 'acc', 'ign', 'fire', 'sens'].map(id => byId[id]);
labelsEl.addEventListener('click', e => { const b = e.target.closest('button.lbl'); if (b) select(byId[b.dataset.id]); });
function stationValues() {
  /* Fan und Booster zusammen 2,22, Hochdruckverdichter 27: beim Startschub ergibt das die 60 : 1 des Gesamtdruckverhältnisses */
  const n1 = E.n1, n2 = E.n2, P = clamp((n1 - IDLE1) / SPAN1, 0, 1), p0 = 1.013, T0 = 288.15;
  const prF = 1 + 0.5 * n1 * n1, prB = 1 + 1.22 * Math.pow(n1, 1.8), prH = 1 + 26 * Math.pow(clamp((n2 - 0.2) / (IDLE2 + SPAN2 - 0.2), 0, 1), 3);
  const p25 = p0 * prB, T25 = T0 * Math.pow(prB, 0.30), p3 = p25 * prH, T3 = T25 * Math.pow(prH, 0.30);
  const p4 = p3 * 0.95, T4 = E.lit ? Math.max(T3, 1020 + 900 * Math.pow(P, 0.8)) : T3, T48 = Math.max(T0, E.egt + 273.15), p48 = p0 + (p4 - p0) * 0.2;
  const p5 = p0 * (1 + (E.lit ? 0.45 * P : 0)), T5 = Math.max(T0, T48 * Math.pow(p5 / Math.max(p48, p5), 0.22));
  return [[p0, T0], [p0 * prF, T0 * Math.pow(prF, 0.32)], [p25, T25], [p3, T3], [p4, T4], [p48, T48], [p5, T5]];
}
function measure() { LBL.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); KITL.w = KITL.el.offsetWidth; KITL.h = KITL.el.offsetHeight; FIGL.w = FIGL.el.offsetWidth; FIGL.h = FIGL.el.offsetHeight; STN.forEach(q => { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); dirty = true; });
const PRIO = ['fan', 'hpc', 'comb', 'hpt', 'lpt', 'booster', 'inlet', 'reverser', 'nozzle', 'fancowl', 'pylon', 'ogv', 'tcf', 'trf', 'n1', 'n2', 'fanhub', 'corecowl', 'fancase', 'spinner', 'brg'];
const LIFT = { fan: 40, hpc: 46, comb: 28, hpt: 66, lpt: 40, booster: 30, inlet: 30, reverser: 30, nozzle: 30, n2: 24, n1: 24, fancowl: 34, ogv: 30, fanhub: 54, tcf: 34, trf: 46, corecowl: 30, fancase: 28, spinner: 26, brg: 24 };
LBL.forEach(l => { const i = PRIO.indexOf(l.c.id); l.prio = i < 0 ? 99 : i; l.lift = LIFT[l.c.id] || 30; });
let ovK = 1, stnT = 0, barBox = null, hintBox = null, btnBox = null, visDirty = true, visT = -1e9, visGap = 240, lblAnim = false, ovT = 0, hovL = null;
function updateOverlay(now) {
  const W = stage.clientWidth, H = stage.clientHeight;
  octx.setTransform(ovK, 0, 0, ovK, 0, 0); octx.clearRect(0, 0, W, H);
  const items = [], liftK = clamp(H / 640, 0.55, 1);
  /* Abbildungsmassstab: Triebwerkslänge in Bildpunkten. Weit weg nur die Hauptteile beschriften, nah dran alle */
  _v.set(0, 0, 0).project(camera); const ax0 = _v.x * W / 2, ay0 = _v.y * H / 2; _v.set(5.69, 0, 0).project(camera);
  const zoomed = Math.hypot(_v.x * W / 2 - ax0, _v.y * H / 2 - ay0) > Math.max(760, 0.86 * W), exOn = S.explode > 0.3, cap = W < 560 ? (zoomed ? 9 : 6) : S.lblSys || zoomed || exOn ? 99 : 11;
  const dtO = clamp((now - ovT) / 1000, 0.001, 0.1), kAn = 1 - Math.exp(-dtO / 0.07); ovT = now; lblAnim = false;
  /* Grössenvergleich: Masslinie auf der Seite der Figur, die vom Triebwerk wegzeigt. Gewechselt wird erst, wenn die Figur deutlich auf der anderen Seite der Mitte steht */
  let figBox = null;
  if (figSeenBy(camera) && S.lbl !== 'aus') {
    _fr.setFromMatrixColumn(camera.matrixWorld, 0); const dC = _fr.x * (2.9 - FIG.at.x) - _fr.z * FIG.at.z;
    const to = dC > 0.8 ? -1 : dC < -0.8 ? 1 : FIGL.to; if (to !== FIGL.to) { FIGL.to = to; visDirty = true; }
    if (FIGL.side !== FIGL.to) { if (REDUCED) FIGL.side = FIGL.to; else { FIGL.side += clamp(FIGL.to - FIGL.side, -dtO / 0.09, dtO / 0.09); lblAnim = true; } }
    if (FIGL.seen) {
      figDim(camera, FIGL.side, _fa, _fb);
      _v.copy(_fa).project(camera); const x0 = (_v.x * 0.5 + 0.5) * W, y0 = (-_v.y * 0.5 + 0.5) * H, z0 = _v.z;
      _v.copy(_fb).project(camera); const x1 = (_v.x * 0.5 + 0.5) * W, y1 = (-_v.y * 0.5 + 0.5) * H;
      if (!FIGL.w) { FIGL.w = FIGL.el.offsetWidth; FIGL.h = FIGL.el.offsetHeight; }
      const lx = x1 - FIGL.w / 2, ly = y1 - 8 - FIGL.h;
      if (z0 < 1 && z0 > -1 && _v.z < 1 && _v.z > -1 && y0 - y1 > 28 && lx > 4 && lx + FIGL.w < W - 4 && ly > 4 && y0 < H - 4) {
        octx.strokeStyle = 'rgba(205,216,226,.7)'; octx.lineWidth = 1; octx.beginPath();
        octx.moveTo(x0, y0); octx.lineTo(x1, y1); octx.moveTo(x0 - 5, y0); octx.lineTo(x0 + 5, y0); octx.moveTo(x1 - 5, y1); octx.lineTo(x1 + 5, y1); octx.moveTo(x1, y1); octx.lineTo(x1, ly + FIGL.h); octx.stroke();
        FIGL.el.style.transform = 'translate(' + Math.round(lx) + 'px,' + Math.round(ly) + 'px)'; figBox = { x: lx, y: ly, w: FIGL.w, h: FIGL.h };
      }
    }
  }
  if (!!figBox !== FIGL.shown) { FIGL.shown = !!figBox; FIGL.el.style.visibility = figBox ? 'visible' : 'hidden'; }
  LBL.forEach(l => {
    /* beschriftet wird nur, was im Bild wirklich zu sehen ist; der Ankerpunkt gleitet an die sichtbare Stelle */
    const c = l.c, sel = S.sel === c, on = c.vis && c.seen && (sel || (S.lbl === 'teile' && (zoomed || (S.lblSys ? !c.label : c.label)))), tg = c.dyn || c.anchorV;
    l.ok = false;
    if (on && l.was && !REDUCED && c.cur.distanceToSquared(tg) > 1e-6) { c.cur.lerp(tg, kAn); lblAnim = true; } else c.cur.copy(tg);
    l.was = on;
    if (on) {
      _v.copy(c.cur).add(c.off).project(camera);
      if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02) items.push({ o: l, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, lift: l.lift * liftK, sel, force: sel, prio: sel ? -1 : l.prio });
    }
    if (l.sel !== sel) { l.sel = sel; l.el.classList.toggle('sel', sel); }
  });
  /* im Explosionsbild tragen die Systeme aus der Ferne ein gemeinsames Schild */
  KITL.ok = false;
  if (exOn && !zoomed && !S.lblSys && S.lbl === 'teile') {
    const kc = KITO.filter(c => c.vis && c.seen && S.sel !== c)[0];
    if (kc) { _v.copy(kc.cur).add(kc.off).project(camera); if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02) items.push({ o: KITL, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, lift: 34 * liftK, prio: 4.5 }); }
  }
  const stOn = S.lbl === 'stationen' && S.explode < 0.02;
  if (stOn && now - stnT > 220) {
    stnT = now; const sv = stationValues();
    STN.forEach((q, i) => { const tx = '≈ ' + fmt(sv[i][0], sv[i][0] < 9.95 ? 2 : 1) + ' bar · ' + fmt(Math.round((sv[i][1] - 273.15) / 5) * 5, 0) + ' °C'; if (tx !== q.txt) { q.txt = tx; q.em.textContent = tx; q.w = 0; } });
  }
  STN.forEach((q, i) => {
    q.ok = false;
    if (stOn && q.seen) { _v.copy(q.v).project(camera); if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02) items.push({ o: q, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, lift: q.lift * liftK, stn: true, force: true, prio: i }); }
  });
  items.forEach(it => { const o = it.o; if (!o.w) { o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; } });
  items.sort((a, b) => a.prio - b.prio);
  const placed = []; if (barBox) placed.push(barBox); if (hintBox) placed.push(hintBox); if (btnBox) placed.push(btnBox); if (figBox) placed.push(figBox);
  const free = (x, y, w, h) => { if (y < 4 || y + h > H - 4) return false; for (let j = 0; j < placed.length; j++) { const p = placed[j]; if (x < p.x + p.w + 6 && x + w + 6 > p.x && y < p.y + p.h + 4 && y + h + 4 > p.y) return false; } return true; };
  let nMain = 0;
  items.forEach(it => {
    if (!it.force && nMain >= cap) return;
    const o = it.o, w = o.w, h = o.h, bx = it.x - w / 2, by = it.y - it.lift - h, sx = w / 2 + 10;
    const cand = [[0, 0], [0, -h - 6], [sx, 0], [-sx, 0], [sx, -h - 6], [-sx, -h - 6], [0, -2 * h - 12], [sx, -2 * h - 12], [-sx, -2 * h - 12], [0, it.lift * 2 + h]];
    let lx = 0, ly = 0, ok = false;
    for (let k = 0; k < cand.length && !ok; k++) { lx = clamp(bx + cand[k][0], 4, Math.max(4, W - w - 4)); ly = by + cand[k][1]; ok = free(lx, ly, w, h); }
    if (!ok) { if (!it.force) return; lx = clamp(bx, 4, Math.max(4, W - w - 4)); ly = clamp(by, 4, Math.max(4, H - h - 4)); }
    placed.push({ x: lx, y: ly, w, h }); o.ok = true; o.px = lx; o.py = ly; if (!it.force) nMain++;
    o.el.style.transform = 'translate(' + Math.round(lx) + 'px,' + Math.round(ly) + 'px)';
    const hot = it.sel || it.stn, below = ly > it.y;
    octx.strokeStyle = hot ? 'rgba(255,178,36,.9)' : 'rgba(205,216,226,.55)'; octx.fillStyle = hot ? '#ffb224' : '#e3eaf0'; octx.lineWidth = 1;
    octx.beginPath(); octx.moveTo(it.x, it.y); octx.lineTo(clamp(it.x, lx + 6, lx + w - 6), below ? ly : ly + h); octx.stroke();
    octx.beginPath(); octx.arc(it.x, it.y, hot ? 3.2 : 2.4, 0, TAU); octx.fill();
  });
  LBL.forEach(l => { if (l.ok !== l.shown) { l.shown = l.ok; l.el.style.visibility = l.ok ? 'visible' : 'hidden'; } });
  if (KITL.ok !== KITL.shown) { KITL.shown = KITL.ok; KITL.el.style.visibility = KITL.ok ? 'visible' : 'hidden'; }
  STN.forEach(q => { if (q.ok !== q.shown) { q.shown = q.ok; q.el.style.visibility = q.ok ? 'visible' : 'hidden'; } });
  if (hovL && !hovL.shown) hover(null);
}

/* ---------- Auswahl im Modell ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2();
function shown(o) { while (o && o !== root) { if (!o.visible) return false; o = o.parent; } return true; }
function pick(ev) {
  const r = cv.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  let fd = Infinity; if (figSeenBy(camera)) { const fh = ray.intersectObject(FIG.mesh, false); if (fh.length) fd = fh[0].distance; }
  const hits = ray.intersectObjects(comps.filter(c => c.vis && !c.ghost).map(c => c.g), true);
  for (let i = 0; i < hits.length; i++) {
    const h = hits[i], o = h.object; if (h.distance > fd) break; if (o.userData.nopick || !o.userData.cid || !shown(o)) continue;
    if (S.ax != null && AXCUT.distanceToPoint(h.point) < 0) continue;
    const m = o.material, pl = m.clippingPlanes;
    if (pl && pl.length) { const d0 = pl[0].distanceToPoint(h.point), d1 = pl[1].distanceToPoint(h.point); if (m.clipIntersection ? (d0 < 0 && d1 < 0) : (d0 < 0 || d1 < 0)) continue; }
    return byId[o.userData.cid];
  }
  return fd < Infinity ? FIGURE : null;
}
/* Die Figur ist kein Bauteil: ein Klick auf sie erklärt nur, wozu sie dasteht */
const FIGURE = { figur: true };
function figTip() { tip('For size: the figure is 1.80 m tall. One square of the floor grid is 1 m.', 7000); }
/* Die Schilder fangen selbst keine Zeiger ab, damit Drehen und Zoomen auch auf einem Schild beginnen können. Der Treffer wird hier bestimmt */
function lblAt(e, tol) {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  for (let i = 0; i < LBL.length; i++) { const l = LBL[i]; if (l.shown && x >= l.px - tol && x <= l.px + l.w + tol && y >= l.py - tol && y <= l.py + l.h + tol) return l; }
  return null;
}
function hit(e) { const l = lblAt(e, e.pointerType && e.pointerType !== 'mouse' ? 7 : 2); return l ? l.c : pick(e); }
function hover(l) { if (l === hovL) return; if (hovL) hovL.el.classList.remove('hov'); if (l) l.el.classList.add('hov'); hovL = l; cv.classList.toggle('onlbl', !!l); }
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hover(e.buttons ? null : lblAt(e, 2)); });
cv.addEventListener('pointerleave', () => hover(null));
let pd = null;
cv.addEventListener('pointerdown', e => { pd = { x: e.clientX, y: e.clientY, t: e.timeStamp }; camAnim = null; if (hintBox) { hintBox = null; dirty = true; } $('hint').classList.add('gone'); });
let lastTap = null, tapDbl = 0;
cv.addEventListener('pointerup', e => {
  /* die Zeiten stammen aus dem Ereignis selbst, damit ein Tipp auch dann ein Tipp bleibt, wenn das Bild gerade stockt */
  if (!pd) return; const mv = Math.hypot(e.clientX - pd.x, e.clientY - pd.y), dtm = e.timeStamp - pd.t, touch = e.pointerType !== 'mouse'; pd = null;
  if (mv > (touch ? 12 : 6) || dtm > 500 || e.button !== 0) return;
  const c = hit(e), now = e.timeStamp;
  if (c === FIGURE) { lastTap = null; figTip(); return; }
  /* Doppeltipp auf dem Berührbildschirm selbst erkennen, dort kommt kein verlässliches dblclick */
  if (touch && lastTap && now - lastTap.t < 380 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { lastTap = null; tapDbl = now; if (c) { select(c); focusComp(c); } return; }
  lastTap = { t: now, x: e.clientX, y: e.clientY }; select(c);
});
cv.addEventListener('dblclick', e => { if (e.timeStamp - tapDbl < 700) return; const c = hit(e); if (c && c !== FIGURE) { select(c); focusComp(c); } });
cv.addEventListener('wheel', () => { camAnim = null; }, { passive: true });
/* ---------- Tasten: «Hide menu» (M) und «Full screen» (F) macht der gemeinsame Rahmen, Esc hebt die Auswahl auf ---------- */
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (S.sel) select(null); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const t = e.target; if (t && (t.isContentEditable || (t.tagName === 'INPUT' && t.type !== 'range' && t.type !== 'checkbox') || t.tagName === 'TEXTAREA')) return;
  if ((e.key || '').toLowerCase() === 'g') { e.preventDefault(); $('figBtn').click(); }
});
/* kurzer Hinweis im Bild (Massstab-Figur) */
function tip(text, ms) {
  const h = $('hint'); h.textContent = text; h.classList.remove('gone'); resize();
  clearTimeout(tip.t); tip.t = setTimeout(() => { h.classList.add('gone'); hintBox = null; dirty = true; }, ms);
}
controls.addEventListener('change', () => { dirty = true; });

/* ---------- Grösse und Schleife ---------- */
let pr = DPR, slowN = 0, first = true, lastW = 0, lastH = 0, lastBar = null, fitDur = 0.6;
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  /* Ändert sich die Bühne (Menü aus, Fenster, Gerät gedreht) und war die Turbine als Ganzes im Bild, wird sie neu eingepasst.
     Wer an ein Bauteil herangefahren oder weit weggezoomt hat, behält seine Kamera */
  let f0 = null, dir = null, cur = 0;
  if (lastW && (w !== lastW || h !== lastH) && !camAnim) { const d = _v.copy(camera.position).sub(controls.target); cur = d.length(); dir = [d.x, d.y, d.z]; f0 = fitPose(dir, lastW, lastH, lastBar); }
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  ovK = Math.min(window.devicePixelRatio || 1, 2); ov.width = Math.round(w * ovK); ov.height = Math.round(h * ovK); U_PX.value = pr; dirty = true;
  const sb = stage.getBoundingClientRect(), bb = $('camSeg').getBoundingClientRect();
  barBox = (bb.width && bb.top < sb.bottom && bb.bottom > sb.top && bb.left < sb.right) ? { x: bb.left - sb.left, y: bb.top - sb.top, w: bb.width, h: bb.height } : null;
  const hb = $('hint').getBoundingClientRect(); hintBox = hb.width && !$('hint').classList.contains('gone') ? { x: hb.left - sb.left, y: hb.top - sb.top, w: hb.width, h: hb.height } : null;
  const vb = $('phud').getBoundingClientRect(); btnBox = vb.width ? { x: vb.left - sb.left, y: vb.top - sb.top, w: vb.width, h: vb.height } : null;
  lastW = w; lastH = h; lastBar = barBox;
  if (f0 && cur >= f0.D * 0.85 && cur <= f0.D * 1.25) { const f1 = fitPose(dir); if (f1) flyTo(f1.pos, f1.tgt, fitDur); }
}
/* Ändert die Kameraleiste ihre Lage (Panel, Handy), Wächst sie, wird neu eingepasst, damit nichts hinter ihr verschwindet */
function barResize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h || w !== lastW || h !== lastH) return;
  const sb = stage.getBoundingClientRect(), bb = $('camSeg').getBoundingClientRect();
  const nb = (bb.width && bb.top < sb.bottom && bb.bottom > sb.top && bb.left < sb.right) ? { x: bb.left - sb.left, y: bb.top - sb.top, w: bb.width, h: bb.height } : null;
  const moved = (nb ? Math.round(nb.y) : -1) !== (lastBar ? Math.round(lastBar.y) : -1);
  let f0 = null, dir = null, cur = 0;
  if (moved && !camAnim) { const d = _v.copy(camera.position).sub(controls.target); cur = d.length(); dir = [d.x, d.y, d.z]; f0 = fitPose(dir, w, h, lastBar); }
  barBox = lastBar = nb; dirty = true;
  if (f0 && cur >= f0.D * 0.85 && cur <= f0.D * 1.25) { const f1 = fitPose(dir); if (f1) flyTo(f1.pos, f1.tgt, 0.5); }
}
if (window.ResizeObserver) { new ResizeObserver(resize).observe(stage); new ResizeObserver(barResize).observe($('camSeg')); } else window.addEventListener('resize', resize);
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000, dt = Math.min(0.05, Math.max(0, raw)); last = now;
  stepEngine(dt); stepCam(dt);
  if (S.exTo != null) { S.explode += clamp(S.exTo - S.explode, -dt / 1.1, dt / 1.1); if (Math.abs(S.exTo - S.explode) < 1e-4) { S.explode = S.exTo; S.exTo = null; } applyExplode(); syncUI(); }
  controls.update();
  const flash = S.sel && now - S.selT < 1400, pb = PARCEL.step(dt), active = engineActive() || camAnim || S.exTo != null || flash || visDirty || lblAnim || VISB.busy() || pb;
  syncEngineUI(); liveTick(now);
  if (!(active || dirty || first)) return;
  if (dirty || first || camAnim || S.exTo != null || E.rev !== E.revCmd) visDirty = true;
  comps.forEach(c => { if (c.spool) c.rot.rotation.x = -(c.spool === 1 ? E.ang1 : E.ang2); });
  SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? E.ang1 : E.ang2); });
  emissive(byId.comb); emissive(byId.hpt); if (S.sel) emissive(S.sel);
  FLOW.update(dt); PARCEL.place(); FIG.grp.visible = figSeenBy(camera);
  if (S.ax != null) { const fr = camera.position.x < S.ax; AXCUT.normal.set(fr ? 1 : -1, 0, 0); AXCUT.constant = fr ? -S.ax : S.ax; }
  renderer.clippingPlanes = []; renderer.clear(); renderer.render(bgScene, camera);
  renderer.clippingPlanes = S.ax == null ? [] : [AXCUT]; renderer.render(scene, camera);
  /* das Hilfsbild kostet einen zweiten Durchgang: höchstens viermal je Sekunde, auf langsamen Geräten seltener */
  if (visDirty && now - visT > visGap && VISB.run()) { visT = now; visDirty = false; }
  VISB.poll(); visGap = clamp(VISB.cost() * 8, 240, 1200);
  updateOverlay(now);
  dirty = false;
  if (first) { first = false; $('load').classList.add('done'); }
  /* Auflösung senken, wenn das Gerät nicht nachkommt */
  if (raw > 0.045 && pr > 1) { if (++slowN > 40) { pr = Math.max(1, pr - 0.5); slowN = 0; resize(); } } else if (slowN > 0) slowN--;
}

/* ====================== LEKTIONEN UND DIE REISE EINES LUFTTEILCHENS ====================== */
/* Richtwerte für Startschub, Standardtag auf Meereshöhe, am Boden: [Lage s in m, Druck in bar, Temperatur in °C, Geschwindigkeit in m/s].
   Lehrwerte, gerundet und plausibel aus dem Gesamtdruckverhältnis 60 : 1 und dem Verdichterdruckverhältnis 27 : 1 gerechnet; keine Herstellerdaten. */
const PG = { s0: -2.5, f0: 0.0, ex: 6.05, r0b: 1.35, r0c: 0.35, cam: [4.6, 5.8], ball: 0.066, spd: 0.0038, smin: 0.11 };
const JOURNEY = {
  core: {
    name: 'Core flow', sc: { p: 64, T: 1700, v: 450, V: 3 },
    K: [[-2.5, 1.01, 15, 10], [-1.42, 0.96, 12, 140], [0.0, 0.93, 10, 165], [0.60, 1.35, 42, 160], [1.10, 2.3, 100, 150], [1.72, 2.25, 100, 135],
      [2.90, 61, 735, 115], [3.0, 60, 740, 45], [3.38, 58, 1700, 150], [3.64, 13, 1160, 210], [4.02, 12, 1120, 195], [4.82, 1.5, 560, 250],
      [5.09, 1.45, 555, 240], [6.05, 1.01, 490, 410], [7.0, 1.01, 480, 390]],
    zones: [[-1.42, 0.0, 'Intake'], [0.0, 0.60, 'Fan'], [0.60, 1.10, 'LPC'], [1.10, 1.72, 'FHF'], [1.72, 2.90, 'HPC'], [2.90, 3.38, 'CC'], [3.38, 3.64, 'HPT'], [3.64, 4.02, 'TCF'], [4.02, 4.82, 'LPT'], [4.82, 6.05, 'Nozzle']],
    st: [
      [-2.5, -1.42, '0', 'In front of the engine', 'The parcel starts as still air in front of the engine. At take-off thrust the GE9X swallows about 1.7 tonnes of air every second, so much that a hazard area with a radius of 14.3 m applies in front of the intake. As the air is sucked towards the intake it speeds up, and its pressure and temperature fall a little: what the air gains in speed, it loses in pressure (Bernoulli).'],
      [-1.42, 0.0, '1–2', 'Intake', 'The intake guides the air evenly and without swirl to the fan. In flight it works as a diffuser: the duct widens, the air slows down and its pressure rises before the fan (ram rise). On the ground at take-off it is the other way round: the fan sucks the air in, so at the fan face the pressure is slightly below ambient.'],
      [0.0, 0.60, '2–21', 'Fan', 'The 16 composite fan blades do work on the air: pressure and temperature rise. Behind the fan the flow splits at the flow splitter. About 10 parts go outside into the bypass duct and 1 part goes inside into the core (bypass ratio about 10 : 1). Our parcel takes the inner path into the core.'],
      [0.60, 1.10, '21–24', 'Booster (low-pressure compressor)', 'Three titanium booster stages on the N1 shaft pre-compress the core air. In every stage a row of rotor blades adds energy (pressure, temperature and speed rise), then a row of stator vanes slows the air again and turns the extra speed into pressure.'],
      [1.10, 1.72, '24–25', 'Fan hub frame and bleed valves', 'The gooseneck duct in the fan hub frame leads the air steeply inwards to the much smaller high-pressure compressor. At low power the variable bleed valves (VBV) open and dump booster air into the bypass duct so that the booster does not stall. They also throw sand, hail and water out of the core.'],
      [1.72, 2.90, '25–3', 'High-pressure compressor', 'Eleven stages on the N2 shaft squeeze the air about 27 times more, to roughly 60 bar at take-off: 60 times the pressure in front of the engine. Compression alone heats it to about 730 °C. The blades get shorter from stage to stage, at the exit only about 25 mm. The parcel now has the highest pressure in the engine, and the same mass of air takes up about a sixteenth of its original volume.'],
      [2.90, 3.38, '3–4', 'Diffuser and combustor', 'A diffuser first widens the duct: the air slows down so that the flame is not blown out. In the TAPS III combustor fuel and air are premixed lean, then burn continuously at almost constant pressure. Only part of the air takes part in the combustion; the rest cools the CMC liners and is mixed in at the end. The temperature jumps to about 1,700 °C, the volume more than doubles and the gas speeds up.'],
      [3.38, 3.64, '4–45', 'High-pressure turbine', 'Nozzle guide vanes of ceramic matrix composite accelerate the hot gas and turn it onto the turbine blades. Two stages take energy out of the gas to drive the high-pressure compressor through the N2 shaft, so pressure and temperature fall steeply. The blades are cooled from the inside with compressor air.'],
      [3.64, 4.02, '45', 'Turbine center frame', 'The duct leads the gas steeply outwards to the larger low-pressure turbine. Faired struts carry the bearings and lead oil and air lines through the hot gas.'],
      [4.02, 4.82, '45–5', 'Low-pressure turbine', 'Six stages take most of the remaining energy out of the gas to drive the fan and booster through the N1 shaft. The huge fan needs a lot of power, so little energy is left in the core gas behind the turbine. The pressure falls to just above ambient and the gas expands to a large volume. The exhaust gas temperature (EGT) shown in the cockpit is measured in the turbine.'],
      [4.82, 6.05, '5–9', 'Exhaust nozzle', 'The turbine rear frame straightens the flow, then the convergent nozzle around the long centre body turns the remaining pressure into speed. The gas leaves at roughly 400 m/s and ambient pressure, still hot at about 500 °C. The core jet is the fastest flow of the engine.'],
      [6.05, 7.0, '9', 'Jet', 'The parcel leaves the engine much faster than it came in. This change of momentum is the thrust: mass flow × (jet speed − intake speed). Behind the engine the hot core jet mixes with the cold bypass jet and the surrounding air.']
    ]
  },
  byp: {
    name: 'Bypass flow', sc: { p: 1.6, T: 60, v: 350, V: 1.5 },
    K: [[-2.5, 1.01, 15, 10], [-1.42, 0.96, 12, 140], [0.0, 0.93, 10, 165], [0.60, 1.45, 48, 170], [1.75, 1.43, 48, 150], [3.6, 1.4, 47, 150], [4.10, 1.01, 13, 280], [5.6, 1.01, 14, 270]],
    zones: [[-1.42, 0.0, 'Intake'], [0.0, 0.60, 'Fan'], [0.60, 1.75, 'OGV'], [1.75, 3.6, 'Duct'], [3.6, 4.10, 'Nozzle']],
    st: [
      [-2.5, 0.0, '0–2', 'Intake', 'Like every parcel, this one is drawn through the intake towards the fan. It speeds up on the way, and its pressure and temperature fall a little.'],
      [0.0, 0.60, '2–13', 'Fan', 'The fan blades raise the pressure of the outer air to about 1.45 times ambient, and the temperature rises by about 35 °C. This parcel passes outside the flow splitter into the bypass duct, together with about 10 of every 11 parts of the air.'],
      [0.60, 1.75, '13', 'Outlet guide vanes', 'The fan leaves the air spinning. The composite outlet guide vanes remove this swirl and turn the flow straight back, so that its energy goes into thrust and not into rotation. On the GE9X they also carry the loads of the fan case.'],
      [1.75, 3.6, '13–19', 'Bypass duct', 'The cold air flows between the core cowl and the reverser sleeve. Pressure and temperature hardly change. For landing, blocker doors close this duct and the cascades turn exactly this air forwards (reverse thrust).'],
      [3.6, 4.10, '19', 'Bypass nozzle', 'The duct narrows to the bypass nozzle. The pressure falls to ambient and the air accelerates to about 280 m/s. Because it expands, it also cools down again, almost to the outside temperature.'],
      [4.10, 5.6, '', 'Cold jet', 'The bypass jet is slower than the core jet, but it carries about 10 times more air. Accelerating a large mass a little is more efficient than accelerating a small mass a lot. That is why the bypass flow produces the large majority of the thrust, quietly and with low fuel burn.']
    ]
  }
};
const PCOL = { p: '#4f8dff', T: '#ff7a2a', v: '#22b573', V: '#a46be8' };
const relVol = (p, T) => ((T + 273.15) / p) / (288.15 / 1.01);
function jAt(K, s) {
  if (s <= K[0][0]) return K[0].slice(1);
  for (let i = 1; i < K.length; i++) if (s <= K[i][0]) { const a = K[i - 1], b = K[i], t = (s - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; }
  return K[K.length - 1].slice(1);
}

const PARCEL = (function () {
  const grp = new T.Group(); grp.visible = false; scene.add(grp);
  const mBall = new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, transparent: true, toneMapped: false });
  const ball = new T.Mesh(new T.SphereGeometry(1, 24, 16), mBall); ball.renderOrder = 12;
  const rim = new T.Mesh(new T.SphereGeometry(1.18, 24, 16), new T.MeshBasicMaterial({ color: 0xffffff, side: T.BackSide, depthTest: false, depthWrite: false, transparent: true, opacity: 0.9, toneMapped: false })); rim.renderOrder = 11;
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 64;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const mHalo = new T.SpriteMaterial({ map: new T.CanvasTexture(cvs), depthTest: false, depthWrite: false, transparent: true, blending: T.AdditiveBlending, toneMapped: false });
  const halo = new T.Sprite(mHalo); halo.renderOrder = 10;
  const NT = 120, tp = new Float32Array(NT * 3), tc = new Float32Array(NT * 4), gT = new T.BufferGeometry();
  gT.setAttribute('position', new T.BufferAttribute(tp, 3)); gT.setAttribute('color', new T.BufferAttribute(tc, 4));
  const trail = new T.Line(gT, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  trail.frustumCulled = false; trail.renderOrder = 9;
  grp.add(trail, halo, rim, ball);
  const TSTOPS = [[15, 0x4fb0f0], [90, 0x5fd9c4], [300, 0xf2d060], [700, 0xffa030], [1100, 0xff6a20], [1550, 0xff3d1f]].map(q => [q[0], new T.Color(q[1])]);
  const tcol = (Tc, out) => { let k = 0; while (k < TSTOPS.length - 2 && Tc > TSTOPS[k + 1][0]) k++; const a = TSTOPS[k], b = TSTOPS[k + 1]; return out.copy(a[1]).lerp(b[1], clamp((Tc - a[0]) / (b[0] - a[0]), 0, 1)); };
  const col = new T.Color(), hist = [];
  let J = null, mode = null, s = 0, playing = false, stopAt = null, follow = true, stIdx = -1, hudTxt = '', moved = false, histT = 0;
  const hud = $('phud');
  function radius(s) {
    if (mode === 'core') { const ri = FLOW.cIn(s), ro = FLOW.cOut(s); return s > PG.ex ? ro * 0.55 : (ri + ro) / 2; }
    const ri = FLOW.bIn(s), ro = FLOW.bOut(s); return s < PG.s0 + 1 ? PG.r0b : (ri + ro) / 2;
  }
  /* Lage im Bild: auf der Schnittfläche oben (z = 0), die bei einem Längsschnitt von 180° zur Kamera zeigt */
  function pos(s, out) { let r = radius(s); if (mode === 'byp' && s < PG.f0) r = lerp(PG.r0b, (FLOW.bIn(PG.f0) + FLOW.bOut(PG.f0)) / 2, sstep(PG.s0, PG.f0, s)); if (mode === 'core' && s < PG.f0) r = lerp(PG.r0c, (FLOW.cIn(PG.f0) + FLOW.cOut(PG.f0)) / 2, sstep(PG.s0, PG.f0, s)); return out.set(s, r, 0.01); }
  const P = new T.Vector3(), Q = new T.Vector3();
  function stageOf(s) { const st = J.st; for (let i = 0; i < st.length; i++) if (s < st[i][1] - 1e-6) return i; return st.length - 1; }
  function vals() { const v = jAt(J.K, s); return { p: v[0], T: v[1], v: v[2], V: relVol(v[0], v[1]) }; }
  function bar(lbl, txt, frac, c) { return '<div class="pv"><span>' + lbl + '</span><i><u style="width:' + Math.round(clamp(frac, 0, 1) * 100) + '%;--c:' + c + '"></u></i><b>' + txt + '</b></div>'; }
  function syncHud() {
    if (!J) return; const v = vals(), st = J.st[stIdx];
    const t = '<h4>' + esc(st[3]) + '<small>' + J.name + (st[2] ? ' · station ' + st[2] : '') + '</small></h4>' +
      bar('Pressure', fmt(v.p, v.p < 9.95 ? 2 : 1) + ' bar', v.p / J.sc.p, PCOL.p) + bar('Temperature', fmt(Math.round(v.T / 5) * 5, 0) + ' °C', v.T / J.sc.T, PCOL.T) +
      bar('Speed', fmt(Math.round(v.v / 5) * 5, 0) + ' m/s', v.v / J.sc.v, PCOL.v) + bar('Volume', '× ' + fmt(v.V, v.V < 1 ? 2 : 1), v.V / J.sc.V, PCOL.V);
    if (t !== hudTxt) { hudTxt = t; hud.innerHTML = t; }
  }
  function markStage() {
    const i = stageOf(s); if (i === stIdx) return; stIdx = i;
    document.querySelectorAll('#pStages .stg').forEach((el, k) => { el.classList.toggle('on', k === i); });
  }
  function syncCtl() { const b = $('pPlay'); if (b) { b.textContent = playing ? 'Pause' : (s >= J.K[J.K.length - 1][0] - 1e-3 ? 'Play again' : 'Play'); b.classList.toggle('prim', !playing); } }
  /* Kamera: seitlich auf die Schnittfläche, etwas von oben; folgt dem Teilchen, ohne das Drehen zu verhindern */
  const FDIR = new T.Vector3(0.05, 0.32, 1).normalize();
  function camGoal(out) { pos(s, Q); return out.set(Q.x + 0.18, Q.y * 0.55, 0); }
  function aim(dur) {
    if (follow) { const g = camGoal(new T.Vector3()); flyTo(g.clone().addScaledVector(FDIR, PHONE.matches ? PG.cam[1] : PG.cam[0]), g, dur); }
    else { const f = fitPose([FDIR.x, FDIR.y, FDIR.z]); if (f) flyTo(f.pos, f.tgt, dur); }
  }
  function start(m) {
    mode = m; J = JOURNEY[m]; s = J.K[0][0]; playing = !REDUCED; stopAt = null; stIdx = -1; hist.length = 0; hudTxt = '';
    grp.visible = true; hud.hidden = false; resize(); markStage(); syncHud(); syncCtl(); drawChart(); aim();
  }
  function stop() { mode = null; J = null; playing = false; grp.visible = false; hud.hidden = true; hud.innerHTML = ''; resize(); }
  function jump(i, go) {
    if (!J) return; i = clamp(i, 0, J.st.length - 1); s = J.st[i][0] + 1e-4; hist.length = 0; stopAt = go ? J.st[i][1] : null; playing = !!go && !REDUCED;
    if (REDUCED && go) s = J.st[i][1] - 1e-3;
    markStage(); syncHud(); syncCtl(); if (follow) aim(0.7); dirty = true;
  }
  function toggle() {
    if (!J) return;
    if (playing) playing = false;
    else { if (s >= J.K[J.K.length - 1][0] - 1e-3) { s = J.K[0][0]; hist.length = 0; if (follow) aim(0.7); } stopAt = null; playing = true; if (REDUCED) { s = J.K[J.K.length - 1][0]; playing = false; } }
    syncCtl(); dirty = true;
  }
  function setFollow(on) { follow = on; aim(0.8); }
  /* je Bild: weiterschieben und die Kamera mitnehmen. Gibt true zurück, solange sich etwas bewegt */
  function step(dt) {
    if (!J) return false;
    moved = false;
    if (playing) {
      const v = jAt(J.K, s)[2];
      s += dt * Math.max(PG.smin, v * PG.spd);
      const end = stopAt != null ? stopAt : J.K[J.K.length - 1][0];
      if (s >= end) { s = end - (stopAt != null ? 1e-3 : 0); playing = false; stopAt = null; syncCtl(); }
      moved = true; markStage(); syncHud(); drawMark();
    }
    if (follow && !camAnim) {
      const g = camGoal(Q), d = P.copy(g).sub(controls.target), k = 1 - Math.exp(-dt * 2.2);
      if (d.lengthSq() > 1e-7) { d.multiplyScalar(k); controls.target.add(d); camera.position.add(d); moved = true; }
    }
    return moved || playing;
  }
  /* Kugel, Lichthof und Schweif setzen (vor dem Zeichnen) */
  function place() {
    if (!J) return;
    const v = vals(); pos(s, P);
    const r = PG.ball * Math.cbrt(v.V);
    ball.position.copy(P); ball.scale.setScalar(r); rim.position.copy(P); rim.scale.setScalar(r);
    tcol(v.T, col); mBall.color.copy(col); rim.material.color.copy(col).lerp(new T.Color(0xffffff), 0.6);
    halo.position.copy(P); halo.scale.setScalar(Math.max(r * 6.5, PG.ball * 3.8)); mHalo.color.copy(col);
    const now = performance.now();
    if (moved && now - histT > 30) { histT = now; hist.push(P.x, P.y, P.z, v.T); if (hist.length > NT * 4) hist.splice(0, 4); }
    const n = hist.length / 4;
    for (let i = 0; i < NT; i++) {
      const j = Math.min(i, n - 1) * 4, a = n ? i / Math.max(1, n - 1) : 0;
      if (n) { tp[i * 3] = hist[j]; tp[i * 3 + 1] = hist[j + 1]; tp[i * 3 + 2] = hist[j + 2]; tcol(hist[j + 3], col); } else { tp[i * 3] = P.x; tp[i * 3 + 1] = P.y; tp[i * 3 + 2] = P.z; }
      tc[i * 4] = col.r; tc[i * 4 + 1] = col.g; tc[i * 4 + 2] = col.b; tc[i * 4 + 3] = i < n ? 0.85 * a : 0;
    }
    gT.setDrawRange(0, Math.max(0, Math.min(n, NT)));
    gT.attributes.position.needsUpdate = gT.attributes.color.needsUpdate = true;
  }
  /* Verlauf von Druck, Temperatur, Geschwindigkeit und Volumen über die Länge des Triebwerks */
  const CW = 340, CH = 176, X0 = 10, X1 = 330, Y0 = 30, Y1 = 150;
  const xs = s => X0 + (X1 - X0) * (s - J.K[0][0]) / (J.K[J.K.length - 1][0] - J.K[0][0]);
  function drawChart() {
    const el = $('pChart'); if (!el || !J) return;
    const K = J.K, s0 = K[0][0], s1 = K[K.length - 1][0], N = 120;
    const line = (f, c, dash) => { let d = ''; for (let i = 0; i <= N; i++) { const q = s0 + (s1 - s0) * i / N, v = jAt(K, q); d += (i ? 'L' : 'M') + xs(q).toFixed(1) + ' ' + (Y1 - (Y1 - Y0) * clamp(f(v), 0, 1)).toFixed(1); } return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>'; };
    let z = '';
    J.zones.forEach((q, i) => { const a = xs(q[0]), b = xs(q[1]); z += '<rect x="' + a.toFixed(1) + '" y="' + (Y0 - 4) + '" width="' + (b - a).toFixed(1) + '" height="' + (Y1 - Y0 + 8) + '" fill="currentColor" opacity="' + (i % 2 ? 0.05 : 0.1) + '"/>' +
      '<text x="' + ((a + b) / 2).toFixed(1) + '" y="' + (Y0 - 10 - ((b - a) < 34 && i % 2 ? 9 : 0)) + '" text-anchor="middle" font-size="' + ((b - a) < 34 ? 8.5 : 10) + '" font-weight="600" fill="currentColor" opacity=".75">' + q[2] + '</text>'; });
    el.innerHTML = '<svg viewBox="0 0 ' + CW + ' ' + CH + '" role="img" aria-label="Pressure, temperature, speed and volume along the engine">' + z +
      line(v => v[0] / J.sc.p, PCOL.p) + line(v => v[1] / J.sc.T, PCOL.T) + line(v => v[2] / J.sc.v, PCOL.v) + line(v => relVol(v[0], v[1]) / J.sc.V, PCOL.V, true) +
      '<line id="pMark" x1="0" x2="0" y1="' + (Y0 - 4) + '" y2="' + (Y1 + 4) + '" stroke="currentColor" stroke-width="1.5"/>' +
      '<text x="' + X0 + '" y="' + (CH - 8) + '" font-size="10" fill="currentColor" opacity=".7">front</text><text x="' + X1 + '" y="' + (CH - 8) + '" font-size="10" text-anchor="end" fill="currentColor" opacity=".7">rear →</text></svg>';
    drawMark();
  }
  function drawMark() { const m = document.getElementById('pMark'); if (m && J) { const xx = xs(clamp(s, J.K[0][0], J.K[J.K.length - 1][0])).toFixed(1); m.setAttribute('x1', xx); m.setAttribute('x2', xx); } }
  /* nach dem Neuzeichnen eines Lektionsschritts: Diagramm, Stufen und Knöpfe wieder füllen */
  function sync() { if (!J) return; stIdx = -1; markStage(); syncCtl(); drawChart(); const f = $('pFollow'); if (f) f.checked = follow; }
  return { start, stop, jump, toggle, setFollow, step, place, drawChart, sync, prev: () => jump(stIdx - 1, true), next: () => jump(stIdx + 1, true), get on() { return !!J; }, get follow() { return follow; } };
})();

/* ---------- Triebwerkszustand für die Lektionen sofort setzen ---------- */
function engineTo(m) {
  E.revCmd = 0; E.rev = 0; $('revBtn').setAttribute('aria-pressed', 'false'); $('ticks').style.visibility = 'visible';
  if (m === 'off') { E.master = false; E.lit = E.fuel = E.ign = E.sav = E.starting = false; E.tFuel = 0; E.n1 = E.n2 = 0; E.egt = 15; E.ff = 0; E.heat = 0; E.lever = 0; }
  else {
    if (!E.lit || E.starting) { E.master = true; E.lit = true; E.fuel = true; E.starting = false; E.sav = E.ign = false; E.n2 = IDLE2; E.n1 = IDLE1; E.egt = 430; E.ff = 1000; E.heat = 0.3; }
    E.master = true; E.lever = m === 'toga' ? 1 : 0;
    for (let i = 0; i < 300; i++) stepEngine(0.05);
  }
  $('lever').value = Math.round(E.lever * 100); syncEngineUI(); dirty = true;
}
function startEngine() { engineTo('off'); stepEngine(0.05); E.master = true; dirty = true; }
let liveT = 0;
function liveTick(now) {
  const el = document.getElementById('live'); if (!el || now - liveT < 150) return; liveT = now;
  const on = [E.sav && 'starter valve open', E.ign && 'ignition', E.fuel && 'fuel'].filter(Boolean);
  el.innerHTML = '<b>' + esc($('phase').textContent) + '</b> · N2 ' + fmt(E.n2 * 100, 1) + ' % · N1 ' + fmt(E.n1 * 100, 1) + ' % · EGT ' + fmt(E.egt, 0) + ' °C · FF ' + fmt(Math.round(E.ff / 10) * 10, 0) + ' kg/h' + (on.length ? '<br>' + on.join(', ') : '');
}
const TIP = t => '<div class="ar-exam"><b>Exam tip:</b> ' + t + '</div>';
const JOURNEY_BODY = m => '<p>' + (m === 'core'
  ? 'Follow one parcel of air through the core at take-off thrust. Its <b>colour</b> shows the temperature, its <b>size</b> the volume: it shrinks while it is compressed and swells when it is heated and expands.'
  : 'Now follow a parcel that takes the outer path, through the fan and the bypass duct. It never meets the fuel, but it produces most of the thrust.') + '</p>' +
  '<div class="pctl"><button type="button" class="btn" data-a="pPrev" aria-label="Previous stage">◀ Stage</button><button type="button" class="btn prim" id="pPlay" data-a="pPlay">Pause</button><button type="button" class="btn" data-a="pNext" aria-label="Next stage">Stage ▶</button></div>' +
  '<label class="opt"><span><b>Follow the parcel</b><small>The camera moves along; switch off to see the whole engine</small></span><input type="checkbox" class="ar-sw" id="pFollow" checked></label>' +
  '<div class="chart" id="pChart"></div><div class="legend"><span><i style="--c:' + PCOL.p + '"></i>Pressure</span><span><i style="--c:' + PCOL.T + '"></i>Temperature</span><span><i style="--c:' + PCOL.v + '"></i>Speed</span><span><i style="--c:' + PCOL.V + '"></i>Volume (dashed)</span></div>' +
  '<div class="stages" id="pStages">' + JOURNEY[m].st.map((q, i) => {
    const K = JOURNEY[m].K, a = jAt(K, q[1]);
    return '<div class="stg" data-st="' + i + '"><h5><em>' + (q[2] || '–') + '</em>' + esc(q[3]) + '</h5><div>' + esc(q[4]) +
      '<div class="vals"><span><b>' + fmt(a[0], a[0] < 9.95 ? 2 : 1) + '</b>bar</span><span><b>' + fmt(Math.round(a[1] / 5) * 5, 0) + '</b>°C</span><span><b>' + fmt(Math.round(a[2] / 5) * 5, 0) + '</b>m/s</span><span><b>× ' + fmt(relVol(a[0], a[1]), relVol(a[0], a[1]) < 1 ? 2 : 1) + '</b>volume</span></div></div></div>';
  }).join('') + '</div>' +
  '<p class="ar-intro" style="margin-top:12px">Values at the end of each stage. Typical teaching values for take-off thrust on a standard day at sea level; real values depend on the engine, its rating and the conditions.</p>' +
  (m === 'core' ? TIP('Highest pressure: compressor exit (combustor inlet). Highest temperature: combustor and turbine inlet. Highest speed: exhaust nozzle. In the combustor the pressure drops slightly while temperature and volume rise.')
                : TIP('Thrust = mass flow × change of speed. A high bypass ratio moves a large mass of air at a moderate jet speed: better propulsive efficiency, lower fuel burn and less noise.'));

const preset = id => () => { runPreset(PRESETS.filter(p => p.id === id)[0]); };
const LESSONS = [
  { t: 'How a turbofan works', sub: 'Suck, squeeze, bang, blow', preset: 'cut', dir: 'home', eng: 'idle',
    body: '<p>A jet engine is a gas turbine. It works in four steps like a piston engine, but all of them happen at the same time in different places along the engine (Brayton cycle):</p><ul>' +
      '<li><b>Intake</b> (suck): air flows in through the intake.</li><li><b>Compression</b> (squeeze): fan, booster and high-pressure compressor raise the pressure up to 60 times.</li>' +
      '<li><b>Combustion</b> (bang): fuel burns continuously at almost constant pressure.</li><li><b>Expansion and exhaust</b> (blow): the turbines take energy out of the gas to drive the compressors and the fan; the nozzles turn the rest into speed.</li></ul>' +
      '<p>The GE9X of the Boeing 777X is a <b>two-spool, high-bypass turbofan</b> with 110,000 lbf (489 kN) of take-off thrust. Its fan pushes about ten times more air around the core than through it. This cold bypass air produces most of the thrust. The blue dots show cold air, yellow to red the hot gas.</p>' +
      TIP('Thrust = mass flow × change of velocity. A high bypass ratio gives a large mass flow with a moderate jet speed: better propulsive efficiency, lower fuel burn and less noise. A high overall pressure ratio (60 : 1 on the GE9X) improves the thermal efficiency.') },
  { t: 'Journey of an air parcel: core', sub: 'Pressure, temperature, speed and volume step by step', parcel: 'core', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('core') },
  { t: 'Journey of an air parcel: bypass', sub: 'The cold stream that makes most of the thrust', parcel: 'byp', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('byp') },
  { t: 'Fan and booster (N1)', sub: 'The low-pressure spool', preset: 'n1', eng: 'idle', sel: 'fan',
    body: '<p>The fan is the largest and slowest part: 3.40 m across, the largest of any production engine. Only 16 wide, swept carbon-fibre blades with a steel leading edge accelerate a huge mass of air. At 100 % N1 the fan turns at 2,355 rpm and the blade tips move at about 420 m/s, faster than sound.</p>' +
      '<p>Behind the fan the flow splits. The flow splitter leads a small part into the core, where the three-stage booster (low-pressure compressor) pre-compresses it. Fan, booster, the low-pressure shaft and the six-stage low-pressure turbine together form the <b>N1 spool</b>, shown here on its own.</p><ul>' +
      '<li>The composite outlet guide vanes straighten the bypass flow and carry the fan case.</li><li>The variable bleed valves (VBV) open at low power and dump booster air into the bypass duct to prevent booster stall.</li></ul>' +
      TIP('N1 is the speed of the low-pressure spool and the thrust-setting parameter on the GE9X. The fan is driven by the low-pressure turbine, not by the high-pressure turbine.'),
    acts: [['Whole engine', preset('cut')], ['N1 spool only', preset('n1')]] },
  { t: 'High-pressure compressor', sub: 'Axial compressor, variable vanes and surge', preset: 'core', eng: 'idle', sel: 'hpc',
    body: '<p>An axial compressor works in stages. Each stage has a row of rotating blades (rotor) that adds energy and a row of fixed vanes (stator) that slows the air down and turns the gained speed into pressure. The flow path narrows towards the rear because the air becomes denser.</p>' +
      '<p>The GE9X has eleven stages with a pressure ratio of 27 : 1; the first five are blisks, disc and blades in one piece. A compressor only works well close to its design speed. At low speed the front stages would stall: the flow breaks away from the blades, which can end in a <b>surge</b>, a flow reversal with bangs and flames. The engine prevents this with:</p><ul>' +
      '<li><b>Variable stator vanes (VSV)</b>: the inlet guide vanes and the front stator rows turn with speed. Press «Idle» and «Take-off» and watch them move. How many rows are variable is assumed in the model.</li>' +
      '<li><b>Variable bleed valves (VBV)</b> between booster and compressor, open at low power.</li></ul>' +
      TIP('In an axial compressor the pressure rises in rotor and stator, while the axial speed stays roughly constant. The highest pressure in the engine is at the compressor exit (combustor inlet).'),
    acts: [['Idle', () => engineTo('idle')], ['Take-off', () => { E.lever = 1; $('lever').value = 100; }]] },
  { t: 'Combustion chamber', sub: 'Where the fuel burns', preset: 'core', eng: 'toga', sel: 'comb', focus: 'comb',
    body: '<p>The annular combustor sits between the high-pressure compressor and the high-pressure turbine. A diffuser first slows the air so that the flame stays stable. 28 fuel nozzles with additively manufactured tips spray fuel into the swirlers of the dome. Two igniter plugs light the mixture during start; after that the flame burns on its own.</p><ul>' +
      '<li>Only part of the air burns with the fuel. The rest flows around the liners, cools their walls and is mixed in downstream (dilution) to lower the temperature before the turbine.</li>' +
      '<li>The pressure falls only slightly (a few per cent), but temperature and volume rise strongly.</li>' +
      '<li>The TAPS III combustor premixes fuel and air lean, which lowers the NOx emissions. Its inner and outer liners are made of ceramic matrix composite (CMC), which needs less cooling air.</li></ul>' +
      TIP('The highest temperature is in the combustor and at the turbine inlet. Turbine inlet temperature limits the thrust; EGT is measured further back because the gas at the turbine inlet is too hot to measure reliably.') },
  { t: 'Turbines and EGT', sub: 'HPT drives N2, LPT drives N1', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>A turbine is a compressor in reverse. Nozzle guide vanes accelerate the gas and turn it onto the turbine blades, which take energy out of it. Pressure and temperature fall from stage to stage. The labels show typical values at the stations.</p><ul>' +
      '<li><b>High-pressure turbine</b>: 2 stages, drives the high-pressure compressor through the N2 shaft. Its nozzle guide vanes and first-stage shrouds are CMC; the blades are cooled from inside with compressor air.</li>' +
      '<li><b>Turbine center frame</b>: leads the gas outwards to the larger low-pressure turbine.</li>' +
      '<li><b>Low-pressure turbine</b>: 6 stages, drives fan and booster through the N1 shaft. The blades of stages 5 and 6 are additively manufactured from titanium aluminide.</li>' +
      '<li><b>EGT</b> is measured in the turbine, not at the combustor exit, where it would be too hot.</li></ul>' +
      TIP('Across the nozzle guide vanes the gas speeds up; across the turbine, pressure and temperature drop. EGT rises with thrust, with outside air temperature and as the engine wears.') },
  { t: 'Two spools: N1 and N2', sub: 'Shafts and bearings', preset: 'n2', eng: 'idle', sel: 'n2',
    body: '<p>The engine has two independent rotating assemblies (spools) on concentric shafts. They turn at different speeds and are linked only by the air that flows through them.</p><ul>' +
      '<li><b>N1, low-pressure spool</b>: fan, booster and low-pressure turbine. 100 % = 2,355 rpm.</li>' +
      '<li><b>N2, high-pressure spool</b>: high-pressure compressor and turbine. 100 % = 9,561 rpm, about four times as fast as the fan. The starter turns N2, and N2 drives the accessory gearbox.</li>' +
      '<li>The long N1 shaft runs inside the hollow N2 shaft. Ball bearings take the axial thrust, roller bearings allow for thermal growth.</li></ul>' +
      TIP('Two spools let each part turn at its best speed: the large fan slowly, the small high-pressure compressor fast. This allows a high pressure ratio without surge and makes starting easier, because the starter only has to turn the N2 spool.'),
    acts: [['N1 spool', preset('n1')], ['N2 spool', preset('n2')], ['Whole engine', preset('cut')]] },
  { t: 'Engine start', sub: 'The automatic start sequence', preset: 'cut', dir: 'home', eng: 'off',
    w: '<p>The FADEC runs the start automatically. The thresholds in the model are approximate:</p><ul>' +
      '<li>The <b>starter air valve</b> opens. Air from the APU drives the air turbine starter, which turns the N2 spool through the accessory gearbox and the radial shaft.</li>' +
      '<li>At about 15 % N2 the igniters switch on; at about 20 % N2 fuel is added.</li>' +
      '<li><b>Light-up</b>: the EGT rises quickly. An EGT that rises too high is a <i>hot start</i>; no EGT rise is a <i>no light-up</i>.</li>' +
      '<li>The engine accelerates with the help of the starter. At about 55 % N2 the igniters switch off, at about 60 % N2 the starter valve closes.</li>' +
      '<li>The engine settles at idle: N2 about 63 %, N1 about 20 %.</li></ul>',
    body: '<p>Press «Start the engine» and watch the values.</p><p class="ar-exam" id="live" style="font-variant-numeric:tabular-nums">–</p>' +
      TIP('On the ground the FADEC watches the automatic start and aborts it for a hot start, a hung start or no light-up. The starter turns only N2; N1 starts to turn once air flows through the engine.'),
    acts: [['Start the engine', startEngine], ['Shut down', () => { E.master = false; E.lever = 0; $('lever').value = 0; }]] },
  { t: 'Thrust reverser', sub: 'Cascade type, cold stream only', preset: 'full', dir: 'home', eng: 'idle',
    body: '<p>For landing the reverser turns the bypass air forwards. The translating sleeve moves aft and opens the cascades, while blocker doors close the bypass duct. The air leaves through the cascades, outwards and forwards.</p><ul>' +
      '<li>Only the cold bypass flow is reversed; the hot core jet still points aft.</li>' +
      '<li>Reverse is selected at idle on the ground; then reverse thrust is increased with the reverse thrust lever.</li>' +
      '<li>Reverse thrust works best at high speed and is reduced to idle at low speed so that the engine does not ingest its own exhaust and debris.</li></ul>' +
      TIP('The reverser is held by several independent locks so that it cannot deploy in flight. It works on the bypass flow only, which on a high-bypass engine carries most of the thrust.'),
    acts: [['Deploy reverser', () => { if (!E.revCmd) $('revBtn').click(); }], ['Maximum reverse', () => { if (!E.revCmd) $('revBtn').click(); E.lever = 1; $('lever').value = 100; }], ['Stow', () => { if (E.revCmd) $('revBtn').click(); }]] },
  { t: 'How big is it?', sub: 'The engine next to a person', preset: 'full', dir: 'home', eng: 'idle',
    body: '<p>The person in front of the intake is 1.80 m tall. Next to the GE9X the fan alone is almost twice as tall.</p><ul>' +
      '<li><b>Fan</b>: 3.40 m diameter.</li><li><b>Nacelle</b>: 4.67 m at its widest point, about 90 cm wider than the fuselage of a Boeing 737 (3.76 m).</li>' +
      '<li><b>Ground clearance</b>: on the Boeing 777-9 the nacelle hangs only about 85 cm above the ground.</li>' +
      '<li><b>Engine</b>: 5.69 m long and 9,630 kg without the nacelle.</li></ul>' +
      '<p>The switch «Scale figure» in the View tab (key G) shows or hides the person.</p>' +
      TIP('A larger fan moves more air at a lower jet speed: higher bypass ratio, better propulsive efficiency and less noise. The price is weight, drag of the larger nacelle and less ground clearance under the wing.') },
  { t: 'Stations and exam summary', sub: 'Where pressure, temperature and speed are highest', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>Engineers number the positions along the engine: these are the <b>stations</b>. The labels in the model show typical pressure and temperature at each station while the engine runs.</p><ul>' +
      '<li>Highest pressure: high-pressure compressor exit, combustor inlet (station 3).</li><li>Highest temperature: combustor and high-pressure turbine inlet (station 4).</li>' +
      '<li>Highest speed: exhaust nozzle (core jet).</li><li>Pressure loss in the combustor: small, a few per cent.</li>' +
      '<li>EGT, measured in the turbine: main temperature limit in the cockpit.</li><li>Thrust is set with N1; N2 is used for start and engine monitoring.</li></ul>' +
      TIP('Typical exam questions ask where pressure, temperature or velocity are highest, what drives the fan and why bypass engines are efficient. The two «Journey of an air parcel» lessons show all of this in motion.') }
];
let curL = -1;
/* Lektionen «Schritt für Schritt» aus dem gemeinsamen Rahmen: Watch · Try it · Exam tip */
const LES_ITEMS = LESSONS.map(l => {
  const m = l.body.match(/<div class="ar-exam"><b>Exam tip:<\/b> ([\s\S]*)<\/div>$/);
  return { t: l.t, s: l.sub, w: l.w, b: m ? l.body.slice(0, m.index) : l.body, x: m ? m[1] : '', acts: (l.acts || []).map((a, k) => ['fn:' + k, a[0]]) };
});
let LES = null;
function buildLessons() {
  LES = Rahmen.lessons({
    el: '#lessons', items: LES_ITEMS, key: 'ge9x', open: lesson,
    act: c => { const k = +c.slice(3); if (curL >= 0 && LESSONS[curL].acts && LESSONS[curL].acts[k]) { LESSONS[curL].acts[k][1](); syncUI(); dirty = true; } },
    after: () => PARCEL.sync()
  });
}
function lesson(i) {
  const l = LESSONS[i]; curL = i;
  PARCEL.stop(); select(null);
  runPreset(PRESETS.filter(p => p.id === l.preset)[0], l.parcel ? 0 : undefined);
  if (l.wedge != null) setWedge(l.wedge);
  S.lbl = l.lbl || 'teile'; S.flow = !REDUCED; engineTo(l.eng || 'idle');
  if (l.sel) select(byId[l.sel], true, true);
  if (l.parcel) PARCEL.start(l.parcel);
  else if (l.focus) focusComp(byId[l.focus]);
  else if (l.dir) goView(l.dir);
  syncUI(); dirty = true;
}
$('lessons').addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) { const k = b.dataset.a; if (k === 'pPlay') PARCEL.toggle(); else if (k === 'pPrev') PARCEL.prev(); else if (k === 'pNext') PARCEL.next(); return; }
  const st = e.target.closest('.stg'); if (st) PARCEL.jump(+st.dataset.st, true);
});
$('lessons').addEventListener('change', e => { if (e.target.id === 'pFollow') PARCEL.setFollow(e.target.checked); });
/* ---------- Start ---------- */
if (TOUCH) $('hint').textContent = 'One finger rotates, two fingers zoom and pan. Tap a part for details.';
tip.t = setTimeout(() => { if (hintBox) { hintBox = null; dirty = true; } $('hint').classList.add('gone'); }, 14000);
Rahmen.init({ onLayout: resize });
buildLessons();
resize();
renderInfo();
runPreset(PRESETS[0], 0);
if (!REDUCED) { E.master = true; E.lit = true; E.fuel = true; E.n2 = IDLE2; E.n1 = IDLE1; E.egt = 430; E.ff = 1000; E.heat = 0.3; }
else { S.flow = false; }
lesson(0);
syncUI(); syncEngineUI();
requestAnimationFrame(frame);
window.__ge9x = { FIG, FIGL, figOn, figClear: () => figClear(camera.position), fit: d => { const f = fitPose(d); return f ? { D: f.D, tgt: f.tgt.toArray() } : null; }, S, E, lesson, PARCEL, comps, byId, camera, controls, STN, bare: on => Rahmen.setMenu(!on), isBare: () => document.body.classList.contains('ar-bare'), lblCheck: () => LBL.filter(l => l.shown && !l.c.ghost).map(l => l.c.id + ':' + (VISB.at(l.c) ? 1 : 0)).join(' '), settled: () => !visDirty && !VISB.busy() && !camAnim && !lblAnim && !dirty && S.exTo == null, probe: (s, r, h) => VISB.probe(P3(s, r, h || 0)), skip() { stepCam(9); if (S.exTo != null) { S.explode = S.exTo; S.exTo = null; applyExplode(); syncUI(); } dirty = true; }, warp(t) { for (let i = 0; i < t / 0.05; i++) stepEngine(0.05); dirty = true; }, runPreset: id => runPreset(PRESETS.filter(p => p.id === id)[0], 0), select: id => select(id ? byId[id] : null), setWedge, setAx, goView: n => goView(n, 0), cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; }, set(k, v) { S[k] = v; applyCut(); applyExplode(); applyVis(); }, info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return { comps: comps.length, tris: Math.round(tris), calls, pr }; } };
})();
