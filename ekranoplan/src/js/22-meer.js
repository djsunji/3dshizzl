// Meer: ein rundes Netz, das der Kamera folgt, mit laufenden Wellen (nah als Form, fern nur als Glanz), Schaumkronen nach Wind,
// übernommen aus offshore-hoist/; neu: das Wasser zieht unter dem Lun vorbei (uOff), Kielwasser, Schaum unter dem Kissen und die Spur knapp über dem Wasser.
// Fertige Bildschirmfarben wie der Himmel.
const NOISE_GL = 'float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }\nfloat vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }\nfloat fbm(vec2 p){ float s = 0.0, a = 0.5; for (int k = 0; k < 4; k++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }\n';
const seaU = { uT: { value: 0 }, uHs: { value: 1.5 }, uWd: { value: new T.Vector2(0, -1) }, uWs: { value: 10 }, uSun: { value: SUN }, uDark: { value: 0 }, uFogC: { value: new T.Color() }, uFogD: { value: 0.00006 }, uSkyC: { value: new T.Color() }, uOff: { value: new T.Vector2() }, uDir: { value: new T.Vector2(1, 0) }, uCr: { value: new T.Vector4(0, 0, 0, 0) }, uAlt: { value: 2.5 }, uBl: { value: 0 }, uFr: { value: new T.Vector4(0, 0, 0, 0) } };
const SEA = (() => {
  const NR = COARSE ? 110 : 190, NA = COARSE ? 140 : 240, P = [], I = []; P.push(0, 0, 0);
  for (let i = 1; i <= NR; i++) { const u = i / NR, r = 1.5 * i + 60000 * Math.pow(u, 7.5); for (let k = 0; k < NA; k++) { const a = k / NA * TAU; P.push(r * Math.cos(a), 0, r * Math.sin(a)); } }
  for (let k = 0; k < NA; k++) I.push(0, 1 + (k + 1) % NA, 1 + k);
  for (let i = 0; i < NR - 1; i++) for (let k = 0; k < NA; k++) { const a = 1 + i * NA + k, b = 1 + i * NA + (k + 1) % NA; I.push(a, b, a + NA, b, b + NA, a + NA); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const W = `uniform vec2 uOff; uniform float uT; uniform float uHs; uniform vec2 uWd;
vec4 wav(vec2 p, float ang, float L, float a){ vec2 d = vec2(uWd.x * cos(ang) - uWd.y * sin(ang), uWd.x * sin(ang) + uWd.y * cos(ang)); float k = 6.2832 / L, w = sqrt(9.81 * k), f = dot(p, d) * k - w * uT; float s = sin(f), c = cos(f); float e = exp(s - 1.0); return vec4((e - 0.42) * a * 1.5, d * (k * a * 1.5 * e * c), 0.0); }
vec4 sea(vec2 p, float fade){ vec4 r = wav(p, 0.1, 74.0, 0.42) + wav(p, -0.45, 47.0, 0.26) + wav(p, 0.6, 31.0, 0.17) * fade + wav(p, -0.9, 19.0, 0.1) * fade + wav(p, 0.32, 12.0, 0.06) * fade; return r * uHs; }
`;
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: seaU,
    vertexShader: W + 'varying vec3 vW; varying float vH; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(w.xz - cameraPosition.xz), f = 1.0 - smoothstep(250.0, 1100.0, d); vec4 s = sea(w.xz + uOff, 1.0 - smoothstep(60.0, 260.0, d)); w.y += s.x * f; vH = s.x * f; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: W + NOISE_GL + `uniform vec3 uSun; uniform float uDark, uFogD, uWs; uniform vec3 uFogC, uSkyC; uniform vec2 uDir; uniform vec4 uCr; varying vec3 vW; varying float vH;
// Umriss des Lun für Schatten und Spiegelung: Strahl o + d·t in Bauachsen (x nach hinten, y über dem Kiel, z nach rechts); .x Deckung, .y Helligkeit, .z 1 = grüner Unterteil
uniform float uAlt, uBl; uniform vec4 uFr;
float ein(float v, float a, float b, float w){ return smoothstep(a - w, a + w, v) * (1.0 - smoothstep(b - w, b + w, v)); }
vec3 lun(vec3 o, vec3 d, float w, float hell){
  vec3 r = vec3(0.0); if (d.y < 0.01) return r;
  float t = (3.6 - o.y) / d.y, x = o.x + d.x * t, z = abs(o.z + (d.z + uBl * d.y) * t), u = z / 22.0, k = ein(x, 30.2 + 3.2 * u, 44.6 - 0.6 * u, w) * (1.0 - smoothstep(22.0 - w, 22.4 + w, z)); if (t > 0.0 && k > r.x) r = vec3(k, 0.5, 0.3);
  t = (16.6 - o.y) / d.y; x = o.x + d.x * t; z = abs(o.z + d.z * t); u = z / 13.75; k = ein(x, 62.4 + 8.2 * u, 71.8 + 3.0 * u, w) * (1.0 - smoothstep(13.75 - w, 13.75 + w, z)); if (k > r.x) r = vec3(k, 0.42, 0.0);
  t = (8.0 - o.y) / d.y; x = o.x + d.x * t; z = abs(o.z + d.z * t); k = ein(x, 12.2, 18.6, w) * ein(z, 2.6, 10.8, w); if (k > r.x) r = vec3(k, 0.36, 0.0);
  t = (2.2 - o.y) / d.y; x = o.x + d.x * t; z = abs(o.z + d.z * t); k = (w < 0.8 ? 1.0 : 1.0 - smoothstep(2.0, 4.0, abs(o.z))) * ein(x, 3.0, 70.0, w) * (1.0 - smoothstep(2.6 - w, 2.8 + w, z)); if (k > r.x) r = vec3(k, 0.36, 1.0);
  float s = o.z > 0.0 ? 1.0 : -1.0; if (d.z * s < -0.001) { t = (s * 2.4 - o.z) / d.z; if (t > 0.0) { x = o.x + d.x * t; float y = o.y + d.y * t, un = mix(4.4, 0.0, smoothstep(0.0, 10.0, x)) + 4.6 * smoothstep(44.0, 73.0, x), ob = 7.8 - 3.0 * (1.0 - smoothstep(0.0, 5.0, x)); k = ein(x, 0.6, 73.4, w) * ein(y, un, ob, w); k = max(k, ein(x, 23.0, 53.5, w) * ein(y, 8.6, 10.8, w) * 0.9); if (k > r.x) r = vec3(k, hell * (0.8 + 0.2 * smoothstep(2.0, 8.0, y)), 1.0 - smoothstep(2.6, 3.1, y)); }
    t = -o.z / d.z; x = o.x + d.x * t; float y = o.y + d.y * t, f = (y - 7.0) / 9.6; k = ein(y, 6.8, 18.4, w) * ein(x, 55.2 + 8.2 * f, 68.8 + 2.2 * f, w); if (k > r.x) r = vec3(k, hell, 0.0); }
  return r;
}
// Frachtschiff: nur die Seitenansicht. uFr: x, z, cos, sin der Lage; o in Weltachsen
vec2 fracht(vec3 o, vec3 d, float w){
  vec2 e = vec2(uFr.z, -uFr.w), n = vec2(uFr.w, uFr.z), p = o.xz - uFr.xy; float a = dot(p, n), b = dot(d.xz, n), s = a > 0.0 ? 1.0 : -1.0, t = (s * 6.5 - a) / b; if (t < 0.0 || b * s > -0.001) return vec2(0.0);
  float x = dot(p, e) + dot(d.xz, e) * t, y = o.y + d.y * t, h = 5.0 + 2.2 * smoothstep(28.0, 44.0, x), k = ein(x, -45.0, 45.0 - 2.0 * (1.0 - y / 7.0), w) * (1.0 - smoothstep(h - w, h + w, y)); float q = ein(x, -40.5, -31.5, w) * (1.0 - smoothstep(16.5 - w, 16.5 + w, y)), c = ein(x, -27.0, 25.0, w) * (1.0 - smoothstep(9.5 - w, 9.5 + w, y)); return vec2(max(k, max(q, c)), max(q, 0.35 * (1.0 - k)));
}
void main(){
  vec3 Ey = cameraPosition - vW; float d = length(Ey); Ey /= d; float nf = 1.0 - smoothstep(120.0, 900.0, d), mf = 1.0 - smoothstep(900.0, 6000.0, d);
  vec2 q = vW.xz + uOff; vec4 s = sea(q, nf); vec2 g = s.yz * mix(0.35, 1.0, mf); float a = 0.10 + 0.012 * uWs;
  vec2 dr = uWd * uT; float e = 0.35, n0 = fbm(q * 0.35 - dr * 0.7), nx = fbm((q + vec2(e, 0)) * 0.35 - dr * 0.7), nz = fbm((q + vec2(0, e)) * 0.35 - dr * 0.7); g += vec2(nx - n0, nz - n0) / e * a * 3.4 * nf * (1.0 - 0.75 * smoothstep(40.0, 220.0, d));
  float m0 = fbm(q * 0.04 - dr * 0.12); g += (vec2(vn(q * 0.09 + 3.0), vn(q * 0.09 + 9.0)) - 0.5) * 0.12 * mf;
  // Bezug aufs Lun: a nach vorn, b nach rechts. uCr: x im Wasser (0 … 1), y Blasen (0 … 1), z Spur im Flug (0 … 1), w Fahrt (m/s)
  float ca = dot(vW.xz, uDir), cb = abs(dot(vW.xz, vec2(-uDir.y, uDir.x))), n1 = fbm(q * 0.55), n2 = mix(0.47, fbm(q * 1.9), 1.0 - smoothstep(70.0, 260.0, d)), n3 = fbm(q * 0.16), wk = 0.0;
  float cn = cb + (n3 - 0.47) * 8.0 + (n1 - 0.47) * 3.0; if (uCr.x > 0.01) { float l = max(0.0, 22.0 - ca), sp = min(1.0, uCr.w / 25.0); float hw = 3.4 + l * 0.16 * sp, core = (1.0 - smoothstep(hw * 0.7, hw + 1.5, cn)) * step(ca, 26.0), arm = exp(-pow((cn - (4.0 + l * 0.30)) / (1.2 + l * 0.05), 2.0)) * step(ca, 27.0); wk = max(core * smoothstep(0.25, 0.75, n1 + 0.35 * sp) * exp(-l / (60.0 + 260.0 * sp)), arm * smoothstep(0.3, 0.7, n1) * exp(-l / 150.0) * sp) * uCr.x * clamp(uCr.w / 6.0, 0.0, 1.0); }
  float bw = 0.0; if (uCr.y > 0.01) { float l = max(0.0, 14.0 - ca); bw = (1.0 - smoothstep(15.0 + l * 0.35, 25.0 + l * 0.42, cn)) * smoothstep(20.0, 4.0, ca) * exp(-max(0.0, l - 26.0) / (28.0 + uCr.w * 1.6)) * uCr.y; g += vec2(vn(q * 1.3 + uT * 6.0), vn(q * 1.3 + 7.0 - uT * 6.0)) * 0.5 * bw - 0.25 * bw; bw *= smoothstep(0.32, 0.72, n1 * 0.6 + n2 * 0.5); }
  float fw = 0.0; if (uCr.z > 0.01) { float l = max(0.0, 6.0 - ca); fw = (1.0 - smoothstep(19.0, 25.0 + l * 0.03, cb)) * smoothstep(8.0, -10.0, ca) * exp(-l / 240.0) * uCr.z; g += (vec2(vn(q * vec2(0.9, 2.4)), vn(q * vec2(2.4, 0.9) + 5.0)) - 0.5) * 0.42 * fw; float sp2 = exp(-pow((cb - 22.0 - l * 0.02) / (1.0 + l * 0.02), 2.0)) * step(ca, 5.0) * exp(-l / 200.0) * uCr.z; fw = max(fw * smoothstep(0.5, 0.78, n2 * 0.55 + n3 * 0.55) * 0.62, sp2 * smoothstep(0.3, 0.62, n1) * 0.85); }
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)); float nv = max(dot(N, Ey), 0.0), F = 0.02 + 0.98 * pow(1.0 - nv, 5.0); F = min(F, 0.62 + 0.2 * mf);
  vec3 R = reflect(-Ey, N); float flach = smoothstep(0.25, 0.95, R.y / max(Ey.y, 0.02)); R.y = abs(R.y); vec3 sk = mix(uFogC, uSkyC, pow(clamp(R.y, 0.0, 1.0), 0.55));
  // Schatten und Spiegelbild
  vec2 sd2 = vec2(-uDir.y, uDir.x); vec3 Su = normalize(uSun), oB = vec3(36.0 - dot(vW.xz, uDir), vH - uAlt, dot(vW.xz, sd2)), dS = vec3(-dot(Su.xz, uDir), Su.y, dot(Su.xz, sd2)); float nah = step(length(vW.xz), 420.0), sch = 0.0;
  if (nah > 0.5) { sch = lun(oB + vec3(g.x, 0.0, g.y) * 0.9, dS, 0.4 + 0.02 * uAlt, 1.0).x * (1.0 - smoothstep(60.0, 320.0, uAlt)); vec3 Rb = normalize(vec3(-dot(R.xz, uDir), max(R.y, 0.02), dot(R.xz, sd2))), li = lun(oB, Rb, 1.2 + 0.006 * d, dS.z * oB.z > 0.0 ? 0.92 : 0.42); vec3 lc = mix(vec3(0.60, 0.65, 0.63), vec3(0.25, 0.40, 0.36), li.z) * li.y * mix(1.0, 0.22, uDark); sk = mix(sk, lc, li.x * 0.85 * flach); }
  if (uFr.z * uFr.z + uFr.w * uFr.w > 0.5) { vec2 fr = fracht(vec3(vW.x, vH, vW.z), vec3(R.x, max(R.y, 0.02), R.z), 0.5 + 0.003 * d); sk = mix(sk, mix(vec3(0.10, 0.14, 0.19), vec3(0.62, 0.64, 0.63), fr.y) * mix(1.0, 0.2, uDark), fr.x * 0.9 * flach); }
  vec3 deep = mix(vec3(0.025, 0.125, 0.185), vec3(0.008, 0.02, 0.04), uDark), up = mix(vec3(0.05, 0.28, 0.33), vec3(0.015, 0.05, 0.075), uDark);
  vec3 c = deep + up * (0.34 + 0.5 * clamp(vH / max(uHs, 0.3) + 0.3, 0.0, 1.0)) * (0.55 + 0.45 * nv); c *= 1.0 - 0.42 * sch; c = mix(c, sk, F);
  float rs = max(dot(R, normalize(uSun)), 0.0), sp = pow(rs, 90.0) * 0.3 + pow(rs, 420.0) * 0.45 * (1.0 - smoothstep(30.0, 140.0, d)); float gl = pow(max(dot(R, Su), 0.0), 900.0) * smoothstep(0.55, 0.9, vn(q * 3.1 + uT * 1.7)) * nf; c += vec3(1.0, 0.88, 0.66) * (sp * 1.25 + gl * 0.9) * mix(1.0, 0.12, uDark) * (1.0 - sch);
  float cap = smoothstep(9.0, 30.0, uWs), fo = smoothstep(0.62 - 0.12 * cap, 0.9 - 0.12 * cap, fbm(q * 0.22 - dr * 0.35) * 0.72 + 0.38 * clamp(vH / max(uHs, 0.3) + 0.35, 0.0, 1.3)) * cap * smoothstep(0.4, 0.62, m0 + 0.08) * smoothstep(0.35, 0.65, fbm(q * 1.6)); fo *= mix(0.55, 1.0, nf);
  fo = max(fo, max(wk, max(bw, fw)));
  fo *= 0.72 + 0.42 * smoothstep(0.3, 0.75, vn(q * 4.6) * 0.6 + vn(q * 9.7) * 0.4) * nf; c = mix(c, mix(vec3(0.95, 0.95, 0.92), vec3(0.24, 0.3, 0.38), uDark) * mix(vec3(1.0), vec3(0.56, 0.66, 0.76), sch) * (0.86 + 0.14 * n2), clamp(fo, 0.0, 1.0));
  float fg = 1.0 - exp(-uFogD * uFogD * d * d); c = mix(c, mix(uFogC, mix(vec3(0.60, 0.70, 0.79), uFogC, uDark), 0.7), fg); gl_FragColor = vec4(c, 1.0);
}` }));
  m.frustumCulled = false; m.raycast = () => {}; scene.add(m); return m;
})();
themeHooks.push(d => { seaU.uDark.value = d ? 1 : 0; seaU.uFogC.value.set(SH.hor); seaU.uSkyC.value.set(SH.top); });
scene.fog.density = 0.00006;
function seaStep(s, t) {
  seaU.uT.value = t; seaU.uHs.value = S.hs; seaU.uWs.value = 5 + S.hs * 7; seaU.uWd.value.set(-0.94, -0.34).normalize(); SEA.position.set(camera.position.x, 0, camera.position.z);
  seaU.uOff.value.set((s.X || 0) % 60000, (s.Z || 0) % 60000); seaU.uDir.value.set(Math.cos(s.psi || 0), Math.sin(s.psi || 0));
  seaU.uCr.value.set(sstep(0.35, -0.25, s.hw), s.bl * s.lev, sstep(9, 1.5, s.hw) * sstep(0.1, 0.8, s.hw) * sstep(40, 100, s.V), s.V); seaU.uAlt.value = s.y; seaU.uBl.value = Math.tan(s.phi || 0); if (FRA.visible) seaU.uFr.value.set(FRA.position.x, FRA.position.z, Math.cos(FRA.rotation.y), Math.sin(FRA.rotation.y)); else seaU.uFr.value.set(0, 0, 0, 0); scene.fog.color.set(SH.hor); seaU.uFogC.value.set(SH.hor);
}
