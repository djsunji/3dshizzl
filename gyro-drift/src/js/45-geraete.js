// Ort inst: offene Instrumente. di = Kurskreisel mit Kursrose am Ring und Breitenmutter, air = Horizont mit Luftklappen, elec = Horizont mit Libellenschaltern und Momentmotoren.
const ING = group(scene), glassM = new T.MeshPhysicalMaterial({ color: lin('#a9c3e2'), transparent: true, opacity: 0.13, roughness: 0.06, depthWrite: false, side: T.DoubleSide }), RI = 2.0;
const shadowI = mesh(new T.CircleGeometry(30, 72), new T.ShadowMaterial({ opacity: 0.2 }), ING, [0, -3.5, 0], [-Math.PI / 2, 0, 0]); shadowI.receiveShadow = true;
const glow = c => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.1, roughness: 0.4 });
// Luftteilchen als kleine Tropfen: Bahn p(u) für u 0…1
const AIRN = 90, airI = new T.InstancedMesh(new T.IcosahedronGeometry(0.045, 1), new T.MeshBasicMaterial({ color: lin('#7cc4ff'), transparent: true, opacity: 0.85 }), AIRN); airI.frustumCulled = false; ING.add(airI); const _m4 = new T.Matrix4();
function frameBox(par) { // Gestell: Grundplatte und Bügel, damit der Kreisel sichtbar gehalten ist
  mesh(new T.BoxGeometry(5.4, 0.18, 3.4), M.dark, par, [0, -3.35, 0]).receiveShadow = true; }

/* ---------- Kurskreisel ---------- */
const DIG = group(ING); frameBox(DIG); const DGY = makeGyro(DIG, RI), DI = {};
{ for (const x of [2.5, -2.5]) mesh(new T.CylinderGeometry(0.07, 0.07, 6.0, 16), M.brass, DIG, [x, -0.3, -1.4]).castShadow = true; mesh(new T.BoxGeometry(5.1, 0.12, 0.26), M.brass, DIG, [0, 2.72, -1.4]); mesh(new T.BoxGeometry(0.26, 0.12, 1.5), M.brass, DIG, [0, 2.72, -0.72]); mesh(new T.CylinderGeometry(0.09, 0.09, 0.6, 16), M.brass, DIG, [0, 2.42, 0]); mesh(new T.CylinderGeometry(0.09, 0.09, 0.95, 16), M.brass, DIG, [0, -2.72, 0]);
  // Rose: Trommel am äusseren Ring. Der Pilot schaut von hinten (−x) darauf, darum steht jede Zahl auf der Gegenseite ihres Kurses.
  const tx = canvasTex(4096, 256, (g, w, h) => { g.fillStyle = '#12161c'; g.fillRect(0, 0, w, h); for (let a = 0; a < 360; a += 5) { const x = (360 - a) / 360 * w; g.fillStyle = '#f4f7fa'; g.fillRect(x - 3, 0, a % 10 ? 5 : 8, a % 10 ? 44 : 78); if (a % 30 === 0) { const s = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || String(a / 10); g.font = '800 150px ' + FONT; g.textAlign = 'center'; g.fillStyle = a % 90 ? '#f4f7fa' : '#ffcc4d'; for (const q of [x, x - w]) g.fillText(s, q, 226); } } });
  tx.t.wrapS = T.RepeatWrapping; DI.card = mesh(new T.CylinderGeometry(2.42, 2.42, 0.62, 120, 1, true), new T.MeshStandardMaterial({ map: tx.t, roughness: 0.6, side: T.FrontSide }), DGY.outer, [0, -2.05, 0]); mesh(new T.CylinderGeometry(2.41, 2.41, 0.62, 120, 1, true), mStd('#3a424d', { roughness: 0.6, side: T.BackSide }), DGY.outer, [0, -2.05, 0]);
  for (const a of [0, 1, 2]) mesh(new T.BoxGeometry(2.4, 0.06, 0.12).translate(1.2, 0, 0), M.brass, DGY.outer, [0, -2.2, 0], [0, a * TAU / 3 + 0.5, 0]); mesh(new T.CylinderGeometry(0.16, 0.16, 0.2, 24), M.brass, DGY.outer, [0, -2.2, 0]);
  DI.lub = mesh(new T.BoxGeometry(0.05, 0.95, 0.07), glow(C.red), DIG, [-2.52, -2.05, 0]); mesh(new T.BoxGeometry(0.12, 1.4, 0.3), M.dark, DIG, [-2.66, -2.75, 0]);
  // Spindel mit Breitenmutter am Ende der Läuferachse, Gegengewicht am anderen Ende
  mesh(new T.CylinderGeometry(0.045, 0.045, 0.95, 14), M.steel, DGY.inner, [RI * 0.8 + 0.42, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.CylinderGeometry(0.16, 0.16, 0.3, 24), M.brass, DGY.inner, [-RI * 0.8 - 0.24, 0, 0], [0, 0, Math.PI / 2]);
  DI.nut = mesh(new T.CylinderGeometry(0.2, 0.2, 0.18, 6), glow(C.amber), DGY.inner, [RI * 0.8 + 0.4, 0, 0], [0, 0, Math.PI / 2]); DI.nut.castShadow = true;
  // Düse, die den Läufer antreibt (am äusseren Ring)
  mesh(new T.CylinderGeometry(0.05, 0.11, 0.55, 16), M.steel, DGY.outer, [0, 1.42, 0.42], [Math.PI / 2 + 0.35, 0, 0]);
  DI.w = arrow(C.red, 0.06, ING); DI.p = arrow(C.green, 0.06, ING); DI.e = arrow(C.blue, 0.06, ING); DI.ax = arrow(C.mag, 0.045, ING); DI.n = arrow('#8c9cab', 0.03, ING); DI.s = sect(C.mag, ING); }
// Trommelbild: die Zahl h steht auf der Seite h + 180° (im Uhrzeigersinn ab der Läuferachse). Wie bei alten Kurskreiseln laufen die Zahlen gegen die Drehung.
{ const uv = DI.card.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 + (90 + (i % 121) * 3) / 360); uv.needsUpdate = true; }

/* ---------- Horizont: gemeinsamer Aufbau, Läuferachse senkrecht, äusserer Ring um die Längsachse ---------- */
function horizon(kind) {
  const g = group(ING), rig = group(g), Y = makeGyro(rig, RI), H = { g, rig, Y, kind }; frameBox(g); Y.root.rotation.z = Math.PI / 2;
  for (const x of [2.62, -2.62]) { mesh(new T.BoxGeometry(0.16, 3.4, 0.5), M.dark, g, [x, -1.65, 0]).castShadow = true; mesh(new T.CylinderGeometry(0.1, 0.1, 0.7, 20), M.brass, g, [x * 0.92, 0, 0], [0, 0, Math.PI / 2]); }
  H.ax = arrow(C.mag, 0.05, g); H.up = arrow('#16a34a', 0.035, g); H.f = arrow(C.red, 0.07, g); H.m = arrow(C.amber, 0.07, g); H.s = sect(C.mag, g); return H;
}
const AIR = horizon('air'), ELE = horizon('elec');
{ // Luft: Gehäuse um den Läufer, unten der Block mit vier Öffnungen und vier hängenden Klappen
  const I = AIR.Y.inner; mesh(new T.CylinderGeometry(RI * 0.66, RI * 0.66, 0.72, 64, 1, true), glassM, I, [0, 0, 0], [0, 0, Math.PI / 2]); const bx = -RI * 0.8 - 0.52; mesh(new T.BoxGeometry(0.86, 0.92, 0.92), M.ring2, I, [bx, 0, 0]).castShadow = true; mesh(new T.CylinderGeometry(0.2, 0.34, 0.3, 24), M.ring2, I, [-RI * 0.8 - 0.02, 0, 0], [0, 0, -Math.PI / 2]);
  // Seiten des Blocks: inner-x ist oben. n = Normale der Seite, Klappe hängt am Zapfen oben in der Seitenfläche und dreht um n
  AIR.V = [[0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(n => { const N = V(...n), f = group(I, [bx, 0, 0]), up = V(1, 0, 0), side = V(0, 0, 0).crossVectors(up, N); f.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, N)); // lokal: x quer, y oben, z nach aussen
    mesh(new T.PlaneGeometry(0.34, 0.42), new T.MeshBasicMaterial({ color: 0x04070b }), f, [0, -0.06, 0.464]); const v = group(f, [0, 0.33, 0.5]), pl = mesh(new T.BoxGeometry(0.24, 0.74, 0.035).translate(-0.12, -0.42, 0), glow(C.amber), v); mesh(new T.CylinderGeometry(0.05, 0.05, 0.12, 16), M.brass, v, null, [Math.PI / 2, 0, 0]); pl.castShadow = true; return { n: N, f, v, side, pl, open: 0.5 }; }); }
{ // Strom: zwei Libellenschalter unten am Gehäuse, Momentmotoren an den Lagern
  const I = ELE.Y.inner, bx = -RI * 0.8 - 0.42; mesh(new T.CylinderGeometry(RI * 0.66, RI * 0.66, 0.72, 64, 1, true), glassM, I, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.16, 1.7, 1.7), M.ring2, I, [bx + 0.2, 0, 0]).castShadow = true;
  const tube = (dir, off) => { const g = group(I, [bx, off[1], off[2]]); const q = new T.Matrix4().makeBasis(dir, V(1, 0, 0), V(0, 0, 0).crossVectors(dir, V(1, 0, 0))); g.quaternion.setFromRotationMatrix(q); mesh(new T.CapsuleGeometry(0.15, 1.1, 8, 24), new T.MeshPhysicalMaterial({ color: lin('#cfe4f5'), transparent: true, opacity: 0.35, roughness: 0.04, depthWrite: false }), g, null, [0, 0, Math.PI / 2]); const b = mesh(new T.CapsuleGeometry(0.105, 0.34, 8, 20), mStd('#d7dde4', { metalness: 1, roughness: 0.08 }), g, [0, -0.03, 0], [0, 0, Math.PI / 2]), e = [-1, 1].map(s => mesh(new T.CylinderGeometry(0.03, 0.03, 0.34, 10), glow(C.amber), g, [s * 0.5, -0.12, 0])); return { b, e, g }; };
  ELE.sP = tube(V(0, 1, 0), [0, 0, -0.45]); ELE.sR = tube(V(0, 0, 1), [0, 0.5, 0.1]); // sP misst Nicken (entlang der Längsachse), sR Rollen (quer)
  const motor = (par, pos, axis) => { const g = group(par, pos), m = glow(C.blue); if (axis === 'x') g.rotation.z = Math.PI / 2; if (axis === 'z') g.rotation.x = Math.PI / 2; mesh(new T.CylinderGeometry(0.36, 0.36, 0.42, 36), m, g).castShadow = true; for (let i = 0; i < 12; i++) mesh(new T.BoxGeometry(0.05, 0.44, 0.07), M.dark, g, [Math.cos(i / 12 * TAU) * 0.36, 0, Math.sin(i / 12 * TAU) * 0.36], [0, -i / 12 * TAU, 0]); return m; };
  ELE.mR = motor(ELE.g, [3.0, 0, 0], 'x'); ELE.mP = motor(ELE.Y.outer, [0, 0, RI * 1.17], 'z'); }

/* ---------- Ablauf ---------- */
const IT = 16, iNow = { ang: 0, rd: 0, open: '' };
// Kippwinkel beim Aufrichten: 14° Anfang, dann gleichmässig zurück (8° je Minute, im Bild etwa 9-mal schneller)
const tiltAt = t => 14 * smooth(t, 0.4, 1.8) * (1 - clamp((t - 3.5) / 11, 0, 1));
function runInst(t, dt) {
  const di = S.dev === 'di', spin = S.play ? dt : 0; DIG.visible = di; AIR.g.visible = S.dev === 'air'; ELE.g.visible = S.dev === 'elec'; for (const k of ['w', 'p', 'e', 'ax', 'n']) DI[k].visible = false; DI.s.visible = false; airI.visible = false;
  if (di) {
    const e = GYR.earth(S.lat), n = S.nut === null ? 0 : GYR.nut(S.nut), d = (e + n) * t * (6 / IT), a = -d * DEG, A = V(Math.cos(a), 0, Math.sin(a)); iNow.rd = d; DGY.axis(A); DGY.spin(spin);
    DI.nut.visible = S.nut !== null; const x = RI * 0.8 + 0.4 + (S.nut === null ? 0 : 0.36 * Math.sin(S.nut * DEG)); DI.nut.position.x = x; DI.ax.set3(A.clone().multiplyScalar(-3.0), A, 6.3); DI.n.set3(V(-3.0, 0, 0), V(1, 0, 0), 6.3); DI.n.visible = Math.abs(d) > 0.6; setSect(DI.s, V(0, 0, 0), V(1, 0, 0), A, 2.7);
    const N = A.clone().multiplyScalar(x), q = V(-A.z, 0, A.x); DI.w.set3(N.clone().setY(-0.25), V(0, -1, 0), S.nut === null || S.nut < 0 ? 0 : 0.35 + 1.1 * Math.abs(Math.sin(S.nut * DEG))); const tp = A.clone().multiplyScalar(3.0).setY(0.32); DI.e.set3(tp, q.clone().multiplyScalar(-Math.sign(e) || 1), Math.abs(e) / 15 * 2.0); DI.p.set3(tp.clone().setY(0.62), q.clone().multiplyScalar(-Math.sign(n) || 1), Math.abs(n) / 15 * 2.0); return;
  }
  const H = S.dev === 'air' ? AIR : ELE, ang = S.tilt ? tiltAt(t) : 0, d = S.tilt === 'roll' ? V(0, 0, 1) : V(1, 0, 0), A = V(0, 1, 0).applyAxisAngle(V(0, 0, 0).crossVectors(V(0, 1, 0), d), ang * DEG); iNow.ang = ang; H.Y.axis(A); H.Y.spin(spin); H.g.updateMatrixWorld(true);
  H.ax.set3(A.clone().multiplyScalar(1.7), A, 1.7); H.up.set3(V(0, 1.7, 0), V(0, 1, 0), 1.9); H.up.visible = ang > 0.7; setSect(H.s, V(0, 0, 0), V(0, 1, 0), A, 3.2); H.f.visible = H.m.visible = false; const act = ang > 0.4 && t > 1.9, back = d.clone().negate();
  if (S.dev === 'air') {
    const jets = []; for (const v of AIR.V) { const s = v.side.clone().applyQuaternion(H.Y.inner.getWorldQuaternion(_q)), dn = Math.atan2(-s.y, Math.sqrt(1 - s.y * s.y)); v.v.rotation.z = dn; const nW = v.n.clone().applyQuaternion(_q), o = clamp(0.5 - dn * 2.6, 0, 1); v.open = o; v.pl.material.emissiveIntensity = 0.12 + 0.5 * Math.abs(o - 0.5); jets.push({ p: v.f.localToWorld(V(0, -0.06, 0.5)), n: nW, o }); }
    airI.visible = true; const now = U.uT.value; for (let i = 0; i < AIRN; i++) { const j = jets[i % 4], f = ((i * 0.6180339 + now * 0.9) % 1), on = ((i * 0.7548) % 1) < 0.12 + 0.88 * Math.pow(j.o, 1.5) && S.play !== undefined, w = ((i * 0.569) % 1 - 0.5) * 0.3, h = ((i * 0.317) % 1 - 0.5) * 0.36, r = V(0, 1, 0).cross(j.n).normalize(), p = j.p.clone().addScaledVector(j.n, f * 1.7).addScaledVector(r, w * (1 + f * 1.6)); p.y += h * (1 + f); const k = on ? 1.15 - f : 0.0001; _m4.makeScale(k, k, k).setPosition(p); airI.setMatrixAt(i, _m4); } airI.instanceMatrix.needsUpdate = true;
    if (act) { const j = jets.reduce((a, b) => b.o > a.o ? b : a); H.f.set3(j.p.clone().addScaledVector(j.n, 1.5).setY(j.p.y - 0.62), j.n.clone().negate(), 1.35); H.m.set3(A.clone().multiplyScalar(3.45), back, 1.3); iNow.open = j.o; }
  } else {
    const inn = H.Y.inner; const sl = (s, dir) => { const w = dir.clone().applyQuaternion(inn.getWorldQuaternion(_q)), k = clamp(-w.y * 7, -1, 1); s.b.position.x = k * 0.36; s.e.forEach((e, i) => { e.material.emissiveIntensity = Math.abs(k) > 0.55 && (i === 1) === (k > 0) ? 1.8 : 0.08; }); return Math.abs(k) > 0.55; };
    const pOn = sl(ELE.sP, V(0, 1, 0)), rOn = sl(ELE.sR, V(0, 0, 1)), bl = 0.9 + 0.6 * Math.sin(U.uT.value * 9); ELE.mR.emissiveIntensity = pOn ? bl : 0.05; ELE.mP.emissiveIntensity = rOn ? bl : 0.05; ELE.mR.color.copy(lin(pOn ? C.blue : '#8d99a8')); ELE.mP.color.copy(lin(rOn ? C.blue : '#8d99a8')); if (act) H.m.set3(A.clone().multiplyScalar(3.45), back, 1.3); iNow.pOn = pOn; iNow.rOn = rOn;
  }
}
