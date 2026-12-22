// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node bordrechner/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } };
// Gatter: Wahrheitstabellen von Hand, und die Schalter tun dasselbe
const TT = { AND: '0001', OR: '0111', NAND: '1110', NOR: '1000', XOR: '0110', NOT: '10' };
for (const g in TT) { check('Tabelle ' + g, R.rows(g).map(r => r[r.length - 1]).join('') === TT[g]); for (const r of R.rows(g)) check('Schalter ' + g + r, R.branch(g, r[0], r[1]).some(Boolean) === !!r[r.length - 1]); }
for (let i = 0; i < 32; i++) { const [gl, gr, arm, idle, rev] = [16, 8, 4, 2, 1].map(b => i & b ? 1 : 0), o = R.spoiler({ gl, gr, arm, idle, rev }).out; check('Spoiler ' + i, !!o === !!(gl && gr && (arm && idle || rev))); }
let q = 0; q = R.latch(1, 0, q).q; check('gesetzt', q === 1); q = R.latch(0, 0, q).q; check('bleibt gesetzt', q === 1); q = R.latch(0, 1, q).q; check('gelöscht', q === 0); check('bleibt gelöscht', R.latch(0, 0, q).q === 0);
// Wandler und Zahlen
check('4 Bits', R.adc(5, 4).n === 16 && R.adc(5, 4).step === 0.625); check('Rundung', [1, 4, 8, 12].every(b => { for (let v = 0; v < 10 - 10 / Math.pow(2, b); v += 0.013) if (Math.abs(R.adc(v, b).v - v) > R.adc(v, b).step / 2 + 1e-9) return false; return true; }));
check('Scheinwelle', Math.abs(R.alias(1, 1.125) - 0.125) < 1e-9 && R.alias(1, 16) === 1); check('173', R.bin(173, 8) === '10101101' && R.hex(173) === 'AD' && R.bcd(173) === '0001 0111 0011'); check('1101 = 13', parseInt('1101', 2) === 13); check('248,6 Tage', Math.abs(R.days(31, 100) - 248.55) < 0.01, R.days(31, 100));
// Programm
for (const ias of [124, 129, 130, 150]) { const e = R.cpu(R.LOOP - 0.01, ias, null); check('Warnung bei ' + ias, e.out === (ias < 130 ? 1 : 0) && e.ram === ias && e.reg === ias && e.diff === ias - 130, e); } check('nach dem Einschalten leer', R.cpu(1, 150, null).ram === null); check('Phasen', ['fetch', 'decode', 'execute'].every((p, i) => R.cpu([0.5, 1.8, 3][i], 150, null).phase === p));
// ARINC 429
for (const p in R.PAR) for (let v = R.PAR[p].min; v <= R.PAR[p].max; v += p === 'ias' ? 7 : 700) for (const s in R.SSM) { const w = R.encode(p, v, s), d = R.receive(p, w); check('Wort ' + p + v + s, d.parity && Math.abs(d.v - v) < 0.6 && d.label === R.PAR[p].label && d.ssm === s && d.act === (s === 'ok' ? 'show' : 'flag'), d); }
const W = R.encode('ias', 250); check('Label 206', W.slice(1, 9).join('') === '10000110'); for (let b = 1; b <= 32; b++) { const x = W.slice(); x[b] ^= 1; check('ein Fehler, Bit ' + b, R.receive('ias', x).act === 'reject'); } { const x = W.slice(); x[26] ^= 1; x[24] ^= 1; const d = R.receive('ias', x); check('zwei Fehler unbemerkt und falsch', d.act === 'show' && Math.abs(d.v - 250) > 20, d); }
// Mehrfache Rechner
const st = (n, f, b, s) => R.vote(n, f, b, s).state, H = i => [i, 'hard'], H2 = i => [i, 'hard2'];
check('1: falsch', st(1, [H(0)]) === 'wrong'); check('2: aus', st(2, [H(0)]) === 'passive' && st(2, [H(1)]) === 'passive'); for (let i = 0; i < 3; i++) { const r = R.vote(3, [H(i)]); check('3: weiter ' + i, r.state === 'reduced' && r.out === R.CMD && !r.ch[i].in); for (let j = 0; j < 3; j++) if (j !== i) check('3: zweiter Ausfall', st(3, [H(i), H2(j)]) === 'passive'); }
check('gleiche Software', st(3, [], true, true) === 'passive' && R.vote(3, [], true, true).ch.every(c => c.dead)); check('verschiedene Software', st(3, [], true, false) === 'reduced'); check('COM falsch', R.vote('cm', [H(0)]).on === 1 && R.vote('cm', [H(0)]).out === R.CMD); check('MON falsch', R.vote('cm', [H(1)]).on === 1); check('beide', st('cm', [H(0), H(2)]) === 'passive');
check('ELAC 2 aus', R.fctl(['ELAC 2']).elev === 'ELAC 1' && R.fctl(['ELAC 2']).ail === 'ELAC 1'); const F = R.fctl(['ELAC 1', 'ELAC 2']); check('beide ELAC aus', F.elev === 'SEC 2' && F.ail === null && F.spoil.length === 3); check('und SEC 2', R.fctl(['ELAC 1', 'ELAC 2', 'SEC 2']).elev === 'SEC 1');
// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), s7 = read('70-start.js'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(s7.slice(s7.indexOf('const VIEWS'), s7.indexOf('const TAB =')) + 'return VIEWS;')(), keys = new Set([...s7.slice(s7.indexOf('function act('), s7.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(m => m[1]));
check('23 Lektionen', L.length === 23, L.length); for (const l of L) { const m = l.set.mode; check(l.t + ': vollständig', l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4); check(l.t + ': Ansicht', VIEWS[m] && (!l.set.view || VIEWS[m].some(v => v[0] === l.set.view))); for (const [c] of l.acts) { const [k, v] = c.split(':'); check(l.t + ': Knopf ' + c, keys.has(k) && (k !== 'view' || VIEWS[m].some(x => x[0] === v))); } }
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
