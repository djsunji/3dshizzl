// Prüft den Rechenkern und die Lektionen ohne Browser: node learning-skill/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 20) console.log('FEHLER', t); } };
// Übung: Zeit, Aufmerksamkeit und Fehler fallen, Blöcke werden weniger, Phasen kommen der Reihe nach
let p = null; for (let k = 1; k <= R.NMAX; k++) { const s = R.skill(k); ok(s.att >= 0 && s.att <= 1 && s.err >= 0 && s.time > 0 && s.chunks >= 1 && s.chunks <= 6, 'Bereich ' + k); if (p) ok(s.time <= p.time && s.att <= p.att + 1e-9 && s.err <= p.err + 1e-9 && s.chunks <= p.chunks && s.phase >= p.phase, 'Übung hilft ' + k); p = s; }
ok(R.skill(1).phase === 0 && R.skill(40).phase === 1 && R.skill(1000).phase === 2, 'Phasen der Lektionen 3 bis 5'); ok(R.skill(1).chunks === 6 && R.skill(40).chunks === 3 && R.skill(1000).chunks === 1, 'Blöcke 6, 3, 1');
for (let b = 0.05; b < 0.8; b += 0.05) for (let a = 5; a < 40; a += 5) { const f = R.powerFit([1, 2, 3, 4, 5, 6, 7, 8].map(i => a * Math.pow(i, -b))); ok(Math.abs(f.b - b) < 1e-6, 'Potenzgesetz ' + b); }
// Wettlauf der Programme
ok(R.race(1, 0).win === 'gear', 'volle Aufmerksamkeit, keine frische Gewohnheit: Fahrwerk'); ok(R.race(0.2, 6).win === 'flap', 'wenig Aufmerksamkeit, frische Gewohnheit: Klappen'); ok(R.race(1, 6).win === 'gear', 'volle Aufmerksamkeit schützt');
for (let c = 0; c <= 8; c++) { let f = false; for (let a = 100; a >= 0; a -= 5) { const w = R.race(a / 100, c).win === 'flap'; ok(!f || w, 'weniger Aufmerksamkeit macht es nicht besser'); f = f || w; } }
const E = R.slipPlan({ kind: 'eztz' }), G = R.slipPlan({ kind: 'majs' }), O = R.slipPlan({ kind: 'ok' }), C = R.slipPlan({ kind: 'majs', conf: true });
ok(E.wrong && G.wrong && !O.wrong, 'Fälle: falscher Hebel, richtiger Hebel'); ok(C.wrong && C.caught && !C.flapUp, 'mit Kontrolle bewegt sich der Klappenhebel nicht');
// Landungen
const miss = L => R.missOf(L), A = R.landings('learn'), B = R.landings('blind'); ok(A.length === 60 && B.length === 60, '60 Landungen');
const m = (a, b) => miss(A.slice(a, b)); ok(m(0, 10) > m(20, 32) + 40, 'erster Fortschritt'); ok(Math.abs(m(20, 32) - m(32, 44)) < 20, 'Plateau'); ok(m(50, 60) < m(32, 44) - 30, 'nach dem Plateau'); ok(miss(B.slice(50)) > 2 * m(50, 60), 'ohne Rückmeldung bleibt der Fehler');
const bt = miss(R.mixPlan('block', false)), mt = miss(R.mixPlan('mix', false)), bw = miss(R.mixPlan('block', true)), mw = miss(R.mixPlan('mix', true)); ok(bt < mt && mw < bw, 'gemischt: im Training schlechter, später besser');
[...A, ...B].forEach(l => ok(l.x > 0 && l.x < 2500 && l.fpm > 0, 'auf der Piste'));
// Gedächtnis
const S1 = R.SAVE[0]; ok(S1[2] === 0.582 || Math.abs(S1[2] - 0.58) < 0.01, 'Ebbinghaus 20 min'); R.SAVE.forEach(([, t, a], i) => { ok(Math.abs(R.ebb(t) - a) < 0.06, 'Formel gegen Daten ' + i); if (i) ok(a < R.SAVE[i - 1][2] + 0.001, 'fällt'); });
for (let d = 0; d <= 70; d += 0.5) for (const k in R.PLANS) { const v = R.memory(R.PLANS[k], d); ok(v >= 0 && v <= 1, 'Gedächtnis ' + k + d); }
ok(R.memory(R.PLANS.cram, 1) > R.memory(R.PLANS.spread, 1), 'morgen gewinnt Pauken'); for (let d = 11; d <= 70; d++) ok(R.memory(R.PLANS.spread, d) > R.memory(R.PLANS.cram, d) && R.memory(R.PLANS.cram, d) > R.memory(R.PLANS.once, d), 'verteilt gewinnt Tag ' + d);
// Antrieb: das Beste liegt bei schweren Aufgaben tiefer
for (let h = 0; h < 1; h += 0.05) ok(R.best(h + 0.05) < R.best(h), 'Yerkes-Dodson ' + h); for (let h = 0; h <= 1; h += 0.1) for (let d = 0; d <= 1; d += 0.02) ok(R.perf(d, h) <= R.perf(R.best(h), h) + 1e-6, 'Kamm ' + h);
// Versuch «You are the monitor»
for (let s = 1; s <= 3000; s++) { const P = R.catchPlan(s), b = P.filter(x => x.bad); ok(P.length === 8 && b.length >= 2 && b.length <= 4 && P.every(x => (x.want !== x.to) === x.bad && x.dur > 0.6), 'Plan ' + s); }
// Lektionen: Aufbau, Knöpfe, Fragen
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')(), I = L.filter(l => !l.g);
ok(I.length === 19, '19 Lektionen'); const KEYS = 'mode view reps mental slip conf at lk ln mx day dv'.split(' '), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
for (const l of I) { ok(l.t && l.s && l.b && l.x && l.set.mode, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && l.q.a[l.q.c], 'Frage ' + l.t); const cnt = r => (l.b.match(r) || []).length; ok(/^<p>/.test(l.b) && cnt(/<b>/g) === cnt(/<\/b>/g) && cnt(/<li/g) === cnt(/<\/li>/g), 'HTML ' + l.t); for (const [a, t] of l.acts) ok(KEYS.includes(a.split(':')[0]) && t, a); }
for (const a of page.matchAll(/data-act="([^"]+)"/g)) ok(KEYS.includes(a[1].split(':')[0]), 'Menü ' + a[1]);
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
