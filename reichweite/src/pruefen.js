// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Widerstandskurve, VMD/VMP/MRC/LRC, Wind, Masse, Höhe,
// Warteflug, Steigflug, Gleitflug und Cost Index. Aufruf: node reichweite/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : JSON.stringify(info)); } }
const kt = v => v / R.KT;

// ISA
check('ISA Meereshöhe σ = 1', Math.abs(R.atm(0).sigma - 1) < 1e-6);
check('ISA FL360 −56.5 °C', Math.abs(R.atm(36089).T - 273.15 + 56.5) < 0.1);

// Widerstandskurve und Kennzahlen
const A = R.curves({ ac: 'a321', m: 78, fl: 35000 });
check('Jet: VMP < VMD < MRC < LRC', A.vmp.ve < A.vmd.ve && A.vmd.ve < A.mrc.ve && A.mrc.ve < A.lrc.ve, [kt(A.vmp.ve), kt(A.vmd.ve), kt(A.mrc.ve), kt(A.lrc.ve)]);
check('Jet: geringster Verbrauch nahe VMD', Math.abs(A.minff.ve - A.vmd.ve) / A.vmd.ve < 0.08, [kt(A.minff.ve), kt(A.vmd.ve)]);
check('Jet: MRC M0.74 … M0.80', A.mrc.M > 0.74 && A.mrc.M < 0.80, A.mrc.M);
check('LRC = 99 % der besten Reichweite', Math.abs(A.lrc.sr / A.mrc.sr - 0.99) < 0.005, A.lrc.sr / A.mrc.sr);
const P = R.curves({ ac: 'dash', m: 26, fl: 25000 });
check('Propeller: beste Reichweite bei VMD', Math.abs(P.mrc.ve - P.vmd.ve) / P.vmd.ve < 0.06, [kt(P.mrc.ve), kt(P.vmd.ve)]);
check('Propeller: VMP < VMD', P.vmp.ve < P.vmd.ve);

// Wind: Gegenwind schneller, Rückenwind langsamer
const H = R.curves({ ac: 'a321', m: 78, fl: 35000, wind: -100 }), T = R.curves({ ac: 'a321', m: 78, fl: 35000, wind: 100 });
check('Gegenwind: MRC schneller', H.mrcw.ve > A.mrc.ve, [H.mrcw.M, A.mrc.M]);
check('Rückenwind: MRC langsamer', T.mrcw.ve < A.mrc.ve, [T.mrcw.M, A.mrc.M]);

// Masse: schwerer = schneller und tiefer
check('schwerer: VMD höher', R.curves({ ac: 'a321', m: 90, fl: 35000 }).vmd.ve > R.curves({ ac: 'a321', m: 65, fl: 35000 }).vmd.ve);
const o65 = R.srByLevel({ ac: 'a321', m: 65 }).opt.fl, o90 = R.srByLevel({ ac: 'a321', m: 90 }).opt.fl;
check('optimale Höhe sinkt mit Masse', o65 > o90, [o65, o90]);
check('optimale Höhe 78 t FL330 … FL370', (x => x >= 33000 && x <= 37000)(R.srByLevel({ ac: 'a321', m: 78 }).opt.fl));

// Reichweite: MRC fliegt am weitesten, VMD länger in der Luft
const run = s => R.cruiseRun({ ac: 'a321', m: 78, fl: 35000, fuel: 10, spd: s });
const rV = run('vmd'), rM = run('mrc'), rL = run('lrc'), rF = run('M0.82');
check('MRC weiter als VMD, LRC, M.82', rM.D > rV.D && rM.D > rL.D && rM.D > rF.D, [rV.D, rM.D, rL.D, rF.D]);
check('VMD am längsten in der Luft', rV.T > rM.T && rV.T > rF.T);
check('LRC: weniger als 1.5 % Reichweite weg', rL.D / rM.D > 0.985);

// Warteflug: Jet hoch länger, Propeller tief länger
const hj = fl => R.holdRun({ ac: 'a321', m: 70, fl, fuel: 4, spd: 'minff' }).T;
const hp = fl => R.holdRun({ ac: 'dash', m: 24, fl, fuel: 1.5, spd: 'minff' }).T;
check('Jet: Warten hoch länger', hj(35000) > hj(10000), [hj(10000), hj(35000)]);
check('Propeller: Warten tief länger', hp(5000) > hp(25000), [hp(5000), hp(25000)]);

// Steigflug: Vx steiler, Vy schneller
const cx = R.climbRun({ ac: 'a321', m: 75, h0: 0, dh: 10000, spd: 'vx', n: 2 }), cy = R.climbRun({ ac: 'a321', m: 75, h0: 0, dh: 10000, spd: 'vy', n: 2 });
check('Vx < Vy', cx.ve0 < cy.ve0);
check('Vx steilster Winkel', cx.gam0 > cy.gam0);
check('Vy höchste Steigrate', cy.roc0 > cx.roc0);
check('Vy schneller oben', cy.T < cx.T);

// Gleitflug: VMD am weitesten, VMP am längsten
const g = s => R.glideRun({ ac: 'a321', m: 70, fl: 35000, spd: s });
const gD = g('vmd'), gP = g('vmp'), gF = g('x1.35');
check('Gleiten: VMD am weitesten', gD.X > gP.X && gD.X > gF.X, [gD.X, gP.X, gF.X]);
check('Gleiten: VMP am längsten', gP.T > gD.T && gP.T > gF.T);
check('Gleitzahl 15 … 19', gD.ld0 > 15 && gD.ld0 < 19, gD.ld0);

// Cost Index: steigt mit CI, CI 0 = MRC
const ci = c => R.curves({ ac: 'a321', m: 78, fl: 35000, ci: c }).econ.M;
check('CI 0 = MRC', Math.abs(ci(0) - A.mrc.M) < 0.005, [ci(0), A.mrc.M]);
check('ECON steigt mit CI', ci(0) < ci(30) && ci(30) < ci(100) && ci(100) <= ci(999));
check('CI 999 nahe MMO', ci(999) > 0.80, ci(999));

console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
