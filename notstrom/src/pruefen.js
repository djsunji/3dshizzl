// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node notstrom/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } };
const L = R.L, note = (s, k) => (s.notes.find(n => n[1] === k) || [-1])[0], src = c => [c.B.ac1, c.B.ac2, c.B.ess, c.B.dce].join(' ');

// Netz: jede Lage der Quellen einmal, dazu gesperrte Schienen und ausgefallene Gleichrichter
const bits = n => [...Array(1 << n).keys()].map(i => [...Array(n).keys()].map(k => !!(i >> k & 1)));
for (const [g1, g2, ga, eg, tr1, tr2, lock1, man, swap] of bits(9)) for (const kt of [280, 80, 30]) {
  if (eg && (g1 || g2 || ga)) continue;                                                     // der Notgenerator läuft nur, wenn sonst nichts mehr da ist
  const s = { g1, g2, ga, eg, tr1, tr2, lock1, feed: man ? 'man' : 'auto', swap, kt, b1: true, b2: true }, n = R.net(s), id = JSON.stringify(s);
  for (const q of ['g1', 'g2', 'ga', 'eg']) if (!s[q]) check('tote Quelle speist nichts ' + id, !Object.values(n.B).includes(q));
  check('GEN 1 vor allen anderen ' + id, !g1 || lock1 || n.B.ac1 === 'g1'); check('GEN 2 vor allen anderen ' + id, !g2 || n.B.ac2 === 'g2');
  check('gesperrte Schiene bleibt tot ' + id, !lock1 || n.B.ac1 === null);
  check('Batterie nur ohne Drehstrom ' + id, !n.onBat || !n.B.ac1 && !n.B.ac2 && !eg);
  check('Notgenerator hält die Hauptschienen nicht ' + id, !eg || !n.B.ac1 && !n.B.ac2 && n.B.ess === 'eg');
  for (const q of ['g1', 'g2', 'ga']) check('höchstens 90 kVA ' + id, n.kva[q] <= L.gen, n.kva[q]); check('höchstens 5 kVA ' + id, n.kva.eg <= L.eg, n.kva.eg);
  for (const l of R.LOADS) if (n.on[l.id]) check(l.n + ' nur mit Schiene ' + id, !!n.B[l.b]);
}

// Abläufe
for (const k in R.SC) { const s = R.run(k); let last = -1; for (const n of s.notes) { check(k + ': Meldungen in Reihenfolge', n[0] >= last); last = n[0]; } check(k + ': Zeitleiste vollständig', Math.abs(s.tr[s.tr.length - 1].t - s.T) < 0.3); check(k + ': Zahlen gültig', s.tr.every(x => [x.minB, x.rat, x.gear, x.kt].every(Number.isFinite))); }
const at = (k, t, ev) => src(R.run(k, ev).at(t));
check('normal', at('norm', 5) === 'g1 g2 g1 g1', at('norm', 5)); check('GEN 1 aus: GEN 2 trägt alles', at('gen1', 14) === 'g2 g2 g2 g2', at('gen1', 14)); check('Küchen fallen weg', !R.run('gen1').at(14).on.galA && R.run('gen1').at(4).on.galA);
check('APU nach 50 s', Math.abs(note(R.run('apu'), 'apuon') - 66) < 0.3); check('APU speist links', at('apu', 72) === 'ga g2 ga ga', at('apu', 72)); check('Küchen wieder da', R.run('apu').at(72).on.galF);
const b = R.run('both'); check('Batterien überbrücken', src(b.at(24)) === '  b1 b2', src(b.at(24))); check('Notgenerator nach 8 s', Math.abs(note(b, 'egon') - 28) < 0.4, note(b, 'egon')); check('Notgenerator speist', src(b.at(40)) === '  eg eg'); check('3 und 5 von 15 Verbrauchern', b.at(24).n === 3 && b.at(40).n === 5, [b.at(24).n, b.at(40).n]); check('ND erst mit dem Notgenerator', !b.at(24).on.nd && b.at(40).on.nd);
check('Kaskade', ['14:ga g2 ga ga', '30:ga ga ga ga', '50:  eg eg', '75:  b1 b2'].every(x => { const i = x.indexOf(':'); return at('casc', +x.slice(0, i)) === x.slice(i + 1); }));
const la = R.run('land'); check('Landung: 80 kt Batterie', src(la.at(44)) === '  b1 b2' && la.at(44).kt < 100); check('Landung: unter 50 kt nur noch Funk', src(la.at(60)) === '   b2' && la.at(60).on.vhf && !la.at(60).on.pfd, src(la.at(60)));
check('altes Muster: Fahrwerk trennt den Notgenerator', src(R.run('old').at(10)) === '  eg eg' && src(R.run('old').at(30)) === '  b1 b2'); check('neues Muster: Generator bleibt', src(R.run('new').at(30)) === '  eg eg');
const f = R.run('feed'), fa = R.run('feedA'); check('G-EZAC: beide Notschienen tot, GEN 2 läuft', !f.at(16).B.ess && !f.at(16).B.dce && f.at(16).B.ac2 === 'g2', src(f.at(16))); check('ALTN von Hand hilft', at('feed', 25, [[20, 'altn']]).split(' ').slice(1, 3).join() === 'g2,g2'); check('spätere Flugzeuge schalten selbst um', fa.at(16).B.ess === 'g2' && !!fa.at(16).B.dce);
const t = R.run('tr'); check('TR 1 aus: DC BUS 1 nach 5 s zurück', !t.at(11).B.dc1 && !!t.at(14).B.dc1); check('beide TR aus: DC ESS lebt', !R.run('tr12').at(40).B.dc1 && !R.run('tr12').at(40).B.dc2 && !!R.run('tr12').at(40).B.dce);
check('Rückstellen', src(R.run('gen1', [[12, 'g1o']]).at(20)) === 'g1 g2 g1 g1');

// Stauturbine, Batterien, Cessna
check('halbe Fahrt, ein Achtel', Math.abs(R.rat({ kt: 280 }).air / R.rat({ kt: 140 }).air - 8) < 1e-9); check('140 kt reichen', R.rat({ kt: 140 }).ok && !R.rat({ kt: 139 }).ok); check('115 kt: Strömungsabriss', R.rat({ kt: 115 }).stall && R.rat({ kt: 115 }).kva === 0);
check('altes Muster mit Fahrwerk', R.rat({ kt: 160, type: 'old', gear: true }).kva === 0 && R.rat({ kt: 160, type: 'old', gear: false }).kva === 5 && R.rat({ kt: 160, type: 'new', gear: true }).kva === 5);
for (let k = 61; k <= 320; k++) { const a = R.rat({ kt: k }), c = R.rat({ kt: k - 1 }); check('Leistung und Druck fallen nie bei mehr Fahrt', a.air > c.air && a.kva >= c.kva - 1e-9 && a.psi >= c.psi - 1e-6, k); check('Druck bis 2500 psi', a.psi <= 2500); }
const B = (cap, chg, starts, inv) => R.battery({ cap, chg, starts, inv }); check('neue Batterien 22 bis 30 min', B(1, 1, 0, true).min >= 22 && B(1, 1, 0, true).min <= 30); check('80 % und 90 % geben 72 %', Math.abs(B(0.8, 0.9, 0, true).min / B(1, 1, 0, true).min - 0.72) < 1e-9); check('ein Startversuch 3.5 min', Math.abs(B(1, 1, 0, true).min - B(1, 1, 1, true).min - 3.5) < 1e-6); check('ohne Umformer länger', B(1, 1, 0, false).min > B(1, 1, 0, true).min);
for (const cap of [0.5, 0.8, 1]) for (const st of [0, 1, 3]) { const x = B(cap, 0.9, st, true); let v = 99; for (let m = 0; m <= 40; m += 0.5) { check('Spannung fällt', x.v(m) <= v + 1e-9 && x.v(m) >= 0); v = x.v(m); } }
const CS = (g, m, alt) => R.cessna({ alt, m, on: Object.fromEntries(R.CL.map(l => [l[0], g(l)])) }), all = () => true, min = l => ['pfd', 'adc', 'com1'].includes(l[0]); check('Cessna: Wechselstromgenerator lädt', CS(all, 0, true).a > 0 && !CS(all, 0, true).low); check('Cessna: LOW VOLTS sofort', CS(all, 0, false).low); check('Cessna: rund eine Viertelstunde', Math.abs(CS(all, 0).min - 14) < 2, CS(all, 0).min); check('Cessna: rund dreimal länger', Math.abs(CS(min, 0).min / CS(all, 0).min - 3) < 0.4, CS(min, 0).min / CS(all, 0).min); check('Cessna: Reservebatterie nach 16 min', CS(all, 16).sby); check('Cessna: höchstens 60 A', CS(all, 0).amp <= 60);

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), les = read('js/60-lektionen.js'), st = read('js/70-start.js'), page = read('page.html');
const LE = new Function(les.slice(0, les.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('const defView')) + 'return VIEWS;')();
const names = [...st.matchAll(/label\('([^']+)'/g)].map(m => m[1]), modeOf = a => ({ run: 'net', ev: 'net', src: 'net', rat: 'rat', bat: 'bat', inv: 'bat', st: 'bat', c: 'c172' }[a.split(':')[0]]), sel = ['g1', 'g2', 'ga', 'eg', 'gear', 'rat'];
const known = a => { const p = a.split(':'), v = p[1]; switch (p[0]) {
  case 'run': return !!R.SC[v] && (p[2] === undefined || +p[2] <= R.run(v).T); case 'ev': return !!R.NOTE[v]; case 'src': return sel.includes(v); case 'rat': return +v >= 60 && +v <= 320 && [undefined, 'old', 'new'].includes(p[2]);
  case 'bat': return +v > 0.3 && +v <= 1 && +p[2] > 0.3 && +p[2] <= 1 && +p[3] >= 0 && ['0', '1'].includes(p[4]) && !(+p[5] > 40); case 'c': return ['0', '1'].includes(v) && [undefined, 'all', 'night', 'min'].includes(p[3]);
  case 'view': return Object.values(VIEWS).some(x => x.some(y => y[0] === v)); case 'tab': return page.includes(`data-panel="${v}"`); case 'rt': return ['old', 'new'].includes(v); case 'gear': case 'inv': return ['0', '1'].includes(v); case 'st': return +v >= 0 && +v <= 4; case 'cs': return ['all', 'night', 'min'].includes(v); case 'cl': return R.CL.some(l => l[0] === v); } return false; };
check('25 Lektionen', LE.length === 25, LE.length);
for (const l of LE) {
  check(l.t + ': vollständig', l.b && l.x && l.acts.length >= 2 && l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why); check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4); check(l.t + ': Start', known(l.set.run));
  let mode = modeOf(l.set.run); check(l.t + ': erste Ansicht', VIEWS[mode].some(x => x[0] === l.set.view)); for (const n of l.labels) check(l.t + ': Schild ' + n, names.includes(n));
  for (const [a] of l.acts) { check(l.t + ': Knopf ' + a, known(a)); if (a.startsWith('view:')) check(l.t + ': Ansicht gibt es hier ' + a, VIEWS[mode].some(x => x[0] === a.slice(5))); }
}
for (const [, a] of page.matchAll(/data-act="([^"]+)"/g)) check('Menüknopf ' + a, known(a));
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
