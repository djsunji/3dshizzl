/* Pratt & Whitney JT8D, interaktives Schnittmodell. Quellen: src/js/00-core.js bis 60-start.js, zusammengefügt von src/build.sh */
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
const camera = new T.PerspectiveCamera(30, 1, 0.05, 200);
const HOME = { p: new T.Vector3(-4.6, 2.3, 6.6), t: new T.Vector3(2.1, -0.12, 0) };
camera.position.copy(HOME.p);
const controls = new T.OrbitControls(camera, cv);
controls.target.copy(HOME.t);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.6; controls.maxDistance = 36;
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

/* Hallenboden */
const FLOOR_Y = -1.32;
(function () {
  const g = new T.GridHelper(36, 36, 0x24384a, 0x1b2a38); g.position.y = FLOOR_Y;
  g.material.transparent = true; g.material.opacity = 0.5; bgScene.add(g);
  bgScene.fog = new T.Fog(0x0d151d, 7, 19);
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const sh = new T.Mesh(new T.PlaneGeometry(11.5, 3.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cvs), transparent: true, depthWrite: false }));
  sh.rotation.x = -PI / 2; sh.position.set(2.1, FLOOR_Y + 0.005, 0); bgScene.add(sh);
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
/* r(s) aus Stützpunkten: glatt (Spline) oder linear */
function curveFn(pts, linear) {
  const d = linear ? pts : sp(pts, Math.max(60, pts.length * 14));
  return function (s) {
    if (s <= d[0][0]) return d[0][1];
    for (let i = 1; i < d.length; i++) if (s <= d[i][0]) {
      const a = d[i - 1], b = d[i], w = b[0] - a[0];
      return w < 1e-9 ? b[1] : a[1] + (b[1] - a[1]) * (s - a[0]) / w;
    }
    return d[d.length - 1][1];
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
  const g = new T.TubeGeometry(c, o.seg || Math.max(8, Math.round(len / 0.035)), rad, o.rs || 8, false);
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
/* dünnwandiger Kanal aus geschlossenen Querschnittsringen (Arrays von Vector3 gleicher Länge): Aussen- und Innenhaut mit Stirnrändern */
function shellLoft(rings, t) {
  const n = rings[0].length, m = rings.length, pos = [], idx = [];
  const inner = rings.map(R => { const c = new T.Vector3(); R.forEach(p => c.add(p)); c.multiplyScalar(1 / n); return R.map(p => { const d = c.clone().sub(p), l = d.length() || 1; return p.clone().addScaledVector(d, t / l); }); });
  rings.forEach(R => R.forEach(p => pos.push(p.x, p.y, p.z)));
  inner.forEach(R => R.forEach(p => pos.push(p.x, p.y, p.z)));
  const O = (i, k) => i * n + (k % n), I = (i, k) => m * n + i * n + (k % n);
  for (let i = 0; i < m - 1; i++) for (let k = 0; k < n; k++) {
    idx.push(O(i, k), O(i + 1, k), O(i + 1, k + 1), O(i, k), O(i + 1, k + 1), O(i, k + 1));
    idx.push(I(i, k), I(i + 1, k + 1), I(i + 1, k), I(i, k), I(i, k + 1), I(i + 1, k + 1));
  }
  for (let k = 0; k < n; k++) {
    idx.push(O(0, k), O(0, k + 1), I(0, k + 1), O(0, k), I(0, k + 1), I(0, k));
    idx.push(O(m - 1, k), I(m - 1, k + 1), O(m - 1, k + 1), O(m - 1, k), I(m - 1, k), I(m - 1, k + 1));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); fixWinding(g); g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  return g;
}
/* gewölbte Platte mit Dicke: f(u, v, seite) -> Vector3 (seite 0 = aussen, 1 = innen); geschlossener Körper mit scharfen Rändern */
function panelGeo(nu, nv, f) {
  const pos = [], idx = [], W = nu + 1, N = (nv + 1) * W;
  for (let sd = 0; sd < 2; sd++) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv, sd); pos.push(p.x, p.y, p.z); }
  const O = (i, j) => j * W + i, I = (i, j) => N + j * W + i;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    idx.push(O(i, j), O(i + 1, j), O(i + 1, j + 1), O(i, j), O(i + 1, j + 1), O(i, j + 1));
    idx.push(I(i, j), I(i + 1, j + 1), I(i + 1, j), I(i, j), I(i, j + 1), I(i + 1, j + 1));
  }
  const quad = (a, b, c2, d) => { const k = pos.length / 3; [a, b, c2, d].forEach(q => pos.push(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2])); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (let i = 0; i < nu; i++) { quad(O(i + 1, 0), O(i, 0), I(i, 0), I(i + 1, 0)); quad(O(i, nv), O(i + 1, nv), I(i + 1, nv), I(i, nv)); }
  for (let j = 0; j < nv; j++) { quad(O(0, j), O(0, j + 1), I(0, j + 1), I(0, j)); quad(O(nu, j + 1), O(nu, j), I(nu, j), I(nu, j + 1)); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); fixWinding(g); g.computeVertexNormals();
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

/* ---------- Strömungskanal (Achse s in m; s = 0 am vorderen Flansch des Eintrittsgehäuses; bis zur Spitze des Abgaskonus 3,138 m) ----------
   Radien aus der NASA-Schnittzeichnung des Serien-JT8D-9 abgenommen, Schubrohr und Gondel der Boeing 737-200 angenähert */
const DOME = [[-0.36, 0], [-0.357, 0.016], [-0.34, 0.040], [-0.30, 0.072], [-0.22, 0.111], [-0.12, 0.139], [-0.04, 0.151], [0, 0.154]];
const HUBF = DOME.concat([[0.06, 0.166], [0.13, 0.180], [0.167, 0.186], [0.21, 0.196], [0.254, 0.205], [0.31, 0.216], [0.359, 0.226], [0.425, 0.236], [0.459, 0.242],
  [0.50, 0.246], [0.58, 0.246], [0.66, 0.246], [0.76, 0.246], [0.83, 0.248], [0.908, 0.250], [1.0, 0.251], [1.1, 0.252], [1.2, 0.2535], [1.325, 0.255]]);
const FANO = [[0, 0.524], [0.07, 0.524], [0.135, 0.522], [0.17, 0.518], [0.21, 0.515], [0.25, 0.512], [0.30, 0.506], [0.36, 0.499], [0.41, 0.497], [0.459, 0.498]];
const TIPF = [[0.459, 0.360], [0.50, 0.356], [0.56, 0.348], [0.62, 0.3395], [0.68, 0.331], [0.74, 0.322], [0.783, 0.316], [0.83, 0.314], [0.867, 0.313],
  [0.908, 0.313], [0.98, 0.3075], [1.05, 0.302], [1.12, 0.2965], [1.19, 0.291], [1.26, 0.2855], [1.325, 0.280]];
const BYO = [[0.459, 0.498], [0.52, 0.492], [0.60, 0.482], [0.70, 0.472], [0.78, 0.466], [0.90, 0.466], [1.05, 0.466], [1.20, 0.466], [1.34, 0.466], [1.40, 0.472], [1.456, 0.482],
  [1.52, 0.496], [1.57, 0.506], [1.65, 0.510], [1.9, 0.510], [2.2, 0.510], [2.5, 0.510], [2.822, 0.510]];
const BYI = [[0.459, 0.366], [0.48, 0.3695], [0.52, 0.373], [0.60, 0.376], [0.70, 0.369], [0.78, 0.360], [0.865, 0.353], [0.95, 0.354], [1.1, 0.360], [1.25, 0.367], [1.4, 0.375],
  [1.54, 0.383], [1.58, 0.393], [1.62, 0.399], [1.8, 0.399], [2.0, 0.399], [2.196, 0.399], [2.29, 0.409], [2.4, 0.413], [2.515, 0.416], [2.65, 0.415], [2.76, 0.413], [2.822, 0.409]];
const HUBT = [[2.196, 0.246], [2.234, 0.2445], [2.276, 0.242], [2.31, 0.237], [2.355, 0.229], [2.40, 0.221], [2.442, 0.212], [2.49, 0.202], [2.531, 0.193], [2.548, 0.190],
  [2.62, 0.178], [2.70, 0.161], [2.76, 0.146], [2.822, 0.130]];
const TIPT = [[2.196, 0.321], [2.234, 0.324], [2.276, 0.328], [2.31, 0.334], [2.355, 0.344], [2.40, 0.354], [2.442, 0.3625], [2.49, 0.372], [2.531, 0.380], [2.548, 0.382],
  [2.62, 0.382], [2.70, 0.381], [2.76, 0.380], [2.822, 0.378]];
const PLUG = [[2.822, 0.130], [2.88, 0.122], [2.946, 0.110], [3.0, 0.094], [3.058, 0.066], [3.10, 0.040], [3.128, 0.016], [3.138, 0]];
const TPI = [[2.822, 0.510], [3.0, 0.506], [3.3, 0.494], [3.6, 0.478], [3.9, 0.460], [4.2, 0.441], [4.5, 0.420], [4.75, 0.402], [4.9, 0.391], [5.0, 0.385]];
const INL = [[-1.02, 0.545], [-1.0, 0.520], [-0.96, 0.505], [-0.88, 0.499], [-0.75, 0.500], [-0.5, 0.508], [-0.25, 0.517], [0, 0.524]];
const S_SPLIT = 0.459, S_AFT = 2.822, S_NOZ = 5.0, S_LIP = -1.02;
const fHubF = curveFn(HUBF), fFanO = curveFn(FANO), fTipF = curveFn(TIPF), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT), fPlug = curveFn(PLUG);
const fByI = curveFn(BYI), fByO = curveFn(BYO), fTpI = curveFn(TPI), fInl = curveFn(INL);
/* Aussenwand des Fan-Stroms über die ganze Länge: Einlauf, Fan-Gehäuse, Nebenstromkanal, Schubrohr */
function fOut(s) { return s < 0 ? fInl(s) : s < S_SPLIT ? fFanO(s) : s <= S_AFT ? fByO(s) : fTpI(Math.min(s, S_NOZ)); }
/* Kernstrom innen/aussen: zwischen Diffusor und Turbine führen ihn die neun Brennkammern */
function fHub(s) { return s <= 1.325 ? fHubF(s) : s < 1.60 ? lerp(0.255, 0.198, sstep(1.325, 1.60, s)) : s < 2.05 ? 0.198 : s < 2.196 ? lerp(0.198, 0.246, sstep(2.05, 2.196, s)) : s <= S_AFT ? fHubT(s) : s < 3.138 ? fPlug(s) : 0; }
function fTip(s) { return s < S_SPLIT ? fFanO(s) : s <= 1.325 ? fTipF(s) : s < 1.60 ? lerp(0.280, 0.358, sstep(1.325, 1.60, s)) : s < 2.05 ? 0.358 : s < 2.196 ? lerp(0.358, 0.321, sstep(2.05, 2.196, s)) : fTipT(Math.min(s, S_AFT)); }

/* ---------- Rotor mit Scheiben: rim = Aussenkontur [[s,r]...] (vorn -> hinten), discs = [{s, bore, web, wb}] ---------- */
function discRotorPts(rim, discs, t, neck) {
  const rimFn = curveFn(rim, true), s0 = rim[0][0], s1 = rim[rim.length - 1][0], rin = s => rimFn(s) - t;
  const out = rim.map(p => [p[0], p[1]]);
  const D = discs.slice().sort((a, b) => b.s - a.s);
  let cur = s1; out.push([s1, rin(s1)]);
  const walk = to => { const n = Math.max(1, Math.round((cur - to) / 0.02)); for (let i = 1; i <= n; i++) { const s = cur + (to - cur) * i / n; out.push([s, rin(s)]); } cur = to; };
  D.forEach(d => {
    const ww = d.web || 0.007, wb = d.wb || 0.024, wr = Math.max(ww * 2.4, 0.018), hb = d.hb || 0.026, nk = neck == null ? 0.014 : neck;
    const sa = Math.min(d.s + wr / 2, cur), sb = Math.max(d.s - wr / 2, s0);
    walk(sa);
    out.push([d.s + ww / 2, rin(d.s) - nk], [d.s + ww / 2, d.bore + hb], [d.s + wb / 2, d.bore + hb * 0.45], [d.s + wb / 2, d.bore],
      [d.s - wb / 2, d.bore], [d.s - wb / 2, d.bore + hb * 0.45], [d.s - ww / 2, d.bore + hb], [d.s - ww / 2, rin(d.s) - nk], [sb, rin(sb)]);
    cur = sb;
  });
  walk(s0);
  return out;
}
/* ---------- Wälzlager: Ringe + Kugeln/Rollen. outG: Gruppe des Aussenrings (Standard: steht) ---------- */
function bearing(c, rotG, s, rm, kind, size, mIn, mOut, mBall, outG) {
  const b = size || 0.011, w = kind === 'B' ? b * 2.0 : b * 2.6;
  rotG.add(new T.Mesh(revolve([[s - w / 2, rm - b * 1.75], [s + w / 2, rm - b * 1.75], [s + w / 2, rm - b * 0.75], [s - w / 2, rm - b * 0.75]], { seg: 48 }), mIn));
  (outG || c.stat).add(new T.Mesh(revolve([[s - w / 2, rm + b * 0.75], [s + w / 2, rm + b * 0.75], [s + w / 2, rm + b * 1.75], [s - w / 2, rm + b * 1.75]], { seg: 48 }), mOut));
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
  return ring(c.stat, cylAt(o.size || 0.0042, o.len || 0.028, s, r, 0, { seg: 6 }), c._bm, n, 0.25);
}
/* ====================== EINTRITT, FAN UND NIEDERDRUCKVERDICHTER ====================== */
let c, m, m2, m3, g;
const SPIN = [];                                   // {g, spool}
const BLV = [];                                    // Teller der Abblaseventile

c = comp({
  id: 'dome', name: 'Nose dome', ata: '72-20', color: 0xd4d6cf, anchor: [-0.21, 0.113, 0], lift: 34,
  text: 'The nose dome leads the air around the hub of the inlet case. Unlike the spinner of a modern fan it does not turn, because a ring of fixed guide vanes still sits in front of the first rotor. The Pt2 probe sits in its tip. It measures the total pressure at the engine inlet, the denominator of the EPR thrust indication. In icing conditions warm air from the 8th compressor stage flows through the guide vanes into the hub and heats the dome from inside. If the probe ices up all the same, the EPR gauge shows too much thrust.',
  facts: [['Abbreviation', 'Nose dome'], ['Rotates', 'no, fixed to the inlet case'], ['In the tip', 'Pt2 probe for the EPR indication'], ['Anti-ice', '8th-stage air, through the inlet guide vanes']],
  parts: ['Dome', 'Pt2-Sonde']
});
(function () {
  const out = sample(fHubF, -0.36, 0.0, 24), inn = [];
  for (let i = out.length - 1; i >= 3; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.005)]);
  inn.push([-0.35, 0]);
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50 }), c.ms(c.color, { metal: 0.3, rough: 0.5, cut: 0x8d9189 }));
})();

c = comp({
  id: 'inletcase', name: 'Inlet case with inlet guide vanes', ata: '72-20', color: 0x8f9aa3, anchor: [0.066, 0.36, 0], lift: 44,
  text: 'The fan inlet case lines the air up for the first fan stage and carries the front bearing No. 1 and the front accessory drive in its hub. 19 hollow inlet guide vanes connect the hub with the outer ring. In icing conditions they are heated from inside with air from the 8th compressor stage; the connections for this are at the 10 and 2 o\'clock positions. The vane at 6 o\'clock is the service vane: pressure oil, scavenge oil and the bearing vent, the cable of the N1 sensor and the Pt2 line run through it. Fixed inlet guide vanes are typical of this engine generation; modern fans do without them.',
  facts: [['Abbreviation', 'Fan inlet case, inlet guide vanes'], ['Inlet guide vanes', '19, hollow and heated'], ['Anti-ice connections', '10 and 2 o\'clock'], ['Service vane', '6 o\'clock, five lines'], ['Carries', 'Bearing No. 1, front accessory drive'], ['Sensors on the outer ring', 'Pt2 at 5 o\'clock, Tt2 at 7 o\'clock']],
  parts: ['Outer ring', '19 inlet guide vanes', 'Hub', 'Front accessory drive']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.7, rough: 0.42 }), mV = c.ms(0x5f6b75, { metal: 0.55, rough: 0.5 });
  c.add(revolve(casePts(fFanO, 0, 0.135, 0.006, [[0.006, 0.010, 0.012], [0.129, 0.010, 0.012]], 6), {}), mC);
  /* 19 Vorleitschaufeln, eine davon genau auf 6 Uhr */
  ring(c.stat, bladeGeo({ s: 0.066, nu: 8, nv: 6, chord: [0.104, 0.114], stag: [0.0, 0.06], camber: 0.015, thick: [0.14, 0.085], rh: fHubF, rt: fFanO, embed: 0.004, gap: -0.004 }), mV, 19, 0.5);
  c.add(revolve(shellPts(fHubF, 0.0, 0.14, -0.007, 8), { seg: 72 }), mC);
  /* Stirnwand, Lagerträger Nr. 1 und Gehäuse des vorderen Hilfsantriebs (Magnesiumguss) */
  c.add(merge([
    revolve([[0.0, 0.084], [0.008, 0.084], [0.008, 0.148], [0.0, 0.148]], { seg: 64 }),
    revolve([[0.035, 0.150], [0.047, 0.150], [0.090, 0.111], [0.120, 0.111], [0.120, 0.1015], [0.088, 0.1015], [0.035, 0.141]], { seg: 64 })
  ]), mC);
  c.add(revolve([[-0.055, 0.024], [-0.055, 0.066], [-0.03, 0.084], [0.03, 0.084], [0.046, 0.068], [0.046, 0.024]], { seg: 48 }), c.ms(0x8c907a, { metal: 0.45, rough: 0.55 }));
})();

c = comp({
  id: 'fan', name: 'Fan (stages 1 and 2)', ata: '72-30', color: 0xb7c4cf, spool: 1, anchor: [0.211, 0.44, 0], lift: 62,
  text: 'The first two compressor stages are larger than all the following ones and form the fan. They compress all the air drawn in to about twice its pressure. Behind them the flow splits: just over half flows as cold bypass air around the outside of the core, the rest flows into the low-pressure compressor. With a bypass ratio of about 1 : 1 the JT8D belongs to the first generation of turbofans. A fixed stator ring sits between the two rotors.',
  facts: [['Stages', '2 (stages 1 and 2 of the front compressor)'], ['Blades stage 1', '27 (JT8D-7: 30)'], ['Blades stage 2', '40 (JT8D-7: 42)'], ['Diameter', 'about 1.03 m (40.5 in)'], ['Pressure ratio', 'about 2 : 1'], ['Airflow', 'about 145 kg/s at take-off (JT8D-9)'], ['Shaft', 'N1, 100 % ≈ 8,590 rpm']],
  parts: ['Blade row 1', 'Vane 1', 'Blade row 2', 'Discs']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.85, rough: 0.3 }), mS = c.ms(0x7f8e9a, { metal: 0.7, rough: 0.4 }), mD = c.mr(0x8796a3, { metal: 0.85, rough: 0.36 });
  ring(c.rot, bladeGeo({
    s: 0.211, nu: 8, nv: 10, embed: 0.01, gap: 0.002,
    chord: v => lerp(0.094, 0.104, v), stag: v => -(0.30 + 0.62 * Math.pow(v, 0.9)), camber: v => -lerp(0.09, 0.015, Math.pow(v, 0.7)), thick: v => lerp(0.08, 0.028, Math.pow(v, 0.6)),
    rh: fHubF, rt: fFanO
  }), mB, 27);
  ring(c.stat, bladeGeo({ s: 0.308, nu: 6, nv: 5, chord: 0.046, stag: [0.30, 0.40], camber: 0.075, thick: 0.08, rh: fHubF, rt: fFanO, embed: -0.0015, gap: -0.004 }), mS, 56, 0.5);
  ring(c.rot, bladeGeo({
    s: 0.392, nu: 7, nv: 8, embed: 0.008, gap: 0.002,
    chord: v => lerp(0.072, 0.062, v), stag: v => -(0.36 + 0.52 * v), camber: v => -lerp(0.085, 0.02, v), thick: v => lerp(0.08, 0.03, v),
    rh: fHubF, rt: fFanO
  }), mB, 40);
  const rim = sample(fHubF, 0.150, 0.452, 16);
  c.add(revolve(discRotorPts(rim, [{ s: 0.211, bore: 0.105, web: 0.012, wb: 0.05, hb: 0.04 }, { s: 0.392, bore: 0.118, web: 0.010, wb: 0.04, hb: 0.035 }], 0.008, 0.012), { seg: 72 }), mD);
})();

c = comp({
  id: 'fancase', name: 'Fan case', ata: '72-30', color: 0xaab3bb, anchor: [0.24, 0.522, 0], lift: 26,
  text: 'The front and rear fan cases enclose the two fan stages. They are designed to hold a released fan blade (containment). Inside they carry the stator ring between the rotors. Unlike on modern engines, the nacelle does not form the bypass duct: this case and the duct segments behind it belong to the engine and form its outer skin.',
  facts: [['Abbreviation', 'Fan front case, fan rear case'], ['Task', 'Blade containment'], ['Front', 'Flange to the inlet case']],
  parts: ['Fan front case', 'Fan rear case']
});
c.add(revolve(casePts(fFanO, 0.135, 0.459, 0.009, [[0.141, 0.009, 0.012], [0.297, 0.009, 0.024], [0.453, 0.009, 0.012], [0.185, 0.006, 0.006], [0.232, 0.006, 0.006], [0.345, 0.006, 0.006], [0.398, 0.006, 0.006]], 14), {}), c.ms(c.color, { metal: 0.8, rough: 0.36 }));

c = comp({
  id: 'fanexit', name: 'Fan exit case with flow splitter', ata: '72-30', color: 0x9aa7b3, anchor: [0.497, 0.44, 0], lift: 84,
  text: 'Behind the second fan stage the lip of the flow splitter divides the air: inside into the low-pressure compressor, outside into the bypass duct. The exit guide vanes in the bypass flow take the swirl out of the fan air and straighten it axially. The case is split lengthwise and can be removed in two halves.',
  facts: [['Abbreviation', 'Fan exit case'], ['Construction', 'two halves, split lengthwise'], ['Bypass ratio', 'about 1.04 : 1 (JT8D-9)']],
  parts: ['Outer case', 'Exit guide vanes', 'Flow splitter']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.75, rough: 0.4 });
  c.add(revolve(casePts(fByO, 0.459, 0.535, 0.008, [[0.465, 0.010, 0.012], [0.529, 0.010, 0.012]], 5), {}), mC);
  ring(c.stat, bladeGeo({ s: 0.497, nu: 6, nv: 5, chord: 0.05, stag: [0.30, 0.24], camber: 0.07, thick: 0.08, rh: fByI, rt: fByO, embed: 0.003, gap: -0.004 }), mC, 62, 0.5);
  const o = sample(fByI, 0.4595, 0.535, 7), i2 = sample(fTipF, 0.4595, 0.535, 7).reverse();
  c.add(revolve([[0.4545, 0.363]].concat(o, i2), { crease: 40 }), mC);
})();

/* ====================== NIEDERDRUCKVERDICHTER ====================== */
c = comp({
  id: 'lpc', name: 'Low-pressure compressor (stages 3 to 6)', ata: '72-30', color: 0x5aa6d8, spool: 1, anchor: [0.635, 0.30, 0], lift: 96,
  text: 'Four more stages on the fan shaft pre-compress the core flow. Fan and low-pressure compressor together form the six-stage front compressor, driven by the three stages of the low-pressure turbine. Twelve long tie rods clamp the discs and the spacers between them together. The JT8D has no variable stator vanes. To keep the compressor from surging during start and at low power, bleed valves on the high-pressure compressor dump air into the bypass duct.',
  facts: [['Stages', '4 (stages 3 to 6)'], ['Blades', '64, 62, 64 and 62'], ['Shaft', 'N1'], ['Tie rods', '12, through discs and spacers'], ['Exit pressure', 'about 3.4 times the inlet pressure at take-off']],
  parts: ['4 rotors', 'Stator rings', 'Discs with tie rods', 'Case']
});
const LPCR = [0.521, 0.598, 0.671, 0.734];
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.32 }), mS = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 }), mD = c.mr(0x4f93c2, { metal: 0.8, rough: 0.35 });
  const N = [64, 62, 64, 62];
  LPCR.forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 5, nv: 4, chord: 0.031, stag: [-0.5, -0.82], camber: [-0.075, -0.04], thick: 0.075, rh: fHubF, rt: fTipF, gap: 0.0015, embed: 0.004 }), mB, N[i]));
  [0.482, 0.560, 0.636, 0.704].forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: 0.027, stag: [0.42, 0.48], camber: 0.085, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), mS, 70 + i * 6, 0.5));
  const rim = sample(fHubF, 0.495, 0.760, 14);
  c.add(revolve(discRotorPts(rim, LPCR.map(s => ({ s, bore: 0.150, web: 0.008, wb: 0.026, hb: 0.03 })), 0.007, 0.01), { seg: 72 }), mD);
  ring(c.rot, cylAt(0.0045, 0.262, 0.6275, 0.205, 0, { seg: 6 }), c.mr(0xd7dde2, { metal: 0.9, rough: 0.3 }), 12);
  c.add(revolve(casePts(fTipF, 0.535, 0.783, 0.006, [[0.541, 0.010, 0.010], [0.777, 0.010, 0.010]], 12), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));
})();

/* ====================== ZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'intcase', name: 'Intermediate case', ata: '72-30', color: 0x9ca7b0, anchor: [0.825, 0.41, 0], lift: 70,
  text: 'The compressor intermediate case is the load-bearing backbone of the front half of the engine. Its struts reach through bypass and core flow to the hub. There sit ball bearing No. 2, which takes the thrust of the low-pressure spool, and bearing No. 3 of the high-pressure spool. The front engine mount attaches on the outside, and the accessory gearbox hangs underneath. The tower shaft from the high-pressure spool to the gearbox runs through the lower strut. In the core flow the case carries the stator of the 6th stage.',
  facts: [['Abbreviation', 'Compressor intermediate case'], ['Carries', 'Bearings No. 2 and No. 3'], ['Outside', 'front mount, accessory gearbox'], ['Tower shaft', 'from the high-pressure spool down to the gearbox'], ['In the core flow', 'Stator of the 6th stage'], ['Inspection', 'Borescope ports for stages 6 and 7']],
  parts: ['Outer ring', 'Struts in the bypass flow', 'Struts in the core flow', 'Hub with bearing supports', 'Stator stage 6']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.75, rough: 0.42 }), mS = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 });
  c.add(revolve(casePts(fByO, 0.783, 0.867, 0.012, [[0.789, 0.022, 0.012], [0.861, 0.022, 0.012]], 4), {}), mC);
  /* Streben im Nebenstrom: acht schlanke und die dicke Strebe der Königswelle auf 6 Uhr */
  ring(c.stat, bladeGeo({ s: 0.825, nu: 7, nv: 4, chord: 0.072, stag: 0, camber: 0, thick: 0.24, rh: fByI, rt: fByO, embed: 0.004, gap: -0.004 }), mC, 8, 0.5);
  ringAt(c.stat, bladeGeo({ s: 0.827, nu: 8, nv: 4, chord: 0.078, stag: 0, camber: 0, thick: 0.52, rh: fByI, rt: fByO, embed: 0.004, gap: -0.004 }), mC, [6]);
  /* Ring zwischen Kernstrom und Nebenstrom (hohl) */
  c.add(merge([
    revolve([[0.783, fTipF(0.783)], [0.867, fTipF(0.867)], [0.867, fByI(0.867)], [0.783, fByI(0.783)]], {}),
    revolve([[0.793, fTipF(0.793) + 0.008], [0.857, fTipF(0.857) + 0.008], [0.857, fByI(0.857) - 0.007], [0.793, fByI(0.793) - 0.007]], { inv: true })
  ]), mC);
  /* Streben im Kernstrom und Leitrad der 6. Stufe */
  ring(c.stat, bladeGeo({ s: 0.829, nu: 6, nv: 3, chord: 0.056, stag: 0, camber: 0, thick: 0.2, rh: fHubF, rt: fTipF, embed: 0.003, gap: -0.003 }), mC, 8, 0.5);
  ringAt(c.stat, bladeGeo({ s: 0.829, nu: 8, nv: 3, chord: 0.062, stag: 0, camber: 0, thick: 0.46, rh: fHubF, rt: fTipF, embed: 0.003, gap: -0.003 }), mC, [6]);
  ring(c.stat, bladeGeo({ s: 0.769, nu: 5, nv: 3, chord: 0.025, stag: [0.36, 0.42], camber: 0.09, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), mS, 86, 0.5);
  /* Nabe mit den Trägern der Lager Nr. 2 und Nr. 3 */
  c.add(merge([
    revolve(shellPts(fHubF, 0.783, 0.867, -0.008, 4), { seg: 72 }),
    revolve([[0.789, 0.1095], [0.811, 0.1095], [0.811, 0.122], [0.806, 0.127], [0.803, 0.241], [0.795, 0.241], [0.794, 0.127], [0.789, 0.122]], { seg: 64 }),
    revolve([[0.847, 0.1235], [0.869, 0.1235], [0.869, 0.136], [0.864, 0.141], [0.862, 0.241], [0.854, 0.241], [0.852, 0.141], [0.847, 0.136]], { seg: 64 })
  ]), mC);
})();
/* ====================== HOCHDRUCKVERDICHTER ====================== */
const HPC = (function () {
  const p = (1.325 - 0.908) / 7, R = [], S = [];
  for (let i = 0; i < 7; i++) { R.push(0.908 + (i + 0.30) * p); S.push(0.908 + (i + 0.77) * p); }
  return { p, R, S, n: [60, 58, 60, 64, 70, 80, 74] };
})();
c = comp({
  id: 'hpc', name: 'High-pressure compressor (stages 7 to 13)', ata: '72-30', color: 0x39bfb4, spool: 2, anchor: [1.10, 0.275, 0], lift: 132,
  text: 'Seven stages on the high-pressure shaft bring the air to its final pressure, at take-off about 16 times the inlet pressure. The rear compressor is driven by the single-stage high-pressure turbine and turns at up to 12,250 revolutions per minute. The 7th-stage blades are pinned to the disc so that they can pivot; all others sit in dovetail slots. Bleed air is taken from the 8th and the 13th stage. The stator of the last stage already belongs to the diffuser case.',
  facts: [['Stages', '7 (stages 7 to 13)'], ['Blades', '60, 58, 60, 64, 70, 80 and 74'], ['Overall pressure ratio', '15.9 : 1 (JT8D-9), 16.9 : 1 (JT8D-17)'], ['Air at the exit', 'about 440 °C at take-off (JT8D-17)'], ['Shaft', 'N2, 100 % = 12,250 rpm'], ['Variable stator vanes', 'keine'], ['Bleed air', '8th and 13th stage']],
  parts: ['7 rotors', '6 stator rings', 'Discs', 'Case with bleed manifold']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.85, rough: 0.3 }), mS = c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 });
  for (let i = 0; i < 7; i++) {
    ring(c.rot, bladeGeo({ s: HPC.R[i], nu: 5, nv: i < 3 ? 4 : 3, chord: [0.5 * HPC.p, 0.54 * HPC.p], stag: [-0.5, -0.9], camber: [-0.08, -0.03], thick: [0.075, 0.045], rh: fHubF, rt: fTipF, gap: 0.0015, embed: 0.004 }), mB, HPC.n[i]);
    if (i < 6) ring(c.stat, bladeGeo({ s: HPC.S[i], nu: 5, nv: 3, chord: 0.38 * HPC.p, stag: [0.45, 0.5], camber: 0.09, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), mS, 76 + i * 8, 0.5);
  }
  const rim = sample(fHubF, 0.912, 1.322, 22);
  const discs = HPC.R.map((s, i) => ({ s, bore: lerp(0.118, 0.125, i / 6), web: 0.007, wb: lerp(0.028, 0.022, i / 6), hb: 0.028 }));
  c.add(revolve(discRotorPts(rim, discs, 0.007, 0.008), { seg: 72 }), c.mr(0x2f9f95, { metal: 0.85, rough: 0.36 }));
  /* Gehäuse mit Ringkammer für die Zapfluft der 8. Stufe */
  c.add(revolve(casePts(fTipF, 0.867, 1.325, 0.007, [[0.873, 0.012, 0.012], [1.319, 0.012, 0.012], [1.030, 0.020, 0.05]], 20), {}), c.ms(0x6f8189, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== DIFFUSORGEHÄUSE ====================== */
const fDiffO = curveFn([[1.325, 0.280], [1.35, 0.286], [1.38, 0.305], [1.41, 0.336], [1.44, 0.358], [1.48, 0.367], [1.54, 0.375], [1.578, 0.391]], true);
const fDiffI = curveFn([[1.325, 0.255], [1.345, 0.252], [1.37, 0.238], [1.40, 0.214], [1.44, 0.186], [1.50, 0.171], [1.578, 0.166]], true);
c = comp({
  id: 'diffuser', name: 'Diffuser case', ata: '72-40', color: 0xb5a68a, anchor: [1.47, 0.37, 0], lift: 150,
  text: 'In the diffuser case the duct behind the compressor widens. The air slows down, its pressure rises once more, and it spreads to the nine combustion chambers. The case is also a load-bearing part: nine hollow struts connect inner and outer wall, and bearing No. 4 of the high-pressure spool sits in the hub. Through openings in the struts 13th-stage air reaches a ring manifold on the outside of the case, from where it leaves as bleed air. The oil lines of the bearing also run in the struts. The nine fuel nozzles and the combustion chambers are fastened to the rear side; at the front the case carries the stator of the 13th stage.',
  facts: [['Abbreviation', 'Diffuser case'], ['Struts', '9, hollow, between the fuel nozzles'], ['Carries', 'Bearing No. 4, fuel nozzles, combustion chambers'], ['13th-stage bleed air', 'through the struts into a ring manifold'], ['Air pressure', 'about 17.6 bar at take-off (JT8D-17)'], ['In the case', 'Stator of the 13th stage']],
  parts: ['Outer wall', 'Inner wall', '9 struts', '13th-stage manifold', 'Bearing No. 4 support', 'Stator stage 13']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.75, rough: 0.42 });
  c.add(revolve(casePts(fDiffO, 1.325, 1.578, 0.007, [[1.331, 0.012, 0.012], [1.572, 0.014, 0.012]], 20), {}), mC);
  c.add(revolve(shellPts(fDiffI, 1.325, 1.578, -0.006, 18), {}), mC);
  ring(c.stat, bladeGeo({ s: 1.455, nu: 7, nv: 4, chord: 0.072, stag: 0, camber: 0, thick: 0.3, rh: fDiffI, rt: fDiffO, embed: 0.004, gap: -0.004 }), mC, 9, 0.5);
  ring(c.stat, bladeGeo({ s: 1.338, nu: 5, nv: 2, chord: 0.02, stag: [0.3, 0.34], camber: 0.1, thick: 0.08, rh: fDiffI, rt: fDiffO, embed: -0.001, gap: -0.003 }), c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 }), 92, 0.5);
  /* Ringkammer der 13. Stufe und Träger des Lagers Nr. 4 */
  c.add(merge([
    revolve([[1.340, 0.291], [1.340, 0.3655], [1.437, 0.3655], [1.437, 0.3615], [1.344, 0.3615], [1.344, 0.291]], {}),
    revolve([[1.392, 0.1235], [1.418, 0.1235], [1.418, 0.134], [1.458, 0.166], [1.458, 0.176], [1.446, 0.176], [1.407, 0.146], [1.392, 0.136]], { seg: 64 })
  ]), mC);
})();

/* ====================== BRENNKAMMERN ====================== */
let flame, flameMat;
const CAN_R = 0.278, CAN_RAD = 0.0835;
c = comp({
  id: 'comb', name: 'Combustion chambers', ata: '72-40', color: 0xe39a45, anchor: [1.87, 0.362, 0], lift: 112,
  text: 'Nine separate can combustors stand in a circle around the engine axis. This design is called can-annular; today the annular combustor has replaced it. Each chamber consists of a cast dome with swirl vanes and eleven sheet-metal rings fitted into each other, between which cooling air flows along the wall as a film. The fuel nozzle sits in the middle of the dome. Short crossover tubes connect neighbouring chambers: ignition takes place only in chambers 4 and 7, and from there the flame spreads to the others. At the rear, transition ducts lead the gas from the round cross-section into the annular duct of the turbine. The one-piece outer case holds the full compressor pressure and is also the inner wall of the bypass duct.',
  facts: [['Type', '9 cans in a ring (can-annular)'], ['Design', 'Dome with swirl vanes, 11 sheet-metal rings'], ['Fuel nozzles', '9 duplex nozzles, one in each dome'], ['Igniter plugs', '2, in chambers 4 and 7'], ['Gas temperature at the exit', 'on average about 1,075 °C at take-off (JT8D-17)'], ['Outer case', 'one piece, designed as a pressure vessel']],
  parts: ['Outer case', 'Inner case', '9 liners', 'Crossover tubes', 'Transition ducts', 'Fuel nozzles']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  c.add(revolve(casePts(() => 0.391, 1.578, 2.196, 0.008, [[1.584, 0.014, 0.012], [2.190, 0.014, 0.012]], 8), {}), mC);
  /* Innengehäuse mit Träger des Lagers Nr. 5 */
  c.add(merge([
    revolve([[1.578, 0.166], [2.118, 0.166], [2.190, 0.236], [2.190, 0.228], [2.116, 0.160], [1.578, 0.160]], {}),
    revolve([[2.085, 0.160], [2.097, 0.160], [2.146, 0.130], [2.178, 0.130], [2.178, 0.1175], [2.152, 0.1175], [2.144, 0.121], [2.085, 0.152]], { seg: 64 })
  ]), mC);
  /* Flammrohr: Dom und elf geschuppte Blechringe, um die eigene Achse gedreht und auf den Teilkreis gesetzt */
  const prof = [[1.622, 0.030], [1.628, 0.052], [1.645, 0.070], [1.668, 0.0805]];
  for (let i = 0; i < 11; i++) { const x = 1.668 + i * 0.0335; prof.push([x + 0.0005, CAN_RAD], [x + 0.0335, 0.0805]); }
  const inner = prof.map((p, i) => [p[0] + (i < 3 ? 0.002 : 0), p[1] - 0.0022]).reverse();
  const can = merge([revolve(prof.concat(inner), { seg: 24, crease: 50 }), revolve([[1.614, 0.012], [1.626, 0.012], [1.626, 0.030], [1.614, 0.030]], { seg: 16 })]);
  can.translate(0, CAN_R, 0);
  ring(c.stat, can, mL, 9);
  /* Übergangsstück: vom Kreis auf einen Ausschnitt des Turbinenringkanals */
  const rings = [], NP = 28, half = 19.2 * PI / 180, r0 = fHubT(2.196) + 0.0015, r1 = fTipT(2.196) - 0.0015, yc = (r0 + r1) / 2;
  const inside = (y, z) => { const r = Math.hypot(y, z), th = Math.atan2(z, y); return r >= r0 && r <= r1 && Math.abs(th) <= half; };
  for (let j = 0; j <= 8; j++) {
    const k = sstep(0, 1, j / 8), s = 2.0365 + 0.1595 * j / 8, R = [];
    for (let q = 0; q < NP; q++) {
      const a = q / NP * TAU, cs = Math.cos(a), sn = Math.sin(a);
      let lo = 0, hi = 0.3; for (let it = 0; it < 22; it++) { const mid = (lo + hi) / 2; if (inside(yc + mid * cs, mid * sn)) lo = mid; else hi = mid; }
      R.push(new T.Vector3(s, lerp(CAN_R + 0.0805 * cs, yc + lo * cs, k), lerp(0.0805 * sn, lo * sn, k)));
    }
    rings.push(R);
  }
  ring(c.stat, shellLoft(rings, 0.0022), mL, 9);
  /* Überströmrohre zwischen den Kammern (dritter Blechring) */
  ring(c.stat, cylAt(0.014, 0.04, 1.752, CAN_R * Math.cos(PI / 9), 0, { ax: 't', seg: 10 }), mL, 9, 0.5);
  /* Kraftstoffdüsen mit Trägern am Diffusorgehäuse */
  ring(c.stat, merge([cylAt(0.011, 0.03, 1.607, CAN_R, 0, { seg: 10 }), cylAt(0.0085, 0.118, 1.598, 0.337, 0, { ax: 'r', seg: 8 }), cylAt(0.02, 0.012, 1.598, 0.405, 0, { ax: 'r', seg: 10 })]), mN, 9);
  /* Flammen in den neun Kammern */
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  const fg = revolve([[1.652, 0], [1.66, 0.022], [1.70, 0.05], [1.80, 0.064], [1.95, 0.062], [2.03, 0.052], [2.05, 0]], { seg: 16, crease: 60 });
  fg.translate(0, CAN_R, 0);
  flame = ring(c.stat, fg, flameMat, 9); flame.userData.nopick = true;
})();

/* ====================== HOCHDRUCKTURBINE ====================== */
c = comp({
  id: 'hpt', name: 'High-pressure turbine (stage 1)', ata: '72-50', color: 0xe8563f, spool: 2, anchor: [2.276, 0.30, 0], lift: 96,
  text: 'The first turbine stage drives the rear compressor and the accessory gearbox through the high-pressure shaft. The turbine nozzle sits in front of the rotor. It accelerates the gas, which comes from the transition ducts of the combustors at over 1,000 °C, and turns it in the direction of rotation onto the blades. The highest temperatures and centrifugal forces of the whole engine are found here. That is why the exhaust gas temperature is measured further aft, where the probes last longer.',
  facts: [['Stages', '1 (turbine stage 1)'], ['Abbreviation', 'Rear compressor drive turbine'], ['Shaft', 'N2, up to 12,250 rpm'], ['Drives', 'compressor stages 7 to 13 and the accessory gearbox']],
  parts: ['Turbine nozzle', 'Rotor', 'Disc', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  ring(c.stat, bladeGeo({ s: 2.215, nu: 6, nv: 3, chord: 0.046, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 54, 0.5);
  ring(c.rot, bladeGeo({ s: 2.276, nu: 6, nv: 4, chord: 0.032, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0015, embed: 0.01 }), mB, 78);
  c.add(revolve(discRotorPts([[2.258, 0.233], [2.294, 0.231]], [{ s: 2.276, bore: 0.0865, web: 0.016, wb: 0.05, hb: 0.05 }], 0.012, 0.012), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  c.add(revolve([[2.258, fTipT(2.258) + 0.0005], [2.294, fTipT(2.294) + 0.0005], [2.294, fTipT(2.294) + 0.008], [2.258, fTipT(2.258) + 0.008]], {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.008, 2.196, 2.305, 0.008, [[2.202, 0.014, 0.012], [2.299, 0.012, 0.012]], 6), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== NIEDERDRUCKTURBINE ====================== */
const LPT = { V: [2.314, 2.398, 2.489], B: [2.3555, 2.442, 2.5315], ax: [0.037, 0.042, 0.033] };
c = comp({
  id: 'lpt', name: 'Low-pressure turbine (stages 2 to 4)', ata: '72-50', color: 0xdc9c3a, spool: 1, anchor: [2.442, 0.345, 0], lift: 70,
  text: 'Turbine stages 2 to 4 drive the front compressor through the long low-pressure shaft, that is the fan and the four stages of the low-pressure compressor. From stage to stage the gas expands and cools, the blades get longer and the duct widens. Because the fan is small and may turn fast, three stages are enough. A modern engine with a large, slow fan needs seven for this.',
  facts: [['Stages', '3 (turbine stages 2 to 4)'], ['Abbreviation', 'Front compressor drive turbine'], ['Shaft', 'N1, up to 8,600 rpm (JT8D-9A)'], ['Drives', 'fan and low-pressure compressor (stages 1 to 6)'], ['Exhaust behind it', 'max. 590 °C at take-off (JT8D-9A)']],
  parts: ['3 nozzle rings', '3 rotors', 'Discs', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  for (let i = 0; i < 3; i++) {
    const ax = LPT.ax[i];
    ring(c.stat, bladeGeo({ s: LPT.V[i], nu: 5, nv: 3, chord: 0.036 + 0.005 * i, stag: 0.6, camber: -0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 62 + i * 6, 0.5);
    ring(c.rot, bladeGeo({ s: LPT.B[i], nu: 5, nv: 4, chord: ax / Math.cos(0.55), stag: -0.55, camber: 0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.006, embed: 0.01 }), mB, 88 - i * 6);
    sh.push(revolve(shellPts(s => fTipT(s) - 0.0015, LPT.B[i] - 0.46 * ax, LPT.B[i] + 0.46 * ax, -0.006, 2), { seg: 72 }));
  }
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.011, rim = sample(rimF, 2.325, 2.552, 14);
  c.add(revolve(discRotorPts(rim, LPT.B.map(s => ({ s, bore: 0.0865, web: 0.008, wb: 0.03, hb: 0.03 })), 0.007, 0.01), { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.006, 2.305, 2.548, 0.008, [[2.311, 0.012, 0.012], [2.542, 0.012, 0.012]], 12), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== TURBINENAUSTRITTSGEHÄUSE UND KONUS ====================== */
c = comp({
  id: 'exhcase', name: 'Turbine exhaust case', ata: '72-50', color: 0x8f867a, anchor: [2.69, 0.385, 0], lift: 54,
  text: 'The turbine exhaust case carries the rear bearing No. 6 of the low-pressure shaft with its scavenge pump in its hub. Struts connect the hub with the outer wall and straighten the exhaust flow. This is where the crew\'s thrust-setting values are measured: probes pick up the total pressure Pt7 behind the turbine for the EPR indication, and thermocouples the exhaust gas temperature (EGT). The engine ends at the rear flange; behind it begins the tailpipe of the aircraft.',
  facts: [['Abbreviation', 'Turbine exhaust case'], ['Carries', 'Bearing No. 6 with scavenge pump'], ['Measuring points', 'Pt7 probes, EGT thermocouples'], ['EGT limit at take-off', '590 °C (JT8D-9A), 650 °C (JT8D-17)']],
  parts: ['Outer wall', 'Struts', 'Hub', 'Bearing No. 6 support']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.75, rough: 0.45 });
  c.add(revolve(casePts(fTipT, 2.548, 2.822, 0.008, [[2.554, 0.012, 0.012], [2.816, 0.010, 0.012]], 10), {}), mC);
  c.add(revolve(shellPts(fHubT, 2.548, 2.822, -0.008, 10), {}), mC);
  ring(c.stat, bladeGeo({ s: 2.69, nu: 7, nv: 4, chord: 0.16, stag: 0.05, camber: 0.02, thick: 0.13, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), mC, 4, 0.5);
  c.add(merge([
    revolve([[2.617, 0.0835], [2.643, 0.0835], [2.643, 0.094], [2.638, 0.099], [2.636, 0.166], [2.626, 0.168], [2.622, 0.099], [2.617, 0.094]], { seg: 64 }),
    revolve([[2.70, 0.150], [2.71, 0.152], [2.752, 0.062], [2.752, 0], [2.742, 0], [2.742, 0.058], [2.702, 0.143]], { seg: 48 })
  ]), mC);
})();

c = comp({
  id: 'cone', name: 'Exhaust cone', ata: '78-10', color: 0x7e7872, anchor: [2.98, 0.10, 0], lift: 40,
  text: 'The cone behind the turbine hub lets the annular exhaust flow merge evenly into a full jet. In the model the engine length of 3.14 m ends at its tip. Around the cone the hot exhaust meets the cold fan air from the bypass duct. Both flows mix in the tailpipe and leave it through a common nozzle.',
  facts: [['Abbreviation', 'Exhaust cone, tail cone'], ['Engine length', '3.138 m (123.56 in) per type certificate']],
  parts: ['Cone']
});
(function () {
  const o = sample(fPlug, 2.822, 3.138, 18), i = o.filter(p => p[1] > 0.012).map(p => [p[0] - 0.002, p[1] - 0.005]).reverse();
  c.add(revolve(o.concat(i), { seg: 64, crease: 50 }), c.ms(c.color, { metal: 0.7, rough: 0.5 }));
})();

/* ====================== NEBENSTROMKANAL ====================== */
c = comp({
  id: 'ductout', name: 'Outer bypass duct', ata: '72-70', color: 0xb9c2ca, anchor: [1.80, 0.515, 0], lift: 40,
  text: 'On the JT8D the bypass flow runs in an annular duct around the whole core engine to the rear flange. The outer fan ducts are therefore also the visible outer skin of the engine. Pipes, cables and bleed ducts are attached to them. The cold fan air washes around the core engine and damps the noise of the hot core jet. The full-length duct has a price: the JT8D cannot be split into modules like later engines, and the core can only be reached through borescope ports or after removing the duct segments. Cold and hot flow meet only behind the turbine.',
  facts: [['Abbreviation', 'Outer fan ducts'], ['Routing', 'from the fan exit to the rear flange'], ['Largest diameter', '1.08 m (42.5 in)'], ['Consequence', 'no modular design as on later engines']],
  parts: ['Duct at the low-pressure compressor', 'Duct at the high-pressure compressor', 'Duct at the diffuser', 'Duct at the combustors', 'Duct at the turbine', 'Rear flange']
});
(function () {
  const mD = c.ms(c.color, { metal: 0.82, rough: 0.34 });
  c.add(revolve(casePts(fByO, 0.535, 0.783, 0.005, [[0.541, 0.012, 0.012], [0.777, 0.014, 0.012], [0.66, 0.006, 0.006]], 10), {}), mD);
  c.add(revolve(casePts(fByO, 0.867, 2.822, 0.005, [[0.873, 0.014, 0.012], [1.10, 0.010, 0.022], [1.335, 0.012, 0.024], [1.578, 0.012, 0.024], [1.89, 0.010, 0.022], [2.196, 0.012, 0.024], [2.548, 0.012, 0.024], [2.816, 0.025, 0.012]], 56), {}), mD);
  /* Längsflansche der geteilten Kanalsegmente */
  const L = [];
  [[0.885, 1.089], [1.111, 1.323], [1.347, 1.566], [1.590, 1.879], [1.901, 2.184], [2.208, 2.536], [2.560, 2.810]].forEach(q => {
    const sm = (q[0] + q[1]) / 2, r = fByO(sm) + 0.005 + 0.004;
    [3, 9].forEach(h => L.push(boxAt(q[1] - q[0], 0.012, 0.016, sm, r, h, { rz: Math.atan2(fByO(q[1]) - fByO(q[0]), q[1] - q[0]) })));
  });
  c.add(merge(L), mD);
})();

c = comp({
  id: 'ductin', name: 'Inner bypass duct', ata: '72-70', color: 0x8fa0ad, anchor: [1.20, 0.365, 0], lift: 176,
  text: 'The inner fan ducts form the inner wall of the bypass duct and cover the compressor and turbine cases. Around the combustors their outer case does this job itself. The bleed valves sit on the inner duct over the high-pressure compressor, together with connections for 6th- and 8th-stage air. The wall ends behind the turbine, where core flow and bypass flow meet.',
  facts: [['Abbreviation', 'Inner fan ducts'], ['Connections', '6th stage (Ps3 sensing), 8th stage (anti-ice)'], ['On the duct', 'Bleed valves'], ['End', 'rear flange, start of the tailpipe']],
  parts: ['Duct at the low-pressure compressor', 'Duct at the high-pressure compressor', 'Duct at the turbine']
});
(function () {
  const mD = c.ms(c.color, { metal: 0.7, rough: 0.42 });
  c.add(merge([
    revolve(shellPts(fByI, 0.535, 0.783, -0.004, 10), {}),
    revolve(shellPts(fByI, 0.867, 1.578, -0.004, 24), {}),
    revolve(shellPts(fByI, 2.196, 2.74, -0.004, 18), {}),
    revolve([[2.74, fByI(2.74) - 0.004], [2.74, fByI(2.74)], [2.80, 0.4105], [2.817, 0.403], [2.822, 0.396], [2.816, 0.3915], [2.80, 0.3905], [2.76, 0.3905]], { crease: 50 })
  ]), mD);
})();
/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'n1', name: 'Low-pressure shaft (N1)', ata: '72-30 / 72-50', color: 0x4c8fd9, spool: 1, ex: [0, 0, 0], anchor: [1.60, 0.0495, 0], lift: 20,
  text: 'The long, thin shaft runs through the middle of the engine and connects the three stages of the low-pressure turbine with the front compressor, that is with fan and low-pressure compressor. It turns inside the hollow high-pressure shaft. Seen from behind, both spools turn clockwise; they are not mechanically linked. Ball bearing No. 2 in the intermediate case takes the thrust of the spool. At the front it runs in bearing No. 1, at the rear in bearing No. 6, and in between the intershaft bearing No. 4½ supports the shaft against the high-pressure shaft.',
  facts: [['Connects', 'Low-pressure turbine with fan and low-pressure compressor'], ['Bearings', 'No. 1, No. 2 (ball, thrust), No. 4½ (roller), No. 6'], ['100 % N1', 'about 8,590 rpm'], ['Maximum speed', '8,600 rpm (JT8D-9A), 8,800 rpm (JT8D-15, -17)'], ['Direction', 'clockwise, seen from behind']],
  parts: ['Front compressor hub', 'Rear compressor hub', 'Turbine shaft']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(merge([
  revolve([[0.085, 0.0665], [0.128, 0.0665], [0.186, 0.1065], [0.236, 0.1065], [0.236, 0.095], [0.19, 0.095], [0.13, 0.054], [0.085, 0.054]], { seg: 48 }),
  revolve([[0.046, 0.018], [0.091, 0.018], [0.091, 0.056], [0.085, 0.056], [0.085, 0.010], [0.046, 0.010]], { seg: 32 }),
  revolve([[0.722, 0.1515], [0.746, 0.1515], [0.786, 0.083], [0.786, 0.0708], [0.815, 0.0708], [0.815, 0.058], [0.776, 0.058], [0.776, 0.079], [0.738, 0.139], [0.722, 0.139]], { seg: 48 })
]), m);
c.add(revolve([[0.80, 0.058], [0.865, 0.058], [0.90, 0.0495], [2.300, 0.0495], [2.335, 0.0865], [2.553, 0.0865], [2.575, 0.0485], [2.66, 0.0485],
  [2.66, 0.036], [2.565, 0.036], [2.545, 0.076], [2.345, 0.076], [2.305, 0.040], [0.80, 0.040]], { seg: 40 }), c.mr(0x3f7fc6, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'n2', name: 'High-pressure shaft (N2)', ata: '72-30 / 72-50', color: 0xe27b3b, spool: 2, ex: [0.9, 0, 0], anchor: [1.75, 0.08, 0], lift: 46,
  text: 'The short, stiff hollow shaft connects the high-pressure turbine with the rear compressor. Together with the combustors they form the gas generator of the engine. The bevel gear that drives the accessory gearbox through the tower shaft sits at the front of the compressor hub. During the start the power flows the other way: the starter turns the high-pressure spool up through gearbox and tower shaft. The spool runs in bearing No. 3 in the intermediate case, bearing No. 4 in the diffuser case and bearing No. 5 in the combustor section in front of the turbine.',
  facts: [['Connects', 'High-pressure turbine with compressor stages 7 to 13'], ['Bearings', 'No. 3, No. 4, No. 5'], ['100 % N2', '12,250 rpm'], ['Direction', 'clockwise, seen from behind']],
  parts: ['Front compressor hub', 'Rear compressor hub', 'Turbine shaft']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.820, 0.0848], [0.875, 0.0848], [0.912, 0.1195], [0.940, 0.1195], [0.940, 0.108], [0.916, 0.108], [0.880, 0.073], [0.820, 0.073]], { seg: 48 }), m);
c.add(revolve([[1.289, 0.1265], [1.311, 0.1265], [1.385, 0.0885], [1.425, 0.0885], [1.445, 0.080], [2.13, 0.080], [2.145, 0.0825], [2.185, 0.0825], [2.20, 0.080], [2.245, 0.080], [2.251, 0.088], [2.301, 0.088],
  [2.301, 0.0705], [1.44, 0.0705], [1.38, 0.078], [1.305, 0.115], [1.289, 0.115]], { seg: 48 }), m);

c = comp({
  id: 'brg', name: 'Main bearings', ata: '72 / 79', color: 0xf3c44f, ex: [0, 0, 0], anchor: [0.800, 0.09, 0], lift: 34,
  text: 'Seven rolling bearings carry the two spools. They are numbered from front to rear: No. 1 to No. 6, with bearing No. 4½ in between. Ball bearings take the axial thrust, roller bearings allow for the thermal growth of the shafts. Bearing No. 4½ is special: it sits between the two shafts and supports the low-pressure shaft inside the high-pressure shaft, so both its inner and outer ring turn. Oil lubricates and cools the bearings; seals and seal air keep it in the bearing compartments.',
  facts: [['No. 1', 'inlet case, low-pressure spool front'], ['No. 2', 'intermediate case, ball bearing, thrust of the low-pressure spool'], ['No. 3', 'intermediate case, high-pressure spool front'], ['No. 4', 'diffuser case, high-pressure spool'], ['No. 4½', 'roller bearing between the two shafts'], ['No. 5', 'combustor section, high-pressure spool rear'], ['No. 6', 'turbine exhaust case, low-pressure spool rear'], ['Note', 'type of bearings No. 1, 3, 4, 5 and 6 assumed in the model']]
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2);
  bearing(c, g1, 0.105, 0.084, 'R', 0.010, mIn, mOut, mB);          // Nr. 1
  bearing(c, g1, 0.800, 0.090, 'B', 0.011, mIn, mOut, mB);          // Nr. 2
  bearing(c, g2, 0.858, 0.104, 'B', 0.011, mIn, mOut, mB);          // Nr. 3
  bearing(c, g2, 1.405, 0.106, 'R', 0.010, mIn, mOut, mB);          // Nr. 4
  bearing(c, g1, 2.020, 0.060, 'R', 0.006, mIn, mIn, mB, g2);       // Nr. 4½: Aussenring dreht mit N2
  bearing(c, g2, 2.165, 0.100, 'R', 0.010, mIn, mOut, mB);          // Nr. 5
  bearing(c, g1, 2.630, 0.066, 'R', 0.010, mIn, mOut, mB);          // Nr. 6
})();
/* ====================== GONDEL (Boeing 737-200, linkes Triebwerk) ====================== */
/* Aussenkontur als Radius um eine nach unten versetzte Mitte: Unter dem Triebwerk liegen Getriebe und Anbaugeräte, die Gondel ist deshalb unten tiefer als oben */
const NAO = [[-1.02, 0.545], [-1.014, 0.570], [-0.985, 0.598], [-0.92, 0.628], [-0.80, 0.658], [-0.55, 0.695], [-0.25, 0.722], [0.1, 0.734], [0.6, 0.737], [1.5, 0.737], [2.4, 0.737],
  [3.0, 0.722], [3.5, 0.685], [3.9, 0.640], [4.2, 0.600], [4.45, 0.565], [4.7, 0.528], [4.95, 0.482], [5.2, 0.430], [5.32, 0.402]];
const fNaO = curveFn(NAO);
const naOff = s => -0.125 * sstep(-0.98, -0.25, s) * (1 - sstep(3.3, 4.35, s));
/* Abstand der Aussenhaut von der Triebwerksachse bei Uhrposition h, d = Tiefe unter der Haut */
function naR(s, h, d) { const o = naOff(s), R = fNaO(s) - (d || 0), ca = Math.cos(h * H2R); return o * ca + Math.sqrt(Math.max(0, o * o * ca * ca + R * R - o * o)); }
/* Rotationskörper der Gondel nach unten schieben: Anteil w(s, r) zwischen 0 (Triebwerksseite) und 1 (Aussenhaut), Normalen werden nachgeführt */
function nacShift(g, wfn) {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = wfn ? wfn(x, Math.hypot(y, z)) : 1;
    if (w <= 0) continue;
    p.setY(i, y + naOff(x) * w);
    const d = (naOff(x + 0.01) - naOff(x - 0.01)) / 0.02 * w, nx = n.getX(i) - d * n.getY(i), ny = n.getY(i), nz = n.getZ(i), l = Math.hypot(nx, ny, nz) || 1;
    n.setXYZ(i, nx / l, ny / l, nz / l);
  }
  return g;
}

c = comp({
  id: 'inlet', name: 'Air intake', ata: '71-60', color: 0xcfd5da, anchor: [-0.55, naR(-0.55, 0), 0], lift: 34,
  text: 'The intake leads the air evenly and with little loss to the inlet case. Its thick, rounded lip keeps the flow attached in crosswind and on the ground. In icing conditions hot air from the 13th compressor stage flows through its own valve into the cavity behind the lip. On the Boeing 737-200 the nacelle sits directly under the wing without a pylon. It is deeper at the bottom than at the top, because the accessory gearbox with its units is there.',
  facts: [['Abbreviation', 'Nose cowl'], ['Lip anti-ice', '13th-stage air, own valve'], ['Installation', 'Boeing 737-200, directly under the wing'], ['Shape', 'deeper at the bottom than at the top'], ['In the model', 'contour approximated from photos']],
  parts: ['Intake lip', 'Cavity for the anti-ice air', 'Intake duct', 'Outer skin']
});
(function () {
  const sL = -0.86, sq = (fn, a, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const s = a + (b - a) * Math.pow(i / n, 2); o.push([s, fn(s)]); } return o; };
  const wI = (x, r) => { const ri = fInl(x), ro = fNaO(x); return sstep(ri + 0.004, Math.max(ri + 0.03, ro - 0.045), r); };
  /* Lippe mit Hohlraum */
  const a = sq(fInl, S_LIP, sL, 18).reverse(), b = sq(fNaO, S_LIP, sL, 18).slice(1);
  const ci = sample(s => fInl(s) + 0.010, -0.992, sL - 0.008, 10).reverse(), co = sample(s => fNaO(s) - 0.010, -0.992, sL - 0.008, 10);
  c.add(nacShift(merge([revolve(a.concat(b), { seg: 120, crease: 50 }), revolve(ci.concat(co), { seg: 120, inv: true, crease: 50 })]), wI), c.ms(0xd9dee3, { metal: 0.95, rough: 0.2 }));
  /* Einlaufkanal und Aussenhaut mit Hohlraum */
  const ib = sample(fInl, sL, -0.004, 16), ob = sample(fNaO, sL, -0.004, 16).reverse();
  const hi = sample(s => fInl(s) + 0.03, sL + 0.008, -0.016, 12), ho = sample(s => fNaO(s) - 0.01, sL + 0.008, -0.016, 12).reverse();
  c.add(nacShift(merge([revolve(ib.concat(ob), { seg: 120 }), revolve(hi.concat(ho), { seg: 120, inv: true })]), wI), c.ms(c.color, { metal: 0.6, rough: 0.36 }));
})();

c = comp({
  id: 'cowl', name: 'Engine cowling', ata: '71-10', color: 0xc9d0d6, anchor: [1.5, naR(1.5, 0), 0], lift: 50,
  text: 'The cowling encloses the engine from the inlet case to behind the rear flange. It consists of two fixed upper parts and two lower doors that open for maintenance. Underneath, on the outside of the bypass duct, are all pipes, valves and accessories. Because on the JT8D the bypass duct belongs to the engine itself, the cowling is just a shell: it forms the outer contour and closes off the space that fire detection and extinguishing watch over.',
  facts: [['Abbreviation', 'Engine cowling'], ['Design', '2 fixed upper parts, 2 lower maintenance doors'], ['Underneath', 'gearbox, accessories, pipes, valves'], ['In the model', 'contour and joints approximated']],
  parts: ['Fixed upper parts', 'Lower maintenance doors', 'Latches on the underside']
});
m = c.ms(c.color, { metal: 0.6, rough: 0.36 });
c.add(nacShift(revolve(shellPts(fNaO, -0.002, 3.0, -0.018, 44), { seg: 120 })), m);
(function () {
  const seam = h => nacShift(revolve(shellPts(s => fNaO(s) - 0.0185, 0.03, 2.97, 0.020, 30), { a0: h * H2R - 0.004, a1: h * H2R + 0.004, seg: 1 }));
  c.add(merge([seam(3), seam(9), seam(6)]), c.ms(0x4a545d, { metal: 0.3, rough: 0.6 }));
})();

c = comp({
  id: 'tailpipe', name: 'Tailpipe with nozzle', ata: '78-10', color: 0xa39c92, anchor: [3.7, fTpI(3.7) + 0.005, 0], lift: 60,
  text: 'The tailpipe begins at the rear flange of the engine. In it the hot core jet and the cold bypass flow meet and leave the engine through a common, fixed nozzle. When the Boeing 737-200 received the target thrust reverser in 1969, the tailpipe was lengthened by 48 inches (1.22 m). Since then the two reverser doors sit at the end of the pipe. The rear nacelle fairing covers the pipe up to the doors.',
  facts: [['Abbreviation', 'Tailpipe, exhaust nozzle'], ['Nozzle', 'fixed, common for core and bypass flow'], ['Extension 1969', '48 in (1.22 m), with the target reverser'], ['Thrust indication', 'pressure ratio Pt7 / Pt2 (EPR)'], ['In the model', 'length and contour approximated']],
  parts: ['Tailpipe', 'Nozzle', 'Rear nacelle fairing', 'Frames']
});
(function () {
  const mP = c.ms(c.color, { metal: 0.8, rough: 0.38 }), mF = c.ms(0xc9d0d6, { metal: 0.6, rough: 0.36 });
  c.add(revolve(casePts(fTpI, 2.826, S_NOZ, 0.005, [[2.834, 0.026, 0.016], [3.42, 0.010, 0.012], [3.98, 0.010, 0.012], [4.41, 0.010, 0.012], [4.985, 0.005, 0.03]], 44), { seg: 120 }), mP);
  c.add(nacShift(revolve(shellPts(fNaO, 3.004, 4.43, -0.016, 26), { seg: 120 })), mF);
  const fr = [3.42, 3.98, 4.41].map(s => revolve([[s - 0.005, fTpI(s) + 0.004], [s + 0.005, fTpI(s) + 0.004], [s + 0.005, fNaO(s) - 0.015], [s - 0.005, fNaO(s) - 0.015]], { seg: 96 }));
  c.add(nacShift(merge(fr), (x, r) => clamp((r - fTpI(x) - 0.004) / (fNaO(x) - 0.019 - fTpI(x)), 0, 1)), c.ms(0x8d969e, { metal: 0.6, rough: 0.5 }));
})();

/* ---------- Zielschubumkehrer: zwei Klappen am Viergelenk ----------
   Klappen-Lokalsystem: x = s, y = zur Klappenmitte, Drehung um z. Die Endlage ist eine Drehung um -th um den Pol (Px, Py);
   jeder feste Lenkerpunkt Q liegt auf der Geraden durch den Pol, die den Winkel zum Klappenpunkt B halbiert. */
const TR = (function () {
  const th = 60 * PI / 180, s0 = S_NOZ, sD = 5.48;
  const Py = -(sD - s0) / (Math.sin(th) + Math.tan(th / 2) * (1 - Math.cos(th))), Px = s0 - Py * Math.tan(th / 2);
  const piv = (B, qy) => { const al = Math.atan2(B[1] - Py, B[0] - Px) - th / 2, t = (qy - Py) / Math.sin(al); return [Px + t * Math.cos(al), qy]; };
  const rot = p => { const x = p[0] - Px, y = p[1] - Py, cs = Math.cos(th), sn = -Math.sin(th); return [Px + x * cs - y * sn, Py + x * sn + y * cs]; };
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), crs = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
  const B1 = [4.56, 0.04], B2 = [4.90, 0.04], Q1 = piv(B1, 0.03), Q2 = piv(B2, 0.03), E = rot(B1);
  const a0 = Math.atan2(B1[1] - Q1[1], B1[0] - Q1[0]); let a1 = Math.atan2(E[1] - Q1[1], E[0] - Q1[0]); while (a1 > a0) a1 -= TAU;
  return {
    th, s0, sF: 4.45, yr: 0.06, zL: 0.45, B1, B2, Q1, Q2, L1: d(B1, Q1), L2: d(B2, Q2), LC: d(B1, B2), a0, a1, crs, sgn: Math.sign(crs(B1, B2, Q2)),
    dp: 0.16, Lp: 0.20, xr: 4.62, doors: [], l1: [], l2: [], push: [], heads: [], rods: []
  };
})();
function trPose(k) {
  const a = lerp(TR.a0, TR.a1, k), b1 = [TR.Q1[0] + TR.L1 * Math.cos(a), TR.Q1[1] + TR.L1 * Math.sin(a)];
  const dx = TR.Q2[0] - b1[0], dy = TR.Q2[1] - b1[1], d = Math.hypot(dx, dy);
  const aa = (TR.LC * TR.LC - TR.L2 * TR.L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, TR.LC * TR.LC - aa * aa));
  const mx = b1[0] + aa * dx / d, my = b1[1] + aa * dy / d;
  let b2 = [mx + h * dy / d, my - h * dx / d];
  if (Math.sign(TR.crs(b1, b2, TR.Q2)) !== TR.sgn) b2 = [mx - h * dy / d, my + h * dx / d];      // immer derselbe Ast des Viergelenks
  return { a, b1, b2, del: Math.atan2(b2[1] - b1[1], b2[0] - b1[0]) - Math.atan2(TR.B2[1] - TR.B1[1], TR.B2[0] - TR.B1[0]) };
}
c = comp({
  id: 'reverser', name: 'Thrust reverser', ata: '78-30', color: 0xaab3ba, anchor: [4.85, fNaO(4.85), 1.167], lift: 44,
  text: 'In flight two doors form the tail of the nacelle. After touchdown they swing aft, guided by links, meet behind the nozzle and throw the whole exhaust jet forwards at an angle, the hot core jet as well as the bypass flow. The doors are turned 35° from the vertical: the upper one deflects the jet upwards and inboard, the lower one downwards and outboard. They are moved hydraulically. This target type replaced the original reversers with internal doors in 1969, which had worked poorly on the 737. At a pressure ratio of 1.5 it is about twice as effective.',
  facts: [['Type', 'Target thrust reverser, 2 doors'], ['Introduced', '1969, with the lengthened tailpipe'], ['Door position', 'turned 35° from the vertical'], ['Guidance', 'four-bar linkage with links on both side beams'], ['Actuation', 'hydraulic, with locks'], ['Acts on', 'core jet and bypass flow'], ['In the model', 'links, actuators and swing angle approximated']],
  parts: ['Upper reverser door', 'Lower reverser door', 'Side beams with fairing', 'Drag links', 'Hydraulic actuators']
});
(function () {
  const mD = c.ms(c.color, { metal: 0.75, rough: 0.4 }), mK = c.ms(0x7f8b95, { metal: 0.6, rough: 0.5 }), mL = c.ms(0xd7dde2, { metal: 0.9, rough: 0.25 });
  const mF = c.ms(0xc9d0d6, { metal: 0.6, rough: 0.36 }), mA = c.ms(0x9aa6b1, { metal: 0.7, rough: 0.4 });
  const RG = new T.Group(); RG.rotation.x = -35 * PI / 180; c.stat.add(RG);
  /* Klappe: Stück der Gondelhaut. Die Hinterkante liegt in der Ebene s = s0 + y / tan(th), die ausgefahren zur Trennebene der beiden Klappen wird */
  const tD = s => lerp(0.030, 0.014, sstep(TR.sF, 5.25, s)), rS = (s, sd) => fNaO(s) - (sd ? tD(s) : 0);
  const doorGeo = panelGeo(44, 16, (u, v, sd) => {
    const f = 2 * u - 1;
    let sT = 5.1; for (let i = 0; i < 12; i++) { const r = rS(sT, sd); sT = TR.s0 + r * Math.cos(f * Math.acos(TR.yr / r)) / Math.tan(TR.th); }
    const s = lerp(TR.sF, sT, v), r = rS(s, sd), a = f * Math.acos(TR.yr / r);
    return new T.Vector3(s - TR.B1[0], r * Math.cos(a) - TR.B1[1], -r * Math.sin(a));
  });
  const lug = (B, sg) => { const zi = Math.sqrt(Math.pow(rS(B[0], 1), 2) - 0.0049) + 0.01, z0 = TR.zL + 0.008; return new T.BoxGeometry(0.05, 0.066, zi - z0).translate(B[0] - TR.B1[0], 0.052 - TR.B1[1], sg * (zi + z0) / 2); };
  const lugs = merge([lug(TR.B1, 1), lug(TR.B1, -1), lug(TR.B2, 1), lug(TR.B2, -1)]);
  const eye = (x, rad, len) => { const g2 = new T.CylinderGeometry(rad, rad, len, 14); g2.rotateX(PI / 2); g2.translate(x, 0, 0); return g2; };
  const bar = (L, h, t, extra) => merge([new T.BoxGeometry(L, h, t).translate(L / 2, 0, 0), eye(0, h * 0.72, t * 1.3), eye(L, h * 0.72, t * 1.3)].concat(extra || []));
  const g1 = bar(TR.L1, 0.024, 0.011, [eye(TR.dp, 0.008, 0.05)]), g2 = bar(TR.L2, 0.024, 0.011), gp = bar(TR.Lp, 0.014, 0.007);
  function half(parent) {
    const piv = new T.Group(); parent.add(piv); TR.doors.push(piv);
    piv.add(new T.Mesh(doorGeo, mD)); piv.add(new T.Mesh(lugs, mK));
    [1, -1].forEach(sg => {
      const a = new T.Mesh(g1, mL); a.position.set(TR.Q1[0], TR.Q1[1], sg * TR.zL); parent.add(a); TR.l1.push(a);
      const b = new T.Mesh(g2, mL); b.position.set(TR.Q2[0], TR.Q2[1], sg * TR.zL); parent.add(b); TR.l2.push(b);
      const p = new T.Mesh(gp, mL); p.position.set(0, 0, sg * (TR.zL + 0.016)); parent.add(p); TR.push.push(p);
    });
  }
  half(RG);
  const LO = new T.Group(); LO.rotation.x = PI; RG.add(LO); half(LO);
  /* Seitenträger: Schiene am Schubrohr, Verkleidung mit spitzem Ende, Lagerböcke der Lenker, Hydraulikzylinder mit Kreuzkopf (Rahmen: x = s, y = seitlich nach aussen, z = Höhe) */
  const zi = s => fTpI(Math.min(s, S_NOZ)) + 0.006;
  const hb = s => s <= 5.0 ? 0.058 : 0.058 * Math.pow(Math.max(0, 1 - Math.pow((s - 5.0) / 0.5, 2)), 0.8);
  const zo = curveFn([[4.40, fNaO(4.40)], [4.6, fNaO(4.6)], [4.85, 0.522], [5.1, 0.497], [5.3, 0.468], [5.5, 0.430]]);
  const S = []; for (let i = 0; i <= 44; i++) S.push(4.40 + 1.10 * i / 44);
  const rail = loftGeo(S.map(s => ({ s, y0: zi(s), y1: lerp(zi(s) + 0.02, zo(s) - 0.007, sstep(5.2, 5.3, s)), w: Math.max(0.004, Math.min(0.045, hb(s))) })), 16);
  const skin = loftGeo(S.map(s => ({ s, y0: zo(s) - 0.007, y1: zo(s), w: Math.max(0.004, hb(s)) })), 16);
  const boss = [];
  [TR.Q1, TR.Q2].forEach(Q => [1, -1].forEach(sg => { const y0 = zi(Q[0]), y1 = TR.zL + 0.012; boss.push(new T.CylinderGeometry(0.014, 0.014, y1 - y0, 12).translate(Q[0], (y0 + y1) / 2, sg * Q[1])); }));
  const cyl = new T.CylinderGeometry(0.022, 0.022, 0.34, 16); cyl.rotateZ(-PI / 2); cyl.translate(4.45, 0.49, 0);
  const cylEnd = new T.BoxGeometry(0.04, 0.07, 0.04).translate(4.275, 0.475, 0);
  const rodG = new T.CylinderGeometry(0.009, 0.009, 1, 10); rodG.rotateZ(-PI / 2); rodG.translate(0.5, 0, 0);
  const headG = new T.BoxGeometry(0.05, 0.062, 0.03);
  const fixK = merge([rail].concat(boss)), fixA = merge([cyl, cylEnd]);
  [-1, 1].forEach(sg => {
    const SG = new T.Group(); SG.rotation.x = sg * PI / 2; RG.add(SG);
    SG.add(new T.Mesh(fixK, mK)); SG.add(new T.Mesh(skin, mF)); SG.add(new T.Mesh(fixA, mA));
    const rod = new T.Mesh(rodG, mL); rod.position.set(TR.xr, 0.49, 0); SG.add(rod); TR.rods.push(rod);
    const hd = new T.Mesh(headG, mA); hd.position.set(TR.xr, 0.471, 0); SG.add(hd); TR.heads.push(hd);
  });
})();
/* Stellung des Schubumkehrers: k = 0 (verstaut) .. 1 (ausgefahren) */
function setReverser(k) {
  const P = trPose(clamp(k, 0, 1)), a2 = Math.atan2(P.b2[1] - TR.Q2[1], P.b2[0] - TR.Q2[0]);
  TR.doors.forEach(d => { d.position.set(P.b1[0], P.b1[1], 0); d.rotation.z = P.del; });
  TR.l1.forEach(l => { l.rotation.z = P.a; }); TR.l2.forEach(l => { l.rotation.z = a2; });
  /* Kreuzkopf auf der Mittellinie, Schubstange zum Zapfen auf dem vorderen Lenker */
  const px = TR.Q1[0] + TR.dp * Math.cos(P.a), py = TR.Q1[1] + TR.dp * Math.sin(P.a), xc = px - Math.sqrt(Math.max(0, TR.Lp * TR.Lp - py * py));
  TR.heads.forEach(h => { h.position.x = xc; }); TR.rods.forEach(r => { r.scale.x = Math.max(0.02, xc - TR.xr); });
  TR.push.forEach(p => { p.position.x = xc; p.rotation.z = Math.atan2(py, px - xc); });
}
setReverser(0);
/* ====================== FLANSCHVERSCHRAUBUNGEN UND KLEINTEILE ====================== */
(function () {
  const B = (id, s, r, n, o) => bolts(byId[id], s, r, n, o);
  B('inletcase', 0.006, fFanO(0.006) + 0.006 + 0.005, 48, { size: 0.0042, len: 0.028 });          // zum Einlauf
  B('fancase', 0.135, fFanO(0.135) + 0.009 + 0.0045, 60, { size: 0.004, len: 0.036 });
  B('fancase', 0.297, fFanO(0.297) + 0.009 + 0.0045, 60, { size: 0.004, len: 0.034 });
  B('fanexit', 0.459, fByO(0.459) + 0.008 + 0.005, 60, { size: 0.004, len: 0.036 });
  B('fanexit', 0.535, fByO(0.535) + 0.008 + 0.005, 60, { size: 0.004, len: 0.036 });
  B('intcase', 0.783, fByO(0.783) + 0.012 + 0.012, 60, { size: 0.0045, len: 0.036 });
  B('intcase', 0.867, fByO(0.867) + 0.012 + 0.012, 60, { size: 0.0045, len: 0.036 });
  B('hpc', 0.873, fTipF(0.873) + 0.007 + 0.0065, 44, { size: 0.0032, len: 0.022 });
  B('diffuser', 1.325, fTipF(1.325) + 0.007 + 0.0065, 48, { size: 0.0032, len: 0.03 });
  B('comb', 1.578, 0.391 + 0.008 + 0.0075, 54, { size: 0.0036, len: 0.03 });
  B('comb', 2.196, 0.391 + 0.008 + 0.0075, 54, { size: 0.0036, len: 0.03 });
  B('lpt', 2.305, fTipT(2.305) + 0.006 + 0.008 + 0.0065, 48, { size: 0.0034, len: 0.03 });
  B('exhcase', 2.548, fTipT(2.548) + 0.008 + 0.0065, 48, { size: 0.0034, len: 0.03 });
  [1.335, 1.578, 2.196, 2.548].forEach(s => B('ductout', s, fByO(s) + 0.005 + 0.0065, 72, { size: 0.0036, len: 0.03 }));
  B('ductout', 2.822, fByO(2.822) + 0.005 + 0.014, 72, { size: 0.0045, len: 0.04 });               // hinterer Flansch zum Schubrohr
  /* Verschlüsse der unteren Wartungsklappen */
  const cw = byId.cowl;
  cw.add(merge([0.35, 0.95, 1.55, 2.15, 2.75].map(s => boxAt(0.085, 0.012, 0.05, s, naR(s, 6) + 0.001, 6))), cw.ms(0x6f7a84, { metal: 0.6, rough: 0.4 }));
})();
/* ====================== ANBAUGERÄTE UND SYSTEME ======================
   Gesichert sind die Bauteile und ihre Aufgaben (Kennblatt, Baugruppenbeschreibung, Unfallberichte).
   Die genaue Lage der Geräte am Getriebe und der Verlauf der Leitungen sind angenähert. */
c = comp({
  id: 'agb', name: 'Accessory gearbox and drive', ata: '72-60', color: 0x7f8b97, anchor: [0.815, 0.705, 6], lift: 30, label: false,
  text: 'At the front of the high-pressure shaft a bevel gear meshes with the tower shaft. It runs through the lower strut of the intermediate case into the accessory gearbox, which hangs under the engine. There it drives the generator, hydraulic pump, fuel pump with control, the oil pumps and the N2 speed sensor. During the start the power flows the other way: the air starter turns the high-pressure shaft up through gearbox and tower shaft. A second, small drive sits at the front in the hub of the inlet case, on the low-pressure shaft. It drives the N1 speed sensor and the scavenge pump of bearing No. 1.',
  facts: [['Position', 'under the engine, on the intermediate case'], ['Drive', 'high-pressure shaft (N2) through the tower shaft'], ['Starter', '0.597 : 1 to N2'], ['Generator drive', '0.700 : 1'], ['Hydraulic pump', '0.292 : 1'], ['N2-Drehzahlgeber', '0.343 : 1'], ['Front accessory drive', 'N1 speed sensor (0.489 : 1), scavenge pump bearing No. 1'], ['In the model', 'arrangement of the units on the gearbox approximated']],
  parts: ['Bevel gear on the high-pressure shaft', 'Tower shaft', 'Gearbox housing', 'Generator with constant speed drive', 'Hydraulic pump']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 });
  c.add(revolve([[0.70, 0.565], [0.92, 0.565], [0.93, 0.575], [0.93, 0.695], [0.92, 0.705], [0.70, 0.705], [0.69, 0.695], [0.69, 0.575]], { a0: 5.1 * H2R, a1: 6.9 * H2R, seg: 14 }), mG);
  /* Aufhängung am Zwischengehäuse und Gehäuse der Königswelle */
  c.add(merge([cylAt(0.036, 0.075, 0.825, 0.532, 6, { ax: 'r', seg: 14 }), boxAt(0.05, 0.075, 0.04, 0.825, 0.532, 5.45), boxAt(0.05, 0.075, 0.04, 0.825, 0.532, 6.55)]), mG);
  c.add(pipeGeo([P3(0.832, 0.118, 6), P3(0.832, 0.57, 6)], 0.011, { seg: 2 }), mSh);
  c.add(cylAt(0.021, 0.03, 0.832, 0.119, 6, { ax: 'r', r2: 0.012, seg: 12 }), mSh);
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[0.822, 0.0848], [0.842, 0.0848], [0.842, 0.098], [0.822, 0.108]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  /* Generator mit Konstantdrehzahlantrieb (vorn links) und Hydraulikpumpe (vorn rechts) */
  c.add(latheAt([[-0.43, 0.03], [-0.425, 0.06], [-0.40, 0.078], [-0.26, 0.078], [-0.255, 0.084], [-0.235, 0.084], [-0.23, 0.07], [-0.20, 0.07], [-0.196, 0.086], [-0.05, 0.086], [-0.046, 0.094], [-0.008, 0.094], [-0.004, 0.07], [0, 0.07]], 0.69, 0.645, 6.55), c.ms(0x5d7fa8, { metal: 0.6, rough: 0.4 }));
  c.add(latheAt([[-0.20, 0.02], [-0.195, 0.036], [-0.17, 0.04], [-0.14, 0.04], [-0.135, 0.052], [-0.03, 0.052], [-0.026, 0.066], [-0.008, 0.066], [-0.004, 0.045], [0, 0.045]], 0.69, 0.635, 5.45), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'start', name: 'Start system', ata: '80', color: 0xf08a3c, anchor: [1.05, 0.725, 5.45], lift: 30, label: false,
  text: 'Compressed air from the APU, the running second engine or a ground cart flows through the starter valve into the air starter on the accessory gearbox. Its turbine turns the high-pressure shaft up through gearbox and tower shaft. At about 20 % N2 the pilot moves the start lever to idle: fuel and ignition come on together. Once the engine sustains itself, the starter is switched off and the starter valve closes.',
  facts: [['Air starter', 'on the accessory gearbox, 0.597 : 1 to N2'], ['Air source', 'APU, other engine or ground cart'], ['Fuel and ignition', 'start lever to idle at about 20 % N2'], ['Starter off', 'in the model at 38 % N2 (approximate)']],
  parts: ['Air starter', 'Starter valve', 'Starter air duct']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 });
  c.add(latheAt([[0, 0.06], [0.004, 0.06], [0.008, 0.085], [0.026, 0.085], [0.03, 0.062], [0.05, 0.062], [0.06, 0.078], [0.15, 0.078], [0.16, 0.068], [0.19, 0.068], [0.23, 0.06], [0.235, 0.045]], 0.93, 0.64, 5.45), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[1.64, 0.56, 1.75], [1.56, 0.56, 1.75], [1.45, 0.56, 1.9], [1.33, 0.56, 2.2]].concat(arc(1.26, 0.562, 2.6, 4.4, 6), [[1.21, 0.566, 4.75], [1.14, 0.572, 5.05], [1.10, 0.578, 5.25]]);
  c.add(merge([pipeGeo(path, 0.03, { rs: 10 }), cylAt(0.042, 0.016, 1.633, 0.56, 1.75, { seg: 18 })]), mD);          // Flansch: Anschluss an die Luftleitung des Flugzeugs
  c.add(valveOn(path, 0.5, 0.03, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'fcu', name: 'Fuel control (JFC60)', ata: '73-20', color: 0x8a9a6a, anchor: [1.185, 0.692, 6.55], lift: 30, label: false,
  text: 'The JT8D has no engine computer. A hydromechanical fuel control by Hamilton Standard meters the fuel purely mechanically, with flyweights, pressure bellows and cams. It works with four inputs: thrust lever position, N2 speed, inlet temperature Tt2 and burner pressure. From these it sets the largest and the smallest allowed fuel flow, so that the compressor does not surge during acceleration and the flame does not go out during deceleration. The pilots set the thrust by the EPR gauge and watch the speed and exhaust temperature limits by hand.',
  facts: [['Type', 'hydromechanical, Hamilton Standard JFC60'], ['Inputs', 'thrust lever, N2, Tt2, burner pressure'], ['Tt2 sensor', 'inlet case, 7 o\'clock'], ['Thrust setting', 'by hand, using EPR'], ['In the model', 'position on the gearbox and pipes approximated']],
  parts: ['Control', 'Tt2 line', 'Burner pressure sense line', 'Linkage to the thrust lever']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.55, rough: 0.5 }), mP = c.mp(0xb8c79a, { metal: 0.5, rough: 0.45 });
  c.add(merge([boxAt(0.15, 0.11, 0.13, 1.185, 0.635, 6.55), cylAt(0.036, 0.07, 1.295, 0.635, 6.55, { seg: 14 }), cylAt(0.014, 0.05, 1.17, 0.70, 6.55, { ax: 't', seg: 10 }), boxAt(0.016, 0.05, 0.012, 1.168, 0.72, 6.69)]), mB);
  c.add(merge([
    pipeGeo([[0.03, 0.548, 7.0], [0.15, 0.556, 7.0], [0.46, 0.556, 7.0], [0.70, 0.535, 7.0], [0.95, 0.53, 6.95], [1.10, 0.545, 6.85], [1.16, 0.585, 6.7]], 0.004, { rs: 6 }),
    pipeGeo([[1.50, 0.372, 6.7], [1.50, 0.46, 6.7], [1.49, 0.525, 6.7], [1.44, 0.55, 6.68], [1.34, 0.575, 6.62], [1.27, 0.60, 6.58]], 0.004, { rs: 6 }),
    pipeGeo([[1.165, 0.74, 6.71], [1.13, 0.68, 7.5], [1.10, 0.60, 8.2]].concat(arc(1.08, 0.57, 8.7, 11.0, 6)), 0.006, { rs: 6 })
  ]), mP);
  c.add(merge([boxAt(0.05, 0.014, 0.03, 1.08, 0.572, 11.02), cylAt(0.01, 0.022, 1.08, 0.572, 11.02, { ax: 'r', seg: 10 })]), mB);                    // Umlenkhebel: von hier laufen die Seilzüge in den Flügel
})();

c = comp({
  id: 'oil', name: 'Oil system', ata: '79', color: 0xe3b53a, anchor: [0.43, 0.79, 7.5], lift: 30, label: false,
  text: 'The pressure pump in the accessory gearbox draws oil from the tank and pushes it through the fuel-oil cooler to the seven main bearings and the gearboxes. Scavenge pumps suck it out of the bearing compartments again: the front one sits in the front accessory drive at bearing No. 1, the rearmost at bearing No. 6. The lines to them run through hollow struts, at the front through the inlet guide vane at 6 o\'clock, in the middle through the diffuser case. In the cooler the hot oil gives its heat to the fuel. That helps twice: the oil stays cool and the fuel is warmed up.',
  facts: [['Oil pressure', '40 to 55 psi (2.8 to 3.8 bar)'], ['Minimum pressure', '35 psi (2.4 bar)'], ['Oil tank', '4.5 US gallons (17 litres)'], ['Scavenge pumps', 'among others at bearings No. 1 and No. 6'], ['Cooling', 'Fuel-oil cooler'], ['In the model', 'position of tank, cooler and lines approximated']],
  parts: ['Oil tank', 'Fuel-oil cooler', 'Line to bearing No. 1', 'Line to bearing No. 4', 'Line to bearing No. 6']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 }), mU = c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 });
  c.add(latheAt([[0, 0.05], [0.012, 0.085], [0.035, 0.11], [0.07, 0.12], [0.31, 0.12], [0.345, 0.11], [0.368, 0.085], [0.38, 0.05]], 0.24, 0.67, 7.5, { seg: 28 }), mT);
  c.add(merge([
    cylAt(0.024, 0.034, 0.50, 0.6816, 7.856, { ax: 't', seg: 12 }),
    latheAt([[0, 0.02], [0.006, 0.045], [0.21, 0.045], [0.216, 0.02]], 1.29, 0.60, 5.3),
    cylAt(0.05, 0.012, 1.33, 0.60, 5.3, { seg: 16 }), cylAt(0.05, 0.012, 1.47, 0.60, 5.3, { seg: 16 })
  ]), mU);
  const P = [];
  P.push(pipeGeo([[0.615, 0.66, 7.5], [0.68, 0.655, 7.42], [0.74, 0.645, 7.2], [0.76, 0.64, 6.88]], 0.012));                                                       // Tank -> Pumpe im Getriebe
  P.push(pipeGeo([[0.93, 0.67, 6.05], [1.05, 0.67, 6.02], [1.18, 0.665, 5.9], [1.25, 0.63, 5.6], [1.29, 0.60, 5.3]], 0.011));                                      // Getriebe -> Kühler
  P.push(pipeGeo([[1.506, 0.60, 5.3], [1.56, 0.575, 5.5], [1.64, 0.548, 5.62], [1.75, 0.538, 5.65], [2.2, 0.538, 5.65], [2.5, 0.538, 5.3], [2.62, 0.538, 4.8], [2.67, 0.536, 4.55], [2.69, 0.52, 4.5], [2.69, 0.40, 4.5], [2.69, 0.25, 4.5], [2.685, 0.14, 4.5], [2.66, 0.095, 4.5]], 0.008));   // Lager Nr. 6
  P.push(pipeGeo([[1.40, 0.56, 5.45], [1.435, 0.535, 5.75], [1.455, 0.515, 5.95], [1.455, 0.42, 6.0], [1.455, 0.30, 6.0], [1.45, 0.19, 6.0]], 0.006));           // Lager Nr. 4 durch die Diffusorstrebe
  P.push(pipeGeo([[0.69, 0.60, 6.12], [0.60, 0.572, 6.1], [0.40, 0.565, 6.06], [0.15, 0.562, 6.03], [0.09, 0.556, 6.0], [0.068, 0.535, 6.0]], 0.008));            // nach vorn zum Eintrittsgehäuse
  P.push(pipeGeo([P3(0.066, 0.54, 6), P3(0.066, 0.17, 6)], 0.0035, { seg: 4, rs: 6 }));                                                                              // durch die Vorleitschaufel auf 6 Uhr
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Fuel system', ata: '73', color: 0xd13a3a, anchor: [1.60, 0.60, 6], lift: 30, label: false,
  text: 'The fuel comes from the wing tank under boost pressure. A heater uses hot compressor air to melt ice out of the fuel before it can block the filter. The pump on the accessory gearbox pressurises it, the fuel control meters the flow, and the flowmeter measures it for the indication in the cockpit. The pressurising and dump valve splits the fuel into two manifolds: the primary manifold feeds the nozzles from the start, the secondary manifold joins in at higher power. Nine duplex nozzles sit on the diffuser case, one in the dome of each combustion chamber.',
  facts: [['Nozzles', '9 duplex nozzles (primary and secondary flow)'], ['Fuel flow at idle', 'about 500 kg/h (NASA measurement, JT8D-17)'], ['Fuel flow at take-off', 'about 3,750 kg/h (JT8D-9)'], ['Per chamber at take-off', 'about 0.14 kg/s (JT8D-17)'], ['Specific fuel consumption at take-off', '0.57 lb/(lbf·h) (JT8D-9)'], ['In the model', 'position of units and manifolds approximated']],
  parts: ['Supply from the wing', 'Fuel heater', 'Fuel pump', 'Filter', 'Flow meter', 'Pressurising and dump valve', 'Manifolds']
});
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 });
  c.add(merge([
    latheAt([[0, 0.05], [0.004, 0.07], [0.02, 0.07], [0.024, 0.058], [0.09, 0.058], [0.095, 0.066], [0.15, 0.066], [0.16, 0.05], [0.17, 0.03]], 0.93, 0.635, 6.55),       // Pumpe
    latheAt([[0, 0.018], [0.008, 0.036], [0.152, 0.036], [0.16, 0.018]], 1.00, 0.635, 7.05),                                                                              // Vorwärmer
    cylAt(0.034, 0.085, 1.02, 0.742, 6.55, { ax: 'r', seg: 14 }),                                                                                                         // Filter
    latheAt([[-0.05, 0.012], [-0.045, 0.024], [-0.03, 0.024], [-0.028, 0.019], [0.028, 0.019], [0.03, 0.024], [0.045, 0.024], [0.05, 0.012]], 1.35, 0.555, 6.2),         // Durchflussmesser
    latheAt([[-0.05, 0.02], [-0.045, 0.034], [0.045, 0.034], [0.05, 0.02]], 1.60, 0.565, 6), cylAt(0.016, 0.03, 1.60, 0.607, 6, { ax: 'r', seg: 10 })                    // Druckhalte- und Ablassventil
  ]), mU);
  const P = [];
  P.push(pipeGeo([[1.66, 0.555, 11.0], [1.58, 0.555, 11.0], [1.42, 0.558, 10.6], [1.30, 0.562, 10.1]].concat(arc(1.24, 0.565, 9.6, 7.9, 5), [[1.20, 0.585, 7.6], [1.165, 0.612, 7.3], [1.158, 0.633, 7.07]]), 0.017), cylAt(0.025, 0.014, 1.654, 0.555, 11.0, { seg: 14 }));   // vom Flügel zum Vorwärmer
  P.push(pipeGeo([[1.002, 0.635, 7.05], [0.975, 0.66, 6.95], [0.985, 0.675, 6.68]], 0.014));                                                                             // Vorwärmer -> Pumpe
  P.push(pipeGeo([[1.262, 0.60, 6.5], [1.28, 0.575, 6.3], [1.30, 0.555, 6.2]], 0.011));                                                                                  // Regler -> Durchflussmesser
  P.push(pipeGeo([[1.40, 0.555, 6.2], [1.47, 0.56, 6.1], [1.55, 0.565, 6.0]], 0.011));                                                                                   // -> Druckhalteventil
  P.push(pipeGeo([P3(1.588, 0.538, 5.96), P3(1.588, 0.422, 5.96)], 0.006, { seg: 3 }), pipeGeo([P3(1.608, 0.538, 6.04), P3(1.608, 0.430, 6.04)], 0.006, { seg: 3 }));   // durch den Nebenstromkanal
  P.push(torusAt(0.420, 0.006, 1.588, { seg: 72, rs: 6 }), torusAt(0.428, 0.006, 1.608, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  ring(c.stat, merge([pipeGeo([P3(1.588, 0.420, 0), P3(1.598, 0.411, 0)], 0.004, { seg: 2, rs: 5 }), pipeGeo([P3(1.608, 0.428, 0), P3(1.600, 0.411, 0)], 0.004, { seg: 2, rs: 5 })]), mP, 9);
})();

c = comp({
  id: 'ign', name: 'Ignition system', ata: '74', color: 0xa173e0, anchor: [1.49, 0.595, 4.6], lift: 30, label: false,
  text: 'Two igniter plugs are enough for nine combustion chambers: they sit in chambers 4 and 7, and from there the flame runs through the crossover tubes into all the others. The exciter charges capacitors and discharges them through the plugs. For engine start it works with the high energy of 20 joules. For take-off, landing and bad weather there is continuous ignition with 4 joules on the plug of chamber 7. It relights at once if the flame goes out.',
  facts: [['Igniter plugs', '2, in combustion chambers 4 and 7'], ['High energy', '20 joules, for engine start'], ['Low energy', '4 joules, continuous ignition, chamber 7'], ['Flame propagation', 'crossover tubes between the chambers'], ['In the model', 'position of the exciter approximated']],
  parts: ['Ignition exciter', 'Ignition leads', 'Igniter plugs']
});
(function () {
  const mU = c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.5, rough: 0.4 });
  const plug = h => merge([cylAt(0.007, 0.172, 1.70, 0.441, h, { ax: 'r', seg: 8 }), latheAt([[0, 0.012], [0.004, 0.018], [0.02, 0.018], [0.024, 0.012], [0.04, 0.012], [0.044, 0.008]], 1.70, 0.518, h, { ax: 'r', seg: 10 })]);
  c.add(merge([boxAt(0.15, 0.05, 0.11, 1.49, 0.568, 4.6), plug(4), plug(8)]), mU);
  c.add(merge([
    pipeGeo([[1.565, 0.568, 4.55], [1.64, 0.566, 4.3], [1.70, 0.562, 4.0]], 0.006, { rs: 6 }),
    pipeGeo([[1.565, 0.568, 4.7], [1.66, 0.565, 5.0]].concat(arc(1.70, 0.562, 5.3, 7.7, 8), [[1.70, 0.562, 8.0]]), 0.006, { rs: 6 })
  ]), mP);
})();

c = comp({
  id: 'bleed', name: 'Bleed air and bleed valves', ata: '36 / 75-30', color: 0x9cc4e4, anchor: [1.6, 0.586, 0.9], lift: 40, label: false,
  text: 'The compressor supplies compressed air for the aircraft. Normally it comes from the 8th stage. If that pressure is not enough at low power, 13th-stage air is added, which flows through the hollow struts of the diffuser case into a ring manifold. The ducts run along the top of the engine to the wing. Bleed valves also protect the compressor: at low speed the front stages deliver more air than the rear stages can swallow. The valves then let air escape into the bypass duct. They are controlled by a pressure ratio bleed control that compares the compressor pressure Ps3 with the inlet pressure Pt2. At high power they are closed.',
  facts: [['Bleed air for the aircraft', '8th stage, at low power also 13th stage'], ['13th stage', 'ring manifold on the diffuser case'], ['Bleed valves', 'on the inner duct over the high-pressure compressor, 1 or 3 depending on the version'], ['Control (PRBC)', 'compares Ps3 with Pt2'], ['Pt2 sensor of the control', 'inlet case, 5 o\'clock'], ['In the model', 'Valves open below about 60 % N1 (approximate)']],
  parts: ['8th-stage bleed duct', '13th-stage bleed duct', 'Bleed valves', 'Pressure ratio bleed control (PRBC)', 'Pt2 and Ps3 sense lines']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const p8 = [[1.03, 0.33, 0.35], [1.03, 0.44, 0.35], [1.04, 0.51, 0.35], [1.09, 0.546, 0.33], [1.3, 0.555, 0.3], [1.9, 0.555, 0.2], [2.25, 0.553, 0.15]];
  const p13 = [[1.39, 0.366, 1.0], [1.39, 0.46, 1.0], [1.40, 0.52, 1.0], [1.45, 0.55, 0.98], [1.6, 0.555, 0.9], [1.9, 0.555, 0.65], [2.25, 0.553, 0.55]];
  c.add(merge([pipeGeo(p8, 0.026, { rs: 10 }), pipeGeo(p13, 0.022, { rs: 10 }), cylAt(0.036, 0.016, 2.243, 0.553, 0.15, { seg: 18 }), cylAt(0.032, 0.016, 2.243, 0.553, 0.55, { seg: 16 })]), mP);   // Flansche: Anschluss an die Leitungen im Flügel
  /* Druckverhältnis-Regler mit den Messleitungen Pt2 (vom Eintrittsgehäuse, 5 Uhr) und Ps3 (6. Stufe) */
  c.add(merge([
    pipeGeo([[0.03, 0.548, 5.0], [0.15, 0.556, 5.0], [0.46, 0.556, 4.9], [0.6, 0.535, 4.7], [0.8, 0.53, 4.3], [0.92, 0.538, 4.0]], 0.004, { rs: 6 }),
    pipeGeo([[0.90, 0.49, 3.9], [0.905, 0.52, 3.9], [0.93, 0.538, 3.9]], 0.004, { rs: 6 })
  ]), mP);
  /* Abblaseventile: Gehäuse zwischen Verdichtergehäuse und innerem Kanal, Teller hebt in den Nebenstrom ab */
  const HV = [2.0, 4.5, 8.0], sV = 1.10, body = [boxAt(0.12, 0.06, 0.10, 0.98, 0.545, 3.9), valveOn(p8, { s: 1.5 }, 0.026, { dir: 'tan' }), valveOn(p13, { s: 1.75 }, 0.022, { dir: 'tan' })];
  HV.forEach(h => {
    body.push(cylAt(0.034, 0.052, sV, 0.332, h, { ax: 'r', seg: 16 }), revolve([[-0.004, 0.034], [0.004, 0.034], [0.004, 0.043], [-0.004, 0.043]], { seg: 20 }).rotateZ(PI / 2).translate(sV, fByI(sV) + 0.001, 0).rotateX(-h * H2R));
    const t = new T.Mesh(cylAt(0.032, 0.006, sV, fByI(sV) + 0.004, h, { ax: 'r', seg: 20 }), mV); c.stat.add(t);
    BLV.push({ o: t, d: P3(0, 1, h) });
  });
  c.add(merge(body), mV);
})();

c = comp({
  id: 'ai', name: 'Anti-ice', ata: '30 / 75-10', color: 0x7ed0b8, anchor: [0.45, 0.591, 2.05], lift: 30, label: false,
  text: 'Ice at the engine inlet disturbs the flow and can fall into the compressor in chunks. That is why everything in the airflow in front of the first rotor is heated. Two valves, one left and one right, release hot 8th-stage air. It flows forwards through ducts on the outside of the engine to the connections at 10 and 2 o\'clock, on through the hollow inlet guide vanes and into the nose dome. A third valve leads 13th-stage air into the intake lip. If the Pt2 probe in the nose dome ices up, the cockpit shows too high a pressure ratio and the crew sets too little thrust. In 1982 this contributed to the crash of a Boeing 737-200 in Washington.',
  facts: [['Inlet guide vanes and nose dome', '8th-stage air, 2 valves (left and right)'], ['Connections on the inlet case', '10 and 2 o\'clock'], ['Intake lip', '13th-stage air, 1 valve'], ['Also protects', 'the Pt2 probe and so the EPR indication'], ['Accident', 'Air Florida flight 90, 13 January 1982']],
  parts: ['Anti-ice duct right', 'Anti-ice duct left', 'Anti-ice valves', 'Duct to the intake lip']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.75, rough: 0.32 }), mV = c.ms(0x4fa58c, { metal: 0.7, rough: 0.4 });
  const side = k => [[1.03, 0.33, 2.2], [1.03, 0.44, 2.2], [1.02, 0.505, 2.2], [0.98, 0.535, 2.15], [0.80, 0.545, 2.1], [0.55, 0.56, 2.0], [0.30, 0.575, 2.0], [0.12, 0.575, 2.0], [0.075, 0.562, 2.0], [0.066, 0.544, 2.0]].map(p => [p[0], p[1], k > 0 ? p[2] : 12 - p[2]]);
  const pR = side(1), pL = side(-1);
  const pN = [[1.36, 0.366, 1.6], [1.36, 0.46, 1.6], [1.35, 0.52, 1.6], [1.31, 0.55, 1.55], [1.15, 0.565, 1.2], [0.95, 0.572, 0.95], [0.6, 0.575, 0.9], [0.2, 0.58, 0.9], [0.02, 0.585, 0.9]];
  const pNf = [[0.02, 0.585, 0.9], [-0.2, 0.578, 0.9], [-0.5, 0.578, 0.9], [-0.75, 0.575, 0.9], [-0.862, 0.566, 0.9]];
  c.add(merge([pipeGeo(pR, 0.016), pipeGeo(pL, 0.016), pipeGeo(pN, 0.014)]), mP);
  c.dep = [{ o: c.add(pipeGeo(pNf, 0.014), mP), host: 'inlet' }];                                  // Stück im Einlauf, nur mit dem Einlauf sichtbar
  c.add(merge([valveOn(pR, { s: 0.68 }, 0.016, { dir: 'out' }), valveOn(pL, { s: 0.68 }, 0.016, { dir: 'out' }), valveOn(pN, { s: 0.45 }, 0.014, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'sens', name: 'Sensors and indications', ata: '77', color: 0xff4fa3, anchor: [2.79, 0.40, 1], lift: 34, label: false,
  text: 'Five gauges per engine guide the pilots: EPR, N1, exhaust gas temperature (EGT), N2 and fuel flow. The most important is the engine pressure ratio EPR. It compares the total pressure behind the turbine (Pt7) with the one at the inlet (Pt2) and is a direct measure of thrust. Pt2 is measured by the probe in the tip of the nose dome, Pt7 by probes in the turbine exhaust case. The EGT thermocouples sit there too. The speed sensors are small generators: the one for N1 sits in the front accessory drive, the one for N2 on the accessory gearbox. Two more sensors for the controls sit on the outer ring of the inlet case: Pt2 for the bleed valves and Tt2 for the fuel control.',
  facts: [['EPR', 'Pt7 / Pt2, the thrust-setting parameter'], ['EPR at take-off', 'about 2.0 (JT8D-9, sea level)'], ['EGT limit at take-off', '590 °C (JT8D-9A)'], ['N1', '100 % ≈ 8,590 rpm'], ['N2', '100 % = 12,250 rpm'], ['Speed sensors', 'N1 at 0.489 : 1, N2 at 0.343 : 1'], ['In the model', 'number and position of the Pt7 and EGT probes approximated']],
  parts: ['Pt2 probe in the nose dome', 'Pt2 and Tt2 sensors on the inlet case', 'N1-Drehzahlgeber', 'N2-Drehzahlgeber', 'Pt7-Sonden', 'EGT-Thermoelemente']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const pt2 = c.add(merge([cylAt(0.0045, 0.06, -0.385, 0, 0, { seg: 8 }), cylAt(0.009, 0.014, -0.355, 0, 0, { seg: 10 })]), mS);                // Pt2-Sonde (gehört zur Nasenhaube)
  c.dep = [{ o: pt2, host: 'dome' }];
  const L = [];
  [5, 7].forEach(h => L.push(cylAt(0.005, 0.07, 0.03, 0.493, h, { ax: 'r', seg: 8 }), boxAt(0.03, 0.022, 0.03, 0.03, 0.551, h)));               // Pt2 (5 Uhr), Tt2 (7 Uhr)
  L.push(cylAt(0.016, 0.03, -0.07, 0.04, 0, { seg: 10 }));                                                                                      // N1-Drehzahlgeber im vorderen Hilfsantrieb
  L.push(cylAt(0.022, 0.07, 0.655, 0.665, 6, { seg: 12 }));                                                                                     // N2-Drehzahlgeber am Getriebe
  L.push(boxAt(0.03, 0.03, 0.03, 0.76, 0.72, 5.75), boxAt(0.03, 0.03, 0.03, 0.86, 0.72, 5.75));                                                 // Öldruck und Öltemperatur
  c.add(merge(L), mS);
  /* Abgastemperatur vor den Streben, Pt7 dahinter */
  const eg = merge([cylAt(0.0045, 0.105, 2.582, fTipT(2.582) - 0.043, 0, { ax: 'r', seg: 6 }), boxAt(0.022, 0.012, 0.022, 2.582, fTipT(2.582) + 0.014, 0)]);
  ringAt(c.stat, eg, mS, [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25]);
  const pt = merge([cylAt(0.005, 0.15, 2.79, fTipT(2.79) - 0.065, 0, { ax: 'r', seg: 6 }), boxAt(0.024, 0.012, 0.024, 2.79, fTipT(2.79) + 0.014, 0)]);
  ringAt(c.stat, pt, mS, [1, 3, 5, 7, 9, 11]);
  c.add(merge([torusAt(fTipT(2.582) + 0.014, 0.0035, 2.597, { seg: 72, rs: 5 }), torusAt(fTipT(2.79) + 0.014, 0.0035, 2.775, { seg: 72, rs: 5 }),
  pipeGeo([P3(2.775, fTipT(2.79) + 0.014, 5), P3(2.775, 0.535, 5)], 0.004, { seg: 3, rs: 5 }), pipeGeo([P3(2.597, fTipT(2.582) + 0.014, 5.25), P3(2.597, 0.535, 5.25)], 0.004, { seg: 3, rs: 5 })]), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Fire detection', ata: '26', color: 0xff8c5a, anchor: [1.5, 0.548, 3.4], lift: 30, label: false,
  text: 'Detector loops along the engine watch the temperature under the cowling. If one spot gets too hot, the electrical resistance of the detector falls. The cockpit then first shows the overheat warning, and at a still higher temperature the fire warning. When the pilot pulls the fire handle, fuel, hydraulics and bleed air of the engine are shut off. The crew can then discharge extinguishing agent into the space under the cowling.',
  facts: [['Detectors', 'loops for overheat and fire'], ['Principle', 'resistance falls as temperature rises'], ['Extinguishing agent', '2 bottles, selectable to either engine'], ['In the model', 'routing of the loops approximated']],
  parts: ['Detector loop front', 'Detector loop rear', 'Junction boxes']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.4, rough: 0.4 });
  const P = [];
  [0, 0.014].forEach(d => {
    P.push(pipeGeo(arc(0.50 + d, 0.532, 3.4, 8.6, 20), 0.0035, { rs: 5 }));
    P.push(pipeGeo(arc(1.95 + d, 0.562, 3.4, 8.6, 20), 0.0035, { rs: 5 }));
    [3.4, 8.6].forEach(h => P.push(pipeGeo([[0.50 + d, 0.532, h], [0.75, 0.52 + d, h], [1.0, 0.505 + d, h], [1.4, 0.51 + d, h], [1.6, 0.54 + d, h], [1.95 + d, 0.562, h]], 0.0035, { rs: 5 })));
  });
  c.add(merge(P), mP);
  c.add(merge([boxAt(0.04, 0.02, 0.03, 0.507, 0.536, 3.33), boxAt(0.04, 0.02, 0.03, 1.957, 0.566, 8.67)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();

c = comp({
  id: 'mounts', name: 'Engine mounts', ata: '71-20', color: 0xc9a25a, anchor: [0.825, 0.572, 1.5], lift: 44, label: false,
  text: 'Three cone bolts hold the engine to the wing: two at the front on the intermediate case, one at the rear. The bolts sit in vibration-damping mounts and are designed as fuse pins. In the 1980s rear bolts broke several times through fatigue, and in a few cases the engine came off the wing. The aviation authority therefore required an additional support structure in 1988. A safety cable was already fitted before.',
  facts: [['Attachment', '3 cone bolts: 2 front, 1 rear'], ['Front', 'on the intermediate case'], ['Back-up', 'safety cable, since 1988 an additional support structure'], ['In the model', 'position and shape of the fittings approximated']],
  parts: ['Front mount (2 cone bolts)', 'Rear mount (1 cone bolt)']
});
(function () {
  const mM = c.ms(c.color, { metal: 0.85, rough: 0.35 });
  const cone = (s, y0, z, k) => latheAt([[0, 0.02], [0.012 * k, 0.02], [0.03 * k, 0.012], [0.062 * k, 0.012]], s, y0, 0, { ax: 'r', seg: 12 }).translate(0, 0, z);
  const L = [];
  [1.5, 10.5].forEach(h => { L.push(boxAt(0.07, 0.07, 0.11, 0.825, 0.535, h)); L.push(cone(0.825, 0.412, h < 6 ? -0.375 : 0.375, 1)); });
  L.push(boxAt(0.08, 0.025, 0.16, 2.548, 0.540, 0), cone(2.548, 0.5525, 0, 0.56));
  c.add(merge(L), mM);
})();

c = comp({
  id: 'pylon', name: 'Wing attachment', ata: '54', color: 0xc3cad1, vis: false, anchor: [1.4, 1.06, 0], lift: 30,
  text: 'The Boeing 737-200 carries its engines directly under the wing, without a pylon. The nacelle lies against the underside of the wing; its intake reaches ahead of the leading edge, the tailpipe behind the trailing edge. This kept the landing gear short and the fuselage close to the ground. Fuel, bleed air, hydraulics, wiring and the control cables of the engine run through the attachment. In the model a piece of wing is only suggested as an outline.',
  facts: [['Construction', 'nacelle directly under the wing, no pylon'], ['Feed-throughs', 'fuel, bleed air, hydraulics, electrics, control cables'], ['In the model', 'wing piece only suggested, without sweep']],
  parts: ['Wing piece', 'Attachment fairing']
});
(function () {
  const sh = new T.Shape();
  /* Vorderkante bei s = 0,15, Hinterkante bei 4,15: Die Umkehrklappen liegen ganz hinter dem Flügel */
  sh.moveTo(0.15, 0.80); sh.bezierCurveTo(0.16, 0.98, 0.7, 1.07, 1.5, 1.06); sh.bezierCurveTo(2.6, 1.04, 3.6, 0.80, 4.15, 0.665);
  sh.lineTo(4.15, 0.655); sh.bezierCurveTo(3.7, 0.63, 3.3, 0.615, 2.8, 0.615); sh.lineTo(0.9, 0.615); sh.bezierCurveTo(0.5, 0.615, 0.16, 0.66, 0.15, 0.80);
  const wing = new T.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 20 }); wing.translate(0, 0, -1.2);
  const mPy = makeMat(c.color, { metal: 0.2, rough: 0.45 }); c.mats.push(mPy);
  c.add(wing, mPy);
  c.add(loftGeo([{ s: -0.30, y0: 0.585, y1: 0.60, w: 0.05 }, { s: -0.1, y0: 0.585, y1: 0.68, w: 0.14 }, { s: 0.15, y0: 0.585, y1: 0.78, w: 0.20 }, { s: 0.4, y0: 0.585, y1: 0.70, w: 0.22 }, { s: 0.8, y0: 0.585, y1: 0.635, w: 0.22 }], 20), mPy);
})();
/* ====================== BEDIENUNG, SIMULATION, DARSTELLUNG ====================== */
const $ = id => document.getElementById(id);
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const PHONE = window.matchMedia ? window.matchMedia('(max-width: 820px)') : { matches: false };
const TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
const S = { wedge: 90, cutRot: false, ax: null, explode: 0, exTo: null, lbl: 'teile', lblSys: false, flow: true, sel: null, selT: 0, rotOnly: false, iso: null, preset: 'cut' };
let dirty = true;
const fmt = (x, d) => { const p = Math.abs(x).toFixed(d || 0).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (x < 0 ? '−' : '') + p.join('.'); };
const hex = n => '#' + ('00000' + n.toString(16)).slice(-6);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const _v = new T.Vector3(), _m4b = new T.Matrix4(), _m4c = new T.Matrix4(), _col = new T.Color(), _sph = new T.Spherical();

const CATS = [
  ['Fan and low-pressure compressor', ['dome', 'inletcase', 'fan', 'fancase', 'fanexit', 'lpc', 'intcase']],
  ['Core engine', ['hpc', 'diffuser', 'comb', 'hpt']],
  ['Turbine and exhaust', ['lpt', 'exhcase', 'cone']],
  ['Bypass duct', ['ductout', 'ductin']],
  ['Shafts and bearings', ['n1', 'n2', 'brg']],
  ['Nacelle and mounts', ['inlet', 'cowl', 'tailpipe', 'reverser', 'mounts', 'pylon']],
  ['Accessories and systems', ['agb', 'start', 'fcu', 'oil', 'fuel', 'ign', 'bleed', 'ai', 'sens', 'fire']]
];
const SHORT = { inletcase: 'Inlet case', fan: 'Fan', fanexit: 'Fan exit case', lpc: 'Low-pressure compressor', hpc: 'High-pressure compressor', hpt: 'High-pressure turbine', lpt: 'Low-pressure turbine', exhcase: 'Turbine exit', ductout: 'Bypass duct', ductin: 'Inner duct', brg: 'Bearings', n1: 'N1 shaft', n2: 'N2 shaft', cowl: 'Cowling', tailpipe: 'Tailpipe', agb: 'Accessory gearbox', fcu: 'Fuel control', bleed: 'Bleed air', sens: 'Sensors', mounts: 'Mount' };
CATS.forEach(g => g[1].forEach(id => { byId[id].cat = g[0]; }));

/* ---------- Bauteile vorbereiten ---------- */
scene.updateMatrixWorld(true);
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
/* Explosionsbild in Reihen: oben die Gondel, darunter der äussere Nebenstromkanal, in der Mitte die Module auf der Achse, unten der innere Kanal und die Systeme als Ganzes */
const EXKIT = [0.9, -3.1, 0];
const EX = { dome: [-2.75, 0, 0], inletcase: [-2.4, 0, 0], fan: [-2.05, 0, 0], fancase: [-1.6, 0, 0], fanexit: [-1.2, 0, 0], lpc: [-0.85, 0, 0], intcase: [-0.45, 0, 0], hpc: [0.35, 0, 0], n2: [0.35, 0, 0], diffuser: [0.8, 0, 0], comb: [1.25, 0, 0], hpt: [1.75, 0, 0],
  lpt: [2.2, 0, 0], exhcase: [2.7, 0, 0], cone: [3.15, 0, 0], n1: [0, 0, 0], brg: [0, 0, 0], ductout: [0.3, 1.5, 0], ductin: [0.3, -1.3, 0], inlet: [-2.9, 3.3, 0], cowl: [-1.1, 3.3, 0], tailpipe: [0.3, 3.3, 0], reverser: [1.3, 3.3, 0], pylon: [0.2, 5.3, 0] };
comps.forEach(c => { c.ex = EX[c.id] || EXKIT; });
byId.comb.mats[1].userData.hot = 0.5; byId.hpt.mats[0].userData.hot = 0.3; byId.hpt.mats[1].userData.hot = 0.36; byId.lpt.mats[0].userData.hot = 0.12; byId.lpt.mats[1].userData.hot = 0.14;
const HOTC = lin(0xff5a14), SELC = lin(0x9a6400);

/* ---------- Triebwerkszustand ---------- */
const E = { master: false, lit: false, starting: false, lever: 0, n1: 0, n2: 0, egt: 15, ff: 0, epr: 1, sav: false, ign: false, fuel: false, tFuel: 0, heat: 0, rev: 0, revCmd: 0, revSet: -1, blv: 1, blvSet: -1, ang1: 0, ang2: 0 };
/* Richtwerte für das JT8D-9A am Boden: Leerlauf, Startleistung (EPR rund 2,0) */
const IDLE1 = 0.33, IDLE2 = 0.58, TO1 = 0.975, TO2 = 0.96;
const pwr = n1 => clamp((n1 - IDLE1) / (TO1 - IDLE1), 0, 1);
const eprOf = n1 => 1.04 + 0.97 * Math.pow(pwr(n1), 1.35);
function n1Cmd() {
  const L = E.lever;
  if (E.revCmd) return IDLE1 + (0.86 - IDLE1) * L;
  return lerp(IDLE1, TO1, 1 - Math.pow(1 - L, 1.25));
}
const n2Of = n1 => IDLE2 + (TO2 - IDLE2) * Math.pow(pwr(n1), 0.6);
const n1Of = n2 => n2 >= IDLE2 ? IDLE1 + (TO1 - IDLE1) * Math.pow(clamp((n2 - IDLE2) / (TO2 - IDLE2), 0, 1), 1 / 0.6) : IDLE1 * Math.pow(Math.max(n2, 0) / IDLE2, 1.9);
function stepEngine(dt) {
  if (E.master) {
    if (!E.lit) {
      /* Starter dreht N2 hoch; bei 20 % N2 legt der Pilot den Starthebel um: Kraftstoff und Zündung kommen gleichzeitig */
      E.starting = true; E.sav = true;
      E.n2 += ((0.30 - E.n2) * 0.30 + 0.012) * dt;
      if (E.n2 >= 0.20) { E.fuel = true; E.ign = true; E.tFuel += dt; if (E.tFuel > 1.2) E.lit = true; }
    } else {
      const tgt = E.starting ? IDLE2 : n2Of(n1Cmd()), rate = E.starting ? 0.06 : (tgt > E.n2 ? 0.075 : 0.11);
      E.n2 += clamp(tgt - E.n2, -rate * dt, rate * dt);
      if (E.starting) { if (E.n2 >= 0.38) { E.sav = false; E.ign = false; } if (E.n2 >= IDLE2 - 0.001) E.starting = false; }
    }
  } else {
    E.lit = E.fuel = E.ign = E.sav = E.starting = false; E.tFuel = 0;
    E.n2 = Math.max(0, E.n2 - (E.n2 * 0.42 + 0.004) * dt);
  }
  const n1e = n1Of(E.n2); E.n1 += (n1e - E.n1) * Math.min(1, dt * (n1e > E.n1 ? 1.6 : 0.8));
  if (!E.master && E.n1 < 0.0015) E.n1 = 0;
  const P = pwr(E.n1);
  const egtT = E.lit ? (E.starting ? 430 : 370 + 190 * Math.pow(P, 0.85)) : 15;
  E.egt += (egtT - E.egt) * Math.min(1, dt * (E.lit ? (egtT > E.egt ? 1.1 : 0.5) : 0.16));
  const ffT = E.fuel ? (E.lit ? (E.starting ? lerp(200, 480, clamp((E.n2 - 0.25) / (IDLE2 - 0.25), 0, 1)) : 480 + 3270 * Math.pow(P, 1.5)) : 180) : 0;
  E.ff += (ffT - E.ff) * Math.min(1, dt * 4);
  const eprT = E.lit ? (E.starting ? 1 + 0.04 * clamp((E.n2 - 0.25) / (IDLE2 - 0.25), 0, 1) : eprOf(E.n1)) : 1;
  E.epr += (eprT - E.epr) * Math.min(1, dt * 3);
  E.heat += ((E.lit ? 0.3 + 0.7 * P : 0) - E.heat) * Math.min(1, dt * 0.5);
  /* Abblaseventile: offen bei niedriger Drehzahl, geschlossen oberhalb von rund 60 % N1 */
  E.blv = clamp((0.62 - E.n1) / 0.05, 0, 1);
  if (Math.abs(E.blv - E.blvSet) > 0.004) { E.blvSet = E.blv; BLV.forEach(b => { b.o.position.copy(b.d).multiplyScalar(0.022 * E.blv); }); }
  if (E.rev !== E.revCmd) { E.rev += clamp(E.revCmd - E.rev, -dt / 2.2, dt / 2.2); }
  if (E.rev !== E.revSet) { E.revSet = E.rev; setReverser(sstep(0, 1, E.rev)); }
  E.ang1 = (E.ang1 + E.n1 * 7.0 * dt) % TAU; E.ang2 = (E.ang2 + E.n2 * 10.0 * dt) % TAU;
  if (flameMat) flameMat.opacity = E.lit ? (0.34 + 0.4 * P) * (0.9 + 0.1 * Math.sin(performance.now() * 0.031) * Math.sin(performance.now() * 0.0173)) : Math.max(0, flameMat.opacity - dt * 2);
}
const engineActive = () => E.master || E.n1 > 0.0005 || E.n2 > 0.0005 || E.rev !== E.revCmd || E.egt > 16 || Math.abs(E.epr - 1) > 0.002 || (flameMat && flameMat.opacity > 0.001);

/* ---------- Schnitte, Sichtbarkeit, Explosion ---------- */
function applyCut() {
  const w = S.wedge, tb = (360 - w) * PI / 180;
  WEDGE[1].normal.set(0, Math.sin(tb), Math.cos(tb));
  comps.forEach(c => {
    for (let i = 0; i < 2; i++) { c.planes[i].normal.copy(WEDGE[i].normal); c.planes[i].constant = -WEDGE[i].normal.dot(c.off); }
    c.mats.forEach(m => { const on = w > 0 && (m.userData.clip || (m.userData.rotor && S.cutRot)); m.clippingPlanes = on ? c.planes : null; m.clipIntersection = w <= 180; });
  });
  /* die Flammen gehören zu den Brennkammern und werden mit ihnen geschnitten */
  if (flameMat) { flameMat.clippingPlanes = w > 0 ? byId.comb.planes : null; flameMat.clipIntersection = w <= 180; flameMat.needsUpdate = true; }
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
const VIEWS = { home: [-0.64, 0.27, 0.72], side: [0, 0.04, 1], front: [-1, 0.08, 0.3], rear: [1, 0.14, 0.42], sys: [-0.38, -0.28, 0.88], exp: [-0.5, 0.33, 0.8], rotor: [-0.45, 0.2, 0.87], core: [-0.55, 0.3, 0.78] };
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
function fitPose(dirArr, Wo, Ho, bbo) {
  const k = sstep(0, 1, S.exTo != null ? S.exTo : S.explode), cut = S.ax != null && Math.abs(dirArr[0]) > 0.15 ? (dirArr[0] < 0 ? 1 : -1) : 0;
  let n = 0; comps.forEach(c => { if (c.vis) n += c.pts.length; });
  const P = new Float32Array(n); let m = 0;
  const lo = new T.Vector3(1e9, 1e9, 1e9), hi = new T.Vector3(-1e9, -1e9, -1e9);
  comps.forEach(c => {
    if (!c.vis) return; const q = c.pts, ox = c.ex[0] * k, oy = c.ex[1] * k, oz = c.ex[2] * k;
    for (let i = 0; i < q.length; i += 3) {
      const x = q[i] + ox, y = q[i + 1] + oy, z = q[i + 2] + oz; if (cut && (x - S.ax) * cut < 0) continue;
      P[m++] = x; P[m++] = y; P[m++] = z; if (x < lo.x) lo.x = x; if (x > hi.x) hi.x = x; if (y < lo.y) lo.y = y; if (y > hi.y) hi.y = y; if (z < lo.z) lo.z = z; if (z > hi.z) hi.z = z;
    }
  });
  if (!m) return null; n = m / 3;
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
function fitVisible(dirArr, dur) { const f = fitPose(dirArr); if (f) flyTo(f.pos, f.tgt, dur); }
function goView(v, dur) { fitVisible(VIEWS[v] || v, dur); }
function focusComp(c) {
  const ctr = c.box.getCenter(new T.Vector3()).add(c.off), r = Math.max(0.2, c.box.getSize(new T.Vector3()).length() / 2), rad = Math.hypot(ctr.y, ctr.z);
  let dir = _v.copy(camera.position).sub(controls.target).normalize().clone();
  if (rad > 0.25) { fitView(new T.Vector3(-0.5, ctr.y / rad * 0.85 + 0.12, ctr.z / rad * 0.85).normalize(), ctr, r * 2.5, r * 2.5); return; }
  /* Teile um die Achse: auf das fahren, was davon gerade zu sehen ist, nicht auf die oft verdeckte Mitte */
  const vb = c.seen && !c.ghost ? VISB.bounds(c) : null;
  if (!vb) { fitView(dir, ctr, r * 2.5, r * 2.5); return; }
  /* Bildausschnitt: das Sichtbare plus etwas Umgebung; der Abstand rechnet die Tiefe des Teils ein, das Ziel sitzt etwas tiefer, weil unten die Leiste liegt */
  const s = clamp(1.2 * Math.max(vb.w / camera.aspect, vb.h * 1.15) + 0.45, 0.6, r * 2.5);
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
const NAC = ['inlet', 'cowl', 'tailpipe', 'reverser'], ALLID = comps.map(c => c.id), without = (a, b) => a.filter(x => b.indexOf(x) < 0);
const PRESETS = [
  { id: 'cut', name: 'Cutaway', vis: without(ALLID, ['pylon']), ghost: [], wedge: 90, dir: 'home' },
  { id: 'full', name: 'Complete', vis: ALLID, ghost: [], wedge: 0, dir: 'home' },
  { id: 'glass', name: 'Glass nacelle', vis: without(ALLID, ['pylon']), ghost: NAC.concat(['fancase']), wedge: 0, dir: 'home' },
  { id: 'bare', name: 'No nacelle', vis: without(ALLID, NAC.concat(['pylon'])), ghost: [], wedge: 0, dir: 'home' },
  { id: 'core', name: 'Core engine', vis: ['hpc', 'diffuser', 'comb', 'hpt', 'n2'], ghost: [], wedge: 90, dir: 'core' },
  { id: 'sys', name: 'Systems', vis: without(ALLID, NAC.concat(['pylon'])), ghost: [], wedge: 0, dir: 'sys', lblSys: true },
  { id: 'n1', name: 'N1 spool', vis: ['fan', 'lpc', 'n1', 'lpt'], ghost: [], wedge: 0, rotOnly: true, dir: 'rotor' },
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
  $('flowBtn').checked = S.flow;
  $('axBtn').checked = S.ax != null; $('axS').disabled = S.ax == null;
  $('axOut').textContent = S.ax == null ? 'off' : region(S.ax) + ' · ' + fmt(S.ax, 2) + ' m';
  $('exS').value = Math.round(S.explode * 100); $('exOut').textContent = Math.round(S.explode * 100) + ' %';
  syncActs();
}
function region(s) {
  const R = [[-0.86, 'Intake lip'], [0, 'Intake'], [0.135, 'Inlet case'], [0.459, 'Fan'], [0.783, 'Low-pressure compressor'], [0.867, 'Intermediate case'], [1.325, 'High-pressure compressor'], [1.578, 'Diffuser'], [2.196, 'Combustion chambers'], [2.305, 'High-pressure turbine'], [2.548, 'Low-pressure turbine'], [2.822, 'Turbine exhaust case'], [4.45, 'Tailpipe'], [5.0, 'Thrust reverser']];
  for (let i = 0; i < R.length; i++) if (s < R[i][0]) return R[i][1];
  return 'Behind the nozzle';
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
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });

/* ---------- Triebwerksbedienung ---------- */
const G = { epr: $('gEPR'), n1: $('gN1'), egt: $('gEGT'), n2: $('gN2'), ff: $('gFF') }, gTxt = {}, gW = {};
function gauge(k, txt, frac) {
  if (gTxt[k] !== txt) { gTxt[k] = txt; G[k].querySelector('.gv').textContent = txt; }
  const w = Math.round(clamp(frac, 0, 1) * 1000) / 10; if (gW[k] !== w) { gW[k] = w; G[k].querySelector('.gb i').style.width = w + '%'; }
}
const chipEls = {}; document.querySelectorAll('#chips span').forEach(s => { chipEls[s.dataset.k] = s; });
let phaseTxt = '', masterTxt = '', leverTxt = '';
function syncEngineUI() {
  gauge('epr', fmt(E.epr, 2), (E.epr - 1) / 1.2); gauge('n1', fmt(E.n1 * 100, 1), E.n1 / 1.1); gauge('egt', fmt(E.egt, 0), E.egt / 700); gauge('n2', fmt(E.n2 * 100, 1), E.n2 / 1.1); gauge('ff', fmt(Math.round(E.ff / 10) * 10, 0), E.ff / 4200);
  const on = { sav: E.sav, ign: E.ign, fuel: E.fuel, blv: E.blv > 0.05, rev: E.rev > 0.02 };
  for (const k in on) chipEls[k].classList.toggle('on', !!on[k]);
  const P = pwr(E.n1);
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
    : L < 0.02 ? 'Idle' : L > 0.985 ? 'Take-off thrust, EPR ' + fmt(eprOf(n1Cmd()), 2) : 'EPR target ' + fmt(eprOf(n1Cmd()), 2);
  if (lt !== leverTxt) { leverTxt = lt; $('leverOut').textContent = lt; }
}
$('master').addEventListener('click', () => { E.master = !E.master; if (!E.master) { E.lever = 0; $('lever').value = 0; } dirty = true; });
$('revBtn').addEventListener('click', () => { E.revCmd = E.revCmd ? 0 : 1; E.lever = 0; $('lever').value = 0; $('revBtn').setAttribute('aria-pressed', !!E.revCmd); $('ticks').style.visibility = E.revCmd ? 'hidden' : 'visible'; dirty = true; });
$('lever').addEventListener('input', e => { E.lever = +e.target.value / 100; });
$('lever').addEventListener('change', e => { e.target.value = Math.round(E.lever * 100); });

/* ---------- Luftstrom: Punkte mit Schweif, blau = kalte Luft, gelb bis rot = heisses Gas ---------- */
const FLOW = (function () {
  const NC = 1100, NB = 1700, N = NC + NB;
  const hp = new Float32Array(N * 3), hc = new Float32Array(N * 4), lp = new Float32Array(N * 6), lc = new Float32Array(N * 8);
  const ph = new Float32Array(N), rv = new Float32Array(N), th = new Float32Array(N), sp = new Float32Array(N), rx = new Float32Array(N);
  for (let i = 0; i < N; i++) { ph[i] = Math.random(); rv[i] = Math.random(); th[i] = Math.random(); sp[i] = 0.75 + Math.random() * 0.5; rx[i] = Math.random(); }
  const gH = new T.BufferGeometry(); gH.setAttribute('position', new T.BufferAttribute(hp, 3)); gH.setAttribute('color', new T.BufferAttribute(hc, 4));
  const gL = new T.BufferGeometry(); gL.setAttribute('position', new T.BufferAttribute(lp, 3)); gL.setAttribute('color', new T.BufferAttribute(lc, 4));
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 64;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const mH = new T.PointsMaterial({ size: 0.019, map: new T.CanvasTexture(cvs), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, toneMapped: false });
  const mL = new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });
  const grp = new T.Group(), pts = new T.Points(gH, mH), lns = new T.LineSegments(gL, mL);
  pts.frustumCulled = lns.frustumCulled = false; pts.renderOrder = 4; lns.renderOrder = 3; grp.add(lns, pts); grp.visible = false; scene.add(grp);
  /* Stromröhren: Innen- und Aussenradius über der Achse. Hinter der Turbine teilen sich Kernstrahl und Nebenstrom das Schubrohr
     (KT = Anteil des Kernstrahls am Rohrradius, wie am Turbinenaustritt) */
  const KT = fTipT(S_AFT) / fTpI(S_AFT), RN = fTpI(S_NOZ);
  const cIn = fHub;
  const cOut = s => s < 0 ? lerp(0.37, 0.383, sstep(-0.6, 0, s)) : s < S_SPLIT ? lerp(0.383, fTipF(S_SPLIT), sstep(0, S_SPLIT, s)) : s <= S_AFT ? fTip(s) : KT * fTpI(Math.min(s, S_NOZ));
  const bIn = s => s < S_SPLIT ? cOut(s) + 0.006 : s <= S_AFT ? fByI(s) : lerp(fByI(S_AFT), KT * fTpI(Math.min(s, S_NOZ)) + 0.006, sstep(S_AFT, 3.05, s));
  const bOut = s => s < S_LIP ? fInl(S_LIP) + 0.25 * (S_LIP - s) : fOut(s);
  const CS = [-1.6, 6.2], BS = [-1.6, 6.2];
  const stops = [[-1.6, 0x4fb0f0], [0.4, 0x4fb0f0], [0.8, 0x55c8ea], [1.3, 0x5fd9c4], [1.578, 0xf2d060], [1.75, 0xffa030], [2.196, 0xff6a20], [2.55, 0xff7a2a], [2.9, 0xf08a3a], [5.0, 0xd88a50], [6.2, 0xc07a4a]].map(q => [q[0], lin(q[1])]);
  const LUT = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const s = CS[0] + (CS[1] - CS[0]) * i / 255; let k = 0; while (k < stops.length - 2 && s > stops[k + 1][0]) k++;
    const a = stops[k], b = stops[k + 1], t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    LUT[i * 3] = lerp(a[1].r, b[1].r, t); LUT[i * 3 + 1] = lerp(a[1].g, b[1].g, t); LUT[i * 3 + 2] = lerp(a[1].b, b[1].b, t);
  }
  /* Nebenstrom: kalt und blau, im Schubrohr mischt er sich mit dem Kernstrahl und nimmt dessen Farbe an */
  const CB = lin(0x3aa0f0), CM = lin(0xffd070), o = { s: 0, r: 0, f: 0, a: 0 };
  let REV = false;
  /* Der Strom wird nur gezeichnet, wo das Bauteil sichtbar ist, das ihn führt. Dahinter läuft er als kurzer Freistrahl aus */
  const SEGC = [[-9, 0, ['inlet']], [0, 0.135, ['inletcase']], [0.135, S_SPLIT, ['fan', 'fancase']], [S_SPLIT, 0.783, ['lpc']], [0.783, 0.867, ['intcase']], [0.867, 1.325, ['hpc']], [1.325, 1.578, ['diffuser']],
    [1.578, 2.196, ['comb']], [2.196, 2.305, ['hpt']], [2.305, 2.548, ['lpt']], [2.548, S_AFT, ['exhcase']], [S_AFT, 9, ['tailpipe']]];
  const SEGB = [[-9, 0, ['inlet']], [0, 0.135, ['inletcase']], [0.135, S_SPLIT, ['fan', 'fancase']], [S_SPLIT, 0.535, ['fanexit']], [0.535, S_AFT, ['ductout', 'ductin']], [S_AFT, 9, ['tailpipe']]];
  const vC = new Float32Array(256), vB = new Float32Array(256);
  function hostLut(lut, segs, R) {
    lut.fill(0);
    segs.forEach(g => {
      if (!g[2].some(id => byId[id].vis)) return;
      for (let i = 0; i < 256; i++) { const s = R[0] + (R[1] - R[0]) * i / 255, f = s < g[0] ? 1 - (g[0] - s) / 0.3 : s > g[1] ? 1 - (s - g[1]) / 0.55 : 1; if (f > lut[i]) lut[i] = f; }
    });
  }
  /* Schubumkehr: Beide Ströme treffen hinter der Düse auf die Klappen, biegen an ihnen nach aussen und verlassen sie an der Vorderkante
     schräg nach vorn. A_UP = Richtung der oberen Klappenmitte, die untere liegt gegenüber. PA = Anteil des Wegs bis zu den Klappen */
  const A_UP = 35 * PI / 180, PA = 0.72, TB = 0.34;
  function sr(i, p, a) {
    const core = i < NC, R = core ? CS : BS, k = 0.04 + 0.92 * rv[i];
    if (!REV || p <= PA) {
      let s1 = R[1];
      if (REV) { const rj = core ? Math.sqrt(k) * KT * RN : Math.sqrt(lerp(Math.pow(KT * RN + 0.006, 2), RN * RN, k)); s1 = 5.56 - 0.30 * rj / RN + 0.05 * rx[i]; }
      const s = R[0] + (s1 - R[0]) * (REV ? p / PA : p), ri = core ? cIn(s) : bIn(s), ro = core ? cOut(s) : bOut(s);
      o.s = s; o.r = Math.sqrt(lerp(ri * ri, ro * ro, k)); o.a = a; o.f = sstep(0, 0.07, p) * (REV ? 1 : 1 - sstep(0.86, 1, p)); return;
    }
    const r0 = core ? Math.sqrt(k) * KT * RN : Math.sqrt(lerp(Math.pow(KT * RN + 0.006, 2), RN * RN, k)), w = r0 / RN, s1 = 5.56 - 0.30 * w + 0.05 * rx[i], t = (p - PA) / (1 - PA);
    let ac = A_UP, d0 = a - A_UP; d0 -= TAU * Math.floor((d0 + PI) / TAU);
    if (Math.abs(d0) > PI / 2) { ac = A_UP + PI; d0 += d0 > 0 ? -PI : PI; }
    /* Austritt an der Klappenvorderkante: innere Stromfäden liegen an der Klappe an, äussere weiter vorn */
    const de = 0.45 * d0, dn = 0.02 + 0.11 * w, re = 0.742 - 0.348 * dn, se = 5.656 - 0.41 * Math.pow(Math.abs(de) / 0.81, 2.2) - 0.937 * dn;
    const y0 = r0 * Math.cos(d0), z0 = r0 * Math.sin(d0), y2 = re * Math.cos(de), z2 = re * Math.sin(de);
    let s, y, z;
    if (t < TB) {
      const u = t / TB, v = 1 - u, sc = 5.86 - 0.14 * w, yc = y0 + 0.18 * (y2 - y0), zc = z0 + 0.4 * (z2 - z0);
      s = v * v * s1 + 2 * u * v * sc + u * u * se; y = v * v * y0 + 2 * u * v * yc + u * u * y2; z = v * v * z0 + 2 * u * v * zc + u * u * z2;
    } else {
      const L = 1.55 * (0.8 + 0.4 * rx[i]) * (t - TB) / (1 - TB);
      s = se - 0.348 * L; y = y2 + 0.937 * L; z = z2 + 0.22 * Math.sin(de) * L;
    }
    o.s = s; o.r = Math.hypot(y, z); o.a = ac + Math.atan2(z, y); o.f = 1 - sstep(0.72, 1, t);
  }
  function update(dt) {
    const vis = S.flow && !S.rotOnly && S.explode < 0.02 && (E.n1 > 0.004 || E.n2 > 0.02);
    grp.visible = vis; if (!vis) return;
    hostLut(vC, SEGC, CS); hostLut(vB, SEGB, BS); const revOn = byId.reverser.vis ? 1 : 0, kC = 255 / (CS[1] - CS[0]), kB = 255 / (BS[1] - BS[0]);
    const w = S.wedge, D = PI / 180, aA = (360 - w + 0.8) * D, aB = 359.2 * D, band = Math.min(5.5, w / 2 - 1) * D;
    _v.copy(camera.position).sub(controls.target).normalize();
    const fA = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aA) + _v.z * Math.cos(aA))), fB = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aB) + _v.z * Math.cos(aB)));
    const vc = (0.3 + 2.0 * E.n2) * dt / (CS[1] - CS[0]), vb = (0.22 + 2.3 * E.n1) * dt / (BS[1] - BS[0]);
    const ac = clamp(E.n2 * 3, 0, 1), ab = clamp(E.n1 * 6, 0, 1), tc = 0.012 + 0.016 * E.n2, tb = 0.011 + 0.024 * E.n1;
    REV = E.rev > 0.5;
    for (let i = 0; i < N; i++) {
      const core = i < NC; let p = ph[i] + (core ? vc : vb) * sp[i]; if (p >= 1) { p -= 1; rv[i] = Math.random(); th[i] = Math.random(); } ph[i] = p;
      const t2 = th[i] * 2, a = w <= 0 ? th[i] * TAU : t2 < 1 ? aA + band * t2 : aB - band * (t2 - 1), j3 = i * 3, j4 = i * 4, j6 = i * 6, j8 = i * 8;
      const plume = REV && p > PA;
      sr(i, p, a); const s = o.s, r = o.r, cs = Math.cos(o.a), sn = Math.sin(o.a);
      const hv = plume ? revOn : core ? vC[clamp(((s - CS[0]) * kC + 0.5) | 0, 0, 255)] : vB[clamp(((s - BS[0]) * kB + 0.5) | 0, 0, 255)];
      const al = o.f * hv * (plume ? 1 : t2 < 1 ? fA : fB) * (core ? ac : ab) * (0.3 + 0.7 * sstep(-1.3, 0.1, s));
      let cr, cg, cb;
      if (core) { const li = clamp(((s - CS[0]) / (CS[1] - CS[0]) * 255) | 0, 0, 255) * 3; cr = LUT[li]; cg = LUT[li + 1]; cb = LUT[li + 2]; }
      else { const km = 0.65 * sstep(2.9, S_NOZ, s); cr = lerp(CB.r, CM.r, km); cg = lerp(CB.g, CM.g, km); cb = lerp(CB.b, CM.b, km); }
      hp[j3] = s; hp[j3 + 1] = r * cs; hp[j3 + 2] = -r * sn; hc[j4] = cr; hc[j4 + 1] = cg; hc[j4 + 2] = cb; hc[j4 + 3] = al;
      lp[j6] = s; lp[j6 + 1] = r * cs; lp[j6 + 2] = -r * sn; lc[j8] = cr; lc[j8 + 1] = cg; lc[j8 + 2] = cb; lc[j8 + 3] = al * 0.9;
      sr(i, Math.max(0, p - (core ? tc : tb)), a);
      lp[j6 + 3] = o.s; lp[j6 + 4] = o.r * Math.cos(o.a); lp[j6 + 5] = -o.r * Math.sin(o.a); lc[j8 + 4] = cr; lc[j8 + 5] = cg; lc[j8 + 6] = cb; lc[j8 + 7] = 0;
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
  scene.traverse(o => { if (o.isMesh && o.userData.cid) meshes.push(o); else if (o.isMesh || o.isLine || o.isPoints) others.push(o); });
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
      if (!c.seen || bA[k] <= 6) { c.dyn = null; return; }                  // Soll-Ankerpunkt ist zu sehen (höchstens zwei Bildpunkte daneben)
      if (c.dyn && near(_v.copy(c.dyn).add(c.off), k + 1)) return;          // bisheriger Ersatzpunkt ist noch zu sehen
      const j = pJ[k] >= 0 ? pJ[k] : pI[k] >= 0 ? pI[k] : pA[k], q = j / 4, x = q % w, y = (q - x) / w;
      _v.set((x + 0.5) / w * 2 - 1, (y + 0.5) / h * 2 - 1, depth(j) * 2 - 1).unproject(vcam).sub(c.off);
      c.dyn = (c.dyn || new T.Vector3()).copy(_v);
    });
    /* Stationen sitzen auf der Schnittfläche bei 12 Uhr; ist der Punkt dort verdeckt, weicht das Schild auf eine andere Schnittfläche aus */
    STN.forEach(q => { let v = free(q.cv[0]) ? q.cv[0] : free(q.v) ? q.v : null; for (let i = 1; i < 4 && !v; i++) if (free(q.cv[i])) v = q.cv[i]; q.seen = !!v; if (v) q.v = v; });
    syncSeen();
  }
  /* was von einem Bauteil im letzten Durchgang zu sehen war: Mittelpunkt im Raum und Ausdehnung quer zur Blickrichtung */
  function bounds(c) {
    const k = comps.indexOf(c); if (k < 0 || cnt[k] < 12) return null;
    const D = ZS[k] / cnt[k], th = Math.tan(vcam.fov * PI / 360), f = vcam.far, n = vcam.near;
    const p = new T.Vector3((X0[k] + X1[k] + 1) / w - 1, (Y0[k] + Y1[k] + 1) / h - 1, (f + n - 2 * f * n / D) / (f - n)).unproject(vcam);
    return { p, w: (X1[k] - X0[k] + 1) / w * 2 * D * th * vcam.aspect, h: (Y1[k] - Y0[k] + 1) / h * 2 * D * th, dz: D - ZN[k] };
  }
  function probe(v) { _v.copy(v).project(vcam); const px = Math.round((_v.x * 0.5 + 0.5) * w - 0.5), py = Math.round((_v.y * 0.5 + 0.5) * h - 0.5), j = (py * w + px) * 4; return { id: buf[j] ? comps[buf[j] - 1].id : null, zb: depth(j), zp: _v.z * 0.5 + 0.5, free: free(v), px, py }; }
  return { run, poll, bounds, probe, busy: () => !!sync, cost: () => cost, at: c => near(_v.copy(c.cur).add(c.off), comps.indexOf(c) + 1) };
})();

/* ---------- Beschriftung und Stationen ---------- */
const labelsEl = $('labels'), ov = $('ov'), octx = ov.getContext('2d');
const LBL = comps.map(c => { const el = document.createElement('button'); el.type = 'button'; el.className = 'lbl'; el.textContent = SHORT[c.id] || c.name; el.dataset.id = c.id; el.tabIndex = -1; labelsEl.appendChild(el); return { c, el, w: 0, h: 0, shown: false }; });
const STN = [
  { n: '2', t: 'Engine inlet', p: [-0.5, 0.30] }, { n: '2.4', t: 'Fan exit, bypass', p: [0.60, 0.43] },
  { n: '3', t: 'LP compressor exit', p: [0.80, 0.281] }, { n: '4', t: 'HP compressor exit', p: [1.345, 0.268] },
  { n: '5', t: 'Turbine inlet', p: [2.19, 0.284] }, { n: '6', t: 'Between HP and LP turbine', p: [2.307, 0.285] },
  { n: '7', t: 'Turbine exit, Pt7 and EGT', p: [2.60, 0.285] }
].map(q => { const el = document.createElement('div'); el.className = 'stn'; el.innerHTML = '<b>' + q.n + '</b><span>' + esc(q.t) + '</span><em></em>'; labelsEl.appendChild(el); q.el = el; q.em = el.lastChild; q.cv = [0, 9, 6, 3].map(h => P3(q.p[0], q.p[1], h)); q.v = q.cv[0]; q.w = 0; q.h = 0; q.shown = false; q.txt = ''; return q; });
const KITL = (function () { const el = document.createElement('div'); el.className = 'lbl grp'; el.textContent = 'Accessories and systems'; labelsEl.appendChild(el); return { el, w: 0, h: 0, shown: false, kit: true }; })();
const KITO = ['mounts', 'bleed', 'start', 'agb', 'fuel', 'oil', 'fcu', 'ai', 'ign', 'fire', 'sens'].map(id => byId[id]);
labelsEl.addEventListener('click', e => { const b = e.target.closest('button.lbl'); if (b) select(byId[b.dataset.id]); });
/* Richtwerte am Boden bei 15 °C: Druckverhältnisse so gewählt, dass im Leerlauf rund 2,8 bar und beim Start 15,9 : 1 herauskommen */
function stationValues() {
  const n1 = E.n1, n2 = E.n2, P = pwr(n1), p0 = 1.013, T0 = 288.15;
  const prF = 1 + 0.98 * n1 * n1, prL = 1 + 2.65 * Math.pow(n1, 2.3), prH = 1 + 3.54 * Math.pow(clamp((n2 - 0.2) / 0.76, 0, 1), 1.45);
  const p3 = p0 * prL, T3 = T0 * Math.pow(prL, 0.317), p4 = p3 * prH, T4 = T3 * Math.pow(prH, 0.317);
  const p5 = p4 - 0.05 * (p4 - p0), T5 = E.lit ? Math.max(T4, 850 + 440 * Math.pow(P, 0.8)) : T4;
  const p7 = Math.max(p0, E.epr * p0), T7 = Math.max(T0, E.egt + 273.15), p6 = p7 + (p5 - p7) * 0.32, T6 = T7 + (T5 - T7) * 0.42;
  return [[p0, T0], [p0 * prF, T0 * Math.pow(prF, 0.32)], [p3, T3], [p4, T4], [p5, T5], [p6, T6], [p7, T7]];
}
function measure() { LBL.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); KITL.w = KITL.el.offsetWidth; KITL.h = KITL.el.offsetHeight; STN.forEach(q => { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); dirty = true; });
const PRIO = ['fan', 'hpc', 'comb', 'hpt', 'lpt', 'lpc', 'inlet', 'reverser', 'tailpipe', 'cowl', 'pylon', 'ductout', 'intcase', 'diffuser', 'exhcase', 'n1', 'n2', 'inletcase', 'fanexit', 'ductin', 'fancase', 'dome', 'cone', 'brg'];
const LIFT = { fan: 40, hpc: 46, comb: 28, hpt: 66, lpt: 40, lpc: 30, inlet: 30, reverser: 30, tailpipe: 30, n2: 24, n1: 24, cowl: 34, intcase: 54, diffuser: 60, exhcase: 46, ductout: 30, ductin: 30, fancase: 28, dome: 26, brg: 24, inletcase: 34, fanexit: 44, cone: 30 };
LBL.forEach(l => { const i = PRIO.indexOf(l.c.id); l.prio = i < 0 ? 99 : i; l.lift = LIFT[l.c.id] || 30; });
let ovK = 1, stnT = 0, barBox = null, hintBox = null, btnBox = null, visDirty = true, visT = -1e9, visGap = 240, lblAnim = false, ovT = 0, hovL = null;
function updateOverlay(now) {
  const W = stage.clientWidth, H = stage.clientHeight;
  octx.setTransform(ovK, 0, 0, ovK, 0, 0); octx.clearRect(0, 0, W, H);
  const items = [], liftK = clamp(H / 640, 0.55, 1);
  /* Abbildungsmassstab: Triebwerkslänge in Bildpunkten. Weit weg nur die Hauptteile beschriften, nah dran alle */
  _v.set(0, 0, 0).project(camera); const ax0 = _v.x * W / 2, ay0 = _v.y * H / 2; _v.set(4.2, 0, 0).project(camera);
  const zoomed = Math.hypot(_v.x * W / 2 - ax0, _v.y * H / 2 - ay0) > Math.max(760, 0.86 * W), exOn = S.explode > 0.3, cap = W < 560 ? (zoomed ? 9 : 6) : S.lblSys || zoomed || exOn ? 99 : 11;
  const kAn = 1 - Math.exp(-clamp((now - ovT) / 1000, 0.001, 0.1) / 0.07); ovT = now; lblAnim = false;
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
    if (stOn && q.seen) { _v.copy(q.v).project(camera); if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02) items.push({ o: q, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, lift: 40, stn: true, force: true, prio: i }); }
  });
  items.forEach(it => { const o = it.o; if (!o.w) { o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; } });
  /* Die Stationen liegen beim JT8D dicht beieinander. Ihre Schilder bilden deshalb eine Treppe: nach der Lage im Bild sortiert,
     die linke Hälfte hängt links am Führungsstrich und steigt zur Mitte an, die rechte hängt rechts und fällt ab. So kreuzt kein Strich ein Schild */
  const stn = items.filter(it => it.stn).sort((a, b) => a.x - b.x);
  if (stn.length) {
    const k = stn.length >> 1, rows = Math.max(k, stn.length - k), rh = stn[0].o.h + 5;
    let top = 1e9; stn.forEach(it => { if (it.y < top) top = it.y; });
    const base = Math.max(8 + rows * rh, top - 36 * liftK);
    stn.forEach((it, i) => {
      const left = i < k, row = left ? k - 1 - i : i - k;                       // 0 = oberste Reihe
      it.lift = it.y - (base - (rows - 1 - row) * rh); it.dx = (left ? -1 : 1) * (it.o.w / 2 - 7);
    });
  }
  items.sort((a, b) => a.prio - b.prio);
  const placed = []; if (barBox) placed.push(barBox); if (hintBox) placed.push(hintBox); if (btnBox) placed.push(btnBox);
  const free = (x, y, w, h) => { if (y < 4 || y + h > H - 4) return false; for (let j = 0; j < placed.length; j++) { const p = placed[j]; if (x < p.x + p.w + 6 && x + w + 6 > p.x && y < p.y + p.h + 4 && y + h + 4 > p.y) return false; } return true; };
  let nMain = 0;
  items.forEach(it => {
    if (!it.force && nMain >= cap) return;
    const o = it.o, w = o.w, h = o.h, bx = it.x - w / 2 + (it.dx || 0), by = it.y - it.lift - h, sx = w / 2 + 10;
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
  const hits = ray.intersectObjects(comps.filter(c => c.vis && !c.ghost).map(c => c.g), true);
  for (let i = 0; i < hits.length; i++) {
    const h = hits[i], o = h.object; if (o.userData.nopick || !o.userData.cid || !shown(o)) continue;
    if (S.ax != null && AXCUT.distanceToPoint(h.point) < 0) continue;
    const m = o.material, pl = m.clippingPlanes;
    if (pl && pl.length) { const d0 = pl[0].distanceToPoint(h.point), d1 = pl[1].distanceToPoint(h.point); if (m.clipIntersection ? (d0 < 0 && d1 < 0) : (d0 < 0 || d1 < 0)) continue; }
    return byId[o.userData.cid];
  }
  return null;
}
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
  /* Doppeltipp auf dem Berührbildschirm selbst erkennen, dort kommt kein verlässliches dblclick */
  if (touch && lastTap && now - lastTap.t < 380 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { lastTap = null; tapDbl = now; if (c) { select(c); focusComp(c); } return; }
  lastTap = { t: now, x: e.clientX, y: e.clientY }; select(c);
});
cv.addEventListener('dblclick', e => { if (e.timeStamp - tapDbl < 700) return; const c = hit(e); if (c) { select(c); focusComp(c); } });
cv.addEventListener('wheel', () => { camAnim = null; }, { passive: true });
/* ---------- Tasten: «Hide menu» (M) und «Full screen» (F) macht der gemeinsame Rahmen, Esc hebt die Auswahl auf ---------- */
window.addEventListener('keydown', e => { if (e.key === 'Escape' && S.sel) select(null); });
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
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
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
  emissive(byId.comb); emissive(byId.hpt); emissive(byId.lpt); if (S.sel) emissive(S.sel);
  FLOW.update(dt); PARCEL.place();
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
/* Richtwerte für Startschub (JT8D-9), Standardtag auf Meereshöhe, am Boden: [Lage s in m, Druck in bar, Temperatur in °C, Geschwindigkeit in m/s].
   Lehrwerte, gerundet und plausibel aus den Druckverhältnissen gerechnet; keine Herstellerdaten. Kern- und Nebenstrom mischen sich im Schubrohr. */
const PG = { s0: -1.6, f0: 0.0, ex: S_NOZ, r0b: 0.42, r0c: 0.12, cam: [2.3, 2.9], ball: 0.03, spd: 0.0026, smin: 0.07 };
const JOURNEY = {
  core: {
    name: 'Core flow', sc: { p: 18, T: 1100, v: 450, V: 3 },
    K: [[-1.6, 1.01, 15, 10], [-1.02, 0.97, 12, 120], [0.0, 0.93, 10, 160], [0.135, 0.92, 9, 170], [0.459, 1.95, 80, 180], [0.783, 3.4, 155, 165], [0.867, 3.35, 155, 150],
      [1.325, 16, 420, 130], [1.578, 15.8, 425, 50], [2.196, 15, 1050, 140], [2.305, 7.5, 860, 220], [2.548, 2.1, 600, 250], [2.822, 2.0, 590, 220],
      [4.45, 1.95, 340, 200], [5.0, 1.01, 300, 430], [5.8, 1.01, 290, 410]],
    zones: [[-1.02, 0.135, 'Intake'], [0.135, 0.459, 'Fan'], [0.459, 0.867, 'LPC'], [0.867, 1.325, 'HPC'], [1.325, 2.196, 'CC'], [2.196, 2.822, 'Turb.'], [2.822, 5.0, 'Tailpipe']],
    st: [
      [-1.6, -1.02, '0', 'In front of the engine', 'The parcel starts as still air in front of the engine. At take-off thrust the JT8D draws in about 145 kg of air every second. As the air is sucked towards the intake it speeds up, and its pressure and temperature fall a little (Bernoulli).'],
      [-1.02, 0.135, '2', 'Intake and inlet guide vanes', 'The intake leads the air to the engine. Before it reaches the fan it passes 19 fixed inlet guide vanes, typical of this engine generation. Here, at station 2, the probe in the nose dome measures the total pressure Pt2: the denominator of the EPR thrust indication.'],
      [0.135, 0.459, '2–2.4', 'Fan (stages 1 and 2)', 'Two fan stages roughly double the pressure of all the air. Behind them the flow splits: about half goes outside into the bypass duct, the other half into the core (bypass ratio about 1 : 1). Our parcel takes the inner path.'],
      [0.459, 0.867, '2.4–3', 'Low-pressure compressor', 'Four more stages on the N1 shaft compress the core air to about 3.4 times ambient. Then the parcel passes the struts of the intermediate case, the backbone of the front engine.'],
      [0.867, 1.325, '3–4', 'High-pressure compressor', 'Seven stages on the N2 shaft squeeze the air to about 16 bar at take-off, roughly 16 times the pressure in front of the engine. Compression heats it to about 420 °C. The JT8D has no variable stator vanes; bleed valves protect this compressor at low speed instead.'],
      [1.325, 1.578, '4', 'Diffuser', 'The duct widens: the air slows down, its pressure rises a little more, and it spreads to the nine combustion chambers. Bleed air for the aircraft is also taken here, from the 13th stage.'],
      [1.578, 2.196, '4–5', 'Combustion chambers', 'Nine can-type chambers stand in a ring. Fuel burns continuously at almost constant pressure. Only part of the air takes part in the combustion; the rest cools the liners and is mixed in at the end. The temperature jumps to about 1,050 °C and the gas speeds up.'],
      [2.196, 2.305, '5–6', 'High-pressure turbine', 'The turbine nozzle accelerates the gas onto the single high-pressure stage, which drives the rear compressor through the N2 shaft. Pressure and temperature fall steeply.'],
      [2.305, 2.548, '6–7', 'Low-pressure turbine', 'Three stages drive the fan and the low-pressure compressor through the N1 shaft. The gas leaves the turbine at about 590 °C at take-off.'],
      [2.548, 2.822, '7', 'Turbine exhaust case', 'Here the crew\'s thrust values are measured: probes pick up the total pressure Pt7 for the EPR indication (Pt7 / Pt2, about 2.0 at take-off), and thermocouples the exhaust gas temperature (EGT).'],
      [2.822, 5.0, '', 'Tailpipe and nozzle', 'Behind the turbine the hot core gas meets the cold bypass air. Both mix in the tailpipe and leave through one common nozzle. The mixed jet is cooler than the core gas but still fast: about 400 m/s.'],
      [5.0, 5.8, '', 'Jet', 'The parcel leaves the engine much faster than it came in. This change of momentum is the thrust. Because a low-bypass engine accelerates a smaller mass of air to a high speed, it is loud and uses more fuel than a modern high-bypass fan.']
    ]
  },
  byp: {
    name: 'Bypass flow', sc: { p: 2.2, T: 400, v: 450, V: 1.5 },
    K: [[-1.6, 1.01, 15, 10], [-1.02, 0.97, 12, 120], [0.0, 0.93, 10, 160], [0.135, 0.92, 9, 170], [0.459, 1.9, 75, 190], [0.867, 1.88, 75, 170], [2.822, 1.85, 74, 160], [4.45, 1.95, 340, 200], [5.0, 1.01, 300, 430], [5.8, 1.01, 290, 410]],
    zones: [[-1.02, 0.135, 'Intake'], [0.135, 0.459, 'Fan'], [0.459, 2.822, 'Duct'], [2.822, 5.0, 'Tailpipe']],
    st: [
      [-1.6, 0.135, '0–2', 'Intake', 'Like every parcel, this one is drawn through the intake and the inlet guide vanes towards the fan. It speeds up on the way, and its pressure and temperature fall a little.'],
      [0.135, 0.459, '2–2.4', 'Fan', 'The two fan stages raise the pressure of this parcel to almost twice ambient, and its temperature by about 60 °C. It passes outside the flow splitter into the bypass duct, together with about half of the air.'],
      [0.459, 2.822, '2.4', 'Bypass duct', 'The cold air flows in an annular duct around the whole core engine. On the JT8D this duct belongs to the engine itself: its outer wall is the visible outer skin. Pressure and temperature hardly change.'],
      [2.822, 5.0, '', 'Mixing in the tailpipe', 'Behind the turbine the bypass air meets the hot core gas. The two flows mix in the tailpipe: the bypass air is heated, the core gas is cooled. The mixed flow leaves through one common nozzle.'],
      [5.0, 5.8, '', 'Mixed jet', 'Bypass and core air now leave together as one jet. Mixing the flows before the nozzle gives a little more thrust and less noise than two separate jets. On landing the target reverser turns this whole mixed jet forwards.']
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
  if (m === 'off') { E.master = false; E.lit = E.fuel = E.ign = E.sav = E.starting = false; E.tFuel = 0; E.n1 = E.n2 = 0; E.egt = 15; E.ff = 0; E.epr = 1; E.heat = 0; E.lever = 0; }
  else {
    if (!E.lit || E.starting) { E.master = true; E.lit = true; E.fuel = true; E.starting = false; E.sav = E.ign = false; E.n2 = IDLE2; E.n1 = IDLE1; E.egt = 370; E.ff = 480; E.epr = 1.04; E.heat = 0.3; }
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
  el.innerHTML = '<b>' + esc($('phase').textContent) + '</b> · EPR ' + fmt(E.epr, 2) + ' · N2 ' + fmt(E.n2 * 100, 1) + ' % · N1 ' + fmt(E.n1 * 100, 1) + ' % · EGT ' + fmt(E.egt, 0) + ' °C · FF ' + fmt(Math.round(E.ff / 10) * 10, 0) + ' kg/h' + (on.length ? '<br>' + on.join(', ') : '');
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
  { t: 'How a low-bypass turbofan works', sub: 'The engine of the first 737s', preset: 'cut', dir: 'home', eng: 'idle',
    body: '<p>The Pratt &amp; Whitney JT8D powered the Boeing 737-100 and -200, the 727 and the DC-9. It works like every jet engine in four steps that happen at the same time in different places (Brayton cycle):</p><ul>' +
      '<li><b>Intake</b> (suck): air flows in through the intake and the fixed inlet guide vanes.</li><li><b>Compression</b> (squeeze): two fan stages, four low-pressure and seven high-pressure stages raise the pressure about 16 times.</li>' +
      '<li><b>Combustion</b> (bang): fuel burns continuously in nine can-type chambers.</li><li><b>Expansion and exhaust</b> (blow): one high-pressure and three low-pressure turbine stages drive the compressors; the rest leaves as a fast jet.</li></ul>' +
      '<p>The JT8D is a <b>two-spool, low-bypass turbofan</b>: only about one part of air goes around the core for every part that goes through it (bypass ratio about 1 : 1). The bypass duct runs around the whole engine, and both flows mix in the tailpipe before they leave through one nozzle.</p>' +
      TIP('Low bypass ratio means a small mass flow at a high jet speed: lower propulsive efficiency, higher fuel burn and much more noise than a high-bypass engine. Its advantages were a small diameter and low weight.') },
  { t: 'Journey of an air parcel: core', sub: 'Pressure, temperature, speed and volume step by step', parcel: 'core', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('core') },
  { t: 'Journey of an air parcel: bypass', sub: 'Cold air that meets the hot gas in the tailpipe', parcel: 'byp', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('byp') },
  { t: 'Fan and front compressor (N1)', sub: 'Six stages on the low-pressure spool', preset: 'n1', eng: 'idle', sel: 'fan',
    body: '<p>The first two compressor stages are larger than the rest and form the fan. Behind them the flow splits; four more stages on the same shaft, the low-pressure compressor, pre-compress the core air. Fan and low-pressure compressor together are the six-stage <b>front compressor</b>, driven by the three-stage low-pressure turbine. Together they form the <b>N1 spool</b>, shown here on its own.</p><ul>' +
      '<li>In front of the fan stand 19 fixed inlet guide vanes, heated against ice with 8th-stage air.</li>' +
      '<li>The fan is only 1.03 m across, so it can turn fast: 100 % N1 is about 8,590 rpm.</li></ul>' +
      TIP('On the JT8D thrust is set with EPR, not with N1. Fan and low-pressure compressor are driven by the low-pressure turbine through the inner shaft.'),
    acts: [['Whole engine', preset('cut')], ['N1 spool only', preset('n1')]] },
  { t: 'High-pressure compressor and bleed valves', sub: 'Seven stages, no variable vanes', preset: 'core', eng: 'idle', sel: 'hpc',
    body: '<p>Seven stages on the N2 shaft, the <b>rear compressor</b>, raise the pressure to about 16 times ambient at take-off. Each stage has a row of rotating blades that adds energy and a row of fixed vanes that turns the gained speed into pressure.</p>' +
      '<p>At low speed the front stages deliver more air than the rear stages can swallow, and the compressor could stall or surge. The JT8D has no variable stator vanes. Instead <b>bleed valves</b> on the high-pressure compressor let air escape into the bypass duct. A pressure ratio bleed control compares the compressor pressure Ps3 with the inlet pressure Pt2 and opens them at low power. Press «Idle» and «Take-off» and watch the chip «Bleed valves open» in the Run tab.</p>' +
      TIP('Two ways to keep an axial compressor out of surge at low speed: variable stator vanes (modern engines) or bleed valves (JT8D). Splitting the compressor onto two spools helps as well.'),
    acts: [['Idle', () => engineTo('idle')], ['Take-off', () => { E.lever = 1; $('lever').value = 100; }]] },
  { t: 'Can-annular combustor', sub: 'Nine chambers in a ring', preset: 'core', eng: 'toga', sel: 'comb', focus: 'comb',
    body: '<p>Instead of one annular chamber the JT8D has <b>nine separate cans</b> in a ring around the shaft. This design is called can-annular; today the annular combustor has replaced it.</p><ul>' +
      '<li>Each can has a dome with swirl vanes and a duplex fuel nozzle in the middle. Cooling air flows along the liner walls as a film.</li>' +
      '<li>Only cans 4 and 7 have igniter plugs. Short <b>crossover tubes</b> carry the flame to all the other cans.</li>' +
      '<li>Transition ducts lead the gas from the round cans into the annular turbine inlet.</li></ul>' +
      TIP('Can-annular combustors are easy to inspect and replace, but heavier and longer than annular ones, with a less even temperature at the turbine inlet. Crossover tubes are needed because only two cans have igniters.') },
  { t: 'Turbines and EGT', sub: 'One HP stage, three LP stages', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>A turbine is a compressor in reverse. Nozzle guide vanes accelerate the gas and turn it onto the blades, which take energy out of it. The labels show typical values at the stations.</p><ul>' +
      '<li><b>High-pressure turbine</b>: 1 stage, drives the rear compressor and the accessory gearbox through the N2 shaft.</li>' +
      '<li><b>Low-pressure turbine</b>: 3 stages, drives the front compressor through the N1 shaft. A small, fast fan needs only three stages.</li>' +
      '<li><b>EGT</b> is measured by thermocouples in the turbine exhaust case, behind the turbine, where the probes last longer. Limit at take-off for the JT8D-9A: 590 °C.</li></ul>' +
      TIP('Across the nozzle guide vanes the gas speeds up; across the turbine, pressure and temperature drop. EGT rises with thrust, with outside air temperature and as the engine wears.') },
  { t: 'EPR: setting thrust', sub: 'Engine pressure ratio Pt7 / Pt2', preset: 'cut', wedge: 90, dir: 'side', eng: 'idle', sel: 'sens',
    body: '<p>On the JT8D the crew sets thrust with the <b>engine pressure ratio (EPR)</b>: the total pressure behind the turbine (Pt7) divided by the total pressure at the inlet (Pt2). EPR is a direct measure of thrust. At take-off it is about 2.0 at sea level.</p><ul>' +
      '<li>Pt2 is measured by the probe in the tip of the nose dome, Pt7 by probes in the turbine exhaust case.</li>' +
      '<li>There is no engine computer: a hydromechanical fuel control meters the fuel, and the pilots set the thrust lever until the EPR gauge shows the target.</li>' +
      '<li>If the Pt2 probe ices up, Pt2 reads too low and EPR too high. The crew then sets too little thrust. This contributed to the Air Florida flight 90 accident in 1982.</li></ul>' +
      TIP('EPR = Pt7 / Pt2. A blocked or iced Pt2 probe gives a false high EPR, so the real thrust is lower than indicated. Cross-check EPR with N1, EGT and fuel flow.'),
    acts: [['Idle', () => engineTo('idle')], ['Take-off', () => { E.lever = 1; $('lever').value = 100; }]] },
  { t: 'Two spools: N1 and N2', sub: 'Shafts and bearings', preset: 'n2', eng: 'idle', sel: 'n2',
    body: '<p>The engine has two independent spools on concentric shafts. They turn at different speeds and are linked only by the air that flows through them.</p><ul>' +
      '<li><b>N1, low-pressure spool</b>: fan, low-pressure compressor and low-pressure turbine. 100 % ≈ 8,590 rpm.</li>' +
      '<li><b>N2, high-pressure spool</b>: high-pressure compressor and turbine. 100 % = 12,250 rpm. The starter turns N2, and N2 drives the accessory gearbox through the tower shaft.</li>' +
      '<li>Seven bearings carry the spools, numbered 1 to 6 plus No. 4½. Bearing No. 4½ sits between the two shafts, so both its rings turn.</li></ul>' +
      TIP('Two spools let each compressor turn at its best speed. This allows a high pressure ratio without surge and makes starting easier, because the starter only has to turn the N2 spool.'),
    acts: [['N1 spool', preset('n1')], ['N2 spool', preset('n2')], ['Whole engine', preset('cut')]] },
  { t: 'Engine start', sub: 'A manual start sequence', preset: 'cut', dir: 'home', eng: 'off',
    w: '<p>The JT8D has no FADEC; the crew runs the start by hand. The thresholds in the model are approximate:</p><ul>' +
      '<li>The <b>starter valve</b> opens. Air from the APU, the other engine or a ground cart drives the air starter, which turns the N2 spool through the accessory gearbox.</li>' +
      '<li>At about 20 % N2 the pilot moves the <b>start lever to idle</b>: fuel and ignition come on together.</li>' +
      '<li><b>Light-up</b>: EGT and fuel flow rise. The crew watches for a hot start, a hung start or no light-up.</li>' +
      '<li>Once the engine sustains itself, the starter is switched off (in the model at 38 % N2) and the engine settles at idle.</li></ul>',
    body: '<p>Press «Start the engine» and watch the values.</p><p class="ar-exam" id="live" style="font-variant-numeric:tabular-nums">–</p>' +
      TIP('On engines without FADEC the crew must abort the start themselves: for a hot start (EGT rising too fast), a hung start (N2 stops rising) or no light-up (no EGT rise after fuel on).'),
    acts: [['Start the engine', startEngine], ['Shut down', () => { E.master = false; E.lever = 0; $('lever').value = 0; }]] },
  { t: 'Target thrust reverser', sub: 'Two doors behind the nozzle', preset: 'full', dir: 'home', eng: 'idle', sel: 'reverser',
    body: '<p>On the 737-200 two doors form the tail of the nacelle. After touchdown they swing aft, meet behind the nozzle and throw the <b>whole exhaust jet</b> forwards at an angle, the hot core gas as well as the bypass air.</p><ul>' +
      '<li>This target type replaced the original internal reversers in 1969; the tailpipe was lengthened by 1.22 m for it.</li>' +
      '<li>The doors are turned 35° from the vertical, so the jet is deflected away from the fuselage and the wing.</li>' +
      '<li>Reverse is selected at idle on the ground; then reverse thrust is increased and reduced to idle again at low speed.</li></ul>' +
      TIP('A target (bucket) reverser deflects the complete jet behind the nozzle. A cascade reverser on a high-bypass engine reverses only the cold fan stream.'),
    acts: [['Deploy reverser', () => { if (!E.revCmd) $('revBtn').click(); }], ['Maximum reverse', () => { if (!E.revCmd) $('revBtn').click(); E.lever = 1; $('lever').value = 100; }], ['Stow', () => { if (E.revCmd) $('revBtn').click(); }]] },
  { t: 'Stations and exam summary', sub: 'Where pressure, temperature and speed are highest', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>Pratt &amp; Whitney numbered the stations of the JT8D from 2 at the engine inlet to 7 behind the turbine. The labels in the model show typical pressure and temperature at each station while the engine runs.</p><ul>' +
      '<li>Highest pressure: high-pressure compressor exit (station 4).</li><li>Highest temperature: combustor exit and turbine inlet (station 5).</li>' +
      '<li>EPR = Pt7 / Pt2: pressure behind the turbine over pressure at the inlet.</li><li>EGT is measured at station 7, behind the turbine.</li>' +
      '<li>Core and bypass flow mix in the tailpipe and leave through one nozzle.</li></ul>' +
      TIP('Station numbers differ between manufacturers. Learn the principle: highest pressure at the compressor exit, highest temperature at the turbine inlet, highest speed in the exhaust jet.') }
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
    el: '#lessons', items: LES_ITEMS, key: 'jt8d', open: lesson,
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
setTimeout(() => { if (hintBox) { hintBox = null; dirty = true; } $('hint').classList.add('gone'); }, 14000);
Rahmen.init({ onLayout: resize });
buildLessons();
resize();
renderInfo();
runPreset(PRESETS[0], 0);
if (!REDUCED) { E.master = true; E.lit = true; E.fuel = true; E.n2 = IDLE2; E.n1 = IDLE1; E.egt = 370; E.ff = 480; E.epr = 1.04; E.heat = 0.3; }
else { S.flow = false; }
lesson(0);
syncUI(); syncEngineUI();
requestAnimationFrame(frame);
window.__jt8d = { S, E, lesson, PARCEL, comps, byId, camera, controls, STN, bare: on => Rahmen.setMenu(!on), isBare: () => document.body.classList.contains('ar-bare'), lblCheck: () => LBL.filter(l => l.shown && !l.c.ghost).map(l => l.c.id + ':' + (VISB.at(l.c) ? 1 : 0)).join(' '), settled: () => !visDirty && !VISB.busy() && !camAnim && !lblAnim && !dirty && S.exTo == null, probe: (s, r, h) => VISB.probe(P3(s, r, h || 0)), skip() { stepCam(9); if (S.exTo != null) { S.explode = S.exTo; S.exTo = null; applyExplode(); syncUI(); } dirty = true; }, warp(t) { for (let i = 0; i < t / 0.05; i++) stepEngine(0.05); dirty = true; }, runPreset: id => runPreset(PRESETS.filter(p => p.id === id)[0], 0), select: id => select(id ? byId[id] : null), setWedge, setAx, goView: n => goView(n, 0), cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; }, set(k, v) { S[k] = v; applyCut(); applyExplode(); applyVis(); }, info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return { comps: comps.length, tris: Math.round(tris), calls, pr }; } };
})();
