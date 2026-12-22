/* Piper Seneca V, Teil 07: Umgebung. Am Boden der Flugplatz der Cessna 172 (Abstellplatz 2, Hangar, Clubhaus, Tankstelle, Piste, Alpen am Horizont).
   Im Flug bleibt das Flugzeug in der Bildmitte und die Welt zieht darunter durch: Felder, Wald und Fluss in der wirklichen Höhe und mit der wirklichen Geschwindigkeit,
   dazu echte Volumenwolken aus gemeinsam/volumenwolken.js. Ist die Seite dunkel, Abenddämmerung; ist die Haut durchsichtig, wird die Umgebung dunkler.
   Lage in der Szene: Boden auf GROUND, das Flugzeug schaut nach +x. Masse in Metern. */
const ENV = new T.Group(), AIRFIELD = ENV; scene.add(ENV);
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
const SKYR = 1500, skyGeo = new T.SphereGeometry(SKYR, 48, 24), skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
skyGeo.setAttribute('color', new T.BufferAttribute(skyCol, 3));
const sky = new T.Mesh(skyGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false }));
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
const sunSpr = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xfff3d6, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false }));
sunSpr.scale.setScalar(SKYR * 0.18); sunSpr.position.copy(sun.position).normalize().multiplyScalar(SKYR * 0.9); sky.add(sunSpr);
function skyAt(c, y) { if (y >= 0.3) return c.mid.clone().lerp(c.top, sstep(0.3, 0.95, y)); if (y >= 0) return c.hor.clone().lerp(c.mid, sstep(0, 0.3, y)); return c.hor.clone().lerp(c.gnd, sstep(0, -0.1, y)); }
scene.fog = new T.Fog(lin(SKY.day.hor), 260, 1500);

/* ---------- Boden: Wiese, Vorfeld, Rollweg, Piste ---------- */
const grassTex = rep(canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#5d7b39'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16000; i++) { g.fillStyle = 'hsl(' + (76 + erand() * 28 | 0) + ',' + (30 + erand() * 24 | 0) + '%,' + (22 + erand() * 22 | 0) + '%)'; g.fillRect(erand() * W, erand() * H, 1 + erand() * 1.5, 2 + erand() * 3.5); }
}), 320, 320);
const grass = new T.Mesh(new T.CircleGeometry(1100, 96), envMat({ map: grassTex, roughness: 1 }));
grass.rotation.x = -PI / 2; grass.position.y = GY - 0.03; ENV.add(grass);
const aspTex = canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#5c5f62'; g.fillRect(0, 0, W, H); noisy(g, W, H, 30);
  for (let i = 0; i < 18; i++) { g.fillStyle = erand() < 0.6 ? 'rgba(22,24,27,0.035)' : 'rgba(160,162,160,0.035)'; g.beginPath(); g.ellipse(erand() * W, erand() * H, 12 + erand() * 50, 8 + erand() * 30, erand() * PI, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(28,30,32,0.22)'; g.lineWidth = 1;
  for (let i = 0; i < 2; i++) { let x = erand() * W, y = erand() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (erand() - 0.5) * 40; y += (erand() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }          // Risse
});
const asph = (w, d, x, z) => addFlat(w, d, x, z, envMat({ map: rep(aspTex.clone(), w / 4, d / 4), roughness: 0.95 }), -0.012);
asph(31, 72, -0.5, 0);                 // Vorfeld von x = -16 bis 15
asph(18, 34, -25, 13);                 // Vorplatz des Hangars
asph(20, 12, 25, 24);                  // Rollweg zur Piste
asph(14, 12, 7, 43);                   // Platz vor dem Clubhaus
const rwTex = rep(canvasTex(256, 512, (g, W, H) => {
  g.fillStyle = '#505356'; g.fillRect(0, 0, W, H); noisy(g, W, H, 26);
  const m = W / 20;                                                                // 20 m breit, eine Kachel ist 40 m lang
  g.fillStyle = 'rgba(30,30,32,0.16)'; g.fillRect(W / 2 - 2.4 * m, 0, 1.6 * m, H); g.fillRect(W / 2 + 0.8 * m, 0, 1.6 * m, H);          // Reifenabrieb
  g.fillStyle = 'rgba(236,238,236,0.92)'; g.fillRect(0.6 * m, 0, 0.45 * m, H); g.fillRect(W - 1.05 * m, 0, 0.45 * m, H); g.fillRect(W / 2 - 0.2 * m, 0, 0.4 * m, H / 2);
}), 1, 460 / 40);
addFlat(20, 460, 45, 0, envMat({ map: rwTex, roughness: 0.95 }), -0.012);

/* ---------- Bodenmarkierungen: Rollgasse, drei Abstellplätze, Rollhalt vor der Piste ---------- */
const MK = { x0: -16, x1: 35, z0: -36, z1: 36 };
const STANDS = [[-14, '1'], [0, '2'], [14, '3']], TIE = [[-0.55, -3.3], [-0.55, 3.3], [-6.2, 0]];          // Verankerung unter den Flügeln und am Heck
const markTex = canvasTex(1024, 2048, (g, W, H) => {
  g.setTransform(W / (MK.x1 - MK.x0), 0, 0, H / (MK.z1 - MK.z0), -MK.x0 * W / (MK.x1 - MK.x0), -MK.z0 * H / (MK.z1 - MK.z0));          // ab hier in Metern: x nach rechts, z nach unten
  g.strokeStyle = g.fillStyle = 'rgba(236,186,38,0.9)';
  const line = (pts, w, dash) => { g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); };
  g.lineWidth = 0.15; g.beginPath(); g.moveTo(9.5, -36); g.lineTo(9.5, 18); g.arc(15.5, 18, 6, PI, PI / 2, true); g.lineTo(35, 24); g.stroke();                       // Rollgasse und Rollweg
  [29.2, 29.5].forEach(x => line([[x, 18.4], [x, 29.6]], 0.15)); [29.8, 30.1].forEach(x => line([[x, 18.4], [x, 29.6]], 0.15, [0.9, 0.9]));                 // Rollhalt vor der Piste
  STANDS.forEach(([z, n]) => {
    line([[9.5, z], [1.5, z]], 0.15); line([[1.35, z - 0.9], [1.35, z + 0.9]], 0.3);                                                                    // Einfahrtslinie, Haltebalken für das Bugrad
    g.save(); g.translate(4.4, z + 1.35); g.rotate(-PI / 2); g.scale(0.018, 0.018); g.font = '700 100px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, 0); g.restore();
    TIE.forEach(([x, dz]) => { g.lineWidth = 0.07; g.beginPath(); g.arc(x, z + dz, 0.32, 0, TAU); g.stroke(); });
  });
  [-21, -7, 7, 21].forEach(z => line([[7.5, z], [-13, z]], 0.12, [1.2, 0.8]));                                                                       // Sicherheitslinien für die Flügelspitzen
});
markTex.anisotropy = 8;
const marks = addFlat(MK.x1 - MK.x0, MK.z1 - MK.z0, (MK.x0 + MK.x1) / 2, (MK.z0 + MK.z1) / 2, envMat({ map: markTex, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), -0.009);
marks.renderOrder = -3;
/* Ringe der Verankerung und Bremsklötze an den Haupträdern */
const ringMat = envMat({ color: 0x8e949a, metalness: 0.7, roughness: 0.45 }), ringGeo = new T.TorusGeometry(0.07, 0.013, 6, 16);
STANDS.forEach(([z]) => TIE.forEach(([x, dz]) => { const r = new T.Mesh(ringGeo, ringMat); r.rotation.x = PI / 2; r.position.set(x, GY + 0.01, z + dz); ENV.add(r); }));
/* Weicher Schatten des Flugzeugs auf dem Vorfeld */
(function () {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const y = c.getContext('2d'), k = 1024 / 15, X = x => (x + 9.7) * k - 2000, Z = z => (z + 7.5) * k;          // Bild 15 m breit, Mitte bei x = -2.2
  y.shadowColor = 'rgba(0,0,0,.8)'; y.shadowBlur = 26; y.shadowOffsetX = 2000; y.fillStyle = '#000';
  const P = (pts) => { y.beginPath(); pts.forEach((p, i) => i ? y.lineTo(X(p[0]), Z(p[1])) : y.moveTo(X(p[0]), Z(p[1]))); y.closePath(); y.fill(); }, R = (x0, x1, z0, z1) => P([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  R(-1.55, -0.05, -5.8, 5.8); R(-6.35, -5.6, -2.0, 2.0); P([[2.0, -0.2], [0.6, -0.55], [-1.8, -0.58], [-6.3, -0.08], [-6.3, 0.08], [-1.8, 0.58], [0.6, 0.55], [2.0, 0.2]]); [-1.9, 1.9].forEach(z => P([[1.4, z - 0.12], [1.1, z - 0.4], [0, z - 0.42], [-1.1, z - 0.15], [-1.1, z + 0.15], [0, z + 0.42], [1.1, z + 0.4], [1.4, z + 0.12]]));
  y.shadowBlur = 8; [[-0.78, -1.69], [-0.78, 1.69], [1.35, 0]].forEach(p => R(p[0] - 0.14, p[0] + 0.14, p[1] - 0.09, p[1] + 0.09));
  const m = new T.Mesh(new T.PlaneGeometry(15, 15), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.62, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); m.rotation.x = -PI / 2; m.position.set(-2.2, GY - 0.006, 0); m.renderOrder = -2; ENV.add(m);
})();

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
  /* Tankstelle für AVGAS 100LL */
  const concrete = envMat({ color: 0xb9bbb8, roughness: 0.95 });
  addBox(5, 0.1, 5, concrete, 11, 0.05, -28);
  const label = envMat({ map: canvasTex(128, 256, (g, W, H) => { g.fillStyle = '#f2f2f0'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8202a'; g.fillRect(0, 0, W, H * 0.22); g.fillStyle = '#ffffff'; g.font = '700 26px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.fillText('AVGAS', W / 2, H * 0.15); g.fillStyle = '#1b1f24'; g.fillRect(W * 0.15, H * 0.3, W * 0.7, H * 0.18); g.fillStyle = '#c8202a'; g.font = '700 30px Arial, Helvetica, sans-serif'; g.fillText('100LL', W / 2, H * 0.68); }) });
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

const HORIZ = new T.Group(), CLOUDG = new T.Group(); scene.add(HORIZ, CLOUDG);                  // bleiben auch im Flug
/* ---------- Horizont: Wald, Hügel und hinter dem Flugzeug die Alpen; ein paar Wolken ---------- */
(function () {
  const R = 1050, HH = 208, W = 4096, H = 512, fr = (u, t) => t.reduce((s, q) => s + q[1] * Math.sin(TAU * q[0] * u + q[2]), 0);
  const tex = canvasTex(W, H, (g) => {
    const band = (fn, cTop, cBot, yTop) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 2) g.lineTo(x, H - fn(x / W) * H); g.lineTo(W, H); g.closePath(); const gr = g.createLinearGradient(0, yTop * H, 0, H); gr.addColorStop(0, cTop); gr.addColorStop(1, cBot); g.fillStyle = gr; g.fill(); };
    const ALP = 0.87, AW = 0.15;                                                                           // Mitte und halbe Breite der Alpen (u = 0.87: hinter dem Flugzeug, wie man es vom Vorfeld aus sieht)
    const alps = u => { const t = Math.abs(u - ALP) / AW; if (t >= 1) return 0.12; const e = Math.pow(1 - t * t, 0.7); return 0.12 + e * (0.2 + fr(u, [[29, 0.05, 0.4], [53, 0.035, 1.9], [97, 0.02, 2.7], [11, 0.04, 1.1]]) + 0.025 * Math.abs(fr(u, [[173, 1, 0.3]]))); };
    band(alps, '#b2c0d0', '#a3b3c6', 0.4);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(245,248,251,0.96)'; g.beginPath(); g.moveTo(0, 0);
    for (let x = 0; x <= W; x += 4) { const u = x / W; g.lineTo(x, H - (0.33 + 0.018 * Math.sin(TAU * 61 * u) + 0.01 * Math.sin(TAU * 137 * u)) * H); }
    g.lineTo(W, 0); g.closePath(); g.fill(); g.restore();                                                  // Schnee über der Schneegrenze
    band(u => 0.2 + fr(u, [[2, 0.03, 0.3], [5, 0.022, 2.2], [9, 0.012, 1.3], [17, 0.007, 0.2]]), '#91a898', '#7f9786', 0.55);                         // Hügel
    band(u => 0.13 + fr(u, [[3, 0.014, 1], [7, 0.01, 2.5], [13, 0.006, 0.7]]) + 0.011 * Math.abs(fr(u, [[311, 1, 0], [523, 0.6, 1.3]])), '#4a6642', '#3c5436', 0.7);          // Wald
  });
  const m = new T.Mesh(new T.CylinderGeometry(R, R, HH, 128, 1, true), envMat({ map: tex, transparent: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false }, true));
  m.position.y = GY - 9 + HH / 2; m.renderOrder = -9; HORIZ.add(m);
})();
/* Wolken: echte Volumenwolken aus gemeinsam/volumenwolken.js (Regel von Dejan: nie Wolken aus Kugeln). Flache Unterseite, quellende Oberseite. */
const CLOUDU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: sun.position.clone().normalize() } };
const CLOUDS = [];
(function () {
  const puff = (n, L, W, H) => {
    const l = [];
    for (let i = 0; i < n; i++) {
      const u = (erand() + erand()) - 1, v = (erand() + erand()) - 1, k = Math.sqrt(Math.max(0.05, 1 - u * u * 0.8 - v * v * 0.6)), r = (0.16 + 0.16 * erand()) * L * (0.5 + 0.5 * k), h = H * k * (0.45 + 0.55 * erand());
      l.push([u * L * 0.5, h * 0.45, v * W * 0.5, r, Math.max(h * 0.62, H * 0.2), r * 0.9, 0.35 + 0.65 * k, 0]);
    }
    return l;
  };
  [[-520, 250, -640, 260], [420, 300, -820, 300], [820, 270, 260, 280], [-880, 280, 220, 250], [260, 260, 880, 270]].forEach(c => {
    const w = makeVolumenWolke(T, puff(17, c[3], c[3] * 0.6, c[3] * 0.34), { renderer, uniforms: CLOUDU, colorChunks: true, res: 64, steps: TOUCH ? 48 : 72 });
    if (!w) return; w.mesh.position.set(c[0], c[1], c[2]); w.mesh.raycast = function () {}; w.mesh.renderOrder = -6; w.mesh.userData.p0 = w.mesh.position.clone(); CLOUDG.add(w.mesh); CLOUDS.push(w.mesh);
  });
})();

/* ---------- Landschaft im Flug: Felder, Wald, Fluss und Strassen, im Shader gerechnet ---------- */
const LAND = (function () {
  const u = { uPos: { value: new T.Vector2() }, uRot: { value: 0 }, uHor: { value: new T.Color() }, uK: { value: 1 }, uFade: { value: 6500 }, uS: { value: 1 } };
  const mat = new T.ShaderMaterial({ uniforms: u, toneMapped: false, depthWrite: true,
    vertexShader: 'varying vec2 vP; varying float vD; void main(){ vP = vec2(position.x, -position.y); vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = length(mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: ['precision highp float; varying vec2 vP; varying float vD; uniform vec2 uPos; uniform float uRot, uK, uFade, uS; uniform vec3 uHor;',
      'float h(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }',
      'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }',
      'float fbm(vec2 p){ return 0.5 * n(p) + 0.28 * n(p * 2.1 + 7.0) + 0.14 * n(p * 4.3 + 3.0) + 0.08 * n(p * 8.7); }',
      'void main(){ float c = cos(uRot), s = sin(uRot); vec2 w = mat2(c, s, -s, c) * vP * uS + uPos; w = mod(w, 65536.0);',
      ' vec2 q = w + 60.0 * (vec2(n(w / 420.0), n(w / 420.0 + 9.0)) - 0.5); float big = h(floor(q / 720.0)); float a = big * 1.2; mat2 r = mat2(cos(a), sin(a), -sin(a), cos(a)); vec2 g = r * q; vec2 cell = vec2(150.0 + 130.0 * big, 95.0 + 60.0 * h(floor(q / 720.0) + 4.0)); vec2 id = floor(g / cell), f = fract(g / cell); float k = h(id + big * 91.0);',
      ' vec3 col = k < 0.36 ? vec3(0.105, 0.19, 0.045) : k < 0.58 ? vec3(0.17, 0.235, 0.065) : k < 0.74 ? vec3(0.36, 0.30, 0.12) : k < 0.86 ? vec3(0.21, 0.145, 0.085) : vec3(0.075, 0.15, 0.05);',
      ' float px = vD * uS * 0.0016; float line = 0.5 + 0.5 * sin(g.x * (k > 0.5 ? 0.9 : 0.55)); col *= mix(1.0, 0.92 + 0.14 * line, clamp(1.5 - px * 0.6, 0.0, 1.0)); col *= 0.86 + 0.28 * n(w / 23.0);',
      ' vec2 e = min(f, 1.0 - f) * cell; float hedge = smoothstep(3.0 + px, 1.0, min(e.x, e.y)); col = mix(col, vec3(0.05, 0.09, 0.03), hedge * 0.75);',
      ' float fo = fbm(w / 900.0 + 3.7); float forest = smoothstep(0.53, 0.545, fo); vec3 fc = vec3(0.030, 0.066, 0.026) * (0.7 + 0.7 * mix(0.5, n(w / 7.0), clamp(1.6 - px * 0.25, 0.0, 1.0))); col = mix(col, fc, forest);',
      ' float rv = abs(w.y - 32768.0 * 0.0 - 1500.0 * sin(w.x / 2600.0) - 420.0 * sin(w.x / 730.0) - 9000.0 * (floor(w.y / 9000.0) + 0.5)); float water = smoothstep(46.0 + px, 40.0, rv); col = mix(col, vec3(0.045, 0.105, 0.16), water); float rd = abs(mod(w.x + 170.0 * sin(w.y / 800.0), 3400.0) - 1700.0); col = mix(col, vec3(0.24, 0.24, 0.23), smoothstep(6.0 + px, 4.0, rd) * (1.0 - water));',
      ' vec2 tw = floor(w / 34.0); float town = smoothstep(0.60, 0.68, n(w / 1100.0 + 40.0)) * (1.0 - forest) * (1.0 - water); if (town > 0.3 && h(tw) > 0.55) { vec2 b = abs(fract(w / 34.0) - 0.5); if (max(b.x, b.y * 1.4) < 0.24) col = h(tw + 5.0) > 0.4 ? vec3(0.33, 0.12, 0.075) : vec3(0.36, 0.35, 0.33); }',
      ' col *= 1.35 * uK; float fd = 1.0 - exp(-pow(vD / uFade * 1.9, 1.5)); gl_FragColor = vec4(mix(col, uHor, clamp(fd, 0.0, 1.0)), 1.0); #include <encodings_fragment>\n}'].join('\n').replace(' #include', '\n#include') });
  const m = new T.Mesh(new T.CircleGeometry(15000, 96), mat); m.rotation.x = -PI / 2; m.frustumCulled = false; m.raycast = function () {}; m.renderOrder = -7; m.visible = false; scene.add(m); return { m: m, u: u };
})();
const FLYPOS = { x: 31000, y: 33000, last: 0 };
/* Welt an den Flug anpassen: Höhe, Kurs, zurückgelegter Weg */
function setWorld(E) {
  const f = !!E.fly; if (ENV.visible === f) { ENV.visible = !f; LAND.m.visible = f; HORIZ.position.y = f ? -78 : 0; if (!f) { HORIZ.rotation.y = 0; CLOUDS.forEach(c => c.position.copy(c.userData.p0)); } FLYPOS.last = E.dist; }
  if (!f) return false; const h = E.hdg * D2R, d = E.dist - FLYPOS.last; FLYPOS.last = E.dist; if (Math.abs(d) < 200) { FLYPOS.x = mod(FLYPOS.x + d * Math.cos(h), 65536); FLYPOS.y = mod(FLYPOS.y + d * Math.sin(h), 65536); }
  const hm = Math.max(120, E.alt * 0.3048), hv = hm < 600 ? hm : 600 + (hm - 600) * 0.16; LAND.m.position.y = -hv; LAND.u.uS.value = hm / hv;          // grosse Höhen: Boden näher, Muster dafür kleiner, sonst verschwindet er im Dunst
  LAND.u.uPos.value.set(FLYPOS.x, FLYPOS.y); LAND.u.uRot.value = h; LAND.u.uFade.value = 5200 + hv * 2.2; HORIZ.rotation.y = h; HORIZ.position.y = -78 - clamp(E.alt / 25000, 0, 1) * 70;
  /* Wolken ziehen vorbei, unten und seitlich, nie durch das Flugzeug */
  CLOUDS.forEach((c, i) => { const L = 3000, x = mod(c.userData.p0.x * 1.9 + 640 * i - E.dist, L) - L / 2; c.position.set(x, [-150, -260, -120, -330, -210][i], [-430, -760, 480, 820, 300][i]); });
  return true;
}

/* ---------- Tageszeit: hell am Tag, Dämmerung bei dunkler Seite; durchsichtige Haut dunkelt die Umgebung ab ---------- */
let skyNow = '';
function paintSky(redraw, skin) {
  const th = document.documentElement.getAttribute('data-theme'), dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const xr = Math.round(sstep(0.75, 0.25, skin == null ? 1 : skin) * 20) / 20, d = dark ? 1 : xr, key = d + '/' + xr + '/' + dark;
  if (key === skyNow) return; skyNow = key;
  const c = {}; ['top', 'mid', 'hor', 'gnd'].forEach(k => { c[k] = lin(SKY.day[k]).lerp(lin(SKY.dusk[k]), d); });
  const pos = skyGeo.attributes.position; for (let i = 0; i < pos.count; i++) { const k = skyAt(c, pos.getY(i) / SKYR); skyCol[i * 3] = k.r; skyCol[i * 3 + 1] = k.g; skyCol[i * 3 + 2] = k.b; }
  LAND.u.uHor.value.copy(c.hor); LAND.u.uK.value = 1 - 0.72 * d;
  skyGeo.attributes.color.needsUpdate = true; sunSpr.visible = d < 0.5; scene.fog.color.copy(c.hor);
  const k = 1 - 0.7 * d; ENVMATS.forEach(m => m.color.copy(m.userData.c0).multiplyScalar(k));
  WINMAT.emissiveIntensity = dark && !xr ? 1.2 : 0;                                                       // Fenster leuchten in der Dämmerung
  CLOUDU.uDark.value = d; CLOUDU.uOp.value = 0.95 * (1 - 0.85 * xr);
  if (redraw) dirty = true;
}
paintSky(false, 1);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => paintSky(true, S.skin));
new MutationObserver(() => paintSky(true, S.skin)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
