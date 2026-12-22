// Prüft Rechenkern, Lektionstexte und Knöpfe ohne Browser. Aufruf: node seitenwind/src/pruefen.js
const fs = require('fs'), path = require('path'), L = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (b, t) => { n++; if (!b) { bad++; console.log('FEHLER', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${(+a).toFixed(2)} statt ${b} ± ${d}`);
// Wind
near(L.comp(240, 30).cross, 15, 0.01, '30° daneben: halber Wind'); near(L.comp(240, 30).head, 26, 0.05, 'Gegenwind'); near(L.comp(220, 30).cross, 23, 0.05, 'Lektion 1'); ok(L.comp(300, 20).cross < 0, 'Wind von rechts ist negativ'); near(L.comp(90, 15).head, -15, 1e-6, 'Rückenwind');
near(L.clock(30), 0.5, 1e-9, 'Uhr 30°'); near(L.clock(45), 0.75, 1e-9, 'Uhr 45°'); ok(L.clock(75) === 1, 'Uhr über 60°');
near(L.vapp(L.AC.m, 30) - L.vref(L.AC.m), 10, 1e-9, 'ein Drittel von 30 kt'); near(L.apprCor(6), 5, 0, 'mindestens 5 kt'); near(L.apprCor(60), 15, 0, 'höchstens 15 kt'); near(L.vapp(L.AC.m, 30), 145, 0.1, 'Vapp der Frage');
// Abstände
near(L.pitchLimit(0), 9.7, 0.05, 'Heck eingefedert'); ok(L.pitchLimit(1) > L.pitchLimit(0) + 1, 'ausgefedert mehr Platz'); near(L.bankLimit(5, 0), 16, 0.3, 'Querlage bei 5° Pitch'); ok(L.clear(0, 15, 0).who === 'eng', 'waagrecht zuerst das Triebwerk'); ok(L.clear(5, 15, 0).who === 'tip', 'Nase hoch zuerst Klappe oder Flügel');
// Landungen
const go = c => L.land(c), td = R => R.td[0], N = go({ cross: 0 }); ok(td(N).fpm > 60 && td(N).fpm < 250 && td(N).x > 250 && td(N).x < 600 && !N.bad, 'normale Landung'); ok(N.stopX < 1800, 'Ausrollen auf der Piste');
{ const R = go({ cross: 25, tech: 'part' }); near(Math.abs(L.at(R.tr, 10).psi / L.DEG), 12, 1.5, 'Vorhaltewinkel bei 25 kt'); ok(Math.abs(td(R).crab) < 5.4 && Math.abs(td(R).bank) < 5 && !R.bad, 'teilweise ausgerichtet: höchstens 5° und 5°'); }
for (const x of [-38, 33, 38]) { const R = go({ cross: x, tech: 'part' }); ok(Math.abs(td(R).crab) < 5.4 && Math.abs(td(R).bank) < 5.4 && !R.bad, x + ' kt teilweise ausgerichtet'); }
{ const a = go({ cross: 20, tech: 'part' }), b = go({ cross: -20, tech: 'part' }); near(td(a).crab, -td(b).crab, 0.3, 'links und rechts gespiegelt'); near(td(a).z, -td(b).z, 0.5, 'Ablage gespiegelt'); }
ok(Math.abs(td(go({ cross: 25, tech: 'decrab' })).crab) < 3, 'voll ausgerichtet'); { const R = go({ cross: 25, tech: 'slip' }); ok(td(R).bank < -4 && Math.abs(td(R).crab) < 1, 'hängender Flügel im Wind'); near(L.at(R.tr, 20).ph / L.DEG, -8, 1.2, 'etwa 8° Querlage im Anflug'); }
{ const R = go({ cross: 25, tech: 'crab' }); ok(td(R).crab < -8 && td(R).side > 0.3, 'schräg aufgesetzt: Seitenlast'); ok(Math.abs(L.at(R.tr, td(R).t + 3).psi) < 4 * L.DEG, 'trocken: richtet sich aus'); }
ok(td(go({ cross: 25, tech: 'early' })).z > 5, 'zu früh: Abdrift nach rechts'); ok(td(go({ cross: 33, tech: 'noroll' })).bank > 2, 'nur Seitenruder: rollt nach rechts');
const B = { flare: 'late', idle: 'late' }, b0 = go(B), bp = go({ ...B, after: 'push' }), bz = go({ ...B, after: 'pull' }), bg = go({ ...B, after: 'ga' }); ok(go({ flare: 'late' }).sinkMax > 600, 'spät: harte Landung'); ok(b0.td.length === 2 && !b0.bad, 'Hüpfer mit gehaltenem Pitch'); ok(bp.e('nose') && !bp.e('tail'), 'drücken: Bugrad'); ok(bz.e('tail') && !bz.e('nose'), 'ziehen: Heck'); ok(bg.ga && !bg.bad && bg.tr[bg.tr.length - 1].h > 60, 'Durchstarten steigt weg');
{ const H = go({ flare: 'high' }); ok(td(H).x > td(N).x + 200 && td(H).pitch > td(N).pitch && td(H).kt < td(N).kt, 'zu hoch: weiter, langsamer, steiler'); } ok(go({ dv: -13 }).e('tail'), 'zu langsam: Heck'); { const R = go({ cross: 25, tech: 'part', weather: false }); ok(R.e('off') && R.zMax < 0, 'Hände weg: verlässt die Piste zur Windseite'); }
{ const a = go({ cross: 15, surf: 'slip', tech: 'part' }), b = go({ cross: 15, surf: 'slip', tech: 'part', fix: true }); ok(a.e('off') && a.zMax > 0, 'glatt: rutscht zur Leeseite'); ok(!b.bad && b.e('back') && b.stopX < 2800, 'Korrektur hält auf der Piste'); }
for (const cross of [-38, 0, 20]) for (const surf of ['dry', 'wet', 'slip']) for (const gust of [0, 8]) { const R = go({ cross, surf, gust, tech: 'part' }); ok(R.tr.every((o, i) => Object.values(o).every(isFinite) && (!i || o.t > R.tr[i - 1].t)), `Lauf ${cross}/${surf}/${gust} ohne Lücken`); }
// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), LES = new Function(src.slice(0, src.indexOf('let LES =')) + 'return LESSONS;')().filter(l => !l.g); ok(LES.length === 24, 'vierundzwanzig Lektionen');
for (const l of LES) { ok(l.t && l.s && l.b && l.x && l.q && l.acts.length >= 3, l.t + ': vollständig'); ok(l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why, l.t + ': Frage'); ok(l.acts.every(a => /^(view|cross|gust|surf|tech|flare|after|fix|weather|ev|rate|wind|pitch|bank|ext|lvl|new|tab):[\w.-]+$/.test(a[0])), l.t + ': Knöpfe'); ok(!/ß|—|→/.test(JSON.stringify(l)), l.t + ': Zeichen'); }
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
