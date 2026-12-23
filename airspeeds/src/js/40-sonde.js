// «Probe»: ein Staurohr, stark vergrössert und aufgeschnitten. Strömung um einen stumpfen Körper (Parallelströmung und Quelle), Farbe nach
// örtlichem Druck. Daneben derselbe Luftwürfel draussen und im Rohr: bei hoher Machzahl wird er zusammengedrückt.
const PROBE = group(scene), P_R = 9, P_IN = 6; let PQ = null, PIN = null, PBOX = null;
const pU = { uPx: PXU };
const DOT_VS = 'attribute vec3 aC; uniform float uPx; varying vec3 vC; void main(){ vC = aC; vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(1.25 / (uPx * -v.z), 3.0, 30.0); }',
  DOT_FS = 'varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; if (length(q) > 0.5) discard; gl_FragColor = vec4(vC * (1.0 - 0.45 * smoothstep(0.1, 0.5, length(q + vec2(0.12, 0.12)))), 1.0); }';
function dots(n, parent) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aC', new T.BufferAttribute(new Float32Array(n * 3), 3)); const p = new T.Points(g, new T.ShaderMaterial({ uniforms: pU, vertexShader: DOT_VS, fragmentShader: DOT_FS })); p.frustumCulled = false; parent.add(p); return p; }
const pcol = (cp, a, i) => { const u = clamp(cp, -0.6, 1); let c; if (u < 0) c = [0.75 + u * 0.9, 0.9 + u * 0.45, 1]; else c = [lerp(0.75, 1, Math.min(1, u * 2)), lerp(0.9, 0.38, u), lerp(1, 0.1, u)]; a[i] = c[0]; a[i + 1] = c[1]; a[i + 2] = c[2]; };
function buildProbe() {
  if (PQ) return;
  const met = mStd('#c3cad4', { metalness: 0.75, roughness: 0.32, side: T.DoubleSide }), cut = new T.MeshBasicMaterial({ color: new T.Color('#c2452d'), side: T.DoubleSide }), inn = mStd('#5b6676', { metalness: 0.4, roughness: 0.6, side: T.DoubleSide });
  // Rohr: Umriss (x nach hinten, r), hintere Hälfte
  const prof = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; prof.push(new T.Vector2(P_IN + (P_R - P_IN) * Math.sin(a), -(1 - Math.cos(a)) * 5)); } prof.push(new T.Vector2(P_R, -86));
  const half = (pts, mat) => { const g = new T.LatheGeometry(pts, 40, Math.PI / 2, Math.PI); g.rotateZ(-Math.PI / 2); return mesh(g, mat, PROBE); };
  half(prof, met); half([new T.Vector2(P_IN, 0), new T.Vector2(P_IN, -78), new T.Vector2(0.01, -78)], inn);
  for (const s of [1, -1]) { const sh = new T.Shape(); prof.forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](p.y, s * p.x)); sh.lineTo(-86, 0); sh.lineTo(-78, 0); sh.lineTo(-78, s * P_IN); sh.lineTo(0, s * P_IN); mesh(new T.ShapeGeometry(sh), cut, PROBE); }
  // Halter zur Rumpfwand, Wand mit Nieten, statische Öffnungen
  const st = new T.Shape(); st.moveTo(-50, 0); st.lineTo(-74, 0); st.lineTo(-88, 40); st.lineTo(-54, 40); mesh(new T.ExtrudeGeometry(st, { depth: 6, bevelEnabled: false }).translate(0, 0, -3).rotateX(-Math.PI / 2), met, PROBE, [0, 0, -8.6]);
  const wall = mStd('#9fb0c4', { roughness: 0.7, metalness: 0.1, envMapIntensity: 0.4 }); mesh(new T.BoxGeometry(330, 170, 3), wall, PROBE, [-20, -6, -45.5]);
  const nie = new T.InstancedMesh(new T.SphereGeometry(0.75, 10, 6), mStd('#b8c1cc', { metalness: 0.5 }), 200), mm = new T.Matrix4(); let k = 0; for (const y of [58, -72]) for (let x = -180; x < 140; x += 6.5) if (k < 200) nie.setMatrixAt(k++, mm.makeTranslation(x, y, -43.9)); nie.count = k; PROBE.add(nie);
  mesh(new T.CylinderGeometry(15, 15, 1, 48).rotateX(Math.PI / 2), met, PROBE, [38, -48, -43.6]); for (const [x, y] of [[0, 0], [-5, 5], [5, 5], [-5, -5], [5, -5]]) mesh(new T.CircleGeometry(1.4, 20), new T.MeshBasicMaterial({ color: 0x10151d }), PROBE, [38 + x, -48 + y, -43]);
  const N = COARSE ? 420 : 760, R = rng(77); PQ = dots(N, PROBE); PQ.P = []; for (let i = 0; i < N; i++) { const q = { s: 0, r: 0, f: 0 }; spawn(q, R); q.s = -62 + R() * 150; PQ.P.push(q); } PQ.R = R; warm();
  PIN = dots(150, PROBE); PIN.Q = [...Array(150)].map(() => { const f = Math.PI / 2 + R() * Math.PI, r = Math.sqrt(R()) * 5.2; return [-3 - R() * 73, Math.sin(f) * r * (R() < 0.5 ? -1 : 1), -Math.abs(Math.cos(f)) * r - 0.2, R() * TAU]; });
  // Zwei Luftwürfel über dem Rohr
  const box = (x, c) => { const g = group(PROBE, [x, 26, 0]), e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: new T.Color('#0e1b2c') })), f = mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: 0.32, depthWrite: false }), g), d = dots(60, g); e.scale.setScalar(24); e.position.y = 12; g.add(e); d.Q = [...Array(60)].map(() => [R() - 0.5, R(), R() - 0.5]); g.f = f; g.d = d; g.set = h => { f.scale.set(24, h * 24, 24); f.position.y = h * 12; const p = d.geometry.attributes.position, a = d.geometry.attributes.aC; d.Q.forEach((q, i) => { p.setXYZ(i, q[0] * 22, (0.04 + q[1] * 0.92) * h * 24, q[2] * 22); pcol(c === '#7ec8ff' ? 0 : 0.9, a.array, i * 3); }); p.needsUpdate = a.needsUpdate = true; }; return g; };
  PBOX = [box(48, '#7ec8ff'), box(-34, '#ff8a3c')];
}
// Teilchen in Strömungskoordinaten: s stromab (−x), r Abstand von der Achse. Quelle bei s = R/2, Körper wird R breit.
function vel(s, r) { const m = P_R * P_R / 4, d = s - P_R / 2, q = Math.pow(d * d + r * r, 1.5) || 1; return [1 + m * d / q, m * r / q]; }
function spawn(q, R) { q.s = -62 - R() * 4; q.r = 0.3 + Math.pow(R(), 0.85) * 23; q.f = (R() < 0.5 ? 0 : Math.PI) + (R() - 0.5) * 0.7; }
function moveQ(q, ds) { const v = vel(q.s, q.r); q.s += v[0] * ds; q.r = Math.max(0.05, q.r + v[1] * ds); if (q.s > -2 && q.r < P_R + 0.7) q.r = Math.max(q.r, q.s > 1 ? P_R + 0.7 : 0.05); q.cp = 1 - v[0] * v[0] - v[1] * v[1]; }
function warm() { for (let k = 0; k < 500; k++) for (const q of PQ.P) { moveQ(q, 0.35); if (q.s > 88) spawn(q, PQ.R); } }
function stepProbe(dt, now) {
  const s = S.now, sp = S.play ? clamp(s.tas / 460, 0, 1.3) * 46 * dt : 0, pa = PQ.geometry.attributes.position, ca = PQ.geometry.attributes.aC;
  PQ.P.forEach((q, i) => { let left = sp; while (left > 0) { const d = Math.min(0.5, left); moveQ(q, d); left -= d; } if (q.s > 88) spawn(q, PQ.R); pa.setXYZ(i, -q.s, Math.cos(q.f) * q.r, Math.sin(q.f) * q.r); pcol(q.cp || 0, ca.array, i * 3); }); pa.needsUpdate = ca.needsUpdate = true;
  const n = Math.round(100 * (S.comp ? stagRho(s.M) : 1)), a = PIN.geometry.attributes.position, c = PIN.geometry.attributes.aC; PIN.geometry.setDrawRange(0, Math.min(150, n)); PIN.Q.forEach((q, i) => { const t = now * 0.002 + q[3]; a.setXYZ(i, q[0] + Math.sin(t) * 0.5, q[1] + Math.cos(t * 1.3) * 0.35, q[2]); pcol(1, c.array, i * 3); }); a.needsUpdate = c.needsUpdate = true;
  PBOX[0].set(1); PBOX[1].set(S.comp ? 1 / stagRho(s.M) : 1);
}
