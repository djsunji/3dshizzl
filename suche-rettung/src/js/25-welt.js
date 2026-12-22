// Weltkugel: Erde (Texturen aus navigationsglobus/ und gnss/), Satelliten von Cospas-Sarsat und der Weg des Notrufs:
// Sender → Satellit → Bodenstation (LUT) → Leitstelle (MCC) → RCC, zurück die Bestätigung (Return Link) über Galileo.
const RE = 100, KU = RE / REK;                                    // km → Einheit
const SATG = group(scene);
const vk = p => V(p.x * KU, p.y * KU, p.z * KU);
const onE = (ll, k) => { const d = llDir(ll.lat, ll.lon); return V(d.x, d.y, d.z).multiplyScalar(RE * (k || 1)); };
const sunE = V(0.62, 0.5, -0.05).normalize();
const earthU = { tDay: { value: null }, tNight: { value: null }, tWater: { value: null }, uSun: { value: sunE }, uReady: { value: 0 }, uNight: { value: 0 } };
const earthMat = new T.ShaderMaterial({ uniforms: earthU,
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform sampler2D tNight; uniform sampler2D tWater; uniform vec3 uSun; uniform float uReady; uniform float uNight;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(uSun);
  float ndl = dot(N, L), day = smoothstep(-0.08, 0.16, ndl);
  vec3 dc = mix(vec3(0.16, 0.27, 0.45), texture2D(tDay, vUv).rgb, uReady);
  vec3 dayC = dc * (0.12 + 1.15 * max(ndl, 0.0));
  vec3 nc = texture2D(tNight, vUv).rgb * uNight;
  float city = smoothstep(0.28, 0.75, dot(nc, vec3(0.45, 0.45, 0.1)));
  vec3 col = mix(nc * 0.5 + vec3(1.0, 0.74, 0.38) * city * 0.85 + vec3(0.006, 0.012, 0.03), dayC, day);
  float w = texture2D(tWater, vUv).r * uReady; vec3 H = normalize(L + V);
  col += vec3(1.0, 0.93, 0.8) * (pow(max(dot(N, H), 0.0), 220.0) * 0.4 + pow(max(dot(N, H), 0.0), 24.0) * 0.06) * w * day;
  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.2);
  col = mix(col, vec3(0.36, 0.6, 1.0), fr * 0.6 * smoothstep(-0.25, 0.35, ndl));
  gl_FragColor = vec4(col, 1.0);
}` });
const earthM = mesh(new T.SphereGeometry(RE, 160, 80), earthMat, SATG);
const halo = mesh(new T.SphereGeometry(RE * 1.085, 96, 48), new T.ShaderMaterial({ uniforms: { uSun: { value: sunE } }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = normalize(w.xyz); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uSun; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float d = -dot(normalize(vN), normalize(vV)); float a = pow(smoothstep(0.0, 0.42, d), 2.4); float s = dot(normalize(vP), normalize(uSun)); gl_FragColor = vec4(mix(vec3(1.0, 0.5, 0.25), vec3(0.31, 0.56, 0.91), smoothstep(-0.2, 0.3, s)) * a * (0.01 + 1.05 * smoothstep(-0.2, 0.5, s)), 1.0); }' }), SATG);
const texL = new T.TextureLoader(), aniso = tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); dirty = true; return tx; };
let earthAsked = false;
function loadEarth() {
  if (earthAsked) return; earthAsked = true;
  texL.load('../navigationsglobus/earth.webp', tx => { earthU.tDay.value = aniso(tx); earthU.uReady.value = 1; });
  texL.load('../gnss/earth-night.webp', tx => { earthU.tNight.value = aniso(tx); earthU.uNight.value = 1; });
  texL.load('../gnss/earth-water.webp', tx => { earthU.tWater.value = aniso(tx); });
}

/* ---------- Satelliten: kleiner Körper mit Solarflügeln, in fester Bildgrösse ---------- */
const SYSC = { leo: '#ffb84d', geo: '#ff7ab8', meo: '#6fd3ff' };
function satModel(c) {
  const g = new T.Group(), body = mStd('#d8c38a', { metalness: 0.6, roughness: 0.35 }), pan = mStd('#1c3f86', { metalness: 0.4, roughness: 0.3, emissive: new T.Color('#12306e'), emissiveIntensity: 0.6 }), dish = mStd('#f2f4f8', { roughness: 0.4, side: T.DoubleSide }), rim = new T.MeshBasicMaterial({ color: c });
  mesh(new T.BoxGeometry(0.5, 0.62, 0.5), body, g);
  for (const s of [-1, 1]) { mesh(new T.BoxGeometry(0.04, 0.04, 0.3), dish, g, [0, 0, s * 0.38]); mesh(new T.BoxGeometry(0.02, 0.44, 1.15), pan, g, [0, 0, s * 1.08]); for (let i = 0; i < 4; i++) mesh(new T.BoxGeometry(0.03, 0.46, 0.015), dish, g, [0, 0, s * (0.52 + i * 0.37)]); }
  mesh(new T.ConeGeometry(0.24, 0.16, 20, 1, true), dish, g, [0, -0.4, 0]); mesh(new T.TorusGeometry(0.34, 0.03, 8, 28), rim, g, [0, -0.28, 0], [Math.PI / 2, 0, 0]);
  return g;
}
const SMOD = { leo: satModel(SYSC.leo), geo: satModel(SYSC.geo), meo: satModel(SYSC.meo) };
for (const s of SATS) { s.g = SMOD[s.sys].clone(true); SATG.add(s.g); s.p = V(0, 0, 0); }
const ORB = tubes(1.3), LINKS = tubes(2.6), FOOT = tubes(2.4), PULSE = tubes(2.4); SATG.add(ORB, LINKS, FOOT, PULSE);
function buildOrbits() {
  const L = [], ring = s => [...Array(97)].map((_, i) => vk(orbitPos(s.h, s.inc, s.raan, i / 96 * 360)));
  if (S.sys === 'geo') L.push({ p: [...Array(129)].map((_, i) => { const d = llDir(0, i / 128 * 360), r = (REK + 35786) * KU; return V(d.x * r, 0, d.z * r); }), c: SYSC.geo, a: 0.5 });
  else { const seen = {}; for (const s of SATS) if (s.sys === S.sys && !seen[s.raan + (s.gal ? 'g' : '')]) { seen[s.raan + (s.gal ? 'g' : '')] = 1; L.push({ p: ring(s), c: SYSC[S.sys], a: S.sys === 'leo' ? 0.7 : s.gal ? 0.32 : 0.14 }); } }
  tubeGeo(L, ORB.geometry);
}
// Marken am Boden
function dot3(ll, c, r) { const g = group(SATG), p = onE(ll, 1.002); g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); const m = new T.MeshBasicMaterial({ color: c }); mesh(new T.CylinderGeometry(r, r, 0.5, 24), m, g); mesh(new T.CylinderGeometry(r * 0.12, r * 0.12, r * 3, 8), m, g, [0, r * 1.5, 0]); return g; }
const gB = dot3(BEACON, '#ff4d5e', 0.9), gL = dot3(LUT, '#ffffff', 0.9), gM = dot3(MCC, '#ffd166', 0.9), gR = dot3(RCC, '#42e283', 0.9);
// wandernde Punkte auf den Verbindungen
const PK = (() => { const n = 60, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
  const K = canvasTex(64, 64), q = K.g.createRadialGradient(32, 32, 2, 32, 32, 30); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); K.g.fillStyle = q; K.g.fillRect(0, 0, 64, 64); K.t.needsUpdate = true;
  const m = new T.Points(g, new T.PointsMaterial({ size: 13, sizeAttenuation: false, map: K.t, vertexColors: true, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 6; SATG.add(m); return { n, g, m }; })();
const surf = (a, b, h) => [...Array(33)].map((_, i) => { const u = i / 32, p = a.clone().lerp(b, u).normalize().multiplyScalar(RE * (1.004 + (h || 0.05) * Math.sin(u * Math.PI))); return p; });
const alongP = (P, u) => { const k = clamp(u, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)); return P[i].clone().lerp(P[i + 1], k - i); };
// Was jetzt sichtbar ist: Satelliten über dem Horizont des Senders
const SV = { vis: [], used: [], pass: null, cyc: 0, stage: 0 };
const PASS0 = (() => { let b = 0, be = -90; for (let m = 0; m < 1440; m += 1) for (const s of SATS) if (s.sys === 'leo') { const e = elev(BEACON, satPos(s, m)); if (e > be && e < 42) { be = e; b = m; } } return b; })();   // Minute mit dem besten LEO-Überflug
function satTick(dt) {
  // LEO: ein Überflug (±12 min) in 24 s; MEO und GEO: eine Umdrehung in Zeitraffer 4 min/s
  if (S.play) S.satT += dt;
  const loop = 24, min = S.sys === 'leo' ? PASS0 - 13 + (S.satT % loop) / loop * 26 : S.satT * 0.5;
  SV.min = min; SV.vis = []; SV.used = [];
  for (const s of SATS) {
    s.g.visible = s.sys === S.sys; if (!s.g.visible) continue;
    const p = satPos(s, min); s.p.copy(vk(p)); s.g.position.copy(s.p); s.e = elev(BEACON, p);
    s.g.quaternion.setFromUnitVectors(V(0, 1, 0), s.p.clone().normalize());
    const px = s.sys === 'meo' && !s.gal ? 8 : 13; s.g.scale.setScalar(camera.position.distanceTo(s.p) * PX.k * px);
    if (s.e > 5) SV.vis.push(s);
  }
  const B = onE(BEACON, 1.004), L = onE(LUT, 1.004), M1 = onE(MCC, 1.004), R1 = onE(RCC, 1.004), c = SYSC[S.sys];
  SV.used = SV.vis.slice().sort((a, b) => b.e - a.e).slice(0, S.sys === 'meo' ? 5 : 1);
  if (S.sys === 'geo') SV.used = SV.vis.filter(s => elev(LUT, satPos(s, min)) > 5).sort((a, b) => b.e - a.e).slice(0, 1);
  const cyc = (S.satT % 6) / 6, st = cyc * 5; SV.cyc = cyc;        // ein Ruf alle 6 s: Sender→Satellit, →LUT, →MCC, →RCC
  const lines = [], dots = [];
  const leg = (P, i, col, al) => { lines.push({ p: P, c: col, a: st > i ? al || 0.75 : 0.14 }); if (st >= i && st < i + 1) dots.push([alongP(P, st - i), col]); };
  for (const s of SV.used) { leg(seg(B, s.p, 24), 0, '#ff6b78'); if (S.sys !== 'leo' || elev(LUT, satPos(s, min)) > 3) leg(seg(s.p, L, 24), 1, c); }
  if (SV.used.length) { leg(surf(L, M1, 0.03), 2, '#ffffff'); leg(surf(M1, R1, 0.03), 3, '#42e283'); }
  if (S.rls && S.sys === 'meo') { const g = SV.vis.filter(s => s.gal).sort((a, b) => b.e - a.e)[0]; if (g) { SV.back = g; const P = [...seg(M1, g.p, 16), ...seg(g.p, B, 16)]; lines.push({ p: P, c: '#42e283', a: st > 4 ? 0.95 : 0.2, dash: 26 }); if (st >= 4) dots.push([alongP(P, st - 4), '#42e283']); } }
  tubeGeo(lines, LINKS.geometry);
  const pa = PK.g.attributes.position, ca = PK.g.attributes.color; for (let i = 0; i < PK.n; i++) { const d = dots[i]; if (d) { pa.setXYZ(i, d[0].x, d[0].y, d[0].z); _col.set(d[1]); ca.setXYZ(i, _col.r, _col.g, _col.b); } else pa.setXYZ(i, 0, 0, 0); } pa.needsUpdate = ca.needsUpdate = true;
  // Fussabdruck des LEO, Doppler: zwei mögliche Orte links und rechts der Spur am Boden
  const F = [];
  if (S.sys === 'leo' && SV.used[0]) {
    const s = SV.used[0], n = s.p.clone().normalize(), a = footprintDeg(s.h) * DEG, u = V(0, 1, 0).cross(n).normalize(), w = n.clone().cross(u);
    F.push({ p: [...Array(65)].map((_, i) => { const t = i / 64 * TAU; return n.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, Math.sin(a) * Math.cos(t)).addScaledVector(w, Math.sin(a) * Math.sin(t)).multiplyScalar(RE * 1.004); }), c: SYSC.leo, a: 0.8 });
    const q = vk(satPos(s, min + 0.5)).sub(vk(satPos(s, min - 0.5))), nrm = s.p.clone().cross(q).normalize(), b = B.clone().normalize(); SV.ghost = b.addScaledVector(nrm, -2 * b.dot(nrm)).normalize().multiplyScalar(RE * 1.004); SV.dop = (() => { const d0 = vk(satPos(s, min - 0.2)).distanceTo(B), d1 = vk(satPos(s, min + 0.2)).distanceTo(B); return -(d1 - d0) / KU / 24 / 299792 * 406e3; })();   // kHz
  } else { SV.ghost = null; SV.dop = null; }
  tubeGeo(F, FOOT.geometry);
  // Ringe um den Sender: der Ruf
  const n = B.clone().normalize(), u = V(0, 1, 0).cross(n).normalize(), w = n.clone().cross(u), Q = [];
  const ring = (n0, r, col, al) => { const u0 = V(0, 1, 0).cross(n0).normalize(), w0 = n0.clone().cross(u0); Q.push({ p: [...Array(41)].map((_, i) => { const t = i / 40 * TAU; return n0.clone().multiplyScalar(RE * 1.004).addScaledVector(u0, Math.cos(t) * r).addScaledVector(w0, Math.sin(t) * r); }), c: col, a: al }); };
  for (let i = 0; i < 3; i++) { const k = (S.satT * 0.5 + i / 3) % 1; ring(n, 1 + k * 7, '#ff6b78', (1 - k) * 0.9); }
  if (SV.ghost && !S.gnss) ring(SV.ghost.clone().normalize(), 3, '#ffb84d', 1);
  tubeGeo(Q, PULSE.geometry);
}
