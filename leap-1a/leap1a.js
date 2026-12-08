/* CFM LEAP-1A, interaktives Schnittmodell. Quellen: src/js/00-core.js bis 50-app.js, zusammengefügt von src/build.sh */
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
const HOME = { p: new T.Vector3(-4.9, 2.5, 6.9), t: new T.Vector3(1.25, -0.12, 0) };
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
(function () {
  const g = new T.GridHelper(36, 36, 0x24384a, 0x1b2a38); g.position.y = -1.9;
  g.material.transparent = true; g.material.opacity = 0.5; bgScene.add(g);
  bgScene.fog = new T.Fog(0x0d151d, 7, 19);
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const sh = new T.Mesh(new T.PlaneGeometry(9, 5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cvs), transparent: true, depthWrite: false }));
  sh.rotation.x = -PI / 2; sh.position.set(1.4, -1.895, 0); bgScene.add(sh);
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

/* ---------- Strömungskanal (Achse s in m; Fan-Nabe vorn bei s = 0; Flansch-zu-Flansch 3,328 m) ---------- */
const HUBF = [[-0.50, 0], [-0.492, 0.022], [-0.46, 0.053], [-0.40, 0.095], [-0.30, 0.152], [-0.18, 0.209], [-0.06, 0.254], [0, 0.275],
  [0.10, 0.297], [0.20, 0.317], [0.31, 0.337], [0.36, 0.352], [0.47, 0.359], [0.58, 0.364], [0.70, 0.368],
  [0.78, 0.355], [0.85, 0.315], [0.92, 0.255], [0.99, 0.185], [1.045, 0.130], [1.085, 0.108],
  [1.16, 0.118], [1.26, 0.135], [1.38, 0.153], [1.50, 0.168], [1.62, 0.178], [1.72, 0.184], [1.78, 0.187]];
const TIPF = [[0.345, 0.443], [0.36, 0.440], [0.47, 0.436], [0.58, 0.432], [0.70, 0.428],
  [0.78, 0.418], [0.85, 0.382], [0.92, 0.330], [0.99, 0.275], [1.045, 0.248], [1.085, 0.240],
  [1.16, 0.235], [1.26, 0.228], [1.38, 0.220], [1.50, 0.213], [1.62, 0.208], [1.72, 0.205], [1.78, 0.204]];
const HUBT = [[2.08, 0.226], [2.16, 0.224], [2.24, 0.222], [2.29, 0.236], [2.37, 0.295], [2.44, 0.352], [2.50, 0.378], [2.62, 0.398], [2.76, 0.424], [2.90, 0.446], [3.03, 0.465], [3.12, 0.455], [3.20, 0.440]];
const TIPT = [[2.08, 0.254], [2.16, 0.260], [2.24, 0.266], [2.29, 0.280], [2.37, 0.335], [2.44, 0.394], [2.50, 0.422], [2.62, 0.456], [2.76, 0.497], [2.90, 0.538], [3.03, 0.575], [3.12, 0.566], [3.20, 0.555]];
const PLUG = [[3.20, 0.440], [3.30, 0.432], [3.44, 0.385], [3.62, 0.270], [3.80, 0.165], [3.95, 0.085], [4.04, 0.040], [4.08, 0.022]];
const NOZI = [[3.20, 0.555], [3.34, 0.520], [3.48, 0.462], [3.62, 0.400]];
const BYI = [[0.345, 0.443], [0.357, 0.457], [0.40, 0.478], [0.50, 0.510], [0.65, 0.548], [0.85, 0.590], [1.05, 0.625], [1.5, 0.675], [2.0, 0.705], [2.45, 0.700], [2.8, 0.668], [3.0, 0.648], [3.2, 0.598], [3.42, 0.500], [3.62, 0.420]];
const BYO = [[-0.853, 1.030], [-0.84, 0.990], [-0.80, 0.955], [-0.72, 0.940], [-0.60, 0.944], [-0.40, 0.962], [-0.13, 0.997], [0, 0.995], [0.3, 0.995], [0.75, 1.0], [1.05, 1.0], [1.5, 0.990], [2.0, 0.975], [2.45, 0.955]];
const NAO = [[-0.853, 1.030], [-0.845, 1.075], [-0.80, 1.125], [-0.65, 1.200], [-0.40, 1.262], [-0.13, 1.292], [0.3, 1.300], [0.9, 1.300], [1.4, 1.272], [1.9, 1.172], [2.2, 1.072], [2.45, 0.975]];
const fHubF = curveFn(HUBF), fTipF = curveFn(TIPF), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT), fPlug = curveFn(PLUG), fNozI = curveFn(NOZI);
const fByI = curveFn(BYI), fByO = curveFn(BYO), fNaO = curveFn(NAO);
/* Kernstrom innen/aussen über die ganze Länge */
function fHub(s) { return s <= 1.78 ? fHubF(s) : s < 2.08 ? lerp(0.187, 0.226, sstep(1.78, 2.08, s)) : s <= 3.20 ? fHubT(s) : fPlug(s); }
function fTip(s) { return s < 0.345 ? 0.443 : s <= 1.78 ? fTipF(s) : s < 2.08 ? lerp(0.204, 0.254, sstep(1.78, 2.08, s)) : s <= 3.20 ? fTipT(s) : fNozI(Math.min(s, 3.62)); }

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
/* ---------- Wälzlager: Ringe + Kugeln/Rollen ---------- */
function bearing(c, rotG, s, rm, kind, size, mIn, mOut, mBall) {
  const b = size || 0.011, w = kind === 'B' ? b * 2.0 : b * 2.6;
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
  return ring(c.stat, cylAt(o.size || 0.0042, o.len || 0.028, s, r, 0, { seg: 6 }), c._bm, n, 0.25);
}
/* ====================== FAN-MODUL ====================== */
let c, m, m2, m3, g;
const SPIN = [];                                   // {g, spool}
const VSV = [];                                    // verstellbare Leitschaufelreihen
const C_TI = lin(0xc3ccd4), C_CARBON = lin(0x1b2026);

c = comp({
  id: 'spinner', name: 'Spinner', cat: 'Fan-Modul', ata: '72-21', color: 0x3a424b, spool: 1, ex: [-2.5, 0, 0], anchor: [-0.27, 0.165, 0], lift: 34,
  text: 'Die Nabenhaube leitet die Luft strömungsgünstig auf die Schaufelfüsse. Sie besteht aus einem vorderen und einem hinteren Konus. Die weisse Spirale zeigt dem Bodenpersonal schon von weitem, ob sich der Fan dreht.',
  facts: [['Welle', 'N1'], ['Aufbau', 'vorderer und hinterer Konus'], ['Markierung', 'Spirale als Drehwarnung']]
});
(function () {
  const cvs = document.createElement('canvas'); cvs.width = 512; cvs.height = 256;
  const x = cvs.getContext('2d'); x.fillStyle = '#343b43'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#eef1f3';
  for (let y = 0; y < 256; y++) {
    const sx = -0.5 + 0.5 * (y / 255 === 0 ? 0.001 : 1 - y / 255) , r = fHubF(-0.5 + 0.5 * (y / 255));
    if (r < 0.035 || r > 0.262) continue;
    const w = 512 * 0.034 / (TAU * r), x0 = ((r / 0.275) * 1.3 * 512) % 512; x.fillRect(x0, y, w, 1); if (x0 + w > 512) x.fillRect(x0 - 512, y, w, 1);
  }
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.wrapS = T.RepeatWrapping; tex.anisotropy = 4;
  const out = sample(fHubF, -0.5, 0, 26), inn = [];
  for (let i = out.length - 1; i >= 3; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.008)]);
  inn.push([-0.486, 0]);
  m = c.mr(0xffffff, { map: tex, metal: 0.35, rough: 0.38, cut: 0x59626c });
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50, uvFn: (s, r, u) => [u, 1 - (s + 0.5) / 0.5] }), m);
})();

c = comp({
  id: 'fan', name: 'Fan', cat: 'Fan-Modul', ata: '72-21', color: 0x2a3138, spool: 1, ex: [-1.9, 0, 0], anchor: [0.16, 0.80, 0], lift: 46,
  text: 'Der Fan erzeugt den grössten Teil des Schubs. Seine 18 breiten Schaufeln sind aus dreidimensional gewebter Kohlefaser im Harzinjektionsverfahren gefertigt und tragen eine Vorderkante aus Titan gegen Vogelschlag und Erosion. Unter Last entwinden sie sich leicht. Sie stecken mit Schwalbenschwanzfüssen in der Titanscheibe, Plattformen zwischen den Schaufeln bilden die Nabenkontur.',
  facts: [['Schaufeln', '18, 3D-gewebter CFK'], ['Vorderkante', 'Titan'], ['Durchmesser', '1,98 m (78 in)'], ['Scheibe', 'Titan, 18 Schwalbenschwanznuten'], ['Welle', 'N1, 100 % = 3 856 min⁻¹']],
  parts: ['Fan-Schaufeln', 'Plattformen', 'Fan-Scheibe']
});
m = c.mr(0xffffff, { vc: true, metal: 0.5, rough: 0.33, cut: 0x4a535c });
g = bladeGeo({
  s: 0.165, nu: 10, nv: 16, embed: 0.014,
  chord: v => lerp(0.30, 0.43, Math.pow(v, 0.8)),
  stag: v => -(0.20 + 0.92 * Math.pow(v, 0.85)),
  camber: v => -lerp(0.10, 0.012, Math.pow(v, 0.7)),
  thick: v => lerp(0.085, 0.02, Math.pow(v, 0.6)),
  rh: fHubF, rt: () => 0.9885,
  sweep: v => -0.05 * Math.sin(PI * Math.pow(v, 1.25)) + 0.035 * v * v * v,
  lean: v => 0.03 * Math.sin(PI * v),
  colorFn: (x, v) => { const e = x < 0.085 + 0.055 * v ? C_TI : C_CARBON; return [e.r, e.g, e.b]; }
});
ring(c.rot, g, m, 18);
c.add(revolve(shellPts(fHubF, 0.0, 0.315, -0.012, 12), { seg: 72 }), c.mr(0x8a96a2, { metal: 0.6, rough: 0.4 }));
c.add(revolve([[0.03, 0.262], [0.29, 0.305], [0.29, 0.262], [0.205, 0.228], [0.19, 0.16], [0.23, 0.132], [0.23, 0.098], [0.095, 0.098], [0.095, 0.132], [0.14, 0.16], [0.125, 0.215], [0.03, 0.222]], { seg: 72 }), c.mr(0x9aa6b1, { metal: 0.85, rough: 0.35 }));

c = comp({
  id: 'fancase', name: 'Fan-Gehäuse', cat: 'Fan-Modul', ata: '72-23', color: 0x4f5963, ex: [-1.1, 0, 0], anchor: [0.52, 1.03, 0], lift: 26,
  text: 'Das Gehäuse aus Kohlefaserverbund hält eine abgerissene Fan-Schaufel sicher zurück (Containment). Über den Schaufelspitzen sitzt ein Einlaufbelag, davor und dahinter schlucken Wabenpaneele den Fan-Lärm. Aussen trägt das Gehäuse die Regelrechner, den Öltank und den Hilfsgeräteträger.',
  facts: [['Werkstoff', 'CFK'], ['Aufgabe', 'Schaufelrückhalt, Schalldämpfung'], ['Vorderer Flansch', 'Bezugspunkt der Triebwerkslänge']],
  parts: ['Containment-Ring', 'Einlaufbelag', 'Schallpaneele']
});
c.add(revolve(casePts(fByO, -0.13, 0.74, 0.028, [[-0.124, 0.03, 0.012], [0.734, 0.03, 0.012], [0.14, 0.022, 0.40], [-0.085, 0.014, 0.008], [0.40, 0.016, 0.008], [0.50, 0.016, 0.008], [0.60, 0.016, 0.008], [0.68, 0.016, 0.008]], 14), {}), c.ms(c.color, { metal: 0.35, rough: 0.5 }));
c.add(revolve([[0.02, 0.9905], [0.31, 0.9905], [0.31, 0.9962], [0.02, 0.9962]], {}), c.ms(0xa8c9b2, { metal: 0.05, rough: 0.8 }));
c.add(revolve([[0.345, 0.9925], [0.725, 0.9965], [0.725, 1.0015], [0.345, 0.9965]], {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));
c.add(revolve([[-0.122, 0.9925], [0.0, 0.9915], [0.0, 0.9965], [-0.122, 0.9985]], {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));

c = comp({
  id: 'ogv', name: 'Fan-Rahmen mit Austrittsleitrad', cat: 'Fan-Modul', ata: '72-23', color: 0x9aa7b3, ex: [-0.5, 0, 0], anchor: [0.91, 0.84, 0], lift: 30,
  text: 'Die Leitschaufeln hinter dem Fan (Outlet Guide Vanes) nehmen den Drall aus dem Nebenstrom und richten ihn axial aus. Zugleich verbinden sie als tragende Struktur das Fan-Gehäuse mit der Nabe des Fan-Rahmens. Am Aussenring auf 8-Uhr-Position sitzt die Hilfsgeräte-Antriebsgruppe.',
  facts: [['Englisch', 'Fan Frame, Outlet Guide Vanes'], ['Aufgabe', 'Entdrallen, Lastabtragung'], ['Nabe', 'Compressor Intermediate Case']]
});
m = c.ms(c.color, { metal: 0.6, rough: 0.4 });
g = bladeGeo({ s: 0.875, nu: 6, nv: 6, chord: [0.17, 0.2], stag: [0.26, 0.2], camber: 0.055, thick: 0.065, rh: fByI, rt: fByO, embed: 0.006, gap: -0.006, sweep: v => 0.075 * v });
ring(c.stat, g, m, 42, 0.5);
c.add(revolve(casePts(fByO, 0.74, 1.05, 0.03, [[0.746, 0.028, 0.012], [1.044, 0.03, 0.012]], 8), {}), m);

/* ====================== BOOSTER ====================== */
c = comp({
  id: 'booster', name: 'Niederdruckverdichter (Booster)', cat: 'Verdichter', ata: '72-21', color: 0x5aa6d8, spool: 1, ex: [-0.95, 0, 0], anchor: [0.53, 0.44, 0], lift: 62,
  text: 'Drei Laufradstufen direkt hinter der Fan-Nabe verdichten den Kernstrom vor, vier Leitradreihen richten ihn aus. Die Booster-Trommel ist an die Fan-Scheibe geschraubt und dreht mit ihr auf der Niederdruckwelle.',
  facts: [['Laufradstufen', '3'], ['Leitradreihen', '4'], ['Welle', 'N1'], ['Bauart', 'axial, Trommelrotor']]
});
m = c.mr(c.color, { metal: 0.8, rough: 0.32 }); m2 = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 });
[0.425, 0.52, 0.615].forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 5, nv: 3, chord: 0.040, stag: [-0.55, -0.80], camber: [-0.075, -0.04], thick: 0.075, rh: fHubF, rt: fTipF, gap: 0.002 }), m, 62 + i * 5));
[0.378, 0.472, 0.567, 0.665].forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: i ? 0.034 : 0.03, stag: i ? [0.42, 0.48] : [0.12, 0.15], camber: i ? 0.085 : 0.045, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), m2, 86 + i * 6, 0.5));
c.add(revolve(shellPts(fHubF, 0.318, 0.705, -0.009, 16).concat([]), { seg: 72 }), c.mr(0x4f93c2, { metal: 0.8, rough: 0.35 }));
c.add(revolve([[0.29, 0.305], [0.318, 0.340], [0.318, 0.328], [0.29, 0.291]], { seg: 72 }), c.mats[c.mats.length - 1]);
c.add(revolve(casePts(fTipF, 0.352, 0.705, 0.011, [[0.358, 0.012, 0.01], [0.699, 0.014, 0.012]], 12), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));

/* ====================== FAN-HUB-RAHMEN ====================== */
c = comp({
  id: 'fanhub', name: 'Zwischengehäuse (Fan Hub)', cat: 'Verdichter', ata: '72-23', color: 0x9ca7b0, ex: [-0.2, 0, 0], anchor: [0.93, 0.34, 0], lift: 96,
  text: 'Die Nabe des Fan-Rahmens trägt die vordere Lagerkammer und die vordere Triebwerksaufhängung. Ihr Schwanenhalskanal führt den Kernstrom vom Booster nach innen zum Hochdruckverdichter. Acht Abblaseklappen (VBV) an einem gemeinsamen Stellring lassen bei niedriger Leistung Booster-Luft in den Nebenstrom ab und schleudern dabei auch Sand, Hagel und Wasser aus dem Kern. Vorn sitzt der Strömungsteiler, dessen Lippe mit Zapfluft enteist wird.',
  facts: [['Englisch', 'Compressor Intermediate Case'], ['Abblaseklappen (VBV)', '8, ein Stellring, 2 Stellzylinder'], ['Antrieb der Klappen', 'Kraftstoffdruck (Fueldraulik)'], ['Strömungsteiler', 'enteist über SB/BAI-Ventil']],
  parts: ['Strömungsteiler', 'Streben', 'Abblaseklappen (VBV)', 'Schwanenhalskanal']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.42 });
c.add(revolve(shellPts(fByI, 0.345, 0.745, -0.008, 16), {}), m);                      // Strömungsteiler
c.add(revolve(shellPts(fByI, 0.745, 1.05, -0.012, 10), {}), m);                       // Nabenaussenhaut
c.add(revolve([[0.745, fTipF(0.745) + 0.011], [0.757, fTipF(0.757) + 0.011], [0.757, fByI(0.757) - 0.01], [0.745, fByI(0.745) - 0.01]], {}), m);
c.add(revolve([[1.038, fTipF(1.038) + 0.011], [1.05, fTipF(1.05) + 0.011], [1.05, fByI(1.05) - 0.01], [1.038, fByI(1.038) - 0.01]], {}), m);
c.add(revolve(shellPts(fHubF, 0.705, 1.085, -0.012, 20), {}), m);                     // Kanal innen
c.add(revolve(shellPts(fTipF, 0.705, 0.775, 0.011, 4), {}), m);                       // Kanal aussen vorn
c.add(revolve(shellPts(fTipF, 0.84, 1.085, 0.011, 14), {}), m);                       // Kanal aussen hinten
ring(c.stat, bladeGeo({ s: 0.915, nu: 6, nv: 5, chord: 0.21, stag: 0, camber: 0, thick: 0.13, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), m, 10, 0.5);
/* VBV-Band: 8 Klappen + 8 feste Felder */
const VBV = [];
(function () {
  const door = shellPts(fTipF, 0.777, 0.838, 0.008, 3), half = 13 * PI / 180, hy = fTipF(0.777);
  const md = c.ms(0xd7a23c, { metal: 0.6, rough: 0.4 });
  const fixed = [];
  for (let i = 0; i < 8; i++) {
    const th = i * TAU / 8;                                                             // eine Klappe liegt genau in der Schnittebene
    fixed.push(revolve(shellPts(fTipF, 0.775, 0.84, 0.011, 3), { a0: th + half + 0.012, a1: th + TAU / 8 - half - 0.012, seg: 5 }));
    const dg = revolve(door, { a0: -half, a1: half, seg: 8 }); dg.translate(-0.777, -hy, 0);
    const grp = new T.Group(); grp.rotation.x = -th;
    const piv = new T.Group(); piv.position.set(0.777, hy, 0); grp.add(piv);
    piv.add(new T.Mesh(dg, md)); c.stat.add(grp); VBV.push(piv);
  }
  c.add(merge(fixed), m);
  /* Austrittsgitter im Nebenstromkanal, Stellring und Zylinder */
  const lou = []; for (let i = 0; i < 8; i++) lou.push(boxAt(0.085, 0.006, 0.13, 0.955, fByI(0.955) + 0.001, (i + 0.5) * 1.5, { rz: Math.atan2(fByI(1.0) - fByI(0.91), 0.09) }));
  c.add(merge(lou), c.ms(0x30383f, { metal: 0.4, rough: 0.6 }));
  c.add(torusAt(fTipF(0.86) + 0.05, 0.007, 0.862, { seg: 72 }), c.ms(0xc9d0d6, { metal: 0.85, rough: 0.3 }));
  c.add(merge([cylAt(0.016, 0.13, 0.80, 0.50, 3.75), cylAt(0.016, 0.13, 0.80, 0.50, 9.75)]), c.mats[c.mats.length - 1]);
})();
/* ====================== HOCHDRUCKVERDICHTER ====================== */
const HPC = (function () {
  const p = [], base = [], R = [], S = []; let s = 1.12;
  for (let i = 0; i < 10; i++) { const pi = 0.085 * Math.pow(0.94, i); p.push(pi); base.push(s); R.push(s + 0.28 * pi); S.push(s + 0.76 * pi); s += pi; }
  return { p, base, R, S, end: s, igv: 1.103, nR: [28, 32, 38, 44, 50, 56, 62, 68, 74, 78], nS: [38, 44, 52, 60, 68, 76, 84, 90, 96, 100] };
})();
c = comp({
  id: 'hpc', name: 'Hochdruckverdichter', cat: 'Kerntriebwerk', ata: '72-30', color: 0x39bfb4, spool: 2, ex: [0.35, 0, 0], anchor: [1.42, 0.24, 0], lift: 124,
  text: 'Zehn Stufen verdichten die Luft auf rund das 22-Fache. Die Laufräder der Stufen 1 bis 5 sind Blisks, also Scheibe und Schaufeln aus einem Stück, die Stufen 6 bis 10 bilden eine gemeinsame Trommel aus fünf Scheiben. Das Eintrittsleitrad und die Leitschaufeln der ersten vier Stufen sind verstellbar (VSV). Stellringe und Hebel am Gehäuse drehen sie je nach Drehzahl, damit der Verdichter nicht pumpt. Aus der 4., 7. und 10. Stufe wird Zapfluft entnommen.',
  facts: [['Stufen', '10'], ['Druckverhältnis', 'ca. 22 : 1'], ['Blisks', 'Stufen 1 bis 5'], ['Verstellbar', 'Eintrittsleitrad und Stufen 1 bis 4'], ['Welle', 'N2, 100 % = 16 645 min⁻¹'], ['Höchstdrehzahl', '19 391 min⁻¹ (116,5 %)']],
  parts: ['Blisks 1 bis 5', 'Trommel 6 bis 10', 'Verstellleitschaufeln (VSV)', 'Stellringe', 'Gehäuse mit Zapfluftkammern']
});
(function () {
  const mF = c.mr(0x4fb3d1, { metal: 0.85, rough: 0.3 }), mA = c.mr(0xb89a62, { metal: 0.85, rough: 0.34 });
  const mV = c.ms(0xbcc9d1, { metal: 0.8, rough: 0.35 }), mS = c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 });
  const vane = (s, n, ch, stag, cam, variable, ph) => {
    const geo = bladeGeo({ s: variable ? 0 : s, nu: 5, nv: 3, chord: ch, stag, camber: cam, thick: 0.075, rh: x => fHubF(x + (variable ? s : 0)), rt: x => fTipF(x + (variable ? s : 0)), embed: -0.0015, gap: -0.004 });
    const im = ring(c.stat, geo, variable ? mV : mS, n, ph);
    if (variable) VSV.push({ im, s, n, ph });
  };
  vane(HPC.igv, 30, 0.03, [0.08, 0.10], 0.04, true, 0);
  for (let i = 0; i < 10; i++) {
    const pi = HPC.p[i];
    ring(c.rot, bladeGeo({ s: HPC.R[i], nu: 5, nv: i < 4 ? 4 : 3, chord: [0.5 * pi, 0.56 * pi], stag: [-0.5, -0.95], camber: [-0.08, -0.03], thick: [0.075, 0.045], rh: fHubF, rt: fTipF, gap: 0.0015, embed: 0.004 }), i < 5 ? mF : mA, HPC.nR[i]);
    vane(HPC.S[i], HPC.nS[i], 0.40 * pi, [0.45, 0.5], 0.09, i < 4, 0.5);
  }
  /* Rotor: Blisks und Trommel mit Scheiben */
  const rim = sample(fHubF, 1.118, 1.776, 34);
  const discs = HPC.R.map((s, i) => ({ s, bore: lerp(0.058, 0.074, i / 9), web: i < 5 ? 0.007 : 0.006, wb: lerp(0.026, 0.02, i / 9), hb: lerp(0.018, 0.03, i / 9) }));
  const body = revolve(discRotorPts(rim, discs, 0.007, 0.008), { seg: 72 });
  c.add(body, c.mr(0x3d9fb5, { metal: 0.85, rough: 0.36, cut: 0x3d9fb5 }));
  /* Gehäuse mit Flanschen und Zapfluftkammern (4. und 7. Stufe) */
  c.add(revolve(casePts(fTipF, 1.085, 1.78, 0.011, [[1.091, 0.02, 0.012], [1.774, 0.032, 0.012], [1.452, 0.024, 0.05], [1.636, 0.02, 0.04]], 30), {}), c.ms(0x6f8189, { metal: 0.75, rough: 0.42 }));
  /* VSV-Stellringe, Hebel und Zylinder */
  const mR = c.ms(0xd9dee2, { metal: 0.9, rough: 0.28 }), rows = [[HPC.igv, 30]].concat([0, 1, 2, 3].map(i => [HPC.S[i], HPC.nS[i]]));
  const rings = [];
  rows.forEach(r => {
    const s = r[0], rc = fTipF(s) + 0.011;
    rings.push(torusAt(rc + 0.03, 0.0065, s - 0.03, { seg: 72, rs: 6 }));
    const lv = merge([boxAt(0.036, 0.004, 0.009, s - 0.015, rc + 0.03, 0), cylAt(0.0045, 0.034, s, rc + 0.014, 0, { ax: 'r', seg: 6 })]);
    ring(c.stat, lv, mR, r[1], r[0] === HPC.igv ? 0 : 0.5);
  });
  c.add(merge(rings), mR);
  const act = [];
  [2.6, 8.6].forEach(h => { act.push(cylAt(0.017, 0.15, 1.25, 0.335, h), boxAt(0.36, 0.012, 0.014, 1.26, 0.305, h + 0.35)); });
  c.add(merge(act), c.ms(0x9aa4ad, { metal: 0.8, rough: 0.35 }));
})();

/* ====================== BRENNKAMMER ====================== */
let flame, flameMat;
c = comp({
  id: 'comb', name: 'Brennkammer', cat: 'Kerntriebwerk', ata: '72-40', color: 0xe39a45, ex: [0.95, 0, 0], anchor: [1.95, 0.345, 0], lift: 150,
  text: 'Die Ringbrennkammer arbeitet nach dem TAPS-II-Prinzip (Twin Annular Premixing Swirler): Kraftstoff und Luft werden vor der Flamme mager vorgemischt. Das senkt die Spitzentemperaturen und damit den Stickoxidausstoss. 19 Kraftstoffdüsen mit 3D-gedruckten Spitzen sitzen im Dom, zwei Zündkerzen in den Öffnungen auf 5- und 7-Uhr-Position zünden beim Start.',
  facts: [['Bauart', 'Ringbrennkammer, TAPS II'], ['Kraftstoffdüsen', '19'], ['Zündkerzen', '2 (5 und 7 Uhr)'], ['Luftdruck am Eintritt', 'ca. 40 bar beim Start'], ['Gastemperatur', 'über 1 500 °C']],
  parts: ['Diffusor', 'Aussen- und Innengehäuse', 'Dom mit 19 Drallkörpern', 'Flammrohre', 'Kraftstoffdüsen']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  const oc = curveFn([[1.78, 0.262], [1.80, 0.268], [1.84, 0.315], [1.88, 0.335], [2.02, 0.335], [2.08, 0.302]], true);
  c.add(revolve(casePts(oc, 1.78, 2.08, 0.011, [[1.786, 0.03, 0.012], [2.074, 0.024, 0.012]], 16), {}), mC);
  /* Diffusor mit Innengehäuse */
  c.add(revolve([[1.78, 0.204], [1.84, 0.214], [1.84, 0.221], [1.801, 0.2145], [1.801, 0.262], [1.789, 0.262], [1.789, 0.2125], [1.78, 0.211]], {}), mC);
  c.add(revolve([[1.78, 0.187], [1.84, 0.176], [1.87, 0.125], [2.02, 0.125], [2.07, 0.175], [2.08, 0.2], [2.08, 0.212], [2.062, 0.184], [2.014, 0.136], [1.876, 0.136], [1.846, 0.168], [1.78, 0.18]], {}), mC);
  /* Flammrohre, Dom und Hauben */
  const lo = sp([[1.872, 0.288], [1.95, 0.292], [2.02, 0.28], [2.076, 0.257]], 12), li = sp([[1.872, 0.172], [1.95, 0.170], [2.02, 0.192], [2.076, 0.224]], 12);
  c.add(revolve(lo.concat(lo.map(p => [p[0], p[1] + 0.004]).reverse()), {}), mL);
  c.add(revolve(li.concat(li.map(p => [p[0], p[1] - 0.004]).reverse()), {}), mL);
  c.add(revolve([[1.868, 0.172], [1.876, 0.172], [1.876, 0.288], [1.868, 0.288]], {}), mL);
  const co = sp([[1.872, 0.292], [1.852, 0.286], [1.836, 0.264]], 6), ci = sp([[1.872, 0.168], [1.852, 0.175], [1.836, 0.197]], 6);
  c.add(revolve(co.concat(co.map(p => [p[0] - 0.003, p[1] + 0.003]).reverse()), {}), mL);
  c.add(revolve(ci.concat(ci.map(p => [p[0] - 0.003, p[1] - 0.003]).reverse()), {}), mL);
  /* 19 Drallkörper und Kraftstoffdüsen */
  const sw = merge([revolve([[1.848, 0.024], [1.894, 0.024], [1.894, 0.031], [1.848, 0.031]], { seg: 18 }), revolve([[1.844, 0.008], [1.884, 0.008], [1.884, 0.013], [1.844, 0.013]], { seg: 12 })]);
  sw.translate(0, 0.23, 0);
  ring(c.stat, sw, c.ms(0xb9bfc4, { metal: 0.85, rough: 0.35 }), 19);
  const nz = merge([cylAt(0.008, 0.125, 1.838, 0.2925, 0, { ax: 'r', seg: 8 }), cylAt(0.022, 0.016, 1.838, 0.352, 0, { ax: 'r', seg: 10 }), cylAt(0.0085, 0.03, 1.85, 0.23, 0, { seg: 8 })]);
  ring(c.stat, nz, mN, 19);
  /* Flamme */
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  flame = new T.Mesh(revolve(sp([[1.895, 0.185], [1.97, 0.186], [2.066, 0.229], [2.066, 0.252], [1.97, 0.276], [1.895, 0.275]], 18), { seg: 72 }), flameMat);
  flame.userData.nopick = true; c.stat.add(flame);
})();

/* ====================== HOCHDRUCKTURBINE ====================== */
c = comp({
  id: 'hpt', name: 'Hochdruckturbine', cat: 'Kerntriebwerk', ata: '72-50', color: 0xe8563f, spool: 2, ex: [1.45, 0, 0], anchor: [2.16, 0.30, 0], lift: 104,
  text: 'Zwei Stufen entziehen dem heissen Gas die Leistung für den Hochdruckverdichter und den Hilfsgeräteträger. Die Schaufeln sind von innen luftgekühlt. Die Mantelringe über der ersten Laufradstufe bestehen aus keramischem Faserverbund (CMC), der leichter ist und weniger Kühlluft braucht als Metall. Ein von aussen mit Fan-Luft gekühltes Gehäuse hält den Spalt an den Schaufelspitzen klein (HPTACC).',
  facts: [['Stufen', '2'], ['Welle', 'N2'], ['Schaufelkühlung', 'intern, Luft aus der 10. HPC-Stufe'], ['Mantelring Stufe 1', 'CMC'], ['Spaltregelung', 'HPTACC mit Fan-Luft']],
  parts: ['Leitrad 1', 'Laufrad 1', 'Leitrad 2', 'Laufrad 2', 'Scheiben', 'CMC-Mantelringe']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  const ngv = (s, n, ph) => ring(c.stat, bladeGeo({ s, nu: 6, nv: 3, chord: 0.036, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, n, ph);
  const rot = (s, n) => ring(c.rot, bladeGeo({ s, nu: 6, nv: 3, chord: 0.03, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0015, embed: 0.01 }), mB, n);
  ngv(2.098, 38, 0); rot(2.138, 62); ngv(2.178, 46, 0.5); rot(2.216, 66);
  c.add(revolve(discRotorPts([[2.112, 0.216], [2.243, 0.214]], [{ s: 2.138, bore: 0.078, web: 0.014, wb: 0.046, hb: 0.045 }, { s: 2.216, bore: 0.08, web: 0.013, wb: 0.042, hb: 0.045 }], 0.011, 0.012), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  c.add(revolve([[2.119, fTipT(2.119) + 0.0005], [2.157, fTipT(2.157) + 0.0005], [2.157, fTipT(2.157) + 0.009], [2.119, fTipT(2.119) + 0.009]], {}), c.ms(0xebe4d2, { metal: 0.05, rough: 0.75 }));
  c.add(revolve([[2.198, fTipT(2.198) + 0.0005], [2.234, fTipT(2.234) + 0.0005], [2.234, fTipT(2.234) + 0.009], [2.198, fTipT(2.198) + 0.009]], {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.009, 2.08, 2.24, 0.012, [[2.086, 0.026, 0.012], [2.234, 0.024, 0.012]], 8), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== TURBINENZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'tcf', name: 'Turbinenzwischengehäuse', cat: 'Kerntriebwerk', ata: '72-55', color: 0xa9917c, ex: [1.9, 0, 0], anchor: [2.38, 0.36, 0], lift: 72,
  text: 'Der Übergangskanal (Turbine Center Frame) führt das Gas vom kleinen Durchmesser der Hochdruckturbine steil nach aussen zur Niederdruckturbine. Verkleidete Streben tragen im Inneren die hintere Lagerkammer mit dem Rollenlager Nr. 4 der Hochdruckwelle. Am Austritt messen acht Fühler die Abgastemperatur (EGT, Station 48). Gekühlt wird der Rahmen mit Luft aus der 4. Verdichterstufe.',
  facts: [['Englisch', 'Turbine Center Frame (TCF)'], ['Trägt', 'Lager Nr. 4 (Lagerkammer B)'], ['EGT-Fühler', '8, am Eintritt der Niederdruckturbine'], ['Kühlluft', '4. HPC-Stufe']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 2.24, 2.50, 0.012, [[2.246, 0.024, 0.012], [2.494, 0.022, 0.012]], 14), {}), m);
c.add(revolve(shellPts(fHubT, 2.24, 2.50, -0.01, 14), {}), m);
ring(c.stat, bladeGeo({ s: 2.375, nu: 6, nv: 4, chord: 0.175, stag: -0.06, camber: 0.02, thick: 0.2, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 10, 0.5);

/* ====================== NIEDERDRUCKTURBINE ====================== */
const LPT = (function () {
  const p = [], base = [], V = [], B = []; let s = 2.50;
  for (let i = 0; i < 7; i++) { const pi = 0.0625 * Math.pow(1.06, i); p.push(pi); base.push(s); V.push(s + 0.27 * pi); B.push(s + 0.74 * pi); s += pi; }
  return { p, base, V, B, end: s };
})();
c = comp({
  id: 'lpt', name: 'Niederdruckturbine', cat: 'Niederdruckturbine', ata: '72-56', color: 0xdc9c3a, spool: 1, ex: [2.45, 0, 0], anchor: [2.80, 0.52, 0], lift: 44,
  text: 'Sieben Stufen treiben über die Niederdruckwelle Fan und Booster an. Weil der grosse Fan langsam dreht, braucht die Turbine viele Stufen und einen grossen Durchmesser. Die Schaufeln tragen Deckbänder, die an den Spitzen ineinandergreifen und gegen Wabendichtungen im Gehäuse laufen. Das Gehäuse wird von aussen mit Fan-Luft gekühlt, um die Spalte klein zu halten (LPTACC).',
  facts: [['Stufen', '7'], ['Welle', 'N1'], ['Höchstdrehzahl', '3 894 min⁻¹ (101 %)'], ['Schaufeln', 'mit Deckband'], ['Spaltregelung', 'LPTACC mit Fan-Luft']],
  parts: ['7 Leiträder', '7 Laufräder', 'Scheiben und Wellenkonus', 'Gehäuse']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  for (let i = 0; i < 7; i++) {
    const pi = LPT.p[i];
    ring(c.stat, bladeGeo({ s: LPT.V[i], nu: 5, nv: 3, chord: 0.46 * pi, stag: 0.6, camber: -0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 66 + i * 4, 0.5);
    ring(c.rot, bladeGeo({ s: LPT.B[i], nu: 5, nv: 3, chord: 0.40 * pi, stag: -0.55, camber: 0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.006, embed: 0.01 }), mB, 102 + i * 4);
    sh.push(revolve(shellPts(s => fTipT(s) - 0.0015, LPT.B[i] - 0.19 * pi, LPT.B[i] + 0.19 * pi, -0.007, 2), { seg: 72 }));
  }
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.011, rim = sample(rimF, 2.532, 3.022, 24);
  const discs = LPT.B.map((s, i) => ({ s, bore: rimF(s) - lerp(0.105, 0.135, i / 6), web: 0.006, wb: 0.018, hb: 0.022 }));
  c.add(revolve(discRotorPts(rim, discs, 0.006, 0.01), { seg: 72 }), mD);
  c.add(revolve([[2.748, 0.314], [2.764, 0.314], [3.0, 0.072], [3.03, 0.072], [3.03, 0.045], [2.985, 0.045]], { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.0045, 2.50, 3.03, 0.009, [[2.506, 0.022, 0.012], [3.024, 0.024, 0.012]], 20), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== HINTERES TURBINENGEHÄUSE ====================== */
c = comp({
  id: 'trf', name: 'Hinteres Turbinengehäuse', cat: 'Niederdruckturbine', ata: '72-56', color: 0x8f867a, ex: [3.0, 0, 0], anchor: [3.12, 0.57, 0], lift: 78,
  text: 'Die Streben des Turbine Rear Frame richten den Abgasstrom gerade und tragen die hintere Lagerkammer mit dem Rollenlager Nr. 5 der Niederdruckwelle. Oben auf 12-Uhr-Position greift die hintere Triebwerksaufhängung an. Der hintere Flansch ist das Ende der offiziellen Triebwerkslänge von 3,328 m.',
  facts: [['Englisch', 'Turbine Rear Frame (TRF)'], ['Trägt', 'Lager Nr. 5 (Lagerkammer C)'], ['Aufhängung', 'hinten, 12 Uhr']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 3.03, 3.20, 0.014, [[3.036, 0.022, 0.012], [3.194, 0.022, 0.012]], 8), {}), m);
c.add(revolve(shellPts(fHubT, 3.03, 3.20, -0.012, 8), {}), m);
ring(c.stat, bladeGeo({ s: 3.115, nu: 6, nv: 4, chord: 0.125, stag: 0.14, camber: 0.03, thick: 0.11, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 14, 0.5);

/* ====================== ABGAS ====================== */
c = comp({
  id: 'nozzle', name: 'Kerndüse und Abgaskonus', cat: 'Niederdruckturbine', ata: '78-11', color: 0x7e7872, ex: [3.6, 0, 0], anchor: [3.55, 0.31, 0], lift: 40,
  text: 'Die Kerndüse beschleunigt das heisse Abgas ein letztes Mal, der Konus in der Mitte formt den Ringquerschnitt. Durch das Entlüftungsrohr in seiner Spitze (Center Vent Tube) entweicht die Luft aus den Lagerkammern. Der Kernstrahl liefert nur noch einen kleinen Teil des Gesamtschubs.',
  facts: [['Englisch', 'Exhaust Nozzle, Exhaust Plug'], ['Im Konus', 'Center Vent Tube'], ['Werkstoff', 'hitzefeste Titan- und Nickellegierungen']],
  parts: ['Kerndüse', 'Abgaskonus', 'Center Vent Tube']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.5 });
c.add(revolve(sample(fNozI, 3.20, 3.62, 10).concat(sample(fByI, 3.20, 3.62, 10).reverse()), {}), m);
(function () {
  const o = sample(fPlug, 3.20, 4.08, 22), i = o.map(p => [p[0] - 0.002, Math.max(0.014, p[1] - 0.007)]).reverse();
  c.add(revolve(o.concat(i), { seg: 72 }), m);
  c.add(revolve([[4.0, 0.014], [4.14, 0.014], [4.14, 0.022], [4.0, 0.022]], { seg: 24 }), c.ms(0x9aa0a5, { metal: 0.8, rough: 0.4 }));
})();
/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'n1', name: 'Niederdruckwelle (N1)', cat: 'Wellen und Lager', ata: '72-00', color: 0x4c8fd9, spool: 1, ex: [0, 0, 0], anchor: [1.52, 0.045, 0], lift: 20,
  text: 'Die lange, dünne Welle läuft durch das ganze Triebwerk und verbindet die Niederdruckturbine mit Fan und Booster. Vorn steckt sie mit einer Verzahnung in der Fan-Welle. Sie dreht innerhalb der hohlen Hochdruckwelle, ohne sie zu berühren. Gelagert ist der Niederdruckläufer im Rollenlager Nr. 1, im Kugellager Nr. 2 und im Rollenlager Nr. 5.',
  facts: [['Verbindet', 'Niederdruckturbine mit Fan und Booster'], ['Lager', 'Nr. 1 (Rolle), Nr. 2 (Kugel), Nr. 5 (Rolle)'], ['100 % N1', '3 856 min⁻¹'], ['Höchstdrehzahl', '3 894 min⁻¹ (101 %)']],
  parts: ['Fan-Welle', 'Niederdruckwelle']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.23, 0.118], [0.34, 0.118], [0.40, 0.102], [0.47, 0.102], [0.62, 0.086], [0.75, 0.076], [0.83, 0.076], [0.90, 0.064], [1.0, 0.060], [1.0, 0.049], [0.90, 0.053], [0.83, 0.064], [0.75, 0.064], [0.62, 0.074], [0.47, 0.090], [0.40, 0.090], [0.34, 0.105], [0.23, 0.105]], { seg: 48 }), m);
c.add(revolve([[0.86, 0.045], [3.035, 0.045], [3.045, 0.054], [3.13, 0.054], [3.14, 0.045], [3.14, 0.033], [0.86, 0.033]], { seg: 40 }), c.mr(0x3f7fc6, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'n2', name: 'Hochdruckwelle (N2)', cat: 'Wellen und Lager', ata: '72-00', color: 0xe27b3b, spool: 2, ex: [0.9, 0, 0], anchor: [1.95, 0.108, 0], lift: 46,
  text: 'Die kurze, steife Hohlwelle verbindet die Hochdruckturbine mit dem Hochdruckverdichter. Zusammen mit der Brennkammer bilden sie das Kerntriebwerk, den Gasgenerator. Vorn sitzt das Kegelrad des Inlet Gearbox, das über die Radialwelle den Hilfsgeräteträger antreibt und beim Anlassen in umgekehrter Richtung den Läufer hochdreht. Gelagert ist der Hochdruckläufer vorn im Kugel- und im Rollenlager Nr. 3 und hinten im Rollenlager Nr. 4.',
  facts: [['Verbindet', 'Hochdruckturbine mit Hochdruckverdichter'], ['Lager', 'Nr. 3 (Kugel und Rolle), Nr. 4 (Rolle)'], ['100 % N2', '16 645 min⁻¹'], ['Höchstdrehzahl', '19 391 min⁻¹ (116,5 %)']],
  parts: ['Vordere Welle', 'Dichtungstrommel (CDP)', 'Hintere Welle']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.985, 0.064], [0.985, 0.080], [1.075, 0.080], [1.118, 0.102], [1.118, 0.090], [1.08, 0.068], [1.0, 0.064]], { seg: 48 }), m);
c.add(revolve([[1.776, 0.176], [1.80, 0.176], [1.86, 0.112], [2.05, 0.112], [2.131, 0.172], [2.131, 0.156], [2.055, 0.10], [1.855, 0.10], [1.795, 0.164], [1.776, 0.164]], { seg: 48 }), m);
c.add(revolve([[2.2225, 0.14], [2.235, 0.14], [2.30, 0.074], [2.385, 0.074], [2.385, 0.060], [2.292, 0.060], [2.2225, 0.126]], { seg: 48 }), m);

c = comp({
  id: 'brg', name: 'Hauptlager und Lagerkammern', cat: 'Wellen und Lager', ata: '72-00 / 79', color: 0xf3c44f, ex: [0, 0, 0], anchor: [0.435, 0.14, 0], lift: 34,
  text: 'Sechs Wälzlager tragen die beiden Läufer. Kugellager nehmen den Axialschub auf, Rollenlager lassen die Wärmedehnung der Wellen zu. Die Lager sitzen in drei abgedichteten Kammern: Kammer A vorn im Fan-Rahmen, Kammer B im Turbinenzwischengehäuse und Kammer C im hinteren Turbinengehäuse. Öl schmiert und kühlt sie, Sperrluft hält es in den Kammern.',
  facts: [['Nr. 1', 'Rollenlager, Fan-Welle (Kammer A)'], ['Nr. 2', 'Kugellager, Fan-Welle (Kammer A)'], ['Nr. 3', 'Kugel- und Rollenlager, HP vorn (Kammer A)'], ['Nr. 4', 'Rollenlager, HP hinten (Kammer B)'], ['Nr. 5', 'Rollenlager, LP hinten (Kammer C)'], ['Schwingungsaufnehmer', 'am Lager Nr. 1 und am TCF']]
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2);
  bearing(c, g1, 0.435, 0.121, 'R', 0.011, mIn, mOut, mB);
  bearing(c, g1, 0.79, 0.0955, 'B', 0.011, mIn, mOut, mB);
  bearing(c, g2, 0.998, 0.099, 'B', 0.0105, mIn, mOut, mB);
  bearing(c, g2, 1.035, 0.099, 'R', 0.0105, mIn, mOut, mB);
  bearing(c, g2, 2.345, 0.093, 'R', 0.0105, mIn, mOut, mB);
  bearing(c, g1, 3.09, 0.0735, 'R', 0.011, mIn, mOut, mB);
  const mS = c.ms(0x8b959d, { metal: 0.7, rough: 0.45 });
  const parts = [
    [[0.417, 0.14], [0.455, 0.14], [0.72, 0.345], [0.72, 0.358], [0.708, 0.358], [0.45, 0.152], [0.417, 0.152]],
    [[0.775, 0.115], [0.805, 0.115], [0.805, 0.127], [0.82, 0.33], [0.808, 0.333], [0.793, 0.127], [0.775, 0.127]],
    [[0.983, 0.118], [1.052, 0.118], [1.052, 0.127], [0.983, 0.127]],
    [[1.008, 0.127], [1.02, 0.127], [1.014, 0.162], [1.002, 0.165]],
    [[2.327, 0.112], [2.363, 0.112], [2.363, 0.124], [2.352, 0.124], [2.36, 0.268], [2.348, 0.268], [2.34, 0.124], [2.327, 0.124]],
    [[3.07, 0.0925], [3.11, 0.0925], [3.11, 0.105], [3.098, 0.105], [3.12, 0.445], [3.108, 0.445], [3.086, 0.105], [3.07, 0.105]]
  ];
  c.add(merge(parts.map(p => revolve(p, { seg: 64 }))), mS);
})();
/* ====================== GONDEL ====================== */
c = comp({
  id: 'inlet', name: 'Lufteinlauf', cat: 'Gondel', ata: '71-60', color: 0xcdd4da, ex: [-3.1, 0, 0], anchor: [-0.5, 1.235, 0], lift: 34,
  text: 'Der Einlauf führt die Luft gleichmässig und verlustarm zum Fan. Die Einlauflippe besteht aus Aluminium. Im Flug strömt heisse Zapfluft durch eine Leitung auf 4-Uhr-Position in den Ringkanal hinter der Lippe und hält sie eisfrei, verbraucht tritt die Luft durch ein Gitter wieder aus. Die Innenwand trägt schallschluckende Wabenpaneele. Auf 1-Uhr-Position misst der T12-Fühler die Eintrittstemperatur.',
  facts: [['Englisch', 'Air Intake Cowl'], ['Lippe', 'Aluminium, mit Zapfluft enteist'], ['Enteisung', 'Zapfluft, 2 Regelventile (PRSOV)'], ['Innenwand', 'Schallpaneele'], ['Befestigung', '36 Bolzen am Fan-Gehäuse']],
  parts: ['Einlauflippe', 'Enteisungs-Ringkanal', 'Schallpaneele', 'Aussenhaut']
});
(function () {
  const sL = -0.72;
  /* Lippe mit Ringkanal */
  const a = sample(fByO, -0.853, sL, 12).reverse(), b = sample(fNaO, -0.853, sL, 12).slice(1);
  const ci = sample(s => fByO(s) + 0.012, -0.84, sL - 0.008, 8).reverse(), co = sample(s => fNaO(s) - 0.010, -0.84, sL - 0.008, 8);
  c.add(merge([revolve(a.concat(b), { crease: 50 }), revolve(ci.concat(co), { inv: true, crease: 50 })]), c.ms(0xcfd6dc, { metal: 0.95, rough: 0.22 }));
  /* Fass mit Hohlraum */
  const ib = sample(fByO, sL, -0.13, 12), ob = sample(fNaO, sL, -0.13, 12).reverse();
  const hi = sample(s => fByO(s) + 0.03, sL + 0.008, -0.142, 10), ho = sample(s => fNaO(s) - 0.01, sL + 0.008, -0.142, 10).reverse();
  c.add(merge([revolve(ib.concat(ob), {}), revolve(hi.concat(ho), { inv: true })]), c.ms(c.color, { metal: 0.15, rough: 0.42 }));
  c.add(revolve(shellPts(s => fByO(s) - 0.0015, -0.70, -0.15, 0.004, 10), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 }));
})();

c = comp({
  id: 'fancowl', name: 'Fan-Verkleidung', cat: 'Gondel', ata: '71-13', color: 0xc8cfd6, ex: [-1.1, 2.6, 0], anchor: [0.45, 1.30, 0], lift: 56,
  text: 'Zwei Verkleidungsklappen umschliessen das Fan-Gehäuse. Sie sind oben am Pylon angeschlagen, unten mit drei Verschlüssen verriegelt und lassen sich für die Wartung hochklappen. Darunter liegen Hilfsgeräteträger, Regelrechner und Öltank. Aussen sitzen kleine Leitflächen (Strakes), die bei grossen Anstellwinkeln einen Wirbel über den Flügel lenken.',
  facts: [['Englisch', 'Fan Cowl Doors'], ['Verschlüsse', '3 an der Unterseite'], ['Leitflächen (Strakes)', 'aussen an den Klappen'], ['Zugang', 'Anbaugeräte, EEC, Öltank, Anlasser']]
});
m = c.ms(c.color, { metal: 0.15, rough: 0.42 });
c.add(revolve(shellPts(fNaO, -0.128, 1.048, -0.02, 18), {}), m);
(function () {
  const fin = [[0.10, 1.288], [0.80, 1.288], [0.80, 1.33], [0.62, 1.385], [0.30, 1.36]];
  c.add(merge([revolve(fin, { a0: 1.6 * H2R - 0.004, a1: 1.6 * H2R + 0.004, seg: 1 }), revolve(fin, { a0: 10.4 * H2R - 0.004, a1: 10.4 * H2R + 0.004, seg: 1 })]), m);
})();

/* hohle Trennwand im Nebenstromkanal (Bifurkation): Halbbreite hw, radiale Länge len ab Radius r0, Uhrposition */
function bifurcation(hw, len, r0, hour, nose) {
  const shp = new T.Shape(), hole = new T.Path(), n = nose || 1.6, k = 1.07 + (n - 1.07) * 0.45;
  shp.moveTo(1.07, 0); shp.bezierCurveTo(1.07, hw * 1.3, k, hw, n, hw); shp.lineTo(2.2, hw * 0.8); shp.lineTo(2.42, 0); shp.lineTo(2.2, -hw * 0.8); shp.lineTo(n, -hw); shp.bezierCurveTo(k, -hw, 1.07, -hw * 1.3, 1.07, 0);
  const w = hw - 0.008;
  hole.moveTo(1.082, 0); hole.bezierCurveTo(1.082, -w * 1.3, k, -w, n, -w); hole.lineTo(2.19, -w * 0.8); hole.lineTo(2.385, 0); hole.lineTo(2.19, w * 0.8); hole.lineTo(n, w); hole.bezierCurveTo(k, w, 1.082, w * 1.3, 1.082, 0);
  shp.holes.push(hole);
  const g = new T.ExtrudeGeometry(shp, { depth: len, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(-PI / 2); g.translate(0, r0, 0); g.rotateX(-hour * H2R);
  return g;
}
/* ---------- Schubumkehrer ---------- */
const TR = { doors: [], links: [], rods: [], sleeve: null, D: 0.56, sH: 1.16, a: 0.30, len: 0.36, F: [1.579, 0], L: 0, rH: 0 };
c = comp({
  id: 'reverser', name: 'Schubumkehrer', cat: 'Gondel', ata: '78-30', color: 0xc2cad2, ex: [1.2, 2.6, 0], anchor: [1.75, 1.21, 0], lift: 34,
  text: 'Die hintere Gondel besteht aus zwei aufklappbaren Hälften (C-Ducts). Sie bilden die Aussenwand des Nebenstromkanals und die Nebenstromdüse. Bei der Landung fahren zwei Schiebehülsen nach hinten und geben die Kaskadengitter frei. Dabei ziehen Lenker zehn Sperrklappen in den Kanal, die den kalten Fan-Strahl nach aussen und vorn umlenken. Umgelenkt wird nur der Nebenstrom, der Kernstrahl bleibt unverändert.',
  facts: [['Bauart', 'Kaskaden-Schubumkehrer, 2 Schiebehülsen'], ['Sperrklappen', '10 (5 je Hälfte)'], ['Kaskaden', '20 (10 je Hälfte)'], ['Stellzylinder', '4, hydraulisch'], ['Hydraulik', 'grün (Triebwerk 1), gelb (Triebwerk 2)'], ['Verriegelung', 'u. a. elektrische Drittverriegelung']],
  parts: ['Schiebehülsen', 'Kaskadengitter', 'Sperrklappen', 'Lenker', 'Stellzylinder', 'Untere Trennwand']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.15, rough: 0.42 }), mK = c.ms(0x9aa6b1, { metal: 0.7, rough: 0.4 }), mD = c.ms(0x7f8b95, { metal: 0.4, rough: 0.55 });
  const mRod = c.ms(0xd7dde2, { metal: 0.9, rough: 0.25 });
  /* fester Vorderrahmen (Torque Box) */
  c.add(revolve([[1.05, 1.0], [1.118, 1.0], [1.118, 1.018], [1.072, 1.018], [1.072, 1.272], [1.118, 1.272], [1.118, fNaO(1.118)], [1.05, fNaO(1.05)]], {}), mK);
  /* Kaskadengitter */
  const cas = [];
  for (let i = 0; i < 14; i++) { const s = 1.15 + i * 0.04; cas.push(revolve([[s, 1.085], [s + 0.005, 1.085], [s - 0.012, 1.125], [s - 0.017, 1.125]], { seg: 72 })); }
  cas.push(revolve([[1.69, 1.08], [1.706, 1.08], [1.706, 1.13], [1.69, 1.13]], { seg: 72 }));
  c.add(merge(cas), mK);
  ring(c.stat, boxAt(0.575, 0.044, 0.012, 1.412, 1.105, 0), mK, 20, 0.5);
  /* Schiebehülse */
  const sl = new T.Group(); c.stat.add(sl); TR.sleeve = sl;
  const O = sample(fNaO, 1.125, 2.45, 24), I = sample(fByO, 1.14, 2.45, 18).reverse();
  const c1 = sample(s => fByO(s) + 0.012, 1.14, 1.80, 10), c2 = sample(s => fNaO(s) - 0.014, 1.125, 1.80, 12).reverse();
  const q1 = sample(s => fByO(s) + 0.012, 1.83, 2.38, 10), q2 = sample(s => fNaO(s) - 0.012, 1.83, 2.38, 10).reverse();
  sl.add(new T.Mesh(merge([revolve(O.concat(I, c1, c2), {}), revolve(q1.concat(q2), { inv: true })]), mS));
  sl.add(new T.Mesh(revolve(shellPts(s => fByO(s) - 0.0015, 1.56, 2.40, 0.004, 10), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 })));
  /* Sperrklappen mit Lenkern */
  TR.rH = fByO(TR.sH) - 0.006;
  const A0 = [TR.sH + TR.a, TR.rH]; TR.F[1] = fByI(TR.F[0]); TR.L = Math.hypot(A0[0] - TR.F[0], A0[1] - TR.F[1]);
  const dp = sample(s => fByO(s) - 0.001, TR.sH, TR.sH + TR.len, 6).concat(sample(s => fByO(s) - 0.011, TR.sH, TR.sH + TR.len, 6).reverse());
  const dg = revolve(dp, { a0: -15.5 * PI / 180, a1: 15.5 * PI / 180, seg: 8 }); dg.translate(-TR.sH, -TR.rH, 0);
  const lg = new T.CylinderGeometry(0.008, 0.008, 1, 8); lg.translate(0, 0.5, 0);
  for (let i = 0; i < 10; i++) {
    const th = (18 + 36 * i) * PI / 180, grp = new T.Group(); grp.rotation.x = -th; c.stat.add(grp);
    const piv = new T.Group(); piv.position.set(TR.sH, TR.rH, 0); grp.add(piv); piv.add(new T.Mesh(dg, mD));
    const lk = new T.Mesh(lg, mRod); grp.add(lk);
    TR.doors.push(piv); TR.links.push(lk);
  }
  /* Stellzylinder: Gehäuse fest, Kolbenstange fährt mit der Hülse */
  const body = [], rg = new T.CylinderGeometry(0.011, 0.011, 1, 8); rg.rotateZ(-PI / 2); rg.translate(0.5, 0, 0);
  [1, 5, 7, 11].forEach(h => {
    body.push(cylAt(0.022, 0.36, 1.26, 1.19, h));
    const rod = new T.Mesh(rg, mRod), gq = new T.Group(); gq.rotation.x = -h * H2R; rod.position.set(1.44, 1.19, 0); gq.add(rod); c.stat.add(gq); TR.rods.push(rod);
  });
  c.add(merge(body), mK);
  /* untere Trennwand (Bifurkation) */
  c.add(merge([bifurcation(0.055, 0.40, 0.61, 6)]), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
})();
/* Stellung des Schubumkehrers: k = 0 (verstaut) .. 1 (ausgefahren) */
function setReverser(k) {
  const d = TR.D * k; TR.sleeve.position.x = d;
  /* Klappenwinkel aus der Lenkerlänge (Bisektion) */
  let lo = 0, hi = 1.1;
  const err = ph => Math.hypot(TR.sH + d + TR.a * Math.cos(ph) - TR.F[0], TR.rH - TR.a * Math.sin(ph) - TR.F[1]) - TR.L;
  if (d < 1e-4) hi = 0; else for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (err(mid) > 0) lo = mid; else hi = mid; }
  const ph = hi, ax = TR.sH + d + TR.a * Math.cos(ph), ay = TR.rH - TR.a * Math.sin(ph);
  TR.doors.forEach(p => { p.position.x = TR.sH + d; p.rotation.z = -ph; });
  TR.links.forEach(l => { l.position.set(TR.F[0], TR.F[1], 0); l.scale.y = Math.hypot(ax - TR.F[0], ay - TR.F[1]); l.rotation.z = Math.atan2(ay - TR.F[1], ax - TR.F[0]) - PI / 2; });
  TR.rods.forEach(r => { r.scale.x = 0.04 + d; });
}

c = comp({
  id: 'corecowl', name: 'Kernverkleidung', cat: 'Gondel', ata: '78-30 / 71-13', color: 0xb6c0c9, ex: [0.9, -2.3, 0], anchor: [2.62, 0.69, 0], lift: 84,
  text: 'Die Kernverkleidung umhüllt das Kerntriebwerk und bildet die Innenwand des Nebenstromkanals. Sie gehört zu den beiden aufklappbaren Hälften der hinteren Gondel. Der Raum zwischen ihr und den Gehäusen ist die Kernzone, in der Leitungen, Ventile und Zündanlage liegen. Unten führt die Trennwand auf 6-Uhr-Position Leitungen vom Fan-Gehäuse zum Kern.',
  facts: [['Englisch', 'Inner Fixed Structure (IFS)'], ['Luftanteil aussen', 'rund 11 von 12 Teilen'], ['Belüftung', 'Kernzone mit Fan-Luft gespült']]
});
c.add(revolve(shellPts(fByI, 1.05, 3.215, -0.012, 44), {}), c.ms(c.color, { metal: 0.3, rough: 0.45 }));

setReverser(0);
/* ====================== FLANSCHVERSCHRAUBUNGEN UND KLEINTEILE ====================== */
(function () {
  const B = (id, s, r, n, o) => bolts(byId[id], s, r, n, o);
  B('fancase', -0.124, fByO(-0.124) + 0.028 + 0.016, 36, { size: 0.0065, len: 0.036 });      // 36 Bolzen zum Einlauf
  B('fancase', 0.740, fByO(0.74) + 0.028 + 0.016, 72, { size: 0.005, len: 0.04 });
  B('ogv', 1.044, fByO(1.044) + 0.03 + 0.0165, 72, { size: 0.005, len: 0.026 });
  B('hpc', 1.091, fTipF(1.091) + 0.011 + 0.011, 40, { size: 0.0034, len: 0.024 });
  B('hpc', 1.774, fTipF(1.774) + 0.011 + 0.0176, 48, { size: 0.0034, len: 0.024 });
  B('comb', 1.786, 0.291, 48, { size: 0.0036, len: 0.024 });
  B('comb', 2.074, 0.3295, 48, { size: 0.0036, len: 0.024 });
  B('hpt', 2.086, 0.290, 48, { size: 0.0034, len: 0.024 });
  B('tcf', 2.240, 0.297, 48, { size: 0.0036, len: 0.036 });
  B('lpt', 2.500, 0.446, 64, { size: 0.0038, len: 0.036 });
  B('trf', 3.030, 0.600, 80, { size: 0.004, len: 0.036 });
  B('trf', 3.194, 0.5818, 72, { size: 0.004, len: 0.026 });
  /* Verschlüsse der Fan-Verkleidung an der Unterseite */
  const fc = byId.fancowl;
  fc.add(merge([0.06, 0.46, 0.86].map(s => boxAt(0.085, 0.012, 0.05, s, fNaO(s) + 0.001, 6))), fc.ms(0x6f7a84, { metal: 0.6, rough: 0.4 }));
})();
/* ====================== ANBAUGERÄTE UND SYSTEME ====================== */
const H_AGB = 7.8;   // Uhrposition der Hilfsgeräte-Antriebsgruppe ("8 Uhr")
/* Versorgungsstreben im Fan-Rahmen (6 Uhr und Radialwelle), dicke Strebe für die Radialwelle im Fan Hub */
(function () {
  const o = byId.ogv, h = byId.fanhub;
  ringAt(o.stat, bladeGeo({ s: 0.89, nu: 8, nv: 6, chord: 0.26, stag: 0, camber: 0, thick: 0.34, rh: fByI, rt: fByO, embed: 0.006, gap: -0.006, sweep: v => 0.03 * v }), o.mats[0], [6, H_AGB]);
  ringAt(h.stat, bladeGeo({ s: 0.93, nu: 8, nv: 5, chord: 0.2, stag: 0, camber: 0, thick: 0.32, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), h.mats[0], [H_AGB]);
})();

c = comp({
  id: 'agb', name: 'Hilfsgeräteträger mit Antrieb', cat: 'Anbaugeräte und Systeme', ata: '72-60', color: 0x7f8b97, ex: [-0.5, -1.0, 1.4], anchor: [0.62, 1.2, 8], lift: 30, label: false,
  text: 'Vorn an der Hochdruckwelle sitzt ein Kegelradgetriebe (Inlet Gearbox). Von dort führt die Radialwelle durch eine Strebe des Fan-Rahmens nach aussen zum Umlenkgetriebe (Transfer Gearbox) und weiter in den Hilfsgeräteträger (Accessory Gearbox) auf 8-Uhr-Position. Dort werden Generator, Hydraulikpumpe, Kraftstoffpumpe, Schmierstoffeinheit und der Wechselstromgenerator der Regelrechner angetrieben. Beim Anlassen läuft der Kraftfluss umgekehrt: Der Luftstarter dreht über dieselbe Wellenkette den Hochdruckläufer hoch.',
  facts: [['Lage', 'Fan-Rahmen, 8 Uhr (linke Seite)'], ['Vorderseite', 'Luftstarter, Generator (IDG), Hydraulikpumpe, Handkurbelanschluss'], ['Rückseite', 'Kraftstoffpumpe, Schmierstoffeinheit, PMA'], ['N2-Geber', 'am Verbindungsrohr TGB zu AGB'], ['Antrieb', 'Hochdruckwelle (N2)']],
  parts: ['Inlet Gearbox (IGB)', 'Radialwelle (RDS)', 'Transfer Gearbox (TGB)', 'Accessory Gearbox (AGB)', 'Generator (IDG)', 'Hydraulikpumpe', 'PMA']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 });
  c.add(revolve([[0.71, 1.07], [0.83, 1.07], [0.84, 1.08], [0.84, 1.19], [0.83, 1.2], [0.71, 1.2], [0.70, 1.19], [0.70, 1.08]], { a0: 6.85 * H2R, a1: 9.1 * H2R, seg: 14 }), mG);
  c.add(merge([boxAt(0.14, 0.14, 0.16, 0.93, 1.108, H_AGB), cylAt(0.032, 0.06, 0.865, 1.135, H_AGB), cylAt(0.045, 0.02, 0.93, 1.032, H_AGB, { ax: 'r' })]), mG);
  c.add(pipeGeo([P3(0.972, 0.125, H_AGB), P3(0.93, 1.045, H_AGB)], 0.012, { seg: 2 }), mSh);
  c.add(cylAt(0.02, 0.03, 0.972, 0.118, H_AGB, { ax: 'r', r2: 0.012, seg: 12 }), mSh);
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[0.955, 0.082], [0.985, 0.082], [0.985, 0.098], [0.955, 0.107]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  /* Generator (IDG), Hydraulikpumpe, PMA und Handkurbelanschluss */
  c.add(latheAt([[-0.25, 0.035], [-0.245, 0.07], [-0.225, 0.088], [-0.09, 0.088], [-0.085, 0.094], [-0.07, 0.094], [-0.065, 0.08], [-0.03, 0.08], [-0.026, 0.098], [-0.008, 0.098], [-0.004, 0.07], [0, 0.07]], 0.70, 1.15, 8.0), c.ms(0x5d7fa8, { metal: 0.6, rough: 0.4 }));
  c.add(latheAt([[-0.19, 0.02], [-0.185, 0.036], [-0.16, 0.04], [-0.13, 0.04], [-0.125, 0.052], [-0.03, 0.052], [-0.026, 0.066], [-0.008, 0.066], [-0.004, 0.045], [0, 0.045]], 0.70, 1.14, 8.9), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(merge([latheAt([[0, 0.03], [0.004, 0.048], [0.016, 0.048], [0.02, 0.04], [0.06, 0.04], [0.066, 0.03], [0.07, 0.012]], 0.84, 1.135, 9.0),
  latheAt([[-0.03, 0.012], [-0.028, 0.02], [0, 0.02]], 0.70, 1.135, 7.5, { seg: 12 })]), c.ms(0x6f7c88, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'start', name: 'Anlasssystem', cat: 'Anbaugeräte und Systeme', ata: '80', color: 0xf08a3c, ex: [-0.5, -1.0, 1.4], anchor: [0.59, 1.2, 7], lift: 30, label: false,
  text: 'Druckluft aus dem Hilfstriebwerk, vom anderen Triebwerk oder von einem Bodengerät strömt durch die Leitung an der linken Seite zum Starterventil und weiter in den Luftstarter. Dessen Turbine dreht über Hilfsgeräteträger und Radialwelle den Hochdruckläufer hoch. Im automatischen Start zündet die Regelung bei 15 % N2 und gibt bei 20 % N2 Kraftstoff frei. Bei 55 % N2 schaltet die Zündung ab, bei 60 % N2 schliesst das Starterventil.',
  facts: [['Luftstarter (ATS)', 'Vorderseite AGB, 7 Uhr'], ['Starterventil (SAV)', 'Klappenventil, elektrisch gesteuert, pneumatisch betätigt'], ['Zündung ein', '15 % N2'], ['Kraftstoff ein', '20 % N2'], ['Zündung aus', '55 % N2'], ['Starterventil zu', '60 % N2'], ['Trockenlauf', 'begrenzt auf 30 % N2']],
  parts: ['Luftstarter', 'Starterventil', 'Starterluftleitung']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 });
  c.add(latheAt([[-0.235, 0.045], [-0.23, 0.06], [-0.19, 0.068], [-0.16, 0.068], [-0.15, 0.078], [-0.06, 0.078], [-0.05, 0.062], [-0.03, 0.062], [-0.026, 0.085], [-0.008, 0.085], [-0.004, 0.06], [0, 0.06]], 0.70, 1.14, 7.0), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[0.95, 1.19, 11.75], [0.55, 1.17, 11.6], [0.33, 1.16, 11.3]].concat(arc(0.27, 1.16, 11, 7.6, 9), [[0.33, 1.15, 7.25], [0.42, 1.14, 7.05], [0.465, 1.14, 7.0]]);
  c.add(pipeGeo(path, 0.036, { rs: 10 }), mD);
  c.add(valveOn(path, 0.53, 0.036, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'eec', name: 'Regelrechner (FADEC)', cat: 'Anbaugeräte und Systeme', ata: '73-20', color: 0x45525f, ex: [-0.6, 0.9, -1.4], anchor: [0.52, 1.13, 1.5], lift: 34, label: false,
  text: 'Die volldigitale Triebwerksregelung besteht aus zwei getrennten Rechnern, EEC A und EEC B, die sich gegenseitig überwachen. Sie steuern Kraftstoffmenge, Verstellleitschaufeln, Abblaseventile, Spaltregelung, Start und Schubumkehr. Das Druckmessgerät (PSS) liefert ihnen die Drücke, am PSS steckt auch der Kodierstecker mit der Schubstufe des Triebwerks. Im Betrieb versorgt ein eigener Generator am Hilfsgeräteträger die Rechner, sobald N2 über 8 % liegt.',
  facts: [['EEC A und B', 'rechtes Fan-Gehäuse, 1 und 2 Uhr'], ['Druckmessgerät (PSS)', '4 Uhr'], ['Stromversorgung', 'PMA ab 8 % N2, darunter 28 V Bordnetz'], ['Schubstufe', 'Kodierstecker (Data Entry Plug)'], ['Schnittstelle zum Flugzeug', 'Engine Interface Unit im Avionikraum']],
  parts: ['EEC A', 'EEC B', 'Druckmessgerät (PSS)']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), mC = c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 });
  const b = [], k = [];
  [1, 2].forEach(h => {
    b.push(boxAt(0.30, 0.07, 0.24, 0.52, 1.087, h));
    for (let i = -3; i <= 3; i++) b.push(boxAt(0.26, 0.012, 0.012, 0.52, 1.128, h + i * 0.03));          // Kühlrippen
    for (let i = -1; i <= 1; i++) k.push(cylAt(0.018, 0.03, 0.355, 1.087, h + i * 0.065));
  });
  b.push(boxAt(0.18, 0.06, 0.16, 0.55, 1.08, 4)); k.push(cylAt(0.014, 0.03, 0.445, 1.08, 4));
  c.add(merge(b), mB); c.add(merge(k), mC);
  c.add(merge([pipeGeo(arc(0.70, 1.045, 0.85, 4.0, 10), 0.008, { rs: 6 }), pipeGeo([[0.34, 1.087, 1.0], [0.31, 1.07, 1.3], [0.31, 1.07, 1.7], [0.34, 1.087, 2.0]], 0.007, { rs: 6 })]), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Ölsystem', cat: 'Anbaugeräte und Systeme', ata: '79', color: 0xe3b53a, ex: [-0.6, -0.9, -1.4], anchor: [0.52, 1.2, 3], lift: 30, label: false,
  text: 'Der Öltank sitzt rechts am Fan-Gehäuse. Die Schmierstoffeinheit am Hilfsgeräteträger enthält die Druckpumpe und die Rückförderpumpen. Sie drückt Öl zu den Lagern in den drei Lagerkammern und zu den Getrieben und saugt es wieder ab. Das heisse Rücklauföl gibt seine Wärme im Wärmetauscher an den Kraftstoff ab und wärmt ihn vor, weitere Kühler liegen im Nebenstromkanal. Die Regelrechner überwachen Öldruck, Öltemperatur und Filterverschmutzung.',
  facts: [['Öltank', 'rechtes Fan-Gehäuse, 3 Uhr'], ['Schmierstoffeinheit', 'Rückseite AGB'], ['Öltemperatur', 'max. 140 °C, kurzzeitig 155 °C'], ['Öldruck im Leerlauf', 'min. 1,2 bar Differenzdruck'], ['Lagerkammern', 'A (vorn), B (TCF), C (TRF)']],
  parts: ['Öltank', 'Schmierstoffeinheit', 'Kraftstoff-Öl-Wärmetauscher', 'Ölleitungen']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 });
  c.add(revolve([[0.38, 1.06], [0.66, 1.06], [0.68, 1.08], [0.68, 1.165], [0.66, 1.185], [0.38, 1.185], [0.36, 1.165], [0.36, 1.08]], { a0: 2.62 * H2R, a1: 3.38 * H2R, seg: 8 }), mT);
  c.add(merge([
    latheAt([[0, 0.022], [0.012, 0.022], [0.014, 0.03], [0.03, 0.03], [0.032, 0.012]], 0.47, 1.183, 3, { ax: 'r', seg: 14 }),
    latheAt([[0, 0.045], [0.004, 0.064], [0.02, 0.064], [0.024, 0.055], [0.13, 0.055], [0.135, 0.06], [0.155, 0.06], [0.16, 0.04], [0.165, 0.02]], 0.84, 1.135, 7.17),
    latheAt([[-0.1, 0.02], [-0.095, 0.045], [-0.085, 0.055], [-0.06, 0.055], [-0.058, 0.06], [-0.05, 0.06], [-0.048, 0.055], [0.048, 0.055], [0.05, 0.06], [0.058, 0.06], [0.06, 0.055], [0.085, 0.055], [0.095, 0.045], [0.1, 0.02]], 0.90, 1.125, 6.3)
  ]), c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 }));
  const P = [];
  P.push(pipeGeo([[0.60, 1.07, 3.42], [0.66, 1.072, 3.55]].concat(arc(0.69, 1.075, 3.75, 6.5, 8), [[0.76, 1.085, 6.68], [0.87, 1.10, 6.75], [0.92, 1.12, 6.95]]), 0.013));   // Tank -> Schmierstoffeinheit
  P.push(pipeGeo([[0.99, 1.12, 7.0], [1.0, 1.115, 6.6], [0.99, 1.12, 6.38]], 0.012));                                                                                        // -> Wärmetauscher
  P.push(pipeGeo([[0.80, 1.11, 6.25], [0.745, 1.09, 5.9]].concat(arc(0.725, 1.092, 5.6, 3.7, 6), [[0.67, 1.10, 3.45]]), 0.012));                                            // Rücklauf zum Tank
  P.push(pipeGeo([[0.93, 1.075, 7.05], [0.90, 1.06, 6.5], [0.865, 1.0, 6.0], [0.85, 0.80, 6.0], [0.845, 0.62, 6.0], [0.85, 0.50, 6.0], [0.86, 0.40, 6.0]], 0.009));       // Kammer A
  P.push(pipeGeo([[0.97, 1.085, 6.9], [1.0, 1.05, 6.3], [1.005, 0.98, 6.0], [0.99, 0.80, 6.0], [0.985, 0.64, 6.0], [1.02, 0.56, 6.05], [1.15, 0.47, 6.15], [1.40, 0.37, 6.2], [1.80, 0.41, 6.2], [2.10, 0.385, 6.2], [2.30, 0.385, 6.2], [2.35, 0.35, 6.2]], 0.008));   // Kammer B
  P.push(pipeGeo([[2.26, 0.386, 6.2], [2.55, 0.50, 6.2], [2.85, 0.60, 6.2], [3.04, 0.625, 6.2], [3.108, 0.59, 6.2]], 0.008));                                              // Kammer C
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Kraftstoffsystem', cat: 'Anbaugeräte und Systeme', ata: '73', color: 0xd13a3a, ex: [0.3, -1.1, 1.3], anchor: [0.93, 1.25, 8.6], lift: 30, label: false,
  text: 'Die Kraftstoffpumpe am Hilfsgeräteträger besteht aus einer Vorförderstufe und einer Zahnradpumpe. Der Kraftstoff kühlt unterwegs das Öl, wird gefiltert und in der Zumesseinheit (FMU) dosiert. Der Durchflussmesser am Kern erfasst die Menge. Das Verteilventil am Hochdruckverdichter (Split Control Unit) teilt den Kraftstoff auf drei Ringleitungen auf, die die 19 Düsen der Brennkammer speisen. Unter Druck stehender Kraftstoff dient ausserdem als Stellflüssigkeit für Leitschaufeln, Abblaseklappen und Kühlluftventile.',
  facts: [['Pumpe', 'Rückseite AGB, links im Fan-Raum'], ['Zumesseinheit (FMU)', 'Zumessventil und Hochdruck-Absperrventil'], ['Verteilventil (SCU/SVA)', 'HPC-Gehäuse, 7 Uhr'], ['Durchflussmesser', 'Kern, 5 Uhr'], ['Ringleitungen', '3'], ['Düsen', '19'], ['Leerlauf', 'ca. 227 kg/h']],
  parts: ['Kraftstoffpumpe', 'Filter', 'Zumesseinheit (FMU)', 'Durchflussmesser', 'Verteilventil (SCU/SVA)', 'Ringleitungen']
});
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 });
  c.add(merge([
    latheAt([[0, 0.05], [0.004, 0.07], [0.02, 0.07], [0.024, 0.058], [0.10, 0.058], [0.105, 0.066], [0.16, 0.066], [0.17, 0.05], [0.175, 0.03]], 0.84, 1.135, 8.58),
    boxAt(0.12, 0.065, 0.12, 0.93, 1.228, 8.58),
    latheAt([[0, 0.03], [0.004, 0.036], [0.10, 0.036], [0.11, 0.03], [0.125, 0.03], [0.13, 0.012]], 0.86, 1.125, 8.22),
    latheAt([[-0.055, 0.014], [-0.05, 0.03], [-0.03, 0.03], [-0.028, 0.024], [0.028, 0.024], [0.03, 0.03], [0.05, 0.03], [0.055, 0.014]], 1.45, 0.33, 5.0),
    boxAt(0.16, 0.08, 0.14, 1.64, 0.305, 7.0), cylAt(0.02, 0.03, 1.64, 0.36, 7.0, { ax: 'r', seg: 10 })
  ]), mU);
  const P = [];
  P.push(pipeGeo([[1.0, 1.21, 11.8]].concat(arc(0.975, 1.14, 11.6, 9.2, 6), [[0.95, 1.14, 8.9], [0.93, 1.16, 8.7]]), 0.017));                         // vom Pylon zur Pumpe
  P.push(pipeGeo([[0.985, 1.225, 8.5]].concat(arc(1.0, 1.215, 8.3, 6.3, 6), [[0.99, 1.12, 6.1], [0.975, 1.0, 6.0], [0.965, 0.80, 6.0], [0.965, 0.64, 6.0], [1.05, 0.57, 6.0], [1.30, 0.42, 5.6], [1.395, 0.34, 5.1]]), 0.013));   // dosierter Kraftstoff zum Kern
  P.push(pipeGeo([[1.505, 0.33, 5.0], [1.56, 0.335, 5.4], [1.60, 0.335, 6.2], [1.62, 0.32, 6.75]], 0.013));
  P.push(pipeGeo([[1.72, 0.32, 7.1], [1.755, 0.37, 7.15], [1.778, 0.395, 7.2]], 0.009));
  P.push(torusAt(0.392, 0.007, 1.762, { seg: 72, rs: 6 }), torusAt(0.40, 0.007, 1.778, { seg: 72, rs: 6 }), torusAt(0.392, 0.007, 1.794, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  ring(c.stat, pipeGeo([P3(1.778, 0.394, 0), P3(1.812, 0.398, 0), P3(1.838, 0.366, 0)], 0.0048, { seg: 6, rs: 5 }), mP, 19);
})();

c = comp({
  id: 'ign', name: 'Zündanlage', cat: 'Anbaugeräte und Systeme', ata: '74', color: 0xa173e0, ex: [0.9, -1.0, 0.6], anchor: [1.93, 0.42, 7], lift: 30, label: false,
  text: 'Zwei voneinander unabhängige Zündkreise: Jeder besteht aus einem Zündgerät unten am Hochdruckverdichter, einem abgeschirmten Zündkabel und einer Zündkerze in der Brennkammer. Kreis A hängt an der Notstromschiene, Kreis B an der normalen Bordnetzschiene. Am Boden startet die Regelung abwechselnd mit einem der beiden Kreise. Erkennt sie ein Flammenabreissen, schaltet sie beide von selbst ein.',
  facts: [['Zündkerzen', '2, Brennkammer 5 und 7 Uhr'], ['Zündgeräte', '2, HPC-Gehäuse 6 Uhr'], ['Versorgung', '115 V Wechselstrom'], ['Zündung beim Start', '15 % bis 55 % N2']],
  parts: ['Zündgeräte', 'Zündkabel', 'Zündkerzen']
});
(function () {
  const mU = c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.5, rough: 0.4 });
  c.add(merge([boxAt(0.13, 0.06, 0.09, 1.33, 0.31, 5.75), boxAt(0.13, 0.06, 0.09, 1.33, 0.31, 6.25),
  latheAt([[-0.065, 0.006], [-0.06, 0.011], [0.02, 0.011], [0.022, 0.02], [0.05, 0.02], [0.052, 0.012], [0.065, 0.012]], 1.93, 0.345, 5, { ax: 'r', seg: 10 }),
  latheAt([[-0.065, 0.006], [-0.06, 0.011], [0.02, 0.011], [0.022, 0.02], [0.05, 0.02], [0.052, 0.012], [0.065, 0.012]], 1.93, 0.345, 7, { ax: 'r', seg: 10 })]), mU);
  c.add(merge([pipeGeo([[1.39, 0.33, 5.7], [1.5, 0.37, 5.5], [1.75, 0.415, 5.15], [1.93, 0.41, 5.0]], 0.007, { rs: 6 }),
  pipeGeo([[1.39, 0.33, 6.3], [1.5, 0.37, 6.5], [1.75, 0.415, 6.85], [1.93, 0.41, 7.0]], 0.007, { rs: 6 })]), mP);
})();

c = comp({
  id: 'bleed', name: 'Zapfluft und Verdichterregelung', cat: 'Anbaugeräte und Systeme', ata: '36 / 75 / 30', color: 0x9cc4e4, ex: [0.5, 1.1, -1.2], anchor: [1.55, 0.5, 0.6], lift: 40, label: false,
  text: 'Aus dem Hochdruckverdichter wird Luft für mehrere Aufgaben entnommen. Die Zapfluft für Klimaanlage, Druckkabine und Flügelenteisung kommt im Normalfall aus der 4. Stufe, bei niedriger Leistung aus der 10. Stufe, und strömt durch den Pylon zum Vorkühler. Das Transientenventil (TBV) bläst Luft der 10. Stufe in den Abgasstrom ab und entlastet so den Verdichter beim Beschleunigen und Verzögern. Das Startabblase- und Booster-Enteisungsventil (SB/BAIV) nutzt Luft der 7. Stufe: Sie entlastet den Verdichter beim Start und heizt den Strömungsteiler. Eine weitere Leitung führt heisse Luft durch den Fan-Raum auf 4-Uhr-Position zur Einlauflippe.',
  facts: [['Kabinenzapfluft', '4. Stufe (normal), 10. Stufe (niedrige Leistung)'], ['Transientenventil (TBV)', '10. Stufe'], ['SB/BAIV', '7. Stufe'], ['Einlaufenteisung', '2 Regelventile, Leitung auf 4 Uhr'], ['Kühlung TCF', '4. Stufe'], ['Kühlung HPT', '7. und 10. Stufe']],
  parts: ['Zapfluftleitungen zum Pylon', 'Transientenventil (TBV)', 'SB/BAI-Ventil', 'Leitung zur Einlaufenteisung']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const pIP = [[1.452, 0.262, 1.0], [1.47, 0.36, 0.9], [1.50, 0.44, 0.75], [1.56, 0.55, 0.5], [1.66, 0.635, 0.25], [1.72, 0.662, 0.15]];
  const pHP = [[1.775, 0.262, 1.6], [1.74, 0.37, 1.4], [1.68, 0.48, 1.0], [1.60, 0.58, 0.5]];
  const pTBV = [[1.775, 0.262, 2.6], [1.86, 0.42, 2.6], [2.10, 0.47, 2.6], [2.36, 0.50, 2.6], [2.49, 0.475, 2.6]];
  const pSB = [[1.636, 0.245, 2.2], [1.55, 0.36, 2.2], [1.30, 0.44, 2.3], [1.08, 0.52, 2.3], [0.95, 0.50, 2.3], [0.75, 0.49, 2.3], [0.55, 0.482, 2.3], [0.47, 0.474, 2.3]];
  const pNAI = [[1.636, 0.245, 4.4], [1.60, 0.38, 4.6], [1.45, 0.50, 5.2], [1.25, 0.565, 5.7], [1.06, 0.57, 5.95], [0.95, 0.56, 6.0], [0.905, 0.66, 6.0], [0.915, 0.85, 6.0], [0.925, 1.0, 6.0], [0.93, 1.08, 5.95], [0.92, 1.14, 5.7]]
    .concat(arc(0.88, 1.17, 5.4, 4.5, 3), [[0.80, 1.195, 4.15], [0.70, 1.2, 4.0], [0.5, 1.2, 4.0], [0.2, 1.2, 4.0], [0.0, 1.2, 4.0], [-0.125, 1.192, 4.0]]);
  const pNAIf = [[-0.125, 1.192, 4.0], [-0.25, 1.182, 4.0], [-0.4, 1.165, 4.0], [-0.55, 1.135, 4.0], [-0.66, 1.10, 4.0], [-0.722, 1.07, 4.0]];
  c.add(merge([pipeGeo(pIP, 0.034, { rs: 10 }), pipeGeo(pHP, 0.028, { rs: 10 }), pipeGeo(pTBV, 0.026, { rs: 10 }), pipeGeo(pSB, 0.016), pipeGeo(pNAI, 0.027, { rs: 10 })]), mP);
  c.dep = [{ o: c.add(pipeGeo(pNAIf, 0.027, { rs: 10 }), mP), host: 'inlet' }];          // Stück im Einlauf, nur mit dem Einlauf sichtbar
  c.add(merge([valveOn(pIP, { s: 1.50 }, 0.034, { dir: 'aft' }), valveOn(pHP, { s: 1.735 }, 0.028, { dir: 'aft' }), valveOn(pTBV, { s: 1.98 }, 0.026, { dir: 'tan' }), valveOn(pSB, { s: 1.42 }, 0.016, { dir: 'out' }),
  valveOn(pNAI, { s: 0.62 }, 0.027, { dir: 'tan' }), valveOn(pNAI, { s: 0.32 }, 0.027, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'acc', name: 'Spaltregelung und Turbinenkühlung', cat: 'Anbaugeräte und Systeme', ata: '75-20', color: 0x7ed0b8, ex: [1.9, -1.0, 0.9], anchor: [2.76, 0.54, 8.5], lift: 30, label: false,
  text: 'Turbinengehäuse dehnen sich bei Hitze aus, der Spalt über den Schaufelspitzen wird grösser und Wirkungsgrad geht verloren. Die aktive Spaltregelung bläst deshalb kühle Fan-Luft von aussen auf die Gehäuse von Hochdruck- und Niederdruckturbine (HPTACC, LPTACC), sodass sie sich im Reiseflug eng um die Laufräder legen. Zwei gleiche Klappenventile dosieren die Luft. Zusätzlich regeln zwei Ventile die Kühlluft für die Schaufeln der ersten Hochdruckturbinenstufe (Modulated Turbine Cooling).',
  facts: [['HPTACC', 'Fan-Luft auf das HPT-Gehäuse'], ['LPTACC', 'Fan-Luft über Ringrohre auf das LPT-Gehäuse'], ['Ventile', '2 gleiche Klappenventile, mit Kraftstoffdruck betätigt'], ['MTC', '2 Ventile, Luft der 10. Stufe für die HPT-Schaufeln']],
  parts: ['HPTACC-Ventil und Verteiler', 'LPTACC-Ventil und Ringrohre', 'MTC-Ventile']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.75, rough: 0.32 }), mV = c.ms(0x4fa58c, { metal: 0.7, rough: 0.4 });
  const pH = [[1.55, 0.652, 3.5], [1.75, 0.52, 3.5], [1.95, 0.42, 3.5], [2.08, 0.345, 3.5], [2.13, 0.32, 3.5]];
  const pL = [[1.90, 0.675, 8.5], [2.10, 0.58, 8.5], [2.35, 0.52, 8.5], [2.52, 0.485, 8.5], [2.75, 0.545, 8.5], [3.0, 0.618, 8.5]];
  const P = [pipeGeo(pH, 0.028, { rs: 10 }), pipeGeo(pL, 0.026, { rs: 10 })];
  LPT.V.forEach(s => P.push(torusAt(fTipT(s) + 0.0295, 0.008, s, { seg: 72, rs: 6 })));
  c.add(merge(P), mP);
  c.add(revolve([[2.10, 0.298], [2.222, 0.306], [2.222, 0.318], [2.10, 0.31]], {}), mP);
  c.add(merge([valveOn(pH, { s: 1.74 }, 0.028, { dir: 'tan' }), valveOn(pL, { s: 2.12 }, 0.026, { dir: 'tan' }),
  latheAt([[-0.035, 0.012], [-0.03, 0.022], [0.03, 0.022], [0.035, 0.012]], 2.02, 0.385, 3.2, { ax: 'r', seg: 12 }), latheAt([[-0.035, 0.012], [-0.03, 0.022], [0.03, 0.022], [0.035, 0.012]], 2.02, 0.385, 9.2, { ax: 'r', seg: 12 })]), mV);
})();

c = comp({
  id: 'sens', name: 'Sensoren', cat: 'Anbaugeräte und Systeme', ata: '77 / 73-21', color: 0xff4fa3, ex: [0, 0, 0], anchor: [2.455, 0.47, 0.75], lift: 34, label: false,
  text: 'Die Regelrechner brauchen Drehzahlen, Temperaturen und Drücke entlang des ganzen Triebwerks, die meisten davon doppelt gemessen. Im Cockpit erscheinen N1, Abgastemperatur (EGT), N2 und Kraftstoffdurchfluss. Die EGT wird nicht am Brennkammeraustritt gemessen, wo es zu heiss wäre, sondern mit acht Fühlern am Eintritt der Niederdruckturbine (Station 48). Zwei Schwingungsaufnehmer überwachen die Unwucht der Läufer.',
  facts: [['T12', 'Einlauf, 1 Uhr'], ['T25', 'Fan Hub, 3 Uhr (Eintritt HPC)'], ['T3', 'Austritt HPC, 8 Uhr'], ['T48 (EGT)', '8 Fühler am Eintritt der Niederdruckturbine'], ['EGT-Grenze beim Start', '1 060 °C'], ['N1-Geber', 'in einer Strebe des Fan-Rahmens'], ['N2-Geber', 'am Verbindungsrohr TGB zu AGB'], ['Schwingung', 'Lager Nr. 1 und TCF']],
  parts: ['T12', 'T25', 'T3', 'EGT-Fühler (T48)', 'N1-Geber', 'N2-Geber', 'Schwingungsaufnehmer']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const t12 = c.add(merge([boxAt(0.05, 0.065, 0.012, -0.30, fByO(-0.30) - 0.03, 1), boxAt(0.05, 0.03, 0.04, -0.30, fByO(-0.30) + 0.02, 1)]), mS);          // T12 (gehört zum Einlauf)
  c.dep = [{ o: t12, host: 'inlet' }];
  const L = [];
  L.push(cylAt(0.007, 0.13, 0.99, 0.29, 3, { ax: 'r', seg: 8 }), boxAt(0.035, 0.03, 0.035, 0.99, 0.365, 3));                        // T25
  L.push(cylAt(0.007, 0.12, 1.815, 0.275, 8, { ax: 'r', seg: 8 }), boxAt(0.035, 0.03, 0.035, 1.815, 0.345, 8));                     // T3
  L.push(cylAt(0.006, 0.44, 0.915, 0.345, 4.2, { ax: 'r', seg: 8 }), boxAt(0.035, 0.03, 0.035, 0.915, 0.565, 4.2));                 // N1
  L.push(cylAt(0.012, 0.05, 0.865, 1.19, H_AGB, { ax: 'r', seg: 8 }));                                                              // N2
  L.push(boxAt(0.035, 0.022, 0.035, 0.47, 0.172, 1), boxAt(0.04, 0.025, 0.04, 2.36, 0.385, 1));                                     // Schwingung
  L.push(cylAt(0.012, 0.03, 1.87, 0.36, 2, { ax: 'r', seg: 8 }));                                                                   // PS3
  c.add(merge(L), mS);
  const eg = merge([cylAt(0.0055, 0.11, 2.455, fTipT(2.455) - 0.02, 0, { ax: 'r', seg: 6 }), boxAt(0.03, 0.028, 0.03, 2.455, fTipT(2.455) + 0.045, 0)]);
  ringAt(c.stat, eg, mS, [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25]);
  c.add(torusAt(fTipT(2.455) + 0.06, 0.005, 2.44, { seg: 72, rs: 5 }), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Brandmeldung', cat: 'Anbaugeräte und Systeme', ata: '26', color: 0xff8c5a, ex: [0.9, -1.0, -0.6], anchor: [2.0, 0.44, 4], lift: 30, label: false,
  text: 'Zwei parallele Fühlerschleifen (A und B) überwachen die Brandzonen des Triebwerks: den Fan-Raum mit dem Hilfsgeräteträger, die Kernzone und den Pylonbereich. Die dünnen, gasgefüllten Fühlerrohre reagieren auf Hitze: Der Innendruck steigt und schaltet einen Druckschalter. Melden beide Schleifen Feuer, wird im Cockpit Feueralarm ausgelöst. Die beiden Löschmittelflaschen für das Triebwerk sitzen im Pylon.',
  facts: [['Schleifen', '2 (A und B), parallel verlegt'], ['Überwachte Zonen', 'Fan-Raum, Kernzone, Pylon'], ['Prinzip', 'gasgefülltes Fühlerrohr mit Druckschalter'], ['Löschflaschen', '2, im Pylon']],
  parts: ['Fühlerschleifen im Fan-Raum', 'Fühlerschleifen in der Kernzone']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.4, rough: 0.4 });
  const P = [];
  [0, 0.014].forEach(d => {
    P.push(pipeGeo(arc(2.0 + d, 0.44, 1.6, 10.4, 30), 0.0035, { rs: 5 }));
    P.push(pipeGeo([[2.0 + d, 0.44, 1.6], [1.8, 0.40 + d, 1.5], [1.4, 0.36 + d, 1.5], [1.25, 0.36 + d, 1.5]], 0.0035, { rs: 5 }));
    P.push(pipeGeo(arc(0.765 + d, 1.212, 6.7, 9.3, 10), 0.0035, { rs: 5 }));
  });
  c.add(merge(P), mP);
  c.add(merge([boxAt(0.04, 0.02, 0.03, 1.24, 0.367, 1.5), boxAt(0.04, 0.02, 0.03, 2.007, 0.44, 10.45), boxAt(0.04, 0.02, 0.03, 0.772, 1.212, 9.35)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();

c = comp({
  id: 'mounts', name: 'Triebwerksaufhängung', cat: 'Gondel', ata: '71-20', color: 0xc9a25a, ex: [0, 1.6, 0], anchor: [1.22, 0.9, 0], lift: 44, label: false,
  text: 'Zwei Aufhängungen verbinden das Triebwerk mit dem Pylon. Die vordere greift oben an der Nabe des Fan-Rahmens an: ein Lagerbock auf 12-Uhr-Position, der vordere Hauptträger, ein Ausgleichsbalken und zwei Schubstreben, die den Schub von beiden Seiten der Nabe einleiten. Die hintere Aufhängung hängt das hintere Turbinengehäuse über zwei Lenker und einen Sicherungspunkt an. Jeder Träger ist mit vier Zugbolzen und Scherstiften am Pylon befestigt.',
  facts: [['Vorn', 'Fan Hub, 12 Uhr: Hauptträger, Ausgleichsbalken, 2 Schubstreben'], ['Hinten', 'TRF, 12 Uhr: 2 Lenker, 1 Sicherungspunkt'], ['Am Pylon', 'je 4 Zugbolzen und Scherstifte']],
  parts: ['Vordere Aufhängung', 'Schubstreben', 'Hintere Aufhängung']
});
(function () {
  const mM = makeMat(c.color, { metal: 0.85, rough: 0.35 }); c.mats.push(mM);
  const L = [];
  /* vorn: Lagerbock auf der Nabe, Hauptträger, Ausgleichsbalken, zwei Schubstreben */
  L.push(boxAt(0.10, 0.08, 0.20, 1.10, 0.665, 0), boxAt(0.16, 0.08, 0.26, 1.22, 0.86, 0), boxAt(0.05, 0.045, 0.30, 1.36, 0.60, 0));
  L.push(pipeGeo([P3(1.10, 0.70, 0), P3(1.19, 0.82, 0)], 0.022, { seg: 2 }), pipeGeo([P3(1.36, 0.62, 0), P3(1.27, 0.83, 0)], 0.018, { seg: 2 }));
  L.push(pipeGeo([P3(1.06, 0.55, 1.6), P3(1.36, 0.60, 0.42)], 0.017, { seg: 2 }), pipeGeo([P3(1.06, 0.55, -1.6), P3(1.36, 0.60, -0.42)], 0.017, { seg: 2 }));
  L.push(boxAt(0.05, 0.05, 0.06, 1.045, 0.55, 1.6), boxAt(0.05, 0.05, 0.06, 1.045, 0.55, -1.6));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 1.22, 0.92, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  /* hinten: zwei Lenker und Sicherungspunkt am hinteren Turbinengehäuse */
  const rT = fTipT(3.115) + 0.014;
  L.push(boxAt(0.05, 0.05, 0.05, 3.115, rT + 0.02, 0.28), boxAt(0.05, 0.05, 0.05, 3.115, rT + 0.02, -0.28), boxAt(0.05, 0.06, 0.05, 3.115, rT + 0.025, 0));
  L.push(pipeGeo([P3(3.115, rT + 0.03, 0.28), P3(3.115, 0.77, 0.12)], 0.016, { seg: 2 }), pipeGeo([P3(3.115, rT + 0.03, -0.28), P3(3.115, 0.77, -0.12)], 0.016, { seg: 2 }));
  L.push(boxAt(0.16, 0.07, 0.26, 3.115, 0.80, 0));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 3.115, 0.85, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  c.add(merge(L), mM);
})();

c = comp({
  id: 'pylon', name: 'Pylon', cat: 'Gondel', ata: '54', color: 0xc3cad1, vis: false, ex: [0, 2.2, 0], anchor: [2.2, 1.6, 0], lift: 30,
  text: 'Der Pylon verbindet das Triebwerk mit dem Flügel und überträgt Schub, Gewicht und Drehmoment. Durch ihn laufen Kraftstoff, Zapfluft, Hydraulik und Kabel. Sein unterer Teil teilt als obere Trennwand den Nebenstromkanal zwischen den beiden Hälften der hinteren Gondel. Im Modell ist er als Stumpf bis kurz unter den Flügel dargestellt.',
  facts: [['Trägt', 'Fan-Verkleidung und Gondelhälften (Scharniere)'], ['Leitungen', 'Kraftstoff, Zapfluft, Hydraulik, Elektrik'], ['Im Pylon', 'Vorkühler der Zapfluft, Löschmittelflaschen']],
  parts: ['Pylonkörper', 'Obere Trennwand', 'Zapfluftleitung zum Vorkühler']
});
(function () {
  const top = curveFn([[0.30, 1.285], [0.5, 1.385], [0.8, 1.485], [1.2, 1.555], [1.8, 1.60], [2.6, 1.60], [3.3, 1.575], [3.7, 1.50], [3.95, 1.40]]);
  const wid = curveFn([[0.30, 0.03], [0.45, 0.09], [0.8, 0.15], [1.4, 0.19], [2.6, 0.19], [3.3, 0.15], [3.7, 0.10], [3.95, 0.05]], true);
  const bot = s => s <= 2.45 ? fNaO(s) - 0.04 : s <= 3.2 ? fByI(s) + 0.004 : lerp(0.602, 1.34, sstep(3.2, 3.95, s) * 0.5 + 0.5 * (s - 3.2) / 0.75);
  const S = []; for (let i = 0; i <= 26; i++) S.push(0.30 + 2.149 * i / 26); S.push(2.451); for (let i = 1; i <= 18; i++) S.push(2.451 + 1.499 * i / 18);
  const g = loftGeo(S.map(s => ({ s, y0: bot(s), y1: Math.max(top(s), bot(s) + 0.02), w: wid(s) })), 20);
  const mPy = makeMat(c.color, { metal: 0.2, rough: 0.45 }); c.mats.push(mPy);
  c.add(g, mPy);
  c.add(merge([bifurcation(0.15, 0.42, 0.60, 0, 1.28)]), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
  c.add(pipeGeo([[1.72, 0.662, 0.15], [1.80, 0.85, 0.05], [1.92, 1.1, 0], [2.1, 1.3, 0]], 0.034, { rs: 10 }), c.mp(0x9cc4e4, { metal: 0.8, rough: 0.3 }));
})();
/* ====================== BEDIENUNG, SIMULATION, DARSTELLUNG ====================== */
const $ = id => document.getElementById(id);
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const PHONE = window.matchMedia ? window.matchMedia('(max-width: 900px)') : { matches: false };
const TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
const S = { wedge: 90, cutRot: false, ax: null, explode: 0, exTo: null, lbl: 'teile', lblSys: false, flow: true, sel: null, selT: 0, rotOnly: false, iso: null, preset: 'cut' };
let dirty = true;
const fmt = (x, d) => { const p = Math.abs(x).toFixed(d || 0).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (x < 0 ? '−' : '') + p.join(','); };
const hex = n => '#' + ('00000' + n.toString(16)).slice(-6);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const _v = new T.Vector3(), _m4b = new T.Matrix4(), _m4c = new T.Matrix4(), _col = new T.Color(), _sph = new T.Spherical();

const CATS = [
  ['Fan und Booster', ['spinner', 'fan', 'fancase', 'ogv', 'booster', 'fanhub']],
  ['Kerntriebwerk', ['hpc', 'comb', 'hpt']],
  ['Turbine und Abgas', ['tcf', 'lpt', 'trf', 'nozzle']],
  ['Wellen und Lager', ['n1', 'n2', 'brg']],
  ['Gondel und Aufhängung', ['inlet', 'fancowl', 'reverser', 'corecowl', 'mounts', 'pylon']],
  ['Systeme und Anbaugeräte', ['agb', 'start', 'eec', 'oil', 'fuel', 'ign', 'bleed', 'acc', 'sens', 'fire']]
];
const SHORT = { booster: 'Booster', ogv: 'Austrittsleitrad', fanhub: 'Fan Hub mit VBV', nozzle: 'Kerndüse', brg: 'Lager', n1: 'N1-Welle', n2: 'N2-Welle', agb: 'Hilfsgeräteträger', bleed: 'Zapfluft', acc: 'Spaltregelung', eec: 'Regelrechner', mounts: 'Aufhängung', hpc: 'Hochdruckverdichter', hpt: 'Hochdruckturbine', lpt: 'Niederdruckturbine' };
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
const EXKIT = [0.9, -2.9, 0];
const EX = { spinner: [-3.05, 0, 0], fan: [-2.85, 0, 0], fancase: [-2.0, 0, 0], booster: [-1.1, 0, 0], ogv: [-0.75, 0, 0], fanhub: [0, 0, 0], hpc: [0.45, 0, 0], n2: [0.45, 0, 0], comb: [0.9, 0, 0], hpt: [1.35, 0, 0], tcf: [1.75, 0, 0], lpt: [2.2, 0, 0], trf: [2.7, 0, 0], nozzle: [3.2, 0, 0], n1: [0, 0, 0], brg: [0, 0, 0], inlet: [-1.9, 2.75, 0], fancowl: [-1.1, 2.75, 0], reverser: [-0.3, 2.75, 0], corecowl: [1.9, 2.75, 0], pylon: [0.2, 4.7, 0] };
comps.forEach(c => { c.ex = EX[c.id] || EXKIT; });
byId.comb.mats[1].userData.hot = 0.5; byId.hpt.mats[0].userData.hot = 0.3; byId.hpt.mats[1].userData.hot = 0.36;
const HOTC = lin(0xff5a14), SELC = lin(0x9a6400);

/* ---------- Triebwerkszustand ---------- */
const E = { master: false, lit: false, starting: false, lever: 0, n1: 0, n2: 0, egt: 15, ff: 0, sav: false, ign: false, fuel: false, tbv: false, tFuel: 0, heat: 0, rev: 0, revCmd: 0, revSet: -1, vbv: 1, vsvSet: -1, ang1: 0, ang2: 0 };
const IDLE1 = 0.19, IDLE2 = 0.61;
function n1Cmd() {
  const L = E.lever;
  if (E.revCmd) return IDLE1 + (0.70 - IDLE1) * L;
  return L <= 0.56 ? lerp(IDLE1, 0.86, L / 0.56) : L <= 0.78 ? lerp(0.86, 0.93, (L - 0.56) / 0.22) : lerp(0.93, 1.0, (L - 0.78) / 0.22);
}
const n2Of = n1 => IDLE2 + 0.375 * Math.pow(clamp((n1 - IDLE1) / 0.81, 0, 1), 0.55);
const n1Of = n2 => n2 >= IDLE2 ? IDLE1 + 0.81 * Math.pow(clamp((n2 - IDLE2) / 0.375, 0, 1), 1 / 0.55) : IDLE1 * Math.pow(Math.max(n2, 0) / IDLE2, 1.9);
function setVSV(k) {
  if (Math.abs(k - E.vsvSet) < 0.004) return; E.vsvSet = k;
  const AMP = [0.62, 0.52, 0.42, 0.31, 0.2];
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
      E.tbv = E.starting || Math.abs(tgt - E.n2) > 0.035;
      E.n2 += clamp(tgt - E.n2, -rate * dt, rate * dt);
      if (E.starting) { if (E.n2 >= 0.55) E.ign = false; if (E.n2 >= 0.60) E.sav = false; if (E.n2 >= IDLE2 - 0.001) E.starting = false; }
    }
  } else {
    E.lit = E.fuel = E.ign = E.sav = E.starting = E.tbv = false; E.tFuel = 0;
    E.n2 = Math.max(0, E.n2 - (E.n2 * 0.42 + 0.004) * dt);
  }
  const n1e = n1Of(E.n2); E.n1 += (n1e - E.n1) * Math.min(1, dt * (n1e > E.n1 ? 1.6 : 0.8));
  if (!E.master && E.n1 < 0.0015) E.n1 = 0;
  const P = clamp((E.n1 - IDLE1) / 0.81, 0, 1);
  const egtT = E.lit ? (E.starting ? 600 : 440 + 520 * Math.pow(P, 0.8)) : 15;
  E.egt += (egtT - E.egt) * Math.min(1, dt * (E.lit ? (egtT > E.egt ? 1.1 : 0.5) : 0.16));
  const ffT = E.fuel ? (E.lit ? (E.starting ? lerp(120, 227, clamp((E.n2 - 0.25) / 0.36, 0, 1)) : 227 + 3670 * Math.pow(P, 1.55)) : 110) : 0;
  E.ff += (ffT - E.ff) * Math.min(1, dt * 4);
  E.heat += ((E.lit ? 0.3 + 0.7 * P : 0) - E.heat) * Math.min(1, dt * 0.5);
  E.vbv = clamp((0.62 - E.n1) / 0.36, 0, 1);
  VBV.forEach(p => { p.rotation.z = E.vbv * 0.55; });
  setVSV(clamp((0.93 - E.n2) / 0.45, 0, 1));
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
  const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3>' + esc(g[0]) + '</h3><button type="button" data-g="' + gi + '">alle aus</button>'; listEl.appendChild(h); g.btn = h.lastChild;
  const ul = document.createElement('ul');
  g[1].forEach(id => {
    const c = byId[id], li = document.createElement('li'); li.className = 'row'; li.dataset.id = id;
    li.innerHTML = '<input type="checkbox" id="v-' + id + '" aria-label="' + esc(c.name) + ' anzeigen"><button type="button" class="nm"><i class="sw" style="background:' + hex(c.color) + '"></i><span>' + esc(c.name) + '</span></button><button type="button" class="gh" aria-pressed="false" aria-label="' + esc(c.name) + ' durchsichtig schalten" title="Durchsichtig">' + ICON_GHOST + '</button>';
    ul.appendChild(li); c.row = li; c.chk = li.firstChild; c.ghBtn = li.lastChild;
  });
  listEl.appendChild(ul);
});
const NAC = ['inlet', 'fancowl', 'reverser', 'corecowl'], ALLID = comps.map(c => c.id), without = (a, b) => a.filter(x => b.indexOf(x) < 0);
const PRESETS = [
  { id: 'cut', name: 'Aufgeschnitten', vis: without(ALLID, ['pylon']), ghost: [], wedge: 90, dir: 'home' },
  { id: 'full', name: 'Komplett', vis: ALLID, ghost: [], wedge: 0, dir: 'home' },
  { id: 'glass', name: 'Gläserne Gondel', vis: without(ALLID, ['pylon']), ghost: NAC.concat(['fancase']), wedge: 0, dir: 'home' },
  { id: 'bare', name: 'Ohne Gondel', vis: without(ALLID, NAC.concat(['pylon'])), ghost: [], wedge: 0, dir: 'home' },
  { id: 'core', name: 'Kerntriebwerk', vis: ['hpc', 'comb', 'hpt', 'n2'], ghost: [], wedge: 90, dir: 'core' },
  { id: 'sys', name: 'Systeme', vis: without(ALLID, NAC.concat(['pylon'])), ghost: [], wedge: 0, dir: 'sys', lblSys: true },
  { id: 'n1', name: 'N1-Läufer', vis: ['spinner', 'fan', 'booster', 'n1', 'lpt'], ghost: [], wedge: 0, rotOnly: true, dir: 'rotor' },
  { id: 'n2', name: 'N2-Läufer', vis: ['hpc', 'n2', 'hpt'], ghost: [], wedge: 0, rotOnly: true, dir: 'rotor' },
  { id: 'ex', name: 'Explosion', vis: without(ALLID, ['pylon']), ghost: [], wedge: 0, explode: 1, dir: 'exp' }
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
const INTRO = '<div class="empty"><h2>Bauteil wählen</h2><p>' + (TOUCH ? 'Ein Tipp' : 'Ein Klick') + ' auf ein Bauteil im Modell oder in der Liste zeigt hier Aufgabe, Kenndaten und Bestandteile.</p><ul>' +
  '<li><b>Häkchen</b><span>Bauteil ein- oder ausblenden</span></li><li><b>Halbkreis</b><span>Bauteil durchsichtig schalten</span></li>' +
  '<li><b>Längsschnitt</b><span>Keil aus den stehenden Teilen schneiden, auf Wunsch auch aus den Läufern</span></li>' +
  '<li><b>Querschnitt</b><span>Schnittebene quer zur Achse durch das Triebwerk schieben</span></li>' +
  '<li><b>Lauf</b><span>Triebwerk anlassen, Schub setzen, Schubumkehr ausfahren</span></li>' +
  '<li><b>' + (TOUCH ? 'Doppeltipp' : 'Doppelklick') + '</b><span>Kamera fährt an das Bauteil heran</span></li>' +
  (TOUCH ? '<li><b>Menü</b><span>Der Knopf «Menü ausblenden» im Bild blendet alle Menüs aus und wieder ein</span></li></ul>'
         : '<li><b>Taste M</b><span>Menüs aus- und einblenden, auch mit dem Knopf «Menü ausblenden» im Bild</span></li></ul>') +
  '<p class="src">Lehrmodell mit den Hauptabmessungen des Originals. Grundlage sind öffentlich zugängliche Angaben: EASA-Kennblatt E.110, Schulungsunterlagen zum A320neo und Angaben von CFM International. Innere Konturen, Schaufelzahlen und Leitungsverläufe sind sinnvoll angenähert und keine Herstellerdaten.</p></div>';
function renderInfo() {
  const c = S.sel;
  if (!c) { infoEl.innerHTML = INTRO; return; }
  const sp = c.spool === 1 ? '<span class="n1">dreht mit N1</span>' : c.spool === 2 ? '<span class="n2">dreht mit N2</span>' : '<span>steht</span>';
  infoEl.innerHTML = '<div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Auswahl aufheben" title="Auswahl aufheben">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span>' + sp + '<span>' + esc(c.cat) + '</span></p><p class="occ" hidden>Im Bild gerade verdeckt. «Freistellen» zeigt das Bauteil allein.</p><p class="txt">' + esc(c.text) + '</p>' +
    (c.facts.length ? '<dl class="facts">' + c.facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') +
    (c.parts.length ? '<h3>Bestandteile</h3><ul class="parts">' + c.parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    '<div class="acts"><button type="button" class="btn" data-act="focus">Heranfahren</button><button type="button" class="btn" data-act="iso"></button><button type="button" class="btn" data-act="ghost"></button><button type="button" class="btn" data-act="hide"></button></div>';
  infoEl.scrollTop = 0; syncActs(); syncSeen();
}
function syncSeen() { const el = infoEl.querySelector('.occ'), c = S.sel; if (el && c) el.hidden = !c.vis || c.seen !== false; }
function syncActs() {
  const c = S.sel; if (!c) return;
  const q = a => infoEl.querySelector('[data-act="' + a + '"]');
  if (!q('iso')) return;
  q('iso').textContent = S.iso && S.iso.c === c ? 'Alle wieder zeigen' : 'Freistellen'; q('iso').setAttribute('aria-pressed', !!(S.iso && S.iso.c === c));
  q('ghost').textContent = c.ghost ? 'Deckend zeigen' : 'Durchsichtig'; q('ghost').setAttribute('aria-pressed', c.ghost);
  q('hide').textContent = c.vis ? 'Ausblenden' : 'Einblenden';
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
function select(c, fromList) {
  const prev = S.sel; if (prev === c) { if (c && PHONE.matches) setTab('info'); return; }
  S.sel = c || null; S.selT = performance.now();
  if (prev) emissive(prev);
  if (c) { emissive(c); if (!fromList && c.row.scrollIntoView) c.row.scrollIntoView({ block: 'nearest' }); if (PHONE.matches) setTab('info'); }
  renderInfo(); syncUI(); dirty = true;
}
function syncUI() {
  comps.forEach(c => { c.chk.checked = c.vis; c.row.classList.toggle('off', !c.vis); c.row.classList.toggle('sel', S.sel === c); c.ghBtn.setAttribute('aria-pressed', c.ghost); });
  CATS.forEach(g => { g.btn.textContent = g[1].some(id => byId[id].vis) ? 'alle aus' : 'alle ein'; });
  PRESETS.forEach(p => p.btn.setAttribute('aria-pressed', S.preset === p.id));
  $('rotOnly').classList.toggle('on', S.rotOnly);
  document.querySelectorAll('#wedgeSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === S.wedge));
  $('cutRot').setAttribute('aria-pressed', S.cutRot); $('cutRot').disabled = S.wedge === 0;
  document.querySelectorAll('#lblSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.lbl));
  $('flowBtn').setAttribute('aria-pressed', S.flow);
  $('axBtn').setAttribute('aria-pressed', S.ax != null); $('axBtn').textContent = S.ax != null ? 'Aus' : 'Ein'; $('axS').disabled = S.ax == null;
  $('axOut').textContent = S.ax == null ? 'aus' : region(S.ax) + ' · ' + fmt(S.ax, 2) + ' m';
  $('exS').value = Math.round(S.explode * 100); $('exOut').textContent = Math.round(S.explode * 100) + ' %';
  syncActs();
}
function region(s) {
  const R = [[-0.72, 'Einlauflippe'], [0, 'Einlauf'], [0.33, 'Fan'], [0.70, 'Booster'], [1.085, 'Fan-Rahmen'], [1.78, 'Hochdruckverdichter'], [2.08, 'Brennkammer'], [2.24, 'Hochdruckturbine'], [2.50, 'Turbinenzwischengehäuse'], [3.03, 'Niederdruckturbine'], [3.20, 'Hinteres Turbinengehäuse']];
  for (let i = 0; i < R.length; i++) if (s < R[i][0]) return R[i][1];
  return 'Düse';
}

/* ---------- Ansichtsleiste ---------- */
$('wedgeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.preset = null; setWedge(+b.dataset.w); } });
$('cutRot').addEventListener('click', () => { S.cutRot = !S.cutRot; applyCut(); syncUI(); });
$('axBtn').addEventListener('click', () => { setAx(S.ax == null ? +$('axS').value / 100 : null); });
$('axS').addEventListener('input', e => { setAx(+e.target.value / 100); });
$('exS').addEventListener('input', e => { S.exTo = null; S.explode = +e.target.value / 100; S.preset = null; applyExplode(); syncUI(); });
/* nach dem Loslassen des Reglers nachführen, falls Teile aus dem Bild gewandert sind oder alles winzig geworden ist */
$('exS').addEventListener('change', () => { const d = _v.copy(camera.position).sub(controls.target), cur = d.length(), f = fitPose([d.x, d.y, d.z]); if (f && (f.D > cur * 1.03 || f.D < cur * 0.6)) flyTo(f.pos, f.tgt); });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.lbl = b.dataset.l; if (S.lbl === 'stationen' && S.wedge === 0 && S.ax == null) { S.preset = null; setWedge(90); } syncUI(); dirty = true; } });
$('flowBtn').addEventListener('click', () => { S.flow = !S.flow; syncUI(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Triebwerksbedienung ---------- */
const G = { n1: $('gN1'), egt: $('gEGT'), n2: $('gN2'), ff: $('gFF') }, gTxt = {}, gW = {};
function gauge(k, txt, frac) {
  if (gTxt[k] !== txt) { gTxt[k] = txt; G[k].querySelector('.gv').textContent = txt; }
  const w = Math.round(clamp(frac, 0, 1) * 1000) / 10; if (gW[k] !== w) { gW[k] = w; G[k].querySelector('.gb i').style.width = w + '%'; }
}
const chipEls = {}; document.querySelectorAll('#chips span').forEach(s => { chipEls[s.dataset.k] = s; });
let phaseTxt = '', masterTxt = '', leverTxt = '';
function syncEngineUI() {
  gauge('n1', fmt(E.n1 * 100, 1), E.n1 / 1.1); gauge('egt', fmt(E.egt, 0), E.egt / 1100); gauge('n2', fmt(E.n2 * 100, 1), E.n2 / 1.2); gauge('ff', fmt(Math.round(E.ff / 10) * 10, 0), E.ff / 4200);
  const on = { sav: E.sav, ign: E.ign, fuel: E.fuel, vbv: E.vbv > 0.05, tbv: E.tbv, rev: E.rev > 0.02 };
  for (const k in on) chipEls[k].classList.toggle('on', !!on[k]);
  const P = clamp((E.n1 - IDLE1) / 0.81, 0, 1);
  let ph, cls = 'pill';
  if (E.master && !E.lit) { ph = E.fuel ? 'Zündung' : 'Anlassen'; cls += ' start'; }
  else if (E.starting) { ph = 'Hochlauf'; cls += ' start'; }
  else if (E.lit) { ph = E.rev > 0.5 ? 'Umkehrschub' : P < 0.015 ? 'Leerlauf' : 'Schub ' + Math.round(P * 100) + ' %'; cls += ' run'; }
  else ph = E.n2 > 0.002 ? 'Auslauf' : 'Aus';
  if (ph !== phaseTxt) { phaseTxt = ph; $('phase').textContent = ph; $('phase').className = cls; }
  const mt = E.master ? 'Triebwerk abstellen' : 'Triebwerk starten';
  if (mt !== masterTxt) { masterTxt = mt; $('master').textContent = mt; $('master').classList.toggle('prim', !E.master); }
  const L = E.lever;
  const lt = E.revCmd ? (L < 0.02 ? 'Umkehrschub im Leerlauf' : L > 0.98 ? 'Voller Umkehrschub' : 'Umkehrschub ' + Math.round(L * 100) + ' %')
    : L < 0.02 ? 'Leerlauf' : Math.abs(L - 0.56) < 0.015 ? 'CL, Steigflug' : Math.abs(L - 0.78) < 0.015 ? 'FLX/MCT' : L > 0.985 ? 'TOGA, Startschub' : 'von Hand, N1-Ziel ' + Math.round(n1Cmd() * 100) + ' %';
  if (lt !== leverTxt) { leverTxt = lt; $('leverOut').textContent = lt; }
}
$('master').addEventListener('click', () => { E.master = !E.master; if (!E.master) { E.lever = 0; $('lever').value = 0; } dirty = true; });
$('revBtn').addEventListener('click', () => { E.revCmd = E.revCmd ? 0 : 1; E.lever = 0; $('lever').value = 0; $('revBtn').setAttribute('aria-pressed', !!E.revCmd); $('ticks').style.visibility = E.revCmd ? 'hidden' : 'visible'; dirty = true; });
$('lever').addEventListener('input', e => { let v = +e.target.value; if (!E.revCmd) { if (Math.abs(v - 56) <= 2) v = 56; else if (Math.abs(v - 78) <= 2) v = 78; } E.lever = v / 100; });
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
  const mH = new T.PointsMaterial({ size: 0.021, map: new T.CanvasTexture(cvs), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, toneMapped: false });
  const mL = new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });
  const grp = new T.Group(), pts = new T.Points(gH, mH), lns = new T.LineSegments(gL, mL);
  pts.frustumCulled = lns.frustumCulled = false; pts.renderOrder = 4; lns.renderOrder = 3; grp.add(lns, pts); grp.visible = false; scene.add(grp);
  /* Stromröhren: Innen- und Aussenradius über der Achse */
  const cIn = s => s <= 3.2 ? fHub(s) : s < 4.08 ? fPlug(s) : 0;
  const cOut = s => s < -0.5 ? 0.50 : s < 0.345 ? lerp(0.50, 0.443, sstep(-0.5, 0.345, s)) : s <= 3.62 ? fTip(s) : Math.max(0.3, 0.40 - 0.05 * (s - 3.62));
  const bIn = s => s < 0.345 ? cOut(s) + 0.006 : s <= 3.62 ? fByI(s) : Math.max(0.3, 0.42 - 0.05 * (s - 3.62));
  const bOut = s => s < -0.853 ? 1.03 + 0.2 * (-0.853 - s) : s <= 2.45 ? fByO(s) : 0.955 - 0.04 * (s - 2.45);
  const CS = [-1.5, 4.5], BS = [-1.5, 4.3];
  const stops = [[-1.5, 0x4fb0f0], [0.3, 0x4fb0f0], [0.75, 0x55c8ea], [1.1, 0x5fd9c4], [1.78, 0xf2d060], [1.9, 0xffa030], [2.08, 0xff6a20], [2.5, 0xff7a2a], [3.2, 0xf08a3a], [4.5, 0xc07a4a]].map(q => [q[0], lin(q[1])]);
  const LUT = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const s = CS[0] + (CS[1] - CS[0]) * i / 255; let k = 0; while (k < stops.length - 2 && s > stops[k + 1][0]) k++;
    const a = stops[k], b = stops[k + 1], t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    LUT[i * 3] = lerp(a[1].r, b[1].r, t); LUT[i * 3 + 1] = lerp(a[1].g, b[1].g, t); LUT[i * 3 + 2] = lerp(a[1].b, b[1].b, t);
  }
  const CB = lin(0x3aa0f0), CR = lin(0x7fd0ff), o = { s: 0, r: 0, f: 0 };
  let REV = false;
  /* Der Strom wird nur gezeichnet, wo das Bauteil sichtbar ist, das ihn führt. Dahinter läuft er als kurzer Freistrahl aus */
  const SEGC = [[-9, -0.12, ['inlet']], [-0.12, 0.345, ['fan', 'fancase']], [0.345, 0.75, ['booster']], [0.75, 1.09, ['fanhub']], [1.09, 1.78, ['hpc']], [1.78, 2.08, ['comb']], [2.08, 2.24, ['hpt']], [2.24, 2.5, ['tcf']], [2.5, 3.03, ['lpt']], [3.03, 3.2, ['trf']], [3.2, 9, ['nozzle']]];
  const SEGB = [[-9, -0.12, ['inlet']], [-0.12, 0.74, ['fan', 'fancase']], [0.74, 1.09, ['ogv']], [1.09, 9, ['reverser', 'corecowl']]];
  const vC = new Float32Array(256), vB = new Float32Array(256);
  function hostLut(lut, segs, R) {
    lut.fill(0);
    segs.forEach(g => {
      if (!g[2].some(id => byId[id].vis)) return;
      for (let i = 0; i < 256; i++) { const s = R[0] + (R[1] - R[0]) * i / 255, f = s < g[0] ? 1 - (g[0] - s) / 0.3 : s > g[1] ? 1 - (s - g[1]) / 0.55 : 1; if (f > lut[i]) lut[i] = f; }
    });
  }
  function sr(i, p) {
    if (i < NC) { const s = CS[0] + (CS[1] - CS[0]) * p, ri = cIn(s), ro = cOut(s); o.s = s; o.r = Math.sqrt(lerp(ri * ri, ro * ro, 0.04 + 0.92 * rv[i])); o.f = sstep(0, 0.07, p) * (1 - sstep(0.86, 1, p)); return; }
    if (REV && p > 0.62) {
      const sx = 1.2 + 0.46 * rx[i], t = (p - 0.62) / 0.38, ri = bIn(sx), ro = bOut(sx), r0 = Math.sqrt(lerp(ri * ri, ro * ro, 0.04 + 0.92 * rv[i]));
      o.r = lerp(r0, 2.15, Math.pow(t, 0.85)); o.s = sx - 1.05 * Math.pow(t, 1.5); o.f = 1 - sstep(0.8, 1, p); return;
    }
    const q = REV ? p / 0.62 : p, s1 = REV ? 1.2 + 0.46 * rx[i] : BS[1], s = BS[0] + (s1 - BS[0]) * q, ri = bIn(s), ro = bOut(s);
    o.s = s; o.r = Math.sqrt(lerp(ri * ri, ro * ro, 0.04 + 0.92 * rv[i])); o.f = sstep(0, 0.07, p) * (REV ? 1 : 1 - sstep(0.86, 1, p));
  }
  function update(dt) {
    const vis = S.flow && !S.rotOnly && S.explode < 0.02 && (E.n1 > 0.004 || E.n2 > 0.02);
    grp.visible = vis; if (!vis) return;
    hostLut(vC, SEGC, CS); hostLut(vB, SEGB, BS); const revOn = byId.reverser.vis ? 1 : 0, kC = 255 / (CS[1] - CS[0]), kB = 255 / (BS[1] - BS[0]);
    const w = S.wedge, D = PI / 180, aA = (360 - w + 0.8) * D, aB = 359.2 * D, band = Math.min(5.5, w / 2 - 1) * D;
    _v.copy(camera.position).sub(controls.target).normalize();
    const fA = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aA) + _v.z * Math.cos(aA))), fB = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aB) + _v.z * Math.cos(aB)));
    const vc = (0.25 + 1.5 * E.n2) * dt / (CS[1] - CS[0]), vb = (0.18 + 2.7 * E.n1) * dt / (BS[1] - BS[0]);
    const ac = clamp(E.n2 * 3, 0, 1), ab = clamp(E.n1 * 6, 0, 1), tc = 0.016 + 0.02 * E.n2, tb = 0.014 + 0.034 * E.n1;
    REV = E.rev > 0.5;
    for (let i = 0; i < N; i++) {
      const core = i < NC; let p = ph[i] + (core ? vc : vb) * sp[i]; if (p >= 1) { p -= 1; rv[i] = Math.random(); th[i] = Math.random(); } ph[i] = p;
      const t2 = th[i] * 2, a = w <= 0 ? th[i] * TAU : t2 < 1 ? aA + band * t2 : aB - band * (t2 - 1), cs = Math.cos(a), sn = Math.sin(a), j3 = i * 3, j4 = i * 4, j6 = i * 6, j8 = i * 8;
      sr(i, p); const s = o.s, r = o.r, hv = core ? vC[clamp(((s - CS[0]) * kC + 0.5) | 0, 0, 255)] : REV && p > 0.62 ? revOn : vB[clamp(((s - BS[0]) * kB + 0.5) | 0, 0, 255)];
      const al = o.f * hv * (t2 < 1 ? fA : fB) * (core ? ac : ab) * (0.3 + 0.7 * sstep(-0.95, 0.35, s));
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
  return { update, grp };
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
      if (!c.seen || bA[k] <= 10) { c.dyn = null; return; }                 // Soll-Ankerpunkt ist zu sehen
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
  { n: '12', t: 'Fan-Eintritt', p: [-0.25, 0.80], lift: 70 }, { n: '13', t: 'Fan-Austritt, Nebenstrom', p: [1.02, 0.85], lift: 60 },
  { n: '25', t: 'Eintritt Hochdruckverdichter', p: [1.09, 0.18], lift: 215 }, { n: '3', t: 'Austritt Hochdruckverdichter', p: [1.79, 0.195], lift: 170 },
  { n: '4', t: 'Eintritt Hochdruckturbine', p: [2.085, 0.24], lift: 118 }, { n: '48', t: 'Eintritt Niederdruckturbine, EGT', p: [2.47, 0.39], lift: 66 },
  { n: '5', t: 'Austritt Niederdruckturbine', p: [3.11, 0.51], lift: 40 }
].map(q => { const el = document.createElement('div'); el.className = 'stn'; el.innerHTML = '<b>' + q.n + '</b><span>' + esc(q.t) + '</span><em></em>'; labelsEl.appendChild(el); q.el = el; q.em = el.lastChild; q.cv = [0, 9, 6, 3].map(h => P3(q.p[0], q.p[1], h)); q.v = q.cv[0]; q.w = 0; q.h = 0; q.shown = false; q.txt = ''; return q; });
const KITL = (function () { const el = document.createElement('div'); el.className = 'lbl grp'; el.textContent = 'Systeme und Anbaugeräte'; labelsEl.appendChild(el); return { el, w: 0, h: 0, shown: false, kit: true }; })();
const KITO = ['mounts', 'bleed', 'start', 'agb', 'fuel', 'oil', 'eec', 'acc', 'ign', 'fire', 'sens'].map(id => byId[id]);
labelsEl.addEventListener('click', e => { const b = e.target.closest('button.lbl'); if (b) select(byId[b.dataset.id]); });
function stationValues() {
  const n1 = E.n1, n2 = E.n2, P = clamp((n1 - IDLE1) / 0.81, 0, 1), p0 = 1.013, T0 = 288.15;
  const prF = 1 + 0.5 * n1 * n1, prB = 1 + 0.82 * Math.pow(n1, 1.8), prH = 1 + 21 * Math.pow(clamp((n2 - 0.2) / 0.785, 0, 1), 3);
  const p25 = p0 * prB, T25 = T0 * Math.pow(prB, 0.317), p3 = p25 * prH, T3 = T25 * Math.pow(prH, 0.317);
  const p4 = p3 * 0.95, T4 = E.lit ? Math.max(T3, 1020 + 900 * Math.pow(P, 0.8)) : T3, T48 = Math.max(T0, E.egt + 273.15), p48 = p0 + (p4 - p0) * 0.2;
  const p5 = p0 * (1 + (E.lit ? 0.45 * P : 0)), T5 = Math.max(T0, T48 * Math.pow(p5 / Math.max(p48, p5), 0.22));
  return [[p0, T0], [p0 * prF, T0 * Math.pow(prF, 0.32)], [p25, T25], [p3, T3], [p4, T4], [p48, T48], [p5, T5]];
}
function measure() { LBL.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); KITL.w = KITL.el.offsetWidth; KITL.h = KITL.el.offsetHeight; STN.forEach(q => { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }); }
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
  _v.set(0, 0, 0).project(camera); const ax0 = _v.x * W / 2, ay0 = _v.y * H / 2; _v.set(3.3, 0, 0).project(camera);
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
    if (stOn && q.seen) { _v.copy(q.v).project(camera); if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02) items.push({ o: q, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, lift: q.lift * liftK, stn: true, force: true, prio: i }); }
  });
  items.forEach(it => { const o = it.o; if (!o.w) { o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; } });
  items.sort((a, b) => a.prio - b.prio);
  const placed = []; if (barBox) placed.push(barBox); if (hintBox) placed.push(hintBox); if (btnBox) placed.push(btnBox);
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
/* ---------- Vollansicht und Vollbild ---------- */
const menuBtn = $('menuBtn'), fsBtn = $('fsBtn'), FS_OK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const FS_IN = 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', FS_OUT = 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5';
const isBare = () => document.body.classList.contains('bare');
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
function setBare(on) {
  on = !!on; if (on === isBare()) return;
  document.body.classList.toggle('bare', on);
  menuBtn.lastChild.textContent = on ? 'Menü einblenden' : 'Menü ausblenden';
  menuBtn.title = (on ? 'Menüs wieder einblenden' : 'Menüs ausblenden, die Turbine füllt dann das ganze Bild') + (TOUCH ? '' : ' (Taste M)');
  menuBtn.setAttribute('aria-expanded', on ? 'false' : 'true');
  fitDur = 0.7; resize(); fitDur = 0;
  /* hochkant begrenzt die Breite: quer gehalten wird die Turbine deutlich grösser */
  if (on && TOUCH && stage.clientHeight > stage.clientWidth * 1.3) tip('Tipp: Gerät quer halten, dann wird die Turbine grösser.', 6000);
  dirty = true; visDirty = true;
}
function tip(text, ms) {
  const h = $('hint'); h.textContent = text; h.classList.remove('gone'); resize();
  clearTimeout(tip.t); tip.t = setTimeout(() => { h.classList.add('gone'); hintBox = null; dirty = true; }, ms);
}
function syncFs() {
  const on = !!fsEl(); fsBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); fsBtn.querySelector('path').setAttribute('d', on ? FS_OUT : FS_IN);
  fsBtn.title = on ? 'Vollbild beenden' + (TOUCH ? '' : ' (Taste F oder Esc)') : 'Vollbild' + (TOUCH ? '' : ' (Taste F)');
}
function toggleFs() {
  /* der Rahmen, in dem die Seite läuft, kann Vollbild verweigern: dann verschwindet der Knopf */
  const no = () => { fsBtn.hidden = true; resize(); };
  try {
    if (fsEl()) { const q = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (q && q.then) q.then(syncFs, syncFs); return; }
    const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!rq) return no();
    const p = rq.call(el); if (p && p.then) p.then(syncFs, no);
  } catch (err) { no(); }
}
menuBtn.addEventListener('click', () => setBare(!isBare()));
fsBtn.addEventListener('click', toggleFs);
['fullscreenchange', 'webkitfullscreenchange'].forEach(t => document.addEventListener(t, syncFs));
if (FS_OK) { fsBtn.hidden = false; syncFs(); }
menuBtn.title = 'Menüs ausblenden, die Turbine füllt dann das ganze Bild' + (TOUCH ? '' : ' (Taste M)');
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (S.sel) select(null); else if (isBare() && !fsEl()) setBare(false); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const t = e.target; if (t && (t.isContentEditable || (t.tagName === 'INPUT' && t.type !== 'range' && t.type !== 'checkbox') || t.tagName === 'TEXTAREA')) return;
  const k = (e.key || '').toLowerCase();
  if (k === 'm') { e.preventDefault(); setBare(!isBare()); }
  else if (k === 'f' && FS_OK && !fsBtn.hidden) { e.preventDefault(); toggleFs(); }
});
controls.addEventListener('change', () => { dirty = true; });

/* ---------- Grösse und Schleife ---------- */
let pr = DPR, slowN = 0, first = true, lastW = 0, lastH = 0, lastBar = null, fitDur = 0;
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  /* Ändert sich die Bühne (Menü aus, Fenster, Gerät gedreht) und war die Turbine als Ganzes im Bild, wird sie neu eingepasst.
     Wer an ein Bauteil herangefahren oder weit weggezoomt hat, behält seine Kamera */
  let f0 = null, dir = null, cur = 0;
  if (lastW && (w !== lastW || h !== lastH) && !camAnim) { const d = _v.copy(camera.position).sub(controls.target); cur = d.length(); dir = [d.x, d.y, d.z]; f0 = fitPose(dir, lastW, lastH, lastBar); }
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  ovK = Math.min(window.devicePixelRatio || 1, 2); ov.width = Math.round(w * ovK); ov.height = Math.round(h * ovK); U_PX.value = pr; dirty = true;
  const sb = stage.getBoundingClientRect(), bb = $('bar').getBoundingClientRect();
  barBox = (bb.width && bb.top < sb.bottom && bb.bottom > sb.top && bb.left < sb.right) ? { x: bb.left - sb.left, y: bb.top - sb.top, w: bb.width, h: bb.height } : null;
  const hb = $('hint').getBoundingClientRect(); hintBox = hb.width && !$('hint').classList.contains('gone') ? { x: hb.left - sb.left, y: hb.top - sb.top, w: hb.width, h: hb.height } : null;
  const vb = $('viewBtns').getBoundingClientRect(); btnBox = vb.width ? { x: vb.left - sb.left, y: vb.top - sb.top, w: vb.width, h: vb.height } : null;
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
  const flash = S.sel && now - S.selT < 1400, active = engineActive() || camAnim || S.exTo != null || flash || visDirty || lblAnim || VISB.busy();
  syncEngineUI();
  if (!(active || dirty || first)) return;
  if (dirty || first || camAnim || S.exTo != null || E.rev !== E.revCmd) visDirty = true;
  comps.forEach(c => { if (c.spool) c.rot.rotation.x = -(c.spool === 1 ? E.ang1 : E.ang2); });
  SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? E.ang1 : E.ang2); });
  emissive(byId.comb); emissive(byId.hpt); if (S.sel) emissive(S.sel);
  FLOW.update(dt);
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

/* ---------- Start ---------- */
if (TOUCH) $('hint').textContent = 'Ein Finger dreht, zwei Finger zoomen und verschieben. Ein Tipp auf ein Bauteil zeigt die Details.';
setTimeout(() => { if (hintBox) { hintBox = null; dirty = true; } $('hint').classList.add('gone'); }, 14000);
resize();
renderInfo();
runPreset(PRESETS[0], 0);
if (!REDUCED) { E.master = true; E.lit = true; E.fuel = true; E.n2 = IDLE2; E.n1 = IDLE1; E.egt = 440; E.ff = 227; E.heat = 0.3; }
else { S.flow = false; }
syncUI(); syncEngineUI();
requestAnimationFrame(frame);
window.__leap = { S, E, comps, byId, camera, controls, STN, bare: on => setBare(on), isBare, lblCheck: () => LBL.filter(l => l.shown && !l.c.ghost).map(l => l.c.id + ':' + (VISB.at(l.c) ? 1 : 0)).join(' '), settled: () => !visDirty && !VISB.busy() && !camAnim && !lblAnim && !dirty && S.exTo == null, probe: (s, r, h) => VISB.probe(P3(s, r, h || 0)), skip() { stepCam(9); if (S.exTo != null) { S.explode = S.exTo; S.exTo = null; applyExplode(); syncUI(); } dirty = true; }, warp(t) { for (let i = 0; i < t / 0.05; i++) stepEngine(0.05); dirty = true; }, runPreset: id => runPreset(PRESETS.filter(p => p.id === id)[0], 0), select: id => select(id ? byId[id] : null), setWedge, setAx, goView: n => goView(n, 0), cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; }, set(k, v) { S[k] = v; applyCut(); applyExplode(); applyVis(); }, info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return { comps: comps.length, tris: Math.round(tris), calls, pr }; } };
})();
