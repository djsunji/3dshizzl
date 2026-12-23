/* ====================== TRIEBWERKE: WILLIAMS FJ44-4A-QPM (eigenes Schnittmodell) ======================
   Lokale Achsen: x nach hinten ab der Einlauflippe, y oben, z seitlich; Triebwerksmitte (XE, YE, ±ZE) am Heckrumpf.
   Bauform: Zweiwellen-Mantelstrom, 1 Fan-Stufe mit breiten Schaufeln ohne Dämpfer und axiale Mitteldruckstufen (N1),
   einstufiger Radialverdichter (N2), Ringbrennkammer, 1-stufige Hochdruck- und 2-stufige Niederdruckturbine, gemeinsame lange Düse.
   Kein Schubumkehrer. Die Innenteile sind nach der veröffentlichten Bauform der FJ44-Reihe vereinfacht gezeichnet. */
const XE = 10.83, YE = 0.44, ZE = 1.40;
const EN = { R: 0.52, L: 2.85, FN: 2.85, RV: 1.95 };        // grösster Radius, Gesamtlänge, Ende der Düse, Beginn des Düsenteils
/* Gondel nach Fotos: polierte Lippe, bauchige Mitte, stark eingezogen zur kleinen Düse */
const enOut = pchip([[0, 0.318], [0.03, 0.345], [0.12, 0.380], [0.35, 0.440], [0.65, 0.492], [1.00, 0.518], [1.30, 0.517], [1.65, 0.488], [2.00, 0.428], [2.40, 0.335], [2.70, 0.252], [2.85, 0.208]]);
const enIn = pchip([[0, 0.318], [0.04, 0.298], [0.20, 0.290], [0.50, 0.300], [0.74, 0.306], [0.95, 0.312], [1.30, 0.356], [1.75, 0.376], [2.05, 0.352], [2.40, 0.292], [2.85, 0.198]]);
const enCore = pchip([[0.92, 0.178], [1.10, 0.205], [1.40, 0.248], [1.85, 0.245], [2.15, 0.200], [2.40, 0.150]]);
const enPlug = pchip([[2.16, 0.105], [2.28, 0.108], [2.42, 0.085], [2.56, 0.045], [2.64, 0.012]]);
/* Austrittsebene leicht schräg: unten etwas länger als oben (Exact-Düse, lenkt den Strahl bei wenig Fahrt rund 3° nach oben);
   der hintere Teil der Gondel steigt leicht an */
const enScarf = (x, y) => x - 0.05 * sstep(2.3, 2.85, x) * (y / 0.20), enRise = x => 0.055 * sstep(1.5, 2.85, x) + 0.02 * (1 - sstep(0, 0.6, x));
function buildFJ44(no) {
  const root = new T.Group(), comps = [], byId = {}, SPIN = [];
  const mk = (id, name, spool, inner) => { const c = { id, name, spool: spool || 0, g: new T.Group(), stat: new T.Group(), rot: new T.Group(), inner: !!inner }; c.g.add(c.stat, c.rot); root.add(c.g); comps.push(c); byId[id] = c; return c; };
  const add = (c, geo, m, rot) => { const me = new T.Mesh(geo, m); (rot ? c.rot : c.stat).add(me); return me; };
  const scarf = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXY(i, enScarf(x, y), y + enRise(x)); } return g; };
  const shell = (f, x0, x1, n, seg) => scarf(lathe(range(x0, x1, n).map(x => [f(x), x]), seg || 56, 'x'));
  const disc = (x, r0, r1, w) => lathe([[r0, x - w / 2], [r1, x - w / 2], [r1, x + w / 2], [r0, x + w / 2]], 32, 'x');
  /* Schaufelkranz: n Schaufeln von r0 bis r1 in Station x, Sehne ch, Anstellung st */
  function blades(x, r0, r1, n, ch, st, th) {
    const L = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, g = new T.BoxGeometry(ch, r1 - r0, th || 0.004); g.translate(0, (r0 + r1) / 2, 0); g.applyMatrix4(new T.Matrix4().makeRotationY(st)); g.rotateX(a); g.translate(x, 0, 0); L.push(g); }
    return merge(L);
  }
  /* Fan-Schaufel mit breiter Sehne ohne Dämpfer: innen flach, aussen stark verdreht und nach vorn gepfeilt */
  function fanBlades(n) {
    const L = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      L.push(gridGeo(range(0, 1, 10), range(0, 1, 7), (r, f) => {
        const R = lerp(0.105, 0.299, r), ch = lerp(0.105, 0.150, Math.sin(PI * (0.25 + 0.5 * r))), st = lerp(0.38, 1.02, r), k = f - 0.5, b = 0.012 * Math.sin(PI * f);
        const x = 0.74 + 0.035 * Math.sin(PI * r) - 0.02 * r * r + k * ch * Math.cos(st) + b * Math.sin(st), t = k * ch * Math.sin(st) - b * Math.cos(st), q = a + t / R;
        return [x, R * Math.cos(q), R * Math.sin(q)];
      }));
    }
    return merge(L);
  }
  const mPaint = mat(0xf2f4f6, paint({ rough: 0.35, side: T.DoubleSide })), mLip = mat(0xe3e7ea, { metal: 1, rough: 0.12 }), mDuct = mat(0x8a929a, { metal: 0.4, rough: 0.55, side: T.DoubleSide });
  const inlet = mk('inlet', 'Air intake');
  add(inlet, shell(enOut, 0.08, 0.52, 12), mPaint); add(inlet, shell(enIn, 0.08, 0.60, 14), mDuct);
  add(inlet, scarf(lathe(range(0.08, 0, 8).map(x => [enIn(x), x]).concat(range(0, 0.08, 8).slice(1).map(x => [enOut(x), x])), 56, 'x')), mLip);
  const cowl = mk('fancowl', 'Engine cowl');
  add(cowl, shell(enOut, 0.52, EN.RV, 20), mPaint); add(cowl, shell(enIn, 0.60, EN.RV, 18), mDuct);
  [0.52, EN.RV].forEach(x => add(cowl, scarf(lathe([[enOut(x) + 0.0006, x - 0.0025], [enOut(x) + 0.0015, x], [enOut(x) + 0.0006, x + 0.0025]], 56, 'x')), mat(0x7c858d, { metal: 0.6, rough: 0.4 })));
  const noz = mk('nozzle', 'Exact nozzle (no moving parts)');
  add(noz, shell(enOut, EN.RV, EN.FN - 0.10, 16), mPaint); add(noz, shell(enOut, EN.FN - 0.10, EN.FN, 4), mat(0x9a9288, { metal: 0.85, rough: 0.35, side: T.DoubleSide }));
  add(noz, shell(x => lerp(enIn(x), enOut(x), x > 2.80 ? (x - 2.80) / 0.05 * 0.9 : 0), EN.RV, EN.FN, 20), mat(0x6f675f, { metal: 0.75, rough: 0.5, side: T.DoubleSide }));
  const mFan = mat(0x6a737c, { metal: 0.9, rough: 0.28, side: T.DoubleSide }), mLP = mat(0x4f9fd0, { metal: 0.6, rough: 0.35 }), mHP = mat(0x2fb3a8, { metal: 0.6, rough: 0.35, side: T.DoubleSide }), mHot = mat(0xd9643a, { metal: 0.6, rough: 0.4 }), mLPT = mat(0xd39a3a, { metal: 0.6, rough: 0.4 });
  const fan = mk('fan', 'Fan and spinner', 1, false), spN = [[0.001, 0.50], [0.025, 0.525], [0.052, 0.565], [0.080, 0.615], [0.102, 0.675], [0.108, 0.80]];
  add(fan, lathe(spN, 28, 'x'), mat(0x2c3238, { metal: 0.6, rough: 0.35 }), true);
  { const f = pchip(spN), pts = range(0, 1, 30).map(k => { const r = lerp(0.012, 0.095, k), a = k * 5; return V(f(r) - 0.003, r * Math.cos(a), r * Math.sin(a)); });
    add(fan, tube(pts, 0.0035, { rs: 5, dens: 80 }), mat(0xf4f4f0, { metal: 0, rough: 0.6 }), true); }
  add(fan, merge([fanBlades(20), disc(0.74, 0.03, 0.108, 0.11)]), mFan, true);
  const ogv = mk('ogv', 'Outlet guide vanes', 0, false);
  add(ogv, blades(1.02, 0.195, 0.322, 34, 0.07, 0.12, 0.004), mat(0x9aa3ac, { metal: 0.6, rough: 0.4 }));
  const casing = mk('casing', 'Core cowl and case', 0, false);
  add(casing, lathe(range(0.92, 2.40, 20).map(x => [enCore(x), x]), 48, 'x'), mat(0xaab1b8, { metal: 0.75, rough: 0.35, side: T.DoubleSide }));
  const ipc = mk('ipc', 'Intermediate-pressure compressor (axial, on the N1 shaft)', 1, true);
  const I1 = []; [0.98, 1.05, 1.12].forEach((x, i) => { const r1 = 0.165 - i * 0.006, r0 = 0.105 + i * 0.008; I1.push(blades(x, r0, r1, 30 + i * 5, 0.030, 0.65, 0.003), disc(x, 0.045, r0, 0.022)); });
  add(ipc, merge(I1), mLP, true);
  /* Radialverdichter: Rad mit geschwungenen Schaufeln, die Luft tritt vorn ein und aussen aus */
  const hpc = mk('hpc', 'High-pressure compressor (centrifugal)', 2, true);
  { const L = [lathe([[0.045, 1.22], [0.062, 1.24], [0.085, 1.30], [0.125, 1.355], [0.185, 1.385], [0.185, 1.395], [0.10, 1.41], [0.045, 1.42]], 48, 'x')], hub = pchip([[0, 0.055], [0.5, 0.092], [1, 0.182]]), tip = pchip([[0, 0.135], [0.5, 0.148], [1, 0.183]]), hx = pchip([[0, 1.235], [0.5, 1.31], [1, 1.383]]), tx = pchip([[0, 1.235], [0.5, 1.285], [1, 1.355]]);
    for (let i = 0; i < 18; i++) L.push(gridGeo(range(0, 1, 10), [0, 1], (u, v) => { const r = lerp(hub(u), tip(u), v), x = lerp(hx(u), tx(u), v), a = i / 18 * TAU + 0.9 * Math.pow(1 - u, 2) - 0.35 * u; return [x, r * Math.cos(a), r * Math.sin(a)]; }));
    add(hpc, merge(L), mHP, true); }
  const comb = mk('comb', 'Annular combustor', 0, true);
  const flame = new T.Mesh(lathe([[0.115, 1.50], [0.128, 1.54], [0.128, 1.66], [0.120, 1.72], [0.165, 1.72], [0.205, 1.67], [0.210, 1.55], [0.180, 1.50], [0.115, 1.50]], 40, 'x'), mHot); comb.stat.add(flame);
  add(comb, merge([new T.TorusGeometry(0.228, 0.005, 6, 48).rotateY(PI / 2).translate(1.52, 0, 0)].concat(range(0, 1, 1).map(i => { const g = rod(V(1.58, 0.255, 0), V(1.60, 0.19, 0), 0.010, 8); g.rotateX(0.8 + i * 1.2); return g; }))), mat(0xd8b04a, { metal: 0.8, rough: 0.3 }));
  const hpt = mk('hpt', 'High-pressure turbine (1 stage)', 2, true);
  add(hpt, merge([blades(1.80, 0.125, 0.175, 46, 0.032, -0.6, 0.005), disc(1.80, 0.045, 0.125, 0.045)]), mHot, true);
  const lpt = mk('lpt', 'Low-pressure turbine (2 stages)', 1, true), T3 = [];
  [1.92, 2.04].forEach((x, i) => T3.push(blades(x, 0.118, 0.186 + i * 0.012, 48 + i * 6, 0.036, -0.55, 0.0045), disc(x, 0.035, 0.118, 0.028))); add(lpt, merge(T3), mLPT, true);
  const shafts = mk('shafts', 'Shafts N1 and N2', 0, true);
  add(shafts, cyl(0.022, 0.022, 1.34, 'x', 1.40, 0, 0, 14), mat(0x4c8fd9, { metal: 0.7, rough: 0.3 }));
  add(shafts, cyl(0.040, 0.040, 0.58, 'x', 1.52, 0, 0, 16, true), mat(0xe27b3b, { metal: 0.7, rough: 0.3, side: T.DoubleSide }));
  const mixer = mk('mixer', 'Core nozzle and exhaust cone', 0, false);
  add(mixer, lathe(range(2.16, 2.64, 16).map(x => [enPlug(x), x]), 40, 'x'), mat(0x7c746a, { metal: 0.85, rough: 0.45 }));
  add(mixer, lathe(range(2.10, 2.40, 6).map(x => [enCore(x) - 0.010, x]), 40, 'x'), mat(0x4e4740, { metal: 0.8, rough: 0.5, side: T.DoubleSide }));
  /* Anbaugeräte unten am Kerntriebwerk */
  const agb = mk('agb', 'Accessories: gearbox, starter-generator, fuel unit, oil pump and tank', 0, true);
  add(agb, merge([rbox(0.34, 0.05, 0.15, 0.015, 1.42, -0.275, 0), cyl(0.052, 0.052, 0.20, 'x', 1.26, -0.29, 0.045, 18), rbox(0.12, 0.065, 0.075, 0.012, 1.60, -0.29, 0.03), cyl(0.028, 0.028, 0.09, 'x', 1.58, -0.29, -0.05, 14), sph(0.040, 1.40, -0.245, 0.13, 1.9, 1, 1)]), mat(0xd9a54a, { metal: 0.5, rough: 0.45 }));
  return { root, comps, byId, SPIN, getFlame: () => flame, no };
}

comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE + 0.5, YE + 0.52, ZE + 0.2], engine: true,
  text: 'The nacelles sit high on the rear fuselage, above and behind the wing. The wing and the flaps shield the intakes from stones and water thrown up by the wheels, which is a condition for flying from gravel strips. The polished inlet lip is heated with bleed air. At the rear, the "Exact" nozzle has no moving parts: at low airspeed the jet clings to its curved wall and is turned about 3° upwards, which helps with trim and control on take-off; in cruise it flows straight aft. There is no thrust reverser: lift dump, brakes and the low approach speed have to do.',
  facts: [['Position', 'rear fuselage, on short pylons'], ['Intake', 'lip anti-iced with bleed air'], ['Nozzle', 'Exact: turns the jet approx. 3° at low speed, passive'], ['Thrust reverser', 'none']],
  parts: ['Air intake', 'Engine cowl', 'Exact nozzle']
});
comp({
  id: 'triebwerk', name: 'Williams FJ44-4A-QPM engine', short: 'FJ44', cat: 'Engines', ata: '72', color: 0x9fb4c8, anchor: [XE + 2.6, YE + 0.2, ZE + 0.25], engine: true,
  text: 'Two small twin-spool turbofans. The low-pressure spool (N1) carries the fan and axial compressor stages; the high-pressure spool (N2) drives a single centrifugal compressor, which is short and robust. FADEC computers with two channels control the thrust. If one engine fails on take-off, automatic thrust reserve (ATR) raises the other one from 3,420 to 3,600 lbf. The PC-24 has no APU: on the ground the right engine runs in Quiet Power Mode, far below normal idle, and supplies electricity and air.',
  facts: [['Take-off thrust', '15.2 kN (3,420 lbf) each'], ['With ATR', '16.0 kN (3,600 lbf), 10 min, one engine out'], ['Spools', '2: N1 fan and axial stages, N2 centrifugal compressor'], ['Turbines', '1 HP stage, 2 LP stages'], ['ITT limit', '855 °C take-off, 835 °C continuous'], ['Control', 'FADEC, two channels']],
  parts: ['Fan', 'Outlet guide vanes', 'Intermediate-pressure compressor', 'Centrifugal compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Shafts', 'Core nozzle and exhaust cone']
});
comp({
  id: 'anbau', name: 'Engine accessories', short: 'Accessories', cat: 'Engines', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.4, YE - 0.32, ZE + 0.1], engine: true,
  text: 'The N2 spool drives a gearbox below the core. The most important unit on it is the starter-generator: it turns the engine for the start, powered by battery 2 or external power, and becomes a 28 V DC generator once the engine runs. Next to it are the fuel pump and metering unit and the oil pump. A small alternator feeds the FADEC with its own power above about 80 % N2.',
  facts: [['Starter-generator', '28 V DC, up to 400 A per side'], ['Fuel', 'pump and metering unit, controlled by FADEC'], ['Starting', 'electric, light-off at approx. 17 % N2'], ['Ignition', 'two igniters']],
  parts: ['Gearbox', 'Starter-generator', 'Fuel metering unit', 'Oil pump', 'Oil tank']
});
c = comp({
  id: 'pylone', name: 'Engine pylons', short: 'Pylon', cat: 'Engines', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 1.4, YE + 0.1, 0.95], engine: true,
  text: 'A short horizontal pylon connects each nacelle to strong frames in the rear fuselage. Fuel, bleed air and cables cross through it. In a fire the crew presses ENG ISOL, and shut-off valves close the lines at once; FIRE XTING then discharges the bottle.',
  facts: [['Design', 'short horizontal strut to two strong frames'], ['Lines', 'fuel, bleed air, electrics'], ['Fire', 'shut-off valves outside the nacelle']],
  parts: ['Pylon', 'Mount beams']
});
(function () {
  const PY = { le: s => 11.42 + 0.30 * (s - 0.6), ch: s => 1.95 - 0.25 * (s - 0.6), tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, YE - 0.03 + h + 0.03 * (s - 0.6), s] };
  c.add(both(foilGeo(PY, [0.35, 0.6, 0.8, 1.0, 1.15], 0, 1, { nF: 18 })), c.m(0xffffff, paint({ rough: 0.4 })), null, 'Pylon');
  c.add(both(merge([11.95, 12.75].map(x => box(0.055, 0.09, 0.75, x, YE - 0.02, 0.86)))), c.m(0x8a939b, { metal: 0.7, rough: 0.4 }), null, 'Mount beams', { cast: false });
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', nozzle: 'gondel', agb: 'anbau' };
const ENG = [];
SIDES.forEach(side => {
  const E = buildFJ44(side > 0 ? 1 : 2); E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g);
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)'), sh = id === 'gondel';
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
