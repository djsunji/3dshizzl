/* Pratt & Whitney PW1900G, interaktives Schnittmodell. Quellen: src/js/00-core.js bis 60-start.js, zusammengefügt von src/build.sh */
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
const HOME = { p: new T.Vector3(-4.6, 2.3, 6.4), t: new T.Vector3(1.0, -0.1, 0) };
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
  const g = new T.GridHelper(36, 36, 0x24384a, 0x1b2a38); g.position.y = -1.78;
  g.material.transparent = true; g.material.opacity = 0.5; bgScene.add(g);
  bgScene.fog = new T.Fog(0x0d151d, 7, 19);
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const sh = new T.Mesh(new T.PlaneGeometry(8.2, 4.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cvs), transparent: true, depthWrite: false }));
  sh.rotation.x = -PI / 2; sh.position.set(1.1, -1.775, 0); bgScene.add(sh);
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
  PIPES.push({ c, rad, cid: comps.length ? comps[comps.length - 1].id : '' });      // Mittellinie für die Durchdringungsprüfung im Test (pruef-rohre.js)
  return merge([g].concat(caps));
}
const PIPES = [];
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
    const yc = (q.y0 + q.y1) / 2, h = (q.y1 - q.y0) / 2, eb = q.eb || e;       // eb: eigene Rundung für die untere Hälfte, kleiner heisst kantiger
    for (let k = 0; k < n; k++) { const a = k / n * TAU, cs = Math.cos(a), sn = Math.sin(a), ek = sn < 0 ? eb : e; pos.push(q.s, yc + h * Math.sign(sn) * Math.pow(Math.abs(sn), ek), q.w * Math.sign(cs) * Math.pow(Math.abs(cs), ek)); }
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

/* ---------- Geometrie: Zahnrad mit Pfeilverzahnung ----------
   z Zähne, Modul m, Breite w, Zahnmitte bei Winkel 0 (+y), Drehwinkel wie rotation.x.
   o: inner (Innenverzahnung, rim = Aussenradius), bore (Bohrung), beta (Schrägungswinkel), hand (+1/-1), gap (Nut zwischen den beiden Zahnhälften), ns */
function gearGeo(z, m, w, o) {
  o = o || {};
  const rp = z * m / 2, inner = !!o.inner, hand = o.hand || 1, tb = Math.tan(o.beta == null ? 0.44 : o.beta), gap = o.gap == null ? w * 0.1 : o.gap, ns = o.ns || 4;
  const ra = inner ? rp - m : rp + m, rf = inner ? rp + 1.25 * m : rp - 1.25 * m, rg = inner ? rf + 0.5 * m : rf - 0.5 * m, rb = inner ? o.rim : (o.bore || rf * 0.5);
  const U = [-0.30, -0.14, 0.14, 0.30], RT = [rf, ra, ra, rf], N = z * 4, sec = [], hw = w / 2 - gap / 2;
  /* Pfeilverzahnung: der Verdrehwinkel zählt von der Radmitte aus, damit Räder verschiedener Breite sauber ineinandergreifen */
  for (let j = 0; j <= ns; j++) { const x = -w / 2 + hw * j / ns; sec.push([x, hand * tb * x / rp, 1]); }
  sec.push([-gap / 2, -hand * tb * gap / 2 / rp, 0], [gap / 2, -hand * tb * gap / 2 / rp, 0]);
  for (let j = ns; j >= 0; j--) { const x = w / 2 - hw * j / ns; sec.push([x, -hand * tb * x / rp, 1]); }
  const pos = [], idx = [], M = sec.length;
  sec.forEach(q => { for (let i = 0; i < N; i++) { const a = (Math.floor(i / 4) + U[i % 4]) / z * TAU + q[1], r = q[2] ? RT[i % 4] : rg; pos.push(q[0], r * Math.cos(a), r * Math.sin(a)); } });
  const b2 = pos.length / 3;
  [-w / 2, w / 2].forEach(x => { for (let i = 0; i < N; i++) { const a = (Math.floor(i / 4) + U[i % 4]) / z * TAU; pos.push(x, rb * Math.cos(a), rb * Math.sin(a)); } });
  const TT = (j, i) => j * N + (i % N), BB = (e, i) => b2 + e * N + (i % N);
  const quad = (a, b, c, d, flip) => { if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); };
  for (let j = 0; j < M - 1; j++) for (let i = 0; i < N; i++) quad(TT(j, i), TT(j, i + 1), TT(j + 1, i), TT(j + 1, i + 1), inner);
  for (let i = 0; i < N; i++) {
    quad(BB(0, i), BB(0, i + 1), BB(1, i), BB(1, i + 1), !inner);
    quad(TT(0, i), BB(0, i), TT(0, i + 1), BB(0, i + 1), inner);
    quad(TT(M - 1, i), TT(M - 1, i + 1), BB(1, i), BB(1, i + 1), inner);
  }
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g = g.toNonIndexed(); g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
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

/* ---------- Strömungskanal (Achse s in m; Fan-Nabe vorn bei s = 0; Spinnerspitze bei -0,419; Flansch A bei -0,28; hinterer Flansch bei 2,765: Flansch zu Flansch 3,045 m) ---------- */
const HUBF = [[-0.419, 0], [-0.413, 0.018], [-0.39, 0.046], [-0.34, 0.085], [-0.26, 0.135], [-0.17, 0.181], [-0.08, 0.219], [0, 0.245],
  [0.08, 0.268], [0.16, 0.292], [0.24, 0.316], [0.30, 0.333], [0.36, 0.345], [0.44, 0.351], [0.52, 0.353],
  [0.60, 0.355], [0.68, 0.358], [0.74, 0.359], [0.79, 0.352], [0.84, 0.328], [0.89, 0.288], [0.94, 0.240], [0.99, 0.190], [1.04, 0.145], [1.08, 0.120], [1.11, 0.112],
  [1.16, 0.117], [1.24, 0.131], [1.32, 0.146], [1.40, 0.158], [1.48, 0.168], [1.54, 0.174], [1.59, 0.178]];
const TIPF = [[0.33, 0.440], [0.345, 0.437], [0.40, 0.433], [0.46, 0.430], [0.52, 0.427],
  [0.58, 0.420], [0.66, 0.408], [0.74, 0.397], [0.79, 0.388], [0.84, 0.366], [0.89, 0.330], [0.94, 0.287], [0.99, 0.246], [1.04, 0.218], [1.08, 0.205], [1.11, 0.201],
  [1.16, 0.200], [1.24, 0.198], [1.32, 0.196], [1.40, 0.194], [1.48, 0.193], [1.54, 0.192], [1.59, 0.192]];
const HUBT = [[1.875, 0.214], [1.92, 0.214], [1.97, 0.213], [2.03, 0.212], [2.09, 0.216], [2.15, 0.223], [2.20, 0.230], [2.25, 0.236], [2.34, 0.244], [2.44, 0.251], [2.53, 0.256], [2.60, 0.256], [2.68, 0.252], [2.765, 0.245]];
const TIPT = [[1.875, 0.244], [1.92, 0.248], [1.97, 0.254], [2.03, 0.262], [2.09, 0.280], [2.15, 0.303], [2.20, 0.322], [2.25, 0.340], [2.34, 0.370], [2.44, 0.398], [2.53, 0.415], [2.60, 0.416], [2.68, 0.410], [2.765, 0.400]];
const PLUG = [[2.765, 0.245], [2.86, 0.238], [2.98, 0.205], [3.10, 0.158], [3.22, 0.105], [3.34, 0.058], [3.42, 0.030], [3.45, 0.018]];
const NOZI = [[2.765, 0.400], [2.88, 0.388], [3.0, 0.365], [3.12, 0.335]];
const BYI = [[0.33, 0.440], [0.342, 0.456], [0.38, 0.476], [0.46, 0.500], [0.58, 0.528], [0.74, 0.560], [0.95, 0.592], [1.2, 0.618], [1.5, 0.630], [1.8, 0.622], [2.08, 0.592], [2.35, 0.545], [2.6, 0.488], [2.765, 0.445], [2.95, 0.395], [3.12, 0.352]];
const BYO = [[-0.90, 0.985], [-0.888, 0.946], [-0.85, 0.910], [-0.78, 0.890], [-0.66, 0.891], [-0.50, 0.905], [-0.28, 0.929], [0, 0.929], [0.3, 0.929], [0.6, 0.931], [0.9, 0.940], [1.3, 0.955], [1.65, 0.945], [1.9, 0.905], [2.08, 0.862]];
const NAO = [[-0.90, 0.985], [-0.892, 1.03], [-0.85, 1.078], [-0.72, 1.128], [-0.50, 1.160], [-0.28, 1.173], [0.2, 1.178], [0.8, 1.176], [1.2, 1.152], [1.6, 1.07], [1.9, 0.955], [2.08, 0.876]];
const fHubF = curveFn(HUBF), fTipF = curveFn(TIPF), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT), fPlug = curveFn(PLUG), fNozI = curveFn(NOZI);
const fByI = curveFn(BYI), fByO = curveFn(BYO), fNaO = curveFn(NAO);
/* Kernstrom innen/aussen über die ganze Länge */
function fHub(s) { return s <= 1.59 ? fHubF(s) : s < 1.875 ? lerp(0.178, 0.214, sstep(1.59, 1.875, s)) : s <= 2.765 ? fHubT(s) : fPlug(s); }
function fTip(s) { return s < 0.33 ? 0.44 : s <= 1.59 ? fTipF(s) : s < 1.875 ? lerp(0.192, 0.244, sstep(1.59, 1.875, s)) : s <= 2.765 ? fTipT(s) : fNozI(Math.min(s, 3.12)); }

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
/* ---------- Wälzlager: Ringe + Kugeln ('B'), Rollen ('R') oder Kegelrollen ('T', dir = Neigung) ---------- */
function bearing(c, rotG, s, rm, kind, size, mIn, mOut, mBall, dir) {
  const b = size || 0.011, w = kind === 'B' ? b * 2.0 : b * 2.6, t = kind === 'T' ? 0.26 * (dir || 1) : 0, d = Math.tan(t) * w / 2, e = Math.abs(d);
  rotG.add(new T.Mesh(revolve([[s - w / 2, rm - b * 1.75 - e], [s + w / 2, rm - b * 1.75 - e], [s + w / 2, rm - b * 0.75 + d], [s - w / 2, rm - b * 0.75 - d]], { seg: 48 }), mIn));
  c.stat.add(new T.Mesh(revolve([[s - w / 2, rm + b * 0.75 - d], [s + w / 2, rm + b * 0.75 + d], [s + w / 2, rm + b * 1.75 + e], [s - w / 2, rm + b * 1.75 + e]], { seg: 48 }), mOut));
  const n = Math.floor(TAU * rm / (b * 2.5));
  let g;
  if (kind === 'B') { g = new T.SphereGeometry(b * 0.82, 12, 8); g.translate(s, rm, 0); }
  else { g = new T.CylinderGeometry(b * 0.72, b * 0.72, w * 0.8, 10); g.rotateZ(PI / 2 + t); g.translate(s, rm, 0); }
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
const SPIN = [];                                   // {g, spool}: 1 = N1, 2 = N2, 3 = Fan
const VSV = [];                                    // verstellbare Leitschaufelreihen
/* Fan-Getriebe: Zähnezahlen so gewählt, dass 98 : 32 = 3,0625 (Übersetzung laut EASA) und sich fünf Sternräder gleichmässig einbauen lassen.
   Winkel wie rotation.x; das erste Sternrad liegt bei 45° und damit mitten im Längsschnitt */
const GEAR = { zs: 32, zp: 33, zr: 98, n: 5, a0: PI / 4, m: 0.004245, s: 0.4725, w: 0.115, stars: [] };
GEAR.i = GEAR.zr / GEAR.zs; GEAR.cd = (GEAR.zs + GEAR.zp) * GEAR.m / 2;
const C_TI = lin(0xc9d1d8), C_BLADE = lin(0x2b3138);

c = comp({
  id: 'spinner', name: 'Spinner', ata: '72-30', color: 0x30363d, spool: 3, anchor: [-0.24, 0.146, 0], lift: 34,
  text: 'The spinner guides the air smoothly onto the blade roots and covers the fan hub. It turns with the fan, about three times slower than the low-pressure shaft. The white marking shows the ground crew from far away whether the fan is turning.',
  facts: [['Turns with', 'Fan (behind the gearbox)'], ['Marking', 'Rotation warning for the ground crew'], ['Leading edge', 'Reference point of the overall length of 3.184 m']]
});
(function () {
  const S0 = HUBF[0][0], cvs = document.createElement('canvas'); cvs.width = 512; cvs.height = 256;
  const x = cvs.getContext('2d'); x.fillStyle = '#262b31'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#eef1f3';
  for (let y = 0; y < 256; y++) {
    const r = fHubF(S0 * (1 - y / 255));
    if (r < 0.07 || r > 0.205) continue;
    const w = 512 * 0.03 / (TAU * r), x0 = ((r / 0.245) * 0.5 * 512) % 512; x.fillRect(x0, y, w, 1); if (x0 + w > 512) x.fillRect(x0 - 512, y, w, 1);
  }
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.wrapS = T.RepeatWrapping; tex.anisotropy = 4;
  const out = sample(fHubF, S0, 0, 26), inn = [];
  for (let i = out.length - 1; i >= 3; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.008)]);
  inn.push([S0 + 0.014, 0]);
  m = c.mr(0xffffff, { map: tex, metal: 0.35, rough: 0.38, cut: 0x59626c });
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50, uvFn: (s, r, u) => [u, 1 - (s - S0) / -S0] }), m);
})();

c = comp({
  id: 'fan', name: 'Fan', ata: '72-30', color: 0x2b3138, spool: 3, anchor: [0.14, 0.74, 0], lift: 46,
  text: 'The fan produces most of the thrust: for every kilogram of air that flows through the core, about twelve kilograms go through the bypass duct. Because the gearbox decouples it from the turbine, it turns slowly, which makes it quiet and economical. The wide-chord blades are made of a high-strength aluminium alloy with a titanium leading edge against bird strike and erosion. They sit in the fan hub on the fan shaft.',
  facts: [['Diameter', '1.85 m (73 in)'], ['Bypass ratio', '12 : 1'], ['Blades', 'Aluminium alloy, titanium leading edge'], ['Number in the model', '18, as on the fan of the same size of the PW1500G'], ['Maximum speed', '3,461 rpm'], ['Drive', 'Ring gear of the gearbox, 3.0625 times slower than N1'], ['Direction', 'opposite to the low-pressure shaft']],
  parts: ['Fan blades', 'Fan hub']
});
m = c.mr(0xffffff, { vc: true, metal: 0.55, rough: 0.34, cut: 0x4a535c });
g = bladeGeo({
  s: 0.14, nu: 10, nv: 16, embed: 0.014,
  chord: v => lerp(0.27, 0.385, Math.pow(v, 0.8)),
  stag: v => -(0.20 + 0.92 * Math.pow(v, 0.85)),
  camber: v => -lerp(0.10, 0.012, Math.pow(v, 0.7)),
  thick: v => lerp(0.085, 0.022, Math.pow(v, 0.6)),
  rh: fHubF, rt: () => 0.9265,
  sweep: v => -0.045 * Math.sin(PI * Math.pow(v, 1.25)) + 0.03 * v * v * v,
  lean: v => 0.028 * Math.sin(PI * v),
  colorFn: (x, v) => { const e = x < 0.09 + 0.05 * v ? C_TI : C_BLADE; return [e.r, e.g, e.b]; }
});
ring(c.rot, g, m, 18);
c.add(revolve(shellPts(fHubF, 0.0, 0.30, -0.012, 12), { seg: 72 }), c.mr(0x8a96a2, { metal: 0.6, rough: 0.4 }));
c.add(revolve([[0.03, 0.238], [0.27, 0.309], [0.27, 0.272], [0.195, 0.228], [0.18, 0.150], [0.215, 0.128], [0.215, 0.118], [0.09, 0.118], [0.09, 0.128], [0.135, 0.150], [0.12, 0.212], [0.03, 0.200]], { seg: 72 }), c.mr(0x9aa6b1, { metal: 0.85, rough: 0.35 }));

c = comp({
  id: 'fancase', name: 'Fan case', ata: '72-70', color: 0x4f5963, anchor: [0.30, 0.966, 0], lift: 26,
  text: 'The fan case surrounds the fan and safely holds a released blade (containment). An abradable liner sits over the blade tips; acoustic panels in front of and behind it absorb fan noise. The front flange carries the air intake and is the reference point of the engine length. In the model the control computers and the oil tank sit on the outside.',
  facts: [['Nominal diameter', '2.006 m'], ['Task', 'Blade containment, noise reduction'], ['Length flange to flange', '3.045 m, from the front flange to the turbine exhaust case']],
  parts: ['Containment ring', 'Abradable liner', 'Acoustic panels']
});
c.add(revolve(casePts(fByO, -0.28, 0.58, 0.030, [[-0.274, 0.044, 0.012], [0.574, 0.032, 0.012], [0.13, 0.02, 0.34], [-0.20, 0.014, 0.008], [0.37, 0.014, 0.008], [0.47, 0.014, 0.008]], 16), {}), c.ms(c.color, { metal: 0.35, rough: 0.5 }));
c.add(revolve([[-0.01, 0.9279], [0.27, 0.9279], [0.27, 0.934], [-0.01, 0.934]], {}), c.ms(0xa8c9b2, { metal: 0.05, rough: 0.8 }));
c.add(revolve(shellPts(s => fByO(s) - 0.0012, 0.30, 0.572, 0.005, 6), {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));
c.add(revolve(shellPts(s => fByO(s) - 0.0012, -0.272, -0.03, 0.005, 6), {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));

c = comp({
  id: 'fegv', name: 'Fan exit guide vanes (FEGV)', ata: '72-70', color: 0x9aa7b3, anchor: [0.745, 0.80, 0], lift: 30,
  text: 'The vanes behind the fan (fan exit guide vanes) take the swirl out of the bypass flow and straighten it. At the same time they are structure: they connect the fan case with the fan intermediate case and carry the loads of the fan module into the core.',
  facts: [['Abbreviation', 'FEGV'], ['Task', 'Straighten the flow, carry loads'], ['Number in the model', '44, approximated'], ['Station', '14 (bypass flow behind the vanes)']]
});
m = c.ms(c.color, { metal: 0.6, rough: 0.4 });
g = bladeGeo({ s: 0.66, nu: 6, nv: 6, chord: [0.15, 0.19], stag: [0.26, 0.2], camber: 0.055, thick: 0.065, rh: fByI, rt: fByO, embed: 0.006, gap: -0.006, sweep: v => 0.10 * v });
ring(c.stat, g, m, 44, 0.5);
c.add(revolve(casePts(fByO, 0.58, 0.90, 0.03, [[0.586, 0.032, 0.012], [0.894, 0.03, 0.012]], 8), {}), m);

/* ====================== FAN-ZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'fic', name: 'Fan intermediate case', ata: '72-30', color: 0x9ca7b0, anchor: [0.52, 0.514, 0], lift: 70,
  text: 'The fan intermediate case is the backbone of the fan module. Its flow splitter separates core and bypass flow. Struts in the core duct connect the outer ring with the hub, which carries the two tapered roller bearings of the fan shaft and the fan gearbox. At its rear end sit the variable inlet guide vanes of the low-pressure compressor.',
  facts: [['Abbreviation', 'FIC'], ['Struts in the core duct', '8 (PW1000G family)'], ['Carries', 'Bearings no. 1 and 1.5, fan gearbox'], ['Outside', 'Roots of the outlet guide vanes'], ['Outlet grilles', 'for the bleed air of the low-pressure compressor']],
  parts: ['Flow splitter', 'Struts', 'Hub', 'Outlet grilles']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.42 });
c.add(revolve(sample(fByI, 0.331, 0.362, 5).concat([[0.362, fByI(0.362) - 0.008], [0.362, fTipF(0.362) + 0.010]], sample(fTipF, 0.331, 0.362, 4).reverse()), { crease: 50 }), m);   // Nase des Strömungsteilers
c.add(revolve(shellPts(fByI, 0.36, 0.90, -0.008, 26), {}), m);                                   // Aussenhaut bis zur Kernverkleidung
c.add(revolve(casePts(fTipF, 0.36, 0.515, 0.010, [[0.509, 0.012, 0.012]], 8), {}), m);           // Kernkanal aussen
c.add(revolve(shellPts(fHubF, 0.305, 0.515, -0.012, 10), {}), m);                                // Kernkanal innen (Nabe)
c.add(revolve([[0.503, 0.296], [0.515, 0.296], [0.515, 0.342], [0.503, 0.342]], {}), m);         // hinterer Nabenflansch: Getriebeaufhängung und Lagerträger Nr. 2
ring(c.stat, bladeGeo({ s: 0.405, nu: 6, nv: 4, chord: 0.10, stag: 0, camber: 0, thick: 0.15, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), m, 8, 0.5);
ring(c.stat, bladeGeo({ s: 0.43, nu: 4, nv: 2, chord: 0.10, stag: 0, camber: 0, thick: 0.10, rh: s => fTipF(s) + 0.008, rt: s => fByI(s) - 0.006, embed: 0, gap: 0 }), m, 8, 0.5);
(function () {
  const lou = []; for (let i = 0; i < 8; i++) lou.push(boxAt(0.07, 0.006, 0.11, 0.82, fByI(0.82) + 0.001, (i + 0.5) * 1.5, { rz: Math.atan2(fByI(0.86) - fByI(0.78), 0.08) }));
  c.add(merge(lou), c.ms(0x30383f, { metal: 0.4, rough: 0.6 }));
})();

/* ====================== FAN-GETRIEBE ====================== */
c = comp({
  id: 'fdgs', name: 'Fan gearbox (FDGS)', ata: '72-10', color: 0xd8b25a, spoolTxt: 'Sun gear N1, ring gear fan', anchor: [0.4725, 0.241, 0], lift: 96,
  text: 'The gearbox is what makes a geared turbofan. It lets each part run at its best speed: the fan turns slowly, while the low-pressure compressor and turbine turn fast and therefore need only a few stages. It is an epicyclic gearbox in star arrangement. The sun gear hangs on the low-pressure shaft through a flexible coupling, five star gears run on journal bearings in a fixed carrier, and the ring gear drives the fan shaft. Because the carrier stands still, the fan turns opposite to the low-pressure shaft. The herringbone teeth cancel the axial forces of the helical teeth, and the flexible mounting keeps deflections of the engine away from the gear meshes.',
  facts: [['Abbreviation', 'Fan drive gear system (FDGS)'], ['Type', 'Epicyclic gearbox in star arrangement, fixed carrier'], ['Ratio', '3.0625 : 1'], ['Gears', 'Sun gear, 5 star gears, ring gear'], ['Teeth', 'Herringbone (double helical)'], ['Star gear bearings', 'Journal bearings (PW1000G family)'], ['Tooth counts in the model', '32 / 33 / 98, approximated'], ['Emergency lubrication', 'Auxiliary oil pump on the fan drive in case the fan windmills (PW1000G family)']],
  parts: ['Sun gear', 'Star gears', 'Ring gear', 'Carrier with journal pins', 'Torque frame', 'Flexible mounting', 'Input coupling']
});
(function () {
  const G = GEAR, mSun = c.mr(0x5b9be0, { metal: 0.9, rough: 0.3 }), mStar = c.mr(c.color, { metal: 0.9, rough: 0.3 }), mRing = c.ms(0x9aa6b1, { metal: 0.9, rough: 0.32, cut: 0x9aa6b1 });
  const mCar = c.ms(0x6f7b87, { metal: 0.75, rough: 0.42 }), mPin = c.mr(0xe9edf0, { metal: 0.95, rough: 0.22 }), mFlex = c.ms(0x8b959d, { metal: 0.75, rough: 0.42 });
  /* Sonnenrad und Eingangskupplung auf N1 */
  const g1 = c.spin(1), sun = gearGeo(G.zs, G.m, G.w, { hand: 1, bore: 0.045 }); sun.translate(G.s, 0, 0);
  c.add(sun, mSun, g1);
  c.add(revolve([[0.41, 0.045], [0.545, 0.045], [0.553, 0.084], [0.565, 0.084], [0.573, 0.056], [0.581, 0.056], [0.589, 0.084], [0.601, 0.084], [0.607, 0.064], [0.618, 0.064],
    [0.618, 0.058], [0.602, 0.058], [0.597, 0.078], [0.593, 0.078], [0.585, 0.050], [0.569, 0.050], [0.561, 0.078], [0.557, 0.078], [0.549, 0.039], [0.41, 0.039]], { seg: 48 }), c.mr(0x4c8fd9, { metal: 0.85, rough: 0.3 }), g1);
  /* fünf Sternräder: drehen um feste Zapfen */
  const sg = gearGeo(G.zp, G.m, G.w - 0.006, { hand: -1, bore: 0.0345 }), hrs = [];
  for (let k = 0; k < G.n; k++) {
    const a = G.a0 + k * TAU / G.n, grp = new T.Group();
    grp.position.set(G.s, G.cd * Math.cos(a), G.cd * Math.sin(a));
    grp.userData.ph = a * (1 + G.zs / G.zp) + PI - PI / G.zp;
    grp.add(new T.Mesh(sg, mStar)); c.stat.add(grp); G.stars.push(grp); hrs.push(-a / H2R);
  }
  /* Hohlrad: dreht mit der Fan-Welle, wird vom Längsschnitt geöffnet */
  const g3 = c.spin(3), rg = gearGeo(G.zr, G.m, G.w, { inner: true, hand: -1, rim: 0.240 });
  rg.rotateX(G.a0 * (G.zs + G.zr) / G.zr + PI * (G.zp - 2) / G.zr); rg.translate(G.s, 0, 0);
  c.add(rg, mRing, g3);
  /* Träger: Lagerzapfen, vordere und hintere Platte, Stege zwischen den Rädern */
  ringAt(c.stat, cylAt(0.034, 0.152, 0.472, G.cd, 0, { seg: 24 }), mPin, hrs);
  c.add(revolve([[0.400, 0.105], [0.408, 0.105], [0.408, 0.184], [0.400, 0.184]], { seg: 72 }), mCar);
  c.add(revolve([[0.536, 0.092], [0.546, 0.092], [0.546, 0.186], [0.560, 0.186], [0.560, 0.215], [0.536, 0.215]], { seg: 72 }), mCar);
  ringAt(c.stat, cylAt(0.014, 0.128, 0.472, 0.166, 0, { seg: 12 }), mCar, hrs.map(h => h - 1.2));
  c.add(torusAt(0.166, 0.007, 0.568, { seg: 64, rs: 6 }), c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 }));
  /* Drehmomentrahmen mit biegeweicher Aufhängung am Fan-Zwischengehäuse */
  c.add(revolve([[0.550, 0.213], [0.556, 0.213], [0.556, 0.253], [0.541, 0.270], [0.556, 0.287], [0.530, 0.307], [0.523, 0.307], [0.523, 0.312], [0.515, 0.312], [0.515, 0.297], [0.527, 0.301], [0.547, 0.286], [0.533, 0.270], [0.550, 0.251]], { seg: 72 }), mFlex);
})();

/* ====================== NIEDERDRUCKVERDICHTER ====================== */
const LPCS = { igv: 0.495, R: [0.535, 0.612, 0.688], S: [0.573, 0.650, 0.728] };
c = comp({
  id: 'lpc', name: 'Low-pressure compressor', ata: '72-30', color: 0x5aa6d8, spool: 1, anchor: [0.612, 0.42, 0], lift: 58,
  text: 'Three stages pre-compress the core flow. Unlike in an engine without a gearbox, the low-pressure compressor does not turn with the fan but with the fast low-pressure shaft, up to 10,600 rpm. That is why three stages are enough. The inlet guide vanes are variable and adapt the inflow to the speed.',
  facts: [['Stages', '3'], ['Shaft', 'N1, up to 10,600 rpm'], ['Direction', 'opposite to the fan'], ['Inlet guide vanes', 'variable (PW1000G family)'], ['Type', 'axial, drum rotor']],
  parts: ['Inlet guide vanes', '3 rotor stages', '3 stator rows', 'Drum with hub', 'Case']
});
(function () {
  const mR = c.mr(c.color, { metal: 0.8, rough: 0.32 }), mS = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 }), mV = c.ms(0xbcc9d1, { metal: 0.8, rough: 0.35 });
  /* die Niederdruckwelle dreht entgegen dem Fan: Schaufeln gespiegelt */
  LPCS.R.forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 5, nv: 3, chord: 0.031, stag: [0.55, 0.80], camber: [0.075, 0.04], thick: 0.075, rh: fHubF, rt: fTipF, gap: 0.002 }), mR, 56 + i * 6));
  LPCS.S.forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: 0.027, stag: [-0.42, -0.48], camber: -0.085, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), mS, 78 + i * 6, 0.5));
  const s0 = LPCS.igv, im = ring(c.stat, bladeGeo({ s: 0, nu: 5, nv: 3, chord: 0.028, stag: [-0.10, -0.14], camber: -0.045, thick: 0.075, rh: x => fHubF(x + s0), rt: x => fTipF(x + s0), embed: -0.0015, gap: -0.004 }), mV, 60, 0);
  VSV.push({ im, s: s0, n: 60, ph: 0 });
  /* Trommel, Nabenscheibe und Wellenstummel */
  const mD = c.mr(0x4f93c2, { metal: 0.8, rough: 0.35 });
  c.add(revolve(shellPts(fHubF, 0.518, 0.742, -0.009, 12), { seg: 72 }), mD);
  c.add(revolve([[0.700, 0.349], [0.714, 0.349], [0.720, 0.105], [0.762, 0.078], [0.762, 0.062], [0.615, 0.062], [0.615, 0.078], [0.697, 0.078], [0.704, 0.105]], { seg: 72 }), mD);
  c.add(revolve(casePts(fTipF, 0.518, 0.745, 0.010, [[0.524, 0.012, 0.01], [0.739, 0.014, 0.012]], 10), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));
  /* Stellring und Hebel des Eintrittsleitrads */
  const mL = c.ms(0xd9dee2, { metal: 0.9, rough: 0.28 }), rc = fTipF(s0) + 0.010;
  c.add(torusAt(rc + 0.024, 0.005, s0 - 0.028, { seg: 72, rs: 6 }), mL);
  ring(c.stat, merge([boxAt(0.034, 0.004, 0.008, s0 - 0.014, rc + 0.024, 0), cylAt(0.004, 0.028, s0, rc + 0.011, 0, { ax: 'r', seg: 6 })]), mL, 60, 0);
})();

/* ====================== VERDICHTER-ZWISCHENGEHÄUSE ====================== */
const BLD = { ring: null, d: 0.034 };
c = comp({
  id: 'cic', name: 'Compressor intermediate case', ata: '72-30', color: 0x9aa3ab, anchor: [0.90, 0.33, 0], lift: 100,
  text: 'The compressor intermediate case connects the low- and high-pressure compressors. Its gooseneck duct leads the core flow from the large diameter of the low-pressure compressor inwards to the high-pressure compressor. At its inlet sits the annular bleed valve (2.5 bleed): at low power it slides open and lets part of the pre-compressed air escape into the bypass duct so that the low-pressure compressor does not surge. The tower shaft to the accessory gearbox runs through the strut at 6 o\'clock. The case carries bearing no. 3 of the high-pressure shaft and the front engine mount.',
  facts: [['Abbreviation', 'CIC'], ['Struts', '9 (PW1000G family)'], ['Bleed valve', 'Annular «2.5 bleed» valve with actuator'], ['Carries', 'Bearing no. 3, front mount, thrust links'], ['Station', '2.5 (high-pressure compressor inlet)']],
  parts: ['Gooseneck duct', 'Struts', 'Bleed valve (2.5 bleed)', 'Firewall', 'Outer ring']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.42 });
c.add(revolve(shellPts(fHubF, 0.745, 1.085, -0.012, 24), {}), m);                                // Kanal innen
c.add(revolve(casePts(fTipF, 0.745, 0.765, 0.011, [[0.751, 0.014, 0.012]], 2), {}), m);          // Kanal aussen vor dem Abblasespalt
c.add(revolve(casePts(fTipF, 0.795, 1.085, 0.011, [[1.079, 0.02, 0.012]], 20), {}), m);          // Kanal aussen hinter dem Spalt
ring(c.stat, bladeGeo({ s: 0.97, nu: 6, nv: 5, chord: 0.17, stag: 0, camber: 0, thick: 0.12, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), m, 9, 0.5);
ringAt(c.stat, bladeGeo({ s: 0.985, nu: 8, nv: 5, chord: 0.16, stag: 0, camber: 0, thick: 0.34, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), m, [6]);   // dicke Strebe für die Königswelle
c.add(revolve([[0.938, fTipF(0.938) + 0.010], [0.946, fTipF(0.946) + 0.010], [0.946, fByI(0.946) - 0.026], [0.938, fByI(0.938) - 0.026]], {}), c.ms(0x848f99, { metal: 0.6, rough: 0.5 }));   // Brandschott
c.add(revolve(shellPts(s => fByI(s) - 0.014, 0.905, 1.03, -0.012, 4), {}), m);                   // Aussenring unter der Kernverkleidung
(function () {
  const r0 = fTipF(0.765) + 0.0125, md = c.ms(0xd7a23c, { metal: 0.6, rough: 0.4 });
  BLD.ring = c.add(revolve([[0.757, r0], [0.803, r0 - 0.004], [0.803, r0 + 0.005], [0.757, r0 + 0.009]], {}), md);
  c.add(merge([cylAt(0.013, 0.085, 0.885, 0.432, 2.5), cylAt(0.005, 0.07, 0.832, 0.42, 2.5, { seg: 8 }), cylAt(0.013, 0.085, 0.885, 0.432, 8.5), cylAt(0.005, 0.07, 0.832, 0.42, 8.5, { seg: 8 })]), c.ms(0xc9d0d6, { metal: 0.85, rough: 0.3 }));
})();
/* Stellung der 2.5-Abblasung: k = 0 (zu) .. 1 (offen) */
function setBleed(k) { BLD.ring.position.x = BLD.d * k; }
/* ====================== HOCHDRUCKVERDICHTER ====================== */
const HPC = (function () {
  const p = [], base = [], R = [], S = []; let s = 1.11;
  for (let i = 0; i < 8; i++) { const pi = 0.076 * Math.pow(0.93, i); p.push(pi); base.push(s); R.push(s + 0.28 * pi); S.push(s + 0.76 * pi); s += pi; }
  return { p, base, R, S, end: s, igv: 1.095, nR: [30, 36, 42, 48, 54, 60, 66, 70], nS: [40, 48, 56, 64, 72, 80, 88, 94] };
})();
c = comp({
  id: 'hpc', name: 'High-pressure compressor', ata: '72-30', color: 0x39bfb4, spool: 2, anchor: [1.36, 0.206, 0], lift: 124,
  text: 'Eight stages compress the air to its final pressure before it enters the combustor. The rotor turns at up to 24,470 rpm. The inlet guide vanes and the stator vanes of the first three stages are variable: actuation rings and levers on the case turn them with speed so that the compressor does not surge. The first four stages come from MTU Aero Engines. Bleed air for the aircraft and cooling air for the turbine are taken from the compressor.',
  facts: [['Stages', '8'], ['Shaft', 'N2, up to 24,470 rpm'], ['Variable', 'Inlet guide vanes and stators 1 to 3 (PW1000G family)'], ['Stages 1 to 4', 'MTU Aero Engines'], ['Direction', 'like the fan, opposite to the low-pressure shaft (PW1000G family)'], ['Ground idle', 'at least 13,264 rpm']],
  parts: ['Rotor with 8 stages', 'Variable stator vanes', 'Actuation rings', 'Case']
});
(function () {
  const mF = c.mr(0x4fb3d1, { metal: 0.85, rough: 0.3 }), mA = c.mr(0xb89a62, { metal: 0.85, rough: 0.34 });
  const mV = c.ms(0xbcc9d1, { metal: 0.8, rough: 0.35 }), mS = c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 });
  const vane = (s, n, ch, stag, cam, variable, ph) => {
    const geo = bladeGeo({ s: variable ? 0 : s, nu: 5, nv: 3, chord: ch, stag, camber: cam, thick: 0.075, rh: x => fHubF(x + (variable ? s : 0)), rt: x => fTipF(x + (variable ? s : 0)), embed: -0.0015, gap: -0.004 });
    const im = ring(c.stat, geo, variable ? mV : mS, n, ph);
    if (variable) VSV.push({ im, s, n, ph });
  };
  vane(HPC.igv, 32, 0.026, [0.08, 0.10], 0.04, true, 0);
  for (let i = 0; i < 8; i++) {
    const pi = HPC.p[i];
    ring(c.rot, bladeGeo({ s: HPC.R[i], nu: 5, nv: i < 4 ? 4 : 3, chord: [0.5 * pi, 0.56 * pi], stag: [-0.5, -0.95], camber: [-0.08, -0.03], thick: [0.075, 0.045], rh: fHubF, rt: fTipF, gap: 0.0015, embed: 0.004 }), i < 4 ? mF : mA, HPC.nR[i]);
    vane(HPC.S[i], HPC.nS[i], 0.40 * pi, [0.45, 0.5], 0.09, i < 3, 0.5);
  }
  /* Läufer: Scheiben mit gemeinsamer Trommel */
  const rim = sample(fHubF, 1.118, 1.586, 30);
  const discs = HPC.R.map((s, i) => ({ s, bore: lerp(0.056, 0.072, i / 7), web: i < 4 ? 0.007 : 0.006, wb: lerp(0.026, 0.02, i / 7), hb: lerp(0.018, 0.03, i / 7) }));
  c.add(revolve(discRotorPts(rim, discs, 0.007, 0.008), { seg: 72 }), c.mr(0x3d9fb5, { metal: 0.85, rough: 0.36, cut: 0x3d9fb5 }));
  /* Gehäuse mit Flanschen und Zapfluftkammer */
  c.add(revolve(casePts(fTipF, 1.085, 1.588, 0.011, [[1.091, 0.02, 0.012], [1.582, 0.03, 0.012], [1.345, 0.012, 0.012], [1.44, 0.022, 0.045]], 28), {}), c.ms(0x6f8189, { metal: 0.75, rough: 0.42 }));
  /* Stellringe, Hebel und Stellzylinder der Verstellleitschaufeln */
  const mR = c.ms(0xd9dee2, { metal: 0.9, rough: 0.28 }), rows = [[HPC.igv, 32]].concat([0, 1, 2].map(i => [HPC.S[i], HPC.nS[i]]));
  const rings = [];
  rows.forEach(r => {
    const s = r[0], rc = fTipF(s) + 0.011;
    rings.push(torusAt(rc + 0.03, 0.0062, s - 0.028, { seg: 72, rs: 6 }));
    const lv = merge([boxAt(0.034, 0.004, 0.009, s - 0.014, rc + 0.03, 0), cylAt(0.0045, 0.034, s, rc + 0.014, 0, { ax: 'r', seg: 6 })]);
    ring(c.stat, lv, mR, r[1], r[0] === HPC.igv ? 0 : 0.5);
  });
  c.add(merge(rings), mR);
  const act = [];
  [2.6, 8.6].forEach(h => { act.push(cylAt(0.016, 0.14, 1.20, 0.31, h), boxAt(0.25, 0.012, 0.014, 1.21, 0.28, h + 0.35)); });
  c.add(merge(act), c.ms(0x9aa4ad, { metal: 0.8, rough: 0.35 }));
})();

/* ====================== BRENNKAMMER ====================== */
let flame, flameMat;
/* Kontur einer Ringbrennkammer, auf die Länge 1,588 bis 1,875 und die Radien dieses Kerns gestreckt */
const CBS = s => 1.588 + (s - 1.78) * 0.9567, CBR = (s, r) => r - 0.012 + 0.010 * clamp((s - 1.78) / 0.30, 0, 1), cbm = pts => pts.map(p => [CBS(p[0]), CBR(p[0], p[1])]);
const N_NOZ = 16;
c = comp({
  id: 'comb', name: 'Combustor', ata: '72-40', color: 0xe39a45, anchor: [1.755, 0.34, 0], lift: 150,
  text: 'The TALON X annular combustor burns the fuel in three steps: at the front the mixture burns rich, with too little air; then air jets from the liner walls mix in air very quickly, and behind that the gas burns out lean. The gas stays only briefly in the hottest zone, so little nitrogen oxide forms. The fuel nozzles with their swirlers sit in the dome; two igniter plugs light the mixture during start.',
  facts: [['Type', 'Annular combustor, TALON X'], ['Principle', 'rich burn, quick quench, lean burn'], ['Fuel nozzles in the model', '16, approximated'], ['Igniter plugs', '2'], ['Stations', '3 at the inlet, 4 at the exit']],
  parts: ['Diffuser', 'Outer and inner case', 'Dome with swirlers', 'Liners with dilution holes', 'Fuel nozzles']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  const oc = curveFn(cbm([[1.78, 0.262], [1.80, 0.268], [1.84, 0.315], [1.88, 0.335], [2.02, 0.335], [2.08, 0.302]]), true);
  c.add(revolve(casePts(oc, 1.588, 1.875, 0.011, [[1.594, 0.03, 0.012], [1.869, 0.024, 0.012]], 16), {}), mC);
  /* Diffusor mit Innengehäuse */
  c.add(revolve(cbm([[1.78, 0.204], [1.84, 0.214], [1.84, 0.221], [1.801, 0.2145], [1.801, 0.262], [1.789, 0.262], [1.789, 0.2125], [1.78, 0.211]]), {}), mC);
  c.add(revolve(cbm([[1.78, 0.187], [1.84, 0.176], [1.87, 0.125], [2.02, 0.125], [2.07, 0.175], [2.08, 0.2], [2.08, 0.212], [2.062, 0.184], [2.014, 0.136], [1.876, 0.136], [1.846, 0.168], [1.78, 0.18]]), {}), mC);
  /* Flammrohre, Dom und Hauben */
  const lo = sp(cbm([[1.872, 0.288], [1.95, 0.292], [2.02, 0.28], [2.076, 0.257]]), 12), li = sp(cbm([[1.872, 0.172], [1.95, 0.170], [2.02, 0.192], [2.076, 0.224]]), 12);
  c.add(revolve(lo.concat(lo.map(p => [p[0], p[1] + 0.004]).reverse()), {}), mL);
  c.add(revolve(li.concat(li.map(p => [p[0], p[1] - 0.004]).reverse()), {}), mL);
  c.add(revolve(cbm([[1.868, 0.172], [1.876, 0.172], [1.876, 0.288], [1.868, 0.288]]), {}), mL);
  const co = sp(cbm([[1.872, 0.292], [1.852, 0.286], [1.836, 0.264]]), 6), ci = sp(cbm([[1.872, 0.168], [1.852, 0.175], [1.836, 0.197]]), 6);
  c.add(revolve(co.concat(co.map(p => [p[0] - 0.003, p[1] + 0.003]).reverse()), {}), mL);
  c.add(revolve(ci.concat(ci.map(p => [p[0] - 0.003, p[1] - 0.003]).reverse()), {}), mL);
  /* Mischluftlöcher der Abmischzone */
  const mH = c.ms(0x3a2a18, { metal: 0.3, rough: 0.7 }), sQ = CBS(1.965), fo = curveFn(lo, true), fi = curveFn(li, true);
  ring(c.stat, cylAt(0.0065, 0.008, sQ, fo(sQ) + 0.002, 0, { ax: 'r', seg: 8 }), mH, 2 * N_NOZ, 0.5);
  ring(c.stat, cylAt(0.0055, 0.008, sQ, fi(sQ) - 0.002, 0, { ax: 'r', seg: 8 }), mH, 2 * N_NOZ, 0.5);
  /* Drallkörper und Kraftstoffdüsen */
  const rS = CBR(1.87, 0.23), sA = CBS(1.848), sB = CBS(1.894), sN = CBS(1.838), rO = oc(sN) + 0.011;
  const sw = merge([revolve([[sA, 0.022], [sB, 0.022], [sB, 0.029], [sA, 0.029]], { seg: 18 }), revolve([[sA - 0.004, 0.008], [sB - 0.01, 0.008], [sB - 0.01, 0.013], [sA - 0.004, 0.013]], { seg: 12 })]);
  sw.translate(0, rS, 0);
  ring(c.stat, sw, c.ms(0xb9bfc4, { metal: 0.85, rough: 0.35 }), N_NOZ);
  const nz = merge([cylAt(0.008, rO + 0.03 - rS, sN, (rO + 0.03 + rS) / 2, 0, { ax: 'r', seg: 8 }), cylAt(0.021, 0.016, sN, rO + 0.036, 0, { ax: 'r', seg: 10 }), cylAt(0.0085, 0.03, sN + 0.012, rS, 0, { seg: 8 })]);
  ring(c.stat, nz, mN, N_NOZ);
  /* Flamme */
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  flame = new T.Mesh(revolve(sp(cbm([[1.895, 0.185], [1.97, 0.186], [2.066, 0.229], [2.066, 0.252], [1.97, 0.276], [1.895, 0.275]]), 18), { seg: 72 }), flameMat);
  flame.userData.nopick = true; c.stat.add(flame);
})();

/* ====================== HOCHDRUCKTURBINE ====================== */
c = comp({
  id: 'hpt', name: 'High-pressure turbine', ata: '72-50', color: 0xe8563f, spool: 2, anchor: [1.955, 0.285, 0], lift: 104,
  text: 'Two stages take the power for the high-pressure compressor out of the hot gas and, through the tower shaft, the power for the accessory gearbox. The highest temperatures in the engine are here, so vanes and blades are cooled from inside with compressor air. The high-pressure turbine turns opposite to the low-pressure turbine.',
  facts: [['Stages', '2'], ['Shaft', 'N2, up to 24,470 rpm'], ['Blade cooling', 'internal, with compressor air'], ['Direction', 'opposite to the low-pressure turbine (PW1000G family)'], ['Station', '4 at the inlet']],
  parts: ['Vane 1', 'Blade row 1', 'Vane 2', 'Blade row 2', 'Discs', 'Shroud rings']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  const ngv = (s, n, ph) => ring(c.stat, bladeGeo({ s, nu: 6, nv: 3, chord: 0.036, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, n, ph);
  const rot = (s, n) => ring(c.rot, bladeGeo({ s, nu: 6, nv: 3, chord: 0.03, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0015, embed: 0.01 }), mB, n);
  ngv(1.895, 34, 0); rot(1.935, 58); ngv(1.975, 42, 0.5); rot(2.012, 62);
  c.add(revolve(discRotorPts([[1.912, 0.214], [2.034, 0.212]], [{ s: 1.935, bore: 0.076, web: 0.014, wb: 0.046, hb: 0.045 }, { s: 2.012, bore: 0.078, web: 0.013, wb: 0.042, hb: 0.045 }], 0.011, 0.012), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  c.add(revolve([[1.916, fTipT(1.916) + 0.0005], [1.954, fTipT(1.954) + 0.0005], [1.954, fTipT(1.954) + 0.009], [1.916, fTipT(1.916) + 0.009]], {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve([[1.994, fTipT(1.994) + 0.0005], [2.03, fTipT(2.03) + 0.0005], [2.03, fTipT(2.03) + 0.009], [1.994, fTipT(1.994) + 0.009]], {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.009, 1.875, 2.03, 0.012, [[1.881, 0.026, 0.012], [2.024, 0.024, 0.012]], 8), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== TURBINENZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'tic', name: 'Turbine intermediate case', ata: '72-50', color: 0xa9917c, anchor: [2.14, 0.312, 0], lift: 72,
  text: 'The turbine intermediate case leads the gas from the high-pressure turbine outwards to the low-pressure turbine. Its struts, faired like vanes, support the bearing chamber in the middle with roller bearing no. 4, which carries the rear end of the high-pressure shaft.',
  facts: [['Abbreviation', 'TIC'], ['Carries', 'Bearing no. 4, roller bearing (PW1000G family)'], ['Station', '4.5 at the exit (low-pressure turbine inlet)']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 2.03, 2.25, 0.012, [[2.036, 0.024, 0.012], [2.244, 0.022, 0.012]], 14), {}), m);
c.add(revolve(shellPts(fHubT, 2.03, 2.25, -0.01, 14), {}), m);
ring(c.stat, bladeGeo({ s: 2.14, nu: 6, nv: 4, chord: 0.15, stag: 0.06, camber: -0.02, thick: 0.2, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 16, 0.5);

/* ====================== NIEDERDRUCKTURBINE ====================== */
const LPT = (function () {
  const p = [], base = [], V = [], B = []; let s = 2.25;
  for (let i = 0; i < 3; i++) { const pi = 0.093; p.push(pi); base.push(s); V.push(s + 0.27 * pi); B.push(s + 0.74 * pi); s += pi; }
  return { p, base, V, B, end: s };
})();
c = comp({
  id: 'lpt', name: 'Low-pressure turbine', ata: '72-50', color: 0xdc9c3a, spool: 1, anchor: [2.39, 0.41, 0], lift: 44,
  text: 'Three stages drive the low-pressure compressor through the low-pressure shaft and, through the gearbox, the fan. Because the gearbox decouples the turbine from the slow fan, it may turn very fast: up to 10,600 rpm. A fast turbine extracts more work from the gas per stage. That is why three stages are enough, where an engine without a gearbox and a similar bypass ratio needs up to seven. It is developed and built by MTU Aero Engines.',
  facts: [['Stages', '3'], ['Shaft', 'N1, up to 10,600 rpm'], ['Type', 'high-speed low-pressure turbine'], ['Manufacturer', 'MTU Aero Engines'], ['Direction', 'opposite to the high-pressure turbine (PW1000G family)']],
  parts: ['3 stator rows', '3 rotor stages', 'Discs and shaft cone', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  for (let i = 0; i < 3; i++) {
    const pi = LPT.p[i];
    ring(c.stat, bladeGeo({ s: LPT.V[i], nu: 5, nv: 3, chord: 0.46 * pi, stag: -0.6, camber: 0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 52 + i * 4, 0.5);
    ring(c.rot, bladeGeo({ s: LPT.B[i], nu: 5, nv: 4, chord: 0.40 * pi, stag: 0.55, camber: -0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.006, embed: 0.01 }), mB, 68 + i * 4);
    sh.push(revolve(shellPts(s => fTipT(s) - 0.0015, LPT.B[i] - 0.19 * pi, LPT.B[i] + 0.19 * pi, -0.007, 2), { seg: 72 }));
  }
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.011, rim = sample(rimF, 2.275, 2.527, 14);
  const discs = LPT.B.map((s, i) => ({ s, bore: rimF(s) - lerp(0.105, 0.125, i / 2), web: 0.007, wb: 0.022, hb: 0.024 }));
  c.add(revolve(discRotorPts(rim, discs, 0.006, 0.01), { seg: 72 }), mD);
  c.add(revolve([[2.502, 0.20], [2.516, 0.20], [2.59, 0.087], [2.612, 0.087], [2.612, 0.047], [2.57, 0.047], [2.57, 0.074]], { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.0045, 2.25, 2.53, 0.009, [[2.256, 0.022, 0.012], [2.524, 0.024, 0.012]], 14), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== TURBINENAUSTRITTSGEHÄUSE ====================== */
c = comp({
  id: 'tec', name: 'Turbine exhaust case', ata: '72-50', color: 0x8f867a, anchor: [2.65, 0.425, 0], lift: 78,
  text: 'The struts of the turbine exhaust case straighten the exhaust flow, and its hub carries the two rear roller bearings of the low-pressure shaft. The rear engine mount attaches at the top, at 12 o\'clock. Its rear flange is the end of the engine length.',
  facts: [['Abbreviation', 'TEC'], ['Carries', 'Bearings no. 5 and 6, roller bearings (PW1000G family)'], ['Mount', 'rear, 12 o\'clock'], ['Station', '5 (low-pressure turbine exit)'], ['Length up to here', '3.045 m from the fan case flange, 3.184 m from the spinner']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 2.53, 2.765, 0.014, [[2.536, 0.022, 0.012], [2.759, 0.022, 0.012]], 8), {}), m);
c.add(revolve(shellPts(fHubT, 2.53, 2.765, -0.012, 8), {}), m);
ring(c.stat, bladeGeo({ s: 2.65, nu: 6, nv: 4, chord: 0.125, stag: -0.14, camber: -0.03, thick: 0.11, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 10, 0.5);

/* ====================== ABGAS ====================== */
c = comp({
  id: 'nozzle', name: 'Core nozzle and exhaust cone', ata: '78-10', color: 0x7e7872, anchor: [2.98, 0.385, 0], lift: 40,
  text: 'The core nozzle accelerates the hot exhaust one last time; the exhaust cone in the middle shapes the annular cross-section. The core jet gives only a small part of the total thrust; the fan does most of the work. Like the whole nacelle, nozzle and cone are not part of the engine itself: the nacelle comes from Collins Aerospace.',
  facts: [['Abbreviation', 'Exhaust nozzle, aft centerbody'], ['Supplier', 'Collins Aerospace (nacelle)'], ['Material', 'heat-resistant alloys']],
  parts: ['Core nozzle', 'Exhaust cone']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.5 });
c.add(revolve(sample(fNozI, 2.765, 3.12, 10).concat(sample(fByI, 2.765, 3.12, 10).reverse()), {}), m);
(function () {
  const o = sample(fPlug, 2.765, 3.45, 22), i = o.map(p => [p[0] - 0.002, Math.max(0.006, p[1] - 0.007)]).reverse();
  c.add(revolve(o.concat(i), { seg: 72 }), m);
})();
/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'fanshaft', name: 'Fan shaft', ata: '72-10', color: 0x8fb4d6, spool: 3, anchor: [0.31, 0.105, 0], lift: 26,
  text: 'The short, strong fan shaft carries the fan hub and transmits the torque from the ring gear of the gearbox to the fan. It turns at fan speed, 3.0625 times slower than the low-pressure shaft and in the opposite direction. Two tapered roller bearings in the fan intermediate case guide it and take the thrust of the fan.',
  facts: [['Connects', 'Ring gear of the gearbox with the fan hub'], ['Maximum speed', '3,461 rpm'], ['Bearings', 'No. 1 and no. 1.5, tapered roller bearings (PW1000G family)'], ['Direction', 'opposite to the low-pressure shaft']],
  parts: ['Shaft', 'Bell to the ring gear']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.07, 0.100], [0.085, 0.100], [0.085, 0.118], [0.225, 0.118], [0.235, 0.105], [0.385, 0.105], [0.385, 0.091], [0.07, 0.091]], { seg: 48 }), m);
/* Glocke zum Hohlrad: dreht mit dem Fan, wird aber wie ein Gehäuse aufgeschnitten, damit das Getriebe sichtbar wird */
c.add(revolve([[0.380, 0.100], [0.380, 0.200], [0.404, 0.248], [0.428, 0.248], [0.428, 0.2405], [0.411, 0.2405], [0.390, 0.197], [0.390, 0.100]], { seg: 72 }), c.ms(0x7fa3c4, { metal: 0.85, rough: 0.32, cut: 0x7fa3c4 }), c.spin(3));

c = comp({
  id: 'n1', name: 'Low-pressure shaft (N1)', ata: '72-00', color: 0x4c8fd9, spool: 1, anchor: [1.50, 0.047, 0], lift: 20,
  text: 'The long, thin shaft runs through the whole core and connects the low-pressure turbine with the low-pressure compressor and the sun gear of the fan gearbox. It turns inside the hollow high-pressure shaft without touching it, and in the opposite direction. Its speed is shown in the cockpit as N1; the fan turns slower at a fixed ratio of 3.0625 : 1.',
  facts: [['Connects', 'Low-pressure turbine, low-pressure compressor, sun gear'], ['Maximum speed', '10,600 rpm'], ['Ground idle', 'at least 1,574 rpm'], ['Bearings', 'No. 2 (ball), no. 5 and 6 (roller), PW1000G family'], ['Fan speed', 'N1 divided by 3.0625']]
});
c.add(revolve([[0.63, 0.062], [0.80, 0.062], [0.88, 0.047], [2.618, 0.047], [2.628, 0.054], [2.735, 0.054], [2.745, 0.045], [2.745, 0.034], [0.63, 0.034]], { seg: 40 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'n2', name: 'High-pressure shaft (N2)', ata: '72-00', color: 0xe27b3b, spool: 2, anchor: [1.76, 0.108, 0], lift: 46,
  text: 'The short, stiff hollow shaft connects the high-pressure turbine with the high-pressure compressor. Together with the combustor they form the core, the gas generator. At the front a bevel gear drives the accessory gearbox through the tower shaft. During start the power flows the other way: the starter turns the high-pressure spool through the same chain of shafts.',
  facts: [['Connects', 'High-pressure turbine with high-pressure compressor'], ['Maximum speed', '24,470 rpm'], ['Ground idle', 'at least 13,264 rpm'], ['Bearings', 'No. 3 (ball) front, no. 4 (roller) rear, PW1000G family'], ['Direction', 'opposite to the low-pressure shaft (PW1000G family)']],
  parts: ['Front shaft', 'Drum under the combustor', 'Rear shaft']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.955, 0.066], [0.955, 0.082], [1.05, 0.082], [1.085, 0.100], [1.118, 0.104], [1.118, 0.092], [1.09, 0.088], [1.055, 0.068], [0.985, 0.066]], { seg: 48 }), m);
c.add(revolve([[1.586, 0.170], [1.606, 0.170], [1.66, 0.108], [1.86, 0.108], [1.928, 0.17], [1.928, 0.154], [1.864, 0.096], [1.656, 0.096], [1.602, 0.158], [1.586, 0.158]], { seg: 48 }), m);
c.add(revolve([[2.018, 0.14], [2.03, 0.14], [2.09, 0.076], [2.165, 0.076], [2.165, 0.062], [2.083, 0.062], [2.018, 0.126]], { seg: 48 }), m);

c = comp({
  id: 'brg', name: 'Main bearings and supports', ata: '72-00 / 79', color: 0xf3c44f, anchor: [0.29, 0.155, 0], lift: 34,
  text: 'Seven rolling bearings carry the three rotors. The fan shaft runs in two tapered roller bearings that also take the fan thrust. The low-pressure shaft is held axially by a ball bearing at the front and guided by two roller bearings at the rear; the high-pressure shaft by a ball bearing at the front and a roller bearing at the rear. Ball bearings take the axial thrust, roller bearings allow for the thermal growth of the shafts. Oil lubricates and cools the bearings; seals and buffer air keep it inside the bearing chambers. The numbering follows the documents of the PW1000G family.',
  facts: [['No. 1 and 1.5', 'Tapered roller bearings, fan shaft (fan intermediate case)'], ['No. 2', 'Ball bearing, front of the low-pressure shaft'], ['No. 3', 'Ball bearing, front of the high-pressure shaft (compressor intermediate case)'], ['No. 4', 'Roller bearing, rear of the high-pressure shaft (turbine intermediate case)'], ['No. 5 and 6', 'Roller bearings, rear of the low-pressure shaft (turbine exhaust case)']]
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2), g3 = c.spin(3);
  bearing(c, g3, 0.29, 0.130, 'T', 0.012, mIn, mOut, mB, 1);
  bearing(c, g3, 0.345, 0.130, 'T', 0.012, mIn, mOut, mB, -1);
  bearing(c, g1, 0.645, 0.0972, 'B', 0.011, mIn, mOut, mB);
  bearing(c, g2, 1.04, 0.0985, 'B', 0.0105, mIn, mOut, mB);
  bearing(c, g2, 2.14, 0.0945, 'R', 0.0105, mIn, mOut, mB);
  bearing(c, g1, 2.66, 0.0735, 'R', 0.011, mIn, mOut, mB);
  bearing(c, g1, 2.715, 0.0735, 'R', 0.011, mIn, mOut, mB);
  const mS = c.ms(0x8b959d, { metal: 0.7, rough: 0.45 });
  const parts = [
    [[0.266, 0.1555], [0.372, 0.1555], [0.372, 0.167], [0.346, 0.167], [0.362, 0.334], [0.349, 0.334], [0.332, 0.167], [0.266, 0.167]],
    [[0.515, 0.320], [0.515, 0.334], [0.527, 0.334], [0.588, 0.304], [0.640, 0.166], [0.640, 0.129], [0.663, 0.129], [0.663, 0.117], [0.628, 0.117], [0.628, 0.160], [0.577, 0.295], [0.527, 0.320]],
    [[1.022, 0.1175], [1.058, 0.1175], [1.058, 0.127], [1.046, 0.127], [1.046, 0.134], [1.034, 0.134], [1.034, 0.127], [1.022, 0.127]],
    [[2.122, 0.1135], [2.158, 0.1135], [2.158, 0.1255], [2.147, 0.1255], [2.155, 0.214], [2.143, 0.214], [2.135, 0.1255], [2.122, 0.1255]],
    [[2.642, 0.0935], [2.733, 0.0935], [2.733, 0.106], [2.70, 0.106], [2.69, 0.242], [2.676, 0.242], [2.686, 0.106], [2.642, 0.106]]
  ];
  /* jeder Lagerträger sitzt in einem Gehäuse und ist nur zusammen mit ihm zu sehen (oder wenn die Lager freigestellt sind) */
  const hosts = ['fic', 'fic', 'cic', 'tic', 'tec'];
  c.dep = parts.map((p, i) => ({ o: c.add(revolve(p, { seg: 64 }), mS), host: hosts[i] }));
})();
/* ====================== GONDEL ====================== */
c = comp({
  id: 'inlet', name: 'Air intake', ata: '71-60', color: 0xcdd4da, anchor: [-0.55, 1.156, 0], lift: 34,
  text: 'The intake leads the air evenly and with little loss to the fan. The bare metal lip is kept free of ice in flight; the inner wall carries sound-absorbing panels. The intake is bolted to the front flange of the fan case. Like the whole nacelle it is not part of the engine itself but comes from Collins Aerospace.',
  facts: [['Abbreviation', 'Inlet cowl'], ['Lip', 'Metal, kept free of ice in flight'], ['Inner wall', 'Acoustic panels'], ['Attachment', 'front flange of the fan case'], ['Supplier', 'Collins Aerospace']],
  parts: ['Intake lip', 'Annular duct behind the lip', 'Acoustic panels', 'Outer skin']
});
(function () {
  const s0 = BYO[0][0], sL = -0.77, sE = -0.282;
  /* Lippe mit Ringkanal */
  const a = sample(fByO, s0, sL, 12).reverse(), b = sample(fNaO, s0, sL, 12).slice(1);
  const ci = sample(s => fByO(s) + 0.012, s0 + 0.013, sL - 0.008, 8).reverse(), co = sample(s => fNaO(s) - 0.010, s0 + 0.013, sL - 0.008, 8);
  c.add(merge([revolve(a.concat(b), { crease: 50 }), revolve(ci.concat(co), { inv: true, crease: 50 })]), c.ms(0xcfd6dc, { metal: 0.95, rough: 0.22 }));
  /* Fass mit Hohlraum */
  const ib = sample(fByO, sL, sE, 12), ob = sample(fNaO, sL, sE, 12).reverse();
  const hi = sample(s => fByO(s) + 0.03, sL + 0.008, sE - 0.012, 10), ho = sample(s => fNaO(s) - 0.01, sL + 0.008, sE - 0.012, 10).reverse();
  c.add(merge([revolve(ib.concat(ob), {}), revolve(hi.concat(ho), { inv: true })]), c.ms(c.color, { metal: 0.15, rough: 0.42 }));
  c.add(revolve(shellPts(s => fByO(s) - 0.0015, sL + 0.03, sE - 0.02, 0.004, 10), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 }));
})();

c = comp({
  id: 'fancowl', name: 'Fan cowl', ata: '71-10', color: 0xc8cfd6, anchor: [0.30, 1.178, 0], lift: 56,
  text: 'Two cowl doors enclose the fan case. They are hinged to the pylon at the top and open upwards for maintenance. The nacelle of the PW1900G is strikingly slim and round: the accessory gearbox does not sit on the outside of the fan case but on the core, so only a few units lie under the fan cowl. In the model these are the control computers and the oil tank.',
  facts: [['Abbreviation', 'Fan cowl'], ['Shape', 'slim and round because the gearbox sits on the core'], ['Design', 'two doors, hinged at the top'], ['Supplier', 'Collins Aerospace']]
});
m = c.ms(c.color, { metal: 0.15, rough: 0.42 });
c.add(revolve(shellPts(fNaO, -0.278, 0.898, -0.02, 18), {}), m);

/* hohle Trennwand im Nebenstromkanal (Bifurkation): Halbbreite hw, radiale Länge len ab Radius r0, Uhrposition; Nase bei x0, volle Breite von xn bis x1, Spitze bei x2 */
function bifurcation(hw, len, r0, hour, x0, xn, x1, x2) {
  const shp = new T.Shape(), hole = new T.Path(), k = x0 + (xn - x0) * 0.45, w = hw - 0.008, y0 = x0 + 0.012;
  shp.moveTo(x0, 0); shp.bezierCurveTo(x0, hw * 1.3, k, hw, xn, hw); shp.lineTo(x1, hw * 0.8); shp.lineTo(x2, 0); shp.lineTo(x1, -hw * 0.8); shp.lineTo(xn, -hw); shp.bezierCurveTo(k, -hw, x0, -hw * 1.3, x0, 0);
  hole.moveTo(y0, 0); hole.bezierCurveTo(y0, -w * 1.3, k, -w, xn, -w); hole.lineTo(x1 - 0.01, -w * 0.8); hole.lineTo(x2 - 0.035, 0); hole.lineTo(x1 - 0.01, w * 0.8); hole.lineTo(xn, w); hole.bezierCurveTo(k, w, y0, w * 1.3, y0, 0);
  shp.holes.push(hole);
  const g = new T.ExtrudeGeometry(shp, { depth: len, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(-PI / 2); g.translate(0, r0, 0); g.rotateX(-hour * H2R);
  return g;
}
/* ---------- Schubumkehrer ---------- */
const TR = { doors: [], links: [], rods: [], sleeve: null, D: 0.46, sH: 1.0, a: 0.26, len: 0.31, F: [1.27, 0], L: 0, rH: 0 };
c = comp({
  id: 'reverser', name: 'Thrust reverser', ata: '78-30', color: 0xc2cad2, anchor: [1.45, 1.105, 0], lift: 34,
  text: 'The rear nacelle consists of two halves that open like doors (C-ducts). They form the outer wall of the bypass duct and the fan nozzle. On landing the translating sleeve moves aft and uncovers the cascades. Drag links pull blocker doors into the duct, which turn the cold fan stream outwards and forwards. Only the bypass flow is reversed; the core jet stays as it is. The thrust reverser is not part of the engine type certificate; it is certified together with the aircraft.',
  facts: [['Type', 'Thrust reverser with translating sleeve and cascades'], ['Design', 'two halves (C-ducts)'], ['Actuation', 'Actuators (TRAS) with locks'], ['Certification', 'with the aircraft, not with the engine type'], ['Supplier', 'Collins Aerospace'], ['In the model', 'Number of doors, cascades and actuators approximated']],
  parts: ['Translating sleeve', 'Cascades', 'Blocker doors', 'Drag links', 'Actuators', 'Lower bifurcation']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.15, rough: 0.42 }), mK = c.ms(0x9aa6b1, { metal: 0.7, rough: 0.4 }), mD = c.ms(0x7f8b95, { metal: 0.4, rough: 0.55 });
  const mRod = c.ms(0xd7dde2, { metal: 0.9, rough: 0.25 });
  /* fester Vorderrahmen (Torque Box) */
  c.add(revolve([[0.90, fByO(0.90)], [0.968, fByO(0.968)], [0.968, fByO(0.968) + 0.018], [0.922, fByO(0.922) + 0.018], [0.922, fNaO(0.922) - 0.026], [0.968, fNaO(0.968) - 0.026], [0.968, fNaO(0.968)], [0.90, fNaO(0.90)]], {}), mK);
  /* Kaskadengitter */
  const cas = [];
  for (let i = 0; i < 12; i++) { const s = 1.0 + i * 0.04; cas.push(revolve([[s, 0.992], [s + 0.005, 0.992], [s - 0.012, 1.03], [s - 0.017, 1.03]], { seg: 72 })); }
  cas.push(revolve([[1.468, 0.988], [1.484, 0.988], [1.484, 1.034], [1.468, 1.034]], { seg: 72 }));
  c.add(merge(cas), mK);
  ring(c.stat, boxAt(0.50, 0.04, 0.012, 1.228, 1.011, 0), mK, 20, 0.5);
  /* Schiebehülse */
  const sl = new T.Group(); c.stat.add(sl); TR.sleeve = sl;
  const O = sample(fNaO, 0.975, 2.08, 24), I = sample(fByO, 0.99, 2.08, 18).reverse();
  const c1 = sample(s => fByO(s) + 0.012, 0.99, 1.52, 10), c2 = sample(s => fNaO(s) - 0.014, 0.975, 1.52, 12).reverse();
  const q1 = sample(s => fByO(s) + 0.012, 1.55, 1.93, 8), q2 = sample(s => fNaO(s) - 0.012, 1.55, 1.93, 8).reverse();
  sl.add(new T.Mesh(merge([revolve(O.concat(I, c1, c2), {}), revolve(q1.concat(q2), { inv: true })]), mS));
  sl.add(new T.Mesh(revolve(shellPts(s => fByO(s) - 0.0015, 1.34, 2.02, 0.004, 10), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 })));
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
  /* Stellantriebe: Gehäuse fest, Kolbenstange fährt mit der Hülse */
  const body = [], rg = new T.CylinderGeometry(0.010, 0.010, 1, 8); rg.rotateZ(-PI / 2); rg.translate(0.5, 0, 0);
  [1, 5, 7, 11].forEach(h => {
    body.push(cylAt(0.02, 0.30, 1.13, 1.068, h));
    const rod = new T.Mesh(rg, mRod), gq = new T.Group(); gq.rotation.x = -h * H2R; rod.position.set(1.28, 1.068, 0); gq.add(rod); c.stat.add(gq); TR.rods.push(rod);
  });
  c.add(merge(body), mK);
  /* untere Trennwand (Bifurkation) */
  c.add(merge([bifurcation(0.05, 0.37, 0.575, 6, 0.93, 1.35, 1.72, 1.9)]), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
})();
/* Stellung des Schubumkehrers: k = 0 (verstaut) .. 1 (ausgefahren) */
function setReverser(k) {
  const d = TR.D * k; TR.sleeve.position.x = d;
  /* Klappenwinkel aus der Lenkerlänge (Bisektion) */
  let lo = 0, hi = 1.15;
  const err = ph => Math.hypot(TR.sH + d + TR.a * Math.cos(ph) - TR.F[0], TR.rH - TR.a * Math.sin(ph) - TR.F[1]) - TR.L;
  if (d < 1e-4) hi = 0; else for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (err(mid) > 0) lo = mid; else hi = mid; }
  const ph = hi, ax = TR.sH + d + TR.a * Math.cos(ph), ay = TR.rH - TR.a * Math.sin(ph);
  TR.doors.forEach(p => { p.position.x = TR.sH + d; p.rotation.z = -ph; });
  TR.links.forEach(l => { l.position.set(TR.F[0], TR.F[1], 0); l.scale.y = Math.hypot(ax - TR.F[0], ay - TR.F[1]); l.rotation.z = Math.atan2(ay - TR.F[1], ax - TR.F[0]) - PI / 2; });
  TR.rods.forEach(r => { r.scale.x = 0.04 + d; });
}

c = comp({
  id: 'corecowl', name: 'Core cowl', ata: '78-30 / 71-10', color: 0xb6c0c9, anchor: [2.35, 0.545, 0], lift: 84,
  text: 'The core cowl encloses the core and forms the inner wall of the bypass duct (inner fixed structure). It belongs to the two opening halves of the rear nacelle. In the space between it and the cases, the core zone, the PW1900G carries the accessory gearbox with its units, plus pipes, valves and the ignition system. At the bottom the bifurcation at 6 o\'clock leads lines from the fan case to the core.',
  facts: [['Abbreviation', 'Inner fixed structure (IFS)'], ['Underneath', 'Core zone with accessory gearbox'], ['Share of air outside', 'about 12 of 13 parts'], ['Supplier', 'Collins Aerospace']]
});
c.add(revolve(shellPts(fByI, 0.90, 2.765, -0.012, 40), {}), c.ms(c.color, { metal: 0.3, rough: 0.45 }));

setReverser(0);
/* ====================== FLANSCHVERSCHRAUBUNGEN UND KLEINTEILE ====================== */
(function () {
  const B = (id, s, r, n, o) => bolts(byId[id], s, r, n, o);
  B('fancase', -0.274, fByO(-0.274) + 0.030 + 0.024, 40, { size: 0.0065, len: 0.036 });           // Flansch zum Einlauf
  B('fancase', 0.580, fByO(0.58) + 0.030 + 0.017, 72, { size: 0.005, len: 0.04 });
  B('fegv', 0.894, fByO(0.894) + 0.03 + 0.0165, 72, { size: 0.005, len: 0.026 });
  B('lpc', 0.5165, fTipF(0.5165) + 0.010 + 0.0065, 48, { size: 0.003, len: 0.03 });
  B('cic', 0.745, fTipF(0.745) + 0.011 + 0.0075, 48, { size: 0.003, len: 0.03 });
  B('hpc', 1.085, fTipF(1.085) + 0.011 + 0.011, 40, { size: 0.0034, len: 0.03 });
  B('hpc', 1.582, fTipF(1.582) + 0.011 + 0.0165, 48, { size: 0.0034, len: 0.024 });
  B('comb', 1.594, 0.2796, 48, { size: 0.0036, len: 0.024 });
  B('comb', 1.869, 0.3272, 48, { size: 0.0036, len: 0.024 });
  B('hpt', 1.881, fTipT(1.881) + 0.021 + 0.014, 48, { size: 0.0034, len: 0.024 });
  B('tic', 2.030, fTipT(2.03) + 0.012 + 0.016, 48, { size: 0.0036, len: 0.036 });
  B('lpt', 2.250, fTipT(2.25) + 0.012 + 0.012, 56, { size: 0.0038, len: 0.036 });
  B('tec', 2.530, fTipT(2.53) + 0.014 + 0.011, 64, { size: 0.004, len: 0.036 });
  B('tec', 2.759, fTipT(2.759) + 0.014 + 0.011, 60, { size: 0.004, len: 0.026 });
  /* Verschlüsse der Fan-Verkleidung an der Unterseite */
  const fc = byId.fancowl;
  fc.add(merge([-0.12, 0.30, 0.72].map(s => boxAt(0.085, 0.012, 0.05, s, fNaO(s) + 0.001, 6))), fc.ms(0x6f7a84, { metal: 0.6, rough: 0.4 }));
})();
/* ====================== ANBAUGERÄTE UND SYSTEME ====================== */
/* Lage und Leitungsführung der Systeme sind für das PW1900G nicht öffentlich belegt. Die Anordnung folgt dem Aufbau der PW1000G-Familie
   (Hilfsgeräteträger am Kern, Regelrechner und Öltank am Fan-Gehäuse) und ist sonst sinnvoll angenähert. */
const S_STRUT = 0.70;   // dicker Steg im Austrittsleitrad auf 6 Uhr: führt Leitungen vom Fan-Gehäuse zum Kern
(function () {
  const o = byId.fegv;
  ringAt(o.stat, bladeGeo({ s: S_STRUT, nu: 8, nv: 6, chord: 0.26, stag: 0, camber: 0, thick: 0.22, rh: fByI, rt: fByO, embed: 0.006, gap: -0.006 }), o.mats[0], [6]);
})();

c = comp({
  id: 'agb', name: 'Accessory gearbox and drive', ata: '72-60', color: 0x7f8b97, anchor: [1.43, 0.51, 6], lift: 30, label: false,
  text: 'A bevel gear sits at the front of the high-pressure shaft. From there the tower shaft runs out through the lower strut of the compressor intermediate case to the angle gearbox, and a layshaft continues into the accessory gearbox (main gearbox). On the PW1900G it hangs under the core, not on the fan case, which keeps the nacelle slim. It drives the generator and the hydraulic pump for the aircraft, plus the fuel pump, the oil pumps and the generator of the control computers. During start the power flows the other way: the air starter turns the high-pressure spool through the same chain of shafts.',
  facts: [['Position', 'under the core (core-mounted)'], ['Drive', 'High-pressure shaft through tower shaft, angle gearbox and layshaft'], ['Aircraft units', 'Generator (IDG), hydraulic pump'], ['Engine units', 'Air starter, fuel pump, oil pumps, generator of the control computers'], ['Arrangement of the units', 'approximated in the model']],
  parts: ['Bevel gear on the high-pressure shaft', 'Tower shaft', 'Angle gearbox', 'Layshaft', 'Accessory gearbox (main gearbox)', 'Generator (IDG)', 'Hydraulic pump', 'Generator of the control computers (PMA)']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 });
  /* Kegelrad an der Hochdruckwelle, Ritzel und Königswelle */
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[0.957, 0.082], [0.985, 0.082], [0.985, 0.098], [0.957, 0.107]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  c.add(cylAt(0.02, 0.03, 1.0, 0.118, 6, { ax: 'r', r2: 0.012, seg: 12 }), mSh);
  c.add(pipeGeo([P3(1.0, 0.13, 6), P3(1.0, 0.36, 6)], 0.011, { seg: 2 }), mSh);
  /* Schutzrohr, Winkelgetriebe, Längswelle im Rohr, Hilfsgeräteträger mit Haltern */
  c.add(merge([cylAt(0.024, 0.085, 1.0, 0.2975, 6, { ax: 'r', seg: 12 }), boxAt(0.13, 0.10, 0.13, 1.02, 0.39, 6), cylAt(0.05, 0.02, 1.02, 0.445, 6, { ax: 'r', seg: 16 }),
    cylAt(0.022, 0.29, 1.228, 0.40, 6, { seg: 12 }), boxAt(0.02, 0.09, 0.03, 1.43, 0.262, 5.0), boxAt(0.02, 0.09, 0.03, 1.43, 0.262, 7.0)]), mG);
  c.add(revolve([[1.375, 0.30], [1.485, 0.30], [1.49, 0.305], [1.49, 0.505], [1.485, 0.51], [1.375, 0.51], [1.37, 0.505], [1.37, 0.305]], { a0: 4.2 * H2R, a1: 7.8 * H2R, seg: 16 }), mG);
  /* Generator (IDG) vorn, Hydraulikpumpe hinten, Generator der Regelrechner (PMA) vorn */
  c.add(latheAt([[-0.25, 0.032], [-0.245, 0.064], [-0.225, 0.08], [-0.09, 0.08], [-0.085, 0.086], [-0.07, 0.086], [-0.065, 0.073], [-0.03, 0.073], [-0.026, 0.09], [-0.008, 0.09], [-0.004, 0.064], [0, 0.064]], 1.37, 0.43, 4.9), c.ms(0x5d7fa8, { metal: 0.6, rough: 0.4 }));
  c.add(latheAt([[0, 0.045], [0.004, 0.045], [0.008, 0.066], [0.026, 0.066], [0.03, 0.052], [0.125, 0.052], [0.13, 0.04], [0.16, 0.04], [0.185, 0.036], [0.19, 0.02]], 1.49, 0.44, 6.0), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(latheAt([[-0.07, 0.012], [-0.066, 0.03], [-0.06, 0.04], [-0.02, 0.04], [-0.016, 0.048], [-0.004, 0.048], [0, 0.03]], 1.37, 0.46, 6.45, { seg: 16 }), c.ms(0x6f7c88, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'start', name: 'Start system', ata: '80', color: 0xf08a3c, anchor: [1.26, 0.585, 9.5], lift: 30, label: false,
  text: 'Compressed air from the APU, from the other engine or from a ground cart flows through the pylon and a duct in the core zone to the starter valve and on into the air starter on the accessory gearbox. Its turbine turns the high-pressure spool through layshaft, angle gearbox and tower shaft. As soon as enough air flows through the core, the control computers switch on ignition and fuel. Once the engine sustains itself, the starter valve closes and the starter disengages.',
  facts: [['Air starter', 'on the accessory gearbox'], ['Starter valve', 'in the supply duct, controlled by the control computers'], ['Air source', 'APU, other engine or ground cart'], ['Limit during start', 'ITT at most 1,054 °C'], ['Sequence in the model', 'thresholds approximated']],
  parts: ['Air starter', 'Starter valve', 'Starter air duct']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 });
  c.add(latheAt([[-0.235, 0.045], [-0.23, 0.06], [-0.19, 0.068], [-0.16, 0.068], [-0.15, 0.078], [-0.06, 0.078], [-0.05, 0.062], [-0.03, 0.062], [-0.026, 0.085], [-0.008, 0.085], [-0.004, 0.06], [0, 0.06]], 1.37, 0.43, 7.1), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[1.38, 0.59, 11.72], [1.31, 0.572, 11.45]].concat(arc(1.26, 0.56, 11.1, 8.0, 8), [[1.23, 0.545, 7.6], [1.205, 0.515, 7.32]]);
  c.add(pipeGeo(path, 0.028, { rs: 10 }), mD);
  c.add(valveOn(path, 0.5, 0.028, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'eec', name: 'Engine control (FADEC)', ata: '73-20', color: 0x45525f, anchor: [0.22, 1.057, 2], lift: 34, label: false,
  text: 'The full-authority digital engine control (FADEC) sets the fuel flow, the variable vanes, the bleed valves, the start sequence and the release of the thrust reverser. Its computer (EEC) has two independent channels that monitor each other. While the engine runs, its own generator on the accessory gearbox powers it, so the control does not depend on the aircraft\'s electrical system. In the model the computer sits on the outside of the fan case, where it is cool.',
  facts: [['Computer (EEC)', 'two channels'], ['Power supply', 'own generator on the accessory gearbox, otherwise aircraft power'], ['Controls', 'Fuel, vanes, bleed valves, start'], ['Position in the model', 'right side of the fan case, as on the PW1100G']],
  parts: ['Control computer (EEC)', 'Wiring harness']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), mC = c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 });
  const b = [], k = [];
  b.push(boxAt(0.30, 0.07, 0.26, 0.22, 1.02, 2));
  for (let i = -3; i <= 3; i++) b.push(boxAt(0.26, 0.012, 0.012, 0.22, 1.061, 2 + i * 0.032));          // Kühlrippen
  for (let i = -2; i <= 2; i++) k.push(cylAt(0.017, 0.03, 0.385, 1.02, 2 + i * 0.052));
  c.add(merge(b), mB); c.add(merge(k), mC);
  c.add(merge([pipeGeo([[0.40, 1.02, 2.0], [0.44, 1.0, 2.3]].concat(arc(0.52, 0.995, 2.6, 5.6, 8), [[0.56, 1.008, 5.82], [0.598, 1.006, 5.95], [0.602, 0.965, 6.0], [0.602, 0.86, 6.0]]), 0.008, { rs: 6 }), pipeGeo([[0.40, 1.02, 1.9], [0.45, 1.0, 1.6]].concat(arc(0.52, 0.995, 1.3, 0.2, 3)), 0.007, { rs: 6 })]), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Oil system', ata: '79', color: 0xe3b53a, anchor: [0.43, 1.125, 9], lift: 30, label: false,
  text: 'The oil system lubricates and cools the seven main bearings, the accessory gearbox and above all the fan gearbox. Its gear meshes are very efficient, but with the large power they transmit they still produce a lot of heat. The pump unit on the accessory gearbox pushes the oil from the tank to the consumers and scavenges it back. The oil gives off its heat to the fuel and to the air in heat exchangers.',
  facts: [['Consumers', 'Fan gearbox, 7 main bearings, accessory gearbox'], ['Pumps', 'Pressure and scavenge pumps on the accessory gearbox'], ['Cooling', 'Fuel-oil and air-oil heat exchangers (PW1000G family)'], ['Oil tank in the model', 'left side of the fan case, as on the PW1100G'], ['Pipe routing', 'approximated in the model']],
  parts: ['Oil tank', 'Pump unit', 'Pressure lines to the gearbox and bearings', 'Scavenge line']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 });
  c.add(revolve([[0.32, 0.99], [0.54, 0.99], [0.56, 1.01], [0.56, 1.105], [0.54, 1.125], [0.32, 1.125], [0.30, 1.105], [0.30, 1.01]], { a0: 8.55 * H2R, a1: 9.45 * H2R, seg: 8 }), mT);
  c.add(merge([
    latheAt([[0, 0.022], [0.012, 0.022], [0.014, 0.03], [0.03, 0.03], [0.032, 0.012]], 0.40, 1.123, 9, { ax: 'r', seg: 14 }),
    latheAt([[0, 0.045], [0.004, 0.064], [0.02, 0.064], [0.024, 0.055], [0.13, 0.055], [0.135, 0.06], [0.155, 0.06], [0.16, 0.04], [0.165, 0.02]], 1.49, 0.44, 7.0)
  ]), c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 }));
  const P = [];
  /* Tank -> Pumpeneinheit: am Fan-Gehäuse nach unten, durch den Steg auf 6 Uhr, durch das Brandschott in die Kernzone */
  P.push(pipeGeo([[0.52, 1.0, 8.6], [0.57, 1.02, 8.3]].concat(arc(0.63, 1.025, 8.0, 6.35, 5), [[0.675, 1.01, 6.12], [0.69, 0.96, 6.0], [0.69, 0.80, 6.0], [0.69, 0.62, 6.0], [0.70, 0.52, 6.03], [0.76, 0.475, 6.2], [0.90, 0.47, 6.45], [1.0, 0.485, 6.7], [1.15, 0.545, 6.95], [1.40, 0.55, 7.0], [1.56, 0.53, 7.0], [1.60, 0.50, 7.0]]), 0.012));
  /* Rücklauf zum Tank */
  P.push(pipeGeo([[1.60, 0.50, 6.75], [1.55, 0.545, 6.7], [1.40, 0.565, 6.65], [1.12, 0.55, 6.55], [1.0, 0.52, 6.4], [0.90, 0.515, 6.25], [0.78, 0.52, 6.12], [0.735, 0.545, 6.03], [0.73, 0.62, 6.0], [0.73, 0.80, 6.0], [0.73, 0.96, 6.0], [0.72, 1.035, 6.2]].concat(arc(0.68, 1.05, 6.5, 8.4, 5), [[0.61, 1.05, 8.75], [0.565, 1.04, 8.95]]), 0.011));
  /* Druckleitung zum Fan-Getriebe und zu den vorderen Lagern, Abzweig zum Lager Nr. 3 */
  P.push(pipeGeo([[1.54, 0.385, 7.3], [1.52, 0.33, 7.6], [1.50, 0.285, 7.9], [1.40, 0.275, 8.0], [1.25, 0.30, 7.9], [1.10, 0.36, 7.5], [0.99, 0.445, 7.1], [0.90, 0.47, 6.9], [0.70, 0.486, 6.8], [0.56, 0.492, 6.75], [0.50, 0.489, 6.75], [0.47, 0.482, 6.75], [0.445, 0.468, 6.75], [0.425, 0.452, 6.75]], 0.009));
  P.push(pipeGeo([[1.10, 0.36, 7.5], [1.04, 0.30, 7.33], [1.01, 0.25, 7.33]], 0.008));
  /* Lager Nr. 4 im Turbinenzwischengehäuse, Lager Nr. 5 und 6 im Turbinenaustrittsgehäuse */
  P.push(pipeGeo([[1.60, 0.41, 7.35], [1.72, 0.44, 7.2], [1.90, 0.43, 6.8], [2.06, 0.37, 6.5], [2.13, 0.315, 6.375]], 0.008));
  P.push(pipeGeo([[1.90, 0.43, 6.8], [2.10, 0.46, 6.85], [2.35, 0.475, 6.8], [2.56, 0.468, 6.7], [2.63, 0.452, 6.6], [2.655, 0.432, 6.6]], 0.008));
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Fuel system', ata: '73', color: 0xd13a3a, anchor: [1.33, 0.60, 2.8], lift: 30, label: false,
  text: 'The fuel comes through the pylon to the pump and metering unit on the accessory gearbox. On the way it takes heat from the oil in a heat exchanger: this cools the oil and preheats the fuel. The control computers set the quantity, a flow meter measures it, and manifolds distribute the fuel to the combustor nozzles. Pressurised fuel also serves as hydraulic fluid for actuators, for example for the variable vanes and the bleed valve.',
  facts: [['Pump and metering', 'on the accessory gearbox'], ['Heat exchanger', 'Fuel cools the oil'], ['Nozzles in the model', '16, approximated'], ['Actuating fluid', 'Fuel pressure moves vanes and bleed valve (PW1000G family)'], ['Flow in the simulation', 'typical values, not manufacturer data']],
  parts: ['Fuel pump with metering unit', 'Fuel-oil heat exchanger', 'Flow meter', 'Manifolds', 'Lines to the nozzles']
});
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 });
  const sN = CBS(1.838), rN = 0.372, pFM = [[1.50, 0.555, 5.5], [1.465, 0.575, 5.2], [1.49, 0.58, 4.6], [1.55, 0.53, 4.2], [1.60, 0.45, 4.0], [sN - 0.022, rN + 0.012, 4.0]];
  c.add(merge([
    latheAt([[0, 0.05], [0.004, 0.07], [0.02, 0.07], [0.024, 0.058], [0.10, 0.058], [0.105, 0.066], [0.16, 0.066], [0.17, 0.05], [0.175, 0.03]], 1.49, 0.44, 5.0),
    latheAt([[-0.10, 0.02], [-0.095, 0.04], [-0.07, 0.04], [-0.068, 0.045], [-0.06, 0.045], [-0.058, 0.04], [0.058, 0.04], [0.06, 0.045], [0.068, 0.045], [0.07, 0.04], [0.095, 0.04], [0.10, 0.02]], 1.60, 0.555, 5.5),
    valveOn(pFM, 0.55, 0.013, { dir: 'out' })
  ]), mU);
  const P = [];
  P.push(pipeGeo([[1.38, 0.60, 0.4], [1.345, 0.585, 0.9]].concat(arc(1.33, 0.575, 1.3, 4.3, 7), [[1.34, 0.57, 4.6], [1.42, 0.565, 4.85], [1.53, 0.55, 5.0], [1.57, 0.51, 5.0]]), 0.014));   // vom Pylon zur Pumpe
  P.push(pipeGeo([[1.655, 0.47, 5.2], [1.715, 0.52, 5.35], [1.705, 0.555, 5.5]], 0.011));                                                                                      // Pumpe -> Wärmetauscher
  P.push(pipeGeo(pFM, 0.011));                                                                                                                                                 // Wärmetauscher -> Durchflussmesser -> Ringleitungen
  P.push(torusAt(rN, 0.007, sN - 0.022, { seg: 72, rs: 6 }), torusAt(rN, 0.007, sN + 0.022, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  const rB = byId.comb.nozTop || 0.358;
  ring(c.stat, merge([pipeGeo([P3(sN - 0.022, rN, 0.22), P3(sN - 0.014, rN + 0.016, 0.1), P3(sN - 0.003, rB, 0)], 0.0045, { seg: 6, rs: 5 }), pipeGeo([P3(sN + 0.022, rN, -0.22), P3(sN + 0.014, rN + 0.016, -0.1), P3(sN + 0.003, rB, 0)], 0.0045, { seg: 6, rs: 5 })]), mP, N_NOZ);
})();

c = comp({
  id: 'ign', name: 'Ignition system', ata: '74', color: 0xa173e0, anchor: [1.40, 0.596, 5.4], lift: 30, label: false,
  text: 'Two independent ignition circuits: the exciter charges capacitors and discharges them through shielded ignition leads into the two igniter plugs of the combustor. Ignition is used during start and when needed in flight, for example when the control detects a flame-out. In normal operation the flame keeps burning by itself.',
  facts: [['Igniter plugs', '2'], ['Ignition circuits', '2, independent'], ['Exciter in the model', 'on the fan case, as on the PW1100G'], ['Position of the plugs', 'approximated in the model']],
  parts: ['Ignition exciter', 'Ignition leads', 'Igniter plugs']
});
(function () {
  const mU = c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.5, rough: 0.4 });
  const sI = CBS(1.93), rI = 0.338, plug = [[-0.065, 0.006], [-0.06, 0.011], [0.02, 0.011], [0.022, 0.02], [0.05, 0.02], [0.052, 0.012], [0.065, 0.012]];
  c.add(merge([boxAt(0.16, 0.06, 0.12, 0.42, 1.002, 4.5), latheAt(plug, sI, rI, 5, { ax: 'r', seg: 10 }), latheAt(plug, sI, rI, 7, { ax: 'r', seg: 10 })]), mU);
  const head = [[0.50, 1.02, 4.55], [0.55, 1.04, 4.75], [0.61, 1.04, 5.05]].concat(arc(0.67, 1.035, 5.3, 5.85, 2), [[0.745, 1.0, 5.97], [0.765, 0.95, 6.0], [0.765, 0.80, 6.0], [0.765, 0.62, 6.0]]);
  c.add(merge([
    pipeGeo(head.concat([[0.78, 0.548, 5.95], [0.92, 0.553, 5.9], [1.03, 0.557, 5.8], [1.12, 0.578, 5.7], [1.40, 0.59, 5.4], [1.60, 0.585, 5.15], [1.70, 0.50, 5.0], [sI, rI + 0.068, 5.0]]), 0.006, { rs: 6 }),
    pipeGeo([[0.775, 0.62, 6.02], [0.78, 0.553, 6.08], [0.92, 0.553, 6.4], [1.03, 0.557, 6.75], [1.12, 0.59, 7.0], [1.40, 0.60, 7.5], [1.62, 0.56, 7.4], [1.70, 0.50, 7.1], [sI, rI + 0.068, 7.0]], 0.006, { rs: 6 })
  ]), mP);
})();

c = comp({
  id: 'bleed', name: 'Bleed air', ata: '36 / 75', color: 0x9cc4e4, anchor: [1.58, 0.50, 0.5], lift: 40, label: false,
  text: 'Air for the aircraft is taken from the high-pressure compressor: for air conditioning, pressurisation and ice protection. At high power a middle stage is enough; at low power the system switches to a port with higher pressure at the compressor exit. The ducts rise through the core zone into the pylon. In the model another duct leads warm air through the lower bifurcation and the space under the fan cowl to the intake lip. Bleed stages and routing are not publicly documented for the PW1900G and are approximated here.',
  facts: [['Consumers', 'Air conditioning, pressurisation, ice protection'], ['Ports', 'two pressure levels on the high-pressure compressor'], ['Route', 'through the core zone into the pylon'], ['Stages and routing', 'approximated in the model']],
  parts: ['Bleed ducts to the pylon', 'Regulating and shut-off valves', 'Duct to the intake lip']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const pIP = [[1.44, 0.235, 1.0], [1.455, 0.33, 0.9], [1.50, 0.42, 0.75], [1.58, 0.50, 0.5], [1.68, 0.555, 0.25], [1.74, 0.585, 0.15]];
  const pHP = [[1.60, 0.275, 1.7], [1.585, 0.36, 1.45], [1.585, 0.44, 1.0], [1.60, 0.49, 0.6]];
  const pNAI = [[1.44, 0.235, 3.6], [1.40, 0.34, 3.6], [1.30, 0.47, 3.7], [1.15, 0.535, 4.0], [1.05, 0.54, 4.8], [0.99, 0.53, 5.5], [0.95, 0.52, 5.7], [0.85, 0.50, 5.75], [0.72, 0.495, 5.85], [0.655, 0.52, 5.97], [0.64, 0.62, 6.0], [0.64, 0.80, 6.0], [0.64, 0.95, 6.0], [0.63, 1.02, 5.92], [0.59, 1.05, 5.7]]
    .concat(arc(0.52, 1.055, 5.45, 5.1, 2), [[0.30, 1.055, 5.0], [0.0, 1.055, 5.0], [-0.275, 1.05, 5.0]]);
  const pNAIf = [[-0.275, 1.05, 5.0], [-0.45, 1.045, 5.0], [-0.62, 1.02, 5.0], [-0.765, 0.985, 5.0]];
  c.add(merge([pipeGeo(pIP, 0.03, { rs: 10 }), pipeGeo(pHP, 0.025, { rs: 10 }), pipeGeo(pNAI, 0.02, { rs: 8 })]), mP);
  c.dep = [{ o: c.add(pipeGeo(pNAIf, 0.02, { rs: 8 }), mP), host: 'inlet' }];          // Stück im Einlauf, nur mit dem Einlauf sichtbar
  c.add(merge([valveOn(pIP, { s: 1.52 }, 0.03, { dir: 'aft' }), valveOn(pHP, 0.5, 0.025, { dir: 'aft' }), valveOn(pNAI, { s: 1.22 }, 0.02, { dir: 'out' }), valveOn(pNAI, { s: 0.2, last: true }, 0.02, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'acc', name: 'Turbine clearance control', ata: '75-20', color: 0x7ed0b8, anchor: [1.70, 0.52, 9.2], lift: 30, label: false,
  text: 'Turbine cases expand when hot, the gap over the blade tips grows and efficiency is lost. Active clearance control therefore blows cool bypass air onto the outside of the turbine cases so that they shrink tightly around the rotors in cruise. Valves meter the air depending on the flight phase. Ducts and manifolds are approximated in the model.',
  facts: [['Abbreviation', 'Active clearance control (ACC)'], ['Cooling air', 'from the bypass duct'], ['Effect', 'smaller gaps at the blade tips, lower fuel burn'], ['Pipe routing', 'approximated in the model']],
  parts: ['Air scoop in the bypass duct', 'Valves', 'Manifolds on the high- and low-pressure turbines']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.75, rough: 0.32 }), mV = c.ms(0x4fa58c, { metal: 0.7, rough: 0.4 });
  const rR = s => fTipT(s) + 0.0295;
  const pH = [[1.52, 0.60, 9.2], [1.70, 0.52, 9.2], [1.88, 0.40, 9.2], [1.955, 0.325, 9.2]];
  const hL = 10.5, pL = [[1.80, 0.59, hL], [2.0, 0.53, hL], [2.16, 0.475, hL], [LPT.V[0], rR(LPT.V[0]) + 0.026, hL], [LPT.V[1], rR(LPT.V[1]) + 0.026, hL], [LPT.V[2], rR(LPT.V[2]) + 0.026, hL]];
  const P = [pipeGeo(pH, 0.024, { rs: 10 }), pipeGeo(pL, 0.022, { rs: 10 })];
  LPT.V.forEach(s => P.push(torusAt(rR(s), 0.008, s, { seg: 72, rs: 6 })));
  P.push(torusAt(0.307, 0.008, 1.935, { seg: 72, rs: 6 }), torusAt(0.311, 0.008, 1.975, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  c.add(merge([valveOn(pH, { s: 1.66 }, 0.024, { dir: 'tan' }), valveOn(pL, { s: 1.95 }, 0.022, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'sens', name: 'Sensors', ata: '77 / 73-20', color: 0xff4fa3, anchor: [2.225, 0.382, 0.75], lift: 34, label: false,
  text: 'The control computers need speeds, temperatures and pressures along the whole engine; the most important are measured twice. The cockpit shows the low-pressure shaft speed N1, the turbine temperature ITT, the high-pressure shaft speed N2 and the fuel flow. ITT is the main limit of the engine: it must not exceed 1,054 °C at take-off and 1,017 °C in continuous operation. Vibration pick-ups monitor the unbalance of the rotors. The positions of the probes are approximated in the model.',
  facts: [['Cockpit indications', 'N1, ITT, N2, fuel flow'], ['ITT limit at take-off', '1,054 °C'], ['ITT limit, maximum continuous', '1,017 °C'], ['N1 limit', '10,600 rpm'], ['N2 limit', '24,470 rpm'], ['Position of the probes', 'approximated in the model']],
  parts: ['Probe in the intake', 'Speed sensors N1 and N2', 'Pressure and temperature probes at the compressor exit', 'Temperature probes behind the high-pressure turbine', 'Vibration pick-ups']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const t2 = c.add(merge([boxAt(0.05, 0.065, 0.012, -0.45, fByO(-0.45) - 0.03, 1), boxAt(0.05, 0.03, 0.04, -0.45, fByO(-0.45) + 0.02, 1)]), mS);          // Fühler im Einlauf (gehört zum Einlauf)
  c.dep = [{ o: t2, host: 'inlet' }];
  const L = [], sT = 2.225, rT = fTipT(sT);
  L.push(cylAt(0.006, 0.07, 0.715, fTipF(0.715) + 0.04, 4, { ax: 'r', seg: 8 }), boxAt(0.032, 0.028, 0.032, 0.715, fTipF(0.715) + 0.085, 4));        // N1-Geber am Niederdruckverdichter
  L.push(cylAt(0.011, 0.05, 1.06, 0.455, 6.25, { ax: 'r', seg: 8 }));                                                                                // N2-Geber am Winkelgetriebe
  L.push(cylAt(0.007, 0.10, 1.065, fTipF(1.065) + 0.03, 3, { ax: 'r', seg: 8 }), boxAt(0.032, 0.028, 0.032, 1.065, fTipF(1.065) + 0.09, 3));         // Temperatur am Eintritt des Hochdruckverdichters
  L.push(cylAt(0.007, 0.09, 1.62, 0.30, 2.5, { ax: 'r', seg: 8 }), boxAt(0.032, 0.028, 0.032, 1.62, 0.355, 2.5));                                    // Druck und Temperatur am Verdichteraustritt
  L.push(boxAt(0.035, 0.022, 0.035, 0.44, fTipF(0.44) + 0.022, 1), boxAt(0.04, 0.025, 0.04, 2.60, fTipT(2.60) + 0.03, 1));                           // Schwingungsaufnehmer
  c.add(merge(L), mS);
  const eg = merge([cylAt(0.0055, 0.10, sT, rT - 0.012, 0, { ax: 'r', seg: 6 }), boxAt(0.028, 0.026, 0.028, sT, rT + 0.045, 0)]);
  ringAt(c.stat, eg, mS, [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25]);
  c.add(torusAt(rT + 0.06, 0.005, sT - 0.012, { seg: 72, rs: 5 }), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Fire detection', ata: '26', color: 0xff8c5a, anchor: [1.80, 0.52, 4], lift: 30, label: false,
  text: 'Detector loops watch the fire zones of the engine: the core zone with the accessory gearbox and the space under the fan cowl. When they sense heat, a fire warning sounds in the cockpit. The crew then shuts the engine down, closes fuel, bleed air and hydraulics and discharges the extinguishing agent. The routing of the loops is approximated in the model.',
  facts: [['Monitored zones', 'Core zone, space under the fan cowl'], ['Design', 'Detector loops along the fire zones'], ['Routing', 'approximated in the model']],
  parts: ['Detector loops in the core zone', 'Detector loop at the accessory gearbox', 'Detector loop at the fan case']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.4, rough: 0.4 });
  const P = [];
  [0, 0.014].forEach(d => {
    P.push(pipeGeo(arc(1.80 + d, 0.52, 1.7, 10.3, 30), 0.0035, { rs: 5 }));
    const dh = d * 3.2;      // zweite Schleife daneben statt darüber: unter der Kernverkleidung ist radial kein Platz
    P.push(pipeGeo([[1.80 + d, 0.52, 1.7], [1.5, 0.598, 1.9 + dh], [1.2, 0.598, 2.2 + dh], [1.08, 0.575, 2.3 + dh]], 0.0035, { rs: 5 }));
    P.push(pipeGeo(arc(1.33 - d, 0.52, 4.1, 7.9, 12), 0.0035, { rs: 5 }));      // vor der Stirnseite des Hilfsgeräteträgers, frei von Geräten und Leitungen
    P.push(pipeGeo(arc(0.10 + d, 1.135, 3.6, 8.4, 14), 0.0035, { rs: 5 }));
  });
  c.add(merge(P), mP);
  c.add(merge([boxAt(0.04, 0.02, 0.03, 1.07, 0.577, 2.32), boxAt(0.04, 0.02, 0.03, 1.807, 0.52, 10.35), boxAt(0.04, 0.02, 0.03, 1.323, 0.52, 7.95), boxAt(0.04, 0.02, 0.03, 0.107, 1.135, 8.45)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();

c = comp({
  id: 'mounts', name: 'Engine mounts', ata: '71-20', color: 0xc9a25a, anchor: [1.06, 0.772, 0], lift: 44, label: false,
  text: 'Two mounts connect the engine with the pylon. The front mount attaches at the top of the compressor intermediate case, the rear mount at the top of the turbine exhaust case. Two thrust links lead the thrust from both sides of the compressor intermediate case back into the rear mount. This keeps bending out of the core and the gaps at the blade tips small. The shape of the fittings is approximated in the model.',
  facts: [['Front', 'Compressor intermediate case, 12 o\'clock (PW1000G family)'], ['Rear', 'Turbine exhaust case, 12 o\'clock (PW1000G family)'], ['Thrust links', 'from the compressor intermediate case to the rear mount'], ['Shape of the fittings', 'approximated in the model']],
  parts: ['Front mount', 'Thrust links', 'Rear mount']
});
(function () {
  const mM = makeMat(c.color, { metal: 0.85, rough: 0.35 }); c.mats.push(mM);
  const L = [];
  /* vorn: Lagerbock auf dem Aussenring des Verdichter-Zwischengehäuses, Lenker und Träger */
  L.push(boxAt(0.10, 0.07, 0.20, 0.97, 0.60, 0), boxAt(0.16, 0.07, 0.26, 1.06, 0.735, 0));
  L.push(pipeGeo([P3(0.955, 0.63, 0.25), P3(1.03, 0.71, 0.2)], 0.02, { seg: 2 }), pipeGeo([P3(0.955, 0.63, -0.25), P3(1.03, 0.71, -0.2)], 0.02, { seg: 2 }));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 1.06, 0.79, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  /* Schubstreben mit Joch */
  L.push(pipeGeo([P3(1.04, 0.50, 1.5), P3(2.45, 0.482, 0.5)], 0.015, { seg: 2 }), pipeGeo([P3(1.04, 0.50, -1.5), P3(2.45, 0.482, -0.5)], 0.015, { seg: 2 }));
  L.push(boxAt(0.05, 0.07, 0.06, 1.025, 0.525, 1.5), boxAt(0.05, 0.07, 0.06, 1.025, 0.525, -1.5), boxAt(0.05, 0.035, 0.26, 2.47, 0.47, 0));
  L.push(pipeGeo([P3(2.485, 0.48, 0), P3(2.60, 0.575, 0)], 0.016, { seg: 2 }));
  /* hinten: zwei Lenker am Turbinenaustrittsgehäuse und Träger */
  const rT = fTipT(2.65) + 0.014;
  L.push(boxAt(0.05, 0.05, 0.05, 2.65, rT + 0.02, 0.3), boxAt(0.05, 0.05, 0.05, 2.65, rT + 0.02, -0.3), boxAt(0.05, 0.06, 0.05, 2.65, rT + 0.025, 0));
  L.push(pipeGeo([P3(2.65, rT + 0.03, 0.3), P3(2.65, 0.57, 0.12)], 0.015, { seg: 2 }), pipeGeo([P3(2.65, rT + 0.03, -0.3), P3(2.65, 0.57, -0.12)], 0.015, { seg: 2 }));
  L.push(boxAt(0.16, 0.07, 0.26, 2.65, 0.60, 0));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 2.65, 0.65, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  c.add(merge(L), mM);
})();

c = comp({
  id: 'pylon', name: 'Pylon', ata: '54', color: 0xc3cad1, vis: false, anchor: [1.8, 1.47, 0], lift: 30,
  text: 'The pylon connects the engine with the wing of the Embraer E190-E2 or E195-E2 and carries thrust, weight and torque. Fuel, bleed air, hydraulics and wiring run through it. Its lower part divides the bypass duct as the upper bifurcation between the two halves of the rear nacelle. In the model it is shown as a stub ending just below the wing.',
  facts: [['Aircraft', 'Embraer E190-E2 and E195-E2'], ['Carries', 'both mounts, hinges of the nacelle doors'], ['Lines', 'Fuel, bleed air, hydraulics, electrics']],
  parts: ['Pylon body', 'Upper bifurcation', 'Bleed duct']
});
(function () {
  const top = curveFn([[0.15, 1.172], [0.35, 1.26], [0.65, 1.36], [1.05, 1.43], [1.6, 1.47], [2.4, 1.47], [3.0, 1.445], [3.3, 1.38], [3.5, 1.30]]);
  const wid = curveFn([[0.15, 0.03], [0.3, 0.08], [0.65, 0.14], [1.2, 0.175], [2.4, 0.175], [3.0, 0.14], [3.3, 0.09], [3.5, 0.05]], true);
  /* über der Kernverkleidung taucht der Pylon 2 cm in die Haut ein und ist unten kantiger: so deckt sein Fuss die hintere Aufhängung ganz ab */
  const bot = s => s <= 2.08 ? fNaO(s) - 0.04 : s <= 2.765 ? fByI(s) - 0.02 : lerp(fByI(2.765) - 0.02, 1.24, sstep(2.765, 3.5, s) * 0.5 + 0.5 * (s - 2.765) / 0.735);
  const ebF = s => s <= 2.08 ? 0 : lerp(0.22, 0.42, sstep(2.765, 3.2, s));
  const S = []; for (let i = 0; i <= 24; i++) S.push(0.15 + 1.929 * i / 24); S.push(2.081); for (let i = 1; i <= 18; i++) S.push(2.081 + 1.419 * i / 18);
  const g = loftGeo(S.map(s => ({ s, y0: bot(s), y1: Math.max(top(s), bot(s) + 0.02), w: wid(s), eb: ebF(s) })), 20);
  const mPy = makeMat(c.color, { metal: 0.2, rough: 0.45 }); c.mats.push(mPy);
  c.add(g, mPy);
  c.add(merge([bifurcation(0.13, 0.39, 0.575, 0, 0.93, 1.14, 1.75, 1.95)]), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
  c.add(pipeGeo([[1.74, 0.585, 0.15], [1.82, 0.75, 0.05], [1.92, 0.95, 0], [2.05, 1.12, 0]], 0.03, { rs: 10 }), c.mp(0x9cc4e4, { metal: 0.8, rough: 0.3 }));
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
  ['Fan and gearbox', ['spinner', 'fan', 'fancase', 'fegv', 'fic', 'fdgs']],
  ['Compressors and core', ['lpc', 'cic', 'hpc', 'comb', 'hpt']],
  ['Turbine and exhaust', ['tic', 'lpt', 'tec', 'nozzle']],
  ['Shafts and bearings', ['fanshaft', 'n1', 'n2', 'brg']],
  ['Nacelle and mounts', ['inlet', 'fancowl', 'reverser', 'corecowl', 'mounts', 'pylon']],
  ['Accessories and systems', ['agb', 'start', 'eec', 'oil', 'fuel', 'ign', 'bleed', 'acc', 'sens', 'fire']]
];
const SHORT = { fdgs: 'Gearbox', fegv: 'Outlet guide vanes', fic: 'Fan intermediate case', lpc: 'Low-pressure compressor', cic: 'Intermediate case with bleed', nozzle: 'Core nozzle', brg: 'Bearings', fanshaft: 'Fan shaft', n1: 'N1 shaft', n2: 'N2 shaft', agb: 'Accessory gearbox', bleed: 'Bleed air', acc: 'Clearance control', eec: 'FADEC', mounts: 'Mounts', hpc: 'High-pressure compressor', hpt: 'High-pressure turbine', lpt: 'Low-pressure turbine', tic: 'Turbine intermediate case', tec: 'Exhaust case' };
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
const EXKIT = [0.4, -2.7, 0];
/* Reihenfolge vorn wie beim Zerlegen: Fan-Welle und Getriebe kommen vor dem Fan-Gehäuse heraus. Die Abstände sind so gewählt, dass in der Ansicht «Explosion» kein kleines Teil hinter einem grossen verschwindet */
const EX = { spinner: [-5.35, 0, 0], fan: [-5.05, 0, 0], fanshaft: [-4.34, 0, 0], fdgs: [-4.15, 0, 0], fancase: [-3.02, 0, 0], fic: [-2.255, 0, 0], lpc: [-1.467, 0, 0], fegv: [-1.02, 0, 0], cic: [0, 0, 0], hpc: [0.45, 0, 0], n2: [0.45, 0, 0], comb: [0.68, 0, 0], hpt: [0.915, 0, 0], tic: [1.15, 0, 0], lpt: [1.38, 0, 0], tec: [1.61, 0, 0], nozzle: [1.835, 0, 0], n1: [0, 0, 0], brg: [0, 0, 0], inlet: [-2.7, 2.6, 0], fancowl: [-1.7, 2.6, 0], reverser: [-0.7, 2.6, 0], corecowl: [1.3, 2.6, 0], pylon: [-0.3, 4.4, 0] };
comps.forEach(c => { c.ex = EX[c.id] || EXKIT; });
byId.comb.mats[1].userData.hot = 0.5; byId.hpt.mats[0].userData.hot = 0.3; byId.hpt.mats[1].userData.hot = 0.36;
const HOTC = lin(0xff5a14), SELC = lin(0x9a6400);

/* ---------- Triebwerkszustand ---------- */
/* n1 und n2 sind Anteile der zugelassenen Höchstdrehzahlen (EASA-Kennblatt IM.E.090): N1 10 600, N2 24 470 min-1. Der Fan dreht mit N1 / 3,0625 */
const E = { master: false, lit: false, starting: false, lever: 0, n1: 0, n2: 0, itt: 15, ff: 0, sav: false, ign: false, fuel: false, tFuel: 0, heat: 0, rev: 0, revCmd: 0, revSet: -1, vbv: 1, vsvSet: -1, vsvSet1: -1, ang1: 0, ang2: 0 };
const IDLE1 = 0.15, IDLE2 = 0.545, RPM1 = 10600, RPM2 = 24470, TOGA = 0.82;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
/* nach so vielen Umdrehungen der Niederdruckwelle stehen Sonnenrad, Sternräder und Hohlrad wieder genau wie am Anfang */
const WRAP1 = TAU * (GEAR.zr / gcd(GEAR.zs, GEAR.zr)) * (GEAR.zp / gcd(GEAR.zs, GEAR.zp));
function n1Cmd() {
  const L = E.lever;
  if (E.revCmd) return IDLE1 + (0.62 - IDLE1) * L;
  return L <= TOGA ? lerp(IDLE1, 0.90, L / TOGA) : lerp(0.90, 0.96, (L - TOGA) / (1 - TOGA));
}
const n2Of = n1 => IDLE2 + 0.425 * Math.pow(clamp((n1 - IDLE1) / 0.81, 0, 1), 0.55);
const n1Of = n2 => n2 >= IDLE2 ? IDLE1 + 0.81 * Math.pow(clamp((n2 - IDLE2) / 0.425, 0, 1), 1 / 0.55) : IDLE1 * Math.pow(Math.max(n2, 0) / IDLE2, 1.9);
/* Verstellleitschaufeln: Reihe 0 ist das Eintrittsleitrad des Niederdruckverdichters (k1, gespiegelt, weil die Welle andersherum dreht), danach die vier Reihen des Hochdruckverdichters (k2) */
function setVSV(k2, k1) {
  if (Math.abs(k2 - E.vsvSet) < 0.004 && Math.abs(k1 - E.vsvSet1) < 0.004) return; E.vsvSet = k2; E.vsvSet1 = k1;
  const AMP = [-0.34, 0.62, 0.5, 0.38, 0.26];
  VSV.forEach((v, j) => {
    const k = j ? k2 : k1;
    _m4b.makeTranslation(v.s, 0, 0); _m4c.makeRotationY(k * AMP[j]); _m4b.multiply(_m4c);
    for (let i = 0; i < v.n; i++) { _m4.makeRotationX(-(i + (v.ph || 0)) / v.n * TAU).multiply(_m4b); v.im.setMatrixAt(i, _m4); }
    v.im.instanceMatrix.needsUpdate = true;
  });
}
function stepEngine(dt) {
  if (E.master) {
    if (!E.lit) {
      E.starting = true; E.sav = true;
      E.n2 += ((0.30 - E.n2) * 0.30 + 0.012) * dt;
      if (E.n2 >= 0.13) E.ign = true;
      if (E.n2 >= 0.17) { E.fuel = true; E.tFuel += dt; if (E.tFuel > 0.9) E.lit = true; }
    } else {
      const tgt = E.starting ? IDLE2 : n2Of(n1Cmd()), rate = E.starting ? 0.08 : (tgt > E.n2 ? 0.10 : 0.13);
      E.n2 += clamp(tgt - E.n2, -rate * dt, rate * dt);
      if (E.starting) { if (E.n2 >= 0.47) E.ign = false; if (E.n2 >= 0.50) E.sav = false; if (E.n2 >= IDLE2 - 0.001) E.starting = false; }
    }
  } else {
    E.lit = E.fuel = E.ign = E.sav = E.starting = false; E.tFuel = 0;
    E.n2 = Math.max(0, E.n2 - (E.n2 * 0.42 + 0.004) * dt);
  }
  const n1e = n1Of(E.n2); E.n1 += (n1e - E.n1) * Math.min(1, dt * (n1e > E.n1 ? 1.6 : 0.8));
  if (!E.master && E.n1 < 0.0015) E.n1 = 0;
  const P = clamp((E.n1 - IDLE1) / 0.81, 0, 1);
  const ittT = E.lit ? (E.starting ? 620 : 470 + 510 * Math.pow(P, 0.8)) : 15;
  E.itt += (ittT - E.itt) * Math.min(1, dt * (E.lit ? (ittT > E.itt ? 1.1 : 0.5) : 0.16));
  const ffT = E.fuel ? (E.lit ? (E.starting ? lerp(100, 180, clamp((E.n2 - 0.2) / 0.34, 0, 1)) : 180 + 2720 * Math.pow(P, 1.55)) : 90) : 0;
  E.ff += (ffT - E.ff) * Math.min(1, dt * 4);
  E.heat += ((E.lit ? 0.3 + 0.7 * P : 0) - E.heat) * Math.min(1, dt * 0.5);
  E.vbv = clamp((0.55 - E.n1) / 0.30, 0, 1);
  setBleed(E.vbv);
  setVSV(clamp((0.92 - E.n2) / 0.36, 0, 1), clamp((0.80 - E.n1) / 0.62, 0, 1));
  if (E.rev !== E.revCmd) { E.rev += clamp(E.revCmd - E.rev, -dt / 1.8, dt / 1.8); }
  if (E.rev !== E.revSet) { E.revSet = E.rev; setReverser(sstep(0, 1, E.rev)); }
  E.ang1 = (E.ang1 + E.n1 * SPD1 * dt) % WRAP1; E.ang2 = (E.ang2 + E.n2 * SPD2 * dt) % TAU;
  if (flameMat) flameMat.opacity = E.lit ? (0.34 + 0.4 * P) * (0.9 + 0.1 * Math.sin(performance.now() * 0.031) * Math.sin(performance.now() * 0.0173)) : Math.max(0, flameMat.opacity - dt * 2);
}
const SPD1 = 13.4, SPD2 = 17;      // gezeigte Winkelgeschwindigkeit in rad/s bei Höchstdrehzahl, stark verlangsamt
const rotOf = sp => sp === 1 ? E.ang1 : sp === 2 ? -E.ang2 : -E.ang1 / GEAR.i;      // von hinten gesehen: Niederdruckwelle links herum, Fan und Hochdruckwelle rechts herum
const engineActive = () => E.master || E.n1 > 0.0005 || E.n2 > 0.0005 || E.rev !== E.revCmd || E.itt > 16 || (flameMat && flameMat.opacity > 0.001);

/* ---------- Schnitte, Sichtbarkeit, Explosion ---------- */
function applyCut() {
  const w = S.wedge, tb = (360 - w) * PI / 180;
  WEDGE[1].normal.set(0, Math.sin(tb), Math.cos(tb));
  comps.forEach(c => {
    for (let i = 0; i < 2; i++) { c.planes[i].normal.copy(WEDGE[i].normal); c.planes[i].constant = -WEDGE[i].normal.dot(c.off); }
    c.mats.forEach(m => { const on = w > 0 && (m.userData.clip || (m.userData.rotor && S.cutRot)); m.clippingPlanes = on ? c.planes : null; m.clipIntersection = w <= 180; });
  });
  /* die Flamme gehört zum Inneren wie die Läufer: geschnitten wird sie nur zusammen mit ihnen, sonst bleibt sie als ganzer Ring sichtbar */
  if (flameMat) { flameMat.clippingPlanes = w > 0 && S.cutRot ? byId.comb.planes : null; flameMat.clipIntersection = w <= 180; }
  dirty = true;
}
function applyGhost(c) {
  c.mats.forEach(m => { m.transparent = c.ghost; m.opacity = c.ghost ? 0.1 : 1; m.depthWrite = !c.ghost; m.userData.u.uHatch.value = (c.ghost || !m.userData.solid) ? 0 : 1; m.needsUpdate = true; });
  dirty = true;
}
function applyVis() {
  comps.forEach(c => { c.g.visible = c.vis; c.stat.visible = !(S.rotOnly && c.spool); if (c.dep) c.dep.forEach(d => { d.o.visible = byId[d.host].vis || !!(S.iso && S.iso.c === c); }); });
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
const VIEWS = { home: [-0.64, 0.27, 0.72], side: [0, 0.04, 1], front: [-1, 0.08, 0.3], rear: [1, 0.14, 0.42], sys: [-0.38, -0.28, 0.88], exp: [-0.5, 0.33, 0.8], rotor: [-0.45, 0.2, 0.87], core: [-0.55, 0.3, 0.78], gear: [-0.74, 0.30, 0.60] };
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
function fitPose(dirArr, Wo, Ho, bbo, only) {
  const k = sstep(0, 1, S.exTo != null ? S.exTo : S.explode), cut = S.ax != null && Math.abs(dirArr[0]) > 0.15 ? (dirArr[0] < 0 ? 1 : -1) : 0;
  const use = c => c.vis && (!only || only.indexOf(c.id) >= 0);
  let n = 0; comps.forEach(c => { if (use(c)) n += c.pts.length; });
  const P = new Float32Array(n); let m = 0;
  const lo = new T.Vector3(1e9, 1e9, 1e9), hi = new T.Vector3(-1e9, -1e9, -1e9);
  comps.forEach(c => {
    if (!use(c)) return; const q = c.pts, ox = c.ex[0] * k, oy = c.ex[1] * k, oz = c.ex[2] * k;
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
/* manche Ansichten rahmen nur einen Teil der sichtbaren Bauteile ein (Getriebe): das gilt, solange die Ansicht gewählt ist */
const fitOf = () => { const p = S.preset ? PRESETS.filter(q => q.id === S.preset)[0] : null; return (p && p.fit) || undefined; };
function fitVisible(dirArr, dur, only) { const f = fitPose(dirArr, 0, 0, undefined, only); if (f) { flyTo(f.pos, f.tgt, dur); if (camAnim) camAnim.fit = dirArr; } }
function goView(v, dur, only) { fitVisible(VIEWS[v] || v, dur, only); }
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
const NAC = ['inlet', 'fancowl', 'reverser', 'corecowl'], ALLID = comps.map(c => c.id), without = (a, b) => a.filter(x => b.indexOf(x) < 0);
const PRESETS = [
  { id: 'cut', name: 'Cutaway', vis: without(ALLID, ['pylon']), ghost: [], wedge: 90, dir: 'home' },
  { id: 'full', name: 'Complete', vis: ALLID, ghost: [], wedge: 0, dir: 'home' },
  { id: 'glass', name: 'Glass nacelle', vis: without(ALLID, ['pylon']), ghost: NAC.concat(['fancase']), wedge: 0, dir: 'home' },
  { id: 'bare', name: 'No nacelle', vis: without(ALLID, NAC.concat(['pylon'])), ghost: [], wedge: 0, dir: 'home' },
  { id: 'gear', name: 'Gearbox', vis: ['fanshaft', 'fdgs', 'fic', 'brg', 'lpc', 'n1'], ghost: [], wedge: 90, dir: 'gear', fit: ['fanshaft', 'fdgs', 'fic', 'lpc'] },
  { id: 'core', name: 'Core engine', vis: ['hpc', 'comb', 'hpt', 'n2'], ghost: [], wedge: 90, dir: 'core' },
  { id: 'sys', name: 'Systems', vis: without(ALLID, NAC.concat(['pylon'])), ghost: [], wedge: 0, dir: 'sys', lblSys: true },
  { id: 'n1', name: 'N1 spool', vis: ['spinner', 'fan', 'fanshaft', 'fdgs', 'lpc', 'n1', 'lpt'], ghost: [], wedge: 90, rotOnly: true, dir: 'rotor' },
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
  goView(p.dir, dur, p.fit);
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
  const sp = c.spoolTxt ? '<span class="nf">' + esc(c.spoolTxt) + '</span>' : c.spool === 1 ? '<span class="n1">turns with N1</span>' : c.spool === 2 ? '<span class="n2">turns with N2</span>' : c.spool === 3 ? '<span class="nf">turns with the fan</span>' : '<span>static</span>';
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
  const R = [[-0.77, 'Intake lip'], [-0.01, 'Intake'], [0.33, 'Fan'], [0.515, 'Fan intermediate case with gearbox'], [0.745, 'Low-pressure compressor'], [1.085, 'Compressor intermediate case'], [1.588, 'High-pressure compressor'], [1.875, 'Combustor'], [2.03, 'High-pressure turbine'], [2.25, 'Turbine intermediate case'], [2.53, 'Low-pressure turbine'], [2.765, 'Turbine exhaust case']];
  for (let i = 0; i < R.length; i++) if (s < R[i][0]) return R[i][1];
  return 'Nozzle';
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
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v, undefined, fitOf()); });

/* ---------- Triebwerksbedienung ---------- */
const G = { n1: $('gN1'), itt: $('gITT'), n2: $('gN2'), ff: $('gFF') }, gTxt = {}, gW = {};
const RP = { f: $('rF'), n1: $('r1'), n2: $('r2') }, rpTxt = {};
function rpm(k, v) { const t = fmt(v < 995 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10, 0); if (rpTxt[k] !== t) { rpTxt[k] = t; RP[k].textContent = t; } }
function gauge(k, txt, frac) {
  if (gTxt[k] !== txt) { gTxt[k] = txt; G[k].querySelector('.gv').textContent = txt; }
  const w = Math.round(clamp(frac, 0, 1) * 1000) / 10; if (gW[k] !== w) { gW[k] = w; G[k].querySelector('.gb i').style.width = w + '%'; }
}
const chipEls = {}; document.querySelectorAll('#chips span').forEach(s => { chipEls[s.dataset.k] = s; });
let phaseTxt = '', masterTxt = '', leverTxt = '';
function syncEngineUI() {
  gauge('n1', fmt(E.n1 * 100, 1), E.n1 / 1.1); gauge('itt', fmt(E.itt, 0), E.itt / 1150); gauge('n2', fmt(E.n2 * 100, 1), E.n2 / 1.1); gauge('ff', fmt(Math.round(E.ff / 10) * 10, 0), E.ff / 3300);
  rpm('f', E.n1 * RPM1 / GEAR.i); rpm('n1', E.n1 * RPM1); rpm('n2', E.n2 * RPM2);
  const on = { sav: E.sav, ign: E.ign, fuel: E.fuel, vbv: E.vbv > 0.05, rev: E.rev > 0.02 };
  for (const k in on) chipEls[k].classList.toggle('on', !!on[k]);
  const P = clamp((E.n1 - IDLE1) / 0.81, 0, 1);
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
    : L < 0.02 ? 'Idle' : Math.abs(L - TOGA) < 0.015 ? 'TO/GA, take-off thrust' : L > 0.985 ? 'MAX, highest take-off thrust' : 'manual, N1 target ' + Math.round(n1Cmd() * 100) + ' %';
  if (lt !== leverTxt) { leverTxt = lt; $('leverOut').textContent = lt; }
}
$('master').addEventListener('click', () => { E.master = !E.master; if (!E.master) { E.lever = 0; $('lever').value = 0; } dirty = true; });
$('revBtn').addEventListener('click', () => { E.revCmd = E.revCmd ? 0 : 1; E.lever = 0; $('lever').value = 0; $('revBtn').setAttribute('aria-pressed', !!E.revCmd); $('ticks').style.visibility = E.revCmd ? 'hidden' : 'visible'; dirty = true; });
$('lever').addEventListener('input', e => { let v = +e.target.value; if (!E.revCmd && Math.abs(v - TOGA * 100) <= 2) v = TOGA * 100; E.lever = v / 100; });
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
  const cIn = s => s < -0.419 ? 0 : s < 3.45 ? fHub(s) : 0;
  const cOut = s => s < -0.5 ? 0.47 : s < 0.345 ? lerp(0.47, 0.437, sstep(-0.5, 0.345, s)) : s <= 3.12 ? fTip(s) : Math.max(0.26, 0.335 - 0.05 * (s - 3.12));
  const bIn = s => s < 0.345 ? cOut(s) + 0.006 : s <= 3.12 ? fByI(s) : Math.max(0.27, 0.352 - 0.05 * (s - 3.12));
  const bOut = s => s < -0.90 ? 1.03 + 0.2 * (-0.90 - s) : s <= 2.08 ? fByO(s) : 0.862 - 0.04 * (s - 2.08);
  const CS = [-1.5, 3.9], BS = [-1.5, 3.7];
  const stops = [[-1.5, 0x4fb0f0], [0.3, 0x4fb0f0], [0.75, 0x55c8ea], [1.09, 0x5fd9c4], [1.588, 0xf2d060], [1.70, 0xffa030], [1.875, 0xff6a20], [2.25, 0xff7a2a], [2.765, 0xf08a3a], [3.9, 0xc07a4a]].map(q => [q[0], lin(q[1])]);
  const LUT = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const s = CS[0] + (CS[1] - CS[0]) * i / 255; let k = 0; while (k < stops.length - 2 && s > stops[k + 1][0]) k++;
    const a = stops[k], b = stops[k + 1], t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    LUT[i * 3] = lerp(a[1].r, b[1].r, t); LUT[i * 3 + 1] = lerp(a[1].g, b[1].g, t); LUT[i * 3 + 2] = lerp(a[1].b, b[1].b, t);
  }
  const CB = lin(0x3aa0f0), CR = lin(0x7fd0ff), o = { s: 0, r: 0, f: 0 };
  let REV = false;
  const REVS = [1.02, 0.40];      // Gitter des Schubumkehrers: Anfang und Länge auf der Achse
  /* Der Strom wird nur gezeichnet, wo das Bauteil sichtbar ist, das ihn führt. Dahinter läuft er als kurzer Freistrahl aus */
  const SEGC = [[-9, -0.28, ['inlet']], [-0.28, 0.345, ['fan', 'fancase']], [0.345, 0.515, ['fic']], [0.515, 0.745, ['lpc']], [0.745, 1.085, ['cic']], [1.085, 1.588, ['hpc']], [1.588, 1.875, ['comb']], [1.875, 2.03, ['hpt']], [2.03, 2.25, ['tic']], [2.25, 2.53, ['lpt']], [2.53, 2.765, ['tec']], [2.765, 9, ['nozzle']]];
  const SEGB = [[-9, -0.28, ['inlet']], [-0.28, 0.58, ['fan', 'fancase']], [0.58, 0.90, ['fegv']], [0.90, 9, ['reverser', 'corecowl']]];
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
      const sx = REVS[0] + REVS[1] * rx[i], t = (p - 0.62) / 0.38, ri = bIn(sx), ro = bOut(sx), r0 = Math.sqrt(lerp(ri * ri, ro * ro, 0.04 + 0.92 * rv[i]));
      o.r = lerp(r0, 1.95, Math.pow(t, 0.85)); o.s = sx - 0.95 * Math.pow(t, 1.5); o.f = 1 - sstep(0.8, 1, p); return;
    }
    const q = REV ? p / 0.62 : p, s1 = REV ? REVS[0] + REVS[1] * rx[i] : BS[1], s = BS[0] + (s1 - BS[0]) * q, ri = bIn(s), ro = bOut(s);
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
      if (!c.seen || bA[k] <= 4) { c.dyn = null; return; }                  // Soll-Ankerpunkt ist zu sehen (gleiche Toleranz wie near)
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
  { n: '2', t: 'Fan inlet', p: [-0.30, 0.75], lift: 70 }, { n: '14', t: 'Bypass behind the vanes', p: [0.915, 0.77], lift: 60 },
  { n: '2.5', t: 'HP compressor inlet', p: [1.072, 0.165], lift: 215 }, { n: '3', t: 'HP compressor exit', p: [1.60, 0.184], lift: 170 },
  { n: '4', t: 'HP turbine inlet', p: [1.872, 0.233], lift: 118 }, { n: '4.5', t: 'LP turbine inlet', p: [2.24, 0.285], lift: 66 },
  { n: '5', t: 'LP turbine exit', p: [2.70, 0.33], lift: 40 }
].map(q => { const el = document.createElement('div'); el.className = 'stn'; el.innerHTML = '<b>' + q.n + '</b><span>' + esc(q.t) + '</span><em></em>'; labelsEl.appendChild(el); q.el = el; q.em = el.lastChild; q.cv = [0, 9, 6, 3].map(h => P3(q.p[0], q.p[1], h)); q.v = q.cv[0]; q.w = 0; q.h = 0; q.shown = false; q.txt = ''; return q; });
const KITL = (function () { const el = document.createElement('div'); el.className = 'lbl grp'; el.textContent = 'Accessories and systems'; labelsEl.appendChild(el); return { el, w: 0, h: 0, shown: false, kit: true }; })();
const KITO = ['mounts', 'bleed', 'start', 'agb', 'fuel', 'oil', 'eec', 'acc', 'ign', 'fire', 'sens'].map(id => byId[id]);
labelsEl.addEventListener('click', e => { const b = e.target.closest('button.lbl'); if (b) select(byId[b.dataset.id]); });
function stationValues() {
  const n1 = E.n1, n2 = E.n2, P = clamp((n1 - IDLE1) / 0.81, 0, 1), p0 = 1.013, T0 = 288.15;
  const x = n1 / 0.96, prF = 1 + 0.45 * x * x, prB = 1 + 1.9 * Math.pow(x, 1.8), prH = 1 + 13 * Math.pow(clamp((n2 - 0.2) / 0.77, 0, 1), 3);
  const p25 = p0 * prB, T25 = T0 * Math.pow(prB, 0.317), p3 = p25 * prH, T3 = T25 * Math.pow(prH, 0.317);
  const p4 = p3 * 0.95, T4 = E.lit ? Math.max(T3, 1050 + 850 * Math.pow(P, 0.8)) : T3, T48 = Math.max(T0, E.itt + 273.15), p48 = p0 + (p4 - p0) * 0.2;
  const p5 = p0 * (1 + (E.lit ? 0.45 * P : 0)), T5 = Math.max(T0, T48 * Math.pow(p5 / Math.max(p48, p5), 0.22));
  return [[p0, T0], [p0 * prF, T0 * Math.pow(prF, 0.32)], [p25, T25], [p3, T3], [p4, T4], [p48, T48], [p5, T5]];
}
function measure() { LBL.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); KITL.w = KITL.el.offsetWidth; KITL.h = KITL.el.offsetHeight; STN.forEach(q => { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); dirty = true; });
const PRIO = ['fan', 'fdgs', 'hpc', 'comb', 'hpt', 'lpt', 'lpc', 'inlet', 'reverser', 'nozzle', 'fancowl', 'pylon', 'fegv', 'cic', 'tic', 'tec', 'n1', 'n2', 'fic', 'corecowl', 'fancase', 'spinner', 'fanshaft', 'brg'];
const LIFT = { fan: 40, fdgs: 58, hpc: 46, comb: 28, hpt: 66, lpt: 40, lpc: 34, inlet: 30, reverser: 30, nozzle: 30, n2: 24, n1: 24, fancowl: 34, fegv: 30, fic: 44, cic: 54, tic: 34, tec: 46, corecowl: 30, fancase: 28, spinner: 26, fanshaft: 22, brg: 24 };
LBL.forEach(l => { const i = PRIO.indexOf(l.c.id); l.prio = i < 0 ? 99 : i; l.lift = LIFT[l.c.id] || 30; });
let ovK = 1, stnT = 0, barBox = null, hintBox = null, btnBox = null, visDirty = true, visT = -1e9, visGap = 240, lblAnim = false, ovT = 0, hovL = null;
function updateOverlay(now) {
  const W = stage.clientWidth, H = stage.clientHeight;
  octx.setTransform(ovK, 0, 0, ovK, 0, 0); octx.clearRect(0, 0, W, H);
  const items = [], liftK = clamp(H / 640, 0.55, 1);
  /* Abbildungsmassstab: Triebwerkslänge in Bildpunkten. Weit weg nur die Hauptteile beschriften, nah dran alle */
  _v.set(0, 0, 0).project(camera); const ax0 = _v.x * W / 2, ay0 = _v.y * H / 2; _v.set(3.2, 0, 0).project(camera);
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
/* ---------- Tasten: «Hide menu» (M) und «Full screen» (F) macht der gemeinsame Rahmen, Esc hebt die Auswahl auf ---------- */
window.addEventListener('keydown', e => { if (e.key === 'Escape' && S.sel) select(null); });
controls.addEventListener('change', () => { dirty = true; });

/* ---------- Grösse und Schleife ---------- */
let pr = DPR, slowN = 0, first = true, lastW = 0, lastH = 0, lastBar = null, fitDur = 0.6;
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  /* Ändert sich die Bühne (Menü aus, Fenster, Gerät gedreht) und war die Turbine als Ganzes im Bild, wird sie neu eingepasst.
     Wer an ein Bauteil herangefahren oder weit weggezoomt hat, behält seine Kamera */
  let f0 = null, dir = null, cur = 0, re = false;
  if (lastW && (w !== lastW || h !== lastH)) {
    /* ist die Kamera noch unterwegs zu einer eingepassten Ansicht, gilt ihr Ziel für die alte Bühne: neu zielen */
    if (camAnim) { if (camAnim.fit) { dir = camAnim.fit; re = true; } }
    else { const d = _v.copy(camera.position).sub(controls.target); cur = d.length(); dir = [d.x, d.y, d.z]; f0 = fitPose(dir, lastW, lastH, lastBar, fitOf()); }
  }
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  ovK = Math.min(window.devicePixelRatio || 1, 2); ov.width = Math.round(w * ovK); ov.height = Math.round(h * ovK); U_PX.value = pr; dirty = true;
  const sb = stage.getBoundingClientRect(), bb = $('camSeg').getBoundingClientRect();
  barBox = (bb.width && bb.top < sb.bottom && bb.bottom > sb.top && bb.left < sb.right) ? { x: bb.left - sb.left, y: bb.top - sb.top, w: bb.width, h: bb.height } : null;
  const hb = $('hint').getBoundingClientRect(); hintBox = hb.width && !$('hint').classList.contains('gone') ? { x: hb.left - sb.left, y: hb.top - sb.top, w: hb.width, h: hb.height } : null;
  const vb = $('phud').getBoundingClientRect(); btnBox = vb.width ? { x: vb.left - sb.left, y: vb.top - sb.top, w: vb.width, h: vb.height } : null;
  lastW = w; lastH = h; lastBar = barBox;
  if (re || (f0 && cur >= f0.D * 0.85 && cur <= f0.D * 1.25)) { const f1 = fitPose(dir, 0, 0, undefined, fitOf()); if (f1) { flyTo(f1.pos, f1.tgt, re ? 0.5 : fitDur); if (camAnim) camAnim.fit = dir; } }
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
  comps.forEach(c => { if (c.spool) c.rot.rotation.x = rotOf(c.spool); });
  SPIN.forEach(o => { o.g.rotation.x = rotOf(o.spool); });
  /* die Sternräder stehen im festen Träger und drehen nur um ihre eigene Achse, gegen das Sonnenrad */
  for (let i = 0; i < GEAR.stars.length; i++) { const g = GEAR.stars[i]; g.rotation.x = g.userData.ph - GEAR.zs / GEAR.zp * E.ang1; }
  emissive(byId.comb); emissive(byId.hpt); if (S.sel) emissive(S.sel);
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
/* Richtwerte für Startschub, Standardtag auf Meereshöhe, am Boden: [Lage s in m, Druck in bar, Temperatur in °C, Geschwindigkeit in m/s].
   Lehrwerte, gerundet und plausibel aus Druckverhältnissen gerechnet; keine Herstellerdaten (das Gesamtdruckverhältnis des PW1900G ist nicht veröffentlicht). */
const PG = { s0: -1.4, f0: -0.05, ex: 3.12, r0b: 0.70 };   // Start der Reise, Fan-Eintritt, Austritt Kerndüse, Radius der Nebenstrom-Reise vor dem Einlauf
const JOURNEY = {
  core: {
    name: 'Core flow', sc: { p: 34, T: 1600, v: 450, V: 3 },
    K: [[-1.4, 1.01, 15, 10], [-0.90, 0.96, 12, 140], [-0.05, 0.92, 10, 170], [0.33, 1.35, 42, 160], [0.515, 1.33, 42, 150], [0.745, 3.4, 150, 150], [1.085, 3.35, 150, 135],
      [1.588, 32, 600, 120], [1.64, 31.5, 605, 45], [1.875, 30.5, 1550, 150], [2.03, 9.5, 1010, 210], [2.25, 8.8, 965, 200], [2.53, 1.5, 545, 250],
      [2.765, 1.45, 540, 240], [3.12, 1.01, 485, 400], [3.8, 1.01, 475, 380]],
    zones: [[-0.90, -0.05, 'Intake'], [-0.05, 0.33, 'Fan'], [0.33, 0.745, 'LPC'], [0.745, 1.085, 'CIC'], [1.085, 1.588, 'HPC'], [1.588, 1.875, 'CC'], [1.875, 2.03, 'HPT'], [2.03, 2.53, 'LPT'], [2.53, 3.12, 'Noz.']],
    st: [
      [-1.4, -0.90, '0', 'In front of the engine', 'The parcel starts as still air in front of the engine. At take-off thrust the fan draws in a few hundred kilograms of air every second. As the air is sucked towards the intake it speeds up, and its pressure and temperature fall a little: what the air gains in speed, it loses in pressure (Bernoulli).'],
      [-0.90, -0.05, '1–2', 'Intake', 'The intake guides the air evenly and without swirl to the fan. In flight it works as a diffuser: the duct widens, the air slows down and its pressure rises before the fan (ram rise). On the ground at take-off it is the other way round: the fan sucks the air in, so at the fan face the pressure is slightly below ambient.'],
      [-0.05, 0.33, '2', 'Fan', 'The fan blades do work on the air: pressure and temperature rise. Near the hub, where the parcel flows, the blades move slowly and add less pressure than at the tip. Behind the fan the flow splits at the flow splitter: about 12 parts go outside into the bypass duct, 1 part goes inside into the core (bypass ratio 12 : 1). Our parcel takes the inner path.'],
      [0.33, 0.745, '2–2.5', 'Gearbox housing and low-pressure compressor', 'The parcel passes the struts of the fan intermediate case, which hold the gearbox in the middle, and enters the three-stage low-pressure compressor. It turns with the fast low-pressure shaft, not with the slow fan, so three stages are enough to raise the pressure more than two and a half times.'],
      [0.745, 1.085, '2.5', 'Intermediate case and 2.5 bleed', 'The gooseneck duct of the compressor intermediate case leads the air inwards to the smaller high-pressure compressor. At low power the annular 2.5 bleed valve opens here and lets part of the air escape into the bypass duct, so that the low-pressure compressor does not surge. At take-off it is closed.'],
      [1.085, 1.588, '2.5–3', 'High-pressure compressor', 'Eight stages on the N2 shaft squeeze the air about ten times more. Compression alone heats it to about 600 °C. The blades get shorter from stage to stage because the denser air needs less flow area. The parcel now has the highest pressure in the engine, and the same mass of air takes up only about a tenth of its original volume.'],
      [1.588, 1.875, '3–4', 'Diffuser and combustor', 'A diffuser first widens the duct: the air slows down so that the flame is not blown out. In the TALON X combustor the fuel burns rich at the front, is quickly mixed with air and burns out lean, which keeps nitrogen oxides low. The pressure drops only a few per cent, but the temperature jumps to about 1,550 °C and the volume more than doubles.'],
      [1.875, 2.03, '4–4.5', 'High-pressure turbine', 'Nozzle guide vanes accelerate the hot gas and turn it onto the turbine blades. Two stages take energy out of the gas to drive the high-pressure compressor through the N2 shaft, so pressure and temperature fall steeply. This is the hottest place where metal parts turn; vanes and blades are cooled from the inside with compressor air.'],
      [2.03, 2.53, '4.5–5', 'Intermediate case and low-pressure turbine', 'The turbine intermediate case leads the gas outwards; temperature probes behind the high-pressure turbine measure the ITT that the crew sees. Then three fast stages take most of the remaining energy out of the gas to drive the low-pressure compressor and, through the gearbox, the fan.'],
      [2.53, 3.12, '5', 'Exhaust case and nozzle', 'The struts of the turbine exhaust case straighten the flow. The core nozzle turns the remaining pressure into speed: the gas leaves at roughly 400 m/s and ambient pressure, still hot at about 480 °C.'],
      [3.12, 3.8, '', 'Core jet', 'The parcel leaves the engine much faster than it came in. This change of momentum is thrust: mass flow × (jet speed − intake speed). On a geared turbofan the core jet gives only a small part of the thrust; most of it comes from the bypass.']
    ]
  },
  byp: {
    name: 'Bypass flow', sc: { p: 1.6, T: 60, v: 350, V: 1.5 },
    K: [[-1.4, 1.01, 15, 10], [-0.90, 0.96, 12, 140], [-0.05, 0.92, 10, 170], [0.33, 1.4, 45, 175], [0.75, 1.39, 45, 150], [1.9, 1.37, 44, 150], [2.08, 1.01, 15, 270], [2.9, 1.01, 15, 260]],
    zones: [[-0.90, -0.05, 'Intake'], [-0.05, 0.33, 'Fan'], [0.33, 0.75, 'FEGV'], [0.75, 1.9, 'Duct'], [1.9, 2.08, 'Nozzle']],
    st: [
      [-1.4, -0.05, '0–2', 'Intake', 'Like every parcel, this one is drawn through the intake towards the fan. It speeds up on the way, and its pressure and temperature fall a little.'],
      [-0.05, 0.33, '2–14', 'Fan', 'The fan blades raise the pressure of the outer air to about 1.4 times ambient, and the temperature rises by about 30 °C. Because the gearbox lets the fan turn slowly, its pressure ratio is low and its blade tips are quiet. This parcel passes outside the flow splitter into the bypass duct.'],
      [0.33, 0.75, '14', 'Fan exit guide vanes', 'The fan leaves the air spinning. The fan exit guide vanes remove this swirl and turn the flow straight back, so that its energy goes into thrust. At the same time they carry the fan case.'],
      [0.75, 1.9, '14–18', 'Bypass duct', 'The cold air flows between the core cowl and the translating sleeves of the reverser. Pressure and temperature hardly change. For landing, blocker doors close this duct and the cascades send the air forwards.'],
      [1.9, 2.08, '18', 'Fan nozzle', 'The duct narrows to the fan nozzle. The pressure falls to ambient and the air accelerates to about 270 m/s. Because it expands, it also cools down again, almost to the outside temperature.'],
      [2.08, 2.9, '', 'Cold jet', 'The bypass jet is slower than the core jet, but it carries about 12 times more air. Accelerating a large mass a little is more efficient than accelerating a small mass a lot: this is why the bypass flow gives most of the thrust and why a large, slow fan saves fuel and noise.']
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
    const ri = FLOW.bIn(s), ro = FLOW.bOut(s); return s < -0.6 ? PG.r0b : (ri + ro) / 2;
  }
  /* Lage im Bild: auf der Schnittfläche oben (z = 0), die bei einem Längsschnitt von 180° zur Kamera zeigt */
  function pos(s, out) { let r = radius(s); if (mode === 'byp' && s < PG.f0) r = lerp(PG.r0b, (FLOW.bIn(PG.f0) + FLOW.bOut(PG.f0)) / 2, sstep(PG.s0, PG.f0, s)); if (mode === 'core' && s < PG.f0) r = lerp(0.2, (FLOW.cIn(PG.f0) + FLOW.cOut(PG.f0)) / 2, sstep(PG.s0, PG.f0, s)); return out.set(s, r, 0.01); }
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
    if (follow) { const g = camGoal(new T.Vector3()); flyTo(g.clone().addScaledVector(FDIR, PHONE.matches ? 3.6 : 2.9), g, dur); }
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
      s += dt * Math.max(0.07, v * 0.0024);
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
    const r = 0.042 * Math.cbrt(v.V);
    ball.position.copy(P); ball.scale.setScalar(r); rim.position.copy(P); rim.scale.setScalar(r);
    tcol(v.T, col); mBall.color.copy(col); rim.material.color.copy(col).lerp(new T.Color(0xffffff), 0.6);
    halo.position.copy(P); halo.scale.setScalar(Math.max(r * 6.5, 0.16)); mHalo.color.copy(col);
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
  if (m === 'off') { E.master = false; E.lit = E.fuel = E.ign = E.sav = E.starting = false; E.tFuel = 0; E.n1 = E.n2 = 0; E.itt = 15; E.ff = 0; E.heat = 0; E.lever = 0; }
  else {
    if (!E.lit || E.starting) { E.master = true; E.lit = true; E.fuel = true; E.starting = false; E.sav = E.ign = false; E.n2 = IDLE2; E.n1 = IDLE1; E.itt = 470; E.ff = 180; E.heat = 0.3; }
    E.master = true; E.lever = m === 'toga' ? TOGA : 0;
    for (let i = 0; i < 300; i++) stepEngine(0.05);
  }
  $('lever').value = Math.round(E.lever * 100); syncEngineUI(); dirty = true;
}
function startEngine() { engineTo('off'); stepEngine(0.05); E.master = true; dirty = true; }
let liveT = 0;
function liveTick(now) {
  const el = document.getElementById('live'); if (!el || now - liveT < 150) return; liveT = now;
  const on = [E.sav && 'starter valve open', E.ign && 'ignition', E.fuel && 'fuel'].filter(Boolean);
  el.innerHTML = '<b>' + esc($('phase').textContent) + '</b> · N2 ' + fmt(E.n2 * 100, 1) + ' % · N1 ' + fmt(E.n1 * 100, 1) + ' % · ITT ' + fmt(E.itt, 0) + ' °C · FF ' + fmt(Math.round(E.ff / 10) * 10, 0) + ' kg/h' + (on.length ? '<br>' + on.join(', ') : '');
}

/* ---------- Lektionen ---------- */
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
  { t: 'How a geared turbofan works', sub: 'Suck, squeeze, bang, blow, with a gearbox', preset: 'cut', dir: 'home', eng: 'idle',
    body: '<p>A jet engine is a gas turbine. It works in four steps like a piston engine, but all of them happen at the same time in different places along the engine (Brayton cycle):</p><ul>' +
      '<li><b>Intake</b> (suck): air flows in through the intake.</li><li><b>Compression</b> (squeeze): fan, low-pressure and high-pressure compressor raise the pressure.</li>' +
      '<li><b>Combustion</b> (bang): fuel burns continuously at almost constant pressure.</li><li><b>Expansion and exhaust</b> (blow): the turbines take energy out of the gas to drive the compressors and the fan; the nozzles turn the rest into speed.</li></ul>' +
      '<p>The PW1900G of the Embraer E190-E2 and E195-E2 is a <b>geared turbofan</b>: a two-spool, high-bypass engine with a <b>reduction gearbox</b> between the low-pressure shaft and the fan. The fan turns about three times slower than the shaft that drives it. That allows a large, slow, quiet fan and a fast, compact low-pressure turbine. About 12 kg of air pass the core for every kilogram that goes through it (bypass ratio 12 : 1).</p>' +
      TIP('Thrust = mass flow × change of velocity. A high bypass ratio gives a large mass flow with a moderate jet speed: better propulsive efficiency, lower fuel burn and less noise. The gearbox lets the fan and the low-pressure turbine each turn at their best speed.') },
  { t: 'Journey of an air parcel: core', sub: 'Pressure, temperature, speed and volume step by step', parcel: 'core', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('core') },
  { t: 'Journey of an air parcel: bypass', sub: 'The cold stream that makes most of the thrust', parcel: 'byp', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('byp') },
  { t: 'Fan and gearbox', sub: 'Why the fan turns slowly', preset: 'gear', eng: 'idle', sel: 'fdgs',
    body: '<p>A large fan must turn slowly, otherwise its blade tips go far beyond the speed of sound, which costs efficiency and makes noise. A low-pressure turbine, on the other hand, works best when it turns fast. On a conventional turbofan both sit on the same shaft and the speed is a compromise. The geared turbofan separates them with a gearbox.</p><ul>' +
      '<li><b>Star gearbox</b>: the sun gear sits on the low-pressure shaft, five star gears turn on journal bearings in a fixed carrier, and the ring gear drives the fan shaft.</li>' +
      '<li><b>Ratio 3.0625 : 1</b> (EASA type certificate): at the maximum N1 of 10,600 rpm the fan turns at 3,461 rpm.</li>' +
      '<li>Because the carrier stands still, the fan turns <b>opposite</b> to the low-pressure shaft. Watch it in the Run tab: the rpm row shows fan, N1 and N2.</li>' +
      '<li>The gearbox must be lubricated and cooled well; an auxiliary oil pump keeps the gears lubricated when the fan windmills in flight.</li></ul>' +
      TIP('In a geared turbofan the fan is driven by the low-pressure turbine through a reduction gearbox. The fan speed is lower than N1, while the low-pressure compressor still turns at N1.'),
    acts: [['Gearbox', preset('gear')], ['Whole engine', preset('cut')]] },
  { t: 'Low-pressure spool: fast and short', sub: 'Three compressor stages, three turbine stages', preset: 'n1', eng: 'idle', sel: 'lpt',
    body: '<p>The low-pressure spool consists of the low-pressure turbine, the long N1 shaft, the low-pressure compressor and the sun gear of the gearbox. Here it is shown with the fan, which it drives through the gearbox.</p><ul>' +
      '<li>The <b>low-pressure compressor</b> turns at N1, not at fan speed. With the higher blade speed three stages are enough.</li>' +
      '<li>The <b>low-pressure turbine</b> turns up to 10,600 rpm. A fast turbine extracts more work per stage, so three stages do the job of up to seven on an engine without a gearbox.</li>' +
      '<li>Fewer stages mean a shorter, lighter engine with fewer parts to maintain.</li></ul>' +
      TIP('N1 is the speed of the low-pressure spool. On a geared turbofan the fan speed is N1 divided by the gear ratio.'),
    acts: [['Low-pressure spool', preset('n1')], ['Whole engine', preset('cut')]] },
  { t: 'High-pressure compressor and bleed', sub: 'Variable vanes, 2.5 bleed and surge', preset: 'core', eng: 'idle', sel: 'hpc',
    body: '<p>An axial compressor works in stages. Each stage has a row of rotating blades (rotor) that adds energy and a row of fixed vanes (stator) that slows the air and turns the gained speed into pressure. The flow path narrows towards the rear because the air becomes denser.</p>' +
      '<p>The PW1900G has eight high-pressure stages on the N2 shaft. A compressor works well only close to its design speed. At low speed the front stages would stall: the flow breaks away from the blades, which can end in a <b>surge</b>, a flow reversal with bangs and flames. The engine prevents this with:</p><ul>' +
      '<li><b>Variable stator vanes</b>: the inlet guide vanes and the first three stator rows turn with speed. Press «Idle» and «Take-off» and watch them move.</li>' +
      '<li><b>2.5 bleed valve</b>: between the low- and high-pressure compressor an annular valve opens at low power and dumps air into the bypass duct.</li></ul>' +
      TIP('In an axial compressor the pressure rises in rotor and stator, while the axial speed stays roughly constant. Bleed valves and variable stator vanes protect the compressor against stall and surge at low speed and during acceleration.'),
    acts: [['Idle', () => engineTo('idle')], ['Take-off', () => { E.lever = TOGA; $('lever').value = Math.round(TOGA * 100); }]] },
  { t: 'Combustion chamber', sub: 'Rich burn, quick quench, lean burn', preset: 'core', eng: 'toga', sel: 'comb', focus: 'comb',
    body: '<p>The annular combustor sits between the high-pressure compressor and the high-pressure turbine. A diffuser first slows the air so that the flame stays stable. Fuel nozzles spray fuel into the swirlers of the dome; two igniter plugs light the mixture during start, after that the flame burns on its own.</p><ul>' +
      '<li>The TALON X combustor burns <b>rich</b> at the front, mixes in air very <b>quickly</b> through holes in the liner and burns out <b>lean</b>. The gas spends little time at the temperatures where nitrogen oxides form.</li>' +
      '<li>Air that does not take part in the combustion cools the liner walls and is mixed in downstream to bring the gas down to a temperature the turbine can stand.</li>' +
      '<li>The pressure falls only slightly, but temperature and volume rise strongly.</li></ul>' +
      TIP('The highest temperature is in the combustor and at the turbine inlet. Turbine inlet temperature limits the thrust; the temperature shown in the cockpit is measured further back because the gas at the turbine inlet is too hot to measure reliably.') },
  { t: 'Turbines and ITT', sub: 'HPT drives N2, LPT drives N1 and the fan', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>A turbine is a compressor in reverse. Nozzle guide vanes accelerate the gas and turn it onto the turbine blades, which take energy out of it. Pressure and temperature fall from stage to stage. The labels show typical values at the stations.</p><ul>' +
      '<li><b>High-pressure turbine</b>: 2 stages, drives the high-pressure compressor through the N2 shaft. Vanes and blades are cooled from inside with compressor air.</li>' +
      '<li><b>Low-pressure turbine</b>: 3 fast stages, drive the low-pressure compressor and, through the gearbox, the fan.</li>' +
      '<li><b>Active clearance control</b> blows bypass air onto the turbine cases so that the tip gaps stay small in cruise.</li>' +
      '<li><b>ITT</b> is the temperature limit the crew watches: at most 1,054 °C at take-off and 1,017 °C maximum continuous (EASA type certificate).</li></ul>' +
      TIP('Across the nozzle guide vanes the gas speeds up; across the turbine, pressure and temperature drop. ITT or EGT rises with thrust, with outside air temperature and as the engine wears.') },
  { t: 'Three speeds: fan, N1 and N2', sub: 'Shafts, bearings and directions of rotation', preset: 'n2', eng: 'idle', sel: 'n2',
    body: '<p>The engine has two spools on concentric shafts, and the gearbox adds a third speed for the fan.</p><ul>' +
      '<li><b>N2, high-pressure spool</b>: high-pressure compressor and turbine, up to 24,470 rpm. The starter turns N2, and N2 drives the accessory gearbox.</li>' +
      '<li><b>N1, low-pressure spool</b>: low-pressure compressor and turbine, up to 10,600 rpm. The long N1 shaft runs inside the hollow N2 shaft, in the opposite direction.</li>' +
      '<li><b>Fan</b>: N1 divided by 3.0625, up to 3,461 rpm, opposite to N1.</li>' +
      '<li>Seven bearings carry the three rotors. Ball and tapered roller bearings take the axial thrust, roller bearings allow for thermal growth.</li></ul>' +
      TIP('Several spools let each part turn at its best speed. Starting is easier because the starter only has to turn the N2 spool.'),
    acts: [['N1 spool', preset('n1')], ['N2 spool', preset('n2')], ['Whole engine', preset('cut')]] },
  { t: 'Engine start', sub: 'The automatic start sequence', preset: 'cut', dir: 'home', eng: 'off',
    w: '<p>The FADEC runs the start automatically. The thresholds in the model are approximated:</p><ul>' +
      '<li>The <b>starter air valve</b> opens. Air from the APU drives the air starter, which turns the N2 spool through the accessory gearbox and the tower shaft.</li>' +
      '<li>At about 13 % N2 the igniters switch on; at about 17 % N2 fuel is added.</li>' +
      '<li><b>Light-up</b>: the ITT rises quickly. An ITT that rises too high is a <i>hot start</i>; no rise is a <i>no light-up</i>. The start limit is 1,054 °C.</li>' +
      '<li>The engine accelerates with the help of the starter. At about 47 % N2 the igniters switch off, at about 50 % N2 the starter valve closes.</li>' +
      '<li>The engine settles at ground idle: N2 about 55 %, N1 about 15 %. The fan turns at about a third of N1.</li></ul>',
    body: '<p>Press «Start the engine» and watch the values.</p><p class="ar-exam" id="live" style="font-variant-numeric:tabular-nums">–</p>' +
      TIP('On the ground the FADEC watches the automatic start and aborts it for a hot start, a hung start or no light-up. The starter turns only N2; N1 and the fan start to turn once air flows through the engine.'),
    acts: [['Start the engine', startEngine], ['Shut down', () => { E.master = false; E.lever = 0; $('lever').value = 0; }]] },
  { t: 'Thrust reverser', sub: 'Cascade type, cold stream only', preset: 'full', dir: 'home', eng: 'idle',
    body: '<p>For landing the reverser turns the bypass air forwards. The translating sleeve moves aft and uncovers the cascades, while blocker doors close the bypass duct. The air leaves through the cascades, outwards and forwards.</p><ul>' +
      '<li>Only the cold bypass flow is reversed; the hot core jet still points aft.</li>' +
      '<li>Reverse is selected at idle on the ground; then reverse thrust is increased with the thrust lever.</li>' +
      '<li>Reverse thrust works best at high speed and is reduced to idle at low speed so that the engine does not ingest its own exhaust and debris.</li>' +
      '<li>On the PW1900G the reverser is part of the nacelle and is certified with the aircraft, not with the engine.</li></ul>' +
      TIP('The reverser is moved by actuators and held by several independent locks so that it cannot deploy in flight.'),
    acts: [['Deploy reverser', () => { if (!E.revCmd) $('revBtn').click(); }], ['Maximum reverse', () => { if (!E.revCmd) $('revBtn').click(); E.lever = 1; $('lever').value = 100; }], ['Stow', () => { if (E.revCmd) $('revBtn').click(); }]] },
  { t: 'Stations and exam summary', sub: 'Where pressure, temperature and speed are highest', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>Engineers number the positions along the engine: these are the <b>stations</b>. The labels in the model show typical pressure and temperature at each station while the engine runs.</p><ul>' +
      '<li>Highest pressure: high-pressure compressor exit, combustor inlet (station 3).</li><li>Highest temperature: combustor and high-pressure turbine inlet (station 4).</li>' +
      '<li>Highest speed: exhaust nozzle (core jet).</li><li>Pressure loss in the combustor: small, a few per cent.</li>' +
      '<li>ITT: main temperature limit in the cockpit.</li><li>Geared turbofan: the fan turns slower than N1, the low-pressure compressor at N1.</li></ul>' +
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
    el: '#lessons', items: LES_ITEMS, key: 'pw1900g', open: lesson,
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
if (!REDUCED) { E.master = true; E.lit = true; E.fuel = true; E.n2 = IDLE2; E.n1 = IDLE1; E.itt = 470; E.ff = 180; E.heat = 0.3; }
else { S.flow = false; }
lesson(0);
syncUI(); syncEngineUI();
requestAnimationFrame(frame);
window.__eng = { GEAR, FLOW, PIPES, S, E, lesson, PARCEL, comps, byId, camera, controls, STN, bare: on => Rahmen.setMenu(!on), isBare: () => document.body.classList.contains('ar-bare'), lblCheck: () => LBL.filter(l => l.shown && !l.c.ghost).map(l => l.c.id + ':' + (VISB.at(l.c) ? 1 : 0)).join(' '), settled: () => !visDirty && !VISB.busy() && !camAnim && !lblAnim && !dirty && S.exTo == null, probe: (s, r, h) => VISB.probe(P3(s, r, h || 0)), skip() { stepCam(9); if (S.exTo != null) { S.explode = S.exTo; S.exTo = null; applyExplode(); syncUI(); } dirty = true; }, warp(t) { for (let i = 0; i < t / 0.05; i++) stepEngine(0.05); dirty = true; }, runPreset: id => runPreset(PRESETS.filter(p => p.id === id)[0], 0), select: id => select(id ? byId[id] : null), setWedge, setAx, goView: n => goView(n, 0, fitOf()), cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; }, set(k, v) { S[k] = v; applyCut(); applyExplode(); applyVis(); }, info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return { comps: comps.length, tris: Math.round(tris), calls, pr }; } };
})();
