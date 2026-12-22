// Prüft den Rechenkern (js/05-rechnen.js) und die Fragen (js/06-fragen.js) ohne Browser: Gelände, Sichtlinien, ADS-B-Bits gegen eine bekannte
// Nachricht, Multilateration, wer welches Luftfahrzeug sieht, ADS-C-Meldungen, Satelliten und die festen Zahlen in den Lektionen.
// Aufruf: node adsb/src/pruefen.js
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', '..', 'mindesthoehen', 'alpen-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js'); Object.assign(globalThis, { horizonNm: R.horizonNm });
const Q = require('./js/06-fragen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d, cfg = o => ({ psr: true, ssr: true, mlat: true, ads: true, radN: true, radS: false, rx: R.RXSET.peaks, gnss: 'ok', xpOff: '', ...o });

// ADS-B-Nachricht: bekannte Position 8D40621D58C382D690C8AC2863A7 (52.2572 N, 3.9194 E, 38,000 ft)
check('CPR gegen Referenz', R.MSG.pos('40621D', 52.2572021484375, 3.91937255859375, 38000, 0).hex === '8D40621D58C382D690C8AC2863A7');
const d = R.uncpr({ y: 93000, x: 51372 }, { y: 74158, x: 50194 }); check('CPR zurück', near(d.lat, 52.2572, 1e-3) && near(d.lon, 3.91937, 1e-3), d);
for (const k of R.KN) for (let t = 0; t < R.TEND; t += 45) {
  if (!R.AC[k].ads) continue; const a = R.acAt(k, t), L = [R.MSG.id(R.AC[k].icao, R.AC[k].cs), R.MSG.vel(R.AC[k].icao, a.kt, a.hdg, a.vs), R.MSG.st(R.AC[k].icao, 9, 3), R.MSG.pos(R.AC[k].icao, R.latOf(a.z), R.lonOf(a.x), a.ft, t % 2, true)];
  for (const m of L) { check('112 Bit', m.bits.length === 112 && m.hex.length === 28, m.hex); check('Felder = Bits', m.f.map(f => f.b).join('') === m.bits); check('Prüfsumme', R.crc(m.bits.slice(0, 88)) === m.bits.slice(88)); }
}

// Gelände und Reichweite
check('Säntis hoch', R.RX.find(r => r.id === 'SAE').g > 7500); check('Formel 123 NM', near(R.horizonNm(0, 10000), 123, 0.5)); check('FL350 ab 100 ft: 242 NM', near(R.horizonNm(100, 35000), 242, 1)); check('FL250 ab 100 ft: 207 NM', near(R.horizonNm(100, 25000), 207, 1));
{ const F = n => R.coverField(R.RXSET[n].map(R.rxOf), 1), a = F('one'), b = F('peaks'), c = F('all'); for (const h of [5000, 8000, 15000, 25000]) { const p = [a, b, c].map(f => R.sharePct(f, h)); check('mehr Stationen, mehr Abdeckung ' + h, p[0] < p[1] && p[1] <= p[2], p); } for (let i = 0; i < c.length; i++) check('alle ≤ eine', c[i] <= a[i] + 1e-6); }

// Wer sieht wen: Aussagen der Lektionen
let h145 = 0, n145 = 0, jam = 0, lost = 0; for (let t = 0; t < R.TEND; t += 10) {
  const S = (s, k, o) => R.sense(s, k, t, cfg(o));
  check('Segelflugzeug nur Primär', !S('ssr', 'ask21').ok && !S('mlat', 'ask21').ok && !S('ads', 'ask21').ok); check('Cessna ohne ADS-B', !S('ads', 'c172', { rx: R.RXSET.all }).ok);
  check('H145: kein Radar', !S('psr', 'h145', { radS: true }).ok && !S('ssr', 'h145', { radS: true }).ok, t); check('H145: Gipfel hören zu wenig', !S('mlat', 'h145').ok, t); n145++; if (R.heard('h145', t, { rx: R.RXSET.val }).length >= 3) h145++;
  const X = { xpOff: 'a321' }; check('Transponder aus', !S('ssr', 'a321', X).ok && !S('mlat', 'a321', X).ok && !S('ads', 'a321', X).ok); if (t >= 240 && t <= 430) check('Transponder aus: Primär bleibt', S('psr', 'a321', X).ok, t);
  const a = R.acAt('a321', t), j = S('ads', 'a321', { gnss: 'jam' }); if (R.inJam(a)) { check('gestört: kein ADS-B', !j.ok, t); jam++; if (!S('ssr', 'a321', { gnss: 'jam', radS: true }).ok) lost++; }
}
check('H145: Talstationen meist drei oder mehr', h145 / n145 > 0.6, h145 / n145); check('gestört: SSR bleibt (bis auf kurze Schatten)', jam > 30 && lost / jam < 0.1, [lost, jam]); check('430 kt in 5 s = 0.6 NM', near(430 * 5 / 3600, 0.6, 0.01)); check('10 ns = 3 m', near(R.CUS * 1000 * 0.01, 3, 0.01));
for (let t = 640; t < R.TEND; t += 20) check('gefälschte Position weit weg', R.reported('a321', t, 'spoof').off / R.NMK > 5, t);
check('in der Störzone ab 480 s', R.inJam(R.acAt('a321', 500)) && !R.inJam(R.acAt('a321', 430)));

// Multilateration: Lösung ohne Höhe aus vier, mit Höhe aus drei Stationen; innen genau, aussen ungenau
{ const S = R.RXSET.wam.map(R.rxOf); for (let t = 180; t <= 420; t += 20) { const a = R.acAt('a321', t), T = S.map(s => R.dist3(s, a.x, a.z, a.ft) / R.CUS + 777), p = R.solve(S, T), q = R.solve(S.slice(0, 3), T.slice(0, 3), a.ft); check('4 Stationen', p && near(p.x, a.x, 0.02) && near(p.z, a.z, 0.02) && near(p.ft, a.ft, 60), [t, p]); check('3 Stationen und Höhe', q && near(q.x, a.x, 0.02) && near(q.z, a.z, 0.02), [t, q]); }
  const i = R.dop(S, 10, -40, 24000, true).h, o = R.dop(S, 10, 90, 24000, true).h; check('innen besser als aussen', i < 2 && o > 10 * i, [i, o]); }

// Ausrüstung nach (EU) 2023/1770
for (const [n, kg, tas, rot, ads, ehs] of [['A321neo', 97000, 450, 0, 1, 1], ['H145', 3800, 130, 1, 0, 0], ['Cessna 172', 1100, 120, 0, 0, 0], ['Jet 4,800 kg, 380 kt', 4800, 380, 0, 1, 1], ['genau an der Grenze', 5700, 250, 0, 0, 0], ['schwerer Hubschrauber', 8600, 150, 1, 1, 0]]) { const m = R.must(kg, tas, !!rot); check(n, m.ads === !!ads && m.ehs === !!ehs, m); }

// Nordatlantik: Meldungen in Reihenfolge, Abstand, Ereignisse; Bodenstationen und Satelliten
const O0 = { per: true, iv: 14, ev: true, dev: '', dem: [], emg: 0 };
for (const iv of [5, 14, 30]) { const L = R.oReports(4, { ...O0, iv, ev: false }).filter(r => r.k === 'periodic'); for (let i = 1; i < L.length; i++) check('Abstand ' + iv, near((L[i].t - L[i - 1].t) * 60, iv, 0.01), L[i].t); }
{ const f = o => R.oReports(3.4, { ...O0, iv: 30, ...o }).map(r => r.k); check('Höhe', f({ dev: 'alt' }).includes('level')); check('seitlich', f({ dev: 'lat' }).includes('lateral')); check('ohne Vertrag kein Ereignis', !f({ dev: 'alt', ev: false }).includes('level')); check('normal kein Alarm', !f({}).some(k => k === 'level' || k === 'lateral')); check('Demand genau eine', R.oReports(3, { ...O0, dem: [2.6] }).filter(r => r.k === 'demand').length === 1); check('Notfall alle 64 s', near(R.oReports(3, { ...O0, emg: 2.5 }).filter(r => r.k === 'emergency').length, 0.5 * 3600 / 64, 1.5)); const L = R.oReports(5, O0); for (let i = 1; i < L.length; i++) check('Reihenfolge', L[i].t >= L[i - 1].t); }
{ let gap = 0; for (let t = 1.2; t < 6; t += 0.05) { const p = R.oPos(t, ''); if (!R.ogsSee(p.u, 35000).length) gap += 0.05; check('Satellit immer in Sicht', R.satsSee(p.u, t).length >= 1, t); } check('Lücke über dem Ozean rund 2 bis 4 Stunden', gap > 1.7 && gap < 3.6, gap); console.log('Lücke ohne Bodenstation:', gap.toFixed(2), 'h'); }

// Fragen: Lektionen und Übung
{ const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('const lessonItems')) + ';return LESSONS;')().filter(l => !l.g); check('23 Lektionen', L.length === 23, L.length);
  for (const l of L) { check('Text ' + l.t, l.b.startsWith('<p>') && l.x && l.q); check('Frage ' + l.t, l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c >= 0 && l.q.c < 4); check('Knöpfe ' + l.t, new Set(l.acts.map(a => a[0])).size === l.acts.length); check('kein ß', !/ß/.test(JSON.stringify(l))); } }
for (const q of Q.QBANK) check('Bank ' + q[1], Q.QT0.includes(q[0]) && q[2].length === 4 && new Set(q[2]).size === 4 && q[3]);
{ const rnd = R.rng(4711); let last; for (let i = 0; i < 6000; i++) { const q = Q.makeQuestion(rnd, i % 7 ? Q.QT0[i % 6] : null, last); check('Übung', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && !q.a.some(a => /NaN|undefined/.test(a)), q); last = q.q; } }
console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
