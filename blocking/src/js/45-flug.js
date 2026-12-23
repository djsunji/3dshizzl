// Reiter Flight: Dejans A321neo (aus a321neo/src) auf einer Druckfläche durch die Wetterlage. Vorhang bis 16 km mit der Tropopause darin.
const RTG = group(scene), PATH = tubes(4.5), TRL = tubes(4), GRD = tubes(2.6), CUR = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uA: { value: 1 } }, side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'attribute vec2 aH; varying vec2 vH; void main(){ vH = aH; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uA; varying vec2 vH; void main(){ bool s = vH.x > vH.y; float a = (s ? 0.30 : 0.13) * uA; gl_FragColor = vec4(s ? vec3(0.50, 0.22, 0.80) : vec3(1.0), a * (s ? 1.0 - 0.6 * smoothstep(vH.y, 16.0, vH.x) : 1.0)); }' })), PLG = group(scene);
[CUR, GRD, TRL, PATH].forEach((m, i) => { m.renderOrder = 14 + i; m.frustumCulled = false; RTG.add(m); }); RTG.visible = PLG.visible = false;
let JET = null, jetTried = false, FT2 = null, ftK = '';
function buildPlane() {
  if (jetTried) return; jetTried = true;
  try { const A = window.makeA321(T, renderer, { srgb: false }), R = A.ROOT || A.root; if (A.pose) A.pose({ gear: 0, conf: 0 }); R.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) { o.renderOrder = 30; for (const m of [].concat(o.material)) if (!m.transparent) { m.transparent = true; m.depthWrite = true; } } }); R.updateMatrixWorld(true); const b = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) b.expandByObject(o); }); R.position.x -= (b.min.x + b.max.x) / 2; if (A.CY) R.position.y -= A.CY; const g = new T.Group(); g.add(R); g.scale.setScalar(7 / (b.max.x - b.min.x)); PLG.add(g); JET = A;
    const env = t => R.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture); } catch (e) { console.error('A321', e); }
}
function plan() {
  const k = [S.cas, S.route, tq(), S.fl].join(); if (k === ftK) return; ftK = k; FT2 = BK.flight(S.cas, S.route, tq(), S.fl); const P = FT2.P, p = P.map(q => V(X3(q.x), q.z / 1000 * YK, Z3(q.n)));
  tubeGeo([{ p, c: '#ff2f86' }], PATH.geometry); tubeGeo([{ p: P.map(q => V(X3(q.x), q.zt * YK, Z3(q.n))), c: '#c58bff' }], TRL.geometry); tubeGeo([{ p: P.map(q => V(X3(q.x), hMap(q.x, q.n) * TK + 0.25, Z3(q.n))), c: '#ff2f86', dash: 40 }], GRD.geometry);
  const pos = [], H = [], I = []; P.forEach((q, i) => { for (let j = 0; j <= 16; j++) { pos.push(X3(q.x), j * YK, Z3(q.n)); H.push(j, q.zt); if (i && j) { const a = i * 17 + j; I.push(a, a - 1, a - 17, a - 17, a - 1, a - 18); } } }); CUR.geometry.dispose(); CUR.geometry = new T.BufferGeometry(); CUR.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); CUR.geometry.setAttribute('aH', new T.Float32BufferAttribute(H, 2)); CUR.geometry.setIndex(I);
}
let FNOW = null;
function updFlight() {
  const on = S.mode === 'fly' && WXR(); RTG.visible = on; PLG.visible = false; WIN.value.w = 0; if (!on) return; buildPlane(); plan(); CUR.material.uniforms.uA.value = S.view === 'air' ? 0.35 : 1; const q = FNOW = BK.flightAt(FT2, S.u), hd = Math.atan2(q.ux, q.un) - Math.asin(clamp(q.xw / BK.TAS, -1, 1)); PLG.visible = !!JET; PLG.position.set(X3(q.x), q.z / 1000 * YK, Z3(q.n)); PLG.rotation.set(0, Math.PI / 2 - hd, 0); const k = clamp(camera.position.distanceTo(PLG.position) / 62, 0.45, 1.5) * (phone() ? 1.25 : 1); PLG.scale.setScalar(k); PLG.updateMatrixWorld(true); WIN.value.set(X3(q.x), Z3(q.n) - 0.4, 10, S.view === 'air' ? 1 : 0);
}
const inCb = q => q.cb > 0.4, inCld = (q, km) => q.zt > km - 0.6 && ((km > 7 ? q.rh > 0.9 : q.rm > 0.86) && q.cc > 0.5);
