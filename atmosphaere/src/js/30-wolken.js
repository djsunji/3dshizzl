// Wolken aus vielen weichen Ballen (InstancedMesh mit eigenem Shader): hell oben, dunkler an der Basis, weicher Rand.
// Jeder Ballen hat einen «Auftritt» aRev (0…1): mit uProg wachsen die Ballen der Reihe nach, so entsteht eine Wolke im Ablauf.
// Dazu Niederschlag (Regen unter, Schnee über der Nullgradgrenze), Cirrus als Faserstreifen und die zehn Wolkengattungen.
const PUFF_GEO = new T.IcosahedronGeometry(1, 3);
// Rauschen (3D-Wertrauschen) für unregelmässige Ränder: Ballen werden beulig, der Rand franst aus
const NOISE_GL = `float h3(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
const PUFF_VS = `attribute float aShade; attribute float aRev; uniform float uProg; uniform float uT; varying vec3 vN; varying vec3 vW; varying float vSh; varying float vA;
${NOISE_GL}
void main(){ float g = smoothstep(aRev, aRev + 0.07, uProg); vec3 seed = instanceMatrix[3].xyz * 1.7;
  float b = n3(position * 2.1 + seed + vec3(0.0, uT * 0.05, 0.0)) * 0.65 + n3(position * 4.7 + seed.zxy) * 0.35;
  vec3 pos = position * (0.86 + 0.32 * b);
  vec4 w = modelMatrix * instanceMatrix * vec4(pos * max(g, 0.001), 1.0);
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vW = w.xyz; vSh = aShade; vA = g; gl_Position = projectionMatrix * viewMatrix * w; }`;
const PUFF_FS = `uniform vec3 uSun; uniform float uDark; uniform float uOp; uniform vec3 uTint; uniform float uFlash; varying vec3 vN; varying vec3 vW; varying float vSh; varying float vA;
${NOISE_GL}
void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float ndl = dot(n, uSun), nv = abs(dot(n, v));
  float lit = 0.68 + 0.3 * max(ndl, 0.0) + 0.08 * ndl;
  vec3 base = mix(vec3(0.62, 0.67, 0.76), vec3(1.04, 1.03, 1.0), smoothstep(0.0, 0.85, vSh));
  vec3 c = uTint * lit * base;
  float rim = pow(1.0 - nv, 3.0); c += vec3(1.0, 0.96, 0.88) * rim * (0.12 + 0.45 * max(dot(-v, uSun), 0.0)) * (1.0 - uDark);
  c = mix(c, c * vec3(0.34, 0.38, 0.52), uDark);
  c += vec3(0.72, 0.78, 1.0) * uFlash * (1.1 - vSh * 0.5);
  float nz = n3(vW * 3.1) * 0.6 + n3(vW * 7.3) * 0.4;
  float a = uOp * vA * smoothstep(0.04, 0.75, nv * (0.7 + 0.6 * nz));
  gl_FragColor = vec4(c, a); }`;
const puffMats = [];
function puffMat(tint, op) {
  const m = new T.ShaderMaterial({ uniforms: { uSun: { value: SUN }, uDark: { value: 0 }, uOp: { value: op === undefined ? 0.92 : op }, uTint: { value: new T.Color(tint || '#ffffff') }, uProg: { value: 1 }, uT: { value: 0 }, uFlash: { value: 0 } },
    vertexShader: PUFF_VS, fragmentShader: PUFF_FS, transparent: true, depthWrite: false });
  puffMats.push(m); return m;
}
themeHooks.push(d => puffMats.forEach(m => { m.uniforms.uDark.value = d ? 1 : 0; }));
// Ballen: [x, y, z, rx, ry, rz, shade 0…1, rev 0…1] → InstancedMesh
function puffs(list, mat) {
  // mit WebGL2 als Volumenwolke (Raymarching, 29-volumenwolken.js), sonst als Ballen
  const VW = list.length ? makeVolumenWolke(T, list, { uniforms: mat.uniforms, renderer }) : null;
  if (VW) { VW.mesh.userData.vol = VW; return VW.mesh; }
  const n = Math.max(1, list.length), im = new T.InstancedMesh(PUFF_GEO, mat, n), o = new T.Object3D();
  const sh = new Float32Array(n), rv = new Float32Array(n);
  list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.scale.set(p[3], p[4], p[5]); o.rotation.set(0, p[0] * 1.7 + p[2], 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); sh[i] = p[6]; rv[i] = p[7] || 0; });
  if (!list.length) { o.scale.setScalar(0); o.updateMatrix(); im.setMatrixAt(0, o.matrix); }
  im.geometry = PUFF_GEO.clone(); im.geometry.setAttribute('aShade', new T.InstancedBufferAttribute(sh, 1)); im.geometry.setAttribute('aRev', new T.InstancedBufferAttribute(rv, 1));
  im.frustumCulled = false; return im;
}
const rnd = (() => { let s = 1; return { seed(v) { s = v; }, r() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; } }; })();
const rr = (a, b) => a + (b - a) * rnd.r();

/* ---------- Bausteine: Haufenwolke, Amboss, Schicht ---------- */
// Haufenwolke mit flacher Basis bei yb, Gipfel bei yt (Bild), Breite w. rev wächst von der Basis nach oben.
function cuPuffs(out, x, z, yb, yt, w, o) {
  o = o || {}; const H = Math.max(0.3, yt - yb), lay = Math.max(2, Math.round(H / (o.step || 0.55)));
  for (let i = 0; i <= lay; i++) {
    const u = i / lay, y = yb + H * u, rad = w * (o.tower ? 0.5 * (1 - 0.25 * u) * (1 + 0.1 * Math.sin(u * 17 + x)) : 0.55 * Math.sqrt(Math.max(0.05, 1 - Math.pow(u, 2.2))) + 0.12);
    const n = Math.max(1, Math.round(rad * 3.2));
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU + rr(0, 0.6), r = rad * rr(0.25, 0.75), pr = Math.max(0.28, rad * rr(0.45, 0.7));
      const py = i === 0 ? yb + pr * 0.32 : y;
      out.push([x + Math.cos(a) * r, py, z + Math.sin(a) * r, pr, i === 0 ? pr * 0.35 : pr * rr(0.8, 1), pr, clamp(u * 1.2 + 0.05, 0, 1), u * (o.revK || 1) + (o.rev0 || 0)]);
    }
  }
  return out;
}
// flache, breite Scheibe (Amboss) bei y, Radius R, nach +x gezogen
function anvilPuffs(out, x, z, y, R, rev0) {
  const n = Math.round(40 + R * R * 1.6);
  for (let k = 0; k < n; k++) {
    const a = rr(0, TAU), r = Math.sqrt(rnd.r()) * R, px = x + Math.cos(a) * r * 1.3 + R * 0.35, pz = z + Math.sin(a) * r * 0.85, pr = rr(0.8, 1.4) * (0.6 + R / 14);
    out.push([px, y + rr(-0.3, 0.3) - Math.max(0, r / R - 0.55) * 0.9, pz, pr * 1.3, pr * 0.45, pr * 1.3, 0.9, (rev0 || 0.85) + rr(0, 0.12) * r / R]);
  }
  return out;
}
// Schicht von x0…x1, z0…z1 zwischen yb und yt; lumpy: Ballen grösser und unregelmässig (Sc), sonst glatt (St, As, Ns)
function layerPuffs(out, x0, x1, z0, z1, yb, yt, o) {
  o = o || {}; const st = o.step || 1.1, H = Math.max(0.12, yt - yb);
  for (let x = x0; x <= x1; x += st) for (let z = z0; z <= z1; z += st) {
    const n = Math.max(1, Math.round(H / (st * 0.6)));
    for (let k = 0; k < n; k++) {
      const pr = st * (o.lumpy ? rr(0.7, 1.15) : rr(0.75, 0.95)), y = yb + H * (n === 1 ? 0.5 : k / (n - 1));
      out.push([x + rr(-0.35, 0.35) * st, y + (o.lumpy ? rr(-0.1, 0.25) : 0), z + rr(-0.35, 0.35) * st, pr, Math.min(pr * (o.flat || 0.38), H * 0.75 + 0.05), pr, n === 1 ? 0.7 : k / (n - 1) * 0.8 + 0.2, o.revX ? clamp((x - x0) / (x1 - x0 || 1), 0, 1) * 0.9 : 0]);
    }
  }
  return out;
}

/* ---------- Niederschlag ---------- */
// Punkte fallen in einem Kasten; über uZero (Bild-y der Nullgradgrenze) weiss als Schnee, darunter blaugrau als Regen
const PRECIP_VS = `attribute float aR; uniform float uT; uniform float uTop; uniform float uBot; uniform float uZero; uniform float uS; varying float vSnow; varying float vF;
void main(){ float h = uTop - uBot; float y = uTop - mod(position.y + uT * mix(1.6, 5.0, aR), h); vec3 p = vec3(position.x + sin(uT * 0.7 + aR * 9.0) * 0.08, y, position.z);
  vSnow = step(uZero, y); vF = smoothstep(uBot, uBot + 0.3, y) * smoothstep(uTop, uTop - 0.3, y); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = uS * mix(3.6, 1.7, vSnow) / -mv.z * 40.0; gl_Position = projectionMatrix * mv; }`;
// Regen als feine schräge Striche, Schnee als runde Flocken
const PRECIP_FS = `uniform float uDark; varying float vSnow; varying float vF; void main(){ vec2 q = gl_PointCoord - 0.5; float a;
  if (vSnow > 0.5) { if (length(q) > 0.5) discard; a = smoothstep(0.5, 0.2, length(q)) * 0.95; }
  else { float x = q.x + q.y * 0.18; if (abs(x) > 0.09) discard; a = (1.0 - abs(x) / 0.09) * smoothstep(0.5, -0.1, q.y) * smoothstep(-0.5, -0.3, q.y) * 0.8; }
  vec3 c = mix(vec3(0.5, 0.62, 0.78), vec3(1.0), vSnow); c = mix(c, c * 0.75, uDark); gl_FragColor = vec4(c, vF * a); }`;
function precip(n) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), r = new Float32Array(n);
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aR', new T.BufferAttribute(r, 1));
  const m = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uTop: { value: 1 }, uBot: { value: 0 }, uZero: { value: 99 }, uS: { value: 2.2 * Math.min(2, devicePixelRatio || 1) }, uDark: { value: 0 } }, vertexShader: PRECIP_VS, fragmentShader: PRECIP_FS, transparent: true, depthWrite: false });
  const pts = new T.Points(g, m); pts.frustumCulled = false;
  // place(box): Punkte in x0…x1, z0…z1 verteilen; Boden folgt dem Gelände über die Unterkante (einfach: tiefste Höhe)
  pts.place = (x0, x1, z0, z1, top, bot, zero, count) => {
    const k = Math.min(n, count || n);
    for (let i = 0; i < n; i++) { const on = i < k; p[i * 3] = on ? rr(x0, x1) : 0; p[i * 3 + 1] = rr(0, Math.max(0.1, top - bot)); p[i * 3 + 2] = on ? rr(z0, z1) : 9999; r[i] = rnd.r(); }
    g.attributes.position.needsUpdate = true; g.attributes.aR.needsUpdate = true; g.setDrawRange(0, k);
    m.uniforms.uTop.value = top; m.uniforms.uBot.value = bot; m.uniforms.uZero.value = zero;
  };
  return pts;
}
const precipAll = [];
themeHooks.push(d => precipAll.forEach(p => { p.material.uniforms.uDark.value = d ? 1 : 0; }));

/* ---------- Blitze im Cumulonimbus ---------- */
// Quellen liefern src() → { x, z, yb, r, mat } oder null; ein Blitz zuckt alle paar Sekunden, die Wolke leuchtet dabei auf
const BOLT = tubes(2.2), BOLT_G = tubes(8); BOLT.renderOrder = 7; BOLT_G.renderOrder = 6; BOLT.visible = BOLT_G.visible = false; scene.add(BOLT, BOLT_G);
const BOLT_SRC = [];
let boltNext = 0, boltEnd = 0, boltCur = null;
const mr = (a, b) => a + (b - a) * Math.random();
function boltPath(q) {
  const an = mr(0, TAU), rq = q.r * mr(0.8, 1.05); let x = q.x + Math.cos(an) * rq, z = q.z + Math.sin(an) * rq, y = q.yb; const L = [], main = [], st = Math.max(0.12, (y - Y(hFt(x, z))) / 13);
  main.push(V(x, y, z));
  for (let i = 0; i < 80 && y > Y(hFt(x, z)); i++) {
    y -= st * mr(0.6, 1.3); x += mr(-0.6, 0.6) * st; z += mr(-0.6, 0.6) * st; main.push(V(x, Math.max(y, Y(hFt(x, z))), z));
    if (Math.random() < 0.22) { const b = [main[main.length - 1].clone()]; let bx = x, by = y, bz = z; const dx = mr(-0.4, 0.4), dz = mr(-0.4, 0.4); for (let k = 0; k < 5; k++) { by -= st * mr(0.4, 0.9); bx += (dx + mr(-0.15, 0.15)) * st * 2; bz += (dz + mr(-0.15, 0.15)) * st * 2; b.push(V(bx, by, bz)); } L.push({ p: b, c: '#ffffff', a: 0.85, a1: 0.1 }); }
  }
  L.unshift({ p: main, c: '#ffffff', a: 1 }); return L;
}
function boltGlow(L) { return L.map(l => Object.assign({}, l, { c: '#8b7dff', a: (l.a || 1) * 0.4, a1: (l.a1 === undefined ? l.a : l.a1) * 0.4 })); }
function boltTick(now) {
  const act = BOLT_SRC.map(f => f()).filter(Boolean), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const m of puffMats) m.uniforms.uFlash.value = 0;
  if (!act.length || still) { BOLT.visible = BOLT_G.visible = false; boltCur = null; return; }
  if (now > boltNext) { boltCur = act[Math.floor(Math.random() * act.length)]; const bp = boltPath(boltCur); tubeGeo(bp, BOLT.geometry); tubeGeo(boltGlow(bp), BOLT_G.geometry); boltEnd = now + 320; boltNext = now + mr(1800, 5200); }
  const on = now < boltEnd && boltCur && act.some(q => q.mat === boltCur.mat), u = on ? (boltEnd - now) / 320 : 0;
  const fl = on ? (u > 0.6 ? 1 : u > 0.42 ? 0.15 : u > 0.2 ? 0.8 : 0.1) : 0;
  BOLT.visible = BOLT_G.visible = fl > 0.5; if (on && boltCur.mat) boltCur.mat.uniforms.uFlash.value = fl * 0.5;
}

/* ---------- Faserwolken (Cirrus) und Schleier (Cirrostratus) als Bild auf Flächen ---------- */
function fiberTex(seed, veil) {
  const { c, g, t } = canvasTex(512, 256); rnd.seed(seed);
  g.clearRect(0, 0, 512, 256);
  if (veil) { const gr = g.createRadialGradient(256, 128, 10, 256, 128, 250); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256); }
  g.lineCap = 'round';
  for (let k = 0; k < (veil ? 40 : 26); k++) {
    const y0 = rr(40, 216), x0 = rr(10, 160), L = rr(160, 330), hook = rr(-50, 50);
    g.strokeStyle = `rgba(255,255,255,${veil ? rr(0.06, 0.14) : rr(0.35, 0.8)})`; g.lineWidth = veil ? rr(10, 26) : rr(2.5, 8);
    g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + L * 0.4, y0 + rr(-12, 12), x0 + L * 0.8, y0 + hook * 0.4, x0 + L, y0 + hook); g.stroke();
  }
  t.needsUpdate = true; return t;
}
const fiberMats = [];
function fiberPlane(parent, x, z, y, w, d, seed, veil, rot) {
  const m = new T.MeshBasicMaterial({ map: fiberTex(seed, veil), transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 1 }); fiberMats.push(m);
  const pl = mesh(new T.PlaneGeometry(w, d), m, parent, [x, y, z], [-Math.PI / 2, 0, rot || 0]); return pl;
}
themeHooks.push(d => fiberMats.forEach(m => { m.color.set(d ? '#7d88a8' : '#ffffff'); }));

/* ---------- Die zehn Wolkengattungen (Reiter Clouds) ---------- */
// Lage im Bild, Höhen in ft über Meer, Text mit Stockwerk, Entstehung, Niederschlag, Vereisung und Turbulenz
const GENERA = [
  { k: 'ci', n: 'Cirrus', a: 'Ci', et: 'High', h: [28000, 32000], at: [-3, -7], c: '#7c3aed',
    t: 'White, delicate fibres or hooked strands of ice crystals ("mares\' tails").', f: 'Stable, very cold air high up; often the first sign of an approaching warm front.', p: 'None', i: 'None (ice crystals only)', tb: 'Usually none; may mark a jet stream' },
  { k: 'cc', n: 'Cirrocumulus', a: 'Cc', et: 'High', h: [24000, 25500], at: [-15, -9], c: '#7c3aed',
    t: 'Thin sheet of very small white grains or ripples, without shadows ("mackerel sky").', f: 'Weak convection or waves in a thin layer high up.', p: 'None', i: 'None', tb: 'Light' },
  { k: 'cs', n: 'Cirrostratus', a: 'Cs', et: 'High', h: [26000, 27500], at: [17, 1], c: '#7c3aed',
    t: 'Thin, milky veil that may cover the whole sky; the sun or moon shows a halo.', f: 'Widespread slow lifting of stable air, typically ahead of a warm front.', p: 'None', i: 'None', tb: 'None' },
  { k: 'ac', n: 'Altocumulus', a: 'Ac', et: 'Medium', h: [14000, 15500], at: [2, 8], c: '#1d6fe0',
    t: 'White or grey patches, rolls or rounded masses in layers, often in rows; each element casts a shadow.', f: 'Convection or waves in a medium-level layer. Ac castellanus (turrets) shows instability aloft: thunderstorms may follow.', p: 'Rarely', i: 'Light to moderate (rime and clear ice)', tb: 'Light to moderate' },
  { k: 'as', n: 'Altostratus', a: 'As', et: 'Medium', h: [16000, 19000], at: [6, -9], c: '#1d6fe0',
    t: 'Greyish or bluish sheet covering the sky; the sun shows as through ground glass, without halo.', f: 'Widespread slow lifting of stable air (warm front).', p: 'Light continuous rain or snow, may not reach the ground', i: 'Light to moderate', tb: 'Little' },
  { k: 'ns', n: 'Nimbostratus', a: 'Ns', et: 'Medium (base low)', h: [2500, 16000], at: [-17, 10], c: '#1d6fe0',
    t: 'Thick, dark grey layer with a ragged base; blots out the sun. Low scud (stratus fractus) below.', f: 'Deep, widespread lifting of moist stable air, e.g. at a warm front.', p: 'Continuous moderate to heavy rain or snow', i: 'Moderate to severe, mixed, at temperatures between 0 and −15 °C', tb: 'Light to moderate' },
  { k: 'sc', n: 'Stratocumulus', a: 'Sc', et: 'Low', h: [3500, 5000], at: [18, 8], c: '#16a34a',
    t: 'Grey or whitish patches, rolls or a lumpy layer with darker parts.', f: 'Spreading of cumulus under an inversion, or a stratus layer broken up by mixing.', p: 'Drizzle at most', i: 'Light to moderate (rime)', tb: 'Light; moderate below the layer' },
  { k: 'st', n: 'Stratus', a: 'St', et: 'Low', h: [1500, 2400], at: [-18, -11], c: '#16a34a',
    t: 'Uniform grey layer with a low base, often hides hills. Lifting fog becomes stratus.', f: 'Cooling of moist stable air at low level: night radiation, advection over a cold surface, or turbulent mixing under an inversion.', p: 'Drizzle, fine snow', i: 'Light rime', tb: 'None: poor visibility is the problem' },
  { k: 'cu', n: 'Cumulus', a: 'Cu', et: 'Low (vertical extent)', h: [4500, 8500], at: [17, -8], c: '#e8590c',
    t: 'Separate heaps with flat, darker bases and sharp, cauliflower tops. Fair-weather cumulus stay small.', f: 'Convection: thermals in unstable air reach the condensation level. The bases are all at the same height.', p: 'Showers from large cumulus (TCu)', i: 'Moderate clear ice in large cumulus', tb: 'Light to moderate below and inside' },
  { k: 'cb', n: 'Cumulonimbus', a: 'Cb', et: 'Low base, top near the tropopause', h: [4000, 36000], at: [-20, 1], c: '#e0364b',
    t: 'Huge tower with a fibrous top, often spreading as an anvil under the tropopause; dark base with rain shafts.', f: 'Deep convection in conditionally unstable moist air.', p: 'Heavy showers, hail, thunder', i: 'Severe (clear ice)', tb: 'Severe: up- and downdrafts, gust front, microbursts, lightning' },
];
const GAL = group(scene), GAL_M = {};
(function buildGallery() {
  rnd.seed(7);
  for (const G of GENERA) {
    const [x, z] = G.at, yb = Y(G.h[0]), yt = Y(G.h[1]); let list = [], tint = '#ffffff', op = 0.92;
    if (G.k === 'cu') { cuPuffs(list, x, z, yb, yt, 3.2); cuPuffs(list, x + 3.5, z + 2.5, yb, yb + (yt - yb) * 0.6, 1.6); cuPuffs(list, x - 3, z + 3.5, yb, yb + (yt - yb) * 0.45, 1.3); cuPuffs(list, x + 1, z - 4, yb, yb + (yt - yb) * 0.7, 1.8); }
    else if (G.k === 'cb') { cuPuffs(list, x, z, yb, yt - 1.2, 7, { tower: true, step: 0.8 }); anvilPuffs(list, x, z, yt - 0.6, 8, 0); tint = '#f4f6f9'; }
    else if (G.k === 'ns') { layerPuffs(list, x - 4, x + 4, z - 4, z + 4, yb, yt, { step: 1.6, flat: 0.9 }); tint = '#9aa3ae'; op = 0.95; }
    else if (G.k === 'st') { layerPuffs(list, x - 5, x + 5, z - 4, z + 4, yb, yt, { step: 1.4, flat: 0.45 }); tint = '#c9cfd6'; }
    else if (G.k === 'sc') { layerPuffs(list, x - 5, x + 5, z - 4, z + 4, yb, yt, { step: 1.3, lumpy: true, flat: 0.5 }); tint = '#e3e7ec'; }
    else if (G.k === 'as') { layerPuffs(list, x - 5, x + 5, z - 4.5, z + 4.5, yb, yt, { step: 1.6, flat: 0.5 }); tint = '#c2cad4'; op = 0.8; }
    else if (G.k === 'ac') { for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const px = x + i * 1.3 + rr(-0.2, 0.2), pz = z + j * 1.6 + i * 0.25, s = rr(0.45, 0.65); list.push([px, yb + rr(0, 0.25), pz, s, s * 0.5, s * 1.4, 0.75, 0], [px + 0.3, yb + 0.3, pz + 0.3, s * 0.7, s * 0.45, s, 0.95, 0]); } }
    else if (G.k === 'cc') { for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) { const s = rr(0.16, 0.24); list.push([x + i * 0.6 + rr(-0.1, 0.1), yb + rr(0, 0.12), z + j * 0.7 + Math.sin(i) * 0.2, s, s * 0.5, s * 1.3, 0.95, 0]); } op = 0.85; }
    const g = group(GAL); g.userData.k = G.k;
    if (list.length) { const mt = puffMat(tint, op); g.add(puffs(list, mt)); g.userData.mat = mt; g.userData.op = op; }
    if (G.k === 'ci') { for (let i = 0; i < 5; i++) fiberPlane(g, x + i * 2.4 - 4, z + (i % 2) * 3.4 - 1.7, yb + i * 0.35, 10, 3.6, 11 + i, false, 0.2 * i - 0.3); }
    if (G.k === 'cs') { fiberPlane(g, x, z, yb, 14, 9, 31, true, 0.1); fiberPlane(g, x + 1, z - 1, yb + 0.5, 12, 8, 32, true, -0.2); }
    if (G.k === 'cb' || G.k === 'ns') { const p = precip(G.k === 'cb' ? 900 : 700); precipAll.push(p); g.add(p); p.place(x - (G.k === 'cb' ? 3 : 4), x + (G.k === 'cb' ? 3 : 4), z - 3, z + 3, yb, G.k === 'cb' ? Y(1000) : Y(900), Y(8500)); g.userData.pr = p; }
    GAL_M[G.k] = g;
    G.lbl = label(G.n + ' (' + G.a + ')', G.et, G.c, () => V(x, yt + 0.5, z), () => S.mode === 'clouds' && (S.genus === 'all' || S.genus === G.k), 3);
  }
})();
BOLT_SRC.push(() => S.mode === 'clouds' && (S.genus === 'all' || S.genus === 'cb') ? { x: -20, z: 1, yb: Y(4300), r: 3.4, mat: GAL_M.cb.userData.mat } : null);
// gewählte Gattung hervorheben, die anderen blass
function galleryFocus() {
  for (const G of GENERA) {
    const g = GAL_M[G.k], on = S.genus === 'all' || S.genus === G.k, f = on ? 1 : 0.16;
    if (g.userData.mat) g.userData.mat.uniforms.uOp.value = g.userData.op * f;
    g.traverse(o => { if (o.material && o.material.map) o.material.opacity = f; });
    if (g.userData.pr) g.userData.pr.visible = on;
  }
}
