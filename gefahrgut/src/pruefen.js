// Prüft die Daten ohne Browser: Pläne, Trennregeln, Abstände für radioaktive Stoffe, NOTOC und die Zahlen in den Fragen.
// Aufruf: node gefahrgut/src/pruefen.js
const R = require('./js/05-daten.js');
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } };

// Entwurf: genau die fünf gewollten Fehler, korrigierter Plan ohne Fehler
const d = R.check(R.PLANS.draft, true);
ok(d.bad.map(b => b.rule).sort().join() === 'avi,cao,food,ram,seg', 'Entwurf hat cao, seg, food, avi, ram: ' + d.bad.map(b => b.rule));
const g = R.check(R.PLANS.good, true);
ok(g.bad.length === 0, 'korrigierter Plan ohne Fehler: ' + g.bad.map(b => b.rule));
ok(R.PLANS.good.pos.lith === 'off', 'Lithiumbatterien (CAO) im korrigierten Plan ausgeladen');
// Trennregeln (Kernpaare der Tabelle 9.3.A)
ok(R.segX('3', '5.1') && R.segX('5.1', '3'), '3 / 5.1 getrennt');
ok(R.segX('4.2', '5.1') && R.segX('4.3', '8'), '4.2 / 5.1 und 4.3 / 8 getrennt');
ok(!R.segX('3', '8') && !R.segX('6.1', '9') && !R.segX('1.4S', '3'), '3/8, 6.1/9, 1.4S frei');
// Abstände radioaktiv (Tabelle 10.9.D), Summe der TI
[[0.5, 0.3], [1, 0.3], [2, 0.5], [2.6, 0.7], [3, 0.7], [4, 0.85], [5, 1.0], [10, 1.65], [50, 4.25]].forEach(([t, m]) => ok(R.ramDist(t) === m, 'Abstand bei TI ' + t + ': ' + R.ramDist(t) + ' statt ' + m));
ok(Math.abs(R.ramGap('f') - 0.97) < 0.005 && Math.abs(R.ramGap('t') - 0.57) < 0.005, 'Abstand Boden 0.97 m, oben 0.57 m');
ok(R.ramGap('f') >= R.ramDist(2.6) && R.ramGap('t') < R.ramDist(2.6), 'unten genug, oben zu wenig');
// Kennzeichen: jede Klasse aus ITEMS hat ein Etikett
R.ITEMS.forEach(it => it.lab.forEach(k => ok(R.HAZK[k] || R.HANDLING.some(h => h.k === k), it.id + ': Etikett ' + k)));
const ram = R.ITEMS.find(i => i.id === 'ram');
ok(ram.ti > 1 && ram.ti <= 10 && ram.cat === 'III-Yellow', 'TI 2.6 = III-Yellow');
// NOTOC: alle geladenen Sendungen mit Position
const nt = R.notoc(R.PLANS.good);
ok(nt.length === 8 && nt.every(r => r.i.un && r.i.erg && r.pos && r.pos.n), 'NOTOC 8 Zeilen mit UN-Nummer und Drill code');
// Zahlen in den Fragen
ok(Math.abs(0.03 * 100 - 3.0) < 1e-9, 'TI = Dosisleistung in 1 m × 100');
ok(R.ramDist(1.2 + 1.4) === 0.7, 'Frage TI 1.2 + 1.4 → 0.70 m');
console.log(n + ' Prüfungen, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
