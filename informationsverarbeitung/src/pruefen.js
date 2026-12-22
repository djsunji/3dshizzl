// Prüft den Rechenkern (js/05-rechnen.js) und die Lektionen ohne Browser.
// Aufruf: node informationsverarbeitung/src/pruefen.js
const fs = require('fs'), path = require('path');
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d;

// Weg durch den Kopf
const run = o => R.mind(Object.assign({ rate: 1.2, focus: 'all', rehearse: false }, o)), end = o => R.mindAt(run(o), 40);
check('Ruhiger Flug: alles bemerkt', end({ rate: 0.4 }).share === 1, end({ rate: 0.4 }).share);
check('Viele Reize: weniger als 60 % bemerkt', end({ rate: 3 }).share < 0.6, end({ rate: 3 }).share);
check('Wiederholen speichert, sonst bleibt nichts', end({ rehearse: true }).ltm > 0 && end({}).ltm === 0);
for (const rate of [0.4, 0.8, 1.2, 2, 3]) for (const focus of ['all', 'v', 'a']) for (const rehearse of [false, true]) {
  const m = run({ rate, focus, rehearse }), n = `${rate}/${focus}/${rehearse}`; let mx = 0;
  for (let t = 0; t < R.TM; t += 0.25) { const z = R.mindAt(m, t); mx = Math.max(mx, z.wm); check(n + ': Fortschritt 0 bis 1', z.L.every(q => q.u >= -1e-9 && q.u <= 1 + 1e-9)); }
  check(n + ': höchstens 7 im Arbeitsgedächtnis', mx <= R.WMN, mx);
  const d = m.tok.filter(x => x.dec !== undefined).sort((a, b) => a.dec - b.dec);
  check(n + ': eine Entscheidung nach der anderen', d.every((x, i) => !i || x.dec >= d[i - 1].act - 1e-9));
}
check('Sinnesspeicher: Auge 0,5 bis 1 s, Ohr 2 bis 8 s', R.LIFE.v >= 0.5 && R.LIFE.v <= 1 && R.LIFE.a >= 2 && R.LIFE.a <= 8);

// Kurven
check('Hick: 0,15 s je Verdoppelung', [1, 2, 4].every(n => near(R.hick(2 * n) - R.hick(n), 0.15, 1e-9)));
check('Behalten: rund ein Zehntel bis ein Siebtel nach 18 s', R.recall(18) > 0.08 && R.recall(18) < 0.16, R.recall(18));
check('Übung wird flacher', R.practice(1) - R.practice(10) > R.practice(10) - R.practice(100));
check('Phasen bei 1, 50, 1000', R.phase(1) === 0 && R.phase(50) === 1 && R.phase(1000) === 2);
check('140 kt = 72 m/s', near(R.dist(1), 72, 0.1), R.dist(1));
check('Zeit steigt: Fertigkeit, Regel, Wissen', R.SRK.skill.T < R.SRK.rule.T && R.SRK.rule.T < R.SRK.know.T);

// Pläne der Versuche
for (let s = 1; s < 300; s++) {
  const p = R.radioPlan(s), own = p.L.map((x, i) => x.own ? i : -1).filter(i => i >= 0);
  check('Funk: 4 eigene Rufe, nie zuerst, nie hintereinander ' + s, own.length === 4 && own[0] > 0 && own.every((x, i) => !i || x - own[i - 1] > 1));
  check('Funk: Frage lösbar ' + s, p.ask.c >= 0 && new Set(p.ask.a).size === 3 && p.L.filter(x => x.w === p.ask.w).some(x => x.say === p.ask.a[p.ask.c]));
  const said = p.L.filter(x => x.w === p.ask.w).map(x => x.say); check('Funk: nur eine Antwort stimmt ' + s, p.ask.a.filter(a => said.includes(a)).length === 1);
  const c = R.countPlan(s); check('Zählen: getrennte Warnungen im Versuch ' + s, c.L.length === c.n && c.L.every((x, i) => (!i || x - c.L[i - 1] > c.dur + 0.2) && x + c.dur < R.COUNT_T));
  const d = R.dualPlan(s); check('Doppelaufgabe: Lichter in Teil 2 und 3 ' + s, d.every(t => t > 14 && t < 47) && d.filter(t => t < 28).length >= 2 && d.filter(t => t > 28).length >= 3);
  for (const n of [1, 2, 4, 8]) check('Reaktion: Tasten gültig ' + s, R.reactPlan({ n, moving: n > 2 }, s).every(x => x.k < n && x.order.length === n && x.order.includes(x.k)));
  for (const n of [4, 6, 7, 9, 10]) check('Ziffern und Gruppen ' + s, R.chunks(R.digits(n, s), 3).flat().join('') === R.digits(n, s).join('') && R.chunks(R.digits(n, s), 3).every(g => g.length > 1));
  const q = R.sum(R.rng(s)); check('Rechnung ' + s, q.a[q.c] === q.q.split(' + ').reduce((a, b) => a + +b, 0) && new Set(q.a).size === 3);
}
// Fliegen: ohne Eingriff kippt das Flugzeug weg, mit Eingriff bleibt es gerade
const fly = f => { let b = 0, e = 0; for (let t = 0; t < 14; t += 0.02) { b = R.bankStep(b, f(b), t, 0.02); e += Math.abs(b); } return e / 700; };
check('Querlage: Steuern hilft', fly(b => R.clamp(-b / 5, -1, 1)) < 1.5 && fly(() => 0) > 4, [fly(b => R.clamp(-b / 5, -1, 1)), fly(() => 0)]);

// Aufbau der Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), at = src.indexOf('const lessonItems');
const L = new Function(src.slice(0, at) + 'return LESSONS;')().filter(x => x.t), keys = new Function(src.match(/const DEF = .*/)[0] + src.match(/const MODEOF = .*/)[0] + 'return { DEF, MODEOF };')();
check('22 Lektionen', L.length === 22, L.length);
for (const l of L) {
  check(l.t + ': vollständig', l.b && l.x && Array.isArray(l.acts) && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why);
  check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4); check(l.t + ': Watch-Text vorhanden', /^<p>/.test(l.b));
  for (const k in l.set) check(l.t + ': Einstellung ' + k, k === 'mode' || k === 'view' || k in keys.DEF);
  for (const [a] of l.acts) { const k = a.split(':')[0]; check(l.t + ': Knopf ' + a, ['view', 'tab', 'go'].includes(k) || k in keys.MODEOF); }
}
console.log(ok + ' in Ordnung, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
