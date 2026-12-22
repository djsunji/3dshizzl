// Prüft den Rechenkern (js/05-rechnen.js), die Lektionen und die Zahlen in ihren Texten ohne Browser.
// Aufruf: node strahlung/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, i) => { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }, near = (a, b, d) => Math.abs(a - b) <= d;
// ICRU-Referenzwerte (µSv/h), hergeleitet aus Mertens et al. 2013, Tabellen 2 und 4: [ft, GV, Sonne 0 = Minimum, Wert]
for (const [ft, rc, sun, v] of [[31000, 0, 0, 4.3], [35000, 0, 0, 5.9], [39000, 0, 0, 7.6], [35000, 5, 0, 4.35], [39000, 5, 0, 5.5], [35000, 10, 0, 2.65], [39000, 10, 0, 3.3], [35000, 15, 0, 1.9], [39000, 15, 0, 2.2], [31000, 0, 1, 3.7], [35000, 0, 1, 4.7], [39000, 0, 1, 5.75], [35000, 10, 1, 2.4], [39000, 10, 1, 3.0]]) { const d = R.gcr(ft, rc, sun); check(`ICRU ${ft} ft ${rc} GV Sonne ${sun}`, Math.abs(d / v - 1) < 0.13, [d, v]); }
for (let f = 0; f < 60000; f += 1000) check('steigt bis 60 000 ft', R.gcr(f + 1000, 0, 0.5) > R.gcr(f, 0, 0.5), f);
check('fällt darüber', R.gcr(70000, 0, 0.5) < R.gcr(60000, 0, 0.5));
for (let c = 0; c < 17; c++) check('mehr Abschirmung, weniger Dosis', R.gcr(37000, c + 1, 0.5) < R.gcr(37000, c, 0.5), c);
check('Sonnenmaximum: weniger', R.gcr(37000, 0, 1) < R.gcr(37000, 0, 0)); check('49 000 ft: rund 13', near(R.gcr(49000, 0, 0), 13, 0.5));
// Grenzsteifigkeit
for (const [n, ll, v, d] of [['Zürich', R.ZRH, 4.6, 0.5], ['New York', [40.6, -73.8], 2.1, 0.5], ['Singapur', [1.4, 104], 16.5, 1.2], ['Südindien', [10, 77], 17, 1.2], ['Sydney', [-34, 151], 4.5, 0.8], ['Tokio', [35.5, 139.8], 11.5, 1.8], ['Keflavík', [64, -22.6], 0.4, 0.4]]) check('Rc ' + n, near(R.rcOf(ll), v, d), R.rcOf(ll));
// Bahnen: schwache Teilchen nur an den Polen, starke überall
const open = (g, la) => { const v = R.vOf([la, -40]); return R.trace(g, v.map(x => x * 1.004), v, { sg: -1 }).out; };
check('2 GV: Äquator zu, 70° offen', !open(2, 0) && !open(2, 35) && open(2, 70)); check('18 GV: überall offen', open(18, 0) && open(18, 45) && open(18, 70));
// Flüge, Jahr, Sturm
const fD = (k, fl) => R.flight(k, { fl, sun: 0.5 }).sum;
check('New York 28, 37, 48', [330, 370, 410].map(f => Math.round(fD('JFK', f))).join() === '28,37,48', [330, 370, 410].map(f => fD('JFK', f)));
check('Johannesburg 24, Los Angeles 59', Math.round(fD('JNB', 370)) === 24 && Math.round(fD('LAX', 370)) === 59);
check('9 h 36 min nach Johannesburg', Math.round(R.ROUTES.JNB.T * 60) === 576, R.ROUTES.JNB.T * 60);
check('700 h: 3.6 mSv', near(R.yearly(R.flight('JFK', { fl: 370, sun: 0.5 }).mean, 700), 3.6, 0.05)); check('26 Flüge bis 1 mSv', Math.floor(1000 / fD('JFK', 370)) === 26);
check('Stufen', R.category(1) === 'low' && R.category(1.1) === 'crew' && R.category(6.1) === 'high' && R.category(20.1) === 'over');
const st = (k, r) => R.flight(k, { fl: 370, sun: 1, storm: k === 'LAX' ? 4 : 3, resp: r }, 480);
check('Sturm: 99, 74', Math.round(st('LAX', 'stay').sum) === 99 && Math.round(st('LAX', 'down').sum) === 74, [st('LAX', 'stay').sum, st('LAX', 'down').sum]); check('Spitze 52', Math.round(st('LAX', 'stay').max.d) === 52);
check('nach Süden hilft auf der New-York-Strecke mehr', st('JFK', 'stay').sum - st('JFK', 'south').sum > 2 * (st('LAX', 'stay').sum - st('LAX', 'south').sum));
check('GLE 77: rund 80 µSv/h auf 43 000 ft bei 1 GV', near(R.sep(43000, 1, 0.5) + R.gcr(43000, 1, 1), 85, 12)); check('FL 290 am Pol unter MOD', R.sep(29000, 0, 0.5) + R.gcr(29000, 0, 1) < 30);
check('Meldestufen', R.advis(29.9) === '' && R.advis(30) === 'MOD' && R.advis(80) === 'SEV'); check('Forbush −15 %', near(Math.min(...[...Array(80)].map((_, i) => R.forbush(i / 10))), 0.85, 0.001) && R.forbush(1.9) === 1);
// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
check('20 Lektionen', L.length === 20, L.length); check('Titel eindeutig', new Set(L.map(l => l.t)).size === L.length);
for (const l of L) { check(l.t + ': vollständig', l.s && l.set && l.b && l.acts.length && l.x && l.q.why); check(l.t + ': vier verschiedene Antworten', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0); for (const a of l.acts) { const [k, v] = a[0].split(':'); check(l.t + ': Knopf ' + a[0], /^(view|tab|at|aft|alat|rig|place|fl|ffl|sun|route|sroute|hours|resp|sub)$/.test(k) && v !== undefined); if (k === 'tab') check('Reiter ' + v, page.includes('data-tab="' + v + '"')); } check(l.t + ': kein ß', !/ß/.test(l.b)); }
console.log(ok + ' Prüfungen gut' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
