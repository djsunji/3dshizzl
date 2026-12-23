// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: FMCW-Rechnung, Echo bei Quer- und Längslage, Wald, alle Flüge auf stetige Wege
// und richtige Reihenfolge der Ansagen, Abfangen von Hand, Übungsfragen. Das Gelände ist hier ein vereinfachter Nachbau der Seite.
// Aufruf: node radiohoehe/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const E = R.THR_FT * R.FTK, st = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const flat = () => E, ridge = (x, z) => { const d = x - R.THR27.x; let h = E + 0.06 * Math.exp(-(((d - 4.6) / 0.7) ** 2)); h -= 0.036 * st(0.34, 0.52, d) * (1 - st(0.8, 1, d)); if (x < -7) h += (-7 - x) * 0.35; return h; };
// Laufzeit und Frequenzunterschied: rund 2 µs je 1,000 ft, proportional zur Höhe
check('2 µs', Math.abs(R.tau(1000) - 2.03) < 0.01, R.tau(1000)); for (let h = 10; h <= 2500; h += 10) { check('proportional', Math.abs(R.beat(h) / R.beat(1000) - h / 1000) < 1e-9, h); check('zurück', Math.abs(R.beatToFt(R.beat(h)) - h) < 1e-6, h); }
// Echo über ebenem Boden
R.W.ground = flat; const P = (ft, o) => Object.assign({ x: 20, z: 0, ft: R.THR_FT + ft, trk: 270, bank: 0, pitch: 0 }, o);
for (const h of [20, 50, 100, 300, 1000, 2400]) { check('eben ' + h, Math.abs(R.reading(P(h)) - h) < Math.max(1.5, h * 0.02), R.reading(P(h))); for (const b of [-30, -15, 15, 30]) check('Querlage ' + b, Math.abs(R.reading(P(h, { bank: b })) - h) < Math.max(3, h * 0.02), [h, R.reading(P(h, { bank: b }))]); }
check('steile Querlage zeigt mehr', R.reading(P(1000, { bank: 60 })) > 1050); check('über 2,500 ft leer', R.reading(P(2700)) === null);
{ const c = R.W.cover; R.W.cover = () => 0.02; const r = R.reading(P(300)); check('Baumkronen', r > 225 && r < 240, r); R.W.cover = c; }
check('doppelter Weg', Math.abs(R.reading(P(80), 'double') - 160) < 12, R.reading(P(80), 'double')); check('Übersprechen', R.reading(P(80), 'leak') < 12, R.reading(P(80), 'leak'));
// Flüge
R.W.ground = ridge;
function smooth(n, F) { for (let i = 1; i < F.S.length; i++) { const p = F.S[i - 1], q = F.S[i]; check(n + ' Zahl', q.slice(0, 7).every(Number.isFinite), i); check(n + ' Lage', Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.04, i); check(n + ' Höhe', Math.abs(p[2] - q[2]) < 25, i + ' ' + (q[2] - p[2])); check(n + ' über Boden', q[2] >= R.W.ground(q[0], q[1]) / R.FTK - 0.01, i); } }
const seq = (n, F, L) => { for (let i = 1; i < L.length; i++) check(n + ' ' + L[i - 1] + ' vor ' + L[i], F.P[L[i - 1]] <= F.P[L[i]], JSON.stringify(F.P)); };
{ const F = R.fly('app', { dh: 100 }); smooth('Anflug', F); seq('Anflug', F, ['c2500', 'c1000', 'c500', 'above', 'min', 'c50', 'flare', 'c40', 'c30', 'c20', 'c10', 'td', 'end']); const a = R.at(F, F.P.td); check('Aufsetzzone', a.d < 0 && a.d > -0.9, a.d); check('sanft', Math.abs(R.at(F, F.P.td - 0.25).vs) < 300); const m = R.at(F, F.P.min); check('DH bei 100 ft Radiohöhe', Math.abs(m.ra2 - 100) < 5, m.ra2); }
{ const F = R.fly('app', { fault: 1 }), s = R.at(F, F.P.shk); smooth('Fehler', F); seq('Fehler', F, ['fault', 'ret', 'slow', 'shk', 'ga', 'end']); check('Stick Shaker', Math.abs(s.kt - R.SHAKER) < 2 && s.ra1 === -8, [s.kt, s.ra1]); const C = R.fly('app', { fault: 1, caught: 1 }); smooth('bemerkt', C); check('rechtzeitig', C.P.shk === undefined && C.P.ga > C.P.slow, JSON.stringify(C.P)); }
{ const F = R.fly('lvl', {}); smooth('waagrecht', F); check('gleiche Höhe', F.S.every(s => Math.abs(s[2] - F.S[0][2]) < 1)); const v = F.S.map(s => s[10]).filter(Number.isFinite); check('Radiohöhe schwankt', Math.max(...v) - Math.min(...v) > 150); }
{ const F = R.fly('terr', {}); smooth('Berge', F); check('Warnung vor dem Hochziehen', F.P.look < F.P.pull && F.P.pull < F.P.ga, JSON.stringify(F.P)); }
// Abfangen von Hand
{ let l = 1e9; for (const h of [15, 20, 25, 30]) { const g = R.flareFrom(h), v = g.vs === undefined ? g[0] : Math.abs(g.vs); check('früher ziehen, sanfter', v < l, [h, v]); l = v; } }
// Fragen
check('Fragen', R.QBANK.length >= 24 && R.QBANK.every(q => q.length === 4 && q[2].length === 4 && new Set(q[2]).size === 4), R.QBANK.length);
{ const r = R.rng(5); let l = null; for (let i = 0; i < 600; i++) { const q = R.makeQuestion(r, null, l), b = R.QBANK.find(x => x[1] === q.q); check('Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && !/undefined|NaN/.test(q.q + q.a + q.why), JSON.stringify(q)); if (b) check('richtige Antwort', q.a[q.c] === b[2][0]); check('keine Wiederholung', q.q !== l); l = q.q; } }
console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
