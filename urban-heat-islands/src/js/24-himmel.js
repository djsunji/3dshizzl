// Himmel, Leinwand-Texturen, Bodenflächen, Leuchtpunkte (aus steilanflug/src/js/24-himmel.js).
/* ---------- Himmel ---------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSunC: { value: new T.Color() }, uGlow: { value: new T.Color() }, uSun: U.uSun, uDark: U.uDark, uCov: U.uCov, uCB: U.uCB, uCi: { value: 0.6 }, uCam: { value: new T.Vector3() } };
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uSunC; uniform vec3 uGlow; uniform vec3 uSun; uniform float uDark; uniform float uCi; uniform vec3 uCam;
varying vec3 vD;
${NOISE_GLSL}
${CLOUD_GLSL}
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), mix(0.58, 0.42, uDark))) : mix(uHor, uBot, smoothstep(0.1, 0.5, -h));
  float s = max(dot(d, uSun), 0.0);
  c += uSunC * (smoothstep(0.99955, 0.9998, s) * 1.4 + pow(s, 24.0) * 0.28 + pow(s, 4.0) * 0.07) * smoothstep(-0.03, 0.02, h) * (1.0 - uDark);
  vec2 xz = d.xz + vec2(1e-4);
  c += uGlow * exp(-abs(h) * 7.0) * (0.25 + 0.75 * max(dot(normalize(xz), normalize(uSun.xz * -1.0 + vec2(0.0, 0.0))), 0.0));
  if (uDark > 0.5 && h > 0.04) { float st = step(0.9983, hash(floor(d * 420.0))); c += vec3(0.85) * st * smoothstep(0.05, 0.35, h); }
  // nur feiner Cirrus in grosser Höhe, in Fasern; die Quellwolken sind Volumen (35-volumen.js)
  if (h > 0.0) {
    float t = 9000.0 / max(h, 0.02); vec2 cp = d.xz * t; cp = mat2(0.86, 0.5, -0.5, 0.86) * cp; cp += (vec2(fb(cp / 9000.0), fb(cp / 9000.0 + 5.0)) - 0.5) * 7000.0;
    float fib = fb(vec2(cp.x / 15000.0, cp.y / 1300.0) + 2.0) * 0.65 + fb(vec2(cp.x / 6000.0, cp.y / 420.0)) * 0.35, pat = smoothstep(0.42, 0.72, fb(cp / 21000.0 + 1.7));
    float ci = uCi * smoothstep(0.42, 0.80, fib) * pat * smoothstep(0.03, 0.22, h) * (1.0 - smoothstep(60000.0, 200000.0, t));
    c = mix(c, mix(vec3(1.0, 0.99, 0.97), vec3(0.42, 0.27, 0.32), uDark), ci * mix(0.55, 0.35, uDark));
  }
  gl_FragColor = vec4(c, 1.0);
}`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
sky.onBeforeRender = (r, sc, cam) => skyU.uCam.value.copy(cam.position);

/* ---------- Leinwand-Texturen ---------- */
function cnvT(w, h, f, srgb) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (srgb !== false) t.encoding = T.sRGBEncoding; return t; }
const rr = (a, b) => a + rnd() * (b - a);
const speck = (base, col, n) => (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { x.fillStyle = col(); x.fillRect(rnd() * w, rnd() * h, rr(1, 2.6), rr(1, 2.6)); } };
const TXR = {
  asph: cnvT(512, 512, (x, w, h) => { speck('#4a4d52', () => { const v = rr(50, 98) | 0; return `rgba(${v},${v},${v + 3},.5)`; }, 26000)(x, w, h); for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(30,30,32,${rr(0.15, 0.35)})`; x.lineWidth = rr(0.6, 1.4); x.beginPath(); let px = rnd() * w, py = rnd() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += rr(-30, 30); py += rr(-30, 30); x.lineTo(px, py); } x.stroke(); } }),
  conc: cnvT(512, 512, (x, w, h) => { speck('#a7a7a2', () => { const v = rr(140, 190) | 0; return `rgba(${v},${v},${v - 4},.5)`; }, 22000)(x, w, h); x.strokeStyle = 'rgba(60,60,60,.45)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } }),
  rub: cnvT(512, 64, (x, w, h) => { for (let i = 0; i < 1600; i++) { const y = h / 2 + (rnd() + rnd() + rnd() - 1.5) * h * 0.45; x.fillStyle = `rgba(10,10,12,${rr(0.05, 0.16)})`; x.fillRect(rnd() * w, y, rr(20, 140), rr(1, 3)); } }),
  glow: cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [0.1, 1], [0.22, 0.72], [0.4, 0.27], [0.66, 0.08], [1, 0]].forEach(([s, a]) => g.addColorStop(s, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false),
  win: cnvT(256, 64, (x, w, h) => { x.fillStyle = '#8a9099'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = '#2b3b4f'; x.fillRect(i * 16 + 2, 14, 12, 34); } }),
};
[TXR.asph, TXR.conc].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });

/* ---------- Flächen am Boden (Piste, Rollwege, Markierungen) ---------- */
// Schichten über dem Gelände mit polygonOffset (k höher = weiter oben)
const flat = (c, k, o) => { const m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.92, metalness: 0, polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -4 * k }, o || {})); m.userData.ro = k; return m; };
const RM = { sh: flat(0x2c2d2d, 2, { map: TXR.conc }), rwy: flat(0xffffff, 3, { map: TXR.asph }), twy: flat(0xd8d8d8, 3, { map: TXR.asph }), apron: flat(0x5f5e5a, 3, { map: TXR.conc }), rub: flat(0xffffff, 4, { map: TXR.rub, transparent: true, depthWrite: false }),
  white: flat(0xd9d7d0, 5, { roughness: 0.85 }), yel: flat(0xf3c316, 5, { roughness: 0.75 }), stp: flat(0xb9b3a2, 3, { map: TXR.asph }) };
function quads(q, mat, s, y) { // Vierecke in der Ebene (x, z in m) auf Höhe y, nach oben gerichtet
  const p = [], u = [], t = (a, b, c) => { if ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) < 0) [b, c] = [c, b]; for (const v of [a, b, c]) { p.push(v[0], y || 0, v[1]); u.push(v[0] * s, v[1] * s); } };
  for (let i = 0; i < q.length; i += 8) { const v = [[q[i], q[i + 1]], [q[i + 2], q[i + 3]], [q[i + 4], q[i + 5]], [q[i + 6], q[i + 7]]]; t(v[0], v[1], v[2]); if (v[3][0] !== v[2][0] || v[3][1] !== v[2][1]) t(v[0], v[2], v[3]); }
  const g = new T.BufferGeometry(), n = new Float32Array(p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1;
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  const m = new T.Mesh(g, mat); m.renderOrder = mat.userData.ro || 0; m.receiveShadow = true; return m;
}
const rc = (q, x0, x1, z0, z1) => q.push(x0, z0, x1, z0, x1, z1, x0, z1);
const sg = (q, x0, z0, x1, z1, w) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2; q.push(x0 + nx, z0 + nz, x1 + nx, z1 + nz, x1 - nx, z1 - nz, x0 - nx, z0 - nz); };
const airport = new T.Group(); world.add(airport);
const NUMT = {};
function drawNum(c, s) { const x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h); x.font = '700 400px "Barlow Condensed","Arial Narrow",Arial,sans-serif';
  const m = x.measureText(s), a = m.actualBoundingBoxAscent || 300, d = m.actualBoundingBoxDescent || 0; x.save(); x.fillStyle = '#fff'; x.translate(w / 2, h / 2); x.scale(w * 0.94 / m.width, h * 0.96 / (a + d)); x.textAlign = 'center'; x.fillText(s, 0, (a - d) / 2); x.restore(); }
function numMat(s) { if (!NUMT[s]) { const c = document.createElement('canvas'); c.width = 500; c.height = 600; drawNum(c, s); const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; NUMT[s] = { c, t, m: flat(0xf4f4f2, 5, { map: t, transparent: true, depthWrite: false, roughness: 0.75 }) }; } return NUMT[s].m; }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const s in NUMT) { drawNum(NUMT[s].c, s); NUMT[s].t.needsUpdate = true; } dirty = true; });

/* ---------- Leuchtpunkte ---------- */
const LC = { w: 0xfff0c8, y: 0xffb22a, r: 0xff2b18, g: 0x20ff6e, b: 0x3a6dff };
function glowMat(size, minPx, maxPx, k, blend) {   // k: { value, s } eigene Helligkeit und Mindestgrösse (PAPI und Doppellichter sind auch am Tag hell)
  const m = new T.PointsMaterial({ size, map: TXR.glow, vertexColors: true, transparent: true, depthWrite: false, blending: blend || T.AdditiveBlending, sizeAttenuation: true, fog: false, toneMapped: false });
  m.onBeforeCompile = sh => { sh.uniforms.uK = k ? k.b : LIGHTK; sh.uniforms.uS = k ? k.s : LIGHTK; sh.vertexShader = 'uniform float uS;\n' + sh.vertexShader.replace('if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );', `if ( isPerspective ) gl_PointSize = clamp( gl_PointSize * ( scale / - mvPosition.z ), ${minPx.toFixed(1)} * uS, ${maxPx.toFixed(1)} );`);
    sh.fragmentShader = 'uniform float uK;\n' + sh.fragmentShader.replace('#include <premultiplied_alpha_fragment>', '#include <premultiplied_alpha_fragment>\n\tgl_FragColor.rgb *= uK;'); };
  m.customProgramCacheKey = () => 'glow' + minPx + '_' + maxPx; return m;   // sonst teilen sich alle Lichter das erste Programm
}
const LIGHTK = { value: 1 };
const BRIGHT = { b: { value: 1 }, s: { value: 1 } }, LM = glowMat(4.6, 3.2, 17), PAM = glowMat(5, 7, 30, BRIGHT, T.NormalBlending), DLM = glowMat(8, 8, 34, BRIGHT);
function pts(list, mat) { const n = list.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), k = new T.Color();
  list.forEach((l, i) => { p.set([l[0], l[1], l[2]], 3 * i); k.setHex(l[3]); c.set([k.r, k.g, k.b], 3 * i); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
  const o = new T.Points(g, mat); o.renderOrder = 8; o.frustumCulled = false; return o; }

