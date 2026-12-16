/* Pratt & Whitney JT8D geometry, taken from the cutaway model of the page jt8d/ (jt8d/src/js: 00-core from the maths helpers on, 10-model to 40-systems), as a kit for the Boeing 737-200 model.
   Axis s in m: s = 0 at the front flange of the inlet case, inlet lip at s = -1.02, nozzle at 5.0. Clock positions seen from behind (left engine). Rebuild with the same cut when jt8d/src/js changes. */
window.buildJT8D = function (DPR) {
"use strict";
const T = window.THREE;
const TAU = Math.PI * 2, PI = Math.PI;
const H2R = PI / 6;
const root = new T.Group();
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
return { root, comps, byId, SPIN, setReverser, getFlame: () => flameMat, S_LIP, naR, naOff, fNaO };
};
