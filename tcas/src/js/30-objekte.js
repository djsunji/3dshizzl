// Gegenstände im Bild: unsere A321neo und der andere (A320, Cessna, Segelflugzeug), die Schutzräume von TCAS (TA und RA),
// Flugwege, Lote zum Boden, der Ort der grössten Annäherung, die Vorausschau der Geländewarnung, Gleitweg und Aufprall.
// Kleine Dinge werden mit dem Abstand zur Kamera vergrössert, damit man sie sieht.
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
// unsere A321neo: Dejans Modell (aus a321neo/src); Fahrwerk und Klappen je nach Lage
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
  } catch (e) { console.error('A321', e); const j = makeJet('#d6246e'); o.add(j); }
  return o;
}
let cfgNow = '';
// Fahrwerk (0 eingefahren … 1 ausgefahren) und Klappenstufe (Index in A321.FLAPS)
function setCfg(g, f) {
  const key = g.toFixed(2) + '/' + f; if (!A321 || key === cfgNow) return; cfgNow = key;
  const R = Math.PI / 180, fl = A321.FLAPS[f] || A321.FLAPS[0], e = g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2;
  for (const s of A321.surfs) { let a = 0; if (s.type === 'flap') a = s.sd * fl[1] * R; else if (s.type === 'slat') a = -s.sd * fl[2] * R; s.piv.quaternion.setFromAxisAngle(s.axis, a); }
  if (A321.gearN) A321.gearN.grp.rotation.z = (1 - e) * 92 * R;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * (1 - e) * 88 * R; m.grp.position.set(m.pv.x, m.pv.y - (1 - e) * 0.3, m.pv.z - m.sd * (1 - e) * 0.6); }
  for (const b of A321.braces) b.visible = g > 0.55;
  const nd = Math.sin(Math.PI * clamp(g, 0, 1)); for (const d of A321.ngDoors || []) d.piv.quaternion.setFromAxisAngle(d.axis, -d.sd * nd * 85 * R);
}
const ownM = makeOwn(); ownM.rotation.order = 'YXZ'; scene.add(ownM); SC.push({ o: ownM, L: 0.04451, px: 58 });
const ITM = { jet: makeJet('#2f6fe4'), cessna: makeCessna(), glider: makeGlider() };
for (const [k, o] of Object.entries(ITM)) { o.rotation.order = 'YXZ'; o.visible = false; scene.add(o); SC.push({ o, L: k === 'jet' ? 0.038 : 0.012, px: k === 'jet' ? 40 : 30 }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(() => { dirty = true; }, 120));

/* ---------- Schutzräume von TCAS ---------- */
// Grundriss: so weit weg darf ein Flugzeug sein, das aus der Richtung θ (zur Flugrichtung) mit seiner Geschwindigkeit gerade
// auf uns zufliegt, wenn die Schwelle Tau (mit DMOD) erreicht ist; Höhe ± ZTHR. Vorn lang, hinten nur DMOD.
function volRing(tau, dmod, Vo, Vi) {
  const P = [];
  for (let i = 0; i < 120; i++) {
    const th = i / 120 * 2 * Math.PI, c = Vo * Math.cos(th) + Vi;
    const r = c > 0 ? (tau * c + Math.sqrt(tau * tau * c * c + 4 * dmod * dmod)) / 2 : dmod;
    P.push([Math.cos(th) * r, Math.sin(th) * r]);
  }
  return P;
}
const volU = { TA: { uC: { value: new T.Color('#f5a300') }, uA: { value: 0.12 } }, RA: { uC: { value: new T.Color('#e0364b') }, uA: { value: 0.16 } } };
const VOL_VS = 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const VOL_FS = 'uniform vec3 uC; uniform float uA; void main(){ gl_FragColor = vec4(uC, uA); }';
// Schutzräume wie Glas: Wand deutlich, Deckel und Boden nur angedeutet (aK), die Wand oben und unten etwas kräftiger
const VOLK_VS = 'attribute float aK; varying float vK; void main(){ vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const VOLK_FS = 'uniform vec3 uC; uniform float uA; varying float vK; void main(){ float e = vK > 1.5 ? 1.0 + 1.4 * pow(abs(vK - 2.5) * 2.0, 6.0) : vK; gl_FragColor = vec4(uC, uA * e); }';
const volG = new T.Group(); scene.add(volG);
const vols = {};
for (const k of ['TA', 'RA']) {
  const m = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: volU[k], vertexShader: VOLK_VS, fragmentShader: VOLK_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.renderOrder = k === 'TA' ? 8 : 9; m.frustumCulled = false; volG.add(m);
  const l = tubes(1.6); l.renderOrder = 10; volG.add(l);
  vols[k] = { m, l, tip: new T.Vector3() };
}
const VOL = { key: '' };
// Prisma aus dem Grundriss: Deckel, Boden, Wand (lokal: x vorn, z rechts, y oben, km und überhöht)
// aK: Deckel 0.35; Wand 2 (oben) bis 3 (unten), im Shader zur Kante hin kräftiger
function prism(geo, ring, hz) {
  const n = ring.length, P = [], K = [], I = [];
  P.push(0, hz, 0, 0, -hz, 0); K.push(0.35, 0.35);
  for (const [f, r] of ring) { P.push(f, hz, r, f, -hz, r); K.push(0.35, 0.35); }
  const w0 = P.length / 3;
  for (const [f, r] of ring) { P.push(f, hz, r, f, -hz, r); K.push(2, 3); }
  for (let i = 0; i < n; i++) {
    const a = 2 + 2 * i, b = 2 + 2 * ((i + 1) % n), c = w0 + 2 * i, d = w0 + 2 * ((i + 1) % n);
    I.push(0, a, b, 1, b + 1, a + 1, c, c + 1, d, d, c + 1, d + 1);
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('aK', new T.Float32BufferAttribute(K, 1)); geo.setIndex(I); geo.computeBoundingSphere();
}
function buildVols() {
  const I = INTR[S.intr], L = slOf(ftOf(ENC.h), 5000), key = S.intr + L[0];
  if (VOL.key === key) return; VOL.key = key;
  const Vo = ENC.kt * KT, Vi = I.kt * KT;
  for (const [k, tau, dmod, z, col] of [['TA', L[1], L[3], L[5], '#f5a300'], ['RA', L[2], L[4], L[6], '#e0364b']]) {
    const ring = volRing(tau, dmod * NM, Vo, Vi), hz = Y(ft(z)), V = vols[k];
    prism(V.m.geometry, ring, hz);
    const pts = h => ring.map(([f, r]) => new T.Vector3(f, h, r));
    tubeGeo([{ p: pts(hz), c: col, a: 0.95, closed: true }, { p: pts(-hz), c: col, a: 0.6, closed: true }], V.l.geometry);
    V.tip.set(ring[0][0], hz, 0); V.tau = tau; V.r = ring[0][0];
  }
}

/* ---------- Flugwege, Lote, Ort der grössten Annäherung ---------- */
const pathAll = tubes(1.4); pathAll.renderOrder = 11; scene.add(pathAll); // ganzer Weg, schwach und gestrichelt
const pathDone = tubes(2.8); pathDone.renderOrder = 12; scene.add(pathDone); // schon geflogen, farbig nach Zustand
const dropL = tubes(1.3); dropL.renderOrder = 11; scene.add(dropL);
const cpaL = tubes(2.2); cpaL.renderOrder = 13; scene.add(cpaL);
const guideL = tubes(2); guideL.renderOrder = 11; scene.add(guideL); // Gleitweg im Anflug
const C_OWN = '#d6246e', C_TA = '#f0a400', C_RA = '#e0364b', C_OK = '#16a34a';

/* ---------- Vorausschau der Geländewarnung ---------- */
const envU = { cau: { uC: { value: new T.Color('#f5b400') }, uA: { value: 0.3 } }, war: { uC: { value: new T.Color('#e0364b') }, uA: { value: 0.36 } } };
const envG = new T.Group(); scene.add(envG);
const envM = {};
for (const k of ['cau', 'war']) {
  const m = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: envU[k], vertexShader: VOL_VS, fragmentShader: VOL_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 7; envG.add(m); envM[k] = m;
}
const envLine = tubes(1.5); envLine.renderOrder = 8; envG.add(envLine);
// Platte vor dem Flugzeug entlang des vorausgesagten Wegs, von tau t0 bis t1 Sekunden, LA_MARGIN dick
function envGeo(geo, o, t0, t1) {
  const sx = Math.sin(o.hd), sn = Math.cos(o.hd), px = Math.cos(o.hd), pn = -Math.sin(o.hd), V = o.gs * KT, P = [], I = [], M = 14;
  for (let i = 0; i <= M; i++) {
    const tau = t0 + (t1 - t0) * i / M, d = V * tau, w = 0.12 + d * 0.05, hp = o.h + o.v * tau, cx = o.x + sx * d, cn = o.n + sn * d;
    for (const [sd, hh] of [[-1, hp], [1, hp], [1, hp - LA_MARGIN], [-1, hp - LA_MARGIN]]) P.push(cx + px * w * sd, Y(hh), -(cn + pn * w * sd));
  }
  for (let i = 0; i < M; i++) for (let q = 0; q < 4; q++) { const a = i * 4 + q, b = i * 4 + (q + 1) % 4; I.push(a, a + 4, b, b, a + 4, b + 4); }
  const e = M * 4; I.push(0, 1, 2, 0, 2, 3, e, e + 2, e + 1, e, e + 3, e + 2);
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeBoundingSphere();
}

/* ---------- Aufprall und Marken ---------- */
const MAXD = 8, dotPos = new Float32Array(MAXD * 3), dotCol = new Float32Array(MAXD * 3);
const dotGeo = new T.BufferGeometry(); dotGeo.setAttribute('position', new T.BufferAttribute(dotPos, 3)); dotGeo.setAttribute('color', new T.BufferAttribute(dotCol, 3));
const dots = new T.Points(dotGeo, dotMat(13)); dots.frustumCulled = false; dots.renderOrder = 30; scene.add(dots);
