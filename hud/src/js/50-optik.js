// Ansicht «Optics»: gläserner Kopf am Augenpunkt, Kopfbereich (eyebox) und Lichtstrahlen vom Projektor über den Combiner ins Auge.
// Kopfform aus informationsverarbeitung/ (gleiche Formel, gröberes Netz).
const OPTG = new T.Group(); OPTG.visible = false; cabScene.add(OPTG);
let headG = null, boxG = null, RAYS = null;
function buildHead() {
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }, smax = (a, b, k) => -smin(-a, -b, k);
  const sEll = (x, y, z, c, r) => { const X = (x - c[0]) / r[0], Y = (y - c[1]) / r[1], Q = (z - c[2]) / r[2], k0 = Math.hypot(X, Y, Q), k1 = Math.hypot(X / r[0], Y / r[1], Q / r[2]); return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
  const sCap = (x, y, z, a, b, ra, rb) => { const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], pa = [x - a[0], y - a[1], z - a[2]], h = clamp((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2), 0, 1); return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - (ra + (rb - ra) * h); };
  const f = (x, y, z) => {
    const q = Math.abs(z); let d = sEll(x, y, z, [0.42, 0.72, 0], [1.78, 1.5, 1.34]);
    d = smin(d, sEll(x, y, z, [-0.62, 0.62, 0], [1.02, 1.2, 1.12]), 0.5); d = smin(d, sEll(x, y, z, [-0.68, -0.36, 0], [0.96, 1.1, 0.98]), 0.45); d = smin(d, sEll(x, y, q, [-0.86, -0.3, 0.6], [0.5, 0.36, 0.32]), 0.3);
    d = smin(d, sCap(x, y, q, [0.2, -0.82, 0.86], [-0.95, -1.42, 0.3], 0.16, 0.24), 0.4); d = smin(d, sEll(x, y, z, [-1.22, -1.36, 0], [0.36, 0.28, 0.4]), 0.3); d = smin(d, sEll(x, y, q, [-1.36, 0.58, 0.42], [0.3, 0.11, 0.42]), 0.24);
    d = smax(d, -sEll(x, y, q, [-1.74, 0.22, 0.56], [0.3, 0.2, 0.32]), 0.16); d = smin(d, sCap(x, y, z, [-1.52, 0.44, 0], [-1.94, -0.2, 0], 0.07, 0.12), 0.18); d = smin(d, sEll(x, y, z, [-1.88, -0.27, 0], [0.17, 0.12, 0.15]), 0.1); d = smin(d, sEll(x, y, z, [-1.52, -0.78, 0], [0.2, 0.15, 0.34]), 0.09);
    d = smin(d, sEll(x, y, q, [0.37, -0.04, 1.33], [0.23, 0.4, 0.08]), 0.08);
    return smin(d, sCap(x, y, z, [0.62, -0.9, 0], [0.92, -2.7, 0], 0.8, 0.84), 0.4);
  };
  // Oberfläche: von der Achse aus nach aussen gesucht (Kopf ist sternförmig genug um die Mitte)
  const NU = 72, NV = 54, pos = [], idx = [], c = [0.05, 0.1, 0];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const a = i / NU * TAU, b = -Math.PI / 2 + j / NV * Math.PI, d = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]; let lo = 0.6, hi = 3.4; for (let r = 3.4; r > 0.6; r -= 0.08) if (f(c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r) < 0) { lo = r; hi = r + 0.08; break; } for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; if (f(c[0] + d[0] * m, c[1] + d[1] * m, c[2] + d[2] * m) < 0) lo = m; else hi = m; } pos.push(c[0] + d[0] * lo, c[1] + d[1] * lo, c[2] + d[2] * lo); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i; idx.push(a, a + NU + 1, a + 1, a + 1, a + NU + 1, a + NU + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  headG = new T.Group();
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 vN; varying vec3 vP; varying float vY; void main(){ vY = position.y; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vP; varying float vY; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vP))); gl_FragColor = vec4(mix(vec3(0.35, 0.55, 0.85), vec3(0.85, 0.94, 1.0), f), (0.16 + 0.7 * pow(f, 2.2)) * smoothstep(-2.4, -1.4, vY)); }' }));
  // Kopf schaut in seinen Einheiten nach −x; im Flugzeug ist vorn +x
  m.scale.set(-0.0625, 0.0625, 0.0625); m.position.set(-1.5 * 0.0625, -0.2 * 0.0625, 0); m.renderOrder = 55; headG.add(m);
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.0125, 20, 14), new T.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.25 })); e.position.set(-0.008, 0, s * 0.031); headG.add(e); const i = new T.Mesh(new T.CircleGeometry(0.0055, 20), new T.MeshBasicMaterial({ color: 0x27405f })); i.position.set(0.0052, 0, s * 0.031); i.rotation.y = Math.PI / 2; headG.add(i); }
  OPTG.add(headG);
  const B = HZ.OPT.box, bg = new T.BoxGeometry(B[2], B[1], B[0]); boxG = new T.Group(); boxG.position.copy(EYE);
  const bm = new T.Mesh(bg, new T.MeshBasicMaterial({ color: 0xffd640, transparent: true, opacity: 0.14, depthWrite: false })); bm.renderOrder = 56; boxG.add(bm, new T.LineSegments(new T.EdgesGeometry(bg), new T.LineBasicMaterial({ color: 0xffd640 }))); OPTG.add(boxG);
  RAYS = tubes(2.2, 0); RAYS.renderOrder = 58; RAYS.material.depthTest = false; OPTG.add(RAYS);
}
const RAYCOL = ['#ff6bb0', '#43ff86', '#5bc8ff'];
function updRays() {
  if (!RAYS) return;
  const z = EYE.z, L = [], fields = [2, -7, -16], bo = [-0.024, 0, 0.024];
  headG.position.copy(EYE).add(V(0, S.ey, S.ex));
  fields.forEach((el, k) => {
    const d = DIR(0, el), src = APER.clone().addScaledVector(COMB.u, (k - 1) * 0.028);
    if (S.optic === 'paint') { const q = onComb(EYE, d); bo.forEach(b => { const e = EYE.clone().add(V(0, b, 0)); L.push({ p: [q, e], c: RAYCOL[k], a: 0.95 }); }); return; }
    bo.forEach(b => { const e = EYE.clone().add(V(0, b, 0)), q = onComb(e, d); L.push({ p: [src, q], c: RAYCOL[k], a: 0.6 }, { p: [q, e.clone().addScaledVector(d, -0.035)], c: RAYCOL[k], a: 1 }); if (k === 1) L.push({ p: [q, q.clone().addScaledVector(d, 0.75)], c: '#ffffff', a: 0.6, dash: 12 }); });
  });
  RAYS.geometry = tubeGeo(L, RAYS.geometry);
}

/* ---------- Aussenansichten: Längsachse, Flugweg, Zielpunkt, Gleitweg ---------- */
const VEC = tubes(3.2, 0.12); VEC.renderOrder = 14; scene.add(VEC);
const PATH = tubes(2, 0.35); PATH.renderOrder = 12; scene.add(PATH);
{ const p = []; for (let d = -190; d <= 6000; d += 200) p.push(posOf(d, 0, HZ.pathH(d))); PATH.geometry = tubeGeo([{ p, c: '#d6246e', a: 0.85, dash: 40 }]); }
const VE = { nose: V(0, 0, 0), axis: V(0, 0, 0), path: V(0, 0, 0), hor: V(0, 0, 0), aim: V(0, 0, 0), hit: false };
const wdir = (trk, el) => { const h = (R14.qfu + trk) * DEG; return V(Math.sin(h) * Math.cos(el * DEG), Math.sin(el * DEG), -Math.cos(h) * Math.cos(el * DEG)); };
function updVectors(st) {
  const n = VE.nose.copy(own.position), L = S.view === 'side' ? 0.032 : 0.05, a = wdir(st.psi, st.th), p = wdir(st.trk, st.fpa), h = wdir(st.psi, 0);
  VE.axis.copy(n).addScaledVector(a, L); VE.path.copy(n).addScaledVector(p, L); VE.hor.copy(n).addScaledVector(h, L);
  const l = []; if (S.view === 'side') l.push({ p: [n.clone(), VE.hor.clone()], c: '#8fa3bd', a: 0.9, dash: 14 });
  l.push({ p: [n.clone(), VE.axis.clone()], c: '#ffb020', a: 1 }, { p: [n.clone(), VE.path.clone()], c: '#1fd866', a: 1 });
  const head = (e, d, c) => { const s = d.clone().cross(V(0, 1, 0)).normalize().cross(d), k = 0.0022, q = S.view === 'side' ? s : d.clone().cross(V(0, 1, 0)).normalize(); for (const u of [-1, 1]) l.push({ p: [e.clone(), e.clone().addScaledVector(d, -k * 1.7).addScaledVector(q, u * k)], c, a: 1 }); };
  head(VE.axis, a, '#ffb020'); head(VE.path, p, '#1fd866');
  VE.hit = false;
  if (S.view === 'chase' && !st.onG && st.fpa < -0.3) {   // wo der Flugweg den Boden trifft
    let x = n.clone(); for (let i = 0; i < 400; i++) { x.addScaledVector(p, 0.02); if (x.y < terrKm(x.x, -x.z) + 0.0003) { VE.hit = true; break; } }
    if (VE.hit) { VE.aim.copy(x); const r = 0.03, c = []; for (let i = 0; i <= 28; i++) { const q = i / 28 * TAU, X = x.x + r * Math.cos(q), Zz = x.z + r * Math.sin(q); c.push(V(X, terrKm(X, -Zz) + 0.0008, Zz)); } l.push({ p: [n.clone(), x.clone()], c: '#1fd866', a: 0.55, dash: 30 }, { p: c, c: '#1fd866', a: 1 }); }
  }
  VEC.geometry = tubeGeo(l, VEC.geometry);
}
