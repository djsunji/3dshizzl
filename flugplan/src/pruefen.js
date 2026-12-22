// Prüft die Rechnungen ohne Browser: Flugweg und Zeiten, Flugplanmeldung und Fehlersuche, NOTAM-Zylinder und Urteil, Slotliste, Tagesablauf.
// Aufruf: node flugplan/src/pruefen.js
const R = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FEHLER', m); } };
for (const k in R.PATHS) {
  let t = -1; for (let d = 0; d <= R.lenOf(k); d += 5) { const x = R.timeAt(k, d); ok(x > t, k + ' Zeit wächst bei ' + d); t = x; ok(Math.abs(R.distAt(k, x) - d) < 0.6, k + ' Ort und Zeit umkehrbar bei ' + d); const f = R.flAt(k, d); ok(f >= 4 && f <= 380, k + ' Höhe'); }
  ok(R.tripMin(k) > 135 && R.tripMin(k) < 165, k + ' Flugzeit');
}
ok(R.EET.every((e, i) => !i || e[1] > R.EET[i - 1][1]) && R.EET_TOTAL > R.EET[3][1] && R.EET_TOTAL < R.tripMin('filed'), 'EET aufsteigend');
ok(R.ENDUR > R.tripMin('filed') + 30, 'Ausdauer');
ok(R.checkPlan(R.plan()).length === 0, 'unser Flugplan ist fehlerfrei');
R.PUZZLES.forEach((p, i) => { const a = R.plan(), b = R.plan(p.p), d = a.filter((x, j) => x[1] !== b[j][1]); ok(d.length === 1 && d[0][0] === p.item, 'Rätsel ' + i + ': genau das genannte Feld ist falsch'); R.checkPlan(b).forEach(e => ok(e[0] === p.item, 'Rätsel ' + i + ': IFPS meldet das richtige Feld')); });
R.NOTAMS.forEach(x => { const q = R.qLine(x); ok(/^[A-Z]{4}\/Q[A-Z]{4}\/(IV|I|V)\/(NBO|BO|M)\/[AEW]\/\d{3}\/\d{3}\/\d{4}[NS]\d{5}[EW]\d{3}$/.test(q), 'Q-Zeile ' + q); ok(R.minOf(x.e) > R.minOf(x.b), x.id + ' Ende nach Beginn'); ok(R.minOf(x.e) - R.minOf(x.b) <= 92 * 1440, x.id + ' höchstens drei Monate'); });
const by = (id, k) => R.judge(R.NOTAMS.find(x => x.id === id), k, R.ETOT).by;
[['E0555/27', 'direct', 'conflict'], ['E0555/27', 'filed', 'near'], ['D1190/27', 'filed', 'level'], ['A0744/27', 'filed', 'time'], ['E0561/27', 'filed', 'place'], ['A0412/27', 'filed', 'hit'], ['A0731/27', 'filed', 'hit'], ['A0725/27', 'filed', 'hit'], ['A0388/27', 'filed', 'purpose']].forEach(q => ok(by(q[0], q[1]) === q[2], q.join(' ')));
for (let cap = 20; cap <= 48; cap++) for (let d = 0; d <= 10; d++) {
  const a = R.allocate(cap, d, true), L = a.list.filter(o => o.reg); let last = -1;
  L.forEach(o => { ok(o.cto >= o.eto - 1e-9, 'Slot nicht vor der geplanten Zeit'); ok(o.cto - last >= 60 / cap - 1e-9, 'Abstand der Plätze'); last = o.cto; });
  // Die Plätze liegen auf einem festen Raster: bis zu einem Platzabstand darf es schwanken
  if (cap > 20) ok(R.allocate(cap, d).delay <= R.allocate(cap - 1, d).delay + 60 / cap, 'mehr Kapazität, weniger Verspätung');
  if (d) ok(R.slotOf(cap, d).delay <= R.slotOf(cap, d - 1).delay, 'Streichungen helfen');
}
ok(!R.sectorSpan('south') && !R.sectorSpan('filed', 280) && R.sectorSpan('filed'), 'Auswege führen am Sektor vorbei');
// Lektionen rechnen mit festen Zahlen: CTOT 10:31, danach 10:21, TSAT 10:06
ok(R.hhmm5(R.SLOT1.ctot) === '10:31' && R.hhmm5(R.SLOT2.ctot) === '10:21' && R.hhmm5(R.SLOT2.tsat) === '10:06', 'Zeiten in den Fragen');
ok(R.DAY.to >= R.SLOT2.from && R.DAY.to <= R.SLOT2.to, 'Start im Slotfenster'); ok(Math.abs(R.DAY.push - R.SLOT2.tsat) <= 5, 'Anlassen im TSAT-Fenster'); ok(R.DAY.file <= R.FL0.eobt - 180 && R.DAY.sam === R.FL0.eobt - 120, 'Fristen');
ok(R.EVENTS.every((e, i) => !i || e.t >= R.EVENTS[i - 1].t), 'Ereignisse der Reihe nach');
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(...Object.keys(R), 'ITEMS', 'f1', src + ';return LESSONS;')(...Object.values(R), {}, x => x.toFixed(1)).filter(l => !l.g);
L.forEach(l => { ok(l.q && l.q.a.length === 4 && l.q.why && l.x && l.set && l.acts, l.t); ok(!/undefined|NaN|\[object/.test(JSON.stringify(l)), l.t + ' Platzhalter'); });
console.log(bad ? bad + ' von ' + n + ' Prüfungen fehlgeschlagen' : 'Alle ' + n + ' Prüfungen bestanden, ' + L.length + ' Lektionen'); process.exit(bad ? 1 : 0);
