/* ====================== TRIEBWERKE: PRATT & WHITNEY JT8D (aus dem JT8D-Schnittmodell übernommen) ======================
   Die Geometrie kommt aus jt8d-geo.js (window.buildJT8D), dem Schnittmodell der Seite jt8d/: Gondel der 737-200 mit Einlauf,
   Verkleidung, Schubrohr und Schalen-Schubumkehrer, innen 2-stufiger Fan, 4-stufiger Niederdruck- und 7-stufiger Hochdruckverdichter,
   9 Brennkammerrohre, 1-stufige Hochdruck- und 3-stufige Niederdruckturbine, Wellen, Lager und Anbaugeräte.
   Lage: Einlauflippe bei x = XE, Triebwerksachse bei (YE, ±ZE). Im Modell liegt die Lippe bei s = -1,02, darum sitzt der Bausatz bei XE + 1,02. */
const XE = 10.45, YE = -1.59, ZE = 4.25;   // YE: tiefster Punkt der Gondel 0,55 m über Boden (Boeing D6-58325-6, Tabelle 2.3.1: 0,51 bis 0,58 m)
const ENG_URL = '../jt8d/', ENG_NAME = 'The Low-Bypass Turbofan (JT8D)';
const JT_LIP = 1.02;
/* Oberseite der Gondel über der Achse, x ab der Einlauflippe (für den Träger) */
let jtTop = x => 0.6;
/* Wirbelauflöser unter dem Einlauf (Kiespisten-Option der -200), x ab der Lippe */
function vortexGeo() { return merge([rod(V(0.25, -0.60, 0), V(-0.12, -0.80, 0), 0.028, 8), sph(0.034, -0.12, -0.80, 0, 1, 1, 1, 8, 6)]); }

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
const MAPE = { inlet: 'gondel', cowl: 'gondel', tailpipe: 'gondel', reverser: 'gondel', agb: 'anbau', start: 'anbau', fcu: 'anbau', oil: 'anbau', fuel: 'anbau', ign: 'anbau', bleed: 'anbau', ai: 'anbau', sens: 'anbau', fire: 'anbau', mounts: 'pylone' };
/* Was man bei geschlossener Gondel nicht sieht; Nasenhaube, Fan, Konus und die Kanalwände bleiben sichtbar (durch Einlauf und Düse) */
const ENG_OPEN = ['dome', 'inletcase', 'fan', 'fancase', 'fanexit', 'cone', 'exhcase', 'ductout', 'ductin', 'inlet', 'cowl', 'tailpipe', 'reverser'];
const ENG_SHADOW = ['inlet', 'cowl', 'reverser'];
const ENG = [];
SIDES.forEach(side => {
  const E = window.buildJT8D(DPR); E.no = side > 0 ? 1 : 2; E.side = side; ENG.push(E);
  jtTop = x => E.naR(x - JT_LIP, 0);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE + JT_LIP, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  /* Flügelanschluss des Schnittmodells entfällt, der Träger unten ersetzt ihn */
  const pl = E.byId.pylon; if (pl) { E.root.remove(pl.g); E.comps.splice(E.comps.indexOf(pl), 1); delete E.byId.pylon; }
  /* Gondelhaut in der Lackierung (Nachtblau), Lippe bleibt blank */
  ['inlet', 'cowl'].forEach(id => { const ec = E.byId[id], c0 = new T.Color(ec.color).convertSRGBToLinear(); ec.mats.forEach(m => { if (Math.abs(m.color.r - c0.r) + Math.abs(m.color.g - c0.g) + Math.abs(m.color.b - c0.b) < 1e-4) { m.color.set(NIGHT).convertSRGBToLinear(); m.metalness = 0.1; m.roughness = 0.4; } }); });
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g); ec.g.visible = true; ec.inner = ENG_OPEN.indexOf(ec.id) < 0;
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)'), sh = ENG_SHADOW.indexOf(ec.id) >= 0;
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
  const vd = new T.Mesh(vortexGeo(), byId.gondel.m(0xc0c5ca, { metal: 0.8, rough: 0.3 })); vd.position.set(XE, YE, ZE * side); byId.gondel.g.add(vd);
  vd.traverse(o => { o.userData.sub = 'Vortex dissipator at the inlet (gravel kit) · Engine ' + E.no; });
});
(function () {
  /* Verkleidung von der Gondeloberseite bis an die Flügelunterseite */
  const lowY = x => { const le = W.le(ZE), ch = W.ch(ZE), f = (x - le) / ch; return f <= 0 ? W.yr(ZE) - 0.02 + Math.min(0.3, -f * 0.6) * 0 : foilPt(W, ZE, Math.min(f, 0.98), -1)[1]; };
  const secs = stepsBy(1.1, 5.0, 0.1).map(s => { const x = XE + s, top = Math.max(lowY(x) + 0.04, YE + jtTop(s) + 0.03); return { x, y0: YE + jtTop(s) - 0.06, y1: top, w: s < 1.6 ? lerp(0.03, 0.22, sstep(1.1, 1.6, s)) : s > 4.4 ? lerp(0.22, 0.04, sstep(4.4, 5.0, s)) : 0.22, z: ZE }; });
  c.add(both(loft(secs, 3, 20)), c.m(0xc6ccd2, paint({ rough: 0.45 })), null, 'Strut and fairing');
})();
