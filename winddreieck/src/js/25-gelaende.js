// Gelände: Landschaft als gemalte Textur (Felder, Wälder, Seen, Dörfer), Berge am Horizont, zwei kleine Flugplätze (Brunnau, Seedorf),
// Cirrus hoch oben. Übernommen aus funknavigation/src/js/25-gelaende.js (ohne VOR, NDB und Rose).
const ENV = group(scene);
scene.fog = new T.Fog(new T.Color('#c6d6e6'), 90, 380);
themeHooks.push(d => { scene.fog.color.set(TH.fog); scene.fog.near = d ? 70 : 90; });

/* ---------- Landschaft ---------- */
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
// Wertrauschen und fbm für Relief, Schattierung und die Berge am Horizont
const hsh = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(hsh(i, j), hsh(i + 1, j), su), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), su), sv); }
function fbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let k = 0; k < (o || 5); k++, a *= 0.5, f *= 2.03) s += a * vnoise(x * f + k * 17.3, y * f - k * 9.1); return s; }
function ridged(x, y) { let s = 0, a = 0.55, f = 1; for (let k = 0; k < 5; k++, a *= 0.5, f *= 2.1) s += a * (1 - Math.abs(vnoise(x * f + k * 7.7, y * f + k * 3.1) * 2 - 1)) ** 2; return s; }
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
// Höhe (km) ausserhalb des flachen Mittellands: Alpen im Süden, Jura im Nordwesten, Hügel ringsum
function hT(x, z) {
  const r = Math.hypot(x, z), m = sstep(121, 155, r); if (m <= 0) return 0;
  const hills = 0.15 + 0.45 * fbm(x * 0.02, z * 0.02, 4);
  const alps = sstep(95, 175, z + 18 * Math.sin(x * 0.012)) * (0.6 + 3.4 * ridged(x * 0.022, z * 0.022));
  const jd = (x * 0.62 + z * 0.78 + 95) , jura = sstep(-60, -20, -jd) * sstep(-150, -90, jd) * (0.45 + 0.5 * (0.5 + 0.5 * Math.sin(jd * 0.55)) + 0.25 * fbm(x * 0.05, z * 0.05, 3));
  return m * Math.max(hills, alps, jura * 1.1);
}
// Flugplätze an den Enden der Strecke: Piste 06/24 in Brunnau, 09/27 in Seedorf (Graspisten wären zu blass von oben)
const FIELDS = [{ c: ROUTE.A, d: dirT(60), len: 0.8, w: 0.025, n: 'Brunnau' }, { c: ROUTE.B, d: dirT(90), len: 0.9, w: 0.025, n: 'Seedorf' }];
const SPAN = 240;                                               // km: bemalte Fläche (Kreis mit Radius SPAN/2)
const groundTex = (() => {
  // gezeichnet wird in 2048 × 2048; auf Rechnern mit Maus doppelt so fein (4096), damit Felder und Waldränder nah scharf bleiben
  const Q = matchMedia('(pointer: coarse)').matches || renderer.capabilities.maxTextureSize < 4096 ? 1 : 2;
  const N = 2048, K = canvasTex(N * Q, N * Q), g = K.g, R = rnd(7), span = SPAN, px = km => (km + span / 2) / span * N;
  g.setTransform(Q, 0, 0, Q, 0, 0);
  g.fillStyle = '#84a061'; g.fillRect(0, 0, N, N);
  // Feldflur: Streifen und Blöcke in Grün, Gelb und Ocker, gruppiert in Fluren mit gemeinsamer Richtung
  const cols = ['#8fab68', '#7a9a57', '#a6b46f', '#c3b874', '#6f8f4f', '#97ad66', '#cdbf86', '#86a05d', '#a9b779', '#a7906a', '#b9c27e'];
  for (let f = 0; f < 1400; f++) {
    const cx = R() * N, cy = R() * N, rot = R() * Math.PI, n = 10 + (R() * 26) | 0;
    g.save(); g.translate(cx, cy); g.rotate(rot);
    for (let i = 0; i < n; i++) { const w = 3 + R() * 9, h = 2 + R() * 5; g.fillStyle = cols[(R() * cols.length) | 0]; g.globalAlpha = 0.85; g.fillRect((R() - 0.5) * 34, (R() - 0.5) * 30, w, h); }
    g.restore();
  }
  g.globalAlpha = 1;
  // Wälder: unregelmässige Flächen aus vielen kleinen Flecken
  // auf einer eigenen, halb so grossen Leinwand als runde Flecken, dann weich vergrössert: keine Treppen aus Quadraten (nah sichtbar)
  const FC = document.createElement('canvas'); FC.width = FC.height = N / 2 * Q; const fg = FC.getContext('2d'); fg.setTransform(Q, 0, 0, Q, 0, 0);
  for (let i = 0; i < 520; i++) {
    let x = R() * N, y = R() * N; const n = 40 + (R() * 120) | 0, a = R() * TAU;
    for (let k = 0; k < n; k++) {
      x += Math.cos(a + (R() - 0.5) * 2.6) * 2; y += Math.sin(a + (R() - 0.5) * 2.6) * 2;
      fg.fillStyle = 'rgba(' + (40 + R() * 16 | 0) + ',' + (66 + R() * 18 | 0) + ',38,' + (0.4 + R() * 0.3) + ')';
      fg.beginPath(); fg.arc((x + (R() - 0.5) * 9) / 2, (y + (R() - 0.5) * 9) / 2, 1 + R() * 1.6, 0, TAU); fg.fill();
    }
  }
  g.imageSmoothingEnabled = true; g.drawImage(FC, 0, 0, N, N);
  // Seen mit unregelmässigem Ufer, Fluss
  const lake = (x, z, a, b, rot) => {
    g.fillStyle = '#4a7aa3'; g.beginPath();
    for (let i = 0; i <= 48; i++) { const t = i / 48 * TAU, r = 1 + 0.18 * Math.sin(t * 3 + x) + 0.1 * Math.sin(t * 7 + z), u = Math.cos(t) * a * r, v = Math.sin(t) * b * r;
      const X = px(x + u * Math.cos(rot) - v * Math.sin(rot)), Z = px(z + u * Math.sin(rot) + v * Math.cos(rot)); i ? g.lineTo(X, Z) : g.moveTo(X, Z); }
    g.fill(); g.strokeStyle = 'rgba(210,225,200,.5)'; g.lineWidth = 1.2; g.stroke();
  };
  lake(40, -24, 5.5, 1.3, -0.6); lake(-58, -40, 4, 1.1, 0.3); lake(-14, 50, 2.6, 0.9, 1.1); lake(72, 46, 4.5, 1.2, 0.2);
  g.strokeStyle = '#4f80a8'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath();
  for (let x = -125; x <= 125; x += 2) { const X = px(x), Z = px(30 + Math.sin(x * 0.05) * 9 + Math.sin(x * 0.13) * 3 + Math.sin(x * 0.4) * 0.6); x > -125 ? g.lineTo(X, Z) : g.moveTo(X, Z); }
  g.stroke();
  // Dörfer und Städte, verbunden mit Strassen
  const towns = [];
  for (let i = 0; i < 150; i++) towns.push([R() * N, R() * N, i < 12 ? 2.6 : 0.6 + R()]);
  g.strokeStyle = 'rgba(206,196,178,.8)'; g.lineWidth = 1.3;
  towns.forEach((t, i) => { const o = towns[(i * 7 + 3) % towns.length]; if (Math.hypot(o[0] - t[0], o[1] - t[1]) > 420) return; g.beginPath(); g.moveTo(t[0], t[1]); g.quadraticCurveTo((t[0] + o[0]) / 2 + (R() - 0.5) * 80, (t[1] + o[1]) / 2 + (R() - 0.5) * 80, o[0], o[1]); g.stroke(); });
  for (const [x, y, s] of towns) {
    const n = (18 * s * s) | 0, rr = 7 * s;
    for (let k = 0; k < n; k++) { const a = R() * TAU, d = Math.sqrt(R()) * rr; g.fillStyle = ['#b8846a', '#c9a38a', '#a99a8b', '#d1c3b2', '#9b6d58'][(R() * 5) | 0]; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.5 + R() * 2, 1.5 + R() * 2); }
  }
  // Flugplätze: helles Feld um die Piste
  for (const f of FIELDS) { g.save(); g.translate(px(f.c.x), px(f.c.z)); g.rotate(Math.atan2(f.d.z, f.d.x)); g.fillStyle = '#b9c2a8'; g.fillRect(-9, -4, 18, 8); g.restore(); }
  // sanftes Relief: Schattierung aus Rauschen (Licht aus Nordwesten), als Multiplikation
  const M = 256, sc = document.createElement('canvas'); sc.width = sc.height = M; const sg = sc.getContext('2d'), im = sg.createImageData(M, M);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const x = (i / M - 0.5) * span, z = (j / M - 0.5) * span, e = 0.6, h = q => fbm(q[0] * 0.07, q[1] * 0.07, 4);
    const dx = h([x + e, z]) - h([x - e, z]), dz = h([x, z + e]) - h([x, z - e]), sh = clamp(0.93 + (-dx - dz) * 2.4, 0.74, 1);
    const p = (j * M + i) * 4, v = Math.round(sh * 255); im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255;
  }
  sg.putImageData(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(sc, 0, 0, N, N); g.globalCompositeOperation = 'source-over';
  K.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); K.t.needsUpdate = true;
  return { t: K.t, span };
})();
// Feine Feldstruktur, gekachelt, für nahe Ansichten (multipliziert im Shader)
const detailTex = (() => {
  const N = 512, K = canvasTex(N, N), g = K.g, R = rnd(31);
  g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 900; i++) { const v = 170 + (R() * 85) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.save(); g.translate(R() * N, R() * N); g.rotate(R() < 0.5 ? 0 : Math.PI / 2); g.fillRect(0, 0, 8 + R() * 40, 5 + R() * 18); g.restore(); }
  for (let i = 0; i < 4000; i++) { const v = 120 + (R() * 60) | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(R() * N, R() * N, 1 + R() * 2, 1 + R() * 2); }
  K.t.wrapS = K.t.wrapT = T.RepeatWrapping; K.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); K.t.needsUpdate = true; return K.t;
})();
const groundMat = new T.MeshStandardMaterial({ map: groundTex.t, roughness: 1, metalness: 0, envMapIntensity: 0.15 });
groundMat.onBeforeCompile = sh => {
  sh.uniforms.tDet = { value: detailTex };
  sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D tDet;')
    .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= mix(vec3(1.0), texture2D(tDet, vUv * 48.0).rgb * 1.28, 0.55);');
};
themeHooks.push(d => { groundMat.color.set(d ? '#4a5563' : '#eef1ea'); });
const ground = mesh(new T.CircleGeometry(SPAN / 2, 96), groundMat, ENV, [0, 0, 0], [-Math.PI / 2, 0, 0]);
// Umland mit Bergen am Horizont: Gitter mit Höhen und Farben je Punkt (Wiese, Wald, Fels, Schnee)
const terrainMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.2 });
themeHooks.push(d => terrainMat.color.set(d ? '#56606d' : '#ffffff'));
(function terrain() {
  const L = 760, n = 300, geo = new T.PlaneGeometry(L, L, n, n); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color(), cG = new T.Color('#7f9a5c'), cF = new T.Color('#4c673e'), cR = new T.Color('#8a857c'), cS = new T.Color('#f3f5f8');
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), h = hT(x, z); P.setY(i, h > 0.002 ? h : -0.3);            // unter der bemalten Scheibe tief genug, damit nichts flackert
    const f = fbm(x * 0.08, z * 0.08, 3), sl = Math.abs(hT(x + 1.2, z) - h) + Math.abs(hT(x, z + 1.2) - h);
    c.copy(cG).lerp(cF, sstep(0.45, 0.6, f) * 0.85);
    c.lerp(cR, sstep(1.4, 2.0, h + sl * 0.8) * 0.9);
    c.lerp(cS, sstep(2.35, 2.75, h - sl * 0.9 + f * 0.3));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  mesh(geo, terrainMat, ENV);
})();
// Pisten als Körper (scharf, auch nah), Rollweg, Vorfeld, Hangar
for (const f of FIELDS) {
  const g = group(ENV, [f.c.x, 0, f.c.z]); g.rotation.y = -Math.atan2(f.d.z, f.d.x);
  const asph = mStd('#4b5058', { roughness: 0.9 }), conc = mStd('#a9adb2', { roughness: 0.9, envMapIntensity: 0.2 });
  mesh(new T.BoxGeometry(f.len, 0.004, f.w), asph, g, [0, 0.002, 0]);
  mesh(new T.BoxGeometry(f.len * 0.6, 0.003, 0.01), asph, g, [0, 0.0015, 0.07]);
  mesh(new T.BoxGeometry(0.01, 0.003, 0.07), asph, g, [0, 0.0015, 0.035]);
  mesh(new T.BoxGeometry(0.12, 0.003, 0.05), conc, g, [0.05, 0.0016, 0.1]);
  mesh(new T.BoxGeometry(0.03, 0.01, 0.022), mStd('#d9dde2', { roughness: 0.6, envMapIntensity: 0.4 }), g, [0.03, 0.005, 0.135]);
  const mk = new T.MeshBasicMaterial({ color: '#f2f2f2' });
  for (let u = -f.len / 2 + 0.06; u <= f.len / 2 - 0.06; u += 0.04) mesh(new T.BoxGeometry(0.018, 0.0005, 0.0007), mk, g, [u, 0.0045, 0]);
}

/* ---------- Cirrus: dünne Schleier hoch oben (eine Textur, keine Wolkenbälle) ---------- */
const CIRRUS = (() => {
  const N = 1024, K = canvasTex(N, N), g = K.g, R = rnd(53);
  g.clearRect(0, 0, N, N);
  for (let i = 0; i < 70; i++) {
    const x = R() * N, y = R() * N, L = 120 + R() * 380, a = -0.35 + (R() - 0.5) * 0.3, k = 14 + (R() * 30) | 0;
    for (let j = 0; j < k; j++) {
      const u = (R() - 0.5) * L, off = (R() - 0.5) * 22 + Math.sin(u * 0.02) * 10, X = x + Math.cos(a) * u - Math.sin(a) * off, Y = y + Math.sin(a) * u + Math.cos(a) * off;
      const gr = g.createRadialGradient(X, Y, 0, X, Y, 18 + R() * 30); gr.addColorStop(0, 'rgba(255,255,255,' + (0.05 + R() * 0.07) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.save(); g.translate(X, Y); g.rotate(a); g.scale(3.2, 0.5); g.translate(-X, -Y); g.fillStyle = gr; g.fillRect(X - 50, Y - 50, 100, 100); g.restore();
    }
  }
  K.t.wrapS = K.t.wrapT = T.RepeatWrapping; K.t.repeat.set(2, 2); K.t.needsUpdate = true;
  const m = new T.Mesh(new T.PlaneGeometry(700, 700), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.9 }));
  m.rotation.x = -Math.PI / 2; m.position.y = 9.5; m.renderOrder = 8; scene.add(m);
  m.userData.op = 0.9; themeHooks.push(d => { m.userData.op = d ? 0.25 : 0.9; });
  return m;
})();

// Cirrus nur von unten zeigen: von oben (Karte) wäre er ein Schleier über allem
function fadeCirrus() { const y = camera.position.y; CIRRUS.material.opacity = CIRRUS.userData.op * clamp((8.5 - y) / 2.5, 0, 1); CIRRUS.visible = CIRRUS.material.opacity > 0.01; }
