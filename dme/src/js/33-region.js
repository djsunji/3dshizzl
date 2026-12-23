// Region: das echte Europa rund um die Station (400 km), gewölbt nach der Erdkrümmung für Funkwellen (4/3). 1 Einheit = 10 km,
// Höhen und Krümmung achtfach, das Gelände nur knapp zweifach. Darüber der Verkehr, die Sichtlinie und der Funkschatten.
const REG = group(scene); REG.visible = false;
const RK = 0.1, RY = 0.8, RR = 41, ry = (d, km) => (km - dropKm(d)) * RY, rP = (d, a, km) => V(Math.sin(a * DEG) * d * RK, ry(d, km), -Math.cos(a * DEG) * d * RK);
const HS_FT = 400;                                           // Antenne 400 ft über dem Umland
const dataTex = id => { const t = new T.Texture(), i = new Image(); i.onload = () => { t.image = i; t.needsUpdate = true; dirty = true; }; i.src = document.getElementById(id).textContent.trim(); t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; };
const RU = { uCol: { value: dataTex('regCol') }, uH: { value: dataTex('regH') }, uSun: { value: SUN }, uDark: { value: 0 } }; themeHooks.push(d => { RU.uDark.value = d ? 1 : 0; });
{ const nr = COARSE ? 90 : 150, na = COARSE ? 200 : 320, P = [], ix = []; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const r = RR * i / nr, a = j / na * TAU; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); } for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix);
  add(new T.Mesh(g, new T.ShaderMaterial({ uniforms: RU, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: `uniform sampler2D uH; varying vec2 vUv; varying vec3 vP; void main(){ vUv = vec2(0.5 + position.x / 88.0, 0.5 - position.z / 88.0); float h = texture2D(uH, vUv).r; h = h * h * 4.8; float d = length(position.xz) * 10.0; vec3 p = position; p.y = h * 0.18 - d * d / ${(2 * RE43).toFixed(1)} * ${RY.toFixed(2)}; vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform sampler2D uCol, uH; uniform float uDark; varying vec2 vUv; varying vec3 vP; void main(){ vec3 c = texture2D(uCol, vUv).rgb; float w = texture2D(uH, vUv).g; c = pow(c, vec3(0.62)) * 1.22; c = mix(c, vec3(dot(c, vec3(0.333))), 0.12); float r = length(vP.xz); c = mix(c, c * vec3(0.30, 0.36, 0.52), uDark); gl_FragColor = vec4(c, 1.0); if (r > 40.6) gl_FragColor.rgb *= 0.55; }` })), 0, REG); }
// Rand: Sockel
{ const P = [], ix = [], n = 200, y0 = ry(RR * 10, 0); for (let j = 0; j <= n; j++) { const a = j / n * TAU; P.push(Math.cos(a) * RR, y0 + 0.02, Math.sin(a) * RR, Math.cos(a) * RR, y0 - 1.2, Math.sin(a) * RR); if (j < n) ix.push(j * 2, j * 2 + 2, j * 2 + 1, j * 2 + 1, j * 2 + 2, j * 2 + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); const m = new T.MeshBasicMaterial({ color: '#5a6473', side: T.DoubleSide, fog: false }); themeHooks.push(d => m.color.set(d ? '#1c2740' : '#5a6473')); add(new T.Mesh(g, m), 0, REG); }
// Station: Mast, weithin sichtbar
const RST = V(0, ry(0, 0) + 0.45, 0);
mesh(new T.CylinderGeometry(0.05, 0.09, 0.9, 12), mStd('#e4581f'), REG, [0, 0.35, 0]); mesh(new T.SphereGeometry(0.16, 20, 14), mStd('#ffffff', { emissive: new T.Color(COL.rep), emissiveIntensity: 0.7 }), REG, [0, 0.85, 0]);
const RRING = add(tubes(1.6), 2, REG); tubeGeo([50, 100, 150, 200].map(n => ({ p: lin(0, 360, 180).map(a => rP(n * NMK, a, 1.1)), c: '#ffffff', a: 0.42 })), RRING.geometry);
/* ---------- Verkehr ---------- */
const FM = new T.InstancedMesh(LITE, liteMat(), NAC); FM.frustumCulled = false; FM.raycast = () => {}; REG.add(FM); const RL = add(tubes(1.6), 5, REG), ROWN = group(REG); mesh(LITE, liteMat(), ROWN);
const fltPos = a => rP(a.d * NMK, a.a, a.ft * FTK);
let LOAD = load(0), ldK = '';
const FCOL = { ok: new T.Color('#2dd4bf'), no: new T.Color('#ff3b5c'), hid: new T.Color('#94a3b8') };
function drawFleet() {
  LOAD = load(S.n); FM.visible = RL.visible = S.n > 0; const px = clamp(camera.position.distanceTo(V(0, -2, 0)) * PX.k * (phone() ? 15 : 19) / TYPES.a321.len, 14, 60), k = S.n + ',' + px.toFixed(0) + S.view; if (k === ldK) return; ldK = k;
  const m = new T.Matrix4(), q = new T.Quaternion(), L = []; FLEET.forEach((a, i) => { const p = fltPos(a), o = LOAD.L[i]; q.setFromAxisAngle(V(0, 1, 0), headRot(a.trk)); m.compose(p, q, V(1, 1, 1).multiplyScalar(i < S.n ? px : 0)); FM.setMatrixAt(i, m); if (!o) return; const st = o.ok ? 'ok' : o.no ? 'no' : 'hid'; FM.setColorAt(i, FCOL[st]); if (st !== 'hid') L.push({ p: fine(RST, p, 14), c: o.ok ? COL.rep : COL.bad, a: S.n > 120 ? 0.3 : 0.45, a1: 0.75 }); });
  FM.count = NAC; FM.instanceMatrix.needsUpdate = true; if (FM.instanceColor) FM.instanceColor.needsUpdate = true; tubeGeo(L, RL.geometry);
}
/* ---------- Sichtlinie: senkrechter Schnitt nach Osten ---------- */
const LSB = 90, LSH = add(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: COL.bad, transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false, fog: false })), 4, REG), LSF = add(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: COL.rep, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false, fog: false })), 4, REG), LSL = add(tubes(3), 5, REG);
{ const n = 90, top = 45000, A = [], B = [], ia = [], ib = []; let e = 0; for (let i = 0; i <= n; i++) { const d = 215 * i / n, h = Math.min(top, d <= losNm(HS_FT, 0) ? 0 : minFt(d, HS_FT)), g = rP(d * NMK, LSB, 0), m = rP(d * NMK, LSB, h * FTK), t = rP(d * NMK, LSB, top * FTK); A.push(g.x, g.y, g.z, m.x, m.y, m.z); B.push(m.x, m.y, m.z, t.x, t.y, t.z); if (i < n) { ia.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); ib.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } }
  LSH.geometry.setAttribute('position', new T.Float32BufferAttribute(A, 3)); LSH.geometry.setIndex(ia); LSF.geometry.setAttribute('position', new T.Float32BufferAttribute(B, 3)); LSF.geometry.setIndex(ib);
  const L = [{ p: lin(losNm(HS_FT, 0), 200, 60).map(d => rP(d * NMK, LSB, minFt(d, HS_FT) * FTK)), c: '#ffffff', a: 1 }]; for (const fl of [100, 200, 300, 400]) L.push({ p: lin(0, 215, 60).map(d => rP(d * NMK, LSB, fl * 100 * FTK)), c: '#ffffff', a: 0.4, dash: 70 }); tubeGeo(L, LSL.geometry); }
const LSR = add(tubes(3.4), 6, REG), ownReg = () => rP(S.rd * NMK, LSB, S.rft * FTK), regSee = () => S.rd <= losNm(HS_FT, S.rft);
function drawRegion() {
  REG.visible = S.reg; if (!S.reg) return; drawFleet(); LSH.visible = LSF.visible = LSL.visible = LSR.visible = ROWN.visible = S.los; RRING.visible = true;
  if (S.los) { const p = ownReg(), ok = regSee(); ROWN.position.copy(p); ROWN.rotation.y = headRot(270); ROWN.scale.setScalar(clamp(camera.position.distanceTo(p) * PX.k * 62 / TYPES.a321.len, 10, 200)); tubeGeo([{ p: fine(RST, p, 40), c: ok ? COL.rep : COL.bad, dash: ok ? 0 : 30 }], LSR.geometry); }
}
