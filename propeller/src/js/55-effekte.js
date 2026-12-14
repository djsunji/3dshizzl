// Einflüsse des Propellers beim Start: Cessna auf einer echten Piste, Startlauf, Rotation und Steigflug. Vier Effekte mit Pfeilen:
// Drehmoment-Rückwirkung (Rollen, linkes Rad stärker belastet), Propellerdrall (Luft trifft das Seitenleitwerk links),
// P-Faktor (absteigendes Blatt rechts zieht mehr) und Kreiselwirkung (beim Anheben der Nase Gieren nach rechts).
// Das Flugzeug bleibt im Bild; der Boden (Piste, Markierungen, Lichter, Bäume, Hallen) läuft mit der echten Geschwindigkeit
// nach hinten und fällt beim Steigen ab. So sieht man Rollen, Abheben und Steigen wie von einem Begleitflugzeug aus.
const GE = group(scene);
const GND = group(GE);                     // Boden: bewegt sich gegen das Flugzeug
const ACF = group(GE);                     // Flugzeug: Lage über der Piste (dreht um die Haupträder)
const FXC = { torque: '#7c3aed', slip: '#1d6fe0', pf: '#e8590c', gyro: '#16a34a', total: '#d6246e' };

/* ---------- Boden ---------- */
const RWY = { th: -70, L: 1000, W: 23 };   // Schwelle 70 m hinter dem Startpunkt, Piste 1000 × 23 m
// Rechtecke in der Ebene y (x0, x1, z0, z1) als eine Geometrie, Oberseite nach oben. Lange Rechtecke werden in Stücke
// von höchstens 20 m geteilt: riesige Dreiecke rechnen die Tiefe ungenau, dann scheint das Gras durch die Piste (Flackern).
function quadsGeo(rects, y) {
  const pos = [], idx = [], Q = [];
  rects.forEach(([x0, x1, z0, z1]) => { const nx = Math.ceil((x1 - x0) / 20), nz = Math.ceil((z1 - z0) / 20); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) Q.push([x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * j / nz, z0 + (z1 - z0) * (j + 1) / nz]); });
  Q.forEach(([x0, x1, z0, z1], i) => { const b = i * 4; pos.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1); idx.push(b, b + 2, b + 1, b, b + 3, b + 2); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
// Asphalt: weiches Rauschen, keine Einzelpixel (die flimmern beim Bewegen)
const rwTex = canvasTex(512, 512);
{
  const { g, t } = rwTex; g.fillStyle = '#5b6067'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) { const r = 3 + rnd() * 10, x = rnd() * 512, y = rnd() * 512, gr = g.createRadialGradient(x, y, 0, x, y, r); const c = rnd() < 0.5 ? '255,255,255' : '0,0,0'; gr.addColorStop(0, `rgba(${c},${0.03 + rnd() * 0.03})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  // Reifenabrieb in der Mitte (Längsspuren)
  for (let i = 0; i < 40; i++) { const y = 256 + (rnd() - 0.5) * 150, h = 2 + rnd() * 5; g.fillStyle = `rgba(20,22,26,${0.04 + rnd() * 0.05})`; g.fillRect(0, y, 512, h); }
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(RWY.L / 23, 1);
}
// Boden matt (Lambert): keine Spiegelung der Umgebung, die sonst als helle und dunkle Flecken über die Piste wandert
const mLam = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: lin(c) }, o));
const RW = new T.Mesh(new T.PlaneGeometry(RWY.L, RWY.W, 50, 1), mLam('#ffffff', { map: rwTex.t, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
RW.rotation.x = -Math.PI / 2; RW.position.set(RWY.th + RWY.L / 2, 0, 0); GND.add(RW);
// Gras mit Mähstreifen quer zur Piste: zeigt deutlich, wie schnell der Boden vorbeizieht
const grassTex = canvasTex(512, 512);
{
  const { g, t } = grassTex; g.fillStyle = '#7a9a55'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(40,70,20,.14)'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 900; i++) { const r = 6 + rnd() * 26, x = rnd() * 512, y = rnd() * 512, gr = g.createRadialGradient(x, y, 0, x, y, r); const c = rnd() < 0.5 ? '40,70,20' : '190,210,140'; gr.addColorStop(0, `rgba(${c},${0.06 + rnd() * 0.08})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(160, 160);   // 6000 m / 160 = 37,5 m je Streifenpaar
}
// Gras 15 cm tiefer als die Piste und in 50-m-Felder geteilt: so gewinnt die Piste in der Tiefe immer (kein Flackern)
const GRASS = new T.Mesh(new T.PlaneGeometry(6000, 6000, 120, 120), mLam('#ffffff', { map: grassTex.t }));
GRASS.rotation.x = -Math.PI / 2; GRASS.position.set(600, -0.15, 0); GND.add(GRASS);
// Rollweg zur Abstellfläche mit den Hallen
const TWY = new T.Mesh(quadsGeo([[-48, -30, 11.5, 62], [-120, 40, 62, 95]], 0.0), RW.material); GND.add(TWY);
// Markierungen (weiss): Schwellen, Kennziffern, Mittellinie, Randlinien, Zielpunkt, Aufsetzzone
const markM = mLam('#f2f2ea', { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
{
  const th = RWY.th, end = RWY.th + RWY.L, R = [];
  R.push([th, end, 10.6, 11.5], [th, end, -11.5, -10.6]);                                    // Randlinien
  for (const [a, b] of [[1.5, 3], [4.5, 6], [7.5, 9]]) { R.push([th + 6, th + 36, a, b], [th + 6, th + 36, -b, -a], [end - 36, end - 6, a, b], [end - 36, end - 6, -b, -a]); }  // Schwellen
  for (let x = th + 60; x + 30 < end - 60; x += 50) R.push([x, x + 30, -0.45, 0.45]);          // Mittellinie: 30 m Strich, 20 m Lücke
  for (const x of [th + 300, end - 345]) R.push([x, x + 45, 2.5, 6.5], [x, x + 45, -6.5, -2.5]);   // Zielpunkt
  for (const x of [th + 150, th + 450, end - 172, end - 472]) for (const [a, b] of [[2.5, 3.4], [4.4, 5.3]]) R.push([x, x + 22, a, b], [x, x + 22, -b, -a]);  // Aufsetzzone
  GND.add(new T.Mesh(quadsGeo(R, 0.012), markM));
  // Kennziffern: von der Anflugseite lesbar
  const num = (txt, x, flip) => {
    const c = canvasTex(256, 384); c.g.clearRect(0, 0, 256, 384); c.g.fillStyle = '#f2f2ea'; c.g.font = '700 300px "Barlow Condensed", "Inter", sans-serif'; c.g.textAlign = 'center'; c.g.textBaseline = 'middle'; c.g.fillText(txt, 128, 200); c.t.needsUpdate = true;
    const m = new T.Mesh(new T.PlaneGeometry(6, 9), mLam('#ffffff', { map: c.t, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; const gY = group(GND, [x, 0.012, 0]); gY.rotation.y = flip ? Math.PI / 2 : -Math.PI / 2; gY.add(m);
  };
  num('09', th + 46, false); num('27', end - 46, true);
}
// Pistenrandlichter alle 60 m, grüne Schwellenlichter
{
  const pole = new T.CylinderGeometry(0.06, 0.08, 0.35, 8), head = new T.SphereGeometry(0.11, 10, 8), poleM = mStd('#9aa3ad', { metalness: 0.6, roughness: 0.4 });
  const ps = []; for (let x = RWY.th; x <= RWY.th + RWY.L + 0.1; x += 60) for (const z of [-12.6, 12.6]) ps.push([x, z, 0]);
  for (let z = -10.5; z <= 10.6; z += 3) ps.push([RWY.th - 1, z, 1]), ps.push([RWY.th + RWY.L + 1, z, 2]);
  const P = new T.InstancedMesh(pole, poleM, ps.length); GND.add(P);
  const cols = [mStd('#fffbe8', { emissive: '#fff4c8', emissiveIntensity: 0.9 }), mStd('#38d16a', { emissive: '#38d16a', emissiveIntensity: 0.9 }), mStd('#ff4a4a', { emissive: '#ff4a4a', emissiveIntensity: 0.9 })];
  const H = cols.map((m, k) => { const h = new T.InstancedMesh(head, m, ps.filter(q => q[2] === k).length); GND.add(h); h.n = 0; return h; });
  const o = new T.Object3D(); ps.forEach(([x, z, k], i) => { o.position.set(x, 0.17, z); o.updateMatrix(); P.setMatrixAt(i, o.matrix); o.position.y = 0.38; o.updateMatrix(); H[k].setMatrixAt(H[k].n++, o.matrix); });
}
// Bäume beidseits (Kegel und Kugeln), Hallen beim Rollweg, Windsack
{
  const cone = new T.ConeGeometry(2.6, 9, 7), ball = new T.SphereGeometry(3.4, 9, 7), trunk = new T.CylinderGeometry(0.25, 0.35, 3, 6);
  const cM = mLam('#3f6234'), bM = mLam('#56793f'), tM = mLam('#5b4633');
  const L = []; for (let x = -500; x < 2200; x += 9 + rnd() * 14) { const side = rnd() < 0.5 ? 1 : -1, z = side * (75 + rnd() * 120 + (side > 0 && x < 60 && x > -140 ? 60 : 0)); L.push([x, z, 0.7 + rnd() * 0.7, rnd() < 0.55]); }
  const C = new T.InstancedMesh(cone, cM, L.length), B = new T.InstancedMesh(ball, bM, L.length), TR = new T.InstancedMesh(trunk, tM, L.length); GND.add(C, B, TR);
  const o = new T.Object3D(), hide = new T.Matrix4().makeScale(0, 0, 0);
  L.forEach(([x, z, s, isCone], i) => {
    o.position.set(x, 1.5 * s, z); o.scale.set(s, s, s); o.rotation.set(0, rnd() * TAU, 0); o.updateMatrix(); TR.setMatrixAt(i, o.matrix);
    o.position.y = (isCone ? 7 : 5.6) * s; o.updateMatrix(); (isCone ? C : B).setMatrixAt(i, o.matrix); (isCone ? B : C).setMatrixAt(i, hide);
  });
  const hallM = mStd('#d9dde2', { roughness: 0.7, metalness: 0.2 }), doorM = mStd('#5d6773', { roughness: 0.6, metalness: 0.3 });
  for (const [x, w] of [[-95, 34], [-50, 26]]) {
    const h = group(GND, [x, 0, 112]); const body = new T.Mesh(new T.BoxGeometry(w, 7, 28), hallM); body.position.y = 3.5; h.add(body);
    const roof = new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, 28, 24, 1, false, -Math.PI / 2, Math.PI), hallM); roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1, 0.28); roof.position.y = 7; h.add(roof);
    const door = new T.Mesh(new T.PlaneGeometry(w * 0.8, 6), doorM); door.position.set(0, 3, -14.02); door.rotation.y = Math.PI; h.add(door);
  }
  const ws = group(GND, [RWY.th + 40, 0, -30]); ws.add(mesh(new T.CylinderGeometry(0.06, 0.08, 6, 8), mStd('#b9c2cf', { metalness: 0.6 }), null, [0, 3, 0]));
  const sock = mesh(new T.CylinderGeometry(0.45, 0.2, 3, 12, 1, true), mStd('#ff7a1a', { side: T.DoubleSide, roughness: 0.6 }), ws, [-1.5, 5.8, 0], [0, 0, Math.PI / 2 + 0.15]);
  // Hügel weit weg (im Dunst)
  const hillM = mLam('#7d9168');
  for (const [x, z, r, h] of [[2600, -900, 700, 160], [3200, 400, 900, 220], [1800, 1400, 600, 120], [-1200, -1500, 800, 180], [600, -2200, 900, 260], [-900, 1800, 700, 150]]) {
    const m = new T.Mesh(new T.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI / 2), hillM); m.scale.set(r, h, r * 0.8); m.position.set(x, -2, z); GND.add(m);
  }
}
// Schatten unter dem Flugzeug: zeigt, ob es noch rollt oder schon fliegt
const shTex = canvasTex(256, 256);
{ const { g, t } = shTex; const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.55, 'rgba(0,0,0,.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.encoding = T.LinearEncoding; }
const SHADOW = new T.Mesh(new T.PlaneGeometry(8.6, 11.6), new T.MeshBasicMaterial({ map: shTex.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
SHADOW.rotation.x = -Math.PI / 2; GE.add(SHADOW);
const FOG = new T.Fog(0xf3f7fc, 350, 2600);
const themeGround = d => { RW.material.color.setHex(d ? 0x8b93a3 : 0xffffff); GRASS.material.color.setHex(d ? 0x7f8ea6 : 0xffffff); FOG.color.set(TH.bg); };
themeHooks.push(themeGround);

/* ---------- Weg und Höhe: echte Strecke aus der Fahrt, Höhe aus der Steigrate ---------- */
const FXP = (() => { const d = 0.05, X = [0], H = [0]; for (let t = d; t <= FX.T + d; t += d) { const s = fxState(t - d / 2); X.push(X[X.length - 1] + s.kt * KT * d); H.push(fxState(t).alt * 0.3048); } return { d, X, H }; })();
function fxPos(t) { const i = clamp(t / FXP.d, 0, FXP.X.length - 1.001), k = Math.floor(i), u = i - k; return { x: lerp(FXP.X[k], FXP.X[k + 1], u), h: lerp(FXP.H[k], FXP.H[k + 1], u) }; }

/* ---------- Lage des Flugzeugs: dreht um die Haupträder ---------- */
const W0 = C1.WHEEL, PMAIN = V(W0.mx, W0.my - W0.mr, 0);
function acPose(pitchDeg) {
  const th = (pitchDeg * DEG), st = C1.STANCE, q = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), th);
  const g0 = PMAIN.clone().applyAxisAngle(V(0, 0, 1), st);                 // Hauptrad am Boden bei Stand
  const p = PMAIN.clone().applyQuaternion(q);
  return { rot: th, pos: V(-p.x + g0.x, -p.y, 0) };
}
// Pfeile
function curved(color, R, r) {
  const g = new T.Group(), mat = mStd(color, { roughness: 0.4, emissive: new T.Color(color), emissiveIntensity: 0.3 });
  const tor = new T.Mesh(new T.TorusGeometry(R, r, 8, 48, 1), mat), cone = new T.Mesh(new T.ConeGeometry(r * 2.8, r * 7, 16), mat);
  g.add(tor, cone); g.userData = { tor, cone, R, r, mat, a: 1 };
  g.set = span => { const s = Math.sign(span) || 1, a = Math.abs(span); g.visible = a > 0.02; if (Math.abs(a - g.userData.a) > 0.004) { tor.geometry.dispose(); tor.geometry = new T.TorusGeometry(R, r, 8, 48, a); g.userData.a = a; } tor.rotation.z = s > 0 ? 0 : -a; const e = s > 0 ? a : -a; cone.position.set(Math.cos(e) * R, Math.sin(e) * R, 0); cone.rotation.z = e + (s > 0 ? 0 : Math.PI); };
  return g;
}
// Gieren: ein dicker Bogen um die Hochachse (beim Schwerpunkt) über dem Flugzeug; die Spitze zeigt, wohin die Nase schwenkt
const YAWG = group(ACF, [-0.9, 1.75, 0]);
const TOTA = curved(FXC.total, 2.6, 0.06); TOTA.rotation.x = -Math.PI / 2; YAWG.add(TOTA);
const ROLLA = curved(FXC.torque, 0.55, 0.028); ROLLA.rotation.y = Math.PI / 2; group(ACF).add(ROLLA);
const WHEELA = arrow(FXC.torque, 0.02); ACF.add(WHEELA);
const FINA = arrow(FXC.slip, 0.022); ACF.add(FINA);
const PFL = arrow(FXC.pf, 0.02), PFR = arrow(FXC.pf, 0.02); ACF.add(PFL, PFR);
const GYA = arrow(FXC.gyro, 0.022); ACF.add(GYA);
// Propellerdrall: Punkte schrauben sich um den Rumpf nach hinten
const SLIPD = []; const slipM = new T.MeshBasicMaterial({ color: lin('#5f9fff'), transparent: true, opacity: 0.9 });
for (let a = 0; a < 6; a++) for (let k = 0; k < 28; k++) { const d = new T.Mesh(new T.SphereGeometry(0.028, 8, 6), slipM); d.userData = { a: a / 6 * TAU, u: k / 28 }; ACF.add(d); SLIPD.push(d); }
let FINLOC = null;                       // Mitte des Seitenleitwerks im Flugzeug-System

/* ---------- Lauf ---------- */
let fxLast = null, fxAng = 0, fxTot = 0;
const fxOn = k => S.fx === 'all' ? FXON[k] : S.fx === k;
const FXON = { torque: true, slip: true, pf: true, gyro: true };
function fxPlace(dt) {
  const P = fxParts(S.t, S.dir), s = P.s; fxLast = P;
  const pose = acPose(C1.STANCE / DEG + (s.pitch - 3.5)), g = fxPos(S.t);
  CRAFT.position.set(0, 0, 0); CRAFT.rotation.z = 0;
  ACF.position.copy(pose.pos); ACF.quaternion.setFromAxisAngle(V(0, 0, 1), pose.rot);
  if (!FINLOC) { ACF.updateWorldMatrix(true, true); const fin = CRAFT.getObjectByName('fin'); if (fin) FINLOC = ACF.worldToLocal(new T.Box3().setFromObject(fin).getCenter(V())); }
  // Boden läuft nach hinten und fällt beim Steigen ab
  GND.position.set(-g.x, -g.h, 0);
  const cgW = ACF.localToWorld(V(-0.9, 0, 0));
  SHADOW.position.set(cgW.x - 0.2, -g.h + 0.03, 0); SHADOW.material.opacity = 0.9 * Math.exp(-g.h / 22); SHADOW.scale.setScalar(1 + g.h / 60);
  // Propeller
  const k = S.dir === 'ccw' ? -1 : 1; SPIN_B.scale.z = k;
  if (S.play) fxAng += dt * TAU * 0.25 * (0.4 + s.thr);
  SPIN_B.rotation.x = fxAng; PROPB.setPitch(0); PROPB.setFlat(false);
  // Gieren gesamt (+ = Nase nach links)
  const tot = (fxOn('torque') ? P.torque * 0.5 : 0) + (fxOn('slip') ? P.slip : 0) + (fxOn('pf') ? P.pf : 0) + (fxOn('gyro') ? P.gyro : 0); fxTot = tot;
  TOTA.visible = Math.abs(tot) > 0.05; if (TOTA.visible) TOTA.set(Math.sign(tot) * clamp(Math.abs(tot) * 0.5, 0.35, 0.75));
  // Drehmoment: Rollpfeil gegen die Drehrichtung, linkes Hauptrad stärker belastet (am Boden)
  ROLLA.parent.position.set(C1.PROPX + 0.42, 0, 0); ROLLA.visible = fxOn('torque') && P.torque * k > 0.05; if (ROLLA.visible) { ROLLA.set(k * (0.6 + Math.abs(P.torque))); }
  WHEELA.visible = fxOn('torque') && !s.air && Math.abs(P.torque) > 0.05;
  if (WHEELA.visible) WHEELA.set(V(W0.mx, W0.my + 0.55, -k * W0.mz), V(0, -1, 0), 0.4 * Math.abs(P.torque) + 0.1);
  // Drall trifft das Seitenleitwerk von links (Rechtsdreher): Kraft nach rechts am Heck
  FINA.visible = fxOn('slip') && Math.abs(P.slip) > 0.05 && !!FINLOC;
  if (FINA.visible) FINA.set(V(FINLOC.x, FINLOC.y, -k * 0.55), V(0, 0, k), 0.35 + 0.4 * Math.abs(P.slip));
  // P-Faktor: Schub rechts (absteigendes Blatt) grösser als links
  const pf = Math.abs(P.pf); PFL.visible = PFR.visible = fxOn('pf') && pf > 0.03;
  if (PFL.visible) { PFL.set(V(C1.PROPX + 0.1, 0, -k * 0.62), V(1, 0, 0), 0.5 - pf * 0.35); PFR.set(V(C1.PROPX + 0.1, 0, k * 0.62), V(1, 0, 0), 0.5 + pf * 0.6); }
  // Kreisel: Nase hebt sich, die Kraft wirkt 90° später in Drehrichtung: Gieren nach rechts
  GYA.visible = fxOn('gyro') && Math.abs(P.gyro) > 0.03;
  if (GYA.visible) GYA.set(V(C1.PROPX + 0.15, 0.0, 0), V(0, 0, k), 0.4 + Math.abs(P.gyro) * 0.5);
  // Drall-Punkte
  for (const d of SLIPD) {
    if (S.play) d.userData.u = (d.userData.u + dt * 0.25 * (0.4 + s.thr)) % 1;
    const u = d.userData.u, x = C1.PROPX - u * 6.4, a = d.userData.a + k * u * TAU * 0.9, rr = lerp(0.85, 0.62, Math.min(1, u * 1.6));
    d.position.set(x, 0.12 + Math.cos(a) * rr + u * 0.25, Math.sin(a) * rr);
    d.visible = S.flow && fxOn('slip') && S.mode === 'fx' && s.thr > 0.2;
  }
  dirty = true;
}
/* ---------- Beschriftungen ---------- */
const isF = () => S.mode === 'fx';
const acW2 = v => () => ACF.localToWorld(v.clone());
label('Torque reaction', 'rolls left', FXC.torque, acW2(V(C1.PROPX + 0.42, 0.62, 0)), () => isF() && ROLLA.visible, 3);
label('Left wheel pressed down', '', FXC.torque, () => ACF.localToWorld(V(W0.mx, W0.my + 1.0, -(S.dir === 'ccw' ? -1 : 1) * W0.mz)), () => isF() && WHEELA.visible && S.view !== 'above', 5);
label('Slipstream hits the fin', '', FXC.slip, () => FINLOC ? ACF.localToWorld(FINLOC.clone().add(V(0, 0.5, 0))) : V(), () => isF() && FINA.visible, 3);
label('P-factor', 'down-going blade pulls more', FXC.pf, acW2(V(C1.PROPX + 0.6, 0.1, (S.dir === 'ccw' ? -1 : 1) * 0.7)), () => isF() && PFR.visible, 2);
label('Gyroscopic precession', 'nose up → yaw', FXC.gyro, acW2(V(C1.PROPX + 0.2, 0.45, 0.4)), () => isF() && GYA.visible, 2);
const lbTot = label('Yaw', 'the nose swings', FXC.total, () => { const a = TOTA.userData.a, sg = fxTot < 0 ? -1 : 1; return YAWG.localToWorld(V(Math.cos(a) * 2.6, 0.25, -sg * Math.sin(a) * 2.6)); }, () => isF() && TOTA.visible, 1);
