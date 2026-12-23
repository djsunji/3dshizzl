// Prüft den Rechenkern (js/05-rechnen.js) und die Lektionen ohne Browser: Nachtinversion, Low-Level-Jet, die vier anderen Inversionen,
// Scherung, Rauchformen, Starts und Anflüge, Leistung mit einem Triebwerk, Fragen, Lektionstexte.
// Aufruf: node inversionen/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : JSON.stringify(i)); } }
const near = (a, b, d) => Math.abs(a - b) <= d, hours = [...Array(97)].map((_, i) => 12 + i / 4), N = (h, ws, cloud, wd) => ({ kind: 'night', h, ws: ws === undefined ? 20 : ws, wd: wd === undefined ? 270 : wd, cloud: cloud || 0 });

/* Sonne */
check('Sonne auf und unter', Math.abs(R.sunAt(R.SUNSET).y) < 0.03 && Math.abs(R.sunAt(R.SUNRISE).y) < 0.03, [R.SUNSET, R.SUNRISE]);
check('Trägheitsperiode bei 47° um 16.4 h', near(R.PERIOD, 16.4, 0.2), R.PERIOD);

/* Nacht: alle Winde, klar und bedeckt */
for (let ws = 5; ws <= 40; ws += 5) for (const c of [0, 1]) for (const h of hours) {
  const o = N(h, ws, c); let last = null;
  for (let ft = 10; ft <= 3000; ft += 60) { const a = R.airAt(o, ft); check('Luft endlich', [a.t, a.ws, a.wd].every(Number.isFinite) && a.ws >= 0 && a.ws < ws * 1.9 + 3 && a.t > -15 && a.t < 35, [ws, c, h, ft, a]); if (last) check('ohne Sprung', Math.abs(a.t - last.t) < 7 && Math.abs(a.ws - last.ws) < 16, [ws, c, h, ft]); last = a; }
  const i = R.invInfo(o), j = R.jetInfo(o); if (i.on) check('Inversion oben wärmer', i.t1 > i.t0 && i.top > i.base && near(i.dT, i.t1 - i.t0, 1e-6), i); if (j.on) check('Jet nur mit Inversion und unter 2,000 ft', i.on && j.ft < 2000 && j.ws > R.airAt(o, 33).ws, j);
}
{
  const I = (h, ws, c) => R.invInfo(N(h, ws, c)), J = (h, ws) => R.jetInfo(N(h, ws));
  check('am Nachmittag keine Inversion', !I(15, 10).on && !I(15, 30).on); check('am Morgen starke Bodeninversion', I(30, 10).on && I(30, 10).dT > 6 && I(30, 10).base === 0, I(30, 10)); check('wächst durch die Nacht', I(30, 10).top > I(20, 10).top && I(30, 10).dT > I(20, 10).dT);
  check('Wolken schwächen', !I(30, 10, 1).on || I(30, 10, 1).dT < 0.5 * I(30, 10).dT, I(30, 10, 1)); check('starker Wind schwächt', !I(30, 40).on || I(30, 40).dT < I(30, 10).dT, I(30, 40)); check('mittags aufgelöst', !I(36, 10).on || I(36, 10).base > 500, I(36, 10));
  const j = J(25, 25); check('Jet nachts, am Tag nicht', j.on && !J(15, 25).on, j); check('Jet stärker als der geostrophische Wind', j.ws > 25, j.ws); check('Jet unter 2,000 ft über schwachem Bodenwind', j.ft > 300 && j.ft < 2000 && R.airAt(N(25, 25), 33).ws < 12);
  let best = 0, bh = 0; for (let h = 17; h < 34; h += 0.25) { const q = J(h, 30); if (q.on && q.ws > best) { best = q.ws; bh = h; } } check('stärkster Jet zwischen Mitternacht und Sonnenaufgang', bh >= 23.5 && bh <= R.SUNRISE + 0.5, bh);
  const a = R.airAt(N(20, 25), 1000).wd, b = R.airAt(N(26, 25), 1000).wd; check('Wind dreht nachts rechts', R.w180(b - a) > 5, [a, b]); check('am Boden rückdrehend', R.w180(270 - R.airAt(N(25, 25), 33).wd) > 5);
  for (const wd of [0, 90, 180, 270]) { const p = R.jetInfo(N(25, 25, 0, wd)); check('Jet dreht mit dem Wind', near(p.ws, j.ws, 1e-6)); }
}

/* andere Inversionen */
for (const k of Object.keys(R.KINDS)) if (k !== 'night') {
  const o = Object.assign(N(R.KINDS[k].h), { kind: k }), i = R.invInfo(o, 0); check(k + ' hat eine Inversion', i.on && i.dT > 1, i);
  check(k + (k === 'valley' ? ' am Boden' : ' abgehoben'), k === 'valley' ? i.base === 0 : i.base > 500, i.base);
}
check('Front steigt mit dem Abstand', R.frontFt(0) < R.frontFt(3) && R.frontFt(-5) === 0); { const o = Object.assign(N(14), { kind: 'front' }); check('gefrierender Regen: unten unter 0 °C, oben darüber', R.airAt(o, 100, 0).t < 0 && R.airAt(o, R.invInfo(o, 0).top + 50, 0).t > 0); }

/* Scherung */
[[2, 'Light'], [6, 'Moderate'], [10, 'Strong'], [14, 'Severe']].forEach(([k, n]) => check('Stufe ' + n, R.shearOf(k)[1] === n, R.shearOf(k)));
check('Scherung nachts grösser als am Tag', R.maxShear(N(26, 30)).k > 1.5 * R.maxShear(N(15, 30)).k); check('Scherung unter dem Jet', R.maxShear(N(26, 30)).ft < R.jetInfo(N(26, 30)).ft);

/* Rauch */
{ const p = (h, ws, c) => R.plume(N(h, ws, c)).type.toLowerCase(); check('Rauch: nachts Fahne, mittags auf und ab', /fanning/.test(p(29, 10)) && /looping/.test(p(15, 10)), [p(29, 10), p(15, 10)]); check('Rauch bedeckt und windig: Kegel', /coning/.test(p(15, 30, 1)), p(15, 30, 1)); }

/* Flüge */
const F = (k, rwy, ws, h) => R.fly(k, Object.assign(N(h, ws), { rwy }));
for (const k of ['dep', 'app']) for (const rwy of ['27', '09']) for (const ws of [5, 15, 25, 40]) for (const h of [15, 20, 25, 28, 31]) {
  const f = F(k, rwy, ws, h), arrs = Object.entries(f).filter(([, v]) => (Array.isArray(v) || ArrayBuffer.isView(v)) && typeof v[0] === 'number'); check('Flug hat Werte', arrs.length >= 4 && arrs[0][1].length > 300, [k, rwy, ws, h]);
  for (const [n, v] of arrs) check('Flug endlich ' + n, [...v].every(Number.isFinite), [k, rwy, ws, h]);
}

/* ein Triebwerk aus */
check('warme Luft kostet Schub', R.perfThr(R.PERF.t0 + 10) < R.perfThr(R.PERF.t0) && near(1 - R.perfThr(R.PERF.t0 + 10) / R.perfThr(R.PERF.t0), 0.10, 0.025), R.perfThr(R.PERF.t0 + 10) / R.perfThr(R.PERF.t0));
{ const e = d => R.climbPath(d).pop()[1]; check('Inversion macht den Steigweg flacher', e(0) > e(5) && e(5) > e(10), [e(0), e(5), e(10)]); }

/* Fragen */
{ const rnd = R.rng(5); for (let i = 0; i < 1500; i++) { const q = R.makeQuestion(rnd, null, ''), s = R.QBANK.find(x => x[1] === q.q); check('Übungsfrage', s && q.a.length === 4 && q.a[q.c] === s[2][0] && new Set(q.a).size === 4 && q.why.length > 15, q.q); } check('alle Fragen verschieden', new Set(R.QBANK.map(q => q[1])).size === R.QBANK.length); for (const t of ['inv', 'types', 'jet', 'fly']) check('Thema ' + t, R.QBANK.filter(q => q[0] === t).length >= 5); }

/* Lektionen */
{
  const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), LES = new Function(src.slice(0, src.indexOf('];', src.indexOf('const LESSONS')) + 2) + '\nreturn LESSONS;')().filter(l => l.t), vals = new Set([...src.matchAll(/case '(\w+)'/g)].map(m => m[1]));
  check('24 Lektionen', LES.length === 24, LES.length);
  for (const l of LES) {
    check(l.t + ' vollständig', l.s && l.set && l.b && l.acts.length && l.x && l.q); check(l.t + ' Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why);
    for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check(l.t + ' Wert ' + m[1], vals.has(m[1]));
    for (const [c] of l.acts) for (const p of c.split('|')) check(l.t + ' Knopf ' + c, /^(run|again|(h|sky|ws|wd|dT|vis|kind|wall|chart|view|rwy|flow|bill|arrows|cloud|rate):[\w.,]+)$/.test(p));
    check(l.t + ' ohne Gedankenstrich und Pfeil', !/[—–→]/.test((l.b + l.x + l.s + JSON.stringify(l.q)).replace(/\d–\d/g, '')));
  }
}
console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
