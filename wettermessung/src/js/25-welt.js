// Welt: das echte Gelände der Westschweiz (Höhen und Sentinel-2-Bild aus ../mindesthoehen/), darin bei Payerne ein erfundener Flugplatz.
// Die Welt ist so gedreht, dass die Piste 05 nach +x zeigt. Ursprung = Pistenmitte, y = 0 auf Platzhöhe.
const NDIM = [];                     // Werkstoffe, die nachts dunkler sein müssen: [Werkstoff, Faktor]
const LAND = group(scene), PAY = { x: (6.94 - 8.5) * 76.63, z: -(46.81 - 46.5) * 111.2 }, ROT = -40 * DEG, PATCH = 6000;
/* ---------- Gelände: 268 × 389 km ---------- */
const HG = (() => {
  const o = window.ALPEN; if (!o) { fail('The terrain could not be loaded. Please reload the page.'); throw new Error('ALPEN'); }
  const s = atob(o.b), n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++); if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256; I[c] = p + d; H[c] = I[c] * o.u; }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
const terrU = { tB: { value: null }, uOn: { value: 0 }, uSunL: { value: SUN.clone().applyAxisAngle(V(0, 1, 0), -ROT) }, uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uAlt: U.uAlt, uWin: { value: 0 } };
let bildDa = false;
new T.TextureLoader().load('../mindesthoehen/alpen-bild.webp', t => { t.anisotropy = 8; terrU.tB.value = t; terrU.uOn.value = 1; bildDa = true; }, undefined, () => fail('The satellite image could not be loaded. Please reload the page.'));
const TDEF = { X0: HG.x0.toFixed(2), Z0: HG.z0.toFixed(2), WX: ((HG.nx - 1) * HG.d).toFixed(2), WZ: ((HG.nz - 1) * HG.d).toFixed(2), PX: PAY.x.toFixed(4), PZ: PAY.z.toFixed(4), CR: Math.cos(ROT).toFixed(6), SR: Math.sin(ROT).toFixed(6), PATCH: PATCH.toFixed(1) };
// Satellitenbild an einer Stelle der Welt (m); ausserhalb des Rasters gespiegelt und verwischt
const SAT_GLSL = `uniform sampler2D tB; uniform float uOn; uniform vec3 uSunL; uniform float uWin;
vec2 loc(vec2 w){ return vec2(PX, PZ) + vec2(CR * w.x - SR * w.y, SR * w.x + CR * w.y) / 1000.0; }
vec3 sat(vec2 w){ vec2 l = loc(w), e = min(l - vec2(X0, Z0), vec2(X0, Z0) + vec2(WX, WZ) - l), u = (l - vec2(X0, Z0)) / vec2(WX, WZ); float r = smoothstep(1.0, 16.0, min(e.x, e.y)); vec2 m = abs(mod(u + 1.0, 2.0) - 1.0); vec3 c = vec3(0.30, 0.36, 0.26);
  if (uOn > 0.5) { c = texture2D(tB, vec2(m.x, 1.0 - m.y)).rgb; if (r < 1.0) c = mix(texture2DLodEXT(tB, vec2(m.x, 1.0 - m.y), 6.0).rgb, c, r); }
  c = pow(max(c, 0.0), vec3(1.55)) * 1.05; float lu = dot(c, vec3(0.3, 0.55, 0.15)), wa = smoothstep(0.02, 0.05, c.b - c.r) * smoothstep(0.25, 0.14, lu); return mix(c, mix(vec3(lu), vec3(0.52, 0.55, 0.60), 0.45), uWin * 0.75 * (1.0 - wa)); }
vec3 day(vec3 c, float s){ return c * mix(mix(vec3(0.30, 0.36, 0.47) + vec3(1.10, 1.0, 0.86) * s, vec3(0.62), uGrey * 0.8), vec3(0.022, 0.028, 0.045), uNight); }`;
const BEND = 'vec4 bend(vec4 w){ float d = max(distance(w.xz, cameraPosition.xz) - 3000.0, 0.0); w.y -= d * d / 12742000.0; return w; }';
const TERR = group(scene); TERR.rotation.y = ROT;
const terrM = new T.ShaderMaterial({ uniforms: terrU, defines: TDEF, extensions: { shaderTextureLOD: true, derivatives: true },
  vertexShader: BEND + 'varying vec3 vN; varying vec3 vW; varying vec2 vF; void main(){ vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vF = w.xz; w = bend(w); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: SKY_GLSL + SAT_GLSL + 'varying vec3 vN; varying vec3 vW; varying vec2 vF; void main(){ if (length(vF) < PATCH - 6.0) discard; vec3 n = normalize(vN); gl_FragColor = vec4(fogTo(day(sat(vF), clamp(dot(n, uSunL), 0.0, 1.0)), vW), 1.0); }' });
(function netz() {
  const st = TOUCH ? 3 : 2, nx = Math.floor((HG.nx - 1) / st) + 1, nz = Math.floor((HG.nz - 1) / st) + 1, P = new Float32Array(nx * nz * 3), N = new Float32Array(nx * nz * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6), at = (i, j) => HG.H[clamp(j, 0, HG.nz - 1) * HG.nx + clamp(i, 0, HG.nx - 1)];
  const gl = (i, j) => { const h = (at(i, j) * 4 + (at(i - 1, j) + at(i + 1, j) + at(i, j - 1) + at(i, j + 1)) * 2 + at(i - 1, j - 1) + at(i + 1, j - 1) + at(i - 1, j + 1) + at(i + 1, j + 1)) / 16 - ELEV, x = HG.x0 + i * HG.d - PAY.x, z = HG.z0 + j * HG.d - PAY.z; return h * smooth(Math.hypot(x, z), 7.4, 13); };   // am Flugplatz flach
  const rand = (i, j) => smooth(Math.min(i, j, HG.nx - 1 - i, HG.nz - 1 - j) * HG.d, 0, 10);
  for (let b = 0, v = 0; b < nz; b++) for (let a = 0; a < nx; a++, v += 3) { const i = Math.min(a * st, HG.nx - 1), j = Math.min(b * st, HG.nz - 1); P[v] = (HG.x0 + i * HG.d - PAY.x) * 1000; P[v + 1] = lerp(-60, gl(i, j), rand(i, j)); P[v + 2] = (HG.z0 + j * HG.d - PAY.z) * 1000; const p = (gl(i - 1, j) - gl(i + 1, j)) * 1.35, q = (gl(i, j - 1) - gl(i, j + 1)) * 1.35, L = Math.hypot(p, 2000 * HG.d, q); N[v] = p / L; N[v + 1] = 2000 * HG.d / L; N[v + 2] = q / L; }
  let k = 0; for (let b = 0; b < nz - 1; b++) for (let a = 0; a < nx - 1; a++) { const p = b * nx + a; I[k++] = p; I[k++] = p + nx; I[k++] = p + 1; I[k++] = p + 1; I[k++] = p + nx; I[k++] = p + nx + 1; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(new T.BufferAttribute(I, 1)); mesh(g, terrM, TERR).frustumCulled = false;
})();
// Umland ausserhalb des Rasters bis zum Horizont
{ const m = new T.ShaderMaterial({ uniforms: terrU, defines: Object.assign({}, TDEF), extensions: { shaderTextureLOD: true }, vertexShader: BEND + 'varying vec3 vW; varying vec2 vF; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vF = w.xz; w = bend(w); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: SKY_GLSL + SAT_GLSL + 'varying vec3 vW; varying vec2 vF; void main(){ vec2 l = loc(vF), e = min(l - vec2(X0, Z0), vec2(X0, Z0) + vec2(WX, WZ) - l); if (min(e.x, e.y) > 0.6) discard; gl_FragColor = vec4(fogTo(day(sat(vF), 0.55), vW), 1.0); }' });
  const g = new T.RingGeometry(0.0001, 1, 90, 60), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y), k = 9000 * Math.pow(100, r) / Math.max(r, 1e-6); p.setXY(i, x * k, y * k); } const o = mesh(g, m, scene, [0, -60, 0], [-Math.PI / 2, 0, 0]); o.frustumCulled = false; }

/* ---------- Flugplatz: Boden mit Piste, Rollweg, Vorfeld, Messgarten ---------- */
const groundM = new T.ShaderMaterial({ uniforms: Object.assign({ uWet: { value: 0 } }, terrU), defines: TDEF, extensions: { shaderTextureLOD: true, derivatives: true },
  vertexShader: BEND + 'varying vec3 vW; varying vec2 vF; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vF = w.xz; w = bend(w); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: SKY_GLSL + NOISE_GLSL + SAT_GLSL + `uniform float uWet; varying vec3 vW; varying vec2 vF;
float band(float v, float a, float b){ float w = fwidth(v) + 1e-4; return smoothstep(a - w, a + w, v) - smoothstep(b - w, b + w, v); }
float rect(vec2 p, vec2 a, vec2 b){ return band(p.x, a.x, b.x) * band(p.y, a.y, b.y); }
void main(){ vec2 p = vF; float px = fwidth(p.x) + fwidth(p.y), fine = 1.0 - smoothstep(0.03, 0.35, px), mid = 1.0 - smoothstep(1.0, 9.0, px), r = length(p);
  vec2 q = mat2(0.94, -0.34, 0.34, 0.94) * p / vec2(330.0, 210.0); vec2 ce = floor(q + vec2(h21(vec2(floor(q.y), 2.0)), 0.0)); float k = h21(ce);
  vec3 fld = k < 0.45 ? vec3(0.085, 0.145, 0.035) : k < 0.66 ? vec3(0.13, 0.17, 0.05) : k < 0.82 ? vec3(0.27, 0.22, 0.09) : vec3(0.15, 0.105, 0.06);
  float apt = (1.0 - smoothstep(360.0, 400.0, abs(p.y - 60.0))) * (1.0 - smoothstep(1700.0, 1780.0, abs(p.x)));
  vec3 g = mix(vec3(0.075, 0.130, 0.032), vec3(0.130, 0.165, 0.058), smoothstep(0.35, 0.75, fb(p / 21.0 + 4.0))) * (0.92 + 0.11 * smoothstep(0.46, 0.54, abs(fract(p.y / 26.0) - 0.5) * 2.0) * mid);
  vec3 c = mix(fld, g, apt) * (0.70 + 0.5 * fb(p / 38.0)) * (0.82 + 0.36 * mix(0.5, vn(p * 1.3), mid)) * (0.72 + 0.56 * mix(0.5, 0.5 * vn(p * 7.0) + 0.5 * vn(p * 31.0), fine));
  float blend = max(smoothstep(1900.0, 4300.0, r), (1.0 - apt) * smoothstep(1500.0, 5000.0, cameraPosition.y)); c = mix(c, sat(p) * 1.05, blend); c = mix(c, mix(vec3(dot(c, vec3(0.33))), vec3(0.50, 0.52, 0.56), 0.35), uWin * 0.5 * (1.0 - blend));
  float ax = 1.0 - smoothstep(1349.0, 1350.0, abs(p.x)), rw = band(p.y, -22.5, 22.5) * ax, sh = band(p.y, -30.0, 30.0) * (1.0 - smoothstep(1409.0, 1410.0, abs(p.x))), tw = band(p.y, 168.5, 191.5) * ax;
  float cx = min(min(abs(p.x + 1338.0), abs(p.x + 700.0)), min(abs(p.x - 60.0), min(abs(p.x - 760.0), abs(p.x - 1338.0)))), cn = (1.0 - smoothstep(11.5 - px, 11.5 + px, cx)) * band(p.y, 22.0, 170.0), ap = rect(p, vec2(-330.0, 190.0), vec2(260.0, 372.0));
  // Messgarten: kurzer Rasen, Kiesweg, Fundamente; Vorplatz der Ballonstation
  vec2 gq = p - vec2(-1000.0, -160.0); float gd = rect(gq, vec2(-22.0, -14.0), vec2(22.0, 14.0)), pa = max(rect(gq, vec2(-22.0, -1.0), vec2(22.0, 0.6)), rect(gq, vec2(20.4, -90.0), vec2(22.0, 0.6))), ls = rect(gq, vec2(34.0, -92.0), vec2(84.0, -64.0)), rd = rect(gq, vec2(56.0, -300.0), vec2(61.0, -92.0));
  float tx = 0.82 + 0.22 * fb(p / 9.0) + 0.22 * (vn(p * 9.0) - 0.5) * fine; vec3 asph = vec3(0.075, 0.077, 0.082) * tx, conc = vec3(0.145, 0.145, 0.14) * tx;
  c = mix(c, vec3(0.095, 0.155, 0.040) * (0.85 + 0.3 * fb(p * 0.6)) * (0.70 + 0.6 * mix(0.5, vn(p * 40.0), fine)), gd * (1.0 - blend)); c = mix(c, vec3(0.30, 0.285, 0.26) * (0.72 + 0.56 * mix(0.5, vn(p * 26.0), fine)), pa);
  c = mix(c, conc, sh); c = mix(c, asph * 1.12, clamp(max(tw, max(cn, rd)), 0.0, 1.0)); c = mix(c, conc * 1.05, max(ap, ls)); c = mix(c, asph, rw);
  float cr = abs(fb(p * 0.22 + 9.0) - 0.5), pv = max(rw, max(tw, cn)); c *= 1.0 - 0.22 * fine * (1.0 - smoothstep(0.0, 0.004, cr)) * pv; c *= 1.0 - rw * exp(-pow((abs(p.y) - 4.0) / 2.2, 2.0)) * 0.35 * (0.5 + 0.5 * fb(vec2(p.x / 60.0, p.y * 1.5)));
  // Pistenmarken: Rand, Mittellinie, Schwelle, Aufsetzzone, Zielpunkt
  float a = 1350.0 - abs(p.x), ay = abs(p.y), wh = band(ay, 21.4, 22.3) * ax + band(p.y, -0.45, 0.45) * step(fract(p.x / 50.0), 0.6) * step(80.0, a) * ax + band(a, 6.0, 36.0) * step(fract(ay / 3.6 + 0.18), 0.5) * band(ay, 1.2, 20.6) + band(a, 400.0, 445.0) * band(ay, 9.0, 17.0);
  for (int i = 1; i < 5; i++) if (i != 3) wh += band(a, 150.0 * float(i), 150.0 * float(i) + 22.5) * band(ay, 9.0, i == 1 ? 18.0 : i == 2 ? 14.4 : 11.4) * step(fract((ay - 9.0) / 3.3), 0.55);
  c = mix(c, vec3(0.62) * (0.8 + 0.25 * vn(p * 3.0)), clamp(wh, 0.0, 1.0)); float ye = band(p.y, 179.88, 180.12) * ax + (1.0 - smoothstep(0.12, 0.12 + px, cx)) * band(p.y, 22.0, 180.0); c = mix(c, vec3(0.62, 0.42, 0.03), clamp(ye, 0.0, 1.0));
  c *= 1.0 - 0.35 * uWet * max(pv, max(ap, ls)); gl_FragColor = vec4(fogTo(day(c, uSunL.y), vW), 1.0); }` });
{ const g = new T.RingGeometry(0.001, PATCH, 96, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y) / PATCH; p.setXY(i, x * Math.pow(r, 0.6), y * Math.pow(r, 0.6)); } mesh(g, groundM, LAND, null, [-Math.PI / 2, 0, 0]).frustumCulled = false; }
const shadeP = mesh(new T.PlaneGeometry(260, 260), new T.ShadowMaterial({ opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), LAND, [0, 0.012, 0], [-Math.PI / 2, 0, 0]); shadeP.receiveShadow = true;
// Pistennummern
for (const [n, x, a] of [['05', -1285, -Math.PI / 2], ['23', 1285, Math.PI / 2]]) { const t = canvasTex(256, 256, (g, w) => { g.fillStyle = '#e9ebe8'; g.font = '700 220px "Barlow Condensed", ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2, w / 2 + 8); }).t; const m = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -10 }); NDIM.push([m, 0.4]); mesh(new T.PlaneGeometry(22, 26), m, LAND, [x, 0.02, 0], [-Math.PI / 2, 0, a]); }

/* ---------- Gras um den Messgarten: Büschel aus Halmen ---------- */
{
  const P = [], N = [], K = []; for (let i = 0; i < 7; i++) { const a = rnd() * TAU, l = 0.10 + rnd() * 0.16, b = 0.05 + rnd() * 0.07, w = 0.006, ox = (rnd() - 0.5) * 0.14, oz = (rnd() - 0.5) * 0.14, c = Math.cos(a), s = Math.sin(a); P.push(ox - s * w, 0, oz + c * w, ox + s * w, 0, oz - c * w, ox + c * b, l, oz + s * b); for (let j = 0; j < 3; j++) { N.push(c * 0.3, 0.95, s * 0.3); K.push(...(j < 2 ? [0.42, 0.5, 0.34] : [1.0, 1.0, 0.72])); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); const m = new T.MeshStandardMaterial({ color: lin('#7d9a45'), vertexColors: true, side: T.DoubleSide, roughness: 1, envMapIntensity: 0.5 }); NDIM.push([m, 0.4]);
  const n = TOUCH ? 4200 : 13000, im = new T.InstancedMesh(g, m, n), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); let k = 0; while (k < n) { const x = (rnd() - 0.5) * 74, z = (rnd() - 0.5) * 54, inn = Math.abs(x) < 22 && Math.abs(z) < 14; if (inn && (rnd() < 0.35 || (z > -1.15 && z < 0.75))) continue; if (x > 20.2 && x < 22.2 && z < 0.7) continue; const s = inn ? 0.42 : 0.9 + rnd() * 0.8; q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU); M.compose(V(GARD.x + x, 0, GARD.z + z), q, V(s, s, s)); im.setMatrixAt(k, M); im.setColorAt(k, c.setHSL(0.20 + rnd() * 0.07, 0.25, 0.62 + rnd() * 0.3)); k++; } im.frustumCulled = false; LAND.add(im);
}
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
  for (let i = 0; i < N * 4; i++) { const kd = i % 4, sd = rnd() < 0.6 ? 1 : -1, b = Math.floor(rnd() * 22), x = -2300 + b * 205 + (rnd() + rnd() - 1) * 150, z = sd * (sd > 0 ? 520 : 390) + sd * (rnd() * rnd()) * 420 + Math.sin(b * 2.1) * 50, s = kd < 2 ? 1.7 + rnd() * 1.5 : 1.35 + rnd() * 1.1;
    q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU); m4.compose(V(x, -0.1, z), q, V(s * (0.85 + rnd() * 0.3), s, s * (0.85 + rnd() * 0.3))); im[kd].setMatrixAt((i / 4) | 0, m4); im[kd].setColorAt((i / 4) | 0, kd < 2 ? c.setHSL(0.27 + rnd() * 0.05, 0.22, 0.55 + rnd() * 0.25) : c.setHSL(0.17 + rnd() * 0.09, 0.30, 0.68 + rnd() * 0.27)); }
}
// Terminal, Tower, Hallen
const WINL = mStd('#5c7690', { roughness: 0.15, metalness: 0.5, emissive: '#f6c56a', emissiveIntensity: 0 });
{
  const wall = mStd('#cfd5dc', { roughness: 0.8 }), roof = mStd('#7d8894', { roughness: 0.6, metalness: 0.4 }), g = group(LAND, [-60, 0, 395]);
  mesh(new T.BoxGeometry(260, 13, 34), wall, g, [0, 6.5, 0]); mesh(new T.BoxGeometry(260.6, 5, 34.6), WINL, g, [0, 7.6, 0]); mesh(new T.BoxGeometry(266, 1.2, 40), roof, g, [0, 13.6, 0]);
  for (let x = -110; x <= 110; x += 44) mesh(new T.BoxGeometry(3.6, 3.4, 24), wall, g, [x, 5.6, 26]);
  { const L = []; for (let x = -128; x <= 128; x += 4) L.push(new T.BoxGeometry(0.35, 5.2, 0.4).translate(x, 7.6, 17.4)); L.push(new T.BoxGeometry(260, 0.3, 0.4).translate(0, 7.6, 17.4)); mesh(merge(L), roof, g); }
  mesh(new T.CylinderGeometry(3, 4, 42, 18), wall, g, [170, 21, -10]); mesh(new T.CylinderGeometry(7, 4.8, 5, 18), WINL, g, [170, 44.5, -10]); mesh(new T.CylinderGeometry(7.6, 7.6, 0.9, 18), roof, g, [170, 47.4, -10]);
  for (const x of [250, 330]) { const s = new T.Shape(); s.moveTo(-32, 0); s.lineTo(-32, 13); s.quadraticCurveTo(0, 23, 32, 13); s.lineTo(32, 0); const h = new T.ExtrudeGeometry(s, { depth: 46, bevelEnabled: false }); mesh(h, wall, g, [x, 0, -30]); mesh(new T.BoxGeometry(50, 11, 0.4), roof, g, [x, 5.5, 16.2]); }
  g.rotation.y = Math.PI;
}
