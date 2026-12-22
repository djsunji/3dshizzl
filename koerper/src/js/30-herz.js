// Das Herz: aufgeschnitten (vier Räume, vier Klappen, Blut) und ganz (mit Herzkranzgefässen). Eigene Achsen: x zur linken
// Körperseite des Piloten, y nach oben, z nach vorn (zum Betrachter). Eine Einheit entspricht etwa 11 cm.
const HEART = new T.Group();
const HD = {   // Räume und Gefässe (Lichtungen)
  lvA: [0.23, 0.0, 0], lvB: [0.36, -0.5, 0], rvA: [-0.17, -0.02, 0], rvB: [0.15, -0.41, 0.02], la: [0.27, 0.35, -0.02], ra: [-0.29, 0.31, 0],
  aorta: [[0.13, -0.01, 0], [0.06, 0.15, -0.01], [0.0, 0.33, -0.02], [-0.03, 0.55, -0.03], [0.0, 0.74, -0.06], [0.12, 0.84, -0.12], [0.27, 0.79, -0.19], [0.32, 0.62, -0.23], [0.32, 0.2, -0.27], [0.32, -0.7, -0.29]],
  pa: [[-0.05, -0.03, 0.09], [-0.01, 0.13, 0.16], [0.05, 0.32, 0.17], [0.12, 0.5, 0.11], [0.17, 0.6, 0.01]],
  paL: [[0.17, 0.6, 0.01], [0.32, 0.65, -0.05], [0.72, 0.58, -0.1]], paR: [[0.17, 0.6, 0.01], [0.02, 0.6, -0.12], [-0.3, 0.58, -0.17], [-0.74, 0.52, -0.16]],
  svc: [[-0.31, 0.98, -0.03], [-0.31, 0.7, -0.03], [-0.3, 0.42, 0]], ivc: [[-0.37, -0.72, -0.14], [-0.38, -0.3, -0.13], [-0.35, 0.05, -0.08], [-0.3, 0.25, -0.02]],
  pv: [[[0.85, 0.44, -0.06], [0.55, 0.42, -0.05], [0.32, 0.37, -0.03]], [[0.85, 0.24, -0.08], [0.55, 0.28, -0.06], [0.32, 0.33, -0.03]], [[-0.74, 0.34, -0.24], [-0.3, 0.38, -0.23], [0.15, 0.37, -0.08]]],
};
const lvIn = (x, y, z) => sCap(x, y, z, HD.lvA, HD.lvB, 0.135, 0.04), rvIn = (x, y, z) => sCap(x, y, z, HD.rvA, HD.rvB, 0.145, 0.04);
const laIn = (x, y, z) => sEll(x, y, z, HD.la, [0.165, 0.115, 0.14]), raIn = (x, y, z) => sEll(x, y, z, HD.ra, [0.15, 0.17, 0.145]);
const mitral = (x, y, z) => sCap(x, y, z, [0.255, 0.28, 0], [0.235, 0.05, 0], 0.082), tricus = (x, y, z) => sCap(x, y, z, [-0.235, 0.2, 0], [-0.18, 0.04, 0], 0.09);
function lumenL(x, y, z) { let d = smin(smin(lvIn(x, y, z), laIn(x, y, z), 0.01), mitral(x, y, z), 0.04); d = Math.min(d, sPath(x, y, z, HD.aorta.slice(0, 3), 0.062)); if (y > 0.18) for (const p of HD.pv) d = Math.min(d, sPath(x, y, z, p, 0.04)); return d; }
function lumenR(x, y, z) { let d = smin(smin(rvIn(x, y, z), raIn(x, y, z), 0.01), tricus(x, y, z), 0.04); d = Math.min(d, sPath(x, y, z, HD.pa.slice(0, 3), 0.06), sPath(x, y, z, HD.svc, 0.062)); if (y < 0.32) d = Math.min(d, sPath(x, y, z, HD.ivc, 0.062)); return d; }
function heartOut(x, y, z) {
  let d = smin(sCap(x, y, z, HD.lvA, HD.lvB, 0.24, 0.115), sCap(x, y, z, HD.rvA, HD.rvB, 0.195, 0.085), 0.14);
  d = smin(d, sEll(x, y, z, HD.la, [0.2, 0.15, 0.175]), 0.05); d = smin(d, sEll(x, y, z, HD.ra, [0.185, 0.205, 0.18]), 0.05);
  return d;
}
// Klappenringe schliessen die Lücke zwischen Vorhof und Kammer mit Muskel
const heartCut = (x, y, z) => smax(Math.max(smin(heartOut(x, y, z), sEll(x, y, z, [0.02, 0.17, -0.02], [0.3, 0.09, 0.18]), 0.06), z - 0.002), -Math.min(lumenL(x, y, z), lumenR(x, y, z)), 0.008);
function cutCol(x, y, z, nx, ny, nz) {
  const a = lumenL(x, y, z), b = lumenR(x, y, z), n = Math.sin(x * 61 + Math.sin(y * 43) * 1.6) * Math.sin(y * 57 + z * 31);
  if (z > -0.012 && nz > 0.6) return n > 0.25 ? '#c25a4e' : '#b54c43';
  if (Math.min(a, b) < 0.022) return a < b ? (n > 0.3 ? '#e2877c' : '#d9766c') : (n > 0.3 ? '#a58fb8' : '#957fae');
  return n > 0.5 ? '#c47a5a' : '#a8463f';
}
// Bewegung: Innenwände rücken beim Zusammenziehen in den Raum, das ganze Herz wird etwas kleiner
const HU = { uV: { value: 0 }, uA: { value: 0 }, uIsch: { value: 0 }, uDead: { value: 0 } };
function beatMat(o, isch) {
  const m = wetMat(o);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, HU);
    s.vertexShader = 'attribute vec2 aIn; uniform float uV; uniform float uA; varying float vI;\n' + (isch ? 'attribute float aLad;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float wv = 1.0 - smoothstep(0.08, 0.2, position.y), wa = smoothstep(0.14, 0.24, position.y) * (1.0 - smoothstep(0.5, 0.6, position.y));
      transformed += normal * aIn.x * (wv * uV * 0.062 + wa * uA * 0.032);
      vec3 cc = vec3(0.12, 0.12, 0.0); transformed = mix(transformed, cc + (transformed - cc) * vec3(0.93, 0.95, 0.93), wv * uV * (1.0 - aIn.x * 0.4));
      vI = ${isch ? 'aLad' : '0.0'};`);
    s.fragmentShader = 'uniform float uIsch; uniform float uDead; varying float vI;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.14, 0.07, 0.17), vI * uIsch * 0.85);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.035, 0.05), vI * uDead * 0.9);`);
  };
  return m;
}
const H_CUT = new T.Group(), H_WHOLE = new T.Group(); HEART.add(H_CUT); HEART.add(H_WHOLE);
const LAD = [[0.05, 0.2, 0.17], [0.09, 0.1, 0.23], [0.12, -0.05, 0.24], [0.17, -0.2, 0.22], [0.24, -0.36, 0.17], [0.32, -0.5, 0.12], [0.37, -0.58, 0.04]];
const HEART_GEO = (function () {
  const cut = netz(heartCut, [-0.56, -0.7, -0.3], [0.54, 0.58, 0.04], 0.0125, cutCol, { aIn: [2, (x, y, z) => { const d = Math.min(lumenL(x, y, z), lumenR(x, y, z)); return [1 - smooth(d, 0.0, 0.05), 0]; }] });
  const lad = (x, y, z) => { let d = 1e9; for (let i = 3; i < LAD.length - 1; i++) d = Math.min(d, sCap(x, y, z, LAD[i], LAD[i + 1], 0)); return (1 - smooth(d, 0.07, 0.24)) * smooth(-y, 0.08, 0.2); };
  const conus = (x, y, z) => smin(heartOut(x, y, z), sCap(x, y, z, [-0.05, 0.0, 0.1], [-0.005, 0.17, 0.165], 0.11, 0.084), 0.07);
  const whole = netz((x, y, z) => conus(x, y, z) + 0.004 * Math.sin(x * 23 + y * 11) * Math.sin(y * 19 + z * 17), [-0.56, -0.7, -0.3], [0.54, 0.6, 0.32], 0.017,
    (x, y, z) => { const n = Math.sin(x * 37 + Math.sin(y * 29) * 2) * Math.sin(y * 41 + z * 23), fat = Math.exp(-Math.pow((y - 0.16 - x * 0.1) / 0.06, 2)); return n * 0.5 + fat * 1.2 > 0.95 ? '#c98f62' : y > 0.2 ? '#b0524a' : n > 0 ? '#b24840' : '#a9433c'; },
    { aIn: [2, () => [0, 0]], aLad: [1, lad] });
  return { cut, whole };
})();
const cutMesh = new T.Mesh(HEART_GEO.cut, beatMat({ side: T.DoubleSide })); H_CUT.add(cutMesh);
const wholeMesh = new T.Mesh(HEART_GEO.whole, beatMat({}, true)); H_WHOLE.add(wholeMesh);

/* ---------- Grosse Gefässe ---------- */
const VES = { red: '#d2262c', blue: '#3159b8' };
function vessel(pts, r, c, parent, op) {
  const m = new T.MeshPhysicalMaterial({ color: lin(c), roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25, transparent: op < 1, opacity: op, depthWrite: op >= 1, side: op < 1 ? T.DoubleSide : T.FrontSide });
  const o = new T.Mesh(new T.TubeGeometry(curveOf(pts), pts.length * 12, r, 22, false), m); parent.add(o); return o;
}
for (const [g, op] of [[H_CUT, 0.42], [H_WHOLE, 1]]) {
  const k = op < 1 ? 1 : 0;
  vessel(k ? HD.aorta.slice(2) : HD.aorta.slice(1), 0.082, VES.red, g, op);
  for (const [a, b] of [[[-0.02, 0.8, -0.07], [-0.12, 1.02, -0.06]], [[0.1, 0.88, -0.11], [0.09, 1.05, -0.1]], [[0.2, 0.85, -0.15], [0.29, 1.03, -0.14]]]) vessel([a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5), a[2]], b], 0.034, VES.red, g, op);
  vessel(HD.pa.slice(1), 0.078, VES.blue, g, op); vessel(HD.paL, 0.055, VES.blue, g, op); vessel(HD.paR, 0.055, VES.blue, g, op);
  vessel(k ? HD.svc.slice(0, 2).concat([[-0.31, 0.5, -0.02]]) : HD.svc, 0.075, VES.blue, g, op); vessel(k ? HD.ivc.slice(0, 3).concat([[-0.345, 0.15, -0.06]]) : HD.ivc, 0.075, VES.blue, g, op);
  for (const p of HD.pv) vessel(k ? [p[0], p[1], [lerp(p[1][0], p[2][0], 0.45), lerp(p[1][1], p[2][1], 0.45), lerp(p[1][2], p[2][2], 0.45)]] : p, 0.045, VES.red, g, op);
}

/* ---------- Klappen ---------- */
const LEAF = new T.MeshPhysicalMaterial({ color: lin('#f6e6cf'), roughness: 0.45, side: T.DoubleSide, clearcoat: 0.4, transparent: true, opacity: 0.96 });
// Segelklappe: zwei Segel am Ring, offen hängen sie in die Kammer, geschlossen liegen sie quer; Sehnenfäden halten sie
function avValve(c, r, tilt, anchors) {
  const g = new T.Group(); g.position.set(...c); g.rotation.z = tilt; H_CUT.add(g);
  const ring = new T.Mesh(new T.TorusGeometry(r, 0.009, 10, 40), mStd('#e9d6ba', { roughness: 0.5 })); ring.rotation.x = Math.PI / 2; g.add(ring);
  const L = [];
  for (const s of [-1, 1]) {
    // Halbkreis, am Rand befestigt, zur Mitte hin gewölbt
    const N = 14, M0 = 8, pos = [], ix = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M0; j++) { const a = -Math.PI / 2 + Math.PI * i / N, u = j / M0, w = Math.cos(a); pos.push(-(1 - Math.cos(a)) * r - u * w * r * 1.04, -0.018 * Math.sin(u * Math.PI) * w, Math.sin(a) * r * (1 - 0.12 * u)); if (i < N && j < M0) { const q = i * (M0 + 1) + j; ix.push(q, q + 1, q + M0 + 1, q + 1, q + M0 + 2, q + M0 + 1); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(ix); geo.computeVertexNormals();
    const h = new T.Group(); h.position.x = s * r; if (s < 0) h.rotation.y = Math.PI; g.add(h);
    const piv = new T.Group(); h.add(piv); piv.add(new T.Mesh(geo, LEAF));
    const tip = new T.Object3D(); tip.position.set(-r * 0.92, -0.01, 0); piv.add(tip); L.push({ piv, tip });
  }
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(anchors.length * 3 * 6), 3));
  const ln = new T.LineSegments(lg, new T.LineBasicMaterial({ color: lin('#fff2dc') })); ln.frustumCulled = false; H_CUT.add(ln);
  return { set(o, uV) {
    for (const l of L) l.piv.rotation.z = lerp(-0.04, 1.22, o);
    H_CUT.updateMatrixWorld(true); const p = lg.attributes.position, v = V(); let k = 0;
    anchors.forEach((a, i) => { for (const dz of [-0.03, 0, 0.03]) { L[i % 2].tip.getWorldPosition(v); H_CUT.worldToLocal(v); p.setXYZ(k++, v.x, v.y, v.z + dz); p.setXYZ(k++, a[0], a[1] + uV * 0.02, a[2] + dz * 0.4); } }); p.needsUpdate = true;
  } };
}
// Taschenklappe: drei Taschen im Gefäss
function slValve(c, n, r) {
  const g = new T.Group(); g.position.set(...c); g.quaternion.setFromUnitVectors(V(0, 1, 0), V(...n).normalize()); H_CUT.add(g);
  const P = [];
  for (let i = 0; i < 3; i++) {
    const h = new T.Group(); h.rotation.y = i * TAU / 3; g.add(h); const pv = new T.Group(); pv.position.x = r; h.add(pv);
    const N = 10, M0 = 6, pos = [], ix = [];
    for (let a = 0; a <= N; a++) for (let j = 0; j <= M0; j++) { const th = (a / N - 0.5) * TAU / 3, u = j / M0; pos.push((Math.cos(th) - 1) * r * (1 - u) - u * r, 0.03 * Math.sin(u * 2.2), Math.sin(th) * r * (1 - u)); if (a < N && j < M0) { const q = a * (M0 + 1) + j; ix.push(q, q + 1, q + M0 + 1, q + 1, q + M0 + 2, q + M0 + 1); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(ix); geo.computeVertexNormals(); pv.add(new T.Mesh(geo, LEAF)); P.push(pv);
  }
  return { set(o) { for (const p of P) p.rotation.z = -o * 1.25; } };
}
const VALVE = {
  mi: avValve([0.243, 0.165, -0.01], 0.084, 0.1, [[0.2, -0.27, -0.05], [0.41, -0.2, -0.05]]),
  tr: avValve([-0.21, 0.13, -0.01], 0.092, 0.22, [[-0.13, -0.27, -0.05], [0.05, -0.2, -0.05]]),
  ao: slValve([0.045, 0.19, -0.012], [-0.3, 1, 0], 0.062), pu: slValve([0.0, 0.17, 0.16], [0.25, 1, 0.1], 0.06),
};

/* ---------- Blut im Herzen: Blutkörperchen laufen im Takt durch die Räume ---------- */
const FLOWP = (function () {
  const mk = (pts) => { const c = curveOf(pts), n = 240, a = c.getSpacedPoints(n); return { a, n, near: q => { let b = 0, d = 1e9; a.forEach((p, i) => { const e = p.distanceToSquared(q); if (e < d) { d = e; b = i; } }); return b / n; } }; };
  const paths = [];
  const rv = [[-0.29, 0.31, 0.02], [-0.21, 0.12, 0], [-0.13, -0.12, 0.02], [-0.02, -0.27, 0.03], [0.0, -0.12, 0.07], [-0.02, 0.08, 0.14], [0.05, 0.32, 0.17], [0.12, 0.5, 0.11], [0.17, 0.6, 0.01]];
  const lvp = [[0.27, 0.35, 0.0], [0.245, 0.15, 0], [0.28, -0.1, 0.02], [0.31, -0.3, 0.02], [0.2, -0.1, 0.02], [0.12, 0.03, 0.01], [0.045, 0.19, -0.01]].concat(HD.aorta.slice(2));
  for (const src of [HD.svc.slice(0, 2), HD.ivc.slice(0, 3)]) for (const out of [HD.paL.slice(1), HD.paR.slice(1)]) { const p = mk(src.concat(rv, out)); paths.push({ p, side: 1, sA: p.near(V(-0.29, 0.31, 0.02)), sV: p.near(V(-0.02, -0.27, 0.03)), sO: p.near(V(0.12, 0.5, 0.11)) }); }
  for (const src of HD.pv) { const p = mk(src.slice(0, 2).concat(lvp)); paths.push({ p, side: 0, sA: p.near(V(0.27, 0.35, 0)), sV: p.near(V(0.31, -0.3, 0.02)), sO: p.near(V(0, 0.74, -0.06)) }); }
  const N = 420, im = new T.InstancedMesh(rbcGeo(14, 7), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 0.5 }), N); im.frustumCulled = false; HEART.add(im);
  const rnd = rng(77), P = [], cr = lin('#e32a2a'), cb = lin('#4a63c9');
  for (let i = 0; i < N; i++) { const q = paths[i % 2 ? Math.floor(rnd() * 4) : 4 + Math.floor(rnd() * 3)]; P.push({ q, k: Math.floor(rnd() * 2), j: rnd(), a: rnd() * TAU, r: Math.sqrt(rnd()), e: new T.Euler(rnd() * 6, rnd() * 6, rnd() * 6), w: rnd() * 2 - 1 }); im.setColorAt(i, q.side ? cb : cr); }
  const m4 = new T.Matrix4(), qt = new T.Quaternion(), sc = V(), pos = V();
  // Zeit in Schlägen → Lage auf dem Weg: Vorhof füllen, in die Kammer (Diastole), hinaus (Systole)
  function sOf(P0, tb) {
    const u = (((tb + P0.k) % 2) + 2) % 2, q = P0.q, j = P0.j;
    if (u < 1) { if (u < 0.45) return lerp(0, q.sA, smooth(u, 0.1 * j, 0.3 + 0.15 * j)); return lerp(q.sA, q.sV, smooth(u, 0.44 + 0.2 * j, 0.72 + 0.27 * j)) + (j - 0.5) * 0.05; }
    const w = u - 1; if (w < 0.4) return lerp(q.sV + (j - 0.5) * 0.05, q.sO - 0.12 * j, smooth(w, 0.05 + 0.1 * j, 0.26 + 0.12 * j)); return lerp(q.sO - 0.12 * j, 1, smooth(w, 0.35, 1.05));
  }
  return { im, set(tb, uV) {
    for (let i = 0; i < N; i++) {
      const p = P[i], s = clamp(sOf(p, tb), 0, 1), x = s * p.q.p.n, a = Math.floor(x), b = Math.min(p.q.p.n, a + 1); pos.lerpVectors(p.q.p.a[a], p.q.p.a[b], x - a);
      const y = pos.y, inV = s > p.q.sA && s < p.q.sO && y < 0.1 ? 1 : 0, wide = inV ? smooth(0.1 - y, 0, 0.12) : 0, inA = Math.exp(-Math.pow((s - p.q.sA) / 0.05, 2)), rr = p.r * (0.034 + 0.055 * wide * (1 - uV * 0.5) + 0.06 * inA);
      pos.x += Math.cos(p.a) * rr; pos.y += Math.sin(p.a) * rr * 0.8; pos.z += Math.sin(p.a * 3) * rr * 0.5;
      const e = Math.min(1, s * 18, (1 - s) * 18); sc.setScalar(0.0155 * e); qt.setFromEuler(p.e); m4.compose(pos, qt, sc); im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
  } };
})();

/* ---------- Herzkranzgefässe auf dem ganzen Herzen ---------- */
const CORO = (function () {
  const g = new T.Group(); H_WHOLE.add(g);
  const onto = p => { let [x, y, z] = p; for (let i = 0; i < 6; i++) { const d = heartOut(x, y, z), e = 0.004, gx = heartOut(x + e, y, z) - heartOut(x - e, y, z), gy = heartOut(x, y + e, z) - heartOut(x, y - e, z), gz = heartOut(x, y, z + e) - heartOut(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1, k = d - 0.008; x -= gx / l * k; y -= gy / l * k; z -= gz / l * k; } return V(x, y, z); };
  const mat = () => new T.MeshPhysicalMaterial({ color: lin('#e0312f'), roughness: 0.3, clearcoat: 0.7 });
  const tube = (pts, r0, r1, m, rf) => {
    const dense = curveOf(pts).getSpacedPoints(26).map(p => onto([p.x, p.y, p.z])), c = new T.CatmullRomCurve3(dense), n = 90, geo = new T.TubeGeometry(c, n, 1, 10, false), P = geo.attributes.position, Nn = geo.attributes.normal;
    const base = c.getSpacedPoints(n), upd = f => { for (let i = 0; i <= n; i++) { const r = lerp(r0, r1, i / n) * (f ? f(i / n) : 1); for (let j = 0; j <= 10; j++) { const k = i * 11 + j; P.setXYZ(k, base[i].x + Nn.getX(k) * r, base[i].y + Nn.getY(k) * r, base[i].z + Nn.getZ(k) * r); } } P.needsUpdate = true; };
    upd(rf); const o = new T.Mesh(geo, m); g.add(o); return { o, upd, c };
  };
  const mA = mat(), mD = mat(), lad = tube(LAD, 0.019, 0.007, mD);
  tube([[-0.04, 0.2, 0.17], [-0.17, 0.14, 0.24], [-0.32, 0.08, 0.2], [-0.4, -0.02, 0.1], [-0.3, -0.2, 0.02]], 0.018, 0.009, mA);
  tube([[-0.3, 0.08, 0.2], [-0.2, -0.12, 0.2], [-0.06, -0.3, 0.17]], 0.01, 0.004, mA);
  tube([[0.06, 0.19, 0.17], [0.2, 0.17, 0.22], [0.36, 0.13, 0.18], [0.46, 0.06, 0.05], [0.47, -0.05, -0.1]], 0.017, 0.008, mA);
  tube([[0.34, 0.12, 0.2], [0.4, -0.06, 0.17], [0.44, -0.24, 0.08]], 0.01, 0.004, mA);
  const d1 = tube([[0.115, 0.0, 0.24], [0.22, -0.08, 0.24], [0.33, -0.22, 0.19]], 0.01, 0.004, mD), d2 = tube([[0.17, -0.2, 0.22], [0.27, -0.28, 0.2], [0.36, -0.4, 0.13]], 0.008, 0.003, mD);
  const at0 = 0.2, spot = lad.c.getPointAt(at0);
  const plaque = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshPhysicalMaterial({ color: lin('#f2c94c'), roughness: 0.4, clearcoat: 0.5 })); plaque.position.copy(spot); g.add(plaque);
  let last = -1;
  return { g, spot, set(n, q) { if (Math.abs(n - last) > 0.004) { last = n; lad.upd(u => 1 - n * 0.9 * Math.exp(-Math.pow((u - at0) / 0.05, 2))); plaque.visible = n > 0.1; plaque.scale.set(0.012 + 0.012 * n, 0.017 + 0.014 * n, 0.012 + 0.012 * n); } mD.color.copy(lin('#e0312f')).lerp(lin('#4a2030'), clamp(1 - q, 0, 1) * 0.9); } };
})();

/* ---------- Schlagen ---------- */
function setHeart(tb, whole, short, dead) {
  const p = ((tb % 1) + 1) % 1, uV = R.vent(p);
  HU.uV.value = uV; HU.uA.value = R.atr(p); HU.uIsch.value = short || 0; HU.uDead.value = dead || 0;
  H_CUT.visible = !whole; H_WHOLE.visible = !!whole; FLOWP.im.visible = !whole;
  if (!whole) { const a = R.avOpen(p), s = R.slOpen(p); VALVE.mi.set(a, uV); VALVE.tr.set(a, uV); VALVE.ao.set(s); VALVE.pu.set(s); FLOWP.set(tb, uV); }
}
