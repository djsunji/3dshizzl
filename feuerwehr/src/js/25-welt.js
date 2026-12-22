// Welt: Piste mit Rollweg, Feuerwache, Vorfeld, Übungsplatz, Wiesen, Bäume, Gebäude, Hügel, dazu Löschfahrzeuge, Strahlen und Schaumdecke.
const NDIM = [];                     // Werkstoffe, die nachts dunkler sein müssen: [Werkstoff, Faktor]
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
  vec3 g = mix(vec3(0.085, 0.140, 0.036), vec3(0.135, 0.165, 0.060), smoothstep(0.35, 0.75, fb(p / 21.0 + 4.0))) * (0.92 + 0.11 * smoothstep(0.46, 0.54, abs(fract(p.y / 26.0) - 0.5) * 2.0) * mid);
  vec3 c = mix(fld, g, apt) * (0.70 + 0.5 * fb(p / 38.0)) * (0.82 + 0.36 * mix(0.5, vn(p * 1.3), mid)) * (0.80 + 0.4 * mix(0.5, vn(p * 7.0), fine));
  // Belag: Piste 45 m, Schultern, Rollweg, Verbinder
  float ax = 1.0 - smoothstep(1499.0, 1500.0, abs(p.x)), rw = band(p.y, -22.5, 22.5) * ax, sh = band(p.y, -30.0, 30.0) * ax, tw = band(p.y, -191.5, -168.5) * ax;
  float cn = 0.0, cm = 0.0; cn += band(p.x, -1461.5, -1438.5); cm += band(p.x, -1450.12, -1449.88); cn += band(p.x, -761.5, -738.5); cm += band(p.x, -750.12, -749.88); cn += band(p.x, -61.5, -38.5); cm += band(p.x, -50.12, -49.88); cn += band(p.x, 638.5, 661.5); cm += band(p.x, 649.88, 650.12); cn += band(p.x, 1438.5, 1461.5); cm += band(p.x, 1449.88, 1450.12); cn += band(p.x, -1111.5, -1088.5); cm += band(p.x, -1100.12, -1099.88); cn += band(p.x, -411.5, -388.5); cm += band(p.x, -400.12, -399.88); cn += band(p.x, 1038.5, 1061.5); cm += band(p.x, 1049.88, 1050.12); cn = min(cn, 1.0) * band(p.y, -170.0, -22.0);
  // Vorfeld der Feuerwache, grosses Vorfeld, Übungsplatz
  float ys = max(band(p.x, 312.0, 348.0), band(p.x, 1232.0, 1268.0)) * band(p.y, -262.0, -190.0), pad = band(p.x, 440.0, 800.0) * band(p.y, -345.0, -190.0), pit = 1.0 - smoothstep(27.0, 27.0 + px, length(p - vec2(985.0, -262.0))), prd = band(p.x, 981.0, 989.0) * band(p.y, -238.0, -190.0);
  float tx = 0.82 + 0.22 * fb(p / 9.0) + 0.22 * (vn(p * 9.0) - 0.5) * fine; vec3 asph = vec3(0.075, 0.077, 0.082) * tx, conc = vec3(0.135, 0.135, 0.13) * tx;
  c = mix(c, conc, sh); c = mix(c, asph * 1.12, max(max(tw, cn), prd)); c = mix(c, conc * 1.05, max(max(ys, pad), pit)); c = mix(c, asph, rw);
  float slab = max(band(fract(p.x / 7.5), 0.0, 0.012), band(fract(p.y / 7.5), 0.0, 0.012)) * fine; c *= 1.0 - 0.18 * slab * max(max(rw, pad), max(ys, pit));
  { float pv = clamp(max(max(ys, pad), pit), 0.0, 1.0); c *= 1.0 + pv * (0.11 * (h21(floor(p / 7.5) + 3.0) - 0.5) * mid - 0.15 * smoothstep(0.56, 0.86, fb(p * 0.31 + 5.0)) * mid - 0.16 * smoothstep(0.47, 0.5, vn(vec2(p.x * 0.6, p.y * 0.045))) * smoothstep(0.62, 0.5, vn(vec2(p.x * 0.6, p.y * 0.045))) * ys); float cr = abs(fb(p * 0.22 + 9.0) - 0.5); c *= 1.0 - 0.22 * fine * (1.0 - smoothstep(0.0, 0.004, cr)) * max(rw, max(tw, cn)); }
  float rub = rw * (exp(-pow((abs(p.y) - 4.0) / 2.2, 2.0))) * 0.35 * (0.5 + 0.5 * fb(vec2(p.x / 60.0, p.y * 1.5))); c *= 1.0 - rub;
  float wh = band(abs(p.y), 21.4, 22.3) * ax + band(p.y, -0.45, 0.45) * step(fract(p.x / 50.0), 0.6) * ax; c = mix(c, vec3(0.62) * (0.8 + 0.25 * vn(p * 3.0)), clamp(wh, 0.0, 1.0));
  float ye = band(p.y, -180.12, -179.88) * ax + cm * band(p.y, -180.0, -22.0); c = mix(c, vec3(0.62, 0.42, 0.03), clamp(ye, 0.0, 1.0));
  c *= 1.0 - 0.55 * pit * smoothstep(13.0, 3.0, length((p - vec2(985.0, -262.0)) * vec2(0.8, 1.0)) + 7.0 * (fb(p * 0.4) - 0.5));
  // Schnee auf den Feldern und dünn auf dem Belag, ausgelaufener Treibstoff
  float sn = uSnow * mix(0.96, 0.30 + 0.45 * smoothstep(0.42, 0.62, fb(p * vec2(0.05, 0.22))), clamp(max(max(rw, tw), max(cn, max(sh, max(ys, max(pad, pit))))), 0.0, 1.0)); c = mix(c, vec3(0.66, 0.70, 0.76) * (0.9 + 0.12 * fb(p / 14.0)), sn);
  float sp = smoothstep(uSpill.w, uSpill.w - 1.2, length((p - uSpill.xy) * vec2(1.0, 1.15)) + 3.2 * (fb(p * 0.45) - 0.5)) * uSpill.z; c = mix(c, vec3(0.018, 0.018, 0.022), sp * 0.85);
  vec2 fl = p - vec2(330.0, -236.0), fm = p - vec2(1250.0, -236.0); float lit = mix(1.45 * uSun.y + 0.42, 0.10 + 0.75 * (exp(-dot(fl, fl) / 190.0) + exp(-dot(fm, fm) / 190.0)), uNight); c *= lit; vec3 fd = vW - uFire; c += c * vec3(9.0, 3.0, 0.7) * uFireQ * 3.0 / (6.0 + dot(fd, fd) * 0.35);
  gl_FragColor = vec4(fogTo(c, vW, 0.00006), 1.0); }`, extensions: { derivatives: true } });
{ const m = mesh(new T.PlaneGeometry(30000, 30000), groundM, LAND, [0, 0, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = -5; }
const shadeP = mesh(new T.PlaneGeometry(260, 260), new T.ShadowMaterial({ opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), LAND, [0, 0.012, 0], [-Math.PI / 2, 0, 0]); shadeP.receiveShadow = true;
// Bäume: Fichten mit gezackten Ästen und Laubbäume mit zerklüfteter Krone, unten dunkler, als Waldränder
{
  const col = (g, f) => { const p = g.attributes.position, a = []; for (let i = 0; i < p.count; i++) { const c = f(p.getX(i), p.getY(i), p.getZ(i)); a.push(...c); } g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return g; };
  const join = L => { const r = merge(L), c = []; for (const g of L) c.push(...(g.index ? g.toNonIndexed() : g).attributes.color.array); r.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return r; };
  const trunk = (h, r) => col(new T.CylinderGeometry(r * 0.6, r, h, 6).translate(0, h / 2, 0), () => [0.55, 0.36, 0.24]);
  // Fichte: Etagen aus Zacken, die Spitzen hängen leicht
  const spruce = () => { const L = [trunk(1.4, 0.2)], tiers = TOUCH ? 6 : 8; for (let k = 0; k < tiers; k++) { const u = k / (tiers - 1), y = 0.9 + 6.3 * u, r = 1.85 * Math.pow(1 - u, 0.85) + 0.22, h = 1.55 - 0.5 * u, n = 9, P = [], C0 = []; const ph = rnd() * 6;
    for (let j = 0; j < n; j++) { const a = ph + j / n * TAU, b = ph + (j + 1) / n * TAU, m = (a + b) / 2, ra = r * (0.82 + rnd() * 0.36), in0 = r * 0.42, dy = -0.12 - rnd() * 0.22; const tip = [Math.cos(m) * ra, y + dy, Math.sin(m) * ra], q0 = [Math.cos(a) * in0, y + 0.3, Math.sin(a) * in0], q1 = [Math.cos(b) * in0, y + 0.3, Math.sin(b) * in0], top = [0, y + h, 0];
      P.push(...top, ...q1, ...q0, ...q0, ...q1, ...tip, ...top, ...tip, ...q0, ...top, ...q1, ...tip); for (let v = 0; v < 12; v++) C0.push(0); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) { const x = P[3 * i], z = P[3 * i + 2], l = Math.hypot(x, z) + 0.01; const v = V(x / l, 0.75, z / l).normalize(); nn.setXYZ(i, v.x, v.y, v.z); }
    col(g, (x, yy, z) => { const e = clamp(Math.hypot(x, z) / r, 0, 1), s = 0.52 + 0.36 * e; return [s * 0.62, s * 0.86, s * 0.60]; }); L.push(g); } return join(L); };
  // Laubbaum: mehrere zerklüftete Ballen, Ecken zufällig versetzt
  const leafy = () => { const L = [trunk(2.6, 0.26)], B = [[0, 4.6, 0, 2.1]]; for (let k = 0; k < (TOUCH ? 4 : 5); k++) { const a = k / (TOUCH ? 4 : 5) * TAU + rnd(); B.push([Math.cos(a) * 1.45, 3.5 + rnd() * 2.0, Math.sin(a) * 1.45, 1.15 + rnd() * 0.45]); }
    for (const [x, y, z, r] of B) { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 1 + 0.17 * Math.sin(a * 5.1 + b * 3.3 + k0) + 0.15 * Math.sin(c * 6.3 - b * 4.1) + 0.10 * Math.sin(a * 11 + c * 9); p.setXYZ(i, a * n, b * n * 0.88, c * n); } g.translate(x, y, z); g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) { const v = V(p.getX(i), p.getY(i) - 3.2, p.getZ(i)).normalize().multiplyScalar(0.9).add(V(nn.getX(i), nn.getY(i), nn.getZ(i))).normalize(); nn.setXYZ(i, v.x, v.y, v.z); }
      col(g, (a, b, c) => { const s = clamp(0.40 + 0.13 * (b - 2.2), 0.36, 1.05) * (0.86 + 0.28 * rnd()); return [s * 0.95, s, s * 0.62]; }); L.push(g); } return join(L); };
  const k0 = 1.7, tm = new T.MeshStandardMaterial({ roughness: 0.95, vertexColors: true, color: lin('#59703f'), side: T.DoubleSide, envMapIntensity: 0.6 });
  NDIM.push([tm, 0.42]);
  tm.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vLP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLP = position + instanceMatrix[3].xyz;'); s.fragmentShader = 'varying vec3 vLP;\nfloat h3(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat fp = length(fwidth(vLP)); diffuseColor.rgb *= mix(1.0, 0.62 + 0.76 * h3(floor(vLP * 9.0)), 1.0 - smoothstep(0.05, 0.22, fp));'); };
  const KIND = [[spruce(), 0.58], [spruce(), 0], [leafy(), 0.42], [leafy(), 0]], N = TOUCH ? 300 : 640, m4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), im = KIND.map(k => { const m = new T.InstancedMesh(k[0], tm, N); m.frustumCulled = false; LAND.add(m); return m; });
  for (let i = 0; i < N * 4; i++) { const kd = i % 4, sd = rnd() < 0.6 ? 1 : -1, b = Math.floor(rnd() * 22), x = -1900 + b * 175 + (rnd() + rnd() - 1) * 120, z = sd * (sd > 0 ? 330 : 460) + sd * (rnd() * rnd()) * 260 + Math.sin(b * 2.1) * 40, s = kd < 2 ? 1.7 + rnd() * 1.5 : 1.35 + rnd() * 1.1;
    q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU); m4.compose(V(x, -0.1, z), q, V(s * (0.85 + rnd() * 0.3), s, s * (0.85 + rnd() * 0.3))); im[kd].setMatrixAt((i / 4) | 0, m4); im[kd].setColorAt((i / 4) | 0, kd < 2 ? c.setHSL(0.27 + rnd() * 0.05, 0.22, 0.55 + rnd() * 0.25) : c.setHSL(0.17 + rnd() * 0.09, 0.30, 0.68 + rnd() * 0.27)); }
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
  { const L = []; for (let x = -128; x <= 128; x += 4) L.push(new T.BoxGeometry(0.35, 5.2, 0.4).translate(x, 7.6, 17.4)); L.push(new T.BoxGeometry(260, 0.3, 0.4).translate(0, 7.6, 17.4)); mesh(merge(L), roof, g); }
  mesh(new T.CylinderGeometry(3, 4, 42, 18), wall, g, [170, 21, -10]); mesh(new T.CylinderGeometry(7, 4.8, 5, 18), WINL, g, [170, 44.5, -10]); mesh(new T.CylinderGeometry(7.6, 7.6, 0.9, 18), roof, g, [170, 47.4, -10]);
  for (const x of [250, 330]) { const s = new T.Shape(); s.moveTo(-32, 0); s.lineTo(-32, 13); s.quadraticCurveTo(0, 23, 32, 13); s.lineTo(32, 0); const h = new T.ExtrudeGeometry(s, { depth: 46, bevelEnabled: false }); mesh(h, wall, g, [x, 0, -30]); mesh(new T.BoxGeometry(50, 11, 0.4), roof, g, [x, 5.5, 16.2]); }
}
// Pistenrandlichter (Punkte)
const glowT = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }).t;
{ const p = []; for (let x = -1500; x <= 1500; x += 60) for (const z of [-23.5, 23.5]) p.push(x, 0.35, z); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  const m = new T.Points(g, new T.PointsMaterial({ size: 1.1, map: glowT, color: new T.Color(2, 1.75, 1.2), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.frustumCulled = false; LAND.add(m); }

// Vier zerzauste Fetzen in einem Bild: Helligkeit im Rot, Deckung im Alpha
const puffT = canvasTex(256, 256, (g, w) => { const h = w / 2; for (let k = 0; k < 4; k++) { const ox = (k % 2) * h, oy = (k >> 1) * h; g.save(); g.beginPath(); g.rect(ox, oy, h, h); g.clip();
  for (let i = 0; i < 260; i++) { const a = rnd() * TAU, d = Math.pow(rnd(), 0.7) * 40, x = ox + h / 2 + Math.cos(a) * d * (0.8 + 0.35 * Math.sin(a * 3 + k)), y = oy + h / 2 + Math.sin(a) * d * (0.8 + 0.3 * Math.cos(a * 2 + k)), r = 3 + rnd() * 9 * (1 - d / 60), l = Math.round(clamp(205 - (y - oy - h / 2) * 1.5 + rnd() * 30, 110, 255)); const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${l},${l},${l},.34)`); q.addColorStop(1, `rgba(${l},${l},${l},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.restore(); } }).t; puffT.encoding = T.LinearEncoding;
/* ---------- Strahlen: Teilchen auf der Wurfbahn, nur aus der Zeit gerechnet (läuft vor und zurück) ---------- */
function mkJet(n, col, size) {
  const g = new T.BufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[4 * i] = i / n; a[4 * i + 1] = rnd() * 2 - 1; a[4 * i + 2] = rnd() * 2 - 1; a[4 * i + 3] = rnd() * 2 - 1; }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new T.BufferAttribute(a, 4));
  const u = { map: { value: puffT }, uO: { value: V(0, 0, 0) }, uV: { value: V(0, 0, 0) }, uT: U.uT, uW: { value: new T.Vector2(0, 0) }, uLife: { value: 1 }, uSpr: { value: 1 }, uSz: { value: size }, uG: { value: 9.81 }, uH: JETH, uNight: U.uNight, uC: { value: new T.Color(...col) } };
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `attribute vec4 a; uniform vec3 uO; uniform vec3 uV; uniform float uT; uniform vec2 uW; uniform float uLife; uniform float uSpr; uniform float uSz; uniform float uG; uniform float uH; varying float vA; varying vec3 vR;
void main(){ vR = vec3(a.y * 3.1, step(0.0, a.z), step(0.0, a.w)); float ph = a.x + uT / uLife, k = fract(ph), ta = k * uLife, b = uT - ta; vec3 p = uO + uV * ta - vec3(0.0, 0.5 * uG * ta * ta, 0.0) + a.yzw * uSpr * k * (0.30 + 0.70 * k) * length(a.yzw); p.y = max(p.y, 0.05); vA = step(uW.x, b) * step(b, uW.y) * (0.98 - 0.35 * k) * smoothstep(1.0, 0.9, k); vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = vA > 0.0 ? clamp(uSz * (0.45 + 1.9 * k * k) * uH / -q.z, 1.0, 180.0) : 0.0; if (vA <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: 'uniform sampler2D map; uniform float uNight; uniform vec3 uC; varying float vA; varying vec3 vR; void main(){ vec2 p = gl_PointCoord - 0.5; float cs = cos(vR.x), sn = sin(vR.x); vec2 q = clamp(mat2(cs, -sn, sn, cs) * p, -0.49, 0.49) + 0.5; vec4 t = texture2D(map, (q + vR.yz) * 0.5); float sh = 0.78 - 0.55 * p.y; gl_FragColor = vec4(uC * (0.55 + 0.55 * t.r / max(t.a, 0.05) * 0.8) * sh * mix(1.0, 0.16, uNight), t.a * vA * 0.62 * smoothstep(0.5, 0.26, length(p))); }' });
  const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 6; p.visible = false; scene.add(p);
  // Strahl von o nach ziel in der Flugzeit life; Wasser fliesst zwischen den Zeiten t0 und t1
  return { p, u, set(o, z, life, t0, t1, spr, grav) { const G = grav === undefined ? 9.81 : grav; u.uO.value.copy(o); u.uV.value.set((z.x - o.x) / life, (z.y - o.y + 0.5 * G * life * life) / life, (z.z - o.z) / life); u.uG.value = G; u.uLife.value = life; u.uW.value.set(t0, t1); u.uSpr.value = spr; p.visible = U.uT.value > t0 && U.uT.value < t1 + life; return u.uV.value; } };
}
const JETH = { value: 800 };
const JETS = [mkJet(TOUCH ? 1100 : 2600, [0.86, 0.89, 0.92], 0.62), mkJet(TOUCH ? 1100 : 2600, [0.86, 0.89, 0.92], 0.62)];

/* ---------- Schaumdecke: unebene, weiche Schicht, die mit der Zeit wächst ---------- */
function mkFoam(geo, box) {
  const u = { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uK: { value: 0 }, uR: { value: 10 }, uH: { value: 0.35 }, uHead: { value: new T.Vector2(1, 0) }, uFl: { value: 0 } };
  // Deckung und Höhe stehen in beiden Shadern: der Rand entsteht im Bildpunkt, nicht an den Dreiecken
  const COV = NOISE_GLSL + `uniform float uK; uniform float uR; uniform float uH; uniform vec2 uHead;
float cov(vec2 p){ float n = fb(p * 0.55 + 3.0) - 0.5; ${box ? 'float e = (uR - p.x) / (2.0 * uR); return smoothstep(0.0, 0.10, uK * 1.16 - e + n * 0.16);' : 'float d = length(p) / uR, dir = dot(p, uHead) / uR; return smoothstep(0.0, 0.16, uK * 1.5 - (d * 0.55 - dir * 0.45 + 0.42) + n * 0.30) * smoothstep(1.0, 0.86, d + n * 0.35);'} }
float hgt(vec2 q, float c){ return uH * smoothstep(0.0, 0.75, c) * (0.45 + 0.65 * fb(q * 1.1) + 0.22 * vn(q * 3.2)); }`;
  const m = new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: COV + `varying vec3 vW; varying vec2 vQ; varying float vS;
void main(){ vec3 p = position; vec2 q = p.xz; float h = hgt(q, cov(q)); vQ = q; vS = ${box ? '1.0 - step(0.5, abs(normal.y))' : '0.0'}; p.y = ${box ? 'p.y > 0.0 ? h : 0.0' : 'h'}; vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: SKY_GLSL + COV + FOG_GLSL + `uniform float uFl; varying vec3 vW; varying vec2 vQ; varying float vS;
float bub(vec2 q){ return 0.6 * vn(q * 13.0) + 0.4 * vn(q * 31.0 + 4.0); }
void main(){ float c0 = cov(vQ), px = fwidth(vW.x) + fwidth(vW.z) + fwidth(vW.y), fi = 1.0 - smoothstep(0.012, 0.09, px); if (c0 < 0.10 + 0.22 * vn(vQ * 5.0) * (1.0 - smoothstep(0.1, 0.4, px))) discard;
  vec2 e = vec2(max(0.09, px), 0.0); float h0 = hgt(vQ, c0); vec3 n = normalize(vec3(h0 - hgt(vQ + e.xy, cov(vQ + e.xy)), e.x, h0 - hgt(vQ + e.yx, cov(vQ + e.yx))));
  float b0 = bub(vQ); n = normalize(n + fi * 0.75 * vec3(b0 - bub(vQ + vec2(0.012, 0.0)), 0.0, b0 - bub(vQ + vec2(0.0, 0.012))) * 2.2);
  if (vS > 0.5) n = normalize(vec3(0.3, 0.35, -0.9) + 0.35 * vec3(vn(vW.xy * 11.0) - 0.5, vn(vW.xy * 9.0 + 3.0) - 0.5, 0.0));
  float dif = max(dot(n, uSun), 0.0), ao = mix(1.0, 0.70 + 0.42 * smoothstep(0.35, 1.05, h0 / uH), 1.0 - vS) * mix(0.96, 0.86 + 0.24 * b0, fi);
  vec3 c = (vec3(0.74, 0.74, 0.71) * (0.12 + 0.74 * dif) + vec3(0.31, 0.36, 0.43) * (0.45 + 0.35 * n.y)) * ao * (1.0 - 0.25 * uGrey) * mix(1.0, 0.09, uNight); c += vec3(0.9, 0.36, 0.10) * uFl * (0.6 + 0.5 * h0 / uH);
  gl_FragColor = vec4(fogTo(c, vW, 0.00006), 1.0); }` });
  const o = new T.Mesh(geo, m); o.frustumCulled = false; o.visible = false; LAND.add(o); return { o, u };
}
const disc = (r, nr, na) => { const P = [0, 0, 0], I = []; for (let i = 1; i <= nr; i++) for (let j = 0; j < na; j++) { const a = j / na * TAU; P.push(Math.cos(a) * r * i / nr, 0, Math.sin(a) * r * i / nr); } for (let j = 0; j < na; j++) I.push(0, 1 + (j + 1) % na, 1 + j); for (let i = 0; i < nr - 1; i++) for (let j = 0; j < na; j++) { const a = 1 + i * na + j, b = 1 + i * na + (j + 1) % na; I.push(a, b, a + na, b, b + na, a + na); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
const FOAM = mkFoam(disc(16, 44, 110), false); FOAM.u.uR.value = 16;
