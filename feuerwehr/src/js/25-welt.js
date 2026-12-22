// Welt: Piste mit Rollweg, Feuerwache, Vorfeld, Übungsplatz, Wiesen, Bäume, Gebäude, Hügel, dazu Löschfahrzeuge, Strahlen und Schaumdecke.
/* ---------- Boden ---------- */
const LAND = group(scene);
const PAD = { x: 600, z: -268 }, PITC = { x: 985, z: -262 };   // Vorfeld (Kategorie) und Übungsplatz
const FOG_GLSL = 'vec3 fogTo(vec3 c, vec3 w, float k){ vec3 d = w - cameraPosition; float l = length(d); d /= l; return mix(c, skyCol(normalize(vec3(d.x, 0.02, d.z))), 1.0 - exp(-l * k)); }';
const groundM = new T.ShaderMaterial({ uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uFire: { value: V(0, 0, 0) }, uFireQ: { value: 0 }, uSnow: { value: 0 }, uSpill: { value: new T.Vector4(0, 0, 0, 8) } },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: SKY_GLSL + NOISE_GLSL + FOG_GLSL + `uniform vec3 uFire; uniform float uFireQ; uniform float uSnow; uniform vec4 uSpill; varying vec3 vW;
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
  float cn = 0.0, cm = 0.0; cn += band(p.x, -1461.5, -1438.5); cm += band(p.x, -1450.12, -1449.88); cn += band(p.x, -761.5, -738.5); cm += band(p.x, -750.12, -749.88); cn += band(p.x, -61.5, -38.5); cm += band(p.x, -50.12, -49.88); cn += band(p.x, 638.5, 661.5); cm += band(p.x, 649.88, 650.12); cn += band(p.x, 1438.5, 1461.5); cm += band(p.x, 1449.88, 1450.12); cn += band(p.x, -1111.5, -1088.5); cm += band(p.x, -1100.12, -1099.88); cn += band(p.x, -411.5, -388.5); cm += band(p.x, -400.12, -399.88); cn += band(p.x, 1038.5, 1061.5); cm += band(p.x, 1049.88, 1050.12); cn = min(cn, 1.0) * band(p.y, -170.0, -22.0);
  // Vorfeld der Feuerwache, grosses Vorfeld, Übungsplatz
  float ys = max(band(p.x, 312.0, 348.0), band(p.x, 1232.0, 1268.0)) * band(p.y, -262.0, -190.0), pad = band(p.x, 440.0, 800.0) * band(p.y, -345.0, -190.0), pit = 1.0 - smoothstep(27.0, 27.0 + px, length(p - vec2(985.0, -262.0))), prd = band(p.x, 981.0, 989.0) * band(p.y, -238.0, -190.0);
  float tx = 0.82 + 0.22 * fb(p / 9.0) + 0.22 * (vn(p * 9.0) - 0.5) * fine; vec3 asph = vec3(0.075, 0.077, 0.082) * tx, conc = vec3(0.135, 0.135, 0.13) * tx;
  c = mix(c, conc, sh); c = mix(c, asph * 1.12, max(max(tw, cn), prd)); c = mix(c, conc * 1.05, max(max(ys, pad), pit)); c = mix(c, asph, rw);
  float slab = max(band(fract(p.x / 7.5), 0.0, 0.012), band(fract(p.y / 7.5), 0.0, 0.012)) * fine; c *= 1.0 - 0.18 * slab * max(max(rw, pad), max(ys, pit));
  float rub = rw * (exp(-pow((abs(p.y) - 4.0) / 2.2, 2.0))) * 0.35 * (0.5 + 0.5 * fb(vec2(p.x / 60.0, p.y * 1.5))); c *= 1.0 - rub;
  float wh = band(abs(p.y), 21.4, 22.3) * ax + band(p.y, -0.45, 0.45) * step(fract(p.x / 50.0), 0.6) * ax; c = mix(c, vec3(0.62) * (0.8 + 0.25 * vn(p * 3.0)), clamp(wh, 0.0, 1.0));
  float ye = band(p.y, -180.12, -179.88) * ax + cm * band(p.y, -180.0, -22.0); c = mix(c, vec3(0.62, 0.42, 0.03), clamp(ye, 0.0, 1.0));
  // Schnee auf den Feldern und dünn auf dem Belag, ausgelaufener Treibstoff
  float sn = uSnow * mix(0.96, 0.30 + 0.45 * smoothstep(0.42, 0.62, fb(p * vec2(0.05, 0.22))), clamp(max(max(rw, tw), max(cn, max(sh, max(ys, max(pad, pit))))), 0.0, 1.0)); c = mix(c, vec3(0.66, 0.70, 0.76) * (0.9 + 0.12 * fb(p / 14.0)), sn);
  float sp = smoothstep(uSpill.w, uSpill.w - 1.2, length((p - uSpill.xy) * vec2(1.0, 1.15)) + 3.2 * (fb(p * 0.45) - 0.5)) * uSpill.z; c = mix(c, vec3(0.018, 0.018, 0.022), sp * 0.85);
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

/* ---------- Feuerwache: drei offene Tore zum Rollweg ---------- */
const glowTex = glowT, BRICK = mStd('#a8433a', { roughness: 0.85 });
const FST = {};
for (const k in NF.STATIONS) {
  const g = group(LAND, [NF.STATIONS[k].x, 0, -252]), wall = mStd('#d9dcdf', { roughness: 0.85 }), dk = mStd('#33383e', { roughness: 0.8 }), rf = mStd('#59616a', { roughness: 0.6, metalness: 0.3 }), inn = mStd('#8d949c', { roughness: 0.9, side: T.DoubleSide });
  mesh(new T.BoxGeometry(25, 7.4, 0.4), inn, g, [0, 3.7, -9.6]); mesh(new T.BoxGeometry(25, 0.1, 20), dk, g, [0, 0.05, 0]); mesh(new T.BoxGeometry(26, 0.5, 21), rf, g, [0, 7.6, 0]);
  for (const x of [-12.3, 12.3]) mesh(new T.BoxGeometry(0.5, 7.4, 20), wall, g, [x, 3.7, 0]);
  for (const x of [-10.6, -3.5, 3.5, 10.6]) mesh(new T.BoxGeometry(Math.abs(x) > 9 ? 3.0 : 1.2, 7.4, 0.5), BRICK, g, [x, 3.7, 10]); mesh(new T.BoxGeometry(25, 2, 0.6), BRICK, g, [0, 6.4, 10.02]);
  for (const x of [-7, 0, 7]) mesh(new T.BoxGeometry(5.6, 0.35, 0.3), mStd('#c4161c'), g, [x, 5.35, 10.1]);
  mesh(new T.BoxGeometry(14, 5, 14), wall, g, [-20, 2.5, 1]); mesh(new T.BoxGeometry(14.1, 1.3, 14.1), WINL, g, [-20, 2.7, 1]); mesh(new T.BoxGeometry(15, 0.4, 15), rf, g, [-20, 5.2, 1]);
  mesh(new T.BoxGeometry(5, 14, 5), BRICK, g, [15.6, 7, -5]); mesh(new T.BoxGeometry(5.1, 2.2, 5.1), WINL, g, [15.6, 12, -5]); mesh(new T.BoxGeometry(6, 0.4, 6), rf, g, [15.6, 14.2, -5]);
  const sg = canvasTex(1024, 96, (c, w, h) => { c.fillStyle = '#fff'; c.font = '800 74px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AIRPORT FIRE SERVICE', w / 2, h / 2 + 4); }).t;
  mesh(new T.PlaneGeometry(15, 1.4), new T.MeshBasicMaterial({ map: sg, transparent: true, color: new T.Color(0.75, 0.75, 0.75) }), g, [0, 6.5, 10.35]);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); FST[k] = g;
}

/* ---------- Löschfahrzeug nach dem Vorbild des Rosenbauer Panther 6x6: 11,9 × 3,0 × 3,65 m, Nase nach +x ---------- */
const TM = { red: mStd('#c01218', { roughness: 0.28, metalness: 0.15 }), dk: mStd('#15181c', { roughness: 0.75 }), lime: mStd('#c9e021', { roughness: 0.45, emissive: '#5c6800', emissiveIntensity: 0.25 }), gl: mStd('#101a24', { roughness: 0.06, metalness: 0.7 }), al: mStd('#aab2ba', { roughness: 0.38, metalness: 0.75 }), wh: mStd('#eef1f4', { roughness: 0.5 }), hub: mStd('#c3c8cd', { roughness: 0.35, metalness: 0.7 }), lamp: mStd('#ffffff', { roughness: 0.1, emissive: '#fff4d8', emissiveIntensity: 1.2 }), beac: mStd('#2a5cff', { roughness: 0.2, emissive: '#2a5cff', emissiveIntensity: 0.6 }) };
function mkTruck() {
  const g = group(LAND), wheels = [], bx = (l, h, w, m, x, y, z) => mesh(new T.BoxGeometry(l, h, w), m, g, [x, y, z || 0]);
  const prof = (pts, w, m, bev) => { const s = new T.Shape(); pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1])); s.closePath(); const q = new T.ExtrudeGeometry(s, { depth: w - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 }); q.translate(0, 0, -w / 2 + bev); return mesh(q, m, g); };
  // Aufbau mit schrägem Heck und Radausschnitten, Kabine mit grosser schräger Scheibe
  prof([[-5.6, 1.45], [2.55, 1.45], [2.55, 3.35], [-5.0, 3.35], [-5.6, 2.9]], 2.96, TM.red, 0.08);
  prof([[2.6, 0.95], [5.55, 0.95], [5.75, 1.35], [5.68, 1.75], [5.05, 3.3], [2.6, 3.42]], 2.9, TM.red, 0.09);
  prof([[2.95, 1.95], [5.70, 1.95], [5.18, 3.18], [2.95, 3.22]], 2.94, TM.gl, 0.03);                                     // Seitenscheiben
  prof([[5.0, 1.86], [5.80, 1.80], [5.22, 3.2], [4.6, 3.24]], 2.62, TM.gl, 0.03);                                        // Frontscheibe
  for (const z of [-1.475, 1.475]) { bx(0.16, 1.35, 0.03, TM.red, 3.95, 2.6, z); bx(0.12, 1.35, 0.03, TM.red, 2.95, 2.6, z); }
  bx(10.6, 0.5, 2.3, TM.dk, -0.1, 1.05); bx(8.1, 0.2, 3.0, TM.lime, -1.5, 1.62); bx(2.9, 0.16, 2.98, TM.lime, 4.1, 1.5);
  for (const z of [-1, 1]) for (let i = 0; i < 4; i++) { const x = -4.55 + i * 1.72; if (i === 0) continue; bx(1.5, 1.2, 0.03, TM.al, x, 2.5, z * 1.49); for (let k = 0; k < 6; k++) bx(1.5, 0.015, 0.036, TM.dk, x, 2.0 + k * 0.2, z * 1.49); }
  for (const z of [-1, 1]) { bx(1.2, 0.5, 0.35, TM.dk, 1.2, 1.0, z * 1.2); bx(0.14, 0.6, 0.32, TM.dk, 5.5, 2.7, z * 1.78); bx(0.3, 0.05, 0.4, TM.dk, 5.4, 3.0, z * 1.6); bx(0.08, 0.22, 0.42, TM.lamp, 5.78, 1.42, z * 1.0); }
  bx(0.3, 0.42, 2.8, TM.dk, 5.72, 0.98); bx(7.0, 0.1, 2.5, TM.al, -1.4, 3.43); for (const z of [-1.3, 1.3]) bx(7, 0.05, 0.05, TM.al, -1.4, 3.75, z);
  for (const x of [-3.75, -2.1, 3.55]) for (const z of [-1.18, 1.18]) { const w = group(g, [x, 0.72, z]); mesh(new T.CylinderGeometry(0.72, 0.72, 0.5, 28), TM.dk, w, null, [Math.PI / 2, 0, 0]); mesh(new T.CylinderGeometry(0.38, 0.42, 0.52, 18), TM.hub, w, null, [Math.PI / 2, 0, 0]); for (let k = 0; k < 6; k++) mesh(new T.BoxGeometry(0.1, 0.1, 0.55), TM.dk, w, [Math.cos(k * TAU / 6) * 0.26, Math.sin(k * TAU / 6) * 0.26, 0]); wheels.push(w); mesh(new T.TorusGeometry(0.86, 0.07, 6, 18, Math.PI), TM.dk, g, [x, 0.72, z * 1.18]); }
  // Heck: Warnstreifen, Leuchten, Tür
  for (let i = -5; i <= 5; i++) { const b = bx(0.03, 1.25, 0.14, i % 2 ? TM.lime : TM.red, -5.70, 2.15, i * 0.25); b.rotation.x = i < 0 ? 0.6 : i > 0 ? -0.6 : 0; } bx(0.05, 0.9, 1.1, TM.al, -5.72, 2.2); for (const z of [-1.3, 1.3]) bx(0.06, 0.4, 0.16, TM.beac, -5.70, 1.65, z);
  // Dachwerfer und Frontwerfer
  const tur = group(g, [3.6, 3.5, 0]); mesh(new T.CylinderGeometry(0.28, 0.34, 0.25, 18), TM.dk, tur, [0, 0.1, 0]); const pit = group(tur, [0, 0.4, 0]); mesh(new T.CylinderGeometry(0.09, 0.15, 1.9, 14), TM.al, pit, [0.85, 0, 0], [0, 0, -Math.PI / 2]); mesh(new T.CylinderGeometry(0.17, 0.13, 0.35, 14), TM.red, pit, [1.8, 0, 0], [0, 0, -Math.PI / 2]); mesh(new T.BoxGeometry(0.5, 0.35, 0.4), TM.dk, pit);
  mesh(new T.CylinderGeometry(0.07, 0.1, 0.7, 12), TM.al, g, [6.1, 1.2, 0], [0, 0, -Math.PI / 2]);
  const bl = []; for (const z of [-1, 1]) { mesh(new T.CylinderGeometry(0.13, 0.15, 0.22, 14), TM.beac, g, [2.75, 3.62, z * 1.15]); for (const x of [2.75, -5.2]) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: new T.Color(0.35, 0.8, 5), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.position.set(x, 3.68, z * 1.15); s.scale.setScalar(1.25); g.add(s); bl.push(s); } }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const tip = V(0, 0, 0); return { g, bl, wheels, tur, pit, noz() { g.updateMatrixWorld(true); return tip.set(1.95, 0, 0).applyMatrix4(pit.matrixWorld); }, aim(yaw, el) { tur.rotation.y = yaw - g.rotation.y; pit.rotation.z = el; } };
}
const TRUCKS = [0, 1, 2].map(mkTruck);
function blink(k, t, i, on) { k.bl.forEach((b, j) => { b.visible = on && Math.sin(t * 11 + j * Math.PI + i * 1.3) > 0; }); }

/* ---------- Strahlen: Teilchen auf der Wurfbahn, nur aus der Zeit gerechnet (läuft vor und zurück) ---------- */
function mkJet(n, col, size) {
  const g = new T.BufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[4 * i] = i / n; a[4 * i + 1] = rnd() * 2 - 1; a[4 * i + 2] = rnd() * 2 - 1; a[4 * i + 3] = rnd() * 2 - 1; }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new T.BufferAttribute(a, 4));
  const u = { map: { value: glowT }, uO: { value: V(0, 0, 0) }, uV: { value: V(0, 0, 0) }, uT: U.uT, uW: { value: new T.Vector2(0, 0) }, uLife: { value: 1 }, uSpr: { value: 1 }, uSz: { value: size }, uG: { value: 9.81 }, uH: JETH, uNight: U.uNight, uC: { value: new T.Color(...col) } };
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `attribute vec4 a; uniform vec3 uO; uniform vec3 uV; uniform float uT; uniform vec2 uW; uniform float uLife; uniform float uSpr; uniform float uSz; uniform float uG; uniform float uH; varying float vA;
void main(){ float ph = a.x + uT / uLife, k = fract(ph), ta = k * uLife, b = uT - ta; vec3 p = uO + uV * ta - vec3(0.0, 0.5 * uG * ta * ta, 0.0) + a.yzw * uSpr * k * (0.35 + 0.65 * k); p.y = max(p.y, 0.05); vA = step(uW.x, b) * step(b, uW.y) * (0.95 - 0.45 * k); vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = vA > 0.0 ? clamp(uSz * (0.45 + 1.9 * k * k) * uH / -q.z, 1.0, 180.0) : 0.0; if (vA <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: 'uniform sampler2D map; uniform float uNight; uniform vec3 uC; varying float vA; void main(){ float t = texture2D(map, gl_PointCoord).r; gl_FragColor = vec4(uC * mix(1.0, 0.16, uNight), t * vA * 0.55); }' });
  const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 6; p.visible = false; scene.add(p);
  // Strahl von o nach ziel in der Flugzeit life; Wasser fliesst zwischen den Zeiten t0 und t1
  return { p, u, set(o, z, life, t0, t1, spr, grav) { const G = grav === undefined ? 9.81 : grav; u.uO.value.copy(o); u.uV.value.set((z.x - o.x) / life, (z.y - o.y + 0.5 * G * life * life) / life, (z.z - o.z) / life); u.uG.value = G; u.uLife.value = life; u.uW.value.set(t0, t1); u.uSpr.value = spr; p.visible = U.uT.value > t0 && U.uT.value < t1 + life; return u.uV.value; } };
}
const JETH = { value: 800 };
const JETS = [mkJet(TOUCH ? 700 : 1500, [0.86, 0.89, 0.92], 0.34), mkJet(TOUCH ? 700 : 1500, [0.86, 0.89, 0.92], 0.34)];

/* ---------- Schaumdecke: unebene, weiche Schicht, die mit der Zeit wächst ---------- */
function mkFoam(geo, box) {
  const u = { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uK: { value: 0 }, uR: { value: 10 }, uH: { value: 0.35 }, uHead: { value: new T.Vector2(1, 0) }, uFl: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: NOISE_GLSL + `uniform float uK; uniform float uR; uniform float uH; uniform vec2 uHead; varying vec3 vW; varying float vH;
float cov(vec2 p){ float n = fb(p * 0.55 + 3.0) - 0.5; ${box ? 'float e = (uR - p.x) / (2.0 * uR); return smoothstep(0.0, 0.10, uK * 1.16 - e + n * 0.16);' : 'float d = length(p) / uR, dir = dot(p, uHead) / uR; return smoothstep(0.0, 0.16, uK * 1.5 - (d * 0.55 - dir * 0.45 + 0.42) + n * 0.30) * smoothstep(1.0, 0.86, d + n * 0.35);'} }
void main(){ vec3 p = position; vec2 q = p.xz; float c = cov(q), h = uH * c * (0.55 + 0.6 * fb(q * 1.7) + 0.35 * vn(q * 6.0)); vH = c; p.y = ${box ? 'p.y > 0.0 ? h : 0.0' : 'h'}; vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: SKY_GLSL + NOISE_GLSL + FOG_GLSL + `uniform float uFl; varying vec3 vW; varying float vH; void main(){ if (vH < 0.04) discard; vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(n, cameraPosition - vW) < 0.0) n = -n; float px = fwidth(vW.x) + fwidth(vW.z), b = mix(0.5, vn(vW.xz * 9.0 + vW.y * 9.0), 1.0 - smoothstep(0.02, 0.3, px)); vec3 c = vec3(0.70, 0.73, 0.76) * (0.42 + 0.72 * max(dot(n, uSun), 0.0) + 0.12 * n.y) * (0.86 + 0.24 * b) * mix(1.0, 0.09, uNight); c += vec3(0.9, 0.36, 0.10) * uFl; gl_FragColor = vec4(fogTo(c, vW, 0.00006), 1.0); }` });
  const o = new T.Mesh(geo, m); o.frustumCulled = false; o.visible = false; LAND.add(o); return { o, u };
}
const disc = (r, nr, na) => { const P = [0, 0, 0], I = []; for (let i = 1; i <= nr; i++) for (let j = 0; j < na; j++) { const a = j / na * TAU; P.push(Math.cos(a) * r * i / nr, 0, Math.sin(a) * r * i / nr); } for (let j = 0; j < na; j++) I.push(0, 1 + (j + 1) % na, 1 + j); for (let i = 0; i < nr - 1; i++) for (let j = 0; j < na; j++) { const a = 1 + i * na + j, b = 1 + i * na + (j + 1) % na; I.push(a, b, a + na, b, b + na, a + na); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
const FOAM = mkFoam(disc(16, 44, 110), false); FOAM.u.uR.value = 16;
