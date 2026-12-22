// Umgebungen: Regenhimmel, Vorfeld, Halle. Übernommen aus blitzschlag/src/js/25-welt.js (dort aus struktur/).

const SUN = V(0.45, 0.62, 0.64).normalize();
/* ---------- Himmel: uMode 0 Regenhimmel (geschlossene Decke), 1 heiter ---------- */
const skyU = { uDark: { value: 0 }, uMode: { value: 1 }, uFly: { value: 0 } };
const SKY = new T.Mesh(new T.SphereGeometry(3000, 48, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, toneMapped: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `varying vec3 vD; uniform float uDark, uMode, uFly;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= 0.5; } return s; }
void main(){ vec3 d = normalize(vD), c; float y = max(d.y, 0.0);
  if (uMode > 0.5) c = mix(vec3(0.62, 0.74, 0.86), vec3(0.16, 0.33, 0.62), 1.0 - exp(-y * 3.0));
  else { vec2 g = d.xz / (y + 0.16) + vec2(uFly, 0.0); float w = fb(g + 0.7 * vec2(fb(g * 0.7 + 1.7), fb(g * 0.7 + 8.1))); c = mix(vec3(0.17, 0.20, 0.25), vec3(0.42, 0.47, 0.53), smoothstep(0.25, 0.75, w)); c = mix(c, vec3(0.40, 0.45, 0.50), exp(-y * 7.0)); }
  gl_FragColor = vec4(mix(c, c * vec3(0.10, 0.13, 0.21), uDark), 1.0);
  #include <encodings_fragment>
}` }));
SKY.renderOrder = -10; SKY.frustumCulled = false; scene.add(SKY);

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
