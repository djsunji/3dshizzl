// Umgebungen: Gewitterhimmel mit Volumenwolken (Flugzeug), Vorfeld, Prüfhalle (aus struktur/src/js/25-welt.js).

/* ---------- Himmel in einem Schattierer: Wolkendecke oben, Wolkenmeer oder Horizont unten, leuchtet beim Blitz ---------- */
const SUN = V(0.45, 0.62, 0.64).normalize();
const skyU = { uDark: { value: 0 }, uFly: { value: 0 }, uFlash: { value: 0 }, uFd: { value: V(0.5, 0.6, 0.2).normalize() }, uMode: { value: 0 }, uSun: { value: SUN } };
const SKY = new T.Mesh(new T.SphereGeometry(3000, 48, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `varying vec3 vD; uniform vec3 uSun, uFd; uniform float uDark, uFly, uFlash, uMode;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vD), c;
  if (uMode > 1.5) {                                                    // heiterer Himmel hinter der Schnittwolke
    c = mix(vec3(0.60, 0.72, 0.84), vec3(0.10, 0.25, 0.52), 1.0 - exp(-max(d.y, 0.0) * 3.0)); c = mix(c, c * vec3(0.10, 0.13, 0.22), uDark);
  } else {
    vec3 lo = vec3(0.23, 0.29, 0.38), hi = vec3(0.055, 0.075, 0.115), band = vec3(0.46, 0.50, 0.55);
    float t = 1.0 / (abs(d.y) + 0.14); vec2 g = d.xz * t * (d.y > 0.0 ? 1.1 : 1.6) + vec2(uFly * (d.y > 0.0 ? 0.5 : 1.0), d.y > 0.0 ? 0.0 : 9.0);
    float w = fb(g + 0.6 * vec2(fb(g * 0.7 + 1.7), fb(g * 0.7 + 8.1))), e = fb(g * 3.1 + 5.0), k = smoothstep(0.22, 0.78, w * 0.8 + e * 0.25);
    c = d.y > 0.0 ? mix(hi, lo, k) : mix(vec3(0.10, 0.13, 0.18), vec3(0.30, 0.36, 0.44), k);
    if (uMode > 0.5 && d.y < 0.0) c = vec3(0.20, 0.23, 0.24);
    c = mix(c, band, exp(-abs(d.y) * 9.0) * 0.85);
    c = mix(c, c * vec3(0.16, 0.19, 0.30), uDark);
    float fl = pow(max(dot(d, uFd), 0.0), 3.0) * 0.8 + 0.2; c += vec3(0.42, 0.45, 0.72) * uFlash * fl * (0.25 + 0.75 * k);
  }
  gl_FragColor = vec4(c, 1.0);
  #include <encodings_fragment>
}` }));
SKY.renderOrder = -10; SKY.frustumCulled = false; scene.add(SKY);
themeHooks.push(d => { skyU.uDark.value = d ? 0.8 : 0; });

/* ---------- Wolken: echte Volumen (gemeinsam/volumenwolken.js), ziehen nach hinten vorbei ---------- */
const cloudFix = v => { v.material.fragmentShader = v.material.fragmentShader.replace('#include <tonemapping_fragment>\n#include <encodings_fragment>', 'gl_FragColor.rgb /= max(al, 0.001); gl_FragColor = linearToOutputTexel(vec4(gl_FragColor.rgb * 0.92, 1.0)); gl_FragColor = vec4(gl_FragColor.rgb * al, al);'); v.mesh.raycast = () => {}; return v; };
const CLU = { uOp: { value: 0.96 }, uDark: { value: 0 }, uFlash: { value: 0 }, uTint: { value: new T.Color(0.42, 0.46, 0.54) }, uSun: { value: SUN.clone() } };
const CLOUDS = (() => {
  const forms = [], g = group(scene), items = [];
  for (let f = 0; f < 3; f++) {
    const L = [], s = 40 + 14 * f;
    for (let k = 0; k < 16 + f * 3; k++) { const u = k / (15 + f * 3), a = rnd() * TAU, d = s * (1 - 0.6 * u) * Math.sqrt(rnd()), r = s * (0.46 - 0.2 * u) * (0.8 + 0.4 * rnd()); L.push([Math.cos(a) * d * 1.8, r * 0.4 + s * 0.7 * u * (0.7 + 0.5 * rnd()), Math.sin(a) * d, r * 1.4, r * 0.9, r * 1.1, clamp(0.1 + 0.7 * Math.pow(u, 0.7), 0.05, 1), 0]); }
    const v = makeVolumenWolke(T, L, { renderer, uniforms: CLU, steps: LOW ? 34 : 52, res: 48, colorChunks: true });
    if (!v) return { step() {}, g };                                  // ohne WebGL2: lieber keine Wolken als Kugeln
    forms.push(cloudFix(v));
  }
  // Orte so, dass keine Wolke zwischen Kamera und Flugzeug gerät: hinten, seitlich weit weg oder tief unten
  const P0 = [[-300, -20, -300], [90, 30, -340], [380, -60, -280], [-420, -90, 330], [40, -120, -230], [430, -130, 380], [-90, -160, 210], [240, -170, 160]];
  P0.forEach((p, i) => { const m = forms[i % 3].mesh.clone(); m.material.side = T.FrontSide; m.onBeforeRender = () => {}; m.renderOrder = -5; m.scale.setScalar(1.5); g.add(m); items.push({ m, p }); });
  themeHooks.push(d => { CLU.uDark.value = d ? 0.85 : 0; });
  let off = 0;
  return { g, step(dt) { off += dt * 22; for (const c of items) { const x = ((c.p[0] - off + 560) % 1120 + 1120) % 1120 - 560; c.m.position.set(x, c.p[1], c.p[2]); } } };
})();

/* ---------- Vorfeld ---------- */
const APRON = group(scene);
{
  const c = canvasTex(1024, 1024), g = c.g; g.fillStyle = '#8e9398'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const v = 140 + rnd() * 50 | 0; g.fillStyle = `rgba(${v},${v + 2},${v + 5},.28)`; g.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 3, 2); }
  g.strokeStyle = 'rgba(70,75,82,.55)'; g.lineWidth = 2; for (let i = 0; i <= 1024; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(6, 6);
  const f = mesh(new T.PlaneGeometry(360, 360), new T.MeshStandardMaterial({ map: c.t, roughness: 0.92, envMapIntensity: 0.4 }), APRON, [0, 0, 0], [-Math.PI / 2, 0, 0]); f.receiveShadow = true;
  const y = new T.MeshStandardMaterial({ color: lin('#f0bd23'), roughness: 0.8 });
  mesh(new T.PlaneGeometry(150, 0.3), y, APRON, [-58, 0.015, 0], [-Math.PI / 2, 0, 0]);
  const gr = new T.MeshStandardMaterial({ color: lin('#5c6e4e'), roughness: 1, envMapIntensity: 0.4 });
  mesh(new T.CircleGeometry(2480, 64), gr, APRON, [0, -0.2, 0], [-Math.PI / 2, 0, 0]);
  // Hügelkette am Horizont
  const pos = [], idx = [], n = 180; for (let i = 0; i <= n; i++) { const a = i / n * TAU, h = 60 + 70 * Math.sin(a * 5) * Math.sin(a * 3 + 1) + 45 * Math.sin(a * 13 + 2) + 18 * Math.sin(a * 31); pos.push(Math.cos(a) * 2300, -4, Math.sin(a) * 2300, Math.cos(a) * 2500, Math.max(12, h), Math.sin(a) * 2500); if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
  const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); hg.computeVertexNormals();
  const hm = new T.MeshBasicMaterial({ color: lin('#8fa9b8'), side: T.DoubleSide, toneMapped: false }); mesh(hg, hm, APRON);
  themeHooks.push(d => { hm.color.copy(lin(d ? '#1c2b40' : '#8fa9b8')); });
}

/* ---------- Prüfhalle ---------- */
const HALL = group(scene);
const HM = {};
{
  const W = 46, D = 30, H = 12;
  const c = canvasTex(1024, 1024), g = c.g; g.fillStyle = '#6f7780'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7000; i++) { const v = 95 + rnd() * 45 | 0; g.fillStyle = `rgba(${v},${v + 5},${v + 10},.2)`; g.fillRect(rnd() * 1024, rnd() * 1024, 3 + rnd() * 6, 2); }
  g.strokeStyle = 'rgba(50,58,68,.6)'; g.lineWidth = 3; for (let i = 0; i <= 1024; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(W / 8, D / 8);
  HM.floor = new T.MeshStandardMaterial({ map: c.t, roughness: 0.42, metalness: 0.05, envMapIntensity: 0.45 });
  const f = mesh(new T.PlaneGeometry(W, D), HM.floor, HALL, [0, 0, 0], [-Math.PI / 2, 0, 0]); f.receiveShadow = true;
  const y = mStd('#e9b51e', { roughness: 0.7 });
  for (const [w, d, x, z] of [[13, 0.1, 0, 3.6], [13, 0.1, 0, -3.6], [0.1, 7.3, -6.5, 0], [0.1, 7.3, 6.5, 0]]) mesh(new T.PlaneGeometry(w, d), y, HALL, [x, 0.006, z], [-Math.PI / 2, 0, 0]);
  // Wände: nur von innen sichtbar, damit die Kamera nie davor hängen bleibt
  const wc = canvasTex(512, 512), wg = wc.g; const gr = wg.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#c9d2dc'); gr.addColorStop(0.62, '#aeb9c6'); gr.addColorStop(0.63, '#1d3f77'); gr.addColorStop(0.67, '#1d3f77'); gr.addColorStop(0.675, '#8593a4'); gr.addColorStop(1, '#707e90'); wg.fillStyle = gr; wg.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 16) { wg.fillStyle = 'rgba(20,30,45,.13)'; wg.fillRect(i, 0, 3, 512); wg.fillStyle = 'rgba(255,255,255,.14)'; wg.fillRect(i + 4, 0, 3, 512); }
  wc.t.wrapS = T.RepeatWrapping; wc.t.repeat.set(5, 1);
  HM.wall = new T.MeshStandardMaterial({ map: wc.t, roughness: 0.85, envMapIntensity: 0.4 });
  mesh(new T.PlaneGeometry(W, H), HM.wall, HALL, [0, H / 2, -D / 2]); mesh(new T.PlaneGeometry(W, H), HM.wall, HALL, [0, H / 2, D / 2], [0, Math.PI, 0]);
  mesh(new T.PlaneGeometry(D, H), HM.wall, HALL, [-W / 2, H / 2, 0], [0, Math.PI / 2, 0]); mesh(new T.PlaneGeometry(D, H), HM.wall, HALL, [W / 2, H / 2, 0], [0, -Math.PI / 2, 0]);
  HM.roof = mStd('#7d8a9a', { roughness: 0.9, envMapIntensity: 0.4 }); mesh(new T.PlaneGeometry(W, D), HM.roof, HALL, [0, H, 0], [Math.PI / 2, 0, 0]);
  const st = mStd('#4b5868', { roughness: 0.6, metalness: 0.4 }), cols = [], beam = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), st, 18 + 9 * 20), m4 = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), s = V(1, 1, 1); let k = 0;
  const put = (x, yy, z, a, b, cc, rx) => { p.set(x, yy, z); s.set(a, b, cc); q.setFromAxisAngle(V(1, 0, 0), rx || 0); m4.compose(p, q, s); beam.setMatrixAt(k++, m4); };
  for (let i = 0; i < 9; i++) { const x = -W / 2 + 0.3 + i * (W - 0.6) / 8; put(x, H / 2, -D / 2 + 0.2, 0.3, H, 0.35);
    put(x, H - 0.35, 0, 0.18, 0.18, D); put(x, H - 1.35, 0, 0.18, 0.18, D); for (let j = 0; j < 18; j++) put(x, H - 0.85, -D / 2 + (j + 0.5) * D / 18, 0.09, 0.09, 1.92, (j % 2 ? 1 : -1) * 0.54); }
  beam.count = k; beam.frustumCulled = false; HALL.add(beam); void cols;
  HM.lamp = new T.MeshBasicMaterial({ color: new T.Color(2.4, 2.5, 2.7) });
  for (const x of [-15, -7.5, 0, 7.5, 15]) for (const z of [-7, 0, 7]) mesh(new T.BoxGeometry(5, 0.08, 0.45), HM.lamp, HALL, [x, H - 1.5, z]);
  // Tor, Schaltschränke, Leiter als Massstab
  const door = mesh(new T.PlaneGeometry(9, 8), mStd('#d5dbe2', { roughness: 0.7 }), HALL, [-14, 4, -D / 2 + 0.06]); void door;
  for (let i = 0; i < 9; i++) mesh(new T.PlaneGeometry(0.05, 8), st, HALL, [-18.5 + i * 1.125, 4, -D / 2 + 0.07]);
  for (let i = 0; i < 4; i++) { mesh(new T.BoxGeometry(0.9, 2, 0.6), mStd('#3c4a5c', { roughness: 0.5 }), HALL, [11 + i * 0.95, 1, -D / 2 + 0.5]).castShadow = true; mesh(new T.PlaneGeometry(0.5, 0.35), new T.MeshBasicMaterial({ color: lin(i % 2 ? '#1f9d5b' : '#1d6fe0') }), HALL, [11 + i * 0.95, 1.5, -D / 2 + 0.81]); }
  themeHooks.push(d => { HM.wall.color.setScalar(d ? 0.28 : 1); HM.floor.color.setScalar(d ? 0.34 : 1); HM.roof.color.copy(lin('#7d8a9a')).multiplyScalar(d ? 0.25 : 1); });
}
// Schrift auf einer Tafel in der Halle
function board(w, h, px, parent, pos, rot) {
  const c = canvasTex(px, Math.round(px * h / w)), g = group(parent, pos); if (rot) g.rotation.set(...rot);
  const b = mesh(new T.BoxGeometry(w + 0.06, h + 0.06, 0.05), mStd('#27313d', { roughness: 0.5, metalness: 0.4 }), g); b.castShadow = true;
  mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), g, [0, 0, 0.027]);
  let key = null;
  return { g, draw(k, fn) { if (k === key) return; key = k; c.g.setTransform(1, 0, 0, 1, 0, 0); c.g.clearRect(0, 0, c.c.width, c.c.height); fn(c.g, c.c.width, c.c.height); c.t.needsUpdate = true; dirty = true; } };
}
