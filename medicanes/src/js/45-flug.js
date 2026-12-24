// Reiter Flight: Dejans A321neo (aus a321neo/src) auf FL350 durch oder um den echten Sturm.
const RTG = group(scene), PATH = tubes(4.5), GRD = tubes(2.6), PLG = group(scene);
[GRD, PATH].forEach((m, i) => { m.renderOrder = 14 + i; m.frustumCulled = false; RTG.add(m); }); RTG.visible = PLG.visible = false;
let JET = null, jetTried = false, FT2 = null, ftK = '', FNOW = null;
function buildPlane() {
  if (jetTried) return; jetTried = true;
  try { const A = window.makeA321(T, renderer, { srgb: false }), R = A.ROOT || A.root; if (A.pose) A.pose({ gear: 0, conf: 0 }); R.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) { o.renderOrder = 30; for (const m of [].concat(o.material)) if (!m.transparent) { m.transparent = true; m.depthWrite = true; } } }); R.updateMatrixWorld(true); const b = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) b.expandByObject(o); }); R.position.x -= (b.min.x + b.max.x) / 2; if (A.CY) R.position.y -= A.CY; const g = new T.Group(); g.add(R); g.scale.setScalar(2.6 / (b.max.x - b.min.x)); PLG.add(g); JET = A;
    const env = t => R.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture); } catch (e) { console.error('A321', e); }
}
const FY0 = MC.FLK * YK;
function plan() {
  const k = [S.cas, S.route, S.t.toFixed(1), S.dev].join(); if (k === ftK) return; ftK = k; FT2 = MC.flight(S.cas, S.route, S.t, S.dev); const P = FT2.P, L = []; let c = null;
  P.forEach((q, i) => { const col = q.hit ? '#e11d48' : '#ff2f86', v = V(X3(q.x), FY0, Z3(q.n)); if (!c || c.c !== col) { if (c) c.p.push(v); c = { p: [v], c: col }; L.push(c); } else c.p.push(v); void i; });
  tubeGeo(L.filter(l => l.p.length > 1), PATH.geometry); tubeGeo([{ p: P.map(q => V(X3(q.x), gndY(q.x, q.n) + 0.12, Z3(q.n))), c: '#ff2f86', dash: 60 }], GRD.geometry);
}
function updFlight() {
  const on = S.mode === 'fly' && WXR(); RTG.visible = on; PLG.visible = false; VU.uWin.value.w = 0; if (!on) return; buildPlane(); plan(); const q = FNOW = MC.flightAt(FT2, S.u), hd = Math.atan2(q.ux, q.un) - Math.asin(clamp(q.xw / MC.TAS, -1, 1)); PLG.visible = !!JET; PLG.position.set(X3(q.x), FY0, Z3(q.n)); PLG.rotation.set(0, Math.PI / 2 - hd, 0);
  const k = clamp(camera.position.distanceTo(PLG.position) / 24, 0.35, 3.4) * (phone() ? 1.25 : 1); PLG.scale.setScalar(k); PLG.updateMatrixWorld(true); VU.uWin.value.set(X3(q.x), Z3(q.n), 2.4, S.view === 'air' ? 1 : 0);
}
