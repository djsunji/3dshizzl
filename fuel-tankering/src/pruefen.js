// Prüft die Rechnungen ohne Browser: Plan mit vier Grenzen, Kosten und Break-even, Hin- und Rückflug, 90-%-Regel, Vergleich mit dem
// Beispiel von EUROCONTROL, Übungsaufgaben, Fälle und die festen Zahlen in den Lektionen. Aufruf: node fuel-tankering/src/pruefen.js
const R = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FEHLER', m); } }, near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
for (const to of R.DEST) for (let zfm = 64000; zfm <= 75600; zfm += 400) for (const rtom of [80000, 84000, 93500]) for (const x of [0, 500, 2000, 1e9]) for (const pB of [650, 742, 900]) for (const pc of [0, 75, 300]) {
  const P = R.plan({ to, zfm, rtom, x, pB, pc }), id = [to, zfm, rtom, x, pB, pc].join('/');
  ok(P.x <= Math.min(...Object.values(P.lim)) + 1e-6, id + ' kleinste Grenze'); ok(near(P.max, P.lim[P.by]), id + ' Grenze benannt');
  if (P.x > 0) ok(P.lm <= R.AC.mlm + 1e-6 && P.tom <= Math.min(rtom, R.AC.mtom) + 1e-6 && P.block <= R.AC.tank + 1e-6, id + ' Massen und Tank eingehalten');
  ok(near(P.block, R.AC.taxi + P.trip + P.rsv + P.x + P.burn, 1e-6), id + ' Summe'); ok(near(P.burn, P.y * P.b, 1e-6), id + ' 3 % je Stunde'); ok(near(P.x + P.buy, P.need, 1e-6), id + ' Rückweg gedeckt');
  // Beim Break-even-Preis bleibt genau nichts übrig, darüber lohnt es sich
  if (P.x > 1) { ok(near(R.plan({ to, zfm, rtom, x, pc, pB: P.be }).net, 0, 1e-6), id + ' Break-even'); ok((P.net > 0) === (pB > P.be), id + ' Vorzeichen'); }
  if (pB === 900 && pc === 75) { const F = R.fly(P), end = R.at(F, F.end); ok(near(end.fob, P.rsv, 1), id + ' nach dem Rückflug sind nur die Reserven da: ' + end.fob); const d = R.segOf(F, 'descent', false); ok(near(d.fob1, P.rsv + P.x, 1), id + ' Ankunft am Ziel'); for (let t = 0; t <= F.end; t += 7) { const q = R.at(F, t); ok(q.fob >= P.rsv - 1 && q.fob <= R.AC.tank + 1, id + ' Tank bei ' + t); } }
}
// Jahr: höchstens 10 % dürfen am Ziel fehlen
{ const P = R.plan(), d = R.maxDays(P); ok(d === 36, '36 Tage'); ok(R.year(P, 0).pct === 100 && near(R.year(P, 100).pct, 0), 'Enden'); const pct = k => 100 - k * P.x / P.need / R.DAYS * 100; ok(pct(d) >= 90 && pct(d + 1) < 90, 'genau an der Grenze'); ok(R.year(P, 9.8).ok && !R.year(P, 15).ok && R.year(R.plan({ x: 0.3 * P.need }), 30).ok, 'Lektionen zur 90-%-Regel'); }
// EUROCONTROL Think Paper 1: Zahlen passen zueinander
ok(near(R.ECAC.fuel * 3.15, R.ECAC.co2, 3000), 'CO₂ Europa'); ok(near(R.ECAC.avgFuel * 3.15, R.ECAC.avgCo2, 2), 'CO₂ je Flug'); ok(near(R.edge(R.ECAC.co2 / 365), 110, 1), 'Würfel eines Tages'); ok(near(R.CO2 + R.H2O, 1 + R.O2, 1e-9), 'Verbrennung: Masse bleibt');
for (let s = 1; s <= 400; s++) for (let i = 0; i < R.TASKS.length; i++) { const t = R.task(i, s); ok(t.a.length === 4 && new Set(t.a).size === 4 && t.c >= 0 && t.c < 4 && !/NaN|undefined|-\d/.test(JSON.stringify(t)), 'Aufgabe ' + i + '/' + s + ' ' + JSON.stringify(t)); }
// Fälle: die richtige Antwort folgt aus der Rechnung oder aus der Lage
R.CASES.forEach((c, i) => { const P = R.plan(c.s); ok(!/NaN|undefined/.test(R.caseWhy(i)), c.n); if (c.strike) ok(P.net < 0 && P.by === 'need' && c.c === 0, c.n); else if (c.rule) ok(P.net > 0 && c.c === 2, c.n); else ok(c.c === (P.net <= 0 ? 2 : P.by === 'need' ? 0 : 1), c.n + ' ' + P.net); });
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), fmt = x => Math.round(x).toLocaleString('en-US'), kg10 = x => fmt(Math.round(x / 10) * 10), eur = v => (v < 0 ? '−' : '') + fmt(Math.abs(Math.round(v / 5) * 5)) + ' €', hmin = m => Math.round(m) + ' min';
const H = { R, fmt, kg10, eur, hmin, edgeOf: k => R.edge(k / 1000), DAYE: R.edge(R.ECAC.co2 / 365), chartTag: k => k }, L = new Function(...Object.keys(H), src + ';return LESSONS;')(...Object.values(H)).filter(l => !l.g);
ok(L.length === 21, 'Anzahl Lektionen'); L.forEach(l => { ok(l.q && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && l.x && l.set && l.acts && l.b, l.t); ok(!/undefined|NaN|\[object/.test(JSON.stringify(l)), l.t + ' Platzhalter'); });
// Feste Zahlen in Fragen und Texten
ok(near(5000 * 0.03 * 2, 300) && near(800 / 0.94, 851, 0.5) && near(4 * 150 - 0.2 * 700, 460) && near(0.5 * 3.16 * 80, 126, 0.5) && near(2000 * 3.16, 6320) && 79200 - 73000 - 2700 === 3500, 'Rechenfragen');
ok(near(0.94 * 700 + 0.06 * 2200, 790), 'SAF-Beispiel'); { const P = R.plan(), z = R.edge(P.co2trip / 1000); ok(z / 44.5 > 0.4 && z / 44.5 < 0.5, 'Würfel fast halb so lang wie das Flugzeug'); ok(R.plan({ pB: 790 }).net > 0, 'SAF-Beispiel lohnt sich'); const F = R.plan({ to: 'LPPT', zfm: 69000 }); ok(F.full && F.net > 0 && F.net < 1500, 'Lissabon: Gewinn kleiner als Enteisen'); ok(R.plan({ to: 'LFMN', pA: 800, pB: 760 }).net < 0, 'Nizza kostet'); ok(R.plan({ to: 'LPPT', zfm: 69000, rtom: 82000 }).by === 'tom', 'kurze Piste'); ok(R.plan({ zfm: 74200 }).by === 'mlm', 'Landemasse'); ok(R.plan({ to: 'LPPT', zfm: 69000, pB: 780 }).net > 0 && R.plan({ to: 'LPPT', zfm: 69000, pB: 780, pc: 150 }).net < 0, 'CO₂-Preis kippt die Waage'); }
console.log(n + ' Prüfungen, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
