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
