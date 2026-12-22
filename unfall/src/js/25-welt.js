// Welt um das Flugzeug: nasse Piste 09/27 (2500 m) mit Rollweg, Wiesen, Bäumen, Gebäuden und Hügeln. Aus notfall/src/js/25-welt.js,
// neu: Schwellen- und Zielpunktmarken, Nässe, Brems- und Fahrspuren (uRut), Anflugbefeuerung, weiteres Umland für den Anflug.
/* ---------- Boden ---------- */
const LAND = group(scene);
const FOG_GLSL = 'vec3 fogTo(vec3 c, vec3 w, float k){ vec3 d = w - cameraPosition; float l = length(d); d /= l; return mix(c, skyCol(normalize(vec3(d.x, 0.02, d.z))), 1.0 - exp(-l * k)); }';
const groundM = new T.ShaderMaterial({ uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uFire: { value: V(0, 0, 0) }, uFireQ: { value: 0 }, uWet: { value: 0 }, uRut: { value: new T.Vector4(0, 0, 0, 0) } },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: SKY_GLSL + NOISE_GLSL + FOG_GLSL + `uniform vec3 uFire; uniform float uFireQ; uniform float uWet; uniform vec4 uRut; varying vec3 vW;
float band(float v, float a, float b){ float w = fwidth(v) + 1e-4; return smoothstep(a - w, a + w, v) - smoothstep(b - w, b + w, v); }
void main(){ vec2 p = vW.xz; float px = fwidth(p.x) + fwidth(p.y), fine = 1.0 - smoothstep(0.05, 0.5, px), mid = 1.0 - smoothstep(1.0, 9.0, px);
  // Felder weiter weg, gemähtes Gras am Platz
  vec2 q = mat2(0.94, -0.34, 0.34, 0.94) * p / vec2(330.0, 210.0); vec2 ce = floor(q + vec2(h21(vec2(floor(q.y), 2.0)), 0.0)); float k = h21(ce);
  vec3 fld = k < 0.4 ? vec3(0.085, 0.145, 0.035) : k < 0.6 ? vec3(0.13, 0.17, 0.05) : k < 0.78 ? vec3(0.30, 0.24, 0.09) : vec3(0.15, 0.105, 0.06);
  float apt = (1.0 - smoothstep(330.0, 380.0, abs(p.y + 60.0))) * (1.0 - smoothstep(1650.0, 1750.0, abs(p.x)));
  vec3 g = vec3(0.095, 0.155, 0.040) * (0.9 + 0.14 * step(0.5, fract(p.y / 26.0)) * mid);
  vec3 c = mix(fld, g, apt) * (0.70 + 0.5 * fb(p / 38.0)) * (0.82 + 0.36 * mix(0.5, vn(p * 1.3), mid)) * (0.80 + 0.4 * mix(0.5, vn(p * 7.0), fine));
  // Belag: Piste 45 m, Schultern, Rollweg, Verbinder
  float ax = 1.0 - smoothstep(1249.5, 1250.0, abs(p.x)), rw = band(p.y, -22.5, 22.5) * ax, sh = band(p.y, -30.0, 30.0) * ax, tw = band(p.y, -191.5, -168.5) * ax; float e = 1250.0 - abs(p.x);
  float cn = (band(p.x, 188.5, 211.5) + band(p.x, -411.5, -388.5) + band(p.x, 1226.0, 1249.0) + band(p.x, -1249.0, -1226.0)) * band(p.y, -170.0, -22.0);
  float tx = 0.82 + 0.22 * fb(p / 9.0) + 0.22 * (vn(p * 9.0) - 0.5) * fine; vec3 asph = vec3(0.075, 0.077, 0.082) * tx, conc = vec3(0.135, 0.135, 0.13) * tx;
  float ap = band(p.y, -318.0, -191.0) * band(p.x, -330.0, 230.0); c = mix(c, conc * 1.25, ap); c = mix(c, conc, sh); c = mix(c, asph * 1.12, max(tw, cn)); c = mix(c, asph, rw);
  float slab = max(band(fract(p.x / 7.5), 0.0, 0.012), band(fract(p.y / 7.5), 0.0, 0.012)) * fine; c *= 1.0 - 0.18 * slab * max(rw, ap);
  float rub = rw * (exp(-pow((abs(p.y) - 4.0) / 2.2, 2.0))) * 0.35 * (0.5 + 0.5 * fb(vec2(p.x / 60.0, p.y * 1.5))); c *= 1.0 - rub;
  float wh = band(abs(p.y), 21.4, 22.3) * ax + band(p.y, -0.45, 0.45) * step(fract(p.x / 50.0), 0.6) * ax * step(95.0, e);
  float az = abs(p.y); wh += band(e, 6.0, 36.0) * band(az, 1.8, 21.0) * step(fract((az - 1.8) / 3.2), 0.56) + band(e, 400.0, 450.0) * band(az, 6.5, 13.5) + (band(e, 150.0, 172.5) * step(fract((az - 6.5) / 3.3), 0.55) * band(az, 6.5, 16.0) + band(e, 550.0, 572.5) * step(fract((az - 6.5) / 3.3), 0.55) * band(az, 6.5, 12.6)); c = mix(c, vec3(0.62) * (0.8 + 0.25 * vn(p * 3.0)), clamp(wh, 0.0, 1.0));
  float ye = band(p.y, -180.12, -179.88) * ax + (band(p.x, 199.88, 200.12) + band(p.x, -400.12, -399.88)) * band(p.y, -180.0, -22.0); c = mix(c, vec3(0.62, 0.42, 0.03), clamp(ye, 0.0, 1.0));
  // Spuren des Unfallflugs: Bremsspuren auf der Piste, tiefe Furchen im Gras (uRut: von x, bis x, Bugrad schleift ab x, Stärke)
  float in1 = smoothstep(uRut.x, uRut.x + 25.0, p.x) * (1.0 - smoothstep(uRut.y - 1.0, uRut.y, p.x)) * uRut.w, soft1 = step(1250.0, p.x);
  float mw = mix(0.36, 0.62, soft1) + 0.12 * (vn(p * 1.4) - 0.5) * soft1, tr = max(band(abs(az - 3.8), 0.46 - mw, 0.46 + mw), soft1 * band(az, -1.0, mix(0.3, 1.35, step(uRut.z, p.x)) + 0.25 * vn(p * 0.9)));
  c = mix(c, mix(vec3(0.020, 0.020, 0.022), vec3(0.085, 0.055, 0.032) * (0.6 + 0.8 * vn(p * 4.0)), soft1), tr * in1 * mix(0.62, 0.95, soft1));
  float pav = max(max(rw, sh), max(max(tw, cn), ap)); c *= 1.0 - 0.38 * uWet * pav - 0.12 * uWet;
  float lit = mix(1.45 * uSun.y + 0.42, 0.075, uNight); c *= lit; vec3 fd = vW - uFire; c += c * vec3(9.0, 3.0, 0.7) * uFireQ * 3.0 / (6.0 + dot(fd, fd) * 0.35);
  { vec3 E = normalize(cameraPosition - vW), R = reflect(-E, normalize(vec3((vn(p * 2.0) - 0.5) * 0.05, 1.0, (vn(p * 2.0 + 9.0) - 0.5) * 0.05))); float pud = smoothstep(0.38, 0.72, fb(p / 14.0)), F = 0.03 + 0.97 * pow(1.0 - max(E.y, 0.0), 5.0); c = mix(c, skyCol(normalize(vec3(R.x, abs(R.y) + 0.02, R.z))), uWet * pav * F * (0.35 + 0.6 * pud)); }
  gl_FragColor = vec4(fogTo(c, vW, 0.00006), 1.0); }`, extensions: { derivatives: true } });
{ const m = mesh(new T.PlaneGeometry(40000, 40000), groundM, LAND, [0, 0, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = -5; }
const shadeP = mesh(new T.PlaneGeometry(260, 260), new T.ShadowMaterial({ opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), LAND, [0, 0.012, 0], [-Math.PI / 2, 0, 0]); shadeP.receiveShadow = true;
// Bäume: Stamm mit unregelmässiger Krone, als Waldränder hinter dem Rollweg und jenseits der Piste
{
  const crown = (() => { const L = []; for (const [y, r, h] of [[1.6, 1.9, 2.6], [2.9, 1.55, 2.4], [4.2, 1.1, 2.2], [5.4, 0.6, 1.7]]) { const g = new T.ConeGeometry(r, h, 9, 1); g.translate(0, y + h / 2 - 0.6, 0); L.push(g); } return merge(L); })();
  const N = TOUCH ? 2100 : 4600, tm = mStd('#3f5a2c', { roughness: 0.95 }), im = new T.InstancedMesh(crown, tm, N), m4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
  for (let i = 0; i < N; i++) { const far = i > N * 0.72; const sd = rnd() < 0.6 ? 1 : -1, b = Math.floor(rnd() * 22), x = far ? -2300 - b * 260 + (rnd() + rnd() - 1) * 110 : -1900 + b * 175 + (rnd() + rnd() - 1) * 120, z = far ? sd * (170 + 330 * Math.abs(Math.sin(b * 3.7 + sd))) + (rnd() + rnd() - 1) * 70 : sd * (sd > 0 ? 330 : 460) + sd * (rnd() * rnd()) * 260 + Math.sin(b * 2.1) * 40, s = 1.7 + rnd() * 1.7;
    q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU); m4.compose(V(x, 0, z), q, V(s * (0.8 + rnd() * 0.4), s, s * (0.8 + rnd() * 0.4))); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.24 + rnd() * 0.07, 0.3, 0.38 + rnd() * 0.3)); }
  im.frustumCulled = false; LAND.add(im);
}
// Hügel am Horizont
{
  const N = 220, P = [], I = [], cs = []; const a = lin('#4d6349'), b = lin('#7d8a83');
  for (let i = 0; i <= N; i++) { const an = i / N * TAU, h = 120 + 230 * Math.abs(Math.sin(an * 5.3) * Math.cos(an * 2.1 + 1)) + 90 * Math.abs(Math.sin(an * 17)); for (const [r, y] of [[10500, -5], [12500, h * 0.8], [15000, h * 1.7]]) { P.push(Math.cos(an) * r, y, Math.sin(an) * r); const k = lerp(0, 1, y / 400); cs.push(lerp(a.r, b.r, k), lerp(a.g, b.g, k), lerp(a.b, b.b, k)); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const u = i * 3 + j; I.push(u, u + 1, u + 3, u + 1, u + 4, u + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); g.setIndex(I); g.computeVertexNormals();
  const hm = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey }, vertexColors: true, vertexShader: 'varying vec3 vW; varying vec3 vC; varying vec3 vN2; void main(){ vC = color; vN2 = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: SKY_GLSL + NOISE_GLSL + FOG_GLSL + 'varying vec3 vW; varying vec3 vC; varying vec3 vN2; void main(){ vec3 c = vC * (0.6 + 0.6 * fb(vW.xz / 300.0)) * (0.45 + 0.8 * abs(dot(normalize(vN2), uSun))) * mix(1.0, 0.03, uNight); gl_FragColor = vec4(fogTo(c, vW, 0.00007), 1.0); }' });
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
{ const p = []; for (let x = -1250; x <= 1250; x += 60) for (const z of [-23.5, 23.5]) p.push(x, 0.35, z); for (let x = -1280; x >= -2150; x -= 30) for (const z of [-2, 0, 2]) p.push(x, 0.6, z); for (const x of [-1400, -1550, -1700, -1850, -2000]) for (let z = -16; z <= 16; z += 4) p.push(x, 0.6, z); for (let i = -4; i <= 4; i++) p.push(-1250, 0.4, i * 5); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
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
// Pistenzahl 09 und 27
for (const [t, x, a] of [['09', -1190, -Math.PI / 2], ['27', 1190, Math.PI / 2]]) { const k = canvasTex(256, 256, g => { g.fillStyle = '#fff'; g.font = '700 230px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 140); });
  const m = mesh(new T.PlaneGeometry(20, 24), new T.MeshBasicMaterial({ map: k.t, transparent: true, depthWrite: false, color: new T.Color(0.42, 0.43, 0.45), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }), LAND, [x, 0.02, 0], [-Math.PI / 2, 0, a]); m.renderOrder = -4; }
