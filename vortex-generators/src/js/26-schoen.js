// Aussehen: eigene Landschaft, Spiegelung für den Himmel, aufgewertete Halle, Blech mit Fugen und Nieten, Rippe am Schnitt.

/* ---------- Spiegelung am Himmel: heller Himmel, Sonne, grünes Land (in der Halle bleibt das Studio) ---------- */
const ENV = { hall: scene.environment, sky: null };
function makeSkyEnv() {
  const es = new T.Scene(), g = new T.SphereGeometry(40, 48, 32), p = g.attributes.position, c = new Float32Array(p.count * 3), a = [0.62, 0.72, 0.84], b = [0.16, 0.34, 0.72], e = [0.20, 0.25, 0.17]; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 40; for (let k = 0; k < 3; k++) c[i * 3 + k] = h > 0 ? lerp(a[k], b[k], 1 - Math.exp(-h * 3)) : lerp(a[k], e[k], 1 - Math.exp(h * 9)); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }))); const s = new T.Mesh(new T.SphereGeometry(3.2, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(26, 23, 18) })); s.position.copy(SUN).multiplyScalar(36); es.add(s);
  const pm = new T.PMREMGenerator(renderer); ENV.sky = pm.fromScene(es, 0.02).texture; pm.dispose();
}
makeSkyEnv(); cv.addEventListener('webglcontextrestored', () => { ENV.hall = scene.environment; makeSkyEnv(); useEnv(ENV.on); });
function useEnv(hall) { ENV.on = hall; scene.environment = hall ? ENV.hall : ENV.sky; HFOG.density = hall ? 0.017 : 0; }
const HFOG = scene.fog = new T.FogExp2(0xffffff, 0); themeHooks.push(d => { HFOG.color.copy(lin(d ? '#0b1322' : '#b4c2d2')); });

/* ---------- Blech: Fugen und Nieten nach dem Ort auf dem Bauteil ---------- */
const PANEL = `
float th(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float tn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(th(i), th(i + vec2(1, 0)), f.x), mix(th(i + vec2(0, 1)), th(i + vec2(1, 1)), f.x), f.y); }
float ln(float d, float w){ float a = fwidth(d) + 1e-5; return (1.0 - smoothstep(w, w + a, abs(d))) * clamp(w * 3.0 / a, 0.0, 1.0); }
float rv(float d, float s, float g, float r){ vec2 q = vec2(d, (fract(s / g) - 0.5) * g); float a = max(fwidth(d), fwidth(s)) + 1e-5; return (1.0 - smoothstep(r, r + a, length(q))) * clamp(r * 2.0 / a, 0.0, 1.0); }
`;
function panelMat(col, code, o, un) {
  const m = new T.MeshPhysicalMaterial(Object.assign({ color: lin(col), metalness: 0.12, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.22, side: T.DoubleSide }, o));
  m.onBeforeCompile = s => { Object.assign(s.uniforms, un || {}); s.vertexShader = 'varying vec3 vPp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPp = position;'); const u = Object.keys(un || {}).map(k => 'uniform vec4 ' + k + ';').join('\n'); s.fragmentShader = 'varying vec3 vPp;\n' + u + PANEL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 p = vPp; float k = 1.0; ' + code + ' diffuseColor.rgb *= k; }'); };
  m.customProgramCacheKey = () => code; return m;
}
/* ---------- Schnittfläche: Haut, Holme, Rippe mit Erleichterungslöchern. P: Umriss in Metern, X0 … X1, Y0 … Y1 Ausschnitt ---------- */
function ribTexture(P, X0, X1, Y0, Y1) {
  const w = 2048, k = w / (X1 - X0), h = Math.ceil((Y1 - Y0) * k), c = canvasTex(w, h), g = c.g, X = x => (x - X0) * k, Y = y => (Y1 - y) * k, at = x => { let a = -9, b = 9; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) { const y = lerp(p[1], q[1], (x - p[0]) / (q[0] - p[0])); a = Math.max(a, y); b = Math.min(b, y); } } return [a, b]; };
  const path = () => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); };
  g.fillStyle = '#93a5ba'; g.fillRect(0, 0, w, h); path(); g.save(); g.clip(); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a6687'); gr.addColorStop(1, '#2c4159'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sx = [lerp(X1, X0, 0.20), lerp(X1, X0, 0.66)], hole = (x, y, r) => { const q = g.createRadialGradient(X(x) + r * k * 0.2, Y(y) + r * k * 0.3, 0, X(x), Y(y), r * k); q.addColorStop(0, '#16222f'); q.addColorStop(1, '#0d1620'); g.beginPath(); g.arc(X(x), Y(y), r * k, 0, TAU); g.fillStyle = q; g.fill(); g.lineWidth = 0.007 * k; g.strokeStyle = '#7f98b4'; g.stroke(); g.lineWidth = 0.002 * k; g.strokeStyle = '#1d2b3a'; g.beginPath(); g.arc(X(x), Y(y), r * k + 0.005 * k, 0, TAU); g.stroke(); };
  for (const f of [0.09, 0.30, 0.405, 0.51, 0.59, 0.735, 0.80]) { const x = lerp(X1, X0, f), [a, b] = at(x), r = Math.min(0.062, (a - b) * 0.29); if (r > 0.012) hole(x, (a + b) / 2, r); }
  for (const x of sx) { const [a, b] = at(x), t = 0.012, l = g.createLinearGradient(X(x - t), 0, X(x + t), 0); l.addColorStop(0, '#8fa6c0'); l.addColorStop(0.5, '#dbe5ef'); l.addColorStop(1, '#7d93ad'); g.fillStyle = l; g.fillRect(X(x - t / 2), Y(a), t * k, (a - b) * k); g.fillStyle = '#b7c7d8'; g.fillRect(X(x - 0.035), Y(a) + 0.006 * k, 0.07 * k, 0.016 * k); g.fillRect(X(x - 0.035), Y(b) - 0.022 * k, 0.07 * k, 0.016 * k); }
  path(); g.lineWidth = 0.044 * k; g.strokeStyle = '#6d86a2'; g.stroke(); g.lineWidth = 0.022 * k; g.strokeStyle = '#e4ebf2'; g.stroke();
  g.fillStyle = 'rgba(20,32,46,.75)'; for (let f = 0.05; f < 0.90; f += 0.022) { const x = lerp(X1, X0, f), [a, b] = at(x); if (a - b < 0.05) continue; for (const y of [a - 0.0165, b + 0.0165]) { g.beginPath(); g.arc(X(x), Y(y), 0.0026 * k, 0, TAU); g.fill(); } }
  g.restore(); c.t.repeat.set(1 / (X1 - X0), 1 / (Y1 - Y0)); c.t.offset.set(-X0 / (X1 - X0), -Y0 / (Y1 - Y0)); c.t.needsUpdate = true; return c.t;
}

/* ---------- Halle: Boden mit Messplatz und Drehteller, hellere Wände, Lichtinseln ---------- */
{
  const W = 46, D = 30, w = LOW ? 1024 : 2048, k = w / W, h = Math.round(D * k), c = canvasTex(w, h), g = c.g, X = x => (x + W / 2) * k, Y = z => (z + D / 2) * k, box = (x0, z0, x1, z1) => g.rect(X(x0), Y(z0), (x1 - x0) * k, (z1 - z0) * k);
  g.fillStyle = '#5b6877'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = rnd() < 0.5 ? '255,255,255' : '10,20,32'; g.fillStyle = `rgba(${v},${0.008 + rnd() * 0.018})`; const r = (0.02 + rnd() * 0.04) * k; g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(20,30,42,.45)'; g.lineWidth = 0.02 * k; for (let x = -23; x <= 23; x += 4) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), h); g.stroke(); } for (let z = -15; z <= 15; z += 4) { g.beginPath(); g.moveTo(0, Y(z)); g.lineTo(w, Y(z)); g.stroke(); }
  // Messplatz zwischen Düse und Fänger
  g.fillStyle = 'rgba(28,62,108,.55)'; g.beginPath(); box(-9.0, -4.2, 4.2, 4.2); g.fill(); g.lineWidth = 0.09 * k; g.strokeStyle = '#e9b93a'; g.beginPath(); box(-9.0, -4.2, 4.2, 4.2); g.stroke();
  g.lineWidth = 0.03 * k; g.strokeStyle = 'rgba(235,242,250,.75)'; g.beginPath(); g.arc(X(0), Y(0), 1.5 * k, 0, TAU); g.stroke(); g.beginPath(); g.arc(X(0), Y(0), 1.15 * k, 0, TAU); g.fillStyle = 'rgba(16,30,50,.45)'; g.fill(); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, r0 = i % 6 ? 1.42 : 1.32; g.lineWidth = (i % 6 ? 0.012 : 0.024) * k; g.beginPath(); g.moveTo(X(Math.cos(a) * r0), Y(Math.sin(a) * r0)); g.lineTo(X(Math.cos(a) * 1.5), Y(Math.sin(a) * 1.5)); g.stroke(); }
  g.lineWidth = 0.025 * k; g.setLineDash([0.3 * k, 0.2 * k]); g.strokeStyle = 'rgba(235,242,250,.55)'; g.beginPath(); g.moveTo(X(-8.8), Y(0)); g.lineTo(X(-1.5), Y(0)); g.moveTo(X(1.5), Y(0)); g.lineTo(X(4), Y(0)); g.stroke(); g.setLineDash([]);
  // Lichtinsel in der Mitte, weiche Schatten unter Düse und Fänger
  g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(X(-1), Y(0), 1.5 * k, X(-1), Y(0), 19 * k); q.addColorStop(0, '#fff'); q.addColorStop(0.35, '#d3dae3'); q.addColorStop(1, '#6e7a8a'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.shadowColor = 'rgba(12,20,32,.6)'; g.shadowBlur = 1.2 * k; g.shadowOffsetX = 3 * w; g.fillStyle = '#000'; for (const [x0, x1] of [[4.8, 9.6], [-15, -9.6]]) { g.beginPath(); box(x0 - 3 * W, -4.4, x1 - 3 * W, 4.4); g.fill(); } g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetX = 0; g.globalCompositeOperation = 'source-over';
  c.t.needsUpdate = true; HM.floor.map.dispose(); HM.floor.map = c.t; Object.assign(HM.floor, { roughness: 0.30, metalness: 0.0, envMapIntensity: 0.55 });
  const wc = canvasTex(1024, 512), v = wc.g, gr = v.createLinearGradient(0, 0, 0, 512); [[0, '#8ea0b4'], [0.20, '#dfe7ef'], [0.55, '#c3cedb'], [0.70, '#aebccb'], [0.701, '#1c4a8c'], [0.735, '#1c4a8c'], [0.736, '#6b7c90'], [1, '#4c5a6b']].forEach(a => gr.addColorStop(...a)); v.fillStyle = gr; v.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 1024; i += 128) { v.fillStyle = 'rgba(18,30,46,.35)'; v.fillRect(i, 0, 3, 512); v.fillStyle = 'rgba(255,255,255,.35)'; v.fillRect(i + 3, 0, 2, 512); } v.fillStyle = 'rgba(18,30,46,.22)'; for (const y of [120, 240]) v.fillRect(0, y, 1024, 2);
  wc.t.wrapS = T.RepeatWrapping; wc.t.repeat.set(5, 1); HM.wall.map.dispose(); HM.wall.map = wc.t; HM.wall.roughness = 0.7;
}
// Wabengitter in der Düse: macht die Luft gleichmässig und füllt den Blick nach vorn
function honeycomb(parent, x, w, h) {
  const c = canvasTex(256, 148), g = c.g, r = 256 / 3; g.fillStyle = '#3b4f66'; g.fillRect(0, 0, 256, 148); g.strokeStyle = '#8196ad'; g.lineWidth = 10; const hex = (a, b) => { g.beginPath(); for (let i = 0; i <= 6; i++) { const t = i * Math.PI / 3; g.lineTo(a + r * Math.cos(t), b + r * Math.sin(t)); } g.stroke(); }; for (const a of [0, 256]) for (const b of [0, 148]) hex(a, b); hex(128, 74);
  c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(w / 0.30, h / 0.173); const m = mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: c.t, roughness: 0.5, metalness: 0.2, side: T.DoubleSide }), parent, [x, 0, 0], [0, Math.PI / 2, 0]); return m;
}
