/* CH-47F, Teil 07: Umgebung, ein kleiner Flugplatz (aus cessna-172/ übernommen). Der Hubschrauber steht auf einem Landeplatz mit H, Aufsetzkreis und
   grünen Randfeuern. Davor die Rollgasse und der Rollweg mit Rollhalt zur Piste, dahinter ein Hangar, daneben Clubhaus mit Turm,
   Tankstelle und Windsack, rundherum Wiese, am Horizont Wald, Hügel und hinter dem Flugzeug die Alpen. Himmel mit Sonne und Volumenwolken.
   Ist die Seite dunkel, Abenddämmerung; ist die Aussenhaut durchsichtig, wird die Umgebung dunkler, damit Leitungen und Strömungspunkte gut zu sehen sind.
   Lage in der Szene: Boden auf GROUND, das Flugzeug schaut nach +x, die Piste liegt quer vor ihm. Masse in Metern. */
const ENV = new T.Group(); scene.add(ENV);
/* echter Sonnenschatten: der Hubschrauber wirft ihn auf Platz und Rumpf (castShadows in Teil 70 wählt die Teile) */
const SHD = renderer.capabilities.isWebGL2;
if (SHD) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; sun.position.set(13, 27, 14); sun.castShadow = true; const c = sun.shadow.camera; c.left = -23; c.right = 23; c.top = 20; c.bottom = -20; c.near = 2; c.far = 75; sun.shadow.mapSize.set(TOUCH ? 1536 : 3072, TOUCH ? 1536 : 3072); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.intensity = 1.25; }
let envSeed = 1720;
const erand = () => { envSeed = (envSeed + 0x6D2B79F5) | 0; let t = Math.imul(envSeed ^ (envSeed >>> 15), 1 | envSeed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ENVMATS = [];                                       // Materialien der Umgebung mit ihrer Grundfarbe: werden in der Dämmerung und bei durchsichtiger Haut dunkler
function envMat(o, basic) { const m = basic ? new T.MeshBasicMaterial(o) : new T.MeshStandardMaterial(Object.assign({ roughness: 0.9, metalness: 0, envMapIntensity: 0.5 }, o)); m.userData.c0 = m.color.clone(); ENVMATS.push(m); return m; }
const rep = (t, x, y) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 8; t.needsUpdate = true; return t; };
const GY = GROUND;
function addFlat(w, d, x, z, mat, y) { const m = new T.Mesh(new T.PlaneGeometry(w, d), mat); m.rotation.x = -PI / 2; m.position.set(x, GY + (y || 0), z); ENV.add(m); return m; }
function addBox(w, h, d, mat, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, GY + y, z); ENV.add(m); return m; }
function addQuad(a, b, c, d, mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, d].flatMap(p => [p[0], GY + p[1], p[2]]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const m = new T.Mesh(g, mat); ENV.add(m); return m; }
function noisy(g, W, H, k) { const id = g.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (erand() - 0.5) * k; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); }
function ribsOn(g, W, H, base, step) { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += step) { const gr = g.createLinearGradient(x, 0, x + step, 0); gr.addColorStop(0, 'rgba(0,0,0,0.10)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.13)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)'); g.fillStyle = gr; g.fillRect(x, 0, step, H); } }

/* ---------- Himmel: Verlauf wie beim E195-E2 auf dem Vorfeld, Sonne, Dunst am Horizont ---------- */
const SKY = { day: { top: '#1f5ebd', mid: '#4a89d6', hor: '#cde0f1', gnd: '#9b9c99', cloud: '#ffffff' }, dusk: { top: '#040b1c', mid: '#0c2149', hor: '#3d5d8a', gnd: '#1d2c45', cloud: '#6f7f9c' } };
const SKYR = 400, skyGeo = new T.SphereGeometry(SKYR, 48, 24), skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
skyGeo.setAttribute('color', new T.BufferAttribute(skyCol, 3));
const sky = new T.Mesh(skyGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false }));
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
const sunSpr = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xfff3d6, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false }));
sunSpr.scale.setScalar(SKYR * 0.18); sunSpr.position.copy(sun.position).normalize().multiplyScalar(SKYR * 0.9); sky.add(sunSpr);
function skyAt(c, y) { if (y >= 0.3) return c.mid.clone().lerp(c.top, sstep(0.3, 0.95, y)); if (y >= 0) return c.hor.clone().lerp(c.mid, sstep(0, 0.3, y)); return c.hor.clone().lerp(c.gnd, sstep(0, -0.1, y)); }
scene.fog = new T.Fog(lin(SKY.day.hor), 95, 560);

/* ---------- Boden: Wiese, Vorfeld, Rollweg, Piste ---------- */
const grassTex = rep(canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#5f6a3c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16000; i++) { g.fillStyle = 'hsl(' + (54 + erand() * 34 | 0) + ',' + (20 + erand() * 20 | 0) + '%,' + (21 + erand() * 21 | 0) + '%)'; g.fillRect(erand() * W, erand() * H, 1 + erand() * 1.5, 2 + erand() * 3.5); }
}), 70, 70);
const grass = new T.Mesh(new T.CircleGeometry(240, 72), envMat({ map: grassTex, roughness: 1 }));
grass.rotation.x = -PI / 2; grass.position.y = GY - 0.03; ENV.add(grass);
/* grosse Flecken, gemähte Bahnen: sonst wirkt die Wiese wie ein Teppich */
{ const t = canvasTex(1024, 1024, (g, W, H) => { g.clearRect(0, 0, W, H); for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(36,46,20,.10)' : 'rgba(178,164,96,.09)'; g.fillRect(i * W / 26, 0, W / 26, H); } for (let i = 0; i < 260; i++) { const x = erand() * W, y = erand() * H, r = 12 + erand() * 80, q = g.createRadialGradient(x, y, 0, x, y, r), c = erand() < 0.5 ? '40,52,22' : '186,166,96'; q.addColorStop(0, 'rgba(' + c + ',.20)'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  const m = new T.Mesh(new T.CircleGeometry(238, 48), envMat({ map: t, transparent: true, depthWrite: false, roughness: 1 })); m.rotation.x = -PI / 2; m.position.y = GY - 0.024; m.renderOrder = -4; ENV.add(m); }
const aspTex = canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#5c5f62'; g.fillRect(0, 0, W, H); noisy(g, W, H, 30);
  for (let i = 0; i < 18; i++) { g.fillStyle = erand() < 0.6 ? 'rgba(22,24,27,0.035)' : 'rgba(160,162,160,0.035)'; g.beginPath(); g.ellipse(erand() * W, erand() * H, 12 + erand() * 50, 8 + erand() * 30, erand() * PI, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(28,30,32,0.22)'; g.lineWidth = 1;
  for (let i = 0; i < 2; i++) { let x = erand() * W, y = erand() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (erand() - 0.5) * 40; y += (erand() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }          // Risse
});
const asph = (w, d, x, z) => addFlat(w, d, x, z, envMat({ map: rep(aspTex.clone(), w / 4, d / 4), roughness: 0.95 }), -0.012);
asph(39, 72, 1.5, 0);                  // Vorfeld von x = -18 bis 21
asph(18, 34, -25, 13);                 // Vorplatz des Hangars
asph(14, 12, 28, 24);                  // Rollweg zur Piste
asph(14, 12, 7, 43);                   // Platz vor dem Clubhaus
const rwTex = rep(canvasTex(256, 512, (g, W, H) => {
  g.fillStyle = '#505356'; g.fillRect(0, 0, W, H); noisy(g, W, H, 26);
  const m = W / 20;                                                                // 20 m breit, eine Kachel ist 40 m lang
  g.fillStyle = 'rgba(30,30,32,0.16)'; g.fillRect(W / 2 - 2.4 * m, 0, 1.6 * m, H); g.fillRect(W / 2 + 0.8 * m, 0, 1.6 * m, H);          // Reifenabrieb
  g.fillStyle = 'rgba(236,238,236,0.92)'; g.fillRect(0.6 * m, 0, 0.45 * m, H); g.fillRect(W - 1.05 * m, 0, 0.45 * m, H); g.fillRect(W / 2 - 0.2 * m, 0, 0.4 * m, H / 2);
}), 1, 460 / 40);
addFlat(20, 460, 45, 0, envMat({ map: rwTex, roughness: 0.95 }), -0.012);

/* ---------- Landeplatz: Kreis (TLOF), H und Rollgasse ---------- */
const PAD = { r: 15.6, x: 0 };
const markTex = canvasTex(2048, 2048, (g, W) => {
  const k = W / 40; g.translate(W / 2, W / 2); g.scale(k, k);                                         // 40 m x 40 m, in Metern: x nach rechts, z nach unten
  g.fillStyle = 'rgba(66,70,74,0.55)'; g.beginPath(); g.arc(0, 0, PAD.r + 0.5, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(240,242,240,0.95)'; g.lineWidth = 0.3; g.beginPath(); g.arc(0, 0, PAD.r, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(236,186,38,0.92)'; g.lineWidth = 0.5; g.beginPath(); g.arc(0, 0, 10.2, 0, TAU); g.stroke();                                   // Aufsetzkreis (TDPM)
  g.fillStyle = 'rgba(240,242,240,0.95)'; [[-2.1, -1.3, 4.2, 0.55], [-2.1, 0.75, 4.2, 0.55], [-0.27, -0.8, 0.54, 1.6]].forEach(q => g.fillRect(q[0], q[1], q[2], q[3]));       // H: Schenkel in Anflugrichtung
  g.strokeStyle = 'rgba(236,186,38,0.9)'; g.lineWidth = 0.15; g.beginPath(); g.moveTo(PAD.r + 0.3, 0); g.lineTo(18.6, 0); g.stroke();
});
markTex.anisotropy = 8;
const marks = addFlat(40, 40, PAD.x, 0, envMat({ map: markTex, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), -0.009);
marks.renderOrder = -3;
(function () {                                                                                           // grüne Randfeuer des Landeplatzes
  const b = new T.CylinderGeometry(0.07, 0.09, 0.09, 12), m = envMat({ color: 0x30363b }), l = new T.MeshBasicMaterial({ color: lin(0x45f08a), toneMapped: false }), lg = new T.SphereGeometry(0.05, 10, 6);
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU, x = PAD.x + 16.5 * Math.cos(a), z = 16.5 * Math.sin(a); const p = new T.Mesh(b, m), q = new T.Mesh(lg, l); p.position.set(x, GY + 0.045, z); q.position.set(x, GY + 0.1, z); ENV.add(p); ENV.add(q); }
  const yl = envMat({ color: 0xecba26, roughness: 0.8, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  addFlat(0.15, 60, 18.6, -6, yl, -0.008).renderOrder = -3;
})();
/* weicher Schatten: Rumpf mit Pods, dazu beide Rotorscheiben. Er löst sich in der Höhe auf und bleibt auf dem Boden (moveShadow) */
const SHADOW = new T.Group(); ENV.add(SHADOW);
(function () {
  const mk = (draw, op) => { const t = canvasTex(512, 512, draw), m = new T.Mesh(new T.PlaneGeometry(34, 34), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); m.rotation.x = -PI / 2; m.position.set(0, GY - 0.006, 0); m.renderOrder = -2; m.userData.op = op; SHADOW.add(m); }, K = 512 / 34;
  mk(y => { y.shadowColor = 'rgba(0,0,0,.8)'; y.shadowOffsetX = 2000; y.fillStyle = '#000'; const E = (x, z, a, b, bl) => { y.shadowBlur = bl; y.beginPath(); y.ellipse(256 + x * K - 2000, 256 + z * K, a * K, b * K, 0, 0, TAU); y.fill(); }, B = (x0, x1, z, bl) => { y.shadowBlur = bl; y.beginPath(); y.rect(256 + x0 * K - 2000, 256 - z * K, (x1 - x0) * K, 2 * z * K); y.fill(); };
    B(-5.6, 4.0, 1.6, 16); E(4.6, 0, 2.6, 1.1, 18); E(-6.2, 0, 1.9, 1.1, 20); [1, -1].forEach(s => { E(2.0, s * 1.6, 0.3, 0.32, 5); E(-4.87, s * 1.7, 0.3, 0.14, 5); }); }, SHD ? 0.55 : 0.8);
  if (!SHD) mk(y => { [5.97, -5.97].forEach(x => { const c = 256 + x * K, g = y.createRadialGradient(c, 256, 15, c, 256, 9.3 * K); g.addColorStop(0, 'rgba(0,0,0,.24)'); g.addColorStop(0.85, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; y.fillRect(0, 0, 512, 512); }); }, 0.4);
})();
function moveShadow(h, yaw) { SHADOW.rotation.y = -yaw; SHADOW.children.forEach(m => { m.material.opacity = m.userData.op * clamp(1 - h * 0.13, 0.25, 1); m.scale.setScalar(1 + h * 0.02); }); }

/* ---------- Hangar hinter dem Flugzeug, mit eigenem Vorplatz, Tor zum Vorfeld ---------- */
(function () {
  const HG = { x0: -50, x1: -34, z0: -2, z1: 28, h: 6.4, r: 8.3 }, D = HG.x1 - HG.x0, W = HG.z1 - HG.z0, zm = (HG.z0 + HG.z1) / 2;
  const wallTex = canvasTex(512, 128, (g, w, h) => { ribsOn(g, w, h, '#c8ccd0', 8); noisy(g, w, h, 8); });
  const side = envMat({ map: rep(wallTex.clone(), D / 12.8, 1) }), back = envMat({ map: rep(wallTex.clone(), W / 12.8, 1) });
  const front = envMat({ map: canvasTex(2048, 448, (g, w, h) => {
    const m = w / W, y = v => h - v * h / HG.h;                                                              // m: Bildpunkte je Meter entlang der Front
    ribsOn(g, w, h, '#c8ccd0', 0.2 * m);
    g.fillStyle = '#9da5ad'; g.fillRect(3 * m, y(5.6), 24 * m, h - y(5.6));                               // Schiebetor aus sechs Flügeln
    for (let i = 0; i < 6; i++) { const x = (3 + 4 * i) * m; for (let k = 0; k < 20; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.08)'; g.fillRect(x + k * 0.2 * m, y(5.6), 0.1 * m, h - y(5.6)); } g.fillStyle = '#5b636b'; g.fillRect(x - 2, y(5.6), 4, h - y(5.6)); }
    g.fillStyle = '#3d4349'; g.fillRect(3 * m, y(5.75), 24 * m, 0.15 * h / HG.h); g.fillRect(3 * m, h - 0.12 * h / HG.h, 24 * m, 0.12 * h / HG.h);          // Laufschiene oben, Schwelle unten
    g.fillStyle = '#6e7780'; g.fillRect(28.2 * m, y(2.1), 0.95 * m, h - y(2.1)); g.fillStyle = '#2a2f34'; g.fillRect(28.95 * m, y(1.05), 0.08 * m, 0.04 * m);           // Personentür
    g.fillStyle = '#2b3a4a'; g.font = '700 ' + (0.62 * h / HG.h | 0) + 'px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HANGAR 2', 15 * m, y(6.0));
    noisy(g, w, h, 8);
  }) });
  addBox(D, HG.h, W, [front, back, side, side, side, side], (HG.x0 + HG.x1) / 2, HG.h / 2, zm);
  const gable = envMat({ color: 0xc3c7cb, side: T.DoubleSide }), roof = envMat({ color: 0x5c6662, roughness: 0.7, side: T.DoubleSide });
  [HG.x0, HG.x1].forEach(x => addQuad([x, HG.h, HG.z0], [x, HG.h, HG.z1], [x, HG.r, zm], [x, HG.r, zm], gable));
  [[HG.z0 - 0.4, HG.h - 0.05], [HG.z1 + 0.4, HG.h - 0.05]].forEach(([z, yy]) => addQuad([HG.x0 - 0.4, yy, z], [HG.x1 + 0.4, yy, z], [HG.x1 + 0.4, HG.r + 0.02, zm], [HG.x0 - 0.4, HG.r + 0.02, zm], roof));
  const ao = canvasTex(64, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const a = addFlat(1.6, W, HG.x1 + 0.8, zm, new T.MeshBasicMaterial({ map: ao, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), -0.006);
  a.rotation.z = PI / 2; a.renderOrder = -2;                                                                 // dunkler Saum vor dem Tor
})();

/* ---------- Clubhaus mit kleinem Turm, Tankstelle, Windsack ---------- */
let WINMAT = null;
(function () {
  const C = { x0: 2, x1: 12, z0: 39, z1: 47, h: 6.2 }, cx = (C.x0 + C.x1) / 2, cz = (C.z0 + C.z1) / 2;
  const win = (g, W, H, fill, frame) => { for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) { const x = W * (0.06 + i * 0.19), y = H * (row ? 0.6 : 0.12); g.fillStyle = fill; g.fillRect(x, y, W * 0.13, H * 0.26); if (frame) { g.strokeStyle = frame; g.lineWidth = 3; g.strokeRect(x, y, W * 0.13, H * 0.26); } } };
  const wallT = canvasTex(512, 256, (g, W, H) => { g.fillStyle = '#e9e4d7'; g.fillRect(0, 0, W, H); noisy(g, W, H, 10); g.fillStyle = '#cbc3b2'; g.fillRect(0, H * 0.485, W, H * 0.03); win(g, W, H, '#3b4b5b', '#f5f2ea'); });
  const glowT = canvasTex(512, 256, (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); win(g, W, H, '#ffcf8a'); });
  WINMAT = envMat({ map: wallT, emissiveMap: glowT, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.8 });
  const top = envMat({ color: 0xa7abaf, roughness: 0.85 });
  addBox(C.x1 - C.x0, C.h, C.z1 - C.z0, [WINMAT, WINMAT, top, top, WINMAT, WINMAT], cx, C.h / 2, cz);
  const glass = envMat({ color: 0x2e3f50, roughness: 0.12, metalness: 0.5, envMapIntensity: 1 }), white = envMat({ color: 0xeceeef, roughness: 0.6 });
  addBox(3.2, 2.5, 3.2, glass, cx + 2.2, C.h + 1.25, cz); addBox(3.8, 0.25, 3.8, white, cx + 2.2, C.h + 2.62, cz);              // Turmkanzel
  addBox(0.06, 2.2, 0.06, white, cx + 1.0, C.h + 3.85, cz - 1.0);                                                                      // Antenne
  /* Tankstelle für JET A-1 */
  const concrete = envMat({ color: 0xb9bbb8, roughness: 0.95 });
  addBox(5, 0.1, 5, concrete, 11, 0.05, -28);
  const label = envMat({ map: canvasTex(128, 256, (g, W, H) => { g.fillStyle = '#f2f2f0'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8202a'; g.fillRect(0, 0, W, H * 0.22); g.fillStyle = '#ffffff'; g.font = '700 26px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.fillText('FUEL', W / 2, H * 0.15); g.fillStyle = '#1b1f24'; g.fillRect(W * 0.15, H * 0.3, W * 0.7, H * 0.18); g.fillStyle = '#1b1f24'; g.font = '700 30px Arial, Helvetica, sans-serif'; g.fillText('JET A-1', W / 2, H * 0.68); }) });
  const red = envMat({ color: 0xc8202a, roughness: 0.6 });
  addBox(0.6, 1.5, 0.45, [label, red, red, red, red, label], 11, 0.85, -28);
  /* Windsack an der Piste: der Wind kommt von -z */
  const P = V(31, 0, -36), pole = envMat({ color: 0xdfe3e6, roughness: 0.5, metalness: 0.3 });
  const pm = new T.Mesh(new T.CylinderGeometry(0.045, 0.07, 6, 10), pole); pm.position.set(P.x, GY + 3, P.z); ENV.add(pm);
  const st = canvasTex(32, 256, (g, W, H) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#f4f4f2' : '#e0461f'; g.fillRect(0, i * H / 5, W, H / 5); } });
  const sg = new T.CylinderGeometry(0.36, 0.14, 2.6, 18, 1, true); sg.rotateX(-PI / 2); sg.translate(0, 0, 1.3);
  const sock = new T.Mesh(sg, envMat({ map: st, side: T.DoubleSide, roughness: 0.8 })); sock.position.set(P.x, GY + 5.75, P.z); sock.rotation.x = 0.2; ENV.add(sock);
  const ring = new T.Mesh(new T.TorusGeometry(0.36, 0.015, 6, 20), pole); ring.position.set(P.x, GY + 5.75, P.z); ENV.add(ring);
})();

/* ---------- Horizont: Wald, Hügel und hinter dem Flugzeug die Alpen; ein paar Wolken ---------- */
let HORIZ = null;
(function () {
  const R = 232, HH = 46, W = 4096, H = 512, fr = (u, t) => t.reduce((s, q) => s + q[1] * Math.sin(TAU * q[0] * u + q[2]), 0);
  const tex = canvasTex(W, H, (g) => {
    const band = (fn, cTop, cBot, yTop) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 2) g.lineTo(x, H - fn(x / W) * H); g.lineTo(W, H); g.closePath(); const gr = g.createLinearGradient(0, yTop * H, 0, H); gr.addColorStop(0, cTop); gr.addColorStop(1, cBot); g.fillStyle = gr; g.fill(); };
    const ALP = 0.87, AW = 0.15;                                                                           // Mitte und halbe Breite der Alpen (u = 0.87: hinter dem Flugzeug, wie man es vom Vorfeld aus sieht)
    const alps = u => { const t = Math.abs(u - ALP) / AW; if (t >= 1) return 0.12; const e = Math.pow(1 - t * t, 0.7); return 0.12 + e * (0.2 + fr(u, [[29, 0.05, 0.4], [53, 0.035, 1.9], [97, 0.02, 2.7], [11, 0.04, 1.1]]) + 0.025 * Math.abs(fr(u, [[173, 1, 0.3]]))); };
    band(alps, '#b2c0d0', '#a3b3c6', 0.4);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(245,248,251,0.96)'; g.beginPath(); g.moveTo(0, 0);
    for (let x = 0; x <= W; x += 4) { const u = x / W; g.lineTo(x, H - (0.33 + 0.018 * Math.sin(TAU * 61 * u) + 0.01 * Math.sin(TAU * 137 * u)) * H); }
    g.lineTo(W, 0); g.closePath(); g.fill(); g.restore();                                                  // Schnee über der Schneegrenze
    band(u => 0.2 + fr(u, [[2, 0.03, 0.3], [5, 0.022, 2.2], [9, 0.012, 1.3], [17, 0.007, 0.2]]), '#8fa19a', '#7c8f84', 0.55);                         // Hügel
    band(u => 0.13 + fr(u, [[3, 0.014, 1], [7, 0.01, 2.5], [13, 0.006, 0.7]]) + 0.011 * Math.abs(fr(u, [[311, 1, 0], [523, 0.6, 1.3]])), '#46583a', '#38482f', 0.7);          // Wald
    for (let r = 0; r < 3; r++) for (let i = 0; i < 2400; i++) { const x = erand() * W, u = x / W, y0 = H - (0.125 + fr(u, [[3, 0.014, 1], [7, 0.01, 2.5], [13, 0.006, 0.7]])) * H + r * 13, h = 10 + erand() * 13, w = 5 + erand() * 6, hue = erand() < 0.08 ? 44 + erand() * 14 : 78 + erand() * 26, L = 27 + erand() * 6 - r * 3; g.fillStyle = 'hsl(' + hue + ',19%,' + L + '%)'; if (erand() < 0.35) { g.beginPath(); g.moveTo(x - w * 0.55, y0 + 14); g.lineTo(x, y0 - h); g.lineTo(x + w * 0.55, y0 + 14); g.fill(); } else for (let k = 0; k < 7; k++) { g.fillStyle = 'hsl(' + hue + ',19%,' + (L + (k > 3 ? 3 : -1) + erand() * 2) + '%)'; g.beginPath(); g.ellipse(x + (erand() - 0.5) * w, y0 - h * (0.15 + 0.6 * erand()), w * (0.3 + 0.25 * erand()), h * (0.2 + 0.14 * erand()), 0, 0, TAU); g.fill(); } }          // einzelne Bäume am Waldrand
  });
  const m = new T.Mesh(new T.CylinderGeometry(R, R, HH, 128, 1, true), envMat({ map: tex, transparent: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false }, true));
  m.position.y = GY - 2 + HH / 2; m.renderOrder = -9; ENV.add(m); HORIZ = m;
})();
/* Wolken als Volumen (gemeinsam/volumenwolken.js, Raymarching; Dejan 16.12.2026: nie aus Kugeln). Drei Formen, mehrfach verwendet. */
const CLOUDS = new T.Group(); ENV.add(CLOUDS);
const CLU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: sun.position.clone().normalize() } };
(function () {
  const forms = [];
  for (let f = 0; f < 3; f++) {
    const L = [], n = 11 + f * 3;
    for (let k = 0; k < n; k++) { const u = k / (n - 1), a = erand() * TAU, d = (1 - 0.65 * u) * Math.sqrt(erand()) * 14, r = (7 - 3 * u) * (0.8 + 0.4 * erand()); L.push([Math.cos(a) * d * 1.5, 7 * u * (0.7 + 0.5 * erand()), Math.sin(a) * d * 0.8, r * 1.5, r * 0.85, r * 1.15, clamp(0.2 + 0.8 * u, 0.05, 1), 0]); }
    const v = makeVolumenWolke(T, L, { renderer, uniforms: CLU, steps: TOUCH ? 36 : 56, res: TOUCH ? 44 : 64, colorChunks: true });
    if (!v) return; v.mesh.raycast = function () {}; forms.push(v);
  }
  [[-0.55, 205, 66], [0.12, 225, 84], [0.72, 200, 58], [1.45, 215, 74], [2.25, 205, 62], [3.05, 220, 80], [3.8, 200, 60], [4.55, 218, 72], [5.3, 208, 90]].forEach((q, i) => { const m = i < 3 ? forms[i].mesh : forms[i % 3].mesh.clone(); m.raycast = function () {}; m.position.set(Math.cos(q[0]) * q[1], GY + q[2], Math.sin(q[0]) * q[1]); m.rotation.y = i * 1.7; m.renderOrder = -8; CLOUDS.add(m); });
})();

/* ---------- Im Flug: Der Hubschrauber bleibt an seinem Platz, der Flugplatz sinkt weg, darunter zieht eine Landschaft mit Feldern vorbei ---------- */
const LANDUNG = new T.Group();                                                         // alles, was am Boden steht
ENV.children.slice().forEach(o => { if (o !== CLOUDS && o !== HORIZ && o !== SHADOW) LANDUNG.add(o); }); ENV.add(LANDUNG);
const fieldTex = rep(canvasTex(1024, 1024, (g, W, H) => {
  g.fillStyle = '#6d8547'; g.fillRect(0, 0, W, H);
  const cell = (x, y, w, h, d) => { if (d < 5 && (d < 3 || erand() < 0.55)) { const f = 0.35 + 0.3 * erand(); if (w > h) { cell(x, y, w * f, h, d + 1); cell(x + w * f, y, w * (1 - f), h, d + 1); } else { cell(x, y, w, h * f, d + 1); cell(x, y + h * f, w, h * (1 - f), d + 1); } return; }
    const c = [[84, 34, 34], [74, 38, 42], [48, 42, 58], [96, 28, 28], [62, 34, 50], [38, 30, 48]][erand() * 6 | 0]; g.fillStyle = 'hsl(' + c[0] + ',' + c[1] + '%,' + (c[2] + erand() * 6) + '%)'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(52,72,36,.75)'; g.lineWidth = 3; g.strokeRect(x, y, w, h);
    if (erand() < 0.2) { g.fillStyle = '#33502c'; for (let i = 0; i < 110; i++) { g.beginPath(); g.arc(x + (0.1 + 0.8 * erand()) * w, y + (0.1 + 0.8 * erand()) * h, 3 + erand() * 3, 0, TAU); g.fill(); } } };
  cell(0, 0, W, H, 0); g.strokeStyle = '#c9c5b6'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 300); g.lineTo(W, 300); g.moveTo(640, 0); g.lineTo(640, H); g.stroke(); noisy(g, W, H, 14);
}), 1.6, 1.6);
/* Im Flug steht der Horizontring höher über Dunst: unten ausgeblendete Kopie */
const HORIZ2 = (function () { const g = new T.CylinderGeometry(232, 232, 46, 128, 6, true), n = g.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const v = g.attributes.uv.getY(i); a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 1; a[i * 4 + 3] = sstep(0.05, 0.34, v); } g.setAttribute('color', new T.BufferAttribute(a, 4)); const m = envMat({ map: HORIZ.material.map, transparent: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false, vertexColors: true }, true), q = new T.Mesh(g, m); q.renderOrder = -9; q.visible = false; ENV.add(q); return q; })();
const FIELDS = (function () { const g = new T.RingGeometry(0.1, 395, 72, 16), p = g.attributes.position, a = new Float32Array(p.count * 4), uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 1; a[i * 4 + 3] = 0.92 * (1 - sstep(150, 392, r)); uv.setXY(i, p.getX(i) / 790 + 0.5, p.getY(i) / 790 + 0.5); }
  g.setAttribute('color', new T.BufferAttribute(a, 4)); const m = new T.Mesh(g, envMat({ map: fieldTex, transparent: true, vertexColors: true, fog: false, toneMapped: false, depthWrite: false }, true)); m.renderOrder = -7; return m; })(); FIELDS.rotation.x = -PI / 2; FIELDS.visible = false; ENV.add(FIELDS);                                   // zum Rand hin in den Dunst
let flyShift = 0, inAir = false;
/* alt: Höhe in m, v: Fahrt in m/s */
function moveGround(fly, alt, v, dt) {
  LANDUNG.visible = !fly || alt < 170; LANDUNG.position.set(fly ? alt * 3 : 0, fly ? -alt : 0, 0); SHADOW.position.y = fly ? -alt : 0; SHADOW.visible = !fly || alt < 25;
  FIELDS.visible = fly && alt > 1; if (FIELDS.visible) { FIELDS.position.y = -Math.min(alt, 95) - 0.4; flyShift = mod(flyShift + v * dt * 1.6 / 790 * Math.min(1, 95 / Math.max(alt, 1)), 1); fieldTex.offset.x = flyShift; }
  const k = fly ? clamp(alt / 100, 0, 1) : 0, far = k > 0.3; HORIZ.visible = !far; HORIZ2.visible = far; HORIZ.position.y = GY + 21 - 30 * k; HORIZ2.position.y = 12; if (far !== inAir) { inAir = far; paintSky(true, S.skin); } scene.fog.near = lerp(95, 110, k); scene.fog.far = lerp(560, 390, k);
}

/* ---------- Tageszeit: hell am Tag, Dämmerung bei dunkler Seite; durchsichtige Haut dunkelt die Umgebung ab ---------- */
let skyNow = '';
function paintSky(redraw, skin) {
  const th = document.documentElement.getAttribute('data-theme'), dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const xr = Math.round(sstep(0.75, 0.25, skin == null ? 1 : skin) * 20) / 20, d = dark ? 1 : xr, key = d + '/' + xr + '/' + dark + '/' + inAir;
  if (key === skyNow) return; skyNow = key;
  const c = {}; ['top', 'mid', 'hor', 'gnd'].forEach(k => { c[k] = lin(SKY.day[k]).lerp(lin(SKY.dusk[k]), d); });
  if (inAir) c.gnd = c.hor;                                                                                // im Flug Dunst unter dem Horizont
  const pos = skyGeo.attributes.position; for (let i = 0; i < pos.count; i++) { const k = skyAt(c, pos.getY(i) / SKYR); skyCol[i * 3] = k.r; skyCol[i * 3 + 1] = k.g; skyCol[i * 3 + 2] = k.b; }
  skyGeo.attributes.color.needsUpdate = true; sunSpr.visible = d < 0.5; scene.fog.color.copy(c.hor);
  const k = 1 - 0.7 * d; ENVMATS.forEach(m => m.color.copy(m.userData.c0).multiplyScalar(k));
  WINMAT.emissiveIntensity = dark && !xr ? 1.2 : 0;                                                       // Fenster leuchten in der Dämmerung
  CLU.uDark.value = d; CLU.uOp.value = 0.95 * (1 - 0.85 * xr); CLOUDS.visible = xr < 0.9;
  if (redraw) dirty = true;
}
paintSky(false, 1);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => paintSky(true, S.skin));
new MutationObserver(() => paintSky(true, S.skin)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
