// Gegenstände im Bild: Radarstation mit drehender Antenne und Fächerstrahl, Flugzeuge, Gewitterwolken, Regenkerne,
// Strahl des Wetterradars, Sichtlinien, Pulse. Kleine Dinge werden mit dem Abstand zur Kamera vergrössert, damit man sie sieht.
const SC = []; // { o, L: Länge in km, px: Grösse auf dem Bildschirm }
const mm = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));
function part(g, geo, mat, x, y, z, rx, ry, rz) { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m; }
// Grundriss (x nach vorn, z nach rechts, in Metern) als dünne Platte
function plate(pts, th, mat) {
  const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])));
  const geo = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, th / 2, 0);
  return new T.Mesh(geo, mat);
}
const cylX = (r1, r2, L, seg) => { const g = new T.CylinderGeometry(r1, r2, L, seg || 14); g.rotateZ(-Math.PI / 2); return g; };

/* ---------- Bodenradar ---------- */
const station = new T.Group(); scene.add(station);
const ant = new T.Group();
{
  const k = 0.001, steel = mm('#b9c3cf'), dark = mm('#5d6b7c'), white = mm('#f4f6f9'), red = mm('#d6362c');
  const g = new T.Group(); g.scale.setScalar(k); station.add(g);
  part(g, new T.BoxGeometry(14, 4, 9), white, -9, 2, 6);                     // Betriebsgebäude
  part(g, new T.BoxGeometry(14.4, 0.6, 9.4), dark, -9, 4.3, 6);
  for (const [x, z] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) part(g, new T.CylinderGeometry(0.35, 0.5, 18, 8), steel, x, 9, z);
  for (let y = 3; y < 18; y += 4) { part(g, new T.BoxGeometry(4.8, 0.3, 0.3), steel, 0, y, -2.2); part(g, new T.BoxGeometry(4.8, 0.3, 0.3), steel, 0, y, 2.2); part(g, new T.BoxGeometry(0.3, 0.3, 4.8), steel, -2.2, y, 0); part(g, new T.BoxGeometry(0.3, 0.3, 4.8), steel, 2.2, y, 0); }
  part(g, new T.CylinderGeometry(3.4, 3.4, 1.2, 24), dark, 0, 18.6, 0);
  // Antenne: gebogener Reflektor des Primärradars, darauf der Balken des Sekundärradars (zeigt nach -z = Norden bei Drehung 0)
  ant.position.set(0, 19.2, 0); g.add(ant);
  const W = 13, H = 5.4, NU = 22, NV = 10, P = [], I = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU * 2 - 1, v = j / NV; P.push(u * W / 2, 0.6 + v * H, 1.2 - 1.6 * u * u - 1.1 * (1 - v) * (1 - v)); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; I.push(a, c, b, b, c, d); }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); rg.setIndex(I); rg.computeVertexNormals();
  part(ant, rg, new T.MeshLambertMaterial({ color: '#e9edf2', side: T.DoubleSide }));
  part(ant, new T.BoxGeometry(0.5, 0.5, 4.2), dark, 0, 1.8, -0.6, 0.45);      // Arm zum Speisehorn
  part(ant, new T.BoxGeometry(0.9, 0.9, 0.9), steel, 0, 2.6, -2.2);
  part(ant, new T.BoxGeometry(W + 2, 1.5, 0.6), white, 0, H + 1.6, 0.4);     // SSR-Antenne (LVA)
  part(ant, new T.BoxGeometry(W + 2.2, 0.25, 0.7), red, 0, H + 2.4, 0.4);
}
SC.push({ o: station, L: 0.03, px: 46 });
// Fächerstrahl: schmal in der Richtung, hoch in der Höhe (Cosecans-Quadrat, hier bis 20°), dreht mit der Antenne
const fanU = { uC: { value: new T.Color() }, uA: { value: 0.16 }, uR: { value: 76 } };
const fanMat = new T.ShaderMaterial({ uniforms: fanU, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'attribute vec2 aQ; varying vec2 vQ; void main(){ vQ = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uC; uniform float uA; uniform float uR; varying vec2 vQ;
void main(){ float r = vQ.x / uR, e = vQ.y; float a = uA * pow(1.0 - r, 1.1) * (0.3 + 0.7 / (1.0 + e * e * 30.0)) * smoothstep(0.0, 0.01, r);
  gl_FragColor = vec4(uC, a); }` });
const fan = new T.Mesh(new T.BufferGeometry(), fanMat); fan.frustumCulled = false; scene.add(fan);
function buildFan() { // im Antennensystem: Richtung -z, Breite ±1.5°, Höhe 0.3° bis 20°
  const NR = 24, NE = 16, P = [], Q = [], I = [], R = fanU.uR.value, w = 1.5 * DEG;
  for (const sd of [-1, 1]) {
    const o = P.length / 3;
    for (let j = 0; j <= NE; j++) for (let i = 0; i <= NR; i++) {
      const r = R * i / NR, e = (0.3 + 19.7 * Math.pow(j / NE, 1.6)) * DEG, h = r * Math.cos(e);
      P.push(h * Math.sin(sd * w), r * Math.sin(e) * EX, -h * Math.cos(w)); Q.push(r, e);
    }
    for (let j = 0; j < NE; j++) for (let i = 0; i < NR; i++) { const a = o + j * (NR + 1) + i, b = a + 1, c = a + NR + 1, d = c + 1; I.push(a, c, b, b, c, d); }
  }
  const g = fan.geometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new T.Float32BufferAttribute(Q, 2)); g.setIndex(I);
}

/* ---------- Flugzeuge ---------- */
// CFM LEAP-1A in der Gondel des A320neo: Aussenlinie, Lippe und Kanal nach dem LEAP-1A-Modell dieser Sammlung (leap-1a/),
// Fan 1,98 m als dunkle Scheibe mit Spinner, Kernverkleidung, Kerndüse und Konus; Pylon unter dem Flügel. Achse x nach vorn.
function leapNacelle(g, x, y, z) {
  const wht = mm('#eef1f4'), lip = mm('#c9d0d6'), fan = mm('#2b3138'), core = mm('#b9c0c6'), hot = mm('#6d665f');
  const lat = (pts, m, seg) => { const ge = new T.LatheGeometry(pts.map(p => new T.Vector2(p[1], p[0])), seg || 24); ge.rotateZ(Math.PI / 2); const me = new T.Mesh(ge, m); me.position.set(x, y, z); g.add(me); return me; };
  // s: Abstand hinter der Fan-Nabe (LEAP-1A-Modell), hier x = -s: Lippe bei s -0,853, Fan-Düse bei 2,45
  lat([[-0.853, 1.03], [-0.845, 1.075], [-0.8, 1.125], [-0.65, 1.2], [-0.4, 1.262], [-0.13, 1.292], [0.3, 1.3], [0.9, 1.3], [1.4, 1.272], [1.9, 1.172], [2.2, 1.072], [2.45, 0.975],
       [2.4, 0.955], [2.0, 0.975], [1.0, 1.0], [0, 0.995], [-0.6, 0.944], [-0.8, 0.955], [-0.84, 0.99], [-0.853, 1.03]], wht);
  lat([[-0.86, 1.03], [-0.85, 1.08], [-0.78, 1.13], [-0.7, 1.0], [-0.84, 0.97], [-0.86, 1.03]], lip);
  const disc = new T.Mesh(new T.CircleGeometry(0.99, 24), fan); disc.rotation.y = Math.PI / 2; disc.position.set(x - 0.25, y, z); g.add(disc);
  lat([[-0.62, 0], [-0.5, 0.12], [-0.3, 0.24], [-0.1, 0.3], [0.05, 0.32]], mm('#3a4149'));
  lat([[0.9, 0.5], [1.6, 0.62], [2.45, 0.66], [3.0, 0.6], [3.45, 0.47], [3.45, 0.42], [2.0, 0.5]], core);
  lat([[3.35, 0.4], [3.7, 0.33], [4.1, 0.15], [4.25, 0]], hot);
  const py = new T.Mesh(new T.BoxGeometry(3.6, 0.6, 0.35), wht); py.position.set(x - 1.2, y + 1.45, z); py.rotation.z = 0.06; g.add(py);
}
function makeJet(tail) {
  const o = new T.Group(), g = new T.Group(); g.scale.setScalar(0.001); o.add(g);
  const wht = mm('#f3f5f8'), gry = mm('#aab4c0'), tl = mm(tail), drk = mm('#3a4656');
  part(g, cylX(2.0, 2.0, 30, 16), wht, 0, 0, 0);
  const nose = part(g, new T.SphereGeometry(2.0, 16, 10), wht, 15, 0, 0); nose.scale.set(1.9, 1, 1);
  part(g, cylX(2.0, 0.5, 8, 14), wht, -19, 0.5, 0);
  const wg = plate([[3, 0], [-6, 17], [-8.5, 17], [-6, 2.5], [-6, -2.5], [-8.5, -17], [-6, -17], [3, 0]], 0.5, gry); wg.position.set(0, -1.1, 0); g.add(wg);
  const hs = plate([[-17, 0], [-21.5, 6.2], [-23, 6.2], [-22, 0], [-23, -6.2], [-21.5, -6.2], [-17, 0]], 0.3, gry); hs.position.set(0, 0.8, 0); g.add(hs);
  const fin = new T.Mesh(new T.ExtrudeGeometry(new T.Shape([[-15.5, 1.5], [-21, 8.5], [-23.5, 8.5], [-22.5, 1.5]].map(p => new T.Vector2(p[0], p[1]))), { depth: 0.4, bevelEnabled: false }), tl); fin.position.z = -0.2; g.add(fin);
  for (const z of [-5.75, 5.75]) leapNacelle(g, 2.0, -2.65, z);   // A320neo: LEAP-1A, Triebwerksachse 5,75 m neben der Rumpfmitte
  return o;
}
function makeCessna() {
  const o = new T.Group(), g = new T.Group(); g.scale.setScalar(0.001); o.add(g);
  const wht = mm('#f6f7f9'), red = mm('#d6362c'), drk = mm('#2a3442');
  part(g, new T.BoxGeometry(5.2, 1.4, 1.1), wht, 0.6, 0, 0); part(g, cylX(0.55, 0.2, 3.6, 10), wht, -3.4, 0.2, 0);
  part(g, new T.BoxGeometry(1.4, 1.0, 1.06), drk, 1.6, 0.55, 0);
  part(g, new T.BoxGeometry(1.5, 0.12, 11), wht, 0.8, 0.82, 0); part(g, new T.BoxGeometry(0.4, 0.13, 11.02), red, 0.2, 0.82, 0);
  part(g, new T.BoxGeometry(0.9, 0.08, 3.4), wht, -4.9, 0.3, 0); part(g, new T.BoxGeometry(1.0, 1.5, 0.08), red, -5.0, 1.0, 0);
  part(g, new T.CylinderGeometry(0.06, 0.06, 1.9, 6), drk, 3.35, 0, 0, Math.PI / 2);
  return o;
}
function makeGlider() {
  const o = new T.Group(), g = new T.Group(); g.scale.setScalar(0.001); o.add(g);
  const wht = mm('#fafbfc'), blu = mm('#7fb3e8');
  part(g, cylX(0.45, 0.12, 7, 10), wht, -0.6, 0, 0); const n = part(g, new T.SphereGeometry(0.45, 12, 8), wht, 2.9, 0, 0); n.scale.set(1.8, 1, 1);
  part(g, new T.BoxGeometry(0.8, 0.25, 0.6), blu, 1.9, 0.38, 0);
  part(g, new T.BoxGeometry(0.75, 0.08, 18), wht, 0.6, 0.2, 0);
  part(g, new T.BoxGeometry(0.7, 1.2, 0.06), wht, -3.9, 0.7, 0); part(g, new T.BoxGeometry(0.5, 0.06, 2.6), wht, -4.0, 1.3, 0);
  return o;
}
function makeHeli() {
  const o = new T.Group(), g = new T.Group(); g.scale.setScalar(0.001); o.add(g);
  const red = mm('#d6362c'), wht = mm('#f4f6f9'), drk = mm('#26303c');
  const b = part(g, new T.SphereGeometry(1.4, 16, 12), red, 0.6, 0, 0); b.scale.set(1.8, 1.05, 1);
  part(g, new T.BoxGeometry(1.0, 0.6, 1.5), drk, 1.9, 0.35, 0);
  part(g, cylX(0.35, 0.18, 6, 10), red, -4.2, 0.4, 0); part(g, new T.BoxGeometry(0.9, 1.6, 0.1), wht, -7.1, 1.0, 0);
  part(g, new T.BoxGeometry(2.6, 0.12, 0.12), drk, 0.4, -1.45, -0.8); part(g, new T.BoxGeometry(2.6, 0.12, 0.12), drk, 0.4, -1.45, 0.8);
  const rot = part(g, new T.CylinderGeometry(5.4, 5.4, 0.05, 32), new T.MeshBasicMaterial({ color: '#26303c', transparent: true, opacity: 0.28, depthWrite: false }), 0.4, 1.7, 0);
  o.userData.rot = rot;
  return o;
}
// unsere A321neo: Dejans Modell (aus a321neo/src), Fahrwerk eingefahren, Klappen 0
const K321 = 1.5 / 44.51;
let A321 = null;
function makeOwn() {
  const o = new T.Group(), g = new T.Group(); g.scale.setScalar(0.04451 / 1.5); o.add(g);
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    A321.ROOT.scale.setScalar(K321);
    A321.ROOT.position.set(-(A321.OX - 22.0) * K321, -A321.CY * K321, 0);
    g.add(A321.ROOT);
    const R = Math.PI / 180;
    for (const f of A321.surfs) f.piv.quaternion.identity();
    if (A321.gearN) A321.gearN.grp.rotation.z = 92 * R;
    for (const m of A321.gearM) { m.grp.rotation.x = m.sd * 88 * R; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); }
    for (const b of A321.braces) b.visible = false;
  } catch (e) { console.error('A321', e); const j = makeJet('#d6246e'); o.add(j); }
  return o;
}
const MODELS = {};
for (const a of TRAFFIC) {
  const o = a.kind === 'jet' ? makeJet(a.tail) : a.kind === 'cessna' ? makeCessna() : a.kind === 'glider' ? makeGlider() : a.kind === 'heli' ? makeHeli() : makeOwn();
  o.rotation.order = 'YXZ'; scene.add(o); MODELS[a.id] = o;
  SC.push({ o, L: a.kind === 'jet' ? 0.038 : a.kind === 'e195' ? 0.04451 : 0.012, px: a.own ? 56 : a.kind === 'jet' ? 30 : 24 });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(() => { dirty = true; }, 120));

/* ---------- Gewitterwolken: viele weiche Bällchen, die zur Kamera schauen (wie im Luftraum-Modell) ---------- */
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Bällchen-Atlas (2 × 2): je ein «Blumenkohl» aus Kugelbuckeln, im Gerät gerechnet.
// R, G = Richtung der Oberfläche (Normale), B = Falten zwischen den Buckeln, A = Abstand zum Rand (0.5 = Rand):
// so zeichnet jedes Bällchen seinen Rand scharf (Türme oben) oder weich (Basis, Amboss).
function puffTexture() {
  const C = 256, W = 2 * C, D = new Uint8Array(W * W * 4), R = rng(11);
  const NZ = new Float32Array(C * C); // weiches, kachelbares Rauschen für die feinen Buckel
  for (const [g, amp] of [[8, 0.5], [16, 0.3], [32, 0.2]]) {
    const L = Float32Array.from({ length: g * g }, () => R());
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) {
      const fx = i / C * g, fy = j / C * g, x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
      const x1 = (x0 + 1) % g, y1 = (y0 + 1) % g;
      NZ[j * C + i] += amp * ((L[y0 * g + x0] * (1 - su) + L[y0 * g + x1] * su) * (1 - sv) + (L[y1 * g + x0] * (1 - su) + L[y1 * g + x1] * su) * sv);
    }
  }
  const nzAt = (i, j) => NZ[(((j % C) + C) % C) * C + ((i % C) + C) % C];
  for (let k = 0; k < 4; k++) {
    const ox = (k % 2) * C, oy = (k >> 1) * C, sh = k * 61;
    const B = [{ x: (R() - 0.5) * 0.05, y: -0.03, r: 0.21 + R() * 0.04, z: 0 }];
    for (let i = 0, m = 11 + (R() * 6 | 0); i < m; i++) {
      const a = R() * 6.283, d = 0.1 + R() * 0.19, r = Math.min(0.37 - d, 0.07 + R() * 0.1);
      if (r > 0.05) B.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r, z: -0.55 * d + R() * 0.04 });
    }
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) {
      const px = (i + 0.5) / C - 0.5, py = (j + 0.5) / C - 0.5;
      let top = -9, bb = null, sd = -9;
      for (const b of B) {
        const dx = px - b.x, dy = py - b.y, d2 = dx * dx + dy * dy, e = b.r - Math.sqrt(d2);
        if (e > sd) sd = e;
        if (e > 0) { const z = b.z + Math.sqrt(b.r * b.r - d2); if (z > top) { top = z; bb = b; } }
      }
      const o = ((oy + j) * W + ox + i) * 4;
      let nx = 0, ny = 0, ao = 1;
      if (bb) {
        nx = (px - bb.x) / bb.r - (nzAt(i + sh + 1, j + sh) - nzAt(i + sh - 1, j + sh)) * 7;
        ny = (py - bb.y) / bb.r - (nzAt(i + sh, j + sh + 1) - nzAt(i + sh, j + sh - 1)) * 7;
        const L = Math.hypot(nx, ny); if (L > 0.97) { nx *= 0.97 / L; ny *= 0.97 / L; }
        ao = 1 - (1 - Math.sqrt((top - bb.z) / bb.r)) * smooth(sd, 0.0, 0.07);
      }
      D[o] = Math.round((nx * 0.5 + 0.5) * 255); D[o + 1] = Math.round((ny * 0.5 + 0.5) * 255); D[o + 2] = Math.round(ao * 255);
      D[o + 3] = Math.round(clamp(0.5 + (sd + (nzAt(i + sh, j + sh) - 0.5) * 0.035) * 5, 0, 1) * 255);
    }
  }
  const t = new T.DataTexture(D, W, W, T.RGBAFormat, T.UnsignedByteType);
  t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.needsUpdate = true;
  return t;
}
const cloudU = share({ tPuff: { value: puffTexture() }, uSunV: { value: new T.Vector3() }, uTopC: { value: new T.Color() }, uMidC: { value: new T.Color() }, uBotC: { value: new T.Color() }, uSunC: { value: new T.Color() }, uOp: { value: 1 },
  uFl: { value: new T.Vector4(0, -99, 0, 0) }, uYb: { value: 0 }, uYt: { value: 1 } }, 'uFogC', 'uFogD');
// Licht: vHf = wie viel Sonne diese Stelle der Wolke erreicht (beim Bauen gerechnet), dazu die Buckel aus dem Atlas,
// Himmelslicht nach der Höhe (unten dunkel), Silberrand, wenn die Sonne hinter der Wolke steht.
const cloudMat = new T.ShaderMaterial({
  uniforms: cloudU, transparent: true, depthWrite: false,
  vertexShader: `attribute vec3 aC; attribute vec2 aQ; attribute vec4 aR; attribute vec3 aN;
uniform float uFogD; uniform float uYb; uniform float uYt;
varying vec2 vQ; varying vec2 vUv; varying vec2 vCs; varying float vHf; varying float vSoft; varying float vDet; varying float vAmb; varying float vFog; varying vec3 vW; varying vec3 vNv; varying float vUp; varying float vY; varying float vAnv;
void main(){
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 w = aC + (right * aQ.x + up * aQ.y) * aR.x; vY = w.y;
  vQ = aQ; vHf = aR.y; vSoft = fract(aR.z); vDet = 1.0 - floor(aR.z) / 9.0; vAnv = step(6.5, floor(aR.z)); vW = aC;
  vAmb = clamp((aC.y - uYb) / (uYt - uYb), 0.0, 1.0);
  vNv = normalize(mat3(viewMatrix) * aN); vUp = aN.y;
  float cell = floor(aR.w * 4.0); float ang = fract(aR.w * 4.0) * 6.2832;
  vCs = vec2(cos(ang), sin(ang));
  vec2 q = mat2(vCs.x, vCs.y, -vCs.y, vCs.x) * aQ;
  vUv = (vec2(mod(cell, 2.0), floor(cell / 2.0)) + q * 0.5 + 0.5) * 0.5;
  vFog = 1.0 - exp(-length(cameraPosition - aC) * uFogD);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,
  fragmentShader: `uniform sampler2D tPuff; uniform vec3 uSunV; uniform vec3 uTopC; uniform vec3 uMidC; uniform vec3 uBotC; uniform vec3 uSunC; uniform vec3 uFogC; uniform float uOp; uniform vec4 uFl; uniform float uYb;
varying vec2 vQ; varying vec2 vUv; varying vec2 vCs; varying float vHf; varying float vSoft; varying float vDet; varying float vAmb; varying float vFog; varying vec3 vW; varying vec3 vNv; varying float vUp; varying float vY; varying float vAnv;
void main(){
  float r2 = dot(vQ, vQ); if (r2 > 1.0) discard;
  vec4 tx = texture2D(tPuff, vUv);
  float w = mix(0.07, 0.42, vSoft);
  // flache Wolkenbasis: unter der Basis schneiden (darunter fällt der Regen)
  float a = smoothstep(0.5 - w, 0.5 + w, tx.a) * uOp * smoothstep(uYb - 0.3, uYb + 0.12, vY);
  if (a < 0.004) discard;
  vec2 nt = tx.rg * 2.0 - 1.0;
  vec2 nb = vec2(vCs.x * nt.x + vCs.y * nt.y, -vCs.y * nt.x + vCs.x * nt.y);
  // grosse Form: Normale der Wolkenoberfläche an diesem Bällchen; die Buckel aus dem Atlas neigen sie nur
  vec3 N = normalize(normalize(vNv) + vec3(nb, 0.0) * 0.75 * vDet);
  float l = dot(N, uSunV);
  float sun = vHf * (0.12 + 0.88 * smoothstep(-0.35, 0.75, l));
  // Bällchen auf der abgewandten Seite (z. B. die Oberseite des Ambosses von unten) sieht man nur durch die Wolke: kaum Sonne
  // beim Amboss stärker: von unten sieht man nur seine graue Unterseite
  sun *= mix(mix(0.3, 0.22, vAnv), 1.0, smoothstep(mix(-0.45, -0.28, vAnv), mix(0.05, 0.02, vAnv), normalize(vNv).z));
  vec3 amb = mix(uBotC, uMidC, smoothstep(0.0, 1.0, vAmb)) * mix(0.66, 1.0, tx.b) * (0.9 + 0.1 * vUp);
  vec3 c = mix(amb, uTopC, sun);
  c += uSunC * pow(max(l, 0.0), 8.0) * vHf * 0.16;
  float back = max(-uSunV.z, 0.0);
  c += uSunC * back * back * pow(1.0 - N.z, 3.0) * vHf * 0.6;
  c += vec3(0.75, 0.8, 1.0) * uFl.w * exp(-length(vW - uFl.xyz) * 0.09);
  gl_FragColor = vec4(mix(c, uFogC, vFog * 0.85), a);
}`,
});
const cloudGeo = new T.BufferGeometry();
const clouds = new T.Mesh(cloudGeo, cloudMat); clouds.frustumCulled = false; clouds.renderOrder = 6; scene.add(clouds);
let puffs = [];
// Eine Gewitterwolke ist eine Vereinigung vieler runder «Blumenkohl»-Kugeln (in Weltmassen, also auch bei Überhöhung rund).
// Die Bällchen sitzen auf der Oberfläche dieser Kugeln; ihre Helligkeit kommt von der Sonne und der Höhe.
const WIND = { x: 0.94, n: 0.34 }; // Höhenwind nach Ost-Nordost: dorthin zieht der Amboss
function buildClouds() {
  const R = rng(5), sh = terrU.uCl.value; puffs = [];
  const sx = SUN.x, sy = SUN.y, sz = SUN.z;
  const putW = (x, y, z, s, hf, soft, smoothK, nrm) => puffs.push({ x, y, z, s, hf: clamp(hf, 0, 1), soft: Math.min(0.99, clamp(soft, 0, 1)) + (smoothK || 0), rnd: R(), nrm });
  cloudU.uYb.value = Y(CBASE); cloudU.uYt.value = Y(9.5);
  CELLS.forEach((c, ci) => {
    const Rt = c.rc * 1.5, yb = Y(CBASE), topK = c.anvil ? c.top - 1.1 : c.top - 0.3, yt = Y(topK), Hw = yt - yb;
    // 1. Kugeln entlang des Turms: unten breit, oben etwas schmaler, leicht mit dem Wind geneigt
    const B = [];
    const wR = f => Rt * (0.95 + 0.22 * Math.sin(Math.PI * Math.min(1, f * 1.4)) - 0.3 * f * f);
    for (let y = yb + Rt * 0.45; y < yt - 0.4;) {
      const f = (y - yb) / Hw, r0 = wR(f), lean = f * f * 2.2, m = f < 0.75 ? 4 : 3;
      for (let k = 0; k < m; k++) {
        const a = (k / m + R() * 0.25) * 6.283 + y * 0.7, d = r0 * (0.38 + 0.2 * R()), rb = r0 * (0.55 + 0.18 * R());
        B.push({ x: c.x + WIND.x * lean + Math.cos(a) * d, y: y + (R() - 0.5) * rb * 0.4, z: -(c.n + WIND.n * lean + Math.sin(a) * d), r: rb });
      }
      B.push({ x: c.x + WIND.x * lean, y, z: -(c.n + WIND.n * lean), r: r0 * 0.7 });
      y += r0 * (0.55 + 0.15 * R());
    }
    // Kuppel oben (beim Amboss: Overshooting Top über der Tropopause)
    const lt = 2.2 * Math.pow(Math.min(1, (yt - yb) / Hw), 2);
    B.push({ x: c.x + WIND.x * lt, y: yt - Rt * 0.25, z: -(c.n + WIND.n * lt), r: Rt * 0.62 });
    if (c.anvil) B.push({ x: c.x + WIND.x * (lt + 0.6), y: Y(c.top) + 0.2, z: -(c.n + WIND.n * (lt + 0.6)), r: Rt * 0.42 });
    // Sonnenlicht an einer Stelle: wie viel Wolke (Kugeln) liegt zwischen ihr und der Sonne
    const sunVis = (x, y, z) => {
      let L = 0;
      for (const o of B) {
        const dx = o.x - x, dy = o.y - y, dz = o.z - z, tc = dx * sx + dy * sy + dz * sz, d2 = dx * dx + dy * dy + dz * dz - tc * tc, r2 = o.r * o.r;
        if (d2 >= r2) continue;
        const hc = Math.sqrt(r2 - d2), t1 = tc + hc; if (t1 > 0) L += t1 - Math.max(0, tc - hc);
      }
      return Math.exp(-L / 6);
    };
    // Bällchen auf den Kugeln, nur wo sie nicht tief in einer anderen Kugel stecken; oben scharf (Blumenkohl), unten weicher
    for (const b of B) {
      const m = Math.round(10 + b.r * b.r * 0.9);
      for (let i = 0; i < m; i++) {
        const u = R() * 2 - 1, a = R() * 6.283, s = Math.sqrt(1 - u * u), nx = Math.cos(a) * s, ny = u, nz = Math.sin(a) * s;
        const rr = b.r * (0.78 + 0.2 * R()), x = b.x + nx * rr, y = b.y + ny * rr, z = b.z + nz * rr;
        if (y < yb + 0.15) continue;
        let inside = false;
        for (const o of B) { if (o === b) continue; const dx = x - o.x, dy = y - o.y, dz = z - o.z; if (dx * dx + dy * dy + dz * dz < o.r * o.r * 0.62) { inside = true; break; } }
        if (inside) continue;
        const f = (y - yb) / Hw, sv = sunVis(x, y, z);
        // Kuppel über dem Amboss (Overshooting Top): Licht wie die glatte, helle Oberseite des Ambosses (Normale eher nach oben,
        // kaum Eigenschatten), sonst sitzen graue Flecken auf dem weissen Amboss
        const hi = c.anvil && y > Y(c.top) - 0.8, nl = hi ? Math.hypot(nx, ny + 1.6, nz) : 1;
        putW(x, y, z, b.r * (0.75 + 0.36 * R()), hi ? 1 - (1 - sv) * 0.3 : sv, 0.85 - f * 1.7, 0, hi ? [nx / nl, (ny + 1.6) / nl, nz / nl] : [nx, ny, nz]);
      }
      // ein paar grössere Füllbällchen innen, damit die Wolke nicht durchscheint
      for (let i = 0; i < 3; i++) { const x = b.x + (R() - 0.5) * b.r * 0.6, y = b.y + (R() - 0.5) * b.r * 0.6, z = b.z + (R() - 0.5) * b.r * 0.6, L = Math.hypot(x - b.x, y - b.y, z - b.z) || 1; putW(x, y, z, b.r * 0.85, sunVis(x, y, z), 0.7, 3, [(x - b.x) / L, (y - b.y) / L, (z - b.z) / L]); }
    }
    // 2. dunkle, flache Basis mit Böenkragen auf der Vorderseite
    for (let i = 0; i < Math.round(Rt * Rt * 3.2); i++) {
      const a = R() * 6.283, d = Rt * 1.1 * Math.sqrt(R()), x = c.x + Math.cos(a) * d, y = yb + 0.2 + R() * 0.45, z = -(c.n + Math.sin(a) * d);
      putW(x, y, z, 1.2 + R() * 0.8, Math.min(0.22, sunVis(x, y, z)), 0.95, 4, [Math.cos(a) * 0.45 * d / Rt, -0.9, -Math.sin(a) * 0.45 * d / Rt]);
    }
    // 3. Amboss: flach unter der Tropopause, mit dem Höhenwind keilförmig ausgezogen, oben hell und glatt, unten im Schatten
    if (c.anvil) {
      const L = 26 * c.anvil, W0 = Rt * 0.9, W1 = Rt * 2.3 * c.anvil + 2, yT = Y(c.top), th = Y(1.9) * (0.6 + 0.4 * c.anvil);
      const nA = Math.round(520 * c.anvil * c.anvil + 60);
      for (let i = 0; i < nA; i++) {
        const t = Math.pow(R(), 0.8), along = -Rt * 0.6 + t * L, w = W0 + (W1 - W0) * Math.sqrt(t), v = (R() * 2 - 1);
        const side = v * w * (1 - 0.25 * v * v), thick = th * (1 - 0.55 * t) * (1 - 0.5 * v * v), top = R() < 0.55;
        const x = c.x + along * WIND.x - side * WIND.n, n = c.n + along * WIND.n + side * WIND.x;
        const y = yT - 0.15 - (top ? R() * 0.35 : 0.35 + R() * 0.65) * thick;
        putW(x, y, -n, (2.5 + R() * 1.9) * (1 - 0.3 * t), top ? 0.9 + 0.1 * R() : 0.5 + 0.12 * R(), top ? 0.62 + 0.3 * t : 0.85, 7, [-WIND.n * v * 0.35, 1, -WIND.x * v * 0.35]);
      }
    }
    if (ci < MAXCL) sh[ci].set(c.x + 7 * c.anvil, Y(c.top * 0.6), -(c.n + 2.5 * c.anvil), (Rt * 1.1 + 9 * c.anvil));
  });
  terrU.uNCl.value = Math.min(MAXCL, CELLS.length);
  const n = puffs.length, C = new Float32Array(n * 12), Q = new Float32Array(n * 8), Rr = new Float32Array(n * 16), Nn = new Float32Array(n * 12), QC = [-1, -1, 1, -1, 1, 1, -1, 1];
  puffs.forEach((p, i) => { for (let v = 0; v < 4; v++) { const k = i * 4 + v; C.set([p.x, p.y, p.z], k * 3); Q[k * 2] = QC[v * 2]; Q[k * 2 + 1] = QC[v * 2 + 1]; Rr.set([p.s, p.hf, p.soft, p.rnd], k * 4); Nn.set(p.nrm, k * 3); } });
  cloudGeo.setAttribute('aC', new T.BufferAttribute(C, 3)); cloudGeo.setAttribute('aQ', new T.BufferAttribute(Q, 2)); cloudGeo.setAttribute('aR', new T.BufferAttribute(Rr, 4)); cloudGeo.setAttribute('aN', new T.BufferAttribute(Nn, 3));
  cloudGeo.setAttribute('position', new T.BufferAttribute(C, 3));
  cloudGeo.setIndex(new T.BufferAttribute(new Uint32Array(n * 6), 1));
  sortClouds(true);
}
const camDir = new T.Vector3();
let lastSort = '';
function sortClouds(force) {
  const key = camera.position.toArray().map(v => v.toFixed(1)).join();
  if (!force && key === lastSort) return; lastSort = key;
  camera.getWorldDirection(camDir);
  const cp = camera.position, order = puffs.map((p, i) => [i, (p.x - cp.x) * camDir.x + (p.y - cp.y) * camDir.y + (p.z - cp.z) * camDir.z]).sort((a, b) => b[1] - a[1]);
  const idx = cloudGeo.index.array;
  order.forEach(([i], k) => { const v = i * 4; idx.set([v, v + 1, v + 2, v, v + 2, v + 3], k * 6); });
  cloudGeo.index.needsUpdate = true;
}
// Regen unter der Wolkenbasis: ein Vorhang aus fallenden Schlieren, in der Mitte dichter (dort schaut man durch mehr Regen),
// am Rand weich, unten etwas breiter und vom Abwind leicht versetzt
const shaftU = share({ uC: { value: new T.Color('#4d5c72') }, uA: { value: 0.62 }, uT: { value: 0 } }, 'uFogC', 'uFogD');
const shaftMat = new T.ShaderMaterial({ uniforms: shaftU, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec3 vW; varying vec3 vN; varying vec2 vU; void main(){ vU = uv; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uC; uniform float uA; uniform float uT; uniform vec3 uFogC; uniform float uFogD; varying vec3 vW; varying vec3 vN; varying vec2 vU;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p, float P){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float i0 = mod(i.x, P), i1 = mod(i.x + 1.0, P);
  return mix(mix(h2(vec2(i0, i.y)), h2(vec2(i1, i.y)), f.x), mix(h2(vec2(i0, i.y + 1.0)), h2(vec2(i1, i.y + 1.0)), f.x), f.y); }
void main(){
  vec3 V = normalize(cameraPosition - vW);
  float thr = abs(dot(normalize(vN), V));
  float st = vn(vec2(vU.x * 240.0, vU.y * 5.0 + uT * 1.7), 240.0) * 0.6 + vn(vec2(vU.x * 96.0, vU.y * 2.4 + uT * 1.15), 96.0) * 0.4;
  float cu = vn(vec2(vU.x * 9.0, vU.y * 0.7 - uT * 0.05), 9.0);
  float a = uA * smoothstep(0.05, 0.6, thr) * (0.3 + 0.95 * st) * (0.5 + 0.7 * cu) * smoothstep(1.0, 0.86, vU.y) * (0.5 + 0.5 * smoothstep(0.0, 0.35, vU.y));
  float fog = 1.0 - exp(-length(cameraPosition - vW) * uFogD);
  gl_FragColor = vec4(mix(uC * (0.85 + 0.3 * st), uFogC, fog * 0.8), a * (1.0 - fog * 0.6));
}` });
const shafts = new T.Group(); scene.add(shafts);
// offenes Rohr vom Boden (y = 0) bis zur Wolkenbasis, unten um «foot» breiter und um dx, dz versetzt
function shaftGeo(r, top, foot, dx, dz) {
  const NA = 56, NH = 10, P = [], Nn = [], UV = [], I = [];
  for (let j = 0; j <= NH; j++) {
    const v = j / NH, y = top * (1 - v), rr = r * (1 + (foot - 1) * Math.pow(v, 1.5)), ox = dx * v * v, oz = dz * v * v;
    for (let i = 0; i <= NA; i++) { const a = i / NA * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); P.push(ox + c * rr, y, oz + s * rr); Nn.push(c, 0, s); UV.push(i / NA, 1 - v); }
  }
  for (let j = 0; j < NH; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I);
  return g;
}
function buildShafts() {
  shafts.children.slice().forEach(m => { m.geometry.dispose(); shafts.remove(m); });
  for (const c of CELLS) {
    const r = c.rc * (c.z > 50 ? 1.05 : 0.85), m = new T.Mesh(shaftGeo(r, Y(CBASE + 0.1), 1.3, -0.45, 0.3), shaftMat);
    m.position.set(c.x, 0, -c.n); m.renderOrder = 5; shafts.add(m);
  }
}

/* ---------- Regenkerne: Flächen gleicher Reflektivität, gefärbt wie auf dem Radarbild ---------- */
const DBZ_C = [[20, '#26b14a'], [30, '#f2d21b'], [40, '#e3262b'], [50, '#d61ec8']];
const coreU = [];
const cores = new T.Group(); cores.visible = false; scene.add(cores);
function buildCores() {
  cores.children.slice().forEach(m => { m.geometry.dispose(); cores.remove(m); });
  for (const c of CELLS) DBZ_C.forEach(([L, col], li) => {
    const pts = [];
    for (let h = 0; h <= c.top; h += 0.08) {
      const zt = cellTop(c, h); let r = zt > L ? c.rc * Math.sqrt((zt - L) / 12) : 0;
      if (h < FRZ + 0.6 && zt - 32 > L) r = Math.max(r, Math.sqrt(4.8) * c.rc * Math.sqrt((zt - 32 - L) / 6));
      if (r > 0 || pts.length) pts.push(new T.Vector2(r, Y(h)));
      if (r === 0 && pts.length > 1) break;
    }
    if (pts.length < 3) return;
    pts.unshift(new T.Vector2(0, pts[0].y));
    if (pts[pts.length - 1].x > 0) pts.push(new T.Vector2(0, pts[pts.length - 1].y));
    const u = { uC: { value: new T.Color(col) }, uA: { value: [0.13, 0.2, 0.3, 0.55][li] } }; coreU.push(u);
    const m = new T.Mesh(new T.LatheGeometry(pts, 48), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0); gl_FragColor = vec4(uC, clamp(uA * (0.6 + 1.6 * rim), 0.0, 0.92)); }' }));
    m.position.set(c.x, 0, -c.n); m.renderOrder = 10 - li; cores.add(m);
  });
}
// Nullgradgrenze: dünne Scheibe rund um die Gewitter
const frzU = share({ uC: { value: new T.Color('#2f6fe4') } }, 'uFogC', 'uFogD');
const frz = new T.Mesh(new T.CircleGeometry(30, 72), new T.ShaderMaterial({ uniforms: frzU, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; varying vec2 vP; void main(){ float r = length(vP) / 30.0; vec2 g = abs(fract(vP / 3.0) - 0.5); float ln = 1.0 - smoothstep(0.0, 0.06, min(g.x, g.y)); gl_FragColor = vec4(uC, (0.07 + 0.18 * ln) * (1.0 - smoothstep(0.75, 1.0, r))); }' }));
frz.rotation.x = -Math.PI / 2; frz.position.set(-12, 0, 8); frz.visible = false; frz.renderOrder = 4; scene.add(frz);

/* ---------- Strahl des Wetterradars: die Fläche in der Mitte des Strahls zeigt das Radarbild ---------- */
const NAZ = 121, NB = 160; // Richtungen -60° bis +60° je 1°, Entfernungsstufen
const wxData = new Uint8Array(NAZ * NB * 4);
const wxTex = new T.DataTexture(wxData, NAZ, NB, T.RGBAFormat, T.UnsignedByteType);
wxTex.magFilter = T.LinearFilter; wxTex.minFilter = T.LinearFilter; wxTex.needsUpdate = true;
// Die Textur speichert die Stärke des Echos (dBZ), die Farben kommen erst hier dazu: so werden die Ränder glatt statt treppig.
// Zwei Durchgänge: zuerst das Echo deckend (mit Tiefe, damit Wolken davor es verdecken), nach den Wolken der Strahl selbst
// als Licht mit dem schwenkenden Abtaststreifen und das Echo noch einmal halb durchsichtig, damit man es auch in der Wolke sieht.
const beamU = { tWx: { value: wxTex }, uC: { value: new T.Color() }, uA: { value: 0.1 }, uImg: { value: 1 }, uSw: { value: 0.5 }, uGh: { value: 0.38 },
  uL: { value: new T.Vector4(20, 30, 40, 50) }, uP0: { value: new T.Color() }, uP1: { value: new T.Color() }, uP2: { value: new T.Color() }, uP3: { value: new T.Color() } };
const BEAM_VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const BEAM_FN = `uniform sampler2D tWx; uniform vec4 uL; uniform vec3 uP0; uniform vec3 uP1; uniform vec3 uP2; uniform vec3 uP3; uniform float uImg; varying vec2 vU;
float dbzV(){ return texture2D(tWx, vU).r * 85.0 - 10.0; }
float echoA(float v){ return smoothstep(uL.x - 2.0, uL.x + 1.0, v) * uImg; }
vec3 pal(float v){ float w = 0.9; vec3 p = mix(uP0, uP1, smoothstep(uL.y - w, uL.y + w, v)); p = mix(p, uP2, smoothstep(uL.z - w, uL.z + w, v)); return mix(p, uP3, smoothstep(uL.w - w, uL.w + w, v)); }
float sideE(){ return smoothstep(0.0, 0.06, vU.x) * smoothstep(1.0, 0.94, vU.x) * smoothstep(0.0, 0.015, vU.y); }
`;
const echoMat = new T.ShaderMaterial({ uniforms: beamU, transparent: true, depthWrite: true, side: T.DoubleSide, vertexShader: BEAM_VS,
  fragmentShader: BEAM_FN + 'void main(){ float v = dbzV(), e = echoA(v) * sideE(); if (e < 0.5) discard; gl_FragColor = vec4(pal(v), 0.92 * e); }' });
const beamMat = new T.ShaderMaterial({ uniforms: beamU, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: BEAM_VS,
  fragmentShader: BEAM_FN + `uniform vec3 uC; uniform float uA; uniform float uSw; uniform float uGh;
void main(){ float v = dbzV(), se = sideE(), e = echoA(v) * se * uGh;
  float sw = exp(-pow((vU.x - uSw) * 15.0, 2.0)), fall = pow(1.0 - vU.y, 1.2);
  float b = uA * se * fall * (0.75 + 1.7 * sw), a = b + e * (1.0 - b);
  gl_FragColor = vec4(mix(uC, pal(v), e / max(a, 1e-4)), a); }` });
const envMat = new T.ShaderMaterial({ uniforms: { uC: beamU.uC, uA: { value: 0.07 } }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: BEAM_VS,
  fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec2 vU; void main(){ float se = smoothstep(0.0, 0.06, vU.x) * smoothstep(1.0, 0.94, vU.x) * smoothstep(0.0, 0.02, vU.y); gl_FragColor = vec4(uC, uA * se * pow(1.0 - vU.y, 1.3)); }' });
const beam = new T.Mesh(new T.BufferGeometry(), beamMat), envU = new T.Mesh(new T.BufferGeometry(), envMat), envL = new T.Mesh(new T.BufferGeometry(), envMat);
[beam, envU, envL].forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 12 + i; scene.add(m); });
const echo = new T.Mesh(beam.geometry, echoMat); echo.frustumCulled = false; echo.renderOrder = 3; scene.add(echo);
// Senkrechter Schnitt durch den Strahl in Flugrichtung: von der Seite sieht man, wie Tilt den Strahl hebt und senkt
const wedgeU = { uC: { value: new T.Color('#ffffff') }, uA: { value: 0.2 } };
const wedge = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: wedgeU, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec2 vU; void main(){ float m = 1.0 - abs(vU.x * 2.0 - 1.0); gl_FragColor = vec4(uC, uA * (0.45 + 0.55 * m) * (1.0 - 0.55 * vU.y) * smoothstep(0.0, 0.02, vU.y)); }' }));
wedge.frustumCulled = false; wedge.renderOrder = 15; scene.add(wedge);
const beamLines = tubes(1.7); beamLines.renderOrder = 16; scene.add(beamLines);
function wedgeGeo(geo, a, el, bw, R) {
  const nr = 48, P = [], UV = [], I = [], sh = Math.sin(a.hd), ch = Math.cos(a.hd);
  for (let j = 0; j <= nr; j++) for (let s = 0; s < 2; s++) {
    const r = R * j / nr, e = el + (s ? bw / 2 : -bw / 2), hr = r * Math.cos(e);
    P.push(a.x + hr * sh, Y(a.h + r * Math.sin(e) + curv(r)), -(a.n + hr * ch)); UV.push(s, j / nr);
  }
  for (let j = 0; j < nr; j++) { const p = j * 2; I.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); geo.setIndex(I);
  geo.computeBoundingSphere();
}
function beamLine(a, e, R) { const sh = Math.sin(a.hd), ch = Math.cos(a.hd); return [...Array(41)].map((_, j) => { const r = R * j / 40, hr = r * Math.cos(e); return P3(a.x + hr * sh, a.n + hr * ch, a.h + r * Math.sin(e) + curv(r)); }); }
// Kegelfläche unter dem Winkel el (rad) über der Waagrechten, bis zur Entfernung R km, ab dem Flugzeug a
function coneGeo(geo, a, el, R) {
  const na = 60, nr = 40, P = [], UV = [], I = [];
  for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) {
    const az = a.hd + (i / na * 120 - 60) * DEG, r = R * j / nr, hr = r * Math.cos(el);
    P.push(a.x + hr * Math.sin(az), Y(a.h + r * Math.sin(el) + curv(r)), -(a.n + hr * Math.cos(az))); UV.push(i / na, j / nr);
  }
  for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const p = j * (na + 1) + i, q = p + 1, s = p + na + 1, t = s + 1; I.push(p, s, q, q, s, t); }
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); geo.setIndex(I);
  geo.computeBoundingSphere();
}

/* ---------- Sichtlinien, Pulse und Antworten ---------- */
const losLines = tubes(2.4); scene.add(losLines);
const MAXD = 48, dotPos = new Float32Array(MAXD * 3), dotCol = new Float32Array(MAXD * 3);
const dotGeo = new T.BufferGeometry(); dotGeo.setAttribute('position', new T.BufferAttribute(dotPos, 3)); dotGeo.setAttribute('color', new T.BufferAttribute(dotCol, 3));
const dots = new T.Points(dotGeo, dotMat(11)); dots.frustumCulled = false; dots.renderOrder = 30; scene.add(dots);
const flights = []; // { from, to: Vector3, t0, dur, c }
