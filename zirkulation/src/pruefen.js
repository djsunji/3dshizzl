// Prüft Klimadaten, Gürtel, Zellen, Druckzentren, Klimazonen, Flüge, Quizfragen und den Aufbau der Lektionen ohne Browser.
// Aufruf: node zirkulation/src/pruefen.js
const fs = require('fs'), path = require('path');
const G = require('./js/05-rechnen.js'), Q = require('./js/06-fragen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : JSON.stringify(info)); } }
const near = (a, b, t) => Math.abs(a - b) <= t, JAN = 0.5, APR = 3.5, JUL = 6.5, OCT = 9.5;

/* Klimadaten: endlich und in sinnvollen Grenzen */
for (const [k, lo, hi] of [['slp', 970, 1045], ['t', -75, 45], ['rain', 0, 60], ['u', -20, 20], ['v', -20, 20], ['u2', -40, 90], ['v2', -40, 40], ['cloud', 0, 103]])
  for (const t of [JAN, APR, JUL, OCT, 11.9]) { const F = G.field(k, t); let a = 1e9, b = -1e9; for (const v of F) { a = Math.min(a, v); b = Math.max(b, v); } check('Feld ' + k + ' Monat ' + t, Number.isFinite(a) && Number.isFinite(b) && a >= lo && b <= hi && b > a, [a, b]); }
for (const k of ['slp', 't', 'u2']) check('Länge läuft um: ' + k, near(G.at(k, -180, 40, JAN), G.at(k, 180, 40, JAN), 0.01));
check('Jahr läuft um', near(G.at('t', 8, 47, 0.01), G.at('t', 8, 47, 11.99), 0.3));

/* Sonne */
check('Sonne am 21. Juni über 23,4°N', near(G.decl(5.68), 23.4, 0.3), G.decl(5.68)); check('am 21. Dezember über 23,4°S', near(G.decl(11.68), -23.4, 0.3), G.decl(11.68));
check('zur Tagundnachtgleiche am Äquator', near(G.decl(2.65), 0, 1.2) && near(G.decl(8.72), 0, 1.2), [G.decl(2.65), G.decl(8.72)]);
check('Tag am Äquator rund 12 h', near(G.dayLen(0, 5.7), 12.1, 0.2)); check('Polartag und Polarnacht', G.dayLen(80, 5.7) > 23.9 && G.dayLen(80, 11.7) < 0.1);
check('Einstrahlung: Tropen über Pol im März', G.insol(0, 2.65) > 400 && G.insol(85, 2.65) < 80);

/* Lehrbuch: Gürtel folgen der Sonne, Druck und Wind passen dazu */
for (const t of [JAN, APR, JUL, OCT]) {
  const b = G.belts(t), n = s => s + ' Monat ' + t, p = la => G.idealSlp(la, t, true);
  check(n('Reihenfolge der Gürtel'), b.pfS < b.hiS && b.hiS < b.itcz && b.itcz < b.hiN && b.hiN < b.pfN);
  check(n('Tief, Hoch, Tief, Hoch'), p(b.itcz) < p(b.hiN) && p(b.hiN) > p(b.pfN) && p(b.pfN) < p(89) && p(b.itcz) < p(b.hiS) && p(b.hiS) > p(b.pfS));
  const ids = G.cells(t, true).map(c => c.id); check(n('drei Zellen je Halbkugel'), ids.length === 6 && ['had', 'fer', 'pol'].every(i => ids.filter(x => x === i).length === 2), ids);
  check(n('ohne Drehung eine Zelle'), G.cells(t, false).length === 2);
  check(n('Tropopause: hoch in den Tropen'), G.trop(b.itcz, t) > 15.5 && G.trop(b.itcz, t) < 17.5 && G.trop(88, t) > 7 && G.trop(88, t) < 9.6, [G.trop(b.itcz, t), G.trop(88, t)]);
}
check('ITCZ im Juli nördlicher als im Januar', G.belts(JUL).itcz > G.belts(JAN).itcz + 5);
check('Hochdruckgürtel wandern 5 bis 12°', G.belts(JUL).hiN - G.belts(JAN).hiN >= 5 && G.belts(JUL).hiN - G.belts(JAN).hiN <= 12);

/* Gemessen: Hadley-Zellen, Strahlstrom, Tropopause */
const had = t => { const F = G.field('psi', t); let n = 0, s = 0; for (let j = 0; j < 14; j++) for (let i = 0; i < G.NL; i++) { const la = -90 + 1.5 * i, v = F[j * G.NL + i]; if (la > -36 && la < 36) { n = Math.max(n, v); s = Math.min(s, v); } } return [n * 10, -s * 10]; };
let h = had(JAN); check('Januar: nördliche Hadley-Zelle stark', h[0] > 180 && h[0] < 260 && h[0] > 3 * h[1], h); h = had(JUL); check('Juli: südliche Hadley-Zelle stark', h[1] > 200 && h[1] < 290 && h[1] > 3 * h[0], h);
const jet = t => { let m = [0]; for (let lo = -180; lo < 180; lo += 3) for (let la = 20; la <= 60; la += 1) { const v = G.at('u2', lo, la, t) * G.KTS; if (v > m[0]) m = [v, lo, la]; } return m; };
{ const j = jet(JAN), k = jet(JUL); check('stärkster Strahlstrom im Januar bei Japan', j[0] > 120 && j[1] > 115 && j[1] < 165 && j[2] > 28 && j[2] < 38, j); check('im Sommer schwächer', k[0] < j[0] * 0.6, k); }
check('16 km: über dem Äquator kälter als über dem Pol', G.sec('zt', 0, 100, JUL) < G.sec('zt', 80, 100, JUL) - 15, [G.sec('zt', 0, 100, JUL), G.sec('zt', 80, 100, JUL)]);

/* Druckzentren */
const C = t => Object.fromEntries(G.centres(t).map(c => [c.id, c])), a = C(JAN), j = C(JUL);
check('Sibirienhoch im Januar', a.siber.on && near(a.siber.p, 1033, 4), a.siber); check('kein Sibirienhoch im Juli', !j.siber.on);
check('Islandtief im Winter tiefer', a.icel.p < j.icel.p - 6, [a.icel.p, j.icel.p]); check('Aleutentief im Januar', a.aleu.on && a.aleu.p < 1003, a.aleu);
check('Hitzetief über Asien nur im Sommer', j.heat.on && !a.heat.on, [j.heat, a.heat]); check('Azorenhoch im Juli stärker und nördlicher', j.azor.p > a.azor.p && j.azor.lat >= a.azor.lat, [a.azor, j.azor]);
check('Furche um die Antarktis tiefer als das Islandtief', a.sout.p < a.icel.p && j.sout.p < 988, [a.sout.p, j.sout.p]);

/* Winde der Lektionen */
const w = (lo, la, t) => { const u = G.at('u', lo, la, t), v = G.at('v', lo, la, t); return { u, v, kt: Math.hypot(u, v) * G.KTS }; };
{ let q = w(66, 12, JUL); check('Südwestmonsun im Juli', q.u > 3 && q.v > 1, q); q = w(66, 12, JAN); check('Nordostmonsun im Januar', q.u < 0 && q.v < 0, q); q = w(-40, 17, JUL); check('Nordostpassat', q.u < -4 && q.v < 0, q); q = w(-10, -15, JUL); check('Südostpassat', q.u < -2 && q.v > 2, q); }
check('Kalmen und Rossbreiten schwach', w(-28, 7, JUL).kt < 8 && w(-33, 35, JUL).kt < 8, [w(-28, 7, JUL).kt, w(-33, 35, JUL).kt]); check('Roaring forties stark in jedem Monat', [JAN, APR, JUL, OCT].every(t => w(70, -48, t).kt > 12));
check('Regen: Kalmen nass, Rossbreiten trocken', G.at('rain', -28, 7, JUL) > 6 && G.at('rain', -33, 35, JUL) < 2);

/* ITCZ */
check('ITCZ Westafrika', near(G.itcz(0, JUL), 18, 3) && near(G.itcz(0, JAN), 5, 3), [G.itcz(0, JUL), G.itcz(0, JAN)]); check('ITCZ Indien im Juli', G.itcz(75, JUL) > 25); check('ITCZ südliches Afrika im Januar', G.itcz(35, JAN) < -11);
check('ITCZ über dem Atlantik nördlich des Äquators', [JAN, APR, JUL, OCT].every(t => G.itcz(-25, t) > 0));

/* Stationen: Köppen-Klasse aus den Normwerten gleich der Zone im Bild */
for (const s of G.ST) { const k = G.koppen(s.t, s.r, s.lat < 0); check('Köppen ' + s.n, k[1] === s.z && s.t.length === 12 && s.r.length === 12, k); }
const st = id => G.ST.find(s => s.id === id), sum = l => l.reduce((x, y) => x + y, 0);
check('Singapur über 100 mm in jedem Monat', Math.min(...st('sin').r) > 100); check('Darwin nass im Januar, trocken im Juli', st('drw').r[0] > 400 && st('drw').r[6] < 5); check('Phoenix rund 185 mm', near(sum(st('phx').r), 185, 8), sum(st('phx').r));
check('Rom: 22 mm im Juli, 116 im November', st('rom').r[6] === 22 && st('rom').r[10] === 116); check('Jakutsk: fast 60 °C Spanne', near(Math.max(...st('yks').t) - Math.min(...st('yks').t), 57, 3));

/* Flüge */
const F = {}; for (const r of Object.keys(G.ROUTES)) for (const t of [JAN, JUL]) { const f = F[r + t] = G.flight(r, t); check('Flug ' + r + ' ' + t, f.P.every(p => ['lat', 'lon', 'gs', 'tail', 'T', 'h'].every(k => Number.isFinite(p[k]))) && near(f.h, f.nm / (G.TAS + f.mean), 0.02), [f.nm, f.h]); }
check('Tokio–Los Angeles schneller als zurück', F['hnl' + JAN].h < F['nrt' + JAN].h - 1.5); check('Unterschied im Winter grösser', F['nrt' + JAN].h - F['hnl' + JAN].h > F['nrt' + JUL].h - F['hnl' + JUL].h + 0.5);
{ const z = t => { const p = F['jnb' + t].P.filter(q => G.belt(q.lat, q.lon, t) === 'itcz').map(q => q.lat); return sum(p) / p.length; }; check('Zürich–Johannesburg: ITCZ im Januar im Süden, im Juli bei 15 bis 20°N', z(JAN) < -4 && z(JAN) > -16 && z(JUL) > 14 && z(JUL) < 21, [z(JAN), z(JUL)]); }

/* Quizfragen */
let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
for (const t of [...Q.TYPES, null]) for (let i = 0; i < 200; i++) { const q = Q.makeQ(rnd, t); check('Frage ' + t, q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.why && q.q && !/NaN|undefined|Infinity/.test(JSON.stringify(q)), q); }

/* Lektionen: Aufbau, Fragen, Befehle der Knöpfe */
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('/* ---------- Werte in den Texten')) + '\nreturn LESSONS;')(), les = L.filter(l => !l.g);
check('22 Lektionen in 5 Gruppen', les.length === 22 && L.filter(l => l.g).length === 5, les.length);
const VIEWS = { cells: ['all', 'cut', 'trop', 'pole'], winds: ['all', 'asia', 'pac', 'south', 'near'], clim: ['all', 'asia', 'amer', 'near', 'eur', 'north', 'ice'], fly: ['all', 'follow', 'side'] };
const KEYS = { m: v => +v >= 0 && +v < 12, view: (v, l) => VIEWS[l.set.mode].includes(v), src: v => ['text', 'real'].includes(v), col: v => ['slp', 'temp', 'rain', 'none', 'sun'].includes(v), sec: v => ['wind', 'temp'].includes(v), zone: v => +v >= 0 && +v <= 9, city: v => !!st(v), route: v => !!G.ROUTES[v], at: v => v.split(/[,/]/).map(Number).every(Number.isFinite) };
for (const k of ['spin', 'cells', 'clouds', 'play']) KEYS[k] = v => v === '0' || v === '1';
for (const l of les) {
  check('vollständig: ' + l.t, l.t && l.s && l.b && l.x && l.acts.length && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why);
  check('Ansicht: ' + l.t, VIEWS[l.set.mode].includes(l.set.view), l.set.view);
  const u = l.b.indexOf('<ul>'); check('Liste gehört zu «Watch»: ' + l.t, u < 0 || /:<\/p>\s*$/.test(l.b.slice(0, u)));
  for (const [c] of l.acts) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); for (const [x, y] of k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]]) check('Knopf ' + c + ' in ' + l.t, KEYS[x] && KEYS[x](y, l)); }
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Zahl ' + m[1] + ' wird gefüllt', new RegExp('\\bo\\.' + m[1] + '\\b').test(src) || !!a[m[1]]);
}
console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
