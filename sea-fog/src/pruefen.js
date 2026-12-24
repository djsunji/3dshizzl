// Prüft den Rechenkern (05-rechnen.js) mit der echten Küste, die Übungsfragen sowie Lektionen, Knöpfe und Beschriftungen.
// Aufruf: node sea-fog/src/pruefen.js
const fs = require('fs'), path = require('path'), J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), SF = new Function(J('05-rechnen.js') + '\nreturn SF;')();
{ const w = {}; new Function('window', fs.readFileSync(path.join(__dirname, '..', 'schottland-data.js'), 'utf8'))(w); SF.load(w.KUESTE); }
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, E = o => Object.assign({}, SF.E0, o), J_ = o => SF.judge(E(o)), NEBEL = /^(coast|inland)$/;
// Taupunkt gegen Meer: ohne Überschuss nie Nebel, mit genug Überschuss, Seewind und mässigem Wind immer
for (let ts = 4; ts <= 16; ts++) for (let td = -4; td <= 20; td++) { const j = J_({ ts, td, ta: Math.max(td, ts) + 3 }); if (td <= ts) ok(!NEBEL.test(j.k), `trocken: ${ts} ${td} ${j.k}`); if (td >= ts + 3) ok(NEBEL.test(j.k), `feucht: ${ts} ${td} ${j.k}`); }
// Windrichtung, Windstille, starker Wind, Sonne
for (let dir = 0; dir < 360; dir += 5) { const j = J_({ dir }); if (!SF.onshore(dir)) ok(j.k === 'sea' && j.b.vis > 5000, 'Wind vom Land ' + dir); else ok(j.k !== 'sea', 'Wind vom Meer ' + dir); }
ok(J_({ v: 0 }).k === 'calm' && J_({ v: 30 }).k === 'stratus' && J_({ v: 14 }).k !== 'stratus', 'Windstärke'); { let v = 1e9; for (const heat of [0, 0.3, 0.6, 1]) { const u = SF.dirV(115); let k = 0; for (let a = 0; a < 40; a += 1) if (SF.trace(E({ heat }), a * u[0], a * u[1]).a > 0.4) k = a; ok(k <= v, 'mehr Sonne, weniger weit ' + heat); v = k; } }
{ let t = 99; for (const s of [120, 90, 60, 30, 5]) { let q; SF.trace(SF.E0, SF.PL.bea[1], SF.PL.bea[2], (r, z) => { if (q === undefined && r <= s) q = z.T; }); ok(q <= t + 1e-9, 'kühlt unterwegs ab ' + s); t = q; } }
ok(SF.trace(SF.CASES.smoke.e, 12, 5.2).smoke && !SF.trace(SF.E0, 12, 5.2).smoke, 'Seerauch'); for (const [k, v] of Object.entries({ haar: 'coast', night: 'inland', dry: 'none', off: 'sea', strong: 'stratus', smoke: 'smoke' })) ok(SF.judge(SF.CASES[k].e).k === v, 'Lage ' + k);
// Tag am Flughafen und METAR
for (let t = SF.T0; t <= SF.T1 + 0.001; t += 0.05) { const w = SF.wx(t), m = SF.metar(t); ok(w.Td <= w.T + 1e-6 && w.vis >= 150, 'Wetter ' + t); ok(/^METAR EGPD 15\d{4}Z \d{3}\d\dKT (CAVOK|\d{4}( R16\/\d{4})?( FG| BR)?( (OVC|BKN)\d{3}| NSC)) \d\d\/\d\d Q1026$/.test(m), 'METAR ' + m); ok((w.vis < 1000) === / FG/.test(m) || w.vis > 990, 'FG ' + m); }
ok(SF.wx(5).vis < 1000 && SF.wx(8).base !== null && SF.wx(8).vis > 5000 && SF.wx(12).base === null && SF.wx(12).vis >= 10000 && SF.wx(13.4).vis >= 10000 && SF.wx(14).vis < 1000 && SF.wx(17).vis < 1000 && SF.wx(20).vis < 1000, 'Ablauf des Tages'); ok(SF.wx(13.35).T - SF.wx(14).T > 4, 'Temperatursturz'); ok(SF.wx(12, 'lh').vis > 3000 && SF.wx(13.4, 'lh').vis < 1000, 'Leuchtturm');
for (let t = 14; t <= 17; t += 0.1) { ok(SF.rvr(SF.wx(t).vis) < 550, 'RVR ' + t); ok(SF.wx(t, 'inv').vis >= 10000, 'Inverness ' + t); }
// Die vier Wege
for (const k in SF.WAYS) { const w = SF.WAYS[k]; ok(w.n && w.s && w.why, k); let a = SF.fly(k, 0); for (let p = 0.005; p <= 1; p += 0.005) { const b = SF.fly(k, p); let dh = Math.abs(b.hd - a.hd); dh = Math.min(dh, 2 * Math.PI - dh); ok(dh < 0.5 && Math.hypot(b.x - a.x, b.z - a.z) < 4, `Weg ${k} ${p.toFixed(3)} ${dh.toFixed(2)} ${Math.hypot(b.x - a.x, b.z - a.z).toFixed(1)}`); a = b; } const z = SF.ende(k); ok(w.ok === (z.vis > 5000 && z.base === null), 'Ausgang ' + k); }
for (const k of ['go', 'hold']) { let m = 1e9; for (let p = 0; p <= 1; p += 0.002) m = Math.min(m, SF.fly(k, p).ft); ok(m > SF.RW.el / 0.3048 + 900, `nicht unter 1000 ft ${k} ${m}`); }
// Übungsfragen: vier verschiedene Antworten, richtige Lösung, bekannte Ansicht
const VIEW = { coast: 'sat coast city beach cut', day: 'ground field beach map', flight: 'map chase cockpit' }, r = SF.rng(7), seen = new Set();
for (let i = 0; i < 4000; i++) { const q = SF.question(r), v = q.v, m = v.e ? 'coast' : v.rt ? 'flight' : 'day'; ok(q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.why, `Frage ${q.q} ${q.a}`); ok(VIEW[m].split(' ').includes(v.view), 'Ansicht ' + v.view); seen.add(q.q.slice(0, 14)); }
ok(seen.size >= 9, 'Arten von Fragen ' + seen.size);
// Lektionen
const src = J('60-lektionen.js'), start = J('70-start.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), zw = (a, b) => v => +v >= a && +v <= b;
const VAL = { view: v => v, ts: zw(4, 16), ta: zw(-12, 26), td: zw(-14, 22), dir: zw(0, 355), v: zw(0, 35), heat: zw(0, 100), case: v => SF.CASES[v], h: zw(SF.T0, SF.T1), p: zw(0, 100), rt: v => SF.WAYS[v], sst: v => /^[01]$/.test(v), flow: v => /^[01]$/.test(v), tab: v => /^(coast|day|flight|practice)$/.test(v) };
ok(L.length === 23, 'Anzahl Lektionen ' + L.length); ok(fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').includes('23 lessons'), 'Zahl in der Beschreibung');
for (const l of L) {
  ok(l.s && l.b && l.x && l.acts.length > 1 && l.set.mode, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); ok(VIEW[l.set.mode].split(' ').includes(l.set.view), 'Ansicht ' + l.t);
  for (const [a, t] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); ok(t && VAL[k] && VAL[k](v), `Knopf ${a} in ${l.t}`); if (k === 'view') ok(VIEW[l.set.mode].split(' ').includes(v), `Ansicht ${a} in ${l.t}`); if (k === 'h') ok(l.set.mode === 'day', `Zeit in ${l.t}`); if (/^(p|rt)$/.test(k)) ok(l.set.mode === 'flight', `Flug in ${l.t}`); }
  for (const b of l.labels) ok(start.includes(`label('${b}'`), `Beschriftung ${b} in ${l.t}`);
}
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
