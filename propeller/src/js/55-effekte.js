// Einflüsse des Propellers beim Start: Cessna auf der Piste, Startlauf, Rotation und Steigflug. Vier Effekte mit Pfeilen:
// Drehmoment-Rückwirkung (Rollen, linkes Rad stärker belastet), Propellerdrall (Luft trifft das Seitenleitwerk links),
// P-Faktor (absteigendes Blatt rechts zieht mehr) und Kreiselwirkung (beim Anheben der Nase Gieren nach rechts).
const GE = group(scene);
const ACF = group(GE);                     // Flugzeug: Lage über der Piste
const FXC = { torque: '#7c3aed', slip: '#1d6fe0', pf: '#e8590c', gyro: '#16a34a', total: '#d6246e' };

/* ---------- Piste und Gras ---------- */
const rwTex = canvasTex(1024, 256);
{
  const { g, t } = rwTex; g.fillStyle = '#4a4f55'; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(Math.random() * 1024, Math.random() * 256, 2, 2); }
  g.fillStyle = '#f1f1ea'; for (let x = 0; x < 1024; x += 256) g.fillRect(x + 40, 124, 150, 8);
  g.fillRect(0, 12, 1024, 5); g.fillRect(0, 239, 1024, 5);
  t.wrapS = T.RepeatWrapping; t.wrapT = T.ClampToEdgeWrapping; t.repeat.set(8, 1);
}
const RW = new T.Mesh(new T.PlaneGeometry(240, 23), new T.MeshStandardMaterial({ map: rwTex.t, roughness: 0.9 }));
RW.rotation.x = -Math.PI / 2; GE.add(RW);
const grassTex = canvasTex(256, 256);
{ const { g, t } = grassTex; g.fillStyle = '#6f8f4e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 6000; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(40,70,20,.25)' : 'rgba(170,200,120,.18)'; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 2); } t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(60, 60); }
const GRASS = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshStandardMaterial({ map: grassTex.t, roughness: 1 }));
GRASS.rotation.x = -Math.PI / 2; GRASS.position.y = -0.01; GE.add(GRASS);
const themeGround = d => { RW.material.color.setHex(d ? 0x6a7486 : 0xffffff); GRASS.material.color.setHex(d ? 0x56657c : 0xffffff); };
themeHooks.push(themeGround);

/* ---------- Lage des Flugzeugs: dreht um die Haupträder ---------- */
const W0 = C1.WHEEL, PMAIN = V(W0.mx, W0.my - W0.mr, 0);
function acPose(pitchDeg, alt) {
  const th = (pitchDeg * DEG), st = C1.STANCE, q = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), th);
  const g0 = PMAIN.clone().applyAxisAngle(V(0, 0, 1), st);                 // Hauptrad am Boden bei Stand
  const p = PMAIN.clone().applyQuaternion(q);
  return { rot: th, pos: V(-p.x + g0.x, -p.y + 0, 0).add(V(0, alt || 0, 0)) };
}
// Pfeile
function curved(color, R, r) {
  const g = new T.Group(), mat = mStd(color, { roughness: 0.4, emissive: new T.Color(color), emissiveIntensity: 0.3 });
  const tor = new T.Mesh(new T.TorusGeometry(R, r, 8, 48, 1), mat), cone = new T.Mesh(new T.ConeGeometry(r * 2.8, r * 7, 16), mat);
  g.add(tor, cone); g.userData = { tor, cone, R, r, mat };
  g.set = span => { const s = Math.sign(span) || 1, a = Math.abs(span); g.visible = a > 0.02; tor.geometry.dispose(); tor.geometry = new T.TorusGeometry(R, r, 8, 48, a); tor.rotation.z = s > 0 ? 0 : -a; const e = s > 0 ? a : -a; cone.position.set(Math.cos(e) * R, Math.sin(e) * R, 0); cone.rotation.z = e + (s > 0 ? 0 : Math.PI); };
  return g;
}
const YAW = { torque: curved(FXC.torque, 0.9, 0.025), slip: curved(FXC.slip, 1.15, 0.025), pf: curved(FXC.pf, 1.4, 0.025), gyro: curved(FXC.gyro, 1.65, 0.025), total: curved(FXC.total, 2.1, 0.045) };
const YAWG = group(ACF); Object.values(YAW).forEach(a => { a.rotation.x = -Math.PI / 2; YAWG.add(a); });
const ROLLA = curved(FXC.torque, 0.55, 0.028); ROLLA.rotation.y = Math.PI / 2; group(ACF).add(ROLLA);
const WHEELA = arrow(FXC.torque, 0.02); ACF.add(WHEELA);
const FINA = arrow(FXC.slip, 0.022); ACF.add(FINA);
const PFL = arrow(FXC.pf, 0.02), PFR = arrow(FXC.pf, 0.02); ACF.add(PFL, PFR);
const GYA = arrow(FXC.gyro, 0.022); ACF.add(GYA);
// Propellerdrall: Punkte schrauben sich um den Rumpf nach hinten
const SLIPD = []; const slipM = new T.MeshBasicMaterial({ color: lin('#5f9fff'), transparent: true, opacity: 0.9 });
for (let a = 0; a < 6; a++) for (let k = 0; k < 28; k++) { const d = new T.Mesh(new T.SphereGeometry(0.028, 8, 6), slipM); d.userData = { a: a / 6 * TAU, u: k / 28 }; ACF.add(d); SLIPD.push(d); }
let FINBOX = null;

/* ---------- Lauf ---------- */
let fxLast = null, fxDist = 0, fxAng = 0;
const fxOn = k => S.fx === 'all' ? FXON[k] : S.fx === k;
const FXON = { torque: true, slip: true, pf: true, gyro: true };
function fxPlace(dt) {
  if (!FINBOX) { CRAFT.updateWorldMatrix(true, true); const fin = CRAFT.getObjectByName('fin'); FINBOX = fin ? new T.Box3().setFromObject(fin) : null; }
  const P = fxParts(S.t, S.dir), s = P.s; fxLast = P;
  const pose = acPose(C1.STANCE / DEG + (s.pitch - 3.5), 0), altm = Math.min(30, s.alt * 0.25);
  CRAFT.position.set(0, 0, 0); CRAFT.rotation.z = 0;
  ACF.position.copy(pose.pos); ACF.quaternion.setFromAxisAngle(V(0, 0, 1), pose.rot);
  // Piste läuft unter dem Flugzeug nach hinten
  let along = 0; for (let tt = 0.125; tt < S.t; tt += 0.25) along += fxState(tt).kt * KT * 0.25 * 0.6;
  rwTex.t.offset.x = (along / 30) % 1; grassTex.t.offset.x = (along / 10) % 1;
  RW.position.y = -altm; GRASS.position.y = -altm - 0.01;
  // Propeller
  const k = S.dir === 'ccw' ? -1 : 1; SPIN_B.scale.z = k;
  if (S.play) fxAng += dt * TAU * 0.25 * (0.4 + s.thr);
  SPIN_B.rotation.x = fxAng; PROPB.setPitch(0); PROPB.setFlat(false);
  // Pfeile: Länge nach Anteil, Richtung nach Vorzeichen (+ = Nase nach links)
  const sc = 0.9;
  const show = (key, v) => { const a = YAW[key]; a.visible = fxOn(key) && Math.abs(v) > 0.03; if (a.visible) a.set(v * sc); };
  YAWG.position.set(-1.0, 1.35, 0);
  show('torque', 0); show('slip', P.slip); show('pf', P.pf); show('gyro', P.gyro);
  const tot = (fxOn('torque') ? P.torque * 0.5 : 0) + (fxOn('slip') ? P.slip : 0) + (fxOn('pf') ? P.pf : 0) + (fxOn('gyro') ? P.gyro : 0);
  YAW.total.visible = Math.abs(tot) > 0.03; if (YAW.total.visible) YAW.total.set(tot * 0.6);
  // Drehmoment: Rollpfeil gegen die Drehrichtung, linkes Hauptrad stärker belastet (am Boden)
  ROLLA.parent.position.set(C1.PROPX + 0.42, 0, 0); ROLLA.visible = fxOn('torque') && P.torque * k > 0.05; if (ROLLA.visible) { ROLLA.set(k * (0.6 + Math.abs(P.torque))); }
  WHEELA.visible = fxOn('torque') && !s.air && Math.abs(P.torque) > 0.05;
  if (WHEELA.visible) WHEELA.set(V(W0.mx, W0.my + 0.55, -k * W0.mz), V(0, -1, 0), 0.4 * Math.abs(P.torque) + 0.1);
  // Drall trifft das Seitenleitwerk von links (Rechtsdreher): Kraft nach rechts am Heck
  FINA.visible = fxOn('slip') && Math.abs(P.slip) > 0.05;
  if (FINA.visible && FINBOX) { const c = FINBOX.getCenter(V()); ACF.worldToLocal(c); FINA.set(V(c.x, c.y, -k * 0.55), V(0, 0, k), 0.35 + 0.4 * Math.abs(P.slip)); }
  // P-Faktor: Schub rechts (absteigendes Blatt) grösser als links
  const pf = Math.abs(P.pf); PFL.visible = PFR.visible = fxOn('pf') && pf > 0.03;
  if (PFL.visible) { PFL.set(V(C1.PROPX + 0.1, 0, -k * 0.62), V(1, 0, 0), 0.5 - pf * 0.35); PFR.set(V(C1.PROPX + 0.1, 0, k * 0.62), V(1, 0, 0), 0.5 + pf * 0.6); }
  // Kreisel: Nase hebt sich, die Kraft wirkt 90° später in Drehrichtung: Gieren nach rechts
  GYA.visible = fxOn('gyro') && Math.abs(P.gyro) > 0.03;
  if (GYA.visible) GYA.set(V(C1.PROPX + 0.15, 0.0, 0), V(0, 0, k), 0.4 + Math.abs(P.gyro) * 0.5);
  // Drall-Punkte
  for (const d of SLIPD) {
    if (S.play) d.userData.u = (d.userData.u + dt * 0.25 * (0.4 + s.thr)) % 1;
    // Sechs Stränge schrauben sich in Drehrichtung um den Rumpf nach hinten und ziehen sich zum Rumpf hin zusammen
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
label('Slipstream hits the fin', '', FXC.slip, () => { if (!FINBOX) return V(); const c = FINBOX.getCenter(V()); return c.add(V(0, 0.5, 0)); }, () => isF() && FINA.visible, 3);
label('P-factor', 'down-going blade pulls more', FXC.pf, acW2(V(C1.PROPX + 0.6, 0.1, (S.dir === 'ccw' ? -1 : 1) * 0.7)), () => isF() && PFR.visible, 2);
label('Gyroscopic precession', 'nose up → yaw', FXC.gyro, acW2(V(C1.PROPX + 0.2, 0.45, 0.4)), () => isF() && GYA.visible, 2);
const lbTot = label('Yaw', '', FXC.total, acW2(V(-1.0, 1.4, 0)), () => isF() && YAW.total.visible, 1);
