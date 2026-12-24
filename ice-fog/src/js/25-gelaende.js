// Gelände um Fairbanks, 1 : 1 und nicht überhöht: innen 40 × 40 km aus 100-m-Höhen, aussen bis 132 km grob. Farbe aus einem Satellitenbild vom
// 10. Februar 2025 (Copernicus Sentinel-2, Sonne 11° hoch). Dazu Wald und Häuser nach ESA WorldCover.
const HGT = (() => {
  const un = o => { const s = atob(o.b), n = o.n, I = new Int32Array(n * n), H = new Float32Array(n * n); let k = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++); if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256; H[c] = I[c] = p + d; } return { H, n, r: o.r, d: 2 * o.r / (n - 1) }; };
  const i = un(FB.in);
  // Copernicus misst Baumkronen und Dächer mit. Auf dem Talboden darum glätten, sonst ragen 5 m hohe Stufen durch den 10 m tiefen Nebel
  for (let w = 0; w < 3; w++) { const A = i.H.slice(), n = i.n; for (let v = 2; v < n - 2; v++) for (let u = 2; u < n - 2; u++) { const c = v * n + u, k = smooth(A[c], 175, 145); if (k <= 0) continue; let a = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) a += A[c + y * n + x]; i.H[c] = lerp(A[c], a / 25, k); } }
  // Der Flugplatz ist eben: Höhen im Rechteck um Piste und Vorfeld auf knapp unter die Piste legen, damit der Boden nicht durch den Beton stösst
  for (let v = 0; v < i.n; v++) for (let u = 0; u < i.n; u++) { const x = u * i.d - i.r, z = v * i.d - i.r, s = Math.abs(x * RU[0] + z * RU[1]), q = x * RQ[0] + z * RQ[1], k = smooth(s, 2700, 2200) * smooth(q, -420, -220) * smooth(q, 1100, 800); if (k > 0) i.H[v * i.n + u] = lerp(i.H[v * i.n + u], GND - 0.4, k); }
  return { i, o: un(FB.out) };
})();
function hAt(x, z) { const g = Math.max(Math.abs(x), Math.abs(z)) < HGT.i.r - 1 ? HGT.i : HGT.o, a = clamp((x + g.r) / g.d, 0, g.n - 1.001), b = clamp((z + g.r) / g.d, 0, g.n - 1.001), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, H = g.H, c = j * g.n + i; return (H[c] * (1 - u) + H[c + 1] * u) * (1 - v) + (H[c + g.n] * (1 - u) + H[c + g.n + 1] * u) * v; }
const terrU = { tL: { value: null }, tN: { value: null }, uOn: { value: new T.Vector2() }, uSun: { value: SUN }, uFog: skyU.uHazeC, uAmb: { value: V(0.6, 0.66, 0.78) }, uKey: { value: V(0.5, 0.4, 0.3) }, uVis: { value: 70000 }, uNight: { value: 0 } }, bildOk = [];
let geladen = 0; const lade = (f, h) => new T.TextureLoader().load(f, t => { t.anisotropy = 8; h(t); if (++geladen === 3) $('#load').classList.add('done'); }, undefined, () => fail('The satellite image could not be loaded. Please reload the page.'));
lade('fairbanks-bild.webp', t => { terrU.tL.value = t; terrU.uOn.value.x = 1; }); lade('fairbanks-nah.webp', t => { terrU.tN.value = t; terrU.uOn.value.y = 1; }); lade('fairbanks-maske.webp', t => bildOk.forEach(f => f(t.image)));
const FOGL = 'vec3 dunst(vec3 c, float d){ return mix(c, uFog, 1.0 - exp(-pow(d / uVis, 1.2))); }';
const terrM = new T.ShaderMaterial({ uniforms: terrU, extensions: { derivatives: true }, vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tL, tN; uniform vec2 uOn; uniform vec3 uSun, uFog, uAmb, uKey; uniform float uVis, uNight; varying vec3 vP; varying vec3 vN; ${FOGL}
float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){ float d = distance(cameraPosition, vP); vec3 n = normalize(vN); float alt = vP.y;
  vec3 c = mix(vec3(0.84, 0.87, 0.92), vec3(0.42, 0.44, 0.50), 0.75 * smoothstep(0.35, 0.65, vn(vP.xz / 1900.0) * 0.6 + vn(vP.xz / 610.0) * 0.4)); c *= 0.75 + 0.5 * clamp(dot(n, uSun) * 2.0 + 0.3, 0.0, 1.0);
  float e = max(abs(vP.x), abs(vP.z)); if (uOn.x > 0.5) c = mix(texture2D(tL, vec2(vP.x, -vP.z) / 40000.0 + 0.5).rgb, c, smoothstep(17500.0, 19900.0, e)); if (uOn.y > 0.5) c = mix(texture2D(tN, vec2(vP.x, -vP.z) / 12000.0 + 0.5).rgb, c, smoothstep(5400.0, 5950.0, e));
  float l = dot(c, vec3(0.3, 0.55, 0.15)), k = 1.0 - smoothstep(300.0, 2600.0, d); if (k > 0.0) { float r = (vn(vP.xz / 9.0) + 0.8 * vn(vP.xz / 2.7) + 0.6 * vn(vP.xz / 0.8) * (1.0 - smoothstep(40.0, 200.0, d))) / 2.4 - 0.45; c *= 1.0 + r * mix(0.55, 0.16, smoothstep(0.4, 0.8, l)) * k; }
  c = c * (uAmb + uKey * clamp(dot(n, uSun) * 2.2 + 0.25, 0.0, 1.0)); gl_FragColor = vec4(dunst(c, d), 1.0); }` });
const TERR = group(scene);
(function netz() {
  for (const g of [HGT.i, HGT.o]) {
    const st = g === HGT.i && COARSE ? 2 : 1, m = Math.floor((g.n - 1) / st) + 1, P = new Float32Array(m * m * 3), I = []; for (let j = 0, v = 0; j < m; j++) for (let i = 0; i < m; i++, v += 3) { P[v] = -g.r + i * st * g.d; P[v + 2] = -g.r + j * st * g.d; const inner = g === HGT.o && Math.max(Math.abs(P[v]), Math.abs(P[v + 2])) < HGT.i.r - 100; P[v + 1] = g.H[j * st * g.n + i * st] - (inner ? 60 : 0) - (g === HGT.o ? Math.pow(Math.hypot(P[v], P[v + 2]) / 1000, 2) / 12.74 * 0.5 : 0); }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const x = -g.r + (i + 0.5) * st * g.d, z = -g.r + (j + 0.5) * st * g.d; if (g === HGT.o && Math.max(Math.abs(x), Math.abs(z)) < HGT.i.r - 700) continue; const a = j * m + i; I.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); mesh(q, terrM, TERR).frustumCulled = false;
  }
})();

/* ---------- Häuser: Quader mit Satteldach, nach WorldCover verteilt; nachts leuchten Fenster ---------- */
const HAUS = (() => {
  const s = atob(FB.h), a = new Int16Array(s.length / 2); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(2 * i) | s.charCodeAt(2 * i + 1) << 8; const n = a.length / 3, L = [], rn = IF.rng(8), O = new Float32Array(n * 4), D = new Float32Array(n * 2);
  const P = [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1, -1, 1, -1, 1, 1, -1, 1, 1, 1, -1, 1, 1, -1.06, 1.5, 0, 1.06, 1.5, 0], I = [0, 4, 5, 0, 5, 1, 2, 6, 7, 2, 7, 3, 3, 7, 4, 3, 4, 0, 1, 5, 6, 1, 6, 2, 4, 7, 8, 5, 9, 6, 4, 8, 9, 4, 9, 5, 7, 6, 9, 7, 9, 8], g = new T.InstancedBufferGeometry(), q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I); const f = q.toNonIndexed(); f.computeVertexNormals(); g.setAttribute('position', f.attributes.position); g.setAttribute('normal', f.attributes.normal);
  for (let i = 0; i < n; i++) { const x = a[i * 3], z = a[i * 3 + 1], k = a[i * 3 + 2], y = hAt(x, z), dt = Math.hypot(x - TOWN[0], z - TOWN[1]), big = dt < 900 && rn() < 0.5 ? 2 : k > 4 && rn() < 0.3 ? 1 : 0; O.set([x, y, z, Math.floor(rn() * 5) + (big ? 5 : 0)], i * 4); D.set(big === 2 ? [15 + 6 * rn(), 9 + 16 * rn()] : big ? [14 + 6 * rn(), 5 + 2 * rn()] : [6 + 2 * rn(), 3.6 + 1.6 * rn()], i * 2); L.push({ x, y, z, h: D[i * 2 + 1] * (big ? 1 : 1.5), big }); }
  g.setAttribute('aO', new T.InstancedBufferAttribute(O, 4)); g.setAttribute('aD', new T.InstancedBufferAttribute(D, 2)); g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: terrU, side: T.DoubleSide, vertexShader: 'attribute vec4 aO; attribute vec2 aD; varying vec3 vN, vP, vL; varying float vK; void main(){ vK = aO.w + 0.5; vec3 q = position; if (vK > 5.0) q.y = min(q.y, 1.0); vec3 p = q * vec3(aD.x, aD.y, aD.x * 0.7); vL = p; vN = vK > 5.0 && position.y > 0.99 && abs(normal.y) > 0.3 ? vec3(0.0, 1.0, 0.0) : normal; vP = p + aO.xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.0); }',
    fragmentShader: `uniform vec3 uSun, uFog, uAmb, uKey; uniform float uVis, uNight; varying vec3 vN, vP, vL; varying float vK; ${FOGL} float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){ vec3 n = normalize(vN); float k = mod(vK, 5.0); vec3 c = k < 1.0 ? vec3(0.62, 0.58, 0.53) : k < 2.0 ? vec3(0.44, 0.29, 0.24) : k < 3.0 ? vec3(0.42, 0.50, 0.56) : k < 4.0 ? vec3(0.58, 0.51, 0.40) : vec3(0.33, 0.40, 0.36); float d = distance(cameraPosition, vP), w = 0.0; if (n.y > 0.3) c = vec3(0.90, 0.93, 0.98); else if (d < 2500.0) { vec2 u = vec2(abs(n.x) > 0.5 ? vL.z : vL.x, vL.y) / vec2(3.0, 3.1), f = fract(u); w = step(0.28, f.x) * step(f.x, 0.72) * step(0.35, f.y) * step(f.y, 0.75); c = mix(c, vec3(0.16, 0.20, 0.26), w * 0.8); w *= step(0.45, h2(floor(u) + floor(vP.xz / 60.0))); }
  c = c * (uAmb + uKey * clamp(dot(n, uSun), 0.0, 1.0)) + vec3(1.0, 0.72, 0.36) * w * uNight * 0.9; gl_FragColor = vec4(dunst(c, d), 1.0); }` })); m.frustumCulled = false; scene.add(m); return { m, L };
})();

/* ---------- Wald um die Kamera: verschneite Fichten, wo WorldCover Bäume meldet ---------- */
const onField = (x, z, w) => { const s = Math.abs(x * RU[0] + z * RU[1]), q = x * RQ[0] + z * RQ[1]; return s < 2500 && q > -260 - (w || 0) && q < 1250; };
const MASK = { d: null, n: 1600 }, TREES = (() => {
  const R = COARSE ? 1100 : 1700, CELL = COARSE ? 21 : 15.5, MAX = COARSE ? 5000 : 15000, dum = new T.Object3D(), col = new T.Color(), last = V(9e9, 0, 0), p = [], n = [], c = [];
  const ring = (r, y0, y1, s) => { for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, b = (k + 1) / 7 * TAU; for (const v of [[Math.cos(a) * r, y0, Math.sin(a) * r], [0, y1, 0], [Math.cos(b) * r, y0, Math.sin(b) * r]]) { p.push(...v); const L = Math.hypot(v[0], 0.4 * r, v[2]) || 1; n.push(v[0] / L, 0.5, v[2] / L); const t = v[1] === y1 ? [2.3, 2.4, 2.8] : [0.8, 0.85, 0.9]; c.push(...t.map(q => q * s)); } } }; ring(0.17, 0.07, 0.42, 0.78); ring(0.14, 0.27, 0.64, 0.88); ring(0.10, 0.5, 0.84, 1); ring(0.06, 0.7, 1, 1.12);
  const g = new T.BufferGeometry(); [['position', p], ['normal', n], ['color', c]].forEach(([k, a]) => g.setAttribute(k, new T.Float32BufferAttribute(a, 3)));
  const M0 = new T.MeshLambertMaterial({ vertexColors: true }); M0.onBeforeCompile = s => { s.uniforms.uVis = terrU.uVis; s.uniforms.uFog = terrU.uFog; s.fragmentShader = 'uniform float uVis; uniform vec3 uFog;\n' + s.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uFog, 1.0 - exp(-pow(length(vViewPosition) / uVis, 1.2)));'); };
  const im = new T.InstancedMesh(g, M0, MAX); im.count = 0; im.frustumCulled = false; scene.add(im); im.setColorAt(0, col);
  bildOk.push(img => { const N = MASK.n, k = canvasTex(N, N).g; k.drawImage(img, 0, 0, N, N); MASK.d = k.getImageData(0, 0, N, N).data; last.set(9e9, 0, 0); });
  function build(x0, z0) {
    let m = 0; for (let j = Math.floor((z0 - R) / CELL); j * CELL < z0 + R && m < MAX; j++) for (let i = Math.floor((x0 - R) / CELL); i * CELL < x0 + R && m < MAX; i++) {
      let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); const a = ((h ^ h >>> 16) >>> 0) / 4294967296, b = (h >>> 8 & 255) / 255, x = (i + a) * CELL, z = (j + b) * CELL, d = Math.hypot(x - x0, z - z0) / R; if (d > 1 || onField(x, z)) continue;
      const u = Math.floor(x / 10 + 800), v = Math.floor(z / 10 + 800); if (u < 0 || v < 0 || u >= MASK.n || v >= MASK.n) continue; const q = (v * MASK.n + u) * 4; if (MASK.d[q] < 150 || MASK.d[q + 1] > 90) continue; const s = (7 + 9 * a) * (1 - smooth(d, 0.75, 1)); dum.position.set(x, hAt(x, z) - 0.6, z); dum.rotation.y = a * 6; dum.scale.set(s * (0.8 + 0.4 * b), s, s * (0.8 + 0.4 * b)); dum.updateMatrix(); im.setMatrixAt(m, dum.matrix); col.setRGB(0.25 + 0.09 * a, 0.29 + 0.08 * b, 0.30 + 0.06 * a); im.setColorAt(m, col); m++;
    }
    im.count = m; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  }
  return { im, step(t) { im.visible = !!MASK.d; if (im.visible && Math.hypot(t.x - last.x, t.z - last.z) > R * 0.18) { last.copy(t); build(t.x, t.z); } } };
})();
