// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: ISA, Polare, Decke, Driftdown, Korridor, Ausweichrouten, Reiseflugkurven.
// Aufruf: node driftdown/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d;

// ISA
check('ISA Meereshöhe σ = 1', near(R.atm(0).sigma, 1, 1e-6));
check('ISA FL360 −56.5 °C', near(R.atm(36089).T - 273.15, -56.5, 0.1), R.atm(36089).T);
check('ISA 10,000 ft σ ≈ 0.738', near(R.atm(10000).sigma, 0.738, 0.003), R.atm(10000).sigma);
check('wärmer: dünnere Luft', R.atm(20000, 15).sigma < R.atm(20000).sigma);

// Polare: (L/D)max ≈ 17, bei VMD induziert = parasitär
const LDmax = 1 / (2 * Math.sqrt(R.AC.CD0 * R.AC.k));
check('(L/D)max 16 … 18', LDmax > 16 && LDmax < 18, LDmax);
const vmd = R.vmdE(80, false), d = R.drag(80, 10000, vmd);
check('VMD: Di = Dp', near(d.Di, d.Dp, d.D * 0.01), [d.Di, d.Dp]);
check('VMD ist Minimum', R.drag(80, 10000, vmd * 0.95).D > d.D && R.drag(80, 10000, vmd * 1.05).D > d.D);
check('green dot (85 t) 220 … 245 kt', near(R.vmdE(85, true) / R.KT, 232, 13), R.vmdE(85, true) / R.KT);
check('VMD wächst mit √Masse', near(R.vmdE(90, true) / R.vmdE(60, true), Math.sqrt(1.5), 1e-9));

// Decke: netto tiefer als brutto, sinkt mit Masse, Wärme, Enteisung
const o = { m: 85, dT: 0, strat: 'gd' };
const cg = R.ceiling(o, 0), cn = R.ceiling(o, R.AC.net);
check('Decke brutto FL200 … FL250', cg > 20000 && cg < 25000, cg);
check('Nettodecke tiefer', cn < cg - 3000, [cg, cn]);
check('schwerer: tiefer', R.ceiling({ m: 95, dT: 0 }, 0) < cg);
check('wärmer: tiefer', R.ceiling({ m: 85, dT: 20 }, 0) < cg);
check('Enteisung: tiefer', R.ceiling({ m: 85, dT: 0, ai: true }, 0) < cg);
check('Gradient bei der Decke ≈ 0', near(R.gradAt(o, cg).g, 0, 2e-4));

// Driftdown: Netto liegt unter Brutto, Gradient netto = brutto − 1.1 %
const base = { m: 85, fl: 35000, sF: 60, route: 'cont', strat: 'gd', wind: 0, dT: 0 };
const r = R.driftdown(base);
check('Netto ≤ Brutto überall', r.pts.every(p => p.hn <= p.hg + 1e-6));
check('Netto-Gradient = Brutto − 1.1 %', near(r.pts[0].gn, r.pts[0].g - 0.011, 1e-9));
check('Normaltag: Weiterflug reicht', r.ok, r.minClr);
check('Ankunft in Turin', near(r.pts[r.pts.length - 1].hg, R.GEO.dest.ft, 1));
// 300 kt statt green dot: steiler
const std = R.driftdown(Object.assign({}, base, { strat: 'std' }));
check('300 kt steiler als green dot', std.pts[1].g < r.pts[1].g, [std.pts[1].g, r.pts[1].g]);
check('300 kt: weniger Abstand', std.minClr < r.minClr);
// Gegenwind steiler über Grund (Umkehren in den Nordwind)
const heavy = { m: 97, fl: 31000, dT: 20, ai: true, strat: 'gd' };
const calmB = R.driftdown(Object.assign({ sF: 240, route: 'back', wind: 0 }, heavy)), windB = R.driftdown(Object.assign({ sF: 240, route: 'back', wind: 80 }, heavy));
check('Nordwind: Umkehren spät zu tief', calmB.ok && !windB.ok, [calmB.minClr, windB.minClr]);
// Schwerer, heisser Tag: früher Ausfall → Weiterflug zu tief, Umkehren und Ausweichroute reichen; später Weiterflug ok
const h20 = Object.assign({ sF: 20, wind: 0 }, heavy);
check('schwer, km 20: weiter zu tief', !R.driftdown(Object.assign({ route: 'cont' }, h20)).ok);
check('schwer, km 20: umkehren ok', R.driftdown(Object.assign({ route: 'back' }, h20)).ok);
check('schwer, km 20: Ausweichroute ok', R.driftdown(Object.assign({ route: 'esc' }, h20)).ok);
check('schwer, km 90: weiter ok', R.driftdown(Object.assign({}, h20, { sF: 90, route: 'cont' })).ok);
check('Ausweichroute erst vor ESKAP', R.routeAfter('esc', R.ESKAP + 1) === null && !!R.routeAfter('esc', R.ESKAP - 1));

// Gelände und Korridor
const main = R.routeAfter('cont', 0), C = R.corridor(main);
const peak = Math.max(...C);
check('höchstes Gelände an der Airway 13,000 … 15,500 ft', peak > 13000 && peak < 15500, peak);
const Cv = R.corridor(R.routeAfter('esc', 0));
check('Tal deutlich tiefer als die Airway', Math.max(...Cv.slice(90, 220)) < peak - 4000, Math.max(...Cv.slice(90, 220)));
check('Zürich und Turin tief', R.hGrid(0, 0) < 3000 && R.hGrid(270, 0) < 2000, [R.hGrid(0, 0), R.hGrid(270, 0)]);

// Reiseflug: Lehrbuch-Reihenfolgen
const c = R.cruise({ m: 80, fl: 25000, wind: 0, dT: 0 });
check('VMP < VMD', c.vmp.ve < c.vmd.ve);
check('VMP ≈ 0.76 VMD', near(c.vmp.ve / c.vmd.ve, 0.76, 0.03), c.vmp.ve / c.vmd.ve);
check('Jet: Vx = VMD', near(c.vx.ve, c.vmd.ve, c.vmd.ve * 0.02));
check('Jet: Vy > Vx', c.vy.ve > c.vx.ve);
check('MRC > VMD', c.mrc.ve > c.vmd.ve);
check('LRC > MRC, 99 %', c.lrc.ve > c.mrc.ve && c.lrc.sr >= 0.99 * c.mrc.sr - 1e-9);
const lo = R.cruise({ m: 80, fl: 15000, wind: 0, dT: 0 });
check('ohne Wellenwiderstand MRC ≈ 1.32 VMD', near(lo.mrc.ve / lo.vmd.ve, 1.316, 0.03), lo.mrc.ve / lo.vmd.ve);
const hw = R.cruise({ m: 80, fl: 15000, wind: -100, dT: 0 }), tw = R.cruise({ m: 80, fl: 15000, wind: 100, dT: 0 });
check('Gegenwind: MRC schneller', hw.mrc.ve > lo.mrc.ve);
check('Rückenwind: MRC langsamer', tw.mrc.ve < lo.mrc.ve);
const hv = R.cruise({ m: 95, fl: 15000, wind: 0, dT: 0 });
check('schwerer: VMD höher', hv.vmd.ve > lo.vmd.ve);
const c37 = R.cruise({ m: 80, fl: 37000, wind: 0, dT: 0 });
check('FL370: MRC M.76 … M.82', c37.mrc.M > 0.76 && c37.mrc.M < 0.82, c37.mrc.M);
check('höher: mehr NM je Tonne', c37.mrc.sr > lo.mrc.sr);

console.log(ok + ' Prüfungen gut, ' + bad + ' falsch');
process.exit(bad ? 1 : 0);
