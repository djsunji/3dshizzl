/* Concorde, Teil 07: Umgebung (aus u-2a/ übernommen, dort aus a109/ und cessna-172/). Vier Bilder, je nach Zustand: Abstellplatz mit Hangar und Turm, Piste (läuft beim Start und bei der Landung durch),
   Landschaft mit Feldern im tiefen Flug und in grosser Höhe der gekrümmte Atlantik mit Küsten und Volumenwolken. Die ganze Umgebung ist für das grosse Flugzeug auf das Doppelte vergrössert (ENVK):
   Masse in dieser Datei sind halbe Meter. Boden auf GROUND, das Flugzeug schaut nach +x. */
const ENVK = 2;
const ENV = new T.Group(); ENV.scale.setScalar(ENVK); scene.add(ENV);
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
const SKYR = 400, skyGeo = new T.SphereGeometry(SKYR, 48, 96), skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
skyGeo.setAttribute('color', new T.BufferAttribute(skyCol, 3));
const sky = new T.Mesh(skyGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false }));
sky.scale.setScalar(ENVK); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
const sunSpr = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xfff3d6, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false }));
sunSpr.scale.setScalar(SKYR * 0.18); sunSpr.position.copy(sun.position).normalize().multiplyScalar(SKYR * 0.9); sky.add(sunSpr);
function skyAt(c, y, h) { const a = lerp(0.3, 0.13, h || 0); if (y >= a) return c.mid.clone().lerp(c.top, sstep(a, lerp(0.95, 0.42, h || 0), y)); if (y >= 0) return c.hor.clone().lerp(c.mid, sstep(-0.12 * (h || 0), a, y)); return c.hor.clone().lerp(c.gnd, sstep(0, -0.1, y)); }
scene.fog = new T.Fog(lin(SKY.day.hor), 160, 540);

/* ---------- Boden: Wiese, Vorfeld, Rollweg, Piste ---------- */
const grassTex = rep(canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#55663a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16000; i++) { g.fillStyle = 'hsl(' + (66 + erand() * 26 | 0) + ',' + (20 + erand() * 18 | 0) + '%,' + (22 + erand() * 16 | 0) + '%)'; g.fillRect(erand() * W, erand() * H, 1 + erand() * 1.5, 2 + erand() * 3.5); }
}), 70, 70);
const grass = new T.Mesh(new T.CircleGeometry(240, 72), envMat({ map: grassTex, roughness: 1 }));
grass.rotation.x = -PI / 2; grass.position.y = GY - 0.03; ENV.add(grass);
const aspTex = canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#5c5f62'; g.fillRect(0, 0, W, H); noisy(g, W, H, 30);
  for (let i = 0; i < 18; i++) { g.fillStyle = erand() < 0.6 ? 'rgba(22,24,27,0.035)' : 'rgba(160,162,160,0.035)'; g.beginPath(); g.ellipse(erand() * W, erand() * H, 12 + erand() * 50, 8 + erand() * 30, erand() * PI, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(28,30,32,0.22)'; g.lineWidth = 1;
  for (let i = 0; i < 2; i++) { let x = erand() * W, y = erand() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (erand() - 0.5) * 40; y += (erand() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }          // Risse
});
/* Vorfeld aus Betonplatten von 7,5 m mit dunklen Fugen; jede Platte hat ihren eigenen Ton */
const conTex = canvasTex(1024, 1024, (g, W, H) => {
  const n = 4, q = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 142 + erand() * 16 | 0; g.fillStyle = 'rgb(' + v + ',' + (v - 1) + ',' + (v - 6) + ')'; g.fillRect(i * q, j * q, q, q); }
  for (let i = 0; i < 40; i++) { const x = erand() * W, y = erand() * H, r = 20 + erand() * 110, e = g.createRadialGradient(x, y, 0, x, y, r); e.addColorStop(0, 'rgba(60,58,52,' + (0.03 + 0.06 * erand()) + ')'); e.addColorStop(1, 'rgba(60,58,52,0)'); g.fillStyle = e; g.fillRect(x - r, y - r, 2 * r, 2 * r); } noisy(g, W, H, 16);
  g.fillStyle = 'rgba(52,50,46,.62)'; for (let i = 0; i < n; i++) { g.fillRect(i * q - 1.6, 0, 3.2, H); g.fillRect(0, i * q - 1.6, W, 3.2); }
});
const asph = (w, d, x, z) => addFlat(w, d, x, z, envMat({ map: rep(conTex.clone(), w / 15, d / 15), roughness: 0.92, envMapIntensity: 0.3 }), -0.012);
asph(64, 92, -8, 0);                 // Vorfeld
asph(18, 34, -25, 13);                 // Vorplatz des Hangars
asph(20, 14, 28, 24);                  // Rollweg zur Piste
asph(14, 12, 7, 43);                   // Platz vor dem Clubhaus
const rwTex = rep(canvasTex(256, 512, (g, W, H) => {
  g.fillStyle = '#505356'; g.fillRect(0, 0, W, H); noisy(g, W, H, 26);
  const m = W / 20;                                                                // 20 m breit, eine Kachel ist 40 m lang
  g.fillStyle = 'rgba(30,30,32,0.16)'; g.fillRect(W / 2 - 2.4 * m, 0, 1.6 * m, H); g.fillRect(W / 2 + 0.8 * m, 0, 1.6 * m, H);          // Reifenabrieb
  g.fillStyle = 'rgba(236,238,236,0.92)'; g.fillRect(0.6 * m, 0, 0.45 * m, H); g.fillRect(W - 1.05 * m, 0, 0.45 * m, H); g.fillRect(W / 2 - 0.2 * m, 0, 0.4 * m, H / 2);
}), 1, 460 / 40);
addFlat(20, 460, 45, 0, envMat({ map: rwTex, roughness: 0.95 }), -0.012);

/* ---------- Abstellplatz: Rollmittellinie, Haltebalken für das Bugrad, Sicherheitslinie ---------- */
const markTex = canvasTex(2048, 2048, (g, W) => {
  const k = W / 38; g.translate(W / 2, W / 2); g.scale(k, k);                                         // 38 x 38 Einheiten: x nach rechts, z nach unten
  g.strokeStyle = 'rgba(236,186,38,0.9)'; g.lineWidth = 0.09; g.beginPath(); g.moveTo(-19, 0); g.lineTo(19, 0); g.moveTo(7.05, -1.2); g.lineTo(7.05, 1.2); g.stroke();
  g.strokeStyle = 'rgba(200,52,40,0.85)'; g.lineWidth = 0.12; g.beginPath(); g.moveTo(-18, -9); g.lineTo(18, -9); g.moveTo(-18, 9); g.lineTo(18, 9); g.stroke();
  [[-1.4, 1.6], [-1.7, -1.5], [-6, 0.4], [-7, -0.6], [3.6, 0.1]].forEach(q => { const r = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], 0.7); r.addColorStop(0, 'rgba(20,20,22,.4)'); r.addColorStop(1, 'rgba(20,20,22,0)'); g.fillStyle = r; g.fillRect(q[0] - 1, q[1] - 1, 2, 2); });          // Ölflecken
});
markTex.anisotropy = 8;
const marks = addFlat(38, 38, 0, 0, envMat({ map: markTex, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), -0.009);
marks.renderOrder = -3;
/* weicher Schatten: Rumpf, langer Flügel und Leitwerk. Er löst sich in der Höhe auf (moveGround) */
const SHADOW = new T.Group(); scene.add(SHADOW);
(function () {
  const t = canvasTex(1024, 1024, y => {
    const k = 1024 / 72, P = l => { y.beginPath(); l.forEach((p, i) => { const a = 512 + p[0] * k - 3000, b = 512 + p[1] * k; if (i) y.lineTo(a, b); else y.moveTo(a, b); }); y.closePath(); y.fill(); }, B = [[33, 0], [28, 0.8], [23, 1.2], [17, 1.4], [-10, 1.4], [-19, 0.9], [-28.6, 0.05]], Q = [[16, 1.3], [9, 3.1], [3, 5], [-2, 7.3], [-7, 10.7], [-10, 12.5], [-12.6, 12.8], [-13.6, 11.7], [-14.6, 1.2]];
    y.shadowColor = 'rgba(0,0,0,.8)'; y.shadowOffsetX = 3000; y.fillStyle = '#000'; y.shadowBlur = 16; P(B.concat(B.slice().reverse().map(p => [p[0], -p[1]])));
    y.shadowBlur = 24; [1, -1].forEach(s => P(Q.map(p => [p[0], p[1] * s])));
  }), m = new T.Mesh(new T.PlaneGeometry(72, 72), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }));
  m.rotation.x = -PI / 2; m.position.y = GY - 0.006; m.renderOrder = -2; SHADOW.add(m); SHADOW.m = m;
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
    g.fillStyle = '#2b3a4a'; g.font = '700 ' + (0.62 * h / HG.h | 0) + 'px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HANGAR 3', 15 * m, y(6.0));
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

/* ---------- Gebäude mit kleinem Turm, Windsack ---------- */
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
  /* Windsack an der Piste: der Wind kommt von -z */
  const P = V(31, 0, -36), pole = envMat({ color: 0xdfe3e6, roughness: 0.5, metalness: 0.3 });
  const pm = new T.Mesh(new T.CylinderGeometry(0.045, 0.07, 6, 10), pole); pm.position.set(P.x, GY + 3, P.z); ENV.add(pm);
  const st = canvasTex(32, 256, (g, W, H) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#f4f4f2' : '#e0461f'; g.fillRect(0, i * H / 5, W, H / 5); } });
  const sg = new T.CylinderGeometry(0.36, 0.14, 2.6, 18, 1, true); sg.rotateX(-PI / 2); sg.translate(0, 0, 1.3);
  const sock = new T.Mesh(sg, envMat({ map: st, side: T.DoubleSide, roughness: 0.8 })); sock.position.set(P.x, GY + 5.75, P.z); sock.rotation.x = 0.2; ENV.add(sock);
  const ring = new T.Mesh(new T.TorusGeometry(0.36, 0.015, 6, 20), pole); ring.position.set(P.x, GY + 5.75, P.z); ENV.add(ring);
})();

/* ---------- Horizont: Wald, Hügel und ein paar Wolken ---------- */
let HORIZ = null;
(function () {
  const R = 232, HH = 46, W = 4096, H = 512, fr = (u, t) => t.reduce((s, q) => s + q[1] * Math.sin(TAU * q[0] * u + q[2]), 0);
  const tex = canvasTex(W, H, (g) => {
    const band = (fn, cTop, cBot, yTop) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 2) g.lineTo(x, H - fn(x / W) * H); g.lineTo(W, H); g.closePath(); const gr = g.createLinearGradient(0, yTop * H, 0, H); gr.addColorStop(0, cTop); gr.addColorStop(1, cBot); g.fillStyle = gr; g.fill(); };
    band(u => 0.255 + fr(u, [[2, 0.02, 1.7], [3, 0.018, 0.4], [7, 0.012, 2.6], [15, 0.006, 1.1]]), '#a9bcc6', '#96acb0', 0.5);                       // ferne Hügelkette
    band(u => 0.2 + fr(u, [[2, 0.03, 0.3], [5, 0.022, 2.2], [9, 0.012, 1.3], [17, 0.007, 0.2]]), '#91a898', '#7f9786', 0.55);                         // Hügel
    band(u => 0.13 + fr(u, [[3, 0.014, 1], [7, 0.01, 2.5], [13, 0.006, 0.7]]) + 0.011 * Math.abs(fr(u, [[311, 1, 0], [523, 0.6, 1.3]])), '#4a6642', '#3c5436', 0.7);          // Wald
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

/* ---------- Piste: 45 m breit, läuft unter dem Flugzeug durch ---------- */
const RWY = new T.Group(); RWY.visible = false;
const rwyTex = rep(canvasTex(1024, 1024, (g, W, H) => {                                      // 60 m lang (u) und 45 m breit (v)
  g.fillStyle = '#8d8c86'; g.fillRect(0, 0, W, H); noisy(g, W, H, 22); const mx = W / 60, my = H / 45;
  g.strokeStyle = 'rgba(58,58,54,.5)'; g.lineWidth = 2; for (let x = 0; x < 60; x += 7.5) { g.beginPath(); g.moveTo(x * mx, 0); g.lineTo(x * mx, H); g.stroke(); } for (let y = 0; y <= 45; y += 7.5) { g.beginPath(); g.moveTo(0, y * my); g.lineTo(W, y * my); g.stroke(); }          // Betonplatten
  [[-3.4, 2.2], [0, 1.4], [3.4, 2.2]].forEach(q => { const c = (22.5 + q[0]) * my, w = q[1] * my, gr = g.createLinearGradient(0, c - w, 0, c + w); gr.addColorStop(0, 'rgba(34,34,34,0)'); gr.addColorStop(0.5, 'rgba(34,34,34,.26)'); gr.addColorStop(1, 'rgba(34,34,34,0)'); g.fillStyle = gr; g.fillRect(0, c - w, W, 2 * w); });
  g.fillStyle = 'rgba(240,241,238,.95)'; g.fillRect(0, 22.05 * my, 36 * mx, 0.9 * my); g.fillRect(0, 1.0 * my, W, 0.9 * my); g.fillRect(0, 43.1 * my, W, 0.9 * my);
}), 480 / 30, 1);
const rwyGrass = rep(grassTex.clone(), 24, 24);
(function () {
  const add = (w, d, mat, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), mat); m.rotation.x = -PI / 2; m.position.y = GY + y; RWY.add(m); return m; };
  /* Wiese mit weichem Rand: sie geht im Steigflug in die Felder darunter über */
  const gg = new T.RingGeometry(0.01, 240, 72, 14), gp = gg.attributes.position, ga = new Float32Array(gp.count * 4); for (let i = 0; i < gp.count; i++) { ga[i * 4] = ga[i * 4 + 1] = ga[i * 4 + 2] = 1; ga[i * 4 + 3] = 1 - sstep(105, 232, Math.hypot(gp.getX(i), gp.getY(i))); } gg.setAttribute('color', new T.BufferAttribute(ga, 4));
  const gr = new T.Mesh(gg, envMat({ map: rwyGrass, roughness: 1, vertexColors: true, transparent: true, depthWrite: false })); gr.renderOrder = -3; RWY.gr = gr; gr.rotation.x = -PI / 2; gr.position.y = GY - 0.06; RWY.add(gr); add(480, 24, envMat({ map: rwyTex, roughness: 0.95 }), 0);
  const L = new T.InstancedMesh(new T.CylinderGeometry(0.12, 0.16, 0.34, 10), envMat({ color: 0xf2e7b8, roughness: 0.4, emissive: 0xffe9a0, emissiveIntensity: 0.5 }), 16); L.frustumCulled = false; RWY.add(L); RWY.L = L;
})(); ENV.add(RWY);
const _rm = new T.Matrix4();
function moveRunway(x) { rwyTex.offset.x = mod(x / 30, 1); rwyGrass.offset.x = mod(x / 20, 1); for (let i = 0; i < 16; i++) RWY.L.setMatrixAt(i, _rm.makeTranslation(mod((i >> 1) * 60 - x, 480) - 240, GY + 0.17, i & 1 ? 12.6 : -12.6)); RWY.L.instanceMatrix.needsUpdate = true; }

/* ---------- Im Flug: Das Flugzeug bleibt an seinem Platz, darunter zieht eine Landschaft mit Feldern vorbei ---------- */
const LANDUNG = new T.Group();                                                         // alles, was am Abstellplatz steht
ENV.children.slice().forEach(o => { if (o !== CLOUDS && o !== HORIZ && o !== SHADOW && o !== RWY) LANDUNG.add(o); }); ENV.add(LANDUNG);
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
/* ---------- Aus der Stratosphäre: gekrümmte Erde, darüber kleine Volumenwolken. 1 m im Bild sind 590 m ---------- */
const EK = 0.00169, ER = 10700, EL = 420, STRAT = new T.Group(); STRAT.visible = false; ENV.add(STRAT);
let earthTex = null; const ECL = [];
(function () {
  const N = TOUCH ? 768 : 1536, lat = n => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = erand(); return a; }, OC = [4, 8, 16, 32, 64, 128, 256].map(n => [n, lat(n), lat(n)]);
  const vn = (a, n, x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), i0 = i % n, i1 = (i + 1) % n, j0 = (j % n) * n, j1 = ((j + 1) % n) * n; return lerp(lerp(a[j0 + i0], a[j0 + i1], s), lerp(a[j1 + i0], a[j1 + i1], s), t); };
  const fb = (k, u, v, from, to) => { let s = 0, w = 0, g = 1; for (let o = from; o < to; o++) { s += g * vn(OC[o][k], OC[o][0], u * OC[o][0], v * OC[o][0]); w += g; g *= 0.55; } return s / w; };
  earthTex = rep(canvasTex(N, N, (g, W, H) => {
    const id = g.createImageData(W, H), d = id.data, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = y / H, h = fb(1, u, v, 0, 7), f = fb(2, u, v, 1, h < 0.655 ? 4 : 7), e = h < 0.655 ? 0 : fb(2, v, u, 2, 7); let c;
      if (h < 0.655) c = mix(mix([9, 32, 66], [15, 48, 88], sstep(0.35, 0.62, f)), [46, 104, 126], Math.pow(sstep(0.612, 0.655, h), 2));               // Atlantik, vor der Küste heller
      else { c = mix([66, 82, 50], [116, 110, 76], sstep(0.44, 0.60, f)); c = mix(c, [40, 60, 40], sstep(0.54, 0.46, e) * 0.7); c = mix([168, 158, 128], c, sstep(0.655, 0.662, h)); }
      const q = (y * W + x) * 4, n = (erand() - 0.5) * (h < 0.655 ? 4 : 8); d[q] = c[0] + n; d[q + 1] = c[1] + n; d[q + 2] = c[2] + n; d[q + 3] = 255;
    } g.putImageData(id, 0, 0);
  }), 1, 1);
  const g = new T.RingGeometry(0.1, 1, 96, 40), p = g.attributes.position, a = new Float32Array(p.count * 4), uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const rr = Math.hypot(p.getX(i), p.getY(i)), r = 900 * Math.pow((rr - 0.0999) / 0.9, 1.6), x = p.getX(i) / rr * r, z = p.getY(i) / rr * r; p.setXYZ(i, x, -r * r / (2 * ER), z); a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 1; a[i * 4 + 3] = 0.97 * (1 - sstep(140, 760, r)); uv.setXY(i, x / EL, z / EL); }
  g.setAttribute('color', new T.BufferAttribute(a, 4)); const m = new T.Mesh(g, envMat({ map: earthTex, transparent: true, vertexColors: true, fog: false, toneMapped: false, depthWrite: false, side: T.DoubleSide }, true)); m.renderOrder = -7; m.frustumCulled = false; m.raycast = function () {}; STRAT.add(m); STRAT.earth = m;
  /* Wolkenfelder von oben: viele flache, dünne Fetzen in einem Volumen; das Rauschen zerreisst sie */
  for (let f = 0; f < 2; f++) {
    const L = []; for (let k = 0; k < 70; k++) { const a = erand() * TAU, d = Math.pow(erand(), 0.6) * (20 + 8 * Math.sin(a * 2 + f)), r = 1.6 + 2.6 * erand() * erand() + 1.2 * (1 - d / 28); L.push([Math.cos(a) * d * 1.5, 0.25 * r * erand(), Math.sin(a) * d * 0.75, r * 1.7, r * 0.55, r * 1.2, 0.55 + 0.45 * erand(), 0]); }
    const v = makeVolumenWolke(T, L, { renderer, uniforms: CLU, steps: TOUCH ? 40 : 64, res: TOUCH ? 80 : 128, density: 0.42, noise: 0.17, colorChunks: true }); if (!v) break;
    for (let i = 0; i < 5; i++) { const c = i ? v.mesh.clone() : v.mesh, q = (i * 2 + f) / 10 * TAU + 0.3 * erand(), r = 40 + 140 * Math.sqrt(erand()), k = 0.7 + 0.6 * erand(); c.raycast = function () {}; c.scale.set(k, 0.8, k); c.rotation.y = erand() * TAU; c.userData.b = [Math.cos(q) * r, Math.sin(q) * r]; c.renderOrder = -6; STRAT.add(c); ECL.push(c); }
  }
})();
let flyShift = 0, eX = 0, eZ = 0, inAir = false, high = 0;
const wrapE = (v, w) => mod(v + w, 2 * w) - w;
/* stellt das Bild der Umgebung nach Szene, Höhe, Fahrt und Drift ein */
function moveGround(E, dt) {
  const air = E.scene === 'air', rw = E.scene === 'runway', st = air && E.alt > 8000, alt = air ? Math.max(180, E.alt) : rw ? E.h : 0;
  LANDUNG.visible = !air && !rw; RWY.visible = rw && alt < 75; if (rw) { RWY.gr.material.opacity = 1 - sstep(20, 70, alt); RWY.position.y = -alt; moveRunway(E.rwx); }
  SHADOW.visible = !air && alt < 14; SHADOW.position.y = -alt * ENVK; SHADOW.m.material.opacity = 0.34 * clamp(1 - alt * 0.06, 0, 1); SHADOW.m.scale.setScalar(1 + alt * 0.02);
  STRAT.visible = st && camera.position.y > ENVK * (3 - E.alt * EK); CLOUDS.visible = !st && cloudOn;
  if (st) { STRAT.position.y = -E.alt * EK; const v = E.tas * dt * EK * 9, a = E.drift * D2R; eX += v * Math.cos(a); eZ += v * Math.sin(a) * 1.6; earthTex.offset.set(mod(eX / EL, 1), mod(eZ / EL, 1)); ECL.forEach(c => { const x = wrapE(c.userData.b[0] - eX, 210), z = wrapE(c.userData.b[1] - eZ, 210); c.position.set(x, 6 - (x * x + z * z) / (2 * ER), z); c.visible = cloudOn; }); }
  FIELDS.visible = !st && (air || alt > 1); if (FIELDS.visible) { const k = 1.6 * clamp(alt / 1500, 1, 5); fieldTex.repeat.set(k, k); FIELDS.position.y = -Math.min(alt, 95) - 0.5; flyShift = mod(flyShift + E.tas * dt * 0.5 / 790 * (air ? 1.6 : k), 1); fieldTex.offset.x = flyShift; }
  const k = air ? 1 : clamp(alt / 100, 0, 1), far = k > 0.3; HORIZ.visible = !far; HORIZ2.visible = far && !st; HORIZ.position.y = GY + 21 - 30 * k; HORIZ2.position.y = 12;
  const hi = st ? Math.round(sstep(8000, 19500, E.alt) * 14 + 1) / 15 : 0; if (far !== inAir || hi !== high) { inAir = far; high = hi; paintSky(true, S.skin); } scene.fog.near = ENVK * lerp(80, 110, k); scene.fog.far = ENVK * lerp(270, 390, k);
}

/* ---------- Tageszeit: hell am Tag, Dämmerung bei dunkler Seite; durchsichtige Haut dunkelt die Umgebung ab ---------- */
let skyNow = '', cloudOn = true;
const SKYHI = { top: '#0a1536', mid: '#0f2b66', hor: '#b4d2ee', gnd: '#b4d2ee' };                              // Himmel in 70 000 ft
function paintSky(redraw, skin) {
  const th = document.documentElement.getAttribute('data-theme'), dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const xr = Math.round(sstep(0.75, 0.25, skin == null ? 1 : skin) * 20) / 20, d = dark ? 1 : xr, key = d + '/' + xr + '/' + dark + '/' + inAir + '/' + high;
  if (key === skyNow) return; skyNow = key;
  const c = {}; ['top', 'mid', 'hor', 'gnd'].forEach(k => { c[k] = lin(SKY.day[k]); if (high) c[k].lerp(lin(SKYHI[k]), high); c[k].lerp(lin(SKY.dusk[k]), d); });
  if (inAir) c.gnd = c.hor;                                                                                // im Flug Dunst unter dem Horizont
  const pos = skyGeo.attributes.position; for (let i = 0; i < pos.count; i++) { const k = skyAt(c, pos.getY(i) / SKYR, high); skyCol[i * 3] = k.r; skyCol[i * 3 + 1] = k.g; skyCol[i * 3 + 2] = k.b; }
  skyGeo.attributes.color.needsUpdate = true; sunSpr.visible = d < 0.5; scene.fog.color.copy(c.hor);
  const k = 1 - 0.7 * d; ENVMATS.forEach(m => m.color.copy(m.userData.c0).multiplyScalar(k));
  WINMAT.emissiveIntensity = dark && !xr ? 1.2 : 0;                                                       // Fenster leuchten in der Dämmerung
  CLU.uDark.value = d; CLU.uOp.value = 0.95 * (1 - 0.85 * xr); cloudOn = xr < 0.9;
  if (redraw) dirty = true;
}
paintSky(false, 1);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => paintSky(true, S.skin));
new MutationObserver(() => paintSky(true, S.skin)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
