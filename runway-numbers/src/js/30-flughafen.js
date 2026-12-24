// Flughafen Zürich: echtes Gelände und Luftbild (swisstopo, aus luftraum/), Himmel, Volumenwolken, drei Pisten mit Belag und Markierung.
const Z = window.ZH; if (!Z) { fail('The terrain data could not be loaded. Please reload the page.'); throw new Error('zh-data.js missing'); }
const SUN = V(-0.52, 0.62, 0.58).normalize(), Y00 = 428;
const xz = ll => { const q = lv95(ll); return [q[0], -q[1]]; };
for (const r of RWS) { r.p = xz(r.a); r.q = xz(r.b); r.L = Math.hypot(r.q[0] - r.p[0], r.q[1] - r.p[1]); r.u = [(r.q[0] - r.p[0]) / r.L, (r.q[1] - r.p[1]) / r.L]; r.c = [(r.p[0] + r.q[0]) / 2, (r.p[1] + r.q[1]) / 2]; }
const segD = (x, z, r) => { const a = clamp(((x - r.p[0]) * r.u[0] + (z - r.p[1]) * r.u[1]), 0, r.L); return Math.hypot(x - r.p[0] - r.u[0] * a, z - r.p[1] - r.u[1] * a); };
const flatU = { uSun: { value: SUN }, uHaze: { value: new T.Color('#bcd2e6') } };
const NOISE = `float h2(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n2(p); p = p * 2.07 + 3.7; a *= 0.5; } return s; }`;
const terrU = Object.assign({ tA: { value: null }, tB: { value: null }, uDim: { value: 0 }, tC: { value: null }, tD: { value: null }, uC: { value: new T.Vector2() }, uHasD: { value: 0 } }, flatU);
{
  const Q = Z.ter, b = atob(Q.data), H = i => (b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8) / 10, R0 = 36, k0 = Math.round((-R0 - Q.x0) / Q.step), n = Math.round(2 * R0 / Q.step), j0 = Math.round((Q.n1 - R0) / Q.step), p = [], uv = [], ix = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const I = k0 + i, J = j0 + j, x = (Q.x0 + I * Q.step) * 1000, z = -(Q.n1 - J * Q.step) * 1000, d = Math.min(...RWS.map(r => segD(x, z, r))); p.push(x, lerp(0, H(J * Q.nx + I) - Y00, smooth(d, 700, 1900)) - 0.35, z); uv.push(x, -z); if (i < n && j < n) { const a = j * (n + 1) + i, c = a + n + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const A = Z.tex.main, B = Z.tex.apt, box = t => `vec2((vP.x - ${(t.x0 * 1000).toFixed(1)}) / ${((t.x1 - t.x0) * 1000).toFixed(1)}, (vP.y - ${(t.n0 * 1000).toFixed(1)}) / ${((t.n1 - t.n0) * 1000).toFixed(1)})`;
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: terrU, vertexShader: 'varying vec2 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = uv; vN = normal; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tA, tB, tC, tD; uniform vec2 uC; uniform float uHasD; uniform vec3 uSun, uHaze; uniform float uDim; varying vec2 vP; varying vec3 vN; varying vec3 vW; ${NOISE}
void main(){ vec2 a = ${box(A)}, b = ${box(B)}; vec2 e = min(b, 1.0 - b); float k = smoothstep(0.0, 0.06, min(e.x, e.y)); vec3 c = mix(texture2D(tA, a).rgb, texture2D(tB, clamp(b, 0.0, 1.0)).rgb, k);
  // Flughafen scharf (1,5 m), am Pistenanfang 0,25 m; das Bild vom Spätwinter wird grüner gestimmt
  vec2 q0 = vec2((vP.x + 1560.0) / 3480.0, (vP.y + 1740.0) / 4800.0), e0 = min(q0, 1.0 - q0), q1 = (vP - uC) / 360.0 + 0.5, e1 = min(q1, 1.0 - q1); vec3 w0 = texture2D(tC, clamp(q0, 0.0, 1.0)).rgb, w1 = texture2D(tD, clamp(q1, 0.0, 1.0)).rgb; float k0 = smoothstep(0.0, 0.05, min(e0.x, e0.y)), k1 = smoothstep(0.0, 0.10, min(e1.x, e1.y)) * uHasD;
  vec3 h = mix(w0, w1, k1); float veg = smoothstep(0.015, 0.09, (h.r + h.g) * 0.5 - h.b) * (1.0 - smoothstep(0.62, 0.8, h.g)); h = mix(h, vec3(dot(h, vec3(0.3, 0.59, 0.11))) * vec3(0.80, 1.0, 0.52) + vec3(0.0, 0.012, 0.0), veg * 0.62); c = mix(c, h, k0);
  float d = length(cameraPosition - vW), px = d * 0.0011; vec2 q = vP;
  // Nahbild: Gras und Feinstruktur, wo das Luftbild (6 m je Bildpunkt) nichts mehr zeigt
  float nr = (1.0 - smoothstep(300.0, 1800.0, d)) * (1.0 - 0.75 * k1), g = smoothstep(0.0, 0.05, c.g - max(c.r, c.b)); float s = fb(q * 0.09) * 0.5 + fb(q * 0.9) * 0.3 * (1.0 - smoothstep(0.3, 1.2, px)) + n2(q * 6.0) * 0.2 * (1.0 - smoothstep(0.05, 0.2, px)); c *= mix(1.0, 0.72 + 0.62 * s, nr); 
  vec3 N = normalize(vN); float l = max(dot(N, uSun), 0.0) / max(uSun.y, 0.1); c *= 0.60 + 0.50 * l; c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.10) * vec3(1.06, 1.03, 0.97);
  c *= 1.0 - 0.45 * uDim; float f = 1.0 - exp(-pow(d / 30000.0, 1.5)); c = mix(c, uHaze, f); c = mix(c, uHaze, smoothstep(29000.0, 35500.0, max(abs(vW.x), abs(vW.z)))); gl_FragColor = vec4(c, 1.0); }` }));
  m.frustumCulled = false; field3.add(m);
  terrU.tA.value = texL.load('../luftraum/zh-aerial.webp', t => { aniso(t); loaded(); }, undefined, loaded); terrU.tC.value = texL.load('zrh.webp', t => { aniso(t); loaded(); }, undefined, loaded); terrU.tB.value = texL.load('../luftraum/zh-airport.webp', t => { aniso(t); loaded(); }, undefined, loaded);
}
// Nahbild des Pistenanfangs, erst bei Bedarf
const THRT = {}; function thrTex(r) { const t = THRT[r.id] || (THRT[r.id] = { t: texL.load(`thr-${r.id}.webp`, x => { aniso(x); THRT[r.id].ok = 1; }), ok: 0 }); terrU.tD.value = t.t; terrU.uC.value.set(Math.round(r.p[0]), Math.round(-r.p[1])); terrU.uHasD.value = t.ok; }
const skyM = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({ uniforms: flatU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uSun, uHaze; varying vec3 vD; ${NOISE}
void main(){ vec3 d = normalize(vD); float h = d.y; vec3 c = mix(uHaze, vec3(0.20, 0.44, 0.78), pow(clamp(h, 0.0, 1.0), 0.55)); float s = max(dot(d, uSun), 0.0); c += vec3(1.0, 0.92, 0.76) * (smoothstep(0.9995, 0.9998, s) * 1.3 + pow(s, 30.0) * 0.25 + pow(s, 5.0) * 0.08);
  if (h > 0.02) { vec2 q = d.xz / h * 2.2; q = mat2(0.86, 0.5, -0.5, 0.86) * q; float f = fb(vec2(q.x * 0.5, q.y * 4.0) + fb(q) * 1.5); c = mix(c, vec3(1.0, 0.99, 0.97), smoothstep(0.48, 0.85, f) * smoothstep(0.02, 0.25, h) * 0.45); }
  gl_FragColor = vec4(c, 1.0); }` })); skyM.frustumCulled = false; skyM.renderOrder = -10; field3.add(skyM);
const sunF = new T.DirectionalLight(0xfff1d8, 2.6), hemF = new T.HemisphereLight(0xcfe2ff, 0x6f7f58, 0.75); field3.add(sunF, sunF.target, hemF); sunF.castShadow = true; sunF.shadow.mapSize.set(2048, 2048); { const c = sunF.shadow.camera; c.left = c.bottom = -55; c.right = c.top = 55; c.near = 10; c.far = 500; sunF.shadow.bias = -0.0004; sunF.shadow.normalBias = 0.05; }
{ const es = new T.Scene(), p = new T.PMREMGenerator(renderer), s = new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, map: cnvT(16, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4f86c9'); g.addColorStop(0.48, '#dbe8f4'); g.addColorStop(0.52, '#8b9670'); g.addColorStop(1, '#5d6b45'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) })); es.add(s); field3.environment = p.fromScene(es, 0.03).texture; p.dispose(); }
// Schönwetterwolken rund um den Platz, als Volumen
const CLOUDS = [];
for (const [cx, cz, sd] of (phone() ? [[-9500, -9000, 3]] : [[-10500, -8200, 3], [9800, -11000, 9], [12500, 3200, 5]])) {
  let q = sd * 991; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, L = []; for (let k = 0; k < 5; k++) { const x = cx + (r() - 0.5) * 5200, z = cz + (r() - 0.5) * 4200, w = 420 + r() * 420; for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * w, h = r(); L.push([x + Math.cos(a) * d, 1500 + h * w * 0.75, z + Math.sin(a) * d * 0.8, w * (0.5 - 0.22 * h), w * (0.34 - 0.08 * h), w * (0.5 - 0.22 * h), 0.62 + 0.38 * h, 0]); } }
  const W = makeVolumenWolke(T, L, { renderer, sun: SUN, density: 0.012, noise: 0.0011, colorChunks: false }); if (W) { W.mesh.renderOrder = 3; field3.add(W.mesh); CLOUDS.push(W); }
}
/* ---------- Pisten ---------- */
const asphT = cnvT(512, 512, (x, w, h) => { x.fillStyle = '#57585a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = 62 + rnd() * 62 | 0; x.fillStyle = `rgba(${v},${v},${v + 2},.45)`; x.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); } x.strokeStyle = 'rgba(30,30,32,.16)'; for (let i = 0; i < 3; i++) { x.lineWidth = 1 + rnd(); x.beginPath(); let a = rnd() * w, b = 0; x.moveTo(a, b); while (b < h) { a += (rnd() - 0.5) * 22; b += 20; x.lineTo(a, b); } x.stroke(); } }); asphT.wrapS = asphT.wrapT = T.RepeatWrapping;
const off = (o, k) => Object.assign(o, { polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -4 * k });
const rwM = new T.MeshStandardMaterial(off({ map: asphT, roughness: 0.93, envMapIntensity: 0.35 }, 2)), whM = new T.MeshStandardMaterial(off({ color: 0xe9e8e2, roughness: 0.8, transparent: true, opacity: 0.93, depthWrite: false }, 4));
const rubM = new T.MeshBasicMaterial(off({ transparent: true, depthWrite: false, map: cnvT(256, 512, (x, w, h) => { for (let i = 0; i < 260; i++) { const s = rnd() < 0.5 ? 0.38 : 0.62, a = (s + (rnd() - 0.5) * 0.13) * w, y = rnd() * h * 0.8, l = 30 + rnd() * 130; const g = x.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(18,18,20,0)'); g.addColorStop(0.3, 'rgba(18,18,20,.22)'); g.addColorStop(1, 'rgba(18,18,20,0)'); x.fillStyle = g; x.fillRect(a, y, 2 + rnd() * 3, l); } }) }, 3));
// Rechteck in Pistenkoordinaten: s längs ab der Schwelle, w quer (rechts plus); end 0 = Anfang r.id, 1 = Gegenrichtung
const rpt = (r, end, s, w) => { const k = end ? -1 : 1, o = end ? r.q : r.p, ux = r.u[0] * k, uz = r.u[1] * k; return [o[0] + ux * s - uz * w, o[1] + uz * s + ux * w]; };
function quadsG(L, uvs) { const p = [], u = [], ix = []; L.forEach((q, i) => { q.forEach(c => p.push(c[0], q.y || 0, c[1])); (uvs ? uvs[i] : [[0, 0], [1, 0], [1, 1], [0, 1]]).forEach(c => u.push(...c)); const k = i * 4; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
const rqA = (r, e, s0, s1, w0, w1, y) => { const q = [rpt(r, e, s0, w0), rpt(r, e, s0, w1), rpt(r, e, s1, w1), rpt(r, e, s1, w0)]; q.y = y; return q; };
// Ziffern: Leinwand je Nummer, 1 m = 40 Bildpunkte; Maske für das Übermalen
const NUMT = {}, numT = k => NUMT[k] || (NUMT[k] = cnvT(512, 512, (x, w, h) => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(w / 2, h / 2 + 20); x.font = '700 470px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; x.fillText(p2(k), 0, 0); x.restore(); }, true));
const PAINT = { value: 0 }, NUMS = [];
const numMat = (a, b) => new T.ShaderMaterial(off({ transparent: true, depthWrite: false, uniforms: { tO: { value: numT(a) }, tN: { value: numT(b) }, uP: PAINT }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tO, tN; uniform float uP; varying vec2 vU; ${NOISE}
void main(){ float o = texture2D(tO, vU).a, n = texture2D(tN, vU).a, e = smoothstep(uP * 2.2 + 0.02, uP * 2.2 - 0.02, vU.y), f = smoothstep((uP - 0.55) * 2.3 + 0.02, (uP - 0.55) * 2.3 - 0.02, vU.y); float wear = 0.93 + 0.09 * n2(vU * 60.0); vec4 a = vec4(vec3(0.86, 0.855, 0.83) * wear, o), g = vec4(vec3(0.27, 0.27, 0.28), o * 0.38), b = vec4(vec3(0.97), n);
  vec4 c = mix(a, g, e); c = vec4(mix(c.rgb, b.rgb, b.a * f), max(c.a, b.a * f)); if (c.a < 0.01) discard; gl_FragColor = c; }` }, 6));
for (const r of RWS) {
  const W = 30, S0 = 0.05, uv = []; const bed = [rqA(r, 0, -60, r.L + 60, -W, W, S0)]; uv.push([[0, 0], [5, 0], [5, (r.L + 120) / 12], [0, (r.L + 120) / 12]]); const m = new T.Mesh(quadsG(bed, uv), rwM); m.receiveShadow = true; field3.add(m);
  const w = [], y = S0 + 0.02, rq = (r, e, s0, s1, ...a) => rqA(r, e, s0 + (e ? 0 : r.dt), s1 + (e ? 0 : r.dt), ...a); for (const e of [0, 1]) { for (let i = 0; i < 8; i++) for (const k of [-1, 1]) w.push(rq(r, e, 6, 36, k * (2.7 + i * 3.5) - 0.9, k * (2.7 + i * 3.5) + 0.9, y)); for (const k of [-1, 1]) { w.push(rq(r, e, 400, 460, k * 13.5 - 4.5, k * 13.5 + 4.5, y)); for (const [d, n] of [[150, 3], [300, 3], [600, 2], [750, 1]]) for (let i = 0; i < n; i++) w.push(rq(r, e, d, d + 22.5, k * (11 + i * 3.3) - 0.9, k * (11 + i * 3.3) + 0.9, y)); } }
  if (r.dt) for (let s = 25; s < r.dt - 20; s += 42) { w.push(rqA(r, 0, s, s + 16, -0.45, 0.45, y)); const t = [rpt(r, 0, s + 15, -2.6), rpt(r, 0, s + 15, 2.6), rpt(r, 0, s + 25, 0), rpt(r, 0, s + 25, 0)]; t.y = y; w.push(t); }
  for (let s = 90 + r.dt; s < r.L - 90; s += 60) w.push(rqA(r, 0, s, s + 32, -0.45, 0.45, y)); for (const k of [-1, 1]) w.push(rqA(r, 0, 0, r.L, k * 28.6 - 0.45, k * 28.6 + 0.45, y)); const q = new T.Mesh(quadsG(w), whM); q.renderOrder = 2; q.receiveShadow = true; field3.add(q);
  for (const e of [0, 1]) { const rub = new T.Mesh(quadsG([rq(r, e, 180, 1000, -15, 15, y + 0.01)]), rubM); rub.renderOrder = 3; field3.add(rub); const o = e ? opp(r.old) : r.old, n = e ? opp(r.neu) : r.neu, mm = new T.Mesh(quadsG([rq(r, e, 46, 58.8, -6.4, 6.4, y + 0.01)]), numMat(o, n)); mm.renderOrder = 4; field3.add(mm); NUMS.push(mm); }
}
