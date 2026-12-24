// Prüft die Rechnung zur Reisekrankheit, die Flugstunde, Zahlen, Fragen und Lektionen: node motion-sickness/src/pruefen.js
const fs = require('fs'), path = require('path'), M = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);

// Modell von McCauley 1976: Beispiel aus dem Bericht, schlimmste Frequenz, Verlauf
near(M.msi(0.25, 0.21, 60), 46, 0.5, 'Beispiel aus dem Bericht'); near(M.FWORST, 0.16, 0.01, 'schlimmste Frequenz');
for (const f of [0.08, 0.12, 0.16, 0.2, 0.3, 0.45, 0.7]) for (const t of [2, 5, 10, 30, 60, 120]) for (let a = 0.02; a <= 0.4; a += 0.02) {
  const v = M.msi(f, a, t), id = `${f} Hz ${a.toFixed(2)} g ${t} min`; ok(v >= 0 && v <= 100 && isFinite(v), id); ok(M.msi(f, a + 0.02, t) >= v - 1e-9, id + ' stärker'); ok(M.msi(f, a, t * 1.5) >= v - 1e-9, id + ' länger'); ok(M.msi(M.FWORST, a, t) >= v - 1e-6, id + ' Frequenz');
}
eq(M.msi(0.2, 0.1, 0) < 1, true, 'Zeit null');

// Platz: am Schwerpunkt am wenigsten, nach vorn und hinten mehr
for (let X = 5; X <= 37; X += 1) { ok(M.seatAcc(0.1, X) >= M.seatAcc(0.1, M.XCG) - 1e-9, 'Platz ' + X); ok(Math.abs(X - M.XCG) < 1.01 || M.seatAcc(0.1, X + Math.sign(X - M.XCG)) >= M.seatAcc(0.1, X), 'Hebel ' + X); }

// Widerspruch: Reihenfolge der Situationen, Gewöhnung hilft
const c = k => M.conflict(k, 0); ok(c('read') > c('closed') && c('closed') > c('window') && c('window') > c('pilot'), 'Reihenfolge'); ok(c('sim') > 0.8, 'Simulator'); near(c('read'), 1, 0.01, 'Lesen'); for (const k in M.SIT) ok(M.conflict(k, 1) < 0.3 && M.conflict(k, 1) <= M.conflict(k, 0), 'angepasst ' + k);

// Zahlen aus den Studien
const Z = JSON.stringify([M.HAB, M.NUM]); ok(Z.length > 40, 'Zahlen'); near(11 / 14 * 100, 79, 0.5, 'Tag 1'); near(1 / 9 * 100, 11, 0.2, 'Tag 5'); near(15 / 25 * 100, 60, 0, 'Fluglehrer'); near(3 / 25 * 100, 12, 0, 'Schüler');

// Flugstunde: alle Folgen von sechs Entscheiden
{ const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), P = new Function(src.slice(src.indexOf('const PLANS'), src.indexOf('\n', src.indexOf('const PLANS'))) + '\nreturn PLANS;')();
  ok(M.judge(M.lesson(P.good)).good, 'gute Lösung'); const g = M.lesson(P.go); ok(g.sick && !M.judge(g).good, 'nur weiter: krank'); for (const k in P) { ok(P[k].every(d => M.KEYS.includes(d)), 'Plan ' + k); if (k !== 'go') ok(!M.lesson(P[k]).sick, 'Plan ' + k + ' ohne Erbrechen'); }
  let good = 0, all = 0; const rec = l => { const L = M.lesson(l); if (L.done) { all++; const J = M.judge(L); ok(J.list.length > 0 && !(J.good && L.sick), l.join()); if (J.good) good++; return; } ok(l.length < 6, 'Ende ' + l.join()); ok(L.out.every(q => q.L1 >= 0 && q.t1 > q.t0), 'Werte ' + l.join()); if (l.length < 6) M.KEYS.forEach(k => rec([...l, k])); }; rec([]); ok(good > 0 && good < all * 0.5, `gute Folgen ${good} von ${all}`); }

// Fragen und Lektionen
eq(M.QBANK.length, 24, 'Zahl der Fragen'); eq(new Set(M.QBANK.map(q => q.q)).size, M.QBANK.length, 'Fragen verschieden'); M.QBANK.forEach(q => { eq(new Set(q.a).size, 4, q.q); ok(q.why && ['why', 'how', 'do', 'ad'].includes(q.type), q.q); });
{ let s = 5; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 300; i++) { const q = M.question(rnd, i % 2 ? 'do' : null, ''); eq(q.a[q.c], M.QBANK.find(z => z.q === q.q).a[0], 'Mischen'); } }
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = js('60-lektionen.js'), start = js('70-start.js') + js('30-kopf.js') + js('45-studien.js'), L = new Function(src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')().filter(l => l.t);
eq(L.length, 21, 'Zahl der Lektionen');
const views = [...js('70-start.js').matchAll(/\['(\w+)', '[^']+', '[^']+'\]/g)].map(m => m[1]), VAL = { sit: Object.keys(M.SIT), view: views, mode: ['head', 'cab', 'sim', 'fly', 'crowd'], study: ['ear', 'hab', 'sim'], gaze: ['mix', ...Object.keys(M.SIT)], ad: ['0', '1'], plan: ['go', 'good', 'air', 'look', 'give', 'calm'], tab: ['conf', 'cab', 'fly', 'practice'] };
L.forEach((l, i) => {
  const id = 'Lektion ' + (i + 1), all = (l.b || '') + (l.w || '') + l.x; ok(l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why && new Set(l.q.a).size === 4, id + ' Frage'); ok(l.x && (l.b || l.w) && l.s, id + ' Texte'); ok(l.acts.length >= 2, id + ' Knöpfe'); ok(!/undefined|NaN/.test(all), id + ' Lücke');
  for (const g of ['p', 'ul', 'li', 'b', 'table', 'tr', 'td']) eq((all.match(new RegExp('<' + g + '[ >]', 'g')) || []).length, (all.match(new RegExp('</' + g + '>', 'g')) || []).length, id + ' ' + g);
  for (const [a, t] of l.acts) { const k = a.split(':')[0], v = a.slice(k.length + 1); ok(t && (a === 'new' || (VAL[k] ? VAL[k].includes(v) : isFinite(parseFloat(v)))), id + ' Knopf ' + a); }
  (l.labels || []).forEach(q => ok(start.includes(`'${q}'`), id + ' Beschriftung ' + q));
});
for (const f of fs.readdirSync(path.join(__dirname, 'js'))) ok(!/—/.test(js(f)), f + ' Gedankenstrich');
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
