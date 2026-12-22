// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node treibstoff/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;
const G = R.G;

// Sorten und Dichte
check('Jet A-1 bei 15 °C im Bereich 775 bis 840', R.rho('a1', 15) >= 775 && R.rho('a1', 15) <= 840); check('Avgas 0.72', near(R.rho('ll', 15), 720, 1));
for (const k in G) { check(k + ': warm ist leichter', R.rho(k, 40) < R.rho(k, -20)); check(k + ': leichter als Wasser', R.rho(k, -40) < 1000); check(k + ': rund 1 % je 10 °C', near((R.rho(k, 10) - R.rho(k, 20)) / R.rho(k, 15), 0.01, 0.0025)); check(k + ': Etikett', G[k].mark === (k === 'll' || k === 'ul' ? 'red' : 'black')); }
check('Gefrierpunkte Jet A −40, Jet A-1 −47, Avgas −58', G.a.fz === -40 && G.a1.fz === -47 && G.ll.fz === -58); check('Jet B gefriert tiefer als Jet A-1', G.b.fz < G.a1.fz);
// Dampf und Feuer
check('Flammpunkt Jet A-1 38 °C', R.flash('a1', 37) === 'lean' && R.flash('a1', 38) === 'burn'); check('Avgas −20 °C brennt', R.flash('ll', -20) === 'burn'); check('Avgas 20 °C zu fett', R.flash('ll', 20) === 'rich'); check('Jet A-1 20 °C zu mager', R.flash('a1', 20) === 'lean'); check('Jet B 5 °C brennt', R.flash('b', 5) === 'burn');
for (const k in G) check(k + ': fette Grenze über dem Flammpunkt', R.tRich(k) > G[k].fp);
check('Luftdruck auf Meereshöhe', near(R.press(0), 101.3, 0.1)); check('Luftdruck 18,000 ft halb', near(R.press(18000), 50.6, 0.6)); check('Luftdruck stetig bei 36,089 ft', near(R.press(36088), R.press(36090), 0.05));
check('Dampfdruck Avgas bei 37.8 °C 38 bis 49 kPa', R.pvap('ll', 37.8) > 38 && R.pvap('ll', 37.8) < 49); check('Avgas 40 °C siedet auf 22,000 ft', R.boilFt('ll', 40) < 22000 && R.boilFt('ll', 40) > 10000, R.boilFt('ll', 40)); check('kühles Avgas siedet dort nicht', R.boilFt('ll', 10) > 22000); check('Jet A-1 siedet nicht', R.boilFt('a1', 40) > 40000);
// Wasser im Tank
const W = R.waterRun; check('Reiseflug: Eis, kein Wasser am Boden', R.water(4).ice > 0.05 && R.water(4).pool < 0.02); check('am Morgen: Wasser am Boden, kein Eis', R.water(24).pool > 0.3 && R.water(24).ice < 0.01, R.water(24).pool);
check('Wasser nie negativ', W.every(q => q.ice >= 0 && q.sus >= -1e-9 && q.pool >= 0 && q.dis >= 0)); const sum = q => q.dis + q.sus + q.ice + q.pool - q.breath; check('Wasserbilanz geht auf', W.every(q => near(sum(q), sum(W[0]), 1e-6)));
check('warmer Treibstoff löst mehr Wasser', R.sol(30) > R.sol(0)); check('Detektor findet weniger als das Auge', R.det(15) > 0.3 && R.haze(15) === 0);
check('Wachstum ohne Ablassen', R.grow(8).g > 0.9 && R.grow(8, { drain: 1 }).g < 0.3 && R.grow(8, { bio: 1 }).g < 0.1);
// Kälte
check('Stautemperatur bei −56.5 °C und Mach 0.78', near(R.tat(-56.5, 0.78), -30, 1.5), R.tat(-56.5, 0.78)); check('Hauttemperatur knapp unter TAT', R.tRec(-60, 0.78) < R.tat(-60, 0.78) && R.tRec(-60, 0.78) > R.tat(-60, 0.78) - 5);
const c = (g, act, sat) => R.cold({ g, act: act || '', sat: sat === undefined ? -70 : sat }); check('Grenze 3 °C über dem Gefrierpunkt', c('a').lim === -37 && c('a1').lim === -44);
check('Jet A erreicht die Grenze', c('a').on > 0 && c('a').min < -40, c('a').min); check('Jet A-1 nicht', c('a1').on < 0, c('a1').min); check('normale Luft: Grenze nicht erreicht', c('a', '', -56).on < 0); check('Sinken hilft', c('a', 'desc').end > c('a').end + 3); check('schneller hilft ein wenig', c('a', 'fast').end > c('a').end && c('a', 'fast').end < c('a', 'desc').end);
// Eis am Wärmetauscher
const I = (t, o) => R.iceRun(t, o); check('Reiseflug: Durchfluss reicht', near(I(20).flow, I(20).want, 1e-9)); check('blockiert: zu wenig', I(42).flow < 0.3 && I(42).want > 0.95); check('Leerlauf hilft', I(59, { act: 'idle' }).flow > 0.95); check('ohne Hilfe bleibt es blockiert', I(59).flow < 0.3); check('FSII: kein Eis', I(42, { fsii: 1 }).flow > 0.95 && I(20, { fsii: 1 }).line === 0);
// Umrechnen
const u = f => R.uplift({ f, need: 12000, dip: 3500 }); check('0.80: richtige Masse', near(u(0.8).kg, 12000, 1)); check('1.77: weniger als die Hälfte', u(1.77).kg < 6000 && near(u(1.77).kg, 5424, 5), u(1.77).kg);
// Druckbetankung
const F = t => R.fuelling(t, { T: 15, kg: 16000 }); check('Tankinhalt A321neo rund 23,490 l', near(R.CAP, 23490, 5)); check('zuerst die Flügel', F(4).ctr === 0 && F(4).wing > 0); check('am Ende die gewählte Masse', near(F(60).kg, 16000, 1), F(60).kg); check('dann der Mitteltank', F(60).ctr > 0 && near(F(60).wing, R.WING, 0.1)); for (let t = 0; t < 20; t += 0.5) check('Masse steigt ' + t, F(t + 0.5).kg >= F(t).kg - 1e-6);
check('Überlauf: zuerst der Überlauftank', R.spill(0.6).out === 0 && R.spill(0.6).surge > 0); check('Überlauf: dann auf den Boden', R.spill(1.5).out > 100); check('Loslassen stoppt', R.spill(2, { stop: 1 }).out === R.spill(1.2, { stop: 1 }).out && R.spill(2, { stop: 1 }).flow === 0);
check('Kabel: keine Spannung', R.charge(30, true) === 0 && R.charge(30, false) > 10);
// Fehlbetankung
check('reines Avgas steigt', !R.misRun(0).fails && R.misRun(0).top > 100, R.misRun(0).top); check('5 % Jet A-1: steigt noch', !R.misRun(0.05).fails); check('nur Jet A-1: Leistung weg', R.misRun(1).fails && R.misRun(1).top > 20, R.misRun(1).top); check('wieder am Boden', R.misRun(1).L[1900].y < 1);
for (const j of [0, 0.05, 0.2, 0.5, 1]) check('Zahlen gültig ' + j, R.misRun(j).L.every(q => isFinite(q.y) && isFinite(q.v) && q.y >= 0));

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), L = new Function(src.slice(0, src.indexOf('const SET0') > 0 ? src.indexOf('const SET0') : src.indexOf('function openLesson')) + '\nreturn LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + '\nreturn VIEWS;')(), names = [...st.matchAll(/label\('([^']+)'/g)].map(m => m[1].toLowerCase()).concat(Object.values(G).map(g => g.n.toLowerCase()), [...(read('50-cessna.js') + st).matchAll(/'([A-Z][\w ]*nozzle)'/g)].map(m => m[1].toLowerCase()));
const keys = new Set([...st.slice(st.indexOf('function act('), st.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(m => m[1]));
check('27 Lektionen', L.length === 27, L.length); check('Titel verschieden', new Set(L.map(l => l.t)).size === L.length);
for (const l of L) {
  const mode = l.set[{ lab: 'exp', tank: 'tp', jet: 'jt', ga: 'gp' }[l.set.place]], hasView = v => ((VIEWS[l.set.place] || {})[mode] || []).some(x => x[0] === v);
  check(l.t + ': vollständig', l.s && l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why); check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4);
  check(l.t + ': Ort', ['lab', 'tank', 'jet', 'ga'].includes(l.set.place)); check(l.t + ': Ansicht', hasView(l.set.view), l.set.view); check(l.t + ': kein ß, keine Gedankenstriche', !/[ß—]/.test(JSON.stringify(l)));
  for (const n of l.labels) check(l.t + ': Schild ' + n, names.some(x => x.startsWith(n.toLowerCase())));
  for (const [a] of l.acts) { const [k, v] = a.split(':'); check(l.t + ': Knopf ' + a, keys.has(k)); if (k === 'view') check(l.t + ': Ansicht ' + v, hasView(v)); }
}
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
