// Reiter Air: Luftsäule über dem Schweizer Seeland, massstäblich in km. Teilchenschauer, Höhenskala mit Dosisfarben, Flugzeuge, Messring.
// Gelände: echte Höhen (AWS Terrain Tiles) und Luftbild (SWISSIMAGE © swisstopo) aus vogelschlag/. x zeigt nach Westen, z nach Norden.
const airL = { sun: new T.DirectionalLight(0xfff4e2, 1.9), hemi: new T.HemisphereLight(0xdcebff, 0x5a6b58, 0.95) };
const airSun = V(-0.45, 0.62, 0.65).normalize(); airL.sun.position.copy(airSun).multiplyScalar(100); airScene.add(airL.sun, airL.hemi);
const HAZE = '#a9c4e0', ftY = ft => ft * FT;
// Himmel: unten Dunst, oben fast schwarz (die Kamera schaut durch die ganze Lufthülle)
const airSky = new T.Mesh(new T.SphereGeometry(900, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }',
  fragmentShader: `varying vec3 vP; void main(){ float e = normalize(vP).y; vec3 c = mix(vec3(0.66, 0.77, 0.88), vec3(0.30, 0.52, 0.80), smoothstep(0.0, 0.08, e)); c = mix(c, vec3(0.07, 0.17, 0.40), smoothstep(0.05, 0.19, e)); c = mix(c, vec3(0.010, 0.022, 0.065), smoothstep(0.15, 0.36, e)); gl_FragColor = vec4(c, 1.0); }` }));
airSky.renderOrder = -10; airScene.add(airSky);
(() => {
  const b = atob(LANDFAR.h), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const h = new Int16Array(u.buffer), n = LANDFAR.n, P = new Float32Array(n * n * 3), UV = new Float32Array(n * n * 2), I = [];
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { P.set([(LANDFAR.x + i * LANDFAR.s) / 1000, Math.max(0, h[k] / 4000), (LANDFAR.z + j * LANDFAR.s) / 1000], k * 3); UV.set([i / (n - 1), j / (n - 1)], k * 2); if (i < n - 1 && j < n - 1) I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  const Ug = { tG: { value: null }, uOk: { value: 0 }, uSun: { value: airSun } };
  Ug.tG.value = texL.load('../vogelschlag/fern.webp', t => { t.flipY = false; t.needsUpdate = true; aniso(t); Ug.uOk.value = 1; }, undefined, () => {}); Ug.tG.value.flipY = false;
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: Ug, vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vW; void main(){ vU = uv; vN = normal; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tG; uniform float uOk; uniform vec3 uSun; varying vec2 vU; varying vec3 vN; varying vec3 vW; void main(){ vec3 c = mix(vec3(0.36, 0.45, 0.28), texture2D(tG, vU).rgb, uOk); c *= 0.52 + 0.72 * max(dot(normalize(vN), uSun), 0.0); float sn = smoothstep(1.55, 2.1, vW.y); c = mix(c, vec3(0.93, 0.95, 0.99) * (0.5 + 0.6 * max(dot(normalize(vN), uSun), 0.0)), sn * 0.85);
  float d = distance(cameraPosition, vW), ed = max(abs(vW.x), abs(vW.z)); float f = max(1.0 - exp(-d * d / 9500.0), smoothstep(44.0, 62.0, ed)); gl_FragColor = vec4(mix(c, vec3(0.66, 0.77, 0.88), f), 1.0); }` })); airScene.add(m);
  const base = new T.Mesh(new T.CircleGeometry(880, 48), new T.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.66, 0.77, 0.88, 1.0); }' })); base.rotation.x = -Math.PI / 2; base.position.y = -0.4; airScene.add(base);
})();
// Quellwolken als Volumen (nie aus Kugeln)
let airCloud = null;
try {
  const L = []; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [cx, cz, w] of [[-14, -9, 1.5], [9, -14, 1.9], [17, -4, 1.3], [-4, -20, 1.6]]) for (let i = 0; i < 9; i++) { const a = r() * TAU, d = Math.sqrt(r()) * w * 1.5, k = 1 - d / (w * 2.2), h = 0.45 + k * 0.75; L.push([cx + Math.cos(a) * d, 1.9 + h * 0.55, cz + Math.sin(a) * d, 0.75 + k * 0.5, h, 0.7 + k * 0.45, 0.9, 0]); }
  airCloud = [0, 1, 2, 3].map(i => makeVolumenWolke(T, L.slice(i * 9, i * 9 + 9), { renderer, sun: airSun, uniforms: { uSun: { value: airSun } }, steps: matchMedia('(pointer: coarse)').matches ? 32 : 48, res: 48, density: 3 })).filter(Boolean); airCloud.forEach(c => airScene.add(c.mesh));
} catch (e) { console.warn('Wolken', e); }

/* ---------- Teilchenschauer ---------- */
// Vereinfachte Kaskade: Wege nach der Masse der Luft (freie Weglänge rund 90 g/cm²), Dichte exponentiell mit der Höhe
const ALOOP = 14, SLOW = 0.2, depth = y => 1033 * Math.exp(-y / 7.2), yOf = X => -7.2 * Math.log(Math.max(X, 0.5) / 1033), TOP = 27;
const MAIN = { tags: {} };
const shower = (() => {
  const segs = []; let s = 21; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, ex = m => -m * Math.log(1 - r() * 0.98);
  const tilt = (d, a) => { const q = r() * TAU, v = V(Math.cos(q), 0, Math.sin(q)), n = d.clone().addScaledVector(v, Math.tan(a)).normalize(); return n.y > -0.25 ? n.setY(-0.25).normalize() : n; };
  let nseg = 0, K = 0, big = false;
  const go = (p, d, X) => { const y1 = yOf(depth(p.y) + X * -d.y), L = (p.y - y1) / -d.y; const q = p.clone().addScaledVector(d, L); if (q.y < 0) { const f = p.y / (p.y - q.y); return { q: p.clone().lerp(q, f), ground: true }; } return { q, ground: false }; };
  const seg = (a, b, t, c, w) => { const dt = a.distanceTo(b) * SLOW; segs.push([a.x, a.y, a.z, b.x, b.y, b.z, t, t + dt, c, w, K]); nseg++; return t + dt; };
  const tag = (k, a, b, u) => { if (big && !MAIN.tags[k]) MAIN.tags[k] = a.clone().lerp(b, u); };
  function nucleon(p, d, t, E, n, prim) {
    if (nseg > 120) return; const e = go(p, d, prim ? 78 : ex(95)), c = prim ? PC.prim : n ? PC.n : PC.p, t1 = seg(p, e.q, t, c, prim ? 4.2 : 3 + E); if (!prim) tag(n ? 'n' : 'p', p, e.q, 0.6);
    if (e.ground || E < 0.018) return; if (prim) { MAIN.hit = big ? e.q.clone() : MAIN.hit; }
    const m = prim ? 7 : E > 0.1 ? 3 : 2; for (let i = 0; i < m; i++) nucleon(e.q, tilt(d, (prim ? 0.3 : 0.5) * (0.3 + r())), t1, E * (0.22 + 0.3 * r()), r() < (prim ? 0.55 : 0.75));
    if (E > 0.05) { const k = prim ? 4 : r() < 0.6 ? 1 : 0; for (let i = 0; i < k; i++) pion(e.q, tilt(d, 0.28 * r() + 0.04), t1, E * 0.3); const g = prim ? 3 : r() < 0.5 ? 1 : 0; for (let i = 0; i < g; i++) em(e.q, tilt(d, 0.3 * r()), t1, E * 0.32, 0); }
  }
  function pion(p, d, t, E) { const e = go(p, d, 16 + 20 * r()), t1 = seg(p, e.q, t, PC.mu, 2.4), f = go(e.q, tilt(d, 0.03), 2000 * (r() < 0.55 ? 1 : 0.35 * r())); seg(e.q, f.q, t1, PC.mu, 2.8); tag('mu', e.q, f.q, 0.75); }
  function em(p, d, t, E, n) { if (E < 0.022 || n > 3 || nseg > 150) return; const e = go(p, d, 30 + 22 * r()), t1 = seg(p, e.q, t, PC.e, 2.2); tag('e', p, e.q, 0.9); if (e.ground) return; em(e.q, tilt(d, 0.12 + 0.16 * r()), t1, E * 0.55, n + 1); em(e.q, tilt(d, 0.12 + 0.16 * r()), t1, E * 0.45, n + 1); }
  const start = (x, z, t, dx, dz, k, b) => { nseg = 0; K = k; big = b; const d = V(dx, -1, dz).normalize(), p = V(x - dx * 9, TOP, z - dz * 9); nucleon(p, d, t, 1, false, true); };
  start(1.2, 0, 0, 0.1, 0.03, 0, true);
  for (let i = 0; i < 11; i++) start(-16 + 34 * r(), -13 + 13 * r(), 0.8 + i * 1.15, (r() - 0.5) * 0.7, (r() - 0.5) * 0.4, 0.12 + 0.85 * (i * 0.382 % 1), false);
  return segMesh(segs, { loop: ALOOP, fade: 1.7, min: 0.05, scene: airScene, solid: true });
})();
let airT = 1.2;

/* ---------- Höhenskala mit Farben der Dosisleistung und Messring ---------- */
const RX = -8.6, scaleU = { uD: { value: new Array(33).fill(0) } }, SCALE_TOP = 65000;
const scaleM = new T.Mesh(new T.PlaneGeometry(0.75, ftY(SCALE_TOP)), new T.ShaderMaterial({ uniforms: scaleU, side: T.DoubleSide, vertexShader: 'varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uD[33]; varying float vY; ${DOSE_GLSL} void main(){ float y = vY * 31.999, d = 0.0; for (int i = 0; i < 32; i++) { float f = y - float(i); if (f >= 0.0 && f < 1.0) d = mix(uD[i], uD[i + 1], f); } gl_FragColor = vec4(ramp(d), 1.0); }` }));
scaleM.position.set(RX, ftY(SCALE_TOP) / 2, 0); airScene.add(scaleM);
lineMesh([10, 20, 30, 40, 50, 60].map(k => ({ p: [V(RX - 0.38, ftY(k * 1000), 0.02), V(RX + 0.75, ftY(k * 1000), 0.02)], c: '#ffffff', w: 2 })), { scene: airScene, normal: true });
for (const k of [100, 200, 300, 400, 500, 600]) mkLabel('FL ' + k, 'grid', () => V(RX + 0.95, ftY(k * 100), 0), { air: true, pr: 4 }).d.style.transform = 'translate(0,-50%)';
const ring = new T.Group(); airScene.add(ring);
const ringU = { uC: { value: new T.Color('#fff') }, uT: { value: 0 } };
{ const d = new T.Mesh(new T.PlaneGeometry(24, 12), new T.ShaderMaterial({ uniforms: ringU, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; varying vec2 vU; void main(){ vec2 e = min(vU, 1.0 - vU) * vec2(24.0, 12.0); float b = 1.0 - smoothstep(0.03, 0.10, min(e.x, e.y)); vec2 g = abs(fract(vU * vec2(24.0, 12.0) / 2.0) - 0.5) * 2.0; float l = smoothstep(0.96, 1.0, max(g.x, g.y)); gl_FragColor = vec4(uC, 0.13 + 0.8 * b + 0.16 * l); }' })); d.rotation.x = -Math.PI / 2; d.position.x = 2.4; d.renderOrder = 5; ring.add(d); }

/* ---------- Flugzeuge (vergrössert) ---------- */
function envFor(sc) { const es = new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), airSky.material)); const pm = new T.PMREMGenerator(renderer), t = pm.fromScene(es, 0.03).texture; pm.dispose(); return t; }
const airG = { a321: new T.Group(), c172: new T.Group() }; let PROP = null; airScene.add(airG.a321, airG.c172);
try {
  const A = window.makeA321(T, renderer, { srgb: true });
  A.ROOT.traverse(c => { if (c.isSprite) c.visible = false; else if (c.userData && c.userData.kind === 'beam') c.visible = false; if (c.isMesh) c.castShadow = c.receiveShadow = false; });
  for (const s of A.surfs) s.piv.quaternion.identity();
  if (A.gearN) A.gearN.grp.rotation.z = 92 * DEG; for (const m of A.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); } for (const b of A.braces) b.visible = false;
  A.ROOT.updateMatrixWorld(true); const c = new T.Box3().setFromObject(A.ROOT).getCenter(V(0, 0, 0)); A.ROOT.position.sub(c); airG.a321.add(A.ROOT); airG.fans = A.fans || [];
} catch (e) { console.error('A321', e); }
try {
  const C1 = makeC172(T), o = C1.root; o.traverse(c => { if (c.isMesh) c.castShadow = false; if (c.userData && c.userData.part) c.userData = {}; }); o.updateMatrixWorld(true); const c = new T.Box3().setFromObject(o).getCenter(V(0, 0, 0)); o.position.sub(c); airG.c172.add(o); const p = o.getObjectByName('propeller'); PROP = p ? p.children[0] : null;
} catch (e) { console.error('C172', e); }
{ const env = envFor(); airScene.environment = env; }
airG.a321.scale.setScalar(0.052); airG.a321.position.set(4.6, ftY(37000), 1.5); airG.a321.rotation.y = -0.35;
airG.c172.scale.setScalar(0.11); airG.c172.position.set(5.6, ftY(8000), 2.5); airG.c172.rotation.y = -0.35;
const airRc = () => ALATS[S.alat][1];
function placeAir(dt) {
  if (S.mode !== 'air') return; airT += dt; shower.U.uT.value = airT;
  const d = gcr(S.aft, airRc(), S.sun), q = gcr(45000, airRc(), S.sun) / gcr(45000, 0, 0); shower.U.uKeep.value = 0.04 + 0.96 * q;
  for (let i = 0; i < 33; i++) scaleU.uD.value[i] = gcr(i / 32 * SCALE_TOP, airRc(), S.sun);
  ring.position.y = ftY(S.aft) + 0.02; doseCol(d, ringU.uC.value); if (PROP) PROP.rotation.x += dt * 30; for (const f of airG.fans || []) if (f.set) f.set((airT * 9) % TAU);
}
const inA = () => S.mode === 'air', AL = (h, get, o) => mkLabel(h, 'tag', get, Object.assign({ air: true }, o));
const ringLb = mkLabel('', 'note', () => V(-7.2, ring.position.y, 0), { air: true, pr: 0 }); ringLb.d.style.transform = 'translate(0,-50%)';
AL('A321neo<small>FL 370, enlarged</small>', () => airG.a321.position.clone().add(V(0, 0.75, 0)), { pr: 1, c: '#8c9cab' });
AL('Cessna 172<small>8,000 ft, enlarged</small>', () => airG.c172.position.clone().add(V(0, 0.45, 0)), { pr: 1, c: '#8c9cab' });
const shown = t => airT % ALOOP > t && airT % ALOOP < 12;
AL('Primary proton', () => MAIN.hit.clone().add(V(-0.35, 3.2, 0)), { pr: 1, c: PC.prim });
AL('First collision', () => MAIN.hit, { pr: 2, c: '#ffffff', show: () => shown(1.6) });
for (const [k, n] of [['n', 'Neutron'], ['p', 'Proton'], ['mu', 'Muon'], ['e', 'Electrons & photons']]) AL(n, () => MAIN.tags[k] || null, { pr: 3, c: PC[k], show: () => shown(3) });
