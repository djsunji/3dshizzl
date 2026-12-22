// Welt um das Flugzeug: Piste mit Rollweg, Wiesen, Bäumen, Gebäuden und Hügeln (Räumung) und das Meer mit Dünung, Windsee und Schaum.
/* ---------- Boden ---------- */
const LAND = group(scene), SEA = group(scene);
const FOG_GLSL = 'vec3 fogTo(vec3 c, vec3 w, float k){ vec3 d = w - cameraPosition; float l = length(d); d /= l; return mix(c, skyCol(normalize(vec3(d.x, 0.02, d.z))), 1.0 - exp(-l * k)); }';
const groundM = new T.ShaderMaterial({ uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uFire: { value: V(0, 0, 0) }, uFireQ: { value: 0 }, uFoam: { value: 0 } },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: SKY_GLSL + NOISE_GLSL + FOG_GLSL + `uniform vec3 uFire; uniform float uFireQ; varying vec3 vW;
float band(float v, float a, float b){ float w = fwidth(v) + 1e-4; return smoothstep(a - w, a + w, v) - smoothstep(b - w, b + w, v); }
void main(){ vec2 p = vW.xz; float px = fwidth(p.x) + fwidth(p.y), fine = 1.0 - smoothstep(0.05, 0.5, px), mid = 1.0 - smoothstep(1.0, 9.0, px);
  // Felder weiter weg, gemähtes Gras am Platz
  vec2 q = mat2(0.94, -0.34, 0.34, 0.94) * p / vec2(330.0, 210.0); vec2 ce = floor(q + vec2(h21(vec2(floor(q.y), 2.0)), 0.0)); float k = h21(ce);
  vec3 fld = k < 0.4 ? vec3(0.085, 0.145, 0.035) : k < 0.6 ? vec3(0.13, 0.17, 0.05) : k < 0.78 ? vec3(0.30, 0.24, 0.09) : vec3(0.15, 0.105, 0.06);
  float apt = (1.0 - smoothstep(330.0, 380.0, abs(p.y + 60.0))) * (1.0 - smoothstep(1700.0, 1800.0, abs(p.x)));
  vec3 g = vec3(0.095, 0.155, 0.040) * (0.9 + 0.14 * step(0.5, fract(p.y / 26.0)) * mid);
  vec3 c = mix(fld, g, apt) * (0.70 + 0.5 * fb(p / 38.0)) * (0.82 + 0.36 * mix(0.5, vn(p * 1.3), mid)) * (0.80 + 0.4 * mix(0.5, vn(p * 7.0), fine));
  // Belag: Piste 45 m, Schultern, Rollweg, Verbinder
  float ax = 1.0 - smoothstep(1499.0, 1500.0, abs(p.x)), rw = band(p.y, -22.5, 22.5) * ax, sh = band(p.y, -30.0, 30.0) * ax, tw = band(p.y, -191.5, -168.5) * ax;
  float cn = (band(p.x, 188.5, 211.5) + band(p.x, -411.5, -388.5)) * band(p.y, -170.0, -22.0);
  float tx = 0.82 + 0.22 * fb(p / 9.0) + 0.22 * (vn(p * 9.0) - 0.5) * fine; vec3 asph = vec3(0.075, 0.077, 0.082) * tx, conc = vec3(0.135, 0.135, 0.13) * tx;
  c = mix(c, conc, sh); c = mix(c, asph * 1.12, max(tw, cn)); c = mix(c, asph, rw);
  float slab = max(band(fract(p.x / 7.5), 0.0, 0.012), band(fract(p.y / 7.5), 0.0, 0.012)) * fine; c *= 1.0 - 0.18 * slab * rw;
  float rub = rw * (exp(-pow((abs(p.y) - 4.0) / 2.2, 2.0))) * 0.35 * (0.5 + 0.5 * fb(vec2(p.x / 60.0, p.y * 1.5))); c *= 1.0 - rub;
  float wh = band(abs(p.y), 21.4, 22.3) * ax + band(p.y, -0.45, 0.45) * step(fract(p.x / 50.0), 0.6) * ax; c = mix(c, vec3(0.62) * (0.8 + 0.25 * vn(p * 3.0)), clamp(wh, 0.0, 1.0));
  float ye = band(p.y, -180.12, -179.88) * ax + (band(p.x, 199.88, 200.12) + band(p.x, -400.12, -399.88)) * band(p.y, -180.0, -22.0); c = mix(c, vec3(0.62, 0.42, 0.03), clamp(ye, 0.0, 1.0));
  float lit = mix(1.45 * uSun.y + 0.42, 0.075, uNight); c *= lit; vec3 fd = vW - uFire; c += c * vec3(9.0, 3.0, 0.7) * uFireQ * 3.0 / (6.0 + dot(fd, fd) * 0.35);
  gl_FragColor = vec4(fogTo(c, vW, 0.00006), 1.0); }`, extensions: { derivatives: true } });
{ const m = mesh(new T.PlaneGeometry(30000, 30000), groundM, LAND, [0, 0, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = -5; }
const shadeP = mesh(new T.PlaneGeometry(260, 260), new T.ShadowMaterial({ opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), LAND, [0, 0.012, 0], [-Math.PI / 2, 0, 0]); shadeP.receiveShadow = true;
// Bäume: Stamm mit unregelmässiger Krone, als Waldränder hinter dem Rollweg und jenseits der Piste
{
  const crown = (() => { const L = []; for (const [y, r, h] of [[1.6, 1.9, 2.6], [2.9, 1.55, 2.4], [4.2, 1.1, 2.2], [5.4, 0.6, 1.7]]) { const g = new T.ConeGeometry(r, h, 9, 1); g.translate(0, y + h / 2 - 0.6, 0); L.push(g); } return merge(L); })();
  const N = TOUCH ? 1500 : 3400, tm = mStd('#3f5a2c', { roughness: 0.95 }), im = new T.InstancedMesh(crown, tm, N), m4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
  for (let i = 0; i < N; i++) { const sd = rnd() < 0.6 ? 1 : -1, b = Math.floor(rnd() * 22), x = -1900 + b * 175 + (rnd() + rnd() - 1) * 120, z = sd * (sd > 0 ? 330 : 460) + sd * (rnd() * rnd()) * 260 + Math.sin(b * 2.1) * 40, s = 1.7 + rnd() * 1.7;
    q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU); m4.compose(V(x, 0, z), q, V(s * (0.8 + rnd() * 0.4), s, s * (0.8 + rnd() * 0.4))); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.24 + rnd() * 0.07, 0.3, 0.38 + rnd() * 0.3)); }
  im.frustumCulled = false; LAND.add(im);
}
// Hügel am Horizont
{
  const N = 220, P = [], I = [], cs = []; const a = lin('#4d6349'), b = lin('#7d8a83');
  for (let i = 0; i <= N; i++) { const an = i / N * TAU, h = 120 + 230 * Math.abs(Math.sin(an * 5.3) * Math.cos(an * 2.1 + 1)) + 90 * Math.abs(Math.sin(an * 17)); for (const [r, y] of [[5200, -5], [6500, h * 0.55], [8200, h]]) { P.push(Math.cos(an) * r, y, Math.sin(an) * r); const k = lerp(0, 1, y / 400); cs.push(lerp(a.r, b.r, k), lerp(a.g, b.g, k), lerp(a.b, b.b, k)); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const u = i * 3 + j; I.push(u, u + 1, u + 3, u + 1, u + 4, u + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); g.setIndex(I); g.computeVertexNormals();
  const hm = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey }, vertexColors: true, vertexShader: 'varying vec3 vW; varying vec3 vC; varying vec3 vN2; void main(){ vC = color; vN2 = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: SKY_GLSL + NOISE_GLSL + FOG_GLSL + 'varying vec3 vW; varying vec3 vC; varying vec3 vN2; void main(){ vec3 c = vC * (0.6 + 0.6 * fb(vW.xz / 300.0)) * (0.45 + 0.8 * abs(dot(normalize(vN2), uSun))) * mix(1.0, 0.03, uNight); gl_FragColor = vec4(fogTo(c, vW, 0.00011), 1.0); }' });
  LAND.add(new T.Mesh(g, hm));
}
// Terminal, Tower, Hallen
const WINL = mStd('#5c7690', { roughness: 0.15, metalness: 0.5, emissive: '#f6c56a', emissiveIntensity: 0 });
{
  const wall = mStd('#cfd5dc', { roughness: 0.8 }), roof = mStd('#7d8894', { roughness: 0.6, metalness: 0.4 }), g = group(LAND, [-120, 0, -330]);
  mesh(new T.BoxGeometry(260, 13, 34), wall, g, [0, 6.5, 0]); mesh(new T.BoxGeometry(260.6, 5, 34.6), WINL, g, [0, 7.6, 0]); mesh(new T.BoxGeometry(266, 1.2, 40), roof, g, [0, 13.6, 0]);
  for (let x = -110; x <= 110; x += 44) mesh(new T.BoxGeometry(3.6, 3.4, 24), wall, g, [x, 5.6, 26]);
  mesh(new T.CylinderGeometry(3, 4, 42, 18), wall, g, [170, 21, -10]); mesh(new T.CylinderGeometry(7, 4.8, 5, 18), WINL, g, [170, 44.5, -10]); mesh(new T.CylinderGeometry(7.6, 7.6, 0.9, 18), roof, g, [170, 47.4, -10]);
  for (const x of [250, 330]) { const s = new T.Shape(); s.moveTo(-32, 0); s.lineTo(-32, 13); s.quadraticCurveTo(0, 23, 32, 13); s.lineTo(32, 0); const h = new T.ExtrudeGeometry(s, { depth: 46, bevelEnabled: false }); mesh(h, wall, g, [x, 0, -30]); mesh(new T.BoxGeometry(50, 11, 0.4), roof, g, [x, 5.5, 16.2]); }
}
// Pistenrandlichter (Punkte)
const glowT = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }).t;
{ const p = []; for (let x = -1500; x <= 1500; x += 60) for (const z of [-23.5, 23.5]) p.push(x, 0.35, z); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  const m = new T.Points(g, new T.PointsMaterial({ size: 1.1, map: glowT, color: new T.Color(2, 1.75, 1.2), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.frustumCulled = false; LAND.add(m); }
// Löschfahrzeuge: fahren auf der Piste heran
const TRUCKS = [0, 1].map(() => {
  const g = group(LAND), red = mStd('#c4161c', { roughness: 0.35, metalness: 0.1 }), dk = mStd('#1b1e22', { roughness: 0.7 }), yl = mStd('#e9d23a', { roughness: 0.5 }), gl = mStd('#22303d', { roughness: 0.1, metalness: 0.6 });
  mesh(new T.BoxGeometry(6.6, 2.1, 2.9), red, g, [-1.2, 2.25, 0]); mesh(new T.BoxGeometry(2.9, 2.5, 2.8), red, g, [3.5, 2.1, 0]); mesh(new T.BoxGeometry(2.4, 1.1, 2.86), gl, g, [3.9, 2.75, 0]); mesh(new T.BoxGeometry(9.7, 0.35, 2.94), yl, g, [0.2, 1.3, 0]);
  mesh(new T.BoxGeometry(9.6, 0.5, 2.3), dk, g, [0.1, 0.95, 0]); for (const x of [-3.4, -1.7, 3.1]) for (const z of [-1.2, 1.2]) mesh(new T.CylinderGeometry(0.72, 0.72, 0.55, 20), dk, g, [x, 0.72, z], [Math.PI / 2, 0, 0]);
  mesh(new T.CylinderGeometry(0.1, 0.14, 2.6, 10), dk, g, [3.6, 3.7, 0], [0, 0, -1.25]);
  const bl = [-1, 1].map(z => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: new T.Color(0.3, 0.7, 4), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.position.set(3.3, 3.6, z); s.scale.setScalar(2.6); g.add(s); return s; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return { g, bl };
});

/* ---------- Meer ---------- */
// Höhe = Dünung + zweite Dünung; gleich in JS und im Shader. SW: [kx, kz, ω, Phase, Amplitude]
const SW = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
function setSwell(from, H, sec, phase) {
  const L = NF.swellLen(H), k = TAU / L, a = norm(from + 180) * DEG; SW[0] = [Math.sin(a) * k, -Math.cos(a) * k, k * NF.swellC(L), phase || 0, H / 2];
  const L2 = 62, k2 = TAU / L2, b = norm(from + 270) * DEG; SW[1] = [Math.sin(b) * k2, -Math.cos(b) * k2, k2 * NF.swellC(L2), 1.1, sec ? 0.5 : 0];
}
function seaH(x, z, t) { let h = 0; for (const w of SW) { const p = w[0] * x + w[1] * z - w[2] * t + w[3]; h += w[4] * (Math.cos(p) + 0.14 * Math.cos(2 * p)); } return h; }
const seaU = { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uT: { value: 0 }, uW0: { value: new T.Vector4() }, uW1: { value: new T.Vector4() }, uA: { value: new T.Vector2() }, uWind: { value: new T.Vector3(1, 0, 12) }, uC: { value: new T.Vector2() }, uWake: { value: new T.Vector4(0, 0, 0, 0) }, uWakeP: { value: new T.Vector4(0, 0, 0, 0) } };
const seaM = new T.ShaderMaterial({ uniforms: seaU, extensions: { derivatives: true },
  vertexShader: `uniform float uT; uniform vec4 uW0; uniform vec4 uW1; uniform vec2 uA; uniform vec2 uC; varying vec3 vW; varying float vH;
float wv(vec4 w, float a, vec2 p){ float f = dot(w.xy, p) - w.z * uT + w.w; return a * (cos(f) + 0.14 * cos(2.0 * f)); }
void main(){ vec2 p = position.xz + uC; float r = length(position.xz), fd = 1.0 - smoothstep(2500.0, 6000.0, r); vH = wv(uW0, uA.x, p) + wv(uW1, uA.y, p); vW = vec3(p.x, vH * fd - r * r * 7.8e-8, p.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: SKY_GLSL + NOISE_GLSL + FOG_GLSL + `uniform float uT; uniform vec4 uW0; uniform vec4 uW1; uniform vec2 uA; uniform vec3 uWind; uniform vec4 uWake; uniform vec4 uWakeP; varying vec3 vW; varying float vH;
vec2 gr(vec4 w, float a, vec2 p){ float f = dot(w.xy, p) - w.z * uT + w.w; return -a * (sin(f) + 0.28 * sin(2.0 * f)) * w.xy; }
void main(){ vec2 p = vW.xz; float D = length(cameraPosition - vW), px = fwidth(p.x) + fwidth(p.y); vec2 wd = uWind.xy, wn = vec2(-wd.y, wd.x); float ws = uWind.z;
  vec2 g = gr(uW0, uA.x, p) + gr(uW1, uA.y, p);
  // Windsee: Rauschen in vier Grössen, zieht mit dem Wind
  float amp = 0.10 + 0.017 * min(ws, 45.0); vec2 m = vec2(dot(p, wd), dot(p, wn)); vec2 cg = vec2(0.0); float s = 1.0;
  for (int i = 0; i < 5; i++) { float L = 15.0 / pow(2.35, float(i)); float k = 1.0 - smoothstep(0.25 * L, 1.1 * L, px); if (k > 0.0) { vec2 q = vec2(m.x / L - uT * (0.55 + 0.45 * float(i)), m.y / (L * 1.9) + float(i) * 7.3); float e = 0.09, a0 = fb(q); cg += k * s * vec2(fb(q + vec2(e, 0.0)) - a0, (fb(q + vec2(0.0, e)) - a0) * 0.55) / e; } s *= 0.78; }
  g += (wd * cg.x + wn * cg.y) * amp * 0.62;
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)), E = normalize(cameraPosition - vW); float nv = max(dot(N, E), 0.02);
  vec3 R = reflect(-E, N); R.y = abs(R.y) + 0.015; float F = 0.02 + 0.98 * pow(1.0 - nv, 5.0); F *= 0.82;
  vec3 deep = mix(vec3(0.008, 0.045, 0.075), vec3(0.018, 0.10, 0.115), clamp(vH * 0.22 + 0.35 + 0.8 * dot(g, normalize(uSun.xz)), 0.0, 1.0)); deep = mix(deep, vec3(0.03, 0.055, 0.065), uGrey * 0.6) * mix(1.0, 0.05, uNight);
  vec3 c = mix(deep * 1.25, skyCol(normalize(R)), F);
  c += vec3(1.0, 0.86, 0.66) * pow(max(dot(R, uSun), 0.0), 420.0 / (1.0 + ws * 0.1)) * 0.6 * (1.0 - uNight) * (1.0 - 0.85 * uGrey);
  // Schaum: Schaumkronen ab etwa 8 kt, Streifen mit dem Wind ab 25 kt
  float cov = smoothstep(7.0, 45.0, ws), cr = fb(vec2(m.x / 9.0 - uT * 0.42, m.y / 17.0)) * 0.72 + 0.28 * fb(vec2(m.x / 2.6 - uT * 0.5, m.y / 4.0)); cr += 0.05 * vH / max(uA.x, 0.3);
  float fo = smoothstep(0.77 - 0.17 * cov, 0.84 - 0.13 * cov, cr) * smoothstep(5.0, 10.0, ws) * (0.45 + 0.55 * vn(p * 2.2));
  float st = smoothstep(0.60, 0.80, fb(vec2(m.x / 90.0 - uT * 0.05, m.y / 2.6))) * smoothstep(22.0, 36.0, ws) * 0.55 * (0.5 + 0.5 * vn(p * 1.1));
  // Kielwasser des Flugzeugs: uWake = Anfang (x, z) und Richtung, uWakeP = Länge, Breite, Stärke
  vec2 rl = p - uWake.xy; float al = dot(rl, uWake.zw), la = abs(dot(rl, vec2(-uWake.w, uWake.z))); float wk = uWakeP.z * smoothstep(-6.0, 6.0, al) * (1.0 - smoothstep(uWakeP.x - 4.0, uWakeP.x + 10.0, al)) * (1.0 - smoothstep(uWakeP.y * 0.4, uWakeP.y, la + 3.0 * fb(p / 3.0))) * smoothstep(0.30, 0.62, fb(p / 2.4 + uT * 0.12) + 0.12);
  float f = clamp(fo + st + wk, 0.0, 1.0); c = mix(c, vec3(0.78, 0.83, 0.86) * mix(1.0, 0.06, uNight) * (0.55 + 0.45 * max(dot(N, uSun), 0.0) + 0.1), f);
  gl_FragColor = vec4(fogTo(c, vW, 0.00008), 1.0); }` });
{
  const NR = TOUCH ? 170 : 240, NA = TOUCH ? 180 : 280, P = [0, 0, 0], I = []; let r = 0;
  for (let i = 1; i <= NR; i++) { r += Math.max(1.4, r * (TOUCH ? 0.041 : 0.029)); for (let j = 0; j < NA; j++) { const a = (j + (i % 2) * 0.5) / NA * TAU; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let j = 0; j < NA; j++) I.push(0, 1 + (j + 1) % NA, 1 + j);
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) { const a = 1 + i * NA + j, b = 1 + i * NA + (j + 1) % NA, c = a + NA, d = b + NA; I.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = new T.Mesh(g, seaM); m.frustumCulled = false; m.renderOrder = -5; SEA.add(m);
}
function placeSea(t, cx, cz) {
  seaU.uT.value = t; seaU.uC.value.set(cx, cz); SW.forEach((w, i) => { seaU['uW' + i].value.set(w[0], w[1], w[2], w[3]); }); seaU.uA.value.set(SW[0][4], SW[1][4]);
}
