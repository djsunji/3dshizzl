/* H125, Teil 07: Umgebung. Heliport in einem Bergtal: runder Landeplatz mit H, Abstellplatz, Hangar, Tankstelle, Windsack, Wiese, Tannen,
   rundherum gerechnete Berge mit Wald, Fels und Schnee, am Himmel echte Volumenwolken (gemeinsam/volumenwolken.js, nie Kugeln).
   Ist die Seite dunkel, Abenddämmerung; ist die Aussenhaut durchsichtig, wird die Umgebung dunkler. Boden bei y = 0, der Helikopter schaut nach +x. */
const ENV = new T.Group(); scene.add(ENV);
let envSeed = 1250;
const erand = () => { envSeed = (envSeed + 0x6D2B79F5) | 0; let t = Math.imul(envSeed ^ (envSeed >>> 15), 1 | envSeed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ENVMATS = [];                                       // Materialien der Umgebung mit ihrer Grundfarbe: werden in der Dämmerung und bei durchsichtiger Haut dunkler
function envMat(o, basic) { const m = basic ? new T.MeshBasicMaterial(o) : new T.MeshStandardMaterial(Object.assign({ roughness: 0.9, metalness: 0, envMapIntensity: 0.5 }, o)); m.userData.c0 = m.color.clone(); ENVMATS.push(m); return m; }
const rep = (t, x, y) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 8; t.needsUpdate = true; return t; };
const GY = GROUND, SHG = new T.Group(); let MOVSH = null;
function addFlat(w, d, x, z, mat, y) { const m = new T.Mesh(new T.PlaneGeometry(w, d), mat); m.rotation.x = -PI / 2; m.position.set(x, GY + (y || 0), z); ENV.add(m); return m; }
function addBox(w, h, d, mat, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, GY + y, z); ENV.add(m); return m; }
function addQuad(a, b, c, d, mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, d].flatMap(p => [p[0], GY + p[1], p[2]]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const m = new T.Mesh(g, mat); ENV.add(m); return m; }
function noisy(g, W, H, k) { const id = g.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (erand() - 0.5) * k; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); }
function ribsOn(g, W, H, base, step) { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += step) { const gr = g.createLinearGradient(x, 0, x + step, 0); gr.addColorStop(0, 'rgba(0,0,0,0.10)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.13)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)'); g.fillStyle = gr; g.fillRect(x, 0, step, H); } }

/* ---------- Himmel: Verlauf wie beim E195-E2 auf dem Vorfeld, Sonne, Dunst am Horizont ---------- */
const SKY = { day: { top: '#1f5ebd', mid: '#4a89d6', hor: '#cde0f1', gnd: '#9b9c99', cloud: '#ffffff' }, dusk: { top: '#040b1c', mid: '#0c2149', hor: '#3d5d8a', gnd: '#1d2c45', cloud: '#6f7f9c' } };
const SKYR = 5200, skyGeo = new T.SphereGeometry(SKYR, 48, 24), skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
skyGeo.setAttribute('color', new T.BufferAttribute(skyCol, 3));
const sky = new T.Mesh(skyGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false }));
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
const sunSpr = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xfff3d6, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false }));
sunSpr.scale.setScalar(SKYR * 0.18); sunSpr.position.copy(sun.position).normalize().multiplyScalar(SKYR * 0.9); sky.add(sunSpr);
function skyAt(c, y) { if (y >= 0.3) return c.mid.clone().lerp(c.top, sstep(0.3, 0.95, y)); if (y >= 0) return c.hor.clone().lerp(c.mid, sstep(0, 0.3, y)); return c.hor.clone().lerp(c.gnd, sstep(0, -0.1, y)); }
scene.fog = new T.Fog(lin(SKY.day.hor), 120, 5600);

/* ---------- Boden ---------- */
const grassTex = rep(canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#58752f'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16000; i++) { g.fillStyle = 'hsl(' + (74 + erand() * 30 | 0) + ',' + (30 + erand() * 24 | 0) + '%,' + (21 + erand() * 20 | 0) + '%)'; g.fillRect(erand() * W, erand() * H, 1 + erand() * 1.5, 2 + erand() * 3.5); }
  for (let i = 0; i < 90; i++) { g.fillStyle = ['#f3efe0', '#f0d14a', '#d9c7ec'][i % 3]; g.fillRect(erand() * W, erand() * H, 2, 2); }
}), 1, 1);
const conTex = canvasTex(1024, 1024, (g, W, H) => {
  g.fillStyle = '#9a9b98'; g.fillRect(0, 0, W, H); noisy(g, W, H, 22);
  for (let i = 0; i < 26; i++) { g.fillStyle = erand() < 0.6 ? 'rgba(40,42,44,0.035)' : 'rgba(230,230,225,0.05)'; g.beginPath(); g.ellipse(erand() * W, erand() * H, 30 + erand() * 110, 20 + erand() * 70, erand() * PI, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(45,46,48,0.45)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { const q = i * W / 4; g.beginPath(); g.moveTo(q, 0); g.lineTo(q, H); g.moveTo(0, q); g.lineTo(W, q); g.stroke(); }
});
/* Gelände: flacher Talboden, ab 90 m Hang, dahinter Berge; hinten rechts das offene Tal */
const vnoise = (() => { const P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = erand(); const h = (x, z) => P[((x & 255) << 8) | (z & 255)]; return (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); }; })();
const ridged = (x, z) => { let s = 0, a = 1, f = 1, w = 1; for (let i = 0; i < 6; i++) { const n = 1 - Math.abs(2 * vnoise(x * f + 13.7 * i, z * f - 7.1 * i) - 1); s += n * n * a * w; w = clamp(n * 1.4, 0, 1); a *= 0.5; f *= 2.03; } return s / 1.6; };
function groundY(x, z) {
  const r = Math.hypot(x, z); if (r < 70) return 0;
  const an = Math.atan2(z, x), open = 1 - 0.72 * Math.exp(-(((mod(an - 2.55 + PI, TAU) - PI) / 0.42) ** 2)) - 0.4 * Math.exp(-(((mod(an + 0.6 + PI, TAU) - PI) / 0.35) ** 2));
  const k = sstep(120, 2100, r), m = ridged(x / 1500 + 3.1, z / 1500 + 8.4);
  return sstep(70, 260, r) * (vnoise(x / 70, z / 70) - 0.3) * 10 + k * open * (260 + 1250 * m) * sstep(70, 900, r) + sstep(2600, 5000, r) * 160;
}
(function () {
  const na = 288, rs = [0, 30, 60, 70, 82, 96, 115, 140, 170, 205, 250]; while (rs[rs.length - 1] < 4700) rs.push(rs[rs.length - 1] * 1.045);
  const pos = [], idx = [], col = [], uv = [], nr = rs.length;
  for (let i = 0; i < nr; i++) for (let j = 0; j <= na; j++) { const a = j / na * TAU, x = rs[i] * Math.cos(a), z = rs[i] * Math.sin(a); pos.push(x, groundY(x, z) - 0.05, z); uv.push(x / 7, z / 7); }
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal, C = { grass: lin('#ffffff'), wood: lin('#8aa274'), alp: lin('#d3d49a'), rock: lin('#d2cbc2'), rock2: lin('#a9a39d'), snow: lin('#ffffff') }, c = new T.Color();
  const near = [];
  for (let i = 0; i < N.count; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], r = Math.hypot(x, z), n = N.getY(i), v = vnoise(x / 60, z / 60), w = vnoise(x / 210 + 9, z / 210);
    c.copy(C.grass); const wd = sstep(0.35, 0.6, w + (y - 20) / 160) * sstep(150, 260, r); c.lerp(C.wood, wd); c.lerp(C.alp, sstep(380, 520, y + v * 120)); c.lerp(v > 0.5 ? C.rock : C.rock2, Math.max(sstep(0.80, 0.62, n), sstep(560, 800, y + v * 160)) * sstep(60, 160, y)); c.lerp(C.snow, sstep(0.42, 0.72, n) * sstep(720, 980, y + (v - 0.5) * 260)); col.push(c.r, c.g, c.b); near.push(sstep(1400, 200, r)); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('nearK', new T.Float32BufferAttribute(near, 1));
  const m = envMat({ map: grassTex, vertexColors: true, roughness: 1, envMapIntensity: 0.35 });
  /* fern: Wiesentextur ausblenden und durch ihre mittlere Farbe ersetzen, Schnee und Fels behalten ihre eigene Farbe */
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float nearK; varying float vNK; varying float vHY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNK = nearK; vHY = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vNK; varying float vHY;').replace('#include <map_fragment>', 'vec4 tx = texture2D(map, vUv); vec3 av = vec3(0.135, 0.20, 0.065); vec3 gr = mix(av, tx.rgb, clamp(vNK, 0.0, 1.0)); float d1 = texture2D(map, vUv * 0.021).g + texture2D(map, vUv * 0.0077 + 0.3).g, d2 = texture2D(map, vUv * 0.15).g; float dt = mix(1.0, clamp(0.42 + 1.9 * d1 + 1.3 * d2, 0.45, 1.7), 0.85 * (1.0 - clamp(vNK * 1.6 - 0.6, 0.0, 1.0))); diffuseColor.rgb *= mix(gr * 1.35, vec3(0.62), smoothstep(330.0, 620.0, vHY)) * dt;'); };
  const t = new T.Mesh(g, m); ENV.add(t);
})();
/* Tannen: zwei Kegelstufen, gemeinsam gezeichnet */
(function () {
  const pos = [], col = [], c = new T.Color(), tri = (a, b, d, ca, cb, cd) => { pos.push(...a, ...b, ...d); [ca, cb, cd].forEach(k => col.push(c.r * k, c.g * k, c.b * k)); };
  c.copy(lin('#4a3a2b')); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, b = (k + 1) / 5 * TAU, P = (w, y, r) => [r * Math.cos(w), y, r * Math.sin(w)]; tri(P(a, 0, 0.13), P(a, 0.9, 0.10), P(b, 0, 0.13), 1, 1, 1); tri(P(b, 0, 0.13), P(a, 0.9, 0.10), P(b, 0.9, 0.10), 1, 1, 1); }
  /* sieben Astetagen mit gezacktem Rand, aussen heller als innen */
  for (let t = 0; t < 7; t++) { const y0 = 0.45 + t * 0.62, r0 = 1.30 * (1 - t / 7.6), h = 1.15 - t * 0.05, n = 12; c.copy(lin(['#2f4a2a', '#37552e'][t % 2])).multiplyScalar(1 + t * 0.05); for (let k = 0; k < n; k++) { const R = q => { const m = mod(q, n), w = m / n * TAU + t * 0.7, r = r0 * (m % 2 ? 0.72 : 1) * (0.9 + 0.2 * Math.abs(Math.sin(m * 5.3 + t * 2.1))); return [r * Math.cos(w), y0 + (m % 2 ? 0.16 : 0), r * Math.sin(w)]; }; tri(R(k), [0, y0 + h, 0], R(k + 1), k % 2 ? 0.75 : 1.5, 0.55, k % 2 ? 1.5 : 0.75); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const L = []; for (let i = 0; i < 9000 && L.length < 2300; i++) { const a = erand() * TAU, r = 84 + 900 * erand() ** 1.5, x = r * Math.cos(a), z = r * Math.sin(a); if (vnoise(x / 60 + 5, z / 60) < 0.50 - (r > 200 ? 0.12 : 0)) continue; if (Math.abs(z) < 26 && x > 0 && r < 160) continue; if (x < -26 && x > -75 && Math.abs(z + 2) < 40) continue; L.push([x, groundY(x, z) - 0.2, z, 1.5 + erand() * 1.5]); }
  const im = new T.InstancedMesh(g, envMat({ vertexColors: true, roughness: 1, side: T.DoubleSide, envMapIntensity: 0.3 }), L.length), m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), tc = new T.Color(); L.forEach(([x, y, z, k], i) => { const v = 0.75 + 0.6 * erand(); im.setColorAt(i, tc.setRGB(v * (0.95 + 0.25 * erand()), v, v * 0.9)); im.setMatrixAt(i, m.compose(new T.Vector3(x, y, z), q.setFromAxisAngle(new T.Vector3(0, 1, 0), i), s.set(k, k * (0.9 + (i % 7) * 0.05), k))); }); im.frustumCulled = false; ENV.add(im);
  /* ferne Wälder an den Hängen: einfache Kegel, für die Sicht aus dem Reiseflug */
  const p2 = [], c2 = [], far = []; [[0.1, 1.15, 3.2], [1.9, 0.75, 3.1]].forEach(([y, r, h], t) => { for (let k = 0; k < 6; k++) { const a = (k + t * 0.5) / 6 * TAU, b = (k + 1 + t * 0.5) / 6 * TAU; c.copy(lin('#35532c')).multiplyScalar(1 + t * 0.25); p2.push(r * Math.cos(a), y, r * Math.sin(a), 0, y + h, 0, r * Math.cos(b), y, r * Math.sin(b)); [1, 0.75, 1].forEach(q => c2.push(c.r * q, c.g * q, c.b * q)); } });
  const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(p2, 3)); g2.setAttribute('color', new T.Float32BufferAttribute(c2, 3)); g2.computeVertexNormals();
  for (let i = 0; i < 26000 && far.length < (TOUCH ? 3500 : 7000); i++) { const a = erand() * TAU, r = 480 + 1300 * Math.sqrt(erand()), x = r * Math.cos(a), z = r * Math.sin(a), y = groundY(x, z); if (y > 470 || vnoise(x / 140 + 3, z / 140 + 8) < 0.52) continue; far.push([x, y - 0.4, z, 3 + erand() * 1.8]); }
  const i2 = new T.InstancedMesh(g2, envMat({ vertexColors: true, roughness: 1, side: T.DoubleSide, envMapIntensity: 0.3 }), far.length); far.forEach(([x, y, z, k], i) => { const v = 0.75 + 0.6 * erand(); i2.setColorAt(i, tc.setRGB(v * 1.05, v, v * 0.9)); i2.setMatrixAt(i, m.compose(new T.Vector3(x, y, z), q.setFromAxisAngle(new T.Vector3(0, 1, 0), i), s.set(k, k, k))); }); i2.frustumCulled = false; ENV.add(i2);
})();

/* ---------- Landeplatz ---------- */
const PAD = 11;
(function () {
  const t = conTex.clone(); t.needsUpdate = true; rep(t, 1, 1);
  const pad = new T.Mesh(new T.CylinderGeometry(PAD, PAD + 0.12, 0.35, 96), [envMat({ color: 0x8d8f8d }), envMat({ map: t, roughness: 0.92 }), envMat({ color: 0x777777 })]); pad.position.y = -0.175; ENV.add(pad);
  const mk = canvasTex(2048, 2048, (g, W) => { const c = W / 2, m = W / (2 * PAD); g.clearRect(0, 0, W, W); g.strokeStyle = 'rgba(244,244,240,.94)'; g.lineWidth = 0.32 * m; g.beginPath(); g.arc(c, c, 10.4 * m, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(236,186,38,.95)'; g.lineWidth = 0.5 * m; g.beginPath(); g.arc(c, c, 6.6 * m, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(244,244,240,.95)'; g.fillRect(c - 1.5 * m, c - 1.1 * m, 3 * m, 0.4 * m); g.fillRect(c - 1.5 * m, c + 0.7 * m, 3 * m, 0.4 * m); g.fillRect(c - 0.2 * m, c - 1.1 * m, 0.4 * m, 2.2 * m);
    g.save(); g.translate(c + 8.4 * m, c); g.rotate(-PI / 2); g.font = '700 ' + 1.1 * m + 'px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2.8 t', 0, 0); g.restore(); });
  mk.anisotropy = 8; const p = addFlat(PAD * 2, PAD * 2, 0, 0, envMat({ map: mk, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), 0.003); p.renderOrder = -3;
  const lg = envMat({ color: 0x3fd06a, emissive: 0x1fae4d, emissiveIntensity: 0.8 }); for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU, m = new T.Mesh(new T.CylinderGeometry(0.07, 0.10, 0.10, 14), lg); m.position.set(10.8 * Math.cos(a), 0.05, 10.8 * Math.sin(a)); ENV.add(m); }
  /* Weg zum Hangar und Vorplatz */
  const asp = (w, d, x, z) => { const q = conTex.clone(); q.needsUpdate = true; rep(q, w / 11, d / 11); addFlat(w, d, x, z, envMat({ map: q, color: 0x8b8e92, roughness: 0.95 }), -0.03); }; asp(24, 5, -21, 0); asp(16, 34, -36, -2);
  /* weicher Schatten: wandert mit dem Helikopter und wird mit der Höhe blasser */
  const s = document.createElement('canvas'); s.width = s.height = 512; const y = s.getContext('2d'); y.shadowColor = 'rgba(0,0,0,.75)'; y.shadowBlur = 20; y.shadowOffsetX = 1000; y.fillStyle = '#000'; const EL = (cx, cy, rx, ry) => { y.beginPath(); y.ellipse(cx - 1000, cy, rx, ry, 0, 0, TAU); y.fill(); };
  const X = v => 256 - (v + 2) * 38; EL(256, X(1.2), 32, 92); EL(256, X(-4), 9, 135); EL(256, X(-4.74), 48, 9); y.shadowBlur = 5; [-1, 1].forEach(k => EL(256 + k * 42, X(0.6), 3, 52));
  MOVSH = new T.Mesh(new T.PlaneGeometry(512 / 38, 512 / 38), new T.MeshBasicMaterial({ map: new T.CanvasTexture(s), transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); MOVSH.rotation.order = 'YXZ'; MOVSH.rotation.x = -PI / 2; MOVSH.renderOrder = -2; SHG.add(MOVSH); MOVSH.rotation.z = -PI / 2; MOVSH.position.set(-2, 0.006, 0); ENV.add(SHG);
})();

/* ---------- Hangar, Tankstelle, Windsack ---------- */
let WINMAT = null;
(function () {
  const wall = envMat({ map: rep(canvasTex(512, 128, (g, w, h) => { ribsOn(g, w, h, '#b9bfc4', 8); noisy(g, w, h, 8); }), 2, 1) }), HX = -58, W = 30, Hh = 7;
  WINMAT = envMat({ map: canvasTex(2048, 512, (g, w, h) => { const m = w / W; ribsOn(g, w, h, '#b9bfc4', 0.2 * m); g.fillStyle = '#6d767f'; g.fillRect(4 * m, h * 0.2, 22 * m, h * 0.8); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect((4 + i * 3.667) * m, h * .2, 1.8 * m, h * .8); g.fillStyle = '#4a525a'; g.fillRect((4 + i * 3.667) * m - 3, h * .2, 6, h * .8); g.fillStyle = '#23303c'; g.fillRect((4.5 + i * 3.667) * m, h * .30, 2.6 * m, h * .12); } g.fillStyle = '#27313b'; g.font = '700 ' + (h * 0.12 | 0) + 'px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MOUNTAIN HELIPORT', w / 2, h * 0.11); }), emissive: 0xffffff, emissiveMap: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const m = w / W; g.fillStyle = '#ffcf8a'; for (let i = 0; i < 6; i++) g.fillRect((4.5 + i * 3.667) * m, h * .30, 2.6 * m, h * .12); }), emissiveIntensity: 0 });
  addBox(18, Hh, W, [WINMAT, wall, wall, wall, wall, wall], HX, Hh / 2, -2); const roof = envMat({ color: 0x5a3f35, side: T.DoubleSide, roughness: 0.8 }), gab = envMat({ color: 0xaeb4b9, side: T.DoubleSide }), y1 = Hh + 3.4;
  [[-17.8, Hh - 0.2], [13.8, Hh - 0.2]].forEach(([z, y]) => addQuad([HX - 10, y, z], [HX + 10, y, z], [HX + 10, y1, -2], [HX - 10, y1, -2], roof)); [HX - 9, HX + 9].forEach(x => addQuad([x, Hh, -17], [x, Hh, 13], [x, y1, -2], [x, y1, -2], gab));
  const con = envMat({ color: 0xb9bbb8 }), wh = envMat({ color: 0xe9ebec, roughness: 0.5 }), rd = envMat({ color: 0xc3262b, roughness: 0.55 }); addBox(6, 0.15, 4, con, -14, 0.05, -18); const tank = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 4.6, 32), wh); tank.rotation.z = PI / 2; tank.position.set(-14, 1.5, -18.4); ENV.add(tank); [-15.4, -12.6].forEach(x => addBox(0.3, 0.7, 1.7, con, x, 0.4, -18.4)); const lb = envMat({ map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#111417'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 118px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JET A-1', w / 2, h / 2); }) }); addBox(1.7, 0.7, 0.05, [lb, lb, lb, lb, lb, lb], -14, 1.6, -17.34); addBox(0.7, 1.5, 0.6, rd, -10.4, 0.85, -17.6);
  const pole = envMat({ color: 0xdfe3e6, metalness: 0.3, roughness: 0.5 }), pm = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, 7, 10), pole); pm.position.set(17, 3.5, 15); ENV.add(pm); const st = canvasTex(32, 256, (g, w, h) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#f4f4f2' : '#e0461f'; g.fillRect(0, i * h / 5, w, h / 5); } }), sg = new T.CylinderGeometry(0.42, 0.18, 3, 20, 4, true); sg.rotateZ(PI / 2); sg.translate(-1.5, 0, 0); const so = new T.Mesh(sg, envMat({ map: st, side: T.DoubleSide, roughness: 0.8 })); so.position.set(17, 6.8, 15); so.rotation.z = 0.30; ENV.add(so);
})();

/* ---------- Volumenwolken über den Bergen ---------- */
const CLOUDS = [], CU = { uDark: { value: 0 }, uOp: { value: 0.95 }, uSun: { value: sun.position.clone().normalize() } };
(function () {
  const mk = (cx, cy, cz, R, n, seed) => { const L = []; envSeed = seed; for (let k = 0; k < n; k++) { const a = erand() * TAU, d = Math.sqrt(erand()), r = R * (0.20 + 0.20 * erand()) * (1.15 - 0.6 * d); L.push([cx + Math.cos(a) * d * R, cy + r * 0.55 + erand() * R * 0.32 * (1 - d), cz + Math.sin(a) * d * R * 0.62, r, r * 0.72, r, 0.7 + 0.3 * erand(), 0]); } for (let k = 0; k < 7; k++) L.push([cx + (k / 6 - 0.5) * 1.5 * R, cy + R * 0.10, cz + (erand() - 0.5) * R * 0.4, R * 0.30, R * 0.14, R * 0.30, 0.6, 0]); let v = null; try { v = makeVolumenWolke(T, L, { renderer, uniforms: CU, steps: TOUCH ? 40 : 64, res: 56 }); } catch (e) { console.warn(e); } if (v) { v.mesh.renderOrder = -8; v.mesh.raycast = function () {}; ENV.add(v.mesh); CLOUDS.push(v); } };
  mk(-2600, 1350, 1500, 620, 26, 11); mk(-1900, 1500, 3000, 520, 22, 23); mk(2700, 1450, -900, 560, 22, 37); mk(300, 1600, -3300, 680, 26, 51); if (!TOUCH) mk(1900, 1550, 2700, 600, 22, 77);
})();

/* ---------- Tageszeit: hell am Tag, Dämmerung bei dunkler Seite; durchsichtige Haut dunkelt die Umgebung ab ---------- */
let skyNow = '';
function paintSky(redraw, skin) {
  const th = document.documentElement.getAttribute('data-theme'), dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const xr = Math.round(sstep(0.75, 0.25, skin == null ? 1 : skin) * 20) / 20, d = dark ? 1 : xr, key = d + '/' + xr + '/' + dark;
  if (key === skyNow) return; skyNow = key;
  const c = {}; ['top', 'mid', 'hor', 'gnd'].forEach(k => { c[k] = lin(SKY.day[k]).lerp(lin(SKY.dusk[k]), d); });
  const pos = skyGeo.attributes.position; for (let i = 0; i < pos.count; i++) { const k = skyAt(c, pos.getY(i) / SKYR); skyCol[i * 3] = k.r; skyCol[i * 3 + 1] = k.g; skyCol[i * 3 + 2] = k.b; }
  skyGeo.attributes.color.needsUpdate = true; sunSpr.visible = d < 0.5; scene.fog.color.copy(c.hor);
  const k = 1 - 0.7 * d; ENVMATS.forEach(m => m.color.copy(m.userData.c0).multiplyScalar(k));
  WINMAT.emissiveIntensity = dark && !xr ? 1.2 : 0;                                                       // Fenster leuchten in der Dämmerung
  const fade = 1 - 0.85 * xr;
  CU.uDark.value = d; CU.uOp.value = 0.95 * fade;
  if (redraw) dirty = true;
}
paintSky(false, 1);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => paintSky(true, S.skin));
new MutationObserver(() => paintSky(true, S.skin)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
