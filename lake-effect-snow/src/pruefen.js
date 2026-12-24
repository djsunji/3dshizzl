// Prüft den Rechenkern (05-rechnen.js) mit den echten Seen, die Übungsfragen sowie Lektionen, Knöpfe und Beschriftungen.
// Aufruf: node lake-effect-snow/src/pruefen.js
const fs = require('fs'), path = require('path'), J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), LE = new Function(J('05-rechnen.js') + '\nreturn LE;')();
{ const w = {}; new Function('window', fs.readFileSync(path.join(__dirname, '..', 'seen-data.js'), 'utf8'))(w); LE.load(w.SEEN); }
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, E = o => Object.assign({}, LE.E0, o), J_ = o => LE.judge(E(o)), an = (f, p) => LE.snow(f, LE.PL[p][1], LE.PL[p][2]).r;
// Regel der 13 °C, Wachstum mit dem Unterschied, Deckel, Scherung, Eis
for (let tw = 0; tw <= 14; tw++) for (let t8 = -22; t8 <= 2; t8++) { const j = J_({ tw, t8 }); ok(tw - t8 >= 13 || j.k === 'none', `13 °C: ${tw} ${t8} ${j.k}`); if (tw - t8 >= 16 && tw >= 4) ok(j.k !== 'none', `genug Unterschied ${tw} ${t8}`); }
{ let v = 0; for (const t8 of [-5, -8, -11, -16]) { const t = J_({ t8 }).B.top; ok(t >= v, 'Obergrenze wächst ' + t8); v = t; } }
for (const inv of [600, 1220, 2134, 3000, 5200]) ok(J_({ inv }).B.top <= inv + 1, 'Inversion ist der Deckel ' + inv);
ok(J_({ shear: 10 }).k === 'single' && J_({ shear: 70 }).k === 'flurry', 'Scherung'); { const s = a => J_({ dir: 250, shear: a }).B.top * J_({ dir: 250, shear: a }).B.str; ok(s(45) <= s(10), 'Scherung 45 schwächt'); }
ok(J_({ ice: 0.98, tw: 0, t8: -18 }).k === 'none' && J_({ ice: 0.5 }).B.F < J_({ ice: 0 }).B.F, 'Eis verkürzt den Fetch');
// Fetch: am längsten entlang der Achse; Band entlang des Sees, Strassen quer dazu
ok(J_({ dir: 250 }).B.F > 300 && J_({ dir: 330 }).B.F < 130, 'Fetch'); for (const d of [240, 245, 250, 255]) ok(J_({ dir: d }).k === 'single', 'Einzelband ' + d); for (const d of [310, 320, 330, 340]) ok(LE.judge(E({ tw: 7, t8: -13, dir: d, inv: 3000 })).k === 'multi', 'Strassen ' + d);
// Lage des Bandes: dreht der Wind nach rechts, wandert es nach Süden
{ const f = d => LE.field(E({ dir: d })); ok(an(f(236), 'iag') > 4 && an(f(236), 'ham') < 1, '236 Niagara Falls'); ok(an(f(245), 'buf') > 8 && an(f(245), 'ham') < 1, '245 Flughafen'); ok(an(f(254), 'ham') > 8 && an(f(254), 'buf') < 1, '254 Hamburg'); }
for (const [k, v] of Object.entries({ band: 'single', rolls: 'multi', mild: 'none', shear: 'flurry', lid: 'none', frozen: 'none' })) ok(LE.judge(LE.CASES[k].e).k === v, 'Lage ' + k);
// Tag am Flughafen und METAR
for (let t = 0; t <= 14.001; t += 0.05) { const w = LE.wx(t), m = LE.metar(t); ok(w.gust > w.wind && w.Td <= w.T && w.vis >= 200, 'Wetter ' + t); ok(/^METAR KBUF 1[89]\d{4}Z \d{3}\d\dG\d\dKT (M?\d\/\d|\d+|1 1\/2)SM .*(FEW|SCT|BKN|VV)\d{3}.* M?\d\d\/M?\d\d A29\d\d$/.test(m), 'METAR ' + m); ok(!/TS/.test(m) || w.vis < 1000 && /\+TSSN/.test(m), 'TS ' + m); ok(LE.depthAt('buf', t) >= LE.depthAt('buf', t - 0.05) - 1e-9, 'Schneehöhe ' + t); }
ok(LE.wx(1.9).dry && LE.wx(1).vis > 15000 && LE.wx(4).vis < 400 && LE.wx(6).ts && LE.wx(10).dry, 'Ablauf des Tages'); ok(LE.depthAt('buf', 14) > 45, 'über einen halben Meter');
// Die vier Wege
for (const k in LE.WAYS) { const w = LE.WAYS[k]; ok(w.n && w.s && w.why, k); let a = LE.fly(k, 0); for (let p = 0.005; p <= 1; p += 0.005) { const b = LE.fly(k, p); let dh = Math.abs(b.hd - a.hd); dh = Math.min(dh, 2 * Math.PI - dh); ok(dh < 0.5 && Math.hypot(b.x - a.x, b.z - a.z) < 3 && b.ft > 590, `Weg ${k} ${p.toFixed(3)}`); a = b; } }
{ const g = LE.worst('go'), h = LE.worst('hold'), y = LE.worst('yyz'), r = LE.worst('roc'); ok(g.v < 400 && g.ice === 3 && g.r > 8, 'Landen im Band'); ok(h.end.vis > 15000 && h.r < 1, 'Warten'); ok(y.end.vis > 15000, 'Toronto'); ok(r.end.vis < 2500, 'Rochester'); const b = LE.fly('hold', 0.98), c = LE.fly('hold', 1); ok(Math.abs(c.ft - 742) < 2 && Math.hypot(c.x - LE.RW.t23[0], c.z - LE.RW.t23[1]) < 0.6 && Math.abs((b.hd * 180 / Math.PI + 360) % 360 - LE.RW.hdg) < 4, 'Landung auf Piste 23'); }
// Übungsfragen: vier verschiedene Antworten (mindestens drei), richtige Lösung, bekannte Ansicht
const VIEW = { lake: 'sat lake shore tug cut', field: 'ground field map', flight: 'map chase cockpit' }, r = LE.rng(7), seen = new Set();
for (let i = 0; i < 4000; i++) { const q = LE.question(r), v = q.v, m = v.e ? 'lake' : v.rt ? 'flight' : 'field'; ok(q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why, `Frage ${q.q} ${q.a}`); ok(VIEW[m].split(' ').includes(v.view), 'Ansicht ' + v.view); seen.add(q.q.slice(0, 14));
  if (v.e && /850 hPa at/.test(q.q)) ok(/^Yes/.test(q.a[q.c]) === v.e.tw - v.e.t8 >= 13, '13 °C ' + q.q); if (v.e && /wind is \d+°, the same/.test(q.q)) ok(/^One/.test(q.a[q.c]) === (LE.judge(E(v.e)).k === 'single'), 'Bild passt ' + q.q); }
ok(seen.size >= 9, 'Arten von Fragen ' + seen.size);
// Lektionen
const src = J('60-lektionen.js'), start = J('70-start.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), zw = (a, b) => v => +v >= a && +v <= b;
const VAL = { view: v => v, tw: zw(0, 14), t8: zw(-22, 2), dir: zw(225, 345), shear: zw(0, 80), inv: zw(2000, 18000), ice: zw(0, 100), case: v => LE.CASES[v], h: zw(0, 14), p: zw(0, 100), rt: v => LE.WAYS[v], tot: v => /^[01]$/.test(v), flow: v => /^[01]$/.test(v), tab: v => /^(lake|field|flight|practice)$/.test(v) };
ok(L.length === 25, 'Anzahl Lektionen ' + L.length); ok(fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').includes('25 lessons'), 'Zahl in der Beschreibung');
for (const l of L) {
  ok(l.s && l.b && l.x && l.acts.length > 1 && l.set.mode, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); ok(VIEW[l.set.mode].split(' ').includes(l.set.view), 'Ansicht ' + l.t);
  for (const [a, t] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); ok(t && VAL[k] && VAL[k](v), `Knopf ${a} in ${l.t}`); if (k === 'view') ok(VIEW[l.set.mode].split(' ').includes(v), `Ansicht ${a} in ${l.t}`); if (k === 'h') ok(l.set.mode === 'field', `Zeit in ${l.t}`); if (/^(p|rt)$/.test(k)) ok(l.set.mode === 'flight', `Flug in ${l.t}`); }
  for (const b of l.labels) ok(start.includes(`label('${b}'`), `Beschriftung ${b} in ${l.t}`);
}
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
