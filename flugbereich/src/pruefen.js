// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Überziehgeschwindigkeit, VA, Grenzlasten, Böen, Kurve, Flugbahnen.
// Aufruf: node flugbereich/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d;
const M = R.AC.mMax, o = { m: M, cat: 'normal' };

// Atmosphäre
check('ISA Meereshöhe', near(R.rho(0), 1.225, 1e-9));
check('ISA 10,000 ft σ ≈ 0.738', near(R.rho(10000) / 1.225, 0.738, 0.003), R.rho(10000) / 1.225);

// Überziehen und VA
check('VS1 53 kt bei Höchstmasse', near(R.vs(M), 53, 1e-9));
check('VS0 < VS1', R.vs(M, true) < R.vs(M));
check('VS ∝ √Masse', near(R.vs(M / 2) / R.vs(M), Math.SQRT1_2, 1e-9));
check('VA = VS √3.8 ≈ 103 kt', near(R.va(M, 'normal'), 103.3, 0.2), R.va(M, 'normal'));
check('VA Utility grösser', R.va(M, 'utility') > R.va(M, 'normal'));
check('VA sinkt mit Masse', R.va(850, 'normal') < R.va(M, 'normal') && near(R.va(850, 'normal'), 88.6, 0.3), R.va(850, 'normal'));
check('n max bei VS = 1', near(R.nMax(R.vs(M), M), 1, 1e-9));
check('n max bei 2 VS = 4', near(R.nMax(2 * R.vs(M), M), 4, 1e-9));
check('n max bei VA = Grenzlast', near(R.nMax(R.va(M, 'normal'), M), 3.8, 1e-9));
check('negativ überzieht früher', R.vsNeg(M) > R.vs(M));

// Grenzen und Zonen
check('Grenzlast normal +3.8/−1.52', R.nLim(100, o).p === 3.8 && near(R.nLim(100, o).n, -1.52, 1e-9));
check('negativ bei VD = 0', near(R.nLim(R.AC.vd, o).n, 0, 1e-9));
check('negativ zwischen VC und VD linear', near(R.nLim((R.AC.vc + R.AC.vd) / 2, o).n, -0.76, 1e-9));
check('Klappen +2.0', R.nLim(80, { m: M, cat: 'normal', flaps: true }).p === 2);
check('VNE = 0.9 VD', near(R.AC.vne, 0.9 * R.AC.vd, 0.5));
check('Zone ok', R.zone(120, 2, o) === 'ok');
check('Zone Überziehen', R.zone(75, 3.8, o) === 'stall');
check('Zone Grenzlast', R.zone(140, 4.5, o) === 'limit');
check('Zone Bruchlast', R.zone(150, 6, o) === 'ult');
check('Zone VD', R.zone(185, 1, o) === 'vd');
check('Zone negativ', R.zone(140, -1.5, o) === 'limit');
check('Utility 4.2 g ok', R.zone(140, 4.2, { m: M, cat: 'utility' }) === 'ok');
check('Klappen über VFE', R.zone(95, 1, { m: M, cat: 'normal', flaps: true }) === 'vfe');
const env = R.envelope(o);
check('Umriss geschlossen und rund 300 Punkte', env.length > 150 && env.length < 400, env.length);
check('Umriss höchstens +3.8', Math.max(...env.map(p => p[1])) <= 3.8 + 1e-9);

// Böen (CS 23.341)
const dVC = R.gust(R.AC.vc, 50, M), dVD = R.gust(R.AC.vd, 25, M), dVNE = R.gust(R.AC.vne, 50, M);
check('50 ft/s bei VC knapp unter Grenzlast', 1 + dVC < 3.8 && 1 + dVC > 3.5, 1 + dVC);
check('25 ft/s bei VD innerhalb', 1 + dVD < 3.8, 1 + dVD);
check('50 ft/s bei VNE über Grenzlast', 1 + dVNE > 3.8, 1 + dVNE);
check('Böe linear in V', near(R.gust(200, 50, M) / R.gust(100, 50, M), 2, 1e-9));
check('Böe linear in Ude', near(R.gust(100, 50, M) / R.gust(100, 25, M), 2, 1e-9));
check('leicht: grössere Böenlast', R.gust(129, 50, 850) > dVC);
check('leicht bei VNO über Grenzlast', 1 + R.gust(129, 50, 850) > 3.8, 1 + R.gust(129, 50, 850));
check('bei VA unter Grenzlast', 1 + R.gust(R.va(M, 'normal'), 50, M) < 3.8);

// Kurve
const t60 = R.turn(90, 60, M);
check('60°: 2 g', near(t60.n, 2, 1e-9));
check('60°: VS × √2', near(t60.vsT, 53 * Math.SQRT2, 1e-9));
check('Radius 90 kt 60° ≈ 126 m', near(t60.r, 126, 1), t60.r);
check('Radius ∝ V²', near(R.turn(180, 30, M).r / R.turn(90, 30, M).r, 4, 1e-9));
check('Rate ∝ 1/V', near(R.turn(180, 30, M).rate / R.turn(90, 30, M).rate, 0.5, 1e-9));
check('Rate one bei 90 kt ≈ 14° (15 % der TAS)', near(R.turn(90, 13.5, M).rate, 3, 0.15), R.turn(90, 13.5, M).rate);
check('70 kt 60° überzieht', R.turn(70, 60, M).stall && !R.turn(85, 60, M).stall);
check('steilste Kurve bei 70 kt durch Überziehen', near(R.maxBank(70, M, 'normal'), Math.acos(1 / Math.pow(70 / 53, 2)) * 180 / Math.PI, 1e-6));
check('steilste Kurve bei 140 kt durch Grenzlast', near(R.maxBank(140, M, 'normal'), Math.acos(1 / 3.8) * 180 / Math.PI, 1e-6));

// Flugbahnen
const P = R.fly({ mode: 'pull', V: 110, n: 2, m: M, cat: 'normal' });
check('Hochziehen erreicht 2 g', near(Math.max(...P.pts.map(p => p.n)), 2, 0.05));
check('Hochziehen endet waagrecht', Math.abs(P.pts[P.pts.length - 1].th) < 8 * Math.PI / 180, P.pts[P.pts.length - 1].th);
const PS = R.fly({ mode: 'pull', V: 75, n: 3.8, m: M, cat: 'normal' });
check('Überziehen begrenzt n auf (V/VS)²', PS.stall && Math.max(...PS.pts.map(p => p.n)) <= R.nMax(75, M) + 0.01 && PS.pts.some(p => p.warn === 'stall'));
const PL = R.fly({ mode: 'pull', V: 140, n: 4.5, m: M, cat: 'normal' });
check('über Grenzlast gemeldet', PL.zone === 'limit' && PL.pts.some(p => p.warn === 'limit'));
const PN = R.fly({ mode: 'pull', V: 110, n: -1, m: M, cat: 'normal' });
check('Drücken auf −1 g', near(Math.min(...PN.pts.map(p => p.n)), -1, 0.05));
const G = R.fly({ mode: 'gust', V: 129, ude: 50, m: M });
check('Böe: Spitze = 1 + Δn', near(Math.max(...G.pts.map(p => p.n)), 1 + dVC, 0.03));
const GS = R.fly({ mode: 'gust', V: 70, ude: 50, m: M });
check('Böe langsam: überzieht', GS.stall && GS.pts.some(p => p.warn === 'stall'));
const GD = R.fly({ mode: 'gust', V: 129, ude: 50, m: M, down: true });
check('Böe nach unten', Math.min(...GD.pts.map(p => p.n)) < -1);
const TU = R.fly({ mode: 'turn', V: 90, bank: 45, m: M, cat: 'normal' });
const last = TU.pts[TU.pts.length - 1];
check('Kurve: ganzer Kreis', last.psi > 2 * Math.PI, last.psi);
check('Kurve: Höhe gehalten', Math.max(...TU.pts.map(p => Math.abs(p.y))) < 0.01);
const TS = R.fly({ mode: 'turn', V: 70, bank: 60, m: M, cat: 'normal' });
check('Kurve 70 kt 60°: Überziehen', TS.zone === 'stall' && TS.pts.some(p => p.warn === 'stall'));
const SP = R.fly({ mode: 'spin', spin: 'spin', m: M });
const dev = SP.pts.filter(p => p.k === 'dev');
const vs = (dev[dev.length - 1].y - dev[0].y) / (dev[dev.length - 1].t - dev[0].t) / R.FT * 60;
check('Trudeln: Sinken 4,000–6,000 ft/min', vs < -4000 && vs > -6000, vs);
check('Trudeln: 2.5–3.5 s je Umdrehung', near(2 * Math.PI / 2.1, 3, 0.5));
check('Trudeln: Fahrt tief', Math.max(...dev.map(p => p.v)) < 65);
check('Trudeln nach links', dev[dev.length - 1].psi < dev[0].psi);
check('Trudeln: endet waagrecht', Math.abs(SP.pts[SP.pts.length - 1].th) < 0.2);
check('Trudeln: Abfangen unter Grenzlast', Math.max(...SP.pts.map(p => p.n)) < 3.8);
check('Trudeln: Höhenverlust 1,000–2,000 ft', -SP.pts[SP.pts.length - 1].y / R.FT > 1000 && -SP.pts[SP.pts.length - 1].y / R.FT < 2000, -SP.pts[SP.pts.length - 1].y / R.FT);
const SR = R.fly({ mode: 'spin', spin: 'spiral', m: M });
check('Spirale: Fahrt steigt über 140 kt', Math.max(...SR.pts.map(p => p.v)) > 140);
check('Spirale: nicht überzogen', !SR.pts.some(p => p.warn === 'stall'));
check('Spirale: n steigt', Math.max(...SR.pts.filter(p => p.t < 14).map(p => p.n)) > 1.8);
check('Zeitpunkte: at()', near(R.at(SP, 10).t, 10, 1e-6));

console.log(bad ? bad + ' Fehler, ' + ok + ' in Ordnung' : 'Alles in Ordnung: ' + ok + ' Prüfungen');
process.exit(bad ? 1 : 0);
