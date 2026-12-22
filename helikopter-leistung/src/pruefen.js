// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Grenzmassen, Steigsegmente, alle Starts und Landungen (Ort, Masse, Wetter,
// Ausfallzeit) auf stetigen Verlauf, Mindesthöhen und Aufsetzen, dazu Leistungsklasse 2 und 3 sowie Lektionen und Fragen.
// Aufruf: node helikopter-leistung/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), FT = 0.3048, KT = 0.514444;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }

// Leistung: Schweben braucht mehr als Reiseflug, Bodeneffekt hilft, Reihenfolge der Einmotoren-Stufen
for (const m of [3000, 3400, 3800]) for (const [pa, oat] of [[0, 15], [4000, 30], [8000, 15]]) {
  const H = R.HELI.h145, at = R.atmo(pa, oat), P = v => R.pLevel(H, at, m, v * KT, 0), n = m + '/' + pa;
  check('Schweben > 65 kt ' + n, P(0) > 1.3 * P(65)); check('Leistungsminimum ' + n, P(65) < P(20) && P(65) < P(120));
  check('Bodeneffekt ' + n, R.pLevel(H, at, m, 0, 0, 1) < P(0)); check('Stufen ' + n, R.pLim(H, at, 'o30') > R.pLim(H, at, 'o2') && R.pLim(H, at, 'o2') > R.pLim(H, at, 'oc'));
  check('IGE ≥ OGE ' + n, R.higeM(pa, oat) > R.hogeM(pa, oat));
}
// WAT: fällt mit Höhe und Temperatur, die Steigforderungen von CS-29 sind an der Grenze gerade erfüllt
for (const pa of [0, 2000, 4000, 6000, 8000]) for (let t = -10; t <= 40; t += 10) {
  const w = R.watM(pa, t).m; check('WAT im Rahmen', w > 3200 && w <= 3800, w); check('WAT Höhe', pa === 0 || w <= R.watM(pa - 2000, t).m + 1); check('WAT Temperatur', t === -10 || w <= R.watM(pa, t - 10).m + 1);
  check('1. Segment', R.seg1(w, pa, t) >= 99, R.seg1(w, pa, t)); check('2. Segment', R.seg2(w, pa, t) >= 149, R.seg2(w, pa, t));
}
// Flüge
function glatt(n, F) {
  let dx = 0, dh = 0, mn = 1e9; for (let i = 1; i < F.n; i++) { dx = Math.max(dx, Math.abs(F.X[i] - F.X[i - 1])); dh = Math.max(dh, Math.abs(F.H[i] - F.H[i - 1])); }
  for (let i = 0; i < F.n; i++) mn = Math.min(mn, F.H[i]); check(n + ' Zahlen', isFinite(dx) && isFinite(dh) && isFinite(mn)); check(n + ' Strecke stetig', dx < 3.3, dx); check(n + ' Höhe stetig', dh < 1.3, dh); return mn;
}
for (const site of ['field', 'pad', 'deck']) for (const [pa, oat] of [[0, 15], [2000, 25], [4000, 25]]) for (const mass of [3000, 3400, 3700]) for (const hw of [0, 15]) {
  if (mass > R.watM(pa, oat).m) continue; const b = { site, pa, oat, mass, hw }, n = [site, pa, oat, mass, hw].join('/'), N = R.flight(b); glatt(n + ' normal', N); check(n + ' TDP', N.tDP > 0 && N.fail !== 0);
  for (const f of [-3, -2, -1]) { const F = R.flight(Object.assign({ fail: f }, b)); glatt(n + ' Abbruch ' + f, F); check(n + ' Abbruch', F.mode === 'rej', F.mode); check(n + ' sanft', F.vTD < 2, F.vTD); check(n + ' auf der Fläche', site === 'field' ? F.rtodr < 380 : F.rtodr < 13, F.rtodr); }
  for (const f of [0, 1, 2]) {
    const F = R.flight(Object.assign({ fail: f }, b)); glatt(n + ' weiter ' + f, F); check(n + ' weiter', F.mode === 'go' && !F.crash, F.mode); // Hoch und schwer begrenzt am Waldlandeplatz das Hindernis die Masse stärker als WAT: dort zeigt die App weniger als 35 ft in Rot
    const eng = site === 'pad' && pa === 4000 && mass >= 3400 ? 30 : 35; F.clear.forEach(c => check(n + ' 35 ft über Hindernis', c === null || c >= eng * FT - 0.05, c));
    if (site === 'deck') check(n + ' Deckkante 15 ft', F.edge >= 15 * FT - 0.05, F.edge); else check(n + ' Mindesthöhe 15 ft', F.hMin >= 15 * FT - 0.05, F.hMin);
  }
  for (const f of [-2, -1, 0, 1]) { const F = R.flight(Object.assign({ op: 'ldg', fail: f }, b)); glatt(n + ' Landung ' + f, F); check(n + ' Landung', f < 0 ? F.mode === 'bal' : F.mode === 'oland', F.mode); if (f >= 0) check(n + ' Aufsetzen', F.vTD < 2, F.vTD); else check(n + ' Durchstarten frei', F.clear.every(c => c === null || c >= 35 * FT - 0.05), F.clear); }
}
// Wind verkürzt, Höhe verlängert
{ const r = o => R.flight(Object.assign({ mass: 3500, fail: -1 }, o)).rtodr; check('Gegenwind', r({ hw: 20 }) < r({ hw: 10 }) && r({ hw: 10 }) < r({})); check('Dichtehöhe', r({ pa: 6000, oat: 30 }) > r({})); }
// Klasse 2: im roten Teil hart, danach sicher
for (const [mass, pa, oat] of [[3700, 0, 25], [3800, 2000, 30]]) { const o = { site: 'deck', cls: 2, mass, pa, oat }, C = R.classPoints(o); check('Exposition', C.tD > C.tB && C.tD - C.tB < 9, C.tD - C.tB); const F = R.flight(Object.assign({ failT: C.tD + 0.5 }, o)); check('nach DPATO', F.mode === 'go' && !F.crash, F.mode); const E = R.flight(Object.assign({ failT: (C.tB + C.tD) / 2 }, o)); check('Exposition nicht sicher', E.mode === 'forced', E.mode); }
// Klasse 3: genug Höhe = weich, im Meidbereich = hart
{ const F = R.flight({ heli: 'h125', cls: 3, mass: 2200, failT: 40 }); glatt('Autorotation', F); check('Autorotation weich', F.vTD < 1.5, F.vTD); check('Meidbereich', R.hvIn(5, 150, 2200) && !R.hvIn(65, 150, 2200) && !R.hvIn(5, 700, 2200)); }
// Lektionen und Fragen
{ const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), a = src.indexOf('const LESSONS'), c = { CV: k => `<canvas data-ch="${k}"></canvas>` }; vm.createContext(c);
  vm.runInContext(src.slice(a, src.indexOf('const lessonItems')).replace('const LESSONS', 'LESSONS'), c); const L = c.LESSONS.filter(l => !l.g); check('20 Lektionen', L.length === 20, L.length);
  L.forEach(l => { check(l.t + ' vollständig', l.s && l.b && l.x && l.acts.length > 1 && l.q); check(l.t + ' Frage', l.q.a.length >= 3 && new Set(l.q.a).size === l.q.a.length && l.q.c < l.q.a.length && l.q.why); [...l.b.matchAll(/data-v="(\w+)"/g)].forEach(m => check(l.t + ' Wert ' + m[1], src.includes(`case '${m[1]}'`) || src.includes(`'${m[1]}'`))); });
  const all = src + fs.readFileSync(path.join(__dirname, 'js/65-uebung.js'), 'utf8'); check('kein ß', !all.includes('\u00df')); check('keine Gedankenstriche', !/[\u2013\u2014]/.test(all.replace(/\/\/.*$/gm, ''))); }
console.log(ok + ' Prüfungen ok, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
