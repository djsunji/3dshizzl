/* ====================== TRIEBWERKE: PRATT & WHITNEY JT8D (eigenes Schnittmodell) ======================
   Lokale Achsen: x nach hinten ab der Einlauflippe, y oben, z seitlich; Triebwerksmitte (XE, YE, ±ZE).
   Bauform JT8D-15/-17: Zweiwellen-Mantelstrom mit kleinem Nebenstromverhältnis (ca. 1 : 1), Fan-Kanal über die ganze Länge,
   2-stufiger Fan + 4-stufiger Niederdruckverdichter (N1), 7-stufiger Hochdruckverdichter (N2), 9 Brennkammerrohre,
   1-stufige Hochdruck- und 3-stufige Niederdruckturbine, Mischdüse und Schalen-Schubumkehrer (Target Reverser). */
const XE = 10.45, YE = -1.81, ZE = 4.25;
const ENG_URL = '';
const JT = { R: 0.68, L: 6.05 };
/* Gondelprofil aussen (Radius über x) und Kanal innen */
const jtOut = pchip([[0, 0.50], [0.08, 0.565], [0.25, 0.625], [0.6, 0.665], [1.2, 0.68], [3.6, 0.68], [4.6, 0.64], [5.4, 0.56], [6.05, 0.50]]);
const jtIn = pchip([[0, 0.50], [0.08, 0.46], [0.35, 0.455], [0.85, 0.515], [1.3, 0.53], [3.6, 0.55], [4.6, 0.52], [5.4, 0.45], [6.05, 0.44]]);
const jtCore = pchip([[1.25, 0.30], [1.6, 0.34], [2.3, 0.33], [2.4, 0.37], [3.0, 0.38], [3.5, 0.40], [4.2, 0.30], [4.9, 0.10]]);
function buildJT8D(no) {
  const root = new T.Group(), comps = [], byId = {}, SPIN = [];
  const mk = (id, name, spool, inner) => { const c = { id, name, spool: spool || 0, g: new T.Group(), stat: new T.Group(), rot: new T.Group(), inner: !!inner }; c.g.add(c.stat, c.rot); root.add(c.g); comps.push(c); byId[id] = c; return c; };
  const add = (c, geo, m, rot) => { const me = new T.Mesh(geo, m); (rot ? c.rot : c.stat).add(me); return me; };
  const shell = (f, x0, x1, n, seg) => lathe(range(x0, x1, n).map(x => [f(x), x]), seg || 40, 'x');
  const disc = (x, r0, r1, w) => lathe([[r0, x - w / 2], [r1, x - w / 2], [r1, x + w / 2], [r0, x + w / 2]], 32, 'x');
  /* Schaufelkranz: n Schaufeln von r0 bis r1 in Station x, Sehne ch, Anstellung st */
  function blades(x, r0, r1, n, ch, st, th) {
    const L = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, g = new T.BoxGeometry(ch, r1 - r0, th || 0.008); g.translate(0, (r0 + r1) / 2, 0); g.rotateX(0); g.applyMatrix4(new T.Matrix4().makeRotationY(st)); g.rotateX(a); g.translate(x, 0, 0); L.push(g); }
    return merge(L);
  }
  const mPaint = mat(NIGHT, paint({ rough: 0.4 })), mLip = mat(0xd9dde1, { metal: 1, rough: 0.16 }), mDuct = mat(0x7d858d, { metal: 0.5, rough: 0.5 });
  /* Einlauf mit polierter Lippe */
  const inlet = mk('inlet', 'Air intake');
  add(inlet, shell(jtOut, 0.06, 0.9, 16), mPaint); add(inlet, shell(jtIn, 0.06, 0.9, 16), mDuct);
  add(inlet, lathe(range(0, 1, 14).map(f => [lerp(jtIn(0.06), jtOut(0.06), (1 - Math.cos(PI * f)) / 2), 0.06 - 0.06 * Math.sin(PI * f)]), 40, 'x'), mLip);
  /* Fan-Verkleidung und Fan-Kanal bis zur Mischdüse */
  const cowl = mk('fancowl', 'Nacelle and fan duct');
  add(cowl, shell(jtOut, 0.9, 5.45, 30), mPaint); add(cowl, shell(jtIn, 0.9, 5.45, 30), mDuct);
  [1.0, 2.35, 3.6].forEach(x => add(cowl, lathe([[jtOut(x) + 0.002, x - 0.004], [jtOut(x) + 0.004, x], [jtOut(x) + 0.002, x + 0.004]], 40, 'x'), mat(0x8a939b, { metal: 0.6, rough: 0.4 })));
  /* Schalen-Schubumkehrer: zwei Halbschalen bilden das Düsenende; ausgefahren schwenken sie hinter die Düse */
  const rev = mk('reverser', 'Clamshell thrust reverser');
  const bucket = up => { const g = gridGeo(range(5.45, JT.L, 8), range(up ? 0 : PI, up ? PI : TAU, 20), (x, a) => [x, jtOut(x) * Math.sin(a), jtOut(x) * Math.cos(a)]); const gi = gridGeo(range(5.45, JT.L, 8), range(up ? 0 : PI, up ? PI : TAU, 20), (x, a) => [x, jtIn(x) * Math.sin(a), jtIn(x) * Math.cos(a)], { flip: true }); return merge([g, gi]); };
  const RV = [];
  [1, -1].forEach(u => {
    const pv = new T.Group(); pv.position.set(5.45, 0, 0); rev.stat.add(pv);
    const inner = new T.Group(); inner.position.set(-5.45, 0, 0); pv.add(inner);
    inner.add(new T.Mesh(bucket(u > 0), mat(0xb9bec4, { metal: 0.85, rough: 0.3 })));
    pv.userData.u = u; RV.push(pv);
  });
  /* Kerntriebwerk innen */
  const mFan = mat(0x59626b, { metal: 0.85, rough: 0.3 }), mLP = mat(0x4f9fd0, { metal: 0.6, rough: 0.35 }), mHP = mat(0x2fb3a8, { metal: 0.6, rough: 0.35 }), mHot = mat(0xd9643a, { metal: 0.6, rough: 0.4 }), mLPT = mat(0xd39a3a, { metal: 0.6, rough: 0.4 });
  const fan = mk('fan', 'Fan (2 stages) and spinner', 1, true);
  add(fan, lathe([[0.001, 0.70], [0.08, 0.74], [0.15, 0.85], [0.19, 0.98], [0.2, 1.05]], 24, 'x'), mat(0x2c3238, { metal: 0.6, rough: 0.35 }), true);
  add(fan, merge([blades(1.02, 0.19, 0.505, 27, 0.11, 0.55, 0.012), blades(1.2, 0.2, 0.51, 33, 0.09, 0.6, 0.01), disc(1.02, 0.05, 0.2, 0.08), disc(1.2, 0.05, 0.21, 0.07)]), mFan, true);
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
  function setReverser(k) { RV.forEach(pv => { pv.rotation.z = -pv.userData.u * 0.72 * k; }); }
  return { root, comps, byId, SPIN, setReverser, getFlame: () => null, no };
}

comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE + 0.5, YE + 0.9, ZE + 0.5], engine: true,
  text: 'The slim, long nacelle is typical of the 737-200: the fan duct runs the full length of the engine to the mixer nozzle. At the front is the inlet, de-iced with bleed air, at the rear the clamshell thrust reverser. In flight its two half-shells form the end of the nozzle; for reverse thrust they swing behind the nozzle and turn the whole jet forward at an angle. For this the Advanced version got a nacelle about one metre longer. Hide the nacelle and the JT8D lies exposed with all its stages.',
  facts: [['Length', 'approx. 6 m with thrust reverser'], ['Intake', 'Aluminium lip, anti-iced with bleed air'], ['Thrust reverser', 'Clamshell (target type), whole jet'], ['Ground clearance', 'approx. 0.5 m']],
  parts: ['Air intake', 'Nacelle and fan duct', 'Clamshell thrust reverser']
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
  /* Verkleidung von der Gondeloberseite bis an die Flügelunterseite */
  const lowY = x => { const le = W.le(ZE), ch = W.ch(ZE), f = (x - le) / ch; return f <= 0 ? W.yr(ZE) - 0.02 + Math.min(0.3, -f * 0.6) * 0 : foilPt(W, ZE, Math.min(f, 0.98), -1)[1]; };
  const secs = stepsBy(1.1, 5.0, 0.1).map(s => { const x = XE + s, top = Math.max(lowY(x) + 0.04, YE + JT.R + 0.03); return { x, y0: YE + jtOut(s) - 0.06, y1: top, w: s < 1.6 ? lerp(0.03, 0.22, sstep(1.1, 1.6, s)) : s > 4.4 ? lerp(0.22, 0.04, sstep(4.4, 5.0, s)) : 0.22, z: ZE }; });
  c.add(both(loft(secs, 3, 20)), c.m(0xc6ccd2, paint({ rough: 0.45 })), null, 'Strut and fairing');
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', vortex: 'gondel', agb: 'anbau' };
const ENG = [];
SIDES.forEach(side => {
  const E = buildJT8D(side > 0 ? 1 : 2); E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g);
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)'), sh = id === 'gondel';
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
