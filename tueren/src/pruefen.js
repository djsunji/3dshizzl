// Prüft die Rechnungen und die Lektionen ohne Browser. Aufruf: node tueren/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e;
// Druckkräfte
ok('Tür 1,5 m²', near(R.AREA.door, 1.5, 0.01)); ok('8 psi: gut 8 Tonnen auf der Tür', near(R.tonnes(R.force(8, R.AREA.door)), 8.4, 0.1)); ok('0,3 psi: rund 3 kN', near(R.force(0.3, R.AREA.door), 3100, 60));
ok('im Reiseflug nicht zu öffnen', !R.canOpen(8) && !R.canOpen(2)); ok('bei 0,3 psi springt sie auf', R.canOpen(0.3) && R.violent(0.3)); ok('ohne Druck ruhig', R.canOpen(0) && !R.violent(0)); ok('Boden 4,5 psi: 3,2 t je m²', near(R.floorLoad(4.5), 3164, 5)); ok('Standarddruck 0 ft', near(R.isa(0), 101325, 1)); ok('Standarddruck 32 100 ft', near(R.isa(32100), 27300, 400));
// Weg der Tür: erst hoch, dann hinaus
{ let p = R.doorPose(0); ok('zu', p.up === 0 && p.out === 0 && p.fwd === 0 && p.hook === 1); for (let u = 0.02; u <= 1.0001; u += 0.02) { const q = R.doorPose(u); ok('Weg stetig ' + u.toFixed(2), q.up >= p.up - 1e-9 && q.out >= p.out - 1e-9 && q.fwd >= p.fwd - 1e-9); ok('nicht hinaus, bevor sie oben ist ' + u.toFixed(2), q.out < 0.01 || q.up > 0.07); p = q; } }
// Frachttür
for (const m of ['ok', 'short', 'dc10']) { let a = R.cargo(m, 0); ok(m + ': Beginn offen', a.door === 0 && !a.locked); for (let t = 0; t <= R.CT.end; t += 0.1) { const c = R.cargo(m, t); ok(m + ' Druck in Grenzen ' + t.toFixed(1), c.psi >= 0 && c.psi <= 8); if (c.pin > 0.6) ok(m + ' Riegel nur bei geschlossenem Haken ' + t.toFixed(1), c.hook > 0.98); } }
{ const e = R.CT.end; ok('richtig: verriegelt', R.cargo('ok', e).locked && R.cargo('ok', e).psi > 7.9); ok('Haken nicht zu: Klappe offen, kaum Druck', !R.cargo('short', e).locked && R.cargo('short', e).vent < 0.5 && R.cargo('short', e).psi < 0.5); ok('DC-10: Klappe trotzdem zu', R.cargo('dc10', 8).vent > 0.98 && !R.cargo('dc10', 8).locked); ok('DC-10: Tür weg bei 11 000 ft', near(R.cargo('dc10', R.CT.blow).ft, 11000, 1) && R.cargo('dc10', e).blow > 0); }
// Heizung
for (const m of ['gnd', 'fly', 'stuck', 'off']) { const st = { T: m === 'gnd' ? 5 : m === 'fly' ? 30 : 38, on: true, trip: false }, amb = m === 'gnd' ? 5 : -30; let hi = -99, cut = false; for (let i = 0; i < 1200; i++) { R.heat(st, m, amb, 0.1); hi = Math.max(hi, st.T); cut = cut || st.trip; } ok('Heizung ' + m, m === 'fly' ? hi < 43 && st.T > 33 : m === 'stuck' ? cut && hi < 62 : m === 'off' ? near(st.T, -30, 0.5) : st.T > 30); }
// Vogelschlag, Wischer, Sicht
ok('340 kt: 27,8 kJ', near(R.energy(340), 27750, 100)); ok('doppelte Geschwindigkeit, vierfache Energie', near(R.energy(300) / R.energy(150), 4, 1e-6)); ok('warm hält, kalt nicht', R.bird(340, 38).ok && !R.bird(340, -30).ok);
ok('Wischer zwischen den Grenzen', near(R.wAng(0), R.W.a0, 1e-9) && near(R.wAng(Math.PI), R.W.a1, 1e-9)); ok('gerade gewischt', near(R.since(R.wAng(1), 1, 2), 0, 1e-6)); ok('ohne Wischer nie', R.since(0.5, 1, 0) === 99);
{ const c = o => R.clear(Object.assign({ rain: 3, w: 0, beads: 0, ias: 140, dry: 0, fog: 0, blow: 0 }, o)); ok('Wischer helfen', c({}) < c({ w: 1 }) && c({ w: 1 }) < c({ w: 2 })); ok('Belag hilft in Fahrt, im Stand kaum', c({ beads: 1 }) > c({}) && c({ beads: 1, ias: 10 }) < 40); ok('trocken klar', c({ rain: 0 }) === 100); ok('Beschlag schlecht', c({ rain: 0, fog: 1 }) < 10); }
// Lektionen: Fragen, Knöpfe, Platzhalter, Schilder
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = js('60-lektionen.js'), start = js('70-start.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g);
const vals = [...src.slice(src.indexOf('function lesVal')).matchAll(/case '(\w+)':/g)].map(m => m[1]), views = start.slice(start.indexOf('const VIEWS'), start.indexOf('const vShown'));
ok('Anzahl Lektionen', L.length === 29 || console.log('  gezählt:', L.length));
for (const l of L) {
  ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); ok(l.t + ': Knöpfe', l.acts.length >= 2); ok(l.t + ': kein Gedankenstrich', !/[—–] /.test(l.b + l.x + l.q.why));
  const V = views.slice(views.indexOf('\n  ' + l.set.place + ': {')).split('\n')[1] || ''; for (const v of [l.set.view, ...l.acts.filter(a => a[0].startsWith('view:')).map(a => a[0].slice(5))]) ok(l.t + ': Ansicht ' + v, new RegExp('[ {]' + v + ': \\[').test(V));
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], vals.includes(m[1])); for (const t of l.labels) ok(l.t + ': Schild ' + t, start.includes(`label('${t}`));
}
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
