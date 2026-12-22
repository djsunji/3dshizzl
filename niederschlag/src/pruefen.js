// Prüft den Rechenkern (js/05-rechnen.js) und die Lektionen mit den Zahlen in ihren Texten ohne Browser.
// Aufruf: node niederschlag/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, i) => { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }, near = (a, b, d) => Math.abs(a - b) <= d;
// Dampfdruck
for (let t = -40; t < 0; t++) check('Eis unter Wasser', R.eI(t) < R.eW(t), t);
check('0 °C gleich', near(R.eI(0), R.eW(0), 1e-6)); check('−15 °C: 116 %', near(R.rhIce(-15), 116, 0.6), R.rhIce(-15)); { let m = 0, b = 0; for (let t = -40; t < 0; t += 0.1) if (R.dE(t) > m) { m = R.dE(t); b = t; } check('grösster Unterschied bei −12 °C', near(b, -12, 0.5), b); check('rund 0.27 hPa', near(m, 0.27, 0.01), m); }
// Kondensation, Fallgeschwindigkeit, Stoss
check('Wolkentropfen in Minuten', R.condTime(10, 0.1) < 900); check('Regentropfen: Wochen', R.condTime(1000, 0.1) / 86400 > 21); check('0.02 mm: 1 cm/s', near(R.vDrop(0.02), 0.012, 0.002)); check('2 mm: 6.5 m/s', near(R.vDrop(2), 6.5, 0.1)); check('höchstens rund 9 m/s', near(R.vDrop(6), 9.2, 0.2)); check('eine Million', (2 / 0.02) ** 3 === 1e6);
for (let D = 0.01; D < 6; D *= 1.2) check('grösser fällt schneller', R.vDrop(D * 1.2) >= R.vDrop(D), D);
for (let r = 5; r < 900; r *= 1.3) check('grösser trifft öfter', R.eff(r * 1.3) >= R.eff(r)); check('unter 0.04 mm fast nie', R.eff(19) < 0.1); { const c = R.coalesce(30, 1.5, 2, 9000, 1000), e = c[c.length - 1]; check('Koaleszenz unter einer Stunde', e[1] >= 1000 && e[0] < 3600, e); }
check('kleine Tropfen folgen der Luft', !R.orbit(0.13, 0.05, true).hit); check('träge Tropfen treffen', R.orbit(0.4, 10, false).hit);
check('Formen', R.habit(-2)[1] === 'plate' && R.habit(-6)[1] === 'needle' && R.habit(-15)[1] === 'dendrite' && R.habit(-30)[1] === 'column'); check('Tropfen flach', R.axisR(0.4) === 1 && R.axisR(5) < 0.75);
// Hagel
let p = 0; for (let W = 10; W <= 45; W++) { const h = R.hail(W); check('Bahn endet am Boden ' + W, h && h.L[h.L.length - 1].y < 0.1); if (W >= 25) { check('mehr Aufwind, grösser ' + W, h.max > p - 0.6, [h.max, p]); p = h.max; } if (W <= 20) check('nur Regen bei ' + W, h.end === 0 && h.rain > 1); }
{ const h = R.hail(40), e = h.L[h.L.length - 1]; check('40 m/s: rund 3 cm', near(h.max, 30, 3), h.max); check('über 70 km/h', e.v * 3.6 > 70, e.v * 3.6); check('Schichten nass und trocken', h.L.some(q => q.wet) && h.L.some(q => !q.wet && q.D > 8)); }
// Bahnen
{ const k = (f, a) => { const L = f().L; return a.every(x => L.some(q => q.k === x)) ? L[L.length - 1] : null; }; const w = k(R.warmTrack, ['cloud', 'rain']); check('warm: Regen', w && w.D > 1.5 && w.y < 0.1); check('warm: nie unter 0 °C', R.warmTrack().L.every(q => q.T > 0)); const n = R.nsTrack(); check('Ns: Schnee, schmelzend, Regen', k(R.nsTrack, ['crystal', 'flake', 'melting', 'rain'])); check('Ns: rund zwei Stunden', near(n.T / 3600, 2, 0.4), n.T / 3600); const s = k(R.stTrack, ['drizzle']); check('St: Niesel unter 0.5 mm', s && s.D > 0.2 && s.D < 0.5, s && s.D); const v = k(R.virgaTrack, ['flake', 'rain']); check('Virga endet über Boden', v && v.y > 1, v && v.y); }
// Winterfront
{ const o = { warm: 10, cold: -6 }, b = R.bands(o).map(x => x.c).join(); check('Reihenfolge', b === 'SN,PL,FZRA,RA', b); for (const [d, c, q] of [[245, 'SN'], [170, 'PL'], [75, 'FZRA'], [30, 'FZRA'], [-25, 'RA']]) check('Messlatte ' + d, R.column(d, o).code === c, R.column(d, o).code); check('+2 °C: Regen', R.column(75, { warm: 10, cold: 2 }).code === 'RA'); check('−10 °C: Eiskörner weiter', R.bands({ warm: 10, cold: -10 }).find(x => x.c === 'PL').b < R.bands(o).find(x => x.c === 'PL').b); check('Gefrierender Regen: Boden unter 0', R.column(75, o).T < 0 && R.column(75, o).warmSum > 0.5); }
// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
check('24 Lektionen', L.length === 24, L.length); check('Titel eindeutig', new Set(L.map(l => l.t)).size === L.length);
for (const l of L) { check(l.t + ': vollständig', l.s && l.set && l.b && l.acts.length && l.x && l.q.why); check(l.t + ': vier Antworten', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0); for (const a of l.acts) { const [k, v] = a[0].split(':'); check(l.t + ': Knopf ' + a[0], /^(view|tab|t|scene|coal|bt|dia|hab|type|cloud|w|warm|cold|dist)$/.test(k) && v !== undefined); if (k === 'tab') check('Reiter ' + v, page.includes('data-tab="' + v + '"')); } check(l.t + ': kein ß', !/ß/.test(l.b)); }
console.log(ok + ' Prüfungen gut' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
