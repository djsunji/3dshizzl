// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Lage und Stärke der Treffer, Lärmkarte, Richtung, Mach-Zahl, Spiegelbild der H125,
// alle Flüge auf stetigen Verlauf und die Reihenfolge der Pegel, dazu Lektionen, Knöpfe, Diagramme und Fragen.
// Aufruf: node blade-slap/src/pruefen.js
const fs = require('fs'), path = require('path');
const R = require('./js/05-rechnen.js'), { HD, RAD, KTM, zustand, quellen, dbSum, umlaufBvi, sprung, pegelBei, pegelTeile, daempf, flight, teppich, FCH, DORF } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const nah = (n, v, z, t) => check(n + ' ' + z, Math.abs(v - z) <= t, v), Q = (id, o) => quellen(zustand(HD[id], o)), L = (id, o) => { const q = Q(id, o); return dbSum([q.base, q.bvi, q.hsi, q.tail]); };

for (const id of ['r44', 'h125', 'h145']) {
  const H = HD[id];
  for (let kt = 0; kt <= 140; kt += 10) for (let f = -500; f <= 1500; f += 100) { const v = L(id, { kt, fpm: f }); check('Pegel gültig ' + [id, kt, f], isFinite(v) && v > 60 && v < 100, v); }
  // «Spiegelei»: der lauteste Sinkflug bei 60 kt liegt zwischen flach und steil
  let best = [0, -99]; for (let f = 0; f <= 1500; f += 50) { const b = Q(id, { kt: 60, fpm: f }).bvi; if (b > best[1]) best = [f, b]; }
  check('lautestes Sinken bei 60 kt ' + id, best[0] >= 350 && best[0] <= 900, best[0]); check('Horizontalflug leiser ' + id, Q(id, { kt: 60 }).bvi < best[1] - 4); check('steiler leiser ' + id, Q(id, { kt: 60, fpm: 1400 }).bvi < best[1] - 4); check('Reiseflug schlägt kaum ' + id, Q(id, { kt: 100 }).bvi < best[1] - 6);
  check('Langsamerwerden bringt die Wirbel zurück ' + id, Q(id, { kt: 60, dec: 1 }).bvi > Q(id, { kt: 60 }).bvi + 1); check('Kurve lauter ' + id, L(id, { kt: 65, fpm: 500, bank: 30 }) > L(id, { kt: 65, fpm: 500 }));
  // Mach-Zahl der vorlaufenden Spitze
  nah('Mach ' + id, zustand(H, { kt: 100 }).Mat, (H.om * H.R + 100 * KTM) / 340.3, 0.012); check('kalt ist höher ' + id, zustand(H, { kt: 130, T: -20 }).Mat > zustand(H, { kt: 130, T: 35 }).Mat + 0.05); check('schnell und kalt lauter ' + id, Q(id, { kt: 140, T: -20 }).hsi > Q(id, { kt: 110, T: 15 }).hsi + 5);
  // Treffer: stärkster auf der vorlaufenden Seite hinten, im Horizontalflug schwächer
  const u = umlaufBvi(zustand(H, { kt: 60, fpm: best[0] })), e = u.EV[0]; check('Treffer vorhanden ' + id, !!e); check('Treffer auf der vorlaufenden Seite ' + id, u.EV.some(x => Math.sin(x.p) > 0 && x.s > 0.2)); if (e && id !== 'h145') { check('stärkster Treffer vorlaufend ' + id, Math.sin(e.p) > 0, e.p / RAD); check('und in der hinteren Hälfte ' + id, e.p < Math.PI / 2 + 0.2, e.p / RAD); check('aussen am Blatt ' + id, e.r > 0.6 && e.r <= 1, e.r); }
  const s = A => { let d = 0; for (let i = 1; i < A.length; i++) d = Math.max(d, Math.abs(A[i] - A[i - 1])); return d; }; check('Anstellwinkel springt mehr als im Reiseflug ' + id, s(sprung(zustand(H, { kt: 60, fpm: best[0] }))) > s(sprung(zustand(H, { kt: 100 }))));
  // Richtungen: erste Zahl nach hinten, zweite zur vorlaufenden Seite, dritte nach unten
  const q = Q(id, { kt: 60, fpm: best[0] }), qh = Q(id, { kt: 140, T: -20 }), c = Math.SQRT1_2, B = (x, y, z, k, z1) => pegelTeile(z1 || q, x, y, z)[k];
  check('Schlagen vorn unten lauter als hinten ' + id, B(-c, 0, c, 'bvi') > B(c, 0, c, 'bvi') + 3); check('Schlagen vorlaufende Seite lauter ' + id, B(-0.5, 0.5, c, 'bvi') > B(-0.5, -0.5, c, 'bvi') + 1); check('Hochgeschwindigkeit in der Ebene ' + id, B(-1, 0, 0, 'hsi', qh) > B(0, 0, 1, 'hsi', qh) + 6);
}
{ const d = (id, z) => { const H = HD[id], s = { x: 0, h: 150, z: 0, hd: 0, rol: 0, pit: 0, V: 30, w: -3 }, q = Q(id, { kt: 60, fpm: 600 }); return pegelBei(H, q, s, 80, 0, z) - pegelBei(H, q, s, 80, 0, -z); }; check('R44 rechts lauter', d('r44', 100) > 0.5, d('r44', 100)); check('H125 links lauter', d('h125', 100) < -0.5, d('h125', 100)); }
for (const m of [75, 150, 300]) check('doppelte Entfernung 6 bis 8 dB ' + m, daempf(m) - daempf(2 * m) > 6 && daempf(m) - daempf(2 * m) < 8, daempf(m) - daempf(2 * m));

/* Flüge */
const max = {}, km = {};
for (const h of ['r44', 'h125', 'h145']) for (const [n, o] of Object.entries({ flach: { kind: 'app', path: 'flat' }, normal: { kind: 'app', path: 'norm' }, steil: { kind: 'app', path: 'steep' }, links: { kind: 'turn', side: 'L' }, rechts: { kind: 'turn', side: 'R' }, eben: { kind: 'turn', side: 'L', lev: true }, f500: { kind: 'over', ft: 500 }, f1000: { kind: 'over', ft: 1000 }, f2000: { kind: 'over', ft: 2000 } })) {
  const f = flight({ ...o, head: h }), k = h + ' ' + n; max[k] = f.max; check('Dauer ' + k, f.tEnd > 30 && f.tEnd < 390, f.tEnd); check('Punkte ' + k, f.Lh.length === f.n);
  for (const c of FCH) { let g = true, j = 0; for (let i = 0; i < f.n; i++) { if (!isFinite(f[c][i])) g = false; if (i) j = Math.max(j, Math.abs(f[c][i] - f[c][i - 1])); } check('gültig ' + k + ' ' + c, g); if (['h', 'V', 'w', 'rol', 'pit'].includes(c)) check('stetig ' + k + ' ' + c, j < 3, j); }
  if (o.kind === 'app') { const e = f.n - 1; check('endet am Landeplatz ' + k, Math.abs(f.x[e]) < 40 && f.h[e] < 4, [f.x[e], f.h[e]]); const i = f.x.findIndex(x => x > DORF.x); km[k] = f.h[i]; }
  if (n !== 'eben' && h === 'r44') { const T = teppich(f), a = T.filter ? T : T.A || f.map; if (a && a.length) check('Teppich gültig ' + k, Math.max(...a) >= f.max - 3 && [...a].every(isFinite), Math.max(...a)); }
}
for (const h of ['r44', 'h125', 'h145']) { const m = n => max[h + ' ' + n]; check('steiler ist leiser ' + h, m('flach') > m('normal') && m('normal') > m('steil'), [m('flach'), m('normal'), m('steil')]); check('höher ist leiser ' + h, m('f500') > m('f1000') + 5 && m('f1000') > m('f2000') + 5); check('ebene Kurve am leisesten ' + h, m('eben') < m('links') && m('eben') < m('rechts')); check('steiler Anflug höher über dem Dorf ' + h, km[h + ' steil'] > km[h + ' normal'] && km[h + ' normal'] > km[h + ' flach']); }
check('R44: Rechtskurve lauter', max['r44 rechts'] > max['r44 links']); check('H125: Linkskurve lauter', max['h125 links'] > max['h125 rechts']);

/* Lektionen und Fragen */
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), LT = rd('js/60-lektionen.js'), QT = rd('js/65-uebung.js'), CH = rd('js/50-diagramme.js'), PG = rd('page.html');
const LESSONS = new Function(LT.slice(0, LT.indexOf('const lessonItems')) + ';return LESSONS;')(), items = LESSONS.filter(l => !l.g);
check('25 Lektionen', items.length === 25, items.length); check('Zahl im Kopf der Seite', PG.includes('25 lessons'));
for (const l of items) {
  check('Teile ' + l.t, l.s && l.b && l.x && l.acts.length >= 3 && l.set); check('Frage ' + l.t, l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && l.q.c === 0);
  for (const [c] of l.acts) check('Knopf ' + l.t + ' ' + c, LT.includes("case '" + c.split(':')[0] + "'")); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Wert ' + m[1], LT.includes("case '" + m[1] + "'")); for (const m of l.b.matchAll(/data-ch="(\w+)"/g)) check('Diagramm ' + m[1], new RegExp('\\b' + m[1] + '\\(c').test(CH));
}
check('Rechtschreibung ss', !/ß/.test(LT + QT + PG)); check('keine langen Striche', !/[—–]/.test(LT + QT)); console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
