// Magnetkompass: Gehäuse fest im Flugzeug, Magnetsystem mit Rose hängt wie ein Pendel in Flüssigkeit.
// Erdfeld als Pfeil mit horizontaler (H) und senkrechter (Z) Komponente, freie Inklinationsnadel daneben,
// kleine Erdkugel mit Feldlinien und dem Ort. Im Bild: Nord = −z, Ost = +x.
const GC = group(scene);
const CH = group(GC);                    // Gehäuse (dreht und neigt sich mit dem Flugzeug)
const MA = group(GC);                    // Magnetsystem mit Rose (hängt am Drehpunkt, Lage aus der Rechnung)
MA.position.set(0, 0.7, 0);
{
  // Gehäuse aus Rauchglas (Schaumodell), vorne schwarzer Rahmen mit Fenster und Steuerstrich, unten die Kompensiereinrichtung
  const smoke = new T.MeshPhysicalMaterial({ color: lin('#2a2f36'), roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, clearcoat: 1, envMapIntensity: 1.6 });
  mesh(new T.SphereGeometry(2.05, 64, 40), smoke, CH);
  mesh(new T.SphereGeometry(1.97, 48, 24, 0, TAU, Math.PI * 0.22, Math.PI * 0.78), new T.MeshStandardMaterial({ color: lin('#e9c46a'), transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide }), CH);
  const bez = new T.LatheGeometry([[1.25, -0.25], [1.75, -0.25], [1.9, -0.05], [1.85, 0.12], [1.3, 0.14], [1.22, 0.0]].map(p => new T.Vector2(p[0], p[1])), 72); bez.rotateZ(Math.PI / 2);
  mesh(bez, mStd('#16181b', { metalness: 0.3, roughness: 0.5 }), CH, [-1.72, 0.1, 0]);
  mesh(new T.CircleGeometry(1.24, 64), M.glass, CH, [-1.86, 0.1, 0], [0, -Math.PI / 2, 0]);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; mesh(new T.CylinderGeometry(0.09, 0.09, 0.08, 16), M.chrome, CH, [-1.92, 0.1 + Math.sin(a) * 1.58, Math.cos(a) * 1.58], [0, 0, Math.PI / 2]); }
  // Kompensiereinrichtung (N-S und E-W) unten vorn
  mesh(new T.BoxGeometry(1.0, 0.55, 1.5), mStd('#16181b', { metalness: 0.3, roughness: 0.5 }), CH, [-1.3, -1.75, 0]);
  for (const z of [-0.4, 0.4]) { const sc = mesh(new T.CylinderGeometry(0.12, 0.12, 0.08, 18), M.brass, CH, [-1.82, -1.75, z], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.02, 0.2, 0.035), M.black, sc, [0, 0.03, 0]); }
  // Halter oben (am Mittelpfosten der Frontscheibe)
  mesh(new T.CylinderGeometry(0.35, 0.45, 0.35, 24), mStd('#16181b', { metalness: 0.3, roughness: 0.5 }), CH, [0, 2.1, 0]);
  mesh(new T.BoxGeometry(0.3, 0.9, 0.3), M.dark, CH, [0, 2.65, 0]);
  mesh(new T.CylinderGeometry(0.04, 0.04, 1.2, 10), M.brass, CH, [0, 1.4, 0]);                // Aufhängung oben
  mesh(new T.ConeGeometry(0.09, 0.18, 12), M.brass, CH, [0, 0.8, 0], [Math.PI, 0, 0]);         // Drehpunkt (Spitze)
  // Steuerstrich auf dem Fenster (Pilot sitzt hinten, also bei −x)
  mesh(new T.BoxGeometry(0.03, 1.1, 0.05), mStd('#ff4630', { emissive: '#ff4630', roughness: 0.4 }), CH, [-1.84, 0.12, 0]);
}
// Rose: senkrechter Ring mit Kursen, das Magnetsystem darunter
const card = canvasTex(2048, 160);
{
  const g = card.g; const cg = g.createLinearGradient(0, 0, 0, 160); cg.addColorStop(0, '#16181b'); cg.addColorStop(0.5, '#0b0c0e'); cg.addColorStop(1, '#16181b'); g.fillStyle = cg; g.fillRect(0, 0, 2048, 160);
  g.fillStyle = '#f4f6fa'; g.strokeStyle = '#f4f6fa'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let v = 0; v < 360; v += 5) {
    const u = ((1 - v / 360) % 1 + 1) % 1, x = u * 2048, big = v % 30 === 0;
    g.lineWidth = v % 10 ? 2 : 4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, big ? 44 : v % 10 ? 18 : 30); g.stroke();
    if (big) { const s = v === 0 ? 'N' : v === 90 ? 'E' : v === 180 ? 'S' : v === 270 ? 'W' : String(v / 10); g.font = `700 ${/[NESW]/.test(s) ? 74 : 62}px "Arial Narrow", "Roboto Condensed", ${FONT}`; g.fillStyle = '#f2f2ee'; for (const dx of [0, -2048, 2048]) g.fillText(s, x + dx, 104); }
  }
  card.t.needsUpdate = true; card.t.wrapS = T.RepeatWrapping;
}
mesh(new T.CylinderGeometry(1.5, 1.5, 0.62, 96, 1, true), new T.MeshStandardMaterial({ map: card.t, side: T.DoubleSide, roughness: 0.5, metalness: 0 }), MA, [0, -0.6, 0]);
mesh(new T.CylinderGeometry(1.5, 1.5, 0.04, 96, 1, true), M.alu, MA, [0, -0.29, 0]);
mesh(new T.SphereGeometry(0.75, 48, 24, 0, TAU, 0, Math.PI / 2), mStd('#d9dde2', { roughness: 0.25, metalness: 0.9 }), MA, [0, -0.3, 0], [Math.PI, 0, 0]); // Schwimmer
mesh(new T.CylinderGeometry(0.06, 0.06, 0.7, 10), M.brass, MA, [0, -0.15, 0]);
for (const dx of [0.22, -0.22]) {                                                                       // zwei Stabmagnete, Nordende rot
  const bar = mesh(new T.CylinderGeometry(0.07, 0.07, 2.5, 16), M.steel, MA, [dx, -1.05, 0], [Math.PI / 2, 0, 0]);
  mesh(new T.CylinderGeometry(0.075, 0.075, 0.5, 16), M.red, MA, [dx, -1.05, -1.0], [Math.PI / 2, 0, 0]);   // Nordende rot
}
const cmpPlane = makePlane(CH, 3.4, 0); cmpPlane.position.set(0, 3.45, 0);

/* ---------- Erdfeld am Ort ---------- */
const BF = group(GC, [4.6, 0.7, 0]);   // Erdfeld am Ort, bei der freien Nadel
const bA = arrow('#7c3aed', 0.07), hA = arrow(C.green, 0.06), zA = arrow(C.amber, 0.06); BF.add(bA, hA, zA);
const DIPN = group(GC, [4.6, 0.7, 0]);   // freie Inklinationsnadel
{
  mesh(ringGeo(1.1, 0.08, 0.06).rotateZ(Math.PI / 2), M.brass, DIPN);
  mesh(new T.CylinderGeometry(0.06, 0.06, 0.5, 10), M.brass, DIPN, [0, -1.35, 0]); mesh(new T.CylinderGeometry(0.5, 0.6, 0.15, 32), mStd('#2a2e34', { metalness: 0.5, roughness: 0.55 }), DIPN, [0, -1.62, 0]);
  mesh(new T.CylinderGeometry(0.05, 0.05, 2.3, 10), M.steel, DIPN, null, [0, 0, Math.PI / 2]);
}
const dipNeedle = group(DIPN);
{ const nd = new T.CylinderGeometry(0.0, 0.09, 1.0, 4); nd.rotateX(-Math.PI / 2); nd.scale(1, 0.35, 1); mesh(nd, M.red, dipNeedle, [0, 0, -0.5]); const sd = nd.clone(); sd.rotateY(Math.PI); mesh(sd, M.steel, dipNeedle, [0, 0, 0.5]); mesh(new T.SphereGeometry(0.07, 16, 12), M.brass, dipNeedle); }
DIPN.rotation.y = 0;

/* ---------- Erdkugel mit Feldlinien ---------- */
const MG = group(GC, [-6.2, 0.7, -1.5]), MGR = 1.7;
const mEarth = mesh(new T.SphereGeometry(MGR, 48, 32), earthMat, MG);
const fieldM = new T.LineBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.75 });
for (let k = 0; k < 4; k++) for (const L of [1.35, 1.9, 2.6]) {
  const P = []; const lam0 = Math.acos(Math.sqrt(1 / L));
  for (let i = 0; i <= 60; i++) { const lam = -lam0 + 2 * lam0 * i / 60, r = MGR * L * Math.cos(lam) ** 2; P.push(new T.Vector3(r * Math.cos(lam), r * Math.sin(lam), 0)); }
  const ln = new T.Line(new T.BufferGeometry().setFromPoints(P), fieldM); ln.rotation.y = k / 4 * TAU + 0.4; MG.add(ln);
}
const mSpot = mesh(new T.SphereGeometry(0.08, 16, 12), M.mag, MG);
const mEq = mesh(new T.TorusGeometry(MGR * 1.003, 0.02, 6, 96), M.amber, MG, null, [Math.PI / 2, 0, 0]);

/* ---------- Beschriftungen ---------- */
const inC = () => S.mode === 'compass', inCF = () => inC() && S.view !== 'compass';
label('Lubber line', 'Read the heading here', C.red, () => CH.localToWorld(new T.Vector3(-2.15, 0.85, 0)), inC, 2);
label('Card and magnets', 'Hang like a pendulum in liquid', '#2f6fe4', () => MA.localToWorld(new T.Vector3(1.4, -1.3, 0.5)), inC, 3);
label('Earth field', 'Points north and down', '#7c3aed', () => BF.localToWorld((bA.userData.tip || new T.Vector3()).clone().add(new T.Vector3(0, 0.3, 0))), inCF, 1);
const lbH = label('H', 'Horizontal part: steers the compass', C.green, () => BF.localToWorld(new T.Vector3(0, 0.15, -Math.cos(CMR.dip * DEG) * 2.1 - 0.3)), inCF, 2);
const lbZ = label('Z', 'Vertical part: causes the errors', C.amber, () => BF.localToWorld(new T.Vector3(0.3, -Math.abs(Math.sin(CMR.dip * DEG)) * 2.1 * Math.sign(CMR.dip || 1) - 0.2, 0)), inCF, 2);
const lbDip = label('Free magnet', '', '#7c3aed', () => DIPN.localToWorld(new T.Vector3(0, 1.45, 0)), inCF, 3);
label('Magnetic equator', 'Dip 0°', C.amber, () => MG.localToWorld(new T.Vector3(0, 0, MGR + 0.2)), () => inC() && S.view === 'earth', 4);
const lbSpot = label('We fly here', '', C.mag, () => mSpot.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.3, 0)), inCF, 2);

/* ---------- Lauf ---------- */
let CMR = null, cmpLast = null;
function cmpRecompute() { CMR = cmpRun(S.cmp, S.hemi, S.mlat); }
const cmpAt = t => { const R = CMR.R, k = clamp(Math.round(t / 0.05), 0, R.length - 1); return R[k]; };
const _qy = new T.Quaternion(), _qt = new T.Quaternion(), _qd = new T.Quaternion();
function cmpPlace() {
  const r = cmpAt(S.t);
  cmpLast = r;
  MG.visible = S.view !== 'compass'; BF.visible = DIPN.visible = S.view !== 'compass';
  setAtt(CH, r.hd - 90, 0, r.bank);
  // Magnetsystem: Kurs der Rose = Fehler, Neigung = Rest-Inklination (Nordende leicht tief) + Auslenkung durch die Beschleunigung
  const res = clamp(CMR.dip * 0.05, -4, 4) * DEG;
  _qy.setFromAxisAngle(new T.Vector3(0, 1, 0), r.err * DEG);
  _qd.setFromAxisAngle(new T.Vector3(1, 0, 0), -res);
  const k = 0.55, aW = new T.Vector3(r.aE, 0, -r.aN), d1 = new T.Vector3(-aW.x * k, -9.81, -aW.z * k).normalize();
  _qt.setFromUnitVectors(new T.Vector3(0, -1, 0), d1);
  MA.quaternion.copy(_qt).multiply(_qy).multiply(_qd);
  // Erdfeld: nach Norden (−z) und, im Norden, nach unten
  const I = CMR.dip * DEG, L = 2.5, dir = new T.Vector3(0, -Math.sin(I), -Math.cos(I));
  bA.set(dir.clone().multiplyScalar(-L * 0.35), dir, L); bA.userData.tip = dir.clone().multiplyScalar(L * 0.6);
  hA.set(new T.Vector3(0, 0, 0), new T.Vector3(0, 0, -1), Math.cos(I) * L * 0.85 + 0.01);
  zA.set(new T.Vector3(0, 0, 0), new T.Vector3(0, -Math.sign(I) || -1, 0), Math.abs(Math.sin(I)) * L * 0.85 + 0.01);
  dipNeedle.rotation.x = -I; // freie Nadel: Nordende (−z) zeigt um I nach unten
  setLabel(lbDip, 'Free magnet', `Dips ${Math.abs(Math.round(CMR.dip))}° ${CMR.dip >= 0 ? 'north end down' : 'south end down'}`);
  setLabel(lbH, 'H', 'Horizontal part: steers the compass'); setLabel(lbZ, 'Z', CMR.dip >= 0 ? 'Vertical part, down in the north: causes the errors' : 'Vertical part, up in the south: causes the errors');
  // Ort auf der kleinen Erdkugel (Meridian zum Betrachter)
  const ml = (S.hemi === 'S' ? -1 : 1) * S.mlat * DEG; mSpot.position.set(0, Math.sin(ml) * MGR, Math.cos(ml) * MGR);
  setLabel(lbSpot, 'We fly here', `Magnetic latitude ${S.mlat}° ${S.hemi} · dip ${Math.abs(Math.round(CMR.dip))}°`);
}
