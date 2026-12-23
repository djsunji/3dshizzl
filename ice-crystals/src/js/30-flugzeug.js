// A321neo mit Cockpit aus a321neo/. Gebaut wird sie erst, wenn eine Ansicht sie braucht. Aussen: Gruppe PLN.g, Nase nach +x, Ursprung = Schwerpunkt.
// Für den Blick vom Kapitänssitz wechselt sie in eine eigene Szene (wie wetterradar/). Dazu die Eiskristalle, die am Bug vorbeifliegen und abprallen.
const PLN = { g: null, E: null, lamps: [], box: null };
const cabScene = new T.Scene(), cabCam = new T.PerspectiveCamera(58, 1, 0.04, 60);
{ const h = new T.HemisphereLight(0xeaf2ff, 0x59606b, 0.85), k = new T.DirectionalLight(0xfff1dc, 0.7), r = new T.DirectionalLight(0xbfd6ff, 0.25); k.position.set(3, 8, 4); r.position.set(-6, 3, -6); cabScene.add(h, k, r); cabScene.userData = { h, k }; }
let glowT = null;
function lamp(root, col, size, kind, pos) { if (!glowT) { const K = canvasTex(64, 64), g = K.g, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowT = K.t; } const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(size); s.position.copy(pos); s.userData.kind = kind; s.layers.set(1); root.add(s); return s; }
function plane() {
  if (PLN.g) return PLN; const g = PLN.g = new T.Group(); g.visible = false; scene.add(g);
  try {
    const E = PLN.E = window.makeA321Kabine(T, renderer, { srgb: false }), ACP = PLN.ACP = new T.Group(), CG = E.PK(20.6, 3.6, 0); ACP.add(E.ROOT); E.ROOT.position.copy(CG).multiplyScalar(-1); PLN.PW = (X, y, z) => E.PK(X, y, z).sub(CG); g.add(ACP); E.pose({ gear: 0, conf: 0 });
    for (const k of ['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'apu', 'doors', 'dims', 'glow', 'struct']) if (E.G[k]) E.G[k].visible = false;
    E.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
    const seen = new Set(); E.ROOT.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined && !seen.has(m)) { seen.add(m); m.envMapIntensity *= 0.6; } }); PLN.mats = seen;
    PLN.bulk = E.pickables.filter(o => o.userData.pid === 'bulk' || o.userData.pid === 'pilotseat'); setInside(false);
    const foot = (X, y, sd) => { const t = E.tAtY(X, E.CY + y, sd), p = E.fpt(X, t, 0), n = E.fnorm(X, t).normalize(); return { p: (p.isVector3 ? p.clone() : V(p[0], p[1], p[2])).sub(CG), n }; }; PLN.tat = foot(2.14, -1.71, 1); PLN.pit = foot(2.5, -1.74, 1); PLN.nose = PLN.PW(0, 0, 0); PLN.cy = PLN.tat.p.y + 1.71;
    PLN.lamps.push(lamp(g, '#ffffff', 3.2, 'strobe', V(-8, 3, -17.6)), lamp(g, '#ffffff', 3.2, 'strobe', V(-8, 3, 17.6)));
    const env = t => { for (const m of seen) if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }; envHooks.push(env); if (envRT) env(envRT.texture);
  } catch (e) { console.error(e); fail('The aircraft could not be built. Please reload the page.'); }
  return PLN;
}
let inside = null;
function setInside(on) { if (on === inside) return; inside = on; for (const k of ['cabin', 'interior']) if (PLN.E.G[k]) PLN.E.G[k].visible = on; PLN.bulk.forEach(o => { o.visible = !on; }); (on ? cabScene : PLN.g).add(PLN.ACP); }
let fanA = 0;
function planeLife(dt, now) { fanA += dt * 9; if (PLN.E && PLN.E.fans) for (const f of PLN.E.fans) f.set(fanA); const s = now % 1100 < 70; for (const l of PLN.lamps) l.visible = s; }
function cabCams() { const as = Math.max(0.5, camera.aspect); cabCam.fov = clamp(60 * Math.pow(as < 1.1 ? 1.1 / as : 1, 0.6), 30, 80); cabCam.aspect = camera.aspect; cabCam.position.copy(PLN.PW(2.82, 4.63, -0.5)); cabCam.lookAt(PLN.PW(1.2, 4.40, -0.36)); cabCam.updateProjectionMatrix(); camera.fov = go.f = cabCam.fov; camera.position.set(0, SIGY, 0); camera.quaternion.copy(cabCam.quaternion); camera.updateProjectionMatrix(); }

/* ---------- Bildschirme im Cockpit ---------- */
let scrT = -1e9;
function screens(now, e, pr) {
  if (now - scrT < 300 && now > scrT) return; scrT = now; const AK = PLN.E.ck, G_ = '#3ce46c', W_ = '#f1f3f5', C_ = '#33d3ff', A_ = '#ff9d1e', D = AK.DU, n = [e.n1 / 100, e.n1 / 100], q = c => c.map(a => a);
  for (const d of D.pfd) AK.drawPFD(d, { pwr: 1, roll: 0, pitch: 2.5, slip: 0, fd: 1, fdp: 0, fdr: 0, ias: 272, iasT: 272, spdMan: false, vmax: 310, vls: 215, trend: 0, mach: 0.78, alt: 35000, altT: 35000, altMan: true, gnd: false, vs: 0, hdg: 360, trk: 360, std: true, ils: null, fma: [[['SPEED', G_]], [['ALT CRZ', G_]], [['NAV', G_]], [], [['AP1', W_], ['1 FD 2', W_], ['A/THR', W_]]].map(q) });
  AK.drawISIS(D.isis, { pwr: 1, roll: 0, pitch: 2.5, ias: 272, alt: 35000, std: true }); AK.drawEWD(D.ewd, { pwr: 1, n1: [0.84, 0.84], n2: [0.92, 0.92], thr: 0.74, lim: ['CLB', '86.0%'], fob: 9800, slat: 0, flap: 0, conf: '0', memo: [['SEAT BELTS', G_], ['ENG A.ICE', G_]] });
  AK.drawSD(D.sd, { pwr: 1, page: 'hyd', hyd: [3000, 3000, 3000], ptu: 0, rat: 0, eng: [1, 1], bluePump: 1, yelec: 0, tat: Math.round(pr.show), sat: Math.round(pr.sat), gw: 75000 });
  for (const d of D.nd) { const k = 512 / 480; hg2.canvas.width = 480; hg2.canvas.height = 480; navi(hg2, 480, 480, { x: -14000 - 0, z: 52000 - S.t * 9000, y: SIGY, hd: -Math.PI / 2 }, false, 0); d.x.setTransform(1, 0, 0, 1, 0, 0); d.x.drawImage(hg2.canvas, 0, 0, d.cv.width, d.cv.height); AK.duEnd(d); }
}
const hg2 = document.createElement('canvas').getContext('2d');

/* ---------- Eiskristalle in der Luft (vergrössert): strömen nach hinten, weichen dem Bug aus, einige prallen ab ---------- */
const crySz = [];   // kommt über die Wolken, sonst deckt der Nebel die Kristalle zu
const CRY = (() => {
  const N = COARSE ? 1500 : 2600, r = rng(77), P = []; for (let i = 0; i < N; i++) P.push({ x: r(), a: r() * TAU, r0: Math.sqrt(r()), s: 0.6 + r() * 0.8, q: r() });
  const g = new T.BufferGeometry(), pos = new Float32Array(N * 6), al = new Float32Array(N * 2); g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('al', new T.BufferAttribute(al, 1).setUsage(T.DynamicDrawUsage));
  const m = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new T.Color('#ffffff') } }, vertexShader: 'attribute float al; varying float vA; void main(){ vA = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; varying float vA; void main(){ gl_FragColor = vec4(uC, vA); }' })); m.frustumCulled = false; m.renderOrder = 8;
  const dots = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: { value: 1 } }, vertexShader: 'attribute float al; varying float vA; uniform float uS; void main(){ vA = al; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uS / -m.z, 1.5, 9.0); }', fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 1.0, 1.0, vA * 1.4 * smoothstep(0.5, 0.15, d)); }' })); dots.frustumCulled = false; dots.renderOrder = 8;
  const HALT = new T.Group(); HALT.add(m, dots); HALT.matrixAutoUpdate = false; crySz.push(HALT);
  // near: nur um den Bug (7 m), sonst um das ganze Flugzeug (60 m)
  return { off() { m.visible = dots.visible = false; }, step(dt, w, near) {
    const vis = w > 0.03 && PLN.g && PLN.g.visible; m.visible = dots.visible = vis; if (!vis) return; PLN.g.updateMatrix(); HALT.matrix.copy(PLN.g.matrix);
    const L = near ? 15 : 74, W = near ? 6.2 : 34, x1 = PLN.nose.x + (near ? 4.5 : 12), n = Math.round(N * clamp(0.25 + w * 0.3, 0, 1)), v = near ? 0.42 : 0.34; g.setDrawRange(0, n * 2); dots.material.uniforms.uS.value = renderer.getPixelRatio() * stage.clientHeight * (near ? 0.030 : 0.09);
    for (let i = 0; i < n; i++) { const p = P[i]; p.x = (p.x + dt * v * p.s) % 1; const x = x1 - p.x * L, X = PLN.nose.x - x, R = X > 0 ? 2.0 * Math.sqrt(1 - Math.pow(1 - Math.min(X, 6) / 6, 2)) : 0, r0 = p.r0 * W; let rr = Math.hypot(r0, R * 1.02), sl = 0;
      const hit = near && p.q < 0.42 && r0 < 2.0; if (hit) { const Xh = 6 * (1 - Math.sqrt(Math.max(0, 1 - r0 * r0 / 4.0))); rr = X < Xh ? r0 : Math.max(R * 1.02, r0 + (X - Xh) * (0.55 + p.q)); sl = X < Xh ? 0 : 0.55 + p.q; }
      const k = near ? 0.16 : 0.7, c = Math.cos(p.a), s = Math.sin(p.a), o = i * 6; pos[o] = x; pos[o + 1] = PLN.cy + rr * s * 1.03; pos[o + 2] = rr * c; pos[o + 3] = x + k; pos[o + 4] = PLN.cy + (rr - sl * k) * s * 1.03; pos[o + 5] = (rr - sl * k) * c; const f = Math.min(1, p.x * 8, (1 - p.x) * 6, (1 - p.r0) * 5) * clamp(w * 1.2, 0.15, 1); al[i * 2] = f * 0.95; al[i * 2 + 1] = f * 0.10; }
    g.attributes.position.needsUpdate = g.attributes.al.needsUpdate = true;
  } };
})();

/* ---------- Scheibe: Tropfen, Schlieren und vorbeiziehende Kristalle, in der Nacht Elmsfeuer ---------- */
const glsS = new T.Scene(), GLS = { uW: { value: 0 }, uWet: { value: 0 }, uT: { value: 0 }, uAs: { value: 1 }, uN: { value: 0 }, uElm: { value: 0 }, uC: { value: new T.Vector2(0, 0.16) } };
{ const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: GLS, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `uniform float uW, uWet, uT, uAs, uN, uElm; uniform vec2 uC; varying vec2 vU;
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
// ein Tropfen je Zelle: (Abstand vom Rand, Höhe im Tropfen)
vec2 drop(vec2 p, float n, float dens, float sp){ p *= n; p.y -= uT * sp; vec2 i = floor(p), f = fract(p) - 0.5; float a = h1(i + n), b = h1(i * 1.7 + 3.1), life = fract(uT * (0.18 + 0.2 * a) + b); vec2 c = (vec2(a, h1(i + 9.3)) - 0.5) * 0.55, d = (f - c) * vec2(1.0, 0.82); float r = (0.10 + 0.22 * b) * smoothstep(0.0, 0.12, life) * (1.0 - smoothstep(0.75, 1.0, life)) * step(h1(i + 5.5), dens); return vec2(smoothstep(r, r * 0.72, length(d)) * step(0.02, r), d.y / max(r, 0.01)); }
void main(){ vec2 p = vec2(vU.x * uAs, vU.y); vec4 o = vec4(0.0);
  // Kristalle fliegen aus der Mitte auf die Scheibe zu
  vec2 q = p - uC * vec2(uAs, 1.0); float r = length(q), a = atan(q.y, q.x), st = 0.0; for (int k = 0; k < 3; k++) { float n = 70.0 + 50.0 * float(k), i = floor(a / 6.2832 * n), h = h1(vec2(i, float(k))), z = fract(h * 7.0 + uT * (1.5 + h)), w = abs(fract(a / 6.2832 * n) - 0.5) * 6.2832 / n * r, y = z * z * 1.7; st += smoothstep(0.0035 + 0.003 * z, 0.0, w) * smoothstep(y - 0.22 * z - 0.01, y, r) * step(r, y) * z * step(h1(vec2(i, 4.0 + float(k))), 0.75); }
  float al = clamp(st, 0.0, 1.0) * uW * 0.8; o = vec4(vec3(mix(1.0, 0.7, uN)) * al, al);
  if (uWet > 0.01) { for (int k = 0; k < 3; k++) { vec2 d = drop(p + float(k) * 3.7, k == 0 ? 9.0 : k == 1 ? 17.0 : 30.0, uWet * 0.85, k == 0 ? 0.35 : 0.0); vec3 c = mix(vec3(0.93, 0.96, 0.99), vec3(0.46, 0.53, 0.61), smoothstep(-0.9, 0.9, d.y)) * mix(1.0, 0.25, uN) + smoothstep(0.35, 0.6, d.y) * smoothstep(0.95, 0.7, d.y) * 0.35 * (1.0 - uN); float x = d.x * 0.78; o = vec4(mix(o.rgb, c, x), max(o.a, x)); }
    float run = smoothstep(0.62, 0.8, vn(vec2(p.x * 16.0, p.y * 1.2 + uT * 0.8))) * 0.22 * uWet; o.rgb = mix(o.rgb, vec3(0.80, 0.86, 0.92) * mix(1.0, 0.3, uN), run); o.a = max(o.a, run); }
  // Elmsfeuer: feine violette Fäden am unteren Scheibenrand
  if (uElm > 0.01) { float e = 0.0, t = floor(uT * 9.0); for (int k = 0; k < 7; k++) { float h = h1(vec2(float(k), t)), x0 = (float(k) / 6.0 - 0.5) * 2.2 + (h - 0.5) * 0.25, y = p.y + 0.02, len = 0.30 + 0.35 * h1(vec2(float(k), t + 2.0)); float x = x0 + (vn(vec2(y * 9.0 + h * 40.0, t)) - 0.5) * 0.30 + (vn(vec2(y * 28.0, t + h * 9.0)) - 0.5) * 0.07; float w = abs(p.x - x), s = smoothstep(-0.05, 0.05, y) * smoothstep(len, len * 0.3, y) * step(0.35, h); e += (0.0022 / (w + 0.0016) * 0.55 + 0.012 / (w + 0.05) * 0.4) * s; } e = clamp(e * uElm, 0.0, 1.0); o.rgb += vec3(0.62, 0.50, 1.0) * e; o.a = max(o.a, e * 0.7); }
  gl_FragColor = o; }`, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); m.frustumCulled = false; glsS.add(m); }
