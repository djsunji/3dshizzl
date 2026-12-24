// Prüft den Rechenkern (05-rechnen.js) gegen Werte aus der Literatur sowie Lektionen, Knöpfe, Ansichten und Beschriftungen.
// Aufruf: node ice-fog/src/pruefen.js
const fs = require('fs'), path = require('path'), I = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
const J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
// Sättigung: über Eis immer weniger als über Wasser, 0,1 g/m³ bei −40 °C, 17 g/m³ bei 20 °C
near(I.eW(0), 611.2, 0.1, 'Druck bei 0 °C'); near(I.capI(-40), 0.12, 0.02, 'Dampf bei −40 °C'); near(I.capW(20), 17.3, 0.3, 'Dampf bei 20 °C'); for (let t = -60; t < 0; t += 0.5) { ok(I.eI(t) < I.eW(t), 'Eis unter Wasser ' + t); ok(I.capI(t) < I.capI(t + 0.5), 'mehr Dampf bei Wärme ' + t); }
// Abgas: Tröpfchen erst in grosser Kälte, Überschuss wächst mit der Kälte; Gefrieren zwischen −28 und −41 °C
near(I.tStart, -32.6, 1.5, 'Tröpfchen im Abgas ab'); for (let t = -55; t < -34; t++) ok(I.mixing(t).ex > 0, 'Mischung übersättigt ' + t); for (let t = -30; t < 0; t++) ok(I.mixing(t).ex < 0, 'Mischung bleibt klar ' + t); ok(I.pIce(-25) === 0 && I.pIce(-41) === 1 && I.pIce(-34) > 0.3 && I.pIce(-34) < 0.7, 'Gefrieren');
// Teilchen: gleiche Eismenge, zehnmal grösser = zehnmal mehr Sicht, tausendmal weniger Teilchen
{ const a = I.visOf(I.extOf(0.02, 5)), b = I.visOf(I.extOf(0.02, 50)); near(b / a, 10, 1e-6, 'Sicht mit der Grösse'); near(I.count(0.02, 5) / I.count(0.02, 50), 1000, 1e-6, 'Anzahl'); near(a, 598, 5, 'Sicht bei 5 µm'); }
// Nebel: Temperatur, Wind, Quellen, Inversion; Stadt dichter als Flugplatz
const vis = (o, k) => I.visOf(I.fog(Object.assign({ t: -42, wind: 0, k }, o)).ext); ok(vis({}, 1) < 60, 'Stadt unter 60 m'); ok(vis({}, 1 / 3) < 250, 'Flugplatz im Nebel'); ok(vis({ t: -25 }, 1) > 1e4, 'bei −25 °C kein Eisnebel'); ok(vis({ wind: 10 }, 1 / 3) > 5000, '10 kt räumt den Flugplatz'); ok(vis({ inv: false }, 1 / 3) > 1500, 'ohne Inversion dünn'); ok(vis({ src: [] }, 1) > 1e5, 'ohne Wasser kein Nebel');
for (let t = -50; t < -28; t++) for (let w = 0; w <= 12; w++) { ok(vis({ t, wind: w }, 1) <= vis({ t, wind: w }, 1 / 3) + 1e-9, 'Stadt dichter ' + [t, w]); if (w) ok(vis({ t, wind: w }, 1 / 3) >= vis({ t, wind: w - 1 }, 1 / 3) * 0.999, 'Wind bessert ' + [t, w]); }
// Start: Bewegung stetig, RVR fällt an TDZ und MID und erholt sich in Minuten (Bericht 1966: 5 bis 15 min)
for (let s = 1; s < 1200; s++) ok(I.posAt(s) >= I.posAt(s - 1), 'vorwärts ' + s); for (let x = 50; x < 3500; x += 50) near(I.posAt(I.passAt(x)), x, 1, 'Umkehrung ' + x);
for (const wind of [0, 2, 4]) for (const base of [0, 0.004]) { const R = I.series({ t: -42, wind, base }); ok(Math.min(...R[0]) < 400 && Math.min(...R[1]) < 550, 'RVR fällt ' + [wind, base]); ok(R[0][149] > Math.min(...R[0]) * 2, 'RVR erholt sich'); const a = I.ready({ t: -42, wind, base }, 400), b = I.ready({ t: -42, wind, base }, 550); ok(a > 60 && a < 900 && b >= a && b < 1200, 'Wartezeit ' + [wind, base, a, b]); }
ok(isNaN(I.ready({ t: -42, wind: 0, base: 0.02 }, 1000)), 'dichter Nebel: Minimum nie erreicht'); ok(Math.min(...I.series({ t: -20, wind: 0, base: 0 })[0]) > 2000, 'bei −20 °C keine Spur'); for (let v = 1; v < 200; v++) { const r = I.rvr(v / 1000); ok(r <= 2001 && r >= 49 && (r > 2000 || r < 50 || r % 25 === 0), 'RVR-Schritte ' + v); }
// Fälle: Wetter passt zu Temperatur, Sicht und Kürzel
ok(I.CASES.length === 8, 'acht Fälle'); for (const c of I.CASES) { ok(I.KIND[c.k] && c.why, 'Fall'); ok(c.k === 'ice' ? c.t <= -30 && c.vis < 1000 && c.wx === 'FG' : c.k === 'dust' ? c.t <= -10 && c.vis >= 1000 : c.k === 'frz' ? c.t < 0 && c.t > -30 && c.vis < 1000 && c.wx === 'FZFG' : c.vis >= 1000 && c.vis <= 5000 && c.wx === 'BR', 'Fall ' + c.why); }
// Lektionen: vollständig, vier verschiedene Antworten, Knöpfe, Ansichten und Beschriftungen bekannt
const src = J('60-lektionen.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES ')) + 'return LESSONS;')().filter(l => l.t), start = J('70-start.js'), VIEW = { field: 'over eye tower app town sun', takeoff: 'trail front eye tower', lab: 'side tilt', identify: 'sun eye tower' }, KN = ['ice', 'dust', 'frz', 'mist'];
ok(L.length === 23, 'Anzahl Lektionen ' + L.length); ok(fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').includes('23 lessons'), 'Zahl in der Beschreibung'); for (const m in VIEW) for (const v of VIEW[m].split(' ')) ok(start.includes(`['${v}', '`), 'Ansicht ' + v);
for (const l of L) {
  ok(l.s && l.b && l.x && l.acts.length && VIEW[l.set.mode], l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); if (l.set.view) ok(VIEW[l.set.mode].split(' ').includes(l.set.view), 'Ansicht ' + l.t); if (l.set.k) ok(KN.includes(l.set.k), 'Wetter ' + l.t);
  let mode = l.set.mode; for (const [a, t] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i), w = a.slice(i + 1); if (k === 'k') mode = 'field'; if (k === 'lab') mode = 'lab'; ok(t && { k: KN.includes(w), view: VIEW[mode].split(' ').includes(w), lab: ['size', 'light', 'mix'].includes(w), deg: +w >= -50 && +w <= 0, wind: +w >= 0 && +w <= 12, inv: /^[01]$/.test(w), night: /^[01]$/.test(w), src: I.SRC[w], base: ['none', 'thin', 'thick'].includes(w), min: [125, 400, 550].includes(+w), st: +w >= 0 && +w < 1200, r: +w >= 5 && +w <= 50, tab: VIEW[w] }[k], 'Knopf ' + l.t + ' ' + a); }
  for (const b of l.labels) ok(start.includes(`label('${b}'`) || I.SPOT.some(p => p[0] === b) || /^(1,125 particles|1 plate)$/.test(b), 'Beschriftung ' + b);
}
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
