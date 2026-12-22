/* ====================== TRIEBWERKE: PRATT & WHITNEY JT8D (eigenes Schnittmodell) ======================
   Lokale Achsen: x nach hinten ab der Einlauflippe, y oben, z seitlich; Triebwerksmitte (XE, YE, ±ZE).
   Bauform JT8D-15/-17: Zweiwellen-Mantelstrom mit kleinem Nebenstromverhältnis (ca. 1 : 1), Fan-Kanal über die ganze Länge,
   2-stufiger Fan + 4-stufiger Niederdruckverdichter (N1), 7-stufiger Hochdruckverdichter (N2), 9 Brennkammerrohre,
   1-stufige Hochdruck- und 3-stufige Niederdruckturbine, Mischdüse und Schalen-Schubumkehrer (Target Reverser). */
/* Lage nach Boeing D6-58325-6 (Rev A) 2.2.2: Triebwerksmitte 4,83 m neben der Rumpfmitte; Einlauflippe 11,55 m hinter der Radomspitze
   (rund 1,3 m vor der Flügelnase), Düsenende rund 1 m hinter der Flügelhinterkante */
const XE = 11.55, YE = -1.81, ZE = 4.83;
const ENG_URL = '';
const JT = { R: 0.68, L: 6.05, RV0: 4.75, TP1: 5.62, TILT: 35 * D2R, RVA: 48 * D2R, RVT: 0.95, RVX: 5.51, RVY: 0.30 };
/* Gondelprofil aussen (Radius über x) und Kanal innen; ab RV0 bilden die Umkehrschalen die Aussenhaut, innen läuft das Strahlrohr bis TP1 */
const jtOut = pchip([[0, 0.50], [0.08, 0.565], [0.25, 0.625], [0.6, 0.665], [1.2, 0.68], [3.3, 0.68], [4.2, 0.645], [4.9, 0.585], [5.6, 0.50], [6.05, 0.45]]);
const jtIn = pchip([[0, 0.50], [0.08, 0.46], [0.35, 0.455], [0.85, 0.515], [1.3, 0.53], [3.6, 0.55], [4.4, 0.50], [5.2, 0.43], [5.62, 0.40], [6.05, 0.40]]);
const jtCore = pchip([[1.25, 0.30], [1.6, 0.34], [2.3, 0.33], [2.4, 0.37], [3.0, 0.38], [3.5, 0.40], [4.2, 0.30], [4.9, 0.10]]);
/* Aussenhaut der Gondel: unten etwas tiefer, wo der Geräteträger unter dem Fan-Gehäuse sitzt (a = 0 seitlich, PI/2 oben) */
const jtSkin = (x, a) => jtOut(x) * (1 + 0.075 * Math.pow(Math.max(0, -Math.sin(a)), 2) * sstep(0.5, 1.4, x) * (1 - sstep(2.6, 4.0, x)));
function buildJT8D(no, side) {
  const root = new T.Group(), comps = [], byId = {}, SPIN = [];
  const mk = (id, name, spool, inner) => { const c = { id, name, spool: spool || 0, g: new T.Group(), stat: new T.Group(), rot: new T.Group(), inner: !!inner }; c.g.add(c.stat, c.rot); root.add(c.g); comps.push(c); byId[id] = c; return c; };
  const add = (c, geo, m, rot) => { const me = new T.Mesh(geo, m); (rot ? c.rot : c.stat).add(me); return me; };
  const shell = (f, x0, x1, n, seg) => lathe(range(x0, x1, n).map(x => [f(x), x]), seg || 40, 'x');
  const AS = range(0, TAU, 48);
  const skin = (x0, x1, n) => gridGeo(range(x0, x1, n), AS, (x, a) => { const r = jtSkin(x, a); return [x, r * Math.sin(a), r * Math.cos(a)]; }, { seam: true });
  const disc = (x, r0, r1, w) => lathe([[r0, x - w / 2], [r1, x - w / 2], [r1, x + w / 2], [r0, x + w / 2]], 32, 'x');
  /* Schaufelkranz: n Schaufeln von r0 bis r1 in Station x, Sehne ch, Anstellung st (positiv = Verdichter, negativ = Turbine; die Vorderkante zeigt in Drehrichtung, oben nach -z) */
  function blades(x, r0, r1, n, ch, st, th) {
    const L = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, g = new T.BoxGeometry(ch, r1 - r0, th || 0.008); g.translate(0, (r0 + r1) / 2, 0); g.rotateX(0); g.applyMatrix4(new T.Matrix4().makeRotationY(-st)); g.rotateX(a); g.translate(x, 0, 0); L.push(g); }
    return merge(L);
  }
  const mPaint = mat(NIGHT, paint({ rough: 0.4 })), mLip = mat(0xd9dde1, { metal: 1, rough: 0.16 }), mDuct = mat(0x7d858d, { metal: 0.5, rough: 0.5 });
  const mLine = mat(0x8a939b, { metal: 0.6, rough: 0.4 });
  /* Einlauf mit polierter Lippe */
  const inlet = mk('inlet', 'Air intake');
  add(inlet, skin(0.06, 0.9, 16), mPaint); add(inlet, shell(jtIn, 0.06, 0.9, 16), mDuct);
  add(inlet, lathe(range(0, 1, 14).map(f => [lerp(jtIn(0.06), jtOut(0.06), (1 - Math.cos(PI * f)) / 2), 0.06 - 0.06 * Math.sin(PI * f)]), 40, 'x'), mLip);
  /* Fan-Verkleidung und Fan-Kanal bis zum Strahlrohr */
  const cowl = mk('fancowl', 'Nacelle and fan duct');
  add(cowl, skin(0.9, JT.RV0, 30), mPaint); add(cowl, shell(jtIn, 0.9, JT.RV0, 30), mDuct);
  /* Stösse: Einlauf/Klappen, zwischen den Wartungsklappen, vor dem Umkehrer; dazu die Trennfuge der Klappen unten */
  const ring = x => gridGeo([x - 0.004, x, x + 0.004], AS, (xx, a) => { const r = jtSkin(xx, a) + (xx === x ? 0.004 : 0.0015); return [xx, r * Math.sin(a), r * Math.cos(a)]; });
  add(cowl, merge([0.92, 2.35, 3.75].map(ring).concat([gridGeo(range(0.95, 3.72, 20), [-0.006, 0, 0.006], (x, w) => [x, -jtSkin(x, -PI / 2) - (w ? 0.0015 : 0.004), w])])), mLine);
  /* Auslässe unten an der Gondel: Kühlluft des Generatorantriebs und Entwässerung */
  add(cowl, merge([rbox(0.34, 0.05, 0.16, 0.02, 2.05, -jtSkin(2.05, -PI / 2) - 0.005, 0.2), cyl(0.018, 0.018, 0.09, 'y', 2.9, -jtSkin(2.9, -PI / 2) - 0.03, 0, 8), cyl(0.014, 0.014, 0.07, 'y', 3.15, -jtSkin(3.15, -PI / 2) - 0.02, 0.05, 8)]), mat(0x3b4046, { metal: 0.6, rough: 0.5 }));
  /* Strahlrohr: liegt unter den Umkehrschalen und wird sichtbar, wenn sie nach hinten fahren */
  const mPipe = mat(0x8d8478, { metal: 0.9, rough: 0.42 }), mBkt = mat(0xb4b8bc, { metal: 0.9, rough: 0.34 }), mBktIn = mat(0x4a4744, { metal: 0.7, rough: 0.6, side: T.FrontSide });
  add(cowl, merge([shell(x => jtIn(x) + 0.014, JT.RV0 - 0.02, JT.TP1, 14), shell(jtIn, JT.RV0 - 0.02, JT.TP1, 14), lathe([[jtIn(JT.TP1), JT.TP1], [jtIn(JT.TP1) + 0.014, JT.TP1]], 40, 'x'),
    lathe([[jtIn(JT.RV0) + 0.014, JT.RV0], [jtOut(JT.RV0), JT.RV0]], 40, 'x'), lathe([[jtIn(5.0) + 0.012, 4.99], [jtIn(5.0) + 0.022, 5.0], [jtIn(5.0) + 0.012, 5.01]], 40, 'x')]), mPipe);
  /* Schubumkehrer (Target Reverser): zwei Schalen bilden im Flug das Gondelende. Die Trennebene ist um 35° aus der Waagrechten gedreht,
     damit der umgelenkte Strahl innen über und aussen unter dem Flügel wegbläst und die Klappen nicht anhebt. Zum Umkehren fahren die
     Schalen an Lenkern nach hinten und klappen hinter der Düse zusammen. Alles Folgende im gedrehten System (y' senkrecht zur Trennebene) */
  const rev = mk('reverser', 'Target-type thrust reverser');
  const tg = new T.Group(); tg.rotation.x = -JT.TILT * (side || 1); rev.stat.add(tg);
  /* Hinterkante der Schale: so geschnitten, dass sie ausgefahren in der Trennebene liegt (im Flug die «Fischmaul»-Form des Gondelendes) */
  const sR = Math.sin(JT.RVA), cR = Math.cos(JT.RVA);
  const xEnd = sa => Math.min(JT.L, JT.RVX + ((jtOut(JT.L) * sa - JT.RVY) * cR + JT.RVY) / sR);
  const bucket = () => {
    const as = range(0.012, PI - 0.012, 22), us = range(0, 1, 12), xx = (u, a) => lerp(JT.RV0, xEnd(Math.sin(a)), u);
    const out = gridGeo(us, as, (u, a) => { const x = xx(u, a), r = jtOut(x); return [x, r * Math.sin(a), r * Math.cos(a)]; });
    const inn = gridGeo(us, as, (u, a) => { const x = xx(u, a), r = jtOut(x) - 0.028; return [x, r * Math.sin(a), r * Math.cos(a)]; }, { flip: true });
    const rim = gridGeo(as, [0, 1], (a, k) => { const x = xx(1, a), r = jtOut(x) - 0.028 * k; return [x, r * Math.sin(a), r * Math.cos(a)]; }, { flip: true });
    const front = gridGeo(as, [0, 1], (a, k) => { const r = jtOut(JT.RV0) - 0.028 * k; return [JT.RV0, r * Math.sin(a), r * Math.cos(a)]; });
    const edge = z => gridGeo(us, [0, 1], (u, k) => { const a = z > 0 ? 0.012 : PI - 0.012, x = xx(u, a), r = jtOut(x) - 0.028 * k; return [x, r * Math.sin(a), r * Math.cos(a)]; }, { flip: z < 0 });
    /* Versteifungen innen */
    const ribs = [0.25, 0.55, 0.85].map(u => gridGeo([-0.012, 0, 0.012], as, (w, a) => { const x = xx(u, a) + w, r = jtOut(x) - 0.028 - (w ? 0 : 0.022); return [x, r * Math.sin(a), r * Math.cos(a)]; }, { flip: true }));
    return { out: merge([out, rim, front, edge(1), edge(-1)]), inn: merge([inn].concat(ribs)) };
  };
  const BK = bucket(), RV = [];
  const mLink = mat(0xc9ced3, { metal: 0.9, rough: 0.3 });
  [1, -1].forEach(u => {
    const pv = new T.Group(); pv.position.set(JT.RVX, JT.RVY * u, 0); tg.add(pv);
    const inner = new T.Group(); inner.position.set(-JT.RVX, -JT.RVY * u, 0); inner.scale.y = u; pv.add(inner);
    const mo = new T.Mesh(BK.out, mBkt), mi = new T.Mesh(BK.inn, mBktIn);
    inner.add(mo, mi);
    pv.userData.u = u; RV.push(pv);
    /* Lenker: je Seite zwei Stangen vom festen Träger zur Schale */
    pv.userData.links = [];
    [1, -1].forEach(zs => [[4.55, 0.07, 4.95, 0.30], [5.0, 0.07, 5.38, 0.16]].forEach(q => {
      const m = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 8).translate(0, 0.5, 0), mLink); tg.add(m);
      pv.userData.links.push({ m, F: V(q[0], q[1] * u, zs * (jtOut(q[0]) - 0.03)), B: V(q[2], q[3] * u, zs * (jtOut(q[2]) - 0.06)) });
    }));
  });
  /* Feste Träger der Lenker beidseits in der Trennebene: lange, spitz auslaufende Verkleidungen, typisch für die Gondel der 737-200 Advanced */
  const beam = zs => loft(range(0, 1, 16).map(f => { const x = lerp(3.55, 6.3, f), sh = Math.pow(Math.sin(PI * Math.pow(clamp(f, 0.001, 0.999), 0.62)), 0.75), rr = (x < JT.L ? jtOut(x) : jtOut(JT.L) - 0.25 * (x - JT.L)) + 0.035 * sh; return { x, y0: -0.115 * sh - 0.004, y1: 0.115 * sh + 0.004, w: 0.012 + 0.085 * sh, z: zs * (rr - 0.02) }; }), 2.4, 14);
  const mBeam = mat(0xaeb3b8, { metal: 0.85, rough: 0.36 });
  tg.add(new T.Mesh(merge([beam(1), beam(-1)]), mBeam));
  /* Kerntriebwerk innen */
  const mFan = mat(0x59626b, { metal: 0.85, rough: 0.3 }), mLP = mat(0x4f9fd0, { metal: 0.6, rough: 0.35 }), mHP = mat(0x2fb3a8, { metal: 0.6, rough: 0.35 }), mHot = mat(0xd9643a, { metal: 0.6, rough: 0.4 }), mLPT = mat(0xd39a3a, { metal: 0.6, rough: 0.4 });
  /* Fan: beim JT8D steht vorn ein fester Nasenkegel mit 19 Einlaufleitschaufeln, erst dahinter dreht die erste Fan-Stufe.
     Der Fan bleibt auch bei geschlossener Gondel sichtbar (Blick in den Einlauf) */
  const fan = mk('fan', 'Fan (2 stages) with inlet guide vanes', 1, false);
  const mDome = mat(0x8f979e, { metal: 0.75, rough: 0.38 });
  add(fan, lathe([[0.001, 0.50], [0.05, 0.515], [0.11, 0.565], [0.165, 0.66], [0.195, 0.80], [0.2, 0.93]], 28, 'x'), mDome);
  add(fan, blades(0.86, 0.19, jtIn(0.86) + 0.004, 19, 0.13, 0.0, 0.016), mDome);
  add(fan, merge([blades(1.02, 0.19, 0.505, 27, 0.11, 0.55, 0.012), blades(1.2, 0.2, 0.51, 33, 0.09, 0.6, 0.01), disc(1.02, 0.05, 0.2, 0.08), disc(1.2, 0.05, 0.21, 0.07)]), mFan, true);
  /* dunkle Blende hinter dem Fan, damit der Blick in den Einlauf nicht durch das Triebwerk fällt */
  const blind = mk('blind', 'Fan (2 stages) with inlet guide vanes'); blind.closedOnly = true;
  add(blind, lathe([[0.2, 1.29], [jtIn(1.29) - 0.002, 1.29]], 32, 'x'), mat(0x14171a, { metal: 0.2, rough: 0.9 }));
  const lpc = mk('lpc', 'Low-pressure compressor (4 stages)', 1, true);
  const L1 = []; [1.36, 1.44, 1.52, 1.60].forEach((x, i) => { L1.push(blades(x, 0.2, 0.31 - i * 0.004, 40 + i * 4, 0.05, 0.6, 0.006), disc(x, 0.05, 0.2, 0.04)); });
  add(lpc, merge(L1), mLP, true);
  const hpc = mk('hpc', 'High-pressure compressor (7 stages)', 2, true);
  const H1 = []; for (let i = 0; i < 7; i++) { const x = 1.72 + i * 0.085; H1.push(blades(x, 0.21, 0.30 - i * 0.008, 48 + i * 4, 0.04, 0.65, 0.005), disc(x, 0.09, 0.21, 0.035)); }
  add(hpc, merge(H1), mHP, true);
  const casing = mk('casing', 'Case and diffuser', 0, true);
  add(casing, shell(x => jtCore(x) + 0.008, 1.28, 4.85, 30), mat(0x9aa3ac, { metal: 0.7, rough: 0.4, op: 0.28 }));
  const comb = mk('comb', 'Combustor (9 cans in a ring)', 0, true);
  const CB = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, g = cyl(0.07, 0.06, 0.62, 'x', 2.68, 0, 0, 14); g.translate(0, 0.27 * Math.sin(a), 0.27 * Math.cos(a)); CB.push(g); }
  CB.push(lathe([[0.17, 2.36], [0.2, 2.36], [0.2, 3.0], [0.17, 3.0]], 24, 'x'));
  add(comb, merge(CB), mHot);
  const hpt = mk('hpt', 'High-pressure turbine (1 stage)', 2, true);
  add(hpt, merge([blades(3.08, 0.24, 0.355, 60, 0.04, -0.6, 0.008), disc(3.08, 0.08, 0.24, 0.06)]), mHot, true);
  const lpt = mk('lpt', 'Low-pressure turbine (3 stages)', 1, true);
  const T3 = []; [3.22, 3.33, 3.44].forEach((x, i) => T3.push(blades(x, 0.24, 0.37 + i * 0.012, 70 + i * 6, 0.045, -0.55, 0.008), disc(x, 0.05, 0.24, 0.05)));
  add(lpt, merge(T3), mLPT, true);
  const shafts = mk('shafts', 'Shafts N1 and N2', 0, true);
  add(shafts, cyl(0.045, 0.045, 2.6, 'x', 2.25, 0, 0, 12), mat(0x4c8fd9, { metal: 0.7, rough: 0.3 }));
  add(shafts, cyl(0.085, 0.085, 1.45, 'x', 2.4, 0, 0, 14, true), mat(0xe27b3b, { metal: 0.7, rough: 0.3 }));
  const mixer = mk('mixer', 'Mixer and nozzle', 0, true);
  add(mixer, merge([shell(jtCore, 3.5, 4.85, 16), lathe(range(0, 1, 8).map(f => [0.18 * (1 - f) + 0.02, 3.55 + 0.9 * f]), 16, 'x')]), mat(0x7c746a, { metal: 0.85, rough: 0.45 }));
  /* Anbaugeräte unten am Fan-Gehäuse */
  const agb = mk('agb', 'Accessories: gearbox, generator with CSD, hydraulic pump, fuel control unit, starter, oil tank', 0, true);
  const mAcc = mat(0xd9a54a, { metal: 0.5, rough: 0.45 });
  add(agb, merge([rbox(0.7, 0.12, 0.22, 0.03, 1.75, -0.47, 0), cyl(0.11, 0.11, 0.34, 'x', 1.55, -0.52, 0.17, 16), cyl(0.09, 0.09, 0.28, 'x', 1.95, -0.52, -0.15, 16), cyl(0.07, 0.07, 0.22, 'x', 2.15, -0.5, 0.12, 14), rbox(0.24, 0.16, 0.18, 0.03, 1.35, -0.48, -0.12), sph(0.09, 2.35, -0.44, 0.2, 1.4, 1, 1)]), mAcc);
  /* Wirbelauflöser unter dem Einlauf (Kiespisten-Option der -200) */
  const vd = mk('vortex', 'Vortex dissipator at the inlet (gravel kit)', 0, false);
  add(vd, merge([rod(V(0.25, -0.58, 0), V(-0.12, -0.78, 0), 0.028, 8), sph(0.034, -0.12, -0.78, 0, 1, 1, 1, 8, 6)]), mat(0xc0c5ca, { metal: 0.8, rough: 0.3 }));
  /* k = 0 im Flug, 1 voll umgelenkt: Schalen fahren um RVT nach hinten und schwenken um RVA zusammen */
  const _q = V(), _zR = V(0, 0, 1);
  function setReverser(k) {
    const kk = k * k * (3 - 2 * k), tr = sstep(0, 0.6, k) * JT.RVT;
    RV.forEach(pv => {
      const u = pv.userData.u, ang = -u * JT.RVA * kk;
      pv.rotation.z = ang; pv.position.x = JT.RVX + tr;
      pv.userData.links.forEach(l => { _q.set(l.B.x - JT.RVX, l.B.y - JT.RVY * u, l.B.z).applyAxisAngle(_zR, ang); _q.x += JT.RVX + tr; _q.y += JT.RVY * u; aim(l.m, l.F, _q); });
    });
  }
  setReverser(0);
  return { root, comps, byId, SPIN, setReverser, getFlame: () => null, no };
}

comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE + 0.5, YE + 0.9, ZE + 0.5], engine: true,
  text: 'The slim, long nacelle is typical of the 737-200: the fan duct runs the full length of the engine to the mixer nozzle. At the front is the inlet, de-iced with bleed air, at the rear the target-type thrust reverser. In flight its two buckets form the end of the nacelle; for reverse thrust they travel aft on links and close behind the nozzle, turning the whole jet forward. The buckets are rotated 35° from the horizontal so that the jet blows inboard over and outboard under the wing instead of lifting the flaps. For this the Advanced version got a nacelle about one metre longer. Hide the nacelle and the JT8D lies exposed with all its stages.',
  facts: [['Length', 'approx. 6 m with thrust reverser'], ['Intake', 'Aluminium lip, anti-iced with bleed air'], ['Thrust reverser', 'Target type: two buckets turn the whole jet'], ['Ground clearance', 'approx. 0.5 m']],
  parts: ['Air intake', 'Nacelle and fan duct', 'Target-type thrust reverser']
});
comp({
  id: 'triebwerk', name: 'Pratt & Whitney JT8D engine', short: 'JT8D', cat: 'Engines', ata: '72', color: 0x9fb4c8, anchor: [XE + 2.6, YE - 0.1, ZE + 0.9], engine: true,
  text: 'Two JT8Ds, a first-generation two-spool turbofan with a low bypass ratio (about 1:1). The low-pressure shaft (N1) carries the 2-stage fan and 4 further compressor stages and is driven by 3 turbine stages; the high-pressure shaft (N2) carries 7 compressor stages and 1 turbine stage. The combustor consists of 9 individual flame tubes in a ring (can-annular combustor). It is controlled hydromechanically via a fuel control unit, without a computer. The JT8D is loud and smokes visibly; with over 14,000 built it was one of the most produced jet engines.',
  facts: [['Take-off thrust', '64–71 kN (JT8D-9A to -17)'], ['Bypass ratio', 'approx. 1:1'], ['Stages', '2 Fan + 4 ND + 7 HD | 1 HD + 3 ND'], ['Combustor', '9 flame tubes (can-annular)'], ['Control', 'hydromechanical, thrust levers with EPR indication']],
  parts: ['Fan', 'Low-pressure compressor', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Shafts', 'Mixer and nozzle']
});
comp({
  id: 'anbau', name: 'Engine accessories', short: 'Accessories', cat: 'Engines', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.9, YE - 0.6, ZE + 0.5], engine: true,
  text: 'At the bottom of the fan case a gearbox drives the accessories: the generator with constant speed drive (CSD), the system A hydraulic pump, the fuel pump with hydromechanical fuel control unit (FCU), the air starter and the oil pumps. The starter turns with bleed air from the APU, from the other engine or from a ground cart.',
  facts: [['Generator', 'approx. 40 kVA, regulated to 400 Hz via CSD'], ['Hydraulic pump', 'System A on both engines'], ['Control', 'hydromechanical fuel control unit (FCU)'], ['Starting', 'Air starter, bleed air from APU, other engine or ground cart']],
  parts: ['Gearbox', 'Generator with CSD', 'Hydraulic pump', 'Fuel control unit', 'Starter', 'Oil tank']
});
c = comp({
  id: 'pylone', name: 'Engine mount', short: 'Mounting', cat: 'Engines', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 2.4, YE + 0.8, ZE + 0.2], engine: true,
  text: 'Unlike on modern jets, the JT8D hangs almost without a pylon directly under the wing: a short strut connects the top of the nacelle to the wing box. This makes the 737 sit low, and baggage can be loaded without equipment. The price: little ground clearance, which is why later 737s with larger engines needed flattened inlets. Fuel, bleed air, hydraulics and cables run through the mounting.',
  facts: [['Design', 'short strut, nacelle directly under the wing'], ['Lines', 'Fuel, bleed air, hydraulics, electrics'], ['Consequence', 'low fuselage, little nacelle ground clearance']],
  parts: ['Strut', 'Fairing', 'Firewall']
});
(function () {
  /* Verkleidung von der Gondeloberseite bis an die Flügelunterseite; vor der Flügelnase steigt sie als kurzer Träger zur Vorderkante an */
  const le = W.le(ZE), ch = W.ch(ZE);
  const lowY = x => foilPt(W, ZE, clamp((x - le) / ch, 0, 0.98), -1)[1];
  const secs = stepsBy(0.7, 5.0, 0.1).map(s => {
    const x = XE + s, nac = YE + jtOut(s), top = x < le ? lerp(nac + 0.02, W.yr(ZE) - 0.01, Math.pow(sstep(XE + 0.7, le + 0.05, x), 0.8)) : Math.max(lowY(x) + 0.04, nac + 0.03);
    return { x, y0: nac - 0.08, y1: top, w: s < 1.3 ? lerp(0.02, 0.24, sstep(0.7, 1.3, s)) : s > 4.3 ? lerp(0.24, 0.04, sstep(4.3, 5.0, s)) : 0.24, z: ZE };
  });
  c.add(both(loft(secs, 2.4, 20)), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Strut and fairing');
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', vortex: 'gondel', agb: 'anbau' };
const ENG = [];
SIDES.forEach(side => {
  const E = buildJT8D(side > 0 ? 1 : 2, side); E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g);
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)'), sh = id === 'gondel';
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
