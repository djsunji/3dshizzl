// Prüft den Rechenkern (js/06-regeln.js) ohne Browser: wer ausweicht, alle Begegnungen und Landungen auf Abstand und Sprünge,
// Lichtsektoren, Abfangen mit Signalen, Fragen.
// Aufruf: node vorflug/src/pruefen.js
const R = require('./js/06-regeln.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const w1 = a => { const b = ((a % 360) + 360) % 360; return b > 180 ? b - 360 : b; }, K = Object.keys(R.TYPES);
// Wer weicht aus: Lehrbuchfälle [eigenes, anderes, Winkel, Regel, wer]
for (const [a, b, c, rule, give] of [
  ['c172', 'c172', 180, 'head', 'both'], ['c172', 'dash8', 170, 'head', 'both'], ['c172', 'c172', 270, 'right', 'own'], ['c172', 'c172', 90, 'right', 'oth'],
  ['c172', 'zep', 90, 'class', 'own'], ['c172', 'ask21', 90, 'class', 'own'], ['c172', 'bal', 90, 'class', 'own'], ['c172', 'tow', 90, 'class', 'own'],
  ['zep', 'ask21', 90, 'class', 'own'], ['zep', 'c172', 270, 'class', 'oth'], ['ask21', 'bal', 270, 'class', 'own'], ['ask21', 'zep', 270, 'class', 'oth'], ['ask21', 'ask21', 270, 'right', 'own'],
  ['c172', 'zep', 20, 'over', 'own'], ['c172', 'dash8', 0, 'over', 'oth'], ['a321', 'c172', 10, 'over', 'own'], ['c172', 'c172', 0, 'none', 'none']]) {
  const d = R.decide(a, b, c); check(`${a}/${b} ${c}°`, d.rule === rule && d.give === give, d.rule + ' ' + d.give);
}
// Aus beiden Cockpits gilt dieselbe Regel
const inv = { own: 'oth', oth: 'own', both: 'both', none: 'none' };
for (const a of K) for (const b of K) for (let c = 5; c < 360; c += 10) {
  const p = R.decide(a, b, c), q = R.decide(b, a, 360 - c);
  check(`Gegenseite ${a}/${b} ${c}°`, p.rule === q.rule && p.give === inv[q.give], [p.rule, p.give, q.rule, q.give].join(' '));
}
// stetig: keine Sprünge in Lage, Höhe, Kurs
function smooth(n, F) {
  let j = 0, h = 0, t = 0;
  for (let i = 1; i < F.X.length; i++) { j = Math.max(j, Math.hypot(F.X[i] - F.X[i - 1], F.Z[i] - F.Z[i - 1])); h = Math.max(h, Math.abs(F.FT[i] - F.FT[i - 1])); t = Math.max(t, Math.abs(w1(F.TRK[i] - F.TRK[i - 1]))); }
  check(n + ' Lage stetig', j < 0.06, j); check(n + ' Höhe stetig', h < 40, h); check(n + ' Kurs stetig', t < 6, t); check(n + ' über dem Boden', Math.min(...F.FT) >= 1399.9, Math.min(...F.FT));
}
// Begegnungen: nach der Regel genug Abstand, ohne Ausweichen ein Zusammenstoss
for (const a of ['c172', 'a321', 'zep', 'ask21']) for (const b of K) for (let c = 0; c < 360; c += 30) {
  const e = R.encounter(a, b, c, 'rule'), n = `Begegnung ${a}/${b} ${c}°`; if (e.rule === 'none') continue;
  smooth(n + ' A', e.A); smooth(n + ' B', e.B); check(n + ' Abstand', e.cpa.d >= 0.3, e.cpa.d); 
  if (e.rule !== 'class') check(n + ' dreht rechts', Object.values(e.turn).every(v => v > 0), JSON.stringify(e.turn));   // andere Klasse von links: hinten durch heisst links drehen
  if (e.give !== 'both') check(n + ' nur einer dreht', Object.keys(e.turn).join() === e.give, JSON.stringify(e.turn));
  const o = R.encounter(a, b, c, 'none').cpa.d; check(n + ' ohne Ausweichen', o < 0.06, o);
}
check('Gegenkurs, nach links gedreht: zu nah', R.encounter('c172', 'dash8', 180, 'left').cpa.d < 0.1, R.encounter('c172', 'dash8', 180, 'left').cpa.d);
check('letzter Moment: es reicht noch', R.encounter('c172', 'c172', 90, 'late').cpa.d > 0.1);
// Landungen
for (const k in R.LAND) {
  const e = R.landing(k, 'rule'), f = R.landing(k, 'none');
  for (const [n, F] of [['A', e.A], ['B', e.B], ['A ohne', f.A], ['B ohne', f.B]]) smooth(`Landung ${k} ${n}`, F);
  check('Landung ' + k + ' Abstand', e.cpa.d > 1, e.cpa.d); check('Landung ' + k + ' Regel gebrochen', f.cpa.d < 0.15, f.cpa.d);
}
{ const f = R.landing('lower', 'rule'); check('lower: die Cessna ist tiefer', f.B.FT[0] < f.A.FT[0]); }
// Lichter: 110° rot, 110° grün, 140° weiss, lückenlos
{
  const n = { red: 0, green: 0, white: 0 };
  for (let b = -179.5; b < 180; b++) { const l = R.lights(b, 0); check('ein Licht ' + b, l.length === 1, l); n[l[0]]++; if (l[0] === 'white') check('weiss = Überholsektor ' + b, 180 - Math.abs(b) < 70); }
  check('Sektoren', n.red === 110 && n.green === 110 && n.white === 140, JSON.stringify(n));
}
check('von vorn rot und grün', R.lights(0).sort().join() === 'green,red');
check('links rot, rechts grün, hinten weiss', R.lights(-60)[0] === 'red' && R.lights(60)[0] === 'green' && R.lights(180)[0] === 'white');
// Abfangen
for (const k in R.INT) {
  const e = R.intercept(k), n = 'Abfangen ' + k; smooth(n + ' A', e.A); smooth(n + ' B', e.B); check(n + ' Abstand', e.cpa.d >= 0.09, e.cpa.d);
  if (e.brk === undefined || e.brk === null) continue;
  const p = R.at(e.B, e.brk), q = R.at(e.B, e.brk + 14);
  if (k === 'ident') check(n + ' flacher Sinkflug', q.ft < p.ft && p.ft - q.ft < 2500, q.ft - p.ft);
  else { check(n + ' steigt weg', q.ft > p.ft + 500, q.ft - p.ft); const d = Math.abs(w1(R.at(e.B, e.brk + 20).trk - p.trk)); check(n + ' dreht 90° oder mehr', d >= 85, d); }
  let cross = false;
  for (let t = e.brk; t < Math.min(e.end, e.brk + 14); t += 0.2) { const b = R.at(e.B, t), o = R.at(e.A, t), c = o.trk * Math.PI / 180; if ((b.x - o.x) * Math.cos(c) + (b.z - o.z) * Math.sin(c) > 0) cross = true; }
  check(n + ' kreuzt den Flugweg nicht', !cross);
}
{
  const e = R.intercept('ident'); let m = 9;
  for (let t = 0; t < 26; t += 0.2) { const a = R.at(e.A, t), b = R.at(e.B, t); m = Math.min(m, Math.hypot(a.x - b.x, a.z - b.z)); }
  check('Phase I nicht näher als 300 m', m >= 0.295, m);
}
{ const e = R.intercept('s3'), i = e.A.T.length - 1; check('s3 landet', Math.abs(e.A.FT[i] - 1400) < 20 && Math.abs(e.A.Z[i]) < 0.03, e.A.FT[i]); }
{ const s = R.sigState(R.intercept('s3'), 20, 'L'); check('s3: Fahrwerk und Landelicht', s.gear === 1 && s.land === true, JSON.stringify(s)); }
check('Rennbahn: mehrere Vorbeiflüge', R.intercept('slow').passes.length >= 2);
// Fragen
const rn = R.rng(5);
for (const ty of ['all', 'row', 'rules', 'lights', 'int']) for (let i = 0; i < 200; i++) {
  const q = R.question(rn, ty); check('Antworten verschieden', q.a.length >= 3 && new Set(q.a).size === q.a.length, q.q); check('richtige Antwort gültig', q.c >= 0 && q.c < q.a.length && q.why.length > 10, q.q);
}
console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
