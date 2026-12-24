// Reiter Flight: Dejans A321neo (aus a321neo/src) durch die echten Felder. Farbe der Strecke: rosa frei, grau in Wolken, violett Vereisung.
const RTG = group(scene), PATH = tubes(5), GRD = tubes(2.6), PLG = group(scene);
[GRD, PATH].forEach((m, i) => { m.renderOrder = 14 + i; RTG.add(m); }); RTG.visible = PLG.visible = false;
let JET = null, jetTried = false, FT2 = null, ftK = '', FNOW = null;
function buildPlane() {
  if (jetTried) return; jetTried = true;
  try { const A = window.makeA321(T, renderer, { srgb: false }), R = A.ROOT || A.root; if (A.pose) A.pose({ gear: 0, conf: 0 }); R.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) { o.renderOrder = 30; for (const m of [].concat(o.material)) if (!m.transparent) { m.transparent = true; m.depthWrite = true; } } }); R.updateMatrixWorld(true); const b = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) b.expandByObject(o); }); R.position.x -= (b.min.x + b.max.x) / 2; if (A.CY) R.position.y -= A.CY; const g = new T.Group(); g.add(R); g.scale.setScalar(2.6 / (b.max.x - b.min.x)); PLG.add(g); JET = A;
    const env = t => R.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture); } catch (e) { console.error('A321', e); }
}
const ICEC = '#8b5cf6', CLDC = '#7f8ea3', stOf = q => q.ice > 0.5 ? 'ice' : q.c > 0.35 ? 'cld' : 'ok', PCOL = { ice: ICEC, cld: CLDC, ok: '#ff2f86' };
function plan() {
  const k = [S.cas, S.route, S.t.toFixed(1), S.fl, S.back].join(); if (k === ftK) return; ftK = k; FT2 = AR.flight(S.cas, S.route, S.t, S.fl, S.back); const P = FT2.P, L = [], y = FT2.z * YK; let c = null;
  for (const q of P) { const col = PCOL[stOf(q)], v = V(X3(q.x), Math.max(y, gndY(q.x, q.n) + 0.3), Z3(q.n)); if (!c || c.c !== col) { if (c) c.p.push(v); c = { p: [v], c: col }; L.push(c); } else c.p.push(v); }
  tubeGeo(L.filter(l => l.p.length > 1), PATH.geometry); tubeGeo([{ p: P.map(q => V(X3(q.x), gndY(q.x, q.n) + 0.15, Z3(q.n))), c: '#ffffff', dash: 60 }], GRD.geometry);
}
function updFlight() {
  const on = S.mode === 'fly' && WXR(); RTG.visible = on; PLG.visible = false; VU.uWin.value.w = 0; if (!on) return; buildPlane(); plan(); const q = FNOW = AR.flightAt(FT2, S.u), hd = Math.atan2(q.ux, q.un) - Math.asin(clamp(q.xw / FT2.TAS, -1, 1)), y = FT2.z * YK; PLG.visible = !!JET; PLG.position.set(X3(q.x), y, Z3(q.n)); PLG.rotation.set(0, Math.PI / 2 - hd, 0);
  PLG.scale.setScalar(clamp(camera.position.distanceTo(PLG.position) / 24, 0.35, 6) * (phone() ? 1.25 : 1)); PLG.updateMatrixWorld(true); VU.uWin.value.set(X3(q.x), Z3(q.n), 2.6, S.view === 'air' ? 1 : 0);
}
