// Prüft den Rechenkern (05-rechnen.js) gegen bekannte Werte sowie Lektionen, Knöpfe und Beschriftungen.
// Aufruf: node sprites/src/pruefen.js
const fs = require('fs'), path = require('path'), P = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
const J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
// Luft: Dichte und Durchbruchfeldstärke fallen mit der Höhe
near(P.rho(0), 1.225, 1e-6, 'Dichte am Boden'); near(P.breakE(0) / 1e6, 3.2, 1e-6, 'Durchbruch am Boden'); ok(P.rho(50) < 1.225 / 1000, 'Dichte in 50 km unter einem Tausendstel'); for (let z = 0; z < 99; z++) ok(P.rho(z + 1) < P.rho(z), 'Dichte fällt ' + z);
// Feld: proportional zum Ladungsmoment, fällt mit der Höhe, langsamer als die Festigkeit der Luft (bis zum Rand der Ionosphäre)
for (let z = 20; z < 81; z++) { ok(P.field(z + 1, 1000) < P.field(z, 1000), 'Feld fällt ' + z); ok(P.ratio(z + 1, 1000) > P.ratio(z, 1000), 'Verhältnis wächst ' + z); near(P.field(z, 2000) / P.field(z, 1000), 2, 1e-9, 'Feld proportional ' + z); }
// Auslösung nach Hu, Cummer und Lyons (2002): unter 600 C·km kein Sprite, über 1000 C·km Sprite
for (let M = 20; M <= 3000; M += 10) { const r = P.trigger(M), lo = P.lowest(M); if (M < 600) ok(r !== 'sprite', 'kein Sprite bei ' + M); if (M > 1000) ok(r === 'sprite', 'Sprite bei ' + M); if (M <= 250) ok(r === 'none' && isNaN(lo), 'nichts bei ' + M); if (r === 'sprite') ok(lo <= P.ZS && lo > 55, 'untere Grenze ' + M); if (!isNaN(lo)) ok(P.highest(M) >= lo && P.highest(M) < 90, 'obere Grenze ' + M); }
ok(P.trigger(700) === 'halo', '700 C·km: Halo');
// Sicht: Horizont, Winkel und Reichweite über der runden Erde
for (const [h, s] of [[P.FL, 'air'], [0.45, 'ground']]) { let v = 99; for (let d = 40; d <= 1400; d += 20) { const q = P.sight(d, h, 'dark'); ok(q.top < v, 'Winkel fällt mit dem Abstand ' + s + d); v = q.top; ok(q.top > q.base && ['good', 'warn', 'bad'].includes(q.v[0]) && q.v[1] && q.v[2], 'Urteil ' + s + d); } }
near(P.reach(0, P.FL), 380, 6, 'Horizont aus FL370'); near(P.reach(0, 0.45), 76, 4, 'Horizont vom Hügel'); { const q = P.sight(280, P.FL, 'dark'); near(q.top, 14, 0.7, 'Oberkante bei 280 km'); near(q.base, 5.6, 0.7, 'Unterkante bei 280 km'); ok(q.v[0] === 'good', 'guter Platz'); ok(P.sight(280, P.FL, 'moon').v[0] !== 'good', 'Vollmond stört'); ok(P.sight(40, P.FL, 'dark').v[0] !== 'good', 'zu nah'); }
// Ablauf: Blue Jet rund 100 km/s, Elve läuft nach aussen
near((P.jetT(40) - P.jetT(20)) / 20, 10, 4, 'ms je km im Blue Jet'); for (let y = 17; y < 88; y++) ok(P.gjT(y + 1) > P.gjT(y), 'Gigantic Jet steigt ' + y); for (let t = 0.4; t < 1.3; t += 0.1) ok(P.elveR(t + 0.1) > P.elveR(t), 'Elve wächst ' + t);
ok(P.ORDER.length === 6, 'sechs Erscheinungen'); for (const e of P.ORDER) for (const k of ['n', 'T', 'c', 'y', 'st', 'col', 'dur', 'w', 'from', 'cause', 'rate', 'd']) ok(P.EV[e][k], k + ' ' + e);
// Lektionen: vollständig, vier verschiedene Antworten, Knöpfe, Ansichten und Beschriftungen bekannt
const src = J('60-lektionen.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES ')) + 'return LESSONS;')().filter(l => l.t), rest = J('70-start.js'), VIEW = { lights: 'side near air space', trigger: 'side space', spot: 'see geo chase', identify: '' }, all = Object.values(VIEW).join(' ').split(' ');
ok(L.length === 22, 'Anzahl Lektionen ' + L.length); ok(fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').includes('22 lessons'), 'Zahl in der Beschreibung');
for (const l of L) {
  ok(l.s && l.b && l.x && l.acts.length && VIEW[l.set.mode], l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); ok(VIEW[l.set.mode].split(' ').includes(l.set.view), 'Ansicht ' + l.t); if (l.set.ev) ok(P.EV[l.set.ev], 'Erscheinung ' + l.t);
  for (const [a, t] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i), w = a.slice(i + 1); ok(t && { ev: P.EV[w], view: k === 'view' && VIEW[l.set.mode].split(' ').includes(w), sp: ['slow', 'real', 'photo'].includes(w), stroke: ['neg', 'pos', 'big', 'huge'].includes(w), M: +w >= 20 && +w <= 3000, D: +w >= 40 && +w <= 1400, ho: ['air', 'ground'].includes(w), sky: P.SKY[w], tab: w in VIEW }[k], 'Knopf ' + l.t + ' ' + a); }
  for (const b of l.labels) ok(rest.includes(`label('${b}'`), 'Beschriftung ' + b);
}
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
