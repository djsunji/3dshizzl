// Verformen in der Grafikkarte: beide Flügel biegen sich im Bezugssystem des Flugzeugs, der Aussenflügel lässt sich strecken.
// Dazu die Farbe der Belastung: grün wenig, gelb mehr, rot nahe an der Grenze. Übernommen aus aileron-reversal/src/js/28-verformen.js und angepasst.
const NW = 24;
function flexU(root) { return { uInv: { value: new T.Matrix4() }, uFwd: { value: new T.Matrix4() }, uX: { value: new Float32Array(NW) }, uF: { value: Array.from({ length: NW }, () => new T.Vector3()) }, uB: { value: new T.Vector4(R.Y0, R.B, 11, 1) }, uTint: { value: 1 }, root }; }
function flexSync(U) { U.root.updateMatrixWorld(true); U.uFwd.value.copy(U.root.matrixWorld); U.uInv.value.copy(U.root.matrixWorld).invert(); }
// uF: Biegung (m), Verdrehung (rad), Belastung; uX: Lage der Drehachse; uB: Wurzel, Spitze, Beginn der Streckung, Faktor
function flexMat(mat, U, key, plain) {
  if (mat.isShaderMaterial || mat.isMeshBasicMaterial && mat.transparent) return mat;
  const m = mat.clone(), had = Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile'), old = mat.onBeforeCompile; m.userData = mat.userData;
  m.onBeforeCompile = (sh, r) => {
    if (had && old) old.call(m, sh, r);
    for (const k of ['uInv', 'uFwd', 'uX', 'uF', 'uB']) sh.uniforms[k] = U[k]; sh.uniforms.uTint = plain ? { value: 0 } : U.uTint;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform mat4 uInv, uFwd; uniform float uX[${NW}]; uniform vec3 uF[${NW}]; uniform vec4 uB; varying vec2 vLd;`)
      .replace('#include <project_vertex>', `vec4 wP = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wP = instanceMatrix * wP;
#endif
wP = uInv * (modelMatrix * wP); vLd = vec2(0.0);
{ float az = abs(wP.z), d = max(0.0, az - uB.z) * (uB.w - 1.0); wP.z += sign(wP.z) * d; wP.x -= d * 0.6; wP.y += d * 0.098; az += d;
  float u = clamp((az - uB.x) / (uB.y - uB.x), 0.0, 1.0) * ${NW - 1}.0; int i = int(min(u, ${NW - 2}.0)); float f = u - float(i);
  vec3 q = mix(uF[i], uF[i + 1], f); wP.y += q.x + sin(q.y) * (wP.x - mix(uX[i], uX[i + 1], f)); vLd = vec2(q.z, step(uB.x - 0.2, az)); }
wP = uFwd * wP; vec4 mvPosition = viewMatrix * wP; gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTint; varying vec2 vLd;')
      .replace('#include <output_fragment>', `{ float a = vLd.x, l = 0.35 + 0.9 * dot(outgoingLight, vec3(0.3, 0.6, 0.1)); vec3 c = mix(vec3(0.05, 0.50, 0.16), vec3(0.95, 0.62, 0.02), smoothstep(0.42, 0.68, a)); c = mix(c, vec3(0.92, 0.04, 0.05), smoothstep(0.68, 0.86, a)); outgoingLight = mix(outgoingLight, c * l, uTint * vLd.y * (0.50 + 0.38 * smoothstep(0.42, 0.75, a))); }
#include <output_fragment>`);
  };
  m.customProgramCacheKey = () => 'gla-' + key + (had ? mat.uuid : '');
  return m;
}
// skip: Teile, die starr bleiben; plain: Teile, die mitgehen, aber ihre Farbe behalten
function flexGroup(g, U, key, skip, plain) { const D = [new Map(), new Map()]; g.traverse(o => { if (!o.material || o.isSprite || (skip && skip(o))) return; const pl = plain && plain(o) ? 1 : 0, done = D[pl], one = m => { if (!done.has(m)) done.set(m, flexMat(m, U, key, pl)); return done.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); o.frustumCulled = false; }); }
// Ruder in kräftiger Farbe (eigener Werkstoff je Teil, nach flexGroup)
function paintCtl(list, col) { for (const g of list) g.traverse(o => { if (!o.isMesh) return; const one = m => { const n = m.clone(); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; n.map = null; n.color.copy(lin(col)).multiplyScalar(0.8); n.metalness = 0; n.envMapIntensity = 0.35; return n; }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); }
