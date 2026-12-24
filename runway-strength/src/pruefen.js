// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node runway-strength/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;

// ACR: Tabellenwerte der Hersteller an beiden Enden, dazwischen steigend, Rechenbeispiele aus dem Boeing-Dokument der 777-9
for (const k of R.ORDER) { const f = R.FLEET[k]; for (const t of ['F', 'R']) R.SUB.forEach((s, i) => { check(`${k} ${t}${s} voll`, R.acr(k, f.hi.m, t, s) === f.hi[t][i]); check(`${k} ${t}${s} leicht`, R.acr(k, f.lo.m, t, s) === f.lo[t][i]); if (i) check(`${k} ${t}${s} weicher Boden, höherer Wert`, f.hi[t][i] >= f.hi[t][i - 1]); let l = 0; for (let u = 0; u <= 1; u += 0.05) { const v = R.acrRaw(k, f.lo.m + (f.hi.m - f.lo.m) * u, t, s); check(`${k} ${t}${s} steigt`, v > l, v); l = v; } }); check(k + ': Lastanteil der Haupträder', near(f.w.reduce((a, w) => a + w[2], 0) * 2, 0.935, 0.02)); }
check('777-9 bei 283.5 t: F/B 490', near(R.acrRaw('b779', 283495, 'F', 'B'), 490, 1.5)); check('777-9 bei 283.5 t: R/B 718', near(R.acrRaw('b779', 283495, 'R', 'B'), 718, 1.5));
check('Räder', R.ORDER.map(k => R.FLEET[k].wheels).join() === '4,4,8,8,12,16,20', R.ORDER.map(k => R.FLEET[k].wheels)); check('Einzelrad: ACR 650 sind 32.5 t', R.dswl(650) === 32500);
// Vergleich mit dem Code
const p = o => Object.assign({ pcr: 740, type: 'F', sub: 'B', ty: 'W', ev: 'T' }, o); check('Code', R.code(p({ pcr: 760, type: 'R' })) === '760/R/B/W/T'); check('787-9 auf 740/F/B', R.check('b789', 255372, p()).v === 'ok'); check('787-9 auf 740/R/B', R.check('b789', 255372, p({ type: 'R' })).v === 'no'); check('gleich ist erlaubt', R.check('b789', 255372, p({ pcr: 660 })).v === 'ok'); check('10 % Überlast', R.check('b789', 255372, p({ pcr: 600 })).v === 'over'); check('mehr als 10 %', R.check('b789', 255372, p({ pcr: 590 })).v === 'no');
check('A350-900: X geht, Y nicht', R.check('a359', 280900, p({ pcr: 900, ty: 'X' })).v === 'ok' && R.check('a359', 280900, p({ pcr: 900, ty: 'Y' })).v === 'tyre'); const mm = R.maxMass('b779', 760, 'R', 'B'); check('Höchste Masse', R.acr('b779', mm, 'R', 'B') <= 760 && R.acr('b779', mm + 1000, 'R', 'B') >= 760 && near(mm, 294400, 300), mm); check('zu schwach für jede Masse', R.maxMass('a388', 300, 'R', 'D') === null);
// Druck im Boden: nimmt mit der Tiefe ab, oben Reifendruck, in jeder Tiefe kommt nahezu die ganze Last an (dicht unter der Oberfläche bis 8 % zu viel, Grenze der Näherung)
for (const t of ['F', 'R']) for (const s of R.SUB) { const L = R.layers(t, t === 'F' ? 1 : 0.4, s), w = [[0, 0, 25000, 1.5]]; let l = 1e9; for (let d = 0.002; d < 4; d += 0.05) { const v = R.stress(w, L, 0, d, 0); check(`Druck fällt ${t}${s}`, v < l, d); l = v; } }
{ const L = R.layers('F', 1, 'B'), w = [[0, 0, 25000, 1.5]]; check('oben Reifendruck', near(R.stress(w, L, 0, 0, 0), 1500, 5)); for (const d of [0.1, 0.5, 1.5, 3]) { let s = 0; for (let r = 0.005; r < 200; r *= 1.01) s += R.stress(w, L, r, d, 0) * 2 * Math.PI * r * r * 0.00995; check('ganze Last in ' + d + ' m', near(s / (25000 * R.G / 1000), 1, d < 0.3 ? 0.08 : 0.03), s); } }
check('dicker ist besser', R.subPeak(R.wheels('b779', 352441), R.layers('F', 1.6, 'B')) < R.subPeak(R.wheels('b779', 352441), R.layers('F', 0.6, 'B'))); check('Beton verteilt weiter', R.subPeak(R.wheels('b779', 352441), R.layers('R', 0.4, 'B')) < R.subPeak(R.wheels('b779', 352441), R.layers('F', 1, 'B')));
// Lebensdauer und Rollwege
check('20 Jahre ohne Überlast', near(R.lifeYears(0, 0.05), 20, 1e-9)); check('10 % auf 5 %: ein Jahr weniger', Math.round(R.lifeYears(0.1, 0.05)) === 19); check('50 %: 9 Jahre', Math.round(R.lifeYears(0.5, 0.05)) === 9); check('nass kürzer', R.lifeYears(0.1, 0.05, true) < 15); const rt = (k, r) => R.route(k, R.FLEET[k].hi.m, r); check('777-9 steht vor dem Vorfeld', rt('b779', 'a').stop === 2); check('787-9: A geht, B nicht', rt('b789', 'a').ok && rt('b789', 'b').stop === 1); check('A321neo überall ausser altem Vorfeld', rt('a321', 'a').ok && rt('a321', 'b').ok && !rt('a321', 'old').ok); check('737-200 überall', ['a', 'b', 'old'].every(r => rt('b732', r).ok));

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')(), names = [...st.matchAll(/label\('([^']+)'/g)].map(m => m[1].toLowerCase()).concat(Object.values(R.FIELD).map(f => f.n.toLowerCase())), keys = new Set([...st.slice(st.indexOf('function act('), st.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(m => m[1]));
check('21 Lektionen', L.length === 21, L.length);
for (const l of L) {
  check(l.t + ': vollständig', l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why); check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4); const m = l.set.mode; check(l.t + ': Ansicht', VIEWS[m] && VIEWS[m].some(x => x[0] === l.set.view), l.set.view);
  for (const n of l.labels) check(l.t + ': Schild ' + n, n === 'none' || names.some(x => x.startsWith(n.toLowerCase())));
  for (const [c] of l.acts) { const [k, v] = c.split(':'); check(l.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(l.t + ': Ansicht ' + v, VIEWS[m].some(x => x[0] === v)); }
  check(l.t + ': kein Gedankenstrich', !/[–—]/.test(JSON.stringify(l)));
}
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
