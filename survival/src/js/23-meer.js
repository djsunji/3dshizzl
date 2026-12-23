// Meer: rundes Netz um die Kamera mit laufenden Wellen, Schaumkronen, Glanz der Sonne; von unten gesehen eine helle Decke. Die Wellen rechnet auch JS (seaH), damit Insel und Menschen mitschwimmen.
const WEL = [[0.1, 62, 0.52], [-0.45, 39, 0.3], [0.6, 24, 0.18], [-0.9, 14, 0.09], [0.32, 8.5, 0.045]];
const seaT = { t: 0 };
function seaH(x, z) { let h = 0; for (const [a, L, A] of WEL) { const k = TAU / L, f = (x * Math.cos(a) + z * Math.sin(a)) * k - Math.sqrt(9.81 * k) * seaT.t; h += (Math.exp(Math.sin(f) - 1) - 0.42) * A * 1.5; } return h; }
const seaU = { uT: { value: 0 }, uSun: { value: SUN }, uFogC: { value: scene.fog.color }, uTop: skyU.uTop, uDay: { value: 1 }, uFogD: { value: 0.0002 }, uUnd: { value: 0 } };
(() => {
  const NR = COARSE ? 120 : 200, NA = COARSE ? 150 : 256, P = [0, 0, 0], I = []; let r = 0; for (let i = 1; i <= NR; i++) { r = i === NR ? 26000 : r + Math.max(0.42, r * 0.055); for (let k = 0; k < NA; k++) { const a = (k + (i % 2) * 0.5) / NA * TAU; P.push(r * Math.cos(a), 0, r * Math.sin(a)); } }
  for (let k = 0; k < NA; k++) I.push(0, 1 + (k + 1) % NA, 1 + k); for (let i = 0; i < NR - 1; i++) for (let k = 0; k < NA; k++) { const a = 1 + i * NA + k, b = 1 + i * NA + (k + 1) % NA; I.push(a, b, a + NA, b, b + NA, a + NA); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const W = 'uniform float uT; vec3 wav(vec2 p, float an, float L, float A){ vec2 d = vec2(cos(an), sin(an)); float k = 6.2831853 / L, f = dot(p, d) * k - sqrt(9.81 * k) * uT, e = exp(sin(f) - 1.0); return vec3((e - 0.42) * A * 1.5, d * (k * A * 1.5 * e * cos(f))); }\nvec3 sea(vec2 p){ return ' + WEL.map(w => `wav(p, ${w[0].toFixed(3)}, ${w[1].toFixed(2)}, ${w[2].toFixed(3)})`).join(' + ') + '; }\n';
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: seaU, side: T.DoubleSide,
    vertexShader: W + 'varying vec3 vW; varying float vH; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(w.xz - cameraPosition.xz), f = 1.0 - smoothstep(300.0, 1200.0, d); vH = sea(w.xz).x * f; w.y += vH; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: W + GLN + `uniform vec3 uSun, uFogC, uTop; uniform float uDay, uFogD, uUnd; varying vec3 vW; varying float vH;
void main(){ vec3 Ey = cameraPosition - vW; float d = length(Ey); Ey /= d; float nf = 1.0 - smoothstep(40.0, 260.0, d), mf = 1.0 - smoothstep(600.0, 5000.0, d); vec2 q = vW.xz, dr = vec2(uT, uT * 0.15);
  vec2 g = sea(q).yz * mix(0.35, 1.0, mf); float e = 0.3, n0 = fbm(q * 0.7 - dr * 0.8), nx = fbm((q + vec2(e, 0)) * 0.7 - dr * 0.8), nz = fbm((q + vec2(0, e)) * 0.7 - dr * 0.8); g += vec2(nx - n0, nz - n0) / e * 0.42 * nf;
  float m1 = vn(q * 3.1 - dr * 1.7), m2 = vn((q + vec2(0.12, 0)) * 3.1 - dr * 1.7), m3 = vn((q + vec2(0, 0.12)) * 3.1 - dr * 1.7); g += vec2(m2 - m1, m3 - m1) / 0.12 * 0.07 * (1.0 - smoothstep(12.0, 60.0, d)); g += (vec2(vn(q * 0.09 + 3.0), vn(q * 0.09 + 9.0)) - 0.5) * 0.14 * mf;
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  if (uUnd > 0.5) { float s = pow(max(dot(refract(Ey, -N, 1.1), uSun), 0.0), 6.0), fen = smoothstep(0.55, 0.95, abs(Ey.y) + 0.1 * (n0 - 0.5)); vec3 c = mix(vec3(0.03, 0.24, 0.33), vec3(0.45, 0.76, 0.82), fen) + vec3(0.7, 0.8, 0.75) * s * 0.4; c *= mix(0.12, 1.0, uDay); gl_FragColor = vec4(mix(c, vec3(0.03, 0.22, 0.31) * mix(0.12, 1.0, uDay), 1.0 - exp(-d * 0.03)), 1.0); return; }
  float nv = max(dot(N, Ey), 0.0), F = min(0.02 + 0.98 * pow(1.0 - nv, 5.0), 0.8); vec3 R = reflect(-Ey, N); R.y = abs(R.y); vec3 sk = mix(uFogC, uTop, pow(clamp(R.y, 0.0, 1.0), 0.55));
  vec3 c = vec3(0.022, 0.115, 0.165) + vec3(0.04, 0.25, 0.28) * (0.32 + 0.45 * clamp(vH * 0.8 + 0.3, 0.0, 1.0)) * (0.55 + 0.45 * nv); c *= mix(0.24, 1.0, uDay); c = mix(c, sk, F);
  float rs = max(dot(R, uSun), 0.0); c += vec3(1.0, 0.93, 0.8) * (pow(rs, 90.0) * 0.28 + pow(rs, 420.0) * 0.45 * nf) * mix(0.25, 1.0, uDay);
  float fo = smoothstep(0.62, 0.83, fbm(q * 0.24 - dr * 0.35) * 0.74 + 0.36 * clamp(vH * 0.75 + 0.3, 0.0, 1.3)) * smoothstep(0.42, 0.62, fbm(q * 0.05 - dr * 0.1) + 0.06) * smoothstep(0.32, 0.62, fbm(q * 1.7)); c = mix(c, vec3(0.9, 0.95, 0.97) * mix(0.25, 1.0, uDay), clamp(fo * mix(0.5, 0.95, nf), 0.0, 1.0));
  c = mix(c, uFogC, 1.0 - exp(-uFogD * uFogD * d * d)); gl_FragColor = vec4(c, 1.0); }` }));
  m.frustumCulled = false; m.raycast = () => {}; ORT.sea.add(m); seaU.mesh = m;
})();
themeHooks.push(d => { seaU.uDay.value = d; });
// Unter Wasser: blauer Nebel statt Himmel
const UW = { on: false, C: new T.Color() };
function unterWasser() { const on = isP('sea') && camera.position.y < seaH(camera.position.x, camera.position.z) - 0.05; seaU.uUnd.value = on ? 1 : 0; if (on !== UW.on) { UW.on = on; if (!on) licht(true); } if (on) { UW.C.setRGB(0.03, 0.22, 0.31).multiplyScalar(lerp(0.12, 1, LI.day)); scene.fog.color.copy(UW.C); scene.fog.density = 0.03; sky.visible = false; scene.background = scene.fog.color; } else { sky.visible = true; scene.background = null; } }
