// A350-900 auf dem Globus, HF-Strahl durch D- und F-Schicht, Schnitt der Ionosphäre, Satellitenfunk, GPS-Signale.

/* ---------- Flugzeug ---------- */
const AC350 = (() => {
  const B = window.makeA350900(T, renderer, { srgb: false }), root = new T.Group(); root.add(B.ROOT); B.ROOT.position.x = 34; B.ROOT.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
  const es = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), c = [], top = new T.Color('#dfeaff'), mid = new T.Color('#9ab2d0'), bot = new T.Color('#2c3d58'), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = y > 0 ? top.clone().lerp(mid, 1 - y) : mid.clone().lerp(bot, Math.min(1, -y * 1.6)); c.push(k.r, k.g, k.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const pm = new T.PMREMGenerator(renderer), env = pm.fromScene(es, 0.04).texture; pm.dispose(); B.ROOT.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = 1.2; m.needsUpdate = true; } }); });
  scene.add(root); return { root, B };
})();
const _f = V(0, 0, 0), _r = V(0, 0, 0), _u = V(0, 0, 0), _m = new T.Matrix4(); let acLL = null, acTr = 0;
const pxU = p => camera.position.distanceTo(p) * 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight);   // Einheiten je Pixel
function placePlane(ll, tr, px) {
  acLL = ll; AC350.root.visible = !!ll; if (!ll) return; acTr = tr; const p = posOf(ll, 0).setLength(RAC); _u.copy(p).normalize(); const s = clamp(pxU(p) * px / 66, 0.0012, 0.05);
  _f.copy(dirOf(ll, tr)); _r.crossVectors(_f, _u).normalize(); _m.makeBasis(_f, V(0, 0, 0).crossVectors(_r, _f), _r); AC350.root.quaternion.setFromRotationMatrix(_m); AC350.root.scale.setScalar(s); AC350.root.position.copy(p).addScaledVector(_u, s * 6); AC350.root.updateMatrixWorld();
}
/* ---------- Bodenstation: Mast ---------- */
const mast = (() => { const g = new T.Group(), w = new T.MeshStandardMaterial({ color: 0xf2f5f9, roughness: 0.6, emissive: 0x556070 }), r = new T.MeshStandardMaterial({ color: 0xff5a4a, roughness: 0.6, emissive: 0x802018 }), add = (G, m, p, q) => { const x = new T.Mesh(G, m); x.position.set(...p); if (q) x.rotation.set(...q); g.add(x); };
  for (const x of [-0.55, 0.55]) { for (let i = 0; i < 5; i++) add(new T.CylinderGeometry(0.035, 0.04, 0.3, 8), i % 2 ? w : r, [x, 0.15 + i * 0.3, 0]); add(new T.CylinderGeometry(0.16, 0.2, 0.05, 16), w, [x, 0.02, 0]); } for (const y of [1.45, 1.1]) add(new T.CylinderGeometry(0.012, 0.012, 1.1, 6), w, [0, y, 0], [0, 0, Math.PI / 2]); add(new T.BoxGeometry(0.4, 0.22, 0.3), w, [0, 0.11, 0.35]); add(new T.BoxGeometry(0.44, 0.05, 0.34), r, [0, 0.24, 0.35]); scene.add(g); return g; })();
function placeMast(ll) { mast.visible = !!ll; if (!ll) return; const p = posOf(ll, 0); mast.position.copy(p); mast.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); mast.scale.setScalar(clamp(pxU(p) * 30, 0.004, 0.6)); }

/* ---------- HF-Strahl ---------- */
let link = null, rayM = null, rayKey = '', lostP = null, wallG = null;
const drop = m => { if (!m) return; m.parent && m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); const i = SEGS.indexOf(m); if (i >= 0) SEGS.splice(i, 1); };
// Punkt eines Sprungs: s von 0 bis 1 über den Boden, Höhe des geraden Strahls bis zur F-Schicht und zurück
function hopH(d, s) { const A = hopAng(d), a = Math.min(s, 1 - s) * d / RKM; return RKM * Math.cos(A.el) / Math.cos(A.el + a) - RKM; }
function buildLink(e) {
  const w = WAYS[S.way], key = [S.way, S.f, e.utc.toFixed(2), Math.log10(e.xf).toFixed(2), Math.sqrt(e.J).toFixed(1), e.kp.toFixed(1), e.dep.toFixed(2)].join(); if (key === rayKey) return; rayKey = key;
  const L = link = hfLink(w.ac, w.ll, S.f, e), segs = [], N = 40; let loss = 0, t = 0; lostP = null; drop(rayM);
  const cc = x => '#' + new T.Color(COL.good).lerp(new T.Color(COL.weak), smooth(x, 4, 16)).lerp(new T.Color(COL.lost), smooth(x, 16, 32)).multiplyScalar(x > LOST ? 0.25 : 1).getHexString();
  outer: for (let i = 0; i < L.n; i++) for (let k = 0; k < N; k++) {
    const s0 = k / N, s1 = (k + 1) / N, P = s => { const p = posOf(slerpLL(w.ac, w.ll, (i + s) / L.n), hopH(L.d, s)); if (i === 0 && s < 0.02) p.setLength(RAC + 0.01); return p; }, a = P(s0), b = P(s1), h = (hopH(L.d, s0) + hopH(L.d, s1)) / 2;
    if (h > 55 && h < 95) { const u = s0 < 0.5 ? L.H[i].a1 : L.H[i].a2, dh = Math.abs(hopH(L.d, s1) - hopH(L.d, s0)); loss += u * Math.min(1, dh / 40); }
    if (L.how === 'lost' && loss >= LOST) { lostP = a.clone(); break outer; }
    segs.push([a.x, a.y, a.z, b.x, b.y, b.z, t, t + 0.03, cc(loss), 9, 0]); t += 0.03;
    if (L.esc === i && k === N / 2 - 1) { const d = b.clone().sub(a).normalize(); let p = b; for (let q = 0; q < 26; q++) { const n = p.clone().addScaledVector(d, 0.09 + q * 0.012); segs.push([p.x, p.y, p.z, n.x, n.y, n.z, t, t + 0.03, '#' + new T.Color(COL.escape).multiplyScalar(1 - q / 27).getHexString(), 9, 0]); t += 0.03; p = n; } lostP = b.clone(); break outer; }
  }
  rayM = segMesh(segs.length ? segs : [[0, 0, 0, 0, 0, 0, 0, 0, '#000', 1, 0]], { loop: 1.5, fade: 0.28, min: 0.42 }); rayM.renderOrder = 8; buildWall(e, w, L);
}
/* ---------- Schnitt durch die Ionosphäre über der Strecke ---------- */
const wallMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uOp: { value: 1 } }, vertexShader: 'attribute vec4 aQ; varying vec4 vQ; void main(){ vQ = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uOp; varying vec4 vQ; float g(float h, float c, float w){ float d = (h - c) / w; return exp(-d * d); } void main(){ float h = vQ.x, l = vQ.y, ed = smoothstep(0.0, 0.05, vQ.w) * smoothstep(1.0, 0.95, vQ.w); vec3 D = mix(mix(vec3(1.0, 0.90, 0.55), vec3(1.0, 0.66, 0.14), smoothstep(0.05, 0.3, l)), vec3(1.0, 0.18, 0.28), smoothstep(0.3, 0.7, l)); float d = g(h, 75.0, 15.0) * (0.06 + 0.80 * smoothstep(0.0, 0.6, l)), f = g(h, 305.0, h > 305.0 ? 60.0 : 42.0) * (0.10 + 0.55 * vQ.z); vec3 F = mix(vec3(0.25, 0.45, 1.0), vec3(0.30, 0.90, 1.0), vQ.z);
  float a = d + f; vec3 c = (D * d + F * f) / max(a, 1e-3); float base = 0.05 * (1.0 - smoothstep(330.0, 400.0, h)); gl_FragColor = vec4(mix(vec3(0.4, 0.6, 1.0), c, a / (a + base + 1e-4)), (a + base) * ed * uOp); }` });
function buildWall(e, w, L) {
  const n = 90, P = [], Q = [], I = [], sD = L ? secD(L.d) * 2 : 1; if (wallG) { scene.remove(wallG); wallG.geometry.dispose(); }
  for (let i = 0; i <= n; i++) { const u = -0.22 + 1.44 * i / n, ll = slerpLL(w.ac, w.ll, u), lo = absV(S.f, ll, e) * sD / 45, fo = clamp((foF2(ll, e) - 2) / 9, 0, 1); for (const h of [0, 400]) { const p = posOf(ll, h); P.push(p.x, p.y, p.z); Q.push(h, clamp(lo, 0, 1.2), fo, i / n); } if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new T.Float32BufferAttribute(Q, 4)); g.setIndex(I); wallG = new T.Mesh(g, wallMat); wallG.frustumCulled = false; wallG.renderOrder = 3; scene.add(wallG);
}
/* ---------- Satelliten: kleiner Körper mit zwei Solarflügeln ---------- */
const satG = (() => { const pos = [], nor = [], col = [], add = (g, c) => { g = g.toNonIndexed(); const k = new T.Color(c); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(k.r, k.g, k.b); }; add(new T.BoxGeometry(0.4, 0.5, 0.4), '#f0d58a'); for (const s of [-1, 1]) { add(new T.BoxGeometry(1.0, 0.03, 0.42).translate(s * 0.78, 0, 0), '#4f86ff'); } add(new T.CylinderGeometry(0.16, 0.05, 0.16, 14).translate(0, -0.33, 0), '#ffffff'); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g; })();
const satMat = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.1, emissive: 0x3a4660 });
const mkSat = () => { const m = new T.Mesh(satG, satMat()); m.visible = false; scene.add(m); return m; };
function putSat(m, p, px) { m.visible = true; m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); m.scale.setScalar(pxU(p) * px / 2.4); }
/* ---------- Satellitenfunk ---------- */
const GEO = [[-54, 'west'], [-15, 'mid'], [64, 'east'], [-178, 'pac']].map(([l, k]) => ({ l, k, m: mkSat(), p: V(...vOf([0, l])).multiplyScalar(GEOK * RE) }));
const LEOH = 2.34, LEO = [...Array(66)].map((_, i) => ({ pl: i % 6, k: Math.floor(i / 6), m: mkSat(), p: V(0, 0, 0) }));
const leoP = (o, t) => { const O = o.pl * 31.6 * DEG, u = (o.k / 11 + (o.pl % 2) / 22) * TAU + t * 0.03, i = 86.4 * DEG, x = Math.cos(O) * Math.cos(u) - Math.sin(O) * Math.sin(u) * Math.cos(i), y = Math.sin(O) * Math.cos(u) + Math.cos(O) * Math.sin(u) * Math.cos(i), z = Math.sin(u) * Math.sin(i); return o.p.set(x, z, -y).multiplyScalar(RE + LEOH); };
let satL = null, satKey = '', satInfo = { ok: true, el: 0, p: V(0, 0, 0) }, leoT = 0;
function satLine(a, b, c, w) { const segs = [], n = 40; for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, i / n), q = a.clone().lerp(b, (i + 1) / n); segs.push([p.x, p.y, p.z, q.x, q.y, q.z, i * 0.03, i * 0.03 + 0.03, c, w || 7, 0]); } return segs; }
/* ---------- GPS ---------- */
const GS = [...Array(NSAT)].map(() => mkSat()); let G = null, gpsM = null, gpsKey = '', dots = null;
const sCol = s => !s.ok ? COL.lost : s.noisy || s.del > 20 ? COL.weak : COL.good;
function buildGps(e) {
  const p = PLACES[S.place], key = [S.place, e.utc.toFixed(2), e.kp, e.ts, e.sc, S.rx].join(); if (key === gpsKey) return; gpsKey = key; G = gps(p.ll, e, S.rx); drop(gpsM); const a = posOf(p.ll, 0).setLength(RAC), segs = [], D = [];
  for (const s of G.L) { const b = V(...s.s).multiplyScalar(RE), d = b.clone().sub(a).normalize(), k = a.dot(d), t = -k + Math.sqrt(k * k - a.lengthSq() + RF * RF); s.dot = a.clone().addScaledVector(d, t); D.push(s); const n = 60, len = a.distanceTo(b), at = i => i < 40 ? i / 40 * Math.min(4, len) : 4 + (i - 40) / 20 * (len - 4); for (let i = 0; i < n; i++) { const q0 = at(n - i), q1 = at(n - i - 1); if (!s.ok && q1 < t) continue; const P = a.clone().addScaledVector(d, q0), Q = a.clone().addScaledVector(d, q1); segs.push([P.x, P.y, P.z, Q.x, Q.y, Q.z, i * 0.025, i * 0.025 + 0.025, q1 >= t ? '#7fb8ff' : sCol(s), s.ok ? 5.5 : 3.6, 0]); } }
  gpsM = segMesh(segs, { loop: 1.7, fade: 0.25, min: 0.4 }); gpsM.renderOrder = 8;
  if (dots) { scene.remove(dots); dots.geometry.dispose(); } const g = new T.BufferGeometry().setFromPoints(D.map(s => s.dot)), c = new T.Color(); g.setAttribute('color', new T.Float32BufferAttribute(D.flatMap(s => c.set(sCol(s)).toArray()), 3)); dots = new T.Points(g, new T.ShaderMaterial({ vertexColors: true, transparent: true, depthWrite: false, vertexShader: `varying vec3 vC; void main(){ vC = color; gl_PointSize = ${(13 * Math.min(2, devicePixelRatio || 1)).toFixed(1)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(mix(vC, vec3(0.03, 0.07, 0.16), smoothstep(0.62, 0.75, r)), 1.0); }' })); dots.renderOrder = 9; dots.frustumCulled = false; scene.add(dots);
}
/* ---------- alles je Bild ---------- */
function placeLinks(e, dt) {
  leoT += dt; const hf = S.mode === 'hf', gn = S.mode === 'gnss', w = WAYS[S.way], ph = phone() ? 0.75 : 1;
  if (hf) { placePlane(w.ac, courseOf(w.ac, w.ll) + (S.way === 'pol' ? 160 : 180), 86 * ph); placeMast(S.com === 'hf' ? w.ll : null); } else if (gn) { placePlane(PLACES[S.place].ll, S.place === 'ZRH' ? 140 : 60, 92 * ph); placeMast(null); } else if (S.mode === 'adv' && S.quiz) { const r = CASES[S.qk]; placePlane(slerpLL(r.a, r.b, r.u || 0.45), courseOf(slerpLL(r.a, r.b, r.u || 0.45), r.b), 74 * ph); placeMast(null); } else { placePlane(null); placeMast(null); }
  const ray = hf && S.com === 'hf'; if (ray) buildLink(e); if (rayM) rayM.visible = ray; if (wallG) wallG.visible = ray && S.view === 'link';
  // Satellitenfunk
  const sat = hf && S.com !== 'hf'; GEO.forEach(g => { g.m.visible = false; }); LEO.forEach(o => { o.m.visible = false; });
  if (sat) {
    const a = posOf(w.ac, 0).setLength(RAC); let best;
    if (S.com === 'geo') { best = GEO.map(g => ({ g, el: geoEl(w.ac, g.l) })).sort((x, y) => y.el - x.el)[0]; GEO.forEach(g => putSat(g.m, g.p, g === best.g ? 44 : 26)); satInfo = { ok: best.el >= 5, el: best.el, p: best.g.p }; }
    else { LEO.forEach(o => { leoP(o, leoT); putSat(o.m, o.p, 17); }); best = LEO.slice().sort((x, y) => x.p.distanceToSquared(a) - y.p.distanceToSquared(a))[0]; putSat(best.m, best.p, 36); satInfo = { ok: true, el: 90 - best.p.clone().sub(a).angleTo(a) / DEG, p: best.p }; }
    const key = S.com + S.way + (S.com === 'leo' ? Math.floor(leoT * 4) : ''); if (key !== satKey) { satKey = key; drop(satL); satL = segMesh(satLine(a, satInfo.p, satInfo.ok ? COL.good : COL.lost), { loop: 1.5, fade: 0.3, min: 0.35 }); satL.renderOrder = 8; }
  }
  if (satL) satL.visible = sat;
  if (gn) buildGps(e); if (gpsM) gpsM.visible = dots.visible = gn; GS.forEach((m, i) => { m.visible = false; if (!gn) return; const s = G.L.find(x => x.i === i), p = V(...satV(i, e.utc)).multiplyScalar(RE); if (s || S.view === 'all') putSat(m, p, (s ? 34 : 18) * ph); m.material.emissive.set(s ? sCol(s) : '#3a4660').multiplyScalar(s ? 0.55 : 1); });
}
for (const [m, f] of [[() => rayM, 1.5], [() => gpsM, 1.7], [() => satL, 1.5]]) SEGS.push({ tick: dt => { const x = m(); if (x) x.U.uT.value += dt; } });
const stepRays = dt => SEGS.forEach(s => s.tick && s.tick(dt));
