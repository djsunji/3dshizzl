// Der Flug durch die Aschewolke: Dejans A321neo in FL350. Das Flugzeug steht im Ursprung, die Welt (Wolke, Wolkendecke, Spur) zieht
// vorbei und dreht mit. Aschewolke als Volumen, Schleier um das Flugzeug, Elmsfeuer an Nase, Scheiben und Vorderkanten,
// Glühen im Einlauf, Flammen aus der Düse beim Pumpen. Bahn und Triebwerkswerte kommen aus VA.run.
const FLYG = new T.Group(); scene.add(FLYG); FLYG.visible = false;
const WROT = new T.Group(), WTR = new T.Group(); FLYG.add(WROT); WROT.add(WTR);
const PLN = new T.Group(); FLYG.add(PLN); PLN.rotation.order = 'YZX';
let A3 = null, EPOS = [], FLY = null;
const flyU = { night: { value: 1 }, murk: { value: 0 } };

/* ---------- Himmel und Wolkendecke tief unten ---------- */
const FSKY = new T.Mesh(new T.SphereGeometry(110000, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { uN: flyU.night, uM: flyU.murk },
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uN, uM; varying vec3 vP; float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  void main(){ vec3 d = normalize(vP); float h = d.y; vec3 day = mix(vec3(0.62, 0.76, 0.90), vec3(0.055, 0.16, 0.42), pow(clamp(h * 1.5, 0.0, 1.0), 0.6)); if (h < 0.0) day = mix(vec3(0.62, 0.76, 0.90), vec3(0.42, 0.55, 0.70), clamp(-h * 5.0, 0.0, 1.0));
    vec3 ni = mix(vec3(0.030, 0.045, 0.085), vec3(0.004, 0.007, 0.022), pow(clamp(h * 1.8, 0.0, 1.0), 0.6)); vec3 c3 = floor(d * 190.0); float st = h31(c3); vec3 f = fract(d * 190.0) - 0.5; ni += vec3(0.8, 0.88, 1.0) * step(0.9965, st) * smoothstep(0.42, 0.0, length(f)) * smoothstep(0.0, 0.25, h);
    vec3 m = mix(vec3(0.30, 0.255, 0.21), vec3(0.030, 0.026, 0.026), uN); gl_FragColor = vec4(mix(mix(day, ni, uN), m, uM), 1.0);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }` }));
FSKY.renderOrder = -10; FSKY.frustumCulled = false; FLYG.add(FSKY);
const deckU = { uN: flyU.night, uM: flyU.murk, uO: { value: new T.Vector2() } };
const DECK = new T.Mesh(new T.CircleGeometry(105000, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: deckU,
  vertexShader: 'varying vec2 vP; void main(){ vP = vec2(position.x, -position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uN, uM; uniform vec2 uO; varying vec2 vP; float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  float fb(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.13 + 7.1; a *= 0.5; } return s; }
  void main(){ vec2 w = (vP + uO) / 5200.0; float a = fb(w + fb(w * 0.6) * 0.9), b = fb(w + vec2(0.12, 0.1) + fb(w * 0.6) * 0.9); float cov = smoothstep(0.40, 0.58, a), li = clamp(0.72 + (a - b) * 3.2, 0.35, 1.15), r = length(vP) / 105000.0;
    vec3 sea = mix(vec3(0.045, 0.115, 0.20), vec3(0.004, 0.007, 0.014), uN), cl = mix(vec3(0.86, 0.89, 0.93), vec3(0.045, 0.055, 0.085), uN) * li; vec3 c = mix(sea, cl, cov); vec3 hz = mix(vec3(0.62, 0.76, 0.90), vec3(0.030, 0.045, 0.085), uN);
    c = mix(c, hz, smoothstep(0.12, 0.85, r)); gl_FragColor = vec4(mix(c, mix(vec3(0.30, 0.255, 0.21), vec3(0.030, 0.026, 0.026), uN), uM), 1.0 - smoothstep(0.86, 1.0, r));
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }` }));
DECK.rotation.x = -Math.PI / 2; DECK.renderOrder = -9; DECK.frustumCulled = false; WROT.add(DECK);

/* ---------- Die Wolke: Kasten in km, Dichte wie VA.ashAt, Rand vom Rauschen gebrochen ---------- */
const C0 = VA.CLD, FKM = 0.0003048, cloudU = { tN: { value: makeVolumenWolke.noise || null }, uN: flyU.night, uT: { value: 0 }, uSun: { value: V(-0.55, 0.62, 0.56).normalize() },
  uMin: { value: V(C0.x0 / 1000 - 0.4, C0.f0 * FKM - 0.3, C0.z0 / 1000) }, uMax: { value: V(C0.x1 / 1000, C0.f1 * FKM + 0.3, C0.z1 / 1000) }, uCam: { value: V(0, 0, 0) } };
const CLOUD = GL2 ? (() => {
  const a = cloudU.uMin.value, b = cloudU.uMax.value, g = new T.BoxGeometry(b.x - a.x, b.y - a.y, b.z - a.z); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: cloudU, transparent: true, depthWrite: false, side: T.BackSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `precision highp sampler3D; uniform sampler3D tN; uniform vec3 uMin, uMax, uSun, uCam; uniform float uN, uT; varying vec3 vP;
    float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float dens(vec3 p){
      float s = min(min((p.x - uMin.x) / 2.6, (uMax.x - p.x) / 6.0), min(min((p.y - uMin.y) / 1.3, (uMax.y - p.y) / 1.1), min((p.z - uMin.z) / 7.0, (uMax.z - p.z) / 7.0)));
      s = clamp(s, 0.0, 1.0); if (s <= 0.0) return 0.0; s = s * s * (3.0 - 2.0 * s);
      vec3 q = vec3(p.x * 0.085, p.y * 0.17, p.z * 0.085); float n = texture(tN, q).r * 0.58 + texture(tN, q * 2.9 + 0.3).r * 0.28 + texture(tN, q * 7.3 + 0.6).r * 0.14;
      return clamp((n - (1.0 - s) * 0.86) / max(s, 0.1) * 1.5, 0.0, 1.0);
    }
    void main(){ vec3 ro = uCam, rd = normalize(vP - ro), a = (uMin - ro) / rd, b = (uMax - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) discard;
      float j = h12(gl_FragCoord.xy), t = tn + 0.12 * j; vec3 col = vec3(0.0); float Tr = 1.0;
      for (int i = 0; i < 110; i++) { if (t > tf || Tr < 0.02) break; float dt = 0.14 + (t - tn) * 0.035 + t * 0.006; vec3 p = ro + rd * t; float d = dens(p);
        if (d > 0.004) { float sh = dens(p + uSun * 0.5) * 0.5 + dens(p + uSun * 1.5) * 1.1; float sun = exp(-sh * 1.9), al = 1.0 - exp(-d * dt * 1.5);
          vec3 c = mix(vec3(0.40, 0.345, 0.29), vec3(0.19, 0.155, 0.13), d) * (0.42 + 1.05 * sun); c = mix(c, c * vec3(0.055, 0.06, 0.082), uN); col += Tr * al * c; Tr *= 1.0 - al; }
        t += dt; }
      float al = 1.0 - Tr; if (al < 0.004) discard; gl_FragColor = vec4(col / al, 1.0);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      gl_FragColor = vec4(gl_FragColor.rgb * al, al);
    }` }));
  m.scale.setScalar(1000); m.frustumCulled = false; m.renderOrder = 1; WTR.add(m);
  const inv = new T.Matrix4(); m.onBeforeRender = (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cloudU.uCam.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); };
  return m;
})() : null;

/* ---------- Spur des Flugzeugs (Ansicht «The turn») ---------- */
const TRAIL = {}; const trailMat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0.95, depthTest: false });
Object.keys(VA.RUNS).forEach(k => { const R = VA.run(k).R, pos = [], col = [], idx = [], st = 2; let n = 0;
  for (let i = 0; i < R.length; i += st) { const r = R[i], h = r.hd * DEG, w = 260, y = r.ft * 0.3048; pos.push(r.x - Math.sin(h) * w, y, r.z - Math.cos(h) * w, r.x + Math.sin(h) * w, y, r.z + Math.cos(h) * w); const c = lin(!r.e[0].lit ? '#e0364b' : r.ash > 0.3 ? '#f2a516' : '#2fd07a'); for (let j = 0; j < 2; j++) col.push(c.r, c.g, c.b); if (n) idx.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n - 1, 2 * n + 1, 2 * n); n++; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, trailMat); m.renderOrder = 4; m.frustumCulled = false; WTR.add(m); TRAIL[k] = m; });

/* ---------- Weiche Lichtpunkte (Elmsfeuer, Positionslichter) ---------- */
const dotTex = (() => { const { c, g, t } = canvasTex(64, 64), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); t.needsUpdate = true; return t; })();
const glowSp = (c, s, k) => { const m = new T.Sprite(new T.SpriteMaterial({ map: dotTex, color: lin(c).multiplyScalar(k || 1), blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); m.scale.setScalar(s); return m; };

/* ---------- Flugzeug mit allem, was an ihm leuchtet ---------- */
let ELMO = [], EGLOW = [], INGL = [], FLAME = [], NAV = [], BEAM = [], GRAIN = null;
const flameMat = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: { value: 0 }, uA: { value: 0 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uT, uA; varying vec2 vU; float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  void main(){ float s = 1.0 - vU.y, a = n(vec2(vU.x * 12.0, s * 5.0 - uT * 13.0)) * 0.6 + n(vec2(vU.x * 24.0, s * 11.0 - uT * 22.0)) * 0.4; float k = smoothstep(s * 0.95, s * 0.95 + 0.35, a + 0.12) * (1.0 - s); gl_FragColor = vec4(mix(vec3(3.2, 0.75, 0.12), vec3(4.0, 2.7, 1.1), k) * k * uA, k * uA); }` });
function buildPlane() {
  if (A3) return; A3 = window.makeA321(T, renderer, { low: phoneLike(), shadow: false }); A3.pose({ gear: 0, conf: 0 });
  const H = new T.Group(); H.position.y = -3.9; H.add(A3.ROOT); PLN.add(H);
  const e = A3.DIM.eng, r = rng(31), ex = A3.OX - e.x;
  [1, -1].forEach((sd, j) => {
    const z = -sd * e.z;                                     // Triebwerk 1 links (−z)
    EPOS.push(V(ex, e.y - 3.9, z));
    const g = glowSp('#ffb676', 2.3, 1.5); g.position.set(ex + 0.55, e.y, z); H.add(g); INGL.push(g);
    const h = glowSp('#ff7a2c', 1.7, 1.2); h.position.set(ex - 3.75, e.y, z); H.add(h); EGLOW.push(h);
    const f = new T.Group(); [[0.40, 5.2], [0.28, 7.6]].forEach(([w, L]) => { const cg = new T.CylinderGeometry(w * 0.5, w, L, 24, 8, true); cg.rotateZ(Math.PI / 2); cg.translate(-L / 2, 0, 0); const m = new T.Mesh(cg, flameMat()); f.add(m); }); f.position.set(ex - 3.45, e.y, z); H.add(f); FLAME.push(f);
  });
  // Elmsfeuer: feine verzweigte Büschel an Nase, Scheibenrahmen und Vorderkanten in acht Gruppen, die abwechselnd zünden
  const sets = Array.from({ length: 8 }, () => []); let q = 0;
  const brush = (p, d, L) => { const o = sets[q++ % 8]; for (let b = 0; b < 3; b++) { let a = p.clone(), dir = d.clone().add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.9)).normalize(); for (let i = 0; i < 4; i++) { const n = a.clone().add(dir.clone().multiplyScalar(L * (0.16 + r() * 0.14))); o.push(a.x, a.y, a.z, n.x, n.y, n.z); a = n; dir.add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.0)).normalize(); } } };
  [1, -1].forEach(sd => { for (let s = 2.6; s < 17.4; s += 0.38) brush(A3.W[sd].pt(s, 0.002, true), V(1, 0.1, 0), 0.5); for (let s = 1; s < 6; s += 0.5) brush(A3.H[sd].pt(s, 0.002, true), V(1, 0, 0), 0.4); });
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, ew = 1.24; [1, -1].forEach(sd => { if (i % 2) return; brush(V(ex + 0.85, e.y + Math.cos(a) * ew, sd * e.z + Math.sin(a) * ew), V(1, 0, 0), 0.3); }); }
  const ws = A3.probes.ws; for (let i = 0; i < 26; i++) { const u = r() * 2 - 1; const p = ws.clone().add(V(-0.35 * Math.abs(r()), (r() - 0.35) * 0.7, 0)); p.z = ws.z + (r() - 0.2) * 1.2 * 1; if (u > 0) p.z = -p.z; brush(p, V(0.8, 0.6, Math.sign(p.z) * 0.3), 0.55); }
  brush(A3.P(0, A3.DIM.noseY - A3.CY, 0), V(1, 0, 0), 0.8); brush(A3.probes.pitot.clone(), V(1, -0.2, -0.6), 0.5); brush(A3.probes.tat.clone(), V(1, -0.2, -0.6), 0.4);
  ELMO = sets.map(o => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o, 3)); const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: new T.Color(0.10, 0.17, 1.9), toneMapped: false, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); H.add(m); return m; });
  const hz = []; [1, -1].forEach(sd => { for (let s = 2.6; s < 17.6; s += 0.9) hz.push(A3.W[sd].pt(s, 0.0, true)); }); hz.push(ws.clone().add(V(0.15, 0.1, 0)), V(ws.x + 0.15, ws.y + 0.1, -ws.z), A3.P(0.1, A3.DIM.noseY - A3.CY, 0));
  const hg = new T.BufferGeometry().setFromPoints(hz), hm = new T.Points(hg, new T.PointsMaterial({ map: dotTex, size: 1.5, color: new T.Color(0.35, 0.4, 1.5), blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); H.add(hm); ELMO.haze = hm;
  const tip = sd => A3.W[sd].pt(17.7, 0.35, true); [['#ff3a3a', tip(-1)], ['#35ff7a', tip(1)], ['#ffffff', A3.P(A3.LEN - 0.2, 0.9, 0)]].forEach(([c, p]) => { const g = glowSp(c, 0.9, 1.6); g.position.copy(p); H.add(g); NAV.push(g); });
  const bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uA: { value: 0 } }, vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform float uA; varying vec2 vU; varying vec3 vN, vV; void main(){ float k = pow(abs(dot(normalize(vN), normalize(vV))), 2.0) * pow(vU.y, 1.6); gl_FragColor = vec4(vec3(1.0, 0.93, 0.8) * k * uA, k * uA); }' });
  [1, -1].forEach(sd => { const L = 34, g = new T.CylinderGeometry(0.1, 3.6, L, 32, 1, true); g.rotateZ(Math.PI / 2); g.rotateY(Math.PI); g.translate(L / 2, 0, 0); const m = new T.Mesh(g, bm); const p = A3.W[sd].pt(2.7, 0.01, false); m.position.copy(p); m.rotation.z = -0.03; H.add(m); BEAM.push(m); }); BEAM.mat = bm;
  // Ascheteilchen, die am Flugzeug vorbeiziehen
  const N = 900, gp = new Float32Array(N * 6), rr0 = rng(8); GRAIN = { N, P: Array.from({ length: N }, () => [rr0() * 90 - 45, rr0() * 26 - 13, rr0() * 44 - 22, 0.35 + rr0() * 0.9]), a: gp };
  const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(gp, 3).setUsage(T.DynamicDrawUsage)); GRAIN.m = new T.LineSegments(gg, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })); GRAIN.m.frustumCulled = false; FLYG.add(GRAIN.m);
}
label('tag', 'Engine 1', '#e0364b', () => EPOS[0].clone().applyEuler(PLN.rotation).add(V(0, 1.6, 0)), () => S.scene === 'fly' && !!A3 && !TURNV(), 3);
label('tag', 'St Elmo\'s fire', '#6f7bff', () => A3.probes.ws.clone().add(V(0, -2.9, 0)).applyEuler(PLN.rotation), () => S.scene === 'fly' && !!A3 && !TURNV() && S.night && FLY && FLY.ash > 0.4, 2);
label('ac own', 'A321neo', '', () => PLN.position.clone().add(V(0, 900, 0)), () => S.scene === 'fly' && TURNV(), 1);
label('st', 'Edge of the ash', '#a08568', () => WTR.localToWorld(V(C0.x0 + 900, C0.f1 * 0.3048, 0)), () => S.scene === 'fly' && TURNV(), 3);
const TURNV = () => S.view === 'turn' || S.view === 'top';

/* ---------- Bild zur Sekunde S.ft ---------- */
const flyFog = new T.FogExp2(0x8d8172, 0);
function placeFly(now, dt) {
  buildPlane(); const s = FLY = VA.sample(S.run, S.ft), tv = TURNV(), n = S.night ? 1 : 0, w = now / 1000;
  WROT.rotation.y = tv ? 0 : -s.hd * DEG; WTR.position.set(-s.x, -s.ft * 0.3048, -s.z); DECK.position.y = -(s.ft - 7000) * 0.3048;
  deckU.uO.value.set(s.x, s.z);
  const pitch = 2.5 + clamp(s.vs / 60 * 0.3048 / s.tas / DEG, -6, 6); PLN.rotation.set(-s.bank * DEG, tv ? s.hd * DEG : 0, pitch * DEG); PLN.scale.setScalar(tv ? 105 : 1);
  const mk = tv ? 0 : smooth(s.ash, 0.05, 0.9); flyU.night.value = n; flyU.murk.value = mk * 0.92; cloudU.uT.value = w; FSKY.position.copy(camera.position);
  flyFog.color.copy(lin(n ? '#262220' : '#968978')); flyFog.density = mk * 0.0062; scene.fog = flyFog;
  scene.environment && (A3.allMats.forEach(m => { if (m.envMapIntensity !== undefined) { if (m.userData.e0 === undefined) m.userData.e0 = m.envMapIntensity; m.envMapIntensity = m.userData.e0 * lerp(n ? 0.2 : 1, n ? 0.14 : 0.62, mk); } }));
  keyL.intensity = (n ? 0.16 : 1.15) * (1 - mk * 0.7); hemiL.intensity = (n ? 0.14 : 0.8) * (1 - mk * 0.25); rimL.intensity = n ? 0.22 : 0.3; keyL.color.set(n ? 0xa9c0f0 : 0xfff4e6);
  // Elmsfeuer: nur in der Asche, zuckt; am Tag kaum zu sehen
  const el = tv ? 0 : smooth(s.ash, 0.2, 0.8) * (n ? 1 : 0.12), f = Math.floor(w * 17); ELMO.forEach((m, i) => { const a = Math.sin(f * 12.9898 + i * 78.233) * 43758.5453, k = a - Math.floor(a); m.visible = el > 0.02 && k > 0.45; m.material.opacity = el * (0.35 + 0.65 * k); }); ELMO.haze.visible = el > 0.02; ELMO.haze.material.opacity = el * (0.45 + 0.25 * Math.sin(w * 31) * Math.sin(w * 13.7));
  s.e.forEach((e, j) => { const su = e.lit && e.sm < 6 && s.ash > 0.1, a = Math.sin(f * 3.17 + j * 9.1) * 1e4, k = a - Math.floor(a), burst = su ? (k > 0.35 ? 0.9 + k * 0.8 : 0.15) : 0;
    INGL[j].material.opacity = tv ? 0 : clamp(s.ash * (e.lit ? 0.25 + e.n1 * 0.75 : 0) * (n ? 0.95 : 0.3), 0, 1); INGL[j].visible = INGL[j].material.opacity > 0.01; EGLOW[j].material.opacity = tv ? 0 : e.lit ? clamp((e.egt - 480) / 500, 0, 1) * (n ? 0.8 : 0.25) + burst * 0.5 : 0;
    FLAME[j].visible = burst > 0 && !tv; FLAME[j].children.forEach(m => { m.material.uniforms.uT.value = w + j * 3; m.material.uniforms.uA.value = burst * (n ? 1 : 0.8); }); });
  A3.fans.forEach((q, j) => { const e = s.e[q.left ? 0 : 1]; q.a = (q.a || 0) + Math.min(0.16, dt * (0.6 + e.n1 * 9)); q.set(q.a); });
  NAV.forEach(g => { g.visible = !tv && !!n; }); BEAM.mat.uniforms.uA.value = tv || !n ? 0 : 0.10 + 0.30 * mk; BEAM.forEach(m => { m.visible = !tv && !!n; });
  const G = GRAIN, go = tv ? 0 : s.ash; G.m.visible = go > 0.05; if (G.m.visible) { const L = 1; G.P.forEach((p, i) => { if (S.play) { p[0] -= dt * 62; if (p[0] < -45) p[0] += 90; } G.a.set([p[0], p[1], p[2], p[0] + p[3] * L, p[1], p[2]], i * 6); }); G.m.geometry.attributes.position.needsUpdate = true; G.m.material.opacity = go * (n ? 0.22 : 0.4); G.m.material.color.copy(lin(n ? '#a99a86' : '#54483c')); }
  Object.keys(TRAIL).forEach(k => { TRAIL[k].visible = tv && k === S.run; });
}
// Leerer Zustand, wenn die Szene wechselt
function leaveFly() { scene.fog = null; keyL.color.set(0xfff4e6); rimL.intensity = 0.3; applyTheme(); }
