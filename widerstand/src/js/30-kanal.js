// Rauchkanal (Tisch mit Glaswand) und grosser Windkanal in derselben Halle.
themeHooks.push(d => { FL.dark.value = d ? 1 : 0; HM.wall.color.setScalar(d ? 0.2 : 0.42); HM.floor.color.setScalar(d ? 0.24 : 0.5); HM.roof.color.copy(lin('#7d8a9a')).multiplyScalar(d ? 0.2 : 0.4); });   // Halle gedimmt: der Rauch soll sich abheben
const Y0 = 1.5, XL = -0.79, XR = 1.61, YH = 0.478;                       // Mitte und Rand der Messstrecke, Stäbe reichen von der Rückwand z = −W bis z = 0
const CAB = group(scene, [0, Y0, 0]), BIG = group(scene), BIGY = 5.2;
const KM = { navy: mStd('#12305c', { roughness: 0.42, metalness: 0.35 }), shell: mStd('#d9e0e8', { roughness: 0.42, metalness: 0.25, side: T.DoubleSide }), steel: mStd('#8a97a8', { roughness: 0.35, metalness: 0.75 }), dark: mStd('#1a2434', { roughness: 0.6, metalness: 0.3 }), in: mStd('#c3ccd7', { roughness: 0.6, side: T.DoubleSide }), rim: mStd('#1f4f8f', { roughness: 0.45, metalness: 0.25, side: T.DoubleSide }) };
const box = (w, h, d, m, p, pos, rot) => { const o = mesh(new T.BoxGeometry(w, h, d), m, p, pos, rot); o.castShadow = true; return o; };
// Mantel aus gerundeten Rechtecken [x, Breite, Höhe]
function duct(L, m, p, zc, e) { const n = 72, P = [], I = []; L.forEach(([x, w, h], i) => { for (let k = 0; k < n; k++) { const a = k / n * TAU, c = Math.cos(a), s = Math.sin(a); P.push(x, Math.sign(s) * Math.pow(Math.abs(s), e) * h / 2, zc + Math.sign(c) * Math.pow(Math.abs(c), e) * w / 2); } if (i) for (let k = 0; k < n; k++) { const o = (i - 1) * n, j = (k + 1) % n; I.push(o + k, o + n + k, o + j, o + j, o + n + k, o + n + j); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const o = mesh(g, m, p); o.castShadow = o.receiveShadow = true; return o; }
{
  // Rückwand mit Raster: ein Kästchen 5 cm
  const c = canvasTex(1536, 612), g = c.g, k = 1536 / (XR - XL); const gr = g.createLinearGradient(0, 0, 0, 612); gr.addColorStop(0, '#182b49'); gr.addColorStop(1, '#0c182c'); g.fillStyle = gr; g.fillRect(0, 0, 1536, 612);
  for (let i = -16; i < 33; i++) { g.fillStyle = i % 2 ? 'rgba(130,165,220,.10)' : 'rgba(130,165,220,.24)'; g.fillRect((i * 0.05 - XL) * k - 0.7, 0, 1.4, 612); } for (let j = -9; j < 10; j++) { g.fillStyle = j % 2 ? 'rgba(130,165,220,.10)' : 'rgba(130,165,220,.24)'; g.fillRect(0, 306 + j * 0.05 * k - 0.7, 1536, 1.4); }
  const w = XR - XL, xm = (XL + XR) / 2, zb = -R.W, zm = zb / 2 + 0.05, dp = R.W + 0.1; mesh(new T.PlaneGeometry(w, YH * 2), new T.MeshStandardMaterial({ map: c.t, roughness: 0.85, envMapIntensity: 0.25 }), CAB, [xm, 0, zb - 0.002]).receiveShadow = true;
  box(w, YH * 2 + 0.1, 0.05, KM.navy, CAB, [xm, 0, zb - 0.04]); const fl = box(w, 0.04, dp + 0.05, KM.dark, CAB, [xm, -YH - 0.02, zm]); fl.receiveShadow = true;
  for (const [z, h] of [[0.105, 0.045], [zb - 0.04, 0.05]]) { box(w + 0.05, h, 0.05, KM.navy, CAB, [xm, YH + 0.02, z]); box(w + 0.05, h, 0.05, KM.navy, CAB, [xm, -YH - 0.04, z]); }
  for (const x of [XL, XR]) box(0.045, YH * 2 + 0.1, 0.05, KM.navy, CAB, [x, 0, 0.105]);
  const roof = mesh(new T.PlaneGeometry(w, dp), M.glass, CAB, [xm, YH, zm], [Math.PI / 2, 0, 0]); roof.renderOrder = 20; mesh(new T.BoxGeometry(w - 0.1, 0.012, 0.03), new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.75, 2) }), CAB, [xm, YH - 0.012, zb + 0.03]);
  const e = 0.12, zc = zb / 2 + 0.05; duct([[XL, R.W + 0.16, YH * 2 + 0.06], [XL - 0.12, R.W + 0.18, YH * 2 + 0.1], [XL - 0.4, 0.95, 1.3], [XL - 0.7, 1.25, 1.62], [XL - 1.1, 1.3, 1.68]], KM.shell, CAB, zc, e); duct([[XR, R.W + 0.16, YH * 2 + 0.06], [XR + 0.5, R.W + 0.24, 1.08], [XR + 1.0, 0.86, 1.14], [XR + 1.45, 0.86, 1.14]], KM.shell, CAB, zc, e); duct([[XR + 0.98, 0.9, 1.18], [XR + 1.02, 0.9, 1.18]], KM.navy, CAB, zc, e); duct([[XL - 0.68, 1.29, 1.66], [XL - 0.72, 1.29, 1.66]], KM.navy, CAB, zc, e);
  // Gleichrichter (Waben) am Einlauf und Rechen der Rauchdüsen
  const hc = canvasTex(256, 256), hg = hc.g; hg.fillStyle = '#0b1322'; hg.fillRect(0, 0, 256, 256); hg.strokeStyle = '#8fa1b8'; hg.lineWidth = 3; for (let i = 0; i <= 256; i += 16) { hg.beginPath(); hg.moveTo(i, 0); hg.lineTo(i, 256); hg.moveTo(0, i); hg.lineTo(256, i); hg.stroke(); } mesh(new T.PlaneGeometry(1.28, 1.64), new T.MeshStandardMaterial({ map: hc.t, roughness: 0.7 }), CAB, [XL - 1.09, 0, zc], [0, -Math.PI / 2, 0]);
  mesh(new T.CylinderGeometry(0.007, 0.007, YH * 2, 12), KM.steel, CAB, [XL + 0.02, 0, -0.004]);
  for (const x of [XL - 0.9, XL + 0.1, XR - 0.1, XR + 1.2]) for (const z of [zb + 0.02, 0.06]) { const top = x < XL ? -0.83 : x > XR ? -0.56 : -YH - 0.04, bot = -Y0; box(0.06, top - bot, 0.06, KM.dark, CAB, [x, (top + bot) / 2, z]); }
  box(2.0, 0.05, 0.05, KM.dark, CAB, [xm, -1.3, 0.06]); box(2.0, 0.05, 0.05, KM.dark, CAB, [xm, -1.3, zb + 0.02]);
  // Waage hinter der Rückwand: Stange zum Körper
  box(0.5, 0.26, 0.2, mStd('#1d6fe0', { roughness: 0.45 }), CAB, [0, 0, zb - 0.17]);
}
// Grosser Kanal: Düse, offene Messstrecke, Fänger
const BD = group(BIG); {
  duct([[-9.2, 16.2, 7.6], [-9.9, 16.4, 7.7], [-11, 17.4, 8.4], [-12.6, 19.5, 9.4], [-15, 20, 9.6]], KM.in, BD, 0, 0.32); duct([[-9.18, 16.45, 7.85], [-9.9, 16.65, 7.95], [-11, 17.7, 8.7], [-12.6, 19.8, 9.7], [-15, 20.3, 9.9]], KM.rim, BD, 0, 0.32); duct([[-9.18, 16.45, 7.85], [-9.2, 16.2, 7.6]], KM.shell, BD, 0, 0.32);
  duct([[13.2, 18.4, 9.0], [13.8, 17.4, 8.2], [15.5, 16.6, 7.8], [21, 16.6, 7.8]], KM.in, BD, 0, 0.32); duct([[13.18, 18.65, 9.25], [13.8, 17.65, 8.45], [15.5, 16.85, 8.05], [21, 16.85, 8.05]], KM.rim, BD, 0, 0.32); BD.position.y = BIGY;
}

/* ---------- Rauch aus der Rechnung: Teilchen, die mit der gerechneten Strömung ziehen ---------- */
const LB2 = LOW ? { nx: 212, ny: 85, s: 88 } : { nx: 288, ny: 116, s: 120 }, FW = R.flow(LB2.nx, LB2.ny, LB2.s, 0.12);
const LINES = LOW ? 23 : 31, PER = Math.round(LB2.nx * 0.95), NS = LINES * PER, ND = LOW ? 900 : 1800, NP = NS + ND;
const PX = new Float32Array(NP), PY = new Float32Array(NP), PO = new Float32Array(NP * 3), PA = new Float32Array(NP);   // Ort in Zellen, Ort im Bild, Deckkraft
let emT = 0, dyeI = 0, rimP = [];
const lineY = l => { const u = (l + 0.5) / LINES * 2 - 1; return FW.OY + Math.sign(u) * Math.pow(Math.abs(u), 1.25) * (LB2.ny / 2 - 3); };       // in der Mitte dichter
function seedSmoke() { for (let i = 0; i < NS; i++) { PX[i] = 2 + (PER - 1 - i % PER) / PER * (LB2.nx + 8); PY[i] = lineY(Math.floor(i / PER)); } for (let i = NS; i < NP; i++) PX[i] = 1e4; }
seedSmoke(); let ordP = 0; const nextOf = new Int32Array(LINES);
const smokeG = new T.BufferGeometry(); smokeG.setAttribute('position', new T.BufferAttribute(PO, 3).setUsage(T.DynamicDrawUsage)); smokeG.setAttribute('aA', new T.BufferAttribute(PA, 1).setUsage(T.DynamicDrawUsage)); { const k = new Float32Array(NP); for (let i = NS; i < NP; i++) k[i] = 1; smokeG.setAttribute('aK', new T.BufferAttribute(k, 1)); }
const SMOKE = group(CAB); const smokeM = [];
for (const [z, a] of LOW ? [[0.004, 1], [-0.25, 0.35]] : [[0.004, 1], [-0.17, 0.4], [-0.34, 0.28]]) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uS: { value: 400 }, uA: { value: a }, uD: { value: 0.0165 * 120 / LB2.s } }, vertexShader: 'attribute float aA, aK; uniform float uS, uD; varying float vA, vK; void main(){ vA = aA; vK = aK; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = max(1.4, uS * uD * (1.0 + 0.5 * aK) / -p.z); if (aA <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
    fragmentShader: 'uniform float uA; varying float vA, vK; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(mix(vec3(0.93, 0.97, 1.0), vec3(1.0, 0.66, 0.30), vK), (1.0 - r) * vA * uA * mix(0.42, 0.34, vK)); }' });
  const p = new T.Points(smokeG, m); p.position.z = z; p.frustumCulled = false; p.renderOrder = 6 + (z > 0 ? 3 : 0); SMOKE.add(p); smokeM.push(m);
}
/* Druckfeld: rot hoher, blau tiefer Druck */
const prD = new Uint8Array(LB2.nx * LB2.ny * 4), prT = new T.DataTexture(prD, LB2.nx, LB2.ny, T.RGBAFormat); prT.minFilter = prT.magFilter = T.LinearFilter; prT.needsUpdate = true;
const x2 = x => (x - FW.OX) / FW.xs, PRESS = mesh(new T.PlaneGeometry(LB2.nx / LB2.s, LB2.ny / LB2.s), new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: { value: prT } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'varying vec2 u; uniform sampler2D t; void main(){ vec4 q = texture2D(t, u); float c = (q.r * 255.0 + q.g * 255.0 * 256.0) / 65535.0 * 8.0 - 4.0; float a = smoothstep(0.06, 1.1, abs(c)); float k = c > 0.0 ? 1.0 : 0.0; float b = fract(abs(c) * 4.0); float iso = 1.0 - smoothstep(0.0, 0.16, min(b, 1.0 - b)); vec3 col = mix(vec3(0.13, 0.47, 1.0), vec3(1.0, 0.16, 0.2), k); float ed = smoothstep(0.0, 0.03, u.x) * (1.0 - smoothstep(0.9, 1.0, u.x)) * smoothstep(0.0, 0.04, u.y) * (1.0 - smoothstep(0.96, 1.0, u.y)); gl_FragColor = vec4(col, a * 0.8 * ed); }'.replace(' float b = fract(abs(c) * 4.0); float iso = 1.0 - smoothstep(0.0, 0.16, min(b, 1.0 - b));', '') }), CAB, [x2((LB2.nx - 1) / 2), 0, 0.002]); PRESS.renderOrder = 5;
prT.minFilter = prT.magFilter = T.NearestFilter;
{ // zwei Bytes lassen sich nicht von der Grafikkarte mischen: im Schattierer selbst zwischen vier Zellen mischen
  const m = PRESS.material; m.uniforms.sz = { value: new T.Vector2(LB2.nx, LB2.ny) }; m.fragmentShader = m.fragmentShader.replace('void main(){ vec4 q = texture2D(t, u); float c = (q.r * 255.0 + q.g * 255.0 * 256.0) / 65535.0 * 8.0 - 4.0;', 'uniform vec2 sz; float g(vec2 i){ vec4 q = texture2D(t, (i + 0.5) / sz); return (q.r * 255.0 + q.g * 255.0 * 256.0) / 65535.0 * 8.0 - 4.0; } void main(){ vec2 p = u * sz - 0.5, i = floor(p), f = fract(p); float c = mix(mix(g(i), g(i + vec2(1, 0)), f.x), mix(g(i + vec2(0, 1)), g(i + vec2(1, 1)), f.x), f.y);'); }
function drawPress() { const k = 1 / 3 / (0.5 * FW.U * FW.U); for (let i = 0; i < FW.pm.length; i++) { const c = clamp((FW.pm[i] * k * (1 - Math.min(1, FW.e[i] * 2)) + 4) / 8, 0, 1) * 65535 | 0; prD[i * 4] = c & 255; prD[i * 4 + 1] = c >> 8; prD[i * 4 + 3] = 255; } prT.needsUpdate = true; }

/* ---------- Körper im Rauchkanal ---------- */
const BODY = group(CAB), BM = { skin: mStd('#dfe5ec', { roughness: 0.32, metalness: 0.2 }), face: mStd('#ffffff', { roughness: 0.6, emissive: '#8fa3bd', emissiveIntensity: 0.25 }) };
let bodyKey = '', bodyIs = '', bodyR = 0.1; const PAIR = [0.17, -0.2];
const bodyList = o => o.body === 'pair' ? [[R.outline({ body: 'strut', fr: o.fr }), 0, PAIR[0], R.slide({ body: 'strut', fr: o.fr })], [R.outline({ body: 'wire', wd: o.wd }), 0, PAIR[1]]] : [[R.outline(o), 0, 0, R.slide(o)]];
function buildBody() {
  const k = [S.body, S.fr, S.wd].join(); if (k === bodyKey) return; bodyKey = k; while (BODY.children.length) { const c = BODY.children[0]; BODY.remove(c); c.geometry.dispose(); }
  if (S.body !== bodyIs) { bodyIs = S.body; FW.clear(); seedSmoke(); nextOf.fill(0); emT = 0; }   // neuer Körper: ruhige Luft, damit kein alter Wirbel an ihm vorbeizieht
  const L = bodyList(S); FW.set(L); rimP = []; bodyR = 0;
  for (const [P, dx, dy, sl] of L) { const sh = new T.Shape(P.map(p => new T.Vector2(p[0], p[1]))), g = new T.ExtrudeGeometry(sh, { depth: R.W, bevelEnabled: false, curveSegments: 1 }); g.translate(dx, dy, -R.W); const m = mesh(g, [BM.face, BM.skin], BODY); m.castShadow = m.receiveShadow = true; for (const p of P) bodyR = Math.max(bodyR, p[0] + dx);
    // Stellen am Rand, an denen oranger Rauch austritt
    const or = P.reduce((q, p, i) => { const r = P[(i + 1) % P.length]; return q + p[0] * r[1] - r[0] * p[1]; }, 0) > 0 ? -1 : 1;   // Umlaufsinn: immer nach aussen
    let per = 0; const seg = P.map((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); per += l; return l; }), n = 90; let a = 0, i = 0; for (let j = 0; j < n; j++) { const s = (j + 0.5) / n * per; while (a + seg[i] < s) a += seg[i++]; const p = P[i], q = P[(i + 1) % P.length], u = (s - a) / seg[i], x = lerp(p[0], q[0], u), y = lerp(p[1], q[1], u), nx = -(q[1] - p[1]) / seg[i], ny = (q[0] - p[0]) / seg[i], o = or * (sl && sl.ruhig ? 1.0 : 1.3 + 0.35 * (j % 3)); rimP.push([(x + dx) * FW.xs + FW.OX + nx * o, (y + dy) * FW.xs + FW.OY + ny * o]); } }
  for (let i = 0; i < NP; i++) { const x = PX[i] | 0, y = Math.round(PY[i]); if (x > 0 && x < LB2.nx && FW.e[y * LB2.nx + x] > 0.4) PX[i] = 1e4; } shadows();
}
/* Schritt der Strömung; n: Rechenschritte in diesem Bild */
const vOut = [0, 0]; let budget = 5;
function flowStep(n) {
  const t = performance.now(); for (let i = 0; i < n; i++) FW.step(); const ms = performance.now() - t; if (n) budget = clamp(budget + (ms > 11 ? -1 : ms < 7 ? 0.25 : 0), 2, 6);   // langsames Gerät: weniger Schritte je Bild
  const U = FW.U; for (let i = 0; i < NP; i++) { const x = PX[i]; if (x > LB2.nx) continue; FW.vel(x, PY[i], vOut); PX[i] = x + vOut[0] * n; PY[i] += vOut[1] * n; }
  emT += U * n; const gap = LB2.nx * 1.02 / PER; while (emT > gap) { emT -= gap; for (let l = 0; l < LINES; l++) { const i = l * PER + nextOf[l]; nextOf[l] = (nextOf[l] + 1) % PER; PX[i] = 2 + emT; PY[i] = lineY(l); } }
  if (rimP.length) for (let k = 0; k < 4; k++) { const p = rimP[(dyeI * 37) % rimP.length], i = NS + dyeI % ND; dyeI++; PX[i] = p[0] + rnd() - 0.5; PY[i] = p[1] + rnd() - 0.5; }
  for (let i = 0; i < NP; i++) { const x = PX[i], a = x > LB2.nx - 2 ? 0 : smooth(x, 1, 5) * (1 - smooth(x, LB2.nx * 0.93, LB2.nx - 2)); PA[i] = a; PO[i * 3] = (x - FW.OX) / FW.xs; PO[i * 3 + 1] = (PY[i] - FW.OY) / FW.xs; }
  smokeG.attributes.position.needsUpdate = smokeG.attributes.aA.needsUpdate = true;
}
let flowOn = 0; const warm = n => { for (let i = 0; i < n; i++) flowStep(5); drawPress(); };
/* Kraftpfeile: rot Formwiderstand, orange Reibung */
const BA = { form: arrow(CC.form, 0.011), fric: arrow(CC.fric, 0.011), w: arrow(CC.form, 0.011) }; for (const k in BA) CAB.add(BA[k]); const NSC = 0.022;   // Meter je Newton
let prK = 0;
function placeBar(dt) {
  buildBody(); if (dt) { const n = Math.max(1, Math.round(Math.min(budget, dt * 60 * 5) * (0.7 + 0.3 * S.v / 20))); flowStep(n); if (S.press && (prK++ % 3 === 0)) drawPress(); }
  BODY.visible = true; SMOKE.visible = S.smoke; PRESS.visible = S.press; const x = bodyR + 0.03;
  if (S.body === 'pair') { const a = R.body({ body: 'strut', fr: S.fr }, S.v), b = R.body({ body: 'wire', wd: S.wd }, S.v); BA.form.set(V(x, PAIR[0], 0.03), V(1, 0, 0), Math.max(0.03, a.d * NSC * 6)); BA.w.set(V(0.03, PAIR[1], 0.03), V(1, 0, 0), Math.max(0.03, b.d * NSC * 6)); BA.fric.visible = false; BA.form.visible = BA.w.visible = S.force; return; }
  const b = R.body(S, S.v); BA.form.set(V(x, 0.03, 0.03), V(1, 0, 0), Math.max(0.02, b.form * NSC)); BA.fric.set(V(x, -0.03, 0.03), V(1, 0, 0), Math.max(0.02, b.fric * NSC)); BA.w.visible = false; BA.form.visible = S.force && b.form > 0.005; BA.fric.visible = S.force && b.fric > 0.005;
}
