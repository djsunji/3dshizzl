// Bausteine für jede Flügeloberseite: abgerissene Zone als rote Haut, Wollfäden, Wirbelbleche, gewundene Rauchfäden, Oberflächenströmung.
// Eine Oberseite ist eine Funktion pt(u, x) → Punkt: u 0 … 1 über die Spannweite, x 0 … 1 Anteil der Tiefe.
/*FAEDEN*/
/*WAKE*/
const idm = (x, y, z) => [x, y, z];
const frameAt = (pt, u, x) => { const e = 0.012, a = pt(u, clamp(x - e, 0.004, 0.99)), b = pt(u, clamp(x + e, 0.004, 0.99)), c = pt(clamp(u - 0.01, 0, 1), x), d = pt(clamp(u + 0.01, 0, 1), x), t = b.sub(a).normalize(), s = d.sub(c).normalize(), n = s.clone().cross(t).normalize(); if (n.y < 0) n.negate(); return { t, s, n }; };
/* ---------- Rote Haut: hinter dem Anteil f(u) der Tiefe ist die Strömung abgerissen ---------- */
function sepSkin(parent, pt, o) {
  o = o || {}; const NU = o.nu || 40, NX = 36, N = 96, d = new Uint8Array(N * 4).fill(255), tx = new T.DataTexture(d, N, 1, T.RGBAFormat); tx.minFilter = tx.magFilter = T.LinearFilter; tx.needsUpdate = true;
  const m = new T.ShaderMaterial({ uniforms: { uF: { value: tx }, uT: FL.t, uS: { value: o.scale || 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'attribute vec2 aV; varying vec2 v; varying vec3 q; void main(){ v = aV; q = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 v; varying vec3 q; uniform sampler2D uF; uniform float uT, uS;
float wh(vec2 p){ vec3 k = fract(vec3(p.xyx) * 0.1031); k += dot(k, k.yzx + 33.33); return fract((k.x + k.y) * k.z); }
float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1, 0)), f.x), mix(wh(i + vec2(0, 1)), wh(i + vec2(1, 1)), f.x), f.y); }
void main(){ float f = texture2D(uF, vec2(v.x, 0.5)).r; vec2 p = q.xz * uS; float e = f * 1.03 + 0.05 * (wn(vec2(p.y * 7.0, uT * 2.2)) - 0.5); float k = smoothstep(e - 0.025, e + 0.045, v.y) * (1.0 - smoothstep(0.93, 0.985, f)); if (k < 0.01) discard;
  vec2 w0 = p * 7.0 + vec2(uT * 1.6, 0.0); w0 += 1.6 * vec2(wn(w0 * 0.7 + uT * 0.5), wn(w0 * 0.7 + 17.0 - uT * 0.4)); float n1 = 0.55 * wn(w0) + 0.30 * wn(mat2(1.6, 1.2, -1.2, 1.6) * w0) + 0.15 * wn(mat2(3.0, -2.6, 2.6, 3.0) * w0);
  vec3 c = mix(vec3(0.62, 0.05, 0.09), vec3(0.97, 0.36, 0.16), smoothstep(0.22, 0.78, n1)); c = mix(vec3(1.0, 0.62, 0.30), c, smoothstep(e, e + 0.10, v.y)); gl_FragColor = vec4(c, 0.86 * k); }` });
  const me = new T.Mesh(new T.BufferGeometry(), m); me.renderOrder = 3; parent.add(me);
  me.build = pt1 => { const P = [], A = [], I = []; for (let i = 0; i <= NU; i++) for (let k = 0; k <= NX; k++) { const u = i / NU, x = 0.01 + 0.985 * k / NX, p = pt1(u, x), n = frameAt(pt1, u, x).n; p.addScaledVector(n, o.off || 0.003); P.push(p.x, p.y, p.z); A.push(u, x); if (i < NU && k < NX) { const a = i * (NX + 1) + k; I.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); } } me.geometry.dispose(); const g = me.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aV', new T.Float32BufferAttribute(A, 2)); g.setIndex(I); };
  me.set = f => { for (let i = 0; i < N; i++) d[i * 4] = Math.round(255 * clamp(f(i / (N - 1)), 0, 1)); tx.needsUpdate = true; }; me.build(pt); return me;
}
/* ---------- Wollfäden: dünner Faden mit einem Klebepunkt am Anfang ---------- */
function tuftGeo(r, L) { const a = new T.CylinderGeometry(r * 0.35, r * 0.85, 1, 6).translate(0, 0.5, 0), b = new T.SphereGeometry(r * 1.35, 8, 6).scale(1, 1 / L, 1), g = new T.BufferGeometry(), na = a.attributes.position.count; for (const k of ['position', 'normal']) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], 3)); g.setIndex([...a.index.array, ...[...b.index.array].map(i => i + na)]); return g; }
// Vortilon: gerundete Platte unter der Nase, ragt vor die Vorderkante. m([Anteil der Tiefe, Höhe]) → Punkt der Form
function vortShape(m) { const s = new T.Shape(), M2 = (x, y) => { const p = m([x, y]); return [p.x, p.y]; }; s.moveTo(...M2(0.06, -0.012)); s.lineTo(...M2(-0.005, 0.004)); s.quadraticCurveTo(...M2(-0.10, 0.004), ...M2(-0.165, -0.040)); s.quadraticCurveTo(...M2(-0.205, -0.070), ...M2(-0.165, -0.098)); s.quadraticCurveTo(...M2(-0.13, -0.118), ...M2(-0.05, -0.118)); s.lineTo(...M2(0.13, -0.108)); s.quadraticCurveTo(...M2(0.24, -0.098), ...M2(0.31, -0.035)); s.lineTo(...M2(0.30, -0.020)); s.closePath(); return s; }
function makeTufts(parent, NU, NC, L, r) {
  const im = new T.InstancedMesh(tuftGeo(r, L), mStd('#1b2a40', { roughness: 0.85, envMapIntensity: 0.4 }), NU * NC), A = []; im.frustumCulled = false; parent.add(im); const m4 = new T.Matrix4(), q = new T.Quaternion(), s = V(1, L, 1), up = V(0, 1, 0), d = V(0, 0, 0);
  im.build = (pt, x0, x1) => { A.length = 0; for (let i = 0; i < NU; i++) for (let j = 0; j < NC; j++) { const u = (i + 0.5) / NU, x = lerp(x0 || 0.12, x1 || 0.93, j / (NC - 1)), f = frameAt(pt, u, x); A.push({ u, x, p: pt(u, x).addScaledVector(f.n, r * 1.2), f, ph: i * 7.3 + j * 13.7 }); } };
  // f(u): Anteil der Tiefe mit anliegender Strömung, dr(u, x): Neigung zur Seite
  im.step = (t, f, dr) => { A.forEach((a, k) => { const off = a.x > f(a.u) + 0.01, w = a.ph; let b = 1, n = 0.06, z = 0.05 * Math.sin(t * 17 + w) + (dr ? dr(a.u, a.x) : 0); if (off) { b = Math.sin(t * 11 + w) * 0.9 - 0.25; n = 0.45 + 0.4 * Math.sin(t * 14.3 + w * 2); z = Math.sin(t * 9.1 + w * 1.7); } d.set(0, 0, 0).addScaledVector(a.f.t, b).addScaledVector(a.f.n, n).addScaledVector(a.f.s, z).normalize(); im.setMatrixAt(k, m4.compose(a.p, q.setFromUnitVectors(up, d), s)); }); im.count = A.length; im.instanceMatrix.needsUpdate = true; };
  return im;
}
/* ---------- Wirbelbleche: kleine Platten, vorn niedrig, hinten hoch. L: [{ p, n: Normale, t: nach hinten, yaw, l, h }] ---------- */
function makeVanes(parent, N, mat) {
  const sh = new T.Shape(); sh.moveTo(0, -0.05); sh.lineTo(1, -0.05); sh.lineTo(1, 0.94); sh.lineTo(0.94, 1); sh.lineTo(0.80, 1); sh.lineTo(0, 0.22); sh.closePath(); const g = new T.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5), im = new T.InstancedMesh(g, mat, N); im.frustumCulled = false; im.castShadow = true; parent.add(im);
  const m4 = new T.Matrix4(), b = new T.Matrix4(), z = V(0, 0, 0);
  im.set = L => { L.slice(0, N).forEach((v, i) => { const t = v.t.clone().applyAxisAngle(v.n, v.yaw), s = z.copy(t).cross(v.n); b.makeBasis(t.multiplyScalar(v.l), v.n.clone().multiplyScalar(v.h), s.clone().multiplyScalar(v.w || v.l * 0.05)); im.setMatrixAt(i, m4.copy(b).setPosition(v.p)); }); im.count = Math.min(N, L.length); im.instanceMatrix.needsUpdate = true; shadows(); };
  return im;
}
/* ---------- Gewundener Faden um eine Bahn: path(u) → { p, n, s }, r(u) Radius, w Windungen, sg Drehsinn ---------- */
const HQ = new Float32Array(200 * 4);
function helix(L, i, path, r, w, sg, a0, c, al, bu) { const M = L.M; for (let j = 0; j < M; j++) { const u = j / (M - 1), q = path(u), R0 = r(u), a = a0 + sg * u * w * TAU; HQ[j * 4] = q.p.x + R0 * (Math.cos(a) * q.s.x + Math.sin(a) * q.n.x); HQ[j * 4 + 1] = q.p.y + R0 * (Math.cos(a) * q.s.y + Math.sin(a) * q.n.y); HQ[j * 4 + 2] = q.p.z + R0 * (Math.cos(a) * q.s.z + Math.sin(a) * q.n.z); HQ[j * 4 + 3] = bu ? bu(u) : 0; } L.put(i, HQ, 0, M, c, al, idm, 0.25); }
/* ---------- Oberflächenströmung am Pfeilflügel: Luft nahe der Haut wandert zur Spitze, ein Zaun hält sie auf ---------- */
// o: { pt(t, x), hs: halbe Spannweite, c(t): Tiefe, cuts: [t …], k: Stärke der Drift, f(t): anliegender Anteil, off }
function streaks(L, i0, n, o) {
  const M = L.M; for (let i = 0; i < n; i++) { const row = i % 2, t0 = lerp(0.06, row ? 0.90 : 0.97, ((i >> 1) + 0.5 * row) / (n / 2 - 0.5)), x0 = row ? 0.40 : 0.05; let t = t0, k = 0; const next = o.cuts.find(c => c > t0 + 0.004) || 2;
    for (let j = 0; j < M; j++) { const x = lerp(x0, 0.985, j / (M - 1)), f = o.f(t), tn = o.k * (0.12 + 1.15 * smooth(x, 0.12, 1)) * (o.kt ? o.kt(t) : 1); if (j) t += (x > f ? 0.35 : 1) * tn * o.c(t) / o.hs * (0.985 - x0) / (M - 1); t = Math.min(t, next - 0.012, 0.995); const p = o.pt(t, x); HQ[k * 4] = p.x; HQ[k * 4 + 1] = p.y + o.off; HQ[k * 4 + 2] = p.z; HQ[k * 4 + 3] = x > f ? 0.7 * smooth(x, f, f + 0.1) : 0; k++; }
    L.put(i0 + i, HQ, 0, k, row ? '#ff8a1f' : '#1d5fe0', 0.95, idm, 0.12); }
}
