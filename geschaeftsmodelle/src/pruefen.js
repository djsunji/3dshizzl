// Prüft die Rechnungen ohne Browser: Flugpläne (keine Überschneidungen, Wellen am Drehkreuz, Bodenzeiten), Kennzahlen,
// Netzrechnung, Abfertigung (kritischer Pfad = Ende) und die Freiheiten der Luft.
// Aufruf: node geschaeftsmodelle/src/pruefen.js
const R = require('./js/05-rechnen.js');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FEHLER', m); } };
for (const m of R.MODEL_ORDER) {
  const F = R.fleetOf(m);
  F.forEach(f => {
    ok(f.legs.length > 0, m + ' ' + f.id + ' ohne Flüge');
    f.legs.forEach((l, i) => {
      ok(l.arr > l.dep, m + ' ' + f.id + ' Ankunft vor Abflug');
      ok(R.AP[l.a] && R.AP[l.b], m + ' Flughafen fehlt ' + l.a + ' ' + l.b);
      if (i) { const p = f.legs[i - 1]; ok(p.b === l.a, m + ' ' + f.id + ' Sprung ' + p.b + ' → ' + l.a); ok(l.dep - p.arr >= 20, m + ' ' + f.id + ' Bodenzeit ' + (l.dep - p.arr) + ' min in ' + l.a); }
    });
  });
  const st = R.statsOf(m);
  console.log(m.padEnd(5), String(st.n).padStart(3), 'Flugzeuge', st.blk.toFixed(1).padStart(5), 'h/Tag', st.legs.toFixed(1).padStart(4), 'Flüge', String(Math.round(st.leg)).padStart(4), 'min', st.aps, 'Flughäfen');
}
// Drehkreuz: Ankünfte der Kurzstrecke in den 60 min vor einer Welle, Abflüge nach der Mindestumsteigezeit
{
  const B = R.bankTimes('ZRH'), F = R.fleetOf('fsc').filter(f => f.type === 'jet');
  F.forEach(f => f.legs.forEach(l => {
    if (l.b === 'ZRH') ok(B.some(b => l.arr <= b - 5 && l.arr >= b - 60), 'Ankunft ausserhalb einer Welle ' + f.id + ' ' + l.arr);
    if (l.a === 'ZRH') ok(B.some(b => l.dep >= b + R.MCT && l.dep <= b + R.MCT + 35), 'Abflug ausserhalb einer Welle ' + f.id + ' ' + l.dep);
  }));
  const s1 = R.statsOf('fsc'), s2 = R.statsOf('lcc');
  ok(s2.blk > s1.blk + 3, 'Low cost muss deutlich mehr fliegen als die Kurzstrecke am Drehkreuz');
}
// Netzrechnung
ok(R.netMath(25).p2p === 300 && R.netMath(25).hub === 24, 'n(n−1)/2');
ok(R.netMath(10).p2p === 45, '10 Städte = 45');
ok(R.bankLinks(10, 10) === 90, 'Verbindungen einer Welle');
// Wege in den Lektionen
const P = (m, a, b, n) => { const p = R.pathOf(R.networkOf(m), a, b); ok(p && p.length === n, m + ' Weg ' + a + '–' + b + ' ' + JSON.stringify(p)); };
P('fsc', 'HAM', 'LIS', 3); P('fsc', 'BUD', 'JFK', 3); P('fsc', 'WAW', 'SIN', 3); P('ally', 'WAW', 'VIE', 3); P('ally', 'LIS', 'FRA', 3); P('lcc', 'STN', 'GRO', 2);
ok(R.routeCol(R.networkOf('ally'), 'ZRH', 'VIE') === '#16a34a', 'Zürich–Wien fliegt der grüne Partner');
// Abfertigung: Ende = Pushback-Ende, kritischer Pfad lückenlos
for (const m of ['lcc', 'fsc']) {
  const T0 = R.TURN[m], last = T0.tasks[T0.tasks.length - 1];
  ok(last[0] === 'push' && last[3] === T0.T, m + ' Ende');
  const c = R.CRIT[m].map(id => R.taskOf(m, id));
  for (let i = 1; i < c.length; i++) ok(c[i][2] >= c[i - 1][3] - 0.6, m + ' kritischer Pfad überlappt: ' + c[i][0]);
  ok(T0.tasks.every(x => x[3] <= T0.T), m + ' Aufgabe nach dem Ende');
}
ok(R.rotations(30, 105) === R.rotations(50, 105) + 1, '20 min schneller = ein Flug mehr am Tag');
// Freiheiten: Nummern 1..9, Abschnitte zusammenhängend, Heimatstaat immer dabei
R.FREEDOMS.forEach((F, i) => {
  ok(F.n === i + 1, 'Nummer ' + F.n); ok(F.st.CH === 'home', F.n + ' ohne Heimatstaat');
  F.legs.forEach((l, k) => { ok(R.AP[l[0]] && R.AP[l[1]], F.n + ' Flughafen'); if (k) ok(F.legs[k - 1][1] === l[0], F.n + ' Abschnitte nicht zusammenhängend'); });
  const touchHome = F.legs.some(l => l[0] === 'ZRH' || l[1] === 'ZRH');
  ok([7, 9].includes(F.n) ? !touchHome : true, F.n + ' darf die Heimat nicht berühren');
});
console.log(fail ? fail + ' Fehler' : 'alles gut');
process.exit(fail ? 1 : 0);
