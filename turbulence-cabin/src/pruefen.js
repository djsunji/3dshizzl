// Prüft Böen, Flugbahnen, Abläufe der Besatzung, Zahlen, Fragen und Lektionen: node turbulence-cabin/src/pruefen.js
const fs = require('fs'), path = require('path'), L = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);

// Böen: Stärke nach der Änderung der Last, gemessene Werte der beiden Flüge
const sev = p => L.SEVN[L.sevOf(L.range({ prof: p }).dev)]; for (const [p, s] of [['calm', 'Smooth'], ['light', 'Light'], ['moderate', 'Moderate'], ['severe', 'Severe'], ['drop', 'Severe'], ['qf', 'Severe'], ['sq', 'Severe']]) eq(sev(p), s, 'Stärke ' + p);
{ const s = L.range({ prof: 'sq' }), q = L.range({ prof: 'qf' }); near(s.lo, -1.5, 0.02, 'SQ321 unten'); near(s.hi, 1.5, 0.02, 'SQ321 oben'); near(q.lo, -0.06, 0.01, 'QF520 unten'); near(q.hi, 1.59, 0.01, 'QF520 oben'); }

// Flugbahnen: nie durch Decke, Gurt oder Boden; Gurt schützt; abheben nur unter 0 g
const G = [...Object.keys(L.PROF).map(prof => ({ prof }))]; for (let lo = -1.5; lo <= 0.9; lo += 0.3) for (const hold of [0.2, 0.6, 1.2, 2]) G.push({ prof: 'custom', lo, hold });
for (const o of G) for (const X of [6, 14, 21, 27, 34, 36]) for (const clear of [0.16, 0.5, 1.1]) {
  const id = JSON.stringify(o) + ' X' + X + ' ' + clear, f = L.fly(o, { X, clear }), b = L.fly(o, { X, clear, slack: 0.012 }), end = L.profile(o).end; let lo = 9; for (let t = 0; t <= end; t += 0.01) lo = Math.min(lo, L.nLoc(o, t, X));
  ok(f.H.every(h => isFinite(h) && h >= 0 && h <= clear + 1e-9), id + ' Raum'); ok(b.H.every(h => h >= 0 && h <= 0.0121), id + ' Gurt'); ok(lo >= 0 ? f.max === 0 : f.max > 0 || lo > -0.02, id + ' Abheben'); ok(b.worst <= 0.6, id + ' Gurt schützt ' + b.worst.toFixed(2)); near(f.at(end).h, 0, 0.001, id + ' am Ende am Boden');
}
// ohne Decke gilt der freie Wurf: gleichmässige Last n über die Zeit
{ const o = { prof: 'custom', lo: -1, hold: 0.5 }, f = L.fly(o, { X: 21, clear: 50 }), a = f.at(L.T0 + 0.6), b = f.at(L.T0 + 0.7); near((b.v - a.v) / 0.1, L.G, 0.35, 'Beschleunigung bei −1 g'); }
const F = (p, X, c, s) => L.fly({ prof: p }, { X, clear: c, slack: s });
ok(F('light', 36, 0.5).max === 0 && F('moderate', 36, 0.5).max === 0, 'leicht und mässig hebt niemand ab'); ok(F('severe', 36, 0.5).ceil > 2 && F('severe', 36, 0.5).floor > 2, 'schwer: Decke und Boden'); ok(F('sq', 25.25, 0.16).ceil > 1, 'SQ321 Fach'); ok(F('drop', 36, 0.5).ceil > 0, 'Fall: Decke');
ok(F('qf', 21, 0.16).max < 0.03 && F('qf', 36.1, 0.5).ceil > 0.3 && F('qf', 36.1, 0.5).floor > 2, 'QF520: hinten hebt es ab, über dem Flügel kaum'); ok(F('severe', 25, 0.16, 0.08).belt > F('severe', 25, 0.16, 0.012).belt, 'loser Gurt trifft härter');
near(L.fall(4.43), 1, 0.01, 'Sturz aus 1 m'); { const y = L.drop({ prof: 'drop' }), e = y(12); ok(e < -0.5 && e > -4, 'Fall in Metern ' + e); near(y(12) - y(11), 0, 0.3, 'danach ruhig'); }

// Besatzung: der richtige Ablauf passt, jeder andere Fehler wird genannt
for (const w in L.RIGHT) { const R = L.crew(w, L.RIGHT[w]); ok(R.sit && !R.cut && L.judge(R).good, w + ' richtig'); ok(R.used <= R.W, w + ' Zeit'); for (const k of L.RIGHT[w]) ok(!L.judge(L.crew(w, L.RIGHT[w].filter(x => x !== k), true)).good, w + ' ohne ' + k); }
eq(L.crew('lit', ['pa', 'serve', 'hot', 'stow']).cut, 'stow', 'Service zuerst'); eq(L.crew('imm', ['jump']).cut, 'jump', 'Weg zum Klappsitz'); eq(L.crew('imm', ['lock', 'hot']).cut, 'hot', 'Trolley zuerst');
{ const K = Object.keys(L.TASK); let x = 11; const rnd = m => (x = (x * 48271) % 2147483647) % m; for (let i = 0; i < 3000; i++) { const w = ['exp', 'lit', 'imm'][i % 3], S = K.slice(), l = []; for (let j = rnd(8); j >= 0; j--) l.push(S.splice(rnd(S.length), 1)[0]); const R = L.crew(w, l, true), J = L.judge(R); ok(R.tb !== null && isFinite(R.end) && R.end > R.tb, 'Ablauf ' + l); let c = -1, g = true; for (let t = 0; t < R.tb; t += 0.25) { const q = R.clk(t); if (q < c - 1e-6 || q > R.W + 1e-6) g = false; c = q; } ok(g, 'Uhr ' + w + l); near(R.clk(R.tb), R.W, 1e-6, 'Uhr bei der Böe'); ok(J.list.length >= 3 && J.list.every(q => /^(ok|mid|bad)$/.test(q[0]) && q[1] && !/undefined/.test(q[1])), 'Urteil'); ok(!J.good || J.you, 'gut nur mit Sitz'); } }

// Zahlen im Text und in der Rechnung
const P = k => Math.round(L.pct(L.STAT[k])); eq(P('fa'), 79, 'Besatzung'); eq(L.STAT.fa[0] + L.STAT.pax, 123, 'Summe'); eq(P('aft'), 88, 'hinten'); eq(P('leg'), 58, 'Beine'); eq(P('conv'), 58, 'Konvektion'); eq(P('cat'), 29, 'klare Luft'); eq(P('mtn'), 7, 'Leewellen'); eq(P('wake'), 3, 'Wirbel'); eq(L.YEARS.length, 16, 'Jahre'); eq(L.durOf(0.3), 'Occasional', 'Dauer'); eq(L.durOf(0.5), 'Intermittent', 'Dauer'); eq(L.durOf(0.8), 'Continuous', 'Dauer');

// Fragen und Lektionen
eq(new Set(L.QBANK.map(q => q.q)).size, L.QBANK.length, 'Fragen verschieden'); L.QBANK.forEach(q => { eq(new Set(q.a).size, 4, q.q); ok(q.why && ['ride', 'num', 'crew', 'fd'].includes(q.type), q.q); });
{ let s = 5; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 300; i++) { const q = L.question(rnd, i % 2 ? 'crew' : null, ''); eq(q.a[q.c], L.QBANK.find(z => z.q === q.q).a[0], 'Mischen'); } }
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), start = fs.readFileSync(path.join(__dirname, 'js/70-start.js'), 'utf8'), Z = new Function(src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')().filter(l => l.t), NAMES = [...start.matchAll(/label\('([^']+)'/g)].map(m => m[1]).concat('Belt open', 'Belt loose', 'Belt tight', 'You', 'Colleague', 'Aft galley', 'Aft cabin', 'Rest');
eq(Z.length, 21, 'Zahl der Lektionen'); const VAL = { tab: ['ride', 'crew', 'num'], prof: Object.keys(L.PROF), view: ['rear', 'seat', 'trolley', 'galley', 'aisle', 'deck', 'out', 'side', 'back'], frame: ['air', 'cabin'], b: ['mix', 'tight', 'loose', 'open'], kid: ['arms', 'loop'], sit: ['0', '1'], sign: ['0', '1'], plan: ['exp', 'lit', 'imm', 'serve', 'walk', 'lock'], new: ['exp', 'lit', 'imm'] };
Z.forEach((l, i) => {
  const id = 'Lektion ' + (i + 1), all = l.b + (l.w || '') + l.x; ok(l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why && new Set(l.q.a).size === 4, id + ' Frage'); ok(l.x && (l.b || l.w) && l.s, id + ' Texte'); ok(l.acts.length >= 3, id + ' Knöpfe'); ok(!/undefined|NaN|—/.test(all), id + ' Zeichen'); ok(!/:\s*<\/p>\s*<table/.test(l.b), id + ' Tabelle nach Doppelpunkt'); l.labels.forEach(q => ok(NAMES.some(m => m.startsWith(q)), id + ' Beschriftung ' + q));
  for (const g of ['p', 'ul', 'li', 'b', 'table', 'tr', 'td']) eq((all.match(new RegExp('<' + g + '[ >]', 'g')) || []).length, (all.match(new RegExp('</' + g + '>', 'g')) || []).length, id + ' ' + g);
  for (const [a, t] of l.acts) { const k = a.split(':')[0], v = a.slice(k.length + 1); ok(t && (a === 'gust' || (k === 't' || k === 'share' ? isFinite(+v) && v !== '' : VAL[k] && VAL[k].includes(v))), id + ' Knopf ' + a); }
});
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
