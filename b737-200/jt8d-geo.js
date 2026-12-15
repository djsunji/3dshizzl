/* Pratt & Whitney JT8D Geometrie, übernommen aus dem Schnittmodell "JT8D Triebwerk 3D" (Quellen 00-core ab den Mathe-Helfern, 10-model bis 40-systems), als Bausatz für das Modell der Boeing 737-200.
   Achse s in m: s = 0 am vorderen Flansch des Eintrittsgehäuses, Einlauflippe bei s = -1,02, Düse bei 5,0. Uhrpositionen von hinten gesehen (linkes Triebwerk). */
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
  id: 'dome', name: 'Nasenhaube', ata: '72-20', color: 0xd4d6cf, anchor: [-0.21, 0.113, 0], lift: 34,
  text: 'Die Nasenhaube (Nose Dome) leitet die Luft um die Nabe des Eintrittsgehäuses. Anders als der Spinner eines heutigen Fans steht sie still, denn vor dem ersten Laufrad sitzt noch ein Kranz fester Leitschaufeln. In ihrer Spitze steckt die Pt2-Sonde. Sie misst den Gesamtdruck am Triebwerkseintritt, den Nenner der Schubanzeige EPR. Bei Vereisungsgefahr strömt warme Luft aus der 8. Verdichterstufe durch die Leitschaufeln in die Nabe und heizt die Haube von innen. Vereist die Sonde trotzdem, zeigt das EPR-Instrument zu viel Schub an.',
  facts: [['Englisch', 'Nose Dome'], ['Dreht sich', 'nein, fest am Eintrittsgehäuse'], ['In der Spitze', 'Pt2-Sonde für die EPR-Anzeige'], ['Enteisung', 'Luft der 8. Stufe, über die Vorleitschaufeln']],
  parts: ['Haube', 'Pt2-Sonde']
});
(function () {
  const out = sample(fHubF, -0.36, 0.0, 24), inn = [];
  for (let i = out.length - 1; i >= 3; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.005)]);
  inn.push([-0.35, 0]);
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50 }), c.ms(c.color, { metal: 0.3, rough: 0.5, cut: 0x8d9189 }));
})();

c = comp({
  id: 'inletcase', name: 'Eintrittsgehäuse mit Vorleitschaufeln', ata: '72-20', color: 0x8f9aa3, anchor: [0.066, 0.36, 0], lift: 44,
  text: 'Das Eintrittsgehäuse (Fan Inlet Case) richtet die Luft auf die erste Fan-Stufe aus und trägt in seiner Nabe das vordere Lager Nr. 1 und den vorderen Hilfsantrieb. 19 hohle Vorleitschaufeln verbinden die Nabe mit dem Aussenring. Bei Vereisungsgefahr werden sie von innen mit Luft der 8. Verdichterstufe beheizt, die Anschlüsse dafür liegen auf 10- und 2-Uhr-Position. Die Schaufel auf 6-Uhr-Position ist die Versorgungsschaufel: Durch sie laufen Drucköl, Rücköl und Entlüftung des Lagers, das Kabel des N1-Gebers und die Pt2-Leitung. Feste Vorleitschaufeln sind ein Kennzeichen dieser Triebwerksgeneration, heutige Fans kommen ohne sie aus.',
  facts: [['Englisch', 'Fan Inlet Case, Inlet Guide Vanes'], ['Vorleitschaufeln', '19, hohl und beheizt'], ['Anschlüsse der Enteisung', '10 und 2 Uhr'], ['Versorgungsschaufel', '6 Uhr, fünf Leitungen'], ['Trägt', 'Lager Nr. 1, vorderer Hilfsantrieb'], ['Fühler am Aussenring', 'Pt2 auf 5 Uhr, Tt2 auf 7 Uhr']],
  parts: ['Aussenring', '19 Vorleitschaufeln', 'Nabe', 'Vorderer Hilfsantrieb']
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
  id: 'fan', name: 'Fan (Stufen 1 und 2)', ata: '72-30', color: 0xb7c4cf, spool: 1, anchor: [0.211, 0.44, 0], lift: 62,
  text: 'Die beiden ersten Verdichterstufen sind grösser als alle folgenden und bilden den Fan. Sie verdichten die gesamte angesaugte Luft auf etwa das Doppelte. Dahinter teilt sich der Strom: Gut die Hälfte fliesst als kalter Nebenstrom aussen um das Kerntriebwerk, der Rest strömt in den Niederdruckverdichter. Mit einem Nebenstromverhältnis von rund 1 : 1 gehört das JT8D zur ersten Generation der Mantelstromtriebwerke. Zwischen den beiden Laufrädern sitzt ein fester Leitschaufelring.',
  facts: [['Stufen', '2 (Stufen 1 und 2 des vorderen Verdichters)'], ['Schaufeln Stufe 1', '27 (JT8D-7: 30)'], ['Schaufeln Stufe 2', '40 (JT8D-7: 42)'], ['Durchmesser', 'ca. 1,03 m (40,5 in)'], ['Druckverhältnis', 'ca. 2 : 1'], ['Luftdurchsatz', 'ca. 145 kg/s beim Start (JT8D-9)'], ['Welle', 'N1, 100 % ≈ 8 590 min⁻¹']],
  parts: ['Laufrad 1', 'Leitrad 1', 'Laufrad 2', 'Scheiben']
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
  id: 'fancase', name: 'Fan-Gehäuse', ata: '72-30', color: 0xaab3bb, anchor: [0.24, 0.522, 0], lift: 26,
  text: 'Das vordere und das hintere Fan-Gehäuse umschliessen die beiden Fan-Stufen. Sie sind so ausgelegt, dass sie eine abgerissene Fan-Schaufel zurückhalten (Containment). Innen tragen sie den Leitschaufelring zwischen den Laufrädern. Anders als bei heutigen Triebwerken formt nicht die Gondel den Nebenstromkanal: Dieses Gehäuse und die Kanalsegmente dahinter gehören zum Triebwerk und bilden seine Aussenhaut.',
  facts: [['Englisch', 'Fan Front Case, Fan Rear Case'], ['Aufgabe', 'Schaufelrückhalt'], ['Vorn', 'Flansch zum Eintrittsgehäuse']],
  parts: ['Vorderes Fan-Gehäuse', 'Hinteres Fan-Gehäuse']
});
c.add(revolve(casePts(fFanO, 0.135, 0.459, 0.009, [[0.141, 0.009, 0.012], [0.297, 0.009, 0.024], [0.453, 0.009, 0.012], [0.185, 0.006, 0.006], [0.232, 0.006, 0.006], [0.345, 0.006, 0.006], [0.398, 0.006, 0.006]], 14), {}), c.ms(c.color, { metal: 0.8, rough: 0.36 }));

c = comp({
  id: 'fanexit', name: 'Fan-Austrittsgehäuse mit Strömungsteiler', ata: '72-30', color: 0x9aa7b3, anchor: [0.497, 0.44, 0], lift: 84,
  text: 'Hinter der zweiten Fan-Stufe teilt die Lippe des Strömungsteilers die Luft auf: innen in den Niederdruckverdichter, aussen in den Nebenstromkanal. Die Austrittsleitschaufeln im Nebenstrom nehmen den Drall aus der Fan-Luft und richten sie axial aus. Das Gehäuse ist längs geteilt und lässt sich in zwei Hälften abnehmen.',
  facts: [['Englisch', 'Fan Exit Case'], ['Bauweise', 'zweiteilig, längs geteilt'], ['Nebenstromverhältnis', 'ca. 1,04 : 1 (JT8D-9)']],
  parts: ['Aussengehäuse', 'Austrittsleitschaufeln', 'Strömungsteiler']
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
  id: 'lpc', name: 'Niederdruckverdichter (Stufen 3 bis 6)', ata: '72-30', color: 0x5aa6d8, spool: 1, anchor: [0.635, 0.30, 0], lift: 96,
  text: 'Vier weitere Stufen auf der Welle des Fans verdichten den Kernstrom vor. Fan und Niederdruckverdichter bilden zusammen den sechsstufigen vorderen Verdichter (Front Compressor), den die drei Stufen der Niederdruckturbine antreiben. Zwölf lange Zuganker spannen die Scheiben und die Distanzringe dazwischen zusammen. Verstellbare Leitschaufeln hat das JT8D nicht. Damit der Verdichter beim Anlassen und bei niedriger Leistung nicht pumpt, lassen Abblaseventile am Hochdruckverdichter Luft in den Nebenstrom ab.',
  facts: [['Stufen', '4 (Stufen 3 bis 6)'], ['Schaufeln', '64, 62, 64 und 62'], ['Welle', 'N1'], ['Zuganker', '12, durch Scheiben und Distanzringe'], ['Druck am Austritt', 'rund 3,4-facher Eintrittsdruck beim Start']],
  parts: ['4 Laufräder', 'Leitschaufelringe', 'Scheiben mit Zugankern', 'Gehäuse']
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
  id: 'intcase', name: 'Zwischengehäuse', ata: '72-30', color: 0x9ca7b0, anchor: [0.825, 0.41, 0], lift: 70,
  text: 'Das Verdichter-Zwischengehäuse (Compressor Intermediate Case) ist das tragende Rückgrat der vorderen Triebwerkshälfte. Seine Streben reichen durch Nebenstrom und Kernstrom bis zur Nabe. Dort sitzen das Kugellager Nr. 2, das den Schub des Niederdruckläufers aufnimmt, und das Lager Nr. 3 des Hochdruckläufers. Aussen greift die vordere Triebwerksaufhängung an, unten hängt das Hilfsgerätegetriebe. Durch die untere Strebe läuft die Königswelle vom Hochdruckläufer zum Getriebe. Im Kernstrom trägt das Gehäuse das Leitrad der 6. Stufe.',
  facts: [['Englisch', 'Compressor Intermediate Case'], ['Trägt', 'Lager Nr. 2 und Nr. 3'], ['Aussen', 'vordere Aufhängung, Hilfsgerätegetriebe'], ['Königswelle', 'vom Hochdruckläufer nach unten zum Getriebe'], ['Im Kernstrom', 'Leitrad der 6. Stufe'], ['Einblick', 'Boroskop-Öffnungen für die Stufen 6 und 7']],
  parts: ['Aussenring', 'Streben im Nebenstrom', 'Streben im Kernstrom', 'Nabe mit Lagerträgern', 'Leitrad Stufe 6']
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
  id: 'hpc', name: 'Hochdruckverdichter (Stufen 7 bis 13)', ata: '72-30', color: 0x39bfb4, spool: 2, anchor: [1.10, 0.275, 0], lift: 132,
  text: 'Sieben Stufen auf der Hochdruckwelle bringen die Luft auf den Enddruck, beim Start rund das 16-Fache des Eintrittsdrucks. Der hintere Verdichter (Rear Compressor) wird von der einstufigen Hochdruckturbine angetrieben und dreht mit bis zu 12 250 Umdrehungen pro Minute. Die Schaufeln der 7. Stufe sind mit Bolzen gelenkig in der Scheibe befestigt, alle anderen stecken in Schwalbenschwanznuten. Aus der 8. und der 13. Stufe wird Zapfluft entnommen. Das Leitrad der letzten Stufe gehört bereits zum Diffusorgehäuse.',
  facts: [['Stufen', '7 (Stufen 7 bis 13)'], ['Schaufeln', '60, 58, 60, 64, 70, 80 und 74'], ['Gesamtdruckverhältnis', '15,9 : 1 (JT8D-9), 16,9 : 1 (JT8D-17)'], ['Luft am Austritt', 'ca. 440 °C beim Start (JT8D-17)'], ['Welle', 'N2, 100 % = 12 250 min⁻¹'], ['Verstellbare Leitschaufeln', 'keine'], ['Zapfluft', '8. und 13. Stufe']],
  parts: ['7 Laufräder', '6 Leitschaufelringe', 'Scheiben', 'Gehäuse mit Zapfluftkammer']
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
  id: 'diffuser', name: 'Diffusorgehäuse', ata: '72-40', color: 0xb5a68a, anchor: [1.47, 0.37, 0], lift: 150,
  text: 'Im Diffusorgehäuse weitet sich der Kanal hinter dem Verdichter. Die Luft wird langsamer, ihr Druck steigt noch einmal, und sie verteilt sich auf die neun Brennkammern. Zugleich ist das Gehäuse ein tragendes Bauteil: Neun hohle Streben verbinden Innen- und Aussenwand, in der Nabe sitzt das Lager Nr. 4 des Hochdruckläufers. Durch Öffnungen in den Streben gelangt Luft der 13. Stufe in eine Ringkammer aussen am Gehäuse, von dort geht sie als Zapfluft ab. In den Streben laufen auch die Ölleitungen des Lagers. An der Rückseite sind die neun Kraftstoffdüsen und die Brennkammern befestigt, vorn trägt das Gehäuse das Leitrad der 13. Stufe.',
  facts: [['Englisch', 'Diffuser Case'], ['Streben', '9, hohl, zwischen den Kraftstoffdüsen'], ['Trägt', 'Lager Nr. 4, Kraftstoffdüsen, Brennkammern'], ['Zapfluft 13. Stufe', 'durch die Streben in eine Ringkammer'], ['Luftdruck', 'ca. 17,6 bar beim Start (JT8D-17)'], ['Im Gehäuse', 'Leitrad der 13. Stufe']],
  parts: ['Aussenwand', 'Innenwand', '9 Streben', 'Ringkammer 13. Stufe', 'Träger Lager Nr. 4', 'Leitrad Stufe 13']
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
  id: 'comb', name: 'Brennkammern', ata: '72-40', color: 0xe39a45, anchor: [1.87, 0.362, 0], lift: 112,
  text: 'Neun einzelne Rohrbrennkammern stehen im Kreis um die Triebwerksachse. Diese Bauart heisst Can-annular und ist heute von der Ringbrennkammer abgelöst. Jede Kammer besteht aus einem gegossenen Dom mit Drallschaufeln und elf ineinandergesteckten Blechringen, zwischen denen Kühlluft als Film an der Wand entlangstreicht. In der Mitte des Doms sitzt die Kraftstoffdüse. Kurze Überströmrohre verbinden benachbarte Kammern: Gezündet wird nur in den Kammern 4 und 7, von dort springt die Flamme auf die übrigen über. Hinten führen Übergangsstücke das Gas vom runden Querschnitt auf den Ringkanal der Turbine. Das einteilige Aussengehäuse hält den vollen Verdichterdruck und ist zugleich die Innenwand des Nebenstromkanals.',
  facts: [['Bauart', '9 Rohrbrennkammern im Kreis (Can-annular)'], ['Aufbau', 'Dom mit Drallschaufeln, 11 Blechringe'], ['Kraftstoffdüsen', '9 Zweikreisdüsen, je eine im Dom'], ['Zündkerzen', '2, in den Kammern 4 und 7'], ['Gastemperatur am Austritt', 'im Mittel ca. 1 075 °C beim Start (JT8D-17)'], ['Aussengehäuse', 'einteilig, als Druckbehälter ausgelegt']],
  parts: ['Aussengehäuse', 'Innengehäuse', '9 Flammrohre', 'Überströmrohre', 'Übergangsstücke', 'Kraftstoffdüsen']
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
  id: 'hpt', name: 'Hochdruckturbine (Stufe 1)', ata: '72-50', color: 0xe8563f, spool: 2, anchor: [2.276, 0.30, 0], lift: 96,
  text: 'Die erste Turbinenstufe treibt über die Hochdruckwelle den hinteren Verdichter und das Hilfsgerätegetriebe an. Vor dem Laufrad sitzt der Leitschaufelkranz (Turbine Nozzle). Er beschleunigt das Gas, das mit über 1 000 °C aus den Übergangsstücken der Brennkammern kommt, und lenkt es in Drehrichtung auf die Laufschaufeln. Hier herrschen die höchsten Temperaturen und Fliehkräfte im ganzen Triebwerk. Die Abgastemperatur wird deshalb weiter hinten gemessen, wo die Fühler länger halten.',
  facts: [['Stufen', '1 (Turbinenstufe 1)'], ['Englisch', 'Rear Compressor Drive Turbine'], ['Welle', 'N2, bis 12 250 min⁻¹'], ['Treibt an', 'Verdichterstufen 7 bis 13 und das Hilfsgerätegetriebe']],
  parts: ['Leitschaufelkranz', 'Laufrad', 'Scheibe', 'Gehäuse']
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
  id: 'lpt', name: 'Niederdruckturbine (Stufen 2 bis 4)', ata: '72-50', color: 0xdc9c3a, spool: 1, anchor: [2.442, 0.345, 0], lift: 70,
  text: 'Die Turbinenstufen 2 bis 4 treiben über die lange Niederdruckwelle den vorderen Verdichter an, also den Fan und die vier Stufen des Niederdruckverdichters. Von Stufe zu Stufe entspannt sich das Gas und kühlt ab, die Schaufeln werden länger, der Kanal weitet sich. Weil der Fan klein ist und schnell drehen darf, genügen drei Stufen. Ein heutiges Triebwerk mit grossem, langsamem Fan braucht dafür sieben.',
  facts: [['Stufen', '3 (Turbinenstufen 2 bis 4)'], ['Englisch', 'Front Compressor Drive Turbine'], ['Welle', 'N1, bis 8 600 min⁻¹ (JT8D-9A)'], ['Treibt an', 'Fan und Niederdruckverdichter (Stufen 1 bis 6)'], ['Abgas dahinter', 'max. 590 °C beim Start (JT8D-9A)']],
  parts: ['3 Leitschaufelkränze', '3 Laufräder', 'Scheiben', 'Gehäuse']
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
  id: 'exhcase', name: 'Turbinenaustrittsgehäuse', ata: '72-50', color: 0x8f867a, anchor: [2.69, 0.385, 0], lift: 54,
  text: 'Das Turbinenaustrittsgehäuse (Turbine Exhaust Case) trägt in seiner Nabe das hintere Lager Nr. 6 der Niederdruckwelle mit seiner Rückförderpumpe. Streben verbinden die Nabe mit der Aussenwand und richten den Abgasstrom gerade. Hier wird gemessen, was die Besatzung zum Schubsetzen braucht: Sonden erfassen den Gesamtdruck Pt7 hinter der Turbine für die EPR-Anzeige, Thermoelemente die Abgastemperatur (EGT). Am hinteren Flansch endet das Triebwerk, dahinter beginnt das Schubrohr des Flugzeugs.',
  facts: [['Englisch', 'Turbine Exhaust Case'], ['Trägt', 'Lager Nr. 6 mit Rückförderpumpe'], ['Messstellen', 'Pt7-Sonden, EGT-Thermoelemente'], ['EGT-Grenze beim Start', '590 °C (JT8D-9A), 650 °C (JT8D-17)']],
  parts: ['Aussenwand', 'Streben', 'Nabe', 'Träger Lager Nr. 6']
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
  id: 'cone', name: 'Abgaskonus', ata: '78-10', color: 0x7e7872, anchor: [2.98, 0.10, 0], lift: 40,
  text: 'Der Konus hinter der Turbinennabe lässt den ringförmigen Abgasstrom gleichmässig zu einem vollen Strahl zusammenlaufen. Im Modell endet an seiner Spitze die Triebwerkslänge von 3,14 m. Rund um den Konus trifft das heisse Abgas auf die kalte Fan-Luft aus dem Nebenstromkanal. Beide Ströme mischen sich im Schubrohr und verlassen es durch eine gemeinsame Düse.',
  facts: [['Englisch', 'Exhaust Cone, Tail Cone'], ['Triebwerkslänge', '3,138 m (123,56 in) laut Kennblatt']],
  parts: ['Konus']
});
(function () {
  const o = sample(fPlug, 2.822, 3.138, 18), i = o.filter(p => p[1] > 0.012).map(p => [p[0] - 0.002, p[1] - 0.005]).reverse();
  c.add(revolve(o.concat(i), { seg: 64, crease: 50 }), c.ms(c.color, { metal: 0.7, rough: 0.5 }));
})();

/* ====================== NEBENSTROMKANAL ====================== */
c = comp({
  id: 'ductout', name: 'Nebenstromkanal aussen', ata: '72-70', color: 0xb9c2ca, anchor: [1.80, 0.515, 0], lift: 40,
  text: 'Beim JT8D läuft der Nebenstrom in einem Ringkanal um das ganze Kerntriebwerk bis zum hinteren Flansch. Die äusseren Kanalsegmente (Outer Fan Ducts) sind deshalb zugleich die sichtbare Aussenhaut des Triebwerks. An ihnen sind Leitungen, Kabel und Zapfluftrohre befestigt. Die kalte Fan-Luft umspült das Kerntriebwerk und dämpft den Lärm des heissen Kernstrahls. Der durchgehende Kanal hat einen Preis: Das JT8D lässt sich nicht wie spätere Triebwerke in Module zerlegen, und an das Kerntriebwerk kommt man nur durch Boroskop-Öffnungen oder nach dem Abnehmen der Kanalsegmente. Erst hinter der Turbine treffen kalter und heisser Strom zusammen.',
  facts: [['Englisch', 'Outer Fan Ducts'], ['Verlauf', 'vom Fan-Austritt bis zum hinteren Flansch'], ['Grösster Durchmesser', '1,08 m (42,5 in)'], ['Folge', 'kein Modulaufbau wie bei späteren Triebwerken']],
  parts: ['Kanal am Niederdruckverdichter', 'Kanal am Hochdruckverdichter', 'Kanal am Diffusor', 'Kanal an den Brennkammern', 'Kanal an der Turbine', 'Hinterer Flansch']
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
  id: 'ductin', name: 'Nebenstromkanal innen', ata: '72-70', color: 0x8fa0ad, anchor: [1.20, 0.365, 0], lift: 176,
  text: 'Die inneren Kanalsegmente (Inner Fan Ducts) bilden die Innenwand des Nebenstromkanals und verkleiden die Gehäuse von Verdichter und Turbine. Im Bereich der Brennkammern übernimmt deren Aussengehäuse selbst diese Aufgabe. Am inneren Kanal über dem Hochdruckverdichter sitzen die Abblaseventile, dazu Anschlüsse für Luft der 6. und der 8. Stufe. Hinter der Turbine endet die Wand. Dort treffen Kernstrom und Nebenstrom aufeinander.',
  facts: [['Englisch', 'Inner Fan Ducts'], ['Anschlüsse', '6. Stufe (Messdruck Ps3), 8. Stufe (Enteisung)'], ['Am Kanal', 'Abblaseventile'], ['Ende', 'hinterer Flansch, Beginn des Schubrohrs']],
  parts: ['Kanal am Niederdruckverdichter', 'Kanal am Hochdruckverdichter', 'Kanal an der Turbine']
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
  id: 'n1', name: 'Niederdruckwelle (N1)', ata: '72-30 / 72-50', color: 0x4c8fd9, spool: 1, ex: [0, 0, 0], anchor: [1.60, 0.0495, 0], lift: 20,
  text: 'Die lange, dünne Welle läuft mitten durch das Triebwerk und verbindet die drei Stufen der Niederdruckturbine mit dem vorderen Verdichter, also mit Fan und Niederdruckverdichter. Sie dreht innerhalb der hohlen Hochdruckwelle. Beide Läufer drehen von hinten gesehen im Uhrzeigersinn, mechanisch gekoppelt sind sie nicht. Den Schub des Läufers nimmt das Kugellager Nr. 2 im Zwischengehäuse auf. Vorn läuft er im Lager Nr. 1, hinten im Lager Nr. 6, dazwischen stützt das Zwischenwellenlager Nr. 4½ die Welle gegen die Hochdruckwelle ab.',
  facts: [['Verbindet', 'Niederdruckturbine mit Fan und Niederdruckverdichter'], ['Lager', 'Nr. 1, Nr. 2 (Kugel, Schub), Nr. 4½ (Rolle), Nr. 6'], ['100 % N1', 'ca. 8 590 min⁻¹'], ['Höchstdrehzahl', '8 600 min⁻¹ (JT8D-9A), 8 800 min⁻¹ (JT8D-15, -17)'], ['Drehsinn', 'im Uhrzeigersinn, von hinten gesehen']],
  parts: ['Vordere Verdichternabe', 'Hintere Verdichternabe', 'Turbinenwelle']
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
  id: 'n2', name: 'Hochdruckwelle (N2)', ata: '72-30 / 72-50', color: 0xe27b3b, spool: 2, ex: [0.9, 0, 0], anchor: [1.75, 0.08, 0], lift: 46,
  text: 'Die kurze, steife Hohlwelle verbindet die Hochdruckturbine mit dem hinteren Verdichter. Zusammen mit den Brennkammern bilden sie den Gasgenerator des Triebwerks. Vorn an der Verdichternabe sitzt das Kegelrad, das über die Königswelle das Hilfsgerätegetriebe antreibt. Beim Anlassen läuft der Kraftfluss umgekehrt: Der Starter dreht über Getriebe und Königswelle den Hochdruckläufer hoch. Gelagert ist der Läufer im Lager Nr. 3 im Zwischengehäuse, im Lager Nr. 4 im Diffusorgehäuse und im Lager Nr. 5 im Brennkammerbereich vor der Turbine.',
  facts: [['Verbindet', 'Hochdruckturbine mit den Verdichterstufen 7 bis 13'], ['Lager', 'Nr. 3, Nr. 4, Nr. 5'], ['100 % N2', '12 250 min⁻¹'], ['Drehsinn', 'im Uhrzeigersinn, von hinten gesehen']],
  parts: ['Vordere Verdichternabe', 'Hintere Verdichternabe', 'Turbinenwelle']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.820, 0.0848], [0.875, 0.0848], [0.912, 0.1195], [0.940, 0.1195], [0.940, 0.108], [0.916, 0.108], [0.880, 0.073], [0.820, 0.073]], { seg: 48 }), m);
c.add(revolve([[1.289, 0.1265], [1.311, 0.1265], [1.385, 0.0885], [1.425, 0.0885], [1.445, 0.080], [2.13, 0.080], [2.145, 0.0825], [2.185, 0.0825], [2.20, 0.080], [2.245, 0.080], [2.251, 0.088], [2.301, 0.088],
  [2.301, 0.0705], [1.44, 0.0705], [1.38, 0.078], [1.305, 0.115], [1.289, 0.115]], { seg: 48 }), m);

c = comp({
  id: 'brg', name: 'Hauptlager', ata: '72 / 79', color: 0xf3c44f, ex: [0, 0, 0], anchor: [0.800, 0.09, 0], lift: 34,
  text: 'Sieben Wälzlager tragen die beiden Läufer. Gezählt wird von vorn nach hinten: Nr. 1 bis Nr. 6, dazwischen das Lager Nr. 4½. Kugellager nehmen den Axialschub auf, Rollenlager lassen die Wärmedehnung der Wellen zu. Eine Besonderheit ist das Lager Nr. 4½. Es sitzt zwischen den beiden Wellen und stützt die Niederdruckwelle innerhalb der Hochdruckwelle ab, sein Innenring und sein Aussenring drehen also beide. Öl schmiert und kühlt die Lager, Dichtungen und Sperrluft halten es in den Lagerkammern.',
  facts: [['Nr. 1', 'Eintrittsgehäuse, Niederdruckläufer vorn'], ['Nr. 2', 'Zwischengehäuse, Kugellager, Schub des Niederdruckläufers'], ['Nr. 3', 'Zwischengehäuse, Hochdruckläufer vorn'], ['Nr. 4', 'Diffusorgehäuse, Hochdruckläufer'], ['Nr. 4½', 'Rollenlager zwischen den beiden Wellen'], ['Nr. 5', 'Brennkammerbereich, Hochdruckläufer hinten'], ['Nr. 6', 'Turbinenaustrittsgehäuse, Niederdruckläufer hinten'], ['Hinweis', 'Bauart der Lager Nr. 1, 3, 4, 5 und 6 im Modell angenommen']]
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
  id: 'inlet', name: 'Lufteinlauf', ata: '71-60', color: 0xcfd5da, anchor: [-0.55, naR(-0.55, 0), 0], lift: 34,
  text: 'Der Einlauf führt die Luft gleichmässig und verlustarm zum Eintrittsgehäuse. Seine dicke, gerundete Lippe sorgt dafür, dass die Strömung auch bei Seitenwind und am Boden nicht abreisst. Bei Vereisungsgefahr strömt heisse Luft aus der 13. Verdichterstufe über ein eigenes Ventil in den Hohlraum hinter der Lippe. Die Gondel der Boeing 737-200 sitzt ohne Pylon unmittelbar unter dem Flügel. Unten ist sie tiefer als oben, weil dort das Hilfsgerätegetriebe mit den Anbaugeräten liegt.',
  facts: [['Englisch', 'Nose Cowl'], ['Enteisung der Lippe', 'Luft der 13. Stufe, eigenes Ventil'], ['Einbau', 'Boeing 737-200, direkt unter dem Flügel'], ['Form', 'unten tiefer als oben'], ['Im Modell', 'Kontur nach Fotos angenähert']],
  parts: ['Einlauflippe', 'Hohlraum für die Enteisungsluft', 'Einlaufkanal', 'Aussenhaut']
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
  id: 'cowl', name: 'Triebwerksverkleidung', ata: '71-10', color: 0xc9d0d6, anchor: [1.5, naR(1.5, 0), 0], lift: 50,
  text: 'Die Verkleidung umschliesst das Triebwerk vom Eintrittsgehäuse bis hinter den hinteren Flansch. Sie besteht aus zwei festen oberen Teilen und zwei unteren Klappen, die sich für die Wartung aufklappen lassen. Darunter liegen aussen am Nebenstromkanal alle Leitungen, Ventile und Anbaugeräte. Weil der Nebenstromkanal beim JT8D zum Triebwerk selbst gehört, ist die Verkleidung eine reine Hülle: Sie formt die Aussenkontur und schliesst den Raum ab, den Brandmelder und Löschanlage überwachen.',
  facts: [['Englisch', 'Engine Cowling'], ['Aufbau', '2 feste obere Teile, 2 untere Wartungsklappen'], ['Darunter', 'Getriebe, Anbaugeräte, Leitungen, Ventile'], ['Im Modell', 'Kontur und Fugen angenähert']],
  parts: ['Feste obere Teile', 'Untere Wartungsklappen', 'Verschlüsse an der Unterseite']
});
m = c.ms(c.color, { metal: 0.6, rough: 0.36 });
c.add(nacShift(revolve(shellPts(fNaO, -0.002, 3.0, -0.018, 44), { seg: 120 })), m);
(function () {
  const seam = h => nacShift(revolve(shellPts(s => fNaO(s) - 0.0185, 0.03, 2.97, 0.020, 30), { a0: h * H2R - 0.004, a1: h * H2R + 0.004, seg: 1 }));
  c.add(merge([seam(3), seam(9), seam(6)]), c.ms(0x4a545d, { metal: 0.3, rough: 0.6 }));
})();

c = comp({
  id: 'tailpipe', name: 'Schubrohr mit Düse', ata: '78-10', color: 0xa39c92, anchor: [3.7, fTpI(3.7) + 0.005, 0], lift: 60,
  text: 'Am hinteren Flansch des Triebwerks beginnt das Schubrohr. In ihm treffen der heisse Kernstrahl und der kalte Nebenstrom aufeinander und verlassen das Triebwerk durch eine gemeinsame, feste Düse. Als die Boeing 737-200 im Jahr 1969 den Zielschubumkehrer erhielt, wurde das Schubrohr um 48 Zoll (1,22 m) verlängert. Am Rohrende sitzen seither die beiden Umkehrklappen. Die hintere Gondelverkleidung umhüllt das Rohr bis zu den Klappen.',
  facts: [['Englisch', 'Tailpipe, Exhaust Nozzle'], ['Düse', 'fest, gemeinsam für Kern- und Nebenstrom'], ['Verlängerung 1969', '48 in (1,22 m), mit dem Zielschubumkehrer'], ['Schubanzeige', 'Druckverhältnis Pt7 / Pt2 (EPR)'], ['Im Modell', 'Länge und Kontur angenähert']],
  parts: ['Schubrohr', 'Düse', 'Hintere Gondelverkleidung', 'Spante']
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
  id: 'reverser', name: 'Schubumkehrer', ata: '78-30', color: 0xaab3ba, anchor: [4.85, fNaO(4.85), 1.167], lift: 44,
  text: 'Zwei Klappen bilden im Flug das Heck der Gondel. Nach dem Aufsetzen schwenken sie, von Lenkern geführt, nach hinten, treffen sich hinter der Düse und werfen den gesamten Abgasstrahl schräg nach vorn, den heissen Kernstrahl ebenso wie den Nebenstrom. Die Klappen sind um 35° aus der Senkrechten gedreht: Die obere lenkt den Strahl nach oben innen, die untere nach unten aussen. Bewegt werden sie hydraulisch. Diese Bauart (Target Type) ersetzte 1969 die ursprünglichen Umkehrer mit innen liegenden Klappen, die an der 737 wenig wirksam waren. Bei einem Druckverhältnis von 1,5 wirkt sie etwa doppelt so stark.',
  facts: [['Bauart', 'Zielschubumkehrer (Target Type), 2 Klappen'], ['Eingeführt', '1969, mit dem verlängerten Schubrohr'], ['Klappenlage', 'um 35° aus der Senkrechten gedreht'], ['Führung', 'Viergelenk mit Lenkern an beiden Seitenträgern'], ['Betätigung', 'hydraulisch, mit Verriegelung'], ['Wirkt auf', 'Kernstrahl und Nebenstrom'], ['Im Modell', 'Lenker, Zylinder und Schwenkwinkel angenähert']],
  parts: ['Obere Umkehrklappe', 'Untere Umkehrklappe', 'Seitenträger mit Verkleidung', 'Lenker', 'Hydraulikzylinder']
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
  id: 'agb', name: 'Hilfsgerätegetriebe mit Antrieb', ata: '72-60', color: 0x7f8b97, anchor: [0.815, 0.705, 6], lift: 30, label: false,
  text: 'Vorn an der Hochdruckwelle greift ein Kegelrad in die Königswelle (Tower Shaft). Sie führt durch die untere Strebe des Zwischengehäuses ins Hilfsgerätegetriebe, das unter dem Triebwerk hängt. Dort werden Generator, Hydraulikpumpe, Kraftstoffpumpe mit Regler, die Ölpumpen und der N2-Drehzahlgeber angetrieben. Beim Anlassen läuft der Kraftfluss umgekehrt: Der Luftstarter dreht über Getriebe und Königswelle die Hochdruckwelle hoch. Ein zweiter, kleiner Antrieb sitzt vorn in der Nabe des Eintrittsgehäuses an der Niederdruckwelle. Er treibt den N1-Drehzahlgeber und die Rückförderpumpe des Lagers Nr. 1.',
  facts: [['Lage', 'unter dem Triebwerk, am Zwischengehäuse'], ['Antrieb', 'Hochdruckwelle (N2) über die Königswelle'], ['Starter', '0,597 : 1 zu N2'], ['Generatorantrieb', '0,700 : 1'], ['Hydraulikpumpe', '0,292 : 1'], ['N2-Drehzahlgeber', '0,343 : 1'], ['Vorderer Hilfsantrieb', 'N1-Drehzahlgeber (0,489 : 1), Rückförderpumpe Lager Nr. 1'], ['Im Modell', 'Anordnung der Geräte am Getriebe angenähert']],
  parts: ['Kegelrad an der Hochdruckwelle', 'Königswelle (Tower Shaft)', 'Getriebegehäuse', 'Generator mit Konstantdrehzahlantrieb', 'Hydraulikpumpe']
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
  id: 'start', name: 'Anlasssystem', ata: '80', color: 0xf08a3c, anchor: [1.05, 0.725, 5.45], lift: 30, label: false,
  text: 'Druckluft aus dem Hilfstriebwerk, vom laufenden zweiten Triebwerk oder von einem Bodengerät strömt durch das Starterventil in den Luftstarter am Hilfsgerätegetriebe. Seine Turbine dreht über Getriebe und Königswelle die Hochdruckwelle hoch. Bei etwa 20 % N2 legt der Pilot den Starthebel in die Stellung Leerlauf: Kraftstoff und Zündung setzen gleichzeitig ein. Trägt sich das Triebwerk selbst, wird der Starter abgeschaltet und das Starterventil schliesst.',
  facts: [['Luftstarter', 'am Hilfsgerätegetriebe, 0,597 : 1 zu N2'], ['Luftquelle', 'Hilfstriebwerk, anderes Triebwerk oder Bodengerät'], ['Kraftstoff und Zündung', 'Starthebel auf Leerlauf bei ca. 20 % N2'], ['Starter aus', 'im Modell bei 38 % N2 (Richtwert)']],
  parts: ['Luftstarter', 'Starterventil', 'Starterluftleitung']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 });
  c.add(latheAt([[0, 0.06], [0.004, 0.06], [0.008, 0.085], [0.026, 0.085], [0.03, 0.062], [0.05, 0.062], [0.06, 0.078], [0.15, 0.078], [0.16, 0.068], [0.19, 0.068], [0.23, 0.06], [0.235, 0.045]], 0.93, 0.64, 5.45), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[1.64, 0.56, 1.75], [1.56, 0.56, 1.75], [1.45, 0.56, 1.9], [1.33, 0.56, 2.2]].concat(arc(1.26, 0.562, 2.6, 4.4, 6), [[1.21, 0.566, 4.75], [1.14, 0.572, 5.05], [1.10, 0.578, 5.25]]);
  c.add(merge([pipeGeo(path, 0.03, { rs: 10 }), cylAt(0.042, 0.016, 1.633, 0.56, 1.75, { seg: 18 })]), mD);          // Flansch: Anschluss an die Luftleitung des Flugzeugs
  c.add(valveOn(path, 0.5, 0.03, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'fcu', name: 'Kraftstoffregler (JFC60)', ata: '73-20', color: 0x8a9a6a, anchor: [1.185, 0.692, 6.55], lift: 30, label: false,
  text: 'Der JT8D hat keinen Regelrechner. Ein hydromechanischer Regler von Hamilton Standard dosiert den Kraftstoff rein mechanisch, mit Fliehgewichten, Druckdosen und Nocken. Er verarbeitet vier Grössen: die Stellung des Schubhebels, die Drehzahl N2, die Eintrittstemperatur Tt2 und den Brennkammerdruck. Daraus ergibt sich die grösste und die kleinste zulässige Kraftstoffmenge, damit der Verdichter beim Beschleunigen nicht pumpt und die Flamme beim Verzögern nicht erlischt. Den Schub stellt der Pilot selbst nach der EPR-Anzeige ein. Die Grenzen für Drehzahlen und Abgastemperatur überwacht er dabei von Hand.',
  facts: [['Bauart', 'hydromechanisch, Hamilton Standard JFC60'], ['Eingangsgrössen', 'Schubhebel, N2, Tt2, Brennkammerdruck'], ['Tt2-Fühler', 'Eintrittsgehäuse, 7 Uhr'], ['Schubsetzen', 'von Hand nach EPR'], ['Im Modell', 'Lage am Getriebe und Leitungen angenähert']],
  parts: ['Regler', 'Tt2-Leitung', 'Messleitung Brennkammerdruck', 'Bediengestänge zum Schubhebel']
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
  id: 'oil', name: 'Ölsystem', ata: '79', color: 0xe3b53a, anchor: [0.43, 0.79, 7.5], lift: 30, label: false,
  text: 'Die Druckpumpe im Hilfsgerätegetriebe saugt Öl aus dem Tank und drückt es durch den Kraftstoff-Öl-Kühler zu den sieben Hauptlagern und den Getrieben. Rückförderpumpen saugen es aus den Lagerkammern wieder ab: Die vorderste sitzt im vorderen Hilfsantrieb beim Lager Nr. 1, die hinterste am Lager Nr. 6. Die Leitungen dorthin laufen durch hohle Streben, vorn durch die Vorleitschaufel auf 6 Uhr, in der Mitte durch das Diffusorgehäuse. Im Kühler gibt das heisse Öl seine Wärme an den Kraftstoff ab. Das hilft doppelt: Das Öl bleibt kühl und der Kraftstoff wird vorgewärmt.',
  facts: [['Öldruck', '40 bis 55 psi (2,8 bis 3,8 bar)'], ['Mindestdruck', '35 psi (2,4 bar)'], ['Öltank', '4,5 US-Gallonen (17 Liter)'], ['Rückförderpumpen', 'u. a. am Lager Nr. 1 und am Lager Nr. 6'], ['Kühlung', 'Kraftstoff-Öl-Kühler'], ['Im Modell', 'Lage von Tank, Kühler und Leitungen angenähert']],
  parts: ['Öltank', 'Kraftstoff-Öl-Kühler', 'Leitung zum Lager Nr. 1', 'Leitung zum Lager Nr. 4', 'Leitung zum Lager Nr. 6']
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
  id: 'fuel', name: 'Kraftstoffsystem', ata: '73', color: 0xd13a3a, anchor: [1.60, 0.60, 6], lift: 30, label: false,
  text: 'Der Kraftstoff kommt mit Vordruck aus dem Flügeltank. Ein Vorwärmer taut mit heisser Verdichterluft Eis aus dem Kraftstoff, bevor es den Filter verstopfen kann. Die Pumpe am Hilfsgerätegetriebe bringt ihn auf Druck, der Regler dosiert die Menge, und der Durchflussmesser erfasst sie für die Anzeige im Cockpit. Das Druckhalte- und Ablassventil teilt den Kraftstoff auf zwei Ringleitungen auf: Die Primärleitung speist die Düsen schon beim Anlassen, die Sekundärleitung kommt bei höherer Leistung dazu. Neun Zweikreisdüsen sitzen am Diffusorgehäuse, je eine im Dom jeder Brennkammer.',
  facts: [['Düsen', '9 Zweikreisdüsen (Primär- und Sekundärstrom)'], ['Verbrauch im Leerlauf', 'ca. 500 kg/h (Messung der NASA, JT8D-17)'], ['Verbrauch beim Start', 'ca. 3 750 kg/h (JT8D-9)'], ['Je Brennkammer beim Start', 'ca. 0,14 kg/s (JT8D-17)'], ['Spez. Verbrauch beim Start', '0,57 lb/(lbf·h) (JT8D-9)'], ['Im Modell', 'Lage der Geräte und Ringleitungen angenähert']],
  parts: ['Zuleitung vom Flügel', 'Vorwärmer', 'Kraftstoffpumpe', 'Filter', 'Durchflussmesser', 'Druckhalte- und Ablassventil', 'Ringleitungen']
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
  id: 'ign', name: 'Zündanlage', ata: '74', color: 0xa173e0, anchor: [1.49, 0.595, 4.6], lift: 30, label: false,
  text: 'Zwei Zündkerzen genügen für neun Brennkammern: Sie sitzen in den Kammern 4 und 7, von dort läuft die Flamme durch die Überströmrohre in alle anderen. Das Zündgerät lädt Kondensatoren auf und entlädt sie über die Kerzen. Beim Anlassen arbeitet es mit der hohen Energie von 20 Joule. Für Start, Landung und schlechtes Wetter gibt es eine Dauerzündung mit 4 Joule auf der Kerze der Kammer 7. Sie zündet sofort wieder, falls die Flamme abreisst.',
  facts: [['Zündkerzen', '2, in den Brennkammern 4 und 7'], ['Hohe Energie', '20 Joule, zum Anlassen'], ['Niedrige Energie', '4 Joule, Dauerzündung, Kammer 7'], ['Flammenübertragung', 'Überströmrohre zwischen den Kammern'], ['Im Modell', 'Lage des Zündgeräts angenähert']],
  parts: ['Zündgerät', 'Zündkabel', 'Zündkerzen']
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
  id: 'bleed', name: 'Zapfluft und Abblaseventile', ata: '36 / 75-30', color: 0x9cc4e4, anchor: [1.6, 0.586, 0.9], lift: 40, label: false,
  text: 'Der Verdichter liefert Druckluft für das Flugzeug. Im Normalfall kommt sie aus der 8. Stufe. Reicht deren Druck bei niedriger Leistung nicht, kommt Luft der 13. Stufe dazu, die im Diffusorgehäuse durch die hohlen Streben in eine Ringkammer strömt. Die Rohre laufen oben am Triebwerk zum Flügel. Abblaseventile schützen ausserdem den Verdichter: Bei niedriger Drehzahl fördern die vorderen Stufen mehr Luft, als die hinteren schlucken können. Die Ventile lassen dann Luft in den Nebenstromkanal entweichen. Gesteuert werden sie von einem Druckverhältnis-Regler, der den Verdichterdruck Ps3 mit dem Eintrittsdruck Pt2 vergleicht. Bei hoher Leistung sind sie geschlossen.',
  facts: [['Zapfluft für das Flugzeug', '8. Stufe, bei niedriger Leistung zusätzlich 13. Stufe'], ['13. Stufe', 'Ringkammer am Diffusorgehäuse'], ['Abblaseventile', 'am inneren Kanal über dem Hochdruckverdichter, je nach Ausführung 1 oder 3'], ['Regler (PRBC)', 'vergleicht Ps3 mit Pt2'], ['Pt2-Fühler des Reglers', 'Eintrittsgehäuse, 5 Uhr'], ['Im Modell', 'Ventile öffnen unter rund 60 % N1 (Richtwert)']],
  parts: ['Zapfluftrohr 8. Stufe', 'Zapfluftrohr 13. Stufe', 'Abblaseventile', 'Druckverhältnis-Regler (PRBC)', 'Messleitungen Pt2 und Ps3']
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
  id: 'ai', name: 'Enteisung', ata: '30 / 75-10', color: 0x7ed0b8, anchor: [0.45, 0.591, 2.05], lift: 30, label: false,
  text: 'Eis am Triebwerkseintritt stört die Strömung und kann in Brocken in den Verdichter fallen. Deshalb wird alles beheizt, was vor dem ersten Laufrad im Luftstrom steht. Zwei Ventile, eines links und eines rechts, geben heisse Luft der 8. Stufe frei. Sie strömt durch Rohre aussen am Triebwerk nach vorn zu den Anschlüssen auf 10 und 2 Uhr, weiter durch die hohlen Vorleitschaufeln und in die Nasenhaube. Ein drittes Ventil leitet Luft der 13. Stufe in die Lippe des Einlaufs. Vereist die Pt2-Sonde in der Nasenhaube, zeigt das Cockpit ein zu hohes Druckverhältnis an und die Besatzung setzt zu wenig Schub. Das trug 1982 in Washington zum Absturz einer Boeing 737-200 bei.',
  facts: [['Vorleitschaufeln und Nasenhaube', 'Luft der 8. Stufe, 2 Ventile (links und rechts)'], ['Anschlüsse am Eintrittsgehäuse', '10 und 2 Uhr'], ['Einlauflippe', 'Luft der 13. Stufe, 1 Ventil'], ['Schützt auch', 'die Pt2-Sonde und damit die EPR-Anzeige'], ['Unfall', 'Air Florida, Flug 90, 13. Januar 1982']],
  parts: ['Enteisungsrohr rechts', 'Enteisungsrohr links', 'Enteisungsventile', 'Leitung zur Einlauflippe']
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
  id: 'sens', name: 'Sensoren und Anzeigen', ata: '77', color: 0xff4fa3, anchor: [2.79, 0.40, 1], lift: 34, label: false,
  text: 'Fünf Anzeigen je Triebwerk führen den Piloten: EPR, N1, Abgastemperatur (EGT), N2 und Kraftstoffdurchfluss. Die wichtigste ist das Druckverhältnis EPR. Es vergleicht den Gesamtdruck hinter der Turbine (Pt7) mit dem am Eintritt (Pt2) und ist ein direktes Mass für den Schub. Pt2 misst die Sonde in der Spitze der Nasenhaube, Pt7 messen Sonden im Turbinenaustrittsgehäuse. Dort sitzen auch die Thermoelemente der Abgastemperatur. Die Drehzahlgeber sind kleine Generatoren: Der für N1 sitzt im vorderen Hilfsantrieb, der für N2 am Hilfsgerätegetriebe. Am Aussenring des Eintrittsgehäuses stecken zwei weitere Fühler für die Regelung, Pt2 für die Abblaseventile und Tt2 für den Kraftstoffregler.',
  facts: [['EPR', 'Pt7 / Pt2, Leitgrösse für den Schub'], ['EPR beim Start', 'ca. 2,0 (JT8D-9, Meereshöhe)'], ['EGT-Grenze beim Start', '590 °C (JT8D-9A)'], ['N1', '100 % ≈ 8 590 min⁻¹'], ['N2', '100 % = 12 250 min⁻¹'], ['Drehzahlgeber', 'N1 mit 0,489 : 1, N2 mit 0,343 : 1'], ['Im Modell', 'Zahl und Lage der Pt7- und EGT-Fühler angenähert']],
  parts: ['Pt2-Sonde in der Nasenhaube', 'Pt2- und Tt2-Fühler am Eintrittsgehäuse', 'N1-Drehzahlgeber', 'N2-Drehzahlgeber', 'Pt7-Sonden', 'EGT-Thermoelemente']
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
  id: 'fire', name: 'Brandmeldung', ata: '26', color: 0xff8c5a, anchor: [1.5, 0.548, 3.4], lift: 30, label: false,
  text: 'Fühlerschleifen entlang des Triebwerks überwachen die Temperatur unter der Verkleidung. Wird es an einer Stelle zu heiss, sinkt der elektrische Widerstand des Fühlers. Im Cockpit erscheint dann zuerst die Überhitzungswarnung, bei noch höherer Temperatur die Feuerwarnung. Zieht der Pilot den Feuergriff, werden Kraftstoff, Hydraulik und Zapfluft des Triebwerks abgesperrt. Danach kann er Löschmittel in den Raum unter der Verkleidung leiten.',
  facts: [['Fühler', 'Schleifen für Überhitzung und Feuer'], ['Prinzip', 'Widerstand sinkt mit steigender Temperatur'], ['Löschmittel', '2 Flaschen, auf beide Triebwerke schaltbar'], ['Im Modell', 'Verlauf der Schleifen angenähert']],
  parts: ['Fühlerschleife vorn', 'Fühlerschleife hinten', 'Anschlusskästen']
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
  id: 'mounts', name: 'Triebwerksaufhängung', ata: '71-20', color: 0xc9a25a, anchor: [0.825, 0.572, 1.5], lift: 44, label: false,
  text: 'Drei Konusbolzen halten das Triebwerk am Flügel: zwei vorn am Zwischengehäuse, einer hinten. Die Bolzen sitzen in schwingungsdämpfenden Lagern und sind als Sollbruchstellen ausgelegt. In den 1980er-Jahren brachen mehrmals hintere Bolzen durch Ermüdung, in einzelnen Fällen löste sich das Triebwerk vom Flügel. Die Luftfahrtbehörde schrieb deshalb 1988 eine zusätzliche Stützstruktur vor. Ein Fangseil gehörte schon vorher dazu.',
  facts: [['Befestigung', '3 Konusbolzen: 2 vorn, 1 hinten'], ['Vorn', 'am Zwischengehäuse'], ['Sicherung', 'Fangseil, seit 1988 zusätzliche Stützstruktur'], ['Im Modell', 'Lage und Form der Beschläge angenähert']],
  parts: ['Vordere Aufhängung (2 Konusbolzen)', 'Hintere Aufhängung (1 Konusbolzen)']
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
  id: 'pylon', name: 'Flügelanschluss', ata: '54', color: 0xc3cad1, vis: false, anchor: [1.4, 1.06, 0], lift: 30,
  text: 'Die Boeing 737-200 trägt ihre Triebwerke ohne Pylon unmittelbar unter dem Flügel. Die Gondel liegt an der Flügelunterseite an, ihr Einlauf ragt vor die Vorderkante, das Schubrohr hinter die Hinterkante. So konnte das Fahrwerk kurz und der Rumpf dicht am Boden bleiben. Durch den Anschluss laufen Kraftstoff, Zapfluft, Hydraulik, Kabel und die Seilzüge der Triebwerksbedienung. Im Modell ist ein Stück Flügel nur als Umriss angedeutet.',
  facts: [['Bauweise', 'Gondel direkt unter dem Flügel, kein Pylon'], ['Durchführungen', 'Kraftstoff, Zapfluft, Hydraulik, Elektrik, Bedienseile'], ['Im Modell', 'Flügelstück nur angedeutet, ohne Pfeilung']],
  parts: ['Flügelstück', 'Anschlussverkleidung']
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
