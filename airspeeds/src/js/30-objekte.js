// Gegenstände der Ansicht «eine Sekunde»: A321neo oder Cessna 172, die fünf Geschwindigkeiten als Balken (Strecke in einer Sekunde),
// Schallstrecke mit Ring, Luftschlauch mit Teilchen, Grenzen. Dazu drei Flugzeuge in drei Bahnen für den Vergleich («Race»).
const COL = { ias: '#ffb21e', cas: '#ff6b2c', eas: '#a06bff', tas: '#2f8cff', gs: '#2fd07a', snd: '#ff4fa0', lim: '#ff3b4a', stall: '#ffd34d' };
const KEYS = ['ias', 'cas', 'eas', 'tas', 'gs'], LANE = { gs: 15, tas: 0, eas: -17, cas: -32, ias: -47 };
const m1 = kt => kt * KT;                        // kt → m in einer Sekunde
const PLANE = group(scene), HA = group(PLANE), HC = group(PLANE); let A321 = null, CES = null, CPROP = null;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false }); A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    A321.ROOT.position.set(-A321.OX, -A321.CY, 0); HA.add(A321.ROOT); A321.pose({ gear: 0, conf: 0 });
    CES = makeC172(T); const r = CES.root; r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; }); const pr = r.getObjectByName('propeller'); CPROP = pr ? pr.children[0] : null;
    r.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(r); r.position.set(-bb.max.x, -0.45, 0); HC.add(r);
  } catch (e) { console.error('Flugzeug', e); fail('The aircraft could not be built. Please reload the page.'); }
})();

/* ---------- Leuchtende Rundstäbe ---------- */
const glow = (c, op, e) => new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(0.5), roughness: 0.5, envMapIntensity: 0.35, emissive: new T.Color(c), emissiveIntensity: e === undefined ? 0.5 : e, transparent: op !== undefined, opacity: op === undefined ? 1 : op, depthWrite: op === undefined });
const G_CYL = new T.CylinderGeometry(1, 1, 1, 24).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), G_CONE = new T.ConeGeometry(1, 1, 24).rotateZ(-Math.PI / 2).translate(0.5, 0, 0);
function rod(parent, c, r) {   // Stab von x0 mit Spitze; set(Länge)
  const g = group(parent), mat = glow(c), a = mesh(G_CYL, mat, g), b = mesh(G_CONE, mat, g); g.mat = mat; g.L = 0;
  g.set = (L, k) => { const q = r * (k || 1), h = q * 4.2; g.L = L; g.visible = L > h; a.scale.set(Math.max(0.01, L - h), q, q); b.position.x = L - h; b.scale.set(h, q * 2.1, q * 2.1); }; return g;
}
const BAR = {}, RUN = {}; for (const k of KEYS) { BAR[k] = rod(PLANE, COL[k], 1.9); RUN[k] = mesh(new T.SphereGeometry(2.7, 24, 16), glow('#ffffff', undefined, 0.75), PLANE); }

/* ---------- Schall: Strecke in einer Sekunde und wandernder Ring ---------- */
function ringSet(parent, r) {
  const g = group(parent), ring = mesh(new T.TorusGeometry(1, 0.075, 12, 72).rotateY(Math.PI / 2), glow(COL.snd), g), disc = mesh(new T.CircleGeometry(1, 60).rotateY(Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(COL.snd), transparent: true, opacity: 0.18, side: T.DoubleSide, depthWrite: false }), g); g.scale.setScalar(r); g.disc = disc; g.ring = ring; return g;
}
const GATE = ringSet(PLANE, 9), WAVE = ringSet(PLANE, 7); WAVE.disc.material.opacity = 0.1; const SLINE = tubes(2); PLANE.add(SLINE); SLINE.renderOrder = 6;

/* ---------- Grenzen: kleinste und grösste CAS als Tore auf dem CAS-Balken, MMO beim TAS-Balken ---------- */
const LIMV = ringSet(PLANE, 6), LIMS = ringSet(PLANE, 6), LIMM = ringSet(PLANE, 6.6), LIMR = mesh(G_CYL, new T.MeshBasicMaterial({ color: new T.Color('#42e283'), transparent: true, opacity: 0.25, depthWrite: false }), PLANE);
for (const [g, c] of [[LIMV, COL.lim], [LIMS, COL.stall], [LIMM, COL.lim]]) { g.ring.material = glow(c); g.disc.material = g.disc.material.clone(); g.disc.material.color.set(c); g.disc.material.opacity = 0.3; }

/* ---------- Massstab: Striche je 100 kt ---------- */
const TICK = tubes(1.3), numS = {}; PLANE.add(TICK); TICK.renderOrder = 2;
function numSprite(t) { const K = canvasTex(200, 80), g = K.g; g.font = '800 46px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = 'rgba(8,14,26,.75)'; g.strokeText(t, 100, 42); g.fillStyle = '#fff'; g.fillText(t, 100, 42); K.t.needsUpdate = true; const s = new T.Sprite(new T.SpriteMaterial({ map: K.t, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false })); s.center.set(0.5, 1.1); s.renderOrder = 12; return s; }
for (const k of [50, 100, 150, 200, 300, 400, 500, 600]) { numS[k] = numSprite(k + ' kt'); PLANE.add(numS[k]); }
let tickKey = '';
function drawTicks(max, y0, y1) {
  const st = max <= 200 ? 50 : 100, k = [max, y0, y1].join(); if (k === tickKey) return; tickKey = k; const L = [];
  for (let v = 0; v <= max; v += st) L.push({ p: seg(V(m1(v), y0, 0), V(m1(v), y1, 0), 10), c: '#ffffff', a: v ? 0.42 : 0.95 });
  tubeGeo(L, TICK.geometry); for (const v in numS) { numS[v].position.set(m1(+v), y0, 0); numS[v].userData.on = +v <= max && +v % st === 0; }
}

/* ---------- Luftschlauch: die Luft, die das Staurohr in einer Sekunde trifft; Zahl der Teilchen ∝ Dichte ---------- */
const AIRN = COARSE ? 1500 : 2600, AIRL = 320, AIR_VS = `attribute vec4 aR; uniform float uOff, uLen, uX0, uSig, uPx, uRad, uSz; varying float vA;
void main(){ float x = fract(aR.x - uOff / ${AIRL.toFixed(1)}) * ${AIRL.toFixed(1)}; vA = step(aR.w, uSig) * step(x, uLen) * step(uX0, x) ; vec4 w = modelMatrix * vec4(x, aR.y * uRad, aR.z * uRad, 1.0); vec4 v = viewMatrix * w; gl_Position = projectionMatrix * v; gl_PointSize = vA > 0.5 ? clamp(uSz / (uPx * -v.z), 2.2, 26.0) : 0.0; if (vA < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
  AIR_FS = 'uniform vec3 uCol; void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); if (d > 0.5) discard; float k = 1.0 - 0.45 * smoothstep(0.1, 0.5, length(q + vec2(0.12, 0.12))); gl_FragColor = vec4(uCol * k, 1.0); }';
const AIR_GEO = (() => { const g = new T.BufferGeometry(), R = rng(911), p = new Float32Array(AIRN * 3), a = new Float32Array(AIRN * 4); for (let i = 0; i < AIRN; i++) { const f = R() * TAU, r = Math.sqrt(R()) * 0.94; a.set([R(), Math.cos(f) * r, Math.sin(f) * r, (i + 0.5) / AIRN], i * 4); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aR', new T.BufferAttribute(a, 4)); return g; })();
function airTube(parent, R) {
  const g = group(parent), U = { uOff: { value: 0 }, uLen: { value: 100 }, uX0: { value: 0 }, uSig: { value: 1 }, uPx: PXU, uRad: { value: R }, uSz: { value: 0.95 }, uCol: { value: new T.Color('#ffffff') } };
  const p = new T.Points(AIR_GEO, new T.ShaderMaterial({ uniforms: U, vertexShader: AIR_VS, fragmentShader: AIR_FS })); p.frustumCulled = false; g.add(p);
  const wall = mesh(new T.CylinderGeometry(1, 1, 1, 40, 1, true).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), new T.MeshBasicMaterial({ color: new T.Color(COL.tas), transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }), g), e0 = mesh(new T.TorusGeometry(1, 0.05, 8, 48).rotateY(Math.PI / 2), glow(COL.tas), g), e1 = mesh(e0.geometry, e0.material, g); for (const e of [e0, e1]) e.scale.setScalar(R);
  g.U = U; g.set = (x0, L, sig) => { U.uX0.value = x0; U.uLen.value = L; U.uSig.value = sig; wall.position.x = x0; wall.scale.set(Math.max(0.01, L - x0), R, R); e0.position.x = x0; e1.position.x = L; g.visible = L > x0 + 0.5; }; return g;
}
const PXU = { value: 0.001 }, TUBE = airTube(PLANE, 4.6);

/* ---------- Vergleich: drei Bahnen, drei Höhen ---------- */
const RACE = group(scene), LANES = []; let RTICK = null;
function buildRace() {
  if (LANES.length) return; A321.pose({ gear: 0, conf: 0 });
  RTICK = tubes(1.5); RACE.add(RTICK); const L = []; for (let v = 0; v <= 600; v += 50) L.push({ p: seg(V(m1(v), -9, 94), V(m1(v), -9, -94), 14), c: '#ffffff', a: v ? v % 100 ? 0.25 : 0.6 : 1 }); tubeGeo(L, RTICK.geometry);
  for (let v = 100; v <= 600; v += 100) { const s = numSprite(v + ' kt'); s.position.set(m1(v), -9, 96); RACE.add(s); (RACE.nums = RACE.nums || []).push(s); }
  for (let i = 0; i < 3; i++) {
    const g = group(RACE, [0, 0, [68, 0, -68][i]]), hull = group(g), c = A321.ROOT.clone(); hull.add(c); const tube = airTube(g, 4.6), bar = rod(g, COL.cas, 1.6), wave = ringSet(g, 7), path = rod(g, COL.tas, 0.7); bar.position.set(0, -9, 14); path.visible = false; LANES.push({ g, hull, tube, bar, wave, s: null });
  }
}
