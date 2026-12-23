// Reiter Atlantic: Karte des Nordatlantiks mit dem Flug Air Transat 236. Über dem Flugweg steht ein Vorhang, seine Höhe ist der Treibstoff
// an Bord; rot darüber fehlt, was nach Plan noch da sein müsste. 1 Einheit = 1 Breitengrad. Küsten: window.LANDA (beim Bauen aus navigationsglobus).
const atS = new T.Scene(); { atS.add(new T.HemisphereLight(0xffffff, 0xb8c4d4, 0.95)); const l = new T.DirectionalLight(0xffffff, 0.35); l.position.set(-8, 14, 9); atS.add(l); }
const LA0 = 41.6, LO0 = -24.6, KX = Math.cos(LA0 * DEG), MAPW = 28.6, MAPH = 16.2, FH = 0.18, mp = (la, lo, h) => V((lo - LO0) * KX, h || 0, LA0 - la);
{
  const W = 2048, H = Math.round(W * MAPH / MAPW), C = canvasTex(W, H), g = C.g, px = lo => ((lo - LO0) * KX + MAPW / 2) / MAPW * W, py = la => (LA0 - la + MAPH / 2) / MAPH * H; g.fillStyle = '#2c6690'; g.fillRect(0, 0, W, H);
  const path = () => { g.beginPath(); LANDA.forEach(r => { r.forEach((p, i) => i ? g.lineTo(px(p[0]), py(p[1])) : g.moveTo(px(p[0]), py(p[1]))); g.closePath(); }); };
  g.lineJoin = 'round'; [[60, '#33719b'], [30, '#3f82a9'], [12, '#5a9dbd']].forEach(([w, c]) => { path(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }); path(); g.fillStyle = '#d9cfae'; g.fill(); g.strokeStyle = '#8d8260'; g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.5; g.beginPath(); for (let lo = -40; lo <= -5; lo += 5) { g.moveTo(px(lo), 0); g.lineTo(px(lo), H); } for (let la = 35; la <= 49; la += 5) { g.moveTo(0, py(la)); g.lineTo(W, py(la)); } g.stroke();
  const m = mesh(new T.PlaneGeometry(MAPW, MAPH).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: C.t }), atS); mesh(new T.BoxGeometry(MAPW + 0.3, 0.5, MAPH + 0.3), mStd('#c4cfdc', { roughness: 0.9 }), atS, [0, -0.27, 0]); m.renderOrder = 0;
}
const AP = FL.AT, STEP = [...Array(Math.round(AP.end - AP.t0) + 1)].map((_, i) => FL.at(AP.t0 + i)), LIS = [38.77, -9.13];
// Vorhang: zwei Flächen, eine bis zum Treibstoff an Bord, eine von dort bis zum Plan. Der Zeitpunkt schneidet sie im Shader ab.
function curtain(col, lo, hi, op) {
  const n = STEP.length, pos = [], t = [], h = [], ix = []; STEP.forEach((s, i) => { const a = mp(s.la, s.lo); for (const q of [lo(s), hi(s)]) { pos.push(a.x, 0.02 + q * FH, a.z); t.push(s.t); h.push(q); } if (i) ix.push(2 * i - 2, 2 * i, 2 * i - 1, 2 * i - 1, 2 * i, 2 * i + 1); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(t, 1)); g.setAttribute('aH', new T.Float32BufferAttribute(h, 1)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: new T.Color(col) }, uO: { value: op } }, vertexShader: 'attribute float aT, aH; varying float vT, vH; void main(){ vT = aT; vH = aH; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uT, uO; uniform vec3 uC; varying float vT, vH; void main(){ if (vT > uT) discard; float l = 1.0 - smoothstep(0.0, 0.10, abs(fract(vH / 5.0 + 0.5) - 0.5) * 5.0); gl_FragColor = vec4(mix(uC, vec3(1.0), l * 0.45), uO); }' })); m.frustumCulled = false; atS.add(m); return m;
}
const cuA = curtain('#ffa21a', () => 0, s => s.fob, 0.82), cuB = curtain('#ef3348', s => s.fob, s => s.plan, 0.5); cuB.renderOrder = 2; cuA.renderOrder = 3;
const atLn = tubes(3), atPl = tubes(2.4), atRt = tubes(3.4); [atPl, atRt, atLn].forEach((m, i) => { m.renderOrder = 4 + i; atS.add(m); });
tubeGeo([{ p: seg(mp(45.0, -40.1, 0.03), mp(44.5, -33.92, 0.03), 20).concat(seg(mp(44.5, -33.92, 0.03), mp(42.73, -23.08, 0.03), 30)).concat(seg(mp(42.73, -23.08, 0.03), mp(LIS[0], LIS[1], 0.03), 40)), c: '#ffffff', a: 0.75, dash: 46 }], atPl.geometry);
const PIN = group(atS); { mesh(new T.ConeGeometry(0.3, 0.75, 24).rotateX(Math.PI), new T.MeshBasicMaterial({ color: '#0b2350' }), PIN, [0, 0.42, 0]); mesh(new T.SphereGeometry(0.34, 24, 16), new T.MeshBasicMaterial({ color: '#0b2350' }), PIN, [0, 0.95, 0]); mesh(new T.SphereGeometry(0.15, 18, 12), new T.MeshBasicMaterial({ color: '#ffffff' }), PIN, [0, 0.95, 0.24]); }
const LAJ = mp(38.76, -27.09, 0.03), ringL = tubes(3); ringL.renderOrder = 6; atS.add(ringL);
let A = FL.at(AP.t0), atK = '';
function placeAt() {
  A = FL.at(S.tA); cuA.material.uniforms.uT.value = cuB.material.uniforms.uT.value = S.tA; const a = mp(A.la, A.lo, 0.03), top = 0.02 + A.fob * FH; PIN.position.copy(a).y = top; PIN.rotation.y = Math.atan2(camera.position.x - a.x, camera.position.z - a.z); PIN.scale.setScalar(clamp(camera.position.distanceTo(a) / 22, 0.45, 1.25));
  const k = S.tA.toFixed(1); if (k === atK) return; atK = k; const tr = STEP.filter(s => s.t <= S.tA); tubeGeo([{ p: tr.map(s => mp(s.la, s.lo, 0.05)).concat([mp(A.la, A.lo, 0.05)]), c: '#0b2350' }], atRt.geometry); tubeGeo([{ p: tr.map(s => mp(s.la, s.lo, 0.02 + s.fob * FH)).concat([mp(A.la, A.lo, top)]), c: '#c25a00' }], atLn.geometry);
  // Gleitstrecke: Kreis um das Flugzeug, sobald beide Triebwerke stehen (rund 17:1)
  const R = S.tA >= 133 && S.tA < 165 ? A.alt / 6076 * 17 / 60 : 0; ringL.visible = R > 0.05; if (ringL.visible) tubeGeo([{ p: [...Array(64)].map((_, i) => a.clone().add(V(Math.cos(i / 64 * TAU) * R, 0.04, Math.sin(i / 64 * TAU) * R))), c: '#42e283', closed: true }], ringL.geometry);
}
