// Prüft den Rechenkern (js/05-rechnen.js) und die Lektionen ohne Browser.
// Aufruf: node koerper/src/pruefen.js
const fs = require('fs'), path = require('path');
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d;

// Kreislauf
const body = k => { const b = R.BODY[k]; return R.press(b.hr, b.sv, b.r); };
const rest = body('rest');
check('Ruhe: rund 5 l/min', near(rest.co, 5, 0.2), rest.co);
check('Ruhe: 120/80', near(rest.sys, 120, 2) && near(rest.dia, 80, 2), rest);
check('Laufen: 15 l/min und mehr', body('run').co >= 15, body('run').co);
check('Hoher Druck: über 160/95', R.bpClass(body('high').sys, body('high').dia) === 'unfit', body('high'));
check('Ohnmacht: zu tief', R.bpClass(body('faint').sys, body('faint').dia) === 'low', body('faint'));
check('Grenze: genau 160/95 ist noch nicht darüber', R.bpClass(160, 95) !== 'unfit' && R.bpClass(161, 80) === 'unfit' && R.bpClass(150, 96) === 'unfit');
check('BMI 95 kg, 1.75 m = 31', near(R.bmi(95, 1.75), 31, 0.1));

// Sauerstoff im Blut
const sat = ft => R.sat(R.pO2(ft));
check('Sättigung Meereshöhe 97 %', near(sat(0), 0.975, 0.01), sat(0));
check('Sättigung 8,000 ft rund 90 %', near(sat(8000), 0.9, 0.02), sat(8000));
check('Kurve wird steil', sat(10000) - sat(15000) > 2 * (sat(0) - sat(5000)));
check('Raucher (5 % CO) auf Meereshöhe höher als 4,000 ft', R.equivAlt(0, 0.05) > 4000 && R.equivAlt(0, 0.05) < 8000, R.equivAlt(0, 0.05));
check('CO steigt bis zum Abstellen der Heizung', R.coRun(3600) > R.coRun(1800) && R.coRun(1800) > 0.1);
check('CO: Sauerstoff hilft schneller', R.coRun(7200, true) < R.coRun(7200, false) && R.coRun(7200, false) < R.coRun(3600));
check('Stagnierend: Gewebe leert das Blut fast', R.blood({ flow: 0.15 }).ven < 0.2 && R.blood({ flow: 0.15 }).ven > 0);
check('Histotoxisch: Blut bleibt voll', R.blood({ block: true }).ven > 0.85);
check('Blutarmut: Sättigung normal, Menge klein', near(R.blood({ hb: 8 }).o2, sat(0), 1e-9) && R.blood({ hb: 8 }).norm < 0.6);

// Herzkranzgefäss
check('60 % eng: in Ruhe genug', R.coro(0.6, false).st === 'ok');
check('60 % eng: bei Anstrengung Angina', R.coro(0.6, true).st === 'angina');
check('gesund: bei Anstrengung genug', R.coro(0, true).st === 'ok');
check('zu: Infarkt', R.coro(1, false).st === 'infarct');

// Gehör
check('Ort in der Schnecke: tief an der Spitze, hoch am Eingang', R.place(20) < 0.01 && R.place(20000) > 0.98);
check('Ort und Frequenz sind Umkehrungen', near(R.freqAt(R.place(4000)), 4000, 1));
check('85 dB 8 h, 88 dB 4 h, 94 dB 1 h, 100 dB 15 min', near(R.allowed(85), 8, 1e-9) && near(R.allowed(88), 4, 1e-9) && near(R.allowed(94), 1, 1e-9) && near(R.allowed(100), 0.25, 1e-9));
check('Lärmschaden: Kerbe bei 4 kHz', R.FA.every(f => R.loss('noise', f) <= R.loss('noise', 4000)));
check('Alter: hohe Töne zuerst', R.loss('age', 8000) > R.loss('age', 4000) && R.loss('age', 4000) > R.loss('age', 1000));
check('MED.B.080: gesund besteht', R.medOk('ok'));

// Druck im Mittelohr
const ds = k => R.baro(k, []).run.map(p => p.d);
check('Schlucken: höchstens 16 mmHg', Math.max(...ds('ok').map(Math.abs)) <= 16);
check('Nichts tun: Tube sperrt im Sinken', R.baro('none', []).run.some(p => p.lock && p.t > R.BT.cr) && !R.baro('none', []).run.some(p => p.lock && p.t < R.BT.cr));
check('Valsalva früh hilft', !R.baro('none', [1800]).run.filter(p => p.t < 2200).some(p => p.d < -60));
check('Valsalva nach dem Sperren hilft nicht', R.baro('none', [2700]).run.filter(p => p.t > 2700 && p.t < 3000).every(p => p.lock));

// G-Kräfte
const f = r => r.first, order = ['grey', 'tunnel', 'black', 'loc'], gor = R.gRun('gor', {}), ror = R.gRun('ror', {});
check('Reihenfolge Grau, Tunnel, Schwarz, G-LOC', order.every((k, i) => f(gor)[k] && (!i || f(gor)[k].t > f(gor)[order[i - 1]].t)));
check('Greyout 3 bis 4 G', f(gor).grey.G >= 3 && f(gor).grey.G <= 4, f(gor).grey);
check('Blackout 4 bis 5 G', f(gor).black.G >= 4 && f(gor).black.G <= 5, f(gor).black);
check('G-LOC ab rund 5 G', near(f(gor).loc.G, 5.3, 0.4), f(gor).loc);
check('Schnell: G-LOC 5 bis 10 s nach dem Ziehen', ror.loc - 4 >= 5 && ror.loc - 4 <= 10, ror.loc - 4);
check('2 G: keine Störung', R.gRun('turn', {}).run.every(p => p.st === 'ok'));
check('5 G entspannt: bewusstlos', R.gRun('hold', {}).loc > 0);
for (const k of ['strain', 'suit', 'rec']) check('5 G mit ' + k + ': bei Bewusstsein', R.gRun('hold', { [k]: true }).loc < 0);
check('−3 G: Redout', !!f(R.gRun('neg', {})).red);
const day = w => Math.min(...R.gRun('own', { G: 4, rate: 1, weak: w }).run.map(p => p.vis));
check('Schlechter Tag: weniger Reserve', day(true) < day(false), [day(true), day(false)]);

// Zeitknöpfe der G-Lektionen treffen den Zustand, den sie nennen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8');
const L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const NAME = { Greyout: 'grey', 'Tunnel vision': 'tunnel', Blackout: 'black', 'G-LOC': 'loc', 'Awake, confused': 'conf' };
for (const l of L) if (l.set.mode === 'g') for (const [a, n] of l.acts) if (NAME[n]) { const p = R.at(R.gRun(l.set.g, {}), +a.slice(2)); check(l.t + ': ' + n, p.st === NAME[n], p.st); }
// Aufbau der Lektionen
check('28 Lektionen', L.length === 28, L.length);
for (const l of L) { check(l.t + ': vollständig', l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why); check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4); }

console.log(ok + ' in Ordnung, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
