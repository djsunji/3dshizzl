// Punkte (Luft, Tropfen, Gas), Farben nach Temperatur und die Flamme in der Kammer als Volumen.
// Farbe des Gases nach Temperatur in °C: blau kalt, gelb, orange, weiss heiss
const RAMP = [[150, '#2f7de0'], [560, '#58b4ff'], [800, '#ffb35c'], [1200, '#ff7a2a'], [1700, '#ff4a1c'], [2000, '#ffe9b0']].map(([t, c]) => [t, lin(c)]);
function tempCol(t, out) { let i = 1; while (i < RAMP.length - 1 && RAMP[i][0] < t) i++; const a = RAMP[i - 1], b = RAMP[i]; return out.copy(a[1]).lerp(b[1], clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); }
// Glühfarbe von Metall in °C, für Emission
const GLOWGL = `
vec3 glow(float t){ float a = smoothstep(620.0, 900.0, t), b = smoothstep(900.0, 1150.0, t), c = smoothstep(1150.0, 1420.0, t); return vec3(0.42, 0.02, 0.0) * a + vec3(0.75, 0.13, 0.01) * b + vec3(0.7, 0.62, 0.25) * c; }
`;
function dots(parent, n, k) {
  const g = new T.BufferGeometry(), pa = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage), ca = new T.BufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage), sa = new T.BufferAttribute(new Float32Array(n).fill(1), 1).setUsage(T.DynamicDrawUsage); g.setAttribute('position', pa); g.setAttribute('col', ca); g.setAttribute('siz', sa);
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: { value: 1 } }, vertexShader: 'attribute vec4 col; attribute float siz; varying vec4 vC; uniform float uS; void main(){ vC = col; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uS * siz / -m.z, 1.5, 26.0); }', fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.32, d) * vC.a; if (a < 0.01) discard; gl_FragColor = linearToOutputTexel(vec4(vC.rgb, a)); }' }));
  m.frustumCulled = false; m.renderOrder = 8; parent.add(m);
  return { m, pa, ca, sa, n, put(i, x, y, z, c, a, s) { pa.setXYZ(i, x, y, z); ca.setXYZW(i, c.r, c.g, c.b, a); if (s !== undefined) sa.setX(i, s); }, done() { pa.needsUpdate = ca.needsUpdate = sa.needsUpdate = true; m.material.uniforms.uS.value = renderer.getPixelRatio() * stage.clientHeight * k; } };
}
const VNOISE = `
float h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
/* Flamme in der Ringkammer. Der Strahl tritt durch die Schnittfläche (geo) ein und läuft durch das Gas bis zur Wand. Koordinaten:
   x längs, r um die Achse (0, −RA, 0), th = Winkel um die Achse, je Düse ein Abschnitt von 18°. uL: wie stark jede der 20 Düsen brennt */
function chamberFlame(parent, geo, steps) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, toneMapped: false,
    uniforms: { uT: { value: 0 }, uCam: { value: V(0, 0, 0) }, uF: { value: 1 }, uN: { value: 0 }, uP: { value: 0 }, uTh: { value: 0.55 }, uL: { value: new Float32Array(R.NC).fill(1) }, uB: { value: new Float32Array(R.NC).fill(0) }, uG: { value: 1 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT, uF, uN, uP, uTh, uG; uniform float uL[${R.NC}]; uniform float uB[${R.NC}]; uniform vec3 uCam; varying vec3 vP;` + VNOISE + `
float wy(float x){ return 2.36 - 1.06 * smoothstep(3.4, 7.4, x); }
void main(){ vec3 rd = normalize(vP - uCam); float st = ${(9 / steps).toFixed(3)}, t = st * h3(vec3(gl_FragCoord.xy, 1.0)); vec3 col = vec3(0.0); float al = 0.0;
  for (int i = 0; i < ${steps}; i++) { vec3 p = vP + rd * t; t += st; float r = length(vec2(p.y + ${RA.toFixed(1)}, p.z)), y = r - ${RA.toFixed(1)}, th = atan(-p.z, p.y + ${RA.toFixed(1)}), w = wy(p.x);
    if (abs(y) > w + 0.05 || p.x < -2.2 || p.x > 7.6) break; if (uTh > 0.0 && (th > uTh || th < -0.01)) break;
    float q = th / 0.3141593 + 0.5; q = mod(q, 20.0); float cu = floor(q), z = (q - cu - 0.5) * 0.3141593 * ${RA.toFixed(1)}; int k = int(cu); float L = 0.0, B = 0.0; for (int j = 0; j < ${R.NC}; j++) if (j == k) { L = uL[j]; B = uB[j]; }
    if (L < 0.02) continue;
    float x = p.x + 2.2, rh = length(vec2(y, z)), an = uT * 2.2 - x * 1.1, c = cos(an), s = sin(an); vec3 nq = vec3(x * 1.1 - uT * 1.7, vec2(y * c - z * s, y * s + z * c) * 1.25 + cu * 7.0); float n = vn(nq) * 0.6 + vn(nq * 2.3 + 4.0) * 0.4;
    float f = uF * (1.0 + 0.9 * B), len = mix(2.2, 5.2, clamp(f, 0.0, 1.4)) + 2.2 * B, R0 = mix(0.55, 2.25, smoothstep(0.0, 1.7, x)) * (1.0 - 0.25 * uN), d = 1.0 - rh / max(0.1, R0 * (0.75 + 0.35 * min(f, 1.0)));
    d = d * 1.45 + (n - 0.5) * 2.5 + 0.1; d *= smoothstep(0.0, 0.35, x) * (1.0 - smoothstep(len * 0.55, len, x + (n - 0.5) * 1.6));
    // Frischluft aus den Löchern schneidet in die Flamme
    float zh = min(abs(z), abs(abs(z) - 2.356)), ay = abs(y), j1 = exp(-(pow(p.x - 0.55 - 0.12 * (2.4 - ay), 2.0) + zh * zh) / 0.10) * smoothstep(0.35, 1.0, ay), j2 = exp(-(pow(p.x - 3.2 - 0.35 * (2.4 - ay), 2.0) + zh * zh) / 0.22) * smoothstep(0.2, 0.9, ay); d -= (1.0 - uN) * (1.7 * j1 + 1.9 * j2);
    d = clamp(d, 0.0, 1.0) * smoothstep(0.0, 0.32, w - abs(y));
    float hot = clamp(d * 0.95 + (n - 0.5) * 1.1 + 0.12 * f - 0.05 * x, 0.0, 1.0); vec3 cr = mix(vec3(0.72, 0.09, 0.01), vec3(1.0, 0.40, 0.05), smoothstep(0.08, 0.4, hot)); cr = mix(cr, vec3(1.0, 0.84, 0.46), smoothstep(0.42, 0.9, hot)); cr = mix(cr, vec3(0.35, 0.5, 1.0), 0.5 * (1.0 - smoothstep(0.1, 0.8, x)));
    float core = exp(-rh * rh / 0.55); vec3 cl = mix(vec3(0.10, 0.24, 0.95), vec3(0.42, 0.66, 1.0), smoothstep(0.2, 0.8, hot)); cl = mix(cl, vec3(1.0, 0.74, 0.36), core * uP); vec3 ce = mix(cr, cl, uN);
    float dl = d * mix(1.0, mix(1.0, 0.15 + core, uP), uN), kk = 1.0 - exp(-dl * 1.5 * st * mix(1.0, 0.75, uN) * L);
    float g = 0.030 * uG * L * smoothstep(0.3, 2.0, x) * (0.6 + 0.8 * n) * smoothstep(0.0, 0.4, w - abs(y)); // heisses Gas, schwach sichtbar
    col += (1.0 - al) * (kk * ce * 1.12 + g * st * mix(vec3(1.0, 0.45, 0.16), vec3(0.85, 0.5, 0.35), uN)); al += (1.0 - al) * min(1.0, kk + g * st * 0.6); if (al > 0.96) break; }
  if (al < 0.003) discard; gl_FragColor = vec4(col, al); }` });
  const b = new T.Mesh(geo, m); b.renderOrder = 6; b.frustumCulled = false; parent.add(b);
  const im = new T.Matrix4(); return { b, m, u: m.uniforms, upd(t) { b.updateWorldMatrix(true, false); im.copy(b.matrixWorld).invert(); m.uniforms.uCam.value.copy(camera.position).applyMatrix4(im); m.uniforms.uT.value = t; } };
}
