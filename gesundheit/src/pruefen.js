// Prüft den Rechenkern (js/05-rechnen.js) und die Lektionen ohne Browser.
// Aufruf: node gesundheit/src/pruefen.js
const fs = require('fs'), path = require('path');
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d;

// Druck
check('10 m Tiefe: rund 2 bar', near(R.pDepth(10), 2, 0.05), R.pDepth(10));
check('30 m Tiefe: rund 4 bar', near(R.pDepth(30), 4, 0.06), R.pDepth(30));
check('18,000 ft: halber Druck', near(R.pAlt(18000) / R.pAlt(0), 0.5, 0.01));
check('Stickstoff in der Lunge auf Meereshöhe rund 0.75 bar', near(R.N2(R.pAlt(0)), 0.75, 0.01));

// Tauchen und Fliegen
const dive = (D, bt, W, A) => R.diveRun({ D, bt, W, A: A || 8000 });
const w = [0.5, 2, 6, 12, 24, 48].map(h => dive(30, 25, h));
check('Je länger gewartet, desto weniger Überschuss', w.every((r, i) => !i || r.peak < w[i - 1].peak), w.map(r => r.peak));
check('Halbe Stunde: viele Blasen', w[0].bub > 0.4, w[0].bub); check('24 h: keine Blasen', w[4].bub < 0.01, w[4].bub);
check('Tiefer und länger ist schlimmer', dive(30, 40, 2).peak > dive(18, 20, 2).peak);
check('Kurzer, flacher Tauchgang ohne Stopps', !dive(12, 20, 2).deco); check('40 m, 40 min braucht Stopps', dive(40, 40, 2).deco && dive(40, 40, 2).stops > 10, dive(40, 40, 2).stops);
check('Unter Wasser und beim Auftauchen nie über der Grenze', dive(40, 40, 2).run.filter(p => p.ph === 'dive').every(p => p.L <= 1.001));
check('An der Oberfläche nur erste Bläschen', dive(30, 25, 2).run.filter(p => p.ph !== 'flight').every(p => p.bub < 0.2));
for (const D of [5, 18, 40]) for (const bt of [5, 60]) for (const W of [0, 12, 48]) { const r = dive(D, bt, W), u = r.run.map(p => p.u); check(`Bildzeit läuft 0 bis 100 (${D}/${bt}/${W})`, near(u[0], 0, 1e-6) && near(u[u.length - 1], 100, 1e-6) && u.every((v, i) => !i || v >= u[i - 1] - 1e-9) && r.run.every(p => isFinite(p.L) && isFinite(p.bub))); }
check('Regel: 24 h erfüllt alles', R.rule(24, true, 18000) === 'ok'); check('Regel: 12 h ohne Stopps bis 8,000 ft nur FAA', R.rule(12, false, 8000) === 'faa' && R.rule(12, true, 8000) === 'no' && R.rule(12, false, 9000) === 'no' && R.rule(11, false, 5000) === 'no');
const alt = (H, pre) => R.altRun({ H, pre: pre || 0 });
check('Ohne Tauchen: 8,000 ft ohne Blasen', alt(8000).bub < 0.01); check('Ohne Tauchen: Grenze bei 18,000 ft', near(alt(18000).peak, 1, 0.1) && alt(18000).bub < 0.1, alt(18000).peak);
check('Risiko steigt mit der Höhe', [18000, 25000, 30000, 35000, 40000].map(h => alt(h).bub).every((v, i, a) => !i || v > a[i - 1])); check('Sauerstoff vorher hilft', alt(35000, 60).bub < alt(35000).bub - 0.1);
check('Gelenke vor Haut vor Lunge vor Nerven', ['joint', 'skin', 'lung', 'nerve'].map(k => R.site(k, 0.6)).every((v, i, a) => !i || v <= a[i - 1]));

// Flasche
const q = R.bottle(false), s = R.bottle(true); check('Schnell geöffnet: viele Blasen, langsam: keine', q.n > 20 * Math.max(s.n, 0.01), [q.n, s.n]); check('Gelöstes Gas sinkt gegen 1 bar', near(q.run[q.run.length - 1].c, 1, 0.12) && q.run[0].c === 3);

// Keime
check('Kühlschrank: kein Wachstum', R.mu(4) === 0 && R.dbl(4) === Infinity); check('37 °C: Verdoppelung in 20 bis 30 min', R.dbl(37) > 18 && R.dbl(37) < 32, R.dbl(37)); check('Am schnellsten bei 35 bis 42 °C', (() => { let b = 0, m = 0; for (let t = 0; t < 70; t++) if (R.mu(t) > m) { m = R.mu(t); b = t; } return b >= 35 && b <= 42; })());
const end = (T, h, t) => R.germs(T, h).run[Math.round(t / 0.05)];
check('30 °C, 9 h: Gift ist da', end(30, 9, 8.9).tox > 0.5); check('Erhitzen tötet Keime, Gift bleibt', end(30, 9, 10).l < 0.1 && end(30, 9, 10).tox >= end(30, 9, 8.9).tox); check('Nach 3 h erhitzt: kein Gift', end(30, 3, 12).tox < 0.02 && end(30, 3, 12).l < 0.1); check('65 °C: Keime sterben', end(65, -1, 3).l < 0.1);
check('Beginn liegt im Bereich der CDC', Object.values(R.GERM).every(g => g.on >= g.lo && g.on <= g.hi)); check('Gleiches Essen: beide krank, verschieden: nur einer', R.crew(5, 'staph', false).every(v => v > 0.9) && R.crew(5, 'staph', true)[0] > 0.9 && R.crew(8, 'staph', true)[1] === 0); check('Salmonellen und Norovirus erst nach dem Flug', R.crew(8, 'salm', false)[0] === 0 && R.crew(8, 'noro', false)[0] === 0);

// Tropen
check('Anopheles nachts', R.bite.ano(23) > 0.9 && R.bite.ano(12) < 0.05 && R.bite.ano(19) > 0.25); check('Aedes am Tag', R.bite.aed(17) > 0.9 && R.bite.aed(8) > 0.8 && R.bite.aed(23) < 0.05); check('Dämmerung: beide', R.bite.ano(18.7) > 0.25 && R.bite.aed(18.7) > 0.25);
check('Malaria: bis Tag 10 kein Fieber', [0, 3, 6, 10].every(d => R.mal(d).T < 37.2)); check('Tag 14: Fieber', R.mal(14).T > 39.5); check('Behandelt: Tag 18 gesund', R.mal(18, true).T < 37.2 && R.mal(18, true).inf < 0.01 && R.mal(18).inf > 0.2);
const LAND = new Function(fs.readFileSync(path.join(__dirname, 'js', '49-laender.js'), 'utf8') + '\nreturn LAND;')(), has = (n, b) => { const l = LAND.find(x => x[0] === n); return !!l && !!(l[1] & b); };
check('Karte: Länder', LAND.length > 170); for (const [n, m, y] of [['Nigeria', 1, 1], ['Brazil', 1, 1], ['India', 1, 0], ['Indonesia', 1, 0], ['Switzerland', 0, 0], ['Australia', 0, 0], ['China', 0, 0], ['France', 0, 0]]) check('Karte: ' + n, has(n, 1) === !!m && has(n, 2) === !!y);

// Quecksilber
check('Quecksilber: Riss erst nach Stunden', R.merc(3).crack === 0 && R.merc(47).crack > 0.95 && R.merc(20).grow > 0.35);

// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES')) + '\nreturn LESSONS;')(), les = L.filter(l => l.t), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'), st = fs.readFileSync(path.join(__dirname, 'js', '70-start.js'), 'utf8');
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + '\nreturn VIEWS;')(), KEYS = [...st.matchAll(/k === '(\w+)'/g)].map(m => m[1]);
for (const l of les) {
  check('Aufbau: ' + l.t, l.s && l.b && l.x && l.set && l.acts.length >= 2 && l.q && l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4); check('Ansicht: ' + l.t, VIEWS[l.set.mode] && VIEWS[l.set.mode].some(v => v[0] === l.set.view), l.set);
  for (const t of ['b', 'li', 'ul', 'ol', 'p']) check('HTML ' + t + ': ' + l.t, (l.b.match(new RegExp('<' + t + '>', 'g')) || []).length === (l.b.match(new RegExp('</' + t + '>', 'g')) || []).length);
  for (const [c, n] of l.acts) { const [k, v] = c.split(':'); check('Knopf: ' + n, KEYS.includes(k), c); if (k === 'view') check('Ansicht im Teil: ' + n, VIEWS[l.set.mode].some(x => x[0] === v), c); if (k === 'tab') check('Reiter: ' + n, page.includes('data-tab="' + v + '"'), c); }
}
const root = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8').match(/id: 'gesundheit'.*? n: (\d+)/); check('Startseite nennt die richtige Zahl', root && +root[1] === les.length, les.length);
console.log(`${ok} Prüfungen gut, ${bad} Fehler (${les.length} Lektionen)`); process.exit(bad ? 1 : 0);
