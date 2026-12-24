// Prüft den Rechenkern und die Lektionen ohne Browser: node pilot-monitoring/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 20) console.log('FEHLER', t); } };
const near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
// Tempo: hält bis T0, fällt gleichmässig, erholt sich nach dem Ansprechen und schiesst nicht über das Ziel
for (const tn of [null, 18, 25, 38]) { let v = R.speed(0, tn); for (let t = 0; t <= R.TEND; t += 0.05) { const w = R.speed(t, tn); ok(Math.abs(w - v) < 0.1 && w <= R.VT + 1e-9 && w > 100, `Tempo ${tn} ${t}`); if (t <= R.T0) ok(w === R.VT, 'Tempo vor T0'); v = w; } }
// Blickfolgen: lückenlos, bekannte Ziele, Blickzeiten ergeben zusammen die ganze Dauer
const seq = (L, t) => { let e = 0; for (const f of L) { ok(f.k in R.AOI && f.d > 0 && Math.abs(f.t - e) < 1e-6, `${t} ${f.t}`); e = f.t + f.d; } near(e, R.TEND, 1e-6, t + ' Ende'); near(Object.values(R.dwell(L, R.TEND)).reduce((a, b) => a + b, 0), R.TEND, 1e-6, t + ' Blickzeit'); };
for (const k in R.KINDS) for (const w of [0, 1]) seq(R.gaze(k, w, 8), `Blick ${k} ${w}`);
const good = R.run('good'), blank = R.run('blank'), stuck = R.run('stuck'), both = R.run('both'), split = R.run('split');
ok(JSON.stringify(good.F) === JSON.stringify(blank.F), 'gleiche Blicke bei gut und nur schauen');
near(good.tn - good.over, 1.2, 0.3, 'gut: etwa eine Sekunde nach der Grenze'); ok(good.seen === 0 && blank.seen === 7, 'sieben Blicke ohne Bemerken'); near(R.VT - R.speed(blank.tn, null), 19.7, 0.5, 'fast 20 kt'); near(good.tn, 18.3, 0.05, 'Zeitpunkt des Ansprechens (Lektion «Heard is not done»)');
ok(stuck.tn > R.HD[1] && both.tn > R.HD[1], 'Kopf unten bemerkt nichts'); ok(split.by === 0 && split.tn < R.HD[1], 'einer schaut: der Fliegende bemerkt es');
let low = 0; for (let e = 2; e <= 28; e++) { const r = R.run('rate', e); seq(r.F[1], 'Abstand ' + e); ok(r.tn !== null, 'bemerkt ' + e); ok(r.low > low, 'grösserer Abstand, grösserer Verlust ' + e); low = r.low; const s = r.F[1].filter(f => f.k === 'spd').map(f => f.t); s.forEach((t, i) => { if (i) near(t - s[i - 1], e, 0.05, 'Abstand der Blicke'); }); } near(R.run('rate', 5).low, 10, 0.6, '5 s'); near(R.run('rate', 20).low, 20, 0.6, '20 s');
// Flugprofil: stetig, Stufen wie im Leitfaden
let h = 0; for (let u = 0; u <= 100; u += 0.05) { const f = R.prof(u); ok(Math.abs(f.h - h) < 400 && f.h >= 0 && f.h <= 35000, 'Profil ' + u.toFixed(2)); h = f.h; if (/1,000|Turn|Approach|Take-off/.test(f.n)) ok(f.lv === 2, f.n); if (/Cruise|Parked/.test(f.n)) ok(f.lv === 0, f.n); if (/^(Descent|Climb|Level|Taxi)/.test(f.n)) ok(f.lv === 1, f.n); }
for (const [a, b] of R.SEG.map((s, i) => [i ? R.SEG[i - 1] : [0, 0], s])) if (b[3] === 'Last 1,000 ft') near(Math.abs(b[1] - a[1]), 1000, 1e-6, 'letzte 1000 ft');
ok(R.TASKS.length === 8 && R.TASKS.map(R.right).join() === 'now,pm,wait,pm,wait,now,wait,pm', 'acht Aufgaben ' + R.TASKS.map(R.right)); R.TASKS.forEach(t => ok(t.s && t.why, t.s));
// Flug 214: Höhe fällt, Werte an den Stützstellen wie im Bericht
R.SFO.forEach(([t, ft, kt], i) => { const q = R.sfo(t); near(q.h, ft, 1e-6, 'Höhe ' + t); near(q.kt, kt, 1e-6, 'Tempo ' + t); if (i) ok(ft < R.SFO[i - 1][1], 'Sinkflug'); });
near(47.9 - R.SFL, 27.7, 0.01, 'Sekunden unter Ziel'); near(R.sfo(26.9).kt, R.SFT - 5, 0.2, 'fünf Knoten zu langsam'); near(R.sfo(26.9).h, 370, 5, 'Höhe dazu'); ok(R.sfo(47.9).said[1] === '“Speed”' && R.sfo(10).said === null, 'Ausrufe');
// Studien: Summen aus dem Bericht
ok(R.DEV.reduce((a, d) => a + d[1], 0) === 899 && R.MIS.reduce((a, d) => a + d[1], 0) === R.DEV[0][1], 'Summen'); near(100 * 22 / 391, 5.6, 0.05, 'bemerkt'); near(100 * 28 / 194, 14.4, 0.05, 'Checklisten'); near(100 * 111 / 314, 35.4, 0.05, 'übrige');
// Versuch «selbst überwachen»
for (let s = 1; s <= 4000; s++) {
  const P = R.monPlan(s), t = 'Plan ' + s; ok(P.length === 5 && new Set(P.map(e => e.k)).size === 4, t); P.forEach((e, i) => { ok(e.t + R.HOLD <= R.WT + 0.01, t + ' passt in die Runde'); if (i) ok(e.t > P[i - 1].t && e.k !== P[i - 1].k, t + ' Reihenfolge'); });
  const C = P.map(e => ({ k: e.k, t: R.crossed(e) + 1 })), L = P.map(e => ({ k: e.k, t0: R.crossed(e) + 0.5, t1: R.crossed(e) + 1.2 }));
  const a = R.monScore(P, L, C); ok(a.hit === 5 && a.fa === 0 && Math.abs(a.mean - 1) < 1e-9 && a.seen === 0, t + ' alles richtig'); const b = R.monScore(P, L, []); ok(b.hit === 0 && b.seen === 5 && b.never === 0 && b.mean === null, t + ' gesehen, nicht gesagt'); const c = R.monScore(P, [], []); ok(c.never === 5 && c.seen === 0, t + ' nie hingesehen');
  const d = R.monScore(P, [], [{ k: P[0].k, t: 1 }]); ok(d.fa === 1 && d.hit === 0, t + ' Fehlruf'); const q = R.fmsTask(s % 40, s); ok(q.a.includes(q.ask) && new Set(q.a).size === 3, 'Wegpunkt ' + s);
}
R.SAY.forEach((q, i) => { ok(q.a.length === 3 && q.a.filter(a => a[1]).length === 1 && q.a.every(a => a[1] || a[2]) && q.ok && q.st.includes(String(q.kt)), 'Ansprechen ' + i); if (i) ok(q.kt < R.SAY[i - 1].kt && q.h < R.SAY[i - 1].h, 'Stufe ' + i); });
// Lektionen: Aufbau, Knöpfe, Fragen
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')(), I = L.filter(l => !l.g), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
const VAL = { mode: ['gaze', 'mon', 'say', 'aov', 'place', 'sfo', 'data'], view: ['back', 'eyes'], kind: Object.keys(R.KINDS), d: ['dev', 'mis', 'when'], busy: ['0', '1'] }, good1 = a => { const [k, v] = a.split(':'); return VAL[k] ? VAL[k].includes(v) : ['every', 'pos', 'seek'].includes(k) && v !== '' && isFinite(v); };
ok(I.length === 19, '19 Lektionen');
for (const l of I) { ok(l.t && l.s && l.b && l.x && l.set.mode, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && l.q.a[l.q.c], 'Frage ' + l.t); const cnt = r => (l.b.match(r) || []).length; ok(/^<p>/.test(l.b) && cnt(/<b>/g) === cnt(/<\/b>/g) && cnt(/<li/g) === cnt(/<\/li>/g) && cnt(/<ul/g) === cnt(/<\/ul>/g), 'HTML ' + l.t); ok(!/—/.test(JSON.stringify(l)), 'Gedankenstrich ' + l.t); for (const [a, t] of l.acts) ok(good1(a) && t, a); }
for (const a of page.matchAll(/data-act="([^"]+)"/g)) ok(good1(a[1]), 'Menü ' + a[1]);
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
