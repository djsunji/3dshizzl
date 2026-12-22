// Flüge mit den Flugzeugen des Repos (beim Bauen ausgeschnitten): Concorde, A350-900, 787-9. Strecke, Flugzeug, Schilder.
const TYPES = { conc: { n: 'Concorde', fn: 'makeConcorde' }, a359: { n: 'A350-900', fn: 'makeA359' }, b789: { n: '787-9', fn: 'makeB7879' } }, plane = new T.Group(); scene.add(plane);
let acEnv = null;
function envTex() { // heller Himmel oben, dunkler Boden unten, für die Spiegelungen im Lack
  if (acEnv) return acEnv; const es = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), c = [], top = new T.Color('#cfe2ff'), mid = new T.Color('#8fa9c8'), bot = new T.Color('#4a5870'), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = y > 0 ? top.clone().lerp(mid, 1 - y) : mid.clone().lerp(bot, Math.min(1, -y * 1.6)); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); const pm = new T.PMREMGenerator(renderer); acEnv = pm.fromScene(es, 0.04).texture; pm.dispose(); return acEnv;
}
function acOf(k) {
  const Y = TYPES[k]; if (Y.g) return Y; const B = window[Y.fn](T, renderer, { srgb: false }), g = new T.Group(); g.add(B.ROOT); B.ROOT.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && !m._env) { m._env = 1; m.envMap = envTex(); m.needsUpdate = true; if (k === 'conc') { m.envMapIntensity *= 0.7; m.color.multiplyScalar(0.84); } } } });
  if (B.poseGear) B.poseGear(0); const b = new T.Box3().setFromObject(B.ROOT); Y.len = b.max.x - b.min.x; B.ROOT.position.x -= (b.max.x + b.min.x) / 2; B.ROOT.position.y -= (b.max.y + b.min.y) / 2 - Y.len * 0.02; Y.B = B; Y.g = g; plane.add(g); return Y;
}
const AC = { L: 0.14, up: V(0, 1, 0), fw: V(1, 0, 0), p: V(0, 0, 0) }, _m = new T.Matrix4(); let routeM = null, routeK = '';
const inChase = () => S.view === 'chase', FLT = () => FL[S.route];
function placePlane(dt) {
  plane.visible = S.mode === 'flight'; if (!plane.visible) { if (routeM) routeM.visible = false; return; } const f = FLT(), Y = acOf(f.ac); for (const n in TYPES) if (TYPES[n].g) TYPES[n].g.visible = n === f.ac;
  const F = frameOf(cur.ll), q = slerpLL(f.A.ll, f.B.ll, clamp(distNM(f.A.ll, cur.ll) / f.nm + 0.002, 0.002, 1)), p0 = distNM(f.A.ll, cur.ll) / f.nm > 0.998 ? slerpLL(f.A.ll, f.B.ll, 0.997) : cur.ll; AC.up = F.up; AC.fw = ballOf(q).sub(ballOf(p0)); AC.fw.addScaledVector(F.up, -AC.fw.dot(F.up)).normalize(); const rt = V(0, 0, 0).crossVectors(AC.fw, F.up).normalize();
  const g = ballOf(cur.ll), dist = camera.position.distanceTo(g); AC.L = inChase() ? 0.16 : clamp(dist * (phone() ? 0.07 : 0.055), 0.16, 2.2); AC.p = g.addScaledVector(F.up, inChase() ? 0.016 : AC.L * 0.4); _m.makeBasis(AC.fw, F.up, rt); plane.quaternion.setFromRotationMatrix(_m); plane.position.copy(AC.p); plane.scale.setScalar(AC.L / Y.len); plane.updateMatrixWorld(); if (Y.B.spin) Y.B.spin(dt * 9);
  if (routeK !== S.route) { routeK = S.route; routeM = dropLine(routeM); const p = []; for (let i = 0; i <= 200; i++) p.push(ballOf(slerpLL(f.A.ll, f.B.ll, i / 200), 0.014)); let L = 0; for (let i = 1; i <= 200; i++) L += p[i].distanceTo(p[i - 1]); routeM = lineMesh([{ p, c: '#ffffff', w: 4 }]); routeM.len = L; routeM.U.uDim.value = 0.45; } routeM.visible = true; routeM.U.uTo.value = routeM.len * distNM(f.A.ll, cur.ll) / f.nm;
}
const inFl = () => S.mode === 'flight', stT = (C, t) => { const o = offMin(C.z, t); return `${hhmm(t + o / 60)}<small>${wdT(Math.floor(t / 24 + o / 1440) + 1)} ${dayT(Math.floor(t / 24 + o / 1440) + 1, 1)} · ${offT(o)}</small>`; };
const aL = mkLabel('', 'ap', () => ballOf(FLT().A.ll, 0.01), { pr: 2, c: '#fff', keep: 1, show: inFl }), bL = mkLabel('', 'ap', () => ballOf(FLT().B.ll, 0.01), { pr: 2, c: '#fff', keep: 1, show: inFl }), acL = mkLabel('', 'ac', () => AC.p.clone().addScaledVector(AC.up, AC.L * 0.2), { pr: 1, show: () => inFl() && !inChase() });
mkLabel('Date line', 'tag', () => ballOf([6, 180], 0.05), { pr: 4, c: COL.idl, keep: 1, show: () => inFl() && idlL.visible && !inChase() });
function updFlLabels() { if (!inFl()) return; const f = FLT(); setLabel(aL, `${f.A.n} ${stT(f.A, S.t)}`); setLabel(bL, `${f.B.n} ${stT(f.B, S.t)}`); setLabel(acL, `${TYPES[f.ac].n}<small>${cur.fl.up ? 'Sun up' : 'Sun down'}</small>`); }
