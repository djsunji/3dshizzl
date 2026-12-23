// Bausteine für Gebäude (aus helikopter-leistung/src/js/26-plaetze.js): viele kleine Körper zu einem Netz, Fassaden, Schilder, Windsack, Lichter, Dörfer.
/* Baukasten: viele kleine Körper mit eigener Farbe zu einem Netz verschmelzen */
function bau() {
  const pos = [], nor = [], col = [], c = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = V(0, 0, 0), nm = new T.Matrix3();
  const add = (g0, farbe, p, rot, sc) => { const g = g0.index ? g0.toNonIndexed() : g0; if (!g.attributes.normal) g.computeVertexNormals(); m.compose(V(...p), q.setFromEuler(e.set(...(rot || [0, 0, 0]))), sc ? V(...sc) : V(1, 1, 1)); nm.getNormalMatrix(m); c.set(farbe).convertSRGBToLinear();
    const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } };
  const UB = new T.BoxGeometry(1, 1, 1), UC = new T.CylinderGeometry(1, 1, 1, 12);
  const o = { add, box: (f, x, y, z, w, h, d, ry, rz) => { add(UB, f, [x, y + h / 2, z], [0, ry || 0, rz || 0], [w, h, d]); return o; }, zyl: (f, x, y, z, r, h, seg) => { add(seg ? new T.CylinderGeometry(1, 1, 1, seg) : UC, f, [x, y + h / 2, z], null, [r, h, r]); return o; },
    stab: (f, a, b, r) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(); const g = new T.CylinderGeometry(r, r, L, 6); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); add(g, f, A.add(B).multiplyScalar(0.5).toArray()); return o; },
    fertig: (parent, mat) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const k = new T.Mesh(g, mat || MBAU); k.castShadow = k.receiveShadow = true; k.raycast = () => {}; parent.add(k); return k; } };
  return o;
}
const MBAU = mStd('#ffffff', { vertexColors: true, roughness: 0.8 }), MMET = mStd('#ffffff', { vertexColors: true, roughness: 0.4, metalness: 0.4, envMapIntensity: 0.7 });
/* Fassaden: Fenster aus der Lage gerechnet, nachts leuchten manche. Gilt für Kästen ohne Drehung */
const FASU = { uBase: { value: 0 }, uNacht: BODU.uNacht };
function fassMat(o) {
  const m = mStd('#ffffff', Object.assign({ roughness: 0.75 }, o));
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, FASU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp; varying vec3 vFn;').replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec4 q = vec4(position, 1.0); vec3 nn = normal;
  #ifdef USE_INSTANCING
    q = instanceMatrix * q;
  #endif
  vFp = (modelMatrix * q).xyz; vFn = nn; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBase; uniform float uNacht; varying vec3 vFp; varying vec3 vFn;\nfloat h2f(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
  float gGlas = 0.0, gLicht = 0.0;
  if (abs(vFn.y) < 0.5) { vec2 u = vec2(abs(vFn.x) > 0.5 ? vFp.z : vFp.x, vFp.y - uBase - 0.6) / vec2(2.9, 3.2), id = floor(u), f = fract(u); vec2 w = max(fwidth(u), vec2(0.001));
    vec2 a = smoothstep(vec2(0.2, 0.27) - w, vec2(0.2, 0.27) + w, f) * (1.0 - smoothstep(vec2(0.8, 0.83) - w, vec2(0.8, 0.83) + w, f)); float nah = 1.0 - smoothstep(0.35, 0.9, max(w.x, w.y));
    gGlas = mix(0.33, a.x * a.y, nah); float r = h2f(id + floor(vFn.xz * 7.0)); gLicht = step(0.62, r) * gGlas;
    diffuseColor.rgb = mix(diffuseColor.rgb * (0.93 + 0.07 * step(0.06, f.y)), mix(vec3(0.035, 0.05, 0.07), vec3(0.12, 0.16, 0.2), r), gGlas); }
  else diffuseColor.rgb = vec3(0.2, 0.2, 0.195) * (0.85 + 0.3 * h2f(floor(vFp.xz * 0.5)));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.12, gGlas);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += uNacht * gLicht * vec3(1.0, 0.66, 0.3) * 0.75;'); };
  m.customProgramCacheKey = () => 'fassade'; return m;
}
const MFAS = fassMat();
/* Beschriftete Bodenflächen */
function schild(parent, w, d, W, H, draw, x, y, z, o) { const k = canvasTex(W, H); draw(k.g, W, H); k.t.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(w, d), mStd('#ffffff', Object.assign({ map: k.t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }, o))); m.rotation.x = -PI / 2; m.rotation.z = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.raycast = () => {}; parent.add(m); return m; }
const hMal = (g, c, W, H, k) => { g.fillStyle = c; const w = W * k * 0.62, h = H * k, s = w * 0.27; g.fillRect((W - w) / 2, (H - h) / 2, s, h); g.fillRect((W + w) / 2 - s, (H - h) / 2, s, h); g.fillRect((W - w) / 2, H / 2 - s / 2, w, s); };
/* Windsack: zeigt mit dem Wind (Wind aus Osten) */
const SAECKE = [];
function windsack(parent, x, z, y) {
  const g = group(parent, [x, y || 0, z]), b = bau(); b.zyl('#e8eaec', 0, 0, 0, 0.06, 5.6); for (let i = 0; i < 5; i++) b.zyl(i % 2 ? '#f4f4f4' : '#d6451f', 0, i * 0.9, 0, 0.075, 0.9); b.fertig(g);
  const p = group(g, [0, 5.4, 0]), s = []; for (let i = 0; i < 5; i++) { const k = mesh(new T.CylinderGeometry(0.4 - i * 0.045, 0.445 - i * 0.045, 0.72, 14, 1, true), mStd(i % 2 ? '#f5f5f5' : '#e2541c', { side: T.DoubleSide }), null); k.castShadow = true; s.push(k); p.add(k); }
  SAECKE.push({ p, s });
}
function windStep(t) {
  const bl = 0.45, dir = 0.3; for (const w of SAECKE) { w.p.rotation.y = dir + 0.09 * Math.sin(t * 1.3) * (1.4 - bl); let x = 0, y = 0; w.s.forEach((k, i) => { const a = lerp(-1.45, -0.06, Math.pow(bl, 0.6)) - i * 0.03 * (1 - bl) + 0.05 * bl * Math.sin(t * 7 - i * 0.9), dx = -Math.cos(a) * 0.36, dy = Math.sin(a) * 0.36; k.position.set(x + dx, y + dy, 0); k.rotation.z = Math.atan2(dy, dx) - PI / 2; x += dx * 2; y += dy * 2; }); }
}
/* Lichter am Rand: kleine Körper, nachts mit Schein */
const glanzT = (() => { const k = canvasTex(64, 64), g = k.g.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.g.fillStyle = g; k.g.fillRect(0, 0, 64, 64); k.t.encoding = T.LinearEncoding; return k.t; })();
const LICHTER = [];
function lichter(parent, L, farbe, s) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L.flat(), 3)); const m = new T.PointsMaterial({ map: glanzT, color: farbe, size: s || 1.6, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false }); const p = new T.Points(g, m); p.raycast = () => {}; parent.add(p); LICHTER.push(p); return p; }
themeHooks.push(d => LICHTER.forEach(l => { l.material.opacity = d ? 1 : 0.0; l.visible = d; }));

/* ---------- Häuser: Wohnhäuser mit Satteldach (Dörfer) ---------- */
function dorf(parent, L) {
  const b = bau(), dach = new T.BufferGeometry(); { const p = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [-0.5, 1, 0], [0.5, 1, 0]], f = [[0, 5, 1], [0, 4, 5], [2, 4, 3], [2, 5, 4], [1, 5, 2], [0, 3, 4]]; dach.setAttribute('position', new T.Float32BufferAttribute(f.flat().flatMap(i => p[i]), 3)); dach.computeVertexNormals(); }
  const R = rnd(515), WD = ['#efe9dc', '#e6dcc7', '#f3f1ea', '#d9cdb4', '#e8d9c9'], DC = ['#8c4a35', '#7a4031', '#6b4a3c', '#5d5a58', '#9a5a40'];
  for (const [cx, cz, r, n] of L) for (let i = 0; i < n; i++) { const a = R() * TAU, d = r * Math.sqrt(R()), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d * 0.7, y = hAt(x, z) - 0.3, w = 9 + R() * 7, t = 8 + R() * 3, h = 4.8 + R() * 3, ry = (R() < 0.5 ? 0 : PI / 2) + (R() - 0.5) * 0.3 + a * 0.1; b.box(WD[(R() * 5) | 0], x, y, z, w, h, t, ry); b.add(dach, DC[(R() * 5) | 0], [x, y + h, z], [0, ry, 0], [w + 1, 2.6 + R() * 1.6, t + 1.4]); b.box('#35404b', x, y + 1.2, z, w * 0.75, 1.3, t + 0.06, ry); }
  return b.fertig(parent);
}

