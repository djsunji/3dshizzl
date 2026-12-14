// Gleichgewichtsorgan: eine Person auf dem Drehstuhl (Bárány-Stuhl) und daneben das Innenohr stark vergrössert:
// drei Bogengänge mit Endolymphe und Kupula, darunter eine Macula der Otolithen mit Haarzellen, Gallertschicht und Otokonien.
// Masse in Metern; die Person schaut nach +x, links ist −z. Das gefühlte Bild der Person erscheint als rosa Geist.
const EAR = group(scene);
EAR.visible = false;
const SKIN = mStd('#e9c6a6', { roughness: 0.55, metalness: 0, transparent: true, opacity: 0.5, depthWrite: false });
const CLOTH = mStd('#38506e', { roughness: 0.7, metalness: 0 });
const CHAIRM = mStd('#2a2f37', { roughness: 0.55, metalness: 0.3 });
const PAD = mStd('#4a5160', { roughness: 0.85, metalness: 0 });
const GHOSTM = new T.MeshBasicMaterial({ color: lin('#ff5fa2'), transparent: true, opacity: 0.22, depthWrite: false });
const CAN_C = { yaw: '#1d6fe0', pitch: '#16a34a', roll: '#d6246e' };

/* ---------- Boden: Scheibe mit Strichen, Schienen für den Schlitten ---------- */
const FLOOR = (function () {
  const c = canvasTex(1024, 1024), g = c.g;
  g.fillStyle = '#c9d2dd'; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(40,60,90,.28)'; g.lineWidth = 3;
  for (let i = 0; i < 36; i++) { const a = i * TAU / 36; g.beginPath(); g.moveTo(512 + Math.cos(a) * 120, 512 + Math.sin(a) * 120); g.lineTo(512 + Math.cos(a) * 500, 512 + Math.sin(a) * 500); g.stroke(); }
  for (const r of [160, 300, 440]) { g.beginPath(); g.arc(512, 512, r, 0, TAU); g.stroke(); }
  const disc = mesh(new T.CircleGeometry(3.2, 72), new T.MeshStandardMaterial({ map: c.t, roughness: 0.9, metalness: 0, transparent: true }), EAR, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  // Schienen: Schwellen laufen unter dem stehenden Schlitten durch
  const rails = group(EAR);
  for (const z of [-0.32, 0.32]) mesh(new T.BoxGeometry(14, 0.05, 0.06), M.steel, rails, [0, 0.07, z]);
  const sl = new T.InstancedMesh(new T.BoxGeometry(0.16, 0.05, 0.95), mStd('#6b5a48', { roughness: 0.9 }), 24); rails.add(sl);
  const ground = mesh(new T.PlaneGeometry(14, 2.4), mStd('#b9c2cc', { roughness: 0.95 }), rails, [0, 0.005, 0], [-Math.PI / 2, 0, 0]);
  const m4 = new T.Matrix4();
  function place(x) { for (let i = 0; i < 24; i++) { let px = ((i * 0.6 - x) % 14.4 + 14.4) % 14.4 - 7.2; m4.makeTranslation(px, 0.03, 0); sl.setMatrixAt(i, m4); } sl.instanceMatrix.needsUpdate = true; }
  place(0);
  return { disc, rails, ground, place };
})();

/* ---------- Stuhl ---------- */
const CHAIR_G = group(EAR);           // dreht (Kurs) und kippt
const CHAIR_TILT = group(CHAIR_G);    // Kippen um eine Achse unter dem Sitz
const SLED = group(EAR);              // Wagen auf den Schienen
(function () {
  mesh(new T.CylinderGeometry(0.42, 0.48, 0.08, 48), CHAIRM, CHAIR_G, [0, 0.04, 0]);
  // rote Marke am Fuss: zeigt die Drehung
  mesh(new T.BoxGeometry(0.18, 0.02, 0.05), M.red, CHAIR_G, [0.38, 0.085, 0]);
  mesh(new T.CylinderGeometry(0.05, 0.05, 0.36, 20), M.steel, CHAIR_TILT, [0, 0.26, 0]);
  const seat = mesh(new T.BoxGeometry(0.5, 0.09, 0.5), PAD, CHAIR_TILT, [0.02, 0.48, 0]);
  mesh(new T.BoxGeometry(0.08, 0.72, 0.46), PAD, CHAIR_TILT, [-0.24, 0.88, 0]);
  mesh(new T.BoxGeometry(0.08, 0.2, 0.26), PAD, CHAIR_TILT, [-0.2, 1.32, 0]);
  for (const z of [-0.26, 0.26]) { mesh(new T.BoxGeometry(0.42, 0.05, 0.08), PAD, CHAIR_TILT, [0.02, 0.72, z]); mesh(new T.CylinderGeometry(0.015, 0.015, 0.2, 10), M.steel, CHAIR_TILT, [0.12, 0.61, z]); }
  mesh(new T.BoxGeometry(0.2, 0.03, 0.42), CHAIRM, CHAIR_TILT, [0.52, 0.12, 0]);
  mesh(new T.CylinderGeometry(0.015, 0.015, 0.4, 10), M.steel, CHAIR_TILT, [0.4, 0.3, 0], [0, 0, 0.9]);
  // Wagen
  mesh(new T.BoxGeometry(1.0, 0.08, 0.9), CHAIRM, SLED, [0, 0.14, 0]);
  for (const x of [-0.38, 0.38]) for (const z of [-0.32, 0.32]) mesh(new T.CylinderGeometry(0.06, 0.06, 0.05, 16), M.steel, SLED, [x, 0.1, z], [Math.PI / 2, 0, 0]);
})();

/* ---------- Person ---------- */
function buildPerson(mat, skin) {
  const P0 = group(null), cl = mat || CLOTH, sk = skin || SKIN;
  const cap = (r, l, m, pos, rot, sc) => { const o = mesh(new T.CapsuleGeometry(r, l, 6, 16), m, P0, pos, rot); if (sc) o.scale.set(...sc); return o; };
  cap(0.15, 0.3, cl, [0, 0.86, 0], null, [0.78, 1, 1.12]);
  for (const z of [-0.19, 0.19]) {
    mesh(new T.SphereGeometry(0.065, 20, 14), cl, P0, [0, 1.07, z]);
    cap(0.045, 0.2, cl, [0.02, 0.92, z * 1.08], [0, 0, 0.1]);
    cap(0.04, 0.24, sk, [0.16, 0.78, z * 1.08], [0, 0, Math.PI / 2]);
    cap(0.065, 0.34, cl, [0.22, 0.6, z * 0.55], [0, 0, Math.PI / 2]);
    cap(0.055, 0.36, cl, [0.48, 0.36, z * 0.55], [0, 0, -0.15]);
  }
  // Kopf an einem Gelenk am Hals (nickt)
  const neck = group(P0, [0, 1.16, 0]);
  mesh(new T.CylinderGeometry(0.045, 0.05, 0.1, 16), sk, neck, [0, 0.0, 0]);
  const head = mesh(new T.SphereGeometry(0.1, 40, 28), sk, neck, [0.01, 0.14, 0]); head.scale.set(1.0, 1.18, 0.82);
  const nose = mesh(new T.ConeGeometry(0.018, 0.045, 12), sk, neck, [0.112, 0.13, 0], [0, 0, -Math.PI / 2]);
  for (const z of [-0.035, 0.035]) mesh(new T.SphereGeometry(0.012, 12, 10), mat ? mat : mStd('#2a2f37', { roughness: 0.3 }), neck, [0.088, 0.165, z]);
  for (const z of [-0.083, 0.083]) { const e = mesh(new T.TorusGeometry(0.022, 0.008, 8, 20), sk, neck, [0.0, 0.135, z]); e.scale.set(0.8, 1.3, 1); }
  return { root: P0, neck, head, nose };
}
const PERSON = buildPerson();
CHAIR_TILT.add(PERSON.root);
PERSON.root.position.set(0.02, 0, 0);
// Innenohr in echter Grösse im Kopf (beide Seiten)
const EAR_SMALL = [];
for (const z of [-0.052, 0.052]) {
  const g = group(PERSON.neck, [-0.005, 0.135, z]);
  for (const [n, c] of [[[0, 1, 0], CAN_C.yaw], [[0, 0, 1], CAN_C.pitch], [[1, 0, 0], CAN_C.roll]]) {
    const r = mesh(new T.TorusGeometry(0.008, 0.0016, 6, 20), new T.MeshBasicMaterial({ color: lin(c) }), g);
    r.quaternion.setFromUnitVectors(V(0, 0, 1), V(...n));
  }
  EAR_SMALL.push(g);
}
// gefühlte Lage: rosa Geist der Person
const GHOST = buildPerson(GHOSTM, GHOSTM);
const GHOST_G = group(EAR); GHOST_G.add(GHOST.root); GHOST.root.position.set(0.02, 0, 0);
GHOST_G.renderOrder = 5;
// Kippachse 0,3 m über dem Boden (unter dem Sitz): Stuhl und Geist drehen um diesen Punkt
CHAIR_TILT.position.y = 0.3; CHAIR_TILT.children.forEach(c => { c.position.y -= 0.3; });
GHOST.root.position.y = -0.3;

/* ---------- Pfeile: wahre und gefühlte Drehung, Schwerkraft ---------- */
function arcArrow(color, r, y) {
  const g = group(EAR, [0, y, 0]), m = new T.MeshBasicMaterial({ color: lin(color), transparent: true, opacity: 0.9, depthWrite: false });
  const tube = mesh(new T.TorusGeometry(r, 0.012, 8, 64, 1), m, g, null, [Math.PI / 2, 0, 0]);
  const tip = mesh(new T.ConeGeometry(0.035, 0.09, 16), m, g);
  g.userData = { tube, tip, r, m };
  g.set = (rate) => {
    const a = clamp(Math.abs(rate) / 90, 0, 1) * 1.6 * Math.PI;
    g.visible = a > 0.08;
    if (!g.visible) return;
    tube.geometry.dispose(); tube.geometry = new T.TorusGeometry(r, 0.012, 8, 48, a);
    // Pfeil von 0 bis a; Rechtsdrehung (von oben im Uhrzeigersinn) = rate > 0
    const s = rate > 0 ? -1 : 1;
    tube.rotation.set(Math.PI / 2, 0, 0); tube.scale.set(1, s, 1);
    const ang = a * s, p = V(Math.cos(ang) * r, 0, Math.sin(ang) * r);
    tip.position.copy(p); tip.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.sin(ang), 0, Math.cos(ang)).multiplyScalar(s));
  };
  return g;
}
const ARC_REAL = arcArrow('#1d6fe0', 0.62, 0.2), ARC_FELT = arcArrow('#ff4f93', 0.32, 1.62);
const ARR_G = arrow('#7f8ea3', 0.012), ARR_F = arrow('#ff4f93', 0.012), ARR_A = arrow('#e8590c', 0.014);
EAR.add(ARR_G); EAR.add(ARR_F); EAR.add(ARR_A);

/* ---------- Innenohr vergrössert ---------- */
// Lage im Bild fest (links neben der Person); es dreht mit dem Kopf um Nick- und Rollachse, nicht mit dem Stuhl.
const IE = group(EAR, [0.0, 1.5, -1.05]);
IE.scale.setScalar(1.35);
const IE_IN = group(IE);
const BONE = new T.MeshPhysicalMaterial({ color: lin('#f3e7d3'), roughness: 0.35, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide, clearcoat: 0.6 });
const VEST = mesh(new T.SphereGeometry(0.075, 32, 20), BONE, IE_IN); VEST.scale.set(1.25, 0.8, 0.9);
const CAN = {};
(function () {
  const R0 = 0.16, tube = 0.018, gap = 26 * DEG;
  // Bogengänge: Gieren (waagrecht), Nicken (Längsebene), Rollen (Querebene). In Wirklichkeit stehen die senkrechten
  // Bogengänge etwa 45° schräg; hier zur Deutlichkeit in den Ebenen der Achsen.
  const DEF = { yaw: { n: V(0, 1, 0), u: V(-0.75, 0, -0.66) }, pitch: { n: V(0, 0, 1), u: V(-0.3, 0.95, 0) }, roll: { n: V(1, 0, 0), u: V(0, 0.75, -0.66) } };
  for (const k in DEF) {
    const d = DEF[k], n = d.n.clone().normalize(), u = d.u.clone().normalize(), v = n.clone().cross(u).normalize();
    const c = u.clone().multiplyScalar(R0 * 0.92);
    const pt = th => c.clone().addScaledVector(u, -Math.cos(th) * R0).addScaledVector(v, Math.sin(th) * R0);
    const pts = []; for (let i = 0; i <= 64; i++) pts.push(pt(gap + (TAU - 2 * gap) * i / 64));
    const curve = new T.CatmullRomCurve3(pts);
    const g = group(IE_IN);
    mesh(new T.TubeGeometry(curve, 96, tube, 14, false), BONE, g);
    const fl = new T.MeshStandardMaterial({ color: lin(CAN_C[k]), roughness: 0.4, transparent: true, opacity: 0.28, depthWrite: false, emissive: lin(CAN_C[k]), emissiveIntensity: 0.1 });
    mesh(new T.TubeGeometry(curve, 96, tube * 0.62, 10, false), fl, g);
    // Ampulle am einen Ende, darin die Kupula
    const thA = gap + 0.22, pa = pt(thA), ta = pt(thA + 0.01).sub(pa).normalize();
    const amp = mesh(new T.SphereGeometry(tube * 1.9, 20, 14), BONE, g, [pa.x, pa.y, pa.z]);
    const outw = pa.clone().sub(c).normalize(), tz = n.clone().cross(outw).normalize();
    // Kupula: dünne Haut quer im Gang, hängt von der Aussenwand zur Mitte; sie biegt sich um die Achse des Rings
    const cupP = group(g, [pa.x + outw.x * tube * 1.5, pa.y + outw.y * tube * 1.5, pa.z + outw.z * tube * 1.5]);
    cupP.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(n, outw, tz));
    const cupM = new T.MeshStandardMaterial({ color: lin('#fff1c9'), roughness: 0.5, transparent: true, opacity: 0.92, emissive: lin('#ffd76a'), emissiveIntensity: 0.2, side: T.DoubleSide });
    const cg = new T.BoxGeometry(tube * 2.6, tube * 3.0, 0.005); cg.translate(0, -tube * 1.5, 0);
    const cup = mesh(cg, cupM, cupP);
    // Endolymphe: Punkte im Gang
    const N = 22, dots = new T.InstancedMesh(new T.SphereGeometry(tube * 0.42, 10, 8), new T.MeshBasicMaterial({ color: lin(CAN_C[k]) }), N); g.add(dots);
    CAN[k] = { g, n, u, v, c, pt, gap, fl, cup, cupP, amp, dots, N, R0 };
  }
})();
// Nerv vom Ohr weg (Gleichgewichtsnerv)
pipe([[0.02, -0.03, 0.04], [0.02, -0.11, 0.09], [-0.02, -0.2, 0.14]], 0.007, mStd('#f2c21a', { roughness: 0.5 }), IE_IN);

/* ---------- Macula der Otolithen, vergrössert ---------- */
const OTO = group(EAR, [0.0, 0.98, -1.05]);
const OTO_IN = group(OTO);
const OTOM = (function () {
  const W = 0.34, Dp = 0.22;
  mesh(new T.BoxGeometry(W, 0.025, Dp), mStd('#e8b4a0', { roughness: 0.6 }), OTO_IN, [0, -0.0125, 0]);
  const hairs = [], hm = mStd('#c76a6a', { roughness: 0.5 }), tm = mStd('#7a4a9a', { roughness: 0.5 });
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
    const h = group(OTO_IN, [-W / 2 + 0.025 + i * (W - 0.05) / 8, 0, -Dp / 2 + 0.025 + j * (Dp - 0.05) / 5]);
    mesh(new T.CylinderGeometry(0.008, 0.01, 0.03, 10), hm, h, [0, 0.015, 0]);
    const tuft = mesh(new T.CylinderGeometry(0.002, 0.003, 0.03, 6), tm, h, [0, 0.045, 0]);
    hairs.push({ h, tuft });
  }
  const gel = mesh(new T.BoxGeometry(W - 0.01, 0.03, Dp - 0.01), new T.MeshStandardMaterial({ color: lin('#7fcdb4'), transparent: true, opacity: 0.6, roughness: 0.3, depthWrite: false }), OTO_IN, [0, 0.06, 0]);
  const cry = new T.InstancedMesh(new T.OctahedronGeometry(0.0055, 0), mStd('#ffffff', { roughness: 0.2, metalness: 0.1 }), 260);
  let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  for (let i = 0; i < 260; i++) { e.set(rnd() * 3, rnd() * 3, rnd() * 3); q.setFromEuler(e); m4.compose(V(-W / 2 + 0.02 + rnd() * (W - 0.04), 0.017 + rnd() * 0.006, -Dp / 2 + 0.02 + rnd() * (Dp - 0.04)), q, V(1, 1.6, 1)); cry.setMatrixAt(i, m4); }
  gel.add(cry);
  return { hairs, gel, W, Dp };
})();
const OTO_ARR = arrow('#ff4f93', 0.008); OTO.add(OTO_ARR);
const LEADS = (function () {
  const m = new T.LineDashedMaterial({ color: lin('#7f8ea3'), dashSize: 0.03, gapSize: 0.02, transparent: true, opacity: 0.8 });
  const g = new T.BufferGeometry().setFromPoints([V(), V()]), l = new T.Line(g, m); EAR.add(l);
  return { l, g };
})();

/* ---------- Stellen ---------- */
const qTmp = new T.Quaternion(), eTmp = new T.Euler();
// Lage aus R (NED, Grad) für ein Objekt mit x nach vorn, y nach oben, z nach rechts
function setAtt(o, psi, th, ph) { o.rotation.set(ph * DEG, -psi * DEG, th * DEG, 'YZX'); }
function placeEar(p, dt) {
  const sled = S.ear === 'accel';
  FLOOR.disc.visible = !sled; FLOOR.rails.visible = sled; SLED.visible = sled;
  if (sled) FLOOR.place(p.x || 0);
  CHAIR_G.position.y = sled ? 0.18 : 0;
  GHOST_G.position.y = CHAIR_G.position.y + 0.3;
  setAtt(CHAIR_G, p.chair || 0, 0, 0);
  // Kippen um die Achse unter dem Sitz
  CHAIR_TILT.rotation.set(0, 0, (p.th || 0) * DEG);
  PERSON.neck.rotation.z = -(p.head || 0) * DEG;
  // Geist: gefühlte Lage (Kurs, Nicken, Rollen), Kopf wie wahr
  GHOST_G.visible = S.felt;
  setAtt(GHOST_G, p.fpsi, p.fth, p.fph);
  GHOST.neck.rotation.z = PERSON.neck.rotation.z;
  // Drehung um die Senkrechte: wahr (unten) und gefühlt (über dem Kopf)
  ARC_REAL.set(p.rate || 0); ARC_REAL.position.y = 0.16 + CHAIR_G.position.y;
  ARC_FELT.set(S.felt ? p.pA[2] : 0); ARC_FELT.position.y = 1.66 + CHAIR_G.position.y;
  // Innenohr folgt dem Kopf in Nicken und Rollen (nicht dem Kurs)
  const qh = new T.Quaternion().setFromEuler(eTmp.set((p.ph || 0) * DEG, 0, ((p.th || 0) - (p.head || 0)) * DEG, 'YZX'));
  IE_IN.quaternion.copy(qh); OTO_IN.quaternion.copy(qh);
  // Bogengänge: Endolymphe bleibt zurück, Kupula biegt sich (Ausschlag ∝ Ausgang c), Farbe zeigt das Signal an den Nerv
  const ax = { roll: 0, pitch: 1, yaw: 2 };
  const m4 = new T.Matrix4();
  for (const k in CAN) {
    const C = CAN[k], i = ax[k], cc = p.c[i], sig = Math.abs(p.p[i]);
    // Drehung um die Achse des Rings (im Bild): Gieren zeigt im Rechenkern nach unten, im Bild nach oben
    const w3 = k === 'yaw' ? -cc : cc;
    // Die Flüssigkeit bleibt gegenüber dem Gang zurück und drückt die Kupula in ihre Laufrichtung
    C.cup.rotation.set(-clamp(w3 / 90, -1, 1) * 0.9, 0, 0);
    C.fl.emissiveIntensity = 0.1 + clamp(sig / 30, 0, 1) * 1.4; C.fl.opacity = 0.28 + clamp(sig / 30, 0, 1) * 0.45;
    const off = w3 / 90 * 0.12;
    for (let j = 0; j < C.N; j++) {
      let s = ((j + 0.5) / C.N + off) % 1; if (s < 0) s += 1;
      const pp = C.pt(C.gap + 0.05 + (TAU - 2 * C.gap - 0.1) * s); m4.makeTranslation(pp.x, pp.y, pp.z); C.dots.setMatrixAt(j, m4);
    }
    C.dots.instanceMatrix.needsUpdate = true;
  }
  // Otolithen: Gallertschicht gleitet in Richtung der gefühlten «Unterseite» (Schwerkraft samt Beschleunigung)
  const sx = -Math.sin((p.otoTh || 0) * DEG), sz = Math.sin((p.otoPh || 0) * DEG);
  OTOM.gel.position.set(sx * 0.05, 0.06, sz * 0.05);
  for (const h of OTOM.hairs) h.tuft.rotation.set(sz * 0.9, 0, -sx * 0.9);
  // Pfeile an der Person: Schwerkraft (grau), Beschleunigung (orange), gefühlt «unten» (rosa)
  const head = PERSON.neck.getWorldPosition(V()).add(V(0, 0.15, 0));
  const accW = sled ? (p.acc || 0) : 0;
  ARR_G.set(head.clone().add(V(0.0, -0.05, 0.32)), V(0, -1, 0), 0.5); ARR_G.visible = S.ear === 'tilt' || sled;
  ARR_A.set(head.clone().add(V(0, 0.22, 0)), V(Math.sign(accW) || 1, 0, 0), Math.abs(accW) / 9.81 * 1.2); ARR_A.visible = sled && Math.abs(accW) > 0.01;
  // gefühlte Senkrechte: aus der gefühlten Lage
  const qF = new T.Quaternion().setFromEuler(eTmp.set((p.fph || 0) * DEG, 0, (p.fth || 0) * DEG, 'YZX')), qR = new T.Quaternion().setFromEuler(eTmp.set((p.ph || 0) * DEG, 0, (p.th || 0) * DEG, 'YZX'));
  const fdn = V(0, -1, 0).applyQuaternion(qF.clone().invert()).applyQuaternion(qR);
  ARR_F.set(head.clone().add(V(0, -0.05, 0.38)), fdn, 0.5); ARR_F.visible = S.felt && (S.ear === 'tilt' || sled);
  OTO_ARR.set(V(0, 0.16, 0), V(-Math.sin((p.otoTh || 0) * DEG), -Math.cos((p.otoTh || 0) * DEG), Math.sin((p.otoPh || 0) * DEG)).normalize(), 0.12); OTO_ARR.visible = S.felt && (Math.abs(p.otoTh || 0) > 1 || Math.abs(p.otoPh || 0) > 1);
  // Linie vom linken Ohr zum vergrösserten Innenohr
  const ep = EAR_SMALL[0].getWorldPosition(V()), lp = IE.getWorldPosition(V()).add(V(0, -0.02, 0.18));
  LEADS.g.setFromPoints([ep, lp]); LEADS.l.computeLineDistances();
}
