// Reiter Billows und Ride von aussen: die Wellen, das Flugzeug darin, Windpfeile. Alles in wahrer Grösse über den Alpen.
const WORLD = { x: 0, flow: 0, t: 0 }, PZ = 46, X0 = -5200, X1 = 5200;
const PFE = ['#e8590c', '#e8590c', '#e8590c', '#f2f5fa', '#1d6fe0', '#1d6fe0', '#1d6fe0'].map(c => arrow(c, 13)); PFE.forEach(a => { overScene.add(a); a.visible = false; a.userData.mat.emissiveIntensity = 1; });
const LADR = tubes(2.2); overScene.add(LADR); LADR.material.depthTest = false; LADR.renderOrder = 6; { const L = [{ p: [V(0, -HD, 0), V(0, HD, 0)], c: '#ffffff' }]; for (const y of [-HD, HD]) L.push({ p: [V(0, y, -40), V(0, y, 40)], c: '#ffffff' }); tubeGeo(L, LADR.geometry); }
const MODE = { eyes: 0, smoke: 1, wind: 2, cloud: 3 }, LVY = { in: 60, above: 1300, below: -1300 };
let GN = { g: 1, e: 0, w: 0 }, khF = 0;                                                                   // Last am Flugzeug, örtliche EDR, Vertikalwind (m/s)
// Luftfäden um das Flugzeug: in ruhiger Luft gerade Striche, in Turbulenz Schlaufen. Rot steigt, blau sinkt. Der Fahrtwind ist langsamer gezeigt.
const LUFT = (() => {
  const N = COARSE ? 110 : 170, K = 40, LX = 330, g = new T.InstancedBufferGeometry(), P = [], I = []; for (let i = 0; i <= K; i++) P.push(i / K, -1, 0, i / K, 1, 0); for (let i = 0; i < K; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  let sd = 9; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, A = new Float32Array(N * 4); for (let i = 0; i < N; i++) A.set([r(), lerp(-75, 75, r()), lerp(-150, 130, r()), r()], i * 4);
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.setAttribute('aF', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = N;
  const U = { uF: { value: 0 }, uE: { value: 0 }, uPx: { value: 0.001 }, uX: { value: 0 }, uY: { value: 0 } }, m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `attribute vec4 aF; uniform float uF, uE, uPx, uX, uY; varying float vA, vS, vW;
vec3 ab(float a){ vec3 d = vec3(0.0); float A = 7.5, L = 130.0; for (int i = 0; i < 3; i++) { float k = 6.2831853 / L, p = a * k + aF.z * k * 0.6 + aF.w * 5.0 * float(i + 1), q = a * k * 0.83 + aF.y * k * 0.9 + aF.w * 9.0; d += A * vec3(cos(p) * 0.9, sin(p), 0.8 * cos(q)); A *= 0.42; L *= 0.5; } return d; }
vec3 ort(float a, float x0){ return vec3(x0 + a, aF.y, aF.z) + ab(a + aF.x * 900.0) * uE; }
void main(){ float len = mix(75.0, 125.0, aF.w), c = (fract(aF.x - uF) - 0.5) * ${LX.toFixed(1)}, a = (position.x - 0.5) * len; vec3 o = ort(a, c), o2 = ort(a + 1.5, c); vS = position.y; vW = (o2.y - o.y) / 1.5; vec3 pl = vec3(uX, uY, 0.0); vec4 p = viewMatrix * vec4(o + pl, 1.0), q = viewMatrix * vec4(o2 + pl, 1.0);
  vec2 d = normalize(q.xy * -p.z - p.xy * -q.z + vec2(1e-6)); p.xy += vec2(-d.y, d.x) * position.y * (1.1 + 0.9 * uE) * uPx * -p.z * clamp(130.0 / -p.z, 0.55, 1.7); float frei = smoothstep(8.0, 22.0, max(length(o.yz) , abs(o.x) - 24.0)) * smoothstep(6.0, 16.0, max(abs(o.y) * 1.6, max(abs(o.z) - 19.0, abs(o.x) - 22.0)));
  vA = sin(position.x * 3.14159) * frei * smoothstep(0.5, 0.36, abs(c / ${LX.toFixed(1)})) * smoothstep(35.0, 95.0, -p.z) * (0.30 + 0.55 * uE); gl_Position = projectionMatrix * p; }`,
    fragmentShader: 'uniform float uE; varying float vA, vS, vW; void main(){ float a = vA * (1.0 - vS * vS * 0.8); if (a < 0.01) discard; vec3 c = mix(vec3(1.0), vW > 0.0 ? vec3(1.0, 0.30, 0.32) : vec3(0.16, 0.47, 1.0), smoothstep(0.03, 0.42, abs(vW))); gl_FragColor = vec4(c, a); }' }));
  m.frustumCulled = false; m.visible = false; overScene.add(m); let e = 0;
  return { m, set(on, x, y, edr, run, dt) { m.visible = on; if (!on) return; const z = smooth(edr, 0.05, 0.5); e = window.JET_STOP ? z : e + (z - e) * Math.min(1, dt * 1.5); U.uE.value = e; U.uF.value = (U.uF.value + run * 70 / LX) % 1; U.uX.value = x; U.uY.value = y; U.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; } };
})();
lichtEbene(scene); lichtEbene(jS);
const trace = []; let trT = 0;
const uDev = q => { const f = Math.round(khF), o = q.out[Math.min(f, q.out.length - 1)]; return o ? smooth(o.th, 1.4, 4.2) : 0; };   // wie weit die Wellen entwickelt sind
const turb = q => smooth(khF, 0, 1) * uDev(q) * smooth(khF, 38, 95);                                       // Zerfall in kleine Wirbel (Lehrwert, die Rechnung ist zweidimensional)
function shake(P, y, rot, roll, yaw) { const b = JS.bump(WORLD.t), c = JS.bump(WORLD.t * 0.83 + 40), g = JS.gPeak(GN.e); P.g.position.y = y + b * g * 7; P.g.rotation.set(c * g * 0.16 + (roll || 0), yaw || 0, (rot || 0) + JS.bump(WORLD.t * 0.9 + 11) * g * 0.035); return b * g; }
function placeAir(dt, now) {
  calc(); for (const m of VOLS) m.visible = false; const P = plane('a321'); if (P.g.parent !== scene) scene.add(P.g); planeLayer(P); P.g.visible = true; P.g.scale.setScalar(1); SUN.copy(SUN0); setDay(1, 0); skyU.uTop.value.set('#1f5cb4'); skyU.uHor.value.set('#cfe5f6'); skyU.uHazeC.value.set('#b4cfe9'); terrU.uVis.value = 135; terrU.uDay.value = 1; terrU.uLow.value = 0; terrU.uSnow.value = 0;
  const run = S.play ? dt : 0, V0 = JS.AC.V, U = BIL.U; WORLD.t += run; PFE.forEach(a => { a.visible = false; }); LADR.visible = false; U.uSl.value = 0;
  if (S.mode === 'billow') {
    const q = khWant(LY.ri); khF = khShow(q, S.tt.billow / 100 * (JS.KH.frames - 1)); GEO.alt = 10668; placeTerr(0); const pv = S.view === 'plane';
    WORLD.x += run * V0; if (WORLD.x > X1) WORLD.x = X0; const y0 = LVY[S.lvl]; U.uFlow.value = 0; U.uHalf.value = 7400; U.uZ0.value = -2600; U.uZ1.value = pv ? 2600 : 0; U.uNear.value = pv ? 170 : 1; U.uTb.value = turb(q); U.uWi.value = pv ? 1 : 0; U.uMode.value = MODE[S.see]; U.uOp.value = pv ? 0.22 : 1; BIL.m.visible = S.see !== 'eyes';
    const w = khW(WORLD.x, y0) * LY.dU / 2, near = Math.abs(y0) < 700 ? 1 : 0; GN.w = w; GN.e = near * LY.edr * uDev(q); const s = shake(P, y0 + w * 1.5, 2 * DEG); P.g.position.x = WORLD.x; P.g.position.z = pv ? 0 : PZ; LUFT.set(pv && S.see !== 'eyes' && S.see !== 'cloud', WORLD.x, y0, GN.e, run, dt); GN.g = 1 + JS.gust(w, 35000) + s; planeLife(P, dt, now);
    if (S.prof && !pv) { const k = 26; PFE.forEach((a, i) => { const y = (i - 3) * 130 - (i === 3 ? 0 : 0), u = Math.tanh(y / HD) * LY.dU / 2 * JS.KTS; a.set(V(-1500 - (u < 0 ? 0 : 0), y, 90), V(u < 0 ? -1 : 1, 0, 0), Math.max(1, Math.abs(u) * k)); a.visible = Math.abs(u) > 0.4; }); LADR.visible = true; LADR.position.set(-1500, 0, 90); }
  } else {
    const p = rNow(), q = khWant(0.08), n = q.out.length; khF = khShow(q, Math.min(n - 1, 52 + 16 * Math.sin(WORLD.t * 0.05))); WORLD.flow = (WORLD.flow + run * V0) % (LAM * 4000); GEO.alt = p.z * 1000; placeTerr(WORLD.flow % 90000); const e = p.edr, vis = smooth(e, 0.08, 0.32);
    U.uFlow.value = -WORLD.flow; U.uHalf.value = 7400; U.uZ0.value = -2600; U.uZ1.value = 2600; U.uNear.value = 200; U.uTb.value = 0.55; U.uWi.value = 1; U.uMode.value = MODE[S.seeR]; U.uOp.value = vis * 0.16; BIL.m.visible = S.seeR !== 'eyes' && vis > 0.01;
    GN.e = e * (0.82 + 0.18 * Math.sin(WORLD.t * 0.6)); GN.w = khW(WORLD.flow, 0) * vis * 7; const z1 = JS.rideAt(RD, Math.min(1, S.tt.ride / 100 + 0.004)), cl2 = clamp((z1.z - p.z) * 6, -0.05, 0.05), bk = S.way === 'turn' && RD.dec && p.u > RD.dec.u && Math.abs(z1.s - p.s) > 0.05 ? 0.2 : 0; const s = shake(P, 0, 2 * DEG + cl2, bk); P.g.position.x = 0; P.g.position.z = 0; LUFT.set(S.seeR !== 'eyes', 0, 0, e, run, dt); GN.g = 1 + s; planeLife(P, dt, now);
  }
  if (run) { trT += run; if (trT > 0.05) { trT = 0; trace.push([GN.g, GN.e]); if (trace.length > 400) trace.shift(); } }
}
