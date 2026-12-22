// Prüft Rechenkern, Lektionstexte und Knöpfe ohne Browser. Aufruf: node vogelschlag/src/pruefen.js
const fs = require('fs'), path = require('path'), B = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (b, t) => { n++; if (!b) { bad++; console.log('FEHLER', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a.toFixed(2)} statt ${b} ± ${d}`), ev = (r, k) => B.evOf(r, k);
// Energie und Zulassung
near(B.energy(1, 300) / B.energy(1, 150), 4, 1e-6, 'doppelte Geschwindigkeit, vierfache Energie'); near(B.energy(2, 200) / B.energy(1, 200), 2, 1e-6, 'doppelte Masse, doppelte Energie');
ok(B.hitPart('wind', 'goose', 250).k >= 1, 'Gans mit 250 kt erreicht die Energie der Prüfung'); ok(B.hitPart('wind', 'gull', 300).k < 1, 'Möwe unter der Prüfung');
ok(B.hitPart('wind', 'gull', 150).lvl < 2 && B.hitPart('wind', 'gull', 250).lvl === 2 && B.hitPart('wind', 'goose', 300).lvl === 3, 'Schadenstufen der Scheibe');
near(B.largeBird(B.A_IN), 2.75, 1e-9, 'grosser Prüfvogel für 1,35 bis 3,9 m²'); ok(B.BIRDS.goose.m > 2.75, 'Gans schwerer als der Prüfvogel');
// Höhen
near(B.share(500), 0.71, 0.01, '71 % bis 500 ft'); near(B.share(3500), 0.92, 0.01, '92 % bis 3500 ft');
// Triebwerk
for (const b in B.BIRDS) { const c = B.ingest(b, 1, 90, true), y = B.ingest(b, 1, 90, false), l = B.ingest(b, 1, 45, true); ok(c.thrust <= y.thrust, b + ': Kern schlimmer als Nebenstrom'); ok(l.thrust >= c.thrust, b + ': wenig Schub, weniger Schaden'); }
ok(B.ingest('goose', 1, 90, true).out, 'Gans im Kern: Triebwerk fällt aus'); ok(B.ingest('star', 30, 45, true).thrust > B.ingest('star', 30, 90, true).thrust + 0.1, 'Stare: bei 45 % deutlich weniger Verlust');
// Startlauf
const TO = (hit, act) => B.takeoff({ hit, act, top: 1000 }), L = TO('low', 'stop'), M = TO('mid', 'stop'), MG = TO('mid', 'go'), LS = TO('late', 'stop'), LG = TO('late', 'go');
ok(L.over === 0 && L.stopX < 1100, 'Abbruch bei 80 kt: viel Piste übrig'); ok(M.over === 0, 'Abbruch bei 125 kt hält auf der Piste'); ok(!ev(MG, 'lof') && ev(MG, 'over'), 'Weiter bei 125 kt: kommt nicht weg'); ok(LS.over > 30, 'Abbruch nach V1: über das Ende'); ok(ev(LG, 'lof').x < B.RWY.len, 'Weiter nach V1: hebt auf der Piste ab'); ok(ev(LG, 'top'), 'steigt mit einem Triebwerk');
near(L.hit.v, 80, 3, 'Schlag bei 80 kt'); ok(LS.hit.v > B.AC.v1, 'Schlag nach V1');
// Gänse, Ausweichen, Endteil
const G = B.geese(); near(G.hit.h / 0.3048, 2800, 20, 'Gänse in 2800 ft'); ok(G.gr > 11 && G.gr < 18, 'Gleitzahl ' + G.gr); { const e = G.tr[G.tr.length - 1]; ok(Math.hypot(e.x - B.LAKE.x, e.z - B.LAKE.z) < 200 && e.h < 25, 'endet tief über dem See'); }
const U = B.avoid('up'), D = B.avoid('down'), N = B.avoid('none'); ok(!U.hit && U.miss > 2 * N.miss, 'Steigen verdoppelt den Abstand'); ok(D.hit, 'Sinken führt in die Vögel'); ok(!N.hit, 'nichts tun: nur die Vögel weichen aus');
const A = B.approach('land'), A2 = B.approach('ga'); near(A.hit.h / 0.3048, 100, 25, 'Stare in etwa 100 ft'); ok(ev(A, 'td').x < 700 && A.stopX < 2300, 'Landung im normalen Bereich'); ok(ev(A2, 'td') && A2.hit, 'Durchstarten endet auf der Piste');
// Lebensraum und Vertreiben
ok(B.habitat({ grass: 'short', tip: 'open', pond: true }).risk > 70 && B.habitat({ grass: 'long', tip: 'shut', pond: false }).risk < 25, 'Lebensraum wirkt'); ok(B.habitat({ grass: 'long', tip: 'open' }).buzz > B.habitat({ grass: 'short', tip: 'open' }).buzz, 'langes Gras: mehr Bussarde');
{ let h = B.scareStart(); const r = []; for (let i = 0; i < 4; i++) { const q = B.scare(h, 'pyro', 'gull', false); r.push(q.res); h = q.hab; } ok(r[0] === 'away' && r[3] === 'stay', 'Gewöhnung nach Wiederholung'); ok(B.scare(h, 'call', 'gull', false).res === 'away', 'anderes Mittel wirkt'); } ok(B.scare(B.scareStart(), 'laser', 'goose', false).res !== 'away' && B.scare(B.scareStart(), 'laser', 'goose', true).res === 'away', 'Laser nur bei wenig Licht'); ok(B.scare(B.scareStart(), 'call', 'goose', false).res !== 'away', 'Gänse und Rufe');
// Alle Läufe: Zeit wächst, keine Lücken
for (const [k, r] of Object.entries({ L, M, MG, LS, LG, G, U, D, N, A, A2 })) ok(r.tr.every((o, i) => Object.values(o).every(v => typeof v !== 'number' || isFinite(v)) && o.h >= -0.01 && (!i || (o.t > r.tr[i - 1].t && Math.abs(o.h - r.tr[i - 1].h) < 8))), k + ': Lauf ohne Sprünge');
// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), LES = new Function(src.slice(0, src.indexOf('let LES =')) + 'return LESSONS;')().filter(l => !l.g);
ok(LES.length === 20, 'zwanzig Lektionen');
for (const l of LES) { ok(l.t && l.s && l.b && l.x && l.q && l.acts.length >= 3, l.t + ': vollständig'); ok(l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why, l.t + ': Frage'); ok(l.acts.every(a => /^(view|dusk|part|bird|kt|n1|core|grass|tip|pond|mean|target|run|hit|act|ev):\w+$/.test(a[0])), l.t + ': Knöpfe'); ok(!/ß|—|→/.test(JSON.stringify(l)), l.t + ': Zeichen'); }
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
