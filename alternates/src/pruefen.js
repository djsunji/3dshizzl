// Prüft die Rechnungen ohne Browser: Zuschläge, TAF-Auslegung, Zeitfenster, Anzahl Ausweichflugplätze, Startausweichflugplatz,
// Fuel ERA, Übungen und die festen Zahlen in den Lektionen. Aufruf: node alternates/src/pruefen.js
const R = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FEHLER', m); } };
const N = (ap, role, sch) => { const q = R.need(R.APPR[ap], role, sch); return q.c + '/' + q.v; };
// Planungsminima je Rolle und Schema
[['ils', 'altn', 'basic', '400/1350'], ['ils', 'era', 'basic', '400/1350'], ['ils', 'iso', 'basic', '400/1350'], ['ils', 'altn', 'v8', '400/1100'], ['ils', 'altn', 'v9', '350/1000'], ['ils2', 'altn', 'v9', '300/850'],
  ['ils', 'iso', 'v8', '400/1350'], ['ils2', 'iso', 'v9', '400/1350'], ['rnp', 'altn', 'basic', '900/3000'], ['circ', 'altn', 'basic', '1000/3900'], ['circ', 'altn', 'v9', '1000/3900']].forEach(q => ok(N(q[0], q[1], q[2]) === q[3], q.join(' ') + ': ' + N(q[0], q[1], q[2])));
for (const ap in R.APPR) for (const role of ['altn', 'era']) { const a = R.need(R.APPR[ap], role, 'basic'), b = R.need(R.APPR[ap], role, 'v8'), c = R.need(R.APPR[ap], role, 'v9'); ok(b.c <= a.c && b.v <= a.v && c.c <= b.c && c.v <= b.v, ap + ' Schema wird nie strenger'); ok(a.v > R.APPR[ap].v, ap + ' über dem Landeminimum'); }
{ const z = R.need(R.APPR.ils2, 'noalt'); ok(z.c >= 2000 && z.v === 5000, 'ohne Ausweichflugplatz'); }
// Vorhersagen: Urteil für ETA 11:20 mit ILS
const T = t => R.parseTaf('TAF LEZG 140500Z 1406/1506 ' + t), H = h => h * 60, as = (t, a, b) => R.assess(T(t), a, b, R.RWYS.LEZG);
{ const w = '30006KT 9999 BKN030 BECMG 1411/1413 0800 FG OVC002'; ok(as(w, H(9), H(11) - 1).ceil === 3000, 'BECMG schlechter: vorher'); ok(as(w, H(11), H(11)).vis === 800, 'BECMG schlechter: ab Beginn'); }
{ const w = '30003KT 0600 FG OVC002 BECMG 1410/1412 8000 BKN020'; ok(as(w, H(11), H(12) - 1).vis === 600, 'BECMG besser: bis Ende'); ok(as(w, H(12), H(13)).vis === 8000, 'BECMG besser: ab Ende'); }
{ const w = '30003KT 0600 FG OVC002 FM141000 30008KT 9999 SCT030'; ok(as(w, H(10), H(12)).vis >= 9999, 'FM: ab Zeit'); ok(as(w, H(10) - 1, H(12)).vis === 600, 'FM: vorher'); }
{ const b = '30006KT 9999 BKN030 '; ok(as(b + 'TEMPO 1410/1413 0800 FG BKN002', H(10), H(12)).vis === 800, 'TEMPO Nebel zählt'); ok(as(b + 'TEMPO 1410/1413 1500 TSRA BKN005CB', H(10), H(12)).vis >= 9999, 'TEMPO Gewitter nicht'); ok(as(b + 'PROB30 1410/1413 0800 FG', H(10), H(12)).vis === 800, 'PROB Nebel zählt'); ok(as(b + 'PROB30 TEMPO 1410/1413 0800 FG', H(10), H(12)).vis >= 9999, 'PROB TEMPO nicht'); }
ok(as('30003KT 0800 BR BKN003 TEMPO 1410/1414 5000 BKN015', H(11), H(13)).vis === 800, 'TEMPO besser zählt nie');
const V = { fog: 0 }; for (const k in R.TAFS) { const q = R.TAFS[k].T; ok(q && R.assess(q, 620, 740, R.RWYS.LEZG).vis >= 0, 'TAF ' + k); for (let t = 420; t <= 1020; t += 5) { const s = R.sky(q, t); ok(s.vis > 0 && s.ceil >= 0, k + ' Himmel ' + t); } for (let e = 480; e <= 960; e += 10) { const a = R.applied(q, e), b = R.assess(q, e - 60, e + 60, R.RWYS.LEZG); ok(b.vis <= a.vis && b.ceil <= a.ceil, k + ' Fenster nie besser als der Augenblick ' + e); } } void V;
// Flug nach Madrid: Anzahl und Urteil
[['good', 0], ['cloud', 1], ['fog', 2], ['nil', 2]].forEach(([d, x]) => ok(R.howMany({ day: d }).n === x, d + ' braucht ' + x)); ok(R.howMany({ day: 'good', rwys: 1 }).n === 1 && R.howMany({ day: 'good', ft: 361 }).n === 1 && R.howMany({ day: 'good', ft: 360 }).n === 0, 'Bedingungen für keinen');
const use = (o) => R.ALTS.filter(k => R.check(k, 'altn', Object.assign({ day: 'cloud' }, o)).ok).sort().join();
ok(use({ notam: true, scheme: 'basic' }) === 'LEBB,LEBL', 'brauchbar basic'); ok(use({ notam: false, scheme: 'basic' }) === 'LEBB,LEBL,LEVD', 'mit ILS'); ok(use({ notam: false, scheme: 'v8' }) === 'LEBB,LEBL,LEVD,LEZG', 'mit AMC8');
for (let i = 1; i < 5; i++) { const a = R.ALTS.slice().sort((x, y) => R.altKg(x) - R.altKg(y)); ok(R.altKg(a[i]) > R.altKg(a[i - 1]) && R.nm(R.AD.LEMD, R.AD[a[i]]) > R.nm(R.AD.LEMD, R.AD[a[i - 1]]), 'weiter kostet mehr'); }
// Übungsfälle: «best» ist wirklich erlaubt und braucht am wenigsten
const worst = a => Math.max(0, ...a.map(R.altKg));
R.CASES.forEach(c => { const P = [[]]; R.ALTS.forEach((a, i) => { P.push([a]); R.ALTS.slice(i + 1).forEach(b => P.push([a, b])); }); const g = P.filter(a => R.dispatch({ day: c.day, notam: c.notam, scheme: c.scheme, alts: a }).ok).sort((a, b) => a.length - b.length || worst(a) - worst(b) || a.reduce((s, k) => s + R.altKg(k), 0) - b.reduce((s, k) => s + R.altKg(k), 0)); ok(g.length && g[0].slice().sort().join() === c.best.slice().sort().join(), c.n + ': ' + g[0]); });
// Startausweichflugplatz und Fuel ERA
const to = e => R.TOK.filter(k => R.toOk(k, e)).join(); ok(to('two') === 'LSGG,LFLL,LFML,LFBO' && to('four') === to('two'), 'Startausweichflugplatz ' + to('two')); ok(R.TOA.two[1] * 2 === R.TOA.edto[1], 'EDTO doppelt so weit');
ok(['LFBO', 'LFBD', 'LEBB', 'LEZG'].every(R.eraIn) && !['LEVD', 'LEVC', 'LEBL'].some(R.eraIn), 'Kreis: innen und aussen'); [[1000, 250], [2000, 500], [600, 170]].forEach(q => ok(Math.abs(R.eraCircle(q[0]).back - q[1]) < 1e-6, 'Kreis ' + q[0]));
// Übungsaufgaben: vier (mindestens drei) verschiedene Antworten, die richtige stimmt
for (let i = 0; i < R.TASKS.length; i++) for (let s = 1; s <= 400; s++) { const t = R.task(i, s); ok(t.a.length === 4 && new Set(t.a).size === 4 && t.c >= 0 && t.c < 4 && !/NaN|undefined/.test(t.q + t.a + t.why), 'Aufgabe ' + i + '/' + s + ' ' + t.a.join(' | ')); }
// Lektionen: Fragen mit vier verschiedenen Antworten, jede Einstellung und jeder Knopf bekannt
{ const L = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), F = new Function('need', 'APPR', 'AD', 'fmt', 'altKg', 'minTable', 'chartTag', 'XLIM', 'TOA', 'ERAC', L + '\nreturn LESSONS;'), X = F(R.need, R.APPR, R.AD, v => Number(v).toLocaleString('en-US'), R.altKg, () => '', () => '', R.XLIM, R.TOA, R.ERAC).filter(l => !l.g); ok(X.length === 22, '22 Lektionen');
  ok((L.match(/^ {4}w: /gm) || []).length === X.filter(l => l.w).length && (L.match(/^ {4}b: /gm) || []).length === X.length, 'kein Text doppelt gesetzt');
  X.forEach(l => { ok(l.w || /^<p>/.test(l.b), l.t + ' Text'); ok(new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, l.t + ' Frage'); ok(!/undefined|NaN/.test((l.w || '') + l.b + l.x), l.t + ' Zahlen');
    [...l.acts.map(a => a[0].split(/:(.*)/)), ...Object.entries(l.set).map(([k, v]) => [k, String(v)])].forEach(([k, v]) => { const C = { taf: R.TAFS, day: R.DAYS, ap: R.APPR, role: R.ROLE, scheme: R.SCHEME, eng: R.TOA }[k]; if (C) ok(v in C, l.t + ' ' + k + ':' + v); if (k === 'alts') ok(v.split(',').every(a => R.ALTS.includes(a)), l.t + ' ' + v); }); }); }
console.log(bad ? bad + ' Fehler' : 'Alles in Ordnung', '(' + n + ' Prüfungen)'); process.exit(bad ? 1 : 0);
