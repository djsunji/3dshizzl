// Prüft den Rechenkern ohne Browser: node rvsm/src/pruefen.js
const R = require('./js/05-rechnen.js');
let bad = 0;
const ok = (cond, msg, val) => { console.log((cond ? '  ok   ' : '  FEHLER ') + msg + (val !== undefined ? '  (' + val + ')' : '')); if (!cond) bad++; };
const f = v => (Math.round(v * 10) / 10).toFixed(1);

console.log('Flugflächen');
ok(R.levels('rvsm', true).filter(R.inRvsm).join() === '290,310,330,350,370,390,410', 'RVSM Ost: FL290 … FL410 ungerade');
ok(R.levels('rvsm', false).filter(R.inRvsm).join() === '300,320,340,360,380,400', 'RVSM West: FL300 … FL400 gerade');
ok(R.levels('rvsm', true).filter(f => f > 410).join() === '450,490' && R.levels('rvsm', false).filter(f => f > 410).join() === '430,470,510', 'über FL410: Ost 450, 490 · West 430, 470, 510');
ok(R.levels('cvsm', true).filter(R.inRvsm).join() === '290,330,370,410' && R.levels('cvsm', false).filter(R.inRvsm).join() === '310,350,390', 'ohne RVSM: 7 Flächen');
ok(R.levels('rvsm', true).filter(R.inRvsm).length + R.levels('rvsm', false).filter(R.inRvsm).length === 13, 'mit RVSM: 13 Flächen');
ok(R.isEast(0) && R.isEast(179) && !R.isEast(180) && !R.isEast(359), 'Halbkreise 000–179 / 180–359');
ok(R.nearest('rvsm', 270, 350) === 340 || R.nearest('rvsm', 270, 350) === 360, 'nächste Fläche westwärts');

console.log('Atmosphäre');
ok(Math.abs(R.p(0) - 1013.25) < 0.01 && Math.abs(R.p(35000) - 238.4) < 1.5, 'Druck FL350 ≈ 238 hPa', f(R.p(35000)));
ok(Math.abs(R.ftPerHpa(0) - 27.3) < 0.6, '1 hPa ≈ 27 ft am Boden', f(R.ftPerHpa(0)));
ok(R.ftPerHpa(35000) > 85 && R.ftPerHpa(35000) < 92, '1 hPa ≈ 88 ft auf FL350', f(R.ftPerHpa(35000)));
ok(R.ftPerHpa(41000) > 110, '… und über 110 ft auf FL410', f(R.ftPerHpa(41000)));

console.log('Höhalten');
let m1 = 0, m2 = 0, m3 = 0; for (let t = 0; t < 600; t += 0.1) { m1 = Math.max(m1, Math.abs(R.fte(t, true, false))); m2 = Math.max(m2, Math.abs(R.fte(t, false, false))); m3 = Math.max(m3, Math.abs(R.fte(t, true, true))); }
ok(m1 <= 65, 'Autopilot hält innerhalb ±65 ft', f(m1));
ok(m2 > 65 && m2 < 200, 'von Hand mehr', f(m2));
ok(m3 > 65, 'Turbulenz: auch mit Autopilot mehr als 65 ft', f(m3));

console.log('Höhenmesser fällt aus');
const e = R.run('equip'), d0 = R.at(e, 5), d1 = R.at(e, 35);
ok(Math.abs(d0.hc - d0.hf) < 15, 'anfangs gleich', f(d0.hc - d0.hf));
const fd = e.ev.find(v => /200 ft/.test(v[1]))[0];
ok(fd > 20 && fd < 30, 'Unterschied > 200 ft nach etwa 25 s', f(fd));
ok(Math.abs(R.at(e, e.T).hc - 28000) < 40, 'am Ende auf FL280', f(R.at(e, e.T).hc));
ok(R.at(e, 45).buffer && !R.at(e, 20).buffer, '2000 ft Schutz ab 40 s');

console.log('Ausweichen ohne Freigabe');
const o = R.run('offset'), oe = R.at(o, o.T);
ok(Math.abs(oe.z - 5 * R.NM) < 60, 'am Ende 5 NM rechts', f(oe.z / R.NM) + ' NM');
ok(Math.abs(oe.hc - 34500) < 30, 'und 500 ft tiefer', f(oe.hc));
let pm = 0; for (const q of o.run) pm = Math.max(pm, q.psi); ok(pm >= 119.9 && pm < 121, 'Abdrehen um 30°', f(pm));

console.log('Wirbelschleppe');
const w0 = R.run('wake', {}), w1 = R.run('wake', { slop: true });
ok(w0.hit > 95 && w0.hit < 110, 'ohne Offset: Begegnung rund 1 min nach dem Kreuzen', f(w0.hit));
ok(w1.hit === null && w1.maxW < 0.05, 'mit 1,5 NM Offset: keine', f(w1.maxW));
ok(Math.abs(R.wakeH(360, 127) - 35000) < 10, 'Wirbel nach 127 s 1000 ft tiefer', f(R.wakeH(360, 127)));

console.log('TCAS beim Steigen');
const t0 = R.run('tcas', {}), t1 = R.run('tcas', { slow: true });
ok(t0.ra !== null, 'mit 3000 ft/min bis zuletzt: RA', t0.ra && f(t0.ra));
ok(t1.ra === null, 'mit 1500 ft/min in den letzten 1000 ft: kein RA', t1.ra);
let mx = 0; for (const q of t1.run) mx = Math.max(mx, q.hc); ok(mx < 33000 + 150, 'kein Überschiessen über 150 ft', f(mx - 33000));
ok(t1.lev !== null && Math.abs(R.at(t1, t1.T).hc - 33000) < 20, 'auf FL330', f(t1.lev));
ok(t0.lev > t1.lev, 'mit RA später auf FL330', f(t0.lev) + ' / ' + f(t1.lev));

console.log(bad ? bad + ' Fehler' : 'alles gut');
process.exit(bad ? 1 : 0);
