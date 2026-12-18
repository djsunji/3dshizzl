// Ort 3: der Globus (Erdradius 100). Die A321neo LR fliegt den Grosskreis Zürich – New York JFK (rund 3400 NM, 7,4 h).
// Wahre Position weiss; IRS 1, 2, 3 und MIX IRS farbig, Fehler überhöht gezeichnet (×S.exag); mit GNSS die Mischposition grün.
// GNSS-Satelliten auf ihren Bahnen (26 560 km); Schuler-Ansicht: Lot durch die wahre und durch die gerechnete Position.
const GLOBE = group(scene);
const SUNG = (() => { const a = toVec(38, -32); return V(a[0], a[1], a[2]).normalize(); })();
const llV = (lat, lon, r) => { const a = toVec(lat, lon); return V(a[0] * r, a[1] * r, a[2] * r); };
const earthG = mesh(new T.SphereGeometry(RE, 160, 80), new T.ShaderMaterial({
  uniforms: { tDay: { value: EARTH_TEX }, uSun: { value: SUNG } },
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 N = normalize(vN), Vv = normalize(cameraPosition - vW), L = normalize(uSun);
  float ndl = dot(N, L);
  vec3 c = texture2D(tDay, vUv).rgb * (0.16 + 1.05 * max(ndl, 0.0));
  float fr = pow(1.0 - max(dot(N, Vv), 0.0), 2.4);
  c = mix(c, vec3(0.36, 0.6, 1.0), fr * 0.55 * smoothstep(-0.3, 0.4, ndl));
  gl_FragColor = vec4(c, 1.0);
}` }), GLOBE);
// Saum der Atmosphäre
mesh(new T.SphereGeometry(RE * 1.06, 96, 48), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float d = -dot(normalize(vN), normalize(vV)); float a = pow(smoothstep(0.0, 0.5, d), 2.2); gl_FragColor = vec4(vec3(0.35, 0.6, 1.0) * a * 0.9, a); }' }), GLOBE);
// Gradnetz, schwach
const GRAT = tubes(1, { depthTest: true });
{
  const L = [];
  for (let la = -60; la <= 80; la += 20) { const p = []; for (let lo = -180; lo <= 180; lo += 3) p.push(llV(la, lo, RE * 1.001)); L.push({ p, c: '#ffffff', a: 0.1 }); }
  for (let lo = -180; lo < 180; lo += 20) { const p = []; for (let la = -85; la <= 85; la += 3) p.push(llV(la, lo, RE * 1.001)); L.push({ p, c: '#ffffff', a: 0.1 }); }
  tubeGeo(L, GRAT.geometry); GLOBE.add(GRAT);
}
// Strecke
const ROUTE_L = tubes(3, { depthTest: true });
{ const p = []; for (let i = 0; i <= 160; i++) { const q = gcPoint(ZRH, JFK, i / 160); p.push(llV(q.lat, q.lon, RE * 1.003)); } tubeGeo([{ p, c: '#d6246e', a: 0.95 }], ROUTE_L.geometry); GLOBE.add(ROUTE_L); }
const APTS = [ZRH, JFK].map(a => { const m = mesh(new T.SphereGeometry(0.5, 16, 12), new T.MeshBasicMaterial({ color: new T.Color('#d6246e') }), GLOBE); m.position.copy(llV(a.lat, a.lon, RE * 1.003)); return m; });

/* ---------- Flugzeug (wahr) und die gerechneten Positionen ---------- */
// Kleines Flugzeugzeichen (bleibt auf dem Bildschirm etwa gleich gross)
function planeIcon(color, op) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: new T.Color(color), roughness: 0.4, emissive: new T.Color(color), emissiveIntensity: 0.25, transparent: op !== undefined, opacity: op === undefined ? 1 : op });
  mesh(new T.CylinderGeometry(0.06, 0.035, 1, 10), m, g, [0, 0, 0], [Math.PI / 2, 0, 0]);
  mesh(new T.ConeGeometry(0.06, 0.18, 10), m, g, [0, 0, -0.59], [-Math.PI / 2, 0, 0]);
  const wg = new T.Shape(); wg.moveTo(0, -0.12); wg.lineTo(0.55, 0.12); wg.lineTo(0.55, 0.2); wg.lineTo(0, 0.08); wg.lineTo(-0.55, 0.2); wg.lineTo(-0.55, 0.12); wg.closePath();
  mesh(new T.ShapeGeometry(wg), m, g, [0, 0, 0], [Math.PI / 2, 0, 0]).material.side = T.DoubleSide;
  const tl = new T.Shape(); tl.moveTo(0, 0.32); tl.lineTo(0.2, 0.48); tl.lineTo(-0.2, 0.48); tl.closePath();
  mesh(new T.ShapeGeometry(tl), m, g, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const fin = new T.Shape(); fin.moveTo(0.32, 0); fin.lineTo(0.5, 0); fin.lineTo(0.5, 0.2); fin.closePath();
  mesh(new T.ShapeGeometry(fin), m, g, [0, 0, 0], [0, -Math.PI / 2, 0]).material.side = T.DoubleSide;
  return g;
}
const TRUE_AC = planeIcon('#ffffff'); GLOBE.add(TRUE_AC);
const IRS_M = ECOL.map(c => { const g = new T.Group(); mesh(new T.SphereGeometry(0.32, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(c) }), g); GLOBE.add(g); return g; });
const MIX_M = (() => { const g = new T.Group(); mesh(new T.TorusGeometry(0.55, 0.1, 8, 32), new T.MeshBasicMaterial({ color: new T.Color(MIXC) }), g); GLOBE.add(g); return g; })();
const HYB_M = (() => { const g = new T.Group(); mesh(new T.TorusGeometry(0.78, 0.11, 8, 32), new T.MeshBasicMaterial({ color: new T.Color('#2bd46b') }), g); GLOBE.add(g); return g; })();
// Spuren der gerechneten Positionen seit dem Start, Linien vom wahren Ort zu den gerechneten
const TRAILS = tubes(2.2, { depthTest: true }), TIES = tubes(1.6, { depthTest: true });
GLOBE.add(TRAILS); GLOBE.add(TIES);
const AC_R = RE * 1.006;
const FL = { t: -1, p: null, ind: [], mix: null, hyb: null, k: null };
function indPos(t, e) { const p = flightPos(t), q = offsetLL(p, e.n * S.exag, e.e * S.exag); return q; }
// lokale Achsen am Ort: oben, Nord, Ost
function frameAt(lat, lon) {
  const up = llV(lat, lon, 1).normalize(), pole = V(0, 1, 0), north = pole.clone().sub(up.clone().multiplyScalar(up.dot(pole))).normalize();
  return { up, north, east: north.clone().cross(up) };
}
function placeIcon(o, lat, lon, trk, r) {
  const f = frameAt(lat, lon), dir = f.north.clone().multiplyScalar(Math.cos(trk * DEG)).add(f.east.clone().multiplyScalar(Math.sin(trk * DEG)));
  o.position.copy(f.up.clone().multiplyScalar(r));
  const m = new T.Matrix4().makeBasis(dir.clone().cross(f.up).normalize(), f.up, dir.clone().negate()); o.quaternion.setFromRotationMatrix(m);
}
function flightUpdate(force) {
  const t = S.ft, k = errK();
  if (!force && Math.abs(t - FL.t) < 1e-6 && FL.k === S.err + S.exag + S.gnss + S.outage + S.show.join() + S.mix) return;
  FL.t = t; FL.k = S.err + S.exag + S.gnss + S.outage + S.show.join() + S.mix;
  const p = flightPos(t), trk = flightTrk(t);
  placeIcon(TRUE_AC, p.lat, p.lon, trk, AC_R);
  const trails = [], ties = [], acp = llV(p.lat, p.lon, AC_R);
  FL.ind = [0, 1, 2].map(i => irsErr(i, t, k));
  for (let i = 0; i < 3; i++) {
    const on = S.show[i] && (!S.gnss || S.irsAlso);
    IRS_M[i].visible = on; if (!on) continue;
    const q = indPos(t, FL.ind[i]); IRS_M[i].position.copy(llV(q.lat, q.lon, AC_R));
    ties.push({ p: [acp, IRS_M[i].position.clone()], c: ECOL[i], a: 0.8 });
    const pts = []; for (let j = 0; j <= 60; j++) { const tt = t * j / 60, qq = indPos(tt, irsErr(i, tt, k)); pts.push(llV(qq.lat, qq.lon, AC_R)); }
    trails.push({ p: pts, c: ECOL[i], a: 0.15, a1: 0.85 });
  }
  FL.mix = mixErr(t, k);
  MIX_M.visible = S.mix && (!S.gnss || S.irsAlso);
  if (MIX_M.visible) { const q = indPos(t, FL.mix); placeIcon(MIX_M, q.lat, q.lon, 0, AC_R); MIX_M.rotateX(Math.PI / 2); ties.push({ p: [acp, MIX_M.position.clone()], c: MIXC, a: 0.9 });
    const pts = []; for (let j = 0; j <= 60; j++) { const tt = t * j / 60, qq = indPos(tt, mixErr(tt, k)); pts.push(llV(qq.lat, qq.lon, AC_R)); } trails.push({ p: pts, c: MIXC, a: 0.2, a1: 0.95 }); }
  FL.hyb = hybErr(t, k, S.outage ? OUTAGE : null);
  HYB_M.visible = S.gnss;
  if (S.gnss) { const q = indPos(t, FL.hyb); placeIcon(HYB_M, q.lat, q.lon, 0, AC_R); HYB_M.rotateX(Math.PI / 2); }
  tubeGeo(trails, TRAILS.geometry); tubeGeo(ties, TIES.geometry);
  schulerLines(p);
  dirty = true;
}

/* ---------- Schuler: Lot vom Erdmittelpunkt durch den wahren und den gerechneten Ort ---------- */
const VERT = tubes(2.4, { depthTest: false });
VERT.renderOrder = 20; GLOBE.add(VERT);
const PEND = new T.Group(); GLOBE.add(PEND);
mesh(new T.SphereGeometry(1.6, 20, 14), mStd('#1d6fe0', { emissive: new T.Color('#1d6fe0'), emissiveIntensity: 0.4, depthTest: false }), PEND).renderOrder = 21;
const CORE = mesh(new T.SphereGeometry(1.2, 16, 12), new T.MeshBasicMaterial({ color: new T.Color('#f2a516'), depthTest: false }), GLOBE); CORE.renderOrder = 21;
function schulerLines(p) {
  VERT.visible = PEND.visible = CORE.visible = S.vert;
  if (!S.vert) return;
  const q = indPos(S.ft, FL.mix || mixErr(S.ft, errK()));
  const a = llV(p.lat, p.lon, AC_R * 1.04), b = llV(q.lat, q.lon, AC_R * 1.04);
  tubeGeo([{ p: [V(0, 0, 0), a], c: '#ffffff', a: 0.9 }, { p: [V(0, 0, 0), b], c: MIXC, a: 0.95, dash: 30 }], VERT.geometry);
  PEND.position.copy(b.clone().multiplyScalar(0.55));
}

/* ---------- GNSS-Satelliten (24 auf 6 Bahnen, 55° geneigt, 12 h Umlauf) ---------- */
const SAT_R = RE * 26560 / 6371;
const SATS = [], SAT_G = group(GLOBE);
const satM = mStd('#e8eef7', { emissive: new T.Color('#a9cbff'), emissiveIntensity: 0.6 });
for (let pl = 0; pl < 6; pl++) for (let k = 0; k < 4; k++) {
  const s = group(SAT_G); mesh(new T.BoxGeometry(2.2, 2.2, 2.2), satM, s);
  mesh(new T.BoxGeometry(9, 0.2, 2.4), mStd('#24427a', { metalness: 0.5, roughness: 0.3 }), s);
  SATS.push({ s, raan: pl * 60 * DEG, m0: (k * 90 + pl * 15) * DEG });
}
const SAT_L = tubes(1.4, { depthTest: true }); GLOBE.add(SAT_L);
function satStep() {
  SAT_G.visible = SAT_L.visible = S.gnss;
  if (!S.gnss) return;
  const inc = 55 * DEG, t = S.ft, p = flightPos(t), acp = llV(p.lat, p.lon, AC_R), up = acp.clone().normalize(), L = [];
  for (const o of SATS) {
    const u = o.m0 + t / 11.967 * TAU, x = Math.cos(u), y = Math.sin(u);
    const v = V(x, y * Math.sin(inc), y * Math.cos(inc)).applyAxisAngle(V(0, 1, 0), o.raan);
    const sp = V(v.x, v.y, v.z).multiplyScalar(SAT_R); o.s.position.copy(sp); o.s.lookAt(0, 0, 0);
    const out = S.outage && t >= OUTAGE[0] && t <= OUTAGE[1];
    if (!out && sp.clone().sub(acp).normalize().dot(up) > 0.17) L.push({ p: [acp, sp], c: '#a9cbff', a: 0.55, dash: 40 });
  }
  tubeGeo(L, SAT_L.geometry);
}
function iconScale() {
  const s = camera.position.distanceTo(TRUE_AC.position) * 0.028;
  TRUE_AC.scale.setScalar(s * 1.2);
  for (const m of IRS_M) m.scale.setScalar(s * 0.9);
  MIX_M.scale.setScalar(s); HYB_M.scale.setScalar(s);
  for (const m of APTS) m.scale.setScalar(Math.min(1.4, camera.position.distanceTo(m.position) * 0.012));
}
