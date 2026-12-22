/* ====================== TRIEBWERKE: GENERAL ELECTRIC CF34-8C5 (eigenes Schnittmodell) ======================
   Lokale Achsen: x nach hinten ab der Einlauflippe, y oben, z seitlich; Triebwerksmitte (XE, YE, ±ZE) am Heckrumpf.
   Bauform: Zweiwellen-Mantelstrom, Nebenstromverhältnis ca. 5 : 1, 1 Fan-Stufe (N1), 10-stufiger Hochdruckverdichter (N2),
   Ringbrennkammer, 2-stufige Hochdruck- und 4-stufige Niederdruckturbine, getrennte Düsen,
   Schubumkehrer mit verschiebbarer Haube und Umlenkgittern (Cascades) nur im Fan-Strom. */
const XE = 25.35, YE = 0.70, ZE = 2.40;
const EN = { R: 0.76, L: 3.52, FN: 2.52, RV: 1.62 };        // grösster Radius, Gesamtlänge, Ende der Fan-Düse, Beginn der Schiebehaube
/* Gondelprofil aussen und Fan-Kanal innen (Radius über x), Kernverkleidung und Düsenkegel */
const enOut = pchip([[0, 0.565], [0.04, 0.615], [0.15, 0.67], [0.45, 0.735], [0.9, 0.76], [1.5, 0.755], [2.0, 0.705], [2.52, 0.615]]);
const enIn = pchip([[0, 0.565], [0.05, 0.530], [0.25, 0.520], [0.55, 0.570], [0.8, 0.592], [1.3, 0.598], [1.8, 0.63], [2.2, 0.622], [2.52, 0.598]]);
const enCore = pchip([[1.0, 0.315], [1.3, 0.37], [1.8, 0.44], [2.3, 0.445], [2.75, 0.385], [3.2, 0.315]]);
/* kurzer, stumpfer Düsenkegel */
const enPlug = pchip([[2.72, 0.20], [2.95, 0.205], [3.18, 0.165], [3.36, 0.105], [3.47, 0.055], [3.52, 0.02]]);
function buildCF34(no) {
  const root = new T.Group(), comps = [], byId = {}, SPIN = [];
  const mk = (id, name, spool, inner) => { const c = { id, name, spool: spool || 0, g: new T.Group(), stat: new T.Group(), rot: new T.Group(), inner: !!inner }; c.g.add(c.stat, c.rot); root.add(c.g); comps.push(c); byId[id] = c; return c; };
  const add = (c, geo, m, rot) => { const me = new T.Mesh(geo, m); (rot ? c.rot : c.stat).add(me); return me; };
  const shell = (f, x0, x1, n, seg) => lathe(range(x0, x1, n).map(x => [f(x), x]), seg || 48, 'x');
  const disc = (x, r0, r1, w) => lathe([[r0, x - w / 2], [r1, x - w / 2], [r1, x + w / 2], [r0, x + w / 2]], 32, 'x');
  /* Schaufelkranz: n Schaufeln von r0 bis r1 in Station x, Sehne ch, Anstellung st */
  function blades(x, r0, r1, n, ch, st, th) {
    const L = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, g = new T.BoxGeometry(ch, r1 - r0, th || 0.006); g.translate(0, (r0 + r1) / 2, 0); g.applyMatrix4(new T.Matrix4().makeRotationY(st)); g.rotateX(a); g.translate(x, 0, 0); L.push(g); }
    return merge(L);
  }
  /* Fan-Schaufel mit breiter Sehne: innen flach, aussen stark verdreht und nach hinten gepfeilt */
  function fanBlades(n) {
    const L = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      L.push(gridGeo(range(0, 1, 9), range(0, 1, 7), (r, f) => {
        const R = lerp(0.19, 0.583, r), ch = lerp(0.15, 0.20, r), st = lerp(0.35, 1.05, r), k = f - 0.5, b = 0.018 * Math.sin(PI * f);
        const x = 0.80 + 0.03 * r * r + k * ch * Math.cos(st) + b * Math.sin(st), t = k * ch * Math.sin(st) - b * Math.cos(st), q = a + t / R;
        return [x, R * Math.cos(q), R * Math.sin(q)];
      }));
    }
    return merge(L);
  }
  const mPaint = mat(0xf2f4f6, paint({ rough: 0.35, side: T.DoubleSide })), mLip = mat(0xd9dde1, { metal: 1, rough: 0.16 }), mDuct = mat(0x8a929a, { metal: 0.4, rough: 0.55, side: T.DoubleSide });
  const inlet = mk('inlet', 'Air intake');
  add(inlet, shell(enOut, 0.10, 0.62, 12), mPaint); add(inlet, shell(enIn, 0.10, 0.72, 14), mDuct);
  add(inlet, lathe(range(0.10, 0, 8).map(x => [enIn(x), x]).concat(range(0, 0.10, 8).slice(1).map(x => [enOut(x), x])), 48, 'x'), mLip);
  /* feste Fan-Haube */
  const cowl = mk('fancowl', 'Fan cowl');
  add(cowl, shell(enOut, 0.62, EN.RV, 16), mPaint); add(cowl, shell(enIn, 0.72, EN.RV, 14), mDuct);
  [0.62, EN.RV - 0.005].forEach(x => add(cowl, lathe([[enOut(x) + 0.001, x - 0.004], [enOut(x) + 0.003, x], [enOut(x) + 0.001, x + 0.004]], 48, 'x'), mat(0x7c858d, { metal: 0.6, rough: 0.4 })));
  /* Schubumkehrer: Haube fährt 0,45 m nach hinten, Sperrklappen schliessen den Fan-Kanal, die Gitter lenken nach vorn */
  const rev = mk('reverser', 'Thrust reverser (translating cowl and cascades)');
  const sleeve = new T.Group(); rev.stat.add(sleeve);
  [[enOut, mPaint], [x => lerp(enIn(x), enOut(x) - 0.012, x > 2.45 ? (x - 2.45) / 0.07 * 0.6 : 0), mDuct]].forEach(q => sleeve.add(new T.Mesh(shell(q[0], EN.RV + 0.005, EN.FN, 18), q[1])));
  const CA = [];
  range(EN.RV + 0.02, EN.RV + 0.42, 8).forEach(x => CA.push(lathe([[enOut(x) - 0.085, x + 0.02], [enOut(x) - 0.035, x - 0.018]], 48, 'x')));
  for (let i = 0; i < 20; i++) { const a = (i + 0.5) / 20 * TAU, g = box(0.42, 0.04, 0.012, EN.RV + 0.22, 0.645, 0); g.rotateX(a); CA.push(g); }
  add(rev, merge(CA), mat(0x4a5259, { metal: 0.75, rough: 0.4, side: T.DoubleSide }));
  const DR = [];
  for (let i = 0; i < 10; i++) {
    const h = new T.Group(); h.rotation.x = (i + 0.5) / 10 * TAU; sleeve.add(h);
    const p = new T.Group(); p.position.set(1.78, 0.612, 0); h.add(p);
    p.add(new T.Mesh(box(0.20, 0.010, 0.33, 0.10, 0, 0), mat(0xaab1b8, { metal: 0.6, rough: 0.4 }))); DR.push(p);
  }
  const mFan = mat(0x6a737c, { metal: 0.9, rough: 0.28, side: T.DoubleSide }), mLP = mat(0x4f9fd0, { metal: 0.6, rough: 0.35 }), mHP = mat(0x2fb3a8, { metal: 0.6, rough: 0.35 }), mHot = mat(0xd9643a, { metal: 0.6, rough: 0.4 }), mLPT = mat(0xd39a3a, { metal: 0.6, rough: 0.4 });
  const fan = mk('fan', 'Fan and spinner', 1, false);
  add(fan, lathe([[0.001, 0.46], [0.05, 0.49], [0.10, 0.55], [0.15, 0.64], [0.185, 0.74], [0.195, 0.90]], 28, 'x'), mat(0x2c3238, { metal: 0.6, rough: 0.35 }), true);
  { const pts = range(0, 1, 30).map(f => { const r = lerp(0.02, 0.17, f), x = pchip([[0.001, 0.46], [0.05, 0.49], [0.10, 0.55], [0.15, 0.64], [0.185, 0.74]])(r) - 0.004, a = f * 5; return V(x, r * Math.cos(a), r * Math.sin(a)); });
    add(fan, tube(pts, 0.006, 5), mat(0xf4f4f0, { metal: 0, rough: 0.6 }), true); }
  add(fan, merge([fanBlades(28), disc(0.80, 0.06, 0.19, 0.14)]), mFan, true);
  /* Leitschaufeln hinter dem Fan */
  const ogv = mk('ogv', 'Outlet guide vanes', 0, false);
  add(ogv, blades(1.16, 0.34, 0.598, 40, 0.10, 0.12, 0.007), mat(0x9aa3ac, { metal: 0.6, rough: 0.4 }));
  const casing = mk('casing', 'Core cowl and case', 0, false);
  add(casing, shell(enCore, 1.02, 3.2, 24), mat(0xaab1b8, { metal: 0.75, rough: 0.35, side: T.DoubleSide }));
  const hpc = mk('hpc', 'High-pressure compressor (10 stages)', 2, true);
  const H1 = []; for (let i = 0; i < 10; i++) { const x = 1.22 + i * 0.066, r1 = 0.285 - i * 0.0085, r0 = lerp(0.155, 0.185, i / 9); H1.push(blades(x, r0, r1, 32 + i * 4, 0.034, 0.65, 0.004), disc(x, 0.10, r0, 0.028)); }
  H1.push(shell(x => lerp(0.15, 0.18, (x - 1.2) / 0.63), 1.2, 1.83, 6)); add(hpc, merge(H1), mHP, true);
  const comb = mk('comb', 'Annular combustor', 0, true);
  const flame = new T.Mesh(lathe([[0.215, 1.92], [0.235, 1.98], [0.235, 2.10], [0.225, 2.17], [0.265, 2.17], [0.30, 2.10], [0.30, 1.98], [0.265, 1.92], [0.215, 1.92]], 40, 'x'), mHot); comb.stat.add(flame);
  { const N = []; for (let i = 0; i < 18; i++) { const g = rod(V(1.90, 0.345, 0), V(1.94, 0.25, 0), 0.007, 6); g.rotateX(i / 18 * TAU); N.push(g); } N.push(new T.TorusGeometry(0.35, 0.009, 6, 48).rotateY(PI / 2).translate(1.90, 0, 0)); add(comb, merge(N), mat(0xd8b04a, { metal: 0.8, rough: 0.3 })); }
  const hpt = mk('hpt', 'High-pressure turbine (2 stages)', 2, true);
  add(hpt, merge([2.23, 2.33].map(x => merge([blades(x, 0.215, 0.292, 58, 0.04, -0.6, 0.007), disc(x, 0.09, 0.215, 0.05)]))), mHot, true);
  const lpt = mk('lpt', 'Low-pressure turbine (4 stages)', 1, true);
  const T3 = []; [2.44, 2.53, 2.62, 2.71].forEach((x, i) => T3.push(blades(x, 0.22, 0.315 + i * 0.012, 66 + i * 6, 0.045, -0.55, 0.006), disc(x, 0.07, 0.22, 0.035)));
  add(lpt, merge(T3), mLPT, true);
  const shafts = mk('shafts', 'Shafts N1 and N2', 0, true);
  add(shafts, cyl(0.04, 0.04, 1.95, 'x', 1.75, 0, 0, 14), mat(0x4c8fd9, { metal: 0.7, rough: 0.3 }));
  add(shafts, cyl(0.085, 0.085, 1.15, 'x', 1.78, 0, 0, 16, true), mat(0xe27b3b, { metal: 0.7, rough: 0.3, side: T.DoubleSide }));
  const mixer = mk('mixer', 'Core nozzle and exhaust cone', 0, false);
  add(mixer, merge([shell(enPlug, 2.74, 3.52, 20), sph(0.02, 3.52, 0, 0, 0.5, 1, 1, 12, 8)]), mat(0x7c746a, { metal: 0.85, rough: 0.45 }));
  add(mixer, shell(x => enCore(x) - 0.018, 2.75, 3.2, 8), mat(0x4e4740, { metal: 0.8, rough: 0.5, side: T.DoubleSide }));
  /* Anbaugeräte unten am Kerntriebwerk */
  const agb = mk('agb', 'Accessories: gearbox, integrated drive generator, hydraulic pump, fuel unit, starter, oil tank', 0, true);
  add(agb, merge([rbox(0.56, 0.09, 0.26, 0.03, 1.62, -0.33, 0), cyl(0.075, 0.075, 0.24, 'x', 1.42, -0.355, 0.11, 18), cyl(0.055, 0.055, 0.20, 'x', 1.80, -0.36, -0.10, 16), cyl(0.05, 0.05, 0.16, 'x', 1.80, -0.36, 0.09, 14), rbox(0.18, 0.09, 0.12, 0.02, 1.44, -0.36, -0.09), sph(0.06, 1.62, -0.30, 0.20, 1.6, 1, 1)]), mat(0xd9a54a, { metal: 0.5, rough: 0.45 }));
  function setReverser(k) { sleeve.position.x = 0.45 * k; DR.forEach(p => { p.rotation.z = -1.32 * sstep(0.25, 1, k); }); }
  return { root, comps, byId, SPIN, setReverser, getFlame: () => flame, no };
}

comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE + 0.6, YE + 0.9, ZE + 0.4], engine: true,
  text: 'The nacelles sit high on the rear fuselage. That keeps them away from stones and slush, lets the aircraft sit low on short gear legs, and gives little yaw if one engine fails. The inlet lip is heated with bleed air. For reverse thrust the rear part of the cowl slides aft, blocker doors close the fan duct, and the cascades turn only the fan air forward; the hot core jet still flows aft. The left reverser uses hydraulic system 1, the right one system 2.',
  facts: [['Position', 'rear fuselage, on horizontal pylons'], ['Intake', 'lip anti-iced with bleed air'], ['Thrust reverser', 'translating cowl with cascades, fan air only'], ['Hydraulics', 'left system 1, right system 2']],
  parts: ['Air intake', 'Fan cowl', 'Thrust reverser']
});
comp({
  id: 'triebwerk', name: 'General Electric CF34-8C5 engine', short: 'CF34', cat: 'Engines', ata: '72', color: 0x9fb4c8, anchor: [XE + 3.0, YE + 0.25, ZE + 0.4], engine: true,
  text: 'Two CF34-8C5 high-bypass turbofans. The low-pressure spool (N1) carries the single fan and is driven by four turbine stages; the high-pressure spool (N2) carries ten compressor stages and two turbine stages. Most of the air bypasses the core, about 5 parts to 1, which makes the engine quiet and economical. FADEC computers control the thrust. If one engine fails on take-off, automatic power reserve (APR) raises the other one to its maximum thrust.',
  facts: [['Maximum thrust', '64.5 kN (14,510 lbf) with APR'], ['Fan diameter', '1.17 m'], ['Bypass ratio', 'approx. 5:1'], ['Stages', '1 fan, 10 HP compressor | 2 HP, 4 LP turbine'], ['Combustor', 'annular'], ['Control', 'FADEC, two channels, N1 is the thrust setting']],
  parts: ['Fan', 'Outlet guide vanes', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Shafts', 'Core nozzle and exhaust cone']
});
comp({
  id: 'anbau', name: 'Engine accessories', short: 'Accessories', cat: 'Engines', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.6, YE - 0.45, ZE + 0.2], engine: true,
  text: 'The N2 spool drives a gearbox below the core. On it sit the integrated drive generator (IDG), which turns at a constant 12,000 rpm whatever the engine speed, the hydraulic pump, the fuel pump and metering unit, the oil pumps and the air turbine starter. The starter runs on bleed air from the APU, the other engine or a ground cart.',
  facts: [['Generator', 'IDG, 40 kVA, 115 V, 400 Hz'], ['Hydraulic pump', 'left engine system 1, right engine system 2'], ['Fuel', 'pump and metering unit, controlled by FADEC'], ['Starting', 'air turbine starter']],
  parts: ['Gearbox', 'Integrated drive generator', 'Hydraulic pump', 'Fuel metering unit', 'Starter', 'Oil tank']
});
c = comp({
  id: 'pylone', name: 'Engine pylons', short: 'Pylon', cat: 'Engines', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 1.9, YE + 0.2, 1.55], engine: true,
  text: 'A short horizontal pylon connects each nacelle to strong frames in the rear fuselage. Fuel, bleed air, hydraulics and cables cross through it. In a fire the crew pushes the fire switch, and shut-off valves close all these lines at once.',
  facts: [['Design', 'short horizontal strut to two strong frames'], ['Lines', 'fuel, bleed air, hydraulics, electrics'], ['Fire', 'shut-off valves outside the nacelle']],
  parts: ['Pylon', 'Mount beams', 'Firewall']
});
(function () {
  /* waagrechtes Profil vom Rumpf bis in die Gondel */
  const PY = { le: s => 25.75 + 0.22 * (s - 0.8), ch: s => 3.05 - 0.25 * (s - 0.8), tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, 0.60 + h + 0.03 * (s - 0.8), s] };
  c.add(both(foilGeo(PY, [0.70, 1.0, 1.3, 1.6, 1.85, 2.02], 0, 1, { nF: 18 })), c.m(0xffffff, paint({ rough: 0.4 })), null, 'Pylon');
  c.add(both(merge([26.35, 27.55].map(x => box(0.09, 0.16, 1.2, x, 0.62, 1.45)))), c.m(0x8a939b, { metal: 0.7, rough: 0.4 }), null, 'Mount beams', { cast: false });
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', agb: 'anbau' };
const ENG = [];
SIDES.forEach(side => {
  const E = buildCF34(side > 0 ? 1 : 2); E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g);
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)'), sh = id === 'gondel';
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
