/* F-35B, Teil 07: Umgebung (Grundlage aus f-22/). Zwei Orte: ein Flugplatz mit Landefläche aus Beton und langer Piste, und das Deck eines Schiffs auf See.
   Das Flugzeug bleibt im Bild, die Welt bewegt sich darunter: LANDUNG hängt am Weg des Flugzeugs (E.px, E.alt, E.pz). Alles schaut nach +x, die Piste liegt parallel dazu. Hoch oben ziehen nur noch Felder vorbei.
   Himmel mit Sonne und Volumenwolken. Ist die Seite dunkel, Abenddämmerung; ist die Aussenhaut durchsichtig, wird die Umgebung dunkler. Masse in Metern. */
const ENV = new T.Group(); scene.add(ENV);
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
scene.fog = new T.Fog(lin(SKY.day.hor), 250, 2200);
const RWZ = 95, SITES = { pad: [0, 0], runway: [0, RWZ], takeoff: [-600, RWZ], ship: [0, 0] };          // Nullpunkt der Bewegung auf der Karte

/* ---------- Boden: Wiese, Vorfeld, Rollweg, Piste ---------- */
const grassTex = rep(canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#5d7b39'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16000; i++) { g.fillStyle = 'hsl(' + (76 + erand() * 28 | 0) + ',' + (30 + erand() * 24 | 0) + '%,' + (22 + erand() * 22 | 0) + '%)'; g.fillRect(erand() * W, erand() * H, 1 + erand() * 1.5, 2 + erand() * 3.5); }
}), 420, 130);
/* Grasfläche des Flugplatzes mit weichem Rand über den Feldern */
const grass = (function () { const nx = 60, nz = 24, g = new T.PlaneGeometry(4200, 1300, nx, nz), p = g.attributes.position, a = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const e = Math.min((2100 - Math.abs(p.getX(i))) / 300, (650 - Math.abs(p.getY(i))) / 250); a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 1; a[i * 4 + 3] = clamp(e, 0, 1); } g.setAttribute('color', new T.BufferAttribute(a, 4)); return new T.Mesh(g, envMat({ map: grassTex, roughness: 1, transparent: true, vertexColors: true, depthWrite: false })); })();
grass.rotation.x = -PI / 2; grass.position.set(600, GY - 0.06, 60); grass.renderOrder = -6; ENV.add(grass);
const aspTex = canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#5c5f62'; g.fillRect(0, 0, W, H); noisy(g, W, H, 30);
  for (let i = 0; i < 18; i++) { g.fillStyle = erand() < 0.6 ? 'rgba(22,24,27,0.035)' : 'rgba(160,162,160,0.035)'; g.beginPath(); g.ellipse(erand() * W, erand() * H, 12 + erand() * 50, 8 + erand() * 30, erand() * PI, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(28,30,32,0.22)'; g.lineWidth = 1;
  for (let i = 0; i < 2; i++) { let x = erand() * W, y = erand() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (erand() - 0.5) * 40; y += (erand() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }          // Risse
});
const asph = (w, d, x, z) => addFlat(w, d, x, z, envMat({ map: rep(aspTex.clone(), w / 4, d / 4), roughness: 0.95 }), -0.012);
asph(46, 46, -2, 0);                   // Vorfeld um die Landefläche
asph(24, 60, -58, -30);                // Vorplatz des Hangars
asph(40, 14, -32, -10); asph(16, 56, -40, 48); asph(16, 56, 60, 48); asph(64, 14, 30, 16);                  // Rollwege
const rwTex = rep(canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#505356'; g.fillRect(0, 0, W, H); noisy(g, W, H, 26); const m = H / 45, c = H / 2;                // 45 m breit, eine Kachel ist 60 m lang
  g.fillStyle = 'rgba(30,30,32,0.15)'; g.fillRect(0, c - 3.6 * m, W, 2.6 * m); g.fillRect(0, c + 1.0 * m, W, 2.6 * m);
  g.fillStyle = 'rgba(236,238,236,0.92)'; g.fillRect(0, 1.0 * m, W, 0.9 * m); g.fillRect(0, H - 1.9 * m, W, 0.9 * m); g.fillRect(0, c - 0.45 * m, W / 2, 0.9 * m);
}), 3000 / 60, 1);
addFlat(3000, 45, 750, RWZ, envMat({ map: rwTex, roughness: 0.95 }), -0.012);
{ const wh = envMat({ color: 0xe9ebe9, roughness: 0.8 }), bd = envMat({ color: 0x15191c, roughness: 0.7 }); for (let k = 0; k < 8; k++) [1, -1].forEach(s => addFlat(30, 1.8, -720, RWZ + s * (2.8 + k * 2.4), wh, 0.004));
  /* Entfernungstafeln neben der Piste: Meter ab dem Startpunkt des Kurzstarts */
  for (let k = 1; k <= 6; k++) { const t = canvasTex(256, 160, (g, W, H) => { g.fillStyle = '#15191c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f2c230'; g.lineWidth = 10; g.strokeRect(8, 8, W - 16, H - 16); g.fillStyle = '#f2c230'; g.font = '700 112px "Barlow Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k * 100, W / 2, H * 0.55); }), m = new T.Mesh(new T.BoxGeometry(0.2, 2.2, 3.6), [envMat({ map: t }), envMat({ map: t }), bd, bd, bd, bd]); m.rotation.y = PI / 2 * 0; m.position.set(-600 + k * 100, GY + 1.5, RWZ - 27); ENV.add(m); const q = m.clone(); q.rotation.y = PI / 2; q.position.z = RWZ + 27; ENV.add(q); addFlat(0.5, 45, -600 + k * 100, RWZ, wh, 0.003); } }

/* ---------- Landefläche: hitzefester Beton, 30 m im Quadrat, mit Rand und Zielfeld ---------- */
const markTex = canvasTex(2048, 2048, (g, W) => {
  g.fillStyle = '#a7a49b'; g.fillRect(0, 0, W, W); noisy(g, W, W, 18); weatherPad(g, W); const k = W / 30; g.translate(W / 2, W / 2); g.scale(k, k);                                         // in Metern: x nach rechts, z nach unten
  g.strokeStyle = 'rgba(60,60,58,.45)'; g.lineWidth = 0.05; for (let i = -10; i <= 10; i += 5) { g.beginPath(); g.moveTo(i, -15); g.lineTo(i, 15); g.moveTo(-15, i); g.lineTo(15, i); g.stroke(); }
  g.strokeStyle = 'rgba(245,246,243,.95)'; g.lineWidth = 0.6; g.strokeRect(-14, -14, 28, 28); g.lineWidth = 0.3; g.strokeRect(-6.1, -6.1, 12.2, 12.2); g.beginPath(); g.moveTo(-14, 0); g.lineTo(-6.1, 0); g.moveTo(6.1, 0); g.lineTo(14, 0); g.moveTo(0, -14); g.lineTo(0, -6.1); g.moveTo(0, 14); g.lineTo(0, 6.1); g.stroke();
  [[3.6, 0], [-3.9, 0]].forEach(q => { const r = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], 3.2); r.addColorStop(0, 'rgba(40,34,28,.42)'); r.addColorStop(1, 'rgba(40,34,28,0)'); g.fillStyle = r; g.fillRect(q[0] - 4, q[1] - 4, 8, 8); });          // Spuren der Strahlen
});
function weatherPad(g, W) { for (let i = 0; i < 60; i++) { const x = erand() * W, y = erand() * W, r = 40 + erand() * 160, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(70,66,58,.07)'); q.addColorStop(1, 'rgba(70,66,58,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
markTex.anisotropy = 8;
const marks = addFlat(30, 30, 0, 0, envMat({ map: markTex, roughness: 0.85 }), 0);
/* weicher Schatten: Rumpf, Flügel und Leitwerk. Er löst sich in der Höhe auf (moveShadow) */
const SHADOW = new T.Group(); ENV.add(SHADOW);
(function () {
  const t = canvasTex(512, 512, y => {
    const k = 512 / 26, P = l => { y.beginPath(); l.forEach((p, i) => { const a = 256 + p[0] * k - 2000, b = 256 + p[1] * k; if (i) y.lineTo(a, b); else y.moveTo(a, b); }); y.closePath(); y.fill(); };
    y.shadowColor = 'rgba(0,0,0,.8)'; y.shadowOffsetX = 2000; y.fillStyle = '#000'; y.shadowBlur = 20;
    P([[8.7, 0], [7, 0.55], [4.6, 0.9], [4.4, 1.6], [1, 1.75], [-4.6, 1.7], [-5, 0.5], [-5, -0.5], [-4.6, -1.7], [1, -1.75], [4.4, -1.6], [4.6, -0.9], [7, -0.55]]);
    y.shadowBlur = 26; [1, -1].forEach(s => { P([[1.4, 1.7 * s], [-1.2, 5.3 * s], [-2.8, 5.3 * s], [-3.7, 1.7 * s]]); P([[-4.0, 1.6 * s], [-5.3, 3.6 * s], [-6.2, 3.6 * s], [-6.8, 1.0 * s]]); });
  }), m = new T.Mesh(new T.PlaneGeometry(26, 26), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }));
  m.rotation.x = -PI / 2; m.position.y = GY - 0.006; m.renderOrder = -2; m.userData.op = 0.8; SHADOW.add(m);
})();
function moveShadow(h, yaw) { SHADOW.rotation.y = yaw; SHADOW.children.forEach(m => { m.material.opacity = m.userData.op * clamp(1 - h * 0.035, 0.12, 1); m.scale.setScalar(1 + h * 0.012); }); }

/* ---------- Hangar hinter dem Flugzeug, mit eigenem Vorplatz, Tor zum Vorfeld ---------- */
(function () {
  const HG = { x0: -86, x1: -70, z0: -58, z1: -28, h: 6.4, r: 8.3 }, D = HG.x1 - HG.x0, W = HG.z1 - HG.z0, zm = (HG.z0 + HG.z1) / 2;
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
  const C = { x0: -14, x1: -4, z0: 42, z1: 50, h: 6.2 }, cx = (C.x0 + C.x1) / 2, cz = (C.z0 + C.z1) / 2;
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
  const P = V(34, 0, -34), pole = envMat({ color: 0xdfe3e6, roughness: 0.5, metalness: 0.3 });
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

/* ---------- Im Flug: Das Flugzeug bleibt an seinem Platz, der Flugplatz sinkt weg, darunter zieht eine Landschaft mit Feldern vorbei ---------- */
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
/* tiefe Felder unter dem Flugplatz, ohne Ende: die Textur wandert mit */
const BASE = (function () { const t = fieldTex.clone(); t.needsUpdate = true; t.repeat.set(6, 6); const m = new T.Mesh(new T.CircleGeometry(2400, 64), envMat({ map: t, roughness: 1 })); m.rotation.x = -PI / 2; m.renderOrder = -7; ENV.add(m); m.tex = t; return m; })();

/* ---------- Schiff: Deck eines Docklandungsträgers, 257 m lang und 32 m breit, rund 19 m über dem Wasser. Der Landeplatz liegt im Nullpunkt ---------- */
const SHIP = new T.Group(), SEAY = -19; SHIP.visible = false; ENV.add(SHIP);
const SEA = (function () {
  const N = 512, t = rep(canvasTex(N, N, (g, W, H) => { g.fillStyle = '#1d4a66'; g.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const x = erand() * W, y = erand() * H, l = 6 + erand() * 26; g.strokeStyle = erand() < 0.55 ? 'rgba(12,38,56,.35)' : 'rgba(120,170,190,' + (0.05 + 0.14 * erand()) + ')'; g.lineWidth = 0.6 + erand() * 1.8; [0, W].forEach(o => { g.beginPath(); g.moveTo(x - o, y); g.quadraticCurveTo(x - o + l / 2, y - 3 + erand() * 6, x - o + l, y); g.stroke(); }); } }), 90, 90);
  const m = new T.Mesh(new T.CircleGeometry(2400, 72), envMat({ map: t, roughness: 0.32, metalness: 0.1, envMapIntensity: 0.8 })); m.rotation.x = -PI / 2; m.renderOrder = -7; m.tex = t; m.visible = false; ENV.add(m); return m;
})();
const DECKW = { z0: -14, z1: 18, x0: -150, x1: 107 };
(function () {
  const D = DECKW, L = D.x1 - D.x0, W = D.z1 - D.z0, gr = envMat({ color: 0x7d868c, roughness: 0.75, side: T.DoubleSide }), dk = envMat({ color: 0x3f464b, roughness: 0.8 }), lt = envMat({ color: 0x8c959b, roughness: 0.7 });
  const add = m => { SHIP.add(m); return m; }, bx = (w, h, d, mat, x, y, z) => add(box(w, h, d, mat, x, y, z));
  const deck = canvasTex(4096, 512, (g, w, h) => { g.fillStyle = '#4b5154'; g.fillRect(0, 0, w, h); noisy(g, w, h, 20); const X0 = v => (v - D.x0) / L * w, Z0 = v => (v - D.z0) / W * h, k = w / L; for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(25,28,30,.06)'; g.beginPath(); g.ellipse(erand() * w, erand() * h, 30 + erand() * 90, 6 + erand() * 20, 0, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(235,237,234,.92)'; g.fillRect(X0(-148), Z0(-13.2), 253 * k, 0.4 * k); g.fillRect(X0(-148), Z0(7.6), 253 * k, 0.4 * k); g.fillStyle = 'rgba(240,196,60,.95)'; g.fillRect(X0(-148), Z0(-0.2), 253 * k, 0.4 * k);
    [-120, -80, -40, 0, 40].forEach((v, i) => { g.strokeStyle = 'rgba(235,237,234,.92)'; g.lineWidth = 0.35 * k; g.beginPath(); g.arc(X0(v), Z0(0), 6.0 * k, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(X0(v), Z0(-7)); g.lineTo(X0(v), Z0(7)); g.stroke(); g.fillStyle = 'rgba(235,237,234,.9)'; g.font = '700 ' + 4 * k + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(X0(v + 12), Z0(-9.8)); g.rotate(PI / 2); g.fillText(9 - i, 0, 0); g.restore(); }); }); deck.anisotropy = 8;
  /* Rumpf als Hülle aus Querschnitten, darauf das Deck */
  const H = [[-150, 14, -14, 12, -18], [-110, 16, -13, 14, -20], [40, 16, -13, 14, -20], [80, 15, -12.5, 10, -20], [100, 13, -11, 3.5, -20], [107, 11, -10, 0.6, -19.5]], zc = (D.z0 + D.z1) / 2;
  const sh = new T.Shape(); [[D.x0, D.z0], [90, D.z0], [103, D.z0 + 5], [D.x1, zc - 5], [D.x1, zc + 5], [100, D.z1 - 4], [80, D.z1], [D.x0, D.z1]].forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1])); const dg = new T.ShapeGeometry(sh); { const p = dg.attributes.position, u = dg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - D.x0) / L, 1 - (-p.getY(i) - D.z0) / W); } dg.rotateX(-PI / 2); const dm = add(new T.Mesh(dg, envMat({ map: deck, roughness: 0.9 }))); dm.position.y = -0.008;
  const eg = new T.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false }); eg.rotateX(-PI / 2); eg.translate(0, -1.62, 0); add(new T.Mesh(eg, gr));
  add(new T.Mesh(loft(H.map(q => [[-1.6, -q[1]], [-1.6, q[1]], [-9, q[1] * 0.96], [-19.6, q[3]], [-19.6, -q[3]], [-9, -q[1] * 0.96]].map(c => V(q[0], c[0], zc + c[1]))), { solid: true, capA: true, capB: true }), gr)); for (let k = 0; k < 14; k++) bx(5, 2.2, 0.3, dk, -130 + k * 15, -4.4, D.z0 + 0.35 + 0.0);
  /* Aufbau rechts: Insel mit Brücke, Masten, Radar, Schornsteinen */
  const zi = 14.2; bx(58, 7, 6.4, lt, 2, 3.5, zi); bx(46, 4.4, 5.6, lt, 4, 9.2, zi); bx(16, 3.2, 5.8, lt, 18, 13, zi); bx(16.2, 1.0, 5.9, dk, 18, 13.4, zi); bx(12, 1.0, 5.7, dk, 20, 9.9, zi); [[-10, 1], [4, 0]].forEach(q => { bx(8, 5, 4.2, lt, q[0], 13.6, zi); bx(6, 1.2, 3.4, dk, q[0], 16.6, zi); });
  [[12, 13], [-3, 11]].forEach((q, i) => { add(rod(V(q[0], 11, zi), V(q[0], 11 + q[1] + 3, zi), 0.35, lt, 12, 0.14)); [0.45, 0.65, 0.85].forEach(f => add(rod(V(q[0], 11 + (q[1] + 3) * f, zi - 2.6 * (1.1 - f)), V(q[0], 11 + (q[1] + 3) * f, zi + 2.6 * (1.1 - f)), 0.08, lt, 8))); const a = bx(0.5, 1.6, 4.2, dk, q[0] + 0.7, 11 + q[1] * 0.75, zi); if (i === 0) SHIP.rad = a; });
  for (let k = 0; k < 9; k++) { const x = -22 + k * 6; bx(1.1, 0.9, 0.12, dk, x, 5.2, zi - 3.24); } { const t = canvasTex(256, 192, (g, w, h) => { g.font = '700 180px Arial'; g.fillStyle = '#e9ecec'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('7', w / 2, h / 2); }); const m = add(new T.Mesh(new T.PlaneGeometry(6, 4.5), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8 }))); m.position.set(-19, 3.6, zi - 3.24); m.rotation.y = PI; }
  /* Kielwasser und Bugwelle */
  const wk = canvasTex(256, 1024, (g, w, h) => { for (let i = 0; i < 1500; i++) { const y = erand() * h, sp = 0.12 + 0.3 * y / h, x = w / 2 + (erand() - 0.5) * w * sp * 2, a = 0.35 * (1 - y / h); g.fillStyle = 'rgba(235,245,248,' + a * erand() + ')'; g.beginPath(); g.arc(x, y, 1 + erand() * 6, 0, TAU); g.fill(); } }); const w = add(new T.Mesh(new T.PlaneGeometry(120, 700), new T.MeshBasicMaterial({ map: wk, transparent: true, depthWrite: false }))); w.rotation.x = -PI / 2; w.rotation.z = -PI / 2 * -1; w.position.set(-150 - 345, SEAY + 0.15, zc); w.renderOrder = -5;
  [1, -1].forEach(s => { const f = add(new T.Mesh(new T.PlaneGeometry(120, 10), new T.MeshBasicMaterial({ map: wk, transparent: true, depthWrite: false, opacity: 0.8 }))); f.rotation.x = -PI / 2; f.rotation.z = s * -0.09; f.position.set(48, SEAY + 0.12, zc + s * 13.5); f.renderOrder = -5; });
})();
LANDUNG.traverse(o => { o.raycast = function () {}; });
let flyShift = 0, inAir = false, siteNow = '', seaT = 0;
/* E: Zustand; der Ort steht in S.site. Unter 260 m bleibt der Platz sichtbar, darüber ziehen Felder vorbei */
function moveGround(E, dt) {
  const fly = E.fly || E.jet, low = !fly || (E.alt < 260 && S.site !== 'high'), ship = S.site === 'ship' && low, b = SITES[S.site] || SITES.pad, gx = b[0] + (E.px || 0), gz = b[1] + (E.pz || 0), h = fly ? E.alt : 0;
  LANDUNG.visible = low && !ship; BASE.visible = low && !ship; SHIP.visible = SEA.visible = ship; if (dt) seaT += dt;
  if (low) { LANDUNG.position.set(-gx, -h, -gz); SHIP.position.set(-gx, -h, -gz); BASE.position.y = -h - 0.35; SEA.position.y = SEAY - h - 0.3; BASE.tex.offset.set(gx / 4800 * 6 % 1, -gz / 4800 * 6 % 1); SEA.tex.offset.set((gx + seaT * 7) / 4800 * 90 % 1, (-gz + seaT * 0.6) / 4800 * 90 % 1); }
  SHADOW.position.y = (ship && (gz < DECKW.z0 || gx < DECKW.x0 || gx > DECKW.x1) ? SEAY : 0) - h; SHADOW.visible = low && h < 60;
  FIELDS.visible = !low; if (!low) { FIELDS.position.y = -95.4; flyShift = mod(flyShift + E.tas * dt * 0.5 / 790, 1); fieldTex.offset.x = flyShift; }
  HORIZ.visible = low && !ship; HORIZ2.visible = !low; HORIZ.position.y = GY + 21 - 2; HORIZ2.position.y = 12; const far = !low, key = far + '/' + ship; if (key !== siteNow) { siteNow = key; inAir = far; paintSky(true, S.skin); } scene.fog.near = far ? 110 : 250; scene.fog.far = far ? 390 : 2200;
}

/* ---------- Tageszeit: hell am Tag, Dämmerung bei dunkler Seite; durchsichtige Haut dunkelt die Umgebung ab ---------- */
let skyNow = '';
function paintSky(redraw, skin) {
  const th = document.documentElement.getAttribute('data-theme'), dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const xr = Math.round(sstep(0.75, 0.25, skin == null ? 1 : skin) * 20) / 20, d = dark ? 1 : xr, key = d + '/' + xr + '/' + dark + '/' + inAir + '/' + (inAir ? 0 : siteNow);
  if (key === skyNow) return; skyNow = key;
  const c = {}; ['top', 'mid', 'hor', 'gnd'].forEach(k => { c[k] = lin(SKY.day[k]).lerp(lin(SKY.dusk[k]), d); });
  if (inAir || siteNow.slice(-4) === 'true') c.gnd = c.hor;                                                                                // im Flug Dunst unter dem Horizont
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
