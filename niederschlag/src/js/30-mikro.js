// Mikroskop: Szenen des Wachstums. Jede Szene: T Dauer der Zeitleiste (0 = keine), mm Millimeter je Einheit, build() beim ersten Zeigen, upd(t, dt), hud(), cam.
// Die Zeit ist immer der Regler S.t: jedes Bild lässt sich direkt anspringen.
const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`;
const MIC = {}, ML = (ms, h, get, o) => mkLabel(h, (o && o.cls) || 'tag', get, Object.assign({ pr: 3, c: '#9fd0ff' }, o, { show: () => inMicro() && msNow() === ms && (!o || !o.show || o.show()) }));
const E1 = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

/* ---------- 1 Kondensation an Kernen ---------- */
const NUC = { S: 0.1, tOf: t => clamp(t - 4, 0, 20) * 60 };   // 20 s Film = 20 min
MIC.nuclei = { n: 'Condensation', T: 24, mm: () => 0.01, cam: { all: [[0, 0, 0], [0, 5, 27]], near: [[2.4, 0.4, 3], [2.4, 1.6, 12]] }, views: [['all', 'Overview', 'All'], ['near', 'One nucleus', 'Nucleus']],
  build(g) {
    const r = rng(17); this.N = []; const N = 84; for (let i = 0; i < N; i++) { let p, k = 0; do { p = [(r() * 2 - 1) * 12, (r() * 2 - 1) * 6.5, (r() * 2 - 1) * 7]; } while (k++ < 60 && this.N.some(q => Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]) < 3.1)); this.N.push({ p, r0: 0.05 + 0.5 * r() ** 2, act: r() < 0.62, f: 0.65 + 0.6 * r(), ph: r() * TAU, salt: r() < 0.55 }); }
    Object.assign(this.N[0], { p: [2.4, 0.4, 3], act: true, f: 1.15, salt: true, r0: 0.3 });
    this.dry = new T.Group(); for (const q of this.N) { const m = q.salt ? new T.Mesh(new T.BoxGeometry(1, 1, 1), iceMat()) : lumpy(2, 0.7, new T.ShaderMaterial({ vertexShader: VS_I, fragmentShader: `varying vec3 vN; ${ENV} void main(){ float d = dot(normalize(vN), SUND) * 0.5 + 0.5; gl_FragColor = vec4(mix(vec3(0.24, 0.16, 0.10), vec3(0.86, 0.66, 0.46), d), 1.0); }` }), null, 14); if (q.salt) { m.geometry.setAttribute('aO', new T.Float32BufferAttribute(new Float32Array(72), 3)); m.geometry.setAttribute('aB', new T.Float32BufferAttribute(new Float32Array(24).fill(-1), 1)); } m.position.set(...q.p); m.rotation.set(q.ph, q.ph * 2, q.ph * 3); q.m = m; this.dry.add(m); } g.add(this.dry);
    this.dr = swarm(N, waterMat(), 28); g.add(this.dr); this.va = vapour(1100, 0.10); const q = rng(5); this.V0 = [...Array(1100)].map(() => [(q() * 2 - 1) * 13, (q() * 2 - 1) * 7.5, (q() * 2 - 1) * 8, q() * TAU, Math.floor(q() * N)]); g.add(this.va);
    ML('nuclei', 'Salt crystal<small>the nucleus, 0.0005 mm</small>', () => V(2.4, 0.9, 3), { pr: 1, c: '#ffffff', show: () => S.t < 5 });
    ML('nuclei', 'Cloud droplet', () => V(2.4, 0.4 + this.rad(this.N[0]), 3), { pr: 1, show: () => S.t >= 5.5 }); ML('nuclei', 'Water vapour', () => V(-3, 2.6, 4), { pr: 3, c: '#58c8ff', show: () => S.t < 9 });
  },
  rad(q) { const t = NUC.tOf(S.t); return (q.act ? condR(q.r0, NUC.S * q.f, t) : q.r0 + 0.8 * sm(0, 200, t)) / 10; },
  upd(t) {
    const s = sm(2, 5, t); this.N.forEach((q, i) => { const R = this.rad(q) * (s > 0 ? Math.min(1, s * 2) : 0), y = q.p[1] + 0.12 * Math.sin(clock.value * 0.5 + q.ph); q.m.scale.setScalar(Math.max(0.16, q.r0 * 0.55) * (1 - 0.92 * sm(4, 6, t) * (q.act ? 1 : 0.4))); q.m.position.y = y; this.dr.put(i, q.p[0], y, q.p[2], t < 2 ? 0 : R); }); this.dr.done();
    this.V0.forEach((v, i) => { const q = this.N[v[4]], u = q.act ? ((clock.value * 0.16 + v[3] / TAU) % 1) * sm(3, 6, t) : 0, w = clock.value * 0.7 + v[3]; let x = v[0] + 0.3 * Math.sin(w), y = v[1] + 0.3 * Math.cos(w * 1.3), z = v[2] + 0.3 * Math.sin(w * 0.8); const d = Math.hypot(x - q.p[0], y - q.p[1], z - q.p[2]), k = d < 7 ? E1(u) : 0; this.va.p.set([lerp(x, q.p[0], k), lerp(y, q.p[1], k), lerp(z, q.p[2], k)], i * 3); this.va.a[i] = 0.75 * (1 - k * 0.6) * (1 - 0.45 * sm(4, 24, t)); }); this.va.done();
  },
  hud() { const q = NUC.tOf(S.t), r = condR(0.3, NUC.S, q); return row('Time in the cloud', Math.round(q / 60) + ' min') + row('Humidity', S.t < 3.5 ? Math.round(90 + S.t / 3.5 * 10) + ' %' : '100.1 %') + row('Droplet', S.t < 4 ? 'not yet' : len(2 * r / 1000)) + row('Falls at', S.t < 4 ? '–' : spd(vDrop(2 * r / 1000)), '', 1); },
  call() { return S.t < 3.5 ? ['blue', 'Rising air cools', 'Humidity nears 100 %'] : S.t < 7 ? ['green', 'Saturated', 'Vapour condenses on the nuclei'] : S.t > 16 ? ['amber', 'Slower and slower', 'Growth by condensation fades out'] : null; } };

/* ---------- 2 Grössen und Fallgeschwindigkeiten ---------- */
const SZ = [['Cloud droplet', 0.02, -4.6, '#9fd0ff'], ['Drizzle drop', 0.4, -2.9, '#6db6ff'], ['Raindrop', 2, -0.6, '#2f8bff'], ['Large raindrop', 5, 4, '#2f8bff']];
function dropShape(v, D, bag) { const a = axisR(D), f = sm(1.5, 6, D); v.y *= a; if (v.y < 0) v.y *= 1 - 0.42 * f; if (bag) { const q = Math.min(1, v.x * v.x + v.z * v.z); v.x *= 1 + 0.42 * bag; v.z *= 1 + 0.42 * bag; v.y = v.y * (1 - 0.78 * bag) + bag * 1.15 * (1 - q); } return v; }
function dropMesh(D) { const g = new T.SphereGeometry(1, 72, 52), P = g.attributes.position, v = V(0, 0, 0), k = Math.cbrt(1 / axisR(D)); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); dropShape(v, D); P.setXYZ(i, v.x * D / 2 * k, v.y * D / 2 * k, v.z * D / 2 * k); } g.computeVertexNormals(); return new T.Mesh(g, waterMat()); }
MIC.size = { n: 'Sizes', T: 0, mm: () => 1, cam: { all: [[0.6, 0, 0], [0.6, 2.2, 23]], near: [[-4, 0, 0], [-4, 0.5, 5.2]] }, views: [['all', 'All drops', 'All'], ['near', 'The smallest', 'Smallest']],
  build(g) {
    this.st = SZ.map(([n, D, x, c]) => { const m = dropMesh(D); m.position.set(x, 0, 0); g.add(m); const s = streaks(D < 1 ? 14 : 34, [Math.max(0.42, D * 0.62), 4.2, Math.max(0.3, D * 0.5)], { hole: D * 0.52, seed: Math.round(D * 100) + 3, a: 0.6 }); s.position.x = x; s.U.uL.value = 0.08 + vDrop(D) * 0.16; g.add(s); ML('size', `${n}<small>${len(D)} · ${spd(vDrop(D))}</small>`, () => V(x, D < 1 ? 0.62 : D * 0.5 + 0.25, 0), { pr: 1, c }); return { s, D }; });
    const r = new T.Mesh(new T.TorusGeometry(0.34, 0.012, 8, 64), new T.MeshBasicMaterial({ color: 0x9fd0ff })); r.position.set(-4.6, 0, 0); g.add(r); this.r = r;
  },
  upd(t, dt) { for (const { s, D } of this.st) s.U.uP.value = (s.U.uP.value + dt * vDrop(D) * 0.075) % 1; this.r.quaternion.copy(camera.quaternion); },
  hud() { return row('Droplets for 2 mm', '1,000,000') + SZ.map(q => row(q[0], spd(vDrop(q[1])), '', 1)).join(''); } };

/* ---------- 3 Zusammenstoss und Koaleszenz ---------- */
const COA = { T: 40, L: coalesce(30, 1.5, 2, 9000, 1000) }; COA.end = COA.L[COA.L.length - 1][0];
COA.at = t => { const L = COA.L, i = clamp(t / COA.end * (L.length - 1), 0, L.length - 1), k = Math.min(L.length - 2, Math.floor(i)); return lerp(L[k][1], L[k + 1][1], i - k); };
const ORB = [0.05, 0.3, 1, 3, 10].map(St => ({ St, B: [...Array(18)].map((_, i) => orbit(0.03 + i * 0.1, St, St < 0.2)) }));
function onOrbit(st, b, u, o) { // Lage auf der Bahn: u 0 … 1 von unten nach oben; o[0] Abstand, o[1] Höhe, o[2] getroffen
  let k = 0; while (k < ORB.length - 2 && st > ORB[k + 1].St) k++; const w = clamp(Math.log(st / ORB[k].St) / Math.log(ORB[k + 1].St / ORB[k].St), 0, 1), bi = clamp((b - 0.03) / 0.1, 0, 16.99), i = Math.floor(bi), f = bi - i; let x = 0, y = 0, W = 0, hit = 0;
  for (const [A, wa] of [[ORB[k], 1 - w], [ORB[k + 1], w]]) for (const [q, wb] of [[A.B[i], 1 - f], [A.B[i + 1], f]]) { const n = u * 260, j = Math.min(q.P.length - 1, Math.floor(n)), P = q.P[j], Q = q.P[Math.min(q.P.length - 1, j + 1)], c = wa * wb, e = n - Math.floor(n); x += c * lerp(P[0], Q[0], e); y += c * lerp(P[1], Q[1], e); W += c; if (q.hit && j >= q.P.length - 1) hit += c; }
  o[0] = x / W; o[1] = y / W; o[2] = hit; return o;
}
const coR = () => S.coal === 'small' ? 15 : COA.at(S.t / COA.T * COA.end), coS = R => 2.0 + 0.55 * Math.log10(R / 30); // gezeigter Radius: die Ansicht zoomt mit
MIC.coal = { n: 'Coalescence', T: COA.T, mm: () => coR() / 1000 / coS(coR()), cam: { all: [[0, 0.3, 0], [4, 6, 20]], near: [[0, -1.6, 0], [3.4, -1.2, 9.5]] }, views: [['all', 'Overview', 'All'], ['near', 'Impact', 'Impact']],
  build(g) {
    this.big = new T.Mesh(new T.SphereGeometry(1, 80, 56), waterMat()); this.p0 = this.big.geometry.attributes.position.array.slice(); g.add(this.big); this.N = 420; this.dr = swarm(this.N, waterMat(), 16); g.add(this.dr); const r = rng(41); this.q = [...Array(this.N)].map((_, i) => ({ b: Math.sqrt(r()) * 1.72, a: r() * TAU, u: r(), s: 0.7 + 0.6 * r() })); this.o = [0, 0, 0];
    this.sk = streaks(90, [9, 7, 7], { hole: 3.4, a: 0.22 }); g.add(this.sk);
    // Luftlinien um den Tropfen
    const mat = new T.LineBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.32, depthWrite: false }); this.ln = new T.Group(); for (const b of [0.13, 0.4, 0.7, 1.0, 1.35]) for (const s of [-1, 1]) { const P = orbit(b, 0.001, true).P.map(p => V(p[0] * s, p[1], 0)); this.ln.add(new T.Line(new T.BufferGeometry().setFromPoints(P), mat)); } g.add(this.ln);
    ML('coal', 'Collector drop', () => V(0, coS(coR()) + 0.1, 0), { pr: 1, c: '#2f8bff' }); ML('coal', 'Cloud droplets', () => V(-4.2, -3.4, 1), { pr: 2 }); ML('coal', 'Air flows around', () => V(3.4, 0.2, 0), { pr: 3, c: '#bfe0ff' });
  },
  upd(t, dt) {
    const R = coR(), k = coS(R), small = S.coal === 'small', st = small ? 0.05 : clamp(Math.pow(R / 38, 1.6), 0.3, 10); this.big.scale.setScalar(k); this.ln.scale.setScalar(k);
    const P = this.big.geometry.attributes.position, w = small ? 0 : 0.012 * sm(80, 300, R), c = clock.value * 9; for (let i = 0; i < P.count; i++) { const x = this.p0[i * 3], y = this.p0[i * 3 + 1], z = this.p0[i * 3 + 2], m = 1 + w * (Math.sin(3 * y + c) + Math.sin(4 * x - c * 0.8) * 0.6); P.setXYZ(i, x * m, y * m, z * m); } P.needsUpdate = true;
    const run = small ? clock.value * 0.045 : t * 0.07, d0 = Math.max(0.12, 10 / R * k * (small ? 0.62 : 1)); this.q.forEach((q, i) => { const o = onOrbit(st, q.b, (q.u + run) % 1, this.o), rr = Math.min(0.30, d0 * 0.6) * q.s; let x = o[0], y = o[1]; const e = Math.hypot(x, y); let s = 1; if (o[2] > 0.3 && e < 1.06) s = 0; else if (e < 1 + rr / k) { const f = (1 + rr / k * 1.02) / Math.max(e, 1e-3); x *= f; y *= f; if (!small && q.b < 0.9 && y < 0) s = o[2] > 0 ? 0 : 1; } const f = clamp((4.6 - Math.abs(y)) * 2, 0, 1); this.dr.put(i, Math.cos(q.a) * x * k, y * k, Math.sin(q.a) * x * k, rr * s * f); }); this.dr.done();
    this.sk.U.uP.value = (this.sk.U.uP.value + dt * 0.25) % 1;
  },
  hud() { const R = coR(); return row('Collector', len(2 * R / 1000)) + row('Falls at', spd(vDrop(2 * R / 1000))) + row('Hits', Math.round(eff(R) * 100) + ' %', eff(R) < 0.2 ? 'bad' : 'ok') + (S.coal === 'small' ? '' : row('Time', Math.round(S.t / COA.T * COA.end / 60) + ' min')); },
  call() { return S.coal === 'small' ? ['amber', 'Too small', 'Droplets slip around with the air'] : coR() > 250 ? ['green', 'Chain reaction', 'Bigger, faster, more hits'] : ['blue', 'Collision', 'Droplets merge: coalescence']; } };

/* ---------- 4 Bergeron-Findeisen ---------- */
const btKind = () => habit(S.bt)[1];
MIC.berg = { n: 'Ice process', T: 30, mm: () => 0.06, cam: { all: [[0, 0, 0], [0, 16, 18.5]], near: [[0, 0, 0], [2, 9, 8]] }, views: [['all', 'Overview', 'All'], ['near', 'The crystal', 'Crystal']],
  build(g) {
    this.C = {}; for (const k of ['plate', 'needle', 'sector', 'dendrite', 'column']) { const m = ice(k, 23); m.visible = false; g.add(m); this.C[k] = m; }
    this.N = 260; const r = rng(77); this.q = []; for (let i = 0; i < this.N; i++) { let p, n = 0; do { const a = r() * TAU, d = 1.6 + 11.4 * Math.sqrt(r()), y = (r() * 2 - 1) * 5.4; p = [Math.cos(a) * d, y, Math.sin(a) * d * 0.8]; } while (n++ < 40 && (Math.hypot(...p) < 1.5 || this.q.some(o => Math.hypot(o.p[0] - p[0], o.p[1] - p[1], o.p[2] - p[2]) < 1.05))); const d = Math.hypot(...p); this.q.push({ p, d, r: 0.17 + 0.13 * r(), ph: r() * TAU, tf: 4 + 27 * Math.pow(d / 13, 1.25) * (0.85 + 0.3 * r()) }); }
    this.dr = swarm(this.N, waterMat(), 20); g.add(this.dr); this.va = vapour(1500, 0.13); this.v0 = [...Array(1500)].map(() => ({ i: Math.floor(r() * this.N), u: r(), a: r() * TAU, b: r() * 2 - 1, k: r() })); g.add(this.va);
    ML('berg', 'Ice crystal', () => V(0, 0.5 + 0.2 * this.R(), 0), { pr: 1, c: '#ffffff' }); ML('berg', 'Supercooled droplet', () => { const q = this.q.find(q => q.p[2] > 3 && Math.abs(q.p[0]) < 6 && this.left(q) > 0.4); return q ? V(q.p[0], q.p[1] + 0.35, q.p[2]) : null; }, { pr: 2 }); ML('berg', 'Water vapour moves', () => V(4.6, 0.5, 3.2), { pr: 3, c: '#58c8ff', show: () => S.t > 3 && S.t < 24 });
  },
  g() { return grow(S.bt); }, u(t) { return clamp((t - 1.5) / 27, 0, 1) * (0.25 + 0.75 * this.g()); }, R() { return 0.5 + 4.1 * Math.sqrt(this.u(S.t)); },
  left(q) { const s = this.g(), e = (S.t - q.tf * (1.7 - 0.7 * s) + 5) / 5; return Math.sqrt(1 - clamp(e, 0, 1)) * (s < 0.04 ? 1 : 1); },
  upd(t) {
    const kd = btKind(), R = this.R(); for (const k in this.C) { const m = this.C[k]; m.visible = k === kd; if (k === kd) { m.scale.setScalar(kd === 'column' ? R * 0.62 : R); m.U.uG.value = kd === 'dendrite' || kd === 'sector' ? 0.12 + 0.88 * Math.pow(this.u(t) / 1, 0.6) : 1; m.rotation.set(0.10 * Math.sin(clock.value * 0.6), 0.25 + clock.value * 0.05, 0.08 * Math.cos(clock.value * 0.5)); } }
    this.q.forEach((q, i) => { const hit = q.d < R * 0.95 && Math.abs(q.p[1]) < 0.5, l = hit ? 0 : this.left(q); q.l = l; this.dr.put(i, q.p[0], q.p[1] + 0.07 * Math.sin(clock.value + q.ph), q.p[2], q.r * l); }); this.dr.done();
    const act_ = this.g() > 0.04; this.v0.forEach((v, i) => { const q = this.q[v.i], on = act_ && q.l < 0.985 && t > 1.5 && (q.l > 0.02 || t - q.tf < 3), u = (clock.value * 0.22 + v.u) % 1, e = E1(u), a = v.a, tx = Math.cos(a) * R * 0.85 * Math.sqrt(v.k), tz = Math.sin(a) * R * 0.85 * Math.sqrt(v.k), w = Math.sin(u * Math.PI) * 0.5; this.va.p.set([lerp(q.p[0], tx, e) + w * Math.cos(a * 3), lerp(q.p[1], 0, e) + w * v.b, lerp(q.p[2], tz, e) + w * Math.sin(a * 3)], i * 3); this.va.a[i] = on ? Math.sin(u * Math.PI) * 0.95 : 0; }); this.va.done();
  },
  hud() { return row('Temperature', tC(S.bt)) + row('RH over water', '100 %') + row('RH over ice', Math.round(rhIce(S.bt)) + ' %') + row('Crystal', len(2 * this.R() * 0.06)) + row('Droplets left', Math.round(this.q ? this.q.filter(q => q.l > 0.05).length / this.N * 100 : 100) + ' %', '', 1); },
  call() { return S.t < 3 ? ['blue', 'One frozen among many', 'Air is saturated over water'] : S.t < 27 ? ['green', 'Ice grows, water shrinks', 'Vapour goes from droplet to crystal'] : ['green', 'Large enough to fall', 'The droplets have paid for it']; } };

/* ---------- 5 Kristallformen ---------- */
const HB = [['plate', 'Thin plates', '0 to −4 °C', -7.2], ['needle', 'Needles, columns', '−4 to −10 °C', -3.6], ['sector', 'Plates', '−10 to −12 °C, −18 to −22 °C', 0], ['dendrite', 'Dendrites', '−12 to −18 °C', 3.9], ['column', 'Columns', 'below −22 °C', 7.6]];
MIC.habit = { n: 'Crystal shapes', T: 0, mm: () => S.hab === 'needle' || S.hab === 'dendrite' ? 1 : 0.5, cam: { all: [[0.2, 0, 0], [0.2, 11, 17.5]] }, views: [['all', 'All shapes', 'All'], ['sel', 'One shape', 'One']],
  camOf(id) { if (id !== 'sel') return null; const x = HB.find(h => h[0] === S.hab)[3]; return [[x, 0, 0], [x + 0.4, 5.6, 4.4]]; },
  build(g) { this.m = HB.map(([k, n, t, x], i) => { const m = ice(k, 23), s = k === 'dendrite' ? 1.75 : k === 'needle' ? 1.2 : 1.25; m.scale.setScalar(s); m.position.set(x, 0, 0); g.add(m); ML('habit', `${n}<small>${t}</small>`, () => V(x, 0, -s * 0.9 - 0.8), { pr: 1, c: '#ffffff', act: 'hab:' + k, show: () => S.view !== 'sel' || S.hab === k }); return m; }); },
  upd() { this.m.forEach((m, i) => { m.visible = S.view !== 'sel' || HB[i][0] === S.hab; m.rotation.set(0.3 + 0.14 * Math.sin(clock.value * 0.5 + i), clock.value * 0.12 + i, 0.12 * Math.cos(clock.value * 0.4 + i)); }); },
  hud() { const h = HB.find(q => q[0] === S.hab); return row('Shape', h[1]) + row('Forms at', h[2].replace(', ', '<br>')); } };

/* ---------- 6 Aggregation: Kristalle verhaken sich ---------- */
MIC.aggr = { n: 'Snowflake', T: 26, mm: () => 1.6, cam: { all: [[0, 0.1, 0], [1, 9.5, 10.5]] }, views: [['all', 'Snowflake', 'Flake'], ['near', 'Close', 'Close']], 
  camOf(id) { return id === 'near' ? [[0, 0, 0], [1, 6, 5]] : null; },
  build(g) {
    this.f = new T.Group(); g.add(this.f); const r = rng(3); this.m = FLAKE.map((f, i) => { const m = ice('dendrite', 11 + i * 7); m.scale.setScalar(f[6]); this.f.add(m); const a = i * 2.4; return { m, f, t: i ? 1 + i * 2.7 : -9, from: V(Math.cos(a) * (6 + 3 * r()), 3.4 + 3 * r(), Math.sin(a) * 4), q0: new T.Quaternion().setFromEuler(new T.Euler(r() * 2, r() * 6, r() * 2)), q1: new T.Quaternion().setFromEuler(new T.Euler(f[3], f[4], f[5])), p1: V(f[0], f[1], f[2]) }; });
    this.sk = streaks(120, [9, 7, 7], { a: 0.3 }); g.add(this.sk); ML('aggr', 'Dendrite', () => { const n = this.m.find(o => S.t < o.t && S.t > o.t - 2.6); return n ? n.m.getWorldPosition(V(0, 0, 0)).add(V(0, 0.9, 0)) : null; }, { pr: 2, c: '#ffffff' }); ML('aggr', 'Snowflake', () => V(0, 1.7, 0), { pr: 1, c: '#ffffff', show: () => S.t > 9 });
  },
  n0() { return this.m ? this.m.filter(o => S.t >= o.t).length : 1; },
  upd(t, dt) { this.f.rotation.y = t * 0.12; this.f.rotation.z = 0.05 * Math.sin(t); for (const o of this.m) { const u = clamp((t - o.t + 3.2) / 3.2, 0, 1), e = 1 - (1 - u) ** 2; o.m.visible = u > 0; o.m.position.lerpVectors(o.from, o.p1, e); o.m.quaternion.slerpQuaternions(o.q0, o.q1, e); } this.sk.U.uP.value = (this.sk.U.uP.value + dt * 0.22) % 1; },
  hud() { const n = this.n0(); return row('Temperature', tC(-6 + S.t / 26 * 6)) + row('Crystals', n) + row('Flake', len(2.6 + n * 0.9)) + row('Falls at', spd(0.6 + n * 0.06)); },
  call() { return S.t > 18 ? ['green', 'Near 0 °C', 'A thin wet film makes them sticky'] : ['blue', 'Aggregation', 'Crystals collide and interlock']; } };

/* ---------- 7 Bereifen: vom Kristall zum Graupel ---------- */
const RK = u => 0.62 + 1.28 * Math.pow(clamp(u, 0, 1), 0.75);
const GR_D = t => 2 + 2.6 * sm(3, 30, t);
MIC.rime = { n: 'Graupel', T: 32, mm: () => 1, cam: { all: [[0, 0.1, 0], [2, 5, 11.5]], near: [[0, -0.6, 0], [2.6, -1.5, 5]] }, views: [['all', 'Overview', 'All'], ['near', 'From below', 'Below']],
  build(g) {
    this.g = new T.Group(); g.add(this.g); this.c = ice('dendrite', 23); this.g.add(this.c); const N = this.N = 5200, r = rng(91), v = V(0, 0, 0); this.L = [];
    for (let i = 0; i < N; i++) { const b = i / N; let p, s; if (b < 0.3) { const a = Math.floor(r() * 6) * 60 * DEG + (r() < 0.5 ? 0 : (r() - 0.5) * 0.5), d = Math.pow(r(), 0.6) * 0.98; p = [Math.cos(a) * d, -0.03 - r() * 0.10, Math.sin(a) * d]; s = 0.035 + 0.03 * r(); } else { v.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(); const k = RK((b - 0.3) / 0.7), u = lump(v.x, v.y, v.z, 3.4, 0.24); coneShape(v); p = [v.x * k * u, v.y * k * u * (0.55 + 0.45 * b) - 0.08, v.z * k * u]; s = 0.045 + 0.055 * r(); } this.L.push({ p, s, b }); }
    this.core = graupel(); this.g.add(this.core); this.fr = swarm(N, rimeMat(), 8); this.g.add(this.fr); this.dr = swarm(480, waterMat(), 14); g.add(this.dr); this.q = [...Array(480)].map(() => ({ b: Math.sqrt(r()) * 1.9, a: r() * TAU, u: r(), s: 0.7 + 0.6 * r() })); this.o = [0, 0, 0]; this.sk = streaks(110, [7, 6, 6], { hole: 2, a: 0.28 }); g.add(this.sk);
    ML('rime', 'Supercooled droplets', () => V(-2.2, -2.5, 1), { pr: 2 }); ML('rime', 'Ice crystal', () => V(0, 0.3, 0), { pr: 1, c: '#ffffff', show: () => S.t < 8 }); ML('rime', 'Rime', () => V(0.7, 0.35, 0.5), { pr: 1, c: '#ffd9a0', show: () => S.t >= 8 && S.t < 20 }); ML('rime', 'Graupel (snow pellet)', () => V(0, 2.2, 0), { pr: 1, c: '#ffd9a0', show: () => S.t >= 20 });
  },
  upd(t, dt) {
    const u = clamp((t - 2) / 29, 0, 1), n = this.N; this.L.forEach((l, i) => { const k = clamp((u * 1.04 - l.b) / 0.03, 0, 1); this.fr.put(i, l.p[0], l.p[1], l.p[2], l.s * k); }); this.fr.done(); { const b = u * 1.04 - 0.03, k = RK((b - 0.3) / 0.7) * 0.97 * sm(0.3, 0.36, b); this.core.visible = k > 0.02; this.core.scale.set(k, k * (0.55 + 0.45 * b), k); this.core.position.y = -0.08; } this.g.rotation.y = t * 0.16; this.g.rotation.z = 0.06 * Math.sin(t * 0.8);
    const R = GR_D(t) / 2 * 1.0; this.q.forEach((q, i) => { const o = onOrbit(4, q.b, (q.u + t * 0.09) % 1, this.o), e = Math.hypot(o[0], o[1]), f = clamp((4.6 - Math.abs(o[1])) * 2, 0, 1); this.dr.put(i, Math.cos(q.a) * o[0] * R, o[1] * R, Math.sin(q.a) * o[0] * R, o[2] > 0.3 || e < 1 ? 0 : 0.055 * q.s * f); }); this.dr.done(); this.sk.U.uP.value = (this.sk.U.uP.value + dt * 0.35) % 1;
  },
  hud() { const D = GR_D(S.t); return row('Temperature', tC(-10)) + row('Diameter', len(D)) + row('Falls at', spd(lerp(0.6, vGraupel(D), sm(2, 28, S.t)))) + row('Density', fmt(lerp(60, 400, sm(2, 30, S.t)) / 10) + '0 kg/m³', '', 1); },
  call() { return S.t > 20 ? ['green', 'Graupel', 'White, soft, round or conical'] : ['blue', 'Riming', 'Droplets freeze where they hit']; } };

/* ---------- 8 Schmelzen ---------- */
MIC.melt = { n: 'Melting', T: 24, mm: () => 1.6, cam: { all: [[0, 0, 0], [1, 7.5, 9.5]], near: [[0, 0, 0], [1, 4.8, 5]] }, views: [['all', 'Overview', 'All'], ['near', 'Close', 'Close']],
  build(g) {
    this.g = new T.Group(); g.add(this.g); this.f = flake(); this.g.add(this.f); const G = this.f.geometry, r = rng(61), P = G.attributes.position; this.B = [...Array(150)].map(() => { const i = Math.floor(r() * P.count); return { p: [P.getX(i), P.getY(i), P.getZ(i)], t: 5 + 5 * r(), s: 0.05 + 0.09 * r(), w: r() * 2.5 }; }); this.b = swarm(150, waterMat(), 18); this.g.add(this.b); this.d = dropMesh(2.6); this.g.add(this.d); this.sk = streaks(130, [8, 6.5, 6], { hole: 1.6, a: 0.34 }); g.add(this.sk);
    ML('melt', 'Snowflake', () => V(0, 1.7, 0), { pr: 1, c: '#ffffff', show: () => S.t < 8 }); ML('melt', 'Wet snow', () => V(0, 1.6, 0), { pr: 1, c: '#7fe0d8', show: () => S.t >= 8 && S.t < 17 }); ML('melt', 'Raindrop', () => V(0, 1.1, 0), { pr: 1, c: '#2f8bff', show: () => S.t >= 18 });
  },
  v(t) { return 1 + (vDrop(2.6) - 1) * sm(11, 20, t); },
  upd(t, dt) {
    const m = sm(5, 17.5, t), pull = sm(9, 18.5, t); this.f.visible = m < 0.995; this.f.U.uWet.value = sm(4, 9, t); this.f.scale.setScalar(1 - 0.72 * pull); this.f.U.uG.value = 1 - 0.95 * m; this.g.rotation.y = 0.2 * Math.min(t, 18);
    this.B.forEach((b, i) => { const k = sm(b.t, b.t + 4, t), c = sm(9 + b.w, 14.5 + b.w, t), s = 1 - 0.72 * pull; this.b.put(i, b.p[0] * s * (1 - c), b.p[1] * s * (1 - c), b.p[2] * s * (1 - c), b.s * k * (1 + c)); }); this.b.done(); const D = Math.cbrt(sm(8, 18.5, t)); this.d.visible = D > 0.01; this.d.scale.set(D * 0.625 * (1 + 0.05 * Math.sin(t * 9) * (1 - sm(19, 24, t))), D * 0.625, D * 0.625); this.sk.U.uP.value = (this.sk.U.uP.value + dt * 0.09 * this.v(t)) % 1; this.sk.U.uL.value = 0.25 + 0.16 * this.v(t);
  },
  hud() { const t = S.t; return row('Below 0 °C level', t < 4 ? 'above it' : fmt(Math.round((t - 4) / 14 * 1000 / 50) * 50) + ' ft') + row('Falls at', spd(this.v(t))) + row('Size', len(lerp(10, 2.6, sm(5, 18.5, t)))) + row('Radar echo', t < 5 ? 'weak' : t < 15 ? 'very strong' : 'medium', t >= 5 && t < 15 ? 'bad' : 'ok'); },
  call() { return S.t < 5 ? ['blue', 'Above the 0 °C level', 'Dry snow'] : S.t < 16 ? ['amber', 'Melting layer', 'Large and wet: bright band'] : ['green', 'Rain', 'Small, fast, less echo']; } };

/* ---------- 9 Tropfenform und Zerplatzen ---------- */
const shD = () => S.dia || (S.t < 11 ? 1 + 5.6 * S.t / 11 : 6.6);
MIC.shape = { n: 'Drop shape', T: 18, mm: () => 1, cam: { all: [[0, 1, 0], [1.5, 0.4, 22]], near: [[0, 0, 0], [0.6, 0.4, 10]] }, views: [['all', 'Overview', 'All'], ['near', 'Close', 'Close']],
  build(g) {
    this.d = new T.Mesh(new T.SphereGeometry(1, 80, 60), waterMat()); this.p0 = this.d.geometry.attributes.position.array.slice(); g.add(this.d); const r = rng(29); this.F = [...Array(90)].map((_, i) => ({ a: r() * TAU, q: Math.sqrt(r()), s: i < 14 ? 0.35 + 0.45 * r() : 0.08 + 0.2 * r(), v: 0.5 + r() })); this.f = swarm(90, waterMat(), 20); g.add(this.f); this.sk = streaks(150, [8, 7.5, 5], { hole: 3.2, a: 0.42 }); g.add(this.sk);
    ML('shape', 'Flat underside', () => V(0, -shD() * 0.36 - 0.35, 0), { pr: 2, c: '#2f8bff', show: () => shD() > 3.4 && (S.dia || S.t < 11.5) }); ML('shape', 'Air pushes from below', () => V(-4.6, -3, 0), { pr: 3, c: '#bfe0ff' }); ML('shape', 'Bag', () => V(0, 5, 0), { pr: 1, show: () => !S.dia && S.t > 13 && S.t < 14.6 }); ML('shape', 'Many small drops', () => V(0, 6.2, 0), { pr: 1, show: () => !S.dia && S.t > 15.4 });
  },
  upd(t, dt) {
    const D = shD(), bag = S.dia ? 0 : sm(11, 14.6, t), brk = S.dia ? 0 : clamp((t - 14.6) / 3.4, 0, 1), k = D / 2 * Math.cbrt(1 / axisR(D)), P = this.d.geometry.attributes.position, v = V(0, 0, 0), c = clock.value * 7, w = 0.012 * sm(2, 5, D); this.d.visible = brk === 0; this.d.material.transparent = true; this.d.material.uniforms.uAl.value = 1 - 0.62 * bag;
    if (!brk) { for (let i = 0; i < P.count; i++) { v.set(this.p0[i * 3], this.p0[i * 3 + 1], this.p0[i * 3 + 2]); dropShape(v, D, bag); const m = k * (1 + w * Math.sin(3 * v.x + c) + w * Math.sin(4 * v.y - c)); P.setXYZ(i, v.x * m, v.y * k, v.z * m); } P.needsUpdate = true; this.d.geometry.computeVertexNormals(); }
    this.F.forEach((f, i) => { const R = 3.9 * 1.42 * 0.8 * f.q * (1 + brk * 0.7), y = 3.9 * 1.15 * (1 - f.q * f.q) + (f.v - 1) * brk * 3.4; this.f.put(i, Math.cos(f.a) * R, y, Math.sin(f.a) * R, brk ? f.s * Math.min(1, brk * 7) : 0); }); this.f.done(); this.sk.U.uP.value = (this.sk.U.uP.value + dt * vDrop(D) * 0.07) % 1; this.sk.U.uL.value = 0.2 + vDrop(D) * 0.15;
  },
  hud() { const D = shD(), b = !S.dia && S.t > 14.6; return row('Diameter', b ? 'below 2 mm' : len(D)) + row('Falls at', spd(vDrop(b ? 1.5 : D))) + row('Height : width', b ? '≈ 1' : f2(axisR(D))); },
  call() { return S.dia ? (S.dia > 6 ? ['amber', 'At the limit', 'Larger drops break up'] : null) : S.t > 14.6 ? ['green', 'Break-up', 'New small drops can collect again'] : S.t > 11 ? ['amber', 'Too large', 'Air blows the drop up like a bag'] : null; } };

/* ---------- 10 Hagelkorn, aufgeschnitten ---------- */
const HLC = { w: -1 }; function hailNow() { if (HLC.w !== S.w) { HLC.w = S.w; HLC.h = hail(S.w); } return HLC.h; }
const iceEnd = h => { let k = h.L.length - 1; while (k > 1 && !(h.L[k].T < -0.5)) k--; return k; }; // Ende des Wachstums: letztes Mal unter 0 °C
const hailR = D => 0.62 + 0.62 * D / 20; // gezeigter Radius: die Ansicht zoomt mit
MIC.hail = { n: 'Hailstone', T: 30, mm: () => { const D = MIC.hail.D || 1; return D / 2 / hailR(D); }, cam: { all: [[1.6, 0, 0], [1.2, 2.2, 13.5]], near: [[0, 0, 0], [0.3, 0.6, 7]] }, views: [['all', 'Cut and whole', 'Both'], ['near', 'The layers', 'Layers']],
  build(g) {
    this.tx = new T.DataTexture(new Uint8Array(256 * 4), 256, 1, T.RGBAFormat); this.tx.minFilter = this.tx.magFilter = T.LinearFilter; this.U = { tL: { value: this.tx }, uR: { value: 1 } };
    const base = hailStone(), G0 = base.geometry, P = G0.attributes.position, I = G0.index.array, idx = []; for (let i = 0; i < I.length; i += 3) if ([0, 1, 2].every(k => P.getZ(I[i + k]) <= 0.03)) idx.push(I[i], I[i + 1], I[i + 2]); const hg = G0.clone(); hg.setIndex(idx); const half = new T.Mesh(hg, base.material); half.material.side = T.DoubleSide;
    const sh = new T.Shape(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, k = lump(Math.cos(a), Math.sin(a), 0, 2.6, 0.22) * 0.995; i ? sh.lineTo(Math.cos(a) * k, Math.sin(a) * k) : sh.moveTo(Math.cos(a) * k, Math.sin(a) * k); }
    const face = new T.Mesh(new T.ShapeGeometry(sh), new T.ShaderMaterial({ uniforms: this.U, side: T.DoubleSide, vertexShader: 'varying vec3 vP; varying vec3 vW; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D tL; uniform float uR; varying vec3 vP; varying vec3 vW; ${ENV} ${NOISE} void main(){ float a = atan(vP.y, vP.x), r = length(vP.xy) / (1.0 + 0.16 * (vn(vec3(vP.xy / max(length(vP.xy), 1e-3) * 2.6 + 9.0, 9.0)) - 0.5) * 1.8); float o = texture2D(tL, vec2(clamp(r * uR, 0.0, 1.0), 0.5)).r;
  float bub = smoothstep(0.62, 0.75, vn(vec3(vP.xy * uR * 46.0, 2.0))); float rad = vn(vec3(a * 26.0, r * 4.0, 5.0)); vec3 clear = mix(vec3(0.12, 0.27, 0.42), vec3(0.30, 0.52, 0.70), rad * 0.7 + 0.2 * fbm(vP * 7.0)); vec3 milk = mix(vec3(0.84, 0.90, 0.95), vec3(1.0), 0.5 * rad + 0.3 * bub); vec3 c = mix(clear + bub * 0.05, milk, o);
  vec3 V = normalize(cameraPosition - vW); c += envC(reflect(-V, vec3(0.0, 0.0, 1.0))) * 0.10; c *= 1.0 - 0.35 * smoothstep(0.93, 1.02, r); gl_FragColor = vec4(c, 1.0); }` })); face.position.z = 0.02;
    this.cut = new T.Group(); this.cut.add(half, face); g.add(this.cut); this.whole = hailStone(); this.whole.position.x = 4.6; g.add(this.whole);
    ML('hail', 'Opaque layer<small>dry growth</small>', () => this.lay(1), { pr: 1, c: '#ffffff' }); ML('hail', 'Clear layer<small>wet growth</small>', () => this.lay(0), { pr: 2, c: '#58a8e0' }); ML('hail', 'Graupel core', () => V(0, 0, 0.1), { pr: 3, c: '#ffd9a0' }); ML('hail', 'Whole stone', () => V(4.6, this.R + 0.15, 0), { pr: 4, c: '#ff9d3c' });
  },
  data() { const h = hailNow(); if (this.h !== h) { this.h = h; const e = iceEnd(h); this.D1 = h.max; const O = new Float32Array(256).fill(1); let j = 0; for (let i = 0; i < 256; i++) { const D = i / 255 * h.max; while (j < e && h.L[j].D < D) j++; O[i] = D < 4 ? 1 : h.L[j].wet ? 0 : 1; } for (let i = 0; i < 256; i++) { let s = 0, n = 0; for (let k = -2; k <= 2; k++) if (O[i + k] !== undefined) { s += O[i + k]; n++; } this.tx.image.data[i * 4] = s / n * 255; this.tx.image.data[i * 4 + 3] = 255; } this.O = O; this.tx.needsUpdate = true; this.e = e; } const i = Math.min(this.e, Math.floor(clamp(S.t / 28, 0, 1) * this.e)); return h.L[i]; },
  lay(o) { let a = -1, b = -1, best = 0, bm = -1; const n = Math.floor(256 * this.D / this.D1); for (let i = 38; i < n; i++) { if (this.O[i] === o) { if (a < 0) a = i; b = i; if (b - a > best) { best = b - a; bm = (a + b) / 2; } } else a = -1; } if (bm < 0) return null; const r = bm / 255 * this.D1 / this.D * this.R, w = o ? 2.4 : 0.75; return V(Math.cos(w) * r, Math.sin(w) * r, 0.05); },
  upd(t) { const q = this.data(); this.D = Math.max(1, q.D); this.R = hailR(this.D); this.U.uR.value = this.D / this.D1; this.cut.scale.setScalar(this.R); this.whole.scale.setScalar(this.R); this.whole.rotation.y = clock.value * 0.25; },
  hud() { const q = this.data(); return row('Diameter', len(q.D)) + row('Temperature', tC(q.T)) + row('Falls at', spd(q.v)) + row('Growth', q.D < 5 ? 'graupel' : q.T < -38 ? 'none, too cold' : q.wet ? 'wet, clear ice' : 'dry, opaque ice') + row('Updraught', S.w + ' m/s', '', 1); },
  call() { const q = this.data(); return hailNow().max < 5 ? ['amber', 'Updraught too weak', 'Only small graupel'] : q.D < 5 ? ['blue', 'Graupel', 'The core of the hailstone'] : q.T < -38 ? ['amber', 'Above −38 °C level', 'No liquid water, no growth'] : q.wet ? ['blue', 'Wet growth', 'Water spreads, then freezes clear'] : ['green', 'Dry growth', 'Freezes at once and traps air']; } };

/* ---------- 11 Niederschlagsarten nebeneinander ---------- */
const TY = {
  DZ: { n: 'Drizzle', x: -19.4, d: 0.4, r: 0.3, size: 'below 0.5 mm', fall: 'about 1–2 m/s', cloud: 'Stratus', how: 'Coalescence in a thin, warm cloud with weak updraught.', note: 'Often with poor visibility and a low cloud base. FZDZ when supercooled.' },
  RA: { n: 'Rain', x: -16.4, d: 2.6, r: 1.6, size: '0.5 mm or more, up to about 6 mm', fall: '2–9 m/s', cloud: 'Nimbostratus, altostratus. As showers: cumulus, cumulonimbus', how: 'Mostly melted snowflakes, in warm clouds by coalescence alone.', note: 'FZRA when supercooled: freezes on contact.' },
  SN: { n: 'Snow', x: -9.6, d: 10, r: 4.6, size: 'crystals of some mm, flakes of cm', fall: 'about 1 m/s', cloud: 'Nimbostratus, altostratus. As showers: cumulus, cumulonimbus', how: 'Ice crystals grow from vapour and hook together.', note: 'Reduces visibility far more than rain of the same intensity.' },
  SG: { n: 'Snow grains', x: -3.4, d: 0.8, r: 0.6, size: 'below 1 mm', fall: 'below 1 m/s', cloud: 'Stratus or fog, never as a shower', how: 'The frozen partner of drizzle: tiny, white, flat or long.', note: 'Only small amounts.' },
  PL: { n: 'Ice pellets', x: 0.2, d: 3.4, r: 1.8, size: 'below 5 mm', fall: '5–8 m/s', cloud: 'Nimbostratus, altostratus', how: 'Snow melts in a warm layer and freezes again in the cold air below.', note: 'Sign of freezing rain higher up.' },
  GS: { n: 'Small hail or snow pellets', x: 5, d: 4.4, r: 2.2, size: 'below 5 mm', fall: '1–5 m/s', cloud: 'Cumulus, cumulonimbus: showers', how: 'Snow pellets are graupel: crystals covered with rime.', note: 'White and soft. Small hail has a shell of ice.' },
  GR: { n: 'Hail', x: 19, d: 22, r: 9, size: '5 mm or more, sometimes above 5 cm', fall: '9–30 m/s', cloud: 'Cumulonimbus only', how: 'Graupel stays in strong updraughts and collects supercooled water.', note: 'Severe damage to nose, windscreen, leading edges and engines.' },
};
MIC.types = { n: 'Types', T: 0, mm: () => 1, cam: { all: [[5, 0, 0], [5, 10, 70]] }, views: [['all', 'All to scale', 'All'], ['sel', 'Selected type', 'One']],
  camOf(id) { if (id !== 'sel') return null; const q = TY[S.type]; return [[q.x, 0, 0], [q.x + q.r * 0.7, q.r * 1.7, q.r * 5.4]]; },
  build(g) {
    const mk = { DZ: () => dropMesh(0.4), RA: () => dropMesh(2.6), SN: () => { const m = flake(); m.scale.setScalar(2.0); return m; }, SG: () => { const m = lumpy(4, 0.4, rimeMat(), v => { v.y *= 0.55; }, 40); m.scale.setScalar(0.4); return m; }, PL: () => { const m = pellet(); m.scale.setScalar(1.7); return m; }, GS: () => { const m = graupel(); m.scale.setScalar(2.2); return m; }, GR: () => { const m = hailStone(); m.scale.setScalar(11); return m; } };
    this.m = {}; for (const k in TY) { const m = mk[k](), q = TY[k]; m.position.x = q.x; g.add(m); this.m[k] = m; ML('types', `${k}<small>${q.n}</small>`, () => V(q.x, S.view === 'sel' ? q.r * 1.25 : { DZ: 1.2, RA: 4.6, SN: 3.6, SG: 1.4, PL: 5.4, GS: 3.0, GR: 11.6 }[k], 0), { show: () => S.view !== 'sel' || k === S.type, pr: k === S.type ? 0 : 1, c: { DZ: '#6db6ff', RA: '#2f8bff', SN: '#ffffff', SG: '#ffffff', PL: '#43e0a0', GS: '#ffd9a0', GR: '#ff9d3c' }[k], act: 'type:' + k }); }
  },
  upd() { for (const k in this.m) this.m[k].visible = S.view !== 'sel' || k === S.type; for (const k in this.m) if (k !== 'RA' && k !== 'DZ') this.m[k].rotation.y = clock.value * 0.2; },
  hud() { const q = TY[S.type]; return row('Code', S.type) + row('Diameter', q.size.split(',')[0]) + row('Falls at', q.fall); } };

for (const k in MIC) { const m = MIC[k]; m.G = new T.Group(); m.G.visible = false; micro.add(m.G); m.ready = false; }
function placeMicro(dt) { const k = msNow(), m = MIC[k]; for (const j in MIC) MIC[j].G.visible = j === k; if (!m.ready) { m.ready = true; m.build(m.G); } m.upd(m.T ? S.t : clock.value, dt); }
