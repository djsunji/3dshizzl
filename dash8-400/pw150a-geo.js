/* Pratt & Whitney Canada PW150A Geometrie, übernommen aus dem Schnittmodell "PW150A Triebwerk 3D" (Quellen 00-core ab den Mathe-Helfern, 10-model bis 40-systems), als Bausatz für das Modell der Dash 8-400.
   Achse s in m nach hinten: s = 0 in der Propellerebene, Triebwerksachse y = 0, Propellerachse HP = 0,38 m darüber.
   spool: 1 = NL, 2 = NH, 3 = Arbeitsturbine (NPT), 4 = Propeller, 5 = Vorgelegewellen des Getriebes. */
window.buildPW150A = function (DPR) {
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
  text: 'Die Nabenhaube verkleidet die Propellernabe mit der Blattverstellung. Sie leitet die Luft strömungsgünstig an den Blattwurzeln vorbei zum Lufteinlauf, der direkt unter ihr liegt. Der Spinner dreht mit dem Propeller, eine Rückwand schliesst ihn zur Gondel hin ab.',
  facts: [['Werkstoff', 'Aluminium, je nach Ausführung auch Faserverbund'], ['Dreht mit', 'Propeller, 100 % = 1 020 min⁻¹'], ['Propeller mit Spinner', 'rund 252 kg']]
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
  id: 'blades', name: 'Propellerblätter', ata: '61-10', color: 0x2c333a, spool: 4, axis: [HP, 0], nofit: true, anchor: [-0.03, HP + 0.62, 0], lift: 44,
  text: 'Sechs gepfeilte Blätter aus Faserverbund setzen die Wellenleistung in Schub um. Dowty baut seine Verbundblätter um einen Holm aus Kohlefaser, der mit Schaum gefüllt ist. Darüber liegt eine geflochtene Schale aus Kohle- und Glasfaser, die im Harzinjektionsverfahren getränkt wird. Aussen schützt ein Nickelstreifen die Vorderkante gegen Erosion, innen sitzt eine Gummimatte für die elektrische Enteisung. Die Blätter lassen sich um ihre Längsachse drehen: von der Segelstellung über den Flugbereich bis in den Rückschub. Im Flug hält die Regelung so die gewählte Drehzahl, am Boden bestimmt der Leistungshebel den Blattwinkel direkt.',
  facts: [['Blätter', '6, Faserverbund'], ['Durchmesser', '4,115 m'], ['Drehsinn', 'von hinten gesehen im Uhrzeigersinn'], ['100 % Drehzahl', '1 020 min⁻¹, im Reiseflug 850 min⁻¹'], ['Segelstellung', '84,45° (bei 0,7 R)'], ['Anschlag Flugleerlauf', '16,0°'], ['Voller Rückschub', '−19,3°'], ['Profile', 'ARA-D-A, Blattspitze 18° gepfeilt'], ['Enteisung', 'elektrisch, zeitgesteuert']],
  parts: ['Holm aus Kohlefaser', 'Geflochtene Schale', 'Nickel-Vorderkante', 'Enteisungsmatte', 'Blattwurzel mit Metallhülse', 'Blitzschutzstreifen']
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
  id: 'hub', name: 'Propellernabe mit Blattverstellung', ata: '61-10 / 61-20', color: 0x8d99a5, spool: 4, axis: [HP, 0], anchor: [0.0, HP + 0.2, 0], lift: 30,
  text: 'Die einteilige Nabe hält die sechs Blätter in Lagern, in denen sie sich um ihre Längsachse drehen können. Jedes Blatt lässt sich einzeln tauschen. Verstellt wird hydraulisch: Die Propellerregeleinheit (PCU) dosiert den Öldruck, ein Kolben in der Nabe dreht alle Blätter gleichzeitig. Das Beta-Rohr verbindet Nabe und Regeleinheit durch die hohle Propellerwelle. Gegengewichte an den Blattwurzeln drehen die Blätter in Richtung grosser Steigung, falls der Öldruck ausfällt. So kann der Propeller nicht überdrehen. Der Heizstrom für die Blattenteisung kommt über einen Bürstenblock auf die drehende Nabe. Verstellzylinder, Mitnehmer und Gegengewichte sind im Modell vereinfacht, ihre genaue Anordnung ist angenommen.',
  facts: [['Nabe', 'einteilig, Blätter einzeln tauschbar'], ['Verstellung', 'hydraulisch, mit Gegengewichten'], ['Gegengewichte', 'an jeder Blattwurzel, drehen auf grosse Steigung'], ['Flansch zur Propellerwelle', '15 Stehbolzen, 3 Passstifte'], ['Rückmeldung', 'Beta-Rohr durch die Propellerwelle']],
  parts: ['Nabenkörper', 'Blattlager', 'Verstellzylinder', 'Gegengewichte', 'Beta-Rohr', 'Schleifring und Bürstenblock']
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
  id: 'rgb', name: 'Untersetzungsgetriebe (Gehäuse)', ata: '72-10', color: 0x77838f, anchor: [0.52, HP + 0.298, 0], lift: 40,
  text: 'Das Untersetzungsgetriebe macht aus der schnellen Drehung der Arbeitsturbine die langsame, kräftige Drehung des Propellers: Aus rund 17 500 Umdrehungen pro Minute werden 1 020. Die Propellerwelle liegt über der Triebwerksachse, darunter bleibt Platz für den Lufteinlauf. Das Getriebe ist ein eigenes Modul und trägt an seiner Rückseite Anbaugeräte des Flugzeugs und der Propellerregelung. Ein Magnetstopfen sammelt Metallabrieb aus dem Öl. Die Wartung liest daran ab, ob Zahnräder oder Lager verschleissen.',
  facts: [['Englisch', 'Reduction Gearbox (RGB)'], ['Übersetzung', '17,16 : 1'], ['Abtrieb', '1 020 min⁻¹ bei 100 %'], ['Drehmoment bei 100 %', '35 404 Nm'], ['Bauart', 'zweistufig, versetzte Achsen, durchgehend schrägverzahnt'], ['Anbaugeräte hinten', 'Drehstromgenerator, Hydraulikpumpe, PCU, Überdrehzahlregler']],
  parts: ['Vorderes Gehäuse mit Propellerwellenlager', 'Hinteres Gehäuse', 'Geräteflansche', 'Magnetstopfen']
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
  id: 'gears', name: 'Zahnräder und Propellerwelle', ata: '72-10', color: 0xcda349, anchor: [GEAR.s2, HP + GEAR.r4, 0], lift: 56, turn: 'dreht mit Arbeitsturbine und Propeller',
  text: 'Die Leistung der Arbeitsturbine kommt über das kleine Eingangsritzel auf der Triebwerksachse ins Getriebe. Es treibt zwei Vorgelegewellen an, die sich die Last teilen. Ihre Ritzel greifen gemeinsam in das grosse Abtriebsrad auf der Propellerwelle. Zwei Stufen hintereinander ergeben die Gesamtübersetzung von 17,16 : 1. Alle Räder sind schrägverzahnt, das läuft ruhiger und leiser als eine Geradverzahnung. Im Modell drehen alle Räder im richtigen Verhältnis zueinander. Anordnung der Wellen und Zähnezahlen sind angenähert.',
  facts: [['Stufen', '2, mit zwei Vorgelegewellen (im Modell)'], ['Verzahnung', 'durchgehend schräg'], ['Übersetzung', '17,16 : 1 (Modell: 86/23 × 101/22 = 17,17)'], ['Propellerwelle', 'hohl, Flansch mit 15 Stehbolzen'], ['Drehsinn', 'Eingang und Propeller gleich, Vorgelege gegenläufig']],
  parts: ['Eingangsritzel', '2 Vorgelegewellen', 'Abtriebsrad', 'Propellerwelle', 'Wälzlager']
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
  id: 'tq', name: 'Antriebswelle mit Drehmomentmessung', ata: '72-10 / 77', color: 0x62c98f, spool: 3, anchor: [0.83, 0.024, 0], lift: 26,
  text: 'Diese Welle verbindet die Welle der Arbeitsturbine mit dem Eingangsritzel des Getriebes. Durch sie fliesst die gesamte Leistung, die der Propeller aufnimmt. Das Drehmoment an dieser Stelle ist die wichtigste Leistungsanzeige eines Turboprops (TRQ in Prozent). Zusammen mit der Propellerdrehzahl ergibt es die Wellenleistung, nach der die Regelung das Triebwerk fährt. Im Modell ist die Messung als Hülse mit zwei Zahnscheiben dargestellt, die sich unter Last gegeneinander verdrehen. Diese Bauart ist angenommen.',
  facts: [['Verbindet', 'Arbeitsturbine mit Getriebe'], ['Drehzahl bei 100 %', 'rund 17 500 min⁻¹ (aus der Übersetzung gerechnet)'], ['100 % Drehmoment am Propeller', '35 404 Nm'], ['Grenzwert Start', '37 529 Nm (106 %)'], ['Kurzzeitig (20 s)', '47 795 Nm'], ['Messung im Modell', 'Verdrehung der Welle, Bauart angenommen']],
  parts: ['Antriebswelle', 'Messhülse', 'Zahnscheiben', 'Kupplung zur Turbinenwelle']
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
  id: 'inletcase', name: 'Lufteintrittsgehäuse', ata: '72-20', color: 0x8fa0ad, anchor: [0.895, 0.304, 0], lift: 34,
  text: 'Das vordere Gehäuse des Triebwerks nimmt die Luft aus dem Einlaufkanal der Gondel auf. Weil die Antriebswelle zum Getriebe mitten durch den Eintritt läuft, kommt die Luft nicht gerade von vorn, sondern von unten in einen Ringraum und strömt von dort rundum nach innen zum Verdichter. Am Gehäuse sitzt links der Regelrechner (FADEC), innen trägt es im Modell die vorderen Lager. Die Form des Ringraums ist angenähert.',
  facts: [['Englisch', 'Air Inlet Case'], ['Zuströmung', 'von unten aus dem Einlaufkanal'], ['Luftdurchsatz', '14,44 kg/s'], ['Trägt', 'Regelrechner (links), im Modell die vorderen Lager']],
  parts: ['Ringraum', 'Einlauflippe zum Verdichter', 'Streben', 'Nabe mit Lagerträger']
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
  id: 'lpc', name: 'Niederdruckverdichter', ata: '72-30', color: 0x5aa6d8, spool: 1, anchor: [1.165, 0.186, 0], lift: 64,
  text: 'Drei Axialstufen verdichten die Luft vor. Ihre Laufräder sind Blisks, also Scheibe und Schaufeln aus einem Stück. Der Niederdruckverdichter sitzt auf einer eigenen Welle und wird von der einstufigen Niederdruckturbine angetrieben. Bei niedriger Leistung und beim Beschleunigen lassen Abblaseventile einen Teil der Luft ab, damit die Strömung an den Schaufeln nicht abreisst. Schaufelzahlen und Konturen sind im Modell angenähert.',
  facts: [['Stufen', '3, axial'], ['Laufräder', 'Blisks'], ['Welle', 'NL, 100 % = 27 000 min⁻¹'], ['Höchstdrehzahl kurzzeitig', '27 625 min⁻¹'], ['Abblaseventile (HBOV)', 'an den Stationen 2.2 und 2.7'], ['Antrieb', 'Niederdruckturbine, 1 Stufe']],
  parts: ['3 Laufräder (Blisks)', '3 Leiträder', 'Gehäuse']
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
  id: 'icc', name: 'Verdichter-Zwischengehäuse', ata: '72-30', color: 0x9ca7b0, anchor: [1.40, 0.166, 0], lift: 96,
  text: 'Das Zwischengehäuse führt die Luft in einem Schwanenhalskanal vom Niederdruckverdichter nach innen zum Radialrad des Hochdruckverdichters. Im Inneren liegen die beiden Kugellager, die den Axialschub der Niederdruck- und der Hochdruckwelle aufnehmen. Durch eine der Streben läuft die Königswelle nach oben: Sie überträgt die Drehung der Hochdruckwelle zum Hilfsgeräteträger auf dem Verdichtergehäuse. Am Austritt des Niederdruckverdichters wird hier auch die Niederdruck-Zapfluft entnommen.',
  facts: [['Englisch', 'Intercompressor Case'], ['Lager im Inneren', 'Nr. 3 (NL) und Nr. 4 (NH), beides Kugellager'], ['Königswelle', 'durch eine Strebe zum Hilfsgeräteträger'], ['Zapfluft', 'Niederdruckanschluss (P2.7)']],
  parts: ['Schwanenhalskanal', 'Streben', 'Lagerträger', 'Durchführung der Königswelle']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.45 });
c.add(revolve(casePts(fTipC, 1.33, 1.52, 0.009, [[1.336, 0.016, 0.01]], 14), {}), m);
c.add(revolve(shellPts(fHubC, 1.33, 1.52, -0.007, 14), {}), m);
c.add(revolve([[1.497, 0.128], [1.497, 0.207], [1.507, 0.207], [1.507, 0.128]], {}), m);
ringAt(c.stat, bladeGeo({ s: 1.425, nu: 6, nv: 4, chord: 0.085, stag: 0, camber: 0, thick: 0.2, rh: fHubC, rt: fTipC, embed: 0.004, gap: -0.004 }), m, [2, 4, 6, 8, 10]);
ringAt(c.stat, bladeGeo({ s: 1.428, nu: 8, nv: 4, chord: 0.095, stag: 0, camber: 0, thick: 0.36, rh: fHubC, rt: fTipC, embed: 0.004, gap: -0.004 }), m, [0]);

/* ====================== HOCHDRUCKVERDICHTER ====================== */
c = comp({
  id: 'hpc', name: 'Hochdruckverdichter (Radialrad)', ata: '72-30', color: 0x39bfb4, spool: 2, anchor: [1.585, 0.134, 0], lift: 120,
  text: 'Ein einziges Radialrad erledigt die zweite Hälfte der Verdichtung. Die Luft tritt nahe der Achse ein, wird von den Schaufeln nach aussen geschleudert und verlässt das Rad am Umfang mit hoher Geschwindigkeit. Im Diffusor dahinter wird aus Geschwindigkeit Druck. Radialverdichter sind kurz und robust. Pratt & Whitney Canada verwendet sie in allen Triebwerken der PW100-Familie. Zusammen mit dem Niederdruckverdichter ergibt sich ein Gesamtdruckverhältnis von rund 18 : 1. Der Diffusor ist im Modell als Kranz von Rohren dargestellt, Schaufelzahlen sind angenähert.',
  facts: [['Bauart', '1 Radialstufe'], ['Welle', 'NH, 100 % = 31 150 min⁻¹'], ['Höchstdrehzahl kurzzeitig', '31 525 min⁻¹'], ['Gesamtdruckverhältnis', '17,97 : 1'], ['Antrieb', 'Hochdruckturbine, 1 Stufe'], ['Zapfluft', 'Hochdruckanschluss (P3)']],
  parts: ['Radialrad', 'Deckscheibe', 'Diffusor']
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
  id: 'comb', name: 'Brennkammer mit Gasgeneratorgehäuse', ata: '72-40', color: 0xe39a45, anchor: [1.86, 0.354, 0], lift: 130,
  text: 'Die Ringbrennkammer arbeitet mit Umkehrströmung: Die verdichtete Luft strömt aussen am Flammrohr entlang nach hinten, tritt dort ein und brennt mit dem Kraftstoff nach vorn. Vor dem Radialrad wird das Gas um 180° nach innen umgelenkt und strömt durch die Turbinen wieder nach hinten. So liegen die Turbinen platzsparend im Inneren der Brennkammer und das Triebwerk bleibt kurz. Zwölf Kraftstoffdüsen ragen von hinten in den Dom, zwei Zündkerzen zünden beim Start. Die Wände des Flammrohrs sind mit vielen feinen Bohrungen gekühlt.',
  facts: [['Bauart', 'Ringbrennkammer mit Umkehrströmung'], ['Kraftstoffdüsen', '12, je zwei Düsenkreise'], ['Zündkerzen', '2'], ['Wandkühlung', 'Effusionskühlung'], ['Gastemperatur vor der Hochdruckturbine', 'höchstens 1 477 °C']],
  parts: ['Gasgeneratorgehäuse', 'Flammrohr', 'Dom mit 12 Düsen', 'Umlenkkanal zur Turbine']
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
  id: 'hpt', name: 'Hochdruckturbine', ata: '72-50', color: 0xe8563f, spool: 2, anchor: [1.828, 0.181, 0], lift: 100,
  text: 'Die einstufige Hochdruckturbine sitzt direkt hinter dem Umlenkkanal der Brennkammer und treibt über die Hochdruckwelle das Radialrad und den Hilfsgeräteträger an. Hier ist das Gas am heissesten. Die Schaufeln sind aus einem einzigen Kristall gegossen und von innen luftgekühlt. Die Kühlluft wird über Vordralldüsen (TOBI) in Drehrichtung auf die Scheibe geblasen.',
  facts: [['Stufen', '1'], ['Welle', 'NH, 100 % = 31 150 min⁻¹'], ['Schaufeln', 'Einkristall, innen gekühlt'], ['Gastemperatur am Eintritt', 'höchstens 1 477 °C'], ['Kühlluft', 'über TOBI-Düsen auf Scheibe und Schaufeln'], ['Treibt', 'Radialrad und Hilfsgeräteträger']],
  parts: ['Leitrad', 'Laufrad', 'Scheibe', 'Mantelring']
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
  id: 'lpt', name: 'Niederdruckturbine', ata: '72-50', color: 0xea8a3a, spool: 1, anchor: [1.922, 0.196, 0], lift: 70,
  text: 'Die zweite Turbinenstufe treibt über die Niederdruckwelle den dreistufigen Niederdruckverdichter an. Auch ihre Schaufeln sind Einkristalle. Hochdruck- und Niederdruckläufer sind mechanisch nicht verbunden, jeder dreht mit der Drehzahl, die zu seiner Last passt. Zusammen bilden sie den Gasgenerator, der das heisse Gas für die Arbeitsturbine liefert. Bürstendichtungen zwischen den Turbinenstufen drosseln und verteilen die Kühlluft.',
  facts: [['Stufen', '1'], ['Welle', 'NL, 100 % = 27 000 min⁻¹'], ['Schaufeln', 'Einkristall'], ['Treibt', 'Niederdruckverdichter']],
  parts: ['Leitrad', 'Laufrad', 'Scheibe']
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
  id: 'tsc', name: 'Turbinenträgergehäuse', ata: '72-50', color: 0xa9917c, anchor: [2.035, 0.238, 0], lift: 150,
  text: 'Das Turbinenträgergehäuse schliesst das Gasgeneratorgehäuse nach hinten ab und führt das Gas im Übergangskanal vom kleinen Durchmesser des Gasgenerators auf den grösseren der Arbeitsturbine. An seiner Vorderseite sitzen die zwölf Kraftstoffdüsen, die von hinten in die Brennkammer ragen. Streben tragen im Inneren die Lagerkammer mit den Rollenlagern Nr. 6 und Nr. 6.5. Hier, zwischen Gasgenerator und Arbeitsturbine, sitzen im Modell die Fühler für die Turbinenzwischentemperatur (ITT), die im Cockpit angezeigt wird.',
  facts: [['Englisch', 'Turbine Support Case'], ['Trägt', 'Lager Nr. 6 und 6.5, 12 Kraftstoffdüsen'], ['ITT-Grenze', '880 °C'], ['ITT kurzzeitig und beim Start', '920 °C (20 s)']],
  parts: ['Übergangskanal', 'Streben', 'Lagerträger', 'Düsenflansch']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 1.962, 2.10, 0.008, [[2.094, 0.016, 0.01]], 12), {}), m);
c.add(revolve(shellPts(fHubT, 1.962, 2.10, -0.007, 10), {}), m);
c.add(revolve([[2.028, fTipT(2.028) + 0.008], [2.028, 0.367], [2.04, 0.367], [2.04, fTipT(2.04) + 0.008]], {}), m);
ring(c.stat, bladeGeo({ s: 2.035, nu: 6, nv: 4, chord: 0.075, stag: 0, camber: 0, thick: 0.22, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 8, 0.5);

c = comp({
  id: 'pt', name: 'Arbeitsturbine', ata: '72-50', color: 0xdc9c3a, spool: 3, anchor: [2.20, 0.288, 0], lift: 56,
  text: 'Die zweistufige Arbeitsturbine ist eine freie Turbine: Sie ist mit dem Gasgenerator nur über den Gasstrom verbunden. Ihre Welle läuft innen durch beide Gasgeneratorwellen nach vorn zum Untersetzungsgetriebe und treibt den Propeller an. Weil sie frei dreht, kann die Propellerdrehzahl unabhängig von der Drehzahl des Gasgenerators gewählt werden, zum Beispiel 1 020 min⁻¹ für Start und Landung und 850 min⁻¹ im Reiseflug. Die Schaufeln tragen Deckbänder.',
  facts: [['Stufen', '2'], ['Bauart', 'freie Turbine, Schaufeln mit Deckband'], ['Welle', 'NPT, rund 17 500 min⁻¹ bei 100 % (gerechnet)'], ['Wellenleistung', '3 781 kW (5 071 shp) beim Start'], ['Treibt', 'Getriebe und Propeller']],
  parts: ['2 Leiträder', '2 Laufräder', 'Scheiben', 'Gehäuse']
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
  id: 'exh', name: 'Abgasgehäuse', ata: '72-50 / 78', color: 0x8f867a, anchor: [2.45, 0.303, 0], lift: 40,
  text: 'Hinter der Arbeitsturbine weitet sich der Ringkanal, das Gas wird langsamer und sein Restdrall wird von den Streben gerade gerichtet. Die Streben tragen in der Nabe das hintere Rollenlager Nr. 7 der Turbinenwelle. Am hinteren Flansch endet das Triebwerk, dort schliesst das Abgasrohr des Flugzeugs an. Fast die ganze Leistung steckt beim Turboprop in der Welle, der Abgasstrahl liefert nur noch wenig Schub.',
  facts: [['Trägt', 'Lager Nr. 7'], ['Restschub des Abgasstrahls', '3 750 N beim Start'], ['Hinterer Flansch', 'Ende der Triebwerkslänge von 2,42 m']],
  parts: ['Aussengehäuse', 'Streben', 'Nabe mit Abgaskonus']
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
  id: 'nl', name: 'Niederdruckwelle (NL)', ata: '72-00', color: 0x4c8fd9, spool: 1, anchor: [1.62, 0.033, 0], lift: 22,
  text: 'Die Niederdruckwelle verbindet die Niederdruckturbine mit dem dreistufigen Niederdruckverdichter. Sie ist hohl: In ihrem Inneren läuft die Welle der Arbeitsturbine nach vorn, aussen um sie herum dreht die Hochdruckwelle. Die drei Wellen berühren sich nicht und drehen unabhängig voneinander. Im Modell läuft der Niederdruckläufer gegenläufig zu den beiden anderen. Das Kugellager Nr. 3 nimmt den Axialschub auf.',
  facts: [['Verbindet', 'Niederdruckturbine mit Niederdruckverdichter'], ['100 % NL', '27 000 min⁻¹'], ['Höchstdrehzahl kurzzeitig', '27 625 min⁻¹'], ['Axiallager', 'Nr. 3 (Kugel)']]
});
c.add(revolve([[1.035, 0.040], [1.10, 0.040], [1.11, 0.033], [1.365, 0.033], [1.372, 0.040], [1.40, 0.040], [1.408, 0.033], [1.90, 0.033], [1.905, 0.040], [1.94, 0.040], [1.948, 0.033], [2.012, 0.033], [2.012, 0.026], [1.035, 0.026]], { seg: 40 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'nh', name: 'Hochdruckwelle (NH)', ata: '72-00', color: 0xe27b3b, spool: 2, anchor: [1.76, 0.046, 0], lift: 44,
  text: 'Die kurze Hochdruckwelle verbindet die Hochdruckturbine mit dem Radialrad. Vorn trägt sie das Kegelrad, das über die Königswelle den Hilfsgeräteträger antreibt. Beim Anlassen läuft der Kraftfluss umgekehrt: Der Starter-Generator dreht über dieselben Zahnräder den Hochdruckläufer hoch. Das Kugellager Nr. 4 sitzt vor dem Radialrad, das Rollenlager Nr. 5 vor der Hochdruckturbine im Inneren der Brennkammer. Die Drehzahl NH ist die wichtigste Regelgrösse des Gasgenerators.',
  facts: [['Verbindet', 'Hochdruckturbine mit Radialrad'], ['100 % NH', '31 150 min⁻¹'], ['Höchstdrehzahl kurzzeitig', '31 525 min⁻¹'], ['Leerlauf am Boden', '64,2 % NH'], ['Lager', 'Nr. 4 (Kugel), Nr. 5 (Rolle)'], ['Drehzahlgeber', '2']]
});
c.add(revolve([[1.418, 0.038], [1.418, 0.046], [1.845, 0.046], [1.845, 0.038]], { seg: 40 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'npt', name: 'Welle der Arbeitsturbine (NPT)', ata: '72-00', color: 0x62c98f, spool: 3, anchor: [2.10, 0.021, 0], lift: 22,
  text: 'Die innerste und längste der drei Wellen. Sie läuft von der Arbeitsturbine hinten durch die hohle Niederdruckwelle bis vor den Verdichter und übergibt die Leistung dort an die Antriebswelle des Getriebes. Das Kugellager Nr. 1 vorn hält sie in Längsrichtung, Rollenlager stützen sie hinten ab. Ihre Drehzahl steht in festem Verhältnis zur Propellerdrehzahl.',
  facts: [['Verbindet', 'Arbeitsturbine mit Getriebe'], ['Drehzahl bei 100 %', 'rund 17 500 min⁻¹ (gerechnet)'], ['Übersetzung zum Propeller', '17,16 : 1'], ['Axiallager', 'Nr. 1 (Kugel)']]
});
c.add(revolve([[0.945, 0.012], [0.945, 0.021], [2.14, 0.021], [2.16, 0.030], [2.30, 0.030], [2.31, 0.021], [2.345, 0.021], [2.345, 0.012]], { seg: 32 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'brg', name: 'Hauptlager und Lagerkammern', ata: '72-00 / 79', color: 0xf3c44f, anchor: [1.385, 0.075, 0], lift: 30,
  text: 'Neun Wälzlager tragen die drei Läufer. Die drei Kugellager nehmen den Axialschub auf, je eines pro Welle. Die sechs Rollenlager lassen die Wärmedehnung der Wellen zu. Die Lager liegen in abgedichteten Kammern, die mit Öl geschmiert und gekühlt werden. Kohleringdichtungen halten das Öl in den Kammern. Welche Welle die Lager Nr. 2, 2.5, 6 und 6.5 trägt, ist im Modell angenommen.',
  facts: [['Kugellager', 'Nr. 1 (Arbeitsturbine), Nr. 3 (NL), Nr. 4 (NH)'], ['Rollenlager', 'Nr. 2, 2.5, 5, 6, 6.5 und 7'], ['Lagerkammern', '2 und 2.5 · 3 und 4 · 5 · 6 und 6.5 · 7'], ['Dichtungen', 'Kohleringe: Kammer 3 und 4 doppelt, Kammer 5 einfach'], ['Nr. 5', 'vor der Hochdruckturbine, in der Brennkammer']],
  parts: ['3 Kugellager', '6 Rollenlager', 'Lagerträger']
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
  id: 'intake', name: 'Lufteinlauf mit Bypasskanal', ata: '71-60', color: 0xcdd4da, anchor: [0.30, 0.12, 6], lift: 30,
  text: 'Der Lufteinlauf der Gondel liegt direkt hinter dem Propeller unter dem Spinner. Der Kanal führt die Luft unter dem Getriebe hindurch nach hinten zum Lufteintrittsgehäuse des Triebwerks, dort biegt sie nach oben ab. Schwere Teilchen wie Wasser, Eis oder Steinchen machen diese Kurve nicht mit. Sie fliegen geradeaus in den Bypasskanal und verlassen die Gondel an der Unterseite. Bypassklappen am Ende des Kanals geben diesen Weg frei, zum Beispiel bei Vereisung. Verlauf und Querschnitte des Kanals sind im Modell angenähert.',
  facts: [['Lage', 'unter dem Spinner, hinter der Propellerebene'], ['Prinzip', 'Trägheitsabscheider mit Bypasskanal'], ['Bypassklappen', 'öffnen zum Beispiel bei Vereisung'], ['Temperaturfühler T1.8', 'im Einlauf, doppelt']],
  parts: ['Einlauflippe', 'Einlaufkanal', 'Schacht zum Triebwerk', 'Bypasskanal']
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
  id: 'cowl', name: 'Gondelverkleidung', ata: '71-10', color: 0xc8cfd6, anchor: [1.3, 0.83, 0], lift: 40,
  text: 'Die Gondel unter dem Flügel umschliesst das Triebwerk. Ihre Verkleidungsklappen lassen sich für die Wartung öffnen. Vorn schliesst eine Stirnwand an den Spinner an, darunter sitzt der Lufteinlauf. Hinter dem Triebwerk geht die Gondel in den Schacht des Hauptfahrwerks über, das beim Dash 8-400 in die Gondel einfährt. Im Modell ist nur der vordere Teil um das Triebwerk dargestellt. Die Form ist angenähert, die Trennfugen der Klappen sind nur angedeutet.',
  facts: [['Flugzeug', 'De Havilland Canada Dash 8-400 (Q400)'], ['Triebwerke', '2, je eines pro Flügel'], ['Dahinter', 'Schacht des Hauptfahrwerks'], ['Brandzonen', 'mit Fühlerschleifen überwacht']],
  parts: ['Verkleidungsklappen', 'Stirnwand']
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
  id: 'jet', name: 'Abgasrohr', ata: '78-10', color: 0x7e7872, anchor: [3.0, 0.293, 0], lift: 30,
  text: 'Am hinteren Flansch des Triebwerks beginnt das Abgasrohr der Gondel. Es führt den Abgasstrahl nach hinten ins Freie. Im Modell ist nur das vordere Stück als Stumpf dargestellt.',
  facts: [['Gehört zu', 'Gondel des Flugzeugs'], ['Abgastemperatur', 'mehrere hundert Grad']]
});
c.add(revolve(casePts(curveFn([[2.62, 0.300], [2.9, 0.294], [3.3, 0.276]], true), 2.624, 3.30, 0.004, [[2.632, 0.016, 0.012]], 10), {}), c.ms(c.color, { metal: 0.7, rough: 0.5 }));

c = comp({
  id: 'mounts', name: 'Triebwerksträger', ata: '71-20', color: 0xc9a25a, anchor: [1.3, 0.72, 0.9], lift: 30, label: false,
  text: 'Ein Rohrgerüst verbindet das Triebwerk mit der Gondelstruktur und leitet Propellerzug, Gewicht und Drehmoment in den Flügel. Gummi-Metall-Elemente an den Anschlusspunkten halten Schwingungen von Propeller und Triebwerk von der Zelle fern. Im Modell ist der Träger stark vereinfacht dargestellt: Die Lage der Anschlusspunkte und der Rohre ist angenommen.',
  facts: [['Aufgabe', 'Propellerzug, Gewicht und Drehmoment abtragen'], ['Schwingungsdämpfung', 'elastische Lagerelemente'], ['Darstellung', 'vereinfacht, Anordnung angenommen']],
  parts: ['Anschlusspunkte am Getriebe', 'Rohre', 'Hinterer Rahmen']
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
  id: 'agb', name: 'Hilfsgeräteträger mit Königswelle', ata: '72-60', color: 0x7f8b97, anchor: [1.145, 0.442, 0], lift: 30, label: false,
  text: 'Der Hilfsgeräteträger sitzt oben auf dem Gehäuse des Niederdruckverdichters. Angetrieben wird er von der Hochdruckwelle: Ein Kegelradpaar vor dem Radialrad dreht die Königswelle, die durch eine Strebe des Zwischengehäuses nach oben führt, ein Winkelgetriebe lenkt die Drehung nach vorn um. Am Träger hängen die Kraftstoffregeleinheit mit der Kraftstoffpumpe, die Ölpumpen, der Starter-Generator und der Dauermagnetgenerator, der die Triebwerksregelung mit Strom versorgt.',
  facts: [['Englisch', 'Accessory Gearbox (AGB)'], ['Lage', 'oben auf dem Niederdruckverdichtergehäuse'], ['Antrieb', 'Hochdruckwelle über Königswelle und Winkelgetriebe'], ['Verzahnung', 'spiralverzahnte Kegelräder'], ['Angetrieben', 'FMU mit Kraftstoffpumpe, Ölpumpen, Starter-Generator, PMA']],
  parts: ['Kegelrad auf der Hochdruckwelle', 'Königswelle', 'Winkelgetriebe', 'Getriebegehäuse', 'Dauermagnetgenerator (PMA)']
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
  text: 'Das Triebwerk wird elektrisch angelassen, ein Hilfstriebwerk braucht es dafür nicht. Der Gleichstrom-Starter-Generator am Hilfsgeräteträger dreht über die Königswelle den Hochdruckläufer hoch. Die Regelung schaltet die Zündung ein und gibt Kraftstoff frei. Zündet das Gemisch nicht innerhalb von 16 Sekunden, bricht sie den Start ab. Bei 50 % NH schalten Starter und Zündung ab, das Triebwerk läuft allein auf Leerlauf hoch. Danach arbeitet dasselbe Gerät als Generator für das Gleichstrom-Bordnetz.',
  facts: [['Bauart', 'Gleichstrom-Starter-Generator'], ['Lage', 'am Hilfsgeräteträger'], ['Zündung und Kraftstoff', 'ab 8 % NH'], ['Starter und Zündung aus', 'bei 50 % NH'], ['Startabbruch', 'ohne Zündung nach 16 s'], ['Leerlauf am Boden', '64,2 % NH (rund 20 000 min⁻¹)']],
  parts: ['Starter-Generator', 'Anschlusskasten', 'Kabel']
});
(function () {
  c.add(merge([latheS([[0, 0.05], [0.004, 0.064], [0.02, 0.064], [0.024, 0.075], [0.21, 0.075], [0.22, 0.066], [0.265, 0.066], [0.275, 0.04]], 1.22, 0.345, -0.115, 24), boxS(0.07, 0.03, 0.06, 1.33, 0.432, -0.115)]), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  c.add(pipeGeo([[1.365, 0.455, 0.49], [1.6, 0.50, 0.6], [2.0, 0.60, 0.7], [2.6, 0.64, 0.7]], 0.011), c.mp(c.color, { metal: 0.3, rough: 0.6 }));
})();

c = comp({
  id: 'fadec', name: 'Regelrechner (FADEC)', ata: '73-20', color: 0x45525f, anchor: [0.895, 0.377, 8.3], lift: 34, label: false,
  text: 'Die volldigitale Triebwerksregelung hat zwei Kanäle, die sich gegenseitig überwachen. Sie setzt die Stellung des Leistungshebels in eine Wellenleistung um und dosiert dafür den Kraftstoff. Sie führt den Start, steuert die Abblaseventile des Verdichters und schützt das Triebwerk vor zu hoher Drehzahl, zu hohem Drehmoment und zu hoher Temperatur. Im Betrieb versorgt ein eigener Dauermagnetgenerator am Hilfsgeräteträger den Rechner. Mit der Propellerregelung tauscht er laufend Daten aus.',
  facts: [['Lage', 'links am Lufteintrittsgehäuse'], ['Aufbau', '2 Kanäle'], ['Stromversorgung', 'PMA ab rund 20 % NH, darunter Bordnetz'], ['Überdrehzahlschutz', 'Abschaltung bei 108 % NH'], ['Leistungsstufen', 'MTOP, NTOP, MCL, MCR']],
  parts: ['Rechner mit zwei Kanälen', 'Stecker', 'Kabelbaum']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), b = [boxAt(0.22, 0.06, 0.24, 0.895, 0.345, 8.3)], k = [];
  for (let i = -3; i <= 3; i++) b.push(boxAt(0.19, 0.012, 0.012, 0.895, 0.381, 8.3 + i * 0.1));
  for (let i = -1; i <= 1; i++) k.push(cylAt(0.016, 0.03, 0.772, 0.345, 8.3 + i * 0.2));
  c.add(merge(b), mB); c.add(merge(k), c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 }));
  c.add(pipeGeo([[1.008, 0.345, 8.3], [1.2, 0.30, 8.0], [1.45, 0.28, 7.8], [1.6, 0.33, 7.9]], 0.008, { rs: 6 }), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Ölsystem', ata: '79', color: 0xe3b53a, anchor: [1.2, 0.352, 6.6], lift: 30, label: false,
  text: 'Ein gemeinsames Ölsystem schmiert und kühlt die Lager des Triebwerks, das Untersetzungsgetriebe und den Hilfsgeräteträger. Dasselbe Öl ist auch die Stellflüssigkeit für die Blattverstellung des Propellers. Der Öltank ist unten in das Gehäuse des Niederdruckverdichters eingegossen. Die Pumpen am Hilfsgeräteträger drücken das Öl zu den Verbrauchern und saugen es aus den Lagerkammern wieder ab. Im Wärmetauscher links am Verdichtergehäuse gibt das Öl Wärme an den Kraftstoff ab. Magnetstopfen sammeln Metallabrieb aus dem Öl. Bei der Wartung zeigt der Abrieb früh, ob Lager oder Zahnräder Schaden nehmen.',
  facts: [['Öltank', 'unten im Niederdruckverdichtergehäuse'], ['Ölmenge gesamt', '24,9 Liter'], ['Ölsorte', 'PWA 521 Typ II'], ['Wärmetauscher', 'Kraftstoff-Öl-Wärmetauscher, links am Verdichtergehäuse'], ['Magnetstopfen', 'Triebwerk, Getriebe, Drehstromgenerator']],
  parts: ['Öltank', 'Ölpumpen', 'Kraftstoff-Öl-Wärmetauscher', 'Ölleitungen']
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
  id: 'fuel', name: 'Kraftstoffsystem', ata: '73', color: 0xd13a3a, anchor: [1.305, 0.432, 11.47], lift: 30, label: false,
  text: 'Die Kraftstoffregeleinheit (FMU) am Hilfsgeräteträger enthält eine zweistufige Pumpe und das Dosierventil, das der Regelrechner ansteuert. Auf dem Weg wird der Kraftstoff im Wärmetauscher vom Öl vorgewärmt und gefiltert. Das Verteilventil unter dem Gasgeneratorgehäuse speist zwei Ringleitungen, an denen die zwölf Düsen der Brennkammer hängen. Jede Düse hat zwei Kreise: einen für den Start und einen zweiten für hohe Leistung. Beim Abstellen saugt ein kleiner Speicher den Rest aus den Ringleitungen ab, damit nichts nachtropft und verkokt.',
  facts: [['Kraftstoffregeleinheit (FMU)', 'am Hilfsgeräteträger, mit zweistufiger Pumpe'], ['Filter', '10 µm'], ['Verteilventil', 'unter dem Gasgeneratorgehäuse'], ['Ringleitungen', '2'], ['Düsen', '12 mit je zwei Kreisen'], ['Restspeicher', '33 cm³']],
  parts: ['Kraftstoffregeleinheit (FMU)', 'Kraftstoff-Öl-Wärmetauscher', 'Filter', 'Verteilventil', '2 Ringleitungen']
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
  id: 'ign', name: 'Zündanlage', ata: '74', color: 0xa173e0, anchor: [1.93, 0.40, 7.5], lift: 30, label: false,
  text: 'Zwei Zündkerzen ragen in das Flammrohr der Brennkammer. Jede wird von einem Zündgerät über ein abgeschirmtes Kabel mit Hochspannung versorgt. Gezündet wird nur beim Start: Bei 50 % NH schaltet die Regelung die Zündung wieder ab, die Flamme brennt dann von selbst weiter. Die Lage der Zündgeräte und Kerzen ist im Modell angenommen.',
  facts: [['Zündkerzen', '2'], ['Zündung aus', 'bei 50 % NH'], ['Steuerung', 'durch den Regelrechner']],
  parts: ['Zündgeräte', 'Zündkabel', 'Zündkerzen']
});
(function () {
  const ig = [[-0.05, 0.005], [-0.045, 0.009], [0.012, 0.009], [0.014, 0.016], [0.04, 0.016], [0.042, 0.01], [0.055, 0.01]];
  c.add(merge([boxAt(0.11, 0.05, 0.08, 1.585, 0.264, 7.6), boxAt(0.11, 0.05, 0.08, 1.585, 0.264, 4.4), latheAt(ig, 1.93, 0.345, 7.5, { ax: 'r', seg: 10 }), latheAt(ig, 1.93, 0.345, 4.5, { ax: 'r', seg: 10 })]), c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }));
  c.add(merge([pipeGeo([[1.64, 0.275, 7.6], [1.72, 0.39, 7.55], [1.85, 0.412, 7.5], [1.93, 0.405, 7.5]], 0.007, { rs: 6 }), pipeGeo([[1.64, 0.275, 4.4], [1.72, 0.39, 4.45], [1.85, 0.412, 4.5], [1.93, 0.405, 4.5]], 0.007, { rs: 6 })]), c.mp(c.color, { metal: 0.5, rough: 0.4 }));
})();

c = comp({
  id: 'bleed', name: 'Zapfluft und Abblaseventile', ata: '36 / 75', color: 0x9cc4e4, anchor: [2.0, 0.578, 1.2], lift: 40, label: false,
  text: 'Das Flugzeug bekommt Druckluft für Klimaanlage, Druckkabine und Enteisung aus dem Triebwerk. Dafür gibt es zwei Anschlüsse: einen hinter dem Niederdruckverdichter (P2.7) und einen hinter dem Hochdruckverdichter (P3). Beide münden in dieselbe Leitung. Bei hoher Leistung reicht der Niederdruckanschluss, ein Rückschlagventil sichert ihn. Bei niedriger Leistung öffnet das Absperrventil des Hochdruckanschlusses. Zwei Abblaseventile (HBOV) am Niederdruckverdichter haben eine andere Aufgabe: Sie lassen bei niedriger Leistung und bei schnellen Lastwechseln Luft ab und halten so den Verdichter von der Pumpgrenze fern. Die Lage der Ventile ist im Modell angenommen.',
  facts: [['Niederdruckanschluss', 'P2.7, mit Rückschlagventil'], ['Hochdruckanschluss', 'P3, mit Absperrventil'], ['Entnahme höchstens', '6 % (Niederdruck), 10 % (Hochdruck)'], ['Abblaseventile (HBOV)', 'an den Stationen 2.2 und 2.7'], ['Gesteuert von', 'Regelrechner (FADEC)']],
  parts: ['Niederdruckleitung mit Rückschlagventil', 'Hochdruckleitung mit Absperrventil', 'Gemeinsame Leitung zum Flugzeug', '2 Abblaseventile']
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
  id: 'propctl', name: 'Propellerregelung', ata: '61-20', color: 0x58c4dc, anchor: [1.035, 0.661, 0.68], lift: 30, label: false,
  text: 'Der Propellerregler (PEC) ist ein eigener Rechner. Er steuert die Propellerregeleinheit (PCU) am Getriebe, die den Öldruck zur Blattverstellung in der Nabe dosiert. Im Flug hält er die gewählte Drehzahl auf eine Umdrehung pro Minute genau und gleicht die Blattstellung beider Propeller ab, das senkt den Lärm in der Kabine. Eine mechanische Verbindung zum Cockpit gibt es nicht. Ein unabhängiger Überdrehzahlregler greift ein, falls der Propeller zu schnell wird. Fällt ein Triebwerk beim Start aus, bringt die Automatik den Propeller in Segelstellung, dafür steht auch eine elektrische Hilfspumpe bereit.',
  facts: [['Propellerregler (PEC)', 'elektronisch, Lage im Modell angenommen'], ['Propellerregeleinheit (PCU)', 'hydromechanisch, vom Getriebe angetrieben'], ['Drehzahlregelung', 'auf ± 1 min⁻¹ genau'], ['Phasenabgleich', 'auf ± 1° genau'], ['Überdrehzahlregler', 'mit Fliehgewichten, spricht bei rund 105 % an'], ['Hilfspumpe für Segelstellung', 'elektrisch, 28 V Gleichstrom, hinter dem Getriebe'], ['Wählbare Drehzahlen', '1 020, 900 und 850 min⁻¹']],
  parts: ['Propellerregler (PEC)', 'Propellerregeleinheit (PCU)', 'Überdrehzahlregler', 'Hilfspumpe']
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
  id: 'rgbacc', name: 'Drehstromgenerator und Hydraulikpumpe', ata: '24 / 29', color: 0x5d7fa8, anchor: [0.89, 0.616, 11.47], lift: 30, label: false,
  text: 'Zwei Geräte des Flugzeugs werden nicht vom Gasgenerator, sondern vom Untersetzungsgetriebe angetrieben und drehen deshalb mit dem Propeller: der Drehstromgenerator und die Hydraulikpumpe. Der Generator liefert Wechselstrom, dessen Frequenz mit der Propellerdrehzahl schwankt. Die Pumpe versorgt eines der Hydrauliksysteme des Flugzeugs.',
  facts: [['Lage', 'Rückseite des Untersetzungsgetriebes'], ['Antrieb', 'Getriebe, dreht mit dem Propeller'], ['Drehstromgenerator', 'eigener Magnetstopfen im Öl']],
  parts: ['Drehstromgenerator', 'Hydraulikpumpe', 'Hydraulikleitungen']
});
(function () {
  c.add(latheS([[0, 0.045], [0.004, 0.062], [0.02, 0.062], [0.024, 0.072], [0.20, 0.072], [0.21, 0.06], [0.245, 0.06], [0.255, 0.035]], 0.767, HP + 0.14, 0.17, 24), c.ms(c.color, { metal: 0.6, rough: 0.4 }));
  c.add(latheS([[0, 0.04], [0.004, 0.052], [0.018, 0.052], [0.022, 0.046], [0.11, 0.046], [0.12, 0.032], [0.15, 0.032]], 0.767, HP + 0.14, -0.17, 20), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(merge([pipeGeo([V3(0.905, 0.50, -0.2), V3(1.0, 0.46, -0.36), V3(1.3, 0.50, -0.43), V3(1.8, 0.57, -0.45)], 0.01), pipeGeo([V3(0.905, 0.535, -0.2), V3(1.0, 0.50, -0.375), V3(1.3, 0.54, -0.44), V3(1.8, 0.61, -0.455)], 0.008)]), c.mp(0x8a8f96, { metal: 0.6, rough: 0.4 }));
})();

c = comp({
  id: 'sens', name: 'Sensoren', ata: '77 / 73-21', color: 0xff4fa3, anchor: [2.09, 0.305, 0.75], lift: 34, label: false,
  text: 'Im Cockpit erscheinen für jedes Triebwerk Drehmoment (TRQ), Propellerdrehzahl (NP), Turbinenzwischentemperatur (ITT), die Drehzahlen NH und NL sowie der Kraftstoffdurchfluss. Die wichtigsten Werte werden doppelt gemessen. Die Temperatur wird nicht am Austritt der Brennkammer gemessen, wo es zu heiss wäre, sondern weiter hinten zwischen den Turbinen. Im Modell sitzt der Kranz der Fühler im Übergangskanal vor der Arbeitsturbine. Der Fühler T1.8 im Einlauf liefert dem Regelrechner die Lufttemperatur, aus der er die zulässige Leistung berechnet. Die Lage der meisten Fühler ist im Modell angenommen.',
  facts: [['T1.8', 'Einlauf, doppelter Widerstandsfühler'], ['NH-Geber', '2, magnetisch'], ['ITT-Grenze', '880 °C, kurzzeitig 920 °C'], ['Drehmomentgrenze Start', '106 %'], ['Weitere', 'NL, P3, Öltemperatur, Magnetstopfen']],
  parts: ['T1.8', 'NH-Geber', 'NL-Geber', 'Drehmomentgeber', 'ITT-Fühler', 'P3-Geber']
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
  id: 'fire', name: 'Brandmeldung', ata: '26', color: 0xff8c5a, anchor: [1.98, 0.42, 9], lift: 30, label: false,
  text: 'Dünne, mit Helium gefüllte Fühlerrohre überwachen die Brandzonen der Gondel. Wird es an einer Stelle zu heiss, steigt der Druck im Rohr und löst im Cockpit Feueralarm aus. Jedes Triebwerk hat drei Schleifen: eine für die Triebwerkszone, eine für die Zone an der Flügelvorderkante und eine für den Fahrwerkschacht. Zum Löschen stehen zwei Flaschen in der linken Flügelwurzel bereit, die sich in jedes der beiden Triebwerke entleeren lassen. Der Verlauf der Schleifen ist im Modell angenommen.',
  facts: [['Fühlerschleifen', '3 je Triebwerk'], ['Zonen', 'Triebwerk, Flügelvorderkante, Fahrwerkschacht'], ['Prinzip', 'heliumgefülltes Fühlerrohr mit Druckschalter'], ['Löschflaschen', '2, in der linken Flügelwurzel']],
  parts: ['Fühlerschleifen im Triebwerksraum', 'Anschlüsse']
});
(function () {
  const P = [pipeGeo(arc(1.98, 0.42, 7.2, 16.8, 34), 0.0035, { rs: 5 })];
  [5.35, 6.65].forEach(h => P.push(pipeGeo([[1.12, 0.385, h], [1.5, 0.42, h], [1.9, 0.455, h], [2.25, 0.42, h]], 0.0035, { rs: 5 })));
  c.add(merge(P), c.mp(c.color, { metal: 0.4, rough: 0.4 }));
  c.add(merge([boxAt(0.04, 0.02, 0.03, 1.98, 0.42, 7.15), boxAt(0.04, 0.02, 0.03, 1.10, 0.385, 5.35), boxAt(0.04, 0.02, 0.03, 1.10, 0.385, 6.65)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();
return { root, comps, byId, SPIN, GEAR, HP };
};
