// Das eigene Flugzeug: Dejans A321neo (Drehpunkt am Hauptfahrwerk, Bugrad 16.9 m davor), Schatten, Lichter (Blitz, Zusammenstoss-
// Warnlicht, Navigation, Rollscheinwerfer), Rudern und Querruder für die Bestätigung, Cockpitrahmen für den Blick des Piloten.
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const body = new T.Group(); craft.add(body);
let A321 = null; const FANS = [], ACL = [], BEAMS = [];
try {
  A321 = window.makeA321(T, renderer);
  A321.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|land|beaconT|beaconB)$/.test(c.userData.kind)) { ACL.push(c); c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.userData && c.userData.kind === 'beam') { c.visible = false; BEAMS.push(c); }
    else if (c.isSprite) c.visible = false;
    if (c.isMesh) c.castShadow = true; });
  if (A321.G && A321.G.glow) A321.G.glow.visible = true;
  A321.ROOT.position.set(-(A321.OX - 21.97), 0, 0);
  body.add(A321.ROOT);
  A321.pose({ gear: 1, conf: 0 });
  for (const f of A321.fans) FANS.push({ set: v => f.set(v), a: 0 });
} catch (e) { console.error('A321', e); body.add(makeJet(44.5, '#d6246e')); }
let cfgNow = '';
// Klappen (Stufe), Querruder und Seitenruder −1 … 1
function setCfg(conf, roll, yaw, gear) { const k = [conf, roll, yaw, gear].map(v => v.toFixed(2)).join('/'); if (!A321 || k === cfgNow) return; cfgNow = k; A321.pose({ conf, roll, yaw, gear }); dirty = true; }
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blobMat = () => new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false });
const blob = new T.Mesh(new T.PlaneGeometry(46, 40), blobMat()); blob.rotation.x = -Math.PI / 2; blob.position.set(1, 0.07, 0); blob.renderOrder = 8; craft.add(blob);

/* ---------- Cockpit: Rahmen der Frontscheiben und Blendschutz, nur im Blick des Piloten sichtbar ---------- */
const EYE = V(19.0, 5.05, -0.55);
const COCK = new T.Group(); COCK.visible = false; craft.add(COCK);
{
  const m = new T.MeshBasicMaterial({ color: 0x030507, fog: false, toneMapped: false }), m2 = new T.MeshBasicMaterial({ color: 0x07090c, fog: false, toneMapped: false });
  const bx = (w, h, d, x, y, z, rx, ry, rz, mat) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mat || m); b.position.set(EYE.x + x, EYE.y + y, z); b.rotation.set(rx || 0, ry || 0, rz || 0); COCK.add(b); };
  bx(0.5, 0.06, 3.2, 1.05, -0.45, 0, 0, 0, 0, m2); bx(0.05, 0.6, 3.2, 0.82, -0.74, 0);              // Blendschutz
  bx(0.06, 1.3, 0.07, 1.25, 0.1, 0, 0, 0, 0.35);                                                       // Mittelpfosten
  for (const sd of [-1, 1]) bx(0.06, 1.5, 0.08, 1.0, 0.1, sd * 1.12, 0, 0, 0.35);                      // Pfosten zu den Seitenscheiben
  bx(0.5, 0.14, 3.2, 0.85, 0.62, 0);                                                                   // Oberkante
}

/* ---------- Lichter am Flugzeug ---------- */
// L: { beacon, nav, taxi, strobe }; blink: Zeit seit dem Blinken der Scheinwerfer (Bestätigung), sonst negativ
const LIT = { beacon: true, nav: true, taxi: true, strobe: false, flash: -9 };
const flashOn = () => LIT.flash >= 0 && LIT.flash < 2.4 && (LIT.flash % 1.2) < 0.6;
function acLights(time) {
  const d = U.uDark.value > 0.5, mist = U.uMist.value > 0, ph = time % 1.2, st = ph < 0.06 || (ph > 0.16 && ph < 0.22), b = time % 1.0, fl = LIT.flash >= 0 && LIT.flash < 2.4;
  const land = fl ? flashOn() : LIT.taxi;
  for (const c of BEAMS) c.visible = land && (d || mist) && S.view !== 'cockpit';
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (k === 'nav') sc = LIT.nav ? z * (d ? 1.25 : 0.7) : 0.001;
    else if (k === 'land') sc = land ? (d ? 3 : fl ? 3 : 1.4) : 0.001;
    else if (k === 'strobe') sc = LIT.strobe && st ? (d ? 6 : 3.4) : 0.001;
    else if (k === 'beaconT') sc = LIT.beacon && b < 0.14 ? (d ? 3.4 : 2.2) : 0.001;
    else if (k === 'beaconB') sc = LIT.beacon && b > 0.5 && b < 0.64 ? (d ? 3.4 : 2.2) : 0.001;
    c.scale.setScalar(sc); }
}
// Lichtkegel des Rollscheinwerfers am Boden (nachts und im Nebel)
const poolT = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,210,0.55)'); g.addColorStop(0.5, 'rgba(255,236,205,0.2)'); g.addColorStop(1, 'rgba(255,230,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const beamPool = new T.Mesh(new T.PlaneGeometry(75, 34), new T.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -28 }));
beamPool.rotation.x = -Math.PI / 2; beamPool.position.set(54, 0.08, 0); beamPool.renderOrder = 7; craft.add(beamPool);

/* ---------- eigenes Flugzeug hinstellen: p aus X.poseAt, dazu Höhe und Längsneigung ---------- */
function placeCraft(p, y, pitch, bank) {
  craft.position.set(p.x, y || 0, p.z); craft.rotation.set(bank || 0, Math.atan2(-p.dz, p.dx), (pitch || 0) * DEG);
  blob.visible = !(y > 0.5); beamPool.visible = LIT.taxi && !(LIT.flash >= 0 && !flashOn()) && !(y > 0.5) && (U.uDark.value > 0.5 || U.uMist.value > 0);
  sunL.target.position.set(p.x, y || 0, p.z); sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position); sunL.target.updateMatrixWorld();
}
