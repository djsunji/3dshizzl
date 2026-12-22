// Schutzbereich im Raum: Wand um den Bereich der Kategorie bis zur MDA, Fläche auf der MDA, die vier Hindernisse mit Marke,
// MOC als Doppelpfeil vom höchsten Hindernis bis zur MDA. Ringe, Schraffur und Korridor malt der Boden selbst (ZONE in 25-gelaende.js).
const PROT = group(scene);
const wallMat = new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color('#7c3aed') }, uO: { value: 0.34 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'attribute float aV; varying float vV; void main(){ vV = aV; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uO; varying float vV; void main(){ float a = uO * (0.25 + 0.5 * vV * vV) + 0.5 * smoothstep(0.975, 1.0, vV); gl_FragColor = vec4(uC, a); }' });
const WALL = new T.Mesh(new T.BufferGeometry(), wallMat); WALL.frustumCulled = false; WALL.renderOrder = 4; PROT.add(WALL);
const planeMat = new T.MeshBasicMaterial({ color: '#7c3aed', transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false });
const PLANE = new T.Mesh(new T.BufferGeometry(), planeMat); PLANE.renderOrder = 4; PROT.add(PLANE);
let protK = '';
function buildProt() {
  const m = curMda(), k = [S.cat, S.excl, m].join('|'); if (k === protK) return; protK = k;
  const O = areaOutline(S.cat, S.excl), pos = [], av = [], ix = [], y1 = Y(m), closed = !S.excl, n = O.length, F = 4;
  const P = closed ? [...O, O[0]] : O;
  P.forEach(p => { const g = Math.min(y1, hAt(p.x, p.z) - 0.02); for (let j = 0; j <= F; j++) { pos.push(p.x, lerp(g, y1, j / F), p.z); av.push(j / F); } });
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < F; j++) { const a = i * (F + 1) + j, b = a + F + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  WALL.geometry.dispose(); const g = WALL.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aV', new T.Float32BufferAttribute(av, 1)); g.setIndex(ix);
  const sh = new T.Shape(); O.forEach((p, i) => (i ? sh.lineTo(p.x, -p.z) : sh.moveTo(p.x, -p.z))); const pg = new T.ShapeGeometry(sh); pg.rotateX(-Math.PI / 2); PLANE.geometry.dispose(); PLANE.geometry = pg; PLANE.position.y = y1;
  wallMat.uniforms.uC.value.set(CATS[S.cat].c); planeMat.color.set(CATS[S.cat].c);
  drawMoc();
}
/* ---------- Hindernisse ---------- */
const OBJ = {}, obstMat = new T.MeshBasicMaterial({ color: '#e0364b' });
(function obstacles() {
  const white = mStd('#d6d9dc', { roughness: 0.6, envMapIntensity: 0.3 }), red = mStd('#d63a34', { roughness: 0.6 }), wood = mStd('#8a6a48', { roughness: 0.9 }), steel = mStd('#a9aeb2', { roughness: 0.5, metalness: 0.25, envMapIntensity: 0.3 });
  for (const o of OBST) {
    const gy = hAt(o.x, o.z), top = Y(o.ft), h = top - gy, g = group(scene, [o.x, gy, o.z]);
    if (o.id === 'silo') { mesh(new T.CylinderGeometry(0.006, 0.006, h * 0.9, 20), steel, g, [0, h * 0.45, 0]); mesh(new T.SphereGeometry(0.006, 20, 8, 0, TAU, 0, Math.PI / 2), steel, g, [0, h * 0.9, 0]).scale.y = h * 0.1 / 0.006; mesh(new T.BoxGeometry(0.03, 0.008, 0.014), mStd('#8a4a34', { envMapIntensity: 0.2 }), g, [0.028, 0.004, 0]); }
    else if (o.id === 'tower') { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) mesh(new T.CylinderGeometry(0.0005, 0.0008, h * 0.86, 6), wood, g, [a * 0.0035, h * 0.43, b * 0.0035]); mesh(new T.BoxGeometry(0.011, h * 0.06, 0.011), wood, g, [0, h * 0.86, 0]); mesh(new T.ConeGeometry(0.009, h * 0.11, 4), red, g, [0, h * 0.945, 0], [0, Math.PI / 4, 0]); }
    else if (o.id === 'mast') { const N = 7; for (let i = 0; i < N; i++) mesh(new T.CylinderGeometry(0.0011, 0.0013, h / N, 8), i % 2 ? white : red, g, [0, h * (i + 0.5) / N, 0]); }
    else { const r = h * 0.42; mesh(new T.CylinderGeometry(0.0012, 0.0024, h - r, 14), white, g, [0, (h - r) / 2, 0]); const rot = group(g, [0, h - r, 0.004]); mesh(new T.SphereGeometry(0.0022, 12, 8), white, rot); for (let i = 0; i < 3; i++) { const b = group(rot); b.rotation.z = i / 3 * TAU; mesh(new T.ConeGeometry(0.0016, r, 6), white, b, [0, r / 2, 0]).scale.z = 0.3; } OBJ.rotor = rot; }
    // Marke: kleiner Kegel über der Spitze, in Bildschirmgrösse
    const mk = mesh(new T.ConeGeometry(1, 2.2, 4), obstMat, scene); mk.rotation.x = Math.PI; mk.renderOrder = 7;
    OBJ[o.id] = { g, mk, top, o, h };
  }
})();
function faceObst() { for (const o of OBST) { const q = OBJ[o.id]; q.mk.visible = S.obst; if (!S.obst) continue; const k = camera.position.distanceTo(q.g.position) * PX.k * 5; q.mk.scale.setScalar(k); q.mk.position.set(o.x, q.top + k * 1.3, o.z); } }
/* ---------- MOC ---------- */
const MOCL = tubes(3.4, { depthTest: false }); MOCL.renderOrder = 10; scene.add(MOCL);
const ctrlObst = () => (S.vpt ? OBST[1] : topObst(S.cat));
function drawMoc() {
  const o = ctrlObst(), a = V(o.x, Y(o.ft), o.z), b = V(o.x, Y(o.ft + CATS[S.cat].moc), o.z), L = [{ p: [a, b], c: '#ffffff' }];
  for (const y of [a.y, b.y]) L.push({ p: [V(o.x - 0.05, y, o.z), V(o.x + 0.05, y, o.z)], c: '#ffffff' });
  tubeGeo(L, MOCL.geometry);
}
// aus dem Cockpit ist nur zu sehen, was wirklich da ist: keine Ringe, keine Schraffur
// Vorgeschriebene Bahn (VPT): die windstille Bahn, auf 28 Punkte ausgedünnt
(function vptTrack() { const R = flyCircling({ ws: 0, level: VPT_MDA }), a = R.PH.indexOf('break') - 60, b = R.PH.indexOf('land'); ZONE.uVptP.value.forEach((p, i) => { const j = Math.min(b, Math.round(a + (b - a) * i / 27)); p.set(R.X[j], R.Z[j]); }); })();
function showProt() {
  const circ = S.mode === 'circ' && S.view !== 'pilot' && S.view !== 'look', sel = circ && S.rings !== 'none' && !S.vpt;
  buildProt(); drawMoc();
  ZONE.uSel.value = sel ? CAT_R[S.cat] * NMK : 0; ZONE.uSelC.value.set(CATS[S.cat].c); ZONE.uSouth.value = S.excl ? 1 : 0;
  ZONE.uRing.value.set(...CATK.map(k => (circ && !S.vpt && (S.rings === 'all' || (sel && S.cat === k)) ? 1 : 0))); ZONE.uVpt.value = S.vpt && circ ? 1 : 0;
  WALL.visible = sel && S.wall; PLANE.visible = sel && S.moc; MOCL.visible = circ && S.moc;
}
