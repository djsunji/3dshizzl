// Zündmagnet, auseinandergezogen auf einer Tafel: Läufer mit Dauermagnet zwischen den Polschuhen, Spule, Unterbrecher, Kondensator,
// Zündschalter, Verteiler mit Zahnrädern und vier Kerzen. Die Welle zeigt zur Kamera (+z), der Läufer dreht im Uhrzeigersinn.
const MAGN = new T.Group(); scene.add(MAGN); const MG = {}, XD = 5.7, BAR = -4.75, XS = -7.0, XP = 11.3;
const CELT = mStd('#7a4a24', { roughness: 0.6 }), BRASS = mStd('#cfa03f', { metalness: 0.75, roughness: 0.32 }), CERA = mStd('#efece4', { roughness: 0.35 });
(function () {
  const g = MAGN, bg = MG.open = group(g);
  board(bg, -9.0, -5.9, 13.6, 7.4, -3.4);
  // Blechpaket mit Polschuhen, oben der Steg durch die Spule
  { const s = new T.Shape(), r = 1.4, a = 50 * DEG, c = Math.cos(a) * r, q = Math.sin(a) * r; s.moveTo(c, -q); s.lineTo(2.55, -1.35); s.lineTo(2.55, 5.1); s.lineTo(-2.55, 5.1); s.lineTo(-2.55, -1.35); s.lineTo(-c, -q); s.absarc(0, 0, r, Math.PI + a, Math.PI - a, true); s.lineTo(-1.75, 1.5); s.lineTo(-1.75, 3.9); s.lineTo(1.75, 3.9); s.lineTo(1.75, 1.5); s.lineTo(c, q); s.absarc(0, 0, r, a, -a, true); laminate(bg, s, 1.9, 13, LAM); }
  // Läufer: Nord rot, Süd blau, dazwischen Zinkguss
  MG.rot = group(bg); { const half = (m, d) => { const s = new T.Shape(), b = 62 * DEG; s.moveTo(1.3 * Math.cos(-b), 1.3 * Math.sin(-b)); s.absarc(0, 0, 1.3, -b, b, false); s.lineTo(0.2, 0.55); s.lineTo(0.2, -0.55); const e = new T.ExtrudeGeometry(s, { depth: 1.76, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 30 }); e.translate(0, 0, -0.88); const o = mesh(e, m, MG.rot); if (d) o.rotation.z = Math.PI; shadow(o); }; half(NORTH, 0); half(SOUTH, 1); }
  add(MG.rot, rev([[0, -0.86], [1.2, -0.86], [1.2, 0.86], [0, 0.86]], MATS.cast, { seg: 48 }), null, [Math.PI / 2, 0, 0]); rod(MG.rot, [0, 0, -3.1], [0, 0, 2.6], 0.24, MATS.shaft, 24);
  for (const [t, x] of [['N', 0.86], ['S', -0.86]]) { const w = group(MG.rot, [x, 0, 0.93]); text(w, t, 0.62, 0.62, [0, 0, 0]); (MG.ns = MG.ns || []).push(w); }
  // Unterbrechernocken: zwei Erhebungen. r(psi) so, dass die Kontakte genau dann offen sind, wenn der Rechenkern es sagt
  MG.lift = psi => { const w = 180 - R.DWELL, u = R.mod(psi, 180); return u < w ? 0.2 * Math.pow(Math.sin(Math.PI * u / w), 0.55) : 0; };
  { MG.cam = group(bg, [0, 0, 1.95]); const s = new T.Shape(); for (let i = 0; i <= 180; i++) { const p = i * 2, k = 0.55 + MG.lift(p), a = -90 * DEG + p * DEG; i ? s.lineTo(k * Math.cos(a), k * Math.sin(a)) : s.moveTo(k * Math.cos(a), k * Math.sin(a)); } const e = new T.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }); e.translate(0, 0, -0.2); shadow(mesh(e, BRASS, MG.cam)); nutZ(MG.cam, 0.26); }
  // Schwingarm mit Schleifstück, fester Kontakt darüber
  MG.arm = group(bg, [-2.25, -2.75, 1.95]); rbox(MG.arm, 4.4, 0.2, 0.34, MATS.shaft, [2.1, 0, 0], null, 0.06, 0.02); add(MG.arm, rev([[0, -0.28], [0.3, -0.28], [0.3, 0.28], [0, 0.28]], CELT, { seg: 24 }), null, [Math.PI / 2, 0, 0]); rbox(MG.arm, 0.34, 2.06, 0.3, CELT, [2.25, 1.13, 0], null, 0.08, 0.03);
  rod(MG.arm, [4.05, 0.08, 0], [4.05, 0.27, 0], 0.26, MATS.nickel, 20); rod(bg, [-2.25, -2.75, -0.4], [-2.25, -2.75, 2.3], 0.12, MATS.shaft, 14);
  rod(bg, [1.8, -2.47, 1.95], [1.8, -2.2, 1.95], 0.26, MATS.nickel, 20); rbox(bg, 1.5, 0.26, 0.5, BRASS, [2.3, -2.07, 1.95], null, 0.05, 0.02); rod(bg, [2.8, -2.07, -3.2], [2.8, -2.07, 1.9], 0.12, MATS.bolt, 12);
  MG.pspark = arc(bg, [1.8, -2.68, 2.0], [1.8, -2.44, 2.0], 0.03, { size: 1.9, glow: 0xffb060, seed: 9 });
  // Spule um den Steg: vorn aufgeschnitten, innen Primär- (dick), aussen Sekundärwicklung (dünn)
  { const c = group(bg, [0, 4.5, 0]); c.rotation.z = Math.PI / 2; const o = { a0: 35 * DEG, len: 250 * DEG, seg: 60 }, L = 1.55, lay = (r0, r1, m, cut, extra) => add(c, rev([[r0, -L], [r1, -L], [r1, L], [r0, L]], m, Object.assign({}, o, { cut }, extra)));
    const TAPE = mStd('#8a2f22', { roughness: 0.55 }), sec = new T.MeshStandardMaterial({ color: lin('#b9702f'), metalness: 0.5, roughness: 0.45, side: T.DoubleSide }), pap = mStd('#e8dcbc', { roughness: 0.8 });
    lay(2.02, 2.12, TAPE, TAPE); lay(1.62, 2.0, sec, sec); lay(1.54, 1.6, pap, pap); for (const x of [-L, L]) add(c, rev([[1.18, -0.05], [2.16, -0.05], [2.16, 0.05], [1.18, 0.05]], CELT, { seg: 50 }), [0, x, 0]);
    MG.pri = COP.clone(); MG.pri.emissive = lin('#ff7a00'); for (let k = 0; k < 2; k++) { const h = helix(1.28 + k * 0.17, 2 * L - 0.2, 17, 0.08, MG.pri); h.position.y = -L + 0.1; c.add(h); }
    const fine = new T.InstancedMesh(new T.TorusGeometry(2.005, 0.012, 4, 60, 250 * DEG), sec, 44), q = new T.Object3D(); for (let i = 0; i < 44; i++) { q.position.set(0, -L + 0.06 + i * 0.069, 0); q.rotation.set(-Math.PI / 2, 0, 0); q.updateMatrix(); fine.setMatrixAt(i, q.matrix); } fine.visible = false; c.add(fine); }
  // Magnetfeld im Blechpaket: zwei Richtungen
  { const z = 1.08, w = way([[1.75, 0, z], [2.15, 0.7, z], [2.15, 4.5, z - 0.02], [-2.15, 4.5, z - 0.02], [-2.15, 0.7, z], [-1.75, 0, z]], 0.4), b = new T.CatmullRomCurve3(w.getSpacedPoints(60).reverse()); MG.fa = flow(bg, w, { n: 26, size: 0.24, v: 2.4, rad: 0.18, col: '#0fc7ae', seed: 3 }); MG.fb = flow(bg, b, { n: 26, size: 0.24, v: 2.4, rad: 0.18, col: '#0fc7ae', seed: 4 }); }

  // Leitungen: Primärstrom über Kontakte oder über den Zündschalter zur Masse
  const bar = rbox(bg, 12.2, 0.34, 0.3, BRASS, [-2.4, BAR, 1.4], null, 0.05, 0.03), r = 0.075, wr = (p, m) => wire(bg, p, r, m, 0.35), red = mStd('#b3262e', { roughness: 0.55, metalness: 0.05 }), y0 = -2.75;
  const A = [[-1.62, 3.4, 1.0], [-1.95, 3.4, 1.5], [-3.5, 3.4, 1.6], [-3.5, y0, 1.6]], G0 = [[-4.3, BAR, 1.5], [-4.3, 5.4, 1.5], [-1.75, 5.4, 1.4], [-1.62, 5.4, 0.9]];
  const a = wr(A, red), n = wr([[-3.5, y0, 1.6], [-2.25, y0, 1.7]], red), gw = wr(G0, WIRE), fx = wr([[2.8, -2.07, 1.95], [2.8, BAR, 1.5]], WIRE), sw = wr([[-3.5, y0 + 0.7, 1.6], [XS + 0.9, y0 + 0.7, 1.6]], red), so = wr([[XS, y0 - 0.2, 1.6], [XS, BAR, 1.5]], WIRE);
  wr([[-2.25, y0, 1.6], [-2.25, -3.8, 1.6], [-1.3, -3.8, 1.6]], red); wr([[1.0, -3.8, 1.6], [1.6, -3.8, 1.6], [1.6, BAR, 1.5]], WIRE); add(bg, rev([[0, -1.0], [0.34, -1.0], [0.4, -0.94], [0.4, 0.94], [0.34, 1.0], [0, 1.0]], MATS.bolt, { seg: 30 }), [-0.2, -3.8, 1.6], [0, 0, Math.PI / 2]);
  MG.cA = cur(bg, a, { size: 0.2, gap: 0.62 }); MG.cB = cur(bg, [n, way([[-2.25, -2.75, 2.25], [1.8, -2.75, 2.25]], 0.1), fx], { size: 0.2, gap: 0.62 }); MG.cG = cur(bg, gw, { size: 0.2, gap: 0.62 }); MG.cS = cur(bg, [sw, so], { size: 0.2, gap: 0.62 });
  MG.cbar = cur(bg, line3b([2.8, BAR, 1.72], [-4.3, BAR, 1.72]), { size: 0.2, gap: 0.62 }); MG.cbar2 = cur(bg, line3b([XS, BAR, 1.72], [-4.3, BAR, 1.72]), { size: 0.2, gap: 0.62 });
  // Zündschalter
  { const s = group(bg, [XS, y0 + 0.7, 1.5]); add(s, rev([[0, -0.2], [1.12, -0.2], [1.12, 0.06], [1.0, 0.14], [0, 0.14]], MATS.dark || M.dark, { seg: 44 }), null, [Math.PI / 2, 0, 0]); text(s, 'OFF', 0.7, 0.3, [-0.52, 0.66, 0.16]); text(s, 'ON', 0.6, 0.3, [0.55, 0.66, 0.16]); MG.sw = group(s, [0, 0, 0.2]); add(MG.sw, rev([[0, 0], [0.4, 0], [0.4, 0.2], [0, 0.2]], MATS.bolt, { seg: 28 }), null, [Math.PI / 2, 0, 0]); rbox(MG.sw, 0.2, 1.0, 0.5, MATS.shaft, [0, 0.2, 0.35], null, 0.08, 0.04); }

  // Zahnräder 1 : 2, Verteilerfinger, Verteilerplatte mit vier Kontakten
  MG.g1 = group(bg, [0, 0, -2.45]); MG.g1.add(gear(1.9, 19, 0.5, MATS.bolt)); MG.g2 = group(bg, [XD, 0, -2.45]); { const k = gear(3.8, 38, 0.5, CELT, { holes: 6 }); k.rotation.z = Math.PI / 38; MG.g2.add(k); }
  MG.fin = group(MG.g2, [0, 0, 1.0]); rod(MG.g2, [0, 0, 0], [0, 0, 2.0], 0.2, MATS.shaft, 18); rbox(MG.fin, 2.9, 0.42, 0.3, CELT, [1.1, 0, 0], null, 0.12, 0.04); rbox(MG.fin, 2.7, 0.14, 0.06, BRASS, [1.35, 0, 0.18], null, 0.03, 0.01); rod(MG.fin, [2.62, 0, 0.1], [2.8, 0, 0.1], 0.14, BRASS, 14);
  add(bg, new T.Mesh(new T.CylinderGeometry(3.75, 3.75, 0.16, 60), new T.MeshPhysicalMaterial({ color: lin('#c98a4a'), roughness: 0.15, transparent: true, opacity: 0.16, depthWrite: false, clearcoat: 1 })), [XD, 0, -0.6], [Math.PI / 2, 0, 0]);
  add(bg, rev([[3.6, -0.14], [3.85, -0.14], [3.85, 0.14], [3.6, 0.14]], CELT, { seg: 64 }), [XD, 0, -0.6], [Math.PI / 2, 0, 0]);
  // Funken laufen in der Reihenfolge 1-3-2-4 gegen den Uhrzeigersinn um den Verteiler
  MG.post = []; MG.plug = {}; MG.lead = {}; MG.pulse = {}; const PY = { 3: 5.1, 1: 1.9, 4: -1.3, 2: -4.5 }; R.ORDER.forEach((c, k) => {
    const w = (45 + 90 * k) * DEG, x = XD + 3.05 * Math.cos(w), y = 3.05 * Math.sin(w); rod(bg, [x, y, -1.6], [x, y, -0.35], 0.17, BRASS, 16); add(bg, rev([[0, 0], [0.34, 0], [0.34, 0.42], [0.2, 0.5], [0, 0.5]], CELT, { seg: 20 }), [x, y, -0.5], [Math.PI / 2, 0, 0]); MG.post.push(V(x, y, 0));
    const e = [XP - 0.9, PY[c], 0.2], p = c === 3 ? [[x, y, 0], [x, 5.1, 0.5], e] : c === 1 ? [[x, y, 0], [x + 0.9, 1.9, 0.5], e] : c === 4 ? [[x, y, 0], [x + 0.9, -1.3, 0.5], e] : [[x, y, 0], [x, -4.5, 0.5], e];
    MG.lead[c] = wire(bg, p, 0.13, LEADM.L, 0.7); MG.pulse[c] = glowDot(bg, 1.5); const s = sparkPlug(bg, [XP + 1.5, PY[c], 0.2], [0, 0, Math.PI / 2], 1); MG.plug[c] = s; rbox(bg, 0.25, 1.5, 1.6, MATS.cast, [XP + 1.05, PY[c], -0.3], null, 0.1, 0.03); rod(bg, [XP + 1.05, PY[c], -3.2], [XP + 1.05, PY[c], -0.6], 0.16, MATS.bolt, 12);
  });
  MG.sa = R.ORDER.map((c, k) => { const w = (45 + 90 * k) * DEG; return arc(bg, [XD + 2.72 * Math.cos(w), 2.72 * Math.sin(w), -1.35], [XD + 2.9 * Math.cos(w), 2.9 * Math.sin(w), -1.35], 0.03, { size: 1.5, seed: 20 + k }); });
  // Hochspannung von der Spule in die Mitte des Verteilers
  MG.ht = wire(bg, [[1.62, 5.7, 0.9], [2.6, 6.3, 0.9], [XD, 6.3, 0.6], [XD, 4.4, 0.6], [XD, 0, 0.2], [XD, 0, -0.5]], 0.13, LEADM.L, 0.8); MG.hp = glowDot(bg, 1.7);
  // Das ganze Gerät, wie es am Motor sitzt
  MG.case = group(g, [0, -0.4, 0]); magBody(MG.case, 1.55, LEADM.L, true); stand(MG.case, 0, -5.3, -2.35, 0.2);
})();
function nutZ(g, z) { add(g, rev([[0, 0], [0.34, 0], [0.34, 0.16], [0, 0.16]], MATS.bolt, { seg: 6, crease: 5 }), [0, 0, z - 0.06], [Math.PI / 2, 0, 0]); }
function line3b(a, b) { return new T.LineCurve3(V(...a), V(...b)); }
function glowDot(parent, s) { const m = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: 0xcfe4ff, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, toneMapped: false })); m.scale.setScalar(s); m.visible = false; parent.add(m); m.run = (c, u) => { m.visible = u > 0 && u < 1; if (m.visible) m.position.copy(c.getPointAt(clamp(u, 0, 1))); }; return m; }
/* Zündmagnet von aussen, Achse x, Antrieb bei +x. s: Massstab, lead: Farbe der Kabel */
function magBody(parent, s, lead, ends) {
  const g = group(parent); g.scale.setScalar(s); const AL = castLook(mStd('#a8aeb4', { metalness: 0.6, roughness: 0.5 }), 0.6);
  const f = (x, y, z) => { let d = smin(sBox(x, y, z, [-0.1, 0.35, 0], [1.05, 1.15, 0.92], 0.34), Math.max(Math.hypot(y, z) - 1.0, Math.abs(x - 0.95) - 0.45), 0.3); d = Math.min(d, Math.max(sBox(x, y, z, [1.28, 0, 0], [0.13, 0.62, 1.55], 0.1), -1)); d = Math.max(d, -Math.max(Math.hypot(y, Math.abs(z) - 1.28) - 0.14, 1.0 - x)); return d; };
  const m = new T.Mesh(netz(f, [-1.4, -1.2, -1.75], [1.6, 1.7, 1.75], 0.07), AL); shadow(m); g.add(m);
  // Verteilerdeckel hinten mit Kabeln
  rbox(g, 0.5, 2.0, 1.7, CELT, [-1.36, 0.42, 0], null, 0.3, 0.08); bolts(g, [[0.85, 0.7], [0.85, -0.7], [-0.4, 0.7], [-0.4, -0.7]].map(q => [-1.66, 0.42 + q[0], q[1]]), [1, 0, 0], 0.09, 0.12); g.out = [[0.62, 0.42], [0.62, -0.42], [0.1, 0.42], [0.1, -0.42]].map(q => { add(g, rev([[0, 0], [0.2, 0], [0.18, 0.3], [0.12, 0.42], [0, 0.42]], MATS.bolt, { seg: 18 }), [-1.6, 0.42 + q[0], q[1]], [0, 0, Math.PI / 2]); return [-2.0, 0.42 + q[0], q[1]]; });
  add(g, rev([[0, 0], [0.13, 0], [0.13, 0.26], [0.06, 0.28], [0.06, 0.5], [0, 0.5]], BRASS, { seg: 14 }), [-1.55, -0.42, 0.45], [0, 0, Math.PI / 2]); g.pl = [-2.05, -0.42, 0.45];
  if (ends) { g.out.forEach((p, i) => hose(g, [p, [-2.9, p[1], p[2]], [-3.6 - (i % 2) * 0.2, p[1] + (i < 2 ? 1.0 : -0.6), p[2] * 1.6], [-4.8, p[1] + (i < 2 ? 1.0 : -0.6), p[2] * 1.6]], 0.1, lead, 0.4)); hose(g, [g.pl, [-2.8, -0.9, 0.7], [-4.8, -1.2, 0.9]], 0.05, WIRE, 0.3);
    // Schnappkupplung am Antrieb
    add(g, rev([[0, 0], [0.92, 0], [0.92, 0.5], [0.5, 0.52], [0.5, 0.62], [0, 0.62]], MATS.iron, { seg: 40 }), [1.5, 0, 0], [0, 0, -Math.PI / 2]); for (const q of [-1, 1]) rbox(g, 0.3, 0.4, 0.42, MATS.shaft, [2.2, q * 0.42, 0], null, 0.06, 0.03); } return g;
}
/* w: Verlauf, th: Winkel des Läufers (0 bis 720) */
function setMag(th, w, on, e, cap, dt) {
  const n = R.now(w, th); MG.rot.rotation.z = -th * DEG; MG.ns.forEach(m => { m.rotation.z = th * DEG; }); MG.cam.rotation.z = -(th - 90 - e) * DEG; MG.g1.rotation.z = -th * DEG; MG.g2.rotation.z = (th - 10) / 2 * DEG;
  // Schleifstück unten: Nockenprofil bei psi = Drehung des Nockens
  const l = MG.lift(th - 90 - e); MG.arm.rotation.z = -Math.asin(l / 2.25); MG.sw.rotation.z = on ? -0.75 : 0.75;
  const f = n.f, a = Math.abs(f), k = 0.05 + 0.95 * Math.min(1, a); MG.fa.v = f > 0.03 ? 0.6 * a + 0.12 : 0; MG.fb.v = f < -0.03 ? 0.6 * a + 0.12 : 0; MG.fa.size = MG.fb.size = 0.13 + 0.16 * k; MG.fa.dens = MG.fb.dens = 0.15 + 0.85 * k;
  const i = n.i * 0.9, thru = !n.open && !R.isOpen(th, e), kill = !on && R.isOpen(th, e); MG.cA.i = MG.cG.i = n.open ? 0 : i; MG.cB.i = MG.cbar.i = thru ? i : 0; MG.cS.i = MG.cbar2.i = kill ? i : 0; MG.pri.emissiveIntensity = n.open ? 0 : Math.min(0.9, Math.abs(i) * 0.6);
  // Funken: Hochspannung läuft Spule, Verteiler, Kabel, Kerze
  const s = R.sparkAt(th, e), go = on && s.u < 15, q = s.u, str = clamp(w.kv / 20, 0.15, 1); MG.hp.run(MG.ht, go ? q / 3.2 : -1); for (const c of [1, 2, 3, 4]) { const me = go && s.cyl === c; MG.pulse[c].run(MG.lead[c], me ? (q - 3.2) / 3 : -1); MG.plug[c].arc.set(me && w.ok && q > 5.5 && q < 13 ? str * (1 - (q - 5.5) / 9) : 0); }
  MG.sa.forEach((x, j) => x.set(go && w.kv > 4 && j === s.k && q > 2.8 && q < 9 ? 0.7 : 0)); MG.pspark.set(on && !cap && s.u < 9 ? 1 : 0); MG.n = n; MG.s = s; stepAll([MG.cA, MG.cB, MG.cG, MG.cS, MG.cbar, MG.cbar2], dt);
}
const stepAll = (L, dt) => L.forEach(c => stepCur(c, dt));
