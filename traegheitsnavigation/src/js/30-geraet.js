// Ort 1: das aufgeschnittene IRS (ADIRU) auf dem Prüftisch, in Metern. Vorne der Sensorblock mit drei Ringlaserkreiseln
// (je einer pro Achse) und drei Beschleunigungsmessern, hinten Rechnerkarten und Netzteil. Alles fest am Gehäuse (strapdown).
// Daneben auf Wunsch die alte kardanische Plattform zum Vergleich und die «gerechnete Plattform» (bleibt waagrecht und nach Norden).
const UNIT = group(scene);
const MOVE = group(UNIT);                       // was sich mit dem Gehäuse bewegt (Drehung um die Mitte des Sensorblocks)
const BC = V(0.1, 0.115, 0);                    // Mitte des Sensorblocks
MOVE.position.copy(BC);
const BOX = group(MOVE, [-BC.x, -BC.y, -BC.z]); // Gehäuse und Inneres in Gerätekoordinaten
const UM = {
  case: mStd('#2b3038', { roughness: 0.62, metalness: 0.35 }), caseIn: mStd('#3a414c', { roughness: 0.8, metalness: 0.2 }),
  alu: mStd('#c9ced6', { roughness: 0.42, metalness: 0.55, envMapIntensity: 0.6 }), dalu: mStd('#8a939f', { roughness: 0.45, metalness: 0.55, envMapIntensity: 0.6 }),
  pcb: mStd('#1f6b45', { roughness: 0.55, metalness: 0.1 }), chip: mStd('#16191e', { roughness: 0.4 }), gold: mStd('#d8b04a', { roughness: 0.25, metalness: 0.95 }),
  glass: new T.MeshPhysicalMaterial({ color: new T.Color('#e3c98f'), roughness: 0.08, metalness: 0, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide, clearcoat: 1 }),
  mirror: mStd('#e9eef5', { roughness: 0.05, metalness: 1 }), copper: mStd('#b8733e', { roughness: 0.35, metalness: 0.9 }),
  cover: new T.MeshStandardMaterial({ color: new T.Color('#2b3038'), roughness: 0.6, metalness: 0.35, transparent: true, opacity: 1 }),
  lens: new T.MeshStandardMaterial({ color: new T.Color('#9fb3c8'), roughness: 0.15, metalness: 0.6, transparent: true, opacity: 0.25, depthWrite: false, side: T.DoubleSide }),
};
const rbox = (w, h, d, mat, parent, pos, rot) => mesh(new T.BoxGeometry(w, h, d), mat, parent, pos, rot);

/* ---------- Boden, Tisch, Halterung ---------- */
const floorTex = canvasTex(512, 512);
{
  const g = floorTex.g, gr = g.createRadialGradient(256, 256, 20, 256, 256, 256);
  gr.addColorStop(0, '#f4f6f9'); gr.addColorStop(0.7, '#dfe5ec'); gr.addColorStop(1, 'rgba(223,229,236,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(80,100,130,.12)'; g.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
}
const UFLOOR = mesh(new T.CircleGeometry(1.6, 64), new T.MeshStandardMaterial({ map: floorTex.t, transparent: true, roughness: 0.9 }), UNIT, [0, -0.001, 0], [-Math.PI / 2, 0, 0]);
const TRAY = group(UNIT);
rbox(0.52, 0.012, 0.23, UM.dalu, TRAY, [0, 0.006, 0]);
rbox(0.02, 0.05, 0.23, UM.dalu, TRAY, [-0.25, 0.03, 0]);
for (const z of [-0.06, 0.06]) mesh(new T.CylinderGeometry(0.012, 0.012, 0.03, 16), UM.alu, TRAY, [0.255, 0.035, z], [0, 0, Math.PI / 2]);
// Schatten unter dem Gerät (weich, gemalt)
{
  const c = canvasTex(256, 128), g = c.g, gr = g.createRadialGradient(128, 64, 4, 128, 64, 120);
  gr.addColorStop(0, 'rgba(20,30,45,.38)'); gr.addColorStop(1, 'rgba(20,30,45,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  mesh(new T.PlaneGeometry(0.9, 0.45), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false }), UNIT, [0, 0.0005, 0], [-Math.PI / 2, 0, 0]);
}

/* ---------- Gehäuse: unten, hinten, Enden; Deckel und vordere Seite lassen sich abnehmen ---------- */
const HX = 0.23, HY0 = 0.02, HY1 = 0.22, HZ = 0.095, HW = 0.004;
rbox(2 * HX, HW, 2 * HZ, UM.case, BOX, [0, HY0, 0]);
rbox(2 * HX, HY1 - HY0, HW, UM.caseIn, BOX, [0, (HY0 + HY1) / 2, -HZ]);
rbox(HW, HY1 - HY0, 2 * HZ, UM.case, BOX, [-HX, (HY0 + HY1) / 2, 0]);
const FRONT = rbox(0.012, HY1 - HY0 + 0.01, 2 * HZ + 0.01, UM.case, BOX, [HX + 0.004, (HY0 + HY1) / 2, 0]);
// Frontplatte: Griffe und Schild
for (const z of [-0.07, 0.07]) {
  const pts = [V(HX + 0.01, 0.06, z), V(HX + 0.04, 0.07, z), V(HX + 0.04, 0.17, z), V(HX + 0.01, 0.18, z)];
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.0045, 8), UM.alu, BOX);
}
{
  const c = canvasTex(256, 128), g = c.g;
  g.fillStyle = '#1b1f26'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#e8edf3'; g.font = '800 34px ' + FONT; g.fillText('ADIRU', 18, 52);
  g.font = '600 17px ' + FONT; g.fillStyle = '#a9b4c2'; g.fillText('AIR DATA / INERTIAL', 18, 82); g.fillText('REFERENCE UNIT', 18, 104);
  g.fillStyle = '#42e283'; g.beginPath(); g.arc(220, 40, 9, 0, TAU); g.fill();
  mesh(new T.PlaneGeometry(0.1, 0.05), new T.MeshStandardMaterial({ map: c.t, roughness: 0.5 }), BOX, [HX + 0.0105, 0.12, 0], [0, Math.PI / 2, 0]);
}
// Rückseite: Stecker
mesh(new T.CylinderGeometry(0.028, 0.028, 0.03, 24), UM.alu, BOX, [-HX - 0.016, 0.12, 0], [0, 0, Math.PI / 2]);
mesh(new T.CylinderGeometry(0.022, 0.022, 0.032, 24), UM.chip, BOX, [-HX - 0.017, 0.12, 0], [0, 0, Math.PI / 2]);
// Deckel und Seite (zum Aufschneiden ausgeblendet; im Menü wieder anzeigen)
const COVER = group(BOX);
rbox(2 * HX, HW, 2 * HZ, UM.cover, COVER, [0, HY1, 0]);
rbox(2 * HX, HY1 - HY0, HW, UM.cover, COVER, [0, (HY0 + HY1) / 2, HZ]);
// Kanten der offenen Seiten: dünne Leisten, damit die Form lesbar bleibt
for (const [a, b] of [[V(-HX, HY1, HZ), V(HX, HY1, HZ)], [V(-HX, HY1, -HZ), V(HX, HY1, -HZ)], [V(-HX, HY0, HZ), V(HX, HY0, HZ)], [V(-HX, HY1, -HZ), V(-HX, HY1, HZ)], [V(-HX, HY0, HZ), V(-HX, HY1, HZ)]]) {
  const d = b.clone().sub(a), m = rbox(0.006, d.length(), 0.006, UM.case, BOX); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
}

/* ---------- Sensorblock (Aluminium) ---------- */
const BLK = group(BOX, [BC.x, BC.y, BC.z]);
rbox(0.1, 0.1, 0.1, UM.alu, BLK);
rbox(0.13, 0.012, 0.13, UM.dalu, BLK, [0, -0.07, 0]);
for (const [x, z] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) mesh(new T.CylinderGeometry(0.006, 0.008, 0.024, 10), M.dark, BLK, [x, -0.088, z]);

/* ---------- Ringlaserkreisel: Glaskeramik-Dreieck, Laserweg, Spiegel, Detektor, Rüttelrad ---------- */
const RLG_RC = 0.047, RLG_BORE = 0.036, RLG_D = 0.012;
const fringeTex = canvasTex(128, 32);
{
  const g = fringeTex.g, gr = g.createLinearGradient(0, 0, 128, 0);
  for (let i = 0; i <= 8; i++) { gr.addColorStop(i / 8, i % 2 ? '#200406' : '#ff3b30'); }
  g.fillStyle = gr; g.fillRect(0, 0, 128, 32);
  fringeTex.t.wrapS = T.RepeatWrapping;
}
function triShape(rc, cut) {
  const sh = new T.Shape(), P = [0, 1, 2].map(k => { const a = Math.PI / 2 + k * TAU / 3; return [Math.cos(a) * rc, Math.sin(a) * rc]; });
  for (let k = 0; k < 3; k++) {
    const p = P[k], q = P[(k + 1) % 3], r = P[(k + 2) % 3];
    const a = [p[0] + (q[0] - p[0]) * cut, p[1] + (q[1] - p[1]) * cut], b = [p[0] + (r[0] - p[0]) * cut, p[1] + (r[1] - p[1]) * cut];
    if (k === 0) sh.moveTo(b[0], b[1]); else sh.lineTo(b[0], b[1]);
    sh.lineTo(a[0], a[1]);
  }
  sh.closePath(); return sh;
}
const GYROS = [];
// axis: 'x' Rollen, 'y' Gieren, 'z' Nicken. Lage am Block: Fläche senkrecht zur Achse
function makeRLG(axis) {
  const outer = group(BLK), g = group(outer);
  if (axis === 'z') outer.position.set(0, 0, 0.05 + RLG_D / 2 + 0.002);
  if (axis === 'y') { outer.position.set(0, 0.05 + RLG_D / 2 + 0.002, 0); outer.rotation.set(-Math.PI / 2, 0, 0); }
  if (axis === 'x') { outer.position.set(0.05 + RLG_D / 2 + 0.002, 0, 0); outer.rotation.set(0, Math.PI / 2, 0); }
  const geo = new T.ExtrudeGeometry(triShape(RLG_RC, 0.17), { depth: RLG_D, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0012, bevelSegments: 2 });
  geo.translate(0, 0, -RLG_D / 2);
  const glass = mesh(geo, UM.glass, g); glass.renderOrder = 3;
  const P = [0, 1, 2].map(k => { const a = Math.PI / 2 + k * TAU / 3; return V(Math.cos(a) * RLG_BORE, Math.sin(a) * RLG_BORE, 0); });
  // Spiegel an den Ecken (einer halbdurchlässig mit Prisma und Detektor)
  P.forEach((p, k) => {
    const d = p.clone().normalize(), m = mesh(new T.CylinderGeometry(0.0062, 0.0062, 0.003, 20), UM.mirror, g); m.position.copy(d.clone().multiplyScalar(RLG_RC * 0.86)); m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
    if (k === 0) {
      const det = group(g); det.position.copy(d.clone().multiplyScalar(RLG_RC * 0.86 + 0.007)); det.quaternion.setFromUnitVectors(V(0, 1, 0), d);
      rbox(0.012, 0.008, 0.012, UM.chip, det, [0, 0.003, 0]);
      const fr = mesh(new T.PlaneGeometry(0.0095, 0.0095), new T.MeshBasicMaterial({ map: fringeTex.t }), det, [0, 0.0072, 0], [-Math.PI / 2, 0, 0]);
      g.userData.fringe = fr;
    }
  });
  // Elektroden: Kathode (Ring) an einer Seite, zwei Anoden an den anderen
  for (let k = 0; k < 3; k++) {
    const m = P[k].clone().add(P[(k + 1) % 3]).multiplyScalar(0.5).multiplyScalar(1.1);
    if (k === 1) mesh(new T.TorusGeometry(0.0055, 0.0016, 8, 20), UM.copper, g, [m.x, m.y, RLG_D / 2 + 0.002]);
    else mesh(new T.CylinderGeometry(0.0018, 0.0018, 0.007, 8), UM.copper, g, [m.x, m.y, RLG_D / 2 + 0.003], [Math.PI / 2, 0, 0]);
  }
  // Rüttelrad in der Mitte: Nabe und drei Speichen (Piezo)
  const hub = group(g);
  mesh(new T.CylinderGeometry(0.009, 0.009, RLG_D + 0.004, 20), UM.dalu, hub, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * TAU / 3; rbox(0.0016, 0.012, RLG_D * 0.7, UM.gold, hub, [Math.cos(a) * 0.012, Math.sin(a) * 0.012, 0], [0, 0, a + Math.PI / 2]); }
  // Laserstrahlen: im Uhrzeigersinn rot, dagegen orange (Lichtpunkte wandern)
  const cw = flowTubes(3.6, 1.6), ccw = flowTubes(3.6, 1.6);
  cw.material.uniforms.uB.value = 0.55; ccw.material.uniforms.uB.value = 0.55;
  const off = 0.0011;
  const ring = (s, z) => { const pts = []; const Q = s > 0 ? [P[0], P[2], P[1], P[0]] : [P[0], P[1], P[2], P[0]]; for (let i = 0; i < 3; i++) pts.push(...seg(Q[i], Q[i + 1], 14).slice(i ? 1 : 0)); return pts.map(p => V(p.x, p.y, z)); };
  tubeGeo([{ p: ring(1, off), c: '#ff2d2d', a: 1, dash: 9 }], cw.geometry); tubeGeo([{ p: ring(-1, -off), c: '#ff9a1f', a: 1, dash: 9 }], ccw.geometry);
  cw.renderOrder = 2; ccw.renderOrder = 2; g.add(cw); g.add(ccw);
  const o = { axis, outer, g, cw, ccw, fr: g.userData.fringe, off: 0, P };
  GYROS.push(o); return o;
}
const GX = makeRLG('x'), GY = makeRLG('y'), GZ = makeRLG('z');
const AXV = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) };

/* ---------- Beschleunigungsmesser: Gehäuse, Prüfmasse am Gelenk, Spulen ---------- */
const ACCS = [];
function makeAcc(axis, pos) {
  const outer = group(BOX, pos), g = group(outer);
  if (axis === 'x') g.rotation.set(0, 0, -Math.PI / 2);
  if (axis === 'z') g.rotation.set(Math.PI / 2, 0, 0);
  mesh(new T.CylinderGeometry(0.014, 0.014, 0.004, 24), UM.dalu, g, [0, -0.013, 0]);
  const cs = mesh(new T.CylinderGeometry(0.0125, 0.0125, 0.024, 24, 1, true), UM.lens, g); cs.renderOrder = 4;
  mesh(new T.TorusGeometry(0.0125, 0.0008, 6, 24), UM.alu, g, [0, 0.012, 0], [Math.PI / 2, 0, 0]);
  for (const y of [-0.006, 0.006]) mesh(new T.CylinderGeometry(0.0055, 0.0055, 0.0035, 16), UM.copper, g, [0.002, y, 0]);
  const hinge = group(g, [-0.0085, 0, 0]);
  mesh(new T.CylinderGeometry(0.0085, 0.0085, 0.0012, 24), UM.gold, hinge, [0.0085, 0, 0]);
  rbox(0.002, 0.0014, 0.006, UM.dalu, hinge, [0.0005, 0, 0]);
  const o = { axis, outer, g, hinge, f: 0 }; ACCS.push(o); return o;
}
const AX = makeAcc('x', [0.02, 0.09, 0.05]), AY = makeAcc('y', [0.02, 0.135, 0.05]), AZ = makeAcc('z', [0.02, 0.18, 0.05]);
rbox(0.006, 0.12, 0.04, UM.dalu, BOX, [0.005, 0.135, 0.05]);

/* ---------- Rechner: Karten mit Chips, Netzteil, Kabel ---------- */
const CARDS = [];
{
  const ct = canvasTex(256, 192), g = ct.g;
  g.fillStyle = '#1f6b45'; g.fillRect(0, 0, 256, 192); g.strokeStyle = 'rgba(210,190,90,.55)'; g.lineWidth = 1.2;
  for (let i = 0; i < 40; i++) { g.beginPath(); const y = 8 + (i * 37) % 180, x = (i * 53) % 220; g.moveTo(x, y); g.lineTo(x + 30, y); g.lineTo(x + 40, y + 10); g.lineTo(x + 80, y + 10); g.stroke(); }
  const mat = new T.MeshStandardMaterial({ map: ct.t, roughness: 0.55 });
  [-0.06, -0.025, 0.01].forEach((z, i) => {
    const c = group(BOX, [-0.13, 0.115, z]);
    rbox(0.17, 0.16, 0.002, mat, c);
    for (let k = 0; k < 6; k++) rbox(0.022 + (k % 2) * 0.01, 0.022, 0.003, UM.chip, c, [-0.055 + (k % 3) * 0.05, -0.03 + Math.floor(k / 3) * 0.055, 0.0025]);
    rbox(0.008, 0.14, 0.006, UM.gold, c, [-0.088, 0, 0]);
    CARDS.push(c);
  });
  const ps = group(BOX, [-0.165, 0.065, 0.06]);
  rbox(0.1, 0.07, 0.05, UM.alu, ps);
  for (let k = 0; k < 6; k++) rbox(0.1, 0.004, 0.004, UM.dalu, ps, [0, -0.03 + k * 0.012, 0.027]);
  // Kabel vom Sensorblock zu den Karten
  const wm = mStd('#d9dde4', { roughness: 0.7 });
  for (const [a, b, c] of [[V(0.05, 0.08, -0.04), V(-0.02, 0.05, -0.05), V(-0.06, 0.08, -0.06)], [V(0.05, 0.16, -0.03), V(-0.01, 0.2, -0.03), V(-0.05, 0.16, -0.025)], [V(0.02, 0.07, 0.04), V(-0.02, 0.045, 0.02), V(-0.05, 0.07, 0.01)]])
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a, b, c]), 20, 0.0022, 6), wm, BOX);
}

/* ---------- Körperachsen am Block (fahren mit) und gerechnete Plattform (bleibt waagrecht und nach Norden) ---------- */
const BAX = group(MOVE);
const AXR = { x: arrow('#e0364b', 0.0025), z: arrow('#16a34a', 0.0025), d: arrow('#1d6fe0', 0.0025) };
AXR.x.set(V(0.07, 0, 0), V(1, 0, 0), 0.26); AXR.z.set(V(0, 0, 0.07), V(0, 0, 1), 0.2); AXR.d.set(V(0, -0.07, 0), V(0, -1, 0), 0.12);
Object.values(AXR).forEach(a => BAX.add(a));
const VPLAT = group(UNIT); VPLAT.position.copy(BC);
{
  const c = canvasTex(512, 512), g = c.g;
  g.translate(256, 256);
  g.fillStyle = 'rgba(29,111,224,.10)'; g.beginPath(); g.arc(0, 0, 250, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(29,111,224,.85)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 246, 0, TAU); g.stroke();
  g.lineWidth = 2; for (let k = 0; k < 72; k++) { const a = k * TAU / 72, r0 = k % 18 === 0 ? 200 : k % 2 ? 232 : 220; g.beginPath(); g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); g.lineTo(Math.sin(a) * 244, -Math.cos(a) * 244); g.stroke(); }
  g.fillStyle = '#1d6fe0'; g.font = '800 46px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  [['N', 0], ['E', 1], ['S', 2], ['W', 3]].forEach(([t, k]) => { const a = k * Math.PI / 2; g.fillText(t, Math.sin(a) * 170, -Math.cos(a) * 170); });
  mesh(new T.CircleGeometry(0.2, 64), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false, side: T.DoubleSide }), VPLAT, [0, 0, 0], [-Math.PI / 2, 0, 0]).renderOrder = 5;
  const na = arrow('#1d6fe0', 0.0022, 0.9); na.set(V(0, 0.002, 0), V(0, 0, -1), 0.19); VPLAT.add(na);
}

/* ---------- Alte kardanische Plattform zum Vergleich (neben dem Gerät) ---------- */
const GIM = group(UNIT, [0.62, 0.2, -0.04]);
const GIM1 = group(GIM), GIM2 = group(GIM1), GIM3 = group(GIM2), GPLAT = group(GIM3);
{
  mesh(new T.CylinderGeometry(0.008, 0.012, 0.2, 12), UM.dalu, GIM, [0, -0.1, 0]);
  mesh(new T.CylinderGeometry(0.06, 0.07, 0.012, 24), UM.dalu, GIM, [0, -0.195, 0]);
  mesh(new T.TorusGeometry(0.16, 0.007, 10, 64), UM.alu, GIM1);
  mesh(new T.TorusGeometry(0.135, 0.006, 10, 64), UM.gold, GIM2, [0, 0, 0], [0, Math.PI / 2, 0]);
  mesh(new T.TorusGeometry(0.11, 0.006, 10, 64), UM.alu, GIM3, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (const s of [1, -1]) { mesh(new T.CylinderGeometry(0.008, 0.008, 0.03, 10), UM.dalu, GIM1, [0, s * 0.148, 0]); mesh(new T.CylinderGeometry(0.007, 0.007, 0.03, 10), UM.dalu, GIM2, [s * 0.123, 0, 0], [0, 0, Math.PI / 2]); }
  mesh(new T.CylinderGeometry(0.09, 0.09, 0.012, 40), UM.dalu, GPLAT);
  for (let k = 0; k < 3; k++) mesh(new T.CylinderGeometry(0.018, 0.018, 0.03, 16), UM.copper, GPLAT, [Math.cos(k * TAU / 3) * 0.05, 0.02, Math.sin(k * TAU / 3) * 0.05]);
  const na = arrow('#1d6fe0', 0.0025); na.set(V(0, 0.008, 0), V(0, 0, -1), 0.1); GPLAT.add(na);
}

/* ---------- Bewegung, Kreisel, Prüfmassen ---------- */
const U = { t: 0, ang: 0, rate: 0, meas: 0, ax: 0, vx: 0, x: 0, dith: 0, fr: 0 };
// Drehung: 'yaw' stetig mit S.rate (°/s), 'roll' und 'pitch' hin und her (Spitze S.rate), 'push' Schub vorwärts und zurück
function unitStep(dt) {
  U.t += dt;
  let q = new T.Quaternion(), rate = 0, ax = 0;
  if (S.mot === 'yaw') { U.ang += S.rate * dt; rate = S.rate; q.setFromAxisAngle(AXV.y, -U.ang * DEG); }
  else if (S.mot === 'roll' || S.mot === 'pitch') {
    const A = 28, w = Math.max(0.05, S.rate / A), ang = A * Math.sin(U.t * w); rate = A * w * Math.cos(U.t * w);
    q.setFromAxisAngle(S.mot === 'roll' ? AXV.x : AXV.z, ang * DEG); U.ang = ang;
  } else U.ang = 0;
  if (S.mot === 'push') {
    // 6 s: anfahren (2 m/s² = 0,2 g), rollen, bremsen, zurück anfahren, bremsen, stehen. Weg im Bild 0,8 % des echten Wegs
    const c = U.t % 6; ax = c < 1 ? 2 : c < 2 ? 0 : c < 3 ? -2 : c < 4 ? -2 : c < 5 ? 2 : 0;
    U.vx += ax * dt; U.x += U.vx * dt; if (c > 5.9) { U.vx = 0; U.x *= 0.9; }
  } else { U.vx = 0; U.x *= Math.pow(0.02, dt); }
  U.ax = ax;
  MOVE.quaternion.copy(q); MOVE.position.set(BC.x + U.x * 0.008, BC.y, BC.z);
  U.rate = rate; U.meas = rlgOut(rate, S.dither);
  // gemessene Achse: welcher Kreisel sieht die Drehung
  const live = S.mot === 'yaw' ? GY : S.mot === 'roll' ? GX : S.mot === 'pitch' ? GZ : null;
  // Rütteln: kleine schnelle Drehschwingung der Kreisel um ihre Achse (übertrieben gezeichnet)
  U.dith = S.dither ? Math.sin(U.t * 70) * 0.7 * DEG : 0;
  for (const G of GYROS) {
    G.g.rotation.z = U.dith;
    G.cw.material.uniforms.uT.value = U.t; G.ccw.material.uniforms.uT.value = U.t;
    // Streifen wandern mit der gemessenen Drehrate (gezeichnet langsam: 1 Streifen je 2°/s)
    const r = G === live ? U.meas : 0;
    G.off += r * dt * 0.5; G.fr.material.map.offset.x = G.off;
  }
  fringeTex.t.offset.x = (live ? live.off : 0);
  // Prüfmassen: x sieht den Schub, y die Schwerkraft (1 g in Ruhe), z nichts
  const fx = -U.ax / 2.5, fy = 1;
  AX.hinge.rotation.z = clamp(fx, -1, 1) * 0.35; AY.hinge.rotation.z = -fy * 0.12; AZ.hinge.rotation.z = 0;
  // kardanische Plattform: der äussere Ring dreht mit dem Gehäuse, die Plattform bleibt
  { const h = q.clone().slerp(new T.Quaternion(), 0.5); GIM1.quaternion.copy(q); GIM2.quaternion.copy(q.clone().invert().multiply(h)); GIM3.quaternion.copy(h.clone().invert()); }
  COVER.visible = S.cover; BAX.visible = S.axes; VPLAT.visible = S.vplat; GIM.visible = S.gimbal;
  dirty = true;
}
