// Verformen in der Grafikkarte: die Flügel biegen und verdrehen sich im Bezugssystem des Flugzeugs (Biegung w, Verdrehung um die elastische Achse).
// Jeder Werkstoff der Flügelteile bekommt dieselbe Funktion; die Werte je Flugzeug stehen in einem Satz Uniforms.
const NW = 24;
function flexU(root, span) { return { uInv: { value: new T.Matrix4() }, uFwd: { value: new T.Matrix4() }, uX: { value: new Float32Array(NW) }, uW: { value: new Float32Array(NW) }, uT: { value: new Float32Array(NW) }, uSgn: { value: 1 }, uTS: { value: 1 }, uSpan: { value: span }, root }; }
function flexSync(U) { U.root.updateMatrixWorld(true); U.uFwd.value.copy(U.root.matrixWorld); U.uInv.value.copy(U.root.matrixWorld).invert(); }
// uW Biegung (m, nach oben), uT Verdrehung (rad, Nase hoch), uX Lage der elastischen Achse; uSgn und uTS: Vorzeichen von Biegung und Verdrehung am linken Flügel
function flexMat(mat, U, key) {
  const m = mat.clone(), had = Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile'), old = mat.onBeforeCompile; m.userData = mat.userData;
  m.onBeforeCompile = (sh, r) => {
    if (had && old) old.call(m, sh, r);
    for (const k of ['uInv', 'uFwd', 'uX', 'uW', 'uT', 'uSgn', 'uTS', 'uSpan']) sh.uniforms[k] = U[k];
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform mat4 uInv, uFwd; uniform float uX[${NW}]; uniform float uW[${NW}]; uniform float uT[${NW}]; uniform float uSgn, uTS, uSpan;`)
      .replace('#include <project_vertex>', `vec4 wP = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wP = instanceMatrix * wP;
#endif
wP = uInv * (modelMatrix * wP);
{ float u = clamp(abs(wP.z) / uSpan, 0.0, 1.0) * ${NW - 1}.0; int i = int(min(u, ${NW - 2}.0)); float f = u - float(i), l = wP.z < 0.0 ? uSgn : 1.0, lt = wP.z < 0.0 ? uTS : 1.0;
  wP.y += l * mix(uW[i], uW[i + 1], f) + lt * sin(mix(uT[i], uT[i + 1], f)) * (wP.x - mix(uX[i], uX[i + 1], f)); }
wP = uFwd * wP; vec4 mvPosition = viewMatrix * wP; gl_Position = projectionMatrix * mvPosition;`);
  };
  m.customProgramCacheKey = () => 'flex-' + key + (had ? mat.uuid : '');
  return m;
}
function flexGroup(g, U, key) { const done = new Map(); g.traverse(o => { if (!o.material || o.isSprite) return; const one = m => { if (!done.has(m)) done.set(m, flexMat(m, U, key)); return done.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); o.frustumCulled = false; }); }
const arr = (a, s, span) => { const u = clamp(Math.abs(s) / span, 0, 1) * (NW - 1), i = Math.min(NW - 2, Math.floor(u)); return a[i] + (a[i + 1] - a[i]) * (u - i); };
// Farbe der Ruder: eigener Werkstoff je Teil, umschaltbar
const TINT = [];
// own: die Werkstoffe gehören schon nur diesem Teil (nach flexGroup), nicht noch einmal kopieren (clone verliert onBeforeCompile)
function tint(g, col, own) { const done = new Map(); g.traverse(o => { if (!o.isMesh || o.userData.noTint) return; const one = m => { if (!done.has(m)) { const n = own ? m : m.clone(); TINT.push({ n, c0: m.color.clone(), c1: lin(col).multiplyScalar(0.62), e0: n.envMapIntensity, m0: n.metalness }); done.set(m, n); } return done.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); }
function setTint(on) { for (const t of TINT) { t.n.color.copy(on ? t.c1 : t.c0); if (t.e0 !== undefined) t.n.envMapIntensity = on ? Math.min(t.e0, 0.3) : t.e0; if (t.m0 !== undefined) t.n.metalness = on ? 0 : t.m0; } }
const CC = { ail: '#f2a516', inn: '#f7d23e', elev: '#2f7de0', rud: '#d6246e', tab: '#16a34a', sp: '#8f55e8', lift: '#1d9bf0', drag: '#e8590c', help: '#16a34a', bad: '#e0364b' };
// Bogen mit Spitze: zeigt eine Drehung um eine Achse (x: Rollen, y: Gieren); set(Anteil −1 … 1)
function turnArrow(color, r, w, axis) {
  const g = new T.Group(), mat = mStd(color, { roughness: 0.4, emissive: color, emissiveIntensity: 0.35 }), body = mesh(new T.BufferGeometry(), mat, g), tip = mesh(new T.ConeGeometry(w * 2.8, w * 6.5, 16), mat, g); let key = '';
  g.set = k => { g.visible = Math.abs(k) > 0.04; const q = Math.round(k * 40) / 40; if (!g.visible || key === q) return; key = q; const a1 = q * 1.9, P = u => axis === 'x' ? V(0, Math.cos(u) * r, Math.sin(u) * r) : V(Math.cos(u) * r, 0, Math.sin(u) * r), pts = []; for (let i = 0; i <= 28; i++) pts.push(P(a1 * i / 28)); body.geometry.dispose(); body.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, w, 8, false); const t = P(a1), d = P(a1 + Math.sign(q) * 0.02).sub(t).normalize(); tip.position.copy(t).addScaledVector(d, w * 3); tip.quaternion.setFromUnitVectors(V(0, 1, 0), d); };
  return g;
}
