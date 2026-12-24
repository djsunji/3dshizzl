// Prüfungen ohne Browser: Rechnung, Werkstatt-Aufträge, Lektionen, Übungsfragen und die gebaute Seite.
// Aufruf: node rotor-balance/src/pruefen.js
const fs = require('fs'), path = require('path'), hier = __dirname, repo = path.join(hier, '..', '..');
const lies = f => fs.readFileSync(f, 'utf8'), js = f => lies(path.join(hier, 'js', f));
let n = 0, schlecht = 0; const ok = (c, t) => { n++; if (!c) { schlecht++; console.log('FEHLER', t); } }, nah = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b}`);
const rechnen = lies(path.join(repo, 'rotorkoepfe', 'src', 'js', '05-rechnen.js')).replace(/\nif \(typeof module[^\n]*/, '') + '\n' + js('06-unwucht.js');
const R = new Function(rechnen + '\nreturn { HD, BX, KEYS_B, neuSt, kLat, latZ, vertZ, len, bahn, split, tilger, auftrag, rat, inOrdnung, uhrLat, cpm, hzOf, nrev, autoNr, flatMm, summeN };')();
let saat = 7; const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };

// Rechnung
nah(R.cpm(R.HD.r44), 408, 6, 'R44 Drehzahl'); nah(R.cpm(R.HD.uh60), 258, 3, 'UH-60 Drehzahl'); nah(3 * R.flatMm(R.HD.r44), 6.35, 0.01, 'R44: halbe Umdrehung der Steuerstange = ¼ Zoll');
for (const k of R.KEYS_B) {
  const H = R.HD[k], st = R.neuSt(H), mit = o => Object.assign({}, R.neuSt(H), o), eins = (j, x) => st.w.map((_, i) => i === j ? x : 0);
  ok(R.len(R.latZ(H, st, 0)) < 1e-9 && R.len(R.vertZ(H, st, 100)) < 1e-9 && R.split(R.bahn(H, st, 100)) < 1e-9, k + ': gesunder Rotor ohne 1/rev');
  const a = R.len(R.latZ(H, mit({ fm: eins(0, 10) }), 0)), b = R.len(R.latZ(H, mit({ fm: eins(0, 20) }), 0)); nah(b, 2 * a, 1e-9, k + ': doppelte Masse, doppelter Ausschlag');
  ok(R.len(R.latZ(H, mit({ fm: st.w.map(() => 25) }), 0)) < 1e-9, k + ': gleiches Gewicht an allen Blättern hebt sich auf');
  nah(R.autoNr(H, mit({ pl: st.pl.map(() => 6) })), 96.5, 0.3, k + ': eine Umdrehung länger, Autorotationsdrehzahl'); ok(R.split(R.bahn(H, mit({ pl: st.pl.map(() => 6) }), 60)) < 1e-9, k + ': alle Stangen gleich lassen die Bahn');
  ok(R.split(R.bahn(H, mit({ fc: eins(0, 20) }), 0)) < 1e-9 && R.split(R.bahn(H, mit({ fc: eins(0, 20) }), 100)) > 15, k + ': steigendes Blatt erst mit Fahrt');
  let gut = 0, fertig = 0; for (let i = 0; i < 300; i++) { const s0 = R.auftrag(H, k, zufall), r = R.rat(H, s0); let s = Object.assign({}, s0, r); for (let j = 0; j < 2; j++) { const q = R.rat(H, s); s = Object.assign({}, s, { w: q.w, ch: q.ch }); } if (R.inOrdnung(H, s)) gut++; if (R.inOrdnung(H, s0)) fertig++; }
  ok(gut === 300, `${k}: ${gut} von 300 Aufträgen lösbar`); ok(fertig === 0, `${k}: ${fertig} Aufträge schon am Anfang gut`);
}
nah(R.tilger('pendulum', 0.95), R.tilger('pendulum', 1.05), 0.01, 'Pendeltilger bleibt abgestimmt'); ok(R.tilger('spring', 1.05) > 1 && R.tilger('spring', 1) < 0.5, 'Federtilger nur bei einer Drehzahl');

// Lektionen
const LT = js('60-lektionen.js'), L = new Function(LT.slice(0, LT.indexOf('const lessonItems')) + '\nreturn LESSONS;')(), items = L.filter(l => !l.g), zeichen = js('42-zeichen.js'), dia = js('50-diagramme.js'), start = js('70-start.js');
const FAELLE = new Set([...LT.slice(LT.indexOf('function act(')).matchAll(/case '(\w+)'/g)].map(m => m[1])), WERTE = new Set([...LT.slice(LT.indexOf('function lesVal'), LT.indexOf('function lesAfter')).matchAll(/case '(\w+)'/g)].map(m => m[1])), VIEWS = ['heli', 'cabin', 'edge', 'tips', 'blade', 'head', 'top'], FEHLER = ['clean', 'mass', 'track', 'climb', 'tail', 'both', 'ice', 'chord', 'heavy1'];
ok(items.length === 24, 'Zahl der Lektionen'); ok(new Set(items.map(l => l.t)).size === items.length, 'Titel doppelt');
for (const l of items) {
  ok(l.t && l.s && l.b && l.x && l.acts && l.acts.length > 1, l.t + ': unvollständig'); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, l.t + ': Frage'); ok(VIEWS.includes(l.set.view) && FEHLER.includes(l.set.fault) && R.HD[l.set.head], l.t + ': Einstellung');
  for (const [c] of l.acts) { const [k, v] = c.split(':'); ok(FAELLE.has(k), `${l.t}: Knopf ${c}`); if (k === 'view') ok(VIEWS.includes(v), c); if (k === 'fault') ok(FEHLER.includes(v.split(',')[0]), c); }
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(WERTE.has(m[1]), `${l.t}: Wert ${m[1]}`); for (const m of l.b.matchAll(/data-ch="(\w+)"/g)) ok(new RegExp('\\b' + m[1] + '[:(]').test(dia), `${l.t}: Diagramm ${m[1]}`);
  for (const s of l.labels) ok(/^Blade \d$|^\d+$/.test(s) || zeichen.includes(`'${s}'`), `${l.t}: Schild ${s}`);
}

// Übungsfragen
const U = js('65-uebung.js'), F = new Function('KEYS_B', 'fmt', 'pick', 'const BC = [];\n' + U.slice(U.indexOf('const FQ = {'), U.indexOf('function fehlerFrage')) + '\nreturn { FQ, RULES, CALC };')(R.KEYS_B, x => Math.round(x).toLocaleString('en-US'), a => a[(zufall() * a.length) | 0]);
for (const [q, a, why, set] of F.RULES) ok(a.length === 4 && new Set(a).size === 4 && why && VIEWS.includes(set.view) && FEHLER.includes(set.fault), q);
for (const f of F.CALC) for (let i = 0; i < 80; i++) { const q = f(); ok(q.a.length === 4 && new Set(q.a).size === 4, q.q + ' ' + q.a); ok(q.why.includes(q.a[0].replace(/^Blade.*/, 'other two')) || /Blade/.test(q.a[0]), q.q + ': Lösung fehlt in der Erklärung'); }
for (const k in F.FQ) ok(FEHLER.includes(k) && start.includes(`'${k}'`), 'Fehlerbild ' + k);

// Gebaute Seite
const html = lies(path.join(hier, '..', 'index.html')), ids = new Set([...html.matchAll(/id="([\w-]+)"/g)].map(m => m[1]));
for (const f of ['65-uebung.js', '70-start.js']) for (const m of js(f).matchAll(/\$\('#([\w-]+)'\)/g)) ok(ids.has(m[1]), `${f}: #${m[1]} fehlt auf der Seite`);
ok(!/\/\*(RAHMEN|JS|HELIS|BASECSS)\*\//.test(html), 'Platzhalter offen');
console.log(`${n} Prüfungen, ${schlecht} Fehler`); process.exit(schlecht ? 1 : 0);
