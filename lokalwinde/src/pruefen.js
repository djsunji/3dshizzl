// Prüft den Rechenkern (js/05-rechnen.js) und die Lektionen ohne Browser: Tagesgang, Land- und Seewind (Beginn, Reichweite, Drehung,
// Kontinuität), Berg- und Talwind, Reibungsschicht, Wirbel hinter den Hallen, alle Flüge, Turbulenzstufen, Fragen, Lektionstexte.
// Aufruf: node lokalwinde/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d, hours = [...Array(240)].map((_, i) => i / 10);
const finite = o => Object.values(o).every(v => typeof v !== 'number' || Number.isFinite(v));

/* Sonne und Temperatur */
check('Sonne geht auf und unter', Math.abs(R.sunAt(R.SUNRISE).y) < 0.06 && Math.abs(R.sunAt(R.SUNSET).y) < 0.06, [R.sunAt(R.SUNRISE).y, R.sunAt(R.SUNSET).y]);
check('Sonne am Morgen im Osten, mittags im Süden', R.sunAt(8).x > 0.5 && R.sunAt(13).z > 0.2 && R.sunAt(18).x < -0.5);
{
  const L = hours.map(R.tLand), S = hours.map(R.tSea), hot = hours[L.indexOf(Math.max(...L))], cold = hours[L.indexOf(Math.min(...L))];
  check('wärmste Zeit 15 bis 16 Uhr', hot >= 15 && hot <= 16, hot); check('kälteste Zeit bei Sonnenaufgang', cold > 5 && cold < 7, cold);
  check('Land 13 °C, Meer unter 1 °C Tagesgang', near(Math.max(...L) - Math.min(...L), 13, 0.3) && Math.max(...S) - Math.min(...S) < 1);
  hours.forEach(h => check('Temperatur ohne Sprung', Math.abs(R.tLand(h) - R.tLand(h + 0.1)) < 0.35, h));
}
hours.forEach(h => check('Basis = Spread × 400', near(R.cloudBase(h), Math.max(0, (R.tLand(h) - 16) * 400), 1e-6), h));

/* Land- und Seewind bei schwachem Westwind */
{
  const on = hours.filter(h => R.seaCell(h, 4, 4).on === 'sea' && R.seaCell(h, 4, 4).U > 1);
  check('Seewind nur am Tag', Math.min(...on) > 9.5 && Math.max(...on) < 20.6, [on[0], on[on.length - 1]]);
  const land = hours.filter(h => R.seaCell(h, 4, 4).on === 'land'); check('Landwind nur nachts', land.every(h => h < 9.1 || h > 21.9)); check('Landwind schwächer als Seewind', Math.max(...hours.map(h => -R.seaCell(h, 4, 4).U)) < 0.5 * Math.max(...hours.map(h => R.seaCell(h, 4, 4).U)));
  let last = -9; for (let h = 10; h < 17; h += 0.1) { const D = R.seaCell(h, 4, 4).D; check('Front läuft landeinwärts', D >= last - 1e-9, h); last = D; }
  const C = R.seaCell(15, 0, 0), a = R.cellAt(C, 3, 60), b = R.cellAt(C, 3, C.Z * 0.6); check('unten landeinwärts, oben zurück', a.u > 8 && b.u < 0 && Math.abs(b.u) < a.u, [a.u, b.u]);
  let q = 0, n = 400; for (let i = 0; i < n; i++) q += R.cellAt(C, 3, C.Z * (i + 0.5) / n).u; check('Hin- und Rückstrom gleich gross', Math.abs(q / n) < 0.02, q / n);
  let mw = 0; for (let d = -14; d < 20; d += 0.1) mw = Math.max(mw, R.cellAt(C, d, C.Z / 3).w); check('stärkster Aufwind an der Front', near(R.cellAt(C, C.D, C.Z / 3).w, mw, 0.15 * mw), mw);
  check('Dicke 1,000 bis 3,000 ft', hours.every(h => { const c = R.seaCell(h, 4, 4); return c.on !== 'sea' || (c.Z / 3 >= 890 && c.Z / 3 <= 3000); }));
  check('starker ablandiger Wind hält die Front', R.seaCell(15, 18, 18).D < 0.5 && R.seaCell(15, 8, 8).D > 0.5 && R.seaCell(15, 8, 8).D < C.D);
}
/* Piste */
{
  const w = h => R.fieldWind(h, 270, 4); check('morgens Piste 27', R.runwayFor(w(10)) === '27'); check('nachmittags Piste 09', R.runwayFor(w(15)) === '09'); check('abends wieder 27', R.runwayFor(w(21)) === '27');
  const a = w(14), b = w(17); check('Seewind dreht rechts', R.w180(b.wd - a.wd) > 15 && R.w180(b.wd - a.wd) < 60, [a.wd, b.wd]); check('Seewind 10 bis 15 kt', w(15).ws > 9 && w(15).ws < 15.5, w(15).ws);
}
for (const h of hours) for (let wd = 0; wd < 360; wd += 30) for (const ws of [0, 4, 8, 14, 20, 30]) { const w = R.fieldWind(h, wd, ws); check('Platzwind', finite(w) && w.ws >= 0 && w.ws < ws + 16 && w.gust >= Math.floor(w.ws), [h, wd, ws, w.ws]); }

/* Reibungsschicht */
{
  const d = R.genWind(33, 14.5, 270, 20), n = R.genWind(33, 3.5, 270, 20), j = R.genWind(1100, 3.5, 270, 20), sea = R.genWind(33, 14, 270, 20, true);
  check('am Tag stärker als nachts', d.ws > n.ws * 1.4, [d.ws, n.ws]); check('am Boden linksgedreht', R.w180(270 - d.wd) > 10 && R.w180(270 - n.wd) > R.w180(270 - d.wd)); check('Strahlstrom über der Inversion', j.ws > 22 && j.ws < 32, j.ws);
  check('über See 70 % oder mehr, weniger gedreht', sea.ws / 20 > 0.7 && R.w180(270 - sea.wd) <= 10); check('oben der allgemeine Wind', near(R.genWind(2600, 14, 270, 20).ws, 20, 0.2));
}
/* Berge */
check('Hang vor Tal', hours.find(h => h > 5 && R.slopeUp(h) > 1) < hours.find(h => h > 5 && R.valleyU(h) > 1)); check('Talwind am Nachmittag talauf', R.valleyU(15) > 9 && R.valleyU(15) < 16); check('Bergwind in der Nacht talab', R.valleyU(3) < -4);
check('Kaltluftsee bei Sonnenaufgang voll, mittags weg', R.coldPool(5.8) > 0.95 && R.coldPool(12) === 0); check('Talenge beschleunigt', R.narrows(0.35, 1.05) > 1.5 && R.narrows(1.05, 1.05) === 1);
/* Thermik */
check('Thermik nur am Tag', R.thermW(5) === 0 && R.thermW(22) === 0 && R.thermW(14) > 500); { const t = R.THERMALS[0], off = 18; check('Kern steigt, Rand sinkt', R.thermAt(t[0], t[1], 2000, 14, off, 18) > 300 && R.thermAt(t[0] + t[2] * 1.7, t[1], 2000, 14, off, 18) < 0); check('über den Wolken ruhig', R.thermAt(t[0], t[1], 6500, 14, off, 18) === 0); }
/* Wirbel */
{ const H = R.wake(0.05, 0.005, 0, 0.0186, 0.32), F = R.wake(0.65, 0.005, 0, 0.0186, 0.32); check('Wirbel nehmen mit dem Abstand ab', H.tu > 0.8 && F.tu < 0.2 && F.tu < H.tu, [H.tu, F.tu]); check('vor der Halle ruhig', R.wake(-0.1, 0.005, 0, 0.0186, 0.32).tu === 0); check('35 × Höhe = 650 m', near(35 * 18.6, 650, 5)); }

/* Flüge */
const fly = (k, o) => R.ride(k, o);
function smooth(n, F) { for (const k of ['X', 'Z', 'FT', 'IAS', 'N', 'YD']) check(n + ' ' + k + ' endlich', F[k].every(Number.isFinite)); let j = 0, f = 0; for (let i = 1; i < F.X.length; i++) { j = Math.max(j, Math.hypot(F.X[i] - F.X[i - 1], F.Z[i] - F.Z[i - 1])); f = Math.max(f, Math.abs(F.FT[i] - F.FT[i - 1])); } check(n + ' ohne Sprung', j < 0.012 && f < 12, [j, f]); check(n + ' nicht unter dem Platz', Math.min(...F.FT) >= R.FIELD_FT - 0.5); }
for (const k of Object.keys(R.RIDES)) for (const h of [3, 7.5, 11, 14, 17, 22]) for (const [wd, ws] of [[270, 4], [270, 18], [10, 24], [180, 24], [90, 28], [250, 30]]) for (const ias of [85, 105, 125]) smooth(k + ' ' + [h, wd, ws, ias], fly(k, { h, wd, ws, ias }));
{
  const c = fly('cross', { ws: 18 }).max, hi = fly('cross', { ws: 18, alt: 6500 }).max, dawn = fly('cross', { ws: 18, h: 7.5 }).max, s = fly('cross', { ws: 18, ias: 85 }).max, f = fly('cross', { ws: 18, ias: 125 }).max;
  check('2,000 ft mässig, 6,500 ft und früh ruhig', c >= 0.5 && c < 1 && hi < 0.15 && dawn < 0.15, [c, hi, dawn]); check('langsamer = weniger Last', s < c && c < f && near(f / s, 125 / 85, 0.12), f / s);
  [[1, 'Light'], [2, 'Moderate'], [3.5, 'Severe']].forEach(([v, n]) => check('Stufe ' + n, R.sevOf(fly('demo', { sev: v }).max)[1] === n, fly('demo', { sev: v }).max));
  const nd = fly('app', { h: 15, wd: 10, ws: 24 }), sd = fly('app', { h: 15, wd: 180, ws: 24 }); check('Hallenwirbel nur bei Nordwind', nd.max > 1.5 * sd.max, [nd.max, sd.max]); check('Anflug landet', nd.PH[nd.PH.length - 1] === 'land' && nd.PH.includes('wake') && !sd.PH.includes('wake'));
  const air = F => F.IAS.filter((v, i) => !F.GRD[i]), T = fly('jet', { h: 5.3, wd: 270, ws: 28 }), H = fly('jet', { h: 5.3, wd: 90, ws: 28 }); check('Rückenwindscherung kostet Fahrt', Math.min(...air(T)) < 70 && Math.min(...air(T)) > 48 && Math.max(...air(H)) > 78, [Math.min(...air(T)), Math.max(...air(H))]);
  const fr = fly('front', { h: 14, alt: 1500 }); check('Front: ruhig, Linie, warm', ['cool', 'line', 'warm'].every(p => fr.PH.includes(p)));
}
check('Stufen', R.sevOf(0.49)[1] === 'Light' && R.sevOf(0.5)[1] === 'Moderate' && R.sevOf(1)[1] === 'Severe');

/* Fragen */
{ const rnd = R.rng(5); for (let i = 0; i < 1500; i++) { const q = R.makeQuestion(rnd, null, ''), s = R.QBANK.find(x => x[1] === q.q); check('Übungsfrage', q.a.length === 4 && q.a[q.c] === s[2][0] && new Set(q.a).size === 4 && q.why.length > 20, q.q); } check('keine doppelten Fragen', new Set(R.QBANK.map(q => q[1])).size === R.QBANK.length); }
/* Lektionen */
{
  const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), LES = new Function(src.slice(0, src.indexOf('];', src.indexOf('const LESSONS')) + 2) + '\nreturn LESSONS;')().filter(l => l.t), vals = new Set([...src.matchAll(/case '(\w+)'/g)].map(m => m[1]));
  check('26 Lektionen', LES.length === 26, LES.length);
  for (const l of LES) {
    check(l.t + ' vollständig', l.s && l.set && l.b && l.acts.length && l.x && l.q); check(l.t + ' Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why);
    for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check(l.t + ' Wert ' + m[1], vals.has(m[1])); for (const [c] of l.acts) check(l.t + ' Knopf ' + c, /^(run|again|(h|hr|wind|alt|ias|sev|view|flow|iso|wall):[\w.,]+)$/.test(c)); check(l.t + ' ohne Gedankenstrich', !/—|→/.test(l.b + l.x));
  }
}
console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
