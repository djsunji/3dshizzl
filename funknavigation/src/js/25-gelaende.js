// Gelände und Anlagen: Landschaft als gemalte Textur (Felder, Wälder, Seen, Dörfer), Kompassrose der VOR (missweisend Nord),
// gewählter Kurs mit Pfeilen, TO- und FROM-Seite, Kegel über der VOR, DVOR/DME und NDB mit T-Antenne, kleiner Flugplatz am NDB.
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
const RUNWAY = (() => { const d = dirM(270), c = { x: STN.ndb.x + d.x * 8.6, z: STN.ndb.z + d.z * 8.6 }; return { c, d, len: 2.4, w: 0.045 }; })();
const SPAN = 240;                                               // km: bemalte Fläche (Kreis mit Radius SPAN/2)
const groundTex = (() => {
  const N = 2048, K = canvasTex(N, N), g = K.g, R = rnd(7), span = SPAN, px = km => (km + span / 2) / span * N;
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
  for (let i = 0; i < 520; i++) {
    let x = R() * N, y = R() * N; const n = 40 + (R() * 120) | 0, a = R() * TAU;
    for (let k = 0; k < n; k++) {
      x += Math.cos(a + (R() - 0.5) * 2.6) * 2; y += Math.sin(a + (R() - 0.5) * 2.6) * 2;
      g.fillStyle = 'rgba(' + (40 + R() * 16 | 0) + ',' + (66 + R() * 18 | 0) + ',38,' + (0.45 + R() * 0.3) + ')'; g.fillRect(x + (R() - 0.5) * 9, y + (R() - 0.5) * 9, 2 + R() * 4, 2 + R() * 4);
    }
  }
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
  // Flugplatz am NDB (Piste 27)
  g.save(); g.translate(px(RUNWAY.c.x), px(RUNWAY.c.z)); g.rotate(Math.atan2(RUNWAY.d.z, RUNWAY.d.x)); g.fillStyle = '#b9c2a8'; g.fillRect(-21, -6, 42, 12); g.restore();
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
// Piste als Körper (scharf, auch nah)
const rwy = mesh(new T.BoxGeometry(RUNWAY.len, 0.004, RUNWAY.w), mStd('#4b5058', { roughness: 0.9 }), ENV, [RUNWAY.c.x, 0.002, RUNWAY.c.z]);
rwy.rotation.y = -Math.atan2(RUNWAY.d.z, RUNWAY.d.x);
(function airfield() {
  const g = group(ENV, [RUNWAY.c.x, 0, RUNWAY.c.z]); g.rotation.y = rwy.rotation.y;
  const asph = mStd('#5c6169', { roughness: 0.95, envMapIntensity: 0.2 }), conc = mStd('#a9adb2', { roughness: 0.9, envMapIntensity: 0.2 });
  mesh(new T.BoxGeometry(RUNWAY.len * 0.9, 0.003, 0.018), asph, g, [0, 0.0015, 0.17]);
  for (const u of [-0.9, 0, 0.9]) mesh(new T.BoxGeometry(0.018, 0.003, 0.17), asph, g, [u, 0.0015, 0.085]);
  mesh(new T.BoxGeometry(0.34, 0.003, 0.12), conc, g, [0.1, 0.0016, 0.26]);
  for (const u of [-0.02, 0.06, 0.14]) mesh(new T.BoxGeometry(0.05, 0.012, 0.035), mStd('#d9dde2', { roughness: 0.6, envMapIntensity: 0.4 }), g, [u, 0.006, 0.34]);
  mesh(new T.BoxGeometry(0.012, 0.02, 0.012), mStd('#e9edf2'), g, [0.22, 0.01, 0.31]);
  // Pistenmarkierung: Mittellinie und Schwellen als helle Striche
  const mk = new T.MeshBasicMaterial({ color: '#f2f2f2' });
  for (let u = -1.1; u <= 1.1; u += 0.06) mesh(new T.BoxGeometry(0.03, 0.0005, 0.0009), mk, g, [u, 0.0045, 0]);
  for (const e of [-1, 1]) for (let k = -3; k <= 3; k++) if (k) mesh(new T.BoxGeometry(0.03, 0.0005, 0.0018), mk, g, [e * 1.17, 0.0045, k * 0.0055]);
})();

/* ---------- Kompassrose der VOR ---------- */
const ROSE_R = 42 * NMK;                                       // 42 NM
const rose = (() => {
  const N = 2048, K = canvasTex(N, N), g = K.g, c = N / 2, k = c / ROSE_R;
  g.clearRect(0, 0, N, N);
  g.translate(c, c);
  for (let a = 0; a < 360; a += 10) {
    const t = trueOf(a) * DEG, s = Math.sin(t), co = -Math.cos(t), big = a % 30 === 0;
    g.strokeStyle = big ? 'rgba(255,255,255,.62)' : 'rgba(255,255,255,.3)'; g.lineWidth = big ? 2.6 : 1.4;
    g.beginPath(); g.moveTo(s * 1.2 * NMK * k, co * 1.2 * NMK * k); g.lineTo(s * (big ? 40 : 38) * NMK * k, co * (big ? 40 : 38) * NMK * k); g.stroke();
  }
  for (const r of [10, 20, 30, 40]) { g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 2; g.setLineDash([14, 12]); g.beginPath(); g.arc(0, 0, r * NMK * k, 0, TAU); g.stroke(); }
  g.setLineDash([]);
  g.font = '700 40px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(16,32,58,.78)';
  for (let a = 0; a < 360; a += 30) {
    const t = trueOf(a) * DEG; g.save(); g.rotate(t); g.translate(0, -34.5 * NMK * k);
    g.lineWidth = 8; g.strokeStyle = 'rgba(20,38,30,.45)'; g.lineJoin = 'round'; g.strokeText(r3(a), 0, 2); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillText(r3(a), 0, 2); g.restore();
  }
  // missweisend Nord: Pfeil
  g.save(); g.rotate(trueOf(0) * DEG); g.fillStyle = 'rgba(214,36,110,.85)'; g.beginPath(); g.moveTo(0, -41.5 * NMK * k); g.lineTo(-14, -39.2 * NMK * k); g.lineTo(14, -39.2 * NMK * k); g.fill(); g.restore();
  K.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); K.t.needsUpdate = true;
  const m = new T.Mesh(new T.PlaneGeometry(ROSE_R * 2, ROSE_R * 2), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.x = -Math.PI / 2; m.position.set(STN.vor.x, 0.01, STN.vor.z); m.renderOrder = 1; ENV.add(m);
  themeHooks.push(d => { m.material.opacity = d ? 0.75 : 1; m.material.color.set(d ? '#c8d8f0' : '#ffffff'); });
  return m;
})();

/* ---------- TO- und FROM-Seite, Vollausschlag ±10° ---------- */
const TF = group(ENV, [STN.vor.x, 0.02, STN.vor.z]);
const tfMat = c => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
// Halbkreise in der Ebene: Kurs zeigt im Gruppenraum nach +x (FROM-Seite = x > 0)
const halfGeo = (a0) => { const g = new T.CircleGeometry(ROSE_R, 64, a0, Math.PI); g.rotateX(-Math.PI / 2); return g; };
const tfFrom = new T.Mesh(halfGeo(-Math.PI / 2), tfMat('#2563eb')), tfTo = new T.Mesh(halfGeo(Math.PI / 2), tfMat('#f2a516'));
const wedge = (a0) => { const g = new T.CircleGeometry(ROSE_R, 24, a0 - 10 * DEG, 20 * DEG); g.rotateX(-Math.PI / 2); return g; };
const tfW1 = new T.Mesh(wedge(0), tfMat('#16a34a')), tfW2 = new T.Mesh(wedge(Math.PI), tfMat('#16a34a'));
tfW1.material.opacity = tfW2.material.opacity = 0.22; tfW1.renderOrder = tfW2.renderOrder = 3; tfFrom.renderOrder = tfTo.renderOrder = 2;
TF.add(tfFrom, tfTo, tfW1, tfW2);
function placeTF() { TF.rotation.y = -(trueOf(S.obs) - 90) * DEG; TF.visible = S.tf; }

/* ---------- Gewählter Kurs: Linie und Richtungspfeile ---------- */
const CRS = group(ENV);
const crsLine = tubes(3.2); CRS.add(crsLine);
const chevMat = new T.MeshBasicMaterial({ color: new T.Color('#d6246e'), transparent: true, opacity: 0.9, depthWrite: false });
const chevGeo = (() => { const s = new T.Shape(); s.moveTo(0.9, 0); s.lineTo(-0.6, 0.8); s.lineTo(-0.2, 0); s.lineTo(-0.6, -0.8); s.lineTo(0.9, 0); const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; })();
const chevs = [...Array(8)].map(() => { const m = new T.Mesh(chevGeo, chevMat); m.renderOrder = 4; CRS.add(m); return m; });
let crsKey = '';
function placeCourse() {
  const key = S.obs + '|' + S.mode; if (key === crsKey) return; crsKey = key;
  const s = S.mode === 'track' ? STN.ndb : STN.vor, d = dirM(S.obs), L = 75;
  const a = V(s.x - d.x * L, 0.05, s.z - d.z * L), b = V(s.x + d.x * L, 0.05, s.z + d.z * L);
  tubeGeo([{ p: seg(a, b, 60), c: '#d6246e', a: 0.95 }], crsLine.geometry);
  chevs.forEach((m, i) => { const u = -L + 10 + i * (2 * L - 20) / (chevs.length - 1); m.position.set(s.x + d.x * u, 0.06, s.z + d.z * u); m.rotation.y = -Math.atan2(d.z, d.x); });
}

/* ---------- Kegel über der VOR (cone of confusion) ---------- */
const coneH = 12;                                              // km
const coneR = coneH / Math.tan(CONE * DEG);
const coneMesh = new T.Mesh(new T.ConeGeometry(coneR, coneH, 48, 1, true), new T.MeshBasicMaterial({ color: new T.Color('#e0364b'), transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }));
coneMesh.rotation.x = Math.PI; coneMesh.position.set(STN.vor.x, coneH / 2, STN.vor.z); ENV.add(coneMesh);
const coneEdge = tubes(1.6); ENV.add(coneEdge);
tubeGeo([{ p: [...Array(65)].map((_, i) => V(STN.vor.x + Math.cos(i / 64 * TAU) * coneR, coneH, STN.vor.z + Math.sin(i / 64 * TAU) * coneR)), c: '#e0364b', a: 0.7 }], coneEdge.geometry);

/* ---------- Anlagen (in Metern gebaut, für die Bildschirmgrösse vergrössert) ---------- */
const STA = [];
function station(s, build) { const g = group(ENV, [s.x, 0, s.z]), inner = group(g); inner.scale.setScalar(0.001); build(inner); STA.push(g); return g; }
const white = mStd('#e9edf2', { roughness: 0.6, envMapIntensity: 0.4 }), grey = mStd('#7d8794', { roughness: 0.6, metalness: 0.3, envMapIntensity: 0.4 }), red = mStd('#d6362c', { roughness: 0.5, envMapIntensity: 0.4 });
const vorG = station(STN.vor, g => {
  // DVOR: Gebäude, Gegengewicht (Ø 30 m) auf Stützen, 48 Seitenbandantennen im Kreis, Trägerantenne in der Mitte, DME daneben
  mesh(new T.CylinderGeometry(19, 19, 0.3, 48), mStd('#cfc6b2', { roughness: 1, envMapIntensity: 0.3 }), g, [0, 0.15, 0]);
  mesh(new T.CylinderGeometry(6, 6, 4, 24), white, g, [0, 2, 0]);
  mesh(new T.CylinderGeometry(15, 15, 0.6, 48), grey, g, [0, 5, 0]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(new T.CylinderGeometry(0.25, 0.25, 5, 6), grey, g, [Math.cos(a) * 12, 2.5, Math.sin(a) * 12]); }
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; mesh(new T.CylinderGeometry(0.12, 0.12, 2.2, 6), white, g, [Math.cos(a) * 13.5, 6.4, Math.sin(a) * 13.5]); mesh(new T.BoxGeometry(0.9, 0.25, 0.25), white, g, [Math.cos(a) * 13.5, 7.4, Math.sin(a) * 13.5], [0, -a, 0]); }
  mesh(new T.CylinderGeometry(0.6, 0.6, 3, 12), white, g, [0, 6.8, 0]); mesh(new T.CylinderGeometry(1.4, 1.4, 0.4, 16), white, g, [0, 8.4, 0]);
  mesh(new T.CylinderGeometry(0.3, 0.3, 9, 8), grey, g, [3.5, 9.5, 0]); mesh(new T.CylinderGeometry(0.5, 0.5, 2.2, 10), white, g, [3.5, 14.5, 0]);
  mesh(new T.SphereGeometry(0.35, 10, 8), red, g, [3.5, 15.8, 0]);
});
const ndbG = station(STN.ndb, g => {
  // NDB: zwei Masten 60 m auseinander, T-Antenne mit Zuleitung, Hütte
  const m = (u) => { mesh(new T.CylinderGeometry(0.35, 0.5, 30, 8), red, g, [u, 15, 0]); mesh(new T.SphereGeometry(0.5, 8, 6), white, g, [u, 30.2, 0]); };
  m(-30); m(30);
  mesh(new T.CylinderGeometry(0.12, 0.12, 60, 6), grey, g, [0, 29.5, 0], [0, 0, Math.PI / 2]);
  mesh(new T.CylinderGeometry(0.12, 0.12, 26, 6), grey, g, [0, 16.5, 0]);
  mesh(new T.BoxGeometry(74, 0.3, 16), mStd('#cfc6b2', { roughness: 1, envMapIntensity: 0.3 }), g, [0, 0.15, 3]);
  mesh(new T.BoxGeometry(6, 3.2, 4), white, g, [0, 1.6, 6]); mesh(new T.BoxGeometry(6.6, 0.4, 4.6), grey, g, [0, 3.4, 6]);
});
// Leuchtpunkte, damit die Anlagen aus der Ferne sichtbar sind
function beacon(c) { const s = new T.Sprite(new T.SpriteMaterial({ map: dotTex, color: new T.Color(c), depthWrite: false, transparent: true, sizeAttenuation: false })); s.scale.setScalar(0.028); s.renderOrder = 6; return s; }
const dotTex = (() => { const K = canvasTex(64, 64), g = K.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.9)'); gr.addColorStop(0.6, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); K.t.needsUpdate = true; return K.t; })();
const vorDot = beacon('#16a34a'); vorDot.position.set(STN.vor.x, 0.05, STN.vor.z); ENV.add(vorDot);
const ndbDot = beacon('#e8900c'); ndbDot.position.set(STN.ndb.x, 0.05, STN.ndb.z); ENV.add(ndbDot);
function scaleStations() {
  for (const g of STA) { const d = camera.position.distanceTo(g.position); g.scale.setScalar(clamp(d * PX.k * 26 / 0.03, 1, 120)); }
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

/* ---------- Funkwellen: Ringe, die von den Anlagen weglaufen ---------- */
const WAVES = [];
function waves(s, c, maxR, per, n, op) {
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(new T.RingGeometry(0.985, 1, 128), new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, depthWrite: false, opacity: 0 }));
    m.rotation.x = -Math.PI / 2; m.position.set(s.x, 0.05, s.z); m.renderOrder = 2; ENV.add(m);
    WAVES.push({ m, maxR, per, ph: i / n, op });
  }
}
waves(STN.vor, '#3ddc84', 30, 3.2, 3, 0.5); waves(STN.ndb, '#ffc233', 16, 2.6, 2, 0.45);
// Cirrus nur von unten zeigen: von oben (Karte) wäre er ein Schleier über allem
function fadeCirrus() { const y = camera.position.y; CIRRUS.material.opacity = CIRRUS.userData.op * clamp((8.5 - y) / 2.5, 0, 1); CIRRUS.visible = CIRRUS.material.opacity > 0.01; }
function animWaves(now) {
  for (const w of WAVES) { const u = ((now / 1000) / w.per + w.ph) % 1, r = 0.3 + u * w.maxR; w.m.scale.setScalar(r); w.m.material.opacity = w.op * (1 - u) * Math.min(1, u * 8); }
}
