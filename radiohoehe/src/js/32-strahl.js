// Das Funksignal: Kegel nach unten (gesendet) und nach oben (Echo), gefärbt nach der Frequenz. Weil der Sender seine Frequenz laufend
// ändert, trägt das Echo eine ältere Farbe als das, was gerade gesendet wird. Dazu Höhenlinie, Auftreffkreis, Umwege des Echos und 5G.
const FC = ['#ff9d00', '#ff4f8b', '#3d7bff'];                 // tiefste, mittlere, höchste Frequenz
const FCV = FC.map(c => new T.Color(c));
const fCol = u => (u < 0.5 ? FCV[0].clone().lerp(FCV[1], u * 2) : FCV[1].clone().lerp(FCV[2], u * 2 - 1));
const SW = { u: 0.1, T: 9 };                                  // Stand der Schwingung, sichtbare Dauer einer Schwingung in s
const BEAM_VS = 'uniform float uL; varying float vD; void main(){ vD = length(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position * uL, 1.0); }';
const BEAM_FS = `uniform float uH; uniform float uL; uniform float uU; uniform float uK; uniform float uUp; uniform float uRing; uniform float uA; uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; varying float vD;
void main(){
  float s = vD * uL / uH; if (s > 1.35) discard;                                   // s = Weg in Höhen
  float way = uUp > 0.5 ? 2.0 - min(s, 1.0) : min(s, 1.0);
  float u = fract(uU - uK * way * 0.5), f = u < 0.5 ? u * 2.0 : 2.0 - 2.0 * u;      // Frequenz, die hier gerade vorbeikommt
  vec3 c = f < 0.5 ? mix(uC0, uC1, f * 2.0) : mix(uC1, uC2, f * 2.0 - 1.0);
  float r = fract(way * 5.0 - uRing), ring = smoothstep(0.0, 0.12, r) * (1.0 - smoothstep(0.3, 0.55, r));
  float a = uA * (0.42 + 0.95 * ring) * smoothstep(0.0, 0.03, s) * (1.0 - smoothstep(1.02, 1.35, s));
  gl_FragColor = vec4(mix(c, vec3(1.0), 0.18 * ring), a);
}`;
function beamMesh(half, up, a) {
  const n = 48, m = 28, pos = [], uv = [], ix = [];           // Kegelmantel mit runder Kappe: Kugelausschnitt vom Radius 1
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const r = j / m, t = half * DEG, p = i / n * TAU; pos.push(r * Math.sin(t) * Math.cos(p), -r * Math.cos(t), r * Math.sin(t) * Math.sin(p)); uv.push(i / n, r); if (i < n && j < m) { const q = j * (n + 1) + i; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const M0 = new T.ShaderMaterial({ uniforms: { uH: { value: 1 }, uL: { value: 1 }, uU: { value: 0 }, uK: { value: 0 }, uUp: { value: up ? 1 : 0 }, uRing: { value: 0 }, uA: { value: a }, uC0: { value: FCV[0] }, uC1: { value: FCV[1] }, uC2: { value: FCV[2] } }, vertexShader: BEAM_VS, fragmentShader: BEAM_FS, transparent: true, depthWrite: false, side: T.DoubleSide });
  const o = mesh(g, M0, scene); o.frustumCulled = false; o.renderOrder = up ? 9 : 8; o.raycast = () => {}; return o;
}
const DOWN = beamMesh(25, false, 0.3), BACK = beamMesh(8, true, 0.6);
const LINES = tubes(3), DASH = tubes(3), AREA = tubes(3); for (const m of [LINES, DASH, AREA]) { m.renderOrder = 10; scene.add(m); }
const GN = tubes(2.4); GN.renderOrder = 10; scene.add(GN);
let ringT = 0; const EP = V(0, 0, 0);                         // gezeichneter Auftreffpunkt
const onGround = (x, z, r) => [...Array(56)].map((_, i) => { const a = i / 56 * TAU, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; return V(X, groundY(X, Z) + 0.0012 + W.cover(X, Z) * 0.9 + (S.scn === 'probe' ? 0.0002 : 0), Z); });
const F_ = { sent: 0, got: 0 };                               // Frequenzen gerade jetzt, 0 … 1
function drawBeam(dt) {
  const a = S.ac, e = a.e, on = S.beam && OWN.visible && !!e && a.ph !== 'roll' && !(S.quiz && S.quiz.type === 'sig');
  SW.u = (SW.u + dt / SW.T) % 1; const hk = tauVis(Math.max(0, a.ra || 0)); F_.sent = tri(SW.u); F_.got = tri(SW.u - hk);
  for (const q of ANTS) q.mat.color.copy(q.n === 1 && on ? fCol(q.k === 't' ? F_.sent : F_.got) : new T.Color('#9aa6b4'));
  DOWN.visible = BACK.visible = on; mastG.visible = S.g5; SNOWM.visible = S.scn === 'probe' && S.snow > 0;
  if (SNOWM.visible) { SNOWM.position.set(a.x, groundY(a.x, a.z), a.z); SNOWM.scale.y = S.snow / 1000; }
  const L = [], D = [];
  if (on) {
    const t = antW(0), r = antW(1), m = t.clone().lerp(r, 0.5), gx = m.x + e.dx, gz = m.z + e.dz, gy = OWN.scale.x > 1.01 ? groundY(gx, gz) + W.cover(gx, gz) : e.y, H = Math.max(0.0004, t.distanceTo(V(gx, gy, gz))); ringT += dt * clamp(0.32 * Math.pow(0.3 / H, 0.25), 0.25, 1.1);
    for (const [q, p] of [[DOWN, t], [BACK, r]]) { q.position.copy(p); q.quaternion.copy(OWN.quaternion); const u = q.material.uniforms; u.uH.value = H; u.uL.value = H * 1.35; u.uU.value = SW.u; u.uK.value = hk; u.uRing.value = ringT % 1; }
    DOWN.material.uniforms.uA.value = S.view === 'chase' ? 0.2 : 0.3;
    const ep = V(gx, gy + 0.0004, gz); EP.copy(ep); if (S.view !== 'ant') L.push({ p: [m, ep], c: '#ffffff', a: 0.95 });
    L.push({ p: onGround(m.x, m.z, Math.min(1.2, H * Math.tan(25 * DEG))), c: '#ffd27a', a: 0.7, closed: true });
    if (S.scn === 'probe' && S.err === 'leak') D.push({ p: [antW(0), antW(0).lerp(antW(1), 0.5).add(V(0, -0.0006 * OWN.scale.x, 0)), antW(1)], c: '#ff3b4e' });
    if (S.scn === 'probe' && S.err === 'double') { const w = 0.012 * OWN.scale.x, g = V(ep.x, ep.y, ep.z), up = m.clone(); D.push({ p: [t, g.clone().add(V(-w * 0.6, 0, 0)), up.clone().add(V(-w, 0, 0)), g.clone().add(V(-w * 1.5, 0, 0)), r], c: '#ff2742' }); }
  }
  tubeGeo(L, LINES.geometry); tubeGeo(D, DASH.geometry);
  const G = []; if (S.g5) { const m = mastTop(); for (const [dx, dy] of [[6, 1.1], [6, 0.35], [-5, 0.6]]) G.push({ p: seg(m, m.clone().add(V(dx * 0.25, dy * 0.12, -0.05)), 2), c: '#ff5a5a', a: 0.7, a1: 0, dash: 9 }); if (on && a.d < 5.2 && a.d > 0.6) G.push({ p: seg(m, antW(1), 2), c: '#ff3b4e', a: 1, dash: 16 }); } tubeGeo(G, GN.geometry);
}
// Radio altimeter operating area: 300 m vor der Schwelle, 60 m beidseits
{ const p = [], x0 = THR27.x, x1 = THR27.x + RAOA.len, h = RAOA.half, y = (x, z) => V(x, Math.max(hAt(x, z), THR_EL) + 0.0018, z); for (let i = 0; i <= 12; i++) p.push(y(lerp(x0, x1, i / 12), -h)); for (let i = 1; i <= 6; i++) p.push(y(x1, lerp(-h, h, i / 6))); for (let i = 1; i <= 12; i++) p.push(y(lerp(x1, x0, i / 12), h)); tubeGeo([{ p, c: '#22c55e', closed: true }], AREA.geometry); }
const AREAF = (() => { const g = new T.PlaneGeometry(RAOA.len, RAOA.half * 2); g.rotateX(-Math.PI / 2); const m = mesh(g, new T.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.25, depthWrite: false }), scene, [THR27.x + RAOA.len / 2, THR_EL + 0.0014, 0]); m.renderOrder = 2; m.raycast = () => {}; return m; })();
