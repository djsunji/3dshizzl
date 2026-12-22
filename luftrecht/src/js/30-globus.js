// Weltkugel: Erde mit politischer Karte (zur Laufzeit gezeichnet), Grenzlinien, Lufträume als Hülle mit Wänden, Strecken, Flugzeug, Schilder.
geo(WELT_A, WELT_F);
const ballOf = (ll, h) => { const v = vOf(ll), r = RE + (h || 0); return V(v[0] * r, v[1] * r, v[2] * r); };
const PW = COARSE ? 2048 : 4096, polC = document.createElement('canvas'), airC = document.createElement('canvas'); polC.width = PW; polC.height = PW / 2; airC.width = 2048; airC.height = 1024;
const polT = new T.CanvasTexture(polC), airT = new T.CanvasTexture(airC); for (const t of [polT, airT]) { t.wrapS = T.RepeatWrapping; t.anisotropy = 4; }
const MAPS = {
  icao: ['ICAO members', '193 States', [['icao', '#3f7fd8', 'ICAO member State']], 'Not on the ICAO list'],
  council: ['Council', '40 States', [['c1', '#e0a21b', 'Part I: chief importance in air transport'], ['c2', '#2f9e6e', 'Part II: largest contribution to facilities'], ['c3', '#4a86e0', 'Part III: every region represented'], ['c4', '#b757d0', 'Elected on 20 November 2026']], 'Not on the Council'],
  transit: ['Transit Agreement', '1st and 2nd freedom', [['transit', '#2f9e6e', 'Party: overflight and technical stop']], 'Not a party: ask first'],
  transport: ['Transport Agreement', 'five freedoms', [['transport', '#e0a21b', 'Party: five freedoms']], 'Not a party'],
  mc99: ['Montreal 1999', 'liability', [['mc99', '#2f9e6e', 'Party to the Montreal Convention 1999']], 'Not on the list'],
  easa: ['EASA', '31 States', [['eu', '#3f7fd8', 'EU member State'], ['easa', '#5cc0e8', 'EFTA State: takes part in EASA']], 'Not an EASA State'],
  eurocontrol: ['EUROCONTROL', '42 States', [['eurocontrol', '#e0a21b', 'EUROCONTROL member State']], 'Not a member'],
  ecac: ['ECAC', '44 States', [['ecac', '#b757d0', 'ECAC member State']], 'Not a member'],
  none: ['Plain Earth', 'no colours', [], ''],
};
const catOf = (m, k) => MAPS[m][2].find(c => SETS[c[0]].has(k));
function tracePolys(g, W, H, polys) { g.beginPath(); for (const p of polys) for (const s of [0, 360, -360]) { if (s && p.b[0] + s > 180 || s && p.b[2] + s < -180) continue; for (const r of p.R) { r.forEach((q, i) => { const x = (q[0] + s + 180) / 360 * W, y = (90 - q[1]) / 180 * H; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } } }
let polKey = '';
function drawPol() {
  const key = S.map + '|' + S.sel; if (key === polKey) return; polKey = key; const g = polC.getContext('2d'), W = polC.width, H = polC.height; g.clearRect(0, 0, W, H); if (S.map === 'none' && !S.sel) { polT.needsUpdate = true; return; }
  for (const f of GEB) {
    if (f.n === 'Antarctica') continue; const c = S.map === 'none' ? null : catOf(S.map, f.k), sel = S.sel && (f.k || f.n) === S.sel; if (S.map === 'none' && !sel) continue;
    tracePolys(g, W, H, f.polys); g.fillStyle = sel ? '#ff5a6a' : c ? c[1] : '#7b808b'; g.globalAlpha = sel ? 0.92 : c ? 0.78 : 0.8; g.fill('evenodd');
    // kleine Inselstaaten als Punkt, damit man sie sieht
    const a = f.polys.reduce((s, p) => s + (p.b[2] - p.b[0]) * (p.b[3] - p.b[1]), 0); if (a < 0.7 && f.k && NAMES[f.k]) { const b = f.polys[0].b; g.beginPath(); g.ellipse(((b[0] + b[2]) / 2 + 180) / 360 * W, (90 - (b[1] + b[3]) / 2) / 180 * H, W * 0.0011 / Math.max(0.3, cosD(b[1])), W * 0.0011, 0, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1; polT.needsUpdate = true;
}

/* ---------- Erde ---------- */
const sunDir = V(1, 0.4, 0).normalize();
const earthU = { tDay: { value: null }, tWater: { value: null }, tPol: { value: polT }, uSun: { value: sunDir }, uReady: { value: 0 }, uPol: { value: 1 } };
const earth = new T.Mesh(new T.SphereGeometry(RE, 256, 160), new T.ShaderMaterial({ uniforms: earthU,
  vertexShader: 'varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform sampler2D tWater; uniform sampler2D tPol; uniform vec3 uSun; uniform float uReady; uniform float uPol; varying vec3 vN; varying vec3 vW; const float PI = 3.14159265;
float ln(float d, float px){ return 1.0 - smoothstep(0.5 * px, 1.5 * px, d); }
void main(){ vec3 N = normalize(vN), L = normalize(uSun), W = normalize(cameraPosition - vW); float la = asin(clamp(N.y, -1.0, 1.0)), lo = atan(-N.z, N.x);
  vec2 uv = vec2(lo / (2.0 * PI) + 0.5, la / PI + 0.5); float px = 0.5 * (length(dFdx(vN)) + length(dFdy(vN))), lod = max(log2(px * 4096.0 / (2.0 * PI)), 0.0);
  vec3 dc = mix(vec3(0.10, 0.22, 0.42), textureLod(tDay, uv, lod).rgb, uReady); float w = textureLod(tWater, uv, max(lod - 2.0, 0.0)).r * uReady; vec4 pc = textureLod(tPol, uv, max(lod - ${PW > 3000 ? '0.0' : '1.0'}, 0.0)); pc.rgb /= max(pc.a, 0.001);
  float lum = dot(dc, vec3(0.3, 0.59, 0.11)); vec3 sea = mix(dc, vec3(0.10, 0.24, 0.42) + 0.3 * dc, 0.55); dc = mix(dc, sea, w);
  dc = mix(dc, clamp(pc.rgb * (0.72 + 0.85 * lum), 0.0, 1.0), pc.a * uPol * 0.92);
  float gd = PI / 6.0, dm = abs(lo - gd * floor(lo / gd + 0.5)) * cos(la), dp = abs(la - gd * floor(la / gd + 0.5)); dc = mix(dc, vec3(0.8, 0.9, 1.0), max(ln(dm, px), ln(dp, px)) * 0.13 * step(abs(la), 1.45));
  float ndl = dot(N, L), day = smoothstep(-0.35, 0.5, ndl); vec3 col = dc * mix(0.42, 1.06, day); vec3 H = normalize(L + W); col += vec3(1.0, 0.95, 0.85) * pow(max(dot(N, H), 0.0), 50.0) * 0.14 * w;
  float fr = pow(1.0 - max(dot(N, W), 0.0), 2.6); col = mix(col, vec3(0.45, 0.68, 1.0), fr * 0.5); gl_FragColor = vec4(col, 1.0); }` })); GL.add(earth);
let toLoad = 2; const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); }, texL = new T.TextureLoader();
earthU.tDay.value = texL.load('../navigationsglobus/earth.webp', tx => { tx.wrapS = T.RepeatWrapping; tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); earthU.uReady.value = 1; loaded(); }, undefined, loaded);
earthU.tWater.value = texL.load('../gnss/earth-water.webp', tx => { tx.wrapS = T.RepeatWrapping; loaded(); }, undefined, loaded);
GL.add(new T.Mesh(new T.SphereGeometry(RE * 1.06, 128, 64), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(position); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float a = pow(smoothstep(0.0, 0.45, -dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(vec3(0.32, 0.58, 1.0), a * 0.8); }' })));

/* ---------- Grenzen als Linien ---------- */
const arcPts = (a, h) => { const o = []; for (let i = 0; i < a.length; i++) { if (i) { const p = a[i - 1], q = a[i], n = Math.ceil(Math.hypot((q[0] - p[0]) * cosD(p[1]), q[1] - p[1]) / 2.5); for (let k = 1; k < n; k++) o.push(ballOf([lerp(p[1], q[1], k / n), lerp(p[0], q[0], k / n)], h)); } o.push(ballOf([a[i][1], a[i][0]], h)); } return o; };
(() => {
  const own = new Map(); for (const f of GEB) for (const p of f.polys) for (const r of p.arcs) for (const j of r) { const i = j < 0 ? ~j : j; if (!own.has(i)) own.set(i, []); own.get(i).push(f.k || f.n); }
  const L = []; own.forEach((o, i) => { const a = BOGEN[i]; if (o.includes('Antarctica') || a.every(p => Math.abs(p[0]) > 179.9)) return; const inner = o.length > 1; if (inner && o[0] === o[1]) return; L.push({ p: arcPts(a, 0.004), c: inner ? '#ffffff' : '#cfe3ff', w: inner ? 1.5 : 0.9 }); });
  const m = lineMesh(L, { op: 0.72, order: 3 }); m.name = 'borders';
})();
let selM = null, selKey = '';
// Ticket (Montréal 1999): Bogen von Staat zu Staat, grün, wenn das Abkommen gilt
let tripKey = '', tripM = null;
function drawTrip() {
  const key = S.mode === 'globe' ? S.trip : ''; if (key === tripKey) return; tripKey = key; tripM = dropLine(tripM); if (!key) return; const [a, b] = key.split('-'); if (a === b) return;
  const A = centre(a), B = centre(b), n = 80, h = clamp(distNM(A, B) / 3440 * 0.55, 0.12, 1.1), p = []; for (let i = 0; i <= n; i++) p.push(ballOf(slerpLL(A, B, i / n), 0.02 + h * Math.sin(Math.PI * i / n)));
  tripM = lineMesh([{ p, c: mc99(a, b, S.ret).on ? '#8dffb4' : '#ffb347', w: 5 }], { order: 10 });
}
function drawSel() { if (S.sel === selKey) return; selKey = S.sel; selM = dropLine(selM); if (!S.sel) return; const L = []; for (const f of GEB) if ((f.k || f.n) === S.sel) for (const p of f.polys) for (const r of p.R) L.push({ p: arcPts(r, 0.008), c: '#fff2b0', w: 3 }); if (L.length) selM = lineMesh(L, { order: 5 }); }

/* ---------- Luftraum als Hülle: Wände auf den Grenzen, Deckel mit Farbe je Staat ---------- */
const AH = 0.42, WALLC = ['#ffb84a', '#58a9ff', '#ff7f8e', '#4fd39a', '#c08bff', '#ffe066', '#5ad6e6', '#ff9b5a'];
const airShell = new T.Mesh(new T.SphereGeometry(RE + AH, 256, 160), new T.ShaderMaterial({ uniforms: { t: { value: airT }, k: { value: 0.3 } }, transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 vN; void main(){ vN = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform float k; varying vec3 vN; void main(){ vec3 n = normalize(vN); vec4 c = textureLod(t, vec2(atan(-n.z, n.x) / 6.2831853 + 0.5, asin(n.y) / 3.14159265 + 0.5), 0.0); if (c.a < 0.01) discard; gl_FragColor = vec4(c.rgb / max(c.a, 0.001), c.a * k); }' })); airShell.renderOrder = 8; GL.add(airShell);
let wallM = null, wallKey = '~', wallCol = {};
function drawWalls() {
  const key = S.wall ? S.route + '|' + S.sel : ''; if (key === wallKey) return; wallKey = key; if (wallM) { GL.remove(wallM); wallM.geometry.dispose(); wallM.material.dispose(); wallM = null; } airShell.visible = !!key; if (!key) return;
  const ks = S.route ? [...new Set(legs(S.route).filter(l => !l.high).map(l => l.k || l.n))] : [S.sel]; wallCol = {}; ks.forEach((k, i) => { wallCol[k] = WALLC[i % WALLC.length]; });
  const g = airC.getContext('2d'), W = airC.width, H = airC.height, P = [], C = [], A = [], I = [], c = new T.Color(); g.clearRect(0, 0, W, H);
  for (const f of GEB) {
    const k = f.k || f.n; if (!wallCol[k]) continue; const mx = Math.max(...f.polys.map(p => (p.b[2] - p.b[0]) * (p.b[3] - p.b[1]))), big = f.polys.filter(p => (p.b[2] - p.b[0]) * (p.b[3] - p.b[1]) > Math.min(mx * 0.02, 3)); tracePolys(g, W, H, big); g.fillStyle = wallCol[k]; g.fill('evenodd'); c.set(wallCol[k]);
    for (const p of big) { const q = p.R[0], b = arcPts(q, 0.006); for (let i = 0; i < b.length; i++) { const v = b[i], n = v.clone().normalize().multiplyScalar(RE + AH); P.push(v.x, v.y, v.z, n.x, n.y, n.z); C.push(c.r, c.g, c.b, c.r, c.g, c.b); A.push(0, 1); if (i) { const j = P.length / 3 - 4; I.push(j, j + 1, j + 2, j + 2, j + 1, j + 3); } } }
  }
  airT.needsUpdate = true; const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('aC', new T.Float32BufferAttribute(C, 3)); G.setAttribute('aH', new T.Float32BufferAttribute(A, 1)); G.setIndex(I);
  wallM = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec3 aC; attribute float aH; varying vec3 vC; varying float vH; void main(){ vC = aC; vH = aH; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 vC; varying float vH; void main(){ float e = smoothstep(0.96, 1.0, vH) + smoothstep(0.05, 0.0, vH); gl_FragColor = vec4(mix(vC, vec3(1.0), 0.25 * e), 0.20 + 0.16 * vH + 0.45 * e); }' })); wallM.frustumCulled = false; wallM.renderOrder = 7; GL.add(wallM);
}

/* ---------- Flugzeuge aus dem Repo (beim Bauen ausgeschnitten) ---------- */
let acEnv = null;
function envTex() { // heller Himmel oben, dunkler Boden unten, für die Spiegelungen im Lack
  if (acEnv) return acEnv; const es = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), c = [], top = new T.Color('#cfe2ff'), mid = new T.Color('#8fa9c8'), bot = new T.Color('#4a5870'), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = y > 0 ? top.clone().lerp(mid, 1 - y) : mid.clone().lerp(bot, Math.min(1, -y * 1.6)); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); const pm = new T.PMREMGenerator(renderer); acEnv = pm.fromScene(es, 0.04).texture; pm.dispose(); return acEnv;
}
// Jedes Muster wird beim ersten Gebrauch gebaut: Nase nach +x, Rumpfmitte in der Mitte, len = Länge in m, foot = Räder unter der Mitte
const dressAc = (r, sh) => r.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) { o.visible = false; return; } if (o.isMesh) { o.castShadow = !!sh; o.receiveShadow = false; for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && !m._e) { m._e = 1; m.envMap = envTex(); m.envMapIntensity = 0.55; m.needsUpdate = true; } } });
const BUILD = {
  a359: () => { const B = window.makeA359(T, renderer, { srgb: false }); if (B.poseGear) B.poseGear(0); return { r: B.ROOT }; },
  b789: () => { const B = window.makeB7879(T, renderer, { srgb: false }); if (B.poseGear) B.poseGear(0); return { r: B.ROOT }; },
  a321: gear => { const A = window.makeA321(T, renderer, { srgb: false }); A.pose({ gear: gear ? 1 : 0, conf: 0 }); return { r: A.ROOT, pose: o => A.pose(o) }; },
  f18: () => { const H = window.makeFA18C(T, { srgb: false, low: COARSE }); H.gear(0); H.surfaces({ lef: 3, tef: 3 }); H.MAT.duct.color.multiplyScalar(0.16); return { r: H.ROOT }; },
  h145: () => { const H = window.makeH145(T, { low: COARSE }); H.ROOT.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (m.color && !m._lin) { m._lin = 1; m.color.convertLinearToSRGB(); } }); return { r: H.ROOT, rotor: p => H.rotor(p, { nr: 100, lift: 1, coll: 0.7, lon: 0, lat: 0 }) }; },
  c172: () => { const C = makeC172(T), r = C.root; r.rotation.z = 0; r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.88); if (m.emissive) m.emissive.convertLinearToSRGB(); } }); const pr = r.getObjectByName('propeller'); return { r, spin: pr && pr.children[0] }; },
};
function makeAc(k, sh, gear) {
  const B = BUILD[k](gear), g = new T.Group(); g.add(B.r); dressAc(B.r, sh); B.r.updateMatrixWorld(true); const b = new T.Box3(); B.r.traverse(o => { if (o.isMesh && o.visible) b.expandByObject(o); });
  B.r.position.x -= (b.max.x + b.min.x) / 2; B.r.position.y -= (b.max.y + b.min.y) / 2; return Object.assign(B, { g, len: b.max.x - b.min.x, foot: (b.max.y - b.min.y) / 2 });
}
const plane = group(GL), PL = {}; let acOn = null; const AC = { p: V(0, RE, 0), up: V(0, 1, 0), fw: V(1, 0, 0), L: 0.34 };
const poseAlong = (g, p, fw, up) => { const f = fw.clone().normalize(), z = V(0, 0, 0).crossVectors(f, up).normalize(), y = V(0, 0, 0).crossVectors(z, f); g.position.copy(p); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f, y, z)); };
let rtKey = '', rtM = null, rtC = null; const RT = () => S.route ? ROUTES[S.route] : null, globeT = 60;
function placePlane() {
  const r = RT(); plane.visible = !!r; if (rtKey !== S.route) { rtKey = S.route; rtM = dropLine(rtM); rtC = dropLine(rtC); if (r) { const p = [], L = []; for (let i = 0; i <= 300; i++) p.push(ballOf(r.at(i / 300), AH * 0.5)); rtC = lineMesh([{ p, c: '#071630', w: 8 }], { op: 0.5, order: 9 });
    for (const l of legs(S.route)) { const q = [], n = Math.max(2, Math.ceil((l.u1 - l.u0) * 200)); for (let i = 0; i <= n; i++) q.push(ballOf(r.at(lerp(l.u0, l.u1, i / n)), AH * 0.5)); L.push({ p: q, c: l.high ? '#7fe3ff' : '#ffffff', w: 4 }); } rtM = lineMesh(L, { order: 10 }); } }
  if (!r) return; const u = clamp(S.t / globeT, 0, 1), a = ballOf(r.at(u), AH * 0.5), b = ballOf(r.at(Math.min(1, u + 0.002)), AH * 0.5), c = ballOf(r.at(Math.max(0, u - 0.002)), AH * 0.5); AC.p.copy(a); AC.up.copy(a).normalize(); AC.fw.copy(b).sub(c).normalize();
  if (!PL[r.ac]) { PL[r.ac] = makeAc(r.ac); plane.add(PL[r.ac].g); } for (const k in PL) PL[k].g.visible = k === r.ac; acOn = PL[r.ac]; const far = camera.position.distanceTo(AC.p), ch = airShell.material.uniforms.k.value = S.view === 'chase' ? 0.10 : 0.30, L = ch < 0.2 ? AC.L : clamp(far * 0.055, AC.L, 1.3); acOn.g.scale.setScalar(L / acOn.len); poseAlong(plane, AC.p, AC.fw, AC.up);
}
const legNow = () => S.route ? legAt(S.route, clamp(S.t / globeT, 0, 0.99999)) : null;

/* ---------- Schilder ---------- */
const isGlobe = () => S.mode === 'globe', far = () => S.view !== 'chase';
const selLL = () => { let best = null, a = -1; for (const f of GEB) if ((f.k || f.n) === S.sel) for (const p of f.polys) { const q = (p.b[2] - p.b[0]) * (p.b[3] - p.b[1]); if (q > a) { a = q; best = p; } } if (!best) return S.sel === 'TV' ? [-8.5, 179.2] : null; let x = 0, y = 0; const r = best.R[0]; r.forEach(q => { x += q[0]; y += q[1]; }); return [y / r.length, x / r.length]; };
const nameOf = k => NAMES[k] || k;
const selLb = mkLabel('', 'flag', () => { if (selLb._k !== S.sel) { selLb._k = S.sel; const l = selLL(); selLb._p = l ? ballOf(l, 0.03) : null; } return selLb._p; }, { pr: 0, c: '#d43a4c', keep: 1, show: () => isGlobe() && !!S.sel && far() });
const aLb = mkLabel('', 'ap', () => ballOf(RT().a[1], AH * 0.5), { pr: 3, c: '#fff', keep: 1, show: () => isGlobe() && !!S.route && far() }), bLb = mkLabel('', 'ap', () => ballOf(RT().b[1], AH * 0.5), { pr: 3, c: '#fff', keep: 1, show: () => isGlobe() && !!S.route && far() });
for (const i of [0, 1]) mkLabel('', 'ap', () => ballOf(centre(S.trip.split('-')[i]), 0.03), { pr: 3, c: '#fff', keep: 1, trip: i, show: () => isGlobe() && !!S.trip && (!i || S.from !== S.to) });
const acLb = mkLabel('', 'ac', () => AC.p.clone().addScaledVector(AC.up, S.view === 'chase' ? AC.L * 0.18 : 0.2), { pr: 1, keep: 1, show: () => isGlobe() && !!S.route });
for (const o of OFFICES) mkLabel(o[1] + `<small>${o[3]}</small>`, 'ap click', () => ballOf(o[2], 0.02), { pr: o[0] === 'HQ' ? 2 : 4, c: o[0] === 'HQ' ? '#ffc233' : '#5cc0e8', keep: 1, show: () => isGlobe() && S.offices });
const offG = group(GL); for (const o of OFFICES) { const p = ballOf(o[2], 0), g = group(offG); g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); const c = o[0] === 'HQ' ? '#ffc233' : '#5cc0e8', h = o[0] === 'HQ' ? 0.55 : 0.34, m = new T.MeshBasicMaterial({ color: c }); mesh(new T.CylinderGeometry(0.018, 0.018, h, 8), m, g, 0, h / 2, 0, false); mesh(new T.OctahedronGeometry(o[0] === 'HQ' ? 0.1 : 0.065), m, g, 0, h, 0, false); }
function updGlobeText() { if (S.sel) setLabel(selLb, nameOf(S.sel)); const r = RT(); if (r) { setLabel(aLb, r.a[0]); setLabel(bLb, r.b[0]); const l = legNow(); setLabel(acLb, l.high ? 'High seas<small>no sovereignty</small>' : `${l.n}<small>sovereign airspace</small>`); } }
