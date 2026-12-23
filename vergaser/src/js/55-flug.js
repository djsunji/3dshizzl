// Flug: eigene Szene in Metern. Die Cessna 172 (cessna-172/, über instrumente/src/c172-auszug.js) steht im Ursprung, Boden und Wolken ziehen vorbei.
// Unten im Bild ein Einblick in den Vergaser: dieselbe Hauptszene durch eine zweite Kamera (drawInset).
const FLS = new T.Scene(), FY = { clouds: [] }; FLS.environment = scene.environment;
const FSUN = V(-0.45, 0.62, 0.52).normalize(), HAZE = new T.Color(0.74, 0.82, 0.9);
(function () {
  FLS.add(new T.HemisphereLight(0xdcebff, 0x6d7a52, 0.55)); const sun = new T.DirectionalLight(0xfff3e0, 1.7); sun.position.copy(FSUN).multiplyScalar(50); FLS.add(sun);
  // Himmel mit zwei fernen Höhenzügen im Dunst
  const U = FY.u = { uH: { value: 1400 }, uX: { value: 0 }, uHaze: { value: HAZE }, uSun: { value: FSUN }, uGrey: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(30000, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `
varying vec3 vD; uniform vec3 uHaze, uSun; uniform float uH, uGrey;
float h1(float p){ return fract(sin(p * 91.7) * 43758.5); } float n1(float p){ float i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
void main(){ vec3 d = normalize(vD); float a = atan(d.z, d.x) * 9., e = d.y + uH / 29000.;
  vec3 c = mix(uHaze, vec3(.26, .5, .82), pow(clamp(d.y * 1.5 + .03, 0., 1.), .62)); c = mix(c, vec3(.13, .33, .66), clamp(d.y * .9 - .25, 0., 1.)); c += vec3(1., .85, .6) * (pow(max(dot(d, uSun), 0.), 350.) * .8 + pow(max(dot(d, uSun), 0.), 14.) * .1);
  float r2 = .012 + .022 * n1(a) + .009 * n1(a * 3.1) + .003 * n1(a * 9.), r1 = .004 + .015 * n1(a * 1.6 + 40.) + .006 * n1(a * 5. + 9.);
  c = mix(c, mix(uHaze, vec3(.45, .57, .7), .55), smoothstep(.0012, -.0012, e - r2)); c = mix(c, mix(uHaze, vec3(.36, .48, .52), .62), smoothstep(.0012, -.0012, e - r1));
  c = mix(c, uHaze * .93, uGrey * .9); gl_FragColor = vec4(c, 1.); }` })); sky.renderOrder = -5; sky.frustumCulled = false; FLS.add(sky); FY.sky = sky;
  const gr = new T.Mesh(new T.CircleGeometry(29500, 96), new T.ShaderMaterial({ uniforms: U, extensions: { derivatives: true }, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: ACKER_GLSL + `
varying vec3 vW; uniform vec3 uHaze; uniform float uX, uGrey;
void main(){ vec2 p = vec2(vW.x + uX, vW.z) / 1000.; float px = max(length(dFdx(p)), length(dFdy(p))) * .8, D = length(vW - cameraPosition) / 1000.; vec3 c = acker(p, max(px, .0004)); float w = smoothstep(.72, .78, vn(p * .55 + 3.)); c = mix(c, vec3(.13, .22, .11) * (.8 + .4 * vn(p * 60.)), w * .95);
  c = mix(c, vec3(.9, .93, .96) * (.86 + .12 * vn(p * 9.)), uGrey * .72 * (1. - w * .55)); c = mix(uHaze * mix(1., .93, uGrey), c * 1.04, exp(-D * mix(.05, .4, uGrey))); gl_FragColor = vec4(c, 1.); }` })); gr.rotation.x = -Math.PI / 2; gr.frustumCulled = false; FLS.add(gr); FY.ground = gr;
})();
// Volumenwolken: drei Formen, je zweimal gesetzt. Sie ziehen nach hinten weg und kommen vorne wieder
function buildClouds() {
  if (FY.cl) return; FY.cl = true; const CU = { uOp: { value: 1 }, uSun: { value: FSUN } }, LOW = matchMedia('(pointer:coarse)').matches;
  [5, 23, 71].forEach((s, k) => { const r = rng(s), L = [], n = 13; for (let i = 0; i < n; i++) { const a = r() * TAU, q = Math.sqrt(r()), R0 = 210 + 60 * k, top = r() < 0.4 ? 1 : 0; L.push([Math.cos(a) * q * R0 * 1.3, 70 + top * 95 * (1 - q) + r() * 26, Math.sin(a) * q * R0, 150 + 70 * r(), 78 + 40 * r() * (1 - q * 0.5) + top * 24, 140 + 60 * r(), 0.5 + 0.5 * top, 0]); }
    const w = makeVolumenWolke(T, L, { renderer, uniforms: CU, steps: LOW ? 34 : 56, res: 48, density: 0.045 }); if (!w) return; for (let j = 0; j < 3; j++) { const m = j ? w.mesh.clone() : w.mesh; const g = new T.Group(); g.add(m); g.userData = { x0: [1500, 6200, -3000, 9500, 3600, 12500, -6500, 7800, 14500][k + j * 3], z: [-4200, -5600, 4600, -9500, -12500, -7200, -6800, 6500, -14500][k + j * 3] }; g.rotation.y = k + j * 2; g.scale.setScalar(2.1 + 0.35 * ((k * 2 + j) % 3)); m.frustumCulled = false; m.raycast = () => {}; FLS.add(g); FY.clouds.push(g); } });
}
// Schneefall: Striche, die am Flugzeug vorbeiziehen
const SNOWF = (function () { const n = 900, r = rng(33), P = new Float32Array(n * 6), g = new T.BufferGeometry(), it = []; for (let i = 0; i < n; i++) it.push([r(), (r() - 0.5) * 34, (r() - 0.5) * 60]); g.setAttribute('position', new T.BufferAttribute(P, 3)); const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false })); m.frustumCulled = false; m.visible = false; FLS.add(m); let q = 0;
  return { m, step(dt, v) { q = (q + dt * v / 70) % 1; it.forEach((a, i) => { const x = 35 - ((a[0] + q) % 1) * 70, y = a[1] + 0.05 * x; P.set([x, y, a[2], x + 0.55, y + 0.05, a[2]], i * 6); }); g.attributes.position.needsUpdate = true; } }; })();
let C17 = null;
function buildC172() {
  if (C17) return; C17 = makeC172(T); const r = C17.root; r.traverse(o => { o.raycast = () => {}; if (o.isMesh) o.castShadow = o.receiveShadow = false; }); r.rotation.set(0, 0, 0); r.updateMatrixWorld(true); const c = new T.Box3().setFromObject(r).getCenter(V()); const g = new T.Group(); r.position.sub(c); g.add(r); FLS.add(g); FY.ac = g; const p = r.getObjectByName('propeller'); FY.prop = p ? p.children[0] : null;
  // Russfahne: dunkler Rauch aus dem Auspuff bei zu fettem Gemisch
  FY.smoke = []; for (let i = 0; i < 26; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: DOT, color: 0x23211f, transparent: true, opacity: 0, depthWrite: false })); s.userData.u = i / 26; g.add(s); FY.smoke.push(s); }
}
function enterFly() { buildC172(); buildClouds(); }
let flyX = 0;
function setFly(e, s, dt) {
  const des = s.des, al = clamp(W1G / (0.5 * R.isa(e.h).rho * e.v * e.v * 16.2 * 0.09), 0.5, 13) - 3; FY.ac.rotation.z = ((e.gam || 0) / DEG + al) * DEG; const sh = e.rough * 0.012; FY.ac.position.set(0, Math.sin(UT.value * 51) * sh, Math.sin(UT.value * 43) * sh);
  if (FY.prop) FY.prop.rotation.x += dt * e.rpm / 60 * TAU * 0.13; flyX += e.v * dt; FY.u.uX.value = flyX % 1e6; const h = e.h * 0.3048; FY.u.uH.value = h; FY.ground.position.y = -h; FY.u.uGrey.value = s.wet ? 1 : 0; HAZE.setRGB(...(s.wet ? [0.77, 0.8, 0.84] : [0.74, 0.82, 0.9])); FY.sky.position.copy(camera.position); SNOWF.m.visible = s.wet; if (s.wet) SNOWF.step(dt, e.v * 0.6);
  FY.clouds.forEach((g, i) => { g.visible = !s.wet; let x = (g.userData.x0 - flyX) % 24000; if (x < -9000) x += 24000; g.position.set(x, 1640 - h + (i % 3) * 60, g.userData.z); });
  const sm = e.lit ? smooth(e.a.phi, 1.42, 1.7) : 0; FY.smoke.forEach((o, i) => { o.userData.u = (o.userData.u + dt * 1.3) % 1; const u = o.userData.u; o.position.set(2.1 - u * 9, -0.95 - u * 0.25 + Math.sin(i * 7) * u * 0.35, 0.35 + Math.cos(i * 5) * u * 0.35); o.scale.setScalar(0.25 + u * 1.5); o.material.opacity = sm * 0.34 * (1 - u) * Math.min(1, u * 9); });
}
const W1G = 1043 * 9.81;
/* Einblick: zweites Bild derselben Vergaser-Szene */
const cam2 = new T.PerspectiveCamera(30, 1, 0.1, 200), insEl = $('#inset');
function drawInset() {
  if (insEl.hidden) return; const a = insEl.getBoundingClientRect(), b = stage.getBoundingClientRect(), x = a.left - b.left, y = b.bottom - a.bottom, w = a.width, h = a.height; if (w < 20) return; cam2.aspect = w / h; const f = S.wet; if (f) { cam2.position.set(-13.5, -4.6, 18); cam2.lookAt(-3.2, -10.2, 0); } else { cam2.position.set(-1.5, 5.4, 15.5); cam2.lookAt(0, 3.35, 0); } setOut('#insT', f ? 'Air filter and flap' : 'Throttle valve'); cam2.updateProjectionMatrix();
  renderer.setScissorTest(true); renderer.setScissor(x, y, w, h); renderer.setViewport(x, y, w, h); renderer.setClearColor(isDark() ? 0x16233c : 0xe6eef7, 1); renderer.clear(); renderer.render(scene, cam2); renderer.setClearColor(0x000000, 0); renderer.setScissorTest(false); renderer.setViewport(0, 0, stage.clientWidth, stage.clientHeight);
}
