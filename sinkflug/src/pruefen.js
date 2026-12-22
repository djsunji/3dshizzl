// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Atmosphäre, Faustregeln, Strecken und Mindesthöhen, Sinkprofile, alle
// Flüge der Lektionen, die Rechner und die Fragen.
// Aufruf: node sinkflug/src/pruefen.js
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', '..', 'mindesthoehen', 'alpen-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d, pr = (o = {}) => R.profile({ fl: 350, cas: 300, m: 70, w: 0, ai: 0, ...o }), tod = o => pr(o).tod;

// Fluggeschwindigkeiten: ISA, 300 kt CAS, Übergang zu M .78, Rechnung hin und zurück
check('TAS 300 kt auf Meereshöhe', near(R.casTas(300, 0), 300, 0.5), R.casTas(300, 0));
check('TAS 300 kt in FL290', near(R.casTas(300, 29000), 455, 6), R.casTas(300, 29000));
check('M .78 in FL350', near(R.mCas(0.78, 35000), 264, 3), R.mCas(0.78, 35000));
for (let h = 0; h <= 41000; h += 1000) for (const c of [140, 200, 250, 300, 340]) check('CAS → TAS → CAS', near(R.tasCas(R.casTas(c, h), h), c, 0.2), [h, c]);

// Strecken: Längen, Abkürzung, Gelände unter dem normalen Profil
check('Abkürzung 15 NM', near(R.RT.std.L - R.RT.dir.L, R.SAVED, 0.05), [R.RT.std.L, R.RT.dir.L]);
for (const id of ['std', 'dir']) { const T = R.RT[id]; for (let s = 1; s < T.L; s += 0.5) { const a = T.at(s - 0.5), b = T.at(s); check(id + ' ohne Sprung', Math.hypot(a.x - b.x, a.z - b.z) < 0.5 * 1.852 * 1.02, s); } }
for (let d = 17; d < 130; d += 0.5) { const T = R.RT.std, m = T.minAt(T.L - d); check('Profil über der Mindesthöhe', !m || pr().h(d) >= m, [d, m]); }

// Sinkprofil: Richtungen und Grössenordnungen
const p0 = tod(); check('TOD FL350', near(p0, 108.2, 1), p0);
check('leicht kürzer, schwer länger', tod({ m: 58 }) < p0 && p0 < tod({ m: 77 })); check('schnell kürzer, langsam länger', tod({ cas: 340 }) < p0 && p0 < tod({ cas: 260 }));
check('Rückenwind früher, Gegenwind später', tod({ w: -50 }) < p0 - 4 && p0 + 4 < tod({ w: 50 })); check('Enteisung früher', tod({ ai: 1 }) > p0 + 4);
for (let fl = 250, l = 0; fl <= 390; fl += 10) {
  const t = tod({ fl }), n = R.plan({ fl, alt: R.ELEV, dv: 110, w: 0 }).sum; check('höher = früher', t > l, fl); l = t; check('Faustregel passt', near(n, t, 11), [fl, n, t]);
  const P = pr({ fl }); let h = Infinity; for (let d = P.tod; d > 0; d -= 0.25) { const v = P.h(d); check('Profil sinkt', v <= h + 0.5, [fl, d]); h = v; }
}

// Flüge: Ergebnis je Handlung.
const f = o => R.fly(o), r = o => R.report(f(o));
for (const fl of [290, 330, 350, 390]) for (const m of [58, 64, 70, 77]) for (const cas of [260, 300, 340]) for (const w of [-50, 0, 50]) { const x = f({ fl, m, cas, w, tw: w }); check('planmässig stabil', !x.go && x.gate && x.gate.ok, [fl, m, cas, w]); }
for (const [n, o, s] of [['98 ohne', { tod: 98 }, 0], ['98 Bremsklappen', { tod: 98, high: 'sb' }, 1], ['98 nur schneller', { tod: 98, high: 'fast' }, 0], ['98 beides', { tod: 98, high: 'both' }, 1], ['95 ohne', { tod: 95 }, 0], ['Rückenwind ungeplant', { tw: 50 }, 0], ['Rückenwind Bremsklappen', { tw: 50, high: 'sb' }, 1], ['Gegenwind ungeplant', { tw: -50 }, 1], ['Abkürzung ohne', { cut: 1 }, 0], ['Abkürzung Bremsklappen', { cut: 1, high: 'sb' }, 1], ['früh 1,000 ft/min', { tod: 140, low: 'vs' }, 1], ['früh Leerlauf', { tod: 140, low: 'lvl' }, 1]]) check(n, r(o).ok === !!s, r(o));
check('früher Leerlauf unter der Mindesthöhe', r({ tod: 140, low: 'lvl' }).low); check('1,000 ft/min darüber', !r({ tod: 140, low: 'vs' }).low); check('normal darüber', !r({}).low);
check('tief und eben kostet mehr', r({ tod: 140, low: 'lvl' }).fuel > r({ tod: 140, low: 'vs' }).fuel + 60);
for (const o of [{}, { tod: 98 }, { tod: 140, low: 'lvl' }, { cut: 1, high: 'both' }]) { const x = f(o); for (let i = 0; i < x.n; i++) check('Werte endlich', ['h', 'cas', 'gs', 'vs', 's'].every(k => Number.isFinite(x.A[k][i])) && x.A.cas[i] < 351 && x.A.h[i] > R.ELEV - 20, i); }

// Rechner der Seite
const pl = R.plan({ fl: 350, alt: 3000, dv: 100, w: 40 }); check('TOD-Rechnung', near(pl.a, 96, 0.01) && near(pl.b, 10, 0.01) && near(pl.w, 9.6, 0.01) && near(pl.sum, 115.6, 0.01), pl);
const cr = R.cross({ from: 27000, to: 10000, dist: 40, gs: 360 }); check('Punkt überfliegen', near(cr.vs, 2550, 1) && near(cr.t, 6.667, 0.01) && near(cr.g, 425, 0.1), cr);

// Fragen: vier verschiedene Antworten, richtige Lösung nachgerechnet
for (const q of R.QBANK) check('Frage', q.length === 4 && q[2].length === 4 && new Set(q[2]).size === 4 && q[3].length > 15, q[1]);
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, num = s => +String(s).replace(/[^\d.]/g, '');
for (let i = 0; i < 6000; i++) {
  const q = R.makeQuestion(rnd, i % 2 ? 'calc' : null), t = q.q.replace(/,/g, ''), a = num(q.a[q.c]); let m; check('Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && !/NaN|undefined/.test(q.q + q.a + q.why), q);
  if ((m = t.match(/cruise at FL(\d+) and must be at (\d+) ft/))) check('TOD-Frage', near(a, (m[1] * 100 - m[2]) / 1000 * 3, 0.6), q);
  else if ((m = t.match(/^Groundspeed (\d+) kt on a 3°/))) check('5 ×', a === m[1] * 5, q);
  else if ((m = t.match(/loses (\d+) ft per NM. Your groundspeed is (\d+)/))) check('Gradient', near(a, m[1] * m[2] / 60, 0.6), q);
  else if ((m = t.match(/elevation is (\d+) ft.*path (\d+) NM/))) check('Gleitpfad', a === m[2] * 300 + +m[1], q);
}
console.log(`${ok} Prüfungen gut, ${bad} Fehler`); process.exit(bad ? 1 : 0);
