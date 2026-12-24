// A321neo aus a321neo/ (nach squall-line/src/js/30-flugzeug.js), in Metern gebaut und auf km verkleinert. Eigene Szene: Sie wird zuletzt gezeichnet.
const PLN = { g: null, fans: null, lamps: [] }; let glowT = null; const airH = new T.HemisphereLight(0x5b6f9c, 0x141a28, 0.55), airK = new T.DirectionalLight(0xb9cdf5, 0.55), airF = new T.DirectionalLight(0xdfe8ff, 0); airS.add(airH, airK, airF, airF.target);
function lamp(root, col, size, kind, pos) { if (!glowT) { const K = canvasTex(64, 64), g = K.g, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowT = K.t; } const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(size); s.position.copy(pos); s.userData.kind = kind; root.add(s); return s; }
function plane() {
  if (PLN.g) return PLN; const g = PLN.g = new T.Group();
  try {
    const A = window.makeA321(T, renderer, { srgb: false }), Q = A.ROOT || A.root; PLN.fans = A.fans; g.add(Q); if (A.pose) A.pose({ gear: 0, conf: 0 }); else if (A.poseGear) A.poseGear(0);
    Q.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); Q.updateMatrixWorld(true);
    const box = new T.Box3(); Q.traverse(o => { if (o.isMesh && o.visible) box.expandByObject(o); }); Q.position.x -= (box.min.x + box.max.x) / 2; if (A.CY) Q.position.y -= A.CY;
    const v = V(0, 0, 0); let L = null, B = null; g.updateMatrixWorld(true); Q.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); if (!L || v.z < L.z) L = v.clone(); if (!B || v.z > B.z) B = v.clone(); } });
    PLN.lamps.push(lamp(g, '#ff3030', 1.5, 'nav', L), lamp(g, '#30ff60', 1.5, 'nav', B), lamp(g, '#ffffff', 3.4, 'strobe', L.clone().add(V(-0.5, 0, 0))), lamp(g, '#ffffff', 3.4, 'strobe', B.clone().add(V(-0.5, 0, 0))));
    const es = new T.Scene(), pm = new T.PMREMGenerator(renderer); es.add(new T.Mesh(new T.SphereGeometry(5, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 v; void main(){ float h = normalize(v).y; gl_FragColor = vec4(mix(vec3(0.02, 0.03, 0.05), mix(vec3(0.20, 0.27, 0.42), vec3(0.05, 0.08, 0.16), smoothstep(0.0, 0.7, h)), smoothstep(-0.15, 0.05, h)), 1.0); }' })));
    const env = pm.fromScene(es, 0.03).texture; pm.dispose(); Q.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = env; m.needsUpdate = true; } }); });
  } catch (e) { console.error(e); fail('The aircraft could not be built. Please reload the page.'); }
  g.scale.setScalar(0.001); g.visible = false; airS.add(g); return PLN;
}
let fanA = 0;
function planeLife(dt, now) {
  const P = plane(); fanA += dt * 9; if (P.fans) for (const f of P.fans) f.set(fanA); for (const l of P.lamps) if (l.userData.kind === 'strobe') l.visible = now % 1100 < 70; P.g.visible = true; P.g.position.set(0, SP.FL, 0); P.g.rotation.order = 'YZX'; P.g.rotation.set(0, 118 * DEG, 0.035);
  airK.position.copy(MOON); airF.position.set(0, 0.15, -1); airF.intensity = FLASH.v * 0.5;
}
