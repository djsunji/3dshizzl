// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node sensoren/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;

// Druck
check('ISA 10,000 ft: 20.58 inHg', near(R.isa(10000), 20.58, 0.03), R.isa(10000));
check('Motor aus: Ladedruck = Aussendruck', R.press(0, 0, 0).map === R.press(0, 0, 0).amb && near(R.press(0, 0, 0).map, 29.92, 0.01));
for (const a of [0, 5000, 10000]) { const p = R.press(a, 1, 0); check('Saugmotor: nie über Aussendruck', p.map < p.amb); check('Öldruck gegen Umgebung bleibt gleich', p.oil === 60); check('absolut = Überdruck + Umgebung', near(p.oilAbs, p.oil + p.ambPsi, 1e-9)); }
check('verstopfter Filter öffnet den Bypass', R.press(0, 1, 1).bypass && !R.press(0, 1, 0).bypass);
check('Brücke: 0 V ohne Druck, 100 mV bei vollem Druck', R.cell(0).mv === 0 && near(R.cell(100).mv, 100, 1e-6));
// Temperatur
check('Pt100', near(R.pt(0), 100, 1e-9) && near(R.pt(100), 138.5, 0.1));
check('Leitungsbruch: Anschlag heiss, Kurzschluss: Anschlag kalt', R.bulb(90, 'open').ind > R.RT.max && R.bulb(90, 'short').ind < R.RT.min);
check('Thermoelement: nur die Differenz', R.tc(500, 500, 0).mv === 0 && near(R.tc(520, 20, 1).mv, 20.5, 0.01));
check('ohne Ausgleich zeigt es um die kalte Seite zu wenig', near(R.tc(500, 40, 0).ind, 460, 1e-9) && near(R.tc(500, 40, 1).ind, 500, 1e-9));
check('Ring: acht, sieben, sechs Sonden', [0, 1, 2].every(b => R.ring(500, b).n === 8 - b) && near(R.ring(500, 0).avg, 500, 0.01) && near(R.ring(500, 1).avg, 500, 3));
check('TAT bei Mach 0.78 und −56 °C', near(R.tat(-56, 0.78), -29.6, 0.1)); check('am Boden TAT = SAT', near(R.tat(15, 0), 15, 1e-9));
// Triebwerk
check('Start-EPR 2.04', near(R.jt8d(100, 0, 0).epr, 2.04, 1e-9)); { const r = R.jt8d(R.thrFor(2.04), 1, 0); check('Air Florida 90: 2.04 angezeigt, 1.70 wirklich', near(r.ind, 2.04, 0.005) && near(r.epr, 1.70, 0.005), r); check('N1 verrät es', r.n1 < R.jt8d(100, 0, 0).n1 - 5); }
check('Enteisung an: Anzeige stimmt', R.jt8d(70, 1, 1).dev === 0); check('24 Zähne, 6,000 rpm: 2,400 Pulse', R.pulses(24, 6000) === 2400);
check('PW150A: 5,071 shp', near(R.torque(100, 1020).shp, 5071, 1)); check('halbes Drehmoment, halbe Leistung', near(R.torque(50, 1020).shp * 2, R.torque(100, 1020).shp, 0.01));
check('Unwucht nur auf der eigenen Welle', R.vib(1, 90).n1 > 4 && R.vib(1, 90).n2 < 1 && R.vib(2, 90).n2 > 4 && R.vib(2, 90).n1 < 1);
// Treibstoff
for (const b of [-15, 0, 15]) for (const f of [30, 60]) { const t = R.tank(f, b, 15, 0); let s = 0; for (let i = 0; i < 400; i++) s += t.y(((i + 0.5) / 400 - 0.5) * R.TK.w); check('Querlage: Menge bleibt', near(s / 400 / R.TK.h, f / 100, 0.004), [b, f]); }
check('Schwimmer täuscht sich in Querlage', Math.abs(R.tank(50, 12, 15, 0).floatL - 3000) > 500); for (const t of [-40, 15, 50]) check('Kapazität zeigt Masse', near(R.tank(60, 0, t, 0).capKg, R.tank(60, 0, t, 0).mass, 25), [t, R.tank(60, 0, t, 0).capKg, R.tank(60, 0, t, 0).mass]);
check('kalt: gleiche Liter, mehr Masse', R.tank(60, 0, -40, 0).mass > R.tank(60, 0, 50, 0).mass * 1.05 && R.tank(60, 0, -40, 0).litres === R.tank(60, 0, 50, 0).litres); check('Wasser: Anzeige zu hoch', R.tank(40, 0, 15, 1).capKg > R.tank(40, 0, 15, 0).capKg + 500);
check('Durchfluss: Masse = Volumen × Dichte', near(R.flow(60, 15).kg, 2400, 0.1) && R.flow(60, -40).kg > R.flow(60, 40).kg);
// Radiohöhe
check('1,000 ft: 40.7 kHz, 2 µs', near(R.beat(1000), 40670, 60) && near(R.delay(1000) * 1e6, 2.03, 0.01)); for (const s of ['app', 'lvl']) for (let p = 0; p <= 100; p += 0.5) { const f = R.fly(p, s); check('Höhe über Grund', f.ra >= 0 && near(f.ra, Math.max(0, f.h - f.gr), 1e-9)); if (s === 'lvl') check('nie im Berg', f.ra > 300, [p, f.ra]); }
{ let l = 1e9; for (let p = 0; p <= 100; p += 0.5) { const h = R.fly(p, 'app').h; check('Anflug sinkt stetig', h <= l + 1e-9, p); l = h; } check('am Ende gelandet', R.fly(100, 'app').ra === 0); }
check('Ansagen', R.callout(49) === 50 && R.callout(9) === 10 && R.callout(600) === null);

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), basis = read('10-basis.js');
const L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t), cut = (a, b) => st.slice(st.indexOf(a), st.indexOf(b, st.indexOf(a)));
const VIEWS = new Function(cut('const VIEWS', 'function buildViews') + 'return VIEWS;')(), HOMEOF = new Function(cut('const HOMEOF', 'function setS') + 'return HOMEOF;')(), S0 = new Function(basis.slice(basis.indexOf('const S0')).replace('const S =', 'const Q =') + 'return S0;')();
const names = [...st.matchAll(/label\('([^']+)'/g)].map(m => m[1].toLowerCase()), special = ['view', 'mode', 't', 'play', 'epr', 'clear', 'used', 'tab'];
check('30 Lektionen', L.length === 30, L.length); check('jeder Titel einmal', new Set(L.map(l => l.t)).size === L.length);
for (const l of L) {
  check(l.t + ': vollständig', l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why); check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4);
  check(l.t + ': kein Gedankenstrich', !/—/.test(JSON.stringify(l))); const modes = [l.set.mode].concat(l.acts.filter(a => a[0].startsWith('mode:')).map(a => a[0].slice(5))), vs = v => modes.some(m => VIEWS[m].some(x => x[0] === v));
  check(l.t + ': Ansicht', vs(l.set.view), l.set.view); for (const k in l.set) check(l.t + ': Zustand ' + k, k in S0 || ['mode', 'view', 't', 'epr', 'clear', 'play', 'stop', 'restart'].includes(k)); for (const n of l.labels) check(l.t + ': Schild ' + n, names.some(x => x.startsWith(n.toLowerCase())));
  for (const [c] of l.acts) { const [k, v] = c.split(':'); check(l.t + ': Knopf ' + c, special.includes(k) || k in HOMEOF); if (k === 'view') check(l.t + ': Ansicht ' + v, vs(v)); if (k === 'mode') check(l.t + ': Ort ' + v, v in VIEWS); if (k in HOMEOF) check(l.t + ': Knopf gehört zum Ort ' + c, HOMEOF[k].some(m => modes.includes(m))); }
}
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
