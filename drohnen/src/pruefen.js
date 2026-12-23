// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Orte, Regeln am Ort, alle Flugwege auf stetigen Verlauf und glaubhafte
// Geschwindigkeit, Bewilligungen, Abstände der Begegnungen sowie Lektionen und Fragen.
// Aufruf: node drohnen/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { UA, SC, check: ort } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const D = (a, b) => Math.hypot(a.x - b.x, a.h - b.h, a.z - b.z);

// Orte und Zahlen
check('Feld über 5 km', R.rwyDist(R.FELD.x, R.FELD.z) > 5000); check('Hügel', Math.abs(R.hAt(R.HUEGEL.x, R.HUEGEL.z) - 118) < 8, R.hAt(R.HUEGEL.x, R.HUEGEL.z)); check('Ebene am Flughafen', R.hAt(-4000, 1700) === 0); check('U-space in der CTR', R.US.x0 > R.CTR.x0 && R.US.x1 < R.CTR.x1);
check('Gleitweg 120 m bei 2,29 km', Math.abs(R.gpH(R.RW.aim + 2290) - 120) < 0.1); check('Gleitweg 4 km', Math.abs(R.gpH(R.RW.aim + 4000) - 210) < 1); check('2,4 kJ', Math.abs(R.kj(0.915, 140 * R.KT) - 2.37) < 0.02); check('7,6 kJ', Math.abs(R.kj(0.915, 250 * R.KT) - 7.57) < 0.02); check('5 Bogenminuten bei 340 m', Math.abs(R.arcmin(0.5, 340) - 5) < 0.1);
// Klassen
for (const [k, lim] of [['mini', 250], ['air3', 900], ['m3e', 4000], ['m350', 25000]]) check('Klasse ' + k, UA[k].g < lim);
// Regeln am Ort: Raster über die ganze Karte
for (let x = -11000; x <= 9000; x += 500) for (let z = -4000; z <= 7500; z += 500) for (const ty of ['mini', 'air3', 'm3e', 'm350']) for (const h of [40, 120, 130]) {
  const c = ort(ty, x, z, h), g = UA[ty].g >= 250, n = [ty, x, z, h].join('/'); if (h > 120) check(n + ' über 120 m', c.res === 'no'); else if (R.inBox(R.PLATZ, x, z)) check(n + ' Flugplatz', c.res !== 'ok'); else if (R.rwyDist(x, z) <= 5000 && g) check(n + ' 5 km', c.res !== 'ok');
  if (R.inBox(R.US, x, z) && h <= 150) check(n + ' U-space', c.us && c.res !== 'ok'); if (ty === 'mini' && h <= 120 && !R.inBox(R.PLATZ, x, z) && !c.us) check(n + ' Mini frei', c.res === 'ok', c.res);
}
// Alle Szenen: Zahlen, Sprünge, Geschwindigkeit, Boden
for (const id in SC) for (const op of SC[id].ops || ['']) { const F = SC[id].mk(op, { me: { ty: 'air3', x: 0, z: 2000, h: 50 } }), dur = SC[id].dur;
  for (const a of F.act) { if (!a.f) continue; let p = a.f(0), v = 0; for (let t = 0.25; t <= dur; t += 0.25) { const q = a.f(t); check(id + op + a.id + ' Zahl', isFinite(q.x + q.h + q.z)); v = Math.max(v, D(p, q) / 0.25); check(id + op + a.id + ' nicht im Boden', q.h > R.hAt(q.x, q.z) - 0.3, t + ': ' + q.h); p = q; }
    const lim = a.ty === 'a321' ? 125 : a.ty === 'h145' ? 75 : a.ty === 'car' ? 20 : id === 'sight' ? 31 : id === 'final' ? 80 : 21; check(id + '/' + op + '/' + a.id + ' Geschwindigkeit', v < lim, v.toFixed(1)); }
  let l = -1; for (const e of F.ev.slice().sort((a, b) => a[0] - b[0])) { check(id + op + ' Ansage', e[0] >= l && e[0] <= dur && e[2]); l = e[0]; } }
// Bewilligung
check('gleiche Zeit: Konflikt', !R.antrag(0, 90).ok); check('3 Minuten später: frei', R.antrag(180, 90).ok); check('45 m tiefer: frei', R.antrag(0, 45).ok); check('Polizei: Vorrang', R.antrag(0, 90, true).ok && !!R.antrag(0, 90, true).c);
for (let dt = 0; dt <= 240; dt += 20) for (let h = 30; h <= 120; h += 5) { const A = R.antrag(dt, h); if (!A.ok) continue; const f = R.weg(R.M2K), g = R.weg(A.KB); let m = 1e9; for (let t = 0; t < 520; t++) if (f(t).h > 40 && g(t).h > 20) m = Math.min(m, D(f(t), g(t))); check('bewilligt heisst getrennt ' + dt + '/' + h, m > 25, m); }
// Begegnungen
const sep = (id, op, a, b) => { const F = SC[id].mk(op, {}), A = F.act.find(q => q.id === a), B = F.act.find(q => q.id === b); let m = 1e9; for (let t = 0; t <= SC[id].dur; t += 0.05) m = Math.min(m, D(A.f(t), B.f(t))); return m; };
check('ausgewichen', sep('yield', 'yes', 'd', 'h145') > 70); check('nicht ausgewichen', sep('yield', 'no', 'd', 'h145') < 12); check('Zusammenstoss', sep('final', '2.3', 'd', 'a321') < 17); check('90 m darüber', Math.abs(sep('final', '4', 'd', 'a321') - 90) < 3); check('Verkehrsinfo hilft', sep('traffic', 'act', 'd', 'h145') > sep('traffic', 'ignore', 'd', 'h145') + 20);
{ const F = SC.conf.mk('gust', {}), m = F.act[0]; let q = 0; for (let t = 0; t < SC.conf.dur; t++) q = Math.max(q, m.f(t).dev || 0); check('Böe verlässt das Volumen', q > R.HALB * 2); }
// Lektionen und Fragen
{ const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), a = src.indexOf('const LESSONS'), c = { CV: k => `<canvas data-ch="${k}"></canvas>` }; vm.createContext(c);
  vm.runInContext(src.slice(a, src.indexOf('const lessonItems')).replace('const LESSONS', 'LESSONS'), c); const L = c.LESSONS.filter(l => !l.g); check('24 Lektionen', L.length === 24, L.length);
  L.forEach(l => { const s = l.set, S = SC[s.sc]; check(l.t + ' vollständig', l.s && l.b && l.x && l.acts.length > 1 && l.q); check(l.t + ' Frage', l.q.a.length >= 3 && new Set(l.q.a).size === l.q.a.length && l.q.c < l.q.a.length && l.q.why); check(l.t + ' Szene', S && (!s.op || S.ops.includes(s.op)));
    [...l.b.matchAll(/data-v="(\w+)"/g)].forEach(m => check(l.t + ' Wert ' + m[1], src.includes("case '" + m[1] + "'"))); l.acts.forEach(([q]) => { const [k, v] = q.split(/:(.*)/); check(l.t + ' Knopf ' + q, k === 'op' ? S.ops.includes(v) : k === 't' ? +v < S.dur : ['view', 'me', 'sw'].includes(k)); }); });
  const all = src + ['05-rechnen', '65-uebung', '70-start'].map(f => fs.readFileSync(path.join(__dirname, 'js', f + '.js'), 'utf8')).join('\n'); check('kein ß', !all.includes('\u00df')); check('keine Gedankenstriche', !/[\u2013\u2014]/.test(all.replace(/\/\/.*$/gm, ''))); }
for (const [q, a, w, s] of R.RULEQ) { const [id, op] = s.split(':'); check(q, a.length === 4 && new Set(a).size === 4 && w && SC[id] && (!op || op === 'id' || SC[id].ops.includes(op))); }
let sd = 7; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 400; i++) for (const f of [...R.CALCQ, R.whereQ]) { const q = f(rn); check('Rechenfrage ' + q.q, new Set(q.a).size === q.a.length && q.why && SC[q.sc.split(':')[0]], q.a.join('|')); }
console.log(ok + ' Prüfungen ok, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
