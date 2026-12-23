// Welt: Halbwüste mit Kiesebene, Wadis, Tafelbergen und einem erfundenen Flugplatz (Piste 09/27, 3000 m), Sträucher, Schirmakazien, Windsack.
const LAND = group(scene);
const DU = { uW: VU.uW, uCut: VU.uCut, uTn: VU.tN, uGl: { value: 1 }, uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uAlt: U.uAlt, uSpace: U.uSpace };
// Licht am Boden: unter der Staubwand ist es viel dunkler; uGl: Licht unter einer grossen Staubdecke
const LIGHT_GLSL = FRONT_GLSL + `uniform float uGl; uniform vec2 uCut;
vec3 day(vec3 c, float s, vec3 w){ float q = uW.x - distance(w.xz, SC), sh = uW.x > 50.0 && !(uCut.y > 0.5 && w.z > uCut.x) ? mix(1.0, 0.20, smoothstep(-100.0, 1500.0, q) * clamp(uW.z * 90.0, 0.25, 1.0) * exp(-max(q - 9000.0, 0.0) / 20000.0)) : 1.0;
  vec3 l = mix(vec3(0.42, 0.42, 0.44) + vec3(1.25, 1.04, 0.80) * s, vec3(0.020, 0.024, 0.036), uNight); return c * l * mix(vec3(1.0, 0.80, 0.56), vec3(1.0), sh) * sh * uGl; }`;
const W_VS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const DESERT_GLSL = `vec3 desert(vec2 p, float px){ float fine = 1.0 - smoothstep(0.03, 0.35, px), mid = 1.0 - smoothstep(1.0, 9.0, px), sm = 1.0 - smoothstep(0.12, 0.60, px), far = 1.0 - smoothstep(30.0, 400.0, px);
  float a = fb(p / 5200.0 + 3.0), b = fb(p / 900.0 + 17.0), g = fb(p / 90.0);
  vec3 c = mix(vec3(0.40, 0.255, 0.135), vec3(0.56, 0.395, 0.225), smoothstep(0.32, 0.68, a)); c = mix(c, vec3(0.30, 0.205, 0.125), smoothstep(0.52, 0.72, b) * 0.55);
  // Wadis: verzweigte helle Rinnen mit dunklem Buschwerk am Rand
  float w = abs(fb(p / 6400.0 + vec2(41.0, 7.0) + 0.35 * fb(p / 1500.0)) - 0.5), wd = 1.0 - smoothstep(0.004, 0.013, w), wb = (1.0 - smoothstep(0.012, 0.034, w)) * (1.0 - wd); c = mix(c, vec3(0.60, 0.47, 0.31), wd * 0.75); c = mix(c, vec3(0.17, 0.155, 0.075), wb * smoothstep(0.45, 0.65, fb(p / 60.0 + 5.0)) * 0.8 * mix(0.5, 1.0, far));
  c *= mix(1.0, 0.76 + 0.48 * g, mid); c *= mix(1.0, 0.78 + 0.44 * vn(mat2(0.7, 0.71, -0.71, 0.7) * p * 0.9), sm); c *= mix(1.0, 0.70 + 0.60 * fb(mat2(0.6, 0.8, -0.8, 0.6) * p * 6.0), fine); c = mix(c, c * 0.45, fine * smoothstep(0.62, 0.74, fb(mat2(0.8, -0.6, 0.6, 0.8) * p * 2.3)) * 0.5); return c; }`;
const groundM = new T.ShaderMaterial({ uniforms: DU, extensions: { derivatives: true }, vertexShader: W_VS, fragmentShader: SKY_GLSL + NOISE_GLSL + LIGHT_GLSL + DESERT_GLSL + `varying vec3 vW;
float band(float v, float a, float b){ float w = fwidth(v) + 1e-4; return smoothstep(a - w, a + w, v) - smoothstep(b - w, b + w, v); }
float rect(vec2 p, vec2 a, vec2 b){ return band(p.x, a.x, b.x) * band(p.y, a.y, b.y); }
void main(){ vec2 p = vW.xz; float px = fwidth(p.x) + fwidth(p.y), fine = 1.0 - smoothstep(0.03, 0.35, px);
  vec3 c = desert(p, px);
  float ax = 1.0 - smoothstep(1499.0, 1500.0, abs(p.x)), rw = band(p.y, -22.5, 22.5) * ax, sh = band(p.y, -30.0, 30.0) * (1.0 - smoothstep(1559.0, 1560.0, abs(p.x))), tw = band(p.y, 168.5, 191.5) * ax;
  float cx = min(min(abs(p.x + 1488.0), abs(p.x + 700.0)), min(abs(p.x - 60.0), min(abs(p.x - 760.0), abs(p.x - 1488.0)))), cn = (1.0 - smoothstep(11.5 - px, 11.5 + px, cx)) * band(p.y, 22.0, 170.0), ap = rect(p, vec2(-330.0, 190.0), vec2(300.0, 372.0));
  float tx = 0.82 + 0.22 * fb(p / 9.0) + 0.22 * (vn(p * 9.0) - 0.5) * fine; vec3 asph = vec3(0.115, 0.108, 0.100) * tx, conc = vec3(0.30, 0.275, 0.235) * tx;
  vec3 dst = c; c = mix(c, conc * 0.95, sh); c = mix(c, asph * 1.25, clamp(max(tw, cn), 0.0, 1.0)); c = mix(c, conc * 1.15, ap); c = mix(c, asph, rw);
  float pv = max(rw, max(tw, max(cn, ap))); vec2 jt = abs(fract(p / 7.5) - 0.5); c *= 1.0 - 0.25 * ap * fine * smoothstep(0.49, 0.497, max(jt.x, jt.y)); c *= 1.0 - rw * exp(-pow((abs(p.y) - 4.0) / 2.2, 2.0)) * 0.35 * (0.5 + 0.5 * fb(vec2(p.x / 60.0, p.y * 1.5)));
  float a = 1500.0 - abs(p.x), ay = abs(p.y), wh = band(ay, 21.4, 22.3) * ax + band(p.y, -0.45, 0.45) * step(fract(p.x / 50.0), 0.6) * step(80.0, a) * ax + band(a, 6.0, 36.0) * step(fract(ay / 3.6 + 0.18), 0.5) * band(ay, 1.2, 20.6) + band(a, 400.0, 445.0) * band(ay, 9.0, 17.0);
  for (int i = 1; i < 6; i++) if (i != 3) wh += band(a, 150.0 * float(i), 150.0 * float(i) + 22.5) * band(ay, 9.0, i == 1 ? 18.0 : i == 2 ? 14.4 : 11.4) * step(fract((ay - 9.0) / 3.3), 0.55);
  c = mix(c, vec3(0.66) * (0.8 + 0.25 * vn(p * 3.0)), clamp(wh, 0.0, 1.0)); float ye = band(p.y, 179.88, 180.12) * ax + (1.0 - smoothstep(0.12, 0.12 + px, cx)) * band(p.y, 22.0, 180.0) + band(p.y, 268.4, 268.6) * ap * band(p.x, -100.0, 60.0); c = mix(c, vec3(0.66, 0.44, 0.03), clamp(ye, 0.0, 1.0));
  c = mix(c, dst * 1.05, pv * 0.55 * smoothstep(0.50, 0.80, fb(vec2(p.x / 70.0, p.y / 9.0))));                                        // verwehter Sand auf dem Belag
  gl_FragColor = vec4(fogTo(day(c, uSun.y * 1.15, vW), vW), 1.0); }` });
{ const g = new T.RingGeometry(0.0001, 1, 96, 70), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y), k = 400000 * Math.pow(r, 3.2) / Math.max(r, 1e-6); p.setXY(i, x * k, y * k); } mesh(g, groundM, LAND, null, [-Math.PI / 2, 0, 0]).frustumCulled = false; }
const shadeP = mesh(new T.PlaneGeometry(260, 260), new T.ShadowMaterial({ opacity: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), LAND, [0, 0.012, 0], [-Math.PI / 2, 0, 0]); shadeP.receiveShadow = true;
for (const [n, x, a] of [['09', -1435, -Math.PI / 2], ['27', 1435, Math.PI / 2]]) { const t = canvasTex(256, 256, (g, w) => { g.fillStyle = '#e9ebe8'; g.font = '700 220px "Barlow Condensed", ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2, w / 2 + 8); }).t; mesh(new T.PlaneGeometry(22, 26), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -10 }), LAND, [x, 0.02, 0], [-Math.PI / 2, 0, a]); }

/* ---------- Tafelberge (Dschebel): Schutthang, Steilstufe, flaches Dach ---------- */
{
  const hash = (i, j) => { let h = Math.imul(i * 374761393 + j * 668265263, 1274126177); h ^= h >>> 15; return (h >>> 0) / 4294967296; }, vn2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i, 0, 1), v = smooth(y - j, 0, 1); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
  const rockM = new T.ShaderMaterial({ uniforms: DU, extensions: { derivatives: true }, vertexShader: W_VS, fragmentShader: SKY_GLSL + NOISE_GLSL + LIGHT_GLSL + DESERT_GLSL + `varying vec3 vW; void main(){ vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(n, cameraPosition - vW) < 0.0) n = -n; float st = 1.0 - abs(n.y), px = fwidth(vW.x) + fwidth(vW.z);
    vec3 r = mix(vec3(0.30, 0.165, 0.095), vec3(0.47, 0.29, 0.165), smoothstep(0.35, 0.65, fb(vec2(vW.y / 16.0, (vW.x + vW.z) / 900.0)))) * (0.72 + 0.5 * fb(vec2((vW.x - vW.z) / 55.0, vW.y / 60.0))); vec3 c = mix(desert(vW.xz, px), r, smoothstep(0.10, 0.45, st)); gl_FragColor = vec4(fogTo(day(c, max(dot(n, uSun), 0.0) * 1.1, vW), vW), 1.0); }` });
  for (const [x, z, rad, h, k] of [[9500, -9800, 1500, 230, 1], [13800, -12500, 2300, 340, 2], [-7600, -11800, 1800, 260, 3], [21500, -17500, 3000, 420, 4], [2500, -21000, 3400, 380, 5], [-19500, -15000, 2600, 330, 6], [11500, 9800, 1300, 190, 7], [24500, 15500, 2600, 360, 8], [-5200, 14500, 2100, 280, 9], [-24000, 9500, 2400, 300, 10], [36000, 26000, 3800, 450, 11], [-38000, -21000, 4200, 480, 12]]) {
    const NA = 180, NR = 26, P = [], I = []; for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) { const a = i / NA * TAU, u = j / NR, r0 = 1 + 0.55 * (vn2(Math.cos(a) * 1.7 + k * 9, Math.sin(a) * 1.7 + 5) - 0.5) + 0.22 * (vn2(Math.cos(a) * 6 + k * 5, Math.sin(a) * 6) - 0.5) + 0.035 * (vn2(Math.cos(a) * 21 + k, Math.sin(a) * 21 + 9) - 0.5), rr = rad * r0 * lerp(1.45, 0.02, u), q = 1.45 - u * 1.43, y = h * (0.42 * smooth(1.45 - q, 0, 0.45) + 0.55 * smooth(1.02 - q, 0, 0.09) + 0.03 * vn2(Math.cos(a) * rr / 260 + k, Math.sin(a) * rr / 260)); P.push(x + Math.cos(a) * rr, y - 2, z + Math.sin(a) * rr); if (j < NR) { const b = (i + 1) % NA, p = j * NA; I.push(p + i, p + i + NA, p + b, p + b, p + i + NA, p + b + NA); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeBoundingSphere(); const m = mesh(g, rockM, LAND); rockM.side = T.DoubleSide; void m;
  }
}

/* ---------- Sträucher und Schirmakazien ---------- */
{
  const col = (g, c) => { const n = g.attributes.position.count, a = []; for (let i = 0; i < n; i++) a.push(...(typeof c === 'function' ? c(i, g) : c)); g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return g; };
  const join = L => { const r = merge(L), c = []; for (const g of L) { const q = g.index ? g.toNonIndexed() : g; c.push(...q.attributes.color.array); } r.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return r; };
  // Büschel aus Halmen
  const tuft = () => { const P = [], N = [], K = []; for (let i = 0; i < 16; i++) { const a = rnd() * TAU, l = 0.25 + rnd() * 0.35, b = 0.10 + rnd() * 0.28, w = 0.012, ox = (rnd() - 0.5) * 0.2, oz = (rnd() - 0.5) * 0.2, c = Math.cos(a), s = Math.sin(a); P.push(ox - s * w, 0, oz + c * w, ox + s * w, 0, oz - c * w, ox + c * b, l, oz + s * b); for (let j = 0; j < 3; j++) { N.push(c * 0.3, 0.95, s * 0.3); K.push(...(j < 2 ? [0.42, 0.36, 0.22] : [0.95, 0.86, 0.55])); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return g; };
  // Akazie: schräge Stämme, flache Krone aus vielen kleinen Blattbüscheln (Dreiecke), keine Kugeln
  const acacia = () => { const L = []; for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4, g = new T.CylinderGeometry(0.05, 0.13, 3.5, 5); g.translate(0, 1.75, 0); g.rotateZ(0.42); g.rotateY(a); L.push(col(g, [0.42, 0.30, 0.21])); }
    const P = [], N = [], K = []; for (let i = 0; i < 620; i++) { const a = rnd() * TAU, r = 3.2 * Math.sqrt(rnd()), y = 3.35 + 0.55 * (1 - (r / 3.2) ** 2) + (rnd() - 0.5) * 0.35 + 0.18 * Math.sin(a * 5 + r * 2), q = 0.20 + rnd() * 0.16, x = Math.cos(a) * r, z = Math.sin(a) * r, b = rnd() * TAU, t = (rnd() - 0.5) * 0.9; for (let j = 0; j < 3; j++) { const e = b + j * TAU / 3; P.push(x + Math.cos(e) * q, y + Math.sin(e + 1) * q * t, z + Math.sin(e) * q); N.push(0.3 * Math.cos(a), 0.93, 0.3 * Math.sin(a)); const s = 0.6 + 0.5 * rnd(); K.push(0.62 * s, 0.68 * s, 0.34 * s); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); L.push(g); return join(L); };
  const mat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, side: T.DoubleSide, roughness: 1, envMapIntensity: 0.4 });
  const put = (g, n, f) => { const im = new T.InstancedMesh(g, mat, n), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); for (let i = 0; i < n; i++) { const [x, z, s] = f(i); q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU); M.compose(V(x, 0, z), q, V(s, s * (0.8 + rnd() * 0.4), s)); im.setMatrixAt(i, M); im.setColorAt(i, c.setHSL(0.10 + rnd() * 0.05, 0.25, 0.55 + rnd() * 0.3)); } im.frustumCulled = false; LAND.add(im); };
  const free = (x, z) => !(Math.abs(x) < 1580 && z > -40 && z < 200) && !(x > -350 && x < 460 && z > 180 && z < 460);
  const spot = (w, h) => { let x, z; do { x = (rnd() + rnd() - 1) * w; z = (rnd() + rnd() - 1) * h; } while (!free(x, z)); return [x, z]; };
  put(tuft(), TOUCH ? 3000 : 9000, i => { const [x, z] = i % 2 ? spot(1900, 700) : spot(420, 560); return [x, z, 1.1 + rnd() * 2.2]; });
  put(acacia(), TOUCH ? 60 : 150, i => { const [x, z] = spot(3600, 1500); return [x, Math.abs(z) < 130 ? z + Math.sign(z || 1) * 260 : z, 0.9 + rnd() * 0.9]; });
}

/* ---------- Gebäude ---------- */
{
  const wall = mStd('#d9c7a8', { roughness: 0.85 }), roof = mStd('#8d8577', { roughness: 0.7, metalness: 0.2 }), win = mStd('#54697d', { roughness: 0.18, metalness: 0.5 }), g = group(LAND, [-20, 0, 400]);
  mesh(new T.BoxGeometry(250, 11, 34), wall, g, [0, 5.5, 0]); mesh(new T.BoxGeometry(250.6, 4.4, 34.6), win, g, [0, 6.4, 0]); mesh(new T.BoxGeometry(256, 1.1, 42), roof, g, [0, 11.6, 0]);
  { const L = []; for (let x = -124; x <= 124; x += 4) L.push(new T.BoxGeometry(0.35, 4.6, 0.4).translate(x, 6.4, -17.4)); L.push(new T.BoxGeometry(250, 0.3, 0.4).translate(0, 6.4, -17.4)); mesh(merge(L), roof, g); }
  mesh(new T.CylinderGeometry(3, 4, 38, 18), wall, g, [165, 19, -6]); mesh(new T.CylinderGeometry(7, 4.8, 5, 18), win, g, [165, 40.5, -6]); mesh(new T.CylinderGeometry(7.6, 7.6, 0.9, 18), roof, g, [165, 43.4, -6]);
  for (const x of [235, 310]) { const s = new T.Shape(); s.moveTo(-32, 0); s.lineTo(-32, 12); s.quadraticCurveTo(0, 21, 32, 12); s.lineTo(32, 0); mesh(new T.ExtrudeGeometry(s, { depth: 46, bevelEnabled: false }), wall, g, [x, 0, -16]); mesh(new T.BoxGeometry(50, 10, 0.4), roof, g, [x, 5, -16.2]); }
}

/* ---------- Windsack ---------- */
const SOCK = group(LAND, [-280, 0, 86]); const SEGS = [];
{ const red = mStd('#d9502a', { side: T.DoubleSide, roughness: 0.8 }), wht = mStd('#f1ede4', { side: T.DoubleSide, roughness: 0.8 }), pole = mStd('#c9ccd0', { metalness: 0.5, roughness: 0.4 }); mesh(new T.CylinderGeometry(0.07, 0.11, 6.4, 10), pole, SOCK, [0, 3.2, 0]);
  let p = group(SOCK, [0, 6.2, 0]); SOCK.userData.head = p; for (let i = 0; i < 5; i++) { const r0 = 0.45 - i * 0.045, r1 = r0 - 0.045, L = 0.72, h = group(p, [i ? L : 0.12, 0, 0]); const m = mesh(new T.CylinderGeometry(r1, r0, L, 18, 1, true), i % 2 ? wht : red, h, [L / 2, 0, 0], [0, 0, -Math.PI / 2]); void m; SEGS.push(h); p = h; } mesh(new T.TorusGeometry(0.45, 0.025, 8, 24), pole, SOCK.userData.head, [0.12, 0, 0], [0, Math.PI / 2, 0]); }
SOCK.traverse(o => { if (o.isMesh) o.castShadow = true; });
// Windsack zeigt vom Wind weg; je 3 kt hebt sich ein Glied, ab 15 kt steht er waagrecht
function sock(dir, kt, t) { const [x, z] = HB.dirV(dir + 180); SOCK.userData.head.rotation.y = -Math.atan2(z, x) + 0.05 * Math.sin(t * 1.7); SEGS.forEach((h, i) => { const lift = clamp(kt / 3 - i, 0, 1), want = -(1 - lift) * 78 * DEG, prev = i ? -(1 - clamp(kt / 3 - i + 1, 0, 1)) * 78 * DEG : 0; h.rotation.z = want - prev + 0.05 * Math.sin(t * (6 + kt * 0.2) - i * 0.9) * Math.min(1, kt / 15); }); }

/* ---------- Lichter der Piste 09: im Staub nach Allard schwächer ---------- */
const LAMP = (() => {
  const P = [], K = []; for (let x = -1500; x <= 1500; x += 60) for (const z of [-23.5, 23.5]) { P.push(x, 0.5, z); K.push(1, 0.94, 0.8); } for (let z = -22; z <= 22; z += 3) { P.push(-1501, 0.4, z); K.push(0.25, 1, 0.45); P.push(1501, 0.4, z); K.push(1, 0.2, 0.15); } for (let d = 30; d <= 900; d += 30) { for (const o of [-2, -1, 0, 1, 2]) { P.push(-1500 - d, 1, o); K.push(1, 0.96, 0.86); } if (d === 300) for (let o = -15; o <= 15; o += 1.5) { P.push(-1500 - d, 1, o); K.push(1, 0.96, 0.86); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('cl', new T.Float32BufferAttribute(K, 3));
  const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, uniforms: Object.assign({ tDp: dtex, uRes: ORES, uHid: { value: 0 }, uPR: { value: renderer.getPixelRatio() } }, { uW: VU.uW }), vertexShader: 'attribute vec3 cl; uniform float uPR; varying vec3 vC; ' + FRONT_GLSL + 'void main(){ vec3 w = position; float d = distance(w, cameraPosition), od = 0.0; if (uW.x > 50.0) for (int i = 0; i < 12; i++) { vec3 q = mix(cameraPosition, w, (float(i) + 0.5) / 12.0); od += sigD(uW.x - distance(q.xz, SC)) * step(q.y, uW.y) * d / 12.0; } float e = exp(-od) * 1.6e5 / (d * d); vC = cl * clamp(0.10 + 0.22 * log(1.0 + e), 0.0, 1.0) * smoothstep(0.002, 0.05, e); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); gl_PointSize = uPR * clamp(1200.0 / d, 1.8, 9.0); }',
    fragmentShader: OV_FS + 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC, smoothstep(0.5, 0.05, r) * vis()); }' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 18; over(o); scene.add(o); return o;
})();
