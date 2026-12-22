// Reiter Flight und Storm: die 777-9 auf dem Grosskreis ab Zürich, Wand aus Dosisleistung über der Strecke, Sonne mit Flare,
// Protonen auf dem Weg zur Erde, Plasmawolke (CME) und Forbush-Abfall.
const ACS = 0.0021, plane = TWIN.root; plane.scale.setScalar(ACS); scene.add(plane);
const FLARE = () => S.sroute === 'LAX' ? 4 : 3;          // Stunden nach dem Start
const curR = () => S.mode === 'storm' ? S.sroute : S.route;
const fopt = () => S.mode === 'storm' ? { fl: 370, sun: S.sun, storm: FLARE(), resp: S.resp } : { fl: S.ffl, sun: S.sun };
const F = { cur: null, key: '', cmp: {} }, WX = 0.16;   // Höhe der Wand: Einheiten je µSv/h

/* ---------- Wand ---------- */
const wallU = { uS: { value: 0 }, uOp: { value: 1 } };
const wall = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: wallU, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'attribute vec3 aC; attribute vec2 aQ; varying vec3 vC; varying vec2 vQ; void main(){ vC = aC; vQ = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float uS; uniform float uOp; varying vec3 vC; varying vec2 vQ; void main(){ float on = 1.0 - smoothstep(uS, uS + 0.004, vQ.x); float top = smoothstep(0.93, 0.97, vQ.y); gl_FragColor = vec4(mix(vC, vec3(1.0), top * 0.35), mix(0.17, 0.78, on) * mix(0.75, 1.0, vQ.y) + top * mix(0.2, 0.25, on)); gl_FragColor.a *= uOp; }' }));
wall.frustumCulled = false; wall.renderOrder = 4; scene.add(wall);
let pathM = null, endLb = {};
// Höhe der Wand: linear bis 10 µSv/h, darüber gestaucht (der Sturm würde sonst aus dem Bild wachsen)
const wallH = d => (d <= 10 ? d : 10 + (d - 10) * 0.28) * WX;
function buildFlight() {
  const k = curR(), o = fopt(), key = k + JSON.stringify(o); if (F.key === key) return; F.key = key; F.cur = flight(k, o, 480);
  const L = F.cur.L, n = L.length, P = new Float32Array(n * 6), C = new Float32Array(n * 6), Q = new Float32Array(n * 4), I = [], c = new T.Color(), pts = [];
  L.forEach((s, i) => { const v = vOf(s.ll), r0 = RE + 0.012, r1 = RE + 0.012 + wallH(s.d); P.set([v[0] * r0, v[1] * r0, v[2] * r0, v[0] * r1, v[1] * r1, v[2] * r1], i * 6); doseCol(s.d, c); C.set([c.r, c.g, c.b, c.r, c.g, c.b], i * 6); Q.set([s.h / F.cur.T, 0, s.h / F.cur.T, 1], i * 4); if (i) { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } pts.push(posOf(s.ll, 4000)); });
  const g = wall.geometry; g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aC', new T.BufferAttribute(C, 3)); g.setAttribute('aQ', new T.BufferAttribute(Q, 2)); g.setIndex(I);
  if (pathM) { scene.remove(pathM); pathM.geometry.dispose(); SEGS.splice(SEGS.indexOf(pathM), 1); } pathM = lineMesh([{ p: pts, c: '#ffffff', w: 1.6 }], { op: 0.9 });
  F.cmp = {};
  if (S.mode === 'storm') for (const r of ['stay', 'down', 'south']) F.cmp[r] = flight(k, Object.assign(fopt(), { resp: r }), 480);
}
const inF = () => S.mode === 'flight' || S.mode === 'storm' && S.sub === 'flight';

/* ---------- Zeit ---------- */
// Flug: 4 s je Stunde, ganzer Flug. Sturm: 8 s je Stunde, von 30 min vor bis 3,5 h nach dem Flare. Tage: 3 s je Tag, 8 Tage
const TB = () => S.mode === 'flight' ? { k: 4, h0: 0, T: ROUTES[S.route].T } : S.sub === 'days' ? { k: 3, h0: 0, T: 8 } : { k: 8, h0: FLARE() - 0.5, T: 4 };
const runT = () => S.mode === 'flight' || S.mode === 'storm' ? TB().T * TB().k : 0;
const nowH = () => TB().h0 + S.t / TB().k;
let curSt = null; const _u = V(0, 0, 0), _f = V(0, 0, 0), _r = V(0, 0, 0), _m = new T.Matrix4();
function placeFlight(dt, now) {
  const on = inF(); wall.visible = plane.visible = on; if (pathM) pathM.visible = on; acHalo.visible = false;
  if (S.mode === 'storm' && S.sub === 'days') S.day = nowH(); if (!on) { if (S.mode === 'storm') curSt = null; return; }
  buildFlight(); const k = curR(), o = fopt(), h = nowH(), st = curSt = stateAt(k, h, o), nx = stateAt(k, Math.min(F.cur.T, h + 0.02), o), pv = stateAt(k, Math.max(0, h - 0.02), o);
  const i = clamp(h / F.cur.T, 0, 1) * 480, a = Math.floor(i), b = Math.min(480, a + 1); st.sum = lerp(F.cur.L[a].sum, F.cur.L[b].sum, i - a); wallU.uS.value = h / F.cur.T; wallU.uOp.value = S.view === 'chase' ? 0.3 : 1;
  posOf(st.ll, st.ft, plane.position); _u.copy(plane.position).normalize(); plane.position.addScaledVector(_u, 0.02); st.tr = courseOf(pv.ll, nx.ll);
  _f.copy(dirOf(st.ll, st.tr)).addScaledVector(_u, clamp((altU(nx.ft) - altU(pv.ft)) * 20, -0.16, 0.16)).normalize(); _r.crossVectors(_f, _u).normalize();
  _m.makeBasis(_f, V(0, 0, 0).crossVectors(_r, _f), _r); plane.quaternion.setFromRotationMatrix(_m); plane.updateMatrixWorld();
  TWIN.gear(1 - smooth(st.ft, 1500, 3000)); TWIN.spin(dt); TWIN.lights(now / 1000);
  const q = smooth(camera.position.distanceTo(plane.position), 1, 2.5); if (q > 0.01 && !behindEarth(plane.position)) { acHalo.visible = true; acHalo.position.copy(plane.position); acHalo.material.opacity = q; }
}
const acHalo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.55)'); r.addColorStop(0.25, 'rgba(175,212,255,0.25)'); r.addColorStop(1, 'rgba(110,170,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 38, 0, TAU); g.stroke();
  const h = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: false })); h.renderOrder = 9; h.scale.set(0.042, 0.042, 1); scene.add(h); return h; })();

/* ---------- Sonne, Flare, Protonen, Plasmawolke ---------- */
const SUND = 150, SUNR = 11, sunPos = sunDir.clone().multiplyScalar(SUND), sunG = new T.Group(); sunG.position.copy(sunPos); scene.add(sunG);
const NOISE = `float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n3(p); p = p * 2.07 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }`;
const toE = sunDir.clone().negate(), spot = toE.clone().addScaledVector(V(0, 1, 0), 0.42).addScaledVector(V(0, 0, 0).crossVectors(toE, V(0, 1, 0)).normalize(), 0.3).normalize();
const sunU = { uT: { value: 0 }, uFl: { value: 0 }, uSpot: { value: spot } };
sunG.add(new T.Mesh(new T.SphereGeometry(SUNR, 96, 64), new T.ShaderMaterial({ uniforms: sunU, vertexShader: 'varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform float uT; uniform float uFl; uniform vec3 uSpot; varying vec3 vN; varying vec3 vW; ${NOISE}
void main(){ float mu = max(dot(vN, normalize(cameraPosition - vW)), 0.0); float g = fbm(vN * 9.0 + uT * 0.05), k = fbm(vN * 34.0 - uT * 0.04); vec3 c = mix(vec3(1.0, 0.42, 0.06), vec3(1.0, 0.86, 0.42), clamp(g * 0.9 + k * 0.5 - 0.15, 0.0, 1.0)); c *= 0.55 + 0.6 * pow(mu, 0.5);
  float a = dot(vN, uSpot), sp = smoothstep(0.985, 0.994, a + (k - 0.5) * 0.012); c = mix(c, vec3(0.30, 0.10, 0.02), sp * (1.0 - uFl) * 0.85); c += vec3(1.0, 0.95, 0.85) * uFl * smoothstep(0.95, 0.995, a + (g - 0.5) * 0.03) * 2.2; gl_FragColor = vec4(c, 1.0); }` })));
const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,235,190,0.6)'); r.addColorStop(0.4, 'rgba(255,190,110,0.16)'); r.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); })();
const mkGlow = (s, c, p) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.scale.setScalar(s); if (p) m.position.copy(p); sunG.add(m); return m; };
mkGlow(SUNR * 6, '#ffb060'); const flash = mkGlow(1, '#ffffff', spot.clone().multiplyScalar(SUNR * 1.06));
// Protonen: gekrümmte Bahnen von der Sonne zur Erde (schematisch, nicht massstäblich)
const beam = (() => {
  const segs = [], side = V(0, 0, 0).crossVectors(sunDir, V(0, 1, 0)).normalize(), upv = V(0, 0, 0).crossVectors(side, sunDir);
  for (let i = 0; i < 170; i++) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 15, e = side.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(upv, Math.sin(a) * r), s = spot.clone().multiplyScalar(SUNR * 1.03).add(sunPos), bend = 13 + rnd() * 7;
    let prev = s, t = rnd() * 6; for (let k = 1; k <= 26; k++) { const u = k / 26, p = s.clone().lerp(e, u).addScaledVector(side, -Math.sin(u * Math.PI) * bend); if (p.length() < RE * 1.01) break; segs.push([prev.x, prev.y, prev.z, p.x, p.y, p.z, t, t + 0.085, '#ffd9a0', 1.8, rnd()]); prev = p; t += 0.085; }
  }
  return segMesh(segs, { loop: 6, fade: 0.35 });
})();
// Plasmawolke: mehrere Schalen mit Rauschen, die sich von der Sonne lösen; keine Kugeln, nur ausgefranste Dichte
const cmeU = { uT: { value: 0 }, uA: { value: 0 }, uAx: { value: toE } }, cme = new T.Group(); sunG.add(cme);
for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.SphereGeometry(1 - i * 0.035, 96, 64), new T.ShaderMaterial({ uniforms: Object.assign({ uI: { value: i } }, cmeU), transparent: true, depthWrite: false, side: T.DoubleSide, depthTest: false, blending: T.AdditiveBlending, vertexShader: 'varying vec3 vN; void main(){ vN = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uT; uniform float uA; uniform float uI; uniform vec3 uAx; varying vec3 vN; ${NOISE} void main(){ float a = dot(vN, uAx), n = fbm(vN * 5.5 + vec3(uI * 0.33, uT * 0.03, 0.0)); float e = smoothstep(0.87, 0.985, a + (n - 0.5) * 0.16), f = smoothstep(0.40, 0.78, n + 0.10 * a); gl_FragColor = vec4(mix(vec3(1.0, 0.42, 0.16), vec3(1.0, 0.80, 0.52), f), e * f * uA * 0.16); }` })); m.renderOrder = 6; cme.add(m); }
let stormClock = 0;
function placeSun(dt) {
  const on = S.mode === 'storm', days = S.sub === 'days', q = on ? days ? S.day * 24 : curSt ? curSt.h - FLARE() : 0 : -9; stormClock += dt;
  sunG.visible = on; sunU.uT.value = stormClock; const fl = on ? days ? Math.exp(-S.day / 0.12) : q < 0 ? 0 : smooth(q, 0, 0.04) * Math.exp(-q / 0.7) : 0; sunU.uFl.value = fl; flash.material.opacity = fl; flash.scale.setScalar(6 + 30 * fl);
  const b = on ? days ? smooth(S.day, 0, 0.05) * Math.exp(-S.day / 0.25) : stormT(Math.max(0, q + 0.06)) : 0; beam.visible = b > 0.02; beam.U.uT.value = stormClock; beam.U.uKeep.value = b; beam.U.uOp.value = 0.3 + 0.7 * b;
  const c = on && days ? S.day : -1, R = SUNR * 0.9 + (SUND - SUNR * 0.9) * clamp(c / FB.day, 0, 2); cme.visible = c > 0.02 && c < 4; cme.scale.setScalar(R); cmeU.uT.value = stormClock; cmeU.uA.value = smooth(c, 0.02, 0.25) * (1 - smooth(c, 2.1, 2.9));
}
const inSt = () => S.mode === 'storm', AP = (get, o) => mkLabel('', 'ap', get, Object.assign({ pr: 2, c: '#ffffff' }, o));
const depLb = AP(() => posOf(ZRH, 0), { show: inF }), arrLb = AP(() => posOf(ROUTES[curR()].ll, 0), { show: inF }); depLb.html = ''; setLabel(depLb, 'Zürich');
const acLb = mkLabel('', 'ac', () => plane.position.clone().addScaledVector(_u, 0.02), { pr: 0, show: () => inF() && S.view !== 'sun' });
const sunLb = mkLabel('Solar flare', 'tag', () => spot.clone().multiplyScalar(SUNR * 1.1).add(sunPos), { pr: 1, c: '#ffb340', show: () => inSt() && sunU.uFl.value > 0.05 });
const prLb = mkLabel('Protons<small>10 min after the flare</small>', 'tag', () => sunPos.clone().multiplyScalar(0.45), { pr: 2, c: '#ffd9a0', show: () => inSt() && S.view === 'sun' && beam.U.uKeep.value > 0.15 });
const cmeLb = mkLabel('Plasma cloud (CME)', 'tag', () => sunPos.clone().addScaledVector(toE, cme.scale.x), { pr: 1, c: '#ff8a4a', show: () => inSt() && S.sub === 'days' && S.day > 0.3 && S.day < 2 });
const earthLb = mkLabel('Earth', 'tag', () => V(0, RE * 1.05, 0), { pr: 3, c: '#5b9dff', show: () => inSt() && S.view === 'sun' });
