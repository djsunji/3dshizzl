// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Gradienten, Wolkenbasis, Föhn, Thermik, Stabilität und Auslenkung.
// Aufruf: node atmosphaere/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d;
const B = { top: 18000, inv: 'off', invBase: 6000, invDepth: 1000, invDT: 4 };

// Gradienten und Wolkenbasis (Lehrwerte der Prüfung)
check('DALR 3', R.DALR === 3);
check('Basis 400 ft je °C', R.lclOf(20, 12) === 3200, R.lclOf(20, 12));
check('Basis 4,000 ft bei 24/14', near(R.lclOf(24, 14), 4000, 1));
check('SALR warm ≈ 1.3', near(R.salr(20, 1000), 1.3, 0.1), R.salr(20, 1000));
check('SALR 0 °C, 10,000 ft ≈ 1.8', near(R.salr(0, 10000), 1.8, 0.15), R.salr(0, 10000));
check('SALR kalt ≈ 2.6', near(R.salr(-30, 25000), 2.6, 0.15), R.salr(-30, 25000));
for (const [t, f] of [[30, 0], [10, 5000], [-10, 15000], [-50, 35000]]) check('SALR < DALR bei ' + t, R.salr(t, f) < R.DALR);
check('RH 100 % bei T = Td', near(R.rhOf(12, 12), 100, 0.01));
check('Taupunkt aus RH', near(R.tdOf(20, R.rhOf(20, 8)), 8, 0.01));

// Umgebung: ISA, Inversion, Tropopause
const isa = R.envTable(Object.assign({}, B, { h0: 0, T0: 15, elr: 1.98 }));
check('ISA 10,000 ft ≈ −4.8', near(isa.at(10000), -4.8, 0.05), isa.at(10000));
check('ISA Tropopause konstant', near(isa.at(38000), isa.at(36000), 0.01));
const inv = R.envTable(Object.assign({}, B, { h0: 1500, T0: 20, elr: 2, inv: 'inv', invBase: 6000 }));
check('Inversion +4 °C', near(inv.at(7000) - inv.at(6000), 4, 0.01), inv.at(7000) - inv.at(6000));

// Föhn: Tessin 1,000 ft, 20 °C, Taupunkt 12; Kamm 10,000 ft; Zürich 1,500 ft
const E = h0 => Object.assign({}, B, { h0, T0: 20, elr: 1.98 });
const f = R.overRidge(E(1000), 20, 12, 10000, 1500);
check('Föhn: Basis 4,200 ft', f.lcl === 4200, f.lcl);
check('Föhn: am Kamm um 0 °C', near(f.crest.t, 1, 1.2), f.crest.t);
check('Föhn: Zürich ≈ 26.5 °C', near(f.lee.t, 26.5, 0.5), f.lee.t);
check('Föhn: trocken (RH < 35 %)', f.rhLee < 35, f.rhLee);
check('Föhn: wärmer als ohne Wolke', f.gain > 4, f.gain);
check('Föhn: keine freie Konvektion', f.free === null);
const d = R.overRidge(E(1000), 20, -4, 10000, 1500);
check('Trocken: keine Wolke', d.base === null);
check('Trocken: nur Höhenunterschied', near(d.lee.t, 18.5, 0.05), d.lee.t);
const st = R.overRidge(Object.assign({}, B, { h0: 1000, T0: 24, elr: 2.6 }), 24, 18, 10000, 1500);
check('Labil: Cb über dem Kamm', st.free > 30000 && st.lfc !== null, [st.free, st.lfc]);

// Thermik: die Wetterlagen der Seite
const th = (o) => R.thermal(Object.assign({}, B, { h0: 1500 }, o), o.heat, o.Td0);
const cu = th({ T0: 22, Td0: 13, heat: 2, elr: 2.7, inv: 'inv', invBase: 8500 });
check('Schönwetter-Cu unter der Inversion', cu.kind === 'cu' && cu.capped, [cu.kind, cu.top, cu.capped]);
check('Cu-Basis ≈ Spread × 400', near(cu.base, 1500 + R.lclOf(24, 13), 100), cu.base);
const cb = th({ T0: 26, Td0: 18, heat: 2, elr: 2.6, inv: 'off' });
check('Cb bis zur Tropopause', cb.kind === 'cb' && cb.top >= 34000 && cb.top <= R.TROPO + 1500, [cb.kind, cb.top]);
const blue = th({ T0: 26, Td0: 6, heat: 2, elr: 2.8, inv: 'inv', invBase: 6000 });
check('Blauthermik: keine Wolke', !blue.cloud, blue);
const cold = th({ T0: 22, Td0: 14, heat: 0, elr: 2.7, inv: 'inv', invBase: 8500 });
check('Ohne Sonne keine Thermik', cold.top === 1500, cold.top);

// Stabilität
const cls = (e, s) => R.stability(e, s).k;
check('1.0 absolut stabil', cls(1, 1.8) === 'stable');
check('2.6 bedingt labil', cls(2.6, 1.8) === 'cond');
check('3.5 absolut labil', cls(3.5, 1.8) === 'unstable');
check('Inversion', cls(-2, 1.8) === 'inv'); check('Isotherm', cls(0, 1.8) === 'iso'); check('ISA bedingt labil', cls(1.98, 1.5) === 'cond');

// Auslenkung: 1,000 ft anheben und loslassen, 1,200 s rechnen
function push(elr, sat, top) {
  const env = R.envTable(Object.assign({}, B, { h0: 1500, T0: 20, elr, top: top || 18000 })), P = R.pushInit(env, 6000, sat, 0); P.z = 7000;
  let back = false, maxD = 0;
  for (let t = 0; t < 1200; t += 0.5) { R.pushStep(env, P, 0.5, 0.0016); if (P.z < 6000) back = true; maxD = Math.max(maxD, Math.abs(P.z - 6000)); }
  return { back, maxD };
}
check('Stabil: kommt zurück', push(1, false).back);
check('Bedingt labil trocken: zurück', push(2.6, false).back);
check('Bedingt labil gesättigt: läuft weg', !push(2.6, true).back && push(2.6, true).maxD > 3000, push(2.6, true));
check('Absolut labil: läuft weg', push(3.5, false, 9000).maxD > 2000, push(3.5, false, 9000));

console.log(bad ? bad + ' Fehler, ' + ok + ' in Ordnung' : 'Alles in Ordnung (' + ok + ' Prüfungen)');
process.exit(bad ? 1 : 0);
