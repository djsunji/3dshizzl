// Prüft ohne Browser: alle Flüge des Jahres (Zahlen, Aufsetzpunkt, Packung), den Verlauf über die Monate, die Fälle der Lektionen,
// Datenfehler und Dauer, dazu Texte, Knöpfe und Fragen.
// Aufruf: node flight-data-monitoring/src/pruefen.js
const fs = require('fs'), path = require('path'), { kern } = require('./kern.js'), K = kern(), D = require('./flotte.js')();
let ok = 0, bad = 0; const check = (n, c, i) => { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } };
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), EI = K.EI, A = [...Array(K.NFL).keys()], mon = m => A.filter(i => K.monOf(i) === m - 1), med = (m, k) => K.pctl(mon(m).map(i => D.pk[i][EI[k]]), 0.5);
const num = (I, k, l) => I.filter(i => K.lvl(K.EVT[EI[k]], D.pk[i][EI[k]]) >= l).length, rate = (m, k) => num(mon(m), k, 1) / mon(m).length * 100;
check('1244 Flüge', K.NFL === 1244 && D.pk.length === 1244);
for (const i of A) { check('Zahlen ' + i, D.pk[i].every(Number.isFinite), D.pk[i]); const td = D.pk[i][EI.td]; check('Aufsetzpunkt ' + i, td > 50 && td < 1200, td); check('Flug wiederholbar ' + i, JSON.stringify(K.flightOpt(i)) === JSON.stringify(K.flightOpt(i))); }
// Das Jahr: ab Mai länger, ab Oktober wieder kürzer, keine einzige Landung der Stufe 3
check('Drift', med(7, 'td') > med(4, 'td') + 120 && med(11, 'td') < med(7, 'td') - 80, [4, 7, 11].map(m => med(m, 'td')));
check('Rate steigt und fällt', rate(4, 'td') < 6 && rate(7, 'td') > 20 && rate(10, 'td') < 12 && rate(12, 'td') < 6, [4, 7, 10, 12].map(m => rate(m, 'td'))); check('keine Stufe 3 beim Aufsetzen', num(A, 'td', 3) === 0);
check('Klappen später', med(7, 'flap') < med(4, 'flap') - 150); check('mehr Fahrt', med(7, 'spd') > med(4, 'spd') + 4);
for (const e of K.EVT) check('Ereignis kommt vor ' + e.k, num(A, e.k, 1) > 0); for (const l of [1, 2, 3]) check('Fahrt Stufe ' + l, A.some(i => K.lvl(K.EVT[0], D.pk[i][0]) === l));
{ const spd = s => A.filter(i => K.lvl(K.EVT[0], D.pk[i][0], s) > 0).length; check('eng und weit', spd(-9) > 250 && spd(0) < 40 && spd(20) < 8 && spd(20) > 0, [spd(-9), spd(0), spd(20)]); }
// Schwellen
for (const e of K.EVT) { check('Folge ' + e.k, e.rev ? e.lim[0] > e.lim[1] && e.lim[1] > e.lim[2] : e.lim[0] < e.lim[1] && e.lim[1] < e.lim[2]); check('Regler ' + e.k, e.rg[0] <= e.lim[0] && e.rg[1] >= e.lim[0]); e.lim.forEach((l, k) => check('Stufe ' + e.k + k, K.lvl(e, l + (e.rev ? -0.001 : 0.001)) === k + 1 && K.lvl(e, l + (e.rev ? 0.001 : -0.001)) === k)); }
// Datenfehler: Zacken verschwinden mit 3 s Dauer
{ const i = A.find(q => D.kinds[q] === 'norm' && D.pk[q].every((v, k) => k === EI.g || !K.lvl(K.EVT[k], v))), F = K.fly(K.flightOpt(i), null), t0 = F.S.find(r => r.ft - K.THR_FT <= 760).t, gl = { k: 'spike', p: 'spd', a: 42, t0 }, L = d => K.lvl(K.EVT[0], K.peaks(F, gl, d)[0]); check('Zacke ohne Dauer', L(0) === 3, L(0)); check('Zacke mit 3 s', L(3) === 0, L(3)); check('Zacke mit 10 s', L(10) === 0); }
// Lektionen
{
  const s = read('60-lektionen.js'), L = new Function(s.slice(0, s.indexOf('const lessonItems')) + '; return LESSONS;')().filter(l => !l.g), t70 = read('70-start.js'), V = new Function(t70.match(/const FLV = .*/)[0] + ' return FLV;')(), cs = s.slice(s.indexOf('function lesVal'), s.indexOf('function lesAfter'));
  check('22 Lektionen', L.length === 22, L.length); const KEYS = 'view ev sh mon yr ex corr only base sel par dur gl from who hi win rate'.split(' '), EVK = K.EVT.map(e => e.k).concat(['any', 'comb', 'none']);
  for (const l of L) {
    check(l.t, l.b.startsWith('<p>') && l.x && l.acts.length > 1 && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why); check('Ansicht ' + l.t, V[l.set.view]); if (l.set.ev) check('Ereignis ' + l.t, EVK.includes(l.set.ev));
    for (const [c, n] of l.acts) for (const p of c.split('|')) { const k = p.split(':')[0], v = p.slice(k.length + 1); check('Knopf ' + l.t + ' ' + n, KEYS.includes(k) && (k !== 'view' || V[v]) && (k !== 'ev' || EVK.includes(v)), p); }
    for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Zahl ' + m[1], cs.includes("'" + m[1] + "'"));
  }
  check('Januar und Juli im Text', s.includes(`<b>${K.MFL[6]}</b> landings, January only <b>${K.MFL[0]}</b>`));
}
// Fragen
{ const s = read('65-uebung.js'), f = new Function("const fmt = v => Math.round(v).toLocaleString('en-US'), pc1 = v => (Math.round(v * 10) / 10).toString();" + s.slice(0, s.indexOf('const stGet')) + '; return makeQuestion;')(), r = K.rng(77); for (const t of ['idea', 'ev', 'stat', 'ppl', 'num']) for (let i = 0; i < 200; i++) { const q = f(r, t); check('Frage ' + t, q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why, q.q + ' ' + q.a); } }
console.log(`${ok} Prüfungen gut, ${bad} Fehler`); process.exit(bad ? 1 : 0);
