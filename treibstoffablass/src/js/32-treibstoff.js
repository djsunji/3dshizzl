// Treibstoff in der Luft: der Strahl hinter beiden Düsen und das Band, das nach dem Ablassen sinkt und verdunstet. Beides sind Volumen
// (Raymarching durch einen Kasten mit 3D-Rauschen), keine Kugeln und keine Bilder.
const NOISE3 = makeVolumenWolke.noise || (() => { const t = new (T.Data3DTexture || T.DataTexture3D)(new Uint8Array([128]), 1, 1, 1); t.format = T.RedFormat; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
const MARCH = (uni, dens, steps) => new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, side: T.BackSide, toneMapped: false,
  uniforms: Object.assign({ tN: { value: NOISE3 }, uT: { value: 0 }, uK: { value: 1 }, uSun: U.uSun, uDark: U.uDark, uCol: { value: new T.Color('#f7f8f8') }, uA: { value: V(0, 0, 0) }, uB: { value: V(1, 1, 1) } }, uni),
  vertexShader: 'out vec3 vP; out vec3 vC;\nvoid main(){ vP = position; vC = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform float uT; uniform float uK; uniform vec3 uSun; uniform float uDark; uniform vec3 uCol; uniform vec3 uA; uniform vec3 uB; ${Object.keys(uni).map(k => 'uniform float ' + k + ';').join(' ')}
in vec3 vP; in vec3 vC; out vec4 oC;
${dens}
void main(){
  vec3 d = vP - vC; float L = length(d); d /= L; vec3 iv = 1.0 / (d + vec3(1e-7)); vec3 a = (uA - vC) * iv, b = (uB - vC) * iv; vec3 mn = min(a, b), mx = max(a, b);
  float t0 = max(max(max(mn.x, mn.y), mn.z), 0.0), t1 = min(min(min(mx.x, mx.y), mx.z), L); if (t1 <= t0) discard;
  float h = (t1 - t0) / ${steps.toFixed(1)}, j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453), tr = 1.0, sh = 0.0;
  for (int i = 0; i < ${steps}; i++) { vec3 p = vC + d * (t0 + (float(i) + j) * h); float k = dens(p) * uK; if (k <= 0.0) continue; float s = exp(-k * h); sh += tr * (1.0 - s) * lit(p); tr *= s; if (tr < 0.02) break; }
  float al = 1.0 - tr; if (al < 0.004) discard; vec3 c = uCol * (sh / max(al, 0.001)); c = mix(c, c * vec3(0.30, 0.33, 0.44), uDark); oC = vec4(c, al);
  oC.rgb = pow(oC.rgb, vec3(0.95));
}` });

/* ---------- Strahl hinter der Düse ---------- */
const PL = 300, PR = 15;   // Länge und halbe Breite des Kastens (m)
const plumeMat = MARCH({ uQ: { value: 1 } }, `
float rad(float x){ return 0.17 + 0.030 * x + 0.10 * (1.0 - exp(-x / 6.0)); }
vec2 mid(float x){ return vec2(-0.014 * x - 0.25 * (1.0 - exp(-x / 30.0)), 0.0); }
float dens(vec3 p){ float x = -p.x; float R = rad(x); vec2 c = p.yz - mid(x); float r2 = dot(c, c) / (R * R); if (r2 > 3.2) return 0.0;
  float s = 1.0 / (0.55 + 0.11 * x), f = uT * 34.0; vec3 q = vec3((x - f) * 0.045, c.x * 0.30, c.y * 0.30); float n = texture(tN, q * 0.8).r * 0.65 + texture(tN, q * 2.3 + 0.3).r * 0.35;
  float e = exp(-1.5 * r2) * smoothstep(0.10, 0.62, n + 0.62 * exp(-x / 34.0) - 0.16 * r2);
  return uQ * e * (1.15 / R) * (1.0 - smoothstep(${(PL * 0.45).toFixed(1)}, ${(PL * 0.99).toFixed(1)}, x)) * (0.55 + 0.45 * exp(-x / 60.0)); }
float lit(vec3 p){ float x = -p.x, R = rad(x); return clamp(0.86 + 0.20 * (p.y - mid(x).x) / R, 0.62, 1.08); }`, 40);
plumeMat.uniforms.uA.value.set(-PL, -PR - 4, -PR); plumeMat.uniforms.uB.value.set(0, PR - 4, PR);
const PLUME = [1, -1].map(sd => { const g = new T.BoxGeometry(PL, 2 * PR, 2 * PR); g.translate(-PL / 2, -4, 0); const m = new T.Mesh(g, plumeMat.clone()); m.material.uniforms = Object.assign({}, plumeMat.uniforms, { uQ: { value: 0 } }); m.frustumCulled = false; m.renderOrder = 12; m.userData.sd = sd; craft.add(m); return m; });
const NOZ = { x: 46.62, y: 1.60, s: 25.66 };   // Hinterkante zwischen Aussenklappe und Querruder: innen neben dem Querruder
const nozPt = sd => rootPt(NOZ.x, NOZ.y, sd * NOZ.s);
{ const g = new T.CylinderGeometry(0.13, 0.16, 1.0, 16, 1, true); g.rotateZ(Math.PI / 2); for (const sd of [1, -1]) { const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0x3a3f45, metalness: 0.7, roughness: 0.4, side: T.DoubleSide })); m.userData.noz = sd; craft.add(m); PLUME[sd > 0 ? 0 : 1].userData.pipe = m; } }
// ql, qr: Menge je Seite 0 … 1; th: Pitch, damit der Strahl nach hinten in die Flugrichtung zeigt
function plume(ql, qr, dt, gam) { for (const m of PLUME) { const q = m.userData.sd > 0 ? ql : qr, p = nozPt(m.userData.sd); m.userData.pipe.position.copy(p); m.visible = q > 0.01; m.position.copy(p).x -= 0.45; m.rotation.set(0, 0, -(gam || 0)); m.material.uniforms.uQ.value = q; } plumeMat.uniforms.uT.value += dt; }

/* ---------- Band über der Landschaft (Szene Verdunsten) ---------- */
const FL = { L: 9000, lake: V(19000, 0, -9500), town: V(-6900, 0, -1100) }, fallG = new T.Group(); scene.add(fallG);
const bandMat = MARCH({ uSy: { value: 40 }, uSz: { value: 60 }, uX1: { value: 0 }, uQ: { value: 1 } }, `
float dens(vec3 p){ float a = p.x + ${(FL.L / 2).toFixed(1)}; if (p.x > uX1) return 0.0; float w = (texture(tN, vec3(p.x * 0.00031, uT * 0.004, 0.2)).r - 0.5) * 2.2;
  vec2 c = vec2(p.y / uSy - w * 0.6, p.z / uSz); float r2 = dot(c, c); if (r2 > 7.0) return 0.0; vec3 q = vec3(p.x * 0.0011, p.y * 0.0040 + uT * 0.010, p.z * 0.0036); float n = texture(tN, q).r * 0.6 + texture(tN, q * 2.7 + 0.4).r * 0.4;
  float en = smoothstep(0.0, 500.0, a) * (1.0 - smoothstep(${(FL.L / 2 - 500).toFixed(1)}, ${(FL.L / 2).toFixed(1)}, p.x)); return uQ * exp(-1.1 * r2) * smoothstep(0.22, 0.75, n + 0.12 - 0.05 * r2) * en; }
float lit(vec3 p){ return clamp(0.88 + 0.10 * p.y / uSy, 0.6, 1.1); }`, 44);
const band = new T.Mesh(new T.BoxGeometry(1, 1, 1), bandMat); band.frustumCulled = false; band.renderOrder = 13; fallG.add(band);
let bandDim = '';
const NDROP = 2600, dropMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uH: { value: 1829 }, uF: { value: 0 }, uP: { value: 1 }, uX1: { value: 0 }, uPx: { value: 1 }, uW: { value: 60 } },
  vertexShader: 'attribute vec4 aR; uniform float uH; uniform float uF; uniform float uP; uniform float uX1; uniform float uPx; uniform float uW; varying float vA; void main(){ float y = uH - uF * (0.78 + 0.34 * aR.y); float g = step(y, 0.0); vec3 p = vec3(aR.x, max(y, 6.0), (aR.z - 0.5) * uW * 5.0); vA = step(aR.w, uP) * step(aR.x, uX1) * step(1.0, uF) * mix(0.72, 0.95, g); vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = uPx * mix(2.3, 3.4, g); if (vA < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
  fragmentShader: 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(0.93, 0.50, 0.05, vA); }' });
{ const r = mulberry(31), a = new Float32Array(NDROP * 4); for (let i = 0; i < NDROP; i++) a.set([(r() - 0.5) * FL.L * 0.96, r(), r(), r()], i * 4); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(NDROP * 3), 3)); g.setAttribute('aR', new T.BufferAttribute(a, 4)); const p = new T.Points(g, dropMat); p.frustumCulled = false; p.renderOrder = 14; fallG.add(p); }
// Höhenmassstab links
const FT_MARK = [2000, 6000, 10000], ladder = tubes(2.2); fallG.add(ladder); { const L = [{ p: [V(-FL.L / 2 - 500, 0, 0), V(-FL.L / 2 - 500, 11000 * FT, 0)], c: '#ffffff', a: 0.9 }]; for (const f of FT_MARK) L.push({ p: [V(-FL.L / 2 - 700, f * FT, 0), V(-FL.L / 2 - 300, f * FT, 0)], c: '#ffffff', a: 0.95 }, { p: [V(-FL.L / 2 - 300, f * FT, 0), V(FL.L / 2 + 300, f * FT, 0)], c: '#ffffff', a: 0.35, dash: 60 }); tubeGeo(L, ladder.geometry); ladder.renderOrder = 15; }
// m: Minuten seit dem Ablassen
function drawFall(m) {
  const H = S.h * FT, z = Math.min(JM.fallen(m), H), P = FL[S.place]; fallG.position.copy(P); const x1 = clamp(-FL.L / 2 + m * 60 * 144, -FL.L / 2, FL.L / 2), liq = JM.liquid(JM.fallen(m), S.temp), sy = 26 + 5.5 * Math.min(m, 40), sz = 45 + 16 * Math.min(m, 60);
  const bu = bandMat.uniforms, wx = FL.L, wy = sy * 7.5, wz = sz * 5.4, k = wy.toFixed(0) + wz.toFixed(0); if (k !== bandDim) { bandDim = k; band.geometry.dispose(); band.geometry = new T.BoxGeometry(wx, wy, wz); bu.uA.value.set(-wx / 2, -wy / 2, -wz / 2); bu.uB.value.set(wx / 2, wy / 2, wz / 2); }
  band.position.set(0, Math.max(H - z, 0) + sy * 0.4, 0); bu.uSy.value = sy; bu.uSz.value = sz; bu.uX1.value = x1; bu.uT.value = m; bu.uQ.value = 0.018 * Math.pow(liq, 0.55) * Math.pow(26 / sy, 0.65); band.visible = m > 0.02 && bu.uQ.value > 0.0002;
  const d = dropMat.uniforms; d.uH.value = H; d.uF.value = JM.fallen(m); d.uP.value = liq; d.uX1.value = x1; d.uW.value = sz; d.uPx.value = renderer.getPixelRatio();
  return { x1, liq, y: Math.max(0, H - z) };
}
