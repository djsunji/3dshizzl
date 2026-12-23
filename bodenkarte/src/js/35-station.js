// Die Station: das Stationszeichen liegt gross auf der Wiese, darüber steht das Wetter, das es beschreibt. Wolken als Volumen aus den
// Schlüsselzahlen CL, CM, CH, Bedeckung und Höhe; Regen, Schnee, Nebel, Blitz, Wind mit Windsack. Höhen und Grössen nicht massstäblich.
const STG = group(scene), SR = 30, SH = 24; STG.visible = false;
const plotTex = canvasTex(1024, 1024);
{ // Wiese mit dem Zeichen als Blatt
  const U = { uD: { value: 0 }, uP: { value: plotTex.t }, uSh: { value: 0 }, u3: { value: N3 }, uW: { value: 0 }, uSn: { value: 0 } }; STG.userData.U = U;
  const g = new T.CircleGeometry(SR, 96).rotateX(-Math.PI / 2); mesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, vertexShader: 'out vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `precision highp float; precision highp sampler3D; uniform sampler2D uP; uniform sampler3D u3; uniform float uD, uSh, uW, uSn; in vec3 vP; out vec4 o; void main(){ vec3 q = vec3(vP.x, 1.0, vP.z); float a = texture(u3, q / 26.0).r, b = texture(u3, q / 6.0 + 0.3).g, f = texture(u3, q / 1.3).r;
    vec3 c = mix(vec3(0.36, 0.52, 0.22), vec3(0.52, 0.62, 0.30), a) * (0.74 + 0.26 * b + 0.2 * f); c = mix(c, vec3(0.30, 0.45, 0.58) * (0.85 + 0.3 * b), uW); c = mix(c, vec3(0.90, 0.93, 0.97) * (0.86 + 0.16 * b), uSn * (1.0 - uW)); c *= 1.0 - uSh * 0.42;
    vec2 u = vec2(vP.x / 27.0 + 0.5, 0.5 - (vP.z - 12.0) / 27.0); float r = length(u - 0.5) * 2.0; if (r < 1.0) { vec3 p = mix(vec3(0.985, 0.98, 0.955), vec3(0.09, 0.15, 0.26), uD) * (1.0 - uSh * 0.16); vec4 k = texture(uP, u); p = p * (1.0 - k.a) + k.rgb; p = mix(p, mix(vec3(0.6), vec3(0.4, 0.5, 0.7), uD), smoothstep(0.985, 0.992, r)); c = mix(p, c, smoothstep(0.996, 1.0, r)); }
    o = vec4(c * mix(1.0, r < 1.0 ? 1.0 : 0.5, uD), 1.0); }` }), STG); plotTex.t.premultiplyAlpha = true; plotTex.t.generateMipmaps = true; plotTex.t.minFilter = T.LinearMipmapLinearFilter;
  mesh(new T.CylinderGeometry(SR, SR - 1.5, 2.4, 96, 1, true), mStd('#6b5238', { roughness: 0.95, metalness: 0 }), STG, [0, -1.21, 0]);
}
/* ---------- Geräte: Wetterhütte, Windmast, Regenmesser, Windsack ---------- */
const DEV = group(STG, [-20.5, 0, 6]); {
  const w = mStd('#f4f6f8', { roughness: 0.6, metalness: 0 }), m = mStd('#aeb8c4', { roughness: 0.35, metalness: 0.7 }), d = mStd('#39424e'), hut = group(DEV);
  for (const [x, z] of [[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.6], [0.8, 0.6]]) mesh(new T.BoxGeometry(0.14, 1.7, 0.14), w, hut, [x, 0.85, z]); mesh(new T.BoxGeometry(1.7, 1.5, 1.3), mStd('#d9dfe6', { metalness: 0 }), hut, [0, 2.3, 0]); mesh(new T.BoxGeometry(2.3, 0.14, 1.9), w, hut, [0, 3.22, 0], [0, 0, 0.05]); mesh(new T.BoxGeometry(2.0, 0.1, 1.6), w, hut, [0, 1.54, 0]);
  for (let i = 0; i < 8; i++) for (const [a, x, z] of [[0, 0, 0.7], [0, 0, -0.7], [1, 0.9, 0], [1, -0.9, 0]]) { const b = mesh(new T.BoxGeometry(a ? 1.3 : 1.7, 0.05, 0.16), w, hut, [x, 1.72 + i * 0.17, z], [0, a ? Math.PI / 2 : 0, 0]); b.rotateX(0.6); }
  const g = group(DEV, [3.4, 0, 1.6]); mesh(new T.CylinderGeometry(0.42, 0.42, 1.4, 32, 1, true), mStd('#cfd6de', { metalness: 0.7, roughness: 0.3, side: T.DoubleSide }), g, [0, 0.9, 0]); mesh(new T.CylinderGeometry(0.4, 0.05, 0.5, 32, 1, true), mStd('#8d98a6', { metalness: 0.7, side: T.DoubleSide }), g, [0, 1.3, 0]); mesh(new T.CylinderGeometry(0.12, 0.2, 0.3, 16), d, g, [0, 0.15, 0]);
  const mast = group(DEV, [0.6, 0, -4]); mesh(new T.CylinderGeometry(0.09, 0.14, 8, 14), m, mast, [0, 4, 0]); mesh(new T.BoxGeometry(2.6, 0.1, 0.1), m, mast, [0, 7.4, 0]);
  const cup = group(mast, [1.2, 7.9, 0]); mesh(new T.CylinderGeometry(0.07, 0.07, 0.8, 10), m, cup, [0, -0.1, 0]); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; const r = mesh(new T.CylinderGeometry(0.035, 0.035, 0.8, 8), m, cup, [0.4 * Math.cos(a), 0.25, 0.4 * Math.sin(a)]); r.rotation.set(0, -a, Math.PI / 2); mesh(new T.SphereGeometry(0.24, 16, 8, 0, TAU, 0, Math.PI / 2), mStd('#2b3440', { side: T.DoubleSide }), cup, [0.82 * Math.cos(a), 0.25, 0.82 * Math.sin(a)], [Math.PI / 2, 0, a]); }
  const vane = group(mast, [-1.2, 7.9, 0]); mesh(new T.CylinderGeometry(0.05, 0.05, 1.9, 10), d, vane, [0, 0.25, 0], [Math.PI / 2, 0, 0]); mesh(new T.ConeGeometry(0.16, 0.5, 14), d, vane, [0, 0.25, -1.15], [-Math.PI / 2, 0, 0]); mesh(new T.BoxGeometry(0.05, 0.8, 0.6), mStd('#d6246e'), vane, [0, 0.35, 0.85]);
  DEV.userData = { cup, vane };
}
// Windsack: Ringe, die je nach Wind hängen oder waagrecht stehen
const SOCK = group(STG, [19.5, 0, 0]); mesh(new T.CylinderGeometry(0.1, 0.16, 6.4, 14), mStd('#e8ecf1', { metalness: 0.3 }), SOCK, [0, 3.2, 0]); const sockT = group(SOCK, [0, 6.2, 0]), sockS = []; for (let i = 0; i < 6; i++) { const g = new T.CylinderGeometry(1, 0.9, 1, 22, 1, true); const m = mesh(g, mStd(i % 2 ? '#f7f7f5' : '#ea580c', { side: T.DoubleSide, roughness: 0.8, metalness: 0 }), sockT); sockS.push(m); }
function drawSock(ff, dd, now) {
  sockT.rotation.y = -(dd + 180) * DEG; let p = V(0, 0, 0), el = 0; const up = clamp(ff / 15, 0, 1); sockS.forEach((m, i) => { const a = lerp(-88, -4 - 5 * i * (1 - up), Math.pow(up, 0.6)) + Math.sin(now * 5 + i * 0.9) * (2 + 3 * up); const r = 0.62 - 0.055 * i, L = 0.85, d = V(0, Math.sin(a * DEG), -Math.cos(a * DEG)), c = p.clone().addScaledVector(d, L / 2); m.position.copy(c); m.quaternion.setFromUnitVectors(V(0, -1, 0), d); m.scale.set(r, L, r); p.addScaledVector(d, L); el = a; });
}
const WARR = arrow(COL.sfc, 0.3); STG.add(WARR);

/* ---------- Wolken ---------- */
const DN = 128, DT1 = new T.DataTexture(new Uint8Array(DN * DN * 4), DN, DN, T.RGBAFormat), DT2 = new T.DataTexture(new Uint8Array(DN * DN * 4), DN, DN, T.RGBAFormat); for (const t of [DT1, DT2]) { t.minFilter = t.magFilter = T.LinearFilter; }
const DB = 34, DU = { u1: { value: DT1 }, u2: { value: DT2 }, u3: { value: N3 }, uSun: { value: SUN }, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uB: { value: 4 }, uL: { value: new T.Vector3(4, 1.5, 0.5) }, uM: { value: new T.Vector3(12, 1, 0) }, uHi: { value: new T.Vector3(18, 1, 0) }, uFog: { value: 0 }, uRn: { value: 0 }, uDark: { value: 0 }, uFl: { value: 0 }, uShift: { value: new T.Vector2() }, uSteps: { value: COARSE ? 60 : 96 } };
const dioMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: DU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending, vertexShader: volMat.vertexShader,
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler2D u1, u2; uniform sampler3D u3; uniform vec3 uSun, uEye, uL, uM, uHi; uniform vec2 uShift; uniform mat4 uInv; uniform float uB, uFog, uRn, uDark, uFl; uniform int uSteps; in vec2 vN; out vec4 outC;
const float DB = ${DB}.0, HT = ${SH}.0; vec4 A, C;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float lay(float z, vec3 l, float m, float n, float n2){ if (m < 0.02) return 0.0; float t = l.x + l.y * (1.0 + l.z * 1.5 * (n - 0.62) + 0.35 * (n2 - 0.5)); return smoothstep(l.x - 0.12, l.x + 0.25 * min(l.y, 1.5), z + 0.5 * l.z * (n2 - 0.5)) * (1.0 - smoothstep(t - 0.4 * min(l.y, 2.0), t, z)); }
const mat3 RM = mat3(0.80, 0.36, -0.48, -0.60, 0.48, -0.64, 0.0, 0.80, 0.60);
vec2 dens(vec3 p){
  vec2 w = texture(u3, p / 6.0 + 0.17).rg - 0.5, u = (p.xz + w * 1.1) / (2.0 * DB) + 0.5; A = texture(u1, u); C = texture(u2, u); float z = p.y, d = 0.0, up = 0.5; vec3 q = p + vec3(uShift.x, 0.0, uShift.y); vec3 qr = RM * q; vec2 n = texture(u3, qr / 9.4).rg * 0.66 + texture(u3, q.zxy / 17.9 + 0.4).rg * 0.34; float n2 = texture(u3, qr.yzx / 4.3 + 0.3).r, g;
  float T = A.r * 24.0, h = clamp((z - uB) / max(T - uB, 0.6), 0.0, 1.2); if (A.g > 0.02) { g = smoothstep(uB - 0.1, uB + 0.25, z) * (1.0 - smoothstep(T - 0.9, T, z + 3.6 * (0.62 - n.r) + 0.5 * (0.5 - n2))) * smoothstep(0.0, 0.3, A.g + 1.55 * (n.r - 0.58) + 0.24 * (n2 - 0.5) - 0.24 - 0.10 * h); if (g > 0.0) { d = g * 2.6; up = 0.3 + 0.7 * h; } }
  g = lay(z, uL, A.b, n.r, n2) * smoothstep(0.25, 0.55, A.b + 0.7 * uL.z * (n.r - 0.5) + 0.2 * (n2 - 0.5)); if (g * 2.2 > d) { d = g * 2.2; up = 0.3 + 0.7 * smoothstep(uL.x, uL.x + uL.y, z); }
  g = lay(z, uM, A.a, n.r, n2) * smoothstep(0.25, 0.55, A.a + 0.6 * uM.z * (n2 - 0.5) + 0.15 * (n.r - 0.5)); if (g * 1.7 > d) { d = g * mix(1.0, 1.7, clamp(uM.y / 3.0, 0.0, 1.0)); up = 0.4 + 0.6 * smoothstep(uM.x, uM.x + uM.y, z); }
  float fi = texture(u3, vec3(q.x * 0.22, q.y * 0.8, q.z * 1.5 + q.x * 0.1) / 9.0).r; g = smoothstep(uHi.x - 0.2, uHi.x + 0.3, z) * (1.0 - smoothstep(uHi.x + uHi.y - 0.4, uHi.x + uHi.y, z)) * smoothstep(0.1, 0.6, C.r + 0.2 * (n.r - 0.5)) * mix(1.0, smoothstep(0.42, 0.75, fi), uHi.z); if (g * 0.42 > d) { d = g * 0.42; up = 0.95; }
  float fa = texture(u3, vec3(q.x * 0.32, q.y, q.z * 0.8 + q.x * 0.1) / 8.5).r; g = smoothstep(15.6, 17.2, z - 4.4 * (1.0 - C.g) + 2.2 * (fa - 0.5)) * (1.0 - smoothstep(19.9, 20.8, z + 0.9 * (fa - 0.5) + 0.4 * (n2 - 0.5))) * smoothstep(0.10, 0.62, C.g + 0.95 * (fa - 0.55)) * smoothstep(0.0, 0.12, C.g); if (g * 1.5 > d) { d = g * 1.5; up = 0.7 + 0.3 * smoothstep(17.5, 20.5, z); }
  if (uFog > 0.0) { float t = 2.6 + 1.0 * (n.r - 0.6) + 0.5 * (n2 - 0.5); g = (1.0 - smoothstep(t - 1.0, t, z)) * (1.0 - smoothstep(0.82, 0.98, length(p.xz) / ${SR}.0)) * uFog * (0.7 + 0.6 * n.r); if (g > d) { d = g; up = 0.75 + 0.2 * z / 2.6; } }
  return vec2(d, up);
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(-DB, 0.0, -DB) - ro) / rd, b = (vec3(DB, HT, -1.0) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.16, 0.8), t = tn + st * hash(gl_FragCoord.xy), T = 1.0; vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 180; i++) { if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; vec2 d = dens(p);
    if (d.x > 0.02) { vec4 A0 = A; float s1 = dens(p + sd * 0.5).x, s2 = dens(p + sd * 1.5).x, s3 = dens(p + sd * 3.4).x, sun = exp(-(min(s1, 1.8) * 0.5 + min(s2, 1.8) * 0.7 + min(s3, 1.8) * 0.7)); float tx = texture(u3, RM * p / 7.7 + 0.11).r * 0.55 + texture(u3, RM * p.zxy / 18.0).r * 0.45; vec3 c = (amb * (0.42 + 0.48 * d.y) + vec3(1.0, 0.975, 0.93) * 0.62 * (sun * 0.92 + 0.08) * (0.45 + 0.55 * d.y)) * (0.95 + 0.14 * tx) + uFl * vec3(0.5, 0.52, 0.7) * A0.g; float al = 1.0 - exp(-d.x * st * 1.5); col += T * al * c; T *= 1.0 - al; }
    else if (uRn > 0.0 && p.y < uB + 1.0 && C.b > 0.15) { float al = 1.0 - exp(-0.10 * uRn * st * C.b * (0.5 + texture(u3, vec3(p.x, p.y * 0.1, p.z) / 2.5).r)); col += T * al * vec3(0.50, 0.57, 0.68); T *= 1.0 - al; }
    t += st * (d.x < 0.02 ? 1.2 : 0.8); }
  outC = vec4(col * mix(1.0, 0.72, uDark), 1.0 - T);
}` });
// Lage der Wolken auf der hinteren Hälfte der Kachel aus den Schlüsselzahlen; vorn bleibt der Blick auf das Zeichen frei
const YB = [2.2, 2.6, 3.1, 3.7, 4.4, 5.2, 6, 6.8, 7.5, 8.2], HEAP = { 1: [2.2, 3.4], 2: [7, 3.6], 3: [12.5, 8], 4: [2.4, 3.4], 8: [2.8, 3.4], 9: [15.5, 7.6] };
function dioFields(o) {
  const r = rng(17 + o.CL * 7), a = DT1.image.data, b = DT2.image.data, base = YB[clamp(o.h, 0, 9)], H = HEAP[o.CL], nh = clamp((o.Nh || o.N) / 8, 0.12, 1), C = [], big = o.CL === 3 || o.CL === 9, N = !H ? 0 : big ? 1 + Math.round(nh * 1.2) : Math.round(lerp(4, 13, nh));
  for (let i = 0; i < N; i++) for (let k = 0; k < 40; k++) { const x = big && !i ? 6 : lerp(-26, 26, r()), z = big && !i ? -11 : lerp(-26, -3, r()), R = H[1] * lerp(0.75, 1.25, r()); if (Math.hypot(x, z) > 27 || C.some(c => Math.hypot(c[0] - x, c[1] - z) < (c[2] + R) * 0.72)) continue; C.push([x, z, R, base + H[0] * (big && i ? lerp(0.4, 0.7, r()) : lerp(0.75, 1.05, r()))]); break; }
  // jede Quellwolke aus mehreren Türmen mit runder Kuppe
  const TW = []; for (const c of C) { TW.push([c[0], c[1], c[2] * 0.8, c[3], c]); const m = big ? 7 : 6; for (let i = 0; i < m; i++) { const w = i / m * TAU + r(), q = c[2] * lerp(0.35, 0.68, r()); TW.push([c[0] + Math.cos(w) * q, c[1] + Math.sin(w) * q, c[2] * lerp(0.34, 0.55, r()), base + (c[3] - base) * lerp(big ? 0.55 : 0.4, 0.86, r()), c]); } }
  const lay = { 4: 0.6, 5: 1, 6: 1, 7: 0.75, 8: 0.6 }[o.CL] ? Math.min(1, nh * 1.15) : 0, mid = o.CM ? { 1: 1, 2: 1, 3: 0.6, 4: 0.35, 5: 0.65, 6: 0.5, 7: 0.7, 8: 0.5, 9: 0.8 }[o.CM] : 0, hi = o.CH ? { 1: 0.45, 2: 0.6, 3: 0.5, 4: 0.55, 5: 0.6, 6: 0.8, 7: 1, 8: 0.6, 9: 0.55 }[o.CH] : 0, P = [...Array(9)].map(() => [r() * 60 - 30, r() * 30 - 30, 5 + r() * 6]);
  const patch = (x, z, c, s) => { if (c >= 0.97) return 1; let m = 0; for (let i = s; i < 9; i++) { const q = P[(i + s * 2) % 9]; m = Math.max(m, 1 - Math.hypot(x - q[0], z - q[1]) / (q[2] * (0.7 + c * 1.3))); } return clamp(m * 1.7, 0, 1); }, grd = (x, z, c) => clamp((c * 1.5 - (x + 30) / 60) * 2.2, 0, 1), edge = q => 1 - smooth(q, 26, 31), pr = SY.wet(o.ww), sh = o.ww >= 80;
  for (let j = 0; j < DN; j++) for (let i = 0; i < DN; i++) {
    const x = ((i + 0.5) / DN * 2 - 1) * DB, z = ((j + 0.5) / DN * 2 - 1) * DB, k = (j * DN + i) * 4, q = Math.hypot(x, z), e = edge(q); let t = 0, m = 0, an = 0; for (const c of TW) { const d = Math.hypot(x - c[0], z - c[1]) / c[2]; if (d >= 1) continue; m = Math.max(m, 1 - smooth(d, 0.45, 1)); t = Math.max(t, base + (c[3] - base) * Math.pow(1 - d * d, 0.42)); } if (o.CL === 9 && C.length) { const ax = (x - C[0][0] - 4) / 1.35, az = z - C[0][1], w = Math.atan2(az, ax); an = 1 - smooth(Math.hypot(ax, az) / (15 * (1 + 0.1 * Math.sin(3 * w + 1) + 0.07 * Math.sin(5 * w + 2.6) + 0.04 * Math.sin(11 * w))), 0.1, 1); }
    a[k] = t / 24 * 255; a[k + 1] = m * e * 255; a[k + 2] = (lay ? patch(x, z, o.N >= 8 && o.CL !== 7 ? 1 : lay, 0) * e : 0) * 255; a[k + 3] = (mid ? (o.CM === 1 || o.CM === 2 ? 1 : patch(x, z, mid, 1)) * e : 0) * 255;
    b[k] = (hi ? (o.CH >= 5 && o.CH <= 8 ? grd(x, z, hi) : patch(x, z, hi, 2)) * e : 0) * 255; b[k + 1] = an * e * 255; b[k + 2] = (pr ? sh ? m : 1 : 0) * e * 255; b[k + 3] = 255;
  } DT1.needsUpdate = DT2.needsUpdate = true;
  DU.uB.value = H ? base : o.CM === 2 && o.CL === 7 ? YB[4] + 1.6 : o.CM === 2 ? 8 : base; DU.uL.value.set(o.CL === 4 || o.CL === 8 ? base + 2 : base, o.CL === 6 ? 1.3 : o.CL === 7 ? 1 : 2, o.CL === 6 ? 0.25 : 1); const c2 = o.CM === 2; DU.uM.value.set(c2 ? (o.CL === 7 ? 6 : 8.5) : o.CM === 7 ? 11 : 12, c2 ? (o.CL === 7 ? 9 : 5) : o.CM === 1 ? 1.1 : o.CM === 8 ? 2.6 : 1.4, c2 || o.CM === 1 ? 0.12 : 1.1);
  DU.uHi.value.set(18, o.CH > 4 && o.CH < 9 ? 0.9 : 1.4, o.CH > 4 && o.CH < 9 ? 0.12 : 1); DU.uFog.value = o.ww === 45 ? 1.1 : o.ww === 41 ? 0.6 : o.ww === 10 ? 0.12 : 0; DU.uRn.value = pr ? (o.ww % 10 >= 3 || o.ww >= 95 || o.ww === 81 || o.ww === 86 ? 1.6 : 0.8) : 0; STG.userData.C = C; STG.userData.o = o;
  // Niederschlag als Teilchen: nur dort, wo er fällt
  const sn = o.ww >= 70 && o.ww < 80 || o.ww === 85 || o.ww === 86; let n = 0; PRN = pr ? Math.round((o.ww < 60 ? 900 : o.ww % 10 >= 3 || sh ? 1500 : 800) * (COARSE ? 0.6 : 1)) : 0; const top = DU.uB.value + 0.4; for (let i = 0; i < PRN; i++) { let x, z, t = 0; do { x = lerp(-SR, SR, r()); z = lerp(-SR, -1, r()); } while (t++ < 60 && (Math.hypot(x, z) > SR - 1 || sh && !C.some(c => Math.hypot(x - c[0], z - c[1]) < c[2] * 0.75))); PR0[n * 3] = x; PR0[n * 3 + 1] = r() * top; PR0[n * 3 + 2] = z; n++; }
  PRT = top; RAINL.visible = PRN > 0 && !sn; SNOW.visible = sn && PRN > 0; HAIL.visible = o.ww === 96; RAINL.geometry.setDrawRange(0, PRN * 2); SNOW.geometry.setDrawRange(0, PRN); RAINL.material.opacity = o.ww < 60 ? 0.45 : 0.6; buildBolt(C[0], base);
  const U = STG.userData.U; U.uSh.value = clamp((o.N - 3) / 5, 0, 1); U.uW.value = o.sea ? 1 : 0; U.uSn.value = o.ww >= 70 && o.ww < 80 && o.T < 1 ? 1 : 0; DEV.visible = SOCK.visible = !o.sea;
}
const PMAX = 1500, PR0 = new Float32Array(PMAX * 3); let PRN = 0, PRT = 5;
const RAINL = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0x4d7fb8, transparent: true, opacity: 0.6, depthWrite: false })); RAINL.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(PMAX * 6), 3)); RAINL.frustumCulled = false; RAINL.renderOrder = 4; STG.add(RAINL);
const SNOW = dots(PMAX, 4.2); { const a = SNOW.geometry.attributes; for (let i = 0; i < PMAX; i++) { a.color.setXYZ(i, 0.95, 0.97, 1); a.aS.setX(i, 0.6 + (i % 7) / 10); } } SNOW.renderOrder = 4; STG.add(SNOW); const HAIL = dots(90, 6); { const a = HAIL.geometry.attributes; for (let i = 0; i < 90; i++) a.color.setXYZ(i, 0.92, 0.96, 1); } HAIL.renderOrder = 4; STG.add(HAIL);
const BOLT = tubes(4); BOLT.renderOrder = 4; BOLT.visible = false; STG.add(BOLT);
function buildBolt(c, base) { if (!c) return; const r = rng(3), p = []; let x = c[0], z = c[1] + 1.5; for (let i = 0; i <= 14; i++) { p.push(V(x, lerp(base + 0.6, 0.05, i / 14), z)); x += (r() - 0.5) * 1.5; z += (r() - 0.5) * 1.1; } const q = p.slice(6).map((v, i) => v.clone().add(V(i * 0.45, 0, i * 0.2))).slice(0, 6); tubeGeo([{ p, c: '#e9ecff' }, { p: q, c: '#cfd6ff', a: 0.8, a1: 0.1 }], BOLT.geometry); }
let dioK = '', plotK = '', sockA = 0;
const obK = o => [o.N, o.CL, o.CM, o.CH, o.Nh, o.h, o.ww, o.sea, o.T < 1].join();
function drawDio() {
  const o = S.o; if (!o) return; if (dioK !== obK(o)) { dioK = obK(o); dioFields(o); } const hide = hid() && S.quiz.fig, k = JSON.stringify(o, (a, b) => a === 'W' ? undefined : b) + S.part + isDark() + hide; if (plotK !== k) { plotK = k; const g = plotTex.g, I = inkC(); g.clearRect(0, 0, 1024, 1024); drawPlot(g, 528, 512, 62, o, { ink: I.ink, halo: '', bg: isDark() ? '#17263f' : '#fbfaf4', lvl: 2, part: hide ? '' : S.part, len: 5.9 }); txt(g, 'N', 512, 48, 34, I.mut, ''); g.strokeStyle = I.mut; g.lineWidth = 5; trace(g, [[546, 66], [546, 30]]); g.stroke(); g.fillStyle = I.mut; trace(g, [[546, 18], [536, 40], [556, 40]], true); g.fill(); plotTex.t.needsUpdate = true; }
  STG.userData.U.uD.value = DU.uDark.value = isDark() ? 1 : 0; const a = (o.dd + 180) * DEG, d = V(Math.sin(a), 0, -Math.cos(a)), L = clamp(3 + o.ff * 0.16, 3, 11), c = V(20.5, 1.2, 10); WARR.set(c.clone().addScaledVector(d, -L / 2), d, L); WARR.visible = o.ff > 0.5; STG.userData.wa = c;
}
let vaneA = 0, cupA = 0, prT = 0;
function stepDio(dt, now) {
  const o = S.o; if (!o) return; const wa = (o.dd + 180) * DEG; prT += dt; cupA += dt * o.ff * 0.45; DEV.userData.cup.rotation.y = cupA; vaneA = -(o.dd) * DEG + Math.sin(now * 1.7) * 0.05; DEV.userData.vane.rotation.y = vaneA; drawSock(o.ff, o.dd, now); DU.uShift.value.x -= Math.sin(wa) * dt * o.ff * 0.006; DU.uShift.value.y += Math.cos(wa) * dt * o.ff * 0.006;
  if (PRN) { const sn = SNOW.visible, v = sn ? 1.6 : o.ww < 60 ? 5 : 13, dr = clamp(o.ff / 40, 0, 0.9), wx = Math.sin(wa) * dr, wz = -Math.cos(wa) * dr, P = (sn ? SNOW : RAINL).geometry.attributes.position, ln = o.ww < 60 ? 0.28 : 0.75; for (let i = 0; i < PRN; i++) { const y = ((PR0[i * 3 + 1] - prT * v * (0.85 + (i % 5) * 0.07)) % PRT + PRT) % PRT, f = PRT - y, x = PR0[i * 3] + wx * (f - PRT / 2) + (sn ? Math.sin(now * 1.3 + i) * 0.3 : 0), z = PR0[i * 3 + 2] + wz * (f - PRT / 2); if (sn) P.setXYZ(i, x, y, z); else { P.setXYZ(i * 2, x, y, z); P.setXYZ(i * 2 + 1, x - wx * ln, Math.min(PRT, y + ln), z - wz * ln); } } P.needsUpdate = true; }
  if (HAIL.visible) { const c = STG.userData.C[0], P = HAIL.geometry.attributes.position; for (let i = 0; i < 90; i++) { const u = (prT * 2.6 + i * 0.37) % 1; P.setXYZ(i, c[0] + Math.sin(i * 12.9) * 4.4, PRT * (1 - u), c[1] + Math.cos(i * 7.3) * 4.4); } P.needsUpdate = true; }
  const th = o.ww >= 95 || o.ww === 17, ph = (now % 3.4); BOLT.visible = th && (ph < 0.14 || (ph > 0.2 && ph < 0.32)); DU.uFl.value = BOLT.visible ? 0.8 : 0;
}
const cloudTop = () => { const o = S.o, C = STG.userData.C || []; return { low: C.length && HEAP[o.CL] ? V(C[0][0], C[0][3] * 0.62, C[0][1]) : V(-14, DU.uL.value.x + 1, -6), mid: V(13, DU.uM.value.x + DU.uM.value.y * 0.6, -5), high: V(-8, 19, -12), wx: SY.wet(o.ww) && o.ww >= 80 && C.length ? V(C[0][0] + 1, 1.6, C[0][1] + 5) : V(-6, 1.8, -8) }; };
