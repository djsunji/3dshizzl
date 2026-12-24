// Die Halle: Boden, Wände, Galerie mit Brücke und Rechnerschränke.
const HALL = group(scene), hallM = [];
const hM = (c, o) => { const m = mStd(c, o); hallM.push([m, lin(c)]); return m; };
const HM = { wall: hM('#dfe6ee', { roughness: 0.9 }), wall2: hM('#c9d4e0', { roughness: 0.9 }), rail: hM('#f2b81c', { roughness: 0.45 }), grate: hM('#8b97a6', { roughness: 0.6, metalness: 0.4 }), dark: hM('#2b3542', { roughness: 0.5 }), conc: hM('#aab3bd', { roughness: 0.95 }), blue: hM('#1f5fbf', { roughness: 0.5 }) };
const HX = [-13, 14], HZ = [-13, 11], HY = 13.5;
(function () {
  const k = canvasTex(1024, 1024), g = k.g, r = R.rng(4); g.fillStyle = '#b9c3ce'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(40,60,80,.04)'; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 2 + r() * 5); }
  const X = x => (x - HX[0]) / (HX[1] - HX[0]) * 1024, Z = z => (z - HZ[0]) / (HZ[1] - HZ[0]) * 1024, m = 1024 / 27;
  g.strokeStyle = 'rgba(90,105,122,.35)'; g.lineWidth = 1.5; for (let x = HX[0]; x < HX[1]; x += 4.5) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), 1024); g.stroke(); } for (let z = HZ[0]; z < HZ[1]; z += 4) { g.beginPath(); g.moveTo(0, Z(z)); g.lineTo(1024, Z(z)); g.stroke(); }
  g.strokeStyle = '#f2b81c'; g.lineWidth = 6; g.setLineDash([22, 14]); g.beginPath(); g.ellipse(X(0.6), Z(0), 5.7 * m, 5.7 * m * 27 / 24, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  const fm = new T.MeshStandardMaterial({ map: k.t, roughness: 0.55, metalness: 0 }); hallM.push([fm, new T.Color(1, 1, 1)]); mesh(new T.PlaneGeometry(HX[1] - HX[0], HZ[1] - HZ[0]), fm, HALL, [(HX[0] + HX[1]) / 2, 0, (HZ[0] + HZ[1]) / 2], [-Math.PI / 2, 0, 0]);
  // weicher Schatten unter der Maschine
  const s = canvasTex(256, 256), q = s.g.createRadialGradient(128, 128, 20, 128, 128, 128); q.addColorStop(0, 'rgba(20,30,45,.55)'); q.addColorStop(0.55, 'rgba(20,30,45,.3)'); q.addColorStop(1, 'rgba(20,30,45,0)'); s.g.fillStyle = q; s.g.fillRect(0, 0, 256, 256);
  const sm = mesh(new T.PlaneGeometry(12, 10), new T.MeshBasicMaterial({ map: s.t, transparent: true, depthWrite: false, toneMapped: false }), HALL, [0.6, 0.006, 0], [-Math.PI / 2, 0, 0]); sm.renderOrder = -1;
  // Wände: nur von innen sichtbar, so sieht die Kamera auch von draussen hinein
  const W = (w, h, x, y, z, ry, m2) => mesh(new T.PlaneGeometry(w, h), m2 || HM.wall, HALL, [x, y, z], [0, ry, 0]), wx = HX[1] - HX[0], wz = HZ[1] - HZ[0], cx = (HX[0] + HX[1]) / 2, cz = (HZ[0] + HZ[1]) / 2;
  W(wx, HY, cx, HY / 2, HZ[1], Math.PI); W(wx, HY, cx, HY / 2, HZ[0], 0); W(wz, HY, HX[0], HY / 2, cz, Math.PI / 2); W(wz, HY, HX[1], HY / 2, cz, -Math.PI / 2);
  for (const [w, x, z, ry] of [[wx, cx, HZ[1] - 0.01, Math.PI], [wx, cx, HZ[0] + 0.01, 0], [wz, HX[0] + 0.01, cz, Math.PI / 2], [wz, HX[1] - 0.01, cz, -Math.PI / 2]]) W(w, 1.5, x, 0.75, z, ry, HM.wall2);
  // Stützen und Lichtbänder an der hinteren Wand
  for (let x = HX[0] + 1.5; x < HX[1]; x += 6) mesh(new T.BoxGeometry(0.4, HY, 0.35), HM.wall2, HALL, [x, HY / 2, HZ[1] - 0.18]);
  const lm = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); for (let x = HX[0] + 4.5; x < HX[1]; x += 6) mesh(new T.PlaneGeometry(3.6, 0.35), lm, HALL, [x, 10.8, HZ[1] - 0.05], [0, Math.PI, 0]);
  // Rechnerschränke
  const led = canvasTex(128, 256), lg = led.g; lg.fillStyle = '#1b222c'; lg.fillRect(0, 0, 128, 256); for (let y = 10; y < 250; y += 15) { lg.fillStyle = '#2c3644'; lg.fillRect(8, y, 112, 11); for (let i = 0; i < 7; i++) { lg.fillStyle = r() < 0.7 ? '#3ce46c' : r() < 0.5 ? '#33d3ff' : '#f2a516'; lg.fillRect(14 + i * 7, y + 4, 3, 3); } }
  const rk = new T.MeshStandardMaterial({ map: led.t, roughness: 0.5 }); hallM.push([rk, new T.Color(1, 1, 1)]);
  for (let i = 0; i < 6; i++) { mesh(new T.BoxGeometry(0.78, 2.1, 0.9), HM.dark, HALL, [5.6 + i * 0.84, 1.05, 10.2]); mesh(new T.PlaneGeometry(0.72, 2), rk, HALL, [5.6 + i * 0.84, 1.05, 9.745], [0, Math.PI, 0]); }
  // Galerie hinten mit Geländer und Türe zum Schulungstrakt
  const y = 2.66; mesh(new T.BoxGeometry(8, 0.14, 5), HM.grate, HALL, [-9, y - 0.07, 0]); for (const [x, z] of [[-5.4, -2.2], [-5.4, 2.2], [-9, -2.2], [-9, 2.2]]) mesh(new T.CylinderGeometry(0.09, 0.09, y - 0.14, 12), HM.grate, HALL, [x, (y - 0.14) / 2, z]);
  const bar = (a, b, rr) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), m = mesh(new T.CylinderGeometry(rr || 0.024, rr || 0.024, d.length(), 10), HM.rail, HALL); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  for (const z of [-2.45, 2.45]) { for (const h of [0.55, 1.05]) bar([-13, y + h, z], [-5.05, y + h, z]); for (let x = -12.6; x < -5; x += 1.51) bar([x, y, z], [x, y + 1.05, z]); }
  for (const s2 of [-1, 1]) { for (const h of [0.55, 1.05]) bar([-5.05, y + h, s2 * 0.62], [-5.05, y + h, s2 * 2.45]); bar([-5.05, y, s2 * 0.62], [-5.05, y + 1.05, s2 * 0.62]); }
  mesh(new T.BoxGeometry(0.08, 2.15, 1.1), HM.blue, HALL, [-12.95, y + 1.07, 0]);
})();
// Klappbrücke: unten zum Einsteigen, oben während der Bewegung
const BRIDGE = group(HALL, [-5.0, 2.6, 0]);
mesh(new T.BoxGeometry(1.95, 0.09, 1.1), HM.grate, BRIDGE, [0.975, 0, 0]); for (const s of [-1, 1]) { for (const h of [0.5, 0.95]) mesh(new T.CylinderGeometry(0.022, 0.022, 1.9, 8), HM.rail, BRIDGE, [0.975, h, s * 0.54], [0, 0, Math.PI / 2]); for (const x of [0.06, 0.97, 1.88]) mesh(new T.CylinderGeometry(0.022, 0.022, 0.95, 8), HM.rail, BRIDGE, [x, 0.475, s * 0.54]); }
let bridgeA = 1.3; function setBridge(a) { bridgeA = a; BRIDGE.rotation.z = a; } setBridge(1.3);
themeHooks.push(d => hallM.forEach(([m, c]) => m.color.copy(c).multiplyScalar(d ? 0.3 : 0.8)));
