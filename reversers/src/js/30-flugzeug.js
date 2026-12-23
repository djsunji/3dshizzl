// Dejans A321neo (Drehpunkt am Boden zwischen den Hauptfahrwerken; Klappen, Spoiler, Umkehrer, Fahrwerk mit Federweg) mit Schatten,
// Lichtern, Reifenspuren, Rauch und Gischt. Aufbau aus seitenwind/src/js/30-objekte.js.
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const body = new T.Group(); craft.add(body);
let A321 = null; const SPOM3 = [], SPOC = lin('#ff8a00'), FANS = [], ACL = [], LEG = { l: [], r: [], n: [] }, ST0 = 21.97, EXT = BR.AC.EXT;
try {
  A321 = window.makeA321(T, renderer);
  A321.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|land|beaconT|beaconB)$/.test(c.userData.kind)) { ACL.push(c); c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false;
    if (c.isMesh) c.castShadow = true; });
  if (A321.G && A321.G.glow) A321.G.glow.visible = true;
  A321.ROOT.position.set(-(A321.OX - ST0), 0, 0); body.add(A321.ROOT);
  for (const f of A321.fans) FANS.push({ set: v => f.set(v), a: 0, w: 1, target: 1 });
  A321.pose({ gear: 1, conf: 5 }); body.updateMatrixWorld(true); const low = /^(Piston tube|Tyres|Rims|Carbon brakes)/;
  const take = (g, f) => g.traverse(o => { if (o.isMesh && low.test(o.userData.sub || '')) f(o); });
  for (const p of A321.ANIM.gearM) take(p.inner, o => { o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(V(0, 0, 0)).applyMatrix4(o.matrixWorld); LEG[c.z < 0 ? 'l' : 'r'].push({ o, y: o.position.y }); });
  if (A321.ANIM.gearN) take(A321.ANIM.gearN.inner || A321.ANIM.gearN.g, o => LEG.n.push({ o, y: o.position.y }));
  // Spoiler werden beim Ausfahren bernsteinfarben: weiss auf weiss sähe man sie kaum
  const m0 = new Map(); for (const p of A321.ANIM.spoil) p.inner.traverse(o => { if (!o.isMesh) return; if (!m0.has(o.material)) { const m = o.material.clone(); m0.set(o.material, m); SPOM3.push([m, m.color.clone()]); } o.material = m0.get(o.material); });
} catch (e) { console.error('A321', e); }
const DIM = A321 ? A321.DIM : { eng: { x: 15.15, y: 1.77, z: 5.75, r: 1.3 }, noseY: 3.4 };
const E0 = { x: ST0 - DIM.eng.x, y: DIM.eng.y, z: DIM.eng.z };           // Fan-Ebene im Rahmen des Flugzeugs
// p: { spo 0…1, revL, revR 0…1, cL, cR, cN eingefedert in m, pitch }. ENG[0] ist das linke Triebwerk (side > 0 in der Quelle).
let poseK = '';
function setAc(p) {
  if (!A321) return; const k = [p.spo, p.revL, p.revR, p.pitch || 0].map(v => v.toFixed(3)).join(); if (k !== poseK) { poseK = k; A321.pose({ gear: 1, conf: 5, spoiler: p.spo, roll: 0, pitch: clamp(p.pitch || 0, -1, 1), yaw: 0 }); for (const [m, c] of SPOM3) m.color.copy(c).lerp(SPOC, smooth(p.spo, 0.02, 0.35)); A321.ENG.forEach(E => E.setReverser(E.side > 0 ? p.revL : p.revR)); }
  for (const [q, c] of [['l', p.cL], ['r', p.cR], ['n', p.cN]]) { const d = -(EXT - clamp(c, 0, EXT)); for (const m of LEG[q]) m.o.position.y = m.y + d; }
}
const comp = f => EXT * Math.pow(clamp(f / (BR.AC.m * BR.G * 0.46), 0, 1), 0.6);     // Federweg aus der Last
function putAc(x, h, z, psi, th, ph) { craft.position.set(x, h, z); craft.rotation.set(ph, -psi, th); }
const _pt = V(0, 0, 0), acPt = (x, y, z) => craft.localToWorld(_pt.set(x, y, z)).clone();
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blob = new T.Mesh(new T.PlaneGeometry(44, 38), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false })); blob.rotation.x = -Math.PI / 2; blob.renderOrder = 8; scene.add(blob);
function acLights(time) {
  const d = U.uDark.value > 0.5, ph = time % 1.2, strobe = ph < 0.05 || (ph > 0.15 && ph < 0.2), b = time % 1.0;
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (k === 'nav') sc = z * (d ? 1.25 : 0.55); else if (k === 'land') sc = d ? 2.4 : 1.2; else if (k === 'strobe') sc = strobe ? (d ? 6 : 3) : 0.001;
    else if (k === 'beaconT') sc = b < 0.12 ? (d ? 3.4 : 1.6) : 0.001; else if (k === 'beaconB') sc = b > 0.5 && b < 0.62 ? (d ? 3.4 : 1.6) : 0.001;
    c.scale.setScalar(sc); }
}
function windsock(wx, wz) { if (!WSOCK.piv) return; const kt = Math.hypot(wx, wz) / KT, f = clamp(kt / 15, 0.06, 1); WSOCK.piv.rotation.order = 'YZX'; WSOCK.piv.rotation.set(0, kt > 0.5 ? -Math.atan2(wz, wx) + Math.PI : 0, (1 - f) * 1.25); }

/* ---------- Nasser oder rutschiger Belag: dunkler, spiegelnder Film über der Piste ---------- */
const WET = new T.Mesh(new T.PlaneGeometry(RW.L, RW.W), new T.MeshStandardMaterial({ color: 0x0c1219, roughness: 0.16, metalness: 0.1, transparent: true, opacity: 0.5, depthWrite: false, envMapIntensity: 1.5, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -26 }));
WET.rotation.x = -Math.PI / 2; WET.position.set(RW.L / 2, 0.02, 0); WET.renderOrder = 6; WET.visible = false; scene.add(WET);
{ // Pfützen und trockenere Stellen als unregelmässige Maske
  const t = cnvT(512, 128, (x, w, h) => { const im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = fbm(i / 21, j / 15 + 4, 4) * 0.7 + fbm(i / 6 + 50, j / 5, 3) * 0.3, v = 120 + 135 * smooth(n, 0.32, 0.62), q = (j * w + i) * 4; im.data[q] = im.data[q + 1] = im.data[q + 2] = v; im.data[q + 3] = 255; } x.putImageData(im, 0, 0); }, false); t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.repeat.set(RW.L / 180, 1); WET.material.alphaMap = t; }

/* ---------- Reifenspuren, Rauch, Gischt ---------- */
const softSpr = new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.35, 'rgba(255,255,255,0.38)'); g.addColorStop(0.7, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })());
const MARK = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uX: { value: 0 } }, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -60,
  vertexShader: 'attribute float aK; varying float vK, vX; void main(){ vK = aK; vX = position.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uX; varying float vK, vX; void main(){ if (vX > uX) discard; gl_FragColor = vec4(0.02, 0.02, 0.025, vK); }' })); MARK.frustumCulled = false; MARK.renderOrder = 7; scene.add(MARK);
function buildMarks(R) {
  const P = [], K = [], I = []; let n = 0; const td = R.ev.find(e => e.k === 'td'), gr = R.ev.find(e => e.k === 'gr');
  if (td) for (const sd of [-1, 1]) for (const w of [-0.46, 0.46]) { const x0 = sd > 0 && gr ? gr.x : td.x, z = sd * BR.AC.zm + w; for (let i = 0; i <= 12; i++) { const x = x0 + i * 4.5, a = 0.85 * (1 - i / 12) * (i ? 1 : 0.4); P.push(x, 0.05, z - 0.2, x, 0.05, z + 0.2); K.push(a, a); if (i) I.push(n - 2, n - 1, n, n, n - 1, n + 1); n += 2; } }
  MARK.geometry.dispose(); const g = MARK.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 1)); g.setIndex(I);
}
const spr = o => { const s = new T.Sprite(new T.SpriteMaterial({ map: softSpr, color: 0xe9eef3, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); s.visible = false; s.renderOrder = o; scene.add(s); return s; };
const SMK = [...Array(28)].map(() => spr(26)), SPR = [...Array(phone() ? 54 : 96)].map(() => spr(25)), SPRR = (() => { const r = mulberry(5); return SPR.map(() => [r(), r(), r(), r()]); })();
function effects(R, o, t, surf) {
  let k = 0; const D = []; if (R) { const a = R.ev.find(e => e.k === 'td'), b = R.ev.find(e => e.k === 'gr'); if (a) D.push([a, -1]); if (a) D.push([b || a, 1]); }
  for (const [d, sd] of D) { const a = t - d.t; if (a < 0 || a > 2.6 || surf !== 'dry') continue; for (let i = 0; i < 9 && k < SMK.length; i++) { const s = SMK[k++], u = i / 9, q = a - u * 0.18; if (q < 0) { s.visible = false; continue; } s.visible = true; s.position.set(d.x + d.kt * KT * (u * 0.18 + 0.12 * (1 - Math.exp(-q * 3))) - 1.5 * q, 0.5 + q * 1.1, sd * BR.AC.zm); s.scale.setScalar(1.8 + q * 4.6); s.material.opacity = 0.5 * Math.max(0, 1 - q / 2.4); } }
  for (; k < SMK.length; k++) SMK[k].visible = false;
  // Gischt hinter den Rädern, bei offenem Umkehrer auch neben den Triebwerken nach vorn
  const on = o && !o.air && surf !== 'dry' && o.gs > 12, d = U.uDark.value > 0.5 ? 0.35 : 1;
  SPR.forEach((s, i) => { s.visible = !!on; if (!on) return; const r = SPRR[i], v = clamp(o.gs / 65, 0, 1), q = (t * (1.5 + r[1]) + r[0]) % 1, sd = i % 2 ? 1 : -1, nz = i % 6 === 0, rv = !nz && i % 3 === 0, op = sd < 0 ? o.nl * o.rl : o.nr * o.rr;
    if (rv) { const f = smooth(op, 0.3, 1); s.position.set(o.x + E0.x - 1 + (f * 7 - 6 * v) * q, 0.4 + q * 2.4 * (0.3 + r[2]), sd * (E0.z + (r[3] - 0.5) * 3.2)); s.scale.setScalar(0.8 + q * 3.4); s.material.opacity = 0.36 * f * d * Math.sin(Math.PI * q); }
    else { const bx = nz ? 16.9 : -0.6; s.position.set(o.x + bx - q * 15 * v, 0.25 + q * 2.6 * v * (0.35 + r[2]), (nz ? 0 : sd * BR.AC.zm) + (r[3] - 0.5) * (1.1 + q * 4)); s.scale.setScalar(0.7 + q * 3.6 * v); s.material.opacity = 0.34 * v * d * (1 - q); } });
}
