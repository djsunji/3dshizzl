// Gelände und Anlagen: Landschaft als gemalte Textur (Felder, Wälder, Seen, Dörfer), Kompassrose der VOR (missweisend Nord),
// gewählter Kurs mit Pfeilen, TO- und FROM-Seite, Kegel über der VOR, DVOR/DME und NDB mit T-Antenne, kleiner Flugplatz am NDB.
const GROUND_R = 200;                                         // km
const ENV = group(scene);
scene.fog = new T.Fog(new T.Color('#c6d6e6'), 120, 420);
themeHooks.push(d => { scene.fog.color.set(TH.fog); scene.fog.near = d ? 90 : 120; });

/* ---------- Landschaft ---------- */
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const RUNWAY = (() => { const d = dirM(270), c = { x: STN.ndb.x + d.x * 8.6, z: STN.ndb.z + d.z * 8.6 }; return { c, d, len: 2.4, w: 0.045 }; })();
const groundTex = (() => {
  const N = 2048, K = canvasTex(N, N), g = K.g, R = rnd(7), span = 260, px = km => (km + span / 2) / span * N;
  g.fillStyle = '#87a163'; g.fillRect(0, 0, N, N);
  // Felder: kleine gedrehte Rechtecke in vielen Grüntönen und Ocker
  const cols = ['#8fa86a', '#7d9a5c', '#a3b374', '#b5af78', '#768f55', '#93a86b', '#bdb383', '#879d60', '#9fae6c', '#a08f68'];
  for (let i = 0; i < 26000; i++) {
    const x = R() * N, y = R() * N, w = 4 + R() * 12, h = 3 + R() * 9;
    g.save(); g.translate(x, y); g.rotate((R() - 0.5) * 0.6 + (R() < 0.5 ? 0 : Math.PI / 2)); g.fillStyle = cols[(R() * cols.length) | 0]; g.globalAlpha = 0.75; g.fillRect(-w / 2, -h / 2, w, h); g.restore();
  }
  g.globalAlpha = 1;
  // Wälder: weiche dunkle Flecken
  // Wälder: unregelmässige Flächen aus vielen kleinen Flecken, ohne runde Kleckse
  for (let i = 0; i < 420; i++) {
    let x = R() * N, y = R() * N; const n = 30 + (R() * 90) | 0, a = R() * TAU;
    for (let k = 0; k < n; k++) {
      x += Math.cos(a + (R() - 0.5) * 2.4) * 2.2; y += Math.sin(a + (R() - 0.5) * 2.4) * 2.2;
      g.fillStyle = 'rgba(52,78,44,' + (0.35 + R() * 0.25) + ')'; g.fillRect(x + (R() - 0.5) * 8, y + (R() - 0.5) * 8, 2 + R() * 4, 2 + R() * 4);
    }
  }
  // Seen und ein Fluss
  // Seen mit unregelmässigem Ufer
  const lake = (x, z, a, b, rot) => {
    g.fillStyle = '#4f7ea6'; g.beginPath();
    for (let i = 0; i <= 48; i++) { const t = i / 48 * TAU, r = 1 + 0.18 * Math.sin(t * 3 + x) + 0.1 * Math.sin(t * 7 + z), u = Math.cos(t) * a * r, v = Math.sin(t) * b * r;
      const X = px(x + u * Math.cos(rot) - v * Math.sin(rot)), Z = px(z + u * Math.sin(rot) + v * Math.cos(rot)); i ? g.lineTo(X, Z) : g.moveTo(X, Z); }
    g.fill();
  };
  lake(40, -24, 5.5, 1.3, -0.6); lake(-58, -40, 4, 1.1, 0.3); lake(-14, 50, 2.6, 0.9, 1.1); lake(72, 46, 4.5, 1.2, 0.2);
  g.strokeStyle = '#5684aa'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, px(30));
  for (let x = -130; x <= 130; x += 4) g.lineTo(px(x), px(30 + Math.sin(x * 0.05) * 9 + Math.sin(x * 0.13) * 3));
  g.stroke();
  // Dörfer
  for (let i = 0; i < 160; i++) {
    const x = R() * N, y = R() * N, n = 6 + (R() * 22) | 0;
    for (let k = 0; k < n; k++) { g.fillStyle = R() < 0.5 ? '#c9b8a6' : '#b7a596'; g.fillRect(x + (R() - 0.5) * 14, y + (R() - 0.5) * 14, 2 + R() * 2, 2 + R() * 2); }
  }
  // Flugplatz am NDB (Piste 27)
  g.save(); g.translate(px(RUNWAY.c.x), px(RUNWAY.c.z)); g.rotate(Math.atan2(RUNWAY.d.z, RUNWAY.d.x)); g.fillStyle = '#b9c2a8'; g.fillRect(-20, -6, 40, 12); g.restore();
  K.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); K.t.needsUpdate = true;
  return { t: K.t, span };
})();
const groundMat = new T.MeshStandardMaterial({ map: groundTex.t, roughness: 1, metalness: 0, envMapIntensity: 0.15 });
themeHooks.push(d => { groundMat.color.set(d ? '#4a5563' : '#e6ebe2'); });
const ground = mesh(new T.PlaneGeometry(groundTex.span, groundTex.span), groundMat, ENV, [0, 0, 0], [-Math.PI / 2, 0, 0]);
// Rand ausserhalb der Textur: einfarbig im Dunst
const outerMat = new T.MeshStandardMaterial({ color: new T.Color('#87a163'), roughness: 1, envMapIntensity: 0.15 });
themeHooks.push(d => outerMat.color.set(d ? '#2f3b30' : '#7d955c'));
mesh(new T.RingGeometry(groundTex.span * 0.7, GROUND_R * 3, 64, 1), outerMat, ENV, [0, -0.01, 0], [-Math.PI / 2, 0, 0]);
// Piste als Körper (scharf, auch nah)
const rwy = mesh(new T.BoxGeometry(RUNWAY.len, 0.004, RUNWAY.w), mStd('#4b5058', { roughness: 0.9 }), ENV, [RUNWAY.c.x, 0.002, RUNWAY.c.z]);
rwy.rotation.y = -Math.atan2(RUNWAY.d.z, RUNWAY.d.x);

/* ---------- Kompassrose der VOR ---------- */
const ROSE_R = 42 * NMK;                                       // 42 NM
const rose = (() => {
  const N = 2048, K = canvasTex(N, N), g = K.g, c = N / 2, k = c / ROSE_R;
  g.clearRect(0, 0, N, N);
  g.translate(c, c);
  for (let a = 0; a < 360; a += 10) {
    const t = trueOf(a) * DEG, s = Math.sin(t), co = -Math.cos(t), big = a % 30 === 0;
    g.strokeStyle = big ? 'rgba(20,40,70,.55)' : 'rgba(20,40,70,.22)'; g.lineWidth = big ? 3 : 1.6;
    g.beginPath(); g.moveTo(s * 1.2 * NMK * k, co * 1.2 * NMK * k); g.lineTo(s * (big ? 40 : 38) * NMK * k, co * (big ? 40 : 38) * NMK * k); g.stroke();
  }
  for (const r of [10, 20, 30, 40]) { g.strokeStyle = 'rgba(20,40,70,.28)'; g.lineWidth = 2; g.setLineDash([14, 12]); g.beginPath(); g.arc(0, 0, r * NMK * k, 0, TAU); g.stroke(); }
  g.setLineDash([]);
  g.font = '700 40px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(16,32,58,.78)';
  for (let a = 0; a < 360; a += 30) {
    const t = trueOf(a) * DEG; g.save(); g.rotate(t); g.translate(0, -34.5 * NMK * k);
    g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineJoin = 'round'; g.strokeText(r3(a), 0, 2); g.fillStyle = 'rgba(16,32,58,.82)'; g.fillText(r3(a), 0, 2); g.restore();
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
