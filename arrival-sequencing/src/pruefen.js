// Prüft den Rechenkern (js/05-rechnen.js), die Fragen (js/06-fragen.js) und die Lektionen ohne Browser: Abstände auf dem Endanflug, Landezeiten,
// Stapel mit 1000 ft, stetige Wege, Point Merge, Durchstarten, Vorrang, das Spiel und die festen Zahlen in den Texten.
// Aufruf: node arrival-sequencing/src/pruefen.js
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', '..', 'mindesthoehen', 'alpen-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js'), Q = require('./js/06-fragen.js');
let ok = 0, bad = 0; function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d;

// Staffelung und Landerate
const W = { JH: 6, JM: 7, JL: 8, HH: 4, HM: 5, HL: 6, ML: 5 }; for (const k in W) check('Wirbelschleppe ' + k, R.WAKE[k[0]][k[1]] === W[k]);
const cap = o => Math.round(R.capacity(o)); check('mehr Abstand, weniger Landungen', cap({ sep: 2.5 }) > cap({ sep: 3 }) && cap({ sep: 3 }) > cap({ sep: 4 }) && cap({ sep: 4 }) > cap({ sep: 6 }));
check('46 je Stunde (Lektion 2, 20)', near(cap({ sep: 3 }), 46, 1), cap({ sep: 3 })); check('Fog: gut die Hälfte', cap({ sep: 6 }) < 26, cap({ sep: 6 })); check('Gegenwind senkt, Zeitstaffelung hilft', cap({ mix: 'mix', wind: 40 }) < cap({ mix: 'mix', wind: 40, tbs: true }) && cap({ mix: 'mix', wind: 40, tbs: true }) < cap({ mix: 'mix' }));

// Pläne: alle Lagen, die Lektionen und Menü einstellen
const SETS = [{ dem: 40 }, { dem: 50, prof: 'rush' }, { dem: 60 }, { dem: 48, sep: 2.5 }, { dem: 36, mix: 'all' }, { dem: 34, mix: 'mix', wind: 40 }, { dem: 34, mix: 'mix', wind: 40, tbs: true }, { dem: 42, ev: 'emg' }, { dem: 42, mix: 'hv' }, { dem: 42, mix: 'hv', order: 'opt' }, { dem: 50, spd: false }, { dem: 50, meth: 'pm' }, { dem: 44, sep: 4 }, { dem: 40, ev: 'ga' }, { dem: 40, ev: 'close' }, { dem: 34, sep: 6 }, { dem: 60, sep: 6, mix: 'all', wind: 50, meth: 'pm', ev: 'close' }, { dem: 20 }];
for (const o of SETS) {
  const P = R.plan(o), T = JSON.stringify(o); P.Q.forEach((a, i) => { check('landet nie früher als allein ' + T, a.sta >= a.eta - 0.5); if (i) check('Zeitabstand ' + T, a.sta - P.Q[i - 1].sta >= R.gapS(P.Q[i - 1].ty, a.ty, P.o) - 0.5); if (a.sp) check('Verlust verteilt ' + T, near(a.sp.d1 + a.sp.hold + a.sp.str, a.D, 1), [a.sp, a.D]); });
  for (const a of P.AC) { const r = a.tr, n = r.T.length; check('Weg endet zur Landezeit ' + T, near(r.T[n - 1], a.t1, 1.5), r.T[n - 1] - a.t1); for (let i = 1; i < n; i++) { check('Zeit läuft vorwärts ' + T, r.T[i] >= r.T[i - 1] - 1e-6); check('kein Sprung ' + T, Math.hypot(r.X[i] - r.X[i - 1], r.Z[i] - r.Z[i - 1]) < 3.2, [a.cs, i]); } }
  let mn = 9; for (let t = 0; t < P.END; t += 15) {
    const F = R.fleetAt(P, t); for (const g of R.gaps(P, F)) if (g.a.g < 9 && !g.tb) mn = Math.min(mn, g.nm - g.req);
    for (const s of R.SK) { const L = F.filter(p => p.ph === 1 && p.st === s).map(p => p.ft).sort((a, b) => a - b); for (let i = 1; i < L.length; i++) check('Stapel ' + T, L[i] - L[i - 1] > 600, [t, s, L]); }
    for (const p of F) check('über dem Boden ' + T, p.ph === 4 && p.g < 3 || p.ph === 5 || p.a.ga && t < p.a.tG + 40 || p.ft > R.hM(p.x, p.z) / 0.3048 + 500, [t, p.cs, p.ft]);
  }
  check('Abstand auf dem Endanflug ' + T, mn > -0.1, mn);
}
{ const a = R.plan({ dem: 42, mix: 'hv' }).st, b = R.plan({ dem: 42, mix: 'hv', order: 'opt' }).st; check('bessere Reihenfolge spart', b.avg < a.avg - 0.3 * 60, [a.avg, b.avg]); }
{ const P = R.plan({ dem: 42, ev: 'emg' }), e = P.Q.find(q => q.prio); check('Notfall landet wie allein', e.D < 40, e.D); }
{ const P = R.plan({ dem: 40, ev: 'close' }); check('niemand landet bei gesperrter Piste', P.Q.every(a => a.sta <= R.CLOSE[0] || a.sta >= R.CLOSE[1])); }
{ const g = R.STREAM; for (const s of R.SK) { const L = [0, 0.3, 0.6, 1].map(e => { const w = R.pathOf(s, 'pm', e); return w.gT; }); check('Point Merge: überall gleich weit', Math.max(...L) - Math.min(...L) < 1.2, L); } }

// Spiel: ein einfacher Lotse, der der Reihe nach eindreht, sobald es passt, schafft es ohne Verstoss
for (const meth of ['vec', 'pm']) for (const mix of ['m', 'mix']) for (let seed = 1; seed <= 200; seed++) { const g = R.newGame(meth, mix, seed); let n = 0; while (!g.done && n++ < 9000) { R.gStep(g, 1); { const a = g.L.filter(b => !b.turned && !b.over).sort((p, q) => p.tLand - q.tLand)[0], q = a && R.ifTurn(g, a, g.t); if (!q) continue; const f = R.fit(g, a, q.land, g.t); if (f.dt >= 0 && f.fdt >= 0) R.gTurn(g, a); } } const s = R.gScore(g); check('Spiel endet', g.done && s.n === R.GN, [meth, mix, seed, s]); check('Spiel lösbar', s.loss === 0, [meth, mix, seed, s.loss]); }

// Fragen
const seen = new Set(); for (const q of Q.QBANK) { check('Frage doppelt', !seen.has(q[1]), q[1]); seen.add(q[1]); check('vier verschiedene Antworten', new Set(q[2]).size === 4, q[1]); check('Begründung', q[3].length > 15, q[1]); }
let x = 7; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 6000; i++) { const q = Q.makeQuestion(rnd, ['sep', 'spd', 'ord', 'hold', 'calc', null][i % 6], ''); check('Übungsfrage', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.why, q); }
// Lektionstexte
{ const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'); const i = src.indexOf('const lessonItems'), L = new Function('WAKE', src.slice(0, i) + '\nreturn LESSONS;')(R.WAKE).filter(l => !l.g); check('22 Lektionen', L.length === 22, L.length); for (const l of L) { check('Aufbau ' + l.t, l.s && l.b.startsWith('<p>') && l.b.includes('<ul>') && l.x && l.acts.length && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c < 4 && l.q.why); check('Titel ohne Gedankenstrich', !/—/.test(JSON.stringify(l)), l.t); } }
console.log(ok, 'Prüfungen in Ordnung,', bad, 'Fehler'); process.exit(bad ? 1 : 0);
