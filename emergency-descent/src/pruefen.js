// Prüft den Rechenkern (js/05-rechnen.js) und die Fragen (js/06-fragen.js) ohne Browser: Atmosphäre, Grid MORA, Kabinendruck,
// Zeiten ohne Sauerstoff, alle Verbindungen der Szenarien und die Lehrwerte in den Lektionen.
// Aufruf: node emergency-descent/src/pruefen.js
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', '..', 'mindesthoehen', 'alpen-data.js'), 'utf8'))(globalThis);
const rd = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const R = new Function(rd('05-rechnen.js') + '\n' + rd('06-fragen.js') + '\nreturn { fly, GRID, gFt, moraAt, floorAt, rtAt, RLEN, RHDG, KX, KZ, CAB, LEAK, TEV, pAt, altAt, cabStep, tuc, casTas, tasCas, casM, mCas, AC, SPD, QBANK, QT0, makeQuestion, rng, TRAF, NMK };')();
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d;

// Atmosphäre und Geschwindigkeiten
check('Druck auf Meereshöhe', near(R.pAt(0), 1013.25, 0.1)); check('Druck in FL390', near(R.pAt(39000), 197, 1), R.pAt(39000)); check('Druck in 10,000 ft', near(R.pAt(10000), 696.8, 1));
for (let h = 0; h <= 41000; h += 1000) { check('Druck → Höhe', near(R.altAt(R.pAt(h)), h, 1), h); for (const c of [200, 250, 300, 340]) check('CAS → TAS → CAS', near(R.tasCas(R.casTas(c, h), h), c, 0.2), [h, c]); }

// Grid MORA: über jedem Geländepunkt der Strecke mindestens 1,000 ft, über hohem Gelände 2,000 ft frei
for (const c of R.GRID.L) check('MORA-Regel', c.alt % 100 === 0 && c.alt >= c.top + (c.top > 5000 ? 2000 : 1000) && c.alt < c.top + (c.top > 5000 ? 2101 : 1101), c.alt);
for (let s = 0; s <= R.RLEN; s += 0.5) for (const q of [-6, 0, 6]) { const p = R.rtAt(s), x = p.x + q, g = R.gFt(x, p.z), m = R.moraAt(x, p.z); check('MORA über Gelände', m >= g + (g > 5000 ? 2000 : 1000), [s, q, g, m]); check('Mindesthöhe über MORA', R.floorAt(x, p.z, R.RHDG) >= Math.max(10000, m)); }

// Kabine: ohne Loch bleibt sie bei 8,000 ft; je grösser das Loch, desto schneller
{ let pc = R.pAt(8000); for (let i = 0; i < 2400; i++) pc = R.cabStep(pc, 39000, 0, 0.25); check('Kabine dicht', near(R.altAt(pc), 8000, 60), R.altAt(pc)); }
const t14 = k => { let pc = R.pAt(8000), t = 0; while (R.altAt(pc) < 14000 && t < 900) { pc = R.cabStep(pc, 39000, R.LEAK[k].A, 0.25); t += 0.25; } return t; };
check('Reihenfolge der Lecks', t14('door') < 1.1 && t14('door') < t14('window') && t14('window') <= t14('valve') && t14('valve') < t14('seal'), ['door', 'window', 'valve', 'seal'].map(t14));
for (let h = 14000, l = 1e9; h <= 43000; h += 500) { const v = R.tuc(h); check('TUC fällt', v <= l, h); l = v; } check('TUC FL250', R.tuc(25000) >= 180 && R.tuc(25000) <= 300); check('TUC FL350', R.tuc(35000) >= 30 && R.tuc(35000) <= 60); check('TUC FL400', R.tuc(40000) >= 15 && R.tuc(40000) <= 20);

// Alle Szenarien: Zahlen endlich, Grenzen eingehalten, mit «Minimum altitude» nie unter der MORA
let n = 0;
for (const leak of Object.keys(R.LEAK)) for (const at of ['north', 'mid', 'south']) for (const lat of ['on', 'off', 'back']) for (const spd of ['max', 'dam']) for (const sb of [0, 1]) for (const [fl, gear, react] of [[390, 0, 5], [330, 1, 15], [350, 0, 'none']]) {
  const o = { leak, at, lat, spd, sb, fl, gear, react }, F = R.fly(o), A = F.A, r = F.r; n++;
  let e = true, v = 0, m = 0; for (let i = 0; i < F.n; i++) { if (!['x', 'z', 'h', 'cas', 'vs', 'ca', 'o2', 'gs'].every(k => Number.isFinite(A[k][i]))) e = false; v = Math.max(v, A.cas[i]); m = Math.max(m, A.mach[i]); if (A.ca[i] > A.h[i] + 60 && A.h[i] > 8100) e = false; }
  check('Werte endlich, Kabine nicht über dem Flugzeug', e, o); check('unter VMO und MMO', v < R.AC.vmo && m < R.AC.mmo + 0.005, [o, v, m]); check('nie unter der MORA', r.low === 0 && !r.crash, [o, r.low]);
  if (react === 'none') { check('ohne Maske bewusstlos', r.out > 0 || leak === 'seal', o); check('kein Sinkflug', r.i0 < 0, o); } else { check('mit Maske bei Bewusstsein', !r.out, [o, r.out]); check('10,000 ft erreicht', r.t10 > 0, [o, F.n]); check('Kabine wieder unter 14,000 ft', r.b14 > 0 || r.drop < 0, o); }
}
// Lehrwerte der Lektionen
const r = o => R.fly(o || {}).r, s = r();
check('Standard: etwa 5 min und 40 NM', s.time > 270 && s.time < 330 && s.dist > 33 && s.dist < 43, [s.time, s.dist]); check('ohne Bremsklappen fast doppelt', r({ sb: 0 }).time > 1.7 * s.time); check('Schaden: fast doppelt, mit Fahrwerk kürzer', r({ leak: 'window', spd: 'dam' }).time > 1.7 * s.time && r({ leak: 'window', spd: 'dam', gear: 1 }).time < 1.5 * s.time);
check('vor den Alpen umkehren', r({ at: 'north', lat: 'back' }).b14 < 400 && r({ at: 'north' }).b14 > 900); check('über den Alpen umkehren', r({ at: 'mid', lat: 'back' }).b14 < r({ at: 'mid' }).b14 - 300); check('hinter dem Kamm weiter', r({ at: 'south' }).b14 < r({ at: 'south', lat: 'back' }).b14 - 300);
check('10,000 ft über den Alpen: Gelände', r({ at: 'mid', alt: '100' }).crash); check('12 min reichen im Norden nicht', r({ at: 'north', oxy: 12 }).noO2 > 120); check('Automatik rettet', r({ react: 'none', auto: 1 }).t10 > 0 && r({ react: 'none', auto: 1 }).out > 0); check('langsames Leck: Warnung erst nach Minuten', r({ leak: 'seal' }).warn - R.TEV > 120);
{ const a = r().tr, b = r({ lat: 'off' }).tr; check('abdrehen schafft Abstand', [1, 2, 3].every(i => b[i].d > a[i].d + 1), [a, b]); }

// Fragen
for (const q of R.QBANK) check('Frage', q.length === 4 && q[2].length === 4 && new Set(q[2]).size === 4 && q[3].length > 15 && R.QT0.includes(q[0]), q[1]);
const rnd = R.rng(5), num = x => +String(x).replace(/[^\d.]/g, '');
for (let i = 0; i < 6000; i++) {
  const q = R.makeQuestion(rnd, i % 2 ? 'calc' : null), t = q.q.replace(/,/g, ''), a = num(q.a[q.c]); let m; check('Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && !/NaN|undefined/.test(q.q + q.a + q.why), q);
  if ((m = t.match(/from FL(\d+) to 10000 ft at (\d+) ft/))) check('Zeit', near(a, (m[1] * 100 - 10000) / m[2] * 60, 3), q);
  else if ((m = t.match(/takes (\d) minutes at a mean groundspeed of (\d+)/))) check('Weg', a === m[1] * m[2] / 60, q);
  else if ((m = t.match(/last (\d+) minutes. (\d) minutes.*Groundspeed (\d+)/))) check('Sauerstoff', a === (m[1] - m[2]) * m[3] / 60, q);
  else if ((m = t.match(/is (\d+) ft\..*learance (?:is )?(\d+) ft/))) check('MORA-Frage', a === Math.ceil((+m[1] + +m[2]) / 100) * 100, q);
  else if ((m = t.match(/^(\d+) passengers/))) check('30 %', a === m[1] * 0.3, q);
}
console.log(`${n} Flüge, ${ok} Prüfungen gut, ${bad} Fehler`); process.exit(bad ? 1 : 0);
