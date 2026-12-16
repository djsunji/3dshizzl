/* GE Aerospace GE9X geometry, taken from the cutaway model of the page ge9x/ (ge9x/src/js: 00-core from the maths helpers on, 10-model to 40-systems), as a kit for the Boeing 777-9 model.
   Axis s in m: s = 0 at the fan hub, inlet lip at s = -1.42 (X.lip), exhaust plug tip at 7.29. Rebuild with the same cut when ge9x/src/js changes. */
window.buildGE9X = function (DPR) {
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
return { root, comps, byId, SPIN, setReverser, getFlame: () => flameMat, X, fNaO, fByI };
};
