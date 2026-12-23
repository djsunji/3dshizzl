// Zahnräder mit den echten Zähnezahlen und Hilfen für aufgeschnittene Drehkörper.
function halfRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ a0: Math.PI / 2, len: Math.PI, seg: 44 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
function fullRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ seg: 36 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
/* Farben: orange = vom Triebwerk gedreht, blau = mit dem Rotor verbunden, grün = Heckantrieb. Stehendes bleibt grau */
const GM = {
  eng: mStd('#e0914a', { metalness: 0.82, roughness: 0.3 }), rot: mStd('#7fa9d8', { metalness: 0.85, roughness: 0.28 }), pl: mStd('#c4d6ea', { metalness: 0.88, roughness: 0.26 }), tail: mStd('#6fbf95', { metalness: 0.8, roughness: 0.32 }),
  fix: mStd('#a3abb4', { metalness: 0.85, roughness: 0.36 }), carr: mStd('#5f86b8', { metalness: 0.75, roughness: 0.36 }), roll: mStd('#eef2f5', { metalness: 1, roughness: 0.12 }), brg: mStd('#d9dee3', { metalness: 1, roughness: 0.16 }),
  mag: castLook(mStd('#8d9a94', { metalness: 0.4, roughness: 0.55 })), magI: castLook(mStd('#b9b7a4', { metalness: 0.25, roughness: 0.62 }), 0.6), mark: mStd('#e23a2c', { roughness: 0.4, metalness: 0.1 }), rub: MATS.rubber,
};
GM.mag.side = GM.magI.side = T.DoubleSide;
/* Stirnrad, Achse y, ein Zahn bei Azimut 0 (x = cos, z = −sin: rotation.y dreht in positiver Richtung) */
function spur(r, N, w, mat, o) {
  o = o || {}; const m = 2 * r / N, s = new T.Shape(), P = [[-0.5, -1.15], [-0.36, -1.15], [-0.25, 0], [-0.12, 0.95], [0.12, 0.95], [0.25, 0], [0.36, -1.15]];
  for (let i = 0; i < N; i++) for (const [q, d] of P) { const a = (i + q) / N * TAU, k = r + d * m; if (!i && q === -0.5) s.moveTo(k * Math.cos(a), k * Math.sin(a)); else s.lineTo(k * Math.cos(a), k * Math.sin(a)); }
  if (o.bore) { const h = new T.Path(); h.absarc(0, 0, o.bore, 0, TAU, true); s.holes.push(h); }
  const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 40 }); g.translate(0, 0, -w / 2); g.rotateX(-Math.PI / 2); const M0 = new T.Mesh(g, mat); shadow(M0); return M0;
}
/* Hohlrad (Zähne innen), Achse y, nur über den Bogen a0 … a1 (Azimut). Ein Zahn bei Azimut 0 */
function ringGear(r, N, w, ro, mat, a0, a1) {
  const m = 2 * r / N, s = new T.Shape(), i0 = Math.ceil(a0 / TAU * N), i1 = Math.floor(a1 / TAU * N), full = a1 - a0 > TAU - 0.01, P = [[-0.5, 1.15], [-0.36, 1.15], [-0.25, 0], [-0.12, -0.95], [0.12, -0.95], [0.25, 0], [0.36, 1.15]], pts = [];
  for (let i = i0; i < (full ? i0 + N : i1); i++) for (const [q, d] of P) { const a = (i + q) / N * TAU, k = r + d * m; pts.push([k * Math.cos(a), k * Math.sin(a)]); }
  if (full) { s.absarc(0, 0, ro, 0, TAU, false); const h = new T.Path(); pts.reverse().forEach((p, i) => i ? h.lineTo(p[0], p[1]) : h.moveTo(p[0], p[1])); s.holes.push(h); }
  else { const b0 = (i0 - 0.5) / N * TAU, b1 = (i1 - 0.64) / N * TAU; s.moveTo(ro * Math.cos(b0), ro * Math.sin(b0)); s.absarc(0, 0, ro, b0, b1, false); pts.reverse().forEach(p => s.lineTo(p[0], p[1])); }
  const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 120 }); g.translate(0, 0, -w / 2); g.rotateX(-Math.PI / 2); const M0 = new T.Mesh(g, mat); shadow(M0); return M0;
}
/* Kegelradpaar: Achsen a1, a2 (von der gemeinsamen Spitze aus). Liefert Kegelwinkel, Lage der Berührlinie und den Drehwinkel des zweiten Rads, damit die Zähne ineinander greifen */
function bevelPair(a1, a2, N1, N2) {
  a1 = a1.clone().normalize(); a2 = a2.clone().normalize(); const c = a1.dot(a2), Si = Math.acos(clamp(c, -1, 1)), d1 = Math.atan2(Math.sin(Si), N2 / N1 + c), d2 = Si - d1, pe = a2.clone().addScaledVector(a1, -c).normalize(), L = a1.clone().multiplyScalar(Math.cos(d1)).addScaledVector(pe, Math.sin(d1));
  const q1 = new T.Quaternion().setFromUnitVectors(YY, a1), q2 = new T.Quaternion().setFromUnitVectors(YY, a2), az = q => { const l = L.clone().applyQuaternion(q.clone().invert()); return Math.atan2(-l.z, l.x); }, t1 = az(q1), t2 = az(q2), s = Math.sign(a1.clone().cross(L).dot(a2.clone().cross(L)));
  return { d1, d2, q1, q2, L, s, ratio: s * N1 / N2, to2: p => t2 + (s * N1 * (p - t1) + Math.PI) / N2, to1: p => t1 + (s * (N2 * (p - t2) - Math.PI)) / N1 };
}
/* Kegelrad mit Bogenverzahnung: Spitze im Ursprung, Achse y. Ro äussere Kegellänge, F Zahnbreite, tw Verdrehung der Zähne innen gegen aussen */
function bevelGear(N, d, Ro, F, tw, mat, o) {
  o = o || {}; const g = new T.Group(), rp = Ro * Math.sin(d), m = 2 * rp / N, P = [[-0.5, -1.1], [-0.35, -1.1], [-0.25, 0], [-0.13, 0.85], [0.13, 0.85], [0.25, 0], [0.35, -1.1]], K = P.length, NS = 5, pos = [], idx = [], n = N * K, cd = Math.cos(d), sd = Math.sin(d);
  const pt = (i, u) => { const p = P[i % K], a = (Math.floor(i / K) + p[0]) / N * TAU + tw * u, Rr = Ro - F * u, h = p[1] * m * Rr / Ro, r = Rr * sd + h * cd, y = Rr * cd - h * sd; return [r * Math.cos(a), y, -r * Math.sin(a)]; };
  // jede Flanke mit eigenen Ecken, damit die Kanten scharf bleiben
  for (let i = 0; i < n; i++) for (let k = 0; k < NS; k++) { const b = pos.length / 3; pos.push(...pt(i, k / NS), ...pt((i + 1) % n, k / NS), ...pt((i + 1) % n, (k + 1) / NS), ...pt(i, (k + 1) / NS)); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  // Stirnflächen der Zähne
  for (const u of [0, 1]) for (let i = 0; i < N; i++) { const b = pos.length / 3; for (let q = 1; q < K; q++) pos.push(...pt(i * K + q, u)); for (let q = 1; q < K - 2; q++) u ? idx.push(b, b + q, b + q + 1) : idx.push(b, b + q + 1, b + q); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); const dm = o.ds || (mat.userData.ds = mat.userData.ds || Object.assign(mat.clone(), { side: T.DoubleSide })), t = new T.Mesh(G, dm); shadow(t); g.add(t);
  const q = (Rr, h) => [Rr * sd + h * cd, Rr * cd - h * sd], de = -1.1 * m, ri = Ro - F, th = o.th || 0.2; g.add(rev([q(Ro, de), q(ri, de * ri / Ro), q(ri, de - th), q(Ro, de - th)], mat, { seg: 90 })); g.q = q; return g;
}
/* Wälzlager: Ringe und Rollen oder Kugeln, Achse y */
function bearing(ri, ro, w, n, o) {
  o = o || {}; const g = new T.Group(), rm = (ri + ro) / 2, d = (ro - ri) * 0.52, e = (ro - ri) * 0.2, c = o.cut || {}; g.add(rev([[ri, -w / 2], [ri + e, -w / 2], [ri + e, w / 2], [ri, w / 2]], GM.brg, Object.assign({ seg: 50 }, o.inCut ? c : {}))); g.add(rev([[ro - e, -w / 2], [ro, -w / 2], [ro, w / 2], [ro - e, w / 2]], GM.brg, Object.assign({ seg: 50 }, c)));
  const im = new T.InstancedMesh(o.balls ? new T.SphereGeometry(d / 2, 14, 10) : new T.CylinderGeometry(d / 2, d / 2, w * 0.8, 12), GM.roll, n), q = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * TAU; q.position.set(rm * Math.cos(a), 0, rm * Math.sin(a)); q.updateMatrix(); im.setMatrixAt(i, q.matrix); } im.castShadow = true; g.add(im); g.cage = im; return g;
}
const frameAt = (parent, p, q) => { const g = new T.Group(); g.position.copy(p); if (q) g.quaternion.copy(q); parent.add(g); return g; };
const spinIn = g => { const s = new T.Group(); g.add(s); return s; };
/* Drehpfeil: Bogen um y mit Spitze */
function turnArrow(parent, r, col, len, t) { const g = group(parent), m = mStd(col, { emissive: col, emissiveIntensity: 0.35, roughness: 0.4 }), L = len || 1.6; const a = new T.Mesh(new T.TorusGeometry(r, t || 0.06, 10, 40, L), m); a.rotation.x = -Math.PI / 2; g.add(a); const h = mesh(new T.ConeGeometry((t || 0.06) * 2.8, (t || 0.06) * 7, 16), m, g); h.position.set(r * Math.cos(L), 0, -r * Math.sin(L)); h.quaternion.setFromUnitVectors(YY, V(-Math.sin(L), 0, -Math.cos(L))); return g; }
