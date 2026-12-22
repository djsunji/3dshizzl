// Flugzeug: der A321neo mit Kabine und Cockpit (a321neo/src/a321-auszug.js), Schnitt durch die linke Hälfte, dazu Menschen
// (Piloten, Untersucher) und Teilchen für Spritzwasser und Erde. Menschen und Teilchen aus notfall/src/js/30-flugzeug.js.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT, OX = E.OX, FLY = E.FLY, MLG = 21.97;
ACF.rotation.order = 'YZX'; scene.add(ACF);
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 0, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const id of ['kabine', 'cockpit', 'struktur']) if (E.byId[id]) E.byId[id].g.traverse(o => { if (o.isMesh) o.castShadow = false; });

/* ---------- Haut: geschlossen oder linke Hälfte aufgeschnitten ---------- */
const WINGM = E.matsOf(['fluegel', 'sharklet', 'vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel', 'pylone']);
const FUSM = E.skinMats.filter(m => !WINGM.includes(m)), CUT = [new T.Plane(V(0, 0, 1), 0.01)];
let skinCut = null;
function setSkin(cut) {
  if (skinCut === cut) return; skinCut = cut;
  for (const m of [...FUSM, ...E.decalMats, E.M.ckWall].filter(Boolean)) { m.clippingPlanes = cut ? CUT : null; m.needsUpdate = true; }
  for (const k of ['cabin', 'interior']) E.G[k].visible = cut;       // geschlossen: innen nichts zeichnen
}
const BINS = E.pickables.filter(o => o.userData.pid === 'bins'), LAVS = E.pickables.filter(o => o.userData.pid === 'lav' || o.userData.pid === 'galley');
{ const g = E.M.bin.clone(); g.transparent = true; g.opacity = 0.18; g.depthWrite = false; for (const b of BINS) b.material = g; for (const o of LAVS) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.28; o.material.depthWrite = false; o.material.side = T.DoubleSide; } }
let gearNow = '';
function setGear(k) { if (gearNow === k) return; gearNow = k; E.pose({ gear: 1 }); E.gearSep(k === 'nose' ? 1 : 0, 0, 0); }
// Lage am Boden: Nase hoch pit (Grad), Drehpunkt Hauptfahrwerk; x = Ort der Station OX, h = Höhe der Räder
function placeAc(x, h, pit, roll) { const px = OX - MLG, a = pit * DEG; ACF.rotation.set((roll || 0) * DEG, 0, a); ACF.position.set(x + px - px * Math.cos(a), h - px * Math.sin(a), 0); ACF.updateMatrixWorld(true); }

/* ---------- Menschen: ein Skelett aus Teilen, alle als Instanzen ---------- */
const NP = 20, HIP = 0.88;
const HM = (function () {
  const cap = (r, l, y, sx, sz) => { const g = new T.CapsuleGeometry(r, l, TOUCH ? 2 : 3, TOUCH ? 7 : 9); g.scale(sx || 1, 1, sz || 1); g.translate(0, y, 0); return g; };
  const G = {
    torso: merge([cap(0.135, 0.34, 0.3, 0.85, 1.3), cap(0.12, 0.08, 0.02, 1, 1.25)]), vest: merge([cap(0.15, 0.2, 0.34, 1.15, 1.32), (() => { const g = new T.TorusGeometry(0.105, 0.05, 8, 16); g.rotateX(Math.PI / 2); g.translate(0.02, 0.57, 0); return g; })()]),
    head: merge([cap(0.1, 0.05, 0.75, 0.95, 0.84), cap(0.045, 0.06, 0.6)]), hair: (() => { const g = new T.SphereGeometry(0.112, 14, 8, 0, TAU, 0, Math.PI * 0.56); g.rotateZ(0.42); g.translate(-0.014, 0.79, 0); return g; })(),
    arm: merge([cap(0.045, 0.22, -0.13), (() => { const g = cap(0.038, 0.2, -0.13); g.rotateZ(0.35); g.translate(0, -0.27, 0); return g; })()]), hand: (() => { const g = new T.SphereGeometry(0.045, 8, 6); g.translate(0.095, -0.53, 0); return g; })(),
    thigh: cap(0.075, 0.3, -0.2), shin: cap(0.055, 0.3, -0.2), shoe: (() => { const g = new T.BoxGeometry(0.25, 0.08, 0.095); g.translate(0.055, -0.42, 0); return g; })(),
  };
  const n2 = { arm: 1, hand: 1, thigh: 1, shin: 1, shoe: 1 }, IM = {};
  for (const k in G) { const m = new T.InstancedMesh(G[k], mStd('#ffffff', { roughness: k === 'vest' ? 0.45 : 0.8 }), NP * (n2[k] ? 2 : 1)); m.frustumCulled = false; m.castShadow = k === 'torso' || k === 'head' || k === 'thigh' || k === 'shin'; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.renderOrder = 1; scene.add(m); IM[k] = m; }
  const SK = ['#e0b896', '#d2a27c', '#b98a68', '#8d5b3e', '#6d4630', '#efcdb0'], HA = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42', '#b9b3aa', '#3a2a1e'];
  const P2 = []; for (let i = 0; i < NP; i++) { const crew = i < 2, c = { crew }; const col = (k, hex) => { const q = lin(hex); if (n2[k]) { IM[k].setColorAt(2 * i, q); IM[k].setColorAt(2 * i + 1, q); } else IM[k].setColorAt(i, q); };
    const pick = L => L[Math.floor(rnd() * L.length)], sk = pick(SK), sh = crew ? '#f3f5f7' : i % 3 ? '#26344d' : '#3d4a5c', tr = crew ? '#1c2433' : '#232c3d';
    col('torso', sh); col('arm', sh); col('head', sk); col('hand', sk); col('hair', crew ? pick(HA) : i % 4 ? '#eef1f4' : '#2c6fd0'); col('thigh', tr); col('shin', tr); col('shoe', '#191b1f'); col('vest', i % 5 === 4 ? '#ff7a1a' : '#d4f02a'); c.sz = crew ? 1 : 0.92 + rnd() * 0.12; P2.push(c); }
  const B = new T.Matrix4(), L = new T.Matrix4(), M = new T.Matrix4(), qy = new T.Quaternion(), qz = new T.Quaternion(), ax = V(0, 1, 0), az = V(0, 0, 1), one = V(1, 1, 1), Z = new T.Matrix4().makeScale(0, 0, 0), sc = V(1, 1, 1), pp = V(0, 0, 0);
  const setK = (k, i, m) => IM[k].setMatrixAt(i, m);
  // p Hüfte (Welt oder mit Rahmen F), yaw um y (0 = +x), lean nach vorn, o: { th:[l,r], kn:[l,r], ar:[l,r], vest 0…1 } Winkel in rad nach vorn
  function set(i, p, yaw, lean, o, F) {
    qy.setFromAxisAngle(ax, yaw); qz.setFromAxisAngle(az, -lean); B.compose(p, qy.multiply(qz), sc.setScalar(P2[i].sz)); if (F) B.premultiply(F);
    setK('torso', i, B); setK('head', i, B); if (o.hood) setK('hair', i, Z); else setK('hair', i, B);
    if (o.vest > 0) { M.copy(B); L.makeScale(0.7 + 0.42 * o.vest, 1, 0.75 + 0.3 * o.vest); M.multiply(L); setK('vest', i, M); } else setK('vest', i, Z);
    for (let s = 0; s < 2; s++) { const z = s ? 1 : -1, j = 2 * i + s;
      qz.setFromAxisAngle(az, o.ar[s]); L.compose(pp.set(0, 0.5, z * 0.205), qz, one); M.multiplyMatrices(B, L); setK('arm', j, M); setK('hand', j, M);
      qz.setFromAxisAngle(az, o.th[s] + lean); L.compose(pp.set(0, 0, z * 0.09), qz, one); M.multiplyMatrices(B, L); setK('thigh', j, M);
      qz.setFromAxisAngle(az, -o.kn[s]); L.compose(pp.set(0, -0.42, 0), qz, one); M.multiply(L); setK('shin', j, M); setK('shoe', j, M); }
  }
  function hide(i) { for (const k in IM) if (n2[k]) { setK(k, 2 * i, Z); setK(k, 2 * i + 1, Z); } else setK(k, i, Z); }
  const POSE = { kneel: { th: [1.5, 0.1], kn: [1.55, 1.6], ar: [0.9, 1.1], vest: 0.12 }, point: { th: [0, 0], kn: [0, 0], ar: [0.1, 1.45], vest: 0.12 }, write: { th: [0, 0], kn: [0, 0], ar: [0.9, 1.0], vest: 0.12 }, vis: { th: [0.03, -0.03], kn: [0, 0], ar: [0.05, 0.08], vest: 0.12 }, pilot: { th: [1.4, 1.4], kn: [1.1, 1.1], ar: [1.0, 1.0], vest: 0 }, sit: { th: [1.45, 1.45], kn: [1.4, 1.4], ar: [0.45, 0.45], vest: 0 }, brace: { th: [1.45, 1.45], kn: [1.55, 1.55], ar: [2.3, 2.3], vest: 0 }, stand: { th: [0, 0], kn: [0, 0], ar: [0.05, 0.05], vest: 0 }, slide: { th: [1.5, 1.42], kn: [0.12, 0.2], ar: [1.25, 1.25], vest: 0 }, raft: { th: [1.5, 1.45], kn: [0.9, 1.0], ar: [0.8, 0.8], vest: 0 } };
  const wk = { th: [0, 0], kn: [0, 0], ar: [0, 0], vest: 0 };
  const walk = (ph, a) => { const s = Math.sin(ph) * a; wk.th[0] = s; wk.th[1] = -s; wk.kn[0] = Math.max(0, -Math.cos(ph)) * a * 1.5; wk.kn[1] = Math.max(0, Math.cos(ph)) * a * 1.5; wk.ar[0] = -s * 0.9; wk.ar[1] = s * 0.9; return wk; };
  const done = () => { for (const k in IM) IM[k].instanceMatrix.needsUpdate = true; };
  return { IM, set, hide, POSE, walk, done };
})();
/* ---------- Spritzwasser von der nassen Piste, Erde neben der Piste ---------- */
const SPR = (function () {
  const N = TOUCH ? 700 : 1500, g = new T.BufferGeometry(), pos = new Float32Array(N * 3), a = new Float32Array(N * 2); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('a', new T.BufferAttribute(a, 2));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: glowT }, uH: { value: 800 }, uNight: U.uNight, uCol: { value: new T.Color(0.80, 0.86, 0.90) } }, vertexShader: 'attribute vec2 a; varying float vA; uniform float uH; void main(){ vA = a.y; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = min(a.x * uH / -p.z, 220.0); }', fragmentShader: 'uniform sampler2D map; uniform float uNight; uniform vec3 uCol; varying float vA; void main(){ float t = texture2D(map, gl_PointCoord).r; gl_FragColor = vec4(uCol * mix(1.0, 0.07, uNight), t * vA); }' });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
  const L = Array.from({ length: N }, () => ({ l: 0 })); let k = 0;
  return { m, emit(p, v, s, life) { const o = L[k = (k + 1) % N]; o.p = p.clone(); o.v = v.clone(); o.s = s; o.l = o.L = life; }, clear() { for (const o of L) o.l = 0; this.step(0); },
    step(dt) { let any = 0; for (let i = 0; i < N; i++) { const o = L[i]; if (o.l > 0) { o.l -= dt; o.v.y -= 9.81 * dt; o.v.multiplyScalar(Math.max(0, 1 - 0.7 * dt)); o.p.addScaledVector(o.v, dt); const u = 1 - o.l / o.L; pos[3 * i] = o.p.x; pos[3 * i + 1] = o.p.y; pos[3 * i + 2] = o.p.z; a[2 * i] = o.s * (1 + 2.4 * u); a[2 * i + 1] = o.l > 0 ? 0.34 * (1 - u) : 0; any = 1; } else a[2 * i + 1] = 0; } g.attributes.position.needsUpdate = true; g.attributes.a.needsUpdate = true; pts.visible = !!any; } };
})();
