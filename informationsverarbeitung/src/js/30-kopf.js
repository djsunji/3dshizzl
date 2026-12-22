// Der gläserne Kopf: Auge, Ohr und Körper schicken Reize; Sinnesspeicher, Aufmerksamkeit, Wahrnehmung, Arbeitsgedächtnis,
// Langzeitgedächtnis, Entscheidung und Antwort sind Stationen im Kopf. Er schaut nach −x. Einheiten frei (Kopf rund 4 hoch).
const MIND = group(scene);
const MCOL = { v: '#2f8cff', a: '#ffab1a', t: '#26c281', att: '#ffd84a', per: '#7c5cff', wm: '#ff5a8a', ltm: '#19b3c4', dec: '#ff7a3c', out: '#f1f3f5' };
const P3 = {                                      // Stationen
  eye: V(-1.5, 0.2, 0.5), ear: V(0.35, -0.2, 1.28), neck: V(0.35, -2.2, 0.2),
  sv: V(-0.98, 0.42, 0.42), sa: V(-0.62, -0.34, 0.62), st: V(-0.22, -0.92, 0.42),
  att: V(-0.3, 0.42, 0.3), per: V(0.22, 0.5, 0.25), dec: V(0.42, -0.28, 0.3), mot: V(0.62, -0.98, 0.25), out: V(1.05, -3.25, 0.5),
  ltm: V(1.34, 0.42, 0.1),
};
const headF = (x, y, z) => {
  const q = Math.abs(z);
  let d = sEll(x, y, z, [0.42, 0.72, 0], [1.78, 1.5, 1.34]);                        // Schädel
  d = smin(d, sEll(x, y, z, [-0.62, 0.62, 0], [1.02, 1.2, 1.12]), 0.5);             // Stirn
  d = smin(d, sEll(x, y, z, [-0.68, -0.36, 0], [0.96, 1.1, 0.98]), 0.45);           // Gesicht
  d = smin(d, sEll(x, y, q, [-0.86, -0.3, 0.6], [0.5, 0.36, 0.32]), 0.3);           // Wangen
  d = smin(d, sCap(x, y, q, [0.2, -0.82, 0.86], [-0.95, -1.42, 0.3], 0.16, 0.24), 0.4);   // Unterkiefer
  d = smin(d, sEll(x, y, z, [-1.22, -1.36, 0], [0.36, 0.28, 0.4]), 0.3);            // Kinn
  d = smin(d, sEll(x, y, q, [-1.36, 0.58, 0.42], [0.3, 0.11, 0.42]), 0.24);         // Brauen
  d = smax(d, -sEll(x, y, q, [-1.74, 0.22, 0.56], [0.3, 0.2, 0.32]), 0.16);         // Augenhöhle
  d = smin(d, sCap(x, y, z, [-1.52, 0.44, 0], [-1.94, -0.2, 0], 0.07, 0.12), 0.18); // Nasenrücken
  d = smin(d, sEll(x, y, z, [-1.88, -0.27, 0], [0.17, 0.12, 0.15]), 0.1);           // Nasenspitze
  d = smin(d, sEll(x, y, q, [-1.68, -0.3, 0.13], [0.17, 0.1, 0.11]), 0.14);         // Nasenflügel
  d = smin(d, sEll(x, y, z, [-1.52, -0.72, 0], [0.2, 0.085, 0.36]), 0.09);          // Lippen
  d = smin(d, sEll(x, y, z, [-1.49, -0.89, 0], [0.2, 0.1, 0.31]), 0.08);
  d = smax(d, -sCap(x, y, q, [-1.78, -0.805, 0], [-1.62, -0.8, 0.34], 0.022, 0.012), 0.05);   // Mundspalte
  d = smin(d, sCap(x, y, z, [0.62, -0.9, 0], [0.92, -2.7, 0], 0.8, 0.84), 0.4);     // Hals
  d = smin(d, sCap(x, y, q, [0.7, -0.75, 0.8], [0.05, -2.75, 0.2], 0.12, 0.14), 0.3);   // Halsmuskel
  return smin(d, sEll(x, y, z, [1.0, -3.5, 0], [1.45, 0.8, 2.9]), 0.7);             // Schultern
};
const HEADM = glassMat('#8fb4e6', 0.62, 0.05);
// nach unten läuft das Glas aus, statt mit einer Schnittkante zu enden
HEADM.vertexShader = HEADM.vertexShader.replace('varying vec3 vP;', 'varying vec3 vP; varying float vY;').replace('gl_Position', 'vY = position.y; gl_Position');
HEADM.fragmentShader = HEADM.fragmentShader.replace('varying vec3 vP;', 'varying vec3 vP; varying float vY;').replace(/\}\s*$/, ' gl_FragColor.a *= smoothstep(-3.05, -1.75, vY); }');
const HEAD = mesh(netz(headF, [-2.3, -3.2, -2.6], [2.6, 2.45, 2.6], 0.085), HEADM, MIND); HEAD.renderOrder = 30;
// Ohr für sich, feiner gerechnet: Muschel mit Rand und Gehörgang
const HELIX = [[0.22, 0.02, 1.33], [0.2, 0.2, 1.4], [0.33, 0.34, 1.44], [0.5, 0.29, 1.44], [0.58, 0.08, 1.42], [0.53, -0.16, 1.4], [0.42, -0.36, 1.37], [0.3, -0.5, 1.34], [0.21, -0.45, 1.31]], ANTI = [[0.4, 0.18, 1.39], [0.45, 0.02, 1.4], [0.42, -0.16, 1.39], [0.32, -0.27, 1.37]];
const earF = (x, y, z) => {
  let d = sEll(x, y, z, [0.37, -0.04, 1.33], [0.23, 0.4, 0.06]); d = smin(d, sEll(x, y, z, [0.29, -0.42, 1.32], [0.12, 0.13, 0.05]), 0.08);
  d = smin(d, sPath(x, y, z, HELIX, 0.036), 0.03); d = smin(d, sPath(x, y, z, ANTI, 0.026), 0.04); d = smin(d, sCap(x, y, z, [0.17, -0.12, 1.32], [0.17, -0.2, 1.37], 0.04), 0.05);
  return smax(d, -sEll(x, y, z, [0.27, -0.1, 1.42], [0.1, 0.14, 0.09]), 0.04);
};
const EARM = mesh(netz(earF, [0.05, -0.64, 1.2], [0.7, 0.44, 1.54], 0.018), HEADM, MIND); EARM.renderOrder = 31;
themeHooks.push(d => { HEADM.uniforms.uC.value.set(d ? '#9cc4ff' : '#5d86bf'); HEADM.uniforms.uA.value = d ? 0.05 : 0.07; HEADM.uniforms.uK.value = d ? 0.62 : 0.75; });

/* ---------- Gehirn: gläsern, mit Windungen, Kleinhirn und Hirnstamm ---------- */
const brainF = (x, y, z) => {
  const q = Math.abs(z); let d = sEll(x, y, q, [0.42, 0.88, 0.5], [1.5, 1.04, 0.64]); d = smin(d, sEll(x, y, q, [0.0, 0.32, 0.72], [0.9, 0.42, 0.36]), 0.25);
  d = smin(d, sEll(x, y, q, [1.32, -0.12, 0.34], [0.52, 0.36, 0.5]), 0.06); return smin(d, sCap(x, y, z, [0.62, 0.1, 0], [0.8, -1.7, 0], 0.24, 0.13), 0.2);
};
// Die Windungen zeichnet der Shader: gewundene Furchen auf der glatten Form, feine Rillen am Kleinhirn
const BRAINM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new T.Color() }, uK: { value: 0.3 } },
  extensions: { derivatives: true }, vertexShader: 'varying vec3 vN, vP, vQ; varying float vM; void main(){ vQ = position; vM = sign(position.z) * normal.z; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform vec3 uC; uniform float uK; varying vec3 vN, vP, vQ; varying float vM;
float fold(vec3 p){ p.z = abs(p.z); p *= 1.3; vec3 a = p + .34 * sin(p.yzx * 2.7 + vec3(.3, 1.9, 4.1)); a += .17 * sin(a.zxy * 5.3 + vec3(2.2, .4, 1.1)); a += .06 * sin(a.yzx * 11.);
  return sin(a.x * 6.2 + 1.3 * sin(a.y * 4.1)) + sin(a.y * 7.1 + 1.2 * sin(a.z * 4.7)) + sin(a.z * 6.6 + 1.1 * sin(a.x * 3.9)); }
void main(){ float cb = smoothstep(.02, -.06, length((vQ - vec3(1.36, -.16, sign(vQ.z) * .34)) / vec3(.6, .34, .58)) - 1.) ; float st = smoothstep(-.35, -.6, vQ.y);
  float w = mix(fold(vQ), sin(vQ.y * 46. + 2. * sin(vQ.x * 3.)) * 1.2, cb), px = length(dFdx(vQ)) + length(dFdy(vQ)), g = max(fwidth(w) / px, 3.), e = abs(w) / g; float l = 1. - smoothstep(0., mix(.045, .02, cb) + px * .5, e); l *= 1. - st;
  vec3 v = normalize(-vP); float f = 1. - abs(dot(normalize(vN), v)); float s = pow(max(dot(normalize(vN), normalize(vec3(-.3, .85, .5))), 0.), 6.) * (1. - l);
  gl_FragColor = vec4(uC + .22 * s - .1 * l, clamp(uK * (.1 + .55 * l + .3 * s + 1.1 * pow(f, 2.4)), 0., 1.) * smoothstep(-1.75, -1.1, vQ.y) * smoothstep(-.3, -.05, vM)); }` });
const BRAIN = mesh(netz(brainF, [-1.3, -1.95, -1.35], [2.15, 2.15, 1.35], 0.075), BRAINM, MIND); BRAIN.renderOrder = -2;
themeHooks.push(d => { BRAINM.uniforms.uC.value.set(d ? '#f0a8cf' : '#c06a97'); BRAINM.uniforms.uK.value = d ? 0.42 : 0.5; });

const glow = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), toneMapped: false }, o));
const frost = c => new T.MeshPhysicalMaterial({ color: lin(c), roughness: 0.12, transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide, clearcoat: 1, envMapIntensity: 1.6 });
// Auge
(function () {
  const g = group(MIND, P3.eye.toArray()); g.rotation.y = 0.62; g.rotation.z = -0.03;          // schaut etwas zum Betrachter
  const c = canvasTex(512, 512), q = c.g, r = R.rng(8); q.fillStyle = '#123a63'; q.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const a = r() * TAU, r0 = 80 + r() * 60, r1 = 150 + r() * 95; q.strokeStyle = ['#2f7fd6', '#4fa3ea', '#1c5da8', '#7cc0f2', '#d0a860'][r() < 0.08 ? 4 : (r() * 4) | 0]; q.globalAlpha = 0.5; q.lineWidth = 1 + r() * 2.5; q.beginPath(); q.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); q.lineTo(256 + Math.cos(a + 0.05) * r1, 256 + Math.sin(a + 0.05) * r1); q.stroke(); }
  q.globalAlpha = 1; const gr = q.createRadialGradient(256, 256, 60, 256, 256, 256); gr.addColorStop(0, '#05080c'); gr.addColorStop(0.22, '#05080c'); gr.addColorStop(0.3, 'rgba(5,8,12,0)'); gr.addColorStop(0.8, 'rgba(8,24,44,0)'); gr.addColorStop(1, 'rgba(8,20,36,.95)'); q.fillStyle = gr; q.fillRect(0, 0, 512, 512);
  mesh(new T.SphereGeometry(0.27, 48, 32), new T.MeshPhysicalMaterial({ color: lin('#f4f2ef'), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }), g);
  const ig = new T.RingGeometry(0.0005, 0.135, 48, 8), ip = ig.attributes.position; for (let i = 0; i < ip.count; i++) ip.setZ(i, Math.sqrt(0.273 * 0.273 - ip.getX(i) ** 2 - ip.getY(i) ** 2));
  mesh(ig, new T.MeshStandardMaterial({ map: c.t, roughness: 0.35 }), g, null, [0, -Math.PI / 2, 0]);
  const co = mesh(new T.SphereGeometry(0.17, 40, 20, 0, TAU, 0, 0.86), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, roughness: 0, clearcoat: 1, envMapIntensity: 3, depthWrite: false }), g, [-0.135, 0, 0], [0, 0, Math.PI / 2]); co.renderOrder = 5;
})();
/* ---------- Leitungen ---------- */
const PATHS = {};
function way(k, pts) { PATHS[k] = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.5); return PATHS[k]; }
way('v_in', [V(-5.4, 0.9, 1.1), V(-3.4, 0.5, 0.8), P3.eye.clone().add(V(-0.3, 0, 0)), P3.sv]);
way('a_in', [V(-2.6, -1.3, 4.2), V(-0.6, -0.6, 2.6), P3.ear.clone().add(V(0, 0, 0.25)), P3.ear, V(-0.1, -0.3, 0.9), P3.sa]);
way('t_in', [V(-0.9, -4.0, 1.4), V(0.0, -3.2, 0.7), P3.neck, P3.st]);
for (const k of ['v', 'a', 't']) way(k + '_att', [P3['s' + k], P3['s' + k].clone().lerp(P3.att, 0.5).add(V(0, k === 't' ? 0.1 : 0, 0.05)), P3.att, P3.per]);
way('per_dec', [P3.per, V(0.46, 0.12, 0.42), P3.dec]); way('dec_mot', [P3.dec, V(0.5, -0.6, 0.3), P3.mot]); way('out', [P3.dec, P3.mot, V(0.7, -1.9, 0.3), V(0.92, -2.7, 0.4), P3.out]);
way('per_ltm', [P3.per, V(0.75, 0.62, 0.35), P3.ltm]); way('ltm_dec', [P3.ltm, V(0.95, -0.02, 0.35), P3.dec]); way('per_mot', [P3.per, V(-0.02, -0.1, 0.55), V(0.12, -0.7, 0.5), P3.mot]);
way('ltm_per', [P3.ltm, V(0.8, 0.9, 0.35), P3.per]);
const PIPEM = {};
// Leitung als feines Glasrohr, in dem Licht in Richtung des Reizes läuft
const PT = { value: 0 };
function pipeOn(k, c, r) {
  const L = PATHS[k].getLength(), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: lin(c) }, uO: { value: 0.38 }, uL: { value: L }, uT: PT },
    vertexShader: 'varying vec2 vU; varying vec3 vN, vP; void main(){ vU = uv; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 uC; uniform float uO, uL, uT; varying vec2 vU; varying vec3 vN, vP; void main(){ float f = 1. - abs(dot(normalize(vN), normalize(-vP))); float s = fract(vU.x * uL * 1.5 - uT * .55); float p = smoothstep(.0, .75, s) * (1. - smoothstep(.93, 1., s)); vec3 c = mix(uC, vec3(1.), .25 * p); gl_FragColor = vec4(pow(c, vec3(1. / 2.2)), uO * (.5 + .55 * f + .9 * p) * smoothstep(0., .04, vU.x)); }' });
  Object.defineProperty(m, 'opacity', { get() { return m.uniforms.uO.value; }, set(v) { if (m.uniforms) m.uniforms.uO.value = v; } });
  PIPEM[k] = m; const o = mesh(new T.TubeGeometry(PATHS[k], 90, r || 0.022, 10, false), m, MIND); o.userData.k = k; return o;
}
for (const [k, c] of [['v_in', MCOL.v], ['a_in', MCOL.a], ['t_in', MCOL.t], ['v_att', MCOL.v], ['a_att', MCOL.a], ['t_att', MCOL.t], ['per_dec', MCOL.per], ['out', MCOL.dec], ['per_ltm', MCOL.ltm], ['ltm_dec', MCOL.ltm], ['per_mot', MCOL.t]]) pipeOn(k, c);

/* ---------- Sinnesspeicher: drei Glasschalen ---------- */
for (const [k, c] of [['sv', MCOL.v], ['sa', MCOL.a], ['st', MCOL.t]]) {
  const g = group(MIND, P3[k].toArray());
  mesh(new T.CylinderGeometry(0.19, 0.19, 0.3, 40, 1, true), frost(c), g); for (const y of [-0.15, 0.15]) mesh(new T.TorusGeometry(0.19, 0.014, 10, 48), mStd(c, { emissive: c, emissiveIntensity: 0.3 }), g, [0, y, 0], [Math.PI / 2, 0, 0]);
  mesh(new T.CylinderGeometry(0.19, 0.19, 0.015, 40), mStd(c, { transparent: true, opacity: 0.6 }), g, [0, -0.15, 0]);
}
/* ---------- Aufmerksamkeit: Scheinwerfer, der auf einen Sinnesspeicher zeigt ---------- */
const BEAM = (function () {
  const g = group(MIND, P3.att.toArray());
  mesh(new T.TorusGeometry(0.2, 0.03, 14, 56), mStd('#e0b53a', { metalness: 0.9, roughness: 0.25 }), g, null, [0, Math.PI / 2, 0]);
  const lens = mesh(new T.SphereGeometry(0.17, 32, 20), new T.MeshPhysicalMaterial({ color: lin('#ffe9a0'), roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1, depthWrite: false }), g); lens.scale.set(0.3, 1, 1);
  const cone = new T.CylinderGeometry(0.2, 0.05, 1, 40, 1, true); cone.translate(0, 0.5, 0);
  // Lichtkegel, der zum Rand und zum Ende weich ausläuft
  const cm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uC: { value: new T.Color('#ffd23a') }, uO: { value: 0.3 } }, vertexShader: 'varying vec3 vN, vP; varying float vH; void main(){ vH = position.y; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; uniform float uO; varying vec3 vN, vP; varying float vH; void main(){ float f = abs(dot(normalize(vN), normalize(-vP))); gl_FragColor = vec4(uC, uO * 1.7 * pow(f, 1.4) * (1. - .75 * smoothstep(.2, 1., vH))); }' });
  Object.defineProperty(cm, 'opacity', { get() { return cm.uniforms.uO.value; }, set(v) { if (cm.uniforms) cm.uniforms.uO.value = v; } });
  const c = mesh(cone, cm, MIND); c.position.copy(P3.att); const q = new T.Quaternion(), to = P3.sv.clone();
  function aim(p, dt, wide) { to.lerp(p, 1 - Math.exp(-dt * 9)); const d = to.clone().sub(P3.att), L = d.length(); q.setFromUnitVectors(V(0, 1, 0), d.normalize()); c.quaternion.copy(q); c.scale.set(wide, L, wide); }
  return { g, c, cm, lens, aim };
})();
/* ---------- Wahrnehmung: Prisma ---------- */
const PER = (function () { const g = group(MIND, P3.per.toArray()); const m = mesh(new T.OctahedronGeometry(0.2, 0), new T.MeshPhysicalMaterial({ color: lin(MCOL.per), roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1, flatShading: true, emissive: lin(MCOL.per), emissiveIntensity: 0.25 }), g); return { g, m }; })();
/* ---------- Arbeitsgedächtnis: sieben Plätze unter der Schädeldecke ---------- */
const SLOT = [...Array(R.WMN)].map((_, i) => { const a = (i - 3) * 13.5 * DEG; return V(0.3 + Math.sin(a) * 1.5, -0.12 + Math.cos(a) * 1.5, 0.3); });
const SLOTM = SLOT.map(p => { const g = group(MIND, p.toArray()); const m = frost(MCOL.wm); mesh(new T.CylinderGeometry(0.135, 0.105, 0.2, 32, 1, true), m, g); const rm = mStd(MCOL.wm, { emissive: MCOL.wm, emissiveIntensity: 0.25 }); mesh(new T.TorusGeometry(0.135, 0.012, 10, 40), rm, g, [0, 0.1, 0], [Math.PI / 2, 0, 0]); mesh(new T.CylinderGeometry(0.105, 0.105, 0.014, 32), rm, g, [0, -0.1, 0]); return { g, rm }; });
(function () { const p = SLOT.map(s => s.clone().add(V(0, -0.14, 0))); mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 60, 0.02, 8, false), mStd(MCOL.wm, { roughness: 0.4 }), MIND); })();
/* ---------- Langzeitgedächtnis: drei Regale mit leuchtenden Zellen (Wissen, Erlebnisse, Fertigkeiten) ---------- */
const LTM = (function () {
  const g = group(MIND, P3.ltm.toArray()), sh = [], K = ['#19b3c4', '#a05cff', '#26c281'], dm = new T.Object3D(), r = R.rng(5);
  const gold = mStd('#e9cf8a', { metalness: 0.8, roughness: 0.3 }), plate = new T.MeshPhysicalMaterial({ color: lin('#dfeaf6'), roughness: 0.08, transparent: true, opacity: 0.55, clearcoat: 1, envMapIntensity: 1.5 });
  for (let s = 0; s < 3; s++) {        // Bücher in vier Reihen, Rücken nach vorn (+z)
    const y = 0.34 - s * 0.34, sg = group(g, [0, y, 0]), B = []; mesh(new T.BoxGeometry(0.7, 0.02, 0.86), plate, sg, [0, -0.14, 0]);
    for (let row = 0; row < 4; row++) { let x = -0.33; while (x < 0.3) { const w = 0.026 + r() * 0.03, h = 0.15 + r() * 0.085, gap = r() < 0.09; if (gap) { x += 0.03; continue; } B.push({ x: x + w / 2, w, h, z: 0.32 - row * 0.21, lean: r() < 0.12 ? 0.12 : 0 }); x += w + 0.003; } }
    const n = B.length, im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: 0.42 }), n), bd = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), gold, n), base = lin(K[s]), hs = [];
    B.forEach((b, i) => { hs.push(r()); dm.rotation.set(0, 0, -b.lean); dm.position.set(b.x, -0.13 + b.h / 2, b.z); dm.scale.set(b.w, b.h, 0.17); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); im.setColorAt(i, base); dm.position.set(b.x + b.lean * b.h * 0.25, -0.13 + b.h * 0.76, b.z); dm.scale.set(b.w * 1.02, 0.009, 0.173); dm.updateMatrix(); bd.setMatrixAt(i, dm.matrix); });
    sg.add(im, bd); sh.push({ g: sg, im, base, hs, n });
  }
  for (const x of [-0.35, 0.35]) for (const z of [-0.42, 0.42]) mesh(new T.CylinderGeometry(0.008, 0.008, 0.92, 10), M.chrome, g, [x, 0.06, z]);
  const c = new T.Color();
  // hot: Regal, das gerade gelesen wird; amn: Erlebnisse fehlen; fill: wie viele neue Einträge leuchten
  function light(time, hot, amn) { sh.forEach((s, k) => { for (let i = 0; i < s.n; i++) { const tw = 0.55 + 0.25 * Math.sin(time * 1.6 + s.hs[i] * 40); let v = tw + (hot === k || hot === 'all' ? 0.9 * Math.max(0, Math.sin(time * 5 - s.hs[i] * 9)) : 0); if (amn && k === 1 && s.hs[i] < 0.72) v = 0.06; c.copy(s.base).multiplyScalar(v); s.im.setColorAt(i, c); } s.im.instanceColor.needsUpdate = true; }); }
  light(0); return { g, sh, light };
})();
/* ---------- Entscheidung: ein Tor, durch das immer nur eins passt ---------- */
const GATE = (function () { const g = group(MIND, P3.dec.toArray()), m = mStd(MCOL.dec, { emissive: MCOL.dec, emissiveIntensity: 0.25, metalness: 0.4, roughness: 0.3 }); mesh(new T.TorusGeometry(0.15, 0.035, 14, 48), m, g, null, [Math.PI / 2, 0, 0]); const bl = []; for (let i = 0; i < 6; i++) { const b = group(g, null); b.rotation.y = i * TAU / 6; bl.push(mesh(new T.BoxGeometry(0.12, 0.012, 0.09), M.alu, b, [0.09, 0, 0])); } return { g, bl, m }; })();
const MOT = (function () { const sh = new T.Shape(), n = 10; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * TAU, r = i % 4 < 2 ? 0.155 : 0.118; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const h = new T.Path(); h.absarc(0, 0, 0.05, 0, TAU, true); sh.holes.push(h); return mesh(new T.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), mStd('#aeb9c8', { metalness: 0.95, roughness: 0.28 }), MIND, P3.mot.toArray(), [0, 0.35, 0]); })();
/* ---------- Vorrat an Aufmerksamkeit: Behälter über dem Kopf ---------- */
const TANK = (function () {
  const g = group(MIND, [0.3, 2.95, 0.3]); mesh(new T.CylinderGeometry(0.42, 0.42, 0.5, 48, 1, true), M.glass, g); for (const y of [-0.25, 0.25]) mesh(new T.TorusGeometry(0.42, 0.018, 10, 56), M.steel, g, [0, y, 0], [Math.PI / 2, 0, 0]);
  const f = mesh(new T.CylinderGeometry(0.4, 0.4, 1, 48), new T.MeshPhysicalMaterial({ color: lin(MCOL.att), roughness: 0.15, transparent: true, opacity: 0.85, clearcoat: 1, emissive: lin(MCOL.att), emissiveIntensity: 0.25 }), g);
  const p = mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.3, 2.7, 0.3), V(0.25, 1.9, 0.62), V(-0.15, 1.0, 0.62), P3.att.clone().add(V(0, 0.2, 0))]), 50, 0.026, 8, false), mStd(MCOL.att, { emissive: MCOL.att, emissiveIntensity: 0.3 }), MIND);
  let v = 1; return { g, p, set(x, dt) { v += (x - v) * (1 - Math.exp(-dt * 3)); const h = Math.max(0.01, 0.47 * v); f.scale.y = h; f.position.y = -0.235 + h / 2; return v; } };
})();

/* ---------- Reize als leuchtende Kugeln, wichtige mit Ring ---------- */
const BALL = (function () {
  const N = 260, g = group(MIND), geo = new T.SphereGeometry(0.052, 18, 12), rg = new T.TorusGeometry(0.092, 0.009, 10, 40), L = [], hc = canvasTex(64, 64), hq = hc.g.createRadialGradient(32, 32, 6, 32, 32, 32); hq.addColorStop(0, 'rgba(255,255,255,.75)'); hq.addColorStop(0.45, 'rgba(255,255,255,.22)'); hq.addColorStop(1, 'rgba(255,255,255,0)'); hc.g.fillStyle = hq; hc.g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < N; i++) { const m = mesh(geo, glow('#ffffff', { transparent: true }), g), r = mesh(rg, glow('#e11d48', { transparent: true }), g); r.renderOrder = m.renderOrder = 6; const h = new T.Sprite(new T.SpriteMaterial({ map: hc.t, transparent: true, depthWrite: false, toneMapped: false })); h.scale.setScalar(0.3); h.renderOrder = 5; h.raycast = () => {}; m.add(h); L.push({ m, r, h }); }
  const col = { v: lin(MCOL.v), a: lin(MCOL.a), t: lin(MCOL.t) }; let n = 0;
  return { begin() { n = 0; }, put(p, k, a, s, imp) { if (n >= N) return; const o = L[n++]; o.m.visible = true; o.m.position.copy(p); o.m.material.color.copy(k.isColor ? k : col[k]); o.h.material.color.copy(o.m.material.color); o.h.material.opacity = a * 0.8; o.m.material.opacity = a; o.m.scale.setScalar(s || 1); o.r.visible = !!imp; if (imp) { o.r.position.copy(p); o.r.quaternion.copy(camera.quaternion); o.r.material.opacity = a; o.r.scale.setScalar(s || 1); } }, end() { for (let i = n; i < N; i++) L[i].m.visible = L[i].r.visible = false; } };
})();
let mindC = null, mindK = '';
function mindRun() { const k = [S.rate, S.focus, S.rehearse].join('|'); if (k !== mindK) { mindK = k; mindC = R.mind({ rate: S.rate, focus: S.focus, rehearse: S.rehearse }); } return mindC; }
const stp = V();
function placeMind(dt, time) {
  PT.value = time; MOT.rotation.z = -time * 0.5;
  const st = R.mindAt(mindRun(), S.t), ease = u => u * u * (3 - 2 * u); BALL.begin(); let look = null, busy = 0, dec = false;
  for (const o of st.L) {
    const x = o.x, k = x.k;
    if (o.st === 'in' || o.st === 'out') for (let q = 1; q < 5; q++) { const u = (o.st === 'in' ? o.u : ease(o.u)) - q * 0.022; if (u > 0) BALL.put(PATHS[o.st === 'in' ? k + '_in' : 'out'].getPoint(u), k, 0.55 - q * 0.11, 1 - q * 0.17, false); }
    if (o.st === 'in') stp.copy(PATHS[k + '_in'].getPoint(o.u));
    else if (o.st === 'store') stp.copy(P3['s' + k]).add(V(x.off[0] * 0.22, x.off[1] * 0.2, x.off[2] * 0.22));
    else if (o.st === 'att') { stp.copy(P3['s' + k]).add(V(x.off[0] * 0.22, x.off[1] * 0.2, x.off[2] * 0.22)).lerp(PATHS[k + '_att'].getPoint(ease(o.u) * 0.72), clamp(o.u * 3, 0, 1)); look = P3['s' + k]; busy = 1; }
    else if (o.st === 'per') { if (o.u < 0.35) stp.copy(PATHS[k + '_att'].getPoint(0.72 + 0.28 * o.u / 0.35)); else stp.copy(P3.per).lerp(SLOT[x.slot], ease((o.u - 0.35) / 0.65)); busy = 1; }
    else if (o.st === 'wm') { stp.copy(SLOT[x.slot]); if (x.reh) stp.y += 0.05 * Math.sin(time * 5 + x.slot); }
    else if (o.st === 'lost') stp.copy(SLOT[x.slot]).add(V(0, 0.16 + o.u * 0.7, 0));
    else if (o.st === 'dec') { stp.copy(SLOT[x.slot]).lerp(P3.dec, ease(clamp(o.u * 1.6, 0, 1))); dec = true; }
    else if (o.st === 'out') stp.copy(PATHS.out.getPoint(ease(o.u)));
    else if (o.st === 'ltm') stp.copy(SLOT[x.slot]).lerp(P3.ltm, ease(o.u));
    BALL.put(stp, k, o.a, o.st === 'wm' ? 1.25 : 1, x.imp);
  }
  BALL.end();
  const want = look || (S.focus === 'v' ? P3.sv : S.focus === 'a' ? P3.sa : null);
  BEAM.aim(want || P3.sv.clone().lerp(P3.sa, 0.5 + 0.5 * Math.sin(time * 1.3)), dt, want ? 1 : 1.25); BEAM.cm.opacity = look ? 0.42 : 0.2;
  GATE.bl.forEach(b => { b.rotation.z = lerp(b.rotation.z, dec ? 1.3 : 0, 1 - Math.exp(-dt * 10)); });
  LTM.light(time, st.L.some(o => o.st === 'per') ? 0 : st.L.some(o => o.st === 'ltm') ? 1 : -1, S.amn);
  SLOTM.forEach((s, i) => { const on = st.L.find(o => o.st === 'wm' && o.x.slot === i); s.rm.emissiveIntensity = on ? 0.2 + 0.6 * on.a : 0.08; });
  st.tank = TANK.set(clamp(1 - st.wm * 0.05 - (S.rehearse ? 0.3 : 0) - busy * 0.3 - (dec ? 0.12 : 0), 0.05, 1), dt);
  for (const k in PIPEM) PIPEM[k].opacity = 0.38;
  PIPEM.per_mot.opacity = 0.0;
  return st;
}

/* ---------- Fertigkeit, Regel, Wissen: ein Reiz auf seinem Weg ---------- */
const HOP = {     // [Leitung oder [von, nach]] zwischen zwei Stationen
  'in-store': 'v_in', 'store-per': 'v_att', 'store-att': 'v_att', 'att-per': 'v_att', 'per-mot': 'per_mot', 'per-ltm': 'per_ltm', 'ltm-dec': 'ltm_dec', 'dec-mot': 'dec_mot', 'mot-out': 'out',
};
const nodeAt = k => ({ in: V(-5.4, 0.9, 1.1), store: P3.sv, att: P3.att, per: P3.per, wm: SLOT[3], ltm: P3.ltm, dec: P3.dec, mot: P3.mot, out: P3.out })[k];
const srkT = () => R.SRK[S.srk].T + 1.6;
function srkState(t) {     // t in s seit Beginn dieses Durchgangs
  const d = R.SRK[S.srk], n = d.path.length - 1, u = clamp(t / d.T, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)); return { d, i, u: u - i, a: d.path[i], b: d.path[i + 1], done: t >= d.T, t: Math.min(t, d.T) };
}
function placeSrk(dt, time) {
  PT.value = time; MOT.rotation.z = -time * 0.5;
  const s = srkState(S.t), W = lin('#ffffff'); BALL.begin();
  const at = (i, u) => { const a = s.d.path[i], b = s.d.path[i + 1], h = HOP[a + '-' + b], e = u * u * (3 - 2 * u); if (h === 'v_att') return PATHS.v_att.getPoint(a === 'store' && b === 'per' ? e : a === 'store' ? e * 0.7 : 0.7 + 0.3 * e); if (h === 'out') return PATHS.out.getPoint(0.3 + 0.7 * e); if (h) return PATHS[h].getPoint(e); return nodeAt(a).clone().lerp(nodeAt(b), e).add(V(0, 0, 0.25 * Math.sin(Math.PI * e))); };
  if (!s.done) for (let k = 0; k < 9; k++) { let u = s.i + s.u - k * 0.045; if (u < 0) break; const i = Math.min(s.d.path.length - 2, Math.floor(u)); BALL.put(at(i, u - i), k ? lin(MCOL.att) : W, 1 - k * 0.11, k ? 1.4 - k * 0.12 : 1.9, false); }
  if (S.srk === 'know') for (let i = 0; i < 6; i++) if (S.t > 3 + i * 0.9 && !s.done) BALL.put(SLOT[i], ['v', 'a', 't'][i % 3], 0.9, 1.25, false);
  BALL.end();
  const near = (...k) => !s.done && (k.includes(s.a) || k.includes(s.b));
  BEAM.aim(P3.sv, dt, 1); BEAM.cm.opacity = S.srk === 'skill' ? 0.05 : near('att', 'store') ? 0.45 : 0.18;
  GATE.bl.forEach(b => { b.rotation.z = lerp(b.rotation.z, near('dec') ? 1.3 : 0, 1 - Math.exp(-dt * 10)); });
  LTM.light(time, near('ltm') ? (S.srk === 'rule' ? 0 : 'all') : S.srk === 'skill' && near('mot') ? 2 : -1, false);
  SLOTM.forEach((o, i) => { o.rm.emissiveIntensity = S.srk === 'know' && S.t > 3 + i * 0.9 && !s.done ? 0.7 : 0.08; });
  TANK.set(1 - 0.92 * (s.done ? 0 : s.d.att), dt);
  const used = { skill: ['v_in', 'v_att', 'per_mot', 'out'], rule: ['v_in', 'v_att', 'per_ltm', 'ltm_dec', 'out'], know: ['v_in', 'v_att', 'per_ltm', 'ltm_dec', 'per_dec', 'out'] }[S.srk];
  for (const k in PIPEM) PIPEM[k].opacity = used.includes(k) ? 0.75 : 0.07;
  return s;
}
