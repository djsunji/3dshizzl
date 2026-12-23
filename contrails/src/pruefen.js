// Prüft den Rechenkern (05-rechnen.js) gegen Sättigungstabellen, bekannte Grenztemperaturen und einfache Regeln sowie die Lektionen.
// Aufruf: node contrails/src/pruefen.js
const fs = require('fs'), path = require('path'), C = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
// Atmosphäre und Sättigung (Murphy und Koop 2005)
near(C.isaT(30000), -44.4, 0.1, 'ISA FL 300'); near(C.press(30000), 30090, 60, 'Druck FL 300'); near(C.press(39000), 19677, 60, 'Druck FL 390');
near(C.eI(-40), 12.84, 0.05, 'Eis −40'); near(C.eW(-40), 19.0, 0.3, 'Wasser −40'); near(C.eI(0), 611.15, 0.5, 'Eis 0'); near(C.eW(0), 611.2, 1, 'Wasser 0');
for (let t = -70; t < 0; t++) { ok(C.eI(t) < C.eW(t), 'Eis unter Wasser ' + t); ok(C.eI(t + 1) > C.eI(t) && C.eW(t + 1) > C.eW(t), 'steigend ' + t); near(C.rhI(t, C.rhW(t, 80)), 80, 1e-6, 'Umrechnung ' + t); }
near(C.rhW(-55, 100), 60, 2, '100 % über Eis bei −55 °C');
// Schmidt und Appleman: Grenze steigt mit Druck, Feuchte und Wirkungsgrad; mit Wasserstoff am wärmsten
for (let fl = 200; fl <= 420; fl += 10) for (const rh of [0, 30, 60, 90, 100, 130]) {
  const a = C.tCrit(fl * 100, rh, 0.36, 'jet'), w = `FL ${fl} RHi ${rh}`; ok(a > -62 && a < -36, 'Bereich ' + w + ' ' + a); ok(C.tCrit(fl * 100 + 1000, rh, 0.36, 'jet') < a, 'Höhe ' + w); ok(C.tCrit(fl * 100, rh, 0.24, 'jet') < a, 'Wirkungsgrad ' + w);
  if (rh < 130) ok(C.tCrit(fl * 100, rh + 10, 0.36, 'jet') >= a, 'Feuchte ' + w); ok(C.tCrit(fl * 100, rh, 0.36, 'h2') > C.tCrit(fl * 100, rh, 0.36, 'saf') && C.tCrit(fl * 100, rh, 0.36, 'saf') > a, 'Treibstoff ' + w);
}
// Zustand: Lücke, Lebensdauer, Art des Streifens
for (let t = -70; t <= -30; t += 2) for (const rh of [10, 40, 70, 99, 100, 125]) for (const ac of ['a321', 'b732', 'b748']) for (const fuel of ['jet', 'saf', 'h2']) {
  const s = C.state({ fl: 360, t, rhi: rh, ac, fuel }), w = [t, rh, ac, fuel].join(); ok(s.kind === (t >= s.tc ? 'none' : rh >= 100 ? 'long' : 'short'), 'Art ' + w); ok(s.rhw <= 100.01, 'Feuchte über Wasser ' + w);
  if (s.forms) { ok(s.gap > 5 && (s.gap < 200 || s.tc - t < 3), 'Lücke ' + w + ' ' + s.gap); const p = C.parcel(s.on, s); near(p.rw, 100, 2, 'Sättigung am Anfang ' + w); ok(C.parcel(s.on * 0.7, s).rw < 100, 'davor trocken ' + w); if (!s.persists) ok(s.life > 0 && s.life < 260, 'Leben ' + w); }
}
{ let g = 0; for (let t = -70; t < -50; t++) { const s = C.state({ fl: 370, t, rhi: 60 }); ok(s.gap > g, 'Lücke wächst mit der Wärme ' + t); g = s.gap; } }
// Lebenslauf: stetig, Sinken 300 bis 500 m höchstens, Tempo um 2 m/s
for (let a = 1; a < 18000; a *= 1.05) { ok(C.sink(a * 1.05) >= C.sink(a) && C.width(a * 1.05) >= C.width(a) && C.depth(a * 1.05) >= C.depth(a), 'wächst ' + a); ok(C.width(a * 1.05) / C.width(a) < 1.35, 'Sprung in der Breite ' + a); }
near(C.sink(100) - C.sink(50), 90, 15, 'Sinken 2 m/s'); near(C.width(3600), 6300, 400, 'Breite nach 1 h');
// Strahlung: nachts immer wärmend, mittags über dunklem Land kühlend, über Schnee und Nebel wärmend, im Tagesmittel wärmend
for (const g in C.GND) for (const tau of [0.1, 0.3, 0.6]) { for (const h of [0, 3, 21]) { const f = C.forcing(h, g, tau); ok(f.sw === 0 && f.net > 0, 'Nacht ' + g + tau + h); } const m = C.forcing(12, g, tau); ok(m.sw < 0 && m.lw > 0, 'Vorzeichen ' + g); ok(g === 'land' ? m.net < 0 : m.net > 0, 'Mittag ' + g + tau); ok(C.dayMean(g, tau).net > 0, 'Tagesmittel ' + g + tau); }
// Strecke: geplant lang, gemischt fast nichts und billiger als ganz tief; nachts lohnt es sich, am Tag nicht
const P0 = C.plan([360, 360, 360, 360, 360, 360], false, 'jet'), P1 = C.plan([320, 320, 320, 320, 320, 320], false, 'jet'), P2 = C.plan([360, 340, 340, 340, 340, 360], false, 'jet'), D0 = C.plan([360, 360, 360, 360, 360, 360], true, 'jet'), D2 = C.plan([360, 340, 340, 340, 340, 360], true, 'jet');
ok(P0.km > 250 && P0.extra === 0, 'geplant'); ok(P1.km === 0 && P1.extra > 3 * P2.extra, 'ganz tief'); ok(P2.km < 20, 'gemischt'); ok(P0.eCon + P0.eCo2 > P2.eCon + P2.eCo2, 'Nacht'); ok(D0.eCon + D0.eCo2 < D2.eCon + D2.eCo2, 'Tag');
for (let x = 0; x < C.ROUTE.L; x += 4) ok(Math.abs(C.flAt(x + 4, [360, 340, 340, 380, 360, 400]) - C.flAt(x, [360, 340, 340, 380, 360, 400])) < 14, 'Flugweg springt bei ' + x);
// Lektionen: vollständig, vier verschiedene Antworten, Beschriftungen und Knöpfe bekannt
const J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = J('60-lektionen.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), start = J('70-start.js');
ok(L.length === 24, 'Anzahl Lektionen'); const KEYS = ['ac', 'view', 'dev', 't', 'fl', 'rhi', 'tab', 'sky', 'gnd', 'card', 'pre', 'day', 'fuel'], VIEW = { form: 'side engine behind wide ground', life: 'side cross above ground', climate: 'side above', avoid: 'side chase above' };
for (const l of L) { ok(l.s && l.b && l.x && l.acts.length > 1 && l.set.mode && l.labels.length, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); ok(VIEW[l.set.mode].split(' ').includes(l.set.view), 'Ansicht ' + l.t);
  for (const [g] of l.acts) { const [k, v] = g.split(':'); ok(KEYS.includes(k), 'Knopf ' + g); if (k === 'view') ok(VIEW[l.set.mode].split(' ').includes(v), 'Ansicht ' + g); if (k === 't') ok(+v >= 0 && +v <= 100, 'Zeit ' + g); } for (const b of l.labels) ok(start.includes(`'${b}`), 'Beschriftung ' + b); }
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
