// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node turbolader/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;
const E = R.E, A = R.A, tb = (ft, o) => R.turbo(ft, o);

// Atmosphäre
check('ISA Meereshöhe', near(R.isa(0).p, 29.92, 0.01) && near(R.isa(0).T, 15, 0.1)); check('18,000 ft: halber Druck', near(R.isa(18000).p / 29.92, 0.5, 0.01)); check('rund 1 inHg je 1,000 ft', near(R.isa(0).p - R.isa(1000).p, 1.08, 0.08));
// Seneca V
for (let f = 0; f <= 19000; f += 1000) check('Ladedruck gehalten auf ' + f, near(tb(f).mp, E.mp, 0.05), tb(f).mp);
check('kritische Höhe 19,500 ft', near(R.critAlt({}), 19500, 100), R.critAlt({}));
check('Wastegate zu auf der kritischen Höhe', tb(19600).gate === 0); check('darüber fällt der Ladedruck', tb(24000).mp < E.mp - 3);
let g = 2; for (let f = 0; f <= 19500; f += 500) { const q = tb(f).gate; check('Wastegate schliesst beim Steigen ' + f, q <= g + 1e-9, q); g = q; }
check('tiefere Drehzahl: tiefere kritische Höhe', R.critAlt({ rpm: 2400 }) < R.critAlt({}) - 1000); check('weniger Ladedruck: höhere kritische Höhe', R.critAlt({ lever: 0.7 }) > R.critAlt({}) + 1000);
check('2,400 rpm auf 23,000 ft: weniger Ladedruck', tb(23000, { rpm: 2400 }).mp < tb(23000).mp - 1.5); check('2,400 rpm auf 10,000 ft: gleicher Ladedruck', near(tb(10000, { rpm: 2400 }).mp, tb(10000).mp, 0.05));
check('Saugmotor 29 inHg auf Meereshöhe', near(tb(0, { sys: 'na' }).mp, 29, 0.2)); check('Saugmotor rund halbe Leistung auf 18,000 ft', near(tb(18000, { sys: 'na' }).pw, 0.52, 0.05), tb(18000, { sys: 'na' }).pw);
check('Drehzahl des Laders 50,000 bis 100,000', tb(0).n > 45000 && tb(19500).n <= 100500, [tb(0).n, tb(19500).n]);
check('Ladeluftkühler kühlt', tb(15000).t3 < tb(15000).t2 - 25); check('ohne Kühler heisser', tb(15000, { cooler: false }).t3 > tb(15000).t3 + 25); check('höher: heissere Luft nach dem Verdichter', tb(19000).t2 > tb(0).t2 + 20);
check('festes Wastegate: Overboost bei Vollgas', tb(0, { sys: 'fix' }).over); check('festes Wastegate: 66 % Gas im Grenzwert', !tb(0, { sys: 'fix', lever: 0.66 }).over && tb(0, { sys: 'fix', lever: 0.66 }).mp > 34, tb(0, { sys: 'fix', lever: 0.66 }).mp); check('festes Wastegate: 12,000 ft ohne Overboost', !tb(12000, { sys: 'fix' }).over, tb(12000, { sys: 'fix' }).mp);
check('klemmt zu: Überdruckventil offen', tb(2000, { fail: 'closed' }).relief); check('klemmt zu, Gas zurück: im Grenzwert', !tb(2000, { fail: 'closed', lever: 0.45 }).over, tb(2000, { fail: 'closed', lever: 0.45 }).mp); check('klemmt offen: kaum Ladedruck', tb(10000, { fail: 'open' }).mp < 22);
check('Öldruck schliesst', tb(19500).oil > tb(0).oil);
// Abkühlen
const top = k => { let m = 0; for (let t = 0; t <= R.COOL_T; t += 0.1) m = Math.max(m, R.cool(k, t).bear); return m; }; check('sofort abgestellt: Lager über der Grenze', top('hot') > R.COKE, top('hot')); check('mit Leerlauf: weit darunter', top('idle') < R.COKE - 60, top('idle')); check('Marke 4 Minuten: über der Grenze', R.cool('hot', 4).bear > R.COKE, R.cool('hot', 4).bear);
// Zylinder
const G = R.cycle('gas', 1), D = R.cycle('dsl', 1), K = R.cycle('gas', 1, true); check('Benzin bleibt unter der Zündtemperatur', G.tcomp < 400, G.tcomp); check('Diesel über 500 °C', D.tcomp > 500, D.tcomp); check('Diesel höherer Spitzendruck', D.pk > G.pk * 1.6, [D.pk, G.pk]); check('Klopfen: höherer Druck', K.pk > G.pk * 1.2); check('Diesel: Teillast mehr Luftüberschuss', R.cycle('dsl', 0.3).lam > D.lam + 1);
check('Verdichtungsverhältnis', near(R.vol(R.CYL.dsl, 180) / R.vol(R.CYL.dsl, 360), 18, 0.01) && near(R.vol(R.CYL.gas, 180) / R.vol(R.CYL.gas, 360), 7.5, 0.01)); check('Hubraum AE300 1991 cm³', near(Math.PI / 4 * 8.3 * 8.3 * 9.2 * 4, 1991, 2)); check('Hubraum TSIO-360 5.9 l', near(Math.PI / 4 * 11.27 * 11.27 * 9.84 * 6 / 1000, 5.9, 0.05));
for (const [th, s] of [[90, 'intake'], [270, 'compression'], [374, 'power'], [630, 'exhaust']]) check('Takt bei ' + th, R.stroke(th) === s); check('Ventile zu beim Verdichten', R.valves(270).in === 0 && R.valves(270).ex === 0);
// AE300
const a = (o) => R.ae(Object.assign({ lever: 1 }, o)); check('168 hp', near(a().kw * 1.341, 165.6, 1)); check('35 l/h', near(a().ff, 35, 0.6), a().ff); check('19 l/h bei 60 %', near(a({ lever: 0.6 }).ff, 19, 0.7), a({ lever: 0.6 }).ff); check('Getriebe', near(a().crank, 3887, 10)); check('2.66 bar', near(a().map, 2.66, 0.01)); check('volle Leistung bis 10,000 ft', a({ ft: 9900 }).load > 0.99 && a({ ft: 14000 }).load < 0.95); check('Ladedruck weg: Leistung fällt', a({ ft: 8000, gateFail: true }).load < 0.5, a({ ft: 8000, gateFail: true }).load); check('ohne Strom steht er', !a({ power: 'off' }).on && a({ power: 'off' }).crank === 0);

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')(), names = [...st.matchAll(/label\('([^']+)'/g)].map(m => m[1].toLowerCase()), keys = new Set([...st.slice(st.indexOf('function act('), st.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(m => m[1]));
check('25 Lektionen', L.length === 25, L.length);
for (const l of L) {
  check(l.t + ': vollständig', l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why); check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4); const mode = l.set.mode; check(l.t + ': Ansicht', VIEWS[mode] && VIEWS[mode].some(v => v[0] === l.set.view), l.set.view);
  for (const n of l.labels) check(l.t + ': Schild ' + n, names.some(x => x.startsWith(n.toLowerCase())));
  for (const [c] of l.acts) { const [k, v] = c.split(':'); check(l.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(l.t + ': Ansicht ' + v, VIEWS[mode].some(x => x[0] === v)); }
}
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
