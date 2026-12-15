/* ====================== UMGEBUNG: VORFELD EINES REGIONALFLUGHAFENS ======================
   Klarer Tag, Betonplatten mit Rollführungslinie, dahinter Gras, eine Piste und flache Hügel im Dunst.
   Die Umgebung bleibt ruhig, damit das Flugzeug im Vordergrund steht. */
const ENV = { g: new T.Group() };
scene.add(ENV.g);
const HORIZON = 0xa3b7ca;
scene.background = new T.Color(HORIZON);
scene.fog = new T.Fog(HORIZON, 140, 2200);
const SUN_DIR = V(-28, 62, 36).normalize();

/* Himmel: dunstiger Horizont, oben tiefes Blau, heller Schimmer in Sonnenrichtung */
(function () {
  const g = new T.SphereGeometry(1900, 64, 32), p = g.attributes.position, col = new Float32Array(p.count * 3);
  const c0 = lin(HORIZON), c1 = lin(0x5f8ec6), c2 = lin(0x214f96), c = new T.Color(), sd = V(SUN_DIR.x, 0, SUN_DIR.z).normalize(), d = V();
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 1900;
    if (h <= 0) c.copy(c0); else if (h < 0.16) c.copy(c0).lerp(c1, sstep(0, 0.16, h)); else c.copy(c1).lerp(c2, sstep(0.16, 0.75, h));
    d.set(p.getX(i), 0, p.getZ(i)).normalize(); const glow = Math.pow(Math.max(0, d.dot(sd)), 6) * (1 - sstep(0, 0.5, Math.abs(h))) * 0.22;
    col[i * 3] = c.r + glow; col[i * 3 + 1] = c.g + glow * 0.95; col[i * 3 + 2] = c.b + glow * 0.8;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, fog: false, depthWrite: false }));
  m.renderOrder = -10; m.frustumCulled = false; scene.add(m); ENV.sky = m;
})();

/* Spiegelungen: Himmelskuppel mit Sonne über grauem Boden, gedämpft, damit Weiss nicht ausläuft */
const ENV_K = 0.6;
(function () {
  const es = new T.Scene();
  const dome = new T.Mesh(new T.SphereGeometry(60, 64, 32), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const p = dome.geometry.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 60; let r, g, b;
    if (h >= 0) { const k = Math.pow(h, 0.55); r = lerp(0.78, 0.16, k); g = lerp(0.84, 0.30, k); b = lerp(0.92, 0.62, k); }
    else { const k = Math.min(1, -h * 4); r = lerp(0.30, 0.12, k); g = lerp(0.31, 0.12, k); b = lerp(0.32, 0.13, k); }
    col[i * 3] = r * ENV_K; col[i * 3 + 1] = g * ENV_K; col[i * 3 + 2] = b * ENV_K;
  }
  dome.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); es.add(dome);
  const sunM = new T.Mesh(new T.SphereGeometry(2.6, 16, 8), new T.MeshBasicMaterial({ color: new T.Color(40 * ENV_K, 37 * ENV_K, 33 * ENV_K) }));
  sunM.position.copy(SUN_DIR).multiplyScalar(50); es.add(sunM);
  const bm = new T.MeshBasicMaterial({ color: new T.Color(0.20 * ENV_K, 0.22 * ENV_K, 0.25 * ENV_K), side: T.DoubleSide });
  [[-0.6, 0.5, 7], [0.9, 0.35, 5], [2.3, 0.6, 4], [3.6, 0.4, 9], [5.0, 0.3, 6]].forEach(q => {
    const m = new T.Mesh(new T.PlaneGeometry(q[2] * 6, q[1] * 9), bm); m.position.set(Math.cos(q[0]) * 55, q[1] * 4.5, Math.sin(q[0]) * 55); m.lookAt(0, q[1] * 4.5, 0); es.add(m);
  });
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0.02).texture;
  pm.dispose();
})();
const hemi = new T.HemisphereLight(0xd3e2f2, 0x4a4b4c, 0.24); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff1df, 1.3); sun.position.set(16 - 28 * 1.0, 62 * 0.85, 36 * 1.0); sun.target.position.set(16, -1.5, 0); scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 2048 : 4096, LOW ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 15, far: 120 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2.0;
sun.shadow.camera.updateProjectionMatrix();
const rim = new T.DirectionalLight(0xbcd4f0, 0.35); rim.position.set(60, 16, -50); scene.add(rim);

/* ---------- Boden ---------- */
(function () {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Gras, Rollweg und Piste als grobe Textur */
  const N = 1024, S = 3000, cg = document.createElement('canvas'); cg.width = cg.height = N; const q = cg.getContext('2d');
  q.fillStyle = '#62704f'; q.fillRect(0, 0, N, N);
  for (let i = 0; i < 22000; i++) { const g = rnd(); q.fillStyle = g < 0.5 ? 'rgba(84,98,64,.18)' : 'rgba(140,150,110,.12)'; q.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 4, 2 + rnd() * 4); }
  const W2P = (x, z) => [(x + S / 2) / S * N, (z + S / 2) / S * N];
  const rect = (x0, x1, z0, z1, col) => { const a = W2P(x0, z0), b = W2P(x1, z1); q.fillStyle = col; q.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
  rect(-60, 110, -110, 110, '#81858a');
  rect(130, 160, -1200, 1200, '#7d8186');
  rect(330, 375, -1300, 1300, '#6c7075');
  const tg = new T.CanvasTexture(cg); tg.encoding = T.sRGBEncoding; tg.anisotropy = MAXANI;
  const gnd = new T.Mesh(new T.PlaneGeometry(S, S), new T.MeshStandardMaterial({ map: tg, roughness: 0.96, metalness: 0 }));
  gnd.rotation.x = -PI / 2; gnd.position.set(0, GY - 0.03, 0); gnd.receiveShadow = true; ENV.g.add(gnd);

  /* Betonplatten 5 m x 5 m mit Fugen, leicht fleckig; eine Kachel = 20 m */
  const M = LOW ? 512 : 1024, cc = document.createElement('canvas'); cc.width = cc.height = M; const x = cc.getContext('2d');
  x.fillStyle = '#878b8f'; x.fillRect(0, 0, M, M);
  for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(' + (120 + rnd() * 30 | 0) + ',' + (124 + rnd() * 30 | 0) + ',' + (128 + rnd() * 30 | 0) + ',.35)'; x.fillRect((i % 4) * M / 4, (i >> 2) * M / 4, M / 4, M / 4); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(60,62,66,.10)' : 'rgba(190,192,196,.10)'; x.fillRect(rnd() * M, rnd() * M, 1 + rnd() * 3, 1 + rnd() * 3); }
  for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(40,40,42,.06)'; x.beginPath(); x.ellipse(rnd() * M, rnd() * M, 10 + rnd() * 50, 6 + rnd() * 30, rnd() * 3, 0, TAU); x.fill(); }
  x.strokeStyle = 'rgba(48,50,54,.55)'; x.lineWidth = M / 512 * 1.6;
  for (let i = 0; i <= 4; i++) { const v = i * M / 4; x.beginPath(); x.moveTo(v, 0); x.lineTo(v, M); x.stroke(); x.beginPath(); x.moveTo(0, v); x.lineTo(M, v); x.stroke(); }
  const tc = new T.CanvasTexture(cc); tc.encoding = T.sRGBEncoding; tc.anisotropy = MAXANI; tc.wrapS = tc.wrapT = T.RepeatWrapping; tc.repeat.set(170 / 20, 220 / 20);
  const ap = new T.Mesh(new T.PlaneGeometry(170, 220), new T.MeshStandardMaterial({ map: tc, roughness: 0.9, metalness: 0 }));
  ap.rotation.x = -PI / 2; ap.position.set(25, GY - 0.015, 0); ap.receiveShadow = true; ENV.g.add(ap);

  /* Markierungen: gelbe Rollführungslinie durch die Flugzeugachse mit Haltebalken an der Bugradposition, rote Sperrlinie */
  const mk = new T.MeshStandardMaterial({ color: lin(0xe3b21c), roughness: 0.7, metalness: 0 }), mr = new T.MeshStandardMaterial({ color: lin(0xb3322a), roughness: 0.7, metalness: 0 });
  const plane = (w, d, px, pz, m) => { const e = new T.Mesh(new T.PlaneGeometry(w, d), m); e.rotation.x = -PI / 2; e.position.set(px, GY - 0.008, pz); e.receiveShadow = true; ENV.g.add(e); };
  plane(110, 0.15, 25, 0, mk); plane(0.45, 3.2, 1.8, 0, mk);
  plane(0.18, 70, -14, 0, mr); plane(80, 0.18, 26, 22, mr); plane(80, 0.18, 26, -22, mr);
  /* flache Hügel am Horizont */
  const hm = new T.MeshBasicMaterial({ color: lin(0x8a9fb2), fog: true });
  for (let i = 0; i < 14; i++) {
    const a = -1.2 + i * 0.42 + rnd() * 0.2, r = 900 + rnd() * 300, w = 260 + rnd() * 260, h = 30 + rnd() * 60;
    const g = new T.SphereGeometry(1, 24, 8, 0, TAU, 0, PI / 2); g.scale(w, h, w * 0.5);
    const e = new T.Mesh(g, hm); e.position.set(Math.cos(a) * r + 40, GY - 2, Math.sin(a) * r); ENV.g.add(e);
  }
})();
