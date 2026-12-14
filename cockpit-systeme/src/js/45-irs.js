// Trägheitsreferenz: Laserkreisel im Grossformat (Dreieck aus Glaskeramik, Spiegel, zwei gegenläufige Laserstrahlen,
// Detektor mit Interferenzstreifen, Dither-Feder) und eine IRU mit drei Kreiseln und drei Beschleunigungsmessern.
// Dazu für das Ausrichten am Boden: Pfeile der Erddrehung beim Flugzeug.
const GYRO = new T.Group(); scene.add(GYRO); GYRO.visible = false;
const RLG = {};
{
  // grosser Kreisel: gleichseitiges Dreieck, Seite 1 m (im Bild; echt etwa 10 cm)
  const s = 1.0, r = s / Math.sqrt(3), corners = [0, 1, 2].map(i => { const a = Math.PI / 2 + i * TAU / 3; return V(Math.cos(a) * r, Math.sin(a) * r, 0); });
  RLG.g = new T.Group(); GYRO.add(RLG.g); RLG.corners = corners;
  // Block: Dreieck mit abgeschnittenen Ecken, durchsichtig wie Zerodur
  const sh = new T.Shape(), cut = 0.16, rr2 = r * 1.28;
  for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * TAU / 3; const p1 = V(Math.cos(a - 0.32) * rr2, Math.sin(a - 0.32) * rr2, 0), p2 = V(Math.cos(a + 0.32) * rr2, Math.sin(a + 0.32) * rr2, 0); if (!i) sh.moveTo(p1.x, p1.y); else sh.lineTo(p1.x, p1.y); sh.lineTo(p2.x, p2.y); }
  sh.closePath(); void cut;
  const hole = new T.Path(); hole.absarc(0, 0, 0.13, 0, TAU, true); sh.holes.push(hole);
  const bg = new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }); bg.translate(0, 0, -0.08);
  RLG.block = mesh(bg, new T.MeshPhysicalMaterial({ color: lin('#e8a65a'), roughness: 0.15, transmission: 0, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide, clearcoat: 1 }), RLG.g);
  edges(RLG.block, 25);
  // Bohrungen (Laserkanäle)
  const tubeM = new T.MeshBasicMaterial({ color: lin('#ffb3a3'), transparent: true, opacity: 0.25, depthWrite: false });
  for (let i = 0; i < 3; i++) { const a = corners[i], b = corners[(i + 1) % 3], d = b.clone().sub(a), m = mesh(new T.CylinderGeometry(0.025, 0.025, d.length(), 10, 1, true), tubeM, RLG.g); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
  // Spiegel an den Ecken, Detektor an der oberen Ecke
  const mirM = mStd('#dfe6ee', { metalness: 1, roughness: 0.08 });
  corners.forEach((c, i) => { const m = mesh(new T.CylinderGeometry(0.07, 0.07, 0.025, 24), i === 0 ? mStd('#3a4a66', { metalness: 0.6, roughness: 0.3 }) : mirM, RLG.g); m.position.copy(c).multiplyScalar(1.06); m.quaternion.setFromUnitVectors(V(0, 1, 0), c.clone().normalize()); });
  // Detektor mit Streifenmuster (Interferenz der beiden Strahlen)
  const dc = canvasTex(256, 64); RLG.fr = dc; const det = mesh(new T.PlaneGeometry(0.34, 0.085), new T.MeshBasicMaterial({ map: dc.t, toneMapped: false }), RLG.g); det.position.copy(corners[0]).multiplyScalar(1.06).add(V(0, 0.12, 0.0)); RLG.det = det;
  // Elektroden: Kathode unten, zwei Anoden
  const elM = mStd('#c99a3c', { metalness: 1, roughness: 0.3 });
  mesh(new T.CylinderGeometry(0.06, 0.06, 0.08, 18), elM, RLG.g, [0, -r * 0.5 - 0.06, 0.1], [Math.PI / 2, 0, 0]);
  for (const s2 of [-1, 1]) mesh(new T.CylinderGeometry(0.025, 0.025, 0.08, 12), elM, RLG.g, [s2 * r * 0.43, r * 0.25 + 0.02, 0.1], [Math.PI / 2, 0, 0]);
  // Dither: Speichenrad in der Mitte
  RLG.dith = new T.Group(); RLG.g.add(RLG.dith);
  for (let i = 0; i < 6; i++) { const m = mesh(new T.BoxGeometry(0.11, 0.012, 0.05), mStd('#9aa3ad', { metalness: 0.9, roughness: 0.3 }), RLG.dith); m.rotation.z = i * Math.PI / 3; m.position.set(Math.cos(i * Math.PI / 3) * 0.06, Math.sin(i * Math.PI / 3) * 0.06, 0); }
  mesh(new T.CylinderGeometry(0.03, 0.03, 0.17, 16), mStd('#6f7884', { metalness: 0.9, roughness: 0.3 }), RLG.dith, [0, 0, 0], [Math.PI / 2, 0, 0]);
  // Laserlicht: zwei Ströme von Punkten, rot im Uhrzeigersinn, orange dagegen
  const n = 90; RLG.n = n;
  RLG.im = new T.InstancedMesh(new T.SphereGeometry(0.018, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n * 2);
  RLG.im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 6), 3); RLG.im.frustumCulled = false; RLG.g.add(RLG.im);
  // Achse der Drehung
  RLG.axis = arrow('#1d6fe0', 0.012); RLG.g.add(RLG.axis); RLG.axis.set(V(0, 0, 0.1), V(0, 0, 1), 0.5);
  // Sockel
  mesh(new T.CylinderGeometry(0.9, 0.95, 0.06, 48), mStd('#3a414c', { roughness: 0.6, metalness: 0.4 }), GYRO, [0, 0, -0.3], [Math.PI / 2, 0, 0]);
}
// kleine IRU daneben: Kasten mit drei Kreiseln (x, y, z) und drei Beschleunigungsmessern
const IRU = new T.Group(); GYRO.add(IRU); IRU.position.set(2.1, -0.15, 0);
{
  const box = mesh(new T.BoxGeometry(0.9, 0.7, 0.9), new T.MeshStandardMaterial({ color: lin('#6d3fb0'), transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }), IRU); edges(box, 20);
  const tri = c => { const s2 = new T.Shape(), r = 0.16; for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * TAU / 3; i ? s2.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s2.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s2, { depth: 0.04, bevelEnabled: false }); g.translate(0, 0, -0.02); return mesh(g, mStd(c, { roughness: 0.25, transparent: true, opacity: 0.8 })); };
  const a = tri('#e8a65a'); a.position.set(0, 0, 0.38); IRU.add(a);              // misst Drehung um die Längsachse (z hier)
  const b = tri('#e8a65a'); b.position.set(0.38, 0, 0); b.rotation.y = Math.PI / 2; IRU.add(b);
  const c = tri('#e8a65a'); c.position.set(0, 0.28, 0); c.rotation.x = -Math.PI / 2; IRU.add(c);
  for (const [x, y, z] of [[-0.25, -0.2, 0.25], [0.25, -0.2, -0.25], [-0.25, 0.15, -0.25]]) { mesh(new T.BoxGeometry(0.09, 0.09, 0.09), mStd('#1d6fe0', { roughness: 0.4 }), IRU, [x, y, z]); }
}
// Streifenbild am Detektor: Verschiebung ph (Streifen), gesperrt (lock-in) = stehendes Bild
function drawFringes(ph, locked) {
  const g = RLG.fr.g, W = 256, H = 64; g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x++) { const v = 0.5 + 0.5 * Math.cos((x / W * 6 - ph) * TAU); g.fillStyle = `rgba(255,${Math.round(60 + 80 * v)},${Math.round(50 * v)},${v.toFixed(3)})`; g.fillRect(x, 0, 1, H); }
  if (locked) { g.fillStyle = 'rgba(255,194,51,.9)'; g.font = '700 22px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('LOCK-IN', W / 2, 40); }
  RLG.fr.t.needsUpdate = true;
}
const _gm = new T.Matrix4(), _gs = new T.Vector3(1, 1, 1), _gq = new T.Quaternion(), _gv = new T.Vector3();
// Strahlen zeichnen: Punkte laufen auf dem Dreieck; Drehung macht den einen Umlauf länger, den anderen kürzer (hier sichtbar übertrieben)
function placeBeams(simT, rate, show) {
  const c = RLG.corners, n = RLG.n, im = RLG.im, col1 = lin('#ff3b30'), col2 = lin('#ffa31a');
  const pt = (u, out) => { u = ((u % 1) + 1) % 1; const k = Math.floor(u * 3), f = u * 3 - k; return out.copy(c[k]).lerp(c[(k + 1) % 3], f); };
  for (let i = 0; i < n; i++) {
    const u1 = i / n + simT * 0.35, u2 = -i / n - simT * 0.35;
    pt(u1, _gv).z += 0.012; _gs.setScalar(show ? 1 : 0); _gm.compose(_gv, _gq, _gs); im.setMatrixAt(i, _gm); im.setColorAt(i, col1);
    pt(u2, _gv).z -= 0.012; _gm.compose(_gv, _gq, _gs); im.setMatrixAt(n + i, _gm); im.setColorAt(n + i, col2);
  }
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; void rate;
}

/* ---------- Erddrehung beim Flugzeug (Ausrichten) ---------- */
const EARTHV = new T.Group(); ACP.add(EARTHV); EARTHV.visible = false;
const EV = { axis: arrow('#1d6fe0', 0.12), hor: arrow('#16a34a', 0.1), ver: arrow('#d6246e', 0.1), north: arrow('#ffffff', 0.05) };
for (const k in EV) EARTHV.add(EV[k]);
// lat: Breite; hdg: Kurs des Flugzeugs am Stand. Das Flugzeug steht still: Nord liegt bei (−hdg) relativ zur Nase
function placeEarthVec(lat, hdg) {
  const L = 14, base = V(0, 9, 0), a = (90 - 0) * DEG; void a;
  // Nordrichtung im Bild (Flugzeug steht mit Nase +x, Kurs hdg): Nord = Drehung um −hdg
  const nN = V(Math.cos(hdg * DEG), 0, -Math.sin(hdg * DEG)).normalize();
  const up = V(0, 1, 0), ax = nN.clone().multiplyScalar(Math.cos(lat * DEG)).addScaledVector(up, Math.sin(lat * DEG));
  EV.axis.set(base, ax, L);
  EV.hor.set(base, nN, L * Math.cos(lat * DEG));
  EV.ver.set(base.clone().addScaledVector(nN, L * Math.cos(lat * DEG)), up, L * Math.sin(lat * DEG));
  EV.north.set(V(0, 0.2, 0).add(nN.clone().multiplyScalar(-6)), nN, 12);
  return { tip: base.clone().addScaledVector(ax, L), hor: base.clone().addScaledVector(nN, L * Math.cos(lat * DEG) * 0.5), ver: base.clone().addScaledVector(nN, L * Math.cos(lat * DEG)).addScaledVector(up, L * Math.sin(lat * DEG) * 0.5), north: nN.clone().multiplyScalar(7).add(V(0, 0.5, 0)) };
}
