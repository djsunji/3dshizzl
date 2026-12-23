// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Situationen an den Toren, Landungen, Durchstarten mit allen Techniken, stetige
// Wege, Steigwinkel, zufällige Anflüge des Trainers, Übungsfragen, Marken und Texte der Lektionen.
// Aufruf: node stabilised-approach/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const keys = (F, h) => (R.gate(F, h) || []).map(c => c.k).join(','), land = {};
function smooth(n, F) { for (let i = 1; i < F.S.length; i++) { const p = F.S[i - 1], q = F.S[i]; check(n + ' Zahlen', Object.values(q).every(v => typeof v !== 'number' || Number.isFinite(v)), i); check(n + ' Lage', Math.hypot(p.x - q.x, p.z - q.z) < 0.03, i); check(n + ' Höhe', Math.abs(p.ft - q.ft) < 22 && q.ft >= R.THR_FT - 0.01, i + ' ' + (q.ft - p.ft)); check(n + ' Fahrt', Math.abs(p.kt - q.kt) < 2.5 && q.kt >= 0, i); check(n + ' Längsneigung', Math.abs(p.pitch - q.pitch) < 2.2, i + ' ' + (q.pitch - p.pitch)); } }
// Situationen
for (const id in R.SCN) { const F = R.fly(R.SCN[id].o, null); smooth(id, F); land[id] = R.landing(F); }
const F0 = id => R.fly(R.SCN[id].o, null), G = id => [keys(F0(id), 1000), keys(F0(id), 500), R.due(F0(id))];
for (const id of ['good', 'tail']) { const [a, b, d] = G(id); check(id + ' stabil', a === '' && b === '' && !d, [a, b]); }
{ const [a, b, d] = G('late'); check('späte Klappen: bei 1,000 nicht, bei 500 stabil', a.includes('cfg') && b === '' && !d, [a, b]); check('späte Klappen in IMC: durchstarten', !!R.due(R.fly(Object.assign({}, R.SCN.late.o, { imc: true }), null))); }
{ const [a, b] = G('rush'); check('hoch und schnell', a.includes('spd') && b.includes('spd') && b.includes('vs') && b.includes('cfg'), [a, b]); check('Überrollen', land.rush.left < 0 && land.rush.td > 900, land.rush); }
{ const [a, b] = G('slow'); check('zu langsam', b.includes('spd') && b.includes('thr'), b); check('vor der Schwelle', land.slow.td < 0, land.slow.td); }
{ const [a, b] = G('sink'); check('erst stabil, dann nicht', a === '' && b.includes('vs'), [a, b]); } { const [a, b] = G('offs'); check('neben der Achse', a === 'loc' && b === 'loc', [a, b]); }
for (const id of ['block', 'fog', 'rush', 'slow', 'sink', 'offs']) check(id + ' muss durchstarten', !!R.due(F0(id)));
check('gute Landung', land.good.td > 300 && land.good.td < 700 && land.good.left > 900 && land.good.fpm < 300, land.good); check('Rückenwind verlängert', land.tail.left < land.good.left - 200);
{ const r = R.at(F0('tail'), F0('tail').P.h500); check('Sinkrate = Fahrt über Grund × 5', Math.abs(-r.vs - r.gs * 5) < 60, [r.vs, r.gs]); }
// Durchstarten
const ga = (o, g) => { const F = R.fly(o, g); smooth('GA ' + JSON.stringify(g), F); return Object.assign(R.goRes(F), { F }); }, N = ga({}, { agl: 200 });
check('Höhenverlust', N.loss > 15 && N.loss < 60, N.loss); check('spät kostet Höhe', ga({}, { agl: 200, late: 4 }).loss > N.loss + 30); check('Hebel zu kurz', ga({}, { agl: 200, stop: true }).loss > N.loss + 60); check('aus Leerlauf', ga(R.SCN.slow.o, { agl: 500 }).loss > N.loss * 1.5);
for (const h of [1000, 500, 300, 100, 50, 20, 10]) { const r = ga({}, { agl: h }); check('steigt wieder ' + h, r.t400 && r.t400 < 26, r.t400); check('Reihenfolge ' + h, r.F.P.toga < r.F.P.rot && r.F.P.rot < r.F.P.flap && r.F.P.pos < r.F.P.gear); }
check('10 ft: fast am Boden', ga({}, { agl: 10 }).min < 4); check('25°: Fahrt fällt', ga({}, { agl: 200, pitch: 25 }).vmin < 132); check('7°: später oben', ga({}, { agl: 200, pitch: 7 }).t400 > N.t400 + 3); { const z = ga({}, { agl: 200, flaps: 'zero' }); check('Klappen 0: weniger Steigen, Anstellwinkel am Anschlag', z.prot && z.grad < N.grad - 4, z.grad); }
{ const e = ga({ eng: 1 }, { agl: 200 }); check('ein Triebwerk', e.grad > 2.1 && e.grad < 7, e.grad); check('Tabelle Steigwinkel', R.gradient(5, 1, 1, 145) < R.gradient(4, 1, 1, 145) && R.gradient(4, 1, 1, 145) < R.gradient(4, 0, 1, 145) && R.gradient(4, 0, 1, 145) > 2.1 && R.gradient(5, 1, 2, 145) > 3.2); }
{ const F = R.fly({}, { agl: 200, long: 190 }), e = F.S[F.S.length - 1]; check('Fehlanflug auf 4,000 ft nach Norden', Math.abs(e.ft - R.MAA) < 80 && e.trk < 5 || e.trk > 355, [e.ft, e.trk]); }
{ const F = R.fly({}, { agl: 400, push: 9, pitch: 9 }), r = R.goRes(F), l = Math.min(...F.S.filter(q => q.t > F.P.push + 4).map(q => q.ft)) - R.THR_FT; check('Drücken: sinkt, aber nicht in den Boden', l > 100 && l < 420, l); }
// Trainer
{ const rn = R.rng(4711), n = {}; let last = ''; for (let i = 0; i < 160; i++) { const c = R.randomCase(rn, last), F = R.fly(c.o, null), d = R.due(F); last = c.id; n[c.id] = (n[c.id] || 0) + 1; const want = ['rush', 'slow', 'sink', 'offs', 'block', 'fog'].includes(c.id) ? true : c.id === 'late' ? c.o.imc : false; check('Trainer ' + c.id, !!d === want, JSON.stringify([c.o, d && d.why])); check('Trainer Start über 1,250 ft', F.S[0].ft - R.THR_FT > 1250); if (!d) check('Trainer Landung ' + c.id, R.landing(F).left > 500, R.landing(F)); } check('alle Fälle kommen vor', Object.keys(n).length === 9, Object.keys(n)); }
// Fragen
{ const rn = R.rng(99); for (const t of ['crit', 'dec', 'ga', 'ma', 'num']) for (let i = 0; i < 80; i++) { const q = R.makeQuestion(rn, t); check('Frage ' + t, q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why, q.q + JSON.stringify(q.a)); } }
// Lektionen: Marken und Schlüssel der Knöpfe sind bekannt, jede hat Text, Knöpfe, Tipp und Frage
{ const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('const lessonItems')) + '; return LESSONS;')().filter(l => !l.g), V = ['over', 'chase', 'side', 'pilot', 'lev', 'gate', 'top'], known = 'scn eng ga pit flp gr late stop push turn cmp imc ois tube gt da felt rate view from'.split(' ');
  check('22 Lektionen', L.length === 22, L.length); for (const l of L) { check(l.t, l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c === 0 && l.b.startsWith('<p>')); const s = l.set, F = R.fly(R.SCN[s.scn].o, s.ga ? { agl: s.ga, long: 95 } : null); check(l.t + ' Start', F.P[s.from[0]] !== undefined, s.from); check(l.t + ' Ansicht', V.includes(s.view)); for (const [c] of l.acts) for (const p of c.split('|')) { const [k, v] = p.split(':'); check(l.t + ' ' + c, known.includes(k) && v !== '' && (k !== 'view' || V.includes(v)) && (k !== 'scn' || R.SCN[v])); } for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check(l.t + ' Wert ' + m[1], src.includes(`case '${m[1]}'`)); } }
console.log(`${ok} Prüfungen gut, ${bad} Fehler`); process.exit(bad ? 1 : 0);
