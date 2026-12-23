// Dinge: A321neo mit Abdeckungen, Sandkörner am Boden, Weltkugel mit Staubgebieten, Pfeile und Bahnen.
let AC = null; const ACG = group(scene), COV = group(ACG), CHK = group(ACG);
function needAC() {
  if (AC) return; try { const A = window.makeA321(T, renderer, {}), R = A.ROOT || A.root; ACG.add(R); AC = A; R.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.frustumCulled = true; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && m.isMeshStandardMaterial) m.envMapIntensity = 0.9; } }); } catch (e) { console.error(e); fail('The aircraft could not be built. Please reload the page.'); return; }
  // Rote Abdeckungen: Einläufe, Düsen, Staurohre mit Fahnen; Bremsklötze
  const red = mStd('#c4202c', { roughness: 0.85, side: T.DoubleSide }), wht = mStd('#f4f1ea', { roughness: 0.8 }), yel = mStd('#e3a21a', { roughness: 0.8 }), D = AC.DIM.eng, x0 = AC.OX - 14.3;
  for (const sd of [1, -1]) {
    const g = group(COV, [x0 + 0.05, D.y, sd * D.z]); const q = new T.SphereGeometry(1, 40, 12, 0, TAU, 0, Math.PI / 2); q.rotateZ(-Math.PI / 2); q.scale(0.16, 1.235, 1.235); mesh(q, red, g); mesh(new T.CylinderGeometry(1.25, 1.27, 0.28, 40, 1, true), red, g, [-0.12, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.02, 0.16, 1.7), wht, g, [0.165, 0, 0]); mesh(new T.BoxGeometry(0.02, 1.7, 0.16), wht, g, [0.165, 0, 0]);
    mesh(new T.PlaneGeometry(0.10, 0.9), red, g, [0.10, -1.55, 0.2], [0, Math.PI / 2, 0]);
  }
  for (const s of [1, -1]) { const p = AC.probes.pitot, m = group(COV, [p.x, p.y, Math.abs(p.z) * s]); mesh(new T.CylinderGeometry(0.030, 0.030, 0.26, 12), red, m, [0.09, -0.02, 0.085 * s], [0, 0, Math.PI / 2]); mesh(new T.PlaneGeometry(0.07, 0.62), red, m, [0.02, -0.34, 0.10 * s], [0, 0, 0.12]); }
  for (const s of [1, -1]) for (const dx of [0.78, -0.78]) mesh(new T.BoxGeometry(0.22, 0.24, 1.5), yel, CHK, [AC.OX - AC.DIM.mlg.x + dx, 0.12, s * AC.DIM.mlg.z]); for (const dx of [0.52, -0.52]) mesh(new T.BoxGeometry(0.18, 0.2, 0.8), yel, CHK, [AC.OX - AC.DIM.nlg.x + dx, 0.10, 0]);
  COV.traverse(o => { if (o.isMesh) o.castShadow = true; });
}

/* ---------- Boden aus der Nähe: Körner rollen, springen und schweben ---------- */
const GR = group(scene); GR.visible = false; const GW = 24, GD = 9;                                   // halbe Breite und Tiefe des Ausschnitts
const grainM = new T.MeshStandardMaterial({ roughness: 0.55, metalness: 0, envMapIntensity: 0.6 });
const lump = (k, d) => { const g = new T.IcosahedronGeometry(1, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 1 + 0.20 * Math.sin(a * 3.1 + b * 2.3 + k) + 0.14 * Math.sin(c * 4.7 - b * 3.9 + k * 2) + 0.08 * Math.sin(a * 9 + c * 8 + k); p.setXYZ(i, a * n * 1.15, b * n * 0.85, c * n); } g.computeVertexNormals(); return g; };
const rip = (x, z) => 0.34 * Math.sin((x + 0.9 * Math.sin(z * 0.31) + 0.4 * Math.sin(z * 0.83 + 1)) * 0.92) + 0.08 * Math.sin(x * 2.3 + z * 0.7);
const GRN = [], CRP = []; let GDUST, GFINE;
{
  const g = new T.PlaneGeometry(GW * 2 + 40, GD * 2 + 30, 260, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, rip(p.getX(i), p.getZ(i)) - 0.05); g.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ color: lin('#c79a62'), roughness: 0.95, envMapIntensity: 0.5 }); GR.userData.soil = m; m.onBeforeCompile = s => { s.uniforms.uWetG = GR.userData.wet = { value: 0 }; s.uniforms.uCru = GR.userData.cru = { value: 0 }; s.vertexShader = 'varying vec3 vGP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGP = position;'); s.fragmentShader = 'varying vec3 vGP; uniform float uWetG; uniform float uCru;\n' + NOISE_GLSL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat gk = vn(vGP.xz * 5.0) * 0.5 + vn(vGP.xz * 13.0) * 0.5; diffuseColor.rgb *= 0.55 + 0.75 * gk; vec2 cq = vGP.xz * 0.42; float cd = 9.0, ce = 9.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 o = floor(cq) + vec2(float(i), float(j)); float d = length(o + vec2(h21(o), h21(o + 7.7)) - cq); if (d < cd) { ce = cd; cd = d; } else if (d < ce) ce = d; } diffuseColor.rgb *= mix(1.0, mix(0.30, 1.05, smoothstep(0.02, 0.10, ce - cd)), uCru); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.38, 0.35), uWetG);'); };
  const f = mesh(g, m, GR); f.receiveShadow = true;
  const pal = ['#e2c08d', '#d3a566', '#c18a4b', '#efe0c0', '#a8703a', '#dcb27a'].map(lin), nB = TOUCH ? 1500 : 3400, nS = TOUCH ? 420 : 900, nC = 80, M = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion();
  const bed = new T.InstancedMesh(lump(1, 1), grainM, nB); for (let i = 0; i < nB; i++) { const x = (rnd() - 0.5) * GW * 2.5, z = (rnd() - 0.5) * GD * 2.8, r = 0.05 + 0.12 * rnd() * rnd(); e.set(rnd() * 6, rnd() * 6, rnd() * 6); M.compose(V(x, rip(x, z) + r * 0.2, z), q.setFromEuler(e), V(r, r, r)); bed.setMatrixAt(i, M); bed.setColorAt(i, pal[i % 6]); } bed.frustumCulled = false; bed.receiveShadow = true; GR.add(bed);
  const mk = (n, r0, r1, L, k, det) => { const im = new T.InstancedMesh(lump(k, det), grainM, n); for (let i = 0; i < n; i++) { const r = lerp(r0, r1, rnd()), x = (rnd() - 0.5) * GW * 2, z = (rnd() - 0.5) * GD * 2; L.push({ r, x, z, y: rip(x, z) + r * 0.7, vx: 0, vy: 0, a: rnd() * 6, b: rnd() * 6, w: 0, fly: false, th: 0.9 + rnd() * 0.5, c: rnd() * 2 }); im.setColorAt(i, pal[(i * 7) % 6]); } im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; GR.add(im); L.im = im; };
  mk(nS, 0.09, 0.17, GRN, 2, 1); mk(nC, 0.30, 0.52, CRP, 3, 2);
  const nD = TOUCH ? 700 : 1700, P = new Float32Array(nD * 3).fill(-50), A = new Float32Array(nD), dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(P, 3)); dg.setAttribute('al', new T.BufferAttribute(A, 1));
  GFINE = new T.Points(dg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPR: { value: renderer.getPixelRatio() } }, vertexShader: 'attribute float al; uniform float uPR; varying float vA; void main(){ vA = al; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = uPR * clamp(62.0 / -p.z, 1.2, 6.0); }', fragmentShader: 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.62, 0.40, 0.19), smoothstep(0.5, 0.15, r) * vA); }' })); GFINE.frustumCulled = false; GR.add(GFINE); GDUST = { P, A, n: nD, k: 0, L: Array.from({ length: nD }, () => ({ on: false, x: 0, y: 0, z: 0, vy: 0, t: 0, s: rnd() * 9 })) };
}
const gW = V(0, 0, 0), gQ = new T.Quaternion(), gE = new T.Euler(), gM = new T.Matrix4(), WR = 2.1;       // WR: Bildeinheiten je Sekunde und kt, stark verlangsamt
function puff(x, y, z, n) { for (let i = 0; i < n; i++) { const d = GDUST.L[GDUST.k = (GDUST.k + 1) % GDUST.n]; d.on = true; d.x = x + (rnd() - 0.5) * 0.3; d.y = y + 0.05; d.z = z + (rnd() - 0.5) * 0.3; d.vy = 1.2 + rnd() * 2.4; d.t = 0; } }
function grains(dt) {
  dt = Math.min(dt, 0.05); const u = S.wind, v0 = HB.THR0(S.soil), vS = v0 * 1.05, vC = v0 * 1.35, act = Math.max(0, (u * u - vS * vS) / 900), ut = u / 3;
  for (const g of GRN) {
    if (g.fly) { g.vx += (ut * smooth(g.y, 0, 5) * 1.3 + ut * 0.35 - g.vx) * dt * 1.6; g.vy -= 13 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.a += g.w * dt; g.b += g.w * 0.7 * dt; const y = rip(g.x, g.z) + g.r * 0.7; if (g.y < y && g.vy < 0) { g.y = y; if (u > vS && rnd() < 0.62) { g.vy = (2.6 + rnd() * 3.6) * (0.7 + 0.3 * u / 30); g.vx *= 0.55; puff(g.x, y, g.z, rnd() < 0.75 ? 2 : 1); } else { g.fly = false; g.vx = 0; puff(g.x, y, g.z, u > vS ? 1 : 0); } } }
    else if (u > vS && rnd() < act * dt * 0.8 / g.th) { g.fly = true; g.vy = 2.4 + rnd() * 3.4; g.vx = ut * 0.25; g.w = 4 + rnd() * 14; }
    if (g.x > GW) { g.x = -GW - rnd() * 2; g.z = (rnd() - 0.5) * GD * 2; }
  }
  for (const g of CRP) { const go = u > vC ? Math.min(1.6, (u - vC) / 14) * (0.55 + 0.45 * Math.sin(performance.now() / 700 + g.c * 9)) : 0; if (go > 0) { const d = go * dt * 1.5; g.x += d; g.a -= d / g.r; } g.y = rip(g.x, g.z) + g.r * 0.68; if (g.x > GW) { g.x = -GW; g.z = (rnd() - 0.5) * GD * 2; } }
  const D = GDUST; for (let i = 0; i < D.n; i++) { const d = D.L[i]; if (d.on) { d.t += dt; d.vy += (0.55 + 1.5 * Math.sin(d.t * 2.1 + d.s) - d.vy) * dt * 1.4; d.x += ut * (0.35 + 0.75 * smooth(d.y, 0, 9)) * dt; d.y = Math.max(rip(d.x, d.z) + 0.05, d.y + d.vy * dt); d.z += Math.sin(d.t * 1.7 + d.s * 3) * 0.5 * dt; if (d.x > GW + 8 || d.y > 16) d.on = false; } D.P[3 * i] = d.on ? d.x : 0; D.P[3 * i + 1] = d.on ? d.y : -50; D.P[3 * i + 2] = d.z; D.A[i] = d.on ? 0.85 * smooth(d.t, 0, 0.2) : 0; }
  GFINE.geometry.attributes.position.needsUpdate = GFINE.geometry.attributes.al.needsUpdate = true;
  for (const L of [GRN, CRP]) { L.forEach((g, i) => { gE.set(0, g.b, g.a); gM.compose(gW.set(g.x, g.y, g.z), gQ.setFromEuler(gE), v3.set(g.r, g.r, g.r)); L.im.setMatrixAt(i, gM); }); L.im.instanceMatrix.needsUpdate = true; }
}
// Windpfeile mit logarithmischem Profil
const arrow = ([a, b], p, q, k) => { const d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length() || 1; d.multiplyScalar(1 / l); const h = Math.min(k, l * 0.45), c = V(camera.position.x - q[0], camera.position.y - q[1], camera.position.z - q[2]).cross(d).normalize().multiplyScalar(h * 0.55); a.set([p, q]); b.set([[q[0] - d.x * h + c.x, q[1] - d.y * h + c.y, q[2] - d.z * h + c.z], q, [q[0] - d.x * h - c.x, q[1] - d.y * h - c.y, q[2] - d.z * h - c.z]]); };
const mkArr = (c, px, hid) => [fatLine(2, c, px, hid), fatLine(3, c, px, hid)], showArr = (A, on) => { A[0].visible = A[1].visible = on; };
const GAR = [1.2, 3.2, 6, 9].map(() => mkArr('#1d6fe0', 4, 0.6));

/* ---------- Weltkugel ---------- */
const GLOBE = group(scene); GLOBE.visible = false; const ER = 1000, ll = (lo, la, r) => { const p = (lo + 180) * DEG, th = (90 - la) * DEG; return V(-r * Math.cos(p) * Math.sin(th), r * Math.cos(th), r * Math.sin(p) * Math.sin(th)); };
let worldImg = false; const earthU = { tE: { value: null }, uOn: { value: 0 } };
const REG = {
  sudan: { n: 'Sudan and Sahel', s: 'May to October', lo: 32, la: 16, r: 6, k: 'haboob', w: 'Thunderstorms along the ITCZ. Khartoum knows them best, that is where the name comes from.' },
  arizona: { n: 'Arizona', s: 'June to September', lo: -112, la: 33, r: 4, k: 'haboob', w: 'Evening thunderstorms of the North American monsoon. Phoenix gets about one to three big ones each summer.' },
  gulf: { n: 'Iraq and the Gulf', s: 'June and July', lo: 48, la: 29, r: 6.5, k: 'wide', w: 'The Shamal, a steady north-westerly wind, carries dust from Iraq down the Gulf for days.' },
  harm: { n: 'West Africa', s: 'November to March', lo: 2, la: 14, r: 8, k: 'wide', w: 'The Harmattan, the dry north-easterly trade wind, brings haze from the Sahara to the coast.' },
  sahara: { n: 'North Africa', s: 'March to June', lo: 18, la: 30, r: 7, k: 'wide', w: 'Desert lows bring hot southerly winds: Ghibli, Khamsin and, across the sea, the Scirocco.' },
  india: { n: 'North-west India', s: 'April to June', lo: 74, la: 28, r: 4.5, k: 'haboob', w: 'Dry thunderstorms before the monsoon. The dust storm is called Andhi.' },
  gobi: { n: 'Gobi and northern China', s: 'March to May', lo: 106, la: 42, r: 7, k: 'wide', w: 'Cold fronts in spring lift the dust. It can drift to Korea, Japan and across the Pacific.' },
  aus: { n: 'Central Australia', s: 'September to March', lo: 134, la: -25, r: 6.5, k: 'both', w: 'Cold fronts and thunderstorms over dry ground. In September 2009 the dust reached Sydney.' },
};
const RCOL = { haboob: '#e0364b', wide: '#f2a516', both: '#e8590c' };
{ const m = new T.ShaderMaterial({ uniforms: earthU, vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vP; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform sampler2D tE; uniform float uOn; varying vec2 vUv; varying vec3 vN; varying vec3 vP; void main(){ vec3 c = uOn > 0.5 ? pow(texture2D(tE, vUv).rgb, vec3(2.2)) : vec3(0.05, 0.12, 0.25), n = normalize(vN), v = normalize(cameraPosition - vP); float f = 1.0 - max(dot(n, v), 0.0); gl_FragColor = vec4(c * (0.55 + 0.75 * max(dot(n, normalize(v + vec3(0.0, 0.4, 0.0))), 0.0)) + vec3(0.12, 0.24, 0.5) * pow(f, 3.0), 1.0); }' });
  mesh(new T.SphereGeometry(ER, 128, 80), m, GLOBE); for (const k in REG) { const q = REG[k], c = ll(q.lo, q.la, 1).normalize(), a = V(0, 1, 0).cross(c).normalize(), b = c.clone().cross(a), L = [], rr = q.r * DEG; for (let i = 0; i <= 72; i++) { const t = i / 72 * TAU, w = 1 + 0.10 * Math.sin(t * 3 + q.lo); L.push(c.clone().multiplyScalar(Math.cos(rr * w)).addScaledVector(a, Math.sin(rr * w) * Math.cos(t) * 1.35).addScaledVector(b, Math.sin(rr * w) * Math.sin(t)).normalize().multiplyScalar(ER * 1.004).toArray()); } q.ln = fatLine(73, RCOL[q.k], 3.5, 0); q.ln.set(L); q.p = c.clone().multiplyScalar(ER * 1.01); } }
let worldAsked = false; function needWorld() { if (worldAsked) return; worldAsked = true; new T.TextureLoader().load('../navigationsglobus/earth.webp', t => { t.anisotropy = 8; earthU.tE.value = t; earthU.uOn.value = 1; worldImg = true; uiDirty = true; }, undefined, () => { worldImg = true; }); }

/* ---------- Bahnen und Pfeile ---------- */
const TRK = fatLine(900, '#ffffff', 4, 0.5), GSL = fatLine(80, '#ffffff', 2.5, 0.25), FWA = mkArr('#1d6fe0', 6, 0.5);
const RTE = [fatLine(60, C.red, 4, 0.6), fatLine(120, C.green, 4, 0.6)], KEEP = fatLine(97, C.amber, 3, 0.4);
// Luftströmung im Schnitt: Bahnen relativ zur Front (dx nach Osten, y), Punkte laufen darauf
const FLOW = [
  { c: C.blue, n: 'cold', p: [[9000, 1150], [7000, 620], [4500, 420], [2200, 330], [900, 260], [260, 150]] },                      // kalte Luft drängt nach vorn zur Nase
  { c: C.blue, n: 'cold', p: [[8200, 560], [6000, 300], [3600, 190], [1700, 140], [600, 110]] },
  { c: C.orange, n: 'roll', p: [[240, 160], [130, 420], [330, 820], [820, 1170], [1500, 1260], [2300, 1050], [2800, 760], [2500, 520]] },   // rollt oben zurück
  { c: C.red, n: 'warm', p: [[-6500, 260], [-3600, 300], [-1500, 520], [-500, 1080], [250, 1750], [1300, 2350], [2900, 2700], [5200, 2850]] },   // warme Luft wird gehoben
  { c: C.red, n: 'warm', p: [[-6000, 900], [-3400, 1000], [-1500, 1400], [-300, 2050], [1100, 2700], [3000, 3150], [5400, 3300]] },
].map(f => { const cu = new T.CatmullRomCurve3(f.p.map(p => V(p[0], p[1], 0)), false, 'centripetal'), Q = cu.getSpacedPoints(60); return Object.assign(f, { Q, L: fatLine(61, f.c, 5, 1), h: fatLine(3, f.c, 5, 1), d: dots(5, 10) }); });
