// Prüfung ohne Browser: node vmc-minima/src/pruefen.js
// Tabelle S5-1, Kontrollzone gegen eine zweite, von Hand geschriebene Fassung, Hauptwolkenuntergrenze, Zahlen in den Lektionen, Flug Thun–Bern.
const fs = require('fs'), path = require('path'), VM = require('./js/05-rechnen.js'); global.window = global; require('../../anflugkarte/bern-data.js');
const gFt = new Function('VM', fs.readFileSync(path.join(__dirname, 'js', '08-hoehen.js'), 'utf8') + '\nreturn gFt;')(VM);
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 30) console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
/* Tabelle */
for (const cls of VM.CLS) for (let alt = 500; alt <= 19500; alt += 250) for (const gnd of [0, 800, 1700, 2000, 2400, 4500, 9500]) if (alt > gnd) for (const heli of [false, true]) for (const red of [false, true]) for (const night of [false, true]) for (const kt of [80, 140, 150]) {
  const m = VM.minima({ cls, alt, gnd, heli, red, night, kt }), low = alt < 10000 && (alt <= 3000 || alt - gnd <= 1000), fg = low && (cls === 'F' || cls === 'G'), t = [cls, alt, gnd, heli, red, night, kt].join();
  ok(m.no === (cls === 'A'), 'Klasse A ' + t); ok(m.coc === fg && (fg ? m.hor === 0 && m.sight : m.hor === 1500 && m.ver === 1000), 'Wolken ' + t);
  const v = alt >= 10000 ? 8000 : fg && red && !night ? (heli ? 800 : kt <= 140 ? 1500 : 5000) : 5000; ok(m.vis === v, `Sicht ${t}: ${m.vis}/${v}`);
}
for (let d = 0; d <= 3000; d += 50) { ok(VM.check({ cls: 'E', alt: 5500, gnd: 0, vis: 5000, dh: d, kt: 100 }).ok === d >= 1500, 'seitlich ' + d); ok(VM.check({ cls: 'D', alt: 2000, gnd: 1000, vis: 5000, dv: d, kt: 100 }).ok === d >= 1000, 'Höhe ' + d); ok(VM.check({ cls: 'G', alt: 2000, gnd: 1000, vis: 5000, dv: d, kt: 100 }).ok, 'G tief ' + d); }
/* Kontrollzone */
for (let gv = 200; gv <= 10000; gv += 100) for (const ceil of [null, 300, 500, 599, 600, 900, 1499, 1500, 3000]) for (const heli of [false, true]) for (const night of [false, true]) for (const auth of [false, true]) {
  const c = ceil === null ? 1e9 : ceil, vfr = gv >= 5000 && c >= 1500, sv = gv >= (heli ? 800 : 1500) && c >= 600 && (!night || auth); ok(VM.zone({ gv, fv: gv, ceil, heli, night, auth, op: 'land' }).r === (vfr ? 'vfr' : sv ? 'svfr' : 'no'), 'Zone ' + [gv, ceil, heli, night, auth]);
  if (!night) { const r = VM.zone({ gv: 500, fv: gv, ceil, heli, night, auth, op: 'cross' }).r; ok(gv >= 5000 ? r === 'vfr' : gv >= (heli ? 800 : 1500) ? r === 'svfr' : r === 'no', 'Durchflug ' + [gv, heli]); }
}
const C = ['FEW', 'SCT', 'BKN', 'OVC']; for (const a of C) for (const b of C) for (const c of C) { const L = [{ c, ft: 4000 }, { c: a, ft: 800 }, { c: b, ft: 1500 }], q = [[a, 800], [b, 1500], [c, 4000]].find(x => x[0] === 'BKN' || x[0] === 'OVC'); ok(VM.ceiling(L) === (q ? q[1] : null), 'Untergrenze ' + a + b + c); } ok(VM.ceiling([{ c: 'OVC', ft: 21000 }]) === null, 'über 20,000 ft');
/* Zahlen in den Lektionen */
near(VM.cross(1500, 180), 16.2, 0.1, '1500 m bei 180 kt'); near(VM.cross(1500, 250), 11.7, 0.1, '250 kt'); near(VM.headOn(5000, 110, 250), 27, 0.1, '5 km'); near(VM.headOn(1500, 110, 250), 8.1, 0.1, '1,5 km'); near(VM.elev(), 11.5, 0.1, 'Winkel'); near(5000 / (110 * VM.KT), 88.4, 0.2, '5 km bei 110 kt'); near(120 * VM.KT * 75, 4630, 5, 'Frage 24'); near(VM.turn(60).ahead, 330, 15, 'H145 60 kt'); ok(VM.turn(110).ahead < 1500 && VM.turn(110).wide < 1500 && VM.turn(140).ahead < 1500 && VM.turn(180).ahead > 1500, 'Umkehren'); ok(VM.slot(2500).w === 1000 && VM.slot(1500).w === 0 && VM.slot(2000, true).w === 0, 'Raum');
/* Flug: diese Verhalten bleiben ganz legal, jene verletzen Regeln */
for (const wx in VM.WX) for (const mode of ['svfr', 'back', 'vfr', 'stay', 'duck']) { const F = VM.fly({ wx, mode }, gFt), t = wx + '/' + mode; if (mode === 'svfr' || mode === 'back') { ok(F.bad === 0, t + ' verletzt Regeln'); ok(F.end === (wx === 'good' || (wx === 'low' && mode === 'svfr') ? 'land' : 'back'), t + ' endet ' + F.end); } if (wx !== 'good' && !(mode === 'svfr' || mode === 'back')) ok(F.bad > 60, t + ' ohne Verletzung'); let q = 0; F.R.forEach((r, i) => { ok(r.alt >= r.gnd, t + ' im Boden ' + r.t); if (i) q = Math.max(q, Math.hypot(r.x - F.R[i - 1].x, r.z - F.R[i - 1].z)); }); ok(q < 0.3, t + ' Sprung ' + q.toFixed(2)); }
/* Lektionen: vier Antworten, gültige Lösung, kein langer Strich */
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8').split('let LES')[0], L = new Function(src + '\nreturn LESSONS;')().filter(l => l.t); ok(L.length === 26, 'Zahl der Lektionen ' + L.length); for (const l of L) { ok(l.q.a.length === 4 && l.q.a[l.q.c] && new Set(l.q.a).size === 4 && l.x && l.q.why, l.t); ok(!/[–—]/.test(l.b + l.x + l.q.q + l.q.why), 'Strich in ' + l.t); }
console.log(bad ? bad + ' von ' + n + ' Prüfungen falsch' : 'Alles in Ordnung: ' + n.toLocaleString('de-CH') + ' Prüfungen'); process.exit(bad ? 1 : 0);
