// G-Kräfte: Zentrifuge (Arm 8 m, Kabine schwenkt aus, bis die Last durch den Körper von Kopf zu Fuss geht) und eine
// Cessna 172 in der Steilkurve mit 60° Querlage (2 g). Himmel mit Schleierwolken aus Rauschen (keine Kugeln).
const GG = group(scene); GG.visible = false;
const HALL = group(GG), AIRG = group(GG);
const ARM_R = 8, HUB_Y = 2.3;

/* ---------- Halle ---------- */
(function () {
  const fl = canvasTex(1024, 1024), g = fl.g; g.fillStyle = '#7d8794'; g.fillRect(0, 0, 1024, 1024); const rnd = rng(8);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '20,30,45'},${0.02 + rnd() * 0.05})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
  g.lineWidth = 7; g.strokeStyle = '#e2b13a'; for (const r of [470, 290]) { g.beginPath(); g.arc(512, 512, r, 0, TAU); g.stroke(); } g.lineWidth = 2; g.strokeStyle = 'rgba(20,30,45,.35)'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.moveTo(512 + Math.cos(a) * 90, 512 + Math.sin(a) * 90); g.lineTo(512 + Math.cos(a) * 512, 512 + Math.sin(a) * 512); g.stroke(); }
  mesh(new T.CircleGeometry(11.6, 96), new T.MeshStandardMaterial({ map: fl.t, roughness: 0.55, metalness: 0.1 }), HALL, null, [-Math.PI / 2, 0, 0]);
  const wl = canvasTex(2048, 256), w = wl.g; w.fillStyle = '#c3ccd6'; w.fillRect(0, 0, 2048, 256); for (let i = 0; i < 32; i++) { const x = i * 64; w.fillStyle = i % 2 ? '#b6c0cc' : '#c9d2dc'; w.fillRect(x, 0, 64, 256); w.fillStyle = 'rgba(30,45,65,.4)'; w.fillRect(x, 0, 2, 256); if (i % 4 === 1) { w.fillStyle = '#f6fbff'; w.fillRect(x + 25, 26, 14, 150); } } w.fillStyle = '#1f5fae'; w.fillRect(0, 196, 2048, 12); w.fillStyle = '#59657a'; w.fillRect(0, 238, 2048, 18);
  mesh(new T.CylinderGeometry(11.6, 11.6, 6, 96, 1, true), new T.MeshStandardMaterial({ map: wl.t, side: T.BackSide, roughness: 0.7, emissive: lin('#ffffff'), emissiveMap: wl.t, emissiveIntensity: 0.28 }), HALL, [0, 3, 0]);
  // Fenster der Leitstelle
  const cw = new T.CylinderGeometry(11.5, 11.5, 1.3, 24, 1, true, 2.5, 0.55); mesh(cw, new T.MeshPhysicalMaterial({ color: lin('#17304a'), roughness: 0.05, metalness: 0.2, side: T.BackSide, clearcoat: 1, emissive: lin('#2f6ea8'), emissiveIntensity: 0.35 }), HALL, [0, 4, 0]);
  const cy = mStd('#48556a', { roughness: 0.4, metalness: 0.5 }); mesh(new T.CylinderGeometry(1.15, 1.5, 1.6, 48), cy, HALL, [0, 0.8, 0]); mesh(new T.CylinderGeometry(1.52, 1.62, 0.12, 48), M.steel, HALL, [0, 0.06, 0]);
})();
// Bei schneller Drehung verwischt die Wand (sonst flackern die Lichtbänder in den nahen Ansichten)
const BLUR = new T.MeshBasicMaterial({ color: lin('#aab4c0'), side: T.BackSide, transparent: true, opacity: 0, depthWrite: false }), BLURM = mesh(new T.CylinderGeometry(11.3, 11.3, 6, 64, 1, true), BLUR, HALL, [0, 3, 0]);
const ARM = group(HALL, [0, HUB_Y, 0]), CABIN = group(ARM, [0, 0, ARM_R]), CSEAT = group(CABIN);
(function () {
  const bl = mStd('#2f6fc4', { roughness: 0.35, metalness: 0.35 }), dk = mStd('#2c3543', { roughness: 0.4, metalness: 0.6 });
  mesh(new T.CylinderGeometry(0.95, 1.1, 0.75, 48), dk, ARM, [0, -0.2, 0]); mesh(new T.CylinderGeometry(0.6, 0.6, 0.5, 40), bl, ARM, [0, 0.35, 0]);
  // Fachwerkarm: vier Gurte und Streben
  const bar = (a, b, r, m) => { const d = b.clone().sub(a), o = mesh(new T.CylinderGeometry(r, r, d.length(), 10), m, ARM); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  const c = (z, sx, sy) => { const k = lerp(0.62, 0.34, clamp(z / 6.6, 0, 1)); return V(sx * k * 0.8, sy * k * 0.75, z); };
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) bar(c(-3.2, sx, sy), c(6.7, sx, sy), 0.055, bl);
  for (let z = 0.7; z < 6.4; z += 0.95) for (const s of [-1, 1]) { bar(c(z, s, -1), c(z + 0.95, s, 1), 0.026, M.steel); bar(c(z, -1, s), c(z + 0.95, 1, s), 0.026, M.steel); bar(c(z, s, -1), c(z, s, 1), 0.026, M.steel); }
  mesh(new T.BoxGeometry(1.7, 1.1, 1.1), dk, ARM, [0, 0, -3.6]);
  for (const s of [-1, 1]) { mesh(new T.BoxGeometry(0.12, 0.34, 1.9), bl, ARM, [s * 1.36, 0, 7.35]); mesh(new T.CylinderGeometry(0.16, 0.16, 0.24, 28), M.steel, ARM, [s * 1.34, 0, 8], [0, 0, Math.PI / 2]); }
  mesh(new T.BoxGeometry(2.84, 0.34, 0.2), bl, ARM, [0, 0, 6.6]);
  // Kabine: Wanne unten, Bügel, Bildschirm vor dem Piloten; oben und seitlich offen
  const tub = new T.CylinderGeometry(1.04, 1.04, 2.3, 48, 1, true, Math.PI * 0.62, Math.PI * 0.76); mesh(tub, new T.MeshPhysicalMaterial({ color: lin('#e8edf3'), roughness: 0.3, clearcoat: 0.6, side: T.DoubleSide }), CABIN, null, [0, 0, Math.PI / 2]).rotation.set(0, 0, Math.PI / 2);
  for (const x of [-1.15, 1.15]) mesh(new T.TorusGeometry(1.04, 0.045, 12, 72), bl, CABIN, [x, 0, 0], [0, Math.PI / 2, 0]);
})();
CSEAT.position.y = -0.8;
// Bildschirm vor dem Piloten (Horizont, Anzeigen), auch in der Augensicht zu sehen
const SCR = canvasTex(768, 480), SCREEN = mesh(new T.PlaneGeometry(0.98, 0.61), new T.MeshBasicMaterial({ map: SCR.t, toneMapped: false }), CSEAT, [1.12, 1.24, 0], [0, -Math.PI / 2, 0]);
const SCRB = mesh(new T.BoxGeometry(0.05, 0.68, 1.06), mStd('#1c232e', { roughness: 0.5 }), CSEAT, [1.155, 1.24, 0]);
// Lastpfeil am Piloten: Richtung und Grösse der gefühlten Kraft
const GARR = arrow('#e8590c', 0.013); GG.add(GARR);

/* ---------- Draussen: Boden, Himmel, Cessna 172 ---------- */
const FIELD = (function () {
  const N = 2048, { c, g, t } = canvasTex(N, N), rnd = rng(7), F = ['#7fa45a', '#94b464', '#a9be6b', '#c9c27a', '#b9a46a', '#6f9a4e', '#86ad5c', '#d2c886', '#9cb26a', '#7a9a52'];
  g.fillStyle = '#7d9f58'; g.fillRect(0, 0, N, N);
  function split(x, y, w, h, d) { if (d > 5 || (w < 110 && h < 110) || (d > 2 && rnd() < 0.18)) { g.fillStyle = F[Math.floor(rnd() * F.length)]; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); if (rnd() < 0.5) { g.strokeStyle = 'rgba(60,70,30,.10)'; g.lineWidth = 1; for (let k = 4; k < (w > h ? h : w); k += 6) { g.beginPath(); if (w > h) { g.moveTo(x + 2, y + k); g.lineTo(x + w - 2, y + k); } else { g.moveTo(x + k, y + 2); g.lineTo(x + k, y + h - 2); } g.stroke(); } } return; } if (w > h) { const k = w * (0.35 + rnd() * 0.3); split(x, y, k, h, d + 1); split(x + k, y, w - k, h, d + 1); } else { const k = h * (0.35 + rnd() * 0.3); split(x, y, w, k, d + 1); split(x, y + k, w, h - k, d + 1); } }
  for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) { g.save(); g.translate(bx * N / 4 + N / 8, by * N / 4 + N / 8); g.rotate((rnd() - 0.5) * 0.25); split(-N / 8 - 20, -N / 8 - 20, N / 4 + 40, N / 4 + 40, 0); g.restore(); }
  for (let k = 0; k < 26; k++) { const cx = rnd() * N, cy = rnd() * N, r = 40 + rnd() * 120; for (let j = 0; j < 90; j++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r; g.fillStyle = rnd() < 0.5 ? '#3f6634' : '#4a7239'; g.beginPath(); g.arc((cx + Math.cos(a) * d + N) % N, (cy + Math.sin(a) * d * 0.7 + N) % N, 6 + rnd() * 12, 0, TAU); g.fill(); } }
  g.fillStyle = '#5f8fae'; g.beginPath(); g.ellipse(N * 0.68, N * 0.3, 150, 64, 0.5, 0, TAU); g.fill();
  g.strokeStyle = '#d8d4c8'; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); let x = rnd() * N, y = 0; g.moveTo(x, y); while (y < N) { x += (rnd() - 0.5) * 90; y += 60; g.lineTo(x, y); } g.stroke(); }
  for (let k = 0; k < 9; k++) { const cx = rnd() * N, cy = rnd() * N; for (let j = 0; j < 34; j++) { g.fillStyle = rnd() < 0.55 ? '#b0563e' : '#d9d2c4'; g.fillRect(cx + (rnd() - 0.5) * 70, cy + (rnd() - 0.5) * 60, 4 + rnd() * 5, 4 + rnd() * 5); } }
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(20, 20); t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const mat = new T.MeshLambertMaterial({ map: t }), m = mesh(new T.PlaneGeometry(60000, 60000), mat, AIRG, null, [-Math.PI / 2, 0, 0]); return { m, mat, t };
})();
const SKYM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uD: { value: 0 } }, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uD; varying vec3 vD; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * n(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0); vec3 c = mix(vec3(0.80, 0.88, 0.95), vec3(0.20, 0.45, 0.78), pow(y, 0.52)); vec3 sun = normalize(vec3(0.45, 0.6, 0.5)); float s = max(dot(d, sun), 0.0); c += vec3(1.0, 0.9, 0.7) * (0.18 * pow(s, 8.0) + 0.9 * pow(s, 900.0));
if (d.y > 0.02) { vec2 q = d.xz / (d.y + 0.12); float w = fb(q * vec2(1.1, 3.2) + fb(q * 1.6) * 1.4); c = mix(c, vec3(1.0), smoothstep(0.48, 0.8, w) * 0.6 * smoothstep(0.03, 0.25, d.y)); } gl_FragColor = vec4(mix(c, c * vec3(0.36, 0.42, 0.55), uD), 1.0); }` });
const SKYD = mesh(new T.SphereGeometry(26000, 48, 24), SKYM, AIRG); SKYD.renderOrder = -10;
const FOGG = new T.Fog(0xccdff0, 2500, 24000);
const ATT = group(AIRG); let C172 = null, PROP = null;
function buildC172() {
  if (C172) return;
  try { const C1 = makeC172(T), r = C1.root; r.traverse(o => { if (o.isMesh) o.castShadow = false; if (o.userData && o.userData.part) o.userData = {}; }); const st = r.getObjectByName('seats'); if (st) st.visible = true; r.position.set(1.0, -0.45, 0); C172 = group(ATT); C172.add(r); const p = r.getObjectByName('propeller'); PROP = p ? p.children[0] : null; if (C1.setSurfaces) C172.userData.set = c => { try { C1.setSurfaces(Object.assign({ flap: 0, roll: 0, pitch: 0, yaw: 0, trim: 0, doors: 0 }, c)); } catch (e) { /* Ruder bleiben neutral */ } }; }
  catch (e) { console.error('C172', e); C172 = group(ATT); }
}
const LIFTA = arrow('#1d6fe0', 0.07), WTA = arrow('#334155', 0.07); AIRG.add(LIFTA); AIRG.add(WTA);
const TV = 51.4;                                                                    // 100 kt
const bankOf = G => Math.acos(1 / Math.max(1, G));

/* ---------- Stellen ---------- */
let psi = 0;                                                                       // Drehwinkel der Zentrifuge
const PSI = {};                                                                    // je Lauf vorab gerechnet, damit der Regler springen kann
function path(k, run) {
  if (PSI.k === k) return PSI; PSI.k = k; PSI.a = []; PSI.x = []; PSI.z = []; let a = 0, x = 0, z = 0;
  for (const p of run.run) { PSI.a.push(a); PSI.x.push(x); PSI.z.push(z); if (S.g === 'turn') { const b = bankOf(p.G); a += 9.81 * Math.tan(b) / TV * run.dt; x += Math.cos(a) * TV * run.dt; z += Math.sin(a) * TV * run.dt; } else a += p.rpm / 60 * TAU * run.dt; }
  return PSI;
}
let gAtt = { alpha: 0, bank: 0, yaw: 0 };
function placeG(run, key, p) {
  const turn = S.g === 'turn', K = path(key, run), i = clamp(S.t / run.dt, 0, K.a.length - 1), a0 = Math.floor(i), b0 = Math.min(K.a.length - 1, a0 + 1), u = i - a0, ang = lerp(K.a[a0], K.a[b0], u);
  HALL.visible = !turn; AIRG.visible = turn; GG.matrixAutoUpdate = true; GG.position.set(0, 0, 0); GG.quaternion.identity(); scene.fog = turn ? FOGG : null;
  PILOT.rotation.set(0, 0, 0); PILOT.position.set(0, 0, 0);
  if (turn) {
    buildC172(); const bank = bankOf(p.G), eyes = S.view === 'eyes', pil = S.view === 'pilot';
    AIRG.rotation.y = 0; ATT.rotation.set(bank, 0, 0, 'YZX'); FIELD.m.rotation.z = SKYD.rotation.y = ang; const x = lerp(K.x[a0], K.x[b0], u), z = lerp(K.z[a0], K.z[b0], u);
    FIELD.m.position.y = -1200; FIELD.t.offset.set((x / 3000) % 1, (-z / 3000) % 1);
    C172.visible = !pil; if (PILOT.parent !== ATT) ATT.add(PILOT); PILOT.visible = pil; PILOT.scale.setScalar(1); PILOT.position.set(-0.05, -0.8, 0);
    if (PROP) PROP.rotation.x = S.t * 40; if (C172.userData.set) C172.userData.set({ pitch: clamp((p.G - 1) / 2.5, 0, 1) });
    const up = V(0, 1, 0).applyEuler(ATT.rotation), L = 1.7;
    LIFTA.set(up.clone().multiplyScalar(0.9), up, L * p.G); WTA.set(V(0, -0.4, 0), V(0, -1, 0), L); LIFTA.visible = WTA.visible = !pil && !eyes;
    GARR.set(V(0, -0.1, 0).applyEuler(ATT.rotation).add(V(0.5, 0.4, 0.3).applyEuler(ATT.rotation)), up.clone().negate(), 0.32 * p.G); GARR.visible = pil;
    gAtt = { bank, yaw: ang };
  } else {
    ARM.rotation.y = ang; const G = p.G, al = Math.abs(G) <= 1 ? Math.acos(clamp(G, -1, 1)) : G > 0 ? -Math.acos(1 / G) : Math.PI - Math.acos(1 / -G);
    CABIN.rotation.x = al; if (PILOT.parent !== CSEAT) CSEAT.add(PILOT); PILOT.visible = S.view !== 'eyes'; PILOT.scale.setScalar(1);
    CSEAT.rotation.z = 0; CSEAT.position.set(-0.12, -0.8, 0);
    if (S.rec) { CSEAT.rotation.z = 70 * DEG; CSEAT.position.set(0.72, -0.62, 0); }
    // Liegend rückt der Bildschirm näher, sonst steckt er in der Decke
    SCREEN.position.x = S.rec ? 0.87 : 1.12; SCREEN.scale.setScalar(S.rec ? 0.76 : 1); SCRB.position.x = SCREEN.position.x + 0.035; SCRB.scale.copy(SCREEN.scale);
    drawScreen(p); const near = S.view !== 'all';
    // Kopfüber schwenkt der Arm vor die Kamera: in den nahen Ansichten weglassen
    for (const o of ARM.children) if (o !== CABIN) o.visible = !(near && S.g === 'neg'); BLUR.opacity = near ? 0.94 * smooth(p.rpm, 3, 14) : 0; BLURM.visible = BLUR.opacity > 0.01;
    // Nahe Ansichten: die Kabine steht still und aufrecht im Bild, die Halle dreht sich um sie
    if (near) { GG.updateMatrixWorld(true); const iv = CABIN.matrixWorld.clone().invert(); iv.decompose(GG.position, GG.quaternion, V()); }
    GG.updateMatrixWorld(true); const o = CABIN.localToWorld(V(0.1, 0.1, 0.55)), d = V(0, -Math.sign(G || 1), 0).transformDirection(CABIN.matrixWorld), gi = GG.matrixWorld.clone().invert(); o.applyMatrix4(gi); d.transformDirection(gi);
    // gefühlte Last: durch den Körper zu den Füssen (+) oder zum Kopf (−)
    GARR.set(o, d, 0.15 * Math.max(0.8, Math.abs(G))); GARR.visible = S.view !== 'eyes';
    gAtt = { alpha: al, yaw: ang };
  }
}
let scrK = '';
function drawScreen(p) {
  const k = p.G.toFixed(1) + '|' + Math.round(p.hr); if (scrK === k) return; scrK = k;
  const g = SCR.g, W = 768, H = 480; const sky = g.createLinearGradient(0, 0, 0, 260); sky.addColorStop(0, '#2d6fc0'); sky.addColorStop(1, '#bfdcf4'); g.fillStyle = sky; g.fillRect(0, 0, W, 270); const gr = g.createLinearGradient(0, 260, 0, H); gr.addColorStop(0, '#93ad78'); gr.addColorStop(1, '#4d7040'); g.fillStyle = gr; g.fillRect(0, 262, W, H - 262);
  g.fillStyle = '#6f8894'; g.beginPath(); g.moveTo(0, 262); for (let x = 0; x <= W; x += 24) g.lineTo(x, 262 - 16 - 14 * Math.sin(x * 0.021) - 9 * Math.sin(x * 0.057)); g.lineTo(W, 262); g.fill();
  g.strokeStyle = '#38f28c'; g.fillStyle = '#38f28c'; g.lineWidth = 4; g.beginPath(); g.moveTo(290, 240); g.lineTo(350, 240); g.lineTo(384, 262); g.lineTo(418, 240); g.lineTo(478, 240); g.stroke();
  g.font = `800 64px ${FONT}`; g.textAlign = 'center'; g.fillText((p.G < 0 ? '−' : '') + Math.abs(p.G).toFixed(1) + ' G', 384, 120); g.font = `700 32px ${FONT}`; g.textAlign = 'left'; g.fillText('HR ' + Math.round(p.hr), 34, 440);
  g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(384, 400, 15, 0, TAU); g.fill(); for (const x of [70, 698]) { g.fillStyle = '#38f28c'; g.beginPath(); g.arc(x, 330, 17, 0, TAU); g.fill(); }
  SCR.t.needsUpdate = true;
}
themeHooks.push(d => { SKYM.uniforms.uD.value = d ? 1 : 0; FIELD.mat.color.set(d ? '#56617a' : '#ffffff'); FOGG.color.set(d ? '#3c475a' : '#c6d9ea').convertSRGBToLinear(); });
