// Prüft den Rechenkern, die Lektionen und die gebaute Seite. Aufruf: node stress-entscheidung/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
/* Stressantwort */
let mc = 0, tc = 0; for (let t = 0; t <= R.AT; t += 0.1) { const a = R.acute(t); ok(a.a >= 0 && a.a <= 1 && a.c >= 0 && a.c <= 1.0001, 'Hormone in 0…1 bei ' + t); if (a.c > mc) { mc = a.c; tc = t; } }
near(tc, 27, 1, 'Cortisol-Spitze (min)'); ok(R.adr(4) > 0.95 && R.adr(20) < 0.05, 'Adrenalin kommt und geht'); ok(R.cort(60) > 0.3, 'Cortisol hält an');
ok(R.gas(0.35) < 85 && R.gas(4) > 115 && R.gas(12) < 60 && R.gas(12, true) === 100, 'Phasen nach Selye'); [[0.3, 0], [4, 1], [11, 2]].forEach(([w, p]) => ok(R.gasPh(w) === p, 'Phase Woche ' + w));
/* Last */
const o = (s, x) => Object.assign({ on: Object.fromEntries(s.split(',').map(k => [k, 1])) }, x), full = 'storm,slot,sleep,home,noise,check';
ok(R.load(o('storm')).st === 'ok', 'normaler Flug'); ok(R.load(o(full)).st === 'over', 'schlechter Tag'); ok(R.load(o('')).st === 'under', 'ruhiger Flug');
ok(R.load(o(full, { act: 1, cog: 1, sym: 1 })).r < 0.92, 'alle drei Wege holen die Last unter die Grenze'); for (const k of ['act', 'cog', 'sym']) ok(R.load(o(full, { [k]: 1 })).r < R.load(o(full)).r, 'Weg ' + k + ' hilft');
/* Erregung, Schreck */
let b1 = 0, b2 = 0; for (let a = 0; a <= 1; a += 0.01) { if (R.perf(a) > R.perf(b1)) b1 = a; if (R.perf(a, 1) > R.perf(b2, 1)) b2 = a; } ok(b2 < b1, 'schwierige Aufgabe: Bestpunkt tiefer'); ok(R.field(0.95) < R.field(0.7) && R.field(0.7) < R.field(0.45), 'Blickfeld wird enger');
ok(R.maxBank('brief') < R.maxBank('roc') && R.maxBank('roc') < R.maxBank('act'), 'Querlage'); ok(R.recover('brief') < R.recover('roc') && R.recover('roc') < R.recover('act'), 'Kopf zurück');
/* Schnelle Entscheide: immer genau ein Platz in den Grenzen, die Falle in mehr Werten besser */
for (let s = 1; s < 3000; s++) { const p = R.quickPlan(s); ok(p.L.length === 8 && p.warn.length >= 2 && p.warn.length <= 4, 'Plan ' + s); for (const q of p.L) { const g = q.v.map(v => v.every((x, i) => R.okCue(i, x))); ok(g[q.c] && !g[1 - q.c], 'genau einer passt, Plan ' + s); ok(!R.okCue(q.kill, q.v[1 - q.c][q.kill]), 'Grund stimmt'); ok(q.n[0] !== q.n[1], 'zwei Namen'); } }
ok(R.TRI.some(q => R.fits(q) && R.risky(q)) && R.TRI.some(q => !R.fits(q)), 'Regel: es gibt widerlegende und nicht passende Folgen');
/* Pass */
for (let t = 1; t < 260; t++) ok(R.baseAt(t) <= R.baseAt(t - 1), 'Wolken sinken'); ok(R.EYES.filter(b => R.gapOf(b) >= R.GATE).length >= 2 && R.EYES.filter(b => R.gapOf(b) < 1300).length >= 2, 'sechs Bilder: gute und schlechte'); ok(R.baseAt(118) < R.PASSFT + R.GATE + 20 && R.baseAt(60) > R.PASSFT + R.GATE, 'eigene Grenze greift am Taleingang');
/* Halten */
near(R.lastT('bsl'), 27.7, 0.1, 'Basel'); near(R.lastT('fdh'), 38.3, 0.1, 'Friedrichshafen'); near(R.lastT('mxp'), 45.5, 0.1, 'Mailand'); near(R.lastT('zrh'), 63, 0.1, 'Zürich');
for (const k of ['bsl', 'fdh', 'mxp']) { ok(R.option(k, 0) === 'open', k + ' am Anfang offen'); ok(R.option(k, R.lastT(k) - 0.1) === 'open' && R.option(k, R.lastT(k) + 0.1) !== 'open', k + ' schliesst zur genannten Zeit'); ok(R.LANDK(k, R.lastT(k)) >= R.RES - 1, k + ': Reserve bleibt'); }
ok(R.option('zrh', 40) === 'closed' && R.option('zrh', 58) === 'open' && R.option('zrh', 64) === 'fuel', 'Zürich');
for (let d = 0; d <= 75; d++) { const h = R.hundred(d); ok(h.home + h.div + h.low + h.crit === 100, '100 Tage'); if (d <= 45) ok(h.crit === 0, 'bis 45 nie fast leer'); } ok(R.hundred(60).low + R.hundred(60).crit > 15, 'zu lange halten: Tage unter Reserve');
/* Lektionen und Seite */
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function('R', src.slice(src.indexOf('const ch ='), src.indexOf('const lessonItems')) + '\nreturn LESSONS;')(R).filter(l => l.t);
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), start = fs.readFileSync(path.join(__dirname, 'js', '70-start.js'), 'utf8'); ok(L.length === 22, '22 Lektionen');
for (const l of L) { ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.a[l.q.c] && l.q.why, 'Frage: ' + l.t); ok(l.x && l.s && /^<p>/.test(l.b), 'Text: ' + l.t); for (const m of l.b.matchAll(/data-ch="(\w+)"/g)) ok(start.includes(`\n  ${m[1]}(c)`), 'Bild ' + m[1]); ok(html.includes(l.t), 'in der Seite: ' + l.t); ok(!/[—–]/.test((l.b + l.x + l.q.why).replace(/\d–\d/g, '')), 'Gedankenstrich: ' + l.t); }
for (const f of ['gebirgsflug/gotthard-data.js', 'mindesthoehen/alpen-data.js', 'mindesthoehen/alpen-bild.webp']) ok(fs.existsSync(path.join(__dirname, '..', '..', f)), f);
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
