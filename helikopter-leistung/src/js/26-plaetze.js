// Die drei Schauplätze: Flugplatz mit FATO, Landeplatz im Wald, Dachlandeplatz auf dem Spital in der Stadt. Jeder ist eine Gruppe (ORT), sichtbar ist nur einer.
const ORT = { field: group(scene), pad: group(scene), deck: group(scene, [0, -32, 0]) };
const ortHooks = [];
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
/* Windsack: zeigt mit dem Wind (Gegenwind kommt aus +x) */
const SAECKE = [];
function windsack(parent, x, z, y) {
  const g = group(parent, [x, y || 0, z]), b = bau(); b.zyl('#e8eaec', 0, 0, 0, 0.06, 5.6); for (let i = 0; i < 5; i++) b.zyl(i % 2 ? '#f4f4f4' : '#d6451f', 0, i * 0.9, 0, 0.075, 0.9); b.fertig(g);
  const p = group(g, [0, 5.4, 0]), s = []; for (let i = 0; i < 5; i++) { const k = mesh(new T.CylinderGeometry(0.4 - i * 0.045, 0.445 - i * 0.045, 0.72, 14, 1, true), mStd(i % 2 ? '#f5f5f5' : '#e2541c', { side: T.DoubleSide }), null); k.castShadow = true; s.push(k); p.add(k); }
  SAECKE.push({ p, s });
}
function windStep(t) {
  const q = Math.abs(S.hw), bl = clamp(q / 15, 0.06, 1), dir = S.hw >= 0 ? 0 : PI; for (const w of SAECKE) { w.p.rotation.y = dir + 0.09 * Math.sin(t * 1.3) * (1.4 - bl); let x = 0, y = 0; w.s.forEach((k, i) => { const a = lerp(-1.45, -0.06, Math.pow(bl, 0.6)) - i * 0.03 * (1 - bl) + 0.05 * bl * Math.sin(t * 7 - i * 0.9), dx = -Math.cos(a) * 0.36, dy = Math.sin(a) * 0.36; k.position.set(x + dx, y + dy, 0); k.rotation.z = Math.atan2(dy, dx) - PI / 2; x += dx * 2; y += dy * 2; }); }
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

/* ---------- Flugplatz ---------- */
(() => {
  const G = ORT.field;
  schild(G, 9, 9, 256, 256, (g, W, H) => hMal(g, '#ffffff', W, H, 0.92), 0, 0.03, 0);
  schild(G, 14, 14, 256, 256, (g, W, H) => { g.strokeStyle = '#fff'; g.lineWidth = 15; g.lineJoin = 'round'; g.beginPath(); g.moveTo(W / 2, 14); g.lineTo(W - 16, H - 22); g.lineTo(16, H - 22); g.closePath(); g.stroke(); }, 60, 0.03, 0);
  for (let d = 100; d <= 350; d += 50) { schild(G, 9, 4.2, 256, 120, (g, W, H) => { g.fillStyle = '#fff'; g.font = '800 112px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d, W / 2, H / 2 + 6); }, d, 0.03, 7.2); schild(G, 24, 0.35, 8, 8, (g, W, H) => { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, 0, W, H); }, d, 0.028, 0); }
  const b = bau();
  // Hangar mit Tonnendach, Tor offen; Abfertigung mit kleinem Turm; Tankstelle; Zaun
  const HX = -92, HZ = -138, tonne = new T.CylinderGeometry(1, 1, 1, 28, 1, false, 0, PI); tonne.rotateZ(PI / 2); tonne.rotateX(PI / 2 * 0);
  b.box('#dfe4e8', HX, 0, HZ - 3, 44, 7, 0.4); b.box('#cfd6dc', HX - 22, 0, HZ + 9, 0.5, 7, 24); b.box('#cfd6dc', HX + 22, 0, HZ + 9, 0.5, 7, 24); b.box('#e7ebee', HX, 6.4, HZ + 21, 44.6, 1.6, 0.6); b.box('#5d7488', HX - 16, 0, HZ + 21.4, 12, 6.4, 0.35); b.box('#5d7488', HX + 16, 0, HZ + 21.4, 12, 6.4, 0.35); b.box('#30363c', HX, 0.02, HZ + 9, 43, 0.05, 23);
  { const g = new T.CylinderGeometry(1, 1, 1, 30, 1, false, -PI / 2, PI); g.rotateX(-PI / 2); b.add(g, '#8d9aa6', [HX, 7, HZ + 9], [0, 0, 0], [23, 6.4, 25]); }
  b.box('#f1f0ec', -22, 0, HZ + 6, 34, 4.2, 12); b.box('#2f3e4c', -22, 1.2, HZ + 12.05, 31, 1.9, 0.12); b.box('#b8bec4', -22, 4.2, HZ + 6, 35, 0.4, 13); b.box('#f1f0ec', -10, 4.6, HZ + 5, 6.5, 6, 6.5); b.box('#26323d', -10, 10.6, HZ + 5, 7.6, 2.6, 7.6); b.box('#c3c9ce', -10, 13.2, HZ + 5, 8.6, 0.4, 8.6);
  b.zyl('#f4f4f4', 38, 0, HZ + 8, 1.5, 4); b.box('#d6451f', 42, 0, HZ + 8, 1, 1.8, 0.8);
  for (let x = -480; x < 180; x += 6) if (Math.abs(x + 92) > 26 && Math.abs(x + 22) > 20) b.box('#8f979e', x, 0, -120 - 26, 0.08, 1.5, 0.08);
  for (const [x, z, c] of [[-10, -121, '#b22a22'], [-14, -121, '#2f5d8f'], [-30, -121, '#e9e9e9'], [-34, -121, '#4a4f55']]) { b.box(c, x, 0.35, z, 1.8, 0.75, 4.3); b.box('#20262c', x, 1.05, z - 0.2, 1.55, 0.55, 2.3); }
  b.fertig(G); windsack(G, -26, -24);
  // Randlichter
  const L = [], W = bau(); for (let x = -20; x <= 380; x += 25) for (const z of [-14, 14]) { L.push([x, 0.35, z]); W.zyl('#e8e8e8', x, 0, z, 0.12, 0.3, 8); } W.fertig(G); lichter(G, L, '#ffe9b8', 2.2);
  // Hindernisse der Abflugfläche: Baumreihe bei 960 m (27-baeume.js), Baustelle mit Kran bei 1,520 m
  const k = bau(), kx = 1520, y = '#e0a21c'; const mast = (x, z, h) => { for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) k.box(y, x + dx, 0, z + dz, 0.22, h, 0.22); for (let i = 0; i < h / 2; i++) { k.stab(y, [x - 0.8, i * 2, z - 0.8], [x + 0.8, i * 2 + 2, z - 0.8], 0.06); k.stab(y, [x + 0.8, i * 2, z + 0.8], [x - 0.8, i * 2 + 2, z + 0.8], 0.06); k.stab(y, [x - 0.8, i * 2, z + 0.8], [x - 0.8, i * 2 + 2, z - 0.8], 0.06); k.stab(y, [x + 0.8, i * 2, z - 0.8], [x + 0.8, i * 2 + 2, z + 0.8], 0.06); } };
  mast(kx, 0, 41); k.box(y, kx, 40, 0, 2.2, 2.2, 2.2); k.stab(y, [kx, 42, 0], [kx, 46, 0], 0.25); for (const s of [-0.7, 0.7]) k.stab(y, [kx + s, 41.4, -13], [kx + s, 41.4, 42], 0.14); k.stab(y, [kx, 43, -11], [kx, 43, 40], 0.12); for (let z = -12; z < 41; z += 2) { k.stab(y, [kx - 0.7, 41.4, z], [kx, 43, z + 1], 0.05); k.stab(y, [kx + 0.7, 41.4, z + 2], [kx, 43, z + 1], 0.05); } k.stab('#333', [kx, 46, 0], [kx, 43, 30], 0.05); k.stab('#333', [kx, 46, 0], [kx, 43, -10], 0.05); k.box('#8d8d8d', kx, 38.4, -11.5, 2, 3, 2.6); k.stab('#333', [kx, 41, 26], [kx, 24, 26], 0.04);
  for (let f = 0; f < 5; f++) { k.box('#b9b5ac', kx + 22, f * 3.4 + 3.1, 16, 26, 0.35, 34); for (let a = 0; a < 4; a++) for (let c = 0; c < 5; c++) k.box('#aaa69e', kx + 11 + a * 7.3, f * 3.4, 1.5 + c * 7.3, 0.45, 3.2, 0.45); }
  k.fertig(G, MMET); lichter(G, [[kx, 46.4, 0], [kx, 41.6, 42]], '#ff3b30', 9);
  dorf(G, [[620, -560, 190, 70], [-760, 700, 220, 60], [1900, 760, 230, 60], [2600, -1100, 260, 60], [900, 900, 120, 26]]);
})();

/* ---------- Landeplatz im Wald ---------- */
(() => {
  const G = ORT.pad, b = bau();
  b.add(new T.CylinderGeometry(13.6, 14.4, 0.5, 64), '#a9aaa6', [0, -0.24, 0]);
  schild(G, 27, 27, 1024, 1024, (g, W, H) => { g.fillStyle = '#74787b'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 2, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 16; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 22, 0, TAU); g.stroke(); g.strokeStyle = '#f0c12b'; g.lineWidth = 34; g.beginPath(); g.arc(W / 2, H / 2, W * 0.255, 0, TAU); g.stroke(); hMal(g, '#ffffff', W, H, 0.3); g.font = '800 58px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('3.8 t', W * 0.72, H * 0.83); }, 0, 0.03, 0);
  // Blockhütte, Holzstapel, Löschkasten
  b.box('#6d4a2f', -24, 0, -23, 8, 3, 6, 0.5); { const g = new T.CylinderGeometry(1, 1, 1, 3, 1); g.rotateZ(PI / 2); b.add(g, '#4e4640', [-24, 3.4, -23], [0, 0.5, 0], [9.4, 1.6, 4.4]); } b.box('#2c3a45', -21.8, 1, -20.2, 1.4, 1.1, 0.2, 0.5); for (let i = 0; i < 9; i++) b.add(new T.CylinderGeometry(0.22, 0.22, 3, 8), '#a98457', [-17 + (i % 5) * 0.45, 0.24 + Math.floor(i / 5) * 0.42, -26], [PI / 2, 0, 0]); b.box('#c8281e', -17, 0, 17, 1.6, 1.1, 0.8, -0.6);
  b.box('#e9e9e9', -31, 0.4, 8, 5, 1.2, 2.1, 0.42); b.box('#c8281e', -31, 0.95, 8, 5.03, 0.22, 2.13, 0.42); b.box('#232a31', -30.4, 1.6, 7.75, 3.4, 0.7, 1.9, 0.42);
  // Freileitung quer zum Abflug, 22 m hoch
  const px = 420, zs = [-560, -330, -110, 110, 330, 560], ma = '#8a9299'; for (const z of zs) { for (const [dx, dz] of [[-1.7, -1.7], [1.7, -1.7], [1.7, 1.7], [-1.7, 1.7]]) b.stab(ma, [px + dx, 0, z + dz], [px + dx * 0.18, 22, z + dz * 0.18], 0.13); for (let i = 0; i < 6; i++) { const a = 1.7 - i * 0.25, c = 1.7 - (i + 1) * 0.25, y0 = i * 3.6, y1 = y0 + 3.6; b.stab(ma, [px - a, y0, z - a], [px + c, y1, z - c], 0.07); b.stab(ma, [px + a, y0, z + a], [px - c, y1, z + c], 0.07); } b.stab(ma, [px - 5, 19.4, z], [px + 5, 19.4, z], 0.16); }
  b.fertig(G, MMET);
  const P = []; for (let i = 0; i < zs.length - 1; i++) for (const [dx, y] of [[-4.8, 18.4], [0, 22], [4.8, 18.4]]) { const p = []; for (let k = 0; k <= 16; k++) { const u = k / 16; p.push(V(px + dx, y - 4.4 * 4 * u * (1 - u) * 0.7, lerp(zs[i], zs[i + 1], u))); } P.push({ p, c: '#2b3138', a: 0.95 }); }
  const w = tubes(1.3); tubeGeo(P, w.geometry); G.add(w);
  const L = []; for (let i = 0; i < 16; i++) L.push([Math.cos(i / 16 * TAU) * 13.7, 0.25, Math.sin(i / 16 * TAU) * 13.7]); lichter(G, L, '#74ff9c', 1.6); windsack(G, -14, 24);
  dorf(G, [[1900, -900, 240, 60], [2400, 1000, 220, 50], [-1500, 1500, 200, 40]]);
})();

/* ---------- Spital mit Dachlandeplatz und Stadt ---------- */
const VERKEHR = [];
(() => {
  const G = ORT.deck, H0 = 32, b = bau(), f = bau(), R = rnd(4711);
  // Spital: zwei Flügel und ein Sockel; das Deck steht auf Stützen über dem vorderen Flügel
  const fb = (c, x, y, z, w, h, d) => f.box(c, x, y, z, w, h, d); fb('#eceff1', -22, 0, 0, 72, 25.6, 34); fb('#dfe5e8', -50, 0, 0, 22, 28.8, 74); fb('#cfd8dc', -20, 0, 27, 60, 9.6, 20); fb('#cfd8dc', -20, 0, -27, 60, 9.6, 20); f.fertig(G, fassMat({ vertexColors: true }));
  b.box('#c9d0d5', -22, 25.6, 0, 72.8, 0.7, 34.8); b.box('#c3cbd0', -50, 28.8, 0, 22.8, 0.7, 74.8); b.box('#9aa3aa', -46, 29.5, -22, 9, 2.2, 12); b.box('#9aa3aa', -53, 29.5, 20, 7, 1.8, 9); for (let i = 0; i < 5; i++) b.zyl('#aab2b8', -56 + i * 3.2, 29.5, -31, 1, 1.4);
  b.box('#8f989f', 0, H0 - 0.6, 0, 27, 0.55, 27); for (const x of [-11.5, 0, 11.5]) for (const z of [-11.5, 0, 11.5]) b.zyl('#aeb6bc', x, 26, z, 0.4, 5.6); for (const z of [-11.5, 0, 11.5]) { b.stab('#9ba4ab', [-11.5, 26.4, z], [0, 31, z], 0.16); b.stab('#9ba4ab', [11.5, 26.4, z], [0, 31, z], 0.16); }
  // Rampe, Aufzugskopf (niedriger als das Deck), Fangnetz mit Auslegern
  b.box('#a7aeb4', -21, H0 - 0.55, 0, 16, 0.4, 3.4); b.box('#dde2e6', -31.5, 26, 0, 6, 5.8, 7); b.box('#7f8a93', -28.4, 26.2, 0, 0.2, 5, 2.6);
  const net = canvasTex(256, 64); net.g.clearRect(0, 0, 256, 64); net.g.strokeStyle = 'rgba(214,220,226,.95)'; net.g.lineWidth = 2; for (let i = -64; i < 256; i += 10) { net.g.beginPath(); net.g.moveTo(i, 0); net.g.lineTo(i + 64, 64); net.g.moveTo(i + 64, 0); net.g.lineTo(i, 64); net.g.stroke(); } net.t.wrapS = T.RepeatWrapping; net.t.repeat.x = 4; net.t.needsUpdate = true;
  for (let s = 0; s < 4; s++) { const g = group(G, [0, H0 - 0.35, 0]); g.rotation.y = s * PI / 2; const m = mesh(new T.PlaneGeometry(30, 1.7), mStd('#ffffff', { map: net.t, transparent: true, side: T.DoubleSide, depthWrite: false }), g, [0, 0.12, 14.3], [-PI / 2 + 0.16, 0, 0]); m.raycast = () => {}; }
  for (let i = -13; i <= 13; i += 3.25) for (const s of [-1, 1]) { b.stab('#c8ced3', [i, H0 - 0.45, s * 13.4], [i, H0 - 0.15, s * 15.1], 0.05); b.stab('#c8ced3', [s * 13.4, H0 - 0.45, i], [s * 15.1, H0 - 0.15, i], 0.05); }
  b.fertig(G, MMET);
  // Deck: weisses Kreuz, rotes H (Spital), gelber Kreis, zulässige Masse
  schild(G, 26.6, 26.6, 1024, 1024, (g, W, H) => { g.fillStyle = '#3d6a55'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 900; i++) g.fillRect(R() * W, R() * H, 14, 14); g.strokeStyle = '#fff'; g.lineWidth = 15; g.strokeRect(14, 14, W - 28, H - 28); g.strokeStyle = '#f2c62f'; g.lineWidth = 26; g.beginPath(); g.arc(W / 2, H / 2, W * 0.335, 0, TAU); g.stroke();
    g.fillStyle = '#fff'; const k = 118; g.fillRect(W / 2 - k * 1.5, H / 2 - k / 2, k * 3, k); g.fillRect(W / 2 - k / 2, H / 2 - k * 1.5, k, k * 3); hMal(g, '#d4212b', W, H, 0.15); g.fillStyle = '#fff'; g.font = '800 62px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('3.8 t', W * 0.84, H * 0.94); g.fillText('D 14', W * 0.15, H * 0.94); }, 0, H0 + 0.02, 0, { transparent: false });
  const L = []; for (let i = -13; i <= 13; i += 4.33) L.push([i, H0 + 0.2, 13.2], [i, H0 + 0.2, -13.2], [13.2, H0 + 0.2, i], [-13.2, H0 + 0.2, i]); lichter(G, L, '#74ff9c', 1.5); windsack(G, -18, -11, H0 - 6);
  // Aufschrift und Kreuz an der Front
  { const k = canvasTex(1024, 128); k.g.fillStyle = '#f4f3ef'; k.g.fillRect(0, 0, 1024, 128); k.g.fillStyle = '#c8202b'; k.g.fillRect(6, 24, 80, 80); k.g.fillStyle = '#fff'; k.g.fillRect(36, 34, 20, 60); k.g.fillRect(16, 54, 60, 20); k.g.fillStyle = '#1c3d5a'; k.g.font = '800 96px Inter, Arial, sans-serif'; k.g.textBaseline = 'middle'; k.g.fillText('HOSPITAL', 112, 68); k.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(27, 3.4), mStd('#ffffff', { map: k.t }), G, [14.1, 24, 0], [0, PI / 2, 0]); m.raycast = () => {}; mesh(new T.PlaneGeometry(27, 3.4), m.material, G, [-22, 24, 17.1]); }
  // Stadt: Kästen im Raster, am Boulevard geschlossen, aussen niedriger
  const BL = [], F = ['#d9cdb8', '#c4b08f', '#dcd6ca', '#b89c7c', '#aeb6ba', '#c99a74', '#9da9ae', '#d2bd98', '#a97e62', '#cfc8ba', '#c2a99a', '#b7b39b'], rand = (x, z) => Math.hypot((x - 330) * 0.62, z * 0.9) - 860 - 380 * (vnoise(x * 0.0026 + 8, z * 0.0026) - 0.5);
  const put = (x, z, w, d, h, c) => BL.push([x, z, w, d, h, c || F[(R() * F.length) | 0]]);
  for (let i = -14; i < 20; i++) for (let j = -14; j < 14; j++) {
    const cx = STADT.x0 + (i + 0.5) * STADT.px, cz = STADT.z0 + (j + 0.5) * STADT.pz; if (rand(cx, cz) > -60) continue; const j0 = cz === 0, d0 = Math.hypot(cx * 0.8, cz);
    if (j0 && (cx < 24 && cx > -72)) continue;                                      // Spital
    if (j0 && cx > 24 && cx < 319) continue;                                       // Boulevard
    if (j0 && i === 3) { put(cx - 20, 0, 24, 66, 26 - 0.01, '#dfe3e6'); put(cx + 16, 16, 36, 30, 20); put(cx + 16, -18, 36, 28, 17); continue; }   // Querriegel, Dach 6 m unter dem Deck
    if (j0 && i === 9) { put(912, 0, 24, 30, 66, '#b8c4cd'); put(934, 0, 20, 60, 13); continue; }                                                 // Hochhaus
    const hm = clamp(27 - Math.abs(cz) * 0.018 - Math.abs(cx - 200) * 0.006, 7, 26), park = hsh(i + 90, j + 40) < 0.1 && Math.abs(cz) > 60; if (park) continue;
    if (hsh(i, j) < 0.55) { const h = clamp(hm * (0.75 + 0.35 * R()), 7, j0 ? 21 : 26), c = F[(R() * F.length) | 0], w = 80, d = 68, t = 13; put(cx, cz - d / 2 + t / 2, w, t, h, c); put(cx, cz + d / 2 - t / 2, w, t, h * (0.9 + 0.1 * R()), F[(R() * F.length) | 0]); put(cx - w / 2 + t / 2, cz, t, d - 2 * t, h * 0.92, c); if (R() < 0.75) put(cx + w / 2 - t / 2, cz, t, d - 2 * t, h * 0.95); }
    else { const n = 2 + (R() < 0.5 ? 1 : 0); for (let a = 0; a < n; a++) for (const s of [-1, 1]) put(cx - 40 + (a + 0.5) * 80 / n, cz + s * 19, 80 / n - 5 - R() * 5, 26 - R() * 7, clamp(hm * (0.6 + 0.6 * R()), 6, j0 ? 21 : 30)); }
  }
  const M = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), MFAS, BL.length), m4 = new T.Matrix4(), c = new T.Color(); BL.forEach((q, i) => { m4.makeScale(q[2], q[4], q[3]); m4.setPosition(q[0], 0, q[1]); M.setMatrixAt(i, m4); M.setColorAt(i, c.set(q[5]).convertSRGBToLinear()); }); M.castShadow = M.receiveShadow = true; M.frustumCulled = false; M.raycast = () => {}; G.add(M);
  // Satteldächer auf den Altbauten: rot, braun, Schiefer
  const flach = q => q[4] > 24 || (q[0] > 320 && q[0] < 380 && Math.abs(q[1]) < 34) || hsh(q[0], q[1]) < 0.2, DL = BL.filter(q => !flach(q)), DC = ['#8a4634', '#7a3d2f', '#94533b', '#6d4438', '#5a5654', '#4f5257', '#a05c42'];
  { const p = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [-0.5, 1, 0], [0.5, 1, 0]], f = [[0, 5, 1], [0, 4, 5], [2, 4, 3], [2, 5, 4], [1, 5, 2], [0, 3, 4]], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(f.flat().flatMap(i => p[i]), 3)); g.computeVertexNormals();
    const D = new T.InstancedMesh(g, mStd('#ffffff', { roughness: 0.9 }), DL.length), q4 = new T.Quaternion(), up = V(0, 1, 0); DL.forEach((q, i) => { const lx = q[2] >= q[3], w = (lx ? q[2] : q[3]) + 0.7, t = (lx ? q[3] : q[2]) + 1.3; m4.compose(V(q[0], q[4], q[1]), q4.setFromAxisAngle(up, lx ? 0 : PI / 2), V(w, clamp(t * 0.34, 2.4, 6), t)); D.setMatrixAt(i, m4); D.setColorAt(i, c.set(DC[(R() * DC.length) | 0]).convertSRGBToLinear()); }); D.castShadow = D.receiveShadow = true; D.frustumCulled = false; D.raycast = () => {}; G.add(D); }
  // Aufbauten auf den Flachdächern: Lüftung, Technik
  const dA = []; BL.forEach(q => { if (!flach(q) || Math.hypot(q[0] - 150, q[1]) > 900) return; const n = 1 + (R() * 3 | 0); for (let i = 0; i < n; i++) dA.push([q[0] + (R() - 0.5) * q[2] * 0.6, q[4], q[1] + (R() - 0.5) * q[3] * 0.6, 1.4 + R() * 3, 0.9 + R() * 1.5, 1.4 + R() * 3]); });
  const A = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mStd('#a2a9ae'), dA.length); dA.forEach((q, i) => { m4.makeScale(q[3], q[0] > 325 && q[0] < 360 && Math.abs(q[2]) < 34 ? 0.02 : q[4], q[5]); m4.setPosition(q[0], q[1], q[2]); A.setMatrixAt(i, m4); }); A.castShadow = true; A.frustumCulled = false; A.raycast = () => {}; G.add(A);
  lichter(G, [[912, 67, 0], [901, 66.5, 14], [901, 66.5, -14]], '#ff3b30', 8);
  // Verkehr: Autos in vier Spuren, zwei Trams, in den Querstrassen parkierte Autos
  const auto = bau(); auto.box('#ffffff', 0, 0.32, 0, 4.3, 0.72, 1.78); auto.box('#1c2329', -0.15, 1.0, 0, 2.3, 0.52, 1.55); auto.box('#ffffff', -0.2, 1.5, 0, 1.7, 0.06, 1.45); const aG = auto.fertig(group(null)).geometry, AC = ['#d9dcdf', '#1f2428', '#8a1c1c', '#27476e', '#f3f3f1', '#5b6168', '#c9a227', '#2f5b46'];
  const N = 70, P = 170, MA = new T.InstancedMesh(aG, MMET, N + P), q4 = new T.Quaternion(), e1 = V(1, 1, 1), up = V(0, 1, 0); MA.castShadow = true; MA.frustumCulled = false; MA.raycast = () => {}; G.add(MA);
  const cars = [...Array(N)].map((_, i) => ({ l: i % 4, x: 30 + R() * 280, v: 8 + R() * 4 })), Z = [-10.8, -6.6, 6.6, 10.8];
  for (let i = 0; i < N + P; i++) MA.setColorAt(i, c.set(AC[(R() * AC.length) | 0]).convertSRGBToLinear());
  for (let i = 0; i < P; i++) { const k = 1 + (R() * 7 | 0) - 3, sx = STADT.x0 + k * 96 + (R() < 0.5 ? -3.7 : 3.7), z = (R() < 0.5 ? -1 : 1) * (52 + R() * 260), qz = ((z - 42) % 84 + 84) % 84; m4.compose(V(sx, 0, qz < 9 || qz > 75 ? z + 20 : z), q4.setFromAxisAngle(up, PI / 2), e1); MA.setMatrixAt(N + i, m4); }
  const tb = bau(); for (const s of [-1, 0, 1]) { tb.box('#1d6fb8', s * 10.4, 0.5, 0, 9.9, 1.1, 2.3); tb.box('#1a2128', s * 10.4, 1.6, 0, 9.8, 1.05, 2.25); tb.box('#f2f4f5', s * 10.4, 2.65, 0, 9.9, 0.75, 2.3); } const tg = tb.fertig(group(null)).geometry, TR = [[1, 40, -2.07], [-1, 250, 2.07]].map(([d, x, z]) => { const m = new T.Mesh(tg, MMET); m.castShadow = true; m.position.set(x, 0, z); G.add(m); return { m, d }; });
  const fahr = dt => { cars.forEach((k, i) => { const d = k.l < 2 ? -1 : 1; k.x += d * k.v * dt; if (k.x > 312) k.x = 26; if (k.x < 26) k.x = 312; m4.compose(V(k.x, 0, Z[k.l]), q4.setFromAxisAngle(up, d > 0 ? 0 : PI), e1); MA.setMatrixAt(i, m4); }); MA.instanceMatrix.needsUpdate = true; TR.forEach(t => { t.m.position.x += t.d * 9 * dt; if (t.m.position.x > 296) t.m.position.x = 44; if (t.m.position.x < 44) t.m.position.x = 296; }); };
  fahr(0); VERKEHR.push(dt => { if (S.site === 'deck') fahr(Math.min(dt, 0.1)); });
  // Strassenlampen und Fahrleitung des Trams
  const la = bau(); for (let x = 40; x < 316; x += 28) for (const s of [-1, 1]) { la.zyl('#59626a', x, 0, s * 14.6, 0.1, 8.5, 6); la.stab('#59626a', [x, 8.4, s * 14.6], [x, 8.9, s * 11.8], 0.06); } la.fertig(G); lichter(G, [...Array(20)].map((_, i) => [40 + Math.floor(i / 2) * 28, 8.7, (i % 2 ? 1 : -1) * 11.8]), '#ffd9a0', 7);
})();
function ortSync() { for (const k in ORT) ORT[k].visible = k === S.site; BODU.uSite.value = siteIx(); BODEN.position.y = groundY(); FASU.uBase.value = groundY(); ortHooks.forEach(f => f()); dirty = true; }
