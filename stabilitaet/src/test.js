// Prüft den Rechenkern (05-rechnen.js) mit node: Vorzeichen und Richtungen, die die Lektionen behaupten.
// Aufruf: node stabilitaet/src/test.js
const R = require('./js/05-rechnen.js');
let bad = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FEHLER ') + t); if (!c) bad++; };
const C = o => Object.assign({}, R.CFG0, o), M = o => R.modes(C(o));
const m0 = M({});
// Statisch
ok(R.staticSim(C({}), 'pitch').cls === 'stable', 'Nicken: Schwerpunkt vor dem Neutralpunkt stabil');
ok(R.staticSim(C({ cg: 46 }), 'pitch').cls === 'neutral', 'Nicken: Schwerpunkt im Neutralpunkt neutral');
ok(R.staticSim(C({ cg: 52 }), 'pitch').cls === 'unstable', 'Nicken: Schwerpunkt dahinter instabil');
ok(R.staticSim(C({ tail: 20 }), 'pitch').cls === 'unstable', 'Nicken: kleines Höhenleitwerk instabil bei 25 % MAC');
ok(R.staticSim(C({ fin: 25 }), 'yaw').cls === 'unstable' && R.staticSim(C({ fin: 60 }), 'yaw').cls === 'stable', 'Gieren: Seitenleitwerk unter etwa 30 % instabil');
ok(R.staticSim(C({ dih: -4, sweep: 0 }), 'roll').cls === 'unstable' && R.staticSim(C({ dih: -4 }), 'roll').cls === 'stable', 'Rollen: Anhedral mit geradem Flügel instabil, mit Pfeilung noch stabil');
const clb = o => R.coeffs(C(o)).Clb;
ok(clb({ wing: 'high' }) < clb({ wing: 'low' }) && clb({ sweep: 35 }) < clb({ sweep: 0 }), 'Querstabilität: Hochdecker und Pfeilung stärker');
// Eigenformen
ok(m0.short.osc && m0.short.period > 3 && m0.short.period < 9 && m0.short.zeta > 0.4, 'Anstellwinkelschwingung: wenige Sekunden, stark gedämpft');
ok(m0.phugoid.osc && m0.phugoid.period > 80 && m0.phugoid.period < 160 && m0.phugoid.zeta < 0.1, 'Phygoide: 1 bis 2 Minuten, schwach gedämpft');
ok(!m0.roll.osc && m0.roll.tau > 0.5 && m0.roll.tau < 1.5, 'Rollbewegung: Zeitkonstante etwa 1 s');
ok(Math.abs(m0.spiral.re) < 0.003, 'Spiralbewegung der E195-E2 fast neutral');
ok(m0.dutch.osc && m0.dutch.period > 4 && m0.dutch.period < 8 && m0.dutch.zeta < 0.15, 'Taumelschwingung: wenige Sekunden, schwach gedämpft');
ok(M({ yd: true }).dutch.zeta > 0.3, 'Yaw damper dämpft die Taumelschwingung');
ok(M({ fc: 'low' }).dutch.zeta > m0.dutch.zeta && M({ fc: 'low' }).short.zeta > m0.short.zeta && M({ fc: 'low' }).roll.tau < m0.roll.tau, 'Tiefer: mehr Dämpfung');
ok(M({ fc: 'low' }).phugoid.period < m0.phugoid.period, 'Phygoide tiefer (kleinere TAS) kürzer');
ok(M({ fin: 140, dih: 0 }).spiral.re > 0.005 && M({ fin: 60, dih: 10 }).spiral.re < -0.003, 'Spirale: grosses Seitenleitwerk instabil, starke V-Stellung stabil');
ok(M({ fin: 150 }).dutch.zeta > m0.dutch.zeta && M({ dih: 10 }).dutch.zeta < m0.dutch.zeta, 'Taumelschwingung: grösseres Seitenleitwerk besser, mehr V-Stellung schlechter');
ok(M({ cg: 52 }).short.re > 0, 'Schwerpunkt hinter dem Neutralpunkt: Anstellwinkel divergiert');
// Simulation und Eigenwerte passen zusammen: Periode der Taumelschwingung aus den Nulldurchgängen
const s = R.simulate(C({}), 'dutch'), b = s.X.map(x => x[R.IX.b]), z = [];
for (let i = 400; i < b.length; i++) if (b[i - 1] < 0 && b[i] >= 0) z.push(s.t[i]);
const T = (z[z.length - 1] - z[0]) / (z.length - 1);
ok(Math.abs(T - m0.dutch.period) < 0.3, 'Simulation und Eigenwert: Periode ' + T.toFixed(2) + ' s gegen ' + m0.dutch.period.toFixed(2) + ' s');
const sp = R.simulate(C({}), 'phugoid'), u = sp.X.map(x => x[R.IX.u]);
let tmin = 0; for (let i = 1; i < u.length; i++) if (sp.t[i] > 20 && sp.t[i] < 100 && u[i] > u[Math.round(tmin / sp.h)]) tmin = sp.t[i];
ok(tmin > 50 && tmin < 70, 'Phygoide: schnellster Punkt nach etwa einer halben Periode (' + tmin.toFixed(0) + ' s)');
console.log(bad ? bad + ' Fehler' : 'alles gut');
process.exit(bad ? 1 : 0);
