// Verformen in der Grafikkarte: beide Flügel biegen und verdrehen sich im Bezugssystem des Flugzeugs, jeder für sich.
// Dazu die Farbe der Verdrehung (rot: Nase nach unten, blau: Nase nach oben) und das Querruder der Spitfire, das im Netz des Flügels steckt.
const NW = 20;
function flexU(root, b, y0) { return { uInv: { value: new T.Matrix4() }, uFwd: { value: new T.Matrix4() }, uX: { value: new Float32Array(NW) }, uF: { value: Array.from({ length: NW }, () => new T.Vector4()) }, uB: { value: new T.Vector2(y0, b) }, uTint: { value: 1 }, uAil: { value: new T.Vector2() }, root }; }
function flexSync(U) { U.root.updateMatrixWorld(true); U.uFwd.value.copy(U.root.matrixWorld); U.uInv.value.copy(U.root.matrixWorld).invert(); }
// uF: Biegung und Verdrehung links, Biegung und Verdrehung rechts (m, rad, wie gezeichnet); uX: Lage der Drehachse; hinge: GLSL, x des Scharniers aus az = |z|
function flexMat(mat, U, key, hinge, plain) {
  if (mat.isShaderMaterial || mat.isMeshBasicMaterial && mat.transparent) return mat;
  const m = mat.clone(), had = Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile'), old = mat.onBeforeCompile; m.userData = mat.userData;
  m.onBeforeCompile = (sh, r) => {
    if (had && old) old.call(m, sh, r);
    for (const k of ['uInv', 'uFwd', 'uX', 'uF', 'uB', 'uAil']) sh.uniforms[k] = U[k]; sh.uniforms.uTint = plain ? { value: 0 } : U.uTint;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform mat4 uInv, uFwd; uniform float uX[${NW}]; uniform vec4 uF[${NW}]; uniform vec2 uB, uAil; varying float vTw; varying float vAil;`)
      .replace('#include <project_vertex>', `vec4 wP = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wP = instanceMatrix * wP;
#endif
wP = uInv * (modelMatrix * wP); vAil = 0.0;
{ float az = abs(wP.z), u = clamp((az - uB.x) / (uB.y - uB.x), 0.0, 1.0) * ${NW - 1}.0; int i = int(min(u, ${NW - 2}.0)); float f = u - float(i);
  vec4 q = mix(uF[i], uF[i + 1], f); vec2 d = wP.z < 0.0 ? q.xy : q.zw; float xa = mix(uX[i], uX[i + 1], f);
  ${hinge ? `d *= step(-2.0, wP.x); { float xh = ${hinge}; if (az > 2.85 && az < 4.95 && wP.x < xh) { vAil = 1.0; wP.y -= sin(wP.z < 0.0 ? uAil.x : uAil.y) * (xh - wP.x); } }` : ''}
  wP.y += d.x + sin(d.y) * (wP.x - xa); vTw = d.y; }
wP = uFwd * wP; vec4 mvPosition = viewMatrix * wP; gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTint; varying float vTw; varying float vAil;')
      .replace('#include <output_fragment>', `{ float a = abs(vTw) * 7.0, k = uTint * 0.78 * a / (0.35 + a), l = 0.35 + 0.9 * dot(outgoingLight, vec3(0.3, 0.6, 0.1)); outgoingLight = mix(outgoingLight, (vTw < 0.0 ? vec3(0.92, 0.05, 0.05) : vec3(0.05, 0.30, 0.95)) * l, k); outgoingLight = mix(outgoingLight, vec3(0.90, 0.42, 0.02) * l, smoothstep(0.5, 0.9, vAil) * 0.75); }
#include <output_fragment>`);
  };
  m.customProgramCacheKey = () => 'arv-' + key + (had ? mat.uuid : '');
  return m;
}
// skip: Teile, die starr bleiben; plain: Teile, die mitgehen, aber ihre Farbe behalten (Triebwerke)
function flexGroup(g, U, key, skip, hinge, plain) { const D = [new Map(), new Map()]; g.traverse(o => { if (!o.material || o.isSprite || (skip && skip(o))) return; const pl = plain && plain(o) ? 1 : 0, done = D[pl], one = m => { if (!done.has(m)) done.set(m, flexMat(m, U, key, hinge, pl)); return done.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); o.frustumCulled = false; }); }
// Ruder in kräftiger Farbe (eigener Werkstoff je Teil, nach flexGroup)
function paintCtl(list, col) { for (const g of list) g.traverse(o => { if (!o.isMesh) return; const one = m => { const n = m.userData.arvCol === col ? m : m.clone(); if (n !== m) { n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; n.userData = { arvCol: col }; n.map = null; n.color.copy(lin(col)).multiplyScalar(0.8); n.metalness = 0; n.envMapIntensity = 0.35; } return n; }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); }
// Bogen mit Spitze: Drehung um eine Achse (x: Rollen, z: Nicken); set(Anteil −1 … 1)
function turnArrow(color, r, w, axis) {
  const g = new T.Group(), mat = mStd(color, { roughness: 0.4, emissive: color, emissiveIntensity: 0.35 }), body = mesh(new T.BufferGeometry(), mat, g), tip = mesh(new T.ConeGeometry(w * 2.8, w * 6.5, 16), mat, g); let key = '';
  g.set = k => { g.visible = Math.abs(k) > 0.04; const q = Math.round(clamp(k, -1, 1) * 40) / 40; if (!g.visible || key === q) return; key = q; const a1 = q * 1.9, P = u => axis === 'x' ? V(0, Math.cos(u) * r, Math.sin(u) * r) : V(Math.cos(u) * r, Math.sin(u) * r, 0), pts = []; for (let i = 0; i <= 28; i++) pts.push(P(a1 * i / 28)); body.geometry.dispose(); body.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, w, 8, false); const t = P(a1), d = P(a1 + Math.sign(q) * 0.02).sub(t).normalize(); tip.position.copy(t).addScaledVector(d, w * 3); tip.quaternion.setFromUnitVectors(V(0, 1, 0), d); };
  return g;
}
