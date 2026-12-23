// Zeichen im Bild: Luftströmung als kurze Bahnen, treibende Körner in der Pilotensicht, Flugweg, Drift- und Windpfeil, Beschriftungen.
const K = { ok: '#17a35a', los: '#ee7d11', path: '#2f7cf0', red: '#d3214a', amb: '#e59a08', vio: '#7c3aed' };
let curF = flowOf({ k: 'h125', vi: 9, x: 0, z: 0, h: 3, vx: 0, vz: 0, wx: 0, wz: 0, T: 1 });
const flowNow = () => { const h = S.h, D = HK(), w = windV(V(0, 0, 0)); curF = flowOf({ k: S.k, vi: viH(S.k, S.mass, RHO[SITEOF(S.surf)]), x: h.x, z: h.z, h: Math.max(0, h.h - gH(SITEOF(S.surf), h.x, h.z)), vx: h.vx, vz: h.vz, wx: w.x, wz: w.z, T: Math.max(0.02, h.th) }); curF.D = D; return curF; };
const SEG_VS = `attribute vec3 iA; attribute vec3 iB; attribute vec4 iC; attribute vec2 iW; uniform vec2 uRes; uniform float uW; varying vec4 vC; varying float vE;
void main(){ vec4 a = projectionMatrix * modelViewMatrix * vec4(iA, 1.0), b = projectionMatrix * modelViewMatrix * vec4(iB, 1.0);
  if (a.w < 0.05 || b.w < 0.05) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; float l = length(d); d = l > 0.0001 ? d / l : vec2(1.0, 0.0); vec4 p = mix(a, b, position.y); float w = uW * mix(iW.x, iW.y, position.y);
  p.xy += (vec2(-d.y, d.x) * position.x * w + d * (position.y - 0.5) * 0.6) / uRes * p.w; vC = vec4(iC.rgb, iC.a * mix(iW.x, iW.y, position.y)); vE = position.x; gl_Position = p; }`;
const SEG_FS = 'varying vec4 vC; varying float vE; void main(){ float e = 1.0 - smoothstep(0.55, 1.0, abs(vE)); if (vC.a < 0.01) discard; gl_FragColor = vec4(vC.rgb, vC.a * e); }', airMats = [];
// Teilchen mit kurzer Spur (NH Punkte), bewegt mit velAt
class Spur {
  constructor(n, nh, w) {
    this.n = n; this.nh = nh; this.p = new Float32Array(n * 3); this.H = new Float32Array(n * nh * 3); this.a = new Float32Array(n); this.l = new Float32Array(n).fill(-1); this.q = new Uint8Array(n); this.R = rnd(977 + n); this.o = [0, 0, 0]; this.acc = 0; const N = n * (nh - 1), geo = new T.InstancedBufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (k, c) => { const b = new T.InstancedBufferAttribute(new Float32Array(N * c), c); b.setUsage(T.DynamicDrawUsage); geo.setAttribute(k, b); return b; }; this.A = at('iA', 3); this.B = at('iB', 3); this.C = at('iC', 4); this.W = at('iW', 2); geo.instanceCount = N;
    this.m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { uRes: { value: new T.Vector2(1, 1) }, uW: { value: w } }, vertexShader: SEG_VS, fragmentShader: SEG_FS, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); airMats.push(this.m.material); this.m.frustumCulled = false; this.m.renderOrder = 8; this.m.raycast = () => {}; scene.add(this.m);
  }
  reset() { this.l.fill(-1); }
  step(dt, seed, live, color) {
    const { n, nh, p, H } = this; this.acc += dt; const hop = this.acc > 0.05; if (hop) this.acc = 0;
    for (let i = 0; i < n; i++) {
      const j = i * 3, h = i * nh * 3; this.l[i] -= dt; this.a[i] += dt; if (this.l[i] <= 0 || !live(p[j], p[j + 1], p[j + 2])) { const s = seed(this.R); p[j] = s[0]; p[j + 1] = s[1]; p[j + 2] = s[2]; this.l[i] = (0.5 + 0.9 * this.R()) * (this.life || 2.6); this.a[i] = 0; this.q[i] = 0; for (let k = 0; k < nh; k++) { H[h + k * 3] = s[0]; H[h + k * 3 + 1] = s[1]; H[h + k * 3 + 2] = s[2]; } }
      if (dt > 0) { const y0 = p[j + 1]; velAt(curF, p[j], y0, p[j + 2], this.o); p[j] += this.o[0] * dt; p[j + 1] = Math.max(0.12, y0 + this.o[1] * dt); p[j + 2] += this.o[2] * dt; if (y0 > curF.H && p[j + 1] <= curF.H && Math.hypot(p[j] - curF.hx, p[j + 2] - curF.hz) < curF.R) this.q[i] = Math.min(3, this.q[i] + 1); }
      if (hop) H.copyWithin(h + 3, h, h + (nh - 1) * 3); H[h] = p[j]; H[h + 1] = p[j + 1]; H[h + 2] = p[j + 2];
      const c = color(i, p[j], p[j + 1], p[j + 2]), f = Math.min(1, this.a[i] * 4, this.l[i] * 3); for (let k = 0; k < nh - 1; k++) { const e = i * (nh - 1) + k, u = h + k * 3; this.A.array.set([H[u], H[u + 1], H[u + 2]], e * 3); this.B.array.set([H[u + 3], H[u + 4], H[u + 5]], e * 3); this.C.array.set([c[0], c[1], c[2], c[3] * f], e * 4); this.W.array.set([1 - k / (nh - 1), 1 - (k + 1) / (nh - 1)], e * 2); }
    }
    for (const b of [this.A, this.B, this.C, this.W]) b.needsUpdate = true;
  }
}
const AIRC = { down: [0.10, 0.40, 0.98], out: [0.16, 0.47, 0.66], re: [1, 0.42, 0] }, LUFT = new Spur(COARSE ? 220 : 420, 9, 3.4), KORN = new Spur(COARSE ? 90 : 170, 4, 1.5); KORN.life = 1.2; let airV = '';
const _ur = V(1, 0, 0), _oC = [0, 0, 0, 0];
function luftStep(dt) {
  const F = curF, on = S.air && S.view !== 'pilot' && S.view !== 'top', R = F.R; LUFT.m.visible = on; if (on) {
    if (S.view === 'side') _ur.set(1, 0, 0); else { _ur.set(1, 0, 0).applyQuaternion(camera.quaternion); _ur.y = 0; _ur.normalize(); }
    const k = S.view + S.k + S.kind; if (k !== airV) { airV = k; LUFT.reset(); for (let i = 0; i < 40; i++) LUFT.step(0.05, sd, lv, () => _oC); }
    LUFT.step(dt, sd, lv, (i, x, y, z) => { const c = LUFT.q[i] > 1 ? AIRC.re : y < F.H && Math.hypot(x - F.hx, z - F.hz) < R * 1.1 ? AIRC.down : AIRC.out; _oC[0] = c[0]; _oC[1] = c[1]; _oC[2] = c[2]; _oC[3] = 0.95; return _oC; });
  }
  function sd(r) { const a = r(), u = (a < 0.62 ? (2 * r() - 1) * 1.15 : (2 * r() - 1) * 2.6) * R, y = a < 0.62 ? F.H + r() * 1.4 * R : 0.2 + r() * 1.6 * R, w = (r() - 0.5) * 0.5; return [F.hx + _ur.x * u - _ur.z * w, y, F.hz + _ur.z * u + _ur.x * w]; }
  function lv(x, y, z) { return Math.hypot(x - F.hx, z - F.hz) < 3.6 * R && y < F.H + 1.7 * R; }
  const kn = S.view === 'pilot' && CL.on; KORN.m.visible = kn; if (kn) { const e = camera.position, g = gridOf(S.k), hl = CLU.uHell.value, dl2 = CLU.uDunk.value; const d = r => { const a = (r() - 0.5) * 2.6 - S.h.psi + 0, q = 3 + 10 * r(), x = e.x + q * Math.cos(a), z = e.z + q * Math.sin(a); return [x, Math.max(0.15, e.y + (r() - 0.7) * 0.6 * q), z]; }; KORN.step(dt, d, (x, y, z) => Math.hypot(x - e.x, z - e.z) < 13, (i, x, y, z) => { const b = prob(g, x, y, z), m = i % 3 ? hl : dl2; _oC[0] = m.r * 0.9; _oC[1] = m.g * 0.9; _oC[2] = m.b * 0.92; _oC[3] = clamp(b * 2.4, 0, 0.7); return _oC; }); }
}
// Dichte (1/m) in der gezeichneten Wolke
const prob = (g, x, y, z) => { const a = Math.round((x - g.x0) / g.c - 0.5), b = Math.max(0, Math.round(y / g.cy - 0.5)), e = Math.round((z - g.z0) / g.c - 0.5); if (a < 0 || e < 0 || b >= NY || a >= NX || e >= NZ) return 0; const v = CL.d[(e * NY + b) * NX + a] / 255; return v * v * BMAX; };
/* ---------- Flugweg: blau, rot ohne Bezug; Ring, wo der Bezug verloren ging ---------- */
const WEG = tubes(4.2); WEG.renderOrder = 9; scene.add(WEG); let wegKey = ''; const pathOn = () => S.path && !S.ask && !S.hand && S.view !== 'pilot' && S.kind !== 'hold';
function wegSync() {
  WEG.visible = pathOn(); const k = FL_KEY; if (!WEG.visible || k === wegKey) return; wegKey = k; const R = FL, L = []; let P = [], st = null; const y = 1.4;
  for (let i = 0; i < R.n; i += 3) { const bad = R.tr[i] < 0.05 && R.h[i] < 16 && R.PH[i] !== 'climb', p = V(R.x[i], R.h[i] + y, R.z[i]); if (st !== null && bad !== st) { P.push(p); L.push({ p: P, c: st ? K.red : K.path }); P = []; } st = bad; if (!P.length || P[P.length - 1].distanceTo(p) > 0.3) P.push(p); } if (P.length > 1) L.push({ p: P, c: st ? K.red : K.path }); tubeGeo(L.filter(l => l.p.length > 1), WEG.geometry);
}
/* ---------- Pfeile: Drift (rot) am Boden, Wind ---------- */
const DRI = arrow(K.red, 0.12), WIN = arrow('#1d6fe0', 0.16); scene.add(DRI, WIN); for (const [a, c] of [[DRI, K.red], [WIN, '#1d6fe0']]) { const b = new T.MeshBasicMaterial({ color: lin(c), fog: false }); a.traverse(m => { if (m.isMesh) m.material = b; }); a.traverse(m => { if (m.isMesh) { m.raycast = () => {}; m.renderOrder = 9; m.material.toneMapped = false; m.material.depthTest = false; m.material.transparent = true; } }); }
function pfeile() {
  const h = S.h, v = Math.abs(h.vz), low = h.h < 5 && lebt(), on = low && v > 0.18 && S.view !== 'pilot' && !S.ask && h.ph !== 'app'; DRI.visible = on; if (on) DRI.set(V(h.x, h.h + 0.5, h.z + Math.sign(h.vz) * (HK().spur + 0.6)), V(0, 0, Math.sign(h.vz)), 1.2 + v * 2.2);
  const w = windV(V(0, 0, 0)), W = w.length(), o = W > 0.5 && S.view !== 'pilot' && S.view !== 'ground' && !S.ask; WIN.visible = o; if (o) { const s = HK().R / 5.35, d = w.clone().normalize(); WIN.set(d.clone().multiplyScalar(-13 * s).add(V(h.x * 0.6, 5.5 * s, h.z)), d, (2 + W * 0.45) * s); }
}
/* ---------- Beschriftungen ---------- */
const near = d => camera.position.distanceTo(HP0) < d, aussen = () => S.view !== 'pilot', clo = () => CL.on && aussen() && !S.ask, sH = () => HK().R / 5.35;
label('Reference', '', '#d3214a', () => refP().add(V(0, snow() ? 1.2 : 0.7, 0)), () => S.kind !== 'flat' && (aussen() ? near(90) : S.h.tr > 0.12) && !(S.kind === 'hold' && S.air), 1);
label('Blown clear', '', '#5a7ca0', () => V(HP0.x - 4 * sH(), 0.1, HP0.z + 5 * sH()), () => aussen() && snow() && S.surf !== 'crust' && S.kind === 'high' && S.h.ph === 'sink', 3);
label('Air again through the rotor', '', '#ff6a00', () => V(HP0.x - curF.rc, curF.yc + 2.2 * sH(), HP0.z), () => S.air && S.view === 'side' && curF.kr > 0.35 && S.kind === 'hold', 2);
label('Ground jet', '', '#2979a8', () => V(HP0.x + 2.5 * curF.R, 0.8, HP0.z), () => S.air && S.view === 'side' && S.kind === 'hold' && curF.U > 5, 2);
label('Downwash', '', '#1a66fa', () => V(HP0.x + 0.55 * curF.R, curF.H * 0.6 + 0.6, HP0.z), () => S.air && S.view === 'side' && S.kind === 'hold' && S.kt < 12, 3);
label('Drift', '', K.red, () => DRI.position.clone().add(V(0, 0.7, Math.sign(S.h.vz) * 1.6)), () => DRI.visible, 1);
label('Wind', '', '#1d6fe0', () => WIN.position.clone().add(V(0, 0.8, 0)), () => WIN.visible, 2);
label('Rising snow slope', '', '#5a6b80', () => { const x = Math.max(330, S.h.x + 60); return V(x, slopeH(x, 0) + 2, 0); }, () => S.kind === 'flat' && aussen() && S.light === 'sun', 2);
function zeichenStep(dt) { flowNow(); luftStep(dt); wegSync(); pfeile(); }
