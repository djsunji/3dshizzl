// Reiter Flight: Dejans A321neo (aus a321neo/src) auf FL340 über den Atlantik, das Wetter zieht während des Fluges weiter.
const RTG = group(scene), PATH = tubes(4.5), GRD = tubes(2.6), PLG = group(scene);
[GRD, PATH].forEach((m, i) => { m.renderOrder = 14 + i; m.frustumCulled = false; RTG.add(m); }); RTG.visible = PLG.visible = false;
let JET = null, jetTried = false, ftK = '';
function buildPlane() {
  if (jetTried) return; jetTried = true;
  try { const A = window.makeA321(T, renderer, { srgb: false }), R = A.ROOT || A.root; if (A.pose) A.pose({ gear: 0, conf: 0 }); R.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) { o.renderOrder = 30; for (const m of [].concat(o.material)) if (!m.transparent) { m.transparent = true; m.depthWrite = true; } } }); R.updateMatrixWorld(true); const b = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) b.expandByObject(o); }); R.position.x -= (b.min.x + b.max.x) / 2; if (A.CY) R.position.y -= A.CY; const g = new T.Group(); g.add(R); g.scale.setScalar(2.6 / (b.max.x - b.min.x)); PLG.add(g); JET = A;
    const env = t => R.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture); } catch (e) { console.error('A321', e); }
}
const FY0 = BC.FLK * YK;
function plan() {
  const k = [S.cas, S.route, S.dep, S.dev].join(); if (k !== ftK) {
    ftK = k; FT2 = BC.flight(S.cas, S.route, S.dep, S.dev); const P = FT2.P, L = []; let c = null;
    P.forEach(q => { const col = q.ct > BC.CTS ? '#c1121f' : q.ct > BC.CTM ? '#ff7a00' : '#ff2f86', v = V(X3(q.x), FY0, Z3(q.n)); if (!c || c.c !== col) { if (c) c.p.push(v); c = { p: [v], c: col }; L.push(c); } else c.p.push(v); });
    tubeGeo(L.filter(l => l.p.length > 1), PATH.geometry); tubeGeo([{ p: P.map(q => V(X3(q.x), gndY(q.x, q.n) + 0.12, Z3(q.n))), c: '#ff2f86', dash: 60 }], GRD.geometry);
  } FNOW = BC.flightAt(FT2, S.u);
}
function updFlight() {
  const on = S.mode === 'fly' && WXR(); RTG.visible = on; PLG.visible = false; if (!on) return; buildPlane(); plan(); const q = FNOW, hd = Math.atan2(q.ux, q.un) - Math.asin(clamp(q.xw / BC.TAS, -1, 1)); PLG.visible = !!JET; PLG.position.set(X3(q.x), FY0, Z3(q.n)); PLG.rotation.set(0, Math.PI / 2 - hd, 0);
  const k = clamp(camera.position.distanceTo(PLG.position) / 24, 0.35, 4.2) * (phone() ? 1.25 : 1); PLG.scale.setScalar(k); PLG.updateMatrixWorld(true);
}
