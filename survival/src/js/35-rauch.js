// Rauch, Feuer und Wolken. Rauch und Wolken sind echte Volumen (gemeinsam/volumenwolken.js; Regel: nie aus Kugeln), Flammen sind weiche Shaderflächen, die zur Kamera schauen.
const RAU = {}, VU = { uDark: { value: 0 }, uSun: { value: SUN } };
themeHooks.push(d => { VU.uDark.value = 1 - d; });
(() => {
  const saeule = (n, h, neig, r0, r1, s, dens) => { const R = rnd(s), L = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), r = r0 + (r1 - r0) * Math.pow(u, 0.9); L.push([neig * u * u * h + (R() - 0.5) * r * 0.8, r * 0.6 + u * h, (R() - 0.5) * r * 0.9, r, r * 0.95, r, 0.55 + 0.35 * R(), 0]); } return L; };
  const mk = (L, farbe, dens, op, noise) => { const U = Object.assign({ uOp: { value: op }, uTint: { value: new T.Color(farbe) }, uT: { value: 0 } }, VU), w = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 44 : 80, res: 72, density: dens, noise }); if (!w) return null; w.mesh.raycast = () => {}; w.mesh.renderOrder = 5; w.U = U; scene.add(w.mesh); return w; };
  RAU.schwarz = mk(saeule(34, 34, 0.42, 0.55, 5.2, 3), '#2c2a2a', 1.1, 0.95, 0.2); RAU.weiss = mk(saeule(34, 34, 0.3, 0.55, 5.2, 5), '#f4f6f8', 0.85, 0.95, 0.2); RAU.orange = mk(saeule(24, 11, 1.25, 0.3, 2.6, 8), '#ff7422', 1.5, 0.95, 0.38);
})();
const rauchTyp = () => (S.place === 'sea' ? 'orange' : S.smokeC || (S.place === 'jungle' ? 'weiss' : 'schwarz'));
/* ---------- Flammen ---------- */
const FLAM = (() => {
  const g = new T.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); const u = { uT: { value: 0 } }, m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 aP; varying vec2 vU; varying float vS; void main(){ vU = uv; vS = aP.x * 3.1 + aP.z; vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); vec3 w = aP.xyz + r * position.x * aP.w * 0.95 + vec3(0.0, position.y * aP.w * 1.55, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
    fragmentShader: GLN + 'uniform float uT; varying vec2 vU; varying float vS; void main(){ vec2 p = vec2((vU.x - 0.5) * 2.0, vU.y); float n = fbm(vec2(p.x * 2.2 + vS, p.y * 2.6 - uT * 2.6)), k = fbm(vec2(p.x * 5.0 - vS, p.y * 5.5 - uT * 4.4)); float w = (1.0 - pow(p.y, 1.25)) * 0.95; float d = abs(p.x + (n - 0.47) * 0.9 * p.y) / max(w, 0.02) + p.y * 0.55 - (n - 0.4) * 1.5 - (k - 0.4) * 0.6; float a = smoothstep(0.95, 0.35, d) * smoothstep(0.0, 0.08, p.y) * smoothstep(1.0, 0.8, p.y), h = smoothstep(0.75, -0.1, d); vec3 c = mix(vec3(0.95, 0.25, 0.03), vec3(1.0, 0.72, 0.2), h); c = mix(c, vec3(1.0, 0.95, 0.72), smoothstep(0.7, 1.0, h)); gl_FragColor = vec4(c * a, a * 0.55); }' });
  const ig = new T.InstancedBufferGeometry(); ig.index = g.index; ig.attributes.position = g.attributes.position; ig.attributes.uv = g.attributes.uv; const A = new T.InstancedBufferAttribute(new Float32Array(16 * 4), 4); ig.setAttribute('aP', A); ig.instanceCount = 0; const q = new T.Mesh(ig, m); q.frustumCulled = false; q.raycast = () => {}; q.renderOrder = 6; scene.add(q); return { q, u, A, ig };
})();
/* ---------- Fallschirmrakete auf See ---------- */
const FACK = lampen(scene, [[0, 0, 0, '#ff3b30']], 16), HANDF = lampen(scene, [[0, 0, 0, '#ff5a40']], 3.4), BLINK = lampen(scene, [[0, 0, 0, '#fff6cf']], 3);
function feuerSync(t) {
  const k = S.place, F = []; if (S.fires && FEU[k]) FEU[k].forEach(([x, z]) => F.push([x, HOEHE[k](x, z) + 0.15, z, 1.7])); if (k === 'jungle' && LAG.topf.visible) F.push([0.8, HOEHE.jungle(0.8, 9.6) + 0.03, 9.6, 0.36]);
  F.forEach((f, i) => FLAM.A.setXYZW(i, ...f)); FLAM.A.needsUpdate = true; FLAM.ig.instanceCount = F.length; FLAM.q.visible = F.length > 0; FLAM.u.uT.value = t;
  const f0 = S.fires && FEU[k] ? FEU[k][0] : null; fireL.intensity = f0 ? (3 + 0.6 * Math.sin(t * 11) + 0.4 * Math.sin(t * 17)) * lerp(1.6, 0.4, LI.day) : k === 'jungle' && LAG.topf.visible ? 0.8 * (1.4 - LI.day) : 0; if (f0) fireL.position.set(f0[0], 1.6, f0[1]); else fireL.position.set(0.8, 0.7, 9.6); fireL.color.set(0xff8a3a);
  const ty = rauchTyp(); for (const q of ['schwarz', 'weiss', 'orange']) if (RAU[q]) { const w = RAU[q]; w.mesh.visible = S.smoke && q === ty; if (w.mesh.visible) { w.U.uT.value = t * 60; if (k === 'sea') { const h = INS.F(), p = V(1.9, 0.2, 0.2).applyMatrix4(h); w.mesh.position.copy(p); } else { const [x, z] = FEU[k][0]; w.mesh.position.set(x, HOEHE[k](x, z) + 0.6, z); } } }
  const see = k === 'sea' && S.fires && S.raft; FACK.visible = HANDF.visible = see; if (see) { const u = (t * 0.09) % 1; FACK.position.set(INS.p.x + 9 + u * 9, 26 - u * 9, INS.p.z - 12); FACK.material.size = 26 + 5 * Math.sin(t * 13); HANDF.position.copy(V(1.55, 1.25, 0.5).applyMatrix4(INS.F())); fireL.position.copy(FACK.position).setY(9).setX(INS.p.x + 6).setZ(INS.p.z - 4); fireL.color.set(0xff3b30); fireL.intensity = 4 * lerp(1.5, 0.25, LI.day); }
  BLINK.visible = S.mirror && LI.el > 0; if (BLINK.visible) { BLINK.position.copy(spieg.p); BLINK.material.size = 0.3 + 1.9 * Math.pow(Math.max(0, Math.sin(t * 5.2)), 2); }
}
/* ---------- Wolken am Himmel ---------- */
(() => {
  const forms = [], U = Object.assign({ uOp: { value: 0.95 } }, VU), R = rnd(91); for (let f = 0; f < 4; f++) { const s = 520 + R() * 300, n = 16, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.95, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.4, r * 0.35 + s * 0.75 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); }
    const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 40 : 72, res: 48, density: 0.024 }); if (!v) return; v.material.fragmentShader = v.material.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)'); v.mesh.raycast = () => {}; v.mesh.renderOrder = 1; forms.push(v); }
  const put = (o, x, z, y, k, f) => { const m = forms[f].mesh.clone(); m.onBeforeRender = () => {}; m.position.add(V(x, y, z)); m.scale.multiplyScalar(k); ORT[o].add(m); };
  [[-5200, -6600, 1.5, 0], [1200, -8800, 1.7, 1], [6800, -7100, 1.4, 2], [11500, -2600, 1.6, 3], [7200, 6900, 1.4, 1], [-6400, 4700, 1.5, 0], [-9200, -900, 1.6, 2], [3600, -5300, 1, 3]].forEach(([x, z, k, f]) => { put('sea', x, z, 900, k, f); put('jungle', x * 1.05, z * 1.05, 1150, k * 0.95, (f + 1) % 4); });
  [[-7200, -8200, 0.7, 1], [6400, -9800, 0.6, 2]].forEach(([x, z, k, f]) => put('desert', x, z, 2600, k, f));
})();
