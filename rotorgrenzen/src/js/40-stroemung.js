// Luftströmung um einen Rotor. Der Rotor gibt laufend Randwirbel ab (Ringe). Jeder Ring wandert mit der halben bis ganzen induzierten Geschwindigkeit
// nach unten und mit der Anströmung mit: im Schwebeflug nach unten weg, im Vorwärtsflug nach hinten, im Wirbelring bleiben sie an der Scheibe hängen.
// Aus den Ringen entsteht das Geschwindigkeitsfeld (Wirbelpaar je Ring in der Schnittebene), geeicht auf die gerechnete mittlere Durchströmung.
// Luftteilchen folgen diesem Feld. Orange: Luft, die schon einmal durch den Rotor ging. Das Feld ist ein Lehrbild, keine Strömungsrechnung (CFD).
const NP = 12, AIRC = { down: '#1f6fff', up: '#ffffff', re: '#ff6a00' };
const SEG_VS = `attribute vec3 iA; attribute vec3 iB; attribute vec4 iC; attribute vec2 iW; uniform vec2 uRes; uniform float uW; varying vec4 vC; varying float vE;
void main(){ vec4 a = projectionMatrix * modelViewMatrix * vec4(iA, 1.0), b = projectionMatrix * modelViewMatrix * vec4(iB, 1.0);
  if (a.w < 0.05 || b.w < 0.05) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; float l = length(d); d = l > 0.0001 ? d / l : vec2(1.0, 0.0); vec4 p = mix(a, b, position.y); float w = uW * mix(iW.x, iW.y, position.y);
  p.xy += (vec2(-d.y, d.x) * position.x * w + d * (position.y - 0.5) * 0.6) / uRes * p.w; vC = vec4(iC.rgb, iC.a * mix(iW.x, iW.y, position.y)); vE = position.x; gl_Position = p; }`;
const SEG_FS = 'varying vec4 vC; varying float vE; void main(){ float e = 1.0 - smoothstep(0.55, 1.0, abs(vE)); if (vC.a < 0.01) discard; gl_FragColor = vec4(vC.rgb, vC.a * e); }';
const airMats = [];
class Strom {
  constructor(n, a, o) {
    this.n = n; this.a = a; this.o = Object.assign({ w: 3.2, life: 3.6, box: [2.6, 1.5, -3.1], nr: 26, tau: 1.5 }, o); this.p = new Float32Array(n * 3); this.H = new Float32Array(n * NP * 3); this.age = new Float32Array(n); this.life = new Float32Array(n); this.pass = new Uint8Array(n); this.y0 = new Float32Array(n); this.vn = new Float32Array(n);
    this.rings = []; this.k = 1; this.tE = 0; this.tH = 0; this.R = rnd(4242 + n); this.g = group(scene); this.t = 0; this.fresh = true;
    const N = n * (NP - 1), geo = new T.InstancedBufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (k, c) => { const b = new T.InstancedBufferAttribute(new Float32Array(N * c), c); b.setUsage(T.DynamicDrawUsage); geo.setAttribute(k, b); return b; }; this.A = at('iA', 3); this.B = at('iB', 3); this.C = at('iC', 4); this.W = at('iW', 2); geo.instanceCount = N;
    this.mat = new T.ShaderMaterial({ uniforms: { uRes: { value: new T.Vector2(1, 1) }, uW: { value: this.o.w } }, vertexShader: SEG_VS, fragmentShader: SEG_FS, transparent: true, depthWrite: false, side: T.DoubleSide }); airMats.push(this.mat);
    this.m = new T.Mesh(geo, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.raycast = () => {}; this.g.add(this.m);
    // Randwirbel als dünne Ringe
    const tg = new T.TorusGeometry(1, o && o.tube || 0.012, 8, 72); tg.rotateX(PI / 2); this.tm = [...Array(this.o.nr)].map(() => { const m = new T.Mesh(tg, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.visible = false; m.renderOrder = 5; m.raycast = () => {}; this.g.add(m); return m; });
    this.free = V(0, 0, 0); this.ax = V(0, 1, 0); this.vi = 7.5; this.I = 0; this.u = V(1, 0, 0); this.gy = -1e9; this.out = V(0, 0, 0); this.cols = {}; this.farben(false);
  }
  farben(d) { const c = k => { const q = new T.Color(k); return [q.r, q.g, q.b]; }; this.cols = { down: c(d ? '#4f9bff' : AIRC.down), up: c(d ? '#dfeaf7' : AIRC.up), re: c(d ? '#ff8a2a' : AIRC.re) }; }
  // Geschwindigkeit des Feldes am Punkt (x, y, z), relativ zum Rotor, ohne Anströmung
  field(x, y, z) {
    const n = this.ax, a = this.a, R = this.rings, o = this.out; let sx = 0, sy = 0, sz = 0;
    for (let i = 0; i < R.length; i++) {
      const r = R[i], dx = x - r.x, dy = y - r.y, dz = z - r.z, h = dx * n.x + dy * n.y + dz * n.z, ux = dx - h * n.x, uy = dy - h * n.y, uz = dz - h * n.z, q = Math.sqrt(ux * ux + uy * uy + uz * uz) + 1e-4, rr = r.a, c2 = r.c;
      const e1 = q - rr, e2 = q + rr, d1 = r.G / (e1 * e1 + h * h + c2), d2 = r.G / (e2 * e2 + h * h + c2), va = d1 * e1 - d2 * e2, vr = (d2 - d1) * h / q; sx += va * n.x + vr * ux; sy += va * n.y + vr * uy; sz += va * n.z + vr * uz;
    }
    const k = this.k; o.set(sx * k, sy * k, sz * k); return o;
  }
  ringStep(dt) {
    const o = this.o, n = this.ax, a = this.a, v0 = Math.max(0.5, this.vi), tE = 0.42 * a / Math.max(2, v0), R = this.rings; this.t += dt; this.tE -= dt;
    if (this.tE <= 0) { this.tE += tE; const w = this.I * a * 0.1; R.unshift({ x: Math.sin(this.t * 7.1) * w, y: 0, z: Math.cos(this.t * 5.3) * w, a, s: 0, G0: tE * v0 * v0 * 0.32, c: Math.pow(a * 0.16, 2) }); if (R.length > o.nr) R.pop(); }
    const tau = o.tau * a / 5 * 7.5 / Math.max(3, v0) * (1 + 0.6 * this.I); let w0 = 0;
    for (let i = 0; i < R.length; i++) {
      const r = R[i], h = r.x * n.x + r.y * n.y + r.z * n.z, q = 0.5 + 0.5 * clamp(-h / a, 0, 1), f = this.free, fa = f.x * n.x + f.y * n.y + f.z * n.z, net = lerp(fa - v0 * q, clamp((0.12 * a - h) * 2.2, -9, 9), Math.min(1, this.I * 1.1)), un = this.I * Math.sin(this.t * 3.1 + i * 1.9) * 2.4 * a / 5;
      r.x += (f.x - fa * n.x + net * n.x) * dt; r.y += (f.y - fa * n.y + (net + un) * n.y) * dt; r.z += (f.z - fa * n.z + net * n.z) * dt; r.s += dt; r.G = r.G0 * Math.exp(-r.s / tau) * Math.min(1, r.s / (tE * 0.7)); r.a = a * (1 - 0.18 * clamp(-h / a, 0, 1) + 0.12 * this.I); r.c = Math.pow(a * (0.16 + 0.09 * r.s + 0.08 * this.I), 2);
      if (r.y < this.gy + 0.35) { r.y = this.gy + 0.35; r.a = r.b = (r.b || r.a) + v0 * 0.7 * dt; }
      const hh = r.x * n.x + r.y * n.y + r.z * n.z, dd = r.x * r.x + r.y * r.y + r.z * r.z - hh * hh; w0 += 2 * r.G * r.a / (r.a * r.a + hh * hh + r.c + dd * 0.5);
    }
    const want = w0 > 0.01 ? clamp(v0 / w0, 0.2, 4) * (1 + 0.75 * this.I) : 1; this.k += (want - this.k) * Math.min(1, dt * 5);
  }
  seed(i, neu) {
    const R = this.R, b = this.o.box, a = this.a, n = this.ax, f = this.free, V0 = f.length(); let x, y, z, yy = lerp(b[2], b[1], R()) * a; const sl = this.slice; let rr = b[0] * a * (sl ? 2 * R() - 1 : Math.sqrt(R())); const an = sl ? 0 : R() * TAU, w = sl ? (R() - 0.5) * 0.12 * a : 0; const ux = this.u.x, uz = this.u.z;
    const kern = this.R() < this.I * 0.6; if (kern) { const s = this.R() < 0.5 ? -1 : 1; rr = (0.45 + 0.85 * this.R()) * a * (sl ? s : 1); yy = lerp(-0.45, 0.75, this.R()) * a; }
    if (sl) { x = ux * rr - uz * w; z = uz * rr + ux * w; } else { x = Math.cos(an) * rr; z = Math.sin(an) * rr; } y = yy;
    if (neu && !kern && V0 > this.vi * 0.6) { const s = 0.35 * a * b[0] / V0 * R(); x -= f.x * s; y -= f.y * s; z -= f.z * s; }
    // Bezugslage: die Säule des Feldes folgt der Rotorachse
    x += n.x * yy * 0.9; z += n.z * yy * 0.9; if (y < this.gy + 0.1) y = this.gy + 0.1 + R() * a * 0.4;
    const j = i * 3; this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z; this.age[i] = 0; this.life[i] = this.o.life * a / 5 * (0.5 + 0.7 * R()) * clamp(8 / Math.max(3, this.vi), 0.55, 1.4) * (1 + 0.7 * this.I); this.pass[i] = 0; this.y0[i] = x * n.x + y * n.y + z * n.z; for (let k = 0; k < NP; k++) { const q = (i * NP + k) * 3; this.H[q] = x; this.H[q + 1] = y; this.H[q + 2] = z; }
  }
  partStep(dt) {
    const p = this.p, H = this.H, n = this.ax, f = this.free, a = this.a, dH = 0.034 * a / 5 * clamp(9 / Math.max(3, this.vi, f.length() * 0.8), 0.35, 1.3); this.tH += dt; const push = this.tH >= dH; if (push) this.tH = this.tH > 2 * dH ? 0 : this.tH - dH;
    for (let i = 0; i < this.n; i++) {
      const j = i * 3; if ((this.age[i] += dt) > this.life[i]) this.seed(i, true);
      const v = this.field(p[j], p[j + 1], p[j + 2]), x0 = p[j], y0 = p[j + 1], z0 = p[j + 2], tb = this.I * 1.3 * a / 5; let vx = v.x + f.x, vy = v.y + f.y, vz = v.z + f.z;
      if (tb > 0.02) { vx += tb * Math.sin(this.t * 5 + y0 * 1.1 + i); vy += tb * Math.sin(this.t * 6 + x0 * 1.3 + z0 + i * 2); if (!this.slice) vz += tb * Math.cos(this.t * 4 + y0 + i); }
      p[j] = x0 + vx * dt; p[j + 1] = Math.max(this.gy + 0.08, y0 + vy * dt); p[j + 2] = z0 + vz * dt; const h = p[j] * n.x + p[j + 1] * n.y + p[j + 2] * n.z;
      if (this.y0[i] > 0 && h <= 0) { const q = p[j] * p[j] + p[j + 1] * p[j + 1] + p[j + 2] * p[j + 2] - h * h; if (q < a * a * 1.02 && this.pass[i] < 9) this.pass[i]++; } this.y0[i] = h; this.vn[i] = vx * n.x + vy * n.y + vz * n.z;
      if (push) { const q = i * NP * 3; H.copyWithin(q + 3, q, q + (NP - 1) * 3); H[q] = p[j]; H[q + 1] = p[j + 1]; H[q + 2] = p[j + 2]; }
    }
  }
  reset() { this.rings.length = 0; this.tE = 0; this.k = 1; for (let i = 0; i < 80; i++) this.ringStep(0.035 * this.a / 5); this.k = 1; for (let i = 0; i < 6; i++) this.ringStep(0.2 * this.a / 5); for (let i = 0; i < this.n; i++) { this.seed(i); this.age[i] = this.R() * this.life[i] * 0.8; } const d = 0.03 * this.a / 5; for (let i = 0; i < 34; i++) { this.ringStep(d); this.partStep(d); } this.fresh = false; }
  // on: Teilchen zeigen, rg: Ringe zeigen. sp: Rotormitte im Bild
  step(dt, sp, on, rg) {
    this.g.visible = on || rg; if (!this.g.visible) { this.fresh = true; return; } this.g.position.copy(sp); if (this.fresh) this.reset(); else if (dt > 0) { const m = Math.min(4, Math.ceil(dt / (0.02 * Math.max(0.4, this.a / 5)))); for (let i = 0; i < m; i++) { this.ringStep(dt / m); if (on) this.partStep(dt / m); } }
    this.m.visible = on; if (on) this.zeichne(); const I = this.I;
    this.tm.forEach((m, i) => { const r = this.rings[i]; if (!r || !rg) { m.visible = false; return; } const s = r.G / r.G0; m.visible = s > 0.12; m.position.set(r.x, r.y, r.z); m.quaternion.setFromUnitVectors(_yy, this.ax); m.scale.set(r.a, r.a * (1 + 1.2 * I), r.a); m.material.opacity = (0.75 - 0.45 * I) * clamp(s * 1.25, 0, 1); m.material.color.setRGB(1, lerp(1, 0.4, I), lerp(1, 0.03, I)); });
  }
  zeichne() {
    const A = this.A.array, B = this.B.array, C = this.C.array, W = this.W.array, H = this.H, p = this.p, K = this.cols, vs = 0.35 * Math.max(3, this.vi); let k = 0;
    for (let i = 0; i < this.n; i++) {
      const j = i * 3, q = i * NP * 3, v = this.vn[i], re = this.pass[i] > 1, c = re ? K.re : K.down, m = re ? 0 : sstep(-vs, vs * 0.7, v), r = lerp(c[0], K.up[0], m), g = lerp(c[1], K.up[1], m), b = lerp(c[2], K.up[2], m), f = Math.min(1, this.age[i] * 5 / Math.max(0.3, this.a / 5), (this.life[i] - this.age[i]) * 4), al = f * (re ? 0.98 : lerp(0.92, 0.6, m));
      for (let s = 0; s < NP - 1; s++, k++) { const a3 = k * 3, h1 = q + s * 3; if (s === 0) { A[a3] = p[j]; A[a3 + 1] = p[j + 1]; A[a3 + 2] = p[j + 2]; } else { A[a3] = H[h1]; A[a3 + 1] = H[h1 + 1]; A[a3 + 2] = H[h1 + 2]; } B[a3] = H[h1 + 3]; B[a3 + 1] = H[h1 + 4]; B[a3 + 2] = H[h1 + 5]; const k4 = k * 4; C[k4] = r; C[k4 + 1] = g; C[k4 + 2] = b; C[k4 + 3] = al; W[k * 2] = 1 - s / (NP - 1); W[k * 2 + 1] = 1 - (s + 1) / (NP - 1); }
    }
    this.A.needsUpdate = this.B.needsUpdate = this.C.needsUpdate = this.W.needsUpdate = true;
  }
}
const _yy = V(0, 1, 0);
const LUFT = new Strom(COARSE ? 420 : 760, HK.R), HECK = new Strom(COARSE ? 160 : 260, HK.Rt, { w: 2.4, tube: 0.02, box: [2.8, 2.2, -4.5], nr: 18, tau: 1.6, life: 4.5 });
const luftRes = () => { LUFT.fresh = HECK.fresh = true; };
themeHooks.push(d => { LUFT.farben(d); HECK.farben(d); });
let lSlice = null;
function luftStep(dt) {
  const h = S.h, w = windV(_w1), D = HDAT[S.heli], hp = hubP(_w2), cab = S.view === 'pilot' || S.view === 'hub', on = S.air && !S.disc && !cab && lebt();
  LUFT.a = D.R; LUFT.free.set(w.x - h.vx, -h.vy, w.z - h.vz); discN(LUFT.ax); LUFT.vi = Math.max(1, h.vi); LUFT.I = clamp(h.I * 3.4 - 0.15, 0, 1); { const k = LUFT.free.dot(LUFT.ax) * 0.3 * LUFT.I; LUFT.free.addScaledVector(LUFT.ax, -k); } LUFT.gy = (S.kind === 'roll' || S.site !== 'deck' ? 0 : -1e9) - hp.y; if (LUFT.gy < -30) LUFT.gy = -1e9;
  const sl = S.slice && S.view !== 'top', key = sl + S.view; if (key !== lSlice) { lSlice = key; LUFT.slice = sl; const c = S.h.psi, qu = S.view === 'chase'; LUFT.u.set(qu ? -Math.sin(c) : Math.cos(c), 0, qu ? Math.cos(c) : Math.sin(c)); LUFT.fresh = true; }
  LUFT.step(dt, hp, on && !S.tail, S.rings && !cab && lebt() && !S.disc && !S.tail);
  // Heckrotor: Achse quer, Luft geht vom Schub weg; Drehen des Rumpfs bewegt das Heck
  const t = on && S.tail; if (t || HECK.g.visible) {
    const s = mir() ? -1 : 1, c = Math.cos(h.psi), q = Math.sin(h.psi); HECK.a = D.Rt; HECK.ax.set(-q * s, 0, c * s); const wy = -HK.lt * h.r; HECK.free.set(w.x - h.vx + q * wy, 0, w.z - h.vz - c * wy); HECK.vi = clamp(Math.abs(h.vt || 11), 3, 20); HECK.I = clamp(h.It, 0, 1); HECK.slice = false; HECK.step(dt, bodyPt(D.tr, _w3), t, t);
  }
}
const _w1 = V(0, 0, 0), _w2 = V(0, 0, 0), _w3 = V(0, 0, 0);
// Wind als Vektor (Richtung, in die er bläst); wdir ist die Herkunft im Bild: 0 = von vorn (+x), 90 = von rechts
function windV(out) { const a = S.wdir * DEG, v = S.wind * KTM; return out.set(-v * Math.cos(a), 0, -v * Math.sin(a)); }
