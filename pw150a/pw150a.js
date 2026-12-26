/* Pratt & Whitney Canada PW150A, interaktives Schnittmodell. Quellen: src/js/00-core.js bis 60-start.js, zusammengefügt von src/build.sh */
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
const HOME = { p: new T.Vector3(-4.3, 2.3, 6.0), t: new T.Vector3(1.2, 0, 0) };
camera.position.copy(HOME.p);
const controls = new T.OrbitControls(camera, cv);
controls.target.copy(HOME.t);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.45; controls.maxDistance = 36;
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
  const g = new T.GridHelper(36, 36, 0x24384a, 0x1b2a38); g.position.y = -1.85;
  g.material.transparent = true; g.material.opacity = 0.5; bgScene.add(g);
  bgScene.fog = new T.Fog(0x0d151d, 7, 19);
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const sh = new T.Mesh(new T.PlaneGeometry(8, 4.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cvs), transparent: true, depthWrite: false }));
  sh.rotation.x = -PI / 2; sh.position.set(1.2, -1.845, 0); bgScene.add(sh);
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
  const p = g.attributes.position, ix = g.index.array; let v = 0, mx = 0, my = 0, mz = 0;
  for (let i = 0; i < p.count; i++) { mx += p.getX(i); my += p.getY(i); mz += p.getZ(i); }
  mx /= p.count; my /= p.count; mz /= p.count;                                   // Bezug auf den Schwerpunkt: auch bei nicht ganz geschlossenen Netzen verlässlich
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i], b = ix[i + 1], c = ix[i + 2];
    const ax = p.getX(a) - mx, ay = p.getY(a) - my, az = p.getZ(a) - mz, bx = p.getX(b) - mx, by = p.getY(b) - my, bz = p.getZ(b) - mz, cx = p.getX(c) - mx, cy = p.getY(c) - my, cz = p.getZ(c) - mz;
    v += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
  }
  if (v < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.index.needsUpdate = true; }
  return g;
}

/* ---------- Geometrie: Schaufel (Profil mit Wölbung, Verwindung, Pfeilung) ----------
   o: s (Fädelachse), n? ; chord/stag/camber/thick: Zahl | [Nabe,Spitze] | f(v)
   stag: Staffelungswinkel (rad, + in Drehrichtung), camber: Wölbung als Anteil der Sehne (+ = Bauch in Drehrichtung)
   rh(s), rt(s): Nabe/Gehäuse; embed, gap; sweep(v) axial, lean(v) tangential; nu, nv; colorFn(x,v); mir: gespiegelt (Läufer mit umgekehrtem Drehsinn) */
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
    const s = o.s + ax + (o.sweep ? o.sweep(v) : 0), TT = (tg + (o.lean ? o.lean(v) : 0)) * (o.mir ? -1 : 1);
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
/* dünne Wand entlang eines Linienzugs [s,r]: Dicke t zur linken Seite der Laufrichtung, als geschlossener Querschnitt für revolve() */
function wallPts(path, t) {
  const n = path.length, off = [];
  for (let i = 0; i < n; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; off.push([path[i][0] - dy / l * t, path[i][1] + dx / l * t]); }
  return path.concat(off.reverse());
}

/* ---------- Geometrie: Schale aus einem Punktgitter ----------
   L[i][k]: Vector3 (i = Stationen längs, k = Umfang). t = Wandstärke: t > 0 wächst nach innen (Gitter = Aussenhaut), t < 0 nach aussen (Gitter = Innenwand eines Kanals).
   o.open: Umfang nicht geschlossen (dann o.flip, falls die Aussenseite falsch liegt); o.holes: [{i0, i1, k0, k1}] ausgesparte Felder; o.noEnd: [vorn, hinten] ohne Stirnfläche */
function shellGeo(L, t, o) {
  o = o || {};
  const ni = L.length, nk = L[0].length, closed = !o.open, kq = closed ? nk : nk - 1, wrap = k => closed ? ((k % nk) + nk) % nk : clamp(k, 0, nk - 1);
  const at = (i, k) => L[clamp(i, 0, ni - 1)][wrap(k)];
  const N = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  let sg = 0;
  for (let i = 0; i < ni; i++) {
    N.push([]); c.set(0, 0, 0); L[i].forEach(p => c.add(p)); c.multiplyScalar(1 / nk);
    for (let k = 0; k < nk; k++) {
      a.subVectors(at(i, k + 1), at(i, k - 1)); b.subVectors(at(i + 1, k), at(i - 1, k));
      const n = new T.Vector3().crossVectors(a, b);
      if (n.lengthSq() < 1e-18) n.set(0, 0, 0); else n.normalize();
      N[i].push(n); sg += n.dot(a.subVectors(L[i][k], c));
    }
  }
  for (let i = 0; i < ni; i++) for (let k = 0; k < nk; k++) if (N[i][k].lengthSq() < 0.5) { const q = (N[i + 1] && N[i + 1][k].lengthSq() > 0.5) ? N[i + 1][k] : (N[i - 1] && N[i - 1][k].lengthSq() > 0.5) ? N[i - 1][k] : null; if (q) N[i][k].copy(q); else N[i][k].set(1, 0, 0); }
  const fl = o.flip != null ? (o.flip ? -1 : 1) : (sg < 0 ? -1 : 1), st = t >= 0 ? 1 : -1;
  if (fl < 0) N.forEach(r => r.forEach(n => n.negate()));
  const pos = [], nor = [], idx = [], NO = ni * nk, vid = (i, k) => i * nk + wrap(k);
  for (let i = 0; i < ni; i++) for (let k = 0; k < nk; k++) { const p = L[i][k], n = N[i][k]; pos.push(p.x, p.y, p.z); nor.push(n.x * st, n.y * st, n.z * st); }
  for (let i = 0; i < ni; i++) for (let k = 0; k < nk; k++) { const p = L[i][k], n = N[i][k]; pos.push(p.x - t * n.x, p.y - t * n.y, p.z - t * n.z); nor.push(-n.x * st, -n.y * st, -n.z * st); }
  const holes = o.holes || [];
  const hole = (i, k) => { if (i < 0 || i >= ni - 1) return 1; if (!closed && (k < 0 || k >= nk - 1)) return 1; k = wrap(k); return holes.some(h => i >= h.i0 && i < h.i1 && k >= h.k0 && k < h.k1) ? 2 : 0; };
  const P = j => new T.Vector3(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]);
  function rim(v1, v2, ref) {
    const o1 = P(v1), o2 = P(v2), i2 = P(NO + v2), i1 = P(NO + v1), n = new T.Vector3().crossVectors(a.subVectors(o2, o1), b.subVectors(i1, o1));
    if (n.lengthSq() < 1e-20) return; n.normalize();
    const base = pos.length / 3, f = n.dot(ref) < 0; if (f) n.negate();
    [o1, o2, i2, i1].forEach(q => { pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); });
    if (f) idx.push(base, base + 2, base + 1, base, base + 3, base + 2); else idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const w = st * fl > 0, noEnd = o.noEnd || [false, false], mid = new T.Vector3(), ref = new T.Vector3();
  for (let i = 0; i < ni - 1; i++) for (let k = 0; k < kq; k++) {
    if (hole(i, k)) continue;
    const A = vid(i, k), B = vid(i, k + 1), C = vid(i + 1, k + 1), D = vid(i + 1, k);
    if (w) idx.push(A, B, C, A, C, D, NO + A, NO + C, NO + B, NO + A, NO + D, NO + C);
    else idx.push(A, C, B, A, D, C, NO + A, NO + B, NO + C, NO + A, NO + C, NO + D);
    mid.copy(P(A)).add(P(B)).add(P(C)).add(P(D)).multiplyScalar(0.25);
    [[i - 1, k, A, B], [i + 1, k, D, C], [i, k - 1, A, D], [i, k + 1, B, C]].forEach(q => {
      const h = hole(q[0], q[1]); if (!h) return;
      if (h === 1 && ((q[0] < 0 && noEnd[0]) || (q[0] >= ni - 1 && noEnd[1]))) return;
      ref.copy(P(q[2])).add(P(q[3])).multiplyScalar(0.5).sub(mid); rim(q[2], q[3], ref);
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx);
  return g;
}
/* Kanal entlang einer Mittellinie in der Symmetrieebene z = 0: path = [[s, y, halbe Höhe, halbe Breite], ...] -> Gitter für shellGeo.
   Querschnitt: abgerundetes Rechteck senkrecht zur Mittellinie, n Punkte am Umfang (k = n/4 liegt oben), m Felder längs */
function ductGrid(path, n, m, e) {
  const cl = new T.CatmullRomCurve3(path.map(p => new T.Vector3(p[0], p[1], 0)), false, 'catmullrom', 0.5), sz = new T.CatmullRomCurve3(path.map(p => new T.Vector3(p[2], p[3], 0)), false, 'catmullrom', 0.5);
  const L = [], ex = e || 0.45;
  for (let i = 0; i <= m; i++) {
    const u = i / m, c = cl.getPoint(u), tg = cl.getTangent(u), q = sz.getPoint(u), row = [];
    for (let k = 0; k < n; k++) {
      const th = k / n * TAU, cs = Math.cos(th), sn = Math.sin(th), dy = q.x * Math.sign(sn) * Math.pow(Math.abs(sn), ex), dz = q.y * Math.sign(cs) * Math.pow(Math.abs(cs), ex);
      row.push(new T.Vector3(c.x - tg.y * dy, c.y + tg.x * dy, dz));
    }
    L.push(row);
  }
  return L;
}
/* eiförmiger Spant in der Ebene s: Mitte yc, Höhe nach oben hT und nach unten hB, halbe Breite w, Exponent e (1 = Ellipse, kleiner = eckiger), tap verjüngt die untere Hälfte */
function eggLoop(s, yc, hT, hB, w, e, n, tap) {
  const row = [];
  for (let k = 0; k < n; k++) {
    const th = k / n * TAU, cs = Math.cos(th), sn = Math.sin(th), f = Math.sign(sn) * Math.pow(Math.abs(sn), e);
    row.push(new T.Vector3(s, yc + (sn >= 0 ? hT : hB) * f, w * Math.sign(cs) * Math.pow(Math.abs(cs), e) * (1 - (tap || 0) * Math.pow(Math.max(0, -f), 1.5))));
  }
  return row;
}

/* ---------- Geometrie: Zahnrad um die x-Achse (Mitte bei x = 0) ----------
   z Zähne, Teilkreisradius rp, Breite w. o.helix: Schrägungswinkel (rad, Vorzeichen = Steigungsrichtung), o.phase: Winkel einer Zahnmitte bei x = 0 (von +y nach +z),
   o.bore: Bohrung, o.web: Stegdicke (Rad mit Kranz, Steg und Nabe), o.rim: Kranzdicke, o.hub: Nabenradius, o.hubW: Nabenbreite */
function gearGeo(z, rp, w, o) {
  o = o || {};
  const m = 2 * rp / z, ra = rp + m, rf = rp - 1.25 * m, pa = TAU / z, ns = o.helix ? 3 : 1, kap = o.helix ? Math.tan(o.helix) / rp : 0, ph = o.phase || 0;
  const aF = 0.30 * pa, aT = 0.13 * pa, pos = [], idx = [];
  for (let i = 0; i <= ns; i++) {
    const x = -w / 2 + w * i / ns, tw = ph + kap * x;
    for (let j = 0; j < z; j++) { const c = tw + j * pa; [[-aF, rf], [-aT, ra], [aT, ra], [aF, rf]].forEach(q => { const al = c + q[0]; pos.push(x, q[1] * Math.cos(al), q[1] * Math.sin(al)); }); }
  }
  const V = (i, j, q) => (i * z + j) * 4 + q;
  for (let j = 0; j < z; j++) {
    for (let i = 0; i < ns; i++) for (let q = 0; q < 3; q++) { const A = V(i, j, q), B = V(i, j, q + 1), C = V(i + 1, j, q + 1), D = V(i + 1, j, q); idx.push(A, B, C, A, C, D); }
    idx.push(V(0, j, 0), V(0, j, 2), V(0, j, 1), V(0, j, 0), V(0, j, 3), V(0, j, 2), V(ns, j, 0), V(ns, j, 1), V(ns, j, 2), V(ns, j, 0), V(ns, j, 2), V(ns, j, 3));
  }
  let t = new T.BufferGeometry(); t.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); t.setIndex(idx); fixWinding(t);
  t = t.toNonIndexed(); t.computeVertexNormals(); t.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(t.attributes.position.count * 2), 2));
  const rb = o.bore || 0, rr = rf + 1e-4, B = [], r1 = rf - (o.rim || 2.6 * m), r0 = o.hub || rb + 0.014;
  if (o.web && r1 > r0 + 0.012) {
    const hw = (o.hubW == null ? w : o.hubW) / 2, wb = o.web / 2;
    B.push([-w / 2, rr], [w / 2, rr], [w / 2, r1], [wb, r1 - 0.005], [wb, r0 + 0.005], [hw, r0], [hw, rb], [-hw, rb], [-hw, r0], [-wb, r0 + 0.005], [-wb, r1 - 0.005], [-w / 2, r1]);
  } else B.push([-w / 2, rr], [w / 2, rr], [w / 2, rb], [-w / 2, rb]);
  return merge([revolve(B, { seg: clamp(z, 24, 96) }), t]);
}
/* Winkel der Zahnmitte von Rad B, damit es mit Rad A kämmt. A: {y, z, n: Zähnezahl, ph: Phase}, B: {y, z, n}. Drehwinkel gegenläufig im Verhältnis der Zähnezahlen */
function meshPhase(A, B) {
  const psi = Math.atan2(B.z - A.z, B.y - A.y);
  return psi + PI + PI / B.n + (psi - A.ph) * A.n / B.n;
}

/* ---------- Geometrie: Schaufel eines Radialverdichters ----------
   hub, shr: Meridianlinien [[s,r],...] mit gleicher Punktzahl (Eintritt -> Austritt); wrap(u): Umschlingungswinkel (rad, + im Uhrzeigersinn von hinten); th: Dicke; u0: Beginn (Zwischenschaufel) */
function impBladeGeo(hub, shr, wrap, th, u0) {
  const n = hub.length, j0 = Math.round((u0 || 0) * (n - 1)), nv = 3, nj = n - j0, pos = [], idx = [];
  for (let sd = 0; sd < 2; sd++) for (let j = j0; j < n; j++) for (let v = 0; v <= nv; v++) {
    const u = j / (n - 1), f = v / nv, s = lerp(hub[j][0], shr[j][0], f), r = lerp(hub[j][1], shr[j][1], f) - (v === 0 ? 0.004 : 0), ed = (j === j0 || j === n - 1) ? 0.3 : 1;
    const al = wrap(u) + (sd ? 1 : -1) * th * ed * (1 - 0.55 * f) / 2 / Math.max(r, 0.03);
    pos.push(s, r * Math.cos(al), -r * Math.sin(al));
  }
  const V = (sd, j, v) => sd * nj * (nv + 1) + j * (nv + 1) + v;
  for (let j = 0; j < nj - 1; j++) for (let v = 0; v < nv; v++) {
    idx.push(V(0, j, v), V(0, j + 1, v), V(0, j + 1, v + 1), V(0, j, v), V(0, j + 1, v + 1), V(0, j, v + 1));
    idx.push(V(1, j, v), V(1, j + 1, v + 1), V(1, j + 1, v), V(1, j, v), V(1, j, v + 1), V(1, j + 1, v + 1));
  }
  for (let j = 0; j < nj - 1; j++) idx.push(V(0, j, nv), V(0, j + 1, nv), V(1, j + 1, nv), V(0, j, nv), V(1, j + 1, nv), V(1, j, nv));
  for (let j = 0; j < nj - 1; j++) idx.push(V(0, j, 0), V(1, j + 1, 0), V(0, j + 1, 0), V(0, j, 0), V(1, j, 0), V(1, j + 1, 0));       // Fuss schliessen, sonst stimmt das Vorzeichen des Volumens nicht
  for (let v = 0; v < nv; v++) {
    idx.push(V(0, 0, v), V(0, 0, v + 1), V(1, 0, v + 1), V(0, 0, v), V(1, 0, v + 1), V(1, 0, v));
    idx.push(V(0, nj - 1, v), V(1, nj - 1, v + 1), V(0, nj - 1, v + 1), V(0, nj - 1, v), V(1, nj - 1, v), V(1, nj - 1, v + 1));
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); fixWinding(g); g.computeVertexNormals();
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

/* ---------- Bauteil-Register ----------
   spool: 1 = Niederdruckläufer (NL), 2 = Hochdruckläufer (NH), 3 = Arbeitsturbine mit Getriebe-Eingang (NPT), 4 = Propeller, 5 = Vorgelegewellen
   axis: [y, z] der Drehachse von c.rot (Standard: Triebwerksachse); Geometrie in c.rot liegt relativ zu dieser Achse */
const comps = [], byId = {};
function comp(d) {
  const c = Object.assign({ vis: true, ghost: false, mats: [], spool: 0, ex: [0, 0, 0], lift: 30, label: true, facts: [], parts: [], axis: [0, 0] }, d);
  c.g = new T.Group(); c.stat = new T.Group(); c.rot = new T.Group(); c.rot.position.set(0, c.axis[0], c.axis[1]); c.g.add(c.stat, c.rot); root.add(c.g);
  c.ms = (col, o) => { const m = makeMat(col, Object.assign({ clip: true }, o)); c.mats.push(m); return m; };              // stehend, wird geschnitten
  c.mr = (col, o) => { const m = makeMat(col, Object.assign({ rotor: true }, o)); c.mats.push(m); return m; };             // drehend
  c.mp = (col, o) => { const m = makeMat(col, Object.assign({ clip: true, solid: false, metal: .55, rough: .45 }, o)); c.mats.push(m); return m; }; // Rohre
  c.spin = (sp, y, z) => { const g = new T.Group(); g.position.set(0, y || 0, z || 0); c.g.add(g); SPIN.push({ g, spool: sp }); return g; };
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

/* ---------- Hauptmasse (Achse s in m, nach hinten positiv; s = 0 in der Propellerebene; Triebwerksachse y = 0) ----------
   Länge Propellerflansch (s = 0,20) bis Abgasflansch (s = 2,62): 2,42 m. Propellerachse HP über der Triebwerksachse (angenähert) */
const HP = 0.38;
const GEAR = { z1: 23, z2: 86, z3: 22, z4: 101, ly: 0.088, lz: 0.135, s1: 0.64, s2: 0.42 };   // Zähnezahlen angenähert: 86/23 x 101/22 = 17,17
GEAR.r1 = Math.hypot(GEAR.ly, GEAR.lz) * GEAR.z1 / (GEAR.z1 + GEAR.z2); GEAR.r2 = GEAR.r1 * GEAR.z2 / GEAR.z1;
GEAR.r3 = Math.hypot(HP - GEAR.ly, GEAR.lz) * GEAR.z3 / (GEAR.z3 + GEAR.z4); GEAR.r4 = GEAR.r3 * GEAR.z4 / GEAR.z3;
GEAR.iL = GEAR.z1 / GEAR.z2; GEAR.iP = GEAR.iL * GEAR.z3 / GEAR.z4;
/* ---------- Strömungskanal ---------- */
/* Einlaufgehäuse: Luft tritt aus dem Ringraum radial nach innen ein und biegt in den Verdichter um */
const INI = [[0.800, 0.292], [0.800, 0.205], [0.814, 0.152], [0.86, 0.116], [0.93, 0.096], [1.0, 0.087], [1.04, 0.085]];
const INO = [[1.04, 0.178], [1.005, 0.180], [0.982, 0.190], [0.972, 0.212], [0.980, 0.250], [0.992, 0.292]];
/* Verdichter: drei Axialstufen, Übergangskanal, Eintritt Radialverdichter */
const HUBC = [[1.04, 0.085], [1.08, 0.090], [1.14, 0.104], [1.20, 0.118], [1.26, 0.130], [1.33, 0.136], [1.38, 0.128], [1.44, 0.098], [1.49, 0.070], [1.52, 0.062]];
const TIPC = [[1.04, 0.178], [1.10, 0.177], [1.20, 0.174], [1.33, 0.170], [1.38, 0.166], [1.44, 0.145], [1.49, 0.124], [1.52, 0.118]];
const IMPH = [[1.52, 0.062], [1.56, 0.064], [1.60, 0.074], [1.635, 0.098], [1.655, 0.140], [1.664, 0.200]];
const IMPS = [[1.52, 0.118], [1.55, 0.120], [1.585, 0.132], [1.615, 0.155], [1.640, 0.180], [1.652, 0.200]];
/* Flammrohr der Umkehrbrennkammer als Wandmittellinie: Mantelring der HP-Turbine -> innere Wand -> Dom (hinten) -> äussere Wand -> Umlenkung -> Nabe der HP-Turbine */
const LINER = [[1.772, 0.172], [1.752, 0.180], [1.745, 0.198], [1.760, 0.212], [1.80, 0.216], [1.88, 0.217], [1.955, 0.219], [1.979, 0.235], [1.985, 0.266], [1.979, 0.297], [1.955, 0.313], [1.88, 0.315], [1.80, 0.314], [1.745, 0.300], [1.705, 0.262], [1.695, 0.215], [1.708, 0.168], [1.735, 0.138], [1.772, 0.128]];
/* Turbinen und Abgas */
const HUBT = [[1.772, 0.128], [1.80, 0.128], [1.86, 0.130], [1.92, 0.133], [1.965, 0.137], [2.02, 0.150], [2.07, 0.163], [2.10, 0.166], [2.18, 0.168], [2.28, 0.170], [2.36, 0.166], [2.45, 0.150], [2.55, 0.118], [2.62, 0.085]];
const TIPT = [[1.772, 0.172], [1.80, 0.172], [1.86, 0.176], [1.90, 0.181], [1.965, 0.190], [1.99, 0.196], [2.03, 0.225], [2.075, 0.255], [2.10, 0.262], [2.18, 0.274], [2.28, 0.286], [2.36, 0.292], [2.50, 0.298], [2.62, 0.300]];
const fInI = curveFn(INI), fHubC = curveFn(HUBC), fTipC = curveFn(TIPC), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT);
const fImpH = curveFn(IMPH), fImpS = curveFn(IMPS);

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
function bearing(c, rotG, s, rm, kind, size, mIn, mOut, mBall, statG) {
  const b = size || 0.011, w = kind === 'B' ? b * 2.0 : b * 2.6;
  rotG.add(new T.Mesh(revolve([[s - w / 2, rm - b * 1.75], [s + w / 2, rm - b * 1.75], [s + w / 2, rm - b * 0.75], [s - w / 2, rm - b * 0.75]], { seg: 48 }), mIn));
  (statG || c.stat).add(new T.Mesh(revolve([[s - w / 2, rm + b * 0.75], [s + w / 2, rm + b * 0.75], [s + w / 2, rm + b * 1.75], [s - w / 2, rm + b * 1.75]], { seg: 48 }), mOut));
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
/* ====================== PROPELLER ====================== */
let c, m, m2, m3, g;
const SPIN = [];                                   // {g, spool}
const PROP = { R: 2.0575, piv: [] };               // piv: Drehpunkte der Blattverstellung (Drehung um die Blattachse)
const C_CARBON = lin(0x20262c), C_NICKEL = lin(0xc2c9cf), C_BOOT = lin(0x07090b), C_TIPW = lin(0xe8ecef);
const fSpn = curveFn([[-0.66, 0], [-0.645, 0.03], [-0.60, 0.085], [-0.5, 0.17], [-0.35, 0.265], [-0.2, 0.34], [-0.05, 0.395], [0.1, 0.425], [0.27, 0.43]]);
/* Zylinder, Quader und Drehteil längs der Achse an beliebiger Stelle (s, y, z) */
function cylS(rad, len, s, y, z, seg, r2) { const q = new T.CylinderGeometry(r2 == null ? rad : r2, rad, len, seg || 16); q.rotateZ(-PI / 2); q.translate(s, y, z); return q; }
function boxS(w, h, d, s, y, z) { const q = new T.BoxGeometry(w, h, d); q.translate(s, y, z); return q; }
function latheS(prof, s, y, z, seg) { const q = revolve([[prof[0][0], 0]].concat(prof, [[prof[prof.length - 1][0], 0]]), { seg: seg || 20, crease: 35 }); q.translate(s, y, z); return q; }
const hrOf = (y, z) => [Math.hypot(y, z), Math.atan2(-z, y) / H2R];     // (y, z) -> Radius und Uhrposition

c = comp({
  id: 'spinner', name: 'Spinner', ata: '61-10', color: 0xd5dbe0, spool: 4, axis: [HP, 0], anchor: [-0.36, HP + 0.262, 0], lift: 30,
  text: 'The spinner covers the propeller hub with the pitch change mechanism. It guides the air smoothly past the blade roots to the air intake, which lies directly below it. The spinner turns with the propeller; a bulkhead closes it off towards the nacelle.',
  facts: [['Material', 'Aluminium, in some versions composite'], ['Turns with', 'Propeller, 100 % = 1,020 rpm'], ['Propeller with spinner', 'about 252 kg']]
});
(function () {
  const out = sample(fSpn, -0.66, 0.27, 40), inn = [];
  for (let i = out.length - 1; i >= 2; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.006)]);
  inn.push([-0.652, 0]);
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50 }), c.mr(c.color, { metal: 0.45, rough: 0.34, cut: 0x6c7781 }));
  c.add(revolve([[0.258, 0.125], [0.258, 0.424], [0.266, 0.424], [0.266, 0.125]], { seg: 72 }), c.mr(0x9aa6b1, { metal: 0.7, rough: 0.4 }));
})();

/* Propellerblatt: Blattachse = lokale Y-Achse, Vorderkante in Drehrichtung (-Z), Saugseite nach vorn (-X).
   Bei Drehwinkel 0 liegt die Sehne bei 0,7 R in der Drehebene; rotation.y des Drehpunkts = Blattwinkel */
function propBladeGeo() {
  const R = PROP.R, r0 = 0.33, nu = 12, M = 2 * nu, lam = 0.98, pos = [], col = [], idx = [];
  const fC = curveFn([[0, 0.13], [0.08, 0.175], [0.18, 0.25], [0.32, 0.32], [0.48, 0.36], [0.64, 0.355], [0.78, 0.315], [0.88, 0.26], [0.95, 0.19], [1, 0.075]]);
  const fT = curveFn([[0, 0.96], [0.06, 0.62], [0.13, 0.30], [0.22, 0.165], [0.36, 0.105], [0.55, 0.068], [0.78, 0.045], [1, 0.036]]);
  const fS = curveFn([[0, 0], [0.2, -0.006], [0.4, -0.018], [0.58, -0.014], [0.74, 0.012], [0.88, 0.058], [1, 0.125]]);
  let V = []; for (let j = 0; j <= 30; j++) V.push(1 - Math.pow(1 - j / 30, 1.5));
  V = V.concat([0.05, 0.051, 0.44, 0.441, 0.905, 0.906, 0.93, 0.931, 0.955, 0.956, 0.98, 0.981]).sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 3e-4);
  const nv = V.length - 1;
  const xs = []; for (let k = 0; k <= nu; k++) xs.push(0.5 * (1 - Math.cos(PI * k / nu)));
  const loop = []; for (let k = nu; k >= 0; k--) loop.push([xs[k], 1]); for (let k = 1; k < nu; k++) loop.push([xs[k], -1]);
  const naca = (x, t) => t / 0.2 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
  function pt(x, sd, v) {
    const cc = fC(v), t = fT(v), e = sstep(0.22, 0.7, t), yt = lerp(naca(x, t), t * Math.sqrt(Math.max(0, x * (1 - x))), e) + 0.0012 / cc;
    const cam = (1 - e) * 0.03 * sstep(0.1, 0.4, v), u = (x - 0.36) * cc + fS(v), w = (4 * cam * x * (1 - x) + sd * yt) * cc;
    const r = r0 + (R - r0) * v, ph = Math.atan(lam / Math.max(r / R, 0.22)) - Math.atan(lam / 0.7), cs = Math.cos(ph), sn = Math.sin(ph);
    return [-w * cs + u * sn, r, w * sn + u * cs];
  }
  const colOf = (x, v) => (v > 0.4405 && x < 0.085) ? C_NICKEL : (v > 0.0505 && v < 0.4405 && x < 0.15) ? C_BOOT : ((v > 0.9055 && v < 0.9305) || (v > 0.9555 && v < 0.9805)) ? C_TIPW : C_CARBON;
  const put = (x, sd, v) => { const q = pt(x, sd, v), k = colOf(x, v); pos.push(q[0], q[1], q[2]); col.push(k.r, k.g, k.b); };
  for (let j = 0; j <= nv; j++) for (let k = 0; k < M; k++) put(loop[k][0], loop[k][1], V[j]);
  for (let j = 0; j < nv; j++) for (let k = 0; k < M; k++) { const a = j * M + k, b = j * M + (k + 1) % M, d = b + M, e = a + M; idx.push(a, b, d, a, d, e); }
  [0, nv].forEach((j, end) => {
    const base = pos.length / 3; let cx = 0, cy = 0, cz = 0;
    for (let k = 0; k < M; k++) { put(loop[k][0], loop[k][1], V[j]); cx += pos[(base + k) * 3]; cy += pos[(base + k) * 3 + 1]; cz += pos[(base + k) * 3 + 2]; }
    pos.push(cx / M, cy / M, cz / M); col.push(C_CARBON.r, C_CARBON.g, C_CARBON.b);
    for (let k = 0; k < M; k++) { const a = base + k, b = base + (k + 1) % M; if (end) idx.push(base + M, a, b); else idx.push(base + M, b, a); }
  });
  const q = new T.BufferGeometry();
  q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  q.setIndex(idx); fixWinding(q); q.computeVertexNormals();
  q.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  return q;
}
c = comp({
  id: 'blades', name: 'Propeller blades', ata: '61-10', color: 0x2c333a, spool: 4, axis: [HP, 0], nofit: true, anchor: [-0.03, HP + 0.62, 0], lift: 44,
  text: 'Six swept composite blades turn the shaft power into thrust. Dowty builds its composite blades around a foam-filled carbon-fibre spar. Over it lies a braided shell of carbon and glass fibre, impregnated by resin transfer moulding. On the outside a nickel strip protects the leading edge against erosion, and inside sits a rubber mat for electrical de-icing. The blades can turn about their long axis: from feather through the flight range into reverse. In flight the control uses this to hold the selected speed; on the ground the power lever sets the blade angle directly.',
  facts: [['Blades', '6, composite'], ['Diameter', '4.115 m'], ['Direction', 'clockwise, seen from behind'], ['100 % speed', '1,020 rpm, in cruise 850 rpm'], ['Feather', '84.45° (at 0.7 R)'], ['Flight idle stop', '16.0°'], ['Maximum reverse', '−19.3°'], ['Aerofoils', 'ARA-D-A, blade tip swept 18°'], ['Anti-ice', 'electric, timer-controlled']],
  parts: ['Carbon-fibre spar', 'Braided shell', 'Nickel-Vorderkante', 'De-icing mat', 'Blade root with metal sleeve', 'Lightning strip']
});
(function () {
  const geo = propBladeGeo(), mB = c.mr(0xffffff, { vc: true, metal: 0.3, rough: 0.4, cut: 0x4a535c }), mS = c.mr(0xb4bcc4, { metal: 0.85, rough: 0.3 });
  const cuff = new T.CylinderGeometry(0.07, 0.079, 0.13, 24); cuff.translate(0, 0.365, 0);
  for (let k = 0; k < 6; k++) {
    const arm = new T.Group(); arm.rotation.x = -k * TAU / 6; c.rot.add(arm);
    const piv = new T.Group(); arm.add(piv); PROP.piv.push(piv);
    c.add(geo, mB, piv); c.add(cuff, mS, piv);
  }
})();

c = comp({
  id: 'hub', name: 'Propeller hub with pitch change', ata: '61-10 / 61-20', color: 0x8d99a5, spool: 4, axis: [HP, 0], anchor: [0.0, HP + 0.2, 0], lift: 30,
  text: 'The one-piece hub holds the six blades in bearings in which they can turn about their long axis. Each blade can be changed on its own. Pitch is changed hydraulically: the propeller control unit (PCU) meters the oil pressure, and a piston in the hub turns all blades together. The beta tube connects hub and control unit through the hollow propeller shaft. Counterweights on the blade roots turn the blades towards coarse pitch if oil pressure fails, so the propeller cannot overspeed. The heating current for blade de-icing reaches the turning hub through a brush block. Actuator, links and counterweights are simplified in the model; their exact layout is assumed.',
  facts: [['Hub', 'one piece, blades changeable one by one'], ['Pitch change', 'hydraulic, with counterweights'], ['Counterweights', 'on each blade root, turn towards coarse pitch'], ['Flange to the propeller shaft', '15 studs, 3 dowels'], ['Feedback', 'beta tube through the propeller shaft']],
  parts: ['Hub body', 'Blade bearings', 'Pitch change actuator', 'Counterweights', 'Beta tube', 'Slip ring and brush block']
});
(function () {
  const mH = c.mr(c.color, { metal: 0.8, rough: 0.36 }), mC = c.mr(0xc9d0d6, { metal: 0.9, rough: 0.25 }), mW = c.mr(0x5f6a75, { metal: 0.8, rough: 0.4 });
  c.add(revolve([[-0.13, 0.05], [-0.13, 0.15], [-0.105, 0.20], [0.105, 0.20], [0.13, 0.15], [0.16, 0.118], [0.188, 0.118], [0.188, 0.05]], { seg: 48 }), mH);
  ring(c.rot, cylAt(0.09, 0.14, 0, 0.245, 0, { ax: 'r', seg: 24 }), mH, 6);
  c.add(revolve([[-0.41, 0], [-0.41, 0.055], [-0.392, 0.08], [-0.15, 0.08], [-0.13, 0.1], [-0.13, 0]], { seg: 32 }), mC);
  c.add(cylS(0.011, 0.56, 0.468, 0, 0, 10), mC);                                           // Beta-Rohr
  c.add(revolve([[0.166, 0.125], [0.166, 0.192], [0.176, 0.192], [0.176, 0.125]], { seg: 48 }), c.mr(0xc7813f, { metal: 0.9, rough: 0.3 }));   // Schleifring
  const cw = merge([boxS(0.11, 0.026, 0.03, -0.07, 0.322, 0), new T.CylinderGeometry(0.03, 0.03, 0.042, 14).translate(-0.125, 0.322, 0)]);
  for (let k = 0; k < 6; k++) {
    const arm = new T.Group(); arm.rotation.x = -k * TAU / 6; c.rot.add(arm);
    const piv = new T.Group(); arm.add(piv); PROP.piv.push(piv); c.add(cw, mW, piv);
  }
  /* Bürstenblock am Getriebegehäuse (steht) */
  const st = new T.Group(); st.position.set(0, HP, 0); c.stat.add(st);
  c.add(merge([boxAt(0.05, 0.05, 0.07, 0.212, 0.16, 1.5), boxAt(0.07, 0.014, 0.05, 0.245, 0.135, 1.5)]), c.ms(0x3b434c, { metal: 0.4, rough: 0.6 }), st);
})();

/* ====================== UNTERSETZUNGSGETRIEBE ====================== */
/* Umriss des Getriebegehäuses um die Propellerachse: Hüllkurve um Grossrad, Vorgelegeräder und Eingang, Kehlen ausgerundet */
const RGBO = (function () {
  const n = 120, C = [[HP, 0, 0.300], [GEAR.ly, GEAR.lz, 0.164], [GEAR.ly, -GEAR.lz, 0.164], [0, 0, 0.096]];
  let F = [];
  for (let k = 0; k < n; k++) {
    const th = k / n * TAU, dy = Math.cos(th), dz = Math.sin(th); let t = 0.62;
    for (; t > 0.05; t -= 0.001) { const y = HP + dy * t, z = dz * t; if (C.some(q => Math.hypot(y - q[0], z - q[1]) <= q[2])) break; }
    F.push(t);
  }
  for (let p = 0; p < 2; p++) F = F.map((_, k) => { let s = 0, w = 0; for (let d = -3; d <= 3; d++) { const q = 4 - Math.abs(d); s += F[(k + d + n) % n] * q; w += q; } return s / w; });
  return { n, F };
})();
/* Spant des Gehäuses bei s: Umriss (um off aufgeweitet), mit f zum Kreis rc um die Propellerachse überblendet */
function rgbLoop(s, f, rc, off) {
  const row = [];
  for (let k = 0; k < RGBO.n; k++) { const th = k / RGBO.n * TAU, r = lerp(RGBO.F[k] + (off || 0), rc || 0, f || 0); row.push(new T.Vector3(s, HP + r * Math.cos(th), r * Math.sin(th))); }
  return row;
}
c = comp({
  id: 'rgb', name: 'Reduction gearbox (housing)', ata: '72-10', color: 0x77838f, anchor: [0.52, HP + 0.298, 0], lift: 40,
  text: 'The reduction gearbox turns the fast rotation of the power turbine into the slow, powerful rotation of the propeller: about 17,500 revolutions per minute become 1,020. The propeller shaft lies above the engine axis, leaving room for the air intake below. The gearbox is a module of its own and carries aircraft accessories and propeller control units on its rear face. A magnetic chip detector collects metal particles from the oil; maintenance reads from it whether gears or bearings are wearing.',
  facts: [['Abbreviation', 'Reduction gearbox (RGB)'], ['Ratio', '17.16 : 1'], ['Output', '1,020 rpm at 100 %'], ['Torque at 100 %', '35,404 Nm'], ['Type', 'two-stage, offset axes, helical gears throughout'], ['Accessories at the rear', 'AC generator, hydraulic pump, PCU, overspeed governor']],
  parts: ['Front housing with propeller shaft bearing', 'Rear housing', 'Accessory pads', 'Magnetic chip detector']
});
(function () {
  const mR = c.ms(c.color, { metal: 0.55, rough: 0.5 });
  const L = [[0.215, 1, 0.080], [0.232, 1, 0.104], [0.262, 1, 0.124], [0.300, 0.55, 0.20], [0.335, 0.12, 0.24], [0.365, 0, 0], [0.47, 0, 0], [0.60, 0, 0], [0.705, 0, 0], [0.732, 0.05, 0.2], [0.743, 0.3, 0.15], [0.747, 0.65, 0.09], [0.747, 1, 0.05]];
  c.add(shellGeo(L.map(q => rgbLoop(q[0], q[1], q[2])), 0.009), mR);
  c.add(shellGeo([rgbLoop(0.462, 0, 0, 0.016), rgbLoop(0.476, 0, 0, 0.016)], 0.024), mR);          // Teilfuge mit Flansch
  /* Geräteflansche an der Rückwand und Eingangsstutzen zum Triebwerk */
  const pads = [[HP + 0.14, 0.17, 0.06], [HP + 0.14, -0.17, 0.06], [HP - 0.02, 0.215, 0.04], [HP - 0.02, -0.215, 0.04]].map(q => cylS(q[2], 0.022, 0.756, q[0], q[1], 20));
  pads.push(revolve([[0.74, 0.058], [0.74, 0.098], [0.80, 0.112], [0.862, 0.112], [0.862, 0.104], [0.80, 0.104], [0.752, 0.09], [0.752, 0.058]], { seg: 40 }));
  c.add(merge(pads), mR);
})();

c = comp({
  id: 'gears', name: 'Gears and propeller shaft', ata: '72-10', color: 0xcda349, anchor: [GEAR.s2, HP + GEAR.r4, 0], lift: 56, turn: 'turns with power turbine and propeller',
  text: 'The power of the power turbine enters the gearbox through the small input pinion on the engine axis. It drives two layshafts that share the load. Their pinions mesh together with the large output gear on the propeller shaft. Two stages in a row give the overall ratio of 17.16 : 1. All gears are helical, which runs smoother and quieter than spur gears. In the model all gears turn at the correct ratio to each other. Shaft layout and tooth counts are approximated.',
  facts: [['Stages', '2, with two layshafts (in the model)'], ['Teeth', 'helical throughout'], ['Ratio', '17.16 : 1 (model: 86/23 × 101/22 = 17.17)'], ['Propeller shaft', 'hollow, flange with 15 studs'], ['Direction', 'input and propeller the same way, layshafts the other way']],
  parts: ['Input pinion', '2 layshafts', 'Output gear', 'Propeller shaft', 'Rolling bearings']
});
(function () {
  const mG = c.mr(c.color, { metal: 0.9, rough: 0.3 }), mG2 = c.mr(0xb98f3c, { metal: 0.9, rough: 0.32 }), mSh = c.mr(0xaab4bd, { metal: 0.9, rough: 0.28 });
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const h1 = 0.30, h2 = 0.27, G = GEAR;
  const gI = c.spin(3), gA = c.spin(5, G.ly, G.lz), gB = c.spin(5, G.ly, -G.lz), gP = c.spin(4, HP, 0);
  const stat = (y, z) => { const q = new T.Group(); q.position.set(0, y, z); c.stat.add(q); return q; };
  const sA = stat(G.ly, G.lz), sB = stat(G.ly, -G.lz), sP = stat(HP, 0);
  const at = (geo, s) => { geo.translate(s, 0, 0); return geo; };
  /* Stufe 1: Eingangsritzel -> zwei Vorgelegeräder */
  const I = { y: 0, z: 0, n: G.z1, ph: 0 };
  c.add(at(gearGeo(G.z1, G.r1, 0.058, { helix: h1, phase: 0, bore: 0.014 }), G.s1), mG, gI);
  c.add(revolve([[0.585, 0.014], [0.585, 0.022], [0.70, 0.022], [0.70, 0.014]], { seg: 24 }), mSh, gI);
  [[gA, sA, G.lz], [gB, sB, -G.lz]].forEach(q => {
    const lay = { y: G.ly, z: q[2], n: G.z2 };
    c.add(at(gearGeo(G.z2, G.r2, 0.05, { helix: -h1, phase: meshPhase(I, lay), bore: 0.024, web: 0.012, hub: 0.04, hubW: 0.062 }), G.s1), mG2, q[0]);
    c.add(revolve([[0.345, 0.014], [0.345, 0.024], [0.70, 0.024], [0.70, 0.014]], { seg: 24 }), mSh, q[0]);
    bearing(c, q[0], 0.356, 0.024 + 0.009 * 1.75, 'R', 0.009, mIn, mOut, mB, q[1]);
    bearing(c, q[0], 0.692, 0.024 + 0.009 * 1.75, 'B', 0.009, mIn, mOut, mB, q[1]);
  });
  /* Stufe 2: Ritzel der Vorgelegewellen -> Abtriebsrad */
  const pA = { y: G.ly, z: G.lz, n: G.z3, ph: 0 }, bull = { y: HP, z: 0, n: G.z4 };
  bull.ph = meshPhase(pA, bull);
  c.add(at(gearGeo(G.z3, G.r3, 0.094, { helix: h2, phase: 0, bore: 0.024 }), G.s2), mG, gA);
  c.add(at(gearGeo(G.z3, G.r3, 0.094, { helix: h2, phase: meshPhase(bull, { y: G.ly, z: -G.lz, n: G.z3 }), bore: 0.024 }), G.s2), mG, gB);
  c.add(at(gearGeo(G.z4, G.r4, 0.086, { helix: -h2, phase: bull.ph, bore: 0.062, web: 0.016, hub: 0.092, hubW: 0.11 }), G.s2), mG2, gP);
  /* Propellerwelle mit Flansch und 15 Stehbolzen */
  c.add(revolve([[0.188, 0.045], [0.188, 0.118], [0.204, 0.118], [0.204, 0.078], [0.232, 0.062], [0.565, 0.062], [0.565, 0.045]], { seg: 48 }), mSh, gP);
  ring(gP, cylAt(0.006, 0.03, 0.192, 0.096, 0, { seg: 6 }), mB, 15);
  bearing(c, gP, 0.305, 0.062 + 0.012 * 1.75, 'R', 0.012, mIn, mOut, mB, sP);
  bearing(c, gP, 0.542, 0.062 + 0.012 * 1.75, 'B', 0.012, mIn, mOut, mB, sP);
  bearing(c, gI, 0.598, 0.022 + 0.008 * 1.75, 'R', 0.008, mIn, mOut, mB);
  bearing(c, gI, 0.688, 0.022 + 0.008 * 1.75, 'B', 0.008, mIn, mOut, mB);
})();

c = comp({
  id: 'tq', name: 'Drive shaft with torque measurement', ata: '72-10 / 77', color: 0x62c98f, spool: 3, anchor: [0.83, 0.024, 0], lift: 26,
  text: 'This shaft connects the power turbine shaft with the input pinion of the gearbox. All the power the propeller absorbs flows through it. The torque here is the most important power indication of a turboprop (TRQ in per cent). Together with propeller speed it gives the shaft power by which the control runs the engine. In the model the measurement is shown as a sleeve with two toothed wheels that twist against each other under load. This design is assumed.',
  facts: [['Connects', 'Power turbine with gearbox'], ['Speed at 100 %', 'about 17,500 rpm (calculated from the ratio)'], ['100 % torque at the propeller', '35,404 Nm'], ['Take-off limit', '37,529 Nm (106 %)'], ['Short-term (20 s)', '47,795 Nm'], ['Measurement in the model', 'twist of the shaft, design assumed']],
  parts: ['Drive shaft', 'Reference sleeve', 'Toothed wheels', 'Coupling to the turbine shaft']
});
(function () {
  const mT = c.mr(c.color, { metal: 0.85, rough: 0.3 }), mR = c.mr(0x3f9b6b, { metal: 0.85, rough: 0.32 });
  c.add(revolve([[0.70, 0.008], [0.70, 0.0145], [0.905, 0.0145], [0.912, 0.03], [0.945, 0.03], [0.945, 0.008]], { seg: 32 }), mT);
  c.add(revolve([[0.722, 0.019], [0.722, 0.0235], [0.905, 0.0235], [0.905, 0.019]], { seg: 32 }), mR);
  c.add(merge([at(0.709, 0.2), at(0.728, 0)]), mR);
  function at(s, ph) { const q = gearGeo(30, 0.041, 0.007, { phase: ph, bore: 0.0145 }); q.translate(s, 0, 0); return q; }
})();
/* ====================== LUFTEINTRITT DES TRIEBWERKS ====================== */
c = comp({
  id: 'inletcase', name: 'Air inlet case', ata: '72-20', color: 0x8fa0ad, anchor: [0.895, 0.304, 0], lift: 34,
  text: 'The front case of the engine takes the air from the intake duct of the nacelle. Because the drive shaft to the gearbox runs right through the inlet, the air does not come straight from the front but from below into an annular plenum, and flows inwards from all round to the compressor. The engine computer (FADEC) sits on the left of the case; inside, in the model, it carries the front bearings. The shape of the plenum is approximated.',
  facts: [['Abbreviation', 'Air inlet case'], ['Air supply', 'from below, out of the intake duct'], ['Airflow', '14.44 kg/s'], ['Carries', 'engine computer (left), in the model the front bearings']],
  parts: ['Plenum', 'Inlet lip to the compressor', 'Struts', 'Hub with bearing support']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.6, rough: 0.45 });
  c.add(revolve([[0.792, 0.292], [0.998, 0.292], [0.998, 0.30], [0.792, 0.30]], { a0: 7.4 * H2R, a1: 16.6 * H2R }), mC);       // Aussenwand, unten offen zum Einlaufkanal
  c.add(revolve(wallPts(sp(INI, 30), -0.008), {}), mC);                                                                        // Vorderwand und Nabe
  c.add(revolve(wallPts(sp(INO, 20), -0.008), {}), mC);                                                                        // Rückwand mit Einlauflippe
  ring(c.stat, bladeGeo({ s: 1.012, nu: 6, nv: 3, chord: 0.05, stag: 0, camber: 0, thick: 0.2, rh: fInI, rt: () => 0.181, embed: 0.003, gap: -0.003 }), mC, 6, 0.5);
})();

/* ====================== NIEDERDRUCKVERDICHTER ====================== */
c = comp({
  id: 'lpc', name: 'Low-pressure compressor', ata: '72-30', color: 0x5aa6d8, spool: 1, anchor: [1.165, 0.186, 0], lift: 64,
  text: 'Three axial stages pre-compress the air. Their rotors are blisks, disc and blades in one piece. The low-pressure compressor sits on its own shaft and is driven by the single-stage low-pressure turbine. At low power and during acceleration bleed valves let part of the air escape so that the flow over the blades does not break away. Blade counts and contours are approximated in the model.',
  facts: [['Stages', '3, axial'], ['Rotors', 'Blisks'], ['Shaft', 'NL, 100 % = 27,000 rpm'], ['Maximum speed, short-term', '27,625 rpm'], ['Bleed-off valves (HBOV)', 'at stations 2.2 and 2.7'], ['Drive', 'low-pressure turbine, 1 stage']],
  parts: ['3 rotors (blisks)', '3 stator rows', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.3 }), mV = c.ms(0x86a3b8, { metal: 0.72, rough: 0.4 });
  const R = [1.075, 1.165, 1.245], St = [1.12, 1.205, 1.29], nR = [19, 27, 33], nS = [34, 40, 46], cR = [0.040, 0.033, 0.028], cS = [0.028, 0.025, 0.022];
  /* der Niederdruckläufer dreht gegenläufig: Schaufeln gespiegelt */
  R.forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 6, nv: 4, chord: [cR[i], cR[i] * 1.08], stag: [-0.42, -0.95], camber: [-0.09, -0.03], thick: [0.08, 0.04], rh: fHubC, rt: fTipC, gap: 0.0015, embed: 0.004, mir: true }), mB, nR[i]));
  St.forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: cS[i], stag: [0.42, 0.48], camber: 0.09, thick: 0.075, rh: fHubC, rt: fTipC, embed: -0.0015, gap: -0.004, mir: true }), mV, nS[i], 0.5));
  const discs = [{ s: 1.075, bore: 0.040, web: 0.008, wb: 0.03, hb: 0.022 }, { s: 1.165, bore: 0.046, web: 0.007, wb: 0.026, hb: 0.022 }, { s: 1.245, bore: 0.046, web: 0.007, wb: 0.024, hb: 0.022 }];
  c.add(revolve(discRotorPts(sample(fHubC, 1.052, 1.312, 16), discs, 0.007, 0.008), { seg: 72 }), c.mr(0x4f93c2, { metal: 0.85, rough: 0.35 }));
  c.add(revolve(casePts(fTipC, 1.04, 1.33, 0.008, [[1.046, 0.016, 0.01], [1.324, 0.016, 0.01], [1.142, 0.009, 0.03]], 14), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));
})();

/* ====================== ZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'icc', name: 'Compressor intermediate case', ata: '72-30', color: 0x9ca7b0, anchor: [1.40, 0.166, 0], lift: 96,
  text: 'The intercompressor case leads the air in a gooseneck duct inwards from the low-pressure compressor to the impeller of the high-pressure compressor. Inside are the two ball bearings that take the axial thrust of the low- and high-pressure shafts. The tower shaft runs upwards through one of the struts: it transmits the rotation of the high-pressure shaft to the accessory gearbox on top of the compressor case. Low-pressure bleed air is also taken here, at the exit of the low-pressure compressor.',
  facts: [['Abbreviation', 'Intercompressor case'], ['Bearings inside', 'No. 3 (NL) and No. 4 (NH), both ball bearings'], ['Tower shaft', 'through a strut to the accessory gearbox'], ['Bleed air', 'Low-pressure port (P2.7)']],
  parts: ['Gooseneck duct', 'Struts', 'Bearing support', 'Tower shaft passage']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.45 });
c.add(revolve(casePts(fTipC, 1.33, 1.52, 0.009, [[1.336, 0.016, 0.01]], 14), {}), m);
c.add(revolve(shellPts(fHubC, 1.33, 1.52, -0.007, 14), {}), m);
c.add(revolve([[1.497, 0.128], [1.497, 0.207], [1.507, 0.207], [1.507, 0.128]], {}), m);
ringAt(c.stat, bladeGeo({ s: 1.425, nu: 6, nv: 4, chord: 0.085, stag: 0, camber: 0, thick: 0.2, rh: fHubC, rt: fTipC, embed: 0.004, gap: -0.004 }), m, [2, 4, 6, 8, 10]);
ringAt(c.stat, bladeGeo({ s: 1.428, nu: 8, nv: 4, chord: 0.095, stag: 0, camber: 0, thick: 0.36, rh: fHubC, rt: fTipC, embed: 0.004, gap: -0.004 }), m, [0]);

/* ====================== HOCHDRUCKVERDICHTER ====================== */
c = comp({
  id: 'hpc', name: 'High-pressure compressor (impeller)', ata: '72-30', color: 0x39bfb4, spool: 2, anchor: [1.585, 0.134, 0], lift: 120,
  text: 'A single centrifugal impeller does the second half of the compression. The air enters near the axis, is flung outwards by the vanes and leaves the impeller at its rim at high speed. In the diffuser behind it, speed becomes pressure. Centrifugal compressors are short and robust; Pratt & Whitney Canada uses them in all engines of the PW100 family. Together with the low-pressure compressor this gives an overall pressure ratio of about 18 : 1. The diffuser is shown in the model as a ring of pipes; blade counts are approximated.',
  facts: [['Type', '1 centrifugal stage'], ['Shaft', 'NH, 100 % = 31,150 rpm'], ['Maximum speed, short-term', '31,525 rpm'], ['Overall pressure ratio', '17.97 : 1'], ['Drive', 'high-pressure turbine, 1 stage'], ['Bleed air', 'High-pressure port (P3)']],
  parts: ['Impeller', 'Shroud', 'Diffuser']
});
(function () {
  const hub = sp(IMPH, 14), shr = sp(IMPS, 14), shr2 = shr.map((p, i) => [lerp(hub[i][0], p[0], 0.97), lerp(hub[i][1], p[1], 0.97)]);
  const mI = c.mr(c.color, { metal: 0.85, rough: 0.3 }), mS = c.ms(0x6f9a96, { metal: 0.7, rough: 0.42 });
  const wrap = u => -(0.85 * u + 0.35 * u * u);
  ring(c.rot, impBladeGeo(hub, shr2, wrap, 0.004, 0), mI, 14);
  ring(c.rot, impBladeGeo(hub, shr2, wrap, 0.004, 0.36), mI, 14, 0.5);
  c.add(revolve(hub.concat([[1.676, 0.200], [1.678, 0.125], [1.702, 0.078], [1.702, 0.046], [1.52, 0.046]]), { seg: 72 }), c.mr(0x2fa39a, { metal: 0.85, rough: 0.35 }));
  c.add(revolve(wallPts(shr, 0.008), {}), mS);
  c.add(merge([revolve([[1.643, 0.2035], [1.643, 0.264], [1.651, 0.264], [1.651, 0.2035]], {}), revolve([[1.666, 0.2035], [1.666, 0.264], [1.674, 0.264], [1.674, 0.2035]], {})]), mS);
  ring(c.stat, pipeGeo([[1.6585, 0.214, 0], [1.6585, 0.244, 0.5], [1.662, 0.282, 0.95], [1.686, 0.312, 1.25], [1.742, 0.322, 1.42]], 0.0105), c.ms(0x8fb5b0, { metal: 0.75, rough: 0.38 }), 24);
})();

/* ====================== BRENNKAMMER ====================== */
let flame, flameMat;
c = comp({
  id: 'comb', name: 'Combustor with gas generator case', ata: '72-40', color: 0xe39a45, anchor: [1.86, 0.354, 0], lift: 130,
  text: 'The annular combustor works with reverse flow: the compressed air flows aft along the outside of the liner, enters at the rear and burns with the fuel while flowing forwards. In front of the impeller the gas is turned 180° inwards and flows aft again through the turbines. This puts the turbines inside the combustor, saving space and keeping the engine short. Twelve fuel nozzles reach into the dome from the rear, and two igniter plugs light the mixture during start. The liner walls are cooled through many fine holes.',
  facts: [['Type', 'Reverse-flow annular combustor'], ['Fuel nozzles', '12, two circuits each'], ['Igniter plugs', '2'], ['Wall cooling', 'Effusion cooling'], ['Gas temperature before the HP turbine', 'at most 1,477 °C']],
  parts: ['Gas generator case', 'Liner', 'Dome with 12 nozzles', 'Turning duct to the turbine']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  const oc = curveFn([[1.50, 0.19], [1.56, 0.205], [1.62, 0.26], [1.66, 0.32], [1.70, 0.342], [1.80, 0.345], [2.04, 0.345]]);
  c.add(revolve(casePts(oc, 1.50, 2.028, 0.008, [[1.506, 0.014, 0.01], [2.02, 0.018, 0.014]], 34), {}), mC);
  c.add(revolve(wallPts([[1.684, 0.2035], [1.69, 0.16], [1.715, 0.105], [1.745, 0.0855]], 0.005), {}), mC);        // Innenwand hinter dem Radialrad
  c.add(revolve(wallPts(sp(LINER, 72), 0.0032), {}), mL);
  ring(c.stat, merge([cylAt(0.0065, 0.085, 2.0, 0.266, 0, { seg: 8 }), cylAt(0.016, 0.012, 1.981, 0.266, 0, { seg: 12 }), cylAt(0.012, 0.018, 2.049, 0.266, 0, { seg: 10 })]), mN, 12);
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  flame = new T.Mesh(revolve(sp([[1.972, 0.242], [1.90, 0.229], [1.82, 0.229], [1.78, 0.244], [1.766, 0.266], [1.78, 0.289], [1.82, 0.303], [1.90, 0.303], [1.972, 0.290]], 20), { seg: 72 }), flameMat);
  flame.userData.nopick = true; c.stat.add(flame);
})();

/* ====================== TURBINEN ====================== */
c = comp({
  id: 'hpt', name: 'High-pressure turbine', ata: '72-50', color: 0xe8563f, spool: 2, anchor: [1.828, 0.181, 0], lift: 100,
  text: 'The single-stage high-pressure turbine sits directly behind the turning duct of the combustor and drives the impeller and the accessory gearbox through the high-pressure shaft. The gas is hottest here. The blades are cast as a single crystal and air-cooled from inside. The cooling air is blown onto the disc in the direction of rotation through pre-swirl nozzles (TOBI).',
  facts: [['Stages', '1'], ['Shaft', 'NH, 100 % = 31,150 rpm'], ['Blades', 'single crystal, internally cooled'], ['Gas temperature at the inlet', 'at most 1,477 °C'], ['Cooling air', 'through TOBI nozzles onto disc and blades'], ['Drives', 'impeller and accessory gearbox']],
  parts: ['Nozzle guide vanes', 'Rotor', 'Disc', 'Shroud ring']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  ring(c.stat, bladeGeo({ s: 1.790, nu: 6, nv: 3, chord: 0.03, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 20, 0.5);
  ring(c.rot, bladeGeo({ s: 1.828, nu: 6, nv: 3, chord: 0.026, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0012, embed: 0.008 }), mB, 43);
  c.add(revolve(discRotorPts([[1.812, fHubT(1.812)], [1.846, fHubT(1.846)]], [{ s: 1.828, bore: 0.046, web: 0.012, wb: 0.036, hb: 0.04 }], 0.01, 0.01), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.0012, 1.772, 1.857, 0.008, [], 6), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
  c.add(revolve(shellPts(fHubT, 1.772, 1.808, -0.006, 3), {}), mV);
})();

c = comp({
  id: 'lpt', name: 'Low-pressure turbine', ata: '72-50', color: 0xea8a3a, spool: 1, anchor: [1.922, 0.196, 0], lift: 70,
  text: 'The second turbine stage drives the three-stage low-pressure compressor through the low-pressure shaft. Its blades are single crystals too. High- and low-pressure spools are not mechanically linked; each turns at the speed that suits its load. Together they form the gas generator, which delivers the hot gas for the power turbine. Brush seals between the turbine stages throttle and distribute the cooling air.',
  facts: [['Stages', '1'], ['Shaft', 'NL, 100 % = 27,000 rpm'], ['Blades', 'Single crystal'], ['Drives', 'Low-pressure compressor']],
  parts: ['Nozzle guide vanes', 'Rotor', 'Disc']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb2672c, { metal: 0.75, rough: 0.42 });
  ring(c.stat, bladeGeo({ s: 1.878, nu: 6, nv: 3, chord: 0.03, stag: 0.6, camber: -0.18, thick: 0.18, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004, mir: true }), mV, 22, 0.5);
  ring(c.rot, bladeGeo({ s: 1.922, nu: 6, nv: 3, chord: 0.028, stag: -0.5, camber: 0.25, thick: 0.16, rh: fHubT, rt: fTipT, gap: 0.0012, embed: 0.008, mir: true }), mB, 51);
  c.add(revolve(discRotorPts([[1.906, fHubT(1.906)], [1.94, fHubT(1.94)]], [{ s: 1.922, bore: 0.040, web: 0.011, wb: 0.034, hb: 0.036 }], 0.009, 0.01), { seg: 72 }), c.mr(0xc46f2c, { metal: 0.85, rough: 0.36 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.0012, 1.857, 1.962, 0.008, [], 6), {}), c.ms(0x9a7358, { metal: 0.75, rough: 0.42 }));
  c.add(revolve(shellPts(fHubT, 1.86, 1.90, -0.006, 3), {}), mV);
})();

c = comp({
  id: 'tsc', name: 'Turbine support case', ata: '72-50', color: 0xa9917c, anchor: [2.035, 0.238, 0], lift: 150,
  text: 'The turbine support case closes off the gas generator case at the rear and leads the gas in a transition duct from the small diameter of the gas generator to the larger one of the power turbine. The twelve fuel nozzles, which reach into the combustor from the rear, sit on its front face. Struts carry the bearing compartment with roller bearings No. 6 and No. 6.5 inside. Here, between gas generator and power turbine, the model places the probes for the inter-turbine temperature (ITT) shown in the cockpit.',
  facts: [['Abbreviation', 'Turbine support case'], ['Carries', 'bearings No. 6 and 6.5, 12 fuel nozzles'], ['ITT-Grenze', '880 °C'], ['ITT short-term and during start', '920 °C (20 s)']],
  parts: ['Transition duct', 'Struts', 'Bearing support', 'Nozzle flange']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 1.962, 2.10, 0.008, [[2.094, 0.016, 0.01]], 12), {}), m);
c.add(revolve(shellPts(fHubT, 1.962, 2.10, -0.007, 10), {}), m);
c.add(revolve([[2.028, fTipT(2.028) + 0.008], [2.028, 0.367], [2.04, 0.367], [2.04, fTipT(2.04) + 0.008]], {}), m);
ring(c.stat, bladeGeo({ s: 2.035, nu: 6, nv: 4, chord: 0.075, stag: 0, camber: 0, thick: 0.22, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 8, 0.5);

c = comp({
  id: 'pt', name: 'Power turbine', ata: '72-50', color: 0xdc9c3a, spool: 3, anchor: [2.20, 0.288, 0], lift: 56,
  text: 'The two-stage power turbine is a free turbine: it is connected to the gas generator only through the gas flow. Its shaft runs forwards inside both gas generator shafts to the reduction gearbox and drives the propeller. Because it turns freely, propeller speed can be chosen independently of gas generator speed, for example 1,020 rpm for take-off and landing and 850 rpm in cruise. The blades have tip shrouds.',
  facts: [['Stages', '2'], ['Type', 'free turbine, shrouded blades'], ['Shaft', 'NPT, about 17,500 rpm at 100 % (calculated)'], ['Shaft power', '3,781 kW (5,071 shp) at take-off'], ['Drives', 'gearbox and propeller']],
  parts: ['2 nozzle rings', '2 rotors', 'Discs', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  [2.118, 2.200].forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: 0.03, stag: 0.6, camber: -0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 44 + i * 6, 0.5));
  [2.158, 2.243].forEach((s, i) => {
    ring(c.rot, bladeGeo({ s, nu: 5, nv: 3, chord: 0.028, stag: -0.55, camber: 0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.006, embed: 0.01 }), mB, 62 - i * 4);
    sh.push(revolve(shellPts(x => fTipT(x) - 0.0015, s - 0.012, s + 0.012, -0.006, 2), { seg: 72 }));
  });
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.009;
  c.add(revolve(discRotorPts(sample(rimF, 2.14, 2.262, 8), [{ s: 2.158, bore: 0.03, web: 0.008, wb: 0.026, hb: 0.03 }, { s: 2.243, bore: 0.03, web: 0.008, wb: 0.026, hb: 0.03 }], 0.006, 0.01), { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.0045, 2.10, 2.28, 0.008, [[2.106, 0.016, 0.01], [2.274, 0.016, 0.01]], 10), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== ABGAS ====================== */
c = comp({
  id: 'exh', name: 'Exhaust case', ata: '72-50 / 78', color: 0x8f867a, anchor: [2.45, 0.303, 0], lift: 40,
  text: 'Behind the power turbine the annular duct widens, the gas slows down and the struts straighten its remaining swirl. In the hub the struts carry the rear roller bearing No. 7 of the turbine shaft. The engine ends at the rear flange, where the exhaust duct of the aircraft joins. On a turboprop almost all the power is in the shaft; the exhaust jet gives only a little thrust.',
  facts: [['Carries', 'Bearing No. 7'], ['Residual thrust of the exhaust jet', '3,750 N at take-off'], ['Rear flange', 'end of the 2.42 m engine length']],
  parts: ['Outer case', 'Struts', 'Hub with exhaust cone']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.5 });
c.add(revolve(casePts(fTipT, 2.28, 2.62, 0.007, [[2.286, 0.016, 0.01], [2.612, 0.018, 0.012]], 14), {}), m);
(function () {
  const o = sample(fHubT, 2.28, 2.62, 14).concat([[2.70, 0.052], [2.755, 0.022], [2.78, 0]]), i = o.map(p => [p[0] - 0.003, Math.max(0, p[1] - 0.006)]).reverse();
  c.add(revolve(o.concat(i), { seg: 72 }), m);
})();
ring(c.stat, bladeGeo({ s: 2.43, nu: 6, nv: 4, chord: 0.12, stag: 0.1, camber: 0.02, thick: 0.13, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 6, 0.5);
/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'nl', name: 'Low-pressure shaft (NL)', ata: '72-00', color: 0x4c8fd9, spool: 1, anchor: [1.62, 0.033, 0], lift: 22,
  text: 'The low-pressure shaft connects the low-pressure turbine with the three-stage low-pressure compressor. It is hollow: the power turbine shaft runs forwards inside it, and the high-pressure shaft turns around the outside. The three shafts do not touch and turn independently of each other. In the model the low-pressure spool turns against the other two. Ball bearing No. 3 takes the axial thrust.',
  facts: [['Connects', 'Low-pressure turbine with low-pressure compressor'], ['100 % NL', '27,000 rpm'], ['Maximum speed, short-term', '27,625 rpm'], ['Thrust bearing', 'No. 3 (ball)']]
});
c.add(revolve([[1.035, 0.040], [1.10, 0.040], [1.11, 0.033], [1.365, 0.033], [1.372, 0.040], [1.40, 0.040], [1.408, 0.033], [1.90, 0.033], [1.905, 0.040], [1.94, 0.040], [1.948, 0.033], [2.012, 0.033], [2.012, 0.026], [1.035, 0.026]], { seg: 40 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'nh', name: 'High-pressure shaft (NH)', ata: '72-00', color: 0xe27b3b, spool: 2, anchor: [1.76, 0.046, 0], lift: 44,
  text: 'The short high-pressure shaft connects the high-pressure turbine with the impeller. At the front it carries the bevel gear that drives the accessory gearbox through the tower shaft. During the start the power flows the other way: the starter-generator turns the high-pressure spool up through the same gears. Ball bearing No. 4 sits in front of the impeller, roller bearing No. 5 in front of the high-pressure turbine inside the combustor. The speed NH is the main control parameter of the gas generator.',
  facts: [['Connects', 'High-pressure turbine with impeller'], ['100 % NH', '31,150 rpm'], ['Maximum speed, short-term', '31,525 rpm'], ['Ground idle', '64.2 % NH'], ['Bearings', 'No. 4 (ball), No. 5 (roller)'], ['Speed sensors', '2']]
});
c.add(revolve([[1.418, 0.038], [1.418, 0.046], [1.845, 0.046], [1.845, 0.038]], { seg: 40 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'npt', name: 'Power turbine shaft (NPT)', ata: '72-00', color: 0x62c98f, spool: 3, anchor: [2.10, 0.021, 0], lift: 22,
  text: 'The innermost and longest of the three shafts. It runs from the power turbine at the rear through the hollow low-pressure shaft to in front of the compressor and hands the power over to the gearbox drive shaft there. Ball bearing No. 1 at the front locates it axially; roller bearings support it at the rear. Its speed is in a fixed ratio to propeller speed.',
  facts: [['Connects', 'Power turbine with gearbox'], ['Speed at 100 %', 'about 17,500 rpm (calculated)'], ['Ratio to the propeller', '17.16 : 1'], ['Thrust bearing', 'No. 1 (ball)']]
});
c.add(revolve([[0.945, 0.012], [0.945, 0.021], [2.14, 0.021], [2.16, 0.030], [2.30, 0.030], [2.31, 0.021], [2.345, 0.021], [2.345, 0.012]], { seg: 32 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'brg', name: 'Main bearings and sumps', ata: '72-00 / 79', color: 0xf3c44f, anchor: [1.385, 0.075, 0], lift: 30,
  text: 'Nine rolling bearings carry the three spools. The three ball bearings take the axial thrust, one per shaft. The six roller bearings allow for thermal growth of the shafts. The bearings sit in sealed compartments that are lubricated and cooled with oil. Carbon seals keep the oil in the compartments. Which shaft bearings No. 2, 2.5, 6 and 6.5 carry is assumed in the model.',
  facts: [['Ball bearings', 'No. 1 (power turbine), No. 3 (NL), No. 4 (NH)'], ['Roller bearings', 'No. 2, 2.5, 5, 6, 6.5 and 7'], ['Sumps', '2 and 2.5 · 3 and 4 · 5 · 6 and 6.5 · 7'], ['Seals', 'carbon seals: compartments 3 and 4 double, compartment 5 single'], ['No. 5', 'in front of the high-pressure turbine, inside the combustor']],
  parts: ['3 ball bearings', '6 roller bearings', 'Bearing support']
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2), g3 = c.spin(3), k = 1.75;
  bearing(c, g3, 0.972, 0.021 + 0.010 * k, 'B', 0.010, mIn, mOut, mB);      // Nr. 1
  bearing(c, g3, 1.012, 0.021 + 0.010 * k, 'R', 0.010, mIn, mOut, mB);      // Nr. 2
  bearing(c, g1, 1.050, 0.040 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 2.5
  bearing(c, g1, 1.386, 0.040 + 0.010 * k, 'B', 0.010, mIn, mOut, mB);      // Nr. 3
  bearing(c, g2, 1.455, 0.046 + 0.009 * k, 'B', 0.009, mIn, mOut, mB);      // Nr. 4
  bearing(c, g2, 1.745, 0.046 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 5
  bearing(c, g1, 1.995, 0.033 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 6
  bearing(c, g3, 2.065, 0.021 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 6.5
  bearing(c, g3, 2.330, 0.021 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 7
  const parts = [
    [[0.96, 0.056], [1.026, 0.056], [1.026, 0.064], [1.0, 0.064], [0.992, 0.088], [0.982, 0.088], [0.974, 0.064], [0.96, 0.064]],
    [[1.038, 0.0715], [1.062, 0.0715], [1.062, 0.079], [1.038, 0.079]],
    [[1.374, 0.075], [1.398, 0.075], [1.398, 0.083], [1.443, 0.083], [1.443, 0.0775], [1.467, 0.0775], [1.467, 0.0855], [1.41, 0.092], [1.397, 0.118], [1.386, 0.118], [1.386, 0.083], [1.374, 0.083]],
    [[1.733, 0.0775], [1.757, 0.0775], [1.757, 0.0855], [1.733, 0.0855]],
    [[1.983, 0.0645], [2.007, 0.0645], [2.007, 0.072], [2.053, 0.060], [2.053, 0.0525], [2.077, 0.0525], [2.077, 0.062], [2.042, 0.076], [2.046, 0.146], [2.034, 0.146], [2.03, 0.079], [1.983, 0.072]],
    [[2.318, 0.0525], [2.342, 0.0525], [2.342, 0.06], [2.337, 0.06], [2.352, 0.158], [2.34, 0.158], [2.325, 0.06], [2.318, 0.06]]
  ];
  c.add(merge(parts.map(p => revolve(p, { seg: 64 }))), c.ms(0x8b959d, { metal: 0.7, rough: 0.45 }));
})();
/* ====================== GONDEL ====================== */
const V3 = (s, y, z) => new T.Vector3(s, y, z);
/* Einlaufkanal: Mittellinie [s, y, halbe Höhe, halbe Breite]. Mund unter dem Spinner, Abzweig nach oben ins Lufteintrittsgehäuse (s 0,80 bis 0,99), dahinter Bypasskanal */
const DUCT = [[0.25, -0.32, 0.15, 0.26], [0.45, -0.325, 0.145, 0.26], [0.65, -0.36, 0.125, 0.26], [0.80, -0.405, 0.115, 0.255], [0.99, -0.425, 0.125, 0.25], [1.12, -0.50, 0.075, 0.22], [1.30, -0.535, 0.065, 0.21], [1.55, -0.565, 0.06, 0.20], [1.75, -0.62, 0.055, 0.19]];
function rrLoop(s, yc, hh, hw, n) {
  const row = [];
  for (let k = 0; k < n; k++) { const th = k / n * TAU, cs = Math.cos(th), sn = Math.sin(th); row.push(new T.Vector3(s, yc + hh * Math.sign(sn) * Math.pow(Math.abs(sn), 0.45), hw * Math.sign(cs) * Math.pow(Math.abs(cs), 0.45))); }
  return row;
}
c = comp({
  id: 'intake', name: 'Air intake with bypass duct', ata: '71-60', color: 0xcdd4da, anchor: [0.30, 0.12, 6], lift: 30,
  text: 'The air intake of the nacelle lies directly behind the propeller, below the spinner. The duct leads the air aft under the gearbox to the air inlet case of the engine, where it turns upwards. Heavy particles such as water, ice or small stones cannot follow this bend. They fly straight on into the bypass duct and leave the nacelle at the underside. Bypass doors at the end of the duct open this path, for example in icing conditions. Routing and cross-sections of the duct are approximated in the model.',
  facts: [['Position', 'below the spinner, behind the propeller plane'], ['Principle', 'Inertial separator with bypass duct'], ['Bypass doors', 'open for example in icing conditions'], ['Temperature sensor T1.8', 'in the intake, dual']],
  parts: ['Intake lip', 'Intake duct', 'Duct to the engine', 'Bypass duct']
});
(function () {
  const mD = c.ms(c.color, { metal: 0.25, rough: 0.45 }), N = 40, q = DUCT[0];
  c.add(shellGeo(ductGrid(DUCT, N, 32), -0.005, { holes: [{ i0: 12, i1: 16, k0: 6, k1: 14 }] }), mD);
  const lip = [[0.44, 0.048], [0.36, 0.05], [0.30, 0.048], [0.265, 0.04], [0.248, 0.026], [0.2415, 0.012], [0.243, 0.004], [0.25, 0]].map(p => rrLoop(p[0], q[1], q[2] + p[1], q[3] + p[1], N));
  c.add(shellGeo(lip, 0.004), c.ms(0xdfe4e8, { metal: 0.9, rough: 0.25 }));
  c.add(merge([boxS(0.206, 0.085, 0.006, 0.895, -0.2575, 0.203), boxS(0.206, 0.085, 0.006, 0.895, -0.2575, -0.203), boxS(0.006, 0.085, 0.412, 0.789, -0.2575, 0), boxS(0.006, 0.085, 0.412, 1.001, -0.2575, 0)]), mD);
})();

/* Gondelspanten: [s, Mitte y, Höhe oben, Höhe unten, halbe Breite, Formexponent, Verjüngung unten] */
const COWL = [[0.30, 0.30, 0.54, 0.86, 0.46, 0.80, 0.08], [0.60, 0.26, 0.58, 0.835, 0.49, 0.72, 0.07], [1.00, 0.18, 0.65, 0.78, 0.52, 0.66, 0.05], [1.50, 0.10, 0.72, 0.74, 0.54, 0.62, 0.03], [2.10, 0.06, 0.76, 0.76, 0.55, 0.60, 0], [2.75, 0.04, 0.78, 0.78, 0.55, 0.60, 0]];
const cowlAt = (function () { const f = [1, 2, 3, 4, 5, 6].map(j => curveFn(COWL.map(q => [q[0], q[j]]))); return s => f.map(fn => fn(s)); })();
c = comp({
  id: 'cowl', name: 'Nacelle cowling', ata: '71-10', color: 0xc8cfd6, anchor: [1.3, 0.83, 0], lift: 40,
  text: 'The nacelle under the wing encloses the engine. Its cowl doors open for maintenance. At the front a bulkhead meets the spinner, with the air intake below it. Behind the engine the nacelle becomes the bay of the main landing gear, which on the Dash 8-400 retracts into the nacelle. The model shows only the front part around the engine. The shape is approximated and the door joints are only suggested.',
  facts: [['Aircraft', 'De Havilland Canada Dash 8-400 (Q400)'], ['Engines', '2, one per wing'], ['Behind it', 'main landing gear bay'], ['Fire zones', 'watched by detector loops']],
  parts: ['Cowl doors', 'Front bulkhead']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.15, rough: 0.42 }), n = 72, L = [];
  for (let i = 0; i <= 24; i++) { const s = 0.30 + 2.45 * i / 24, q = cowlAt(s); L.push(eggLoop(s, q[0], q[1], q[2], q[3], q[4], n, q[5])); }
  c.add(shellGeo(L, 0.012), mS);
  /* Trennfugen der Verkleidungsklappen: nur angedeutet, Lage angenommen */
  const cp = (s, th) => { const q = cowlAt(s), cs = Math.cos(th), sn = Math.sin(th), f = Math.sign(sn) * Math.pow(Math.abs(sn), q[4]); return V3(s, q[0] + (sn >= 0 ? q[1] : q[2]) * f, q[3] * Math.sign(cs) * Math.pow(Math.abs(cs), q[4]) * (1 - q[5] * Math.pow(Math.max(0, -f), 1.5))); };
  const seams = [], line = (s0, s1, deg) => { const P = []; for (let i = 0; i <= 20; i++) P.push(cp(lerp(s0, s1, i / 20), deg * PI / 180)); seams.push(pipeGeo(P, 0.0035, { rs: 6, seg: 40 })); };
  const hoop = (s, d0, d1) => { const P = []; for (let i = 0; i <= 48; i++) P.push(cp(s, lerp(d0, d1, i / 48) * PI / 180)); seams.push(pipeGeo(P, 0.0035, { rs: 6, seg: 96 })); };
  line(0.34, 2.72, 60); line(0.34, 2.72, 120); line(1.04, 2.72, 270);
  hoop(1.04, -90, 270); hoop(1.98, -90, 270);
  c.add(merge(seams), c.mp(0x7d868e, { metal: 0.2, rough: 0.6 }));
  /* Stirnwand hinter dem Spinner mit Ausschnitten für die Propellerwelle und den Einlauf */
  const shp = new T.Shape(), q0 = cowlAt(0.30), h1 = new T.Path(), h2 = new T.Path();
  eggLoop(0, q0[0], q0[1] - 0.006, q0[2] - 0.006, q0[3] - 0.006, q0[4], n, q0[5]).forEach((p, i) => { if (i) shp.lineTo(p.z, p.y); else shp.moveTo(p.z, p.y); });
  rrLoop(0, DUCT[0][1], DUCT[0][2] + 0.047, DUCT[0][3] + 0.047, 40).forEach((p, i) => { if (i) h1.lineTo(p.z, p.y); else h1.moveTo(p.z, p.y); });
  h2.absarc(0, HP, 0.135, 0, TAU, true);
  shp.holes.push(h1, h2);
  const bh = new T.ExtrudeGeometry(shp, { depth: 0.008, bevelEnabled: false, curveSegments: 24 }); bh.rotateY(PI / 2); bh.translate(0.292, 0, 0);
  c.add(bh, mS);
})();

c = comp({
  id: 'jet', name: 'Exhaust duct', ata: '78-10', color: 0x7e7872, anchor: [3.0, 0.293, 0], lift: 30,
  text: 'The exhaust duct of the nacelle begins at the rear flange of the engine. It leads the exhaust jet aft into the open. The model shows only the front piece as a stub.',
  facts: [['Belongs to', 'the aircraft nacelle'], ['Exhaust temperature', 'several hundred degrees']]
});
c.add(revolve(casePts(curveFn([[2.62, 0.300], [2.9, 0.294], [3.3, 0.276]], true), 2.624, 3.30, 0.004, [[2.632, 0.016, 0.012]], 10), {}), c.ms(c.color, { metal: 0.7, rough: 0.5 }));

c = comp({
  id: 'mounts', name: 'Engine mount', ata: '71-20', color: 0xc9a25a, anchor: [1.3, 0.72, 0.9], lift: 30, label: false,
  text: 'A tubular frame connects the engine to the nacelle structure and carries propeller thrust, weight and torque into the wing. Rubber-metal elements at the attachment points keep propeller and engine vibration away from the airframe. The mount is strongly simplified in the model: the position of the attachment points and tubes is assumed.',
  facts: [['Task', 'carry propeller thrust, weight and torque'], ['Vibration damping', 'elastic mounts'], ['Shown', 'simplified, layout assumed']],
  parts: ['Attachment points on the gearbox', 'Tubes', 'Rear frame']
});
(function () {
  const L = [], tube = (a, b, r) => L.push(pipeGeo([a, b], r || 0.02, { seg: 2, rs: 10 }));
  [1, -1].forEach(k => {
    L.push(cylS(0.045, 0.05, 0.70, 0.30, 0.335 * k, 16));
    tube(V3(0.70, 0.30, 0.36 * k), V3(1.95, 0.50, 0.40 * k)); tube(V3(0.70, 0.30, 0.36 * k), V3(1.95, -0.15, 0.42 * k)); tube(V3(0.70, 0.725, 0), V3(1.95, 0.66, 0.2 * k));
    tube(P3(1.70, 0.36, 12 - 2 * k), V3(1.70, 0.46, 0.389 * k), 0.014);
    L.push(boxAt(0.05, 0.03, 0.06, 1.70, 0.365, 12 - 2 * k));
  });
  L.push(cylS(0.04, 0.05, 0.70, 0.715, 0, 16));
  L.push(pipeGeo([V3(1.95, -0.15, 0.42), V3(1.95, 0.2, 0.44), V3(1.95, 0.50, 0.40), V3(1.95, 0.66, 0.2), V3(1.95, 0.69, 0), V3(1.95, 0.66, -0.2), V3(1.95, 0.50, -0.40), V3(1.95, 0.2, -0.44), V3(1.95, -0.15, -0.42)], 0.022, { rs: 10, seg: 40 }));
  c.add(merge(L), c.ms(c.color, { metal: 0.85, rough: 0.35 }));
})();
/* ====================== FLANSCHVERSCHRAUBUNGEN ====================== */
(function () {
  const B = (id, s, r, n, o) => bolts(byId[id], s, r, n, o);
  B('inletcase', 0.995, 0.296, 36, { size: 0.0034, len: 0.02 });
  B('lpc', 1.046, fTipC(1.046) + 0.008 + 0.009, 36, { size: 0.0032, len: 0.022 });
  B('lpc', 1.324, fTipC(1.324) + 0.008 + 0.009, 36, { size: 0.0032, len: 0.022 });
  B('icc', 1.336, fTipC(1.336) + 0.009 + 0.009, 36, { size: 0.0032, len: 0.022 });
  B('icc', 1.502, 0.199, 40, { size: 0.0034, len: 0.024 });
  B('comb', 2.022, 0.345 + 0.008 + 0.01, 60, { size: 0.0036, len: 0.036 });
  B('tsc', 2.094, fTipT(2.094) + 0.008 + 0.009, 48, { size: 0.0034, len: 0.022 });
  B('pt', 2.106, fTipT(2.106) + 0.0125 + 0.009, 48, { size: 0.0034, len: 0.022 });
  B('pt', 2.274, fTipT(2.274) + 0.0125 + 0.009, 48, { size: 0.0034, len: 0.022 });
  B('exh', 2.286, fTipT(2.286) + 0.007 + 0.009, 48, { size: 0.0034, len: 0.022 });
  B('exh', 2.612, fTipT(2.612) + 0.007 + 0.01, 48, { size: 0.0036, len: 0.03 });
})();
/* ====================== ANBAUGERÄTE UND SYSTEME ====================== */
c = comp({
  id: 'agb', name: 'Accessory gearbox with tower shaft', ata: '72-60', color: 0x7f8b97, anchor: [1.145, 0.442, 0], lift: 30, label: false,
  text: 'The accessory gearbox sits on top of the low-pressure compressor case. It is driven by the high-pressure shaft: a pair of bevel gears in front of the impeller turns the tower shaft, which runs upwards through a strut of the intercompressor case, and an angle gearbox turns the drive forwards. The fuel metering unit with the fuel pump, the oil pumps, the starter-generator and the permanent magnet alternator, which powers the engine control, are mounted on it.',
  facts: [['Abbreviation', 'Accessory gearbox (AGB)'], ['Position', 'on top of the low-pressure compressor case'], ['Drive', 'high-pressure shaft through tower shaft and angle gearbox'], ['Teeth', 'spiral bevel gears'], ['Driven units', 'FMU with fuel pump, oil pumps, starter-generator, PMA']],
  parts: ['Bevel gear on the high-pressure shaft', 'Tower shaft', 'Angle gearbox', 'Gearbox housing', 'Permanent magnet alternator (PMA)']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 });
  c.add(loftGeo([{ s: 1.07, y0: 0.245, y1: 0.42, w: 0.2 }, { s: 1.085, y0: 0.232, y1: 0.44, w: 0.225 }, { s: 1.205, y0: 0.232, y1: 0.44, w: 0.225 }, { s: 1.22, y0: 0.245, y1: 0.42, w: 0.2 }], 28), mG);
  c.add(merge([boxS(0.07, 0.075, 0.09, 1.432, 0.232, 0), cylS(0.03, 0.02, 1.39, 0.247, 0, 14)]), mG);                                     // Winkelgetriebe
  c.add(merge([pipeGeo([V3(1.432, 0.078, 0), V3(1.432, 0.20, 0)], 0.009, { seg: 2 }), pipeGeo([V3(1.40, 0.247, 0), V3(1.22, 0.30, 0)], 0.015, { seg: 2 })]), mSh);
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[1.424, 0.046], [1.424, 0.064], [1.436, 0.074], [1.442, 0.074], [1.442, 0.046]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  c.add(latheS([[-0.05, 0.02], [-0.046, 0.042], [-0.004, 0.042], [0, 0.05]], 1.07, 0.345, 0.115, 16), c.ms(0x6f7c88, { metal: 0.7, rough: 0.4 }));   // PMA
})();

c = comp({
  id: 'start', name: 'Starter-Generator', ata: '80 / 24', color: 0xf08a3c, anchor: [1.34, 0.435, 0.51], lift: 30, label: false,
  text: 'The engine is started electrically; it does not need an APU for this. The DC starter-generator on the accessory gearbox turns the high-pressure spool up through the tower shaft. The control switches the ignition on and releases fuel. If the mixture does not light within 16 seconds, it aborts the start. At 50 % NH starter and ignition switch off, and the engine accelerates to idle by itself. After that the same unit works as a generator for the DC electrical system.',
  facts: [['Type', 'Gleichstrom-Starter-Generator'], ['Position', 'on the accessory gearbox'], ['Ignition and fuel', 'from 8 % NH'], ['Starter and ignition off', 'at 50 % NH'], ['Start abort', 'no light-up after 16 s'], ['Ground idle', '64.2 % NH (about 20,000 rpm)']],
  parts: ['Starter-Generator', 'Junction box', 'Cables']
});
(function () {
  c.add(merge([latheS([[0, 0.05], [0.004, 0.064], [0.02, 0.064], [0.024, 0.075], [0.21, 0.075], [0.22, 0.066], [0.265, 0.066], [0.275, 0.04]], 1.22, 0.345, -0.115, 24), boxS(0.07, 0.03, 0.06, 1.33, 0.432, -0.115)]), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  c.add(pipeGeo([[1.365, 0.455, 0.49], [1.6, 0.50, 0.6], [2.0, 0.60, 0.7], [2.6, 0.64, 0.7]], 0.011), c.mp(c.color, { metal: 0.3, rough: 0.6 }));
})();

c = comp({
  id: 'fadec', name: 'Engine control (FADEC)', ata: '73-20', color: 0x45525f, anchor: [0.895, 0.377, 8.3], lift: 34, label: false,
  text: 'The full authority digital engine control has two channels that monitor each other. It turns the power lever position into a shaft power and meters the fuel for it. It runs the start, controls the compressor bleed-off valves and protects the engine against too high speed, torque and temperature. In operation a dedicated permanent magnet alternator on the accessory gearbox powers the computer. It exchanges data with the propeller control all the time.',
  facts: [['Position', 'on the left of the air inlet case'], ['Design', '2 channels'], ['Power supply', 'PMA from about 20 % NH, below that aircraft power'], ['Overspeed protection', 'shutdown at 108 % NH'], ['Power ratings', 'MTOP, NTOP, MCL, MCR']],
  parts: ['Two-channel computer', 'Connectors', 'Wiring harness']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), b = [boxAt(0.22, 0.06, 0.24, 0.895, 0.345, 8.3)], k = [];
  for (let i = -3; i <= 3; i++) b.push(boxAt(0.19, 0.012, 0.012, 0.895, 0.381, 8.3 + i * 0.1));
  for (let i = -1; i <= 1; i++) k.push(cylAt(0.016, 0.03, 0.772, 0.345, 8.3 + i * 0.2));
  c.add(merge(b), mB); c.add(merge(k), c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 }));
  c.add(pipeGeo([[1.008, 0.345, 8.3], [1.2, 0.30, 8.0], [1.45, 0.28, 7.8], [1.6, 0.33, 7.9]], 0.008, { rs: 6 }), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Oil system', ata: '79', color: 0xe3b53a, anchor: [1.2, 0.352, 6.6], lift: 30, label: false,
  text: 'A common oil system lubricates and cools the engine bearings, the reduction gearbox and the accessory gearbox. The same oil is also the hydraulic fluid for the propeller pitch change. The oil tank is cast into the bottom of the low-pressure compressor case. The pumps on the accessory gearbox push the oil to the consumers and suck it out of the bearing compartments again. In the heat exchanger on the left of the compressor case the oil gives heat to the fuel. Magnetic chip detectors collect metal particles from the oil; in maintenance they show early whether bearings or gears are being damaged.',
  facts: [['Oil tank', 'at the bottom of the low-pressure compressor case'], ['Total oil quantity', '24.9 litres'], ['Oil type', 'PWA 521 type II'], ['Heat exchanger', 'fuel-oil heat exchanger, on the left of the compressor case'], ['Magnetic chip detector', 'engine, gearbox, AC generator']],
  parts: ['Oil tank', 'Oil pumps', 'Fuel-oil heat exchanger', 'Oil pipes']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 });
  c.add(revolve([[1.10, 0.200], [1.31, 0.200], [1.33, 0.22], [1.33, 0.33], [1.31, 0.35], [1.10, 0.35], [1.08, 0.33], [1.08, 0.22]], { a0: 4.7 * H2R, a1: 7.3 * H2R, seg: 12 }), mT);
  c.add(merge([
    latheAt([[0, 0.02], [0.01, 0.02], [0.012, 0.027], [0.028, 0.027], [0.03, 0.01]], 1.2, 0.349, 7.0, { ax: 'r', seg: 14 }),
    latheAt([[-0.1, 0.02], [-0.095, 0.04], [-0.085, 0.046], [0.085, 0.046], [0.095, 0.04], [0.1, 0.02]], 1.21, 0.255, 8.6),
    latheS([[-0.06, 0.02], [-0.056, 0.045], [-0.004, 0.045], [0, 0.052]], 1.07, 0.345, -0.115, 16)
  ]), c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 }));
  const P = [];
  P.push(pipeGeo([[1.15, 0.352, 4.85], [1.10, 0.335, 4.0], [1.06, 0.31, 3.0], [1.035, 0.31, 2.0], [1.028, 0.34, 1.2], [1.03, 0.362, 0.75]], 0.012));     // Tank -> Pumpen
  P.push(pipeGeo([[1.02, 0.37, 0.5], [1.03, 0.47, 0.0], [1.05, 0.41, 11.0], [1.08, 0.32, 10.0], [1.11, 0.275, 9.2], [1.12, 0.262, 8.8]], 0.011));       // Pumpen -> Wärmetauscher
  P.push(pipeGeo([[1.31, 0.262, 8.6], [1.40, 0.24, 7.6], [1.455, 0.215, 6.6], [1.43, 0.18, 6.0]], 0.009));                                               // -> Lager 3 und 4
  P.push(pipeGeo([[1.455, 0.215, 6.6], [1.6, 0.30, 6.8], [1.8, 0.385, 6.7], [2.0, 0.385, 6.6], [2.06, 0.33, 6.5], [2.2, 0.33, 6.5], [2.38, 0.33, 6.4], [2.43, 0.318, 6.25]], 0.008));   // -> Lager hinten
  P.push(pipeGeo([[1.11, 0.262, 8.75], [1.08, 0.30, 9.4], [1.0, 0.335, 9.75], [0.85, 0.335, 9.8], [0.77, 0.30, 9.9], [0.75, 0.25, 10.2]], 0.01));        // -> Untersetzungsgetriebe
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Fuel system', ata: '73', color: 0xd13a3a, anchor: [1.305, 0.432, 11.47], lift: 30, label: false,
  text: 'The fuel metering unit (FMU) on the accessory gearbox contains a two-stage pump and the metering valve controlled by the engine computer. On the way the fuel is warmed by the oil in the heat exchanger and filtered. The flow divider under the gas generator case feeds two manifolds that carry the twelve combustor nozzles. Each nozzle has two circuits: one for the start and a second for high power. At shutdown a small reservoir draws the rest out of the manifolds, so that nothing drips and cokes.',
  facts: [['Fuel metering unit (FMU)', 'on the accessory gearbox, with two-stage pump'], ['Filter', '10 µm'], ['Flow divider', 'under the gas generator case'], ['Manifolds', '2'], ['Nozzles', '12 with two circuits each'], ['Purge reservoir', '33 cm³']],
  parts: ['Fuel metering unit (FMU)', 'Fuel-oil heat exchanger', 'Filter', 'Flow divider', '2 manifolds']
});
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 });
  c.add(merge([boxS(0.15, 0.14, 0.13, 1.305, 0.345, 0.115), cylS(0.045, 0.05, 1.405, 0.345, 0.115, 16), boxS(0.05, 0.04, 0.05, 1.30, 0.435, 0.115),
    boxAt(0.10, 0.055, 0.08, 1.87, 0.392, 6), cylAt(0.018, 0.05, 1.87, 0.435, 6, { ax: 'r', seg: 10 })]), mU);
  const P = [];
  P.push(pipeGeo([[2.7, 0.62, 11.3], [2.2, 0.58, 11.3], [1.8, 0.52, 11.25], [1.55, 0.47, 11.2], [1.44, 0.40, 11.35]], 0.014));                  // vom Flugzeug zur FMU
  P.push(pipeGeo([[1.30, 0.325, 10.9], [1.27, 0.285, 10.0], [1.25, 0.268, 9.3], [1.24, 0.262, 8.9]], 0.011));                                    // -> Wärmetauscher
  P.push(pipeGeo([[1.16, 0.262, 8.9], [1.19, 0.285, 9.8], [1.24, 0.315, 10.6], [1.26, 0.33, 10.9]], 0.011));                                     // zurück zur FMU
  P.push(pipeGeo([[1.43, 0.33, 11.0], [1.50, 0.30, 10.3], [1.58, 0.30, 9.3], [1.68, 0.385, 8.3], [1.78, 0.40, 7.2], [1.83, 0.40, 6.4]], 0.011)); // dosierter Kraftstoff zum Verteilventil
  P.push(pipeGeo([[1.92, 0.40, 5.9], [2.0, 0.40, 5.9], [2.045, 0.375, 5.9], [2.052, 0.30, 5.9]], 0.007));
  P.push(pipeGeo([[1.92, 0.40, 6.1], [2.01, 0.405, 6.1], [2.058, 0.385, 6.1], [2.064, 0.313, 6.1]], 0.007));
  P.push(torusAt(0.296, 0.005, 2.052, { seg: 72, rs: 6 }), torusAt(0.309, 0.005, 2.064, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  ring(c.stat, cylAt(0.0035, 0.036, 2.052, 0.281, 0, { ax: 'r', seg: 6 }), mP, 12);
})();

c = comp({
  id: 'ign', name: 'Ignition system', ata: '74', color: 0xa173e0, anchor: [1.93, 0.40, 7.5], lift: 30, label: false,
  text: 'Two igniter plugs reach into the combustor liner. Each is supplied with high voltage by an exciter through a shielded lead. Ignition is used only during the start: at 50 % NH the control switches it off again, and the flame keeps burning by itself. The position of exciters and plugs is assumed in the model.',
  facts: [['Igniter plugs', '2'], ['Ignition off', 'at 50 % NH'], ['Control', 'by the engine computer']],
  parts: ['Exciters', 'Ignition leads', 'Igniter plugs']
});
(function () {
  const ig = [[-0.05, 0.005], [-0.045, 0.009], [0.012, 0.009], [0.014, 0.016], [0.04, 0.016], [0.042, 0.01], [0.055, 0.01]];
  c.add(merge([boxAt(0.11, 0.05, 0.08, 1.585, 0.264, 7.6), boxAt(0.11, 0.05, 0.08, 1.585, 0.264, 4.4), latheAt(ig, 1.93, 0.345, 7.5, { ax: 'r', seg: 10 }), latheAt(ig, 1.93, 0.345, 4.5, { ax: 'r', seg: 10 })]), c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }));
  c.add(merge([pipeGeo([[1.64, 0.275, 7.6], [1.72, 0.39, 7.55], [1.85, 0.412, 7.5], [1.93, 0.405, 7.5]], 0.007, { rs: 6 }), pipeGeo([[1.64, 0.275, 4.4], [1.72, 0.39, 4.45], [1.85, 0.412, 4.5], [1.93, 0.405, 4.5]], 0.007, { rs: 6 })]), c.mp(c.color, { metal: 0.5, rough: 0.4 }));
})();

c = comp({
  id: 'bleed', name: 'Bleed air and bleed valves', ata: '36 / 75', color: 0x9cc4e4, anchor: [2.0, 0.578, 1.2], lift: 40, label: false,
  text: 'The aircraft takes compressed air for air conditioning, pressurisation and de-icing from the engine. There are two ports for this: one behind the low-pressure compressor (P2.7) and one behind the high-pressure compressor (P3). Both lead into the same duct. At high power the low-pressure port is enough, protected by a check valve. At low power the shut-off valve of the high-pressure port opens. Two bleed-off valves (HBOV) on the low-pressure compressor have a different job: at low power and during rapid power changes they let air escape and so keep the compressor away from the surge line. The position of the valves is assumed in the model.',
  facts: [['Low-pressure port', 'P2.7, with check valve'], ['High-pressure port', 'P3, with shut-off valve'], ['Maximum extraction', '6 % (low pressure), 10 % (high pressure)'], ['Bleed-off valves (HBOV)', 'at stations 2.2 and 2.7'], ['Controlled by', 'Engine control (FADEC)']],
  parts: ['Low-pressure duct with check valve', 'High-pressure duct with shut-off valve', 'Common duct to the aircraft', '2 bleed-off valves']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const pLP = [[1.365, 0.178, 1.5], [1.40, 0.27, 1.5], [1.50, 0.37, 1.5], [1.62, 0.44, 1.45]], pHP = [[1.80, 0.353, 1.9], [1.80, 0.42, 1.8], [1.84, 0.485, 1.6], [1.92, 0.535, 1.28]];
  const pC = [[1.62, 0.44, 1.45], [1.75, 0.50, 1.35], [2.0, 0.55, 1.2], [2.4, 0.58, 1.1], [2.72, 0.59, 1.0]];
  c.add(merge([pipeGeo(pLP, 0.024, { rs: 10 }), pipeGeo(pHP, 0.02, { rs: 10 }), pipeGeo(pC, 0.028, { rs: 10 })]), mP);
  const hb = [[0, 0.02], [0.005, 0.031], [0.045, 0.031], [0.05, 0.022], [0.078, 0.022], [0.08, 0.026], [0.086, 0.026]];
  c.add(merge([valveOn(pLP, { s: 1.47 }, 0.024, { dir: 'aft' }), valveOn(pHP, 0.55, 0.02, { dir: 'aft' }),
    latheAt(hb, 1.142, fTipC(1.142) + 0.017, 2.4, { ax: 'r', seg: 14 }), latheAt(hb, 1.354, fTipC(1.354) + 0.009, 2.6, { ax: 'r', seg: 14 })]), mV);
})();

c = comp({
  id: 'propctl', name: 'Propeller control', ata: '61-20', color: 0x58c4dc, anchor: [1.035, 0.661, 0.68], lift: 30, label: false,
  text: 'The propeller electronic control (PEC) is a computer of its own. It commands the propeller control unit (PCU) on the gearbox, which meters the oil pressure for pitch change in the hub. In flight it holds the selected speed to within one revolution per minute and synchronises the blade positions of both propellers, which lowers the noise in the cabin. There is no mechanical link to the cockpit. An independent overspeed governor steps in if the propeller turns too fast. If an engine fails during take-off, the automatic system feathers the propeller; an electric auxiliary pump is also available for this.',
  facts: [['Propeller electronic control (PEC)', 'electronic, position assumed in the model'], ['Propeller control unit (PCU)', 'hydromechanical, driven by the gearbox'], ['Speed governing', 'to within ± 1 rpm'], ['Synchrophasing', 'to within ± 1°'], ['Overspeed governor', 'with flyweights, acts at about 105 %'], ['Auxiliary feathering pump', 'electric, 28 V DC, behind the gearbox'], ['Selectable speeds', '1,020, 900 and 850 rpm']],
  parts: ['Propeller electronic control (PEC)', 'Propeller control unit (PCU)', 'Overspeed governor', 'Auxiliary pump']
});
(function () {
  const mU = c.ms(0x3d95aa, { metal: 0.6, rough: 0.42 });
  c.add(merge([boxS(0.17, 0.10, 0.20, 1.035, 0.57, -0.23), cylS(0.014, 0.03, 0.936, 0.57, -0.18, 10), cylS(0.014, 0.03, 0.936, 0.57, -0.28, 10)]), c.ms(0x2f5f6b, { metal: 0.5, rough: 0.5 }));
  c.add(merge([
    latheS([[0, 0.05], [0.018, 0.05], [0.022, 0.043], [0.095, 0.043], [0.105, 0.03], [0.13, 0.03]], 0.747, HP, 0),
    latheS([[0, 0.036], [0.07, 0.036], [0.08, 0.025], [0.095, 0.025]], 0.767, HP - 0.02, 0.215, 16),
    latheS([[0, 0.034], [0.05, 0.034], [0.054, 0.04], [0.12, 0.04], [0.13, 0.025]], 0.767, HP - 0.02, -0.215, 16)
  ]), mU);
  c.add(merge([pipeGeo([V3(0.95, 0.55, -0.16), V3(0.91, 0.47, -0.07), V3(0.875, 0.41, -0.02)], 0.006, { rs: 6 }), pipeGeo([V3(0.95, 0.53, -0.26), V3(0.92, 0.42, -0.25), V3(0.895, 0.37, -0.225)], 0.006, { rs: 6 })]), c.mp(c.color, { metal: 0.3, rough: 0.6 }));
})();

c = comp({
  id: 'rgbacc', name: 'AC generator and hydraulic pump', ata: '24 / 29', color: 0x5d7fa8, anchor: [0.89, 0.616, 11.47], lift: 30, label: false,
  text: 'Two aircraft units are driven not by the gas generator but by the reduction gearbox, so they turn with the propeller: the AC generator and the hydraulic pump. The generator supplies alternating current whose frequency varies with propeller speed. The pump supplies one of the hydraulic systems of the aircraft.',
  facts: [['Position', 'rear face of the reduction gearbox'], ['Drive', 'gearbox, turns with the propeller'], ['AC generator', 'own magnetic chip detector in the oil']],
  parts: ['AC generator', 'Hydraulic pump', 'Hydraulic lines']
});
(function () {
  c.add(latheS([[0, 0.045], [0.004, 0.062], [0.02, 0.062], [0.024, 0.072], [0.20, 0.072], [0.21, 0.06], [0.245, 0.06], [0.255, 0.035]], 0.767, HP + 0.14, 0.17, 24), c.ms(c.color, { metal: 0.6, rough: 0.4 }));
  c.add(latheS([[0, 0.04], [0.004, 0.052], [0.018, 0.052], [0.022, 0.046], [0.11, 0.046], [0.12, 0.032], [0.15, 0.032]], 0.767, HP + 0.14, -0.17, 20), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(merge([pipeGeo([V3(0.905, 0.50, -0.2), V3(1.0, 0.46, -0.36), V3(1.3, 0.50, -0.43), V3(1.8, 0.57, -0.45)], 0.01), pipeGeo([V3(0.905, 0.535, -0.2), V3(1.0, 0.50, -0.375), V3(1.3, 0.54, -0.44), V3(1.8, 0.61, -0.455)], 0.008)]), c.mp(0x8a8f96, { metal: 0.6, rough: 0.4 }));
})();

c = comp({
  id: 'sens', name: 'Sensors', ata: '77 / 73-21', color: 0xff4fa3, anchor: [2.09, 0.305, 0.75], lift: 34, label: false,
  text: 'For each engine the cockpit shows torque (TRQ), propeller speed (NP), inter-turbine temperature (ITT), the speeds NH and NL and the fuel flow. The most important values are measured twice. The temperature is not measured at the combustor exit, where it would be too hot, but further aft between the turbines. In the model the ring of probes sits in the transition duct in front of the power turbine. The T1.8 sensor in the intake gives the engine computer the air temperature from which it calculates the allowed power. The position of most sensors is assumed in the model.',
  facts: [['T1.8', 'intake, dual resistance sensor'], ['NH-Geber', '2, magnetic'], ['ITT-Grenze', '880 °C, short-term 920 °C'], ['Take-off torque limit', '106 %'], ['Others', 'NL, P3, oil temperature, chip detectors']],
  parts: ['T1.8', 'NH-Geber', 'NL-Geber', 'Torque sensor', 'ITT probes', 'P3-Geber']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const t18 = c.add(merge([boxS(0.03, 0.055, 0.012, 0.55, -0.232, 0.08), boxS(0.035, 0.025, 0.035, 0.55, -0.188, 0.08)]), mS);          // T1.8 (sitzt im Einlaufkanal)
  c.dep = [{ o: t18, host: 'intake' }];
  const L = [];
  L.push(boxS(0.03, 0.03, 0.03, 1.13, 0.455, 0.05), boxS(0.03, 0.03, 0.03, 1.13, 0.455, -0.05));                                         // NH A und B
  L.push(cylAt(0.007, 0.05, 1.075, 0.212, 10.6, { ax: 'r', seg: 8 }), boxAt(0.03, 0.026, 0.03, 1.075, 0.248, 10.6));                    // NL
  [4.4, 7.6].forEach(h => L.push(cylAt(0.007, 0.075, 0.7185, 0.087, h, { ax: 'r', seg: 8 }), boxAt(0.03, 0.026, 0.03, 0.7185, 0.136, h)));   // Drehmoment A und B
  L.push(cylAt(0.012, 0.03, 1.86, 0.37, 1.0, { ax: 'r', seg: 8 }));                                                                      // P3
  L.push(boxAt(0.03, 0.026, 0.03, 1.33, 0.262, 8.6));                                                                                    // Öltemperatur
  L.push(cylAt(0.01, 0.03, 0.52, 0.108, 6, { ax: 'r', seg: 8 }), cylAt(0.01, 0.03, 1.2, 0.36, 5.2, { ax: 'r', seg: 8 }));               // Magnetstopfen
  c.add(merge(L), mS);
  const rT = fTipT(2.09);
  ringAt(c.stat, merge([cylAt(0.005, 0.07, 2.09, rT - 0.012, 0, { ax: 'r', seg: 6 }), boxAt(0.02, 0.022, 0.026, 2.09, rT + 0.032, 0)]), mS, [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25]);
  c.add(torusAt(rT + 0.044, 0.004, 2.094, { seg: 72, rs: 5 }), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Fire detection', ata: '26', color: 0xff8c5a, anchor: [1.98, 0.42, 9], lift: 30, label: false,
  text: 'Thin helium-filled detector tubes watch the fire zones of the nacelle. If one spot gets too hot, the pressure in the tube rises and triggers the fire warning in the cockpit. Each engine has three loops: one for the engine zone, one for the wing leading edge zone and one for the landing gear bay. Two bottles in the left wing root are ready for extinguishing and can be discharged into either engine. The routing of the loops is assumed in the model.',
  facts: [['Detector loops', '3 per engine'], ['Zones', 'engine, wing leading edge, landing gear bay'], ['Principle', 'helium-filled detector tube with pressure switch'], ['Extinguisher bottles', '2, in the left wing root']],
  parts: ['Detector loops in the engine bay', 'Connections']
});
(function () {
  const P = [pipeGeo(arc(1.98, 0.42, 7.2, 16.8, 34), 0.0035, { rs: 5 })];
  [5.35, 6.65].forEach(h => P.push(pipeGeo([[1.12, 0.385, h], [1.5, 0.42, h], [1.9, 0.455, h], [2.25, 0.42, h]], 0.0035, { rs: 5 })));
  c.add(merge(P), c.mp(c.color, { metal: 0.4, rough: 0.4 }));
  c.add(merge([boxAt(0.04, 0.02, 0.03, 1.98, 0.42, 7.15), boxAt(0.04, 0.02, 0.03, 1.10, 0.385, 5.35), boxAt(0.04, 0.02, 0.03, 1.10, 0.385, 6.65)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();
/* ====================== BEDIENUNG, SIMULATION, DARSTELLUNG ====================== */
const $ = id => document.getElementById(id);
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const PHONE = window.matchMedia ? window.matchMedia('(max-width: 820px)') : { matches: false };
const TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
const S = { wedge: 180, cutRot: false, ax: null, explode: 0, exTo: null, lbl: 'teile', lblSys: false, flow: true, sel: null, selT: 0, rotOnly: false, iso: null, preset: 'cut', fitAll: false };
let dirty = true;
const fmt = (x, d) => { const p = Math.abs(x).toFixed(d || 0).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (x < 0 ? '−' : '') + p.join('.'); };
const hex = n => '#' + ('00000' + n.toString(16)).slice(-6);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const _v = new T.Vector3(), _m4b = new T.Matrix4(), _col = new T.Color(), _sph = new T.Spherical();

const CATS = [
  ['Propeller and gearbox', ['spinner', 'blades', 'hub', 'rgb', 'gears', 'tq']],
  ['Compressors and combustor', ['inletcase', 'lpc', 'icc', 'hpc', 'comb']],
  ['Turbines and exhaust', ['hpt', 'lpt', 'tsc', 'pt', 'exh']],
  ['Shafts and bearings', ['nl', 'nh', 'npt', 'brg']],
  ['Nacelle and mounts', ['intake', 'cowl', 'jet', 'mounts']],
  ['Accessories and systems', ['agb', 'start', 'fadec', 'oil', 'fuel', 'ign', 'bleed', 'propctl', 'rgbacc', 'sens', 'fire']]
];
const SHORT = { hub: 'Propeller hub', rgb: 'Reduction gearbox', gears: 'Gears', tq: 'Drive shaft', icc: 'Intermediate case', hpc: 'Centrifugal compressor', comb: 'Combustor', tsc: 'Turbine support case', nl: 'NL shaft', nh: 'NH shaft', npt: 'NPT shaft', brg: 'Bearings', intake: 'Air intake', cowl: 'Nacelle', agb: 'Accessory gearbox', fadec: 'Control unit', bleed: 'Bleed air', rgbacc: 'Generator and hydraulic pump', mounts: 'Engine mount', ign: 'Ignition' };
CATS.forEach(g => g[1].forEach(id => { byId[id].cat = g[0]; }));

/* ---------- Bauteile vorbereiten ---------- */
scene.updateMatrixWorld(true);
const rMax = b => Math.max(Math.hypot(b.max.y, b.max.z), Math.hypot(b.min.y, b.min.z), Math.hypot(b.max.y, b.min.z), Math.hypot(b.min.y, b.max.z));
function compBox(c) {
  const box = new T.Box3(), tmp = new T.Box3();
  c.g.traverse(o => {
    if (!o.isMesh || o.userData.nopick || o.userData.dep) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox, e = o.matrixWorld.elements;
    /* Kränze drehen um ihre eigene Achse, die nicht die Triebwerksachse sein muss (Propeller, Vorgelegewellen) */
    if (o.isInstancedMesh && o.count > 2) { const R = rMax(b); tmp.min.set(b.min.x + e[12], e[13] - R, e[14] - R); tmp.max.set(b.max.x + e[12], e[13] + R, e[14] + R); }
    else tmp.copy(b).applyMatrix4(o.matrixWorld);
    box.union(tmp);
  });
  return box;
}
/* Stützpunkte der Aussenform für das Einpassen der Kamera: Drehkörper als Kreise, alles andere als ausgedünnte Eckpunkte */
function compPts(c) {
  const out = [], v = new T.Vector3(), BINS = 10;
  const circle = (x, R, y0, z0) => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; out.push(x, y0 + R * Math.cos(a), z0 + R * Math.sin(a)); } };
  c.g.traverse(o => {
    if (!o.isMesh || o.userData.nopick || o.userData.dep) return;
    const g = o.geometry, pa = g.attributes.position, n = pa.count; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox, e = o.matrixWorld.elements;
    if (o.isInstancedMesh && o.count > 5) { const R = rMax(b); circle(b.min.x + e[12], R, e[13], e[14]); circle(b.max.x + e[12], R, e[13], e[14]); return; }
    if (o.isInstancedMesh) {
      const st = Math.max(1, Math.floor(n / 40));
      for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, _m4b); _m4b.premultiply(o.matrixWorld); for (let i = 0; i < n; i += st) { v.fromBufferAttribute(pa, i).applyMatrix4(_m4b); out.push(v.x, v.y, v.z); } }
      return;
    }
    const sy = b.max.y - b.min.y, sz = b.max.z - b.min.z, pure = Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) < 1e-6;      // nur verschoben, nicht gedreht
    if (pure && Math.abs(b.min.y + b.max.y) < 0.06 * sy + 0.01 && Math.abs(b.min.z + b.max.z) < 0.06 * sz + 0.01 && Math.abs(sy - sz) < 0.1 * sy + 0.01) {
      const R = new Float32Array(BINS), L = (b.max.x - b.min.x) || 1e-6;
      for (let i = 0; i < n; i++) { const k = Math.min(BINS - 1, ((pa.getX(i) - b.min.x) / L * BINS) | 0), r = Math.hypot(pa.getY(i), pa.getZ(i)); if (r > R[k]) R[k] = r; }
      for (let k = 0; k < BINS; k++) if (R[k] > 0) { circle(b.min.x + e[12] + L * k / BINS, R[k], e[13], e[14]); circle(b.min.x + e[12] + L * (k + 1) / BINS, R[k], e[13], e[14]); }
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
/* Die Propellerblätter drehen sichtbar durchs Bild: solange der Propeller läuft, verdecken sie für die Beschriftung nichts */
const BL = byId.blades; BL.free = true;
/* Explosionsbild in vier Reihen: oben die Gondel mit dem Abgasrohr, in der Mitte die Module auf der Achse, darunter Einlauf, Wellen und Lager, unten die Systeme als Ganzes.
   Die Propellerblätter werden zusätzlich radial aus der Nabe gezogen (radEx), das hält das Bild kurz */
const EXKIT = [1.6, -2.7, 0];
const EX = {
  spinner: [-1.35, 0, 0], blades: [-0.4, 0, 0], hub: [-0.4, 0, 0], rgb: [0, 0.95, 0], gears: [0, 0, 0], tq: [0.24, 0, 0], inletcase: [0.58, 0, 0], lpc: [0.82, 0, 0], icc: [1.06, 0, 0], hpc: [1.30, 0, 0],
  comb: [1.74, 0, 0], hpt: [2.18, 0, 0], lpt: [2.42, 0, 0], tsc: [2.66, 0, 0], pt: [2.94, 0, 0], exh: [3.22, 0, 0],
  cowl: [1.3, 2.15, 0], jet: [1.65, 2.15, 0], intake: [0.45, -1.25, 0], npt: [2.35, -0.9, 0], nl: [2.35, -1.1, 0], nh: [2.35, -1.3, 0], brg: [2.35, -1.62, 0]
};
BL.radEx = 0.5;
/* im Explosionsbild sitzen die Schilder dicht am Teil: über der Achsreihe in vier Höhen gestaffelt, negative Werte hängen unter dem Teil */
const EXL = { spinner: 30, blades: 30, hub: 30, rgb: 30, gears: -100, tq: -62, inletcase: 30, lpc: 58, icc: 86, hpc: 114, comb: 30, hpt: 58, lpt: 86, tsc: 114, pt: 30, exh: 58, cowl: 30, jet: 30, intake: -30, npt: 26, nl: -26, nh: -26, brg: -26 };
comps.forEach(c => { c.ex = EX[c.id] || EXKIT; });
byId.comb.mats[1].userData.hot = 0.5; byId.hpt.mats[0].userData.hot = 0.3; byId.hpt.mats[1].userData.hot = 0.36; byId.lpt.mats[0].userData.hot = 0.2; byId.lpt.mats[1].userData.hot = 0.24;
const HOTS = [byId.comb, byId.hpt, byId.lpt];
const HOTC = lin(0xff5a14), SELC = lin(0x9a6400);

/* ---------- Triebwerkszustand ----------
   nh, nl: Drehzahlen des Gasgenerators (1 = 100 %), np: Propellerdrehzahl in min-1, pf: Wellenleistung als Anteil von 5 071 shp (3 781 kW),
   beta: Blattwinkel bei 0,7 R in Grad, pla: Leistungshebel in Grad (0 = voller Rückschub, 20 = Disc, 35 = Flugleerlauf, 80 = Raste).
   Alle Kennlinien sind Näherungen mit den veröffentlichten Eckwerten, keine Herstellerdaten */
const B_FTH = 84.45, B_FI = 16, B_REV = -19.3, NP100 = 1020, NP_MIN = 660, IDLE_H = 0.642, PF_GI = 0.02, PF_FI = 0.06, PF_REV = 1119 / 3781, KW100 = 3781;
const RATE = { 1020: ['NTOP, take-off power', 4580 / 5071], 900: ['MCL, climb power', 4058 / 5071], 850: ['MCR, cruise power', 3947 / 5071] };
const E = { master: false, lit: false, starting: false, pla: 35, feather: false, npSel: 1020, nh: 0, nl: 0, np: 0, pf: 0, trq: 0, itt: 15, ff: 0, st: false, ign: false, fuel: false, hbov: false, tFuel: 0, heat: 0, beta: B_FTH, thr: 0, angL: 0, angH: 0, angPT: 0 };
/* Darstellung: alle Wellen drehen 300-mal langsamer als in Wirklichkeit, die Verhältnisse untereinander stimmen */
const SLOW = 300, W_H = 31150 * TAU / 60 / SLOW, W_L = 27000 * TAU / 60 / SLOW, W_PT = NP100 * TAU / 60 / SLOW / GEAR.iP, ANG_MOD = TAU * GEAR.z2 * GEAR.z4;
/* Leistung, die der Propeller am Stand bei 1 020 min-1 aufnimmt, über dem Blattwinkel (Anteil von 5 071 shp) */
const kOf = b => b >= B_FI ? 0.21 + 0.79 * Math.pow((b - B_FI) / 19, 1.25) : b >= 0 ? 0.074 + 0.136 * Math.pow(b / B_FI, 1.2) : 0.074 + 0.292 * Math.pow(b / B_REV, 1.3);
const bOf = g => g <= 0.21 ? B_FI : B_FI + 19 * Math.pow((g - 0.21) / 0.79, 0.8);
const nhOf = pf => IDLE_H + 0.358 * Math.pow(clamp((pf - PF_GI) / 0.98, 0, 1), 0.55);
const pfOf = nh => nh >= IDLE_H ? PF_GI + 0.98 * Math.pow(clamp((nh - IDLE_H) / 0.358, 0, 1), 1 / 0.55) : PF_GI * Math.pow(Math.max(nh, 0) / IDLE_H, 3);
const nlOf = nh => nh >= IDLE_H ? 0.5 + 0.5 * Math.pow(clamp((nh - IDLE_H) / 0.358, 0, 1), 0.8) : 0.5 * Math.pow(Math.max(nh, 0) / IDLE_H, 1.7);
const ittOf = pf => 480 + 340 * Math.pow(pf, 0.6), ffOf = pf => 140 + 840 * Math.pow(pf, 0.95);
/* Hebelstellung -> verlangte Leistung und, im Bodenbereich unter Flugleerlauf, direkt der Blattwinkel */
function command() {
  const a = E.pla; let pf, beta = null;
  if (E.feather) return { pf: PF_GI, beta: B_FTH };
  if (a >= 35) pf = lerp(PF_FI, RATE[E.npSel][1], Math.pow((a - 35) / 45, 1.2));
  else if (a >= 20) { const k = (a - 20) / 15; beta = B_FI * k; pf = lerp(PF_GI, PF_FI, k); }
  else { const k = 1 - a / 20; beta = B_REV * k; pf = lerp(PF_GI, PF_REV, Math.pow(k, 1.1)); }
  /* im Bodenbereich hält die Regelung die Propellerdrehzahl über den Kraftstoff auf mindestens 660 min-1 */
  if (beta != null) pf = Math.max(pf, kOf(beta) * Math.pow(NP_MIN / NP100, 3));
  return { pf, beta };
}
let pitchSet = null;
function setPitch(b) { if (b === pitchSet) return; pitchSet = b; const r = b * PI / 180; PROP.piv.forEach(p => { p.rotation.y = r; }); }
function stepEngine(dt) {
  const cmd = command(); let tgt = 0;
  if (E.master) {
    if (!E.lit) {
      /* Anlassen: der Starter-Generator dreht den Hochdruckläufer, Zündung an, Kraftstoff, Zünden */
      E.starting = true; E.st = true;
      E.nh += ((0.30 - E.nh) * 0.34 + 0.012) * dt;
      if (E.nh >= 0.08) { E.ign = true; E.fuel = true; E.tFuel += dt; if (E.tFuel > 1.0) E.lit = true; }
    } else {
      tgt = E.starting ? IDLE_H : nhOf(cmd.pf); const rate = E.starting ? 0.075 : (tgt > E.nh ? 0.09 : 0.12);
      E.nh += clamp(tgt - E.nh, -rate * dt, rate * dt);
      if (E.starting) { if (E.nh >= 0.50) E.st = E.ign = false; if (E.nh >= IDLE_H - 0.001) E.starting = false; }
    }
  } else {
    E.lit = E.fuel = E.ign = E.st = E.starting = false; E.tFuel = 0;
    E.nh = Math.max(0, E.nh - (E.nh * 0.42 + 0.004) * dt);
  }
  const run = E.lit && !E.starting;
  const nle = nlOf(E.nh); E.nl += (nle - E.nl) * Math.min(1, dt * (nle > E.nl ? 1.6 : 0.8));
  if (!E.master && E.nl < 0.0015) E.nl = 0;
  E.pf = E.lit ? pfOf(E.nh) : 0;
  E.hbov = E.nh > 0.03 && (!run || E.nh < 0.80 || Math.abs(tgt - E.nh) > 0.03);
  /* Propeller: ohne Öldruck und in Segelstellung stehen die Blätter bei 84,45°. Im Flugbereich stellt der Regler den Blattwinkel so,
     dass die gewählte Drehzahl gehalten wird, solange die Leistung dafür reicht. Darunter liegt das Blatt am Anschlag Flugleerlauf */
  const nS = E.npSel / NP100, bT = (!run || E.feather) ? B_FTH : cmd.beta != null ? cmd.beta : bOf(E.pf / (nS * nS * nS));
  if (E.beta !== bT) E.beta += clamp(bT - E.beta, -16 * dt, 14 * dt);
  setPitch(E.beta);
  const n0 = E.np / NP100, nEq = E.pf > 0 ? Math.cbrt(E.pf / kOf(E.beta)) : 0;
  let n1 = n0 + (nEq - n0) * Math.min(1, dt / (nEq > n0 ? 0.8 : E.pf > 0 ? 1.1 : 2.6));
  if (!E.lit && n1 < 0.002) n1 = 0;
  E.np = n1 * NP100; E.trq = n1 > 0.03 ? 100 * E.pf / n1 : 0;
  E.thr = (E.beta >= B_FI ? 1 - sstep(45, B_FTH, E.beta) : E.beta >= 0 ? E.beta / B_FI : E.beta / -B_REV) * Math.pow(E.pf, 0.667);
  const ittT = E.lit ? (E.starting ? 650 : ittOf(E.pf)) : 15;
  E.itt += (ittT - E.itt) * Math.min(1, dt * (E.lit ? (ittT > E.itt ? 1.1 : 0.5) : 0.16));
  const ffT = E.fuel ? (E.lit ? (E.starting ? lerp(75, 150, clamp((E.nh - 0.12) / 0.5, 0, 1)) : ffOf(E.pf)) : 60) : 0;
  E.ff += (ffT - E.ff) * Math.min(1, dt * 4);
  E.heat += ((E.lit ? 0.3 + 0.7 * Math.pow(E.pf, 0.6) : 0) - E.heat) * Math.min(1, dt * 0.5);
  E.angH = (E.angH + E.nh * W_H * dt) % TAU; E.angL = (E.angL + E.nl * W_L * dt) % TAU; E.angPT = (E.angPT + n1 * W_PT * dt) % ANG_MOD;
  if (flameMat) flameMat.opacity = E.lit ? (0.34 + 0.4 * Math.pow(E.pf, 0.6)) * (0.9 + 0.1 * Math.sin(performance.now() * 0.031) * Math.sin(performance.now() * 0.0173)) : Math.max(0, flameMat.opacity - dt * 2);
}
const engineActive = () => E.master || E.nh > 0.0005 || E.nl > 0.0005 || E.np > 0.3 || E.itt > 16 || Math.abs(E.beta - B_FTH) > 0.005 || (flameMat && flameMat.opacity > 0.001);
/* Drehwinkel je Läufer: 1 NL (gegenläufig), 2 NH, 3 Arbeitsturbine, 4 Propeller, 5 Vorgelegewellen (gegenläufig) */
const ROT = [0, 0, 0, 0, 0, 0];
function setRot() { ROT[1] = E.angL; ROT[2] = -E.angH; ROT[3] = -E.angPT; ROT[4] = -E.angPT * GEAR.iP; ROT[5] = E.angPT * GEAR.iL; }
/* Das Schild der Propellerblätter wandert mit dem Blatt, das gerade einer festen Uhrposition am nächsten steht */
function bladeAnchor() {
  const a0 = 10.5 * H2R, a = -ROT[4]; let bd = 9;
  for (let k = 0; k < 6; k++) { let d = (a + k * TAU / 6 - a0) % TAU; if (d > PI) d -= TAU; else if (d < -PI) d += TAU; if (Math.abs(d) < Math.abs(bd)) bd = d; }
  const rr = 0.9 + BL.radEx * sstep(0, 1, S.explode);
  BL.anchorV.set(-0.01, HP + rr * Math.cos(a0 + bd), -rr * Math.sin(a0 + bd));
}

/* ---------- Schnitte, Sichtbarkeit, Explosion ---------- */
function applyCut() {
  const w = S.wedge, tb = (360 - w) * PI / 180;
  WEDGE[1].normal.set(0, Math.sin(tb), Math.cos(tb));
  comps.forEach(c => {
    for (let i = 0; i < 2; i++) { c.planes[i].normal.copy(WEDGE[i].normal); c.planes[i].constant = -WEDGE[i].normal.dot(c.off); }
    c.mats.forEach(m => { const on = w > 0 && (m.userData.clip || (m.userData.rotor && S.cutRot)); m.clippingPlanes = on ? c.planes : null; m.clipIntersection = w <= 180; });
  });
  if (flameMat) { flameMat.clippingPlanes = w > 0 ? byId.comb.planes : null; flameMat.clipIntersection = w <= 180; flameMat.needsUpdate = true; }      // die Flamme wird mit der Brennkammer geschnitten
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
  for (let i = 0; i < 6; i++) PROP.piv[i].position.y = BL.radEx * k;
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
const VIEWS = { home: [-0.42, 0.26, 0.87], side: [0, 0.04, 1], front: [-1, 0.1, 0.34], rear: [1, 0.16, 0.45], sys: [-0.3, 0.45, 0.84], exp: [-0.5, 0.33, 0.8], rotor: [-0.42, 0.22, 0.88], core: [-0.36, 0.24, 0.9] };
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
/* Kamera so stellen, dass alle sichtbaren Bauteile in die freie Fläche über der Ansichtsleiste passen.
   Die Propellerblätter reichen weit über das Triebwerk hinaus: eingepasst wird ohne sie, sie laufen dann aus dem Bild.
   Von vorn, von hinten und in den Ansichten mit fitAll zählt der ganze Propeller mit */
const UPV = new T.Vector3(0, 1, 0);
function fitPose(dirArr, Wo, Ho, bbo) {
  const k = sstep(0, 1, S.exTo != null ? S.exTo : S.explode), cut = S.ax != null && Math.abs(dirArr[0]) > 0.15 ? (dirArr[0] < 0 ? 1 : -1) : 0;
  const dir = new T.Vector3(dirArr[0], dirArr[1], dirArr[2]).normalize();
  const all = S.fitAll || Math.abs(dir.x) > 0.8 || !comps.some(c => c.vis && !c.nofit), use = c => c.vis && (all || !c.nofit);
  let n = 0; comps.forEach(c => { if (use(c)) n += c.pts.length; });
  const P = new Float32Array(n); let m = 0;
  const lo = new T.Vector3(1e9, 1e9, 1e9), hi = new T.Vector3(-1e9, -1e9, -1e9);
  comps.forEach(c => {
    if (!use(c)) return; const q = c.pts, ox = c.ex[0] * k, oy = c.ex[1] * k, oz = c.ex[2] * k;
    for (let i = 0; i < q.length; i += 3) {
      let x = q[i] + ox, y = q[i + 1] + oy, z = q[i + 2] + oz; if (cut && (x - S.ax) * cut < 0) continue;
      if (c.radEx && k) { const ry = q[i + 1] - c.axis[0], rz = q[i + 2] - c.axis[1], rr = Math.hypot(ry, rz); if (rr > 1e-6) { y += ry / rr * c.radEx * k; z += rz / rr * c.radEx * k; } }
      P[m++] = x; P[m++] = y; P[m++] = z; if (x < lo.x) lo.x = x; if (x > hi.x) hi.x = x; if (y < lo.y) lo.y = y; if (y > hi.y) hi.y = y; if (z < lo.z) lo.z = z; if (z > hi.z) hi.z = z;
    }
  });
  if (!m) return null; n = m / 3;
  const f = dir.clone().negate(), r = new T.Vector3().crossVectors(f, UPV).normalize(), u = new T.Vector3().crossVectors(r, f);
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
  /* Anbauteile abseits beider Achsen: von aussen darauf schauen */
  if (Math.min(rad, Math.hypot(ctr.y - HP, ctr.z)) > 0.25) { fitView(new T.Vector3(-0.5, ctr.y / rad * 0.85 + 0.12, ctr.z / rad * 0.85).normalize(), ctr, r * 2.5, r * 2.5); return; }
  /* Teile um eine der Achsen: auf das fahren, was davon gerade zu sehen ist, nicht auf die oft verdeckte Mitte */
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
const NAC = ['intake', 'cowl', 'jet'], ALLID = comps.map(c => c.id), without = (a, b) => a.filter(x => b.indexOf(x) < 0);
const PRESETS = [
  { id: 'cut', name: 'Cutaway', vis: ALLID, ghost: [], wedge: 180, dir: 'home' },
  { id: 'full', name: 'Complete', vis: ALLID, ghost: [], wedge: 0, dir: 'home', fitAll: true },
  { id: 'glass', name: 'Glass nacelle', vis: ALLID, ghost: NAC, wedge: 0, dir: 'home' },
  { id: 'bare', name: 'No nacelle', vis: without(ALLID, NAC.concat(['mounts'])), ghost: [], wedge: 0, dir: 'home' },
  { id: 'core', name: 'Gas generator', vis: ['lpc', 'icc', 'hpc', 'comb', 'hpt', 'lpt', 'nl', 'nh'], ghost: [], wedge: 180, dir: 'core' },
  { id: 'sys', name: 'Systems', vis: without(ALLID, NAC.concat(['blades', 'spinner'])), ghost: [], wedge: 0, dir: 'sys', lblSys: true },
  { id: 'gg', name: 'Gas generator spools', vis: ['lpc', 'lpt', 'nl', 'hpc', 'hpt', 'nh'], ghost: [], wedge: 0, rotOnly: true, dir: 'rotor' },
  { id: 'drive', name: 'Drive train', vis: ['blades', 'hub', 'gears', 'tq', 'npt', 'pt'], ghost: [], wedge: 0, rotOnly: true, dir: 'rotor' },
  { id: 'ex', name: 'Exploded', vis: ALLID, ghost: [], wedge: 0, explode: 1, dir: 'exp', fitAll: true }
];
const presetEl = $('presets');
PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.dataset.p = p.id; b.setAttribute('aria-pressed', 'false'); presetEl.appendChild(b); p.btn = b; });
function setWedge(w) { S.wedge = w; applyCut(); syncUI(); }
function setAx(s) { S.ax = s; syncUI(); dirty = true; }
function runPreset(p, dur) {
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.rotOnly = !!p.rotOnly; S.iso = null; S.preset = p.id; S.cutRot = false; S.ax = null; S.wedge = p.wedge; S.lblSys = !!p.lblSys; S.fitAll = !!p.fitAll;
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
  ['Run', 'Start the engine, set power, feather the propeller or select reverse'],
  [TOUCH ? 'Double tap' : 'Double-click', 'The camera moves close to the part'],
  [TOUCH ? 'Hide menu' : 'Key M', 'Hide or show the menu; the engine then fills the whole screen']
].map(r => '<li><b>' + r[0] + '</b><span>' + r[1] + '</span></li>').join('');
if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
const SPOOL = [null, ['n1', 'turns with NL'], ['n2', 'turns with NH'], ['n3', 'turns with the power turbine'], ['n4', 'turns with the propeller']];
function renderInfo() {
  const c = S.sel;
  if (!c) { infoEl.innerHTML = ''; return; }
  const sp = c.turn ? '<span class="n3">' + esc(c.turn) + '</span>' : c.spool ? '<span class="' + SPOOL[c.spool][0] + '">' + SPOOL[c.spool][1] + '</span>' : '<span>static</span>';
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
  const R = [[-0.66, 'In front of the spinner'], [0.20, 'Propeller'], [0.75, 'Reduction gearbox'], [0.79, 'Drive shaft'], [1.04, 'Air inlet case'], [1.33, 'Low-pressure compressor'], [1.52, 'Intermediate case'], [1.70, 'Centrifugal compressor'],
    [1.772, 'Combustor, turning duct'], [1.857, 'Combustor, HP turbine'], [1.962, 'Combustor, LP turbine'], [2.10, 'Turbine support case'], [2.28, 'Power turbine'], [2.62, 'Exhaust case']];
  for (let i = 0; i < R.length; i++) if (s < R[i][0]) return R[i][1];
  return 'Exhaust duct';
}

/* ---------- Ansichtsleiste ---------- */
$('wedgeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.preset = null; setWedge(+b.dataset.w); } });
$('cutRot').addEventListener('change', e => { S.cutRot = e.target.checked; applyCut(); syncUI(); });
$('axBtn').addEventListener('change', e => { setAx(e.target.checked ? +$('axS').value / 100 : null); });
$('axS').addEventListener('input', e => { setAx(+e.target.value / 100); });
$('exS').addEventListener('input', e => { S.exTo = null; S.explode = +e.target.value / 100; S.preset = null; applyExplode(); syncUI(); });
/* nach dem Loslassen des Reglers nachführen, falls Teile aus dem Bild gewandert sind oder alles winzig geworden ist */
$('exS').addEventListener('change', () => { const d = _v.copy(camera.position).sub(controls.target), cur = d.length(), f = fitPose([d.x, d.y, d.z]); if (f && (f.D > cur * 1.03 || f.D < cur * 0.6)) flyTo(f.pos, f.tgt); });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.lbl = b.dataset.l; if (S.lbl === 'stationen' && S.wedge === 0 && S.ax == null) { S.preset = null; setWedge(180); } syncUI(); dirty = true; } });
$('flowBtn').addEventListener('change', e => { S.flow = e.target.checked; syncUI(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });

/* ---------- Triebwerksbedienung ---------- */
const G = { trq: $('gTRQ'), np: $('gNP'), itt: $('gITT'), nh: $('gNH'), nl: $('gNL'), ff: $('gFF') }, gTxt = {}, gW = {};
function gauge(k, txt, frac) {
  if (gTxt[k] !== txt) { gTxt[k] = txt; G[k].querySelector('.gv').textContent = txt; }
  const w = Math.round(clamp(frac, 0, 1) * 1000) / 10; if (gW[k] !== w) { gW[k] = w; G[k].querySelector('.gb i').style.width = w + '%'; }
}
const chipEls = {}; document.querySelectorAll('#chips span').forEach(s => { chipEls[s.dataset.k] = s; });
let phaseTxt = '', masterTxt = '', leverTxt = '', uiKey = '';
function syncEngineUI() {
  gauge('trq', fmt(E.trq, 0), E.trq / 125); gauge('np', fmt(Math.round(E.np), 0), E.np / 1200); gauge('itt', fmt(E.itt, 0), E.itt / 1000);
  gauge('nh', fmt(E.nh * 100, 1), E.nh / 1.1); gauge('nl', fmt(E.nl * 100, 1), E.nl / 1.1); gauge('ff', fmt(Math.round(E.ff / 5) * 5, 0), E.ff / 1200);
  const on = { st: E.st, ign: E.ign, fuel: E.fuel, hbov: E.hbov, fth: E.beta > 80, rev: E.beta < -0.5 && E.np > 5 };
  for (const k in on) chipEls[k].classList.toggle('on', !!on[k]);
  let ph, cls = 'pill';
  if (E.master && !E.lit) { ph = E.fuel ? 'Ignition' : 'Starting'; cls += ' start'; }
  else if (E.starting) { ph = 'Spooling up'; cls += ' start'; }
  else if (E.lit) { ph = E.beta > 60 ? 'Feather' : E.beta < -0.5 ? 'Reverse' : E.pla < 35 ? 'Ground idle' : E.pf < 0.075 ? 'Flight idle' : fmt(Math.round(E.pf * KW100 / 5) * 5, 0) + ' kW'; cls += ' run'; }
  else ph = E.nh > 0.002 || E.np > 2 ? 'Spooling down' : 'Off';
  if (ph !== phaseTxt) { phaseTxt = ph; $('phase').textContent = ph; $('phase').className = cls; }
  const mt = E.master ? 'Shut down engine' : 'Start engine';
  if (mt !== masterTxt) { masterTxt = mt; $('master').textContent = mt; $('master').classList.toggle('prim', !E.master); }
  const a = E.pla, bc = command().beta;
  const lt = E.feather ? 'Feathered, idle' : a < 0.5 ? 'Maximum reverse' : a < 19.5 ? 'Reverse, blade angle ' + fmt(bc, 0) + '°' : a < 20.5 ? 'Disc, blades flat' : a < 34.5 ? 'Ground range, blade angle ' + fmt(bc, 0) + '°'
    : a < 35.5 ? 'Flight idle' : a > 79.5 ? 'Detent: ' + RATE[E.npSel][0] : 'manual, target ' + fmt(Math.round(command().pf * KW100 / 10) * 10, 0) + ' kW';
  if (lt !== leverTxt) { leverTxt = lt; $('leverOut').textContent = lt; }
  const key = E.feather + '|' + E.npSel;
  if (key !== uiKey) {
    uiKey = key; $('fthBtn').setAttribute('aria-pressed', E.feather); $('lever').disabled = E.feather;
    document.querySelectorAll('#npSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === E.npSel));
  }
}
function setPla(v) { E.pla = v; $('lever').value = v; }
$('master').addEventListener('click', () => { E.master = !E.master; if (!E.master) setPla(35); dirty = true; });
$('fthBtn').addEventListener('click', () => { E.feather = !E.feather; setPla(35); dirty = true; });
$('npSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { E.npSel = +b.dataset.n; dirty = true; } });
$('lever').addEventListener('input', e => { let v = +e.target.value; if (Math.abs(v - 20) <= 1) v = 20; else if (Math.abs(v - 35) <= 1) v = 35; E.pla = v; dirty = true; });
$('lever').addEventListener('change', e => { e.target.value = E.pla; });

/* ---------- Luftstrom: Punkte mit Schweif. Blau = kalte Luft, gelb bis rot = heisses Gas, hellblau = Propellerstrahl ---------- */
const FLOW = (function () {
  const NC = 1000, NS = 460, N = NC + NS;
  const hp = new Float32Array(N * 3), hc = new Float32Array(N * 4), lp = new Float32Array(N * 6), lc = new Float32Array(N * 8);
  const ph = new Float32Array(N), rv = new Float32Array(N), th = new Float32Array(N), sp = new Float32Array(N), rx = new Float32Array(N);
  for (let i = 0; i < N; i++) { ph[i] = Math.random(); rv[i] = Math.random(); th[i] = Math.random(); sp[i] = 0.75 + Math.random() * 0.5; rx[i] = Math.random(); }
  const gH = new T.BufferGeometry(); gH.setAttribute('position', new T.BufferAttribute(hp, 3)); gH.setAttribute('color', new T.BufferAttribute(hc, 4));
  const gL = new T.BufferGeometry(); gL.setAttribute('position', new T.BufferAttribute(lp, 3)); gL.setAttribute('color', new T.BufferAttribute(lc, 4));
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 64;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const mH = new T.PointsMaterial({ size: 0.017, map: new T.CanvasTexture(cvs), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, toneMapped: false });
  const mL = new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });
  const grp = new T.Group(), pts = new T.Points(gH, mH), lns = new T.LineSegments(gL, mL);
  pts.frustumCulled = lns.frustumCulled = false; pts.renderOrder = 4; lns.renderOrder = 3; grp.add(lns, pts); grp.visible = false; scene.add(grp);

  /* --- Kernstrom. Teil 1: Einlaufkanal der Gondel (nicht rotationssymmetrisch). Teil 2: Schacht nach oben und Verteilung im Ringraum.
         Teil 3: Stromröhre als Folge von Querschnitten mit je zwei Wandpunkten A und B [s, r], dazu das Bauteil, das den Strom führt --- */
  const fDy = curveFn(DUCT.map(q => [q[0], q[1]])), fDh = curveFn(DUCT.map(q => [q[0], q[2]])), fDw = curveFn(DUCT.map(q => [q[0], q[3]]));
  const SD0 = -0.9, SDM = DUCT[0][0], SD1 = 0.895, LD = SD1 - SD0, LW = 0.5;
  const ST = [], add = (host, sA, rA, sB, rB, col) => ST.push({ host, A: [sA, rA], B: [sB, rB], col });
  const ann = (host, s, fi, fo, col) => add(host, s, fi(s) + 0.004, s, fo(s) - 0.004, col);
  add('inletcase', 0.806, 0.284, 0.986, 0.284, 0x4fb0f0); add('inletcase', 0.806, 0.215, 0.972, 0.222); add('inletcase', 0.824, 0.150, 0.980, 0.190); add('inletcase', 0.878, 0.111, 1.004, 0.180); add('inletcase', 0.95, 0.094, 1.03, 0.176);
  ann('lpc', 1.04, fHubC, fTipC, 0x4fb0f0); [1.10, 1.18, 1.26].forEach(s => ann('lpc', s, fHubC, fTipC)); ann('lpc', 1.33, fHubC, fTipC, 0x55c8ea);
  [1.38, 1.44, 1.49].forEach(s => ann('icc', s, fHubC, fTipC)); ann('icc', 1.52, fHubC, fTipC, 0x5fd9c4);
  add('hpc', 1.56, 0.068, 1.552, 0.116); add('hpc', 1.60, 0.079, 1.588, 0.128); add('hpc', 1.634, 0.102, 1.618, 0.151); add('hpc', 1.652, 0.142, 1.642, 0.177);        // Radialrad
  add('hpc', 1.661, 0.200, 1.654, 0.200); add('hpc', 1.663, 0.235, 1.654, 0.235); add('hpc', 1.668, 0.280, 1.656, 0.284); add('hpc', 1.690, 0.307, 1.682, 0.317);     // Diffusor
  add('hpc', 1.742, 0.316, 1.742, 0.328, 0xf2d060);
  [1.80, 1.88, 1.95].forEach(s => add('comb', s, 0.321, s, 0.339));                                                                                                      // aussen am Flammrohr nach hinten
  add('comb', 1.99, 0.308, 2.008, 0.332); add('comb', 1.996, 0.290, 2.018, 0.296); add('comb', 1.983, 0.288, 1.986, 0.246, 0xffa030);                                    // um den Dom herum
  add('comb', 1.94, 0.300, 1.94, 0.234, 0xff6a20); add('comb', 1.87, 0.302, 1.87, 0.232); add('comb', 1.80, 0.300, 1.80, 0.232);                                         // im Flammrohr nach vorn
  add('comb', 1.752, 0.288, 1.766, 0.228); add('comb', 1.718, 0.258, 1.746, 0.215); add('comb', 1.706, 0.216, 1.736, 0.198); add('comb', 1.717, 0.172, 1.742, 0.182);  // Umlenkung um 180°
  add('comb', 1.741, 0.143, 1.757, 0.172); add('hpt', 1.772, 0.132, 1.772, 0.168, 0xff7a2a);
  [[1.80, 'hpt'], [1.845, 'hpt'], [1.875, 'lpt'], [1.93, 'lpt'], [1.975, 'tsc'], [2.03, 'tsc'], [2.09, 'tsc'], [2.13, 'pt'], [2.20, 'pt']].forEach(q => ann(q[1], q[0], fHubT, fTipT));
  ann('pt', 2.27, fHubT, fTipT, 0xf08a3a); [2.33, 2.42, 2.52, 2.62].forEach(s => ann('exh', s, fHubT, fTipT));
  add('jet', 2.70, 0.056, 2.70, 0.294); add('jet', 2.80, 0, 2.80, 0.291); add('jet', 3.05, 0, 3.05, 0.284); add('jet', 3.30, 0, 3.30, 0.270); add('jet', 3.9, 0, 3.9, 0.29); add('jet', 4.5, 0, 4.5, 0.33, 0xc07a4a);
  const cl = [0];
  for (let k = 1; k < ST.length; k++) { const a = ST[k - 1], b = ST[k]; cl.push(cl[k - 1] + Math.hypot((b.A[0] + b.B[0] - a.A[0] - a.B[0]) / 2, (b.A[1] + b.B[1] - a.A[1] - a.B[1]) / 2)); }
  const LC = cl[cl.length - 1], LT = LD + LW + LC, M = 260, QA = new Float32Array(M * 2), QB = new Float32Array(M * 2), qHost = [];
  for (let m = 0, k = 0; m < M; m++) {
    const l = m / (M - 1) * LC; while (k < ST.length - 2 && cl[k + 1] < l) k++;
    const t = clamp((l - cl[k]) / (cl[k + 1] - cl[k] || 1), 0, 1), a = ST[k], b = ST[k + 1];
    QA[m * 2] = lerp(a.A[0], b.A[0], t); QA[m * 2 + 1] = lerp(a.A[1], b.A[1], t); QB[m * 2] = lerp(a.B[0], b.B[0], t); QB[m * 2 + 1] = lerp(a.B[1], b.B[1], t);
    qHost.push(t < 0.5 ? a.host : b.host);
  }
  const HOSTS = ['intake', 'inletcase', 'lpc', 'icc', 'hpc', 'comb', 'hpt', 'lpt', 'tsc', 'pt', 'exh', 'jet'], hostP = new Uint8Array(256), LUT = new Float32Array(256 * 3), vC = new Float32Array(256), hv = new Uint8Array(HOSTS.length);
  const stops = [[0, lin(0x4fb0f0)]]; ST.forEach((q, k) => { if (q.col != null) stops.push([(LD + LW + cl[k]) / LT, lin(q.col)]); });
  for (let i = 0; i < 256; i++) {
    const p = i / 255, d = p * LT;
    hostP[i] = d < LD ? 0 : d < LD + LW ? 1 : HOSTS.indexOf(qHost[Math.min(M - 1, Math.round((d - LD - LW) / LC * (M - 1)))]);
    let k = 0; while (k < stops.length - 2 && p > stops[k + 1][0]) k++;
    const a = stops[k], b = stops[k + 1], t = clamp((p - a[0]) / (b[0] - a[0]), 0, 1);
    LUT[i * 3] = lerp(a[1].r, b[1].r, t); LUT[i * 3 + 1] = lerp(a[1].g, b[1].g, t); LUT[i * 3 + 2] = lerp(a[1].b, b[1].b, t);
  }
  /* Der Strom wird nur gezeichnet, wo das Bauteil sichtbar ist, das ihn führt. Dahinter läuft er als kurzer Freistrahl aus */
  const nAft = Math.round(0.4 / LT * 255), nFwd = Math.round(0.15 / LT * 255);
  function hostLut() {
    for (let h = 0; h < HOSTS.length; h++) hv[h] = byId[HOSTS[h]].vis ? 1 : 0;
    for (let i = 0; i < 256; i++) {
      let f = hv[hostP[i]];
      for (let d = 1; d <= nAft && f < 1; d++) if (i - d >= 0 && hv[hostP[i - d]]) f = Math.max(f, 1 - d / nAft);
      for (let d = 1; d <= nFwd && f < 1; d++) if (i + d < 256 && hv[hostP[i + d]]) f = Math.max(f, 1 - d / nFwd);
      vC[i] = f;
    }
  }
  const o = { x: 0, y: 0, z: 0, f: 0 };
  let cutD = false;
  function core(i, p, a) {
    const d = p * LT, f = 0.06 + 0.88 * rv[i];
    o.f = sstep(0, 0.05, p) * (1 - sstep(0.9, 1, p));
    if (d < LD + LW) {
      const sd = Math.min(SD0 + d, SD1), kk = sstep(SD0, SDM, sd), fr = sd < SDM;
      const yc = fr ? lerp(-0.37, fDy(SDM), kk) : fDy(sd), hh = fr ? lerp(0.19, fDh(SDM), kk) : fDh(sd), hw = fr ? lerp(0.31, fDw(SDM), kk) : fDw(sd);
      const yD = yc + hh * 0.82 * (2 * rv[i] - 1), zD = cutD ? 0.004 + 0.028 * rx[i] : hw * 0.82 * (2 * rx[i] - 1);
      if (d < LD) { o.x = sd; o.y = yD; o.z = zD; return; }
      const t = (d - LD) / LW, s0 = lerp(QA[0], QB[0], f), r0 = lerp(QA[1], QB[1], f), zQ = zD * 0.7, aQ = PI + Math.asin(clamp(zQ / r0, -1, 1));
      if (t < 0.35) { const k = sstep(0, 1, t / 0.35); o.x = lerp(SD1, s0, k); o.y = lerp(yD, r0 * Math.cos(aQ), k); o.z = lerp(zD, zQ, k); return; }
      const an = lerp(aQ, a, (t - 0.35) / 0.65); o.x = s0; o.y = r0 * Math.cos(an); o.z = -r0 * Math.sin(an); return;
    }
    const q = (d - LD - LW) / LC * (M - 1), j = Math.min(M - 2, q | 0), t = q - j, j2 = j * 2;
    const r = lerp(lerp(QA[j2 + 1], QB[j2 + 1], f), lerp(QA[j2 + 3], QB[j2 + 3], f), t);
    o.x = lerp(lerp(QA[j2], QB[j2], f), lerp(QA[j2 + 2], QB[j2 + 2], f), t); o.y = r * Math.cos(a); o.z = -r * Math.sin(a);
  }
  /* --- Propellerstrahl: zwei dünne Schichten über und unter der Gondel, um die Propellerachse. Im Rückschub läuft er nach vorn --- */
  const SS0 = -1.2, SL = 4.5, NT = 96, tT = new Float32Array(NT), tB = new Float32Array(NT), CS = lin(0x7fc4f0), CR = lin(0xb9e2ff);
  for (let k = 0; k < NT; k++) {
    const s = SS0 + SL * k / (NT - 1), q = cowlAt(clamp(s, 0.30, 2.75)), rs = fSpn(clamp(s, -0.66, 0.27));
    tT[k] = lerp(rs, q[0] + q[1] - HP, sstep(0.18, 0.32, s)) + 0.03; tB[k] = lerp(rs, HP - q[0] + q[2], sstep(-0.25, 0.30, s)) + 0.03;
  }
  function slip(i, p) {
    const s = SS0 + SL * p, q = clamp(p * (NT - 1), 0, NT - 1.001), k = q | 0, bot = th[i] >= 0.5, tab = bot ? tB : tT;
    const ri = lerp(tab[k], tab[k + 1], q - k), ro = PROP.R * (1.06 - 0.10 * sstep(-1.0, 1.2, s)), r = lerp(ri, ro, rv[i]), a = (bot ? PI : 0) + (rx[i] - 0.5) * 0.09;
    o.x = s; o.y = HP + r * Math.cos(a); o.z = -r * Math.sin(a); o.f = sstep(0, 0.1, p) * (1 - sstep(0.62, 1, p)) * (1 - 0.6 * rv[i]);
  }
  function update(dt) {
    const vis = S.flow && !S.rotOnly && S.explode < 0.02 && (E.nh > 0.02 || E.np > 3);
    grp.visible = vis; if (!vis) return;
    hostLut();
    const w = S.wedge, D = PI / 180, aA = (360 - w + 0.8) * D, aB = 359.2 * D, band = Math.min(5.5, w / 2 - 1) * D;
    cutD = w >= 180;
    _v.copy(camera.position).sub(controls.target).normalize();
    const fA = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aA) + _v.z * Math.cos(aA))), fB = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aB) + _v.z * Math.cos(aB))), fZ = cutD ? sstep(0.05, 0.3, Math.abs(_v.z)) : 1;
    const vc = (0.22 + 1.5 * E.nh) * dt / LT, ac = clamp(E.nh * 3, 0, 1), tc = (0.11 + 0.14 * E.nh) / LT, pD = LD / LT, pW = (LD + LW) / LT;
    const vs = E.thr * 2.4 * dt / SL, as = clamp(Math.abs(E.thr) * 4, 0, 1) * (BL.vis ? 0.42 : 0), ts = (E.thr < 0 ? -1 : 1) * (0.05 + 0.2 * Math.abs(E.thr)) / SL, cs = E.thr < 0 ? CR : CS;
    for (let i = 0; i < N; i++) {
      const j3 = i * 3, j4 = i * 4, j6 = i * 6, j8 = i * 8; let cr, cg, cb, al;
      if (i < NC) {
        let p = ph[i] + vc * sp[i]; if (p >= 1) { p -= 1; rv[i] = Math.random(); th[i] = Math.random(); rx[i] = Math.random(); } ph[i] = p;
        const t2 = th[i] * 2, a = w <= 0 ? th[i] * TAU : t2 < 1 ? aA + band * t2 : aB - band * (t2 - 1), li = clamp((p * 255 + 0.5) | 0, 0, 255), l3 = li * 3;
        core(i, p, a);
        al = o.f * vC[li] * ac * (p < pD ? (w > 180 ? 0 : fZ) : w <= 0 ? 1 : t2 < 1 ? fA : fB); cr = LUT[l3]; cg = LUT[l3 + 1]; cb = LUT[l3 + 2];
        if (w > 180 && p >= pD && p < pW) al *= 1 - sstep(0.14, 0.52, Math.abs(PI - a) * (1 - Math.max(0, (p * LT - LD) / LW - 0.35) / 0.65));      // über 180° Keil fehlt der Ringraum, in dem die Luft sich verteilt: Fäden erst kurz vor der Schnittfläche zeigen
        hp[j3] = lp[j6] = o.x; hp[j3 + 1] = lp[j6 + 1] = o.y; hp[j3 + 2] = lp[j6 + 2] = o.z;
        core(i, Math.max(0, p - tc), a);
      } else {
        let p = ph[i] + vs * sp[i]; if (p >= 1) { p -= 1; rv[i] = Math.random(); } else if (p < 0) { p += 1; rv[i] = Math.random(); } ph[i] = p;
        slip(i, p); al = o.f * as; cr = cs.r; cg = cs.g; cb = cs.b;
        hp[j3] = lp[j6] = o.x; hp[j3 + 1] = lp[j6 + 1] = o.y; hp[j3 + 2] = lp[j6 + 2] = o.z;
        slip(i, clamp(p - ts, 0, 1));
      }
      hc[j4] = lc[j8] = lc[j8 + 4] = cr; hc[j4 + 1] = lc[j8 + 1] = lc[j8 + 5] = cg; hc[j4 + 2] = lc[j8 + 2] = lc[j8 + 6] = cb; hc[j4 + 3] = al; lc[j8 + 3] = al * 0.9; lc[j8 + 7] = 0;
      lp[j6 + 3] = o.x; lp[j6 + 4] = o.y; lp[j6 + 5] = o.z;
    }
    gH.attributes.position.needsUpdate = gH.attributes.color.needsUpdate = gL.attributes.position.needsUpdate = gL.attributes.color.needsUpdate = true;
  }
  return { update, grp, len: LT };
})();

/* ---------- Was ist im Bild wirklich zu sehen? Hilfsbild mit Bauteilnummer und Tiefe je Bildpunkt ---------- */
let propTurn = false;      // der Propeller dreht: die Blätter fehlen dann im Hilfsbild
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
  let rt = null, buf = null, w = 0, h = 0, pbo = null, sync = null, cost = 0, offN = false, offV = false;
  const depth = j => (buf[j + 1] + buf[j + 2] / 255) / 255;
  function run() {
    const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return true;
    if (sync) return false;
    const t0 = performance.now();
    const nh = Math.max(16, Math.round(BW * H / W));
    if (!rt || nh !== h) { if (rt) rt.dispose(); w = BW; h = nh; rt = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); buf = new Uint8Array(w * h * 4); }
    sv.length = 0; offN = propTurn;
    for (let i = 0; i < meshes.length; i++) {
      const o = meshes[i], c = byId[o.userData.cid], rm = o.material; sv.push(rm, o.visible);
      if (o.userData.nopick || c.ghost || (c.free && offN)) { o.visible = false; continue; }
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
    if (!GL2) { offV = offN; analyse(); }
    cost = performance.now() - t0; return true;
  }
  /* jedes Bild nachsehen, ob das Hilfsbild fertig ist */
  function poll() {
    if (!sync) return;
    const st = gl.clientWaitSync(sync, 0, 0); if (st === gl.TIMEOUT_EXPIRED) return;
    gl.deleteSync(sync); sync = null; if (st === gl.WAIT_FAILED) return;
    const t0 = performance.now();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, buf); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    vcam.copy(ncam, false); offV = offN; analyse(); cost += performance.now() - t0;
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
    for (let k = 0; k < N; k++) { const c = comps[k]; _v.copy(c.anchorV).add(c.off).project(vcam); NX[k] = Math.round((_v.x * 0.5 + 0.5) * w - 0.5); NY[k] = Math.round((_v.y * 0.5 + 0.5) * h - 0.5); cnt[k] = 0; bA[k] = bI[k] = bJ[k] = 1e12; pA[k] = pI[k] = pJ[k] = -1; X0[k] = Y0[k] = 1e9; X1[k] = Y1[k] = -1; ZS[k] = 0; ZN[k] = 1e9; }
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
      if (c.ghost || (c.free && offV)) { c.seen = c.vis; c.dyn = null; return; }
      c.seen = cnt[k] >= 5;
      if (!c.seen || bA[k] <= 8) { c.dyn = null; return; }                 // Soll-Ankerpunkt ist zu sehen
      if (c.dyn && near(_v.copy(c.dyn).add(c.off), k + 1)) return;          // bisheriger Ersatzpunkt ist noch zu sehen
      const j = pJ[k] >= 0 ? pJ[k] : pI[k] >= 0 ? pI[k] : pA[k], q = j / 4, x = q % w, y = (q - x) / w;
      _v.set((x + 0.5) / w * 2 - 1, (y + 0.5) / h * 2 - 1, depth(j) * 2 - 1).unproject(vcam).sub(c.off);
      c.dyn = (c.dyn || new T.Vector3()).copy(_v);
    });
    /* Stationen sitzen auf der Schnittfläche; ist der Punkt dort verdeckt, weicht das Schild auf eine andere Schnittfläche aus */
    STN.forEach(q => { let v = free(q.cv[0]) ? q.cv[0] : free(q.v) ? q.v : null; for (let i = 1; i < q.cv.length && !v; i++) if (free(q.cv[i])) v = q.cv[i]; q.seen = !!v; if (v) q.v = v; });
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
  return { run, poll, bounds, probe, busy: () => !!sync, cost: () => cost, off: () => offV, at: c => near(_v.copy(c.cur).add(c.off), comps.indexOf(c) + 1) };
})();

/* ---------- Beschriftung und Stationen ---------- */
const labelsEl = $('labels'), ov = $('ov'), octx = ov.getContext('2d');
const LBL = comps.map(c => { const el = document.createElement('button'); el.type = 'button'; el.className = 'lbl'; el.textContent = SHORT[c.id] || c.name; el.dataset.id = c.id; el.tabIndex = -1; labelsEl.appendChild(el); return { c, el, w: 0, h: 0, shown: false }; });
/* Stationen: Nummern nur dort, wo sie für dieses Triebwerk belegt sind (T1.8, P2.7, P3) */
const STN = [
  { n: '1.8', t: 'Intake, sensor T1.8', p: [0.55, 0.36], hrs: [6], lift: 46 }, { n: '2.7', t: 'LP compressor exit', p: [1.335, 0.153], lift: 150 },
  { n: '3', t: 'HP compressor exit', p: [1.80, 0.330], lift: 70 }, { n: '', t: 'HP turbine inlet', p: [1.772, 0.15], lift: 205 },
  { n: 'ITT', t: 'in front of the power turbine', p: [2.09, 0.21], lift: 128 }, { n: '', t: 'Exhaust', p: [2.50, 0.21], lift: 62 }
].map(q => { const el = document.createElement('div'); el.className = 'stn' + (q.n ? '' : ' nb'); el.innerHTML = '<b>' + q.n + '</b><span>' + esc(q.t) + '</span><em></em>'; labelsEl.appendChild(el); q.el = el; q.em = el.lastChild; q.cv = (q.hrs || [0, 9, 6, 3]).map(h => P3(q.p[0], q.p[1], h)); q.v = q.cv[0]; q.w = 0; q.h = 0; q.shown = false; q.txt = ''; return q; });
const KITL = (function () { const el = document.createElement('div'); el.className = 'lbl grp'; el.textContent = 'Accessories and systems'; labelsEl.appendChild(el); return { el, w: 0, h: 0, shown: false, kit: true }; })();
const KITO = ['mounts', 'bleed', 'start', 'agb', 'fuel', 'oil', 'fadec', 'propctl', 'rgbacc', 'ign', 'fire', 'sens'].map(id => byId[id]);
labelsEl.addEventListener('click', e => { const b = e.target.closest('button.lbl'); if (b) select(byId[b.dataset.id]); });
/* Richtwerte für Druck und Temperatur am Boden: Aufteilung des Druckverhältnisses auf die beiden Verdichter und Wirkungsgrade sind angenommen */
function stationValues() {
  const p0 = 1.013, T0 = 288.15, prL = 1 + 3.2 * Math.pow(E.nl, 2.2), prH = 1 + 3.28 * Math.pow(clamp((E.nh - 0.2) / 0.8, 0, 1), 2.6);
  const p27 = p0 * prL, T27 = T0 * Math.pow(prL, 0.32), p3 = p27 * prH, T3 = T27 * Math.pow(prH, 0.33), p4 = p3 * 0.96;
  const T45 = Math.max(T0, E.itt + 273.15), T4 = E.lit ? Math.max(T3, T45 + 0.875 * (T3 - T0)) : Math.max(T3, T45);
  const p45 = Math.max(p0, p4 / Math.pow(T4 / T45, 4.5)), p7 = p0 * (1 + 0.05 * E.pf), T7 = Math.max(T0, T45 * Math.pow(p7 / Math.max(p45, p7), 0.196));
  return [[p0, T0], [p27, T27], [p3, T3], [p4, T4], [p45, T45], [p7, T7]];
}
function measure() { LBL.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); KITL.w = KITL.el.offsetWidth; KITL.h = KITL.el.offsetHeight; STN.forEach(q => { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); dirty = true; });
const PRIO = ['blades', 'rgb', 'hpc', 'comb', 'pt', 'lpc', 'gears', 'intake', 'hpt', 'lpt', 'spinner', 'cowl', 'exh', 'inletcase', 'icc', 'tsc', 'hub', 'tq', 'jet', 'npt', 'nl', 'nh', 'brg'];
LBL.forEach(l => { const i = PRIO.indexOf(l.c.id); l.prio = i < 0 ? 99 : i; l.lift = l.c.lift || 30; });
let ovK = 1, stnT = 0, barBox = null, hintBox = null, btnBox = null, visDirty = true, visT = -1e9, visGap = 240, lblAnim = false, ovT = 0, hovL = null;
function updateOverlay(now) {
  const W = stage.clientWidth, H = stage.clientHeight;
  octx.setTransform(ovK, 0, 0, ovK, 0, 0); octx.clearRect(0, 0, W, H);
  const items = [], liftK = clamp(H / 640, 0.55, 1);
  /* Abbildungsmassstab: Triebwerkslänge in Bildpunkten. Weit weg nur die Hauptteile beschriften, nah dran alle */
  _v.set(0, 0, 0).project(camera); const ax0 = _v.x * W / 2, ay0 = _v.y * H / 2; _v.set(3.3, 0, 0).project(camera);
  const zoomed = Math.hypot(_v.x * W / 2 - ax0, _v.y * H / 2 - ay0) > Math.max(760, 0.86 * W), exOn = S.explode > 0.3, cap = W < 560 ? (zoomed ? 9 : 6) : S.lblSys || zoomed || exOn ? 99 : 12;
  const kAn = 1 - Math.exp(-clamp((now - ovT) / 1000, 0.001, 0.1) / 0.07); ovT = now; lblAnim = false;
  LBL.forEach(l => {
    /* beschriftet wird nur, was im Bild wirklich zu sehen ist; der Ankerpunkt gleitet an die sichtbare Stelle */
    const c = l.c, sel = S.sel === c, tg = c.dyn || c.anchorV;
    /* frei drehende Blätter fehlen im Hilfsbild: liegt ihr Ankerpunkt vor dem Querschnitt, gibt es nichts zu beschriften */
    const gone = c.free && S.ax != null && AXCUT.distanceToPoint(_v.copy(tg).add(c.off)) < 0;
    const on = c.vis && c.seen && !gone && (sel || (S.lbl === 'teile' && (zoomed || (S.lblSys ? !c.label : c.label))));
    l.ok = false;
    if (c.free && propTurn) { if (on && l.was && !REDUCED) c.cur.lerp(tg, kAn); else c.cur.copy(tg); }      // läuft mit dem Blatt mit, ohne die Schleife wach zu halten
    else if (on && l.was && !REDUCED && c.cur.distanceToSquared(tg) > 1e-6) { c.cur.lerp(tg, kAn); lblAnim = true; } else c.cur.copy(tg);
    l.was = on;
    if (on) {
      _v.copy(c.cur).add(c.off).project(camera);
      if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02) items.push({ o: l, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, lift: (exOn ? EXL[c.id] || 30 : l.lift) * liftK, sel, force: sel, prio: sel ? -1 : l.prio });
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
    const o = it.o, w = o.w, h = o.h, dn = it.lift < 0, bx = it.x - w / 2, by = dn ? it.y - it.lift : it.y - it.lift - h, sx = w / 2 + 10, st = dn ? h + 6 : -h - 6;
    const cand = [[0, 0], [0, st], [sx, 0], [-sx, 0], [sx, st], [-sx, st], [0, 2 * st], [sx, 2 * st], [-sx, 2 * st], [0, dn ? it.lift * 2 - h : it.lift * 2 + h]];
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
  /* Ändert sich die Bühne (Menü aus, Fenster, Gerät gedreht) und war das Triebwerk als Ganzes im Bild, wird es neu eingepasst.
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
let last = performance.now(), betaWas = null;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000, dt = Math.min(0.05, Math.max(0, raw)); last = now;
  stepEngine(dt); stepCam(dt);
  if (S.exTo != null) { S.explode += clamp(S.exTo - S.explode, -dt / 1.1, dt / 1.1); if (Math.abs(S.exTo - S.explode) < 1e-4) { S.explode = S.exTo; S.exTo = null; } applyExplode(); syncUI(); }
  controls.update();
  const flash = S.sel && now - S.selT < 1400, pb = PARCEL.step(dt), active = engineActive() || camAnim || S.exTo != null || flash || visDirty || lblAnim || VISB.busy() || pb;
  syncEngineUI(); liveTick(now);
  if (!(active || dirty || first)) return;
  /* Steht der Propeller, verdecken seine Blätter andere Teile wie jedes Bauteil. Dreht er, zählen sie für die Beschriftung nicht */
  const turn = E.np > 1;
  if (dirty || first || camAnim || S.exTo != null || turn !== propTurn || (!turn && E.beta !== betaWas)) visDirty = true;
  propTurn = turn; betaWas = E.beta;
  setRot();
  comps.forEach(c => { if (c.spool) c.rot.rotation.x = ROT[c.spool]; });
  SPIN.forEach(o => { o.g.rotation.x = ROT[o.spool]; });
  bladeAnchor();
  HOTS.forEach(emissive); if (S.sel) emissive(S.sel);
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

/* ====================== LEKTIONEN ====================== */
/* Der Turboprop hat keine Reise des Luftteilchens: Der Gasweg kehrt in der Brennkammer um. PARCEL bleibt für den gemeinsamen Ablauf da, wird aber nicht gestartet */
const PG = { s0: -0.7, f0: 0, ex: 2.6, r0b: 0.3, r0c: 0.1, cam: [2.2, 2.8], ball: 0.03, spd: 0.0024, smin: 0.07 };
const JOURNEY = {};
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
  E.feather = false;
  if (m === 'off') {
    E.master = false; E.lit = E.fuel = E.ign = E.st = E.starting = false; E.tFuel = 0; E.nh = E.nl = E.np = E.pf = E.trq = E.ff = E.heat = 0; E.itt = 15; E.beta = B_FTH; setPla(35);
  } else {
    if (!E.lit || E.starting) { E.master = true; E.lit = true; E.fuel = true; E.starting = false; E.st = E.ign = false; E.pf = PF_FI; E.nh = nhOf(PF_FI); E.nl = nlOf(E.nh); E.beta = B_FI; E.np = NP100 * Math.cbrt(PF_FI / kOf(B_FI)); E.itt = ittOf(PF_FI); E.ff = ffOf(PF_FI); E.heat = 0.3; }
    E.master = true; E.npSel = 1020; setPla(m === 'toga' ? 80 : 35);
    for (let i = 0; i < 300; i++) stepEngine(0.05);
  }
  setPitch(E.beta); syncEngineUI(); dirty = true;
}
function startEngine() { engineTo('off'); stepEngine(0.05); E.master = true; dirty = true; }
const pla = v => () => { E.feather = false; setPla(v); dirty = true; };
let liveT = 0;
function liveTick(now) {
  const el = document.getElementById('live'); if (!el || now - liveT < 150) return; liveT = now;
  const on = [E.st && 'starter', E.ign && 'ignition', E.fuel && 'fuel'].filter(Boolean);
  el.innerHTML = '<b>' + esc($('phase').textContent) + '</b> · NH ' + fmt(E.nh * 100, 1) + ' % · NL ' + fmt(E.nl * 100, 1) + ' % · NP ' + fmt(Math.round(E.np), 0) + ' rpm · TRQ ' + fmt(Math.round(E.trq), 0) + ' % · ITT ' + fmt(E.itt, 0) + ' °C · blade angle ' + fmt(E.beta, 1) + '°' + (on.length ? '<br>' + on.join(', ') : '');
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
  { t: 'How a turboprop works', sub: 'A gas turbine that drives a propeller', preset: 'cut', dir: 'home', eng: 'idle',
    body: '<p>A turboprop is a gas turbine whose power goes almost entirely into a shaft. The core works like every jet engine: compressors, combustor and turbines (Brayton cycle). But instead of a fast jet, a <b>power turbine</b> takes nearly all the remaining energy out of the gas and drives the propeller through a reduction gearbox.</p><ul>' +
      '<li>The PW150A of the Dash 8-400 gives 3,781 kW (5,071 shp) at take-off.</li>' +
      '<li>The six-blade propeller, 4.115 m across, turns at 1,020 rpm and makes the thrust. The exhaust adds only about 3,750 N.</li>' +
      '<li>Three independent shafts: low-pressure (NL), high-pressure (NH) and the free power turbine with the propeller.</li></ul>' +
      TIP('A propeller accelerates a very large mass of air a little: the highest propulsive efficiency of all gas turbine engines at low and medium speeds. Above about Mach 0.6 to 0.7 the propeller tips get too close to the speed of sound.') },
  { t: 'Propeller and blade angle', sub: 'Feather, flight range, ground range, reverse', preset: 'full', dir: 'front', eng: 'idle', sel: 'blades',
    body: '<p>The blades turn about their long axis. The blade angle decides how big a bite of air each blade takes.</p><ul>' +
      '<li><b>Feather</b> (84.45°): blades edge-on to the airflow. A stopped propeller then has the least drag. Without oil pressure the counterweights drive the blades towards coarse pitch.</li>' +
      '<li><b>Flight range</b> (from the flight idle stop at 16° upwards): the propeller control varies the angle to hold the selected speed.</li>' +
      '<li><b>Ground range</b> (below flight idle, only on the ground): the power lever sets the blade angle directly, down to <b>disc</b>, where the blades are flat and give almost no thrust.</li>' +
      '<li><b>Reverse</b> (down to −19.3°): the blades push the air forwards and brake the aircraft.</li></ul>' +
      TIP('Constant-speed propeller: in flight, more power with the same rpm means a larger blade angle, not a faster propeller. Beta range means the pilot controls the blade angle directly; it must never be selected in flight.'),
    acts: [['Feather', () => { if (!E.feather) $('fthBtn').click(); }], ['Flight idle', pla(35)], ['Disc', pla(20)], ['Maximum reverse', pla(0)]] },
  { t: 'Reduction gearbox and torque', sub: 'From 17,500 to 1,020 rpm', preset: 'drive', eng: 'idle', sel: 'gears',
    body: '<p>The power turbine turns at about 17,500 rpm, far too fast for a propeller. The two-stage <b>reduction gearbox</b> (17.16 : 1) slows it down to 1,020 rpm and multiplies the torque. Two layshafts share the load between the small input pinion and the large output gear. The propeller shaft sits above the engine axis, so the air intake fits underneath.</p>' +
      '<p>The drive shaft into the gearbox carries the full shaft power. Its <b>torque (TRQ)</b> is the main power indication of a turboprop. Power = torque × speed: at the same TRQ a faster propeller absorbs more power.</p>' +
      TIP('Turboprops set power with torque (TRQ), not with N1 or EPR. Shaft power = torque × rotational speed, so TRQ and NP together give the power.'),
    acts: [['Drive train', preset('drive')], ['Whole engine', preset('cut')]] },
  { t: 'Gas generator: two compressors', sub: 'Three axial stages and one impeller', preset: 'core', eng: 'idle', sel: 'hpc',
    body: '<p>The gas generator makes the hot gas for the power turbine. Its compression is split between two spools:</p><ul>' +
      '<li><b>Low-pressure compressor</b>: three axial stages (blisks) on the NL shaft, driven by the single low-pressure turbine stage.</li>' +
      '<li><b>High-pressure compressor</b>: one centrifugal impeller on the NH shaft, driven by the single high-pressure turbine stage. The air enters near the axis and is flung outwards; the diffuser turns speed into pressure.</li>' +
      '<li>Overall pressure ratio about 18 : 1.</li>' +
      '<li>Bleed-off valves on the low-pressure compressor open at low power and during fast power changes so that the compressor stays away from the surge line.</li></ul>' +
      TIP('A centrifugal compressor stage gives a high pressure ratio in a short length and tolerates dirt and damage well. It is typical of small turboprops and helicopter engines.'),
    acts: [['Gas generator spools', preset('gg')], ['Gas generator', preset('core')]] },
  { t: 'Reverse-flow combustor', sub: 'Turbines inside the combustor', preset: 'core', eng: 'toga', sel: 'comb', focus: 'comb',
    body: '<p>The annular combustor works with <b>reverse flow</b>. The compressed air flows aft along the outside of the liner, enters at the rear and burns while flowing forwards. In front of the impeller the gas turns 180° inwards and flows aft again through the turbines.</p><ul>' +
      '<li>The turbines sit inside the combustor, so the engine stays short.</li>' +
      '<li>Twelve fuel nozzles reach into the dome from the rear; two igniter plugs light the mixture during the start.</li>' +
      '<li>The liner walls are cooled through many fine holes (effusion cooling).</li></ul>' +
      TIP('Reverse-flow combustors are typical of small gas turbines such as the PW100 and PT6 families. They shorten the engine at the cost of a longer gas path.') },
  { t: 'Turbines and ITT', sub: 'HP, LP and the free power turbine', preset: 'cut', wedge: 180, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>Four turbine stages take energy out of the gas, one after the other:</p><ul>' +
      '<li><b>High-pressure turbine</b>, 1 stage: drives the impeller and the accessory gearbox (NH). Single-crystal blades, cooled from inside.</li>' +
      '<li><b>Low-pressure turbine</b>, 1 stage: drives the three-stage low-pressure compressor (NL).</li>' +
      '<li><b>Power turbine</b>, 2 stages: a free turbine, linked to the gas generator only by the gas. It drives the propeller.</li></ul>' +
      '<p>The crew watches the <b>inter-turbine temperature (ITT)</b>, measured between gas generator and power turbine. Limit: 880 °C, for a short time 920 °C.</p>' +
      TIP('ITT is measured between the turbines because the gas in front of the high-pressure turbine is too hot for reliable probes. ITT rises with power and outside air temperature.') },
  { t: 'Free turbine and three shafts', sub: 'NL, NH and NP', preset: 'drive', eng: 'idle', sel: 'npt',
    body: '<p>Three shafts turn inside each other without touching:</p><ul>' +
      '<li><b>NL</b>: low-pressure compressor and turbine, 100 % = 27,000 rpm.</li>' +
      '<li><b>NH</b>: impeller and high-pressure turbine, 100 % = 31,150 rpm. The starter turns NH, and NH drives the accessory gearbox.</li>' +
      '<li><b>Power turbine shaft</b>: the innermost and longest, about 17,500 rpm at 100 % propeller speed (1,020 rpm).</li></ul>' +
      '<p>Because the power turbine turns freely, the propeller speed can be chosen independently of the gas generator: 1,020 rpm for take-off and landing, 850 rpm in cruise.</p>' +
      TIP('Free turbine engines are easy to start: the starter only turns the gas generator, not the propeller. The propeller starts to turn once hot gas flows through the power turbine.'),
    acts: [['Drive train', preset('drive')], ['Gas generator spools', preset('gg')], ['Whole engine', preset('cut')]] },
  { t: 'Power lever and propeller speed', sub: 'Lever ranges and rating detents', preset: 'full', dir: 'home', eng: 'idle',
    body: '<p>The power lever runs from maximum reverse through disc and flight idle to the rating detent. Open the Run tab to watch the gauges.</p><ul>' +
      '<li><b>Below flight idle</b> (ground range): the lever sets the blade angle directly, down to disc and reverse.</li>' +
      '<li><b>Above flight idle</b>: the lever demands power; the engine computer meters the fuel and the propeller control holds the selected speed.</li>' +
      '<li>At the <b>detent</b> the engine gives the rating that belongs to the selected propeller speed: 1,020 rpm for take-off power (NTOP), 900 rpm for climb (MCL), 850 rpm for cruise (MCR).</li></ul>' +
      TIP('On a constant-speed turboprop, the power lever controls power (torque) and the condition or speed selector controls propeller rpm. In flight the blade angle follows automatically.'),
    acts: [['Flight idle', pla(35)], ['Half power', pla(58)], ['Take-off detent', () => { E.npSel = 1020; setPla(80); dirty = true; }], ['Cruise detent', () => { E.npSel = 850; setPla(80); dirty = true; }]] },
  { t: 'Engine start', sub: 'Electric start with the starter-generator', preset: 'cut', dir: 'home', eng: 'off',
    w: '<p>The PW150A starts electrically; it does not need bleed air from an APU. The engine computer runs the start. The thresholds in the model are approximate:</p><ul>' +
      '<li>The DC <b>starter-generator</b> on the accessory gearbox turns the NH spool through the tower shaft.</li>' +
      '<li>At about 8 % NH ignition and fuel come on. If there is no light-up within 16 seconds, the computer aborts the start.</li>' +
      '<li><b>Light-up</b>: ITT rises quickly. Hot gas reaches the power turbine and the propeller begins to turn.</li>' +
      '<li>At 50 % NH starter and ignition switch off; the engine accelerates to idle on its own. The starter then works as a generator.</li></ul>',
    body: '<p>Press «Start the engine» and watch the values. The propeller stays in feather until the engine runs.</p><p class="ar-exam" id="live" style="font-variant-numeric:tabular-nums">–</p>' +
      TIP('During a turboprop start the crew watches ITT for a hot start and NH for a hung start. With a free turbine the propeller only turns once gas flows through the power turbine.'),
    acts: [['Start the engine', startEngine], ['Shut down', () => { E.master = false; setPla(35); dirty = true; }]] },
  { t: 'Air intake and inertial separator', sub: 'Keeping ice and debris out', preset: 'glass', dir: 'side', eng: 'idle', sel: 'intake',
    body: '<p>The intake lies directly behind the propeller, below the spinner. The duct leads the air under the gearbox and then turns it upwards into the engine.</p><ul>' +
      '<li>Heavy particles such as water, ice or small stones cannot follow this bend. They fly straight on into the <b>bypass duct</b> and leave the nacelle at the underside.</li>' +
      '<li><b>Bypass doors</b> at the end of the duct open this path, for example in icing conditions.</li>' +
      '<li>The air enters the engine from below into an annular plenum, because the drive shaft to the gearbox runs right through the inlet.</li></ul>' +
      TIP('An inertial separator uses the inertia of heavy particles: the air can follow a sharp bend, ice and debris cannot. It protects the compressor against foreign object damage and ice.') },
  { t: 'Feathering', sub: 'When an engine fails', preset: 'full', dir: 'front', eng: 'idle', sel: 'propctl',
    body: '<p>If an engine fails, its windmilling propeller causes a lot of drag. Turning the blades to <b>feather</b> stops the propeller and reduces the drag to a minimum.</p><ul>' +
      '<li>The propeller electronic control (PEC) commands the propeller control unit, which meters the oil pressure to the hub.</li>' +
      '<li>If an engine fails during take-off, the automatic system feathers its propeller. An electric auxiliary pump can feather the propeller without engine oil pressure.</li>' +
      '<li>An independent overspeed governor steps in if the propeller turns too fast.</li></ul>' +
      TIP('A windmilling propeller in fine pitch gives very high drag and makes the aircraft hard to control with one engine out. Feathering is one of the first actions after an engine failure.'),
    acts: [['Feather', () => { if (!E.feather) $('fthBtn').click(); }], ['Unfeather', () => { if (E.feather) $('fthBtn').click(); }]] },
  { t: 'Exam summary', sub: 'What to remember about turboprops', preset: 'cut', wedge: 180, dir: 'side', eng: 'idle', lbl: 'stationen',
    body: '<ul><li>Power goes into the shaft: the propeller makes the thrust, the exhaust only a little.</li>' +
      '<li>A free power turbine drives the propeller through a reduction gearbox; the gas generator turns independently.</li>' +
      '<li>Power is set and read with torque (TRQ); propeller speed (NP) is selected separately.</li>' +
      '<li>Main temperature limit: ITT, measured between the turbines.</li>' +
      '<li>Blade angle ranges: feather, flight range above the flight idle stop, ground (beta) range, disc and reverse.</li>' +
      '<li>Centrifugal compressor and reverse-flow combustor keep the engine short and robust.</li></ul>' +
      TIP('Typical exam questions: why a reduction gearbox is needed, what a free turbine is, why ITT and not TIT is measured, what beta range means and why the propeller is feathered after an engine failure.') }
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
    el: '#lessons', items: LES_ITEMS, key: 'pw150a', open: lesson,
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
/* beim Laden läuft das Triebwerk im Flugleerlauf; wer weniger Bewegung wünscht, bekommt es abgestellt mit Blättern in Segelstellung */
if (!REDUCED) { E.master = true; E.lit = true; E.fuel = true; E.pf = PF_FI; E.nh = nhOf(PF_FI); E.nl = nlOf(E.nh); E.beta = B_FI; E.np = NP100 * Math.cbrt(PF_FI / kOf(B_FI)); E.itt = ittOf(PF_FI); E.ff = ffOf(PF_FI); E.heat = 0.3 + 0.7 * Math.pow(PF_FI, 0.6); }
else { S.flow = false; }
setPla(35); setPitch(E.beta); setRot(); bladeAnchor();
lesson(0);
syncUI(); syncEngineUI();
requestAnimationFrame(frame);
window.__pw150a = { S, E, PROP, GEAR, lesson, PARCEL, comps, byId, camera, controls, STN, bare: on => Rahmen.setMenu(!on), isBare: () => document.body.classList.contains('ar-bare'), lblCheck: () => LBL.filter(l => l.shown && !l.c.ghost && !(l.c.free && VISB.off())).map(l => l.c.id + ':' + (VISB.at(l.c) ? 1 : 0)).join(' '), settled: () => !visDirty && !VISB.busy() && !camAnim && !lblAnim && !dirty && S.exTo == null, probe: (s, r, h) => VISB.probe(P3(s, r, h || 0)), skip() { stepCam(9); if (S.exTo != null) { S.explode = S.exTo; S.exTo = null; applyExplode(); syncUI(); } dirty = true; }, warp(t) { for (let i = 0; i < t / 0.05; i++) stepEngine(0.05); dirty = true; }, runPreset: id => runPreset(PRESETS.filter(p => p.id === id)[0], 0), select: id => select(id ? byId[id] : null), setWedge, setAx, goView: n => goView(n, 0), cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; }, set(k, v) { S[k] = v; applyCut(); applyExplode(); applyVis(); }, eng(k, v) { E[k] = v; if (k === 'pla') $('lever').value = v; dirty = true; }, info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return { comps: comps.length, tris: Math.round(tris), calls, pr }; } };
})();
