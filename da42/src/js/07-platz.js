/* Diamond DA42, Teil 07: Umgebung. Das Flugzeug bleibt im Ursprung, die Welt bewegt sich: ein Flugplatz mit Vorfeld, Rollweg, Piste, Hangar und
   Tankstelle, im Flug Felder und Wälder, am Horizont Hügel und Alpen, dazu echte Volumenwolken. Der Boden wird im Schattierer gezeichnet und
   zieht mit E.x vorbei. Dunkle Seite: Abenddämmerung; durchsichtige Haut: dunklere Umgebung. */
const ENV = new T.Group(); scene.add(ENV);                    // alles, was mit dem Boden verbunden ist (Lage: −x, −h)
let envSeed = 4242;
const erand = () => { envSeed = (envSeed + 0x6D2B79F5) | 0; let t = Math.imul(envSeed ^ (envSeed >>> 15), 1 | envSeed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ENVMATS = [];
function envMat(o, basic) { const m = basic ? new T.MeshBasicMaterial(o) : new T.MeshStandardMaterial(Object.assign({ roughness: 0.9, metalness: 0, envMapIntensity: 0.5 }, o)); m.userData.c0 = m.color.clone(); ENVMATS.push(m); return m; }
const rep = (t, x, y) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 8; t.needsUpdate = true; return t; };
function noisy(g, W, H, k) { const id = g.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (erand() - 0.5) * k; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); }

/* ---------- Himmel ---------- */
const SUN = sun.position.clone().normalize();
const skyU = { uSun: { value: SUN }, uDark: { value: 0 } };
const GLN = 'float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\nfloat vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }\nfloat fb(vec2 p){ return vn(p) * 0.5 + vn(p * 2.03 + 7.1) * 0.25 + vn(p * 4.1 + 3.7) * 0.125 + vn(p * 8.3 + 1.3) * 0.0625; }\nconst vec3 HOR = vec3(0.60, 0.74, 0.88);\nvec3 dusk(vec3 c, float k){ return mix(c, c * vec3(0.12, 0.17, 0.30), k); }\n';
const sky = new T.Mesh(new T.SphereGeometry(100, 48, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = (projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0)).xyww; }',
  fragmentShader: 'varying vec3 vD; uniform vec3 uSun; uniform float uDark;\n' + GLN + `void main(){
  vec3 d = normalize(vD); float up = max(d.y, 0.0);
  vec3 c = mix(HOR, vec3(0.085, 0.24, 0.56), 1.0 - exp(-up * 3.6));
  float ci = fb(d.xz / (abs(d.y) + 0.12) * vec2(1.1, 3.2)); c = mix(c, vec3(0.90, 0.93, 0.97), smoothstep(0.54, 0.82, ci) * 0.35 * smoothstep(0.06, 0.32, d.y));
  float sd = max(dot(d, uSun), 0.0); c += vec3(1.0, 0.86, 0.62) * (pow(sd, 900.0) * 3.0 + pow(sd, 20.0) * 0.12) * (1.0 - uDark);
  gl_FragColor = vec4(dusk(c, uDark), 1.0);
  #include <encodings_fragment>
}` }));
sky.renderOrder = -20; sky.frustumCulled = false; sky.raycast = function () {}; scene.add(sky);

/* ---------- Boden: Wiese in der Nähe, Felder, Waldstücke und ein Fluss in der Ferne ---------- */
const GR = 7000, groundU = { uDark: skyU.uDark, uOff: { value: new T.Vector2() }, uPort: { value: 1 } };
const ground = new T.Mesh(new T.CircleGeometry(GR, 96), new T.ShaderMaterial({
  uniforms: groundU, depthWrite: false,
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying vec3 vW; uniform vec2 uOff; uniform float uDark, uPort;\n' + GLN + `void main(){
  vec2 g = vW.xz + uOff; float D = distance(vW, cameraPosition), fw = length(fwidth(g));
  vec2 p = g / 1000.0;
  vec2 cell = floor(p * vec2(3.4, 5.2) + vn(p * 2.1) * 0.7); float r = h2(cell);
  vec3 f = mix(vec3(0.115, 0.215, 0.050), vec3(0.42, 0.37, 0.135), r * r); f = mix(f, vec3(0.20, 0.27, 0.095), smoothstep(0.35, 0.65, vn(p * 17.0)) * 0.4);
  f *= 0.94 + 0.12 * step(0.5, fract((g.x * (r - 0.5) + g.y * (1.0 - r)) / 14.0)) * smoothstep(9.0, 2.0, fw);
  float port = smoothstep(190.0, 120.0, length(vec2(max(abs(g.x - 180.0) - 640.0, 0.0), g.y + 45.0))) * uPort;
  vec3 lawn = vec3(0.135, 0.215, 0.062) * (0.82 + 0.36 * vn(g * 0.35));
  f = mix(f, lawn, port);
  float wood = smoothstep(0.53, 0.56, fb(p * 1.1 + 4.0)) * (1.0 - port); f = mix(f, vec3(0.035, 0.085, 0.036) * (0.7 + 0.7 * vn(p * 60.0)), wood);
  float river = abs(fb(p * 0.33 + 11.3) - 0.46); f = mix(f, vec3(0.13, 0.24, 0.33), smoothstep(0.0065, 0.0045, river) * (1.0 - port));
  float road = abs(fract(p.y * 0.8 + 0.13 + 0.03 * sin(p.x * 3.0)) - 0.5); f = mix(f, vec3(0.30, 0.31, 0.32), smoothstep(0.0042, 0.0034, road) * (1.0 - port));
  float k = smoothstep(0.5, 0.05, fw); f *= 1.0 + k * (0.55 * (vn(g * vec2(21.0, 17.0)) - 0.5) + 0.3 * (vn(g * vec2(63.0, 71.0)) - 0.5));
  f = mix(f, HOR, (1.0 - exp(-D / 5600.0)) * 0.92);
  gl_FragColor = vec4(dusk(f, uDark), 1.0);
  #include <encodings_fragment>
}`, extensions: { derivatives: true } }));
ground.rotation.x = -PI / 2; ground.renderOrder = -15; ground.frustumCulled = false; ground.raycast = function () {}; scene.add(ground);

/* ---------- Horizont: Hügel und Alpen ---------- */
(function () {
  const W = 4096, H = 512, fr = (u, t) => t.reduce((s, q) => s + q[1] * Math.sin(TAU * q[0] * u + q[2]), 0);
  const tex = canvasTex(W, H, g => {
    const band = (fn, cTop, cBot, yTop) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 2) g.lineTo(x, H - fn(x / W) * H); g.lineTo(W, H); g.closePath(); const gr = g.createLinearGradient(0, yTop * H, 0, H); gr.addColorStop(0, cTop); gr.addColorStop(1, cBot); g.fillStyle = gr; g.fill(); };
    const ALP = 0.86, AW = 0.2, alps = u => { const t = Math.abs(mod(u - ALP + 0.5, 1) - 0.5) / AW; if (t >= 1) return 0.1; const e = Math.pow(1 - t * t, 0.7); return 0.1 + e * (0.26 + fr(u, [[29, 0.05, 0.4], [53, 0.035, 1.9], [97, 0.02, 2.7], [11, 0.04, 1.1]]) + 0.025 * Math.abs(fr(u, [[173, 1, 0.3]]))); };
    band(alps, '#a9bccf', '#b4c8dc', 0.4);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(245,248,251,.95)'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 4) { const u = x / W; g.lineTo(x, H - (0.36 + 0.018 * Math.sin(TAU * 61 * u) + 0.012 * Math.sin(TAU * 137 * u)) * H); } g.lineTo(W, 0); g.closePath(); g.fill(); g.restore();
    band(u => 0.17 + fr(u, [[2, 0.03, 0.3], [5, 0.022, 2.2], [9, 0.012, 1.3], [17, 0.007, 0.2]]), '#93abb5', '#b0c5d8', 0.62);
    band(u => 0.1 + fr(u, [[3, 0.014, 1], [7, 0.01, 2.5], [13, 0.006, 0.7]]), '#8da69f', '#b0c5d8', 0.82);
    const gr = g.createLinearGradient(0, H * 0.9, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(0, H * 0.9, W, H * 0.1);
  });
  const m = new T.Mesh(new T.CylinderGeometry(6000, 6000, 1150, 128, 1, true), envMat({ map: tex, transparent: true, side: T.BackSide, depthWrite: false, toneMapped: false }, true));
  m.position.y = 575; m.renderOrder = -14; m.raycast = function () {}; ENV.add(m);
})();

/* ---------- Flugplatz: Vorfeld um den Ursprung, Piste 09/27 parallel zur x-Achse bei z = RWZ, Hangar hinter dem Flugzeug ---------- */
const PORT = new T.Group(); ENV.add(PORT);
const RWZ = -70, RW0 = -470, RW1 = 830;
function addFlat(w, d, x, z, mat, ro, y) { const m = new T.Mesh(new T.PlaneGeometry(w, d), mat); m.rotation.x = -PI / 2; m.position.set(x, y || 0, z); mat.depthWrite = false; m.renderOrder = ro; PORT.add(m); return m; }
function addBox(w, h, d, mat, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); PORT.add(m); return m; }
const aspTex = canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#5c5f62'; g.fillRect(0, 0, W, H); noisy(g, W, H, 30); for (let i = 0; i < 18; i++) { g.fillStyle = erand() < 0.6 ? 'rgba(22,24,27,.04)' : 'rgba(160,162,160,.04)'; g.beginPath(); g.ellipse(erand() * W, erand() * H, 12 + erand() * 50, 8 + erand() * 30, erand() * PI, 0, TAU); g.fill(); } });
let WINMAT = null;
(function () {
  const asph = (w, d, x, z, ro) => addFlat(w, d, x, z, envMat({ map: rep(aspTex.clone(), w / 5, d / 5), roughness: 0.95 }), ro || -13), yel = envMat({ color: 0xe8b92a }), wht = envMat({ color: 0xeceeec });
  asph(74, 46, -6, 2); asph(12, 42, 24, -38); asph(RW1 - RW0, 23, (RW0 + RW1) / 2, RWZ);
  /* Marken: Einrolllinie, Rollhalt, Pistenschwellen, Mittellinie, Rand */
  addFlat(34, 0.15, 7, 0, yel, -12); addFlat(0.15, 46, 24, -23, yel, -12); addFlat(0.3, 2.2, 1.35, 0, yel, -12); [-50.2, -50.8].forEach(z => addFlat(11.5, 0.3, 24, z, yel, -12)); for (let i = 0; i < 6; i++) addFlat(1.1, 0.3, 19.2 + i * 1.9, -51.6, yel, -12);
  const dash = new T.InstancedMesh(new T.PlaneGeometry(30, 0.45), wht, 21), m4 = new T.Matrix4(), rot = new T.Matrix4().makeRotationX(-PI / 2); for (let i = 0; i < 21; i++) dash.setMatrixAt(i, m4.makeTranslation(RW0 + 105 + i * 50, 0, RWZ).multiply(rot)); wht.depthWrite = false; dash.renderOrder = -11; dash.frustumCulled = false; PORT.add(dash);
  [-11, 11].forEach(z => addFlat(RW1 - RW0, 0.45, (RW0 + RW1) / 2, RWZ + z, wht, -11)); [RW0 + 12, RW1 - 12].forEach(x => { for (let i = 0; i < 8; i++) addFlat(18, 1.5, x + (x < 0 ? 6 : -6), RWZ - 9.1 + i * 2.6, wht, -11); });
  const num = t => envMat({ map: canvasTex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = '#eceeec'; g.font = '700 200px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H / 2 + 8); }), transparent: true });
  const n1 = addFlat(10, 14, RW0 + 45, RWZ, num('09'), -11); n1.rotation.z = -PI / 2; const n2 = addFlat(10, 14, RW1 - 45, RWZ, num('27'), -11); n2.rotation.z = PI / 2;
  /* Randfeuer */
  const lamp = envMat({ color: 0xfff2cc, emissive: 0xffdf9a, emissiveIntensity: 0.7 }), NL = 46, li = new T.InstancedMesh(new T.CylinderGeometry(0.1, 0.13, 0.35, 8), lamp, NL); for (let i = 0; i < NL; i++) li.setMatrixAt(i, m4.makeTranslation(RW0 + Math.floor(i / 2) * 59, 0.17, RWZ + (i % 2 ? 13 : -13))); li.frustumCulled = false; PORT.add(li);
  /* Hangar hinter dem Flugzeug, Tor zum Vorfeld (+x) */
  const ribs = (g, W, H, base, step) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += step) { const gr = g.createLinearGradient(x, 0, x + step, 0); gr.addColorStop(0, 'rgba(0,0,0,.1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.13)'); gr.addColorStop(1, 'rgba(0,0,0,.1)'); g.fillStyle = gr; g.fillRect(x, 0, step, H); } };
  const wall = envMat({ map: rep(canvasTex(512, 128, (g, w, h) => { ribs(g, w, h, '#c9cdd1', 8); noisy(g, w, h, 8); }), 2, 1) }), roof = envMat({ color: 0x59646c, roughness: 0.7, side: T.DoubleSide });
  const front = envMat({ map: canvasTex(2048, 512, (g, w, h) => {
    const m = w / 30, k = h / 7, y = v => h - v * k; ribs(g, w, h, '#c9cdd1', 0.2 * m); g.fillStyle = '#939ba3'; g.fillRect(4 * m, y(5.4), 22 * m, h);
    for (let i = 0; i < 6; i++) { const x = (4 + 22 / 6 * i) * m; for (let q = 0; q < 18; q++) { g.fillStyle = q % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.08)'; g.fillRect(x + q * 0.2 * m, y(5.4), 0.1 * m, h); } g.fillStyle = '#5b636b'; g.fillRect(x - 2, y(5.4), 4, h); }
    g.fillStyle = '#26415f'; g.font = '700 ' + (0.8 * k | 0) + 'px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FLIGHT TRAINING', 15 * m, y(6.25)); noisy(g, w, h, 8); }) });
  addBox(18, 7, 30, [front, wall, wall, wall, wall, wall], -54, 3.5, 6);
  const rg = new T.BufferGeometry(), a = [-63.5, 6.95, -9.5], b = [-44.5, 6.95, -9.5], c = [-44.5, 9.2, 6], d = [-63.5, 9.2, 6], e = [-63.5, 6.95, 21.5], f = [-44.5, 6.95, 21.5];
  rg.setAttribute('position', new T.Float32BufferAttribute([a, b, c, a, c, d, d, c, f, d, f, e, [-45, 6.95, -9], [-45, 6.95, 21], [-45, 9.2, 6]].flat(), 3)); rg.computeVertexNormals(); PORT.add(new T.Mesh(rg, roof));
  /* Büro mit Fenstern, Jet-A-1-Tankstelle */
  const win = (g, W, H, fill) => { for (let i = 0; i < 6; i++) { g.fillStyle = fill; g.fillRect(W * (0.05 + i * 0.16), H * 0.3, W * 0.11, H * 0.4); } };
  WINMAT = envMat({ map: canvasTex(512, 128, (g, W, H) => { g.fillStyle = '#e6e1d5'; g.fillRect(0, 0, W, H); noisy(g, W, H, 10); win(g, W, H, '#33485c'); }), emissiveMap: canvasTex(512, 128, (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); win(g, W, H, '#ffcf8a'); }), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.8 });
  const flat = envMat({ color: 0xa7abaf }); addBox(9, 3.6, 16, [WINMAT, WINMAT, flat, flat, WINMAT, WINMAT], -49, 1.8, 36);
  const con = envMat({ color: 0xb9bbb8 }), blk = envMat({ color: 0x20262c, roughness: 0.6 }), lab = envMat({ map: canvasTex(128, 256, (g, W, H) => { g.fillStyle = '#f2f2f0'; g.fillRect(0, 0, W, H); g.fillStyle = '#111'; g.fillRect(0, 0, W, H * 0.3); g.fillStyle = '#fff'; g.font = '700 34px Arial'; g.textAlign = 'center'; g.fillText('JET', W / 2, H * 0.13); g.fillText('A-1', W / 2, H * 0.26); }) });
  addBox(3, 0.12, 2, con, -34, 0.06, -19); addBox(0.7, 1.7, 0.6, [lab, blk, blk, blk, lab, blk], -34, 0.95, -19);
  /* Windsack */
  const pm = new T.Mesh(new T.CylinderGeometry(0.045, 0.07, 6, 10), envMat({ color: 0xdfe3e6, roughness: 0.5, metalness: 0.3 })); pm.position.set(52, 3, -48); PORT.add(pm);
  const sg = new T.CylinderGeometry(0.36, 0.14, 2.6, 18, 1, true); sg.rotateZ(PI / 2); sg.translate(-1.3, 0, 0);
  const sock = new T.Mesh(sg, envMat({ map: canvasTex(32, 256, (g, W, H) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#f4f4f2' : '#e0461f'; g.fillRect(0, i * H / 5, W, H / 5); } }), side: T.DoubleSide })); sock.position.set(52, 5.75, -48); sock.rotation.z = 0.2; PORT.add(sock);
  /* Bäume: gekreuzte Bilder, abseits von Piste und An- und Abflug */
  const treeTex = kind => canvasTex(256, 384, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.fillStyle = '#4a3726'; g.fillRect(W / 2 - 7, H * 0.8, 14, H * 0.2);
    for (let i = 0; i < 5200; i++) { const v = Math.pow(erand(), 0.8); let x, y, hw;
      if (kind) { y = H * (0.03 + 0.9 * v); hw = W * 0.42 * (0.06 + 0.94 * v) * (0.72 + 0.28 * Math.abs(Math.sin(v * 30))); } else { y = H * (0.05 + 0.8 * v); hw = W * 0.46 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.48) / 0.54, 2))) * (0.82 + 0.18 * Math.sin(v * 17 + 1)); }
      x = W / 2 + (erand() * 2 - 1) * hw; const l = 13 + erand() * 13 + (x - W / 2) / W * 14 - v * 5; g.fillStyle = 'hsl(' + (kind ? 128 + erand() * 22 : 88 + erand() * 26) + ',' + (28 + erand() * 18) + '%,' + l + '%)'; g.beginPath(); g.ellipse(x, y, 3 + erand() * 5, 2 + erand() * 4, erand() * 3, 0, TAU); g.fill(); }
  });
  const cross = new T.BufferGeometry(); { const p = [], uv = [], n = [], ix = []; [[1, 0], [0.5, 0.866], [-0.5, 0.866]].forEach((d, k) => { const o = k * 4; [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(q => { p.push(d[0] * q[0] * 0.5, q[1] * 1.5, d[1] * q[0] * 0.5); uv.push((q[0] + 1) / 2, q[1]); n.push(0.35, 0.85, 0.3); }); ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }); cross.setAttribute('position', new T.Float32BufferAttribute(p, 3)); cross.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); cross.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); cross.setIndex(ix); }
  [0, 1].forEach(kind => {
    const N = 260, im = new T.InstancedMesh(cross, envMat({ map: treeTex(kind), alphaTest: 0.4, side: T.DoubleSide }, true), N), q = new T.Quaternion(); let i = 0;
    while (i < N) { const back = erand() < 0.6, x = back ? -560 + erand() * 1500 : -520 + erand() * 1300, z = back ? -170 - Math.pow(erand(), 1.5) * 120 : 62 + erand() * 110; const s = (kind ? 7 : 6) + erand() * 6; q.setFromAxisAngle(_Y, erand() * PI); m4.compose(V(x, -0.15, z), q, V(s * (kind ? 0.75 : 0.95), s, s * (kind ? 0.75 : 0.95))); im.setMatrixAt(i++, m4); }
    im.frustumCulled = false; PORT.add(im);
  });
  PORT.traverse(o => { o.raycast = function () {}; });
})();
/* weicher Schatten: Rumpf, Flügel, Motorgondeln, Leitwerk; wandert mit der Höhe von der Sonne weg und wird blasser */
const shadow = (function () {
  const s = document.createElement('canvas'); s.width = s.height = 512; const y = s.getContext('2d'), k = 512 / 16; y.shadowColor = 'rgba(0,0,0,.75)'; y.shadowOffsetX = 2000; y.fillStyle = '#000'; const X = x => 256 + (x + 2) * k - 2000, el = (x, z, a, b, bl) => { y.shadowBlur = bl; y.beginPath(); y.ellipse(X(x), 256 + z * k, a * k, b * k, 0, 0, TAU); y.fill(); };
  el(0.4, 0, 2.1, 0.5, 16); el(-3, 0, 3.0, 0.14, 14); el(-0.35, 0, 0.42, 6.5, 14); el(-5.7, 0, 0.35, 1.5, 14); [1, -1].forEach(q => { el(0.3, q * 1.72, 1.0, 0.28, 14); el(-0.25, q * 1.475, 0.2, 0.09, 5); }); el(1.5, 0, 0.18, 0.07, 5);
  const m = new T.Mesh(new T.PlaneGeometry(16, 16), new T.MeshBasicMaterial({ map: new T.CanvasTexture(s), transparent: true, depthWrite: false, opacity: 0.75, toneMapped: false })); m.rotation.x = -PI / 2; m.position.x = -2; const g = new T.Group(); g.add(m); m.renderOrder = -10; m.raycast = function () {}; scene.add(g); g.m = m; return g;
})();

/* ---------- Wolken: echte Volumen. Ohne WebGL2 lieber keine Wolken als Kugeln. ---------- */
const CLOUDS = (function () {
  const U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, forms = [], items = [], g = new T.Group(); scene.add(g);
  for (let f = 0; f < 3; f++) {
    const L = [], s = 34 + 12 * f; for (let k = 0; k < 15 + f * 3; k++) { const u = k / (14 + f * 3), a = erand() * TAU, d = s * (1 - 0.65 * u) * Math.sqrt(erand()), r = s * (0.44 - 0.2 * u) * (0.8 + 0.4 * erand()); L.push([Math.cos(a) * d * 1.5, r * 0.4 + s * 0.7 * u * (0.7 + 0.5 * erand()), Math.sin(a) * d, r * 1.3, r * 0.9, r * 1.1, clamp(0.15 + 0.8 * Math.pow(u, 0.7), 0.05, 1), 0]); }
    let v = null; try { v = makeVolumenWolke(T, L, { renderer: renderer, uniforms: U, steps: TOUCH ? 36 : 56, res: 48, colorChunks: true }); } catch (e) { v = null; }
    if (!v) return { g: g, items: [], U: U };
    v.mesh.raycast = function () {}; v.material.fragmentShader = v.material.fragmentShader.replace('#include <tonemapping_fragment>\n#include <encodings_fragment>', 'gl_FragColor.rgb /= max(al, 0.001); gl_FragColor = linearToOutputTexel(vec4(gl_FragColor.rgb * 0.92, 1.0)); gl_FragColor = vec4(gl_FragColor.rgb * al, al);'); forms.push(v);
  }
  /* Orte: weit weg vom Flugzeug (x, Höhe über dem Boden, z, Grösse) */
  [[-900, 560, -1500, 5], [500, 640, -1750, 6], [1500, 600, -900, 5], [-1700, 640, -500, 6], [1300, 620, 900, 5], [-600, 580, 1500, 5], [500, 660, 1800, 6], [-1500, 600, 1000, 5]].forEach((p, i) => { const m = forms[i % 3].mesh.clone(); m.material.side = T.FrontSide; m.onBeforeRender = function () {}; m.raycast = function () {}; m.renderOrder = -9; m.scale.setScalar(p[3]); g.add(m); items.push({ m: m, p: p }); });
  return { g: g, items: items, U: U };
})();

/* ---------- Bewegung der Welt: x, z Ort über dem Platz, h Höhe (im Bild höchstens 1000 m), port: der Flugplatz ist in der Nähe ---------- */
function moveWorld(x, z, h, port) {
  const hs = h < 700 ? h : 700 + 300 * (1 - Math.exp(-(h - 700) / 900)); ENV.position.set(0, -hs, 0); PORT.position.set(-x, 0, -z); PORT.visible = port;
  ground.position.y = -hs - 0.004; groundU.uOff.value.set(x, z); groundU.uPort.value = port ? 1 : 0;
  const k = hs / SUN.y; shadow.visible = hs < 150; shadow.position.set(-SUN.x * k, -hs, -SUN.z * k); shadow.m.material.opacity = 0.75 / (1 + hs * 0.05);
  CLOUDS.items.forEach(c => { c.m.position.set(mod(c.p[0] - x * 0.9 + 2200, 4400) - 2200, c.p[1] + 350 - hs, c.p[2]); });
}

/* ---------- Tageszeit ---------- */
let skyNow = '';
function paintSky(redraw, skin) {
  const th = document.documentElement.getAttribute('data-theme'), dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const xr = Math.round(sstep(0.75, 0.25, skin == null ? 1 : skin) * 20) / 20, d = Math.max(dark ? 0.86 : 0, xr * 0.86), key = d + '/' + dark; if (key === skyNow) return; skyNow = key;
  skyU.uDark.value = d; CLOUDS.U.uDark.value = d; CLOUDS.U.uOp.value = 0.95 * (1 - 0.7 * xr); const k = 1 - 0.76 * d; ENVMATS.forEach(m => m.color.copy(m.userData.c0).multiplyScalar(k)); WINMAT.emissiveIntensity = dark && !xr ? 1.2 : 0;
  if (redraw) dirty = true;
}
paintSky(false, 1);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => paintSky(true, S.skin));
new MutationObserver(() => paintSky(true, S.skin)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
moveWorld(0, 0, 0, true);
