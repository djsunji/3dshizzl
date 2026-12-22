// Meer: ein rundes Netz, das der Kamera folgt, mit laufenden Wellen (nah als Form, fern nur als Glanz), Schaumkronen nach Wind,
// Abwind des Rotors auf dem Wasser und Schaum an den Beinen der Plattform. Fertige Bildschirmfarben wie der Himmel.
const NOISE_GL = 'float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }\nfloat vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }\nfloat fbm(vec2 p){ float s = 0.0, a = 0.5; for (int k = 0; k < 4; k++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }\n';
const seaU = { uT: { value: 0 }, uHs: { value: 1.5 }, uWd: { value: new T.Vector2(0, -1) }, uWs: { value: 10 }, uSun: { value: SUN }, uDark: { value: 0 }, uFogC: { value: new T.Color() }, uFogD: { value: 0.00006 }, uSkyC: { value: new T.Color() }, uDw: { value: new T.Vector4(0, 0, 0, 0) }, uRig: { value: 1 } };
const SEA = (() => {
  const NR = COARSE ? 110 : 190, NA = COARSE ? 140 : 240, P = [], I = []; P.push(0, 0, 0);
  for (let i = 1; i <= NR; i++) { const u = i / NR, r = 1.5 * i + 60000 * Math.pow(u, 7.5); for (let k = 0; k < NA; k++) { const a = k / NA * TAU; P.push(r * Math.cos(a), 0, r * Math.sin(a)); } }
  for (let k = 0; k < NA; k++) I.push(0, 1 + (k + 1) % NA, 1 + k);
  for (let i = 0; i < NR - 1; i++) for (let k = 0; k < NA; k++) { const a = 1 + i * NA + k, b = 1 + i * NA + (k + 1) % NA; I.push(a, b, a + NA, b, b + NA, a + NA); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const W = `uniform float uT; uniform float uHs; uniform vec2 uWd;
vec4 wav(vec2 p, float ang, float L, float a){ vec2 d = vec2(uWd.x * cos(ang) - uWd.y * sin(ang), uWd.x * sin(ang) + uWd.y * cos(ang)); float k = 6.2832 / L, w = sqrt(9.81 * k), f = dot(p, d) * k - w * uT; float s = sin(f), c = cos(f); float e = exp(s - 1.0); return vec4((e - 0.42) * a * 1.5, d * (k * a * 1.5 * e * c), 0.0); }
vec4 sea(vec2 p, float fade){ vec4 r = wav(p, 0.1, 74.0, 0.42) + wav(p, -0.45, 47.0, 0.26) + wav(p, 0.6, 31.0, 0.17) * fade + wav(p, -0.9, 19.0, 0.1) * fade + wav(p, 0.32, 12.0, 0.06) * fade; return r * uHs; }
`;
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: seaU,
    vertexShader: W + 'varying vec3 vW; varying float vH; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(w.xz - cameraPosition.xz), f = 1.0 - smoothstep(250.0, 1100.0, d); vec4 s = sea(w.xz, 1.0 - smoothstep(60.0, 260.0, d)); w.y += s.x * f; vH = s.x * f; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: W + NOISE_GL + `uniform vec3 uSun; uniform float uDark, uFogD, uWs, uRig; uniform vec3 uFogC, uSkyC; uniform vec4 uDw; varying vec3 vW; varying float vH;
void main(){
  vec3 Ey = cameraPosition - vW; float d = length(Ey); Ey /= d; float nf = 1.0 - smoothstep(120.0, 900.0, d), mf = 1.0 - smoothstep(900.0, 6000.0, d);
  vec4 s = sea(vW.xz, nf); vec2 g = s.yz * mix(0.35, 1.0, mf); vec2 q = vW.xz; float a = 0.10 + 0.012 * uWs;
  vec2 dr = uWd * uT; float e = 0.35, n0 = fbm(q * 0.35 - dr * 0.7), nx = fbm((q + vec2(e, 0)) * 0.35 - dr * 0.7), nz = fbm((q + vec2(0, e)) * 0.35 - dr * 0.7); g += vec2(nx - n0, nz - n0) / e * a * 3.4 * nf * (1.0 - 0.75 * smoothstep(40.0, 220.0, d));
  float m0 = fbm(q * 0.04 - dr * 0.12); g += (vec2(vn(q * 0.09 + 3.0), vn(q * 0.09 + 9.0)) - 0.5) * 0.12 * mf;
  float dw = 0.0; if (uDw.w > 0.01) { vec2 r = q - uDw.xy; float l = length(r), R = uDw.z; float ring = exp(-pow((l - R * 1.15) / (R * 0.75), 2.0)); dw = ring * uDw.w; g += r / max(l, 0.1) * cos(l * 2.6 - uT * 11.0) * 0.32 * dw; }
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)); float nv = max(dot(N, Ey), 0.0), F = 0.02 + 0.98 * pow(1.0 - nv, 5.0); F = min(F, 0.62 + 0.2 * mf);
  vec3 R = reflect(-Ey, N); R.y = abs(R.y); vec3 sk = mix(uFogC, uSkyC, pow(clamp(R.y, 0.0, 1.0), 0.55));
  vec3 deep = mix(vec3(0.025, 0.125, 0.185), vec3(0.008, 0.02, 0.04), uDark), up = mix(vec3(0.05, 0.28, 0.33), vec3(0.015, 0.05, 0.075), uDark);
  vec3 c = deep + up * (0.34 + 0.5 * clamp(vH / max(uHs, 0.3) + 0.3, 0.0, 1.0)) * (0.55 + 0.45 * nv); c = mix(c, sk, F);
  float rs = max(dot(R, normalize(uSun)), 0.0), sp = pow(rs, 90.0) * 0.3 + pow(rs, 420.0) * 0.45 * (1.0 - smoothstep(30.0, 140.0, d)); c += vec3(1.0, 0.93, 0.8) * sp * mix(1.0, 0.12, uDark);
  float cap = smoothstep(9.0, 30.0, uWs), fo = smoothstep(0.62 - 0.12 * cap, 0.9 - 0.12 * cap, fbm(q * 0.22 - dr * 0.35) * 0.72 + 0.38 * clamp(vH / max(uHs, 0.3) + 0.35, 0.0, 1.3)) * cap * smoothstep(0.4, 0.62, m0 + 0.08) * smoothstep(0.35, 0.65, fbm(q * 1.6)); fo *= mix(0.55, 1.0, nf);
  float legs = 0.0; if (uRig > 0.5) { vec2 k = abs(q - vec2(-43.0, 0.0)) - vec2(21.0, 20.0); float l = length(k); legs = smoothstep(4.6, 1.6, l + 1.4 * fbm(q * 0.8 - dr)) * 0.8; }
  fo = max(fo, legs); fo = max(fo, dw * smoothstep(0.45, 0.8, fbm(q * 1.1 - normalize(q - uDw.xy + 0.01) * uT * 5.0)) * 0.75);
  c = mix(c, mix(vec3(0.9, 0.95, 0.97), vec3(0.24, 0.3, 0.38), uDark), clamp(fo, 0.0, 1.0));
  float fg = 1.0 - exp(-uFogD * uFogD * d * d); c = mix(c, uFogC, fg); gl_FragColor = vec4(c, 1.0);
}` }));
  m.frustumCulled = false; m.raycast = () => {}; scene.add(m); return m;
})();
themeHooks.push(d => { seaU.uDark.value = d ? 1 : 0; seaU.uFogC.value.set(SH.hor); seaU.uSkyC.value.set(SH.top); });
// Sicht (NM): Nebel im Bild; bei guter Sicht nur leichter Dunst
function sicht() { const f = S.kind === 'ara' ? clamp(1.75 / (S.vis * NMM), 0.00006, 0.004) : 0.00006, hz = S.kind === 'ara' ? 1 - sstep(1.5, 9, S.vis) : 0; scene.fog.density = f; seaU.uFogD.value = f; skyU.uHaze.value = hz; skyU.uHazeC.value.set(SH.hor); scene.fog.color.set(SH.hor); }
function seaStep(t) {
  seaU.uT.value = t; seaU.uHs.value = S.hs; seaU.uWs.value = S.ws; const a = (S.wdir + 180) * DEG; seaU.uWd.value.set(Math.sin(a), -Math.cos(a)); SEA.position.set(camera.position.x, 0, camera.position.z);
}
