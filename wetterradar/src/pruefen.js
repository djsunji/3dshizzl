// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Faustformeln, Überstreichen, Bodenechos, Schatten, Gain, Turbulenz, Scherwind,
// Wege um die Gewitter, zufällige Felder, Übungsfragen und die Lektionen.
// Aufruf: node wetterradar/src/pruefen.js
const fs = require('fs'), path = require('path');
global.window = global; new Function(fs.readFileSync(path.join(__dirname, '..', '..', 'mindesthoehen', 'alpen-data.js'), 'utf8')).call(global);
if (!global.ALPEN) global.ALPEN = global.window.ALPEN;
const R = require('./js/05-rechnen.js'); let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : JSON.stringify(i)); } }
const near = (n, a, b, t) => check(n, Math.abs(a - b) <= t, [a, b]);
// Stellung auf dem Weg nach Norden: s in km ab Start
const RD = (scn, s, o) => Object.assign({ x: 0, z: R.Z0 - s, ft: 35000, hdg: 0, bank: 0, tilt: 0, auto: false, gain: 0, rng: 80, mode: 'wx', stab: true, cells: R.SCN[scn].cells }, o);
const SEE = (scn, id, s, o) => { const r = RD(scn, s, o), c = r.cells.find(q => q.id === id); return R.seen(R.scan(r), r, c); };
const ground = o => { const r = RD('clear', 0, o); let n = 0, k0 = 999, side = [0, 0]; R.scan(r).forEach((c, i) => c.B.forEach((b, k) => { if (b) { n++; k0 = Math.min(k0, k); if (i < 45) side[0]++; else if (i > 75) side[1]++; } })); return { n, nm: k0 / R.NB * r.rng, side }; };
// Faustformel 1° = 100 ft je NM, mit Erdkrümmung etwas darüber
for (const nm of [10, 20, 40]) for (const t of [-3, -1, 1, 3]) near('Strahlhöhe ' + nm + '/' + t, R.beamFt(35000, nm, t), 35000 + nm * t * 100, nm * Math.abs(t) * 8 + nm * nm * 1.1);
near('Breite', R.widthFt(40), 14000, 1);
// Tilt
check('zu hoch: nichts', SEE('soft', 'A', 0, { tilt: 0 }) === 0); { let p = 0; for (const t of [0, -0.5, -1, -2]) { const v = SEE('soft', 'A', 0, { tilt: t }); check('Farbe wächst beim Senken ' + t, v >= p, [v, p]); p = v; } check('Kern rot', p >= 3, p); }
check('Annäherung bei festem Tilt: Echo weg', SEE('low', 'A', 30, { tilt: -2 }) > 0 && SEE('low', 'A', 85, { tilt: -2 }) === 0 && SEE('low', 'A', 85, { tilt: -6 }) > 0); check('Autotilt sieht das tiefe Gewitter', SEE('low', 'A', 82, { auto: true, rng: 40 }) >= 2);
check('Obergrenze: Echo verschwindet', SEE('one', 'A', 0, { tilt: 1 }) > 0 && SEE('one', 'A', 0, { tilt: 2 }) === 0);
{ const a = ground({ tilt: -6 }), b = ground({ tilt: -3.5 }), c = ground({ tilt: -1.5 }); check('Bodenechos kommen näher', a.nm < b.nm && b.nm < c.nm && a.n > b.n && b.n > c.n, [a.nm, b.nm, c.nm]); check('AUTO ohne Boden', ground({ auto: true }).n === 0); }
for (const [rg, t] of [[160, -1.5], [80, -3.5], [40, -6]]) { const g = ground({ rng: rg, tilt: t }); check('Faustregel ' + rg + ' NM: Boden aussen', g.n > 0 && g.nm > rg * 0.4, g.nm); }
{ const g = ground({ ft: 25000, tilt: -1, bank: 25, stab: false }); check('ohne Lageausgleich nur rechts Boden', g.side[1] > 100 && g.side[0] < g.side[1] / 5, g.side); }
// Gain und Schatten
{ const g = v => SEE('field', 'B', 25, { tilt: -2.5, gain: v }); check('Gain', g(8) >= g(0) && g(0) > g(-8) && g(-8) > g(-14), [g(8), g(0), g(-8), g(-14)]); }
check('B im Schatten von A', SEE('hide', 'B', 20, { tilt: -3 }) === 0 && SEE('hide', 'A', 20, { tilt: -3 }) >= 3); check('B ohne A sichtbar', (() => { const r = RD('hide', 20, { tilt: -3 }), c = r.cells[1]; r.cells = [c]; return R.seen(R.scan(r), r, c) >= 2; })()); check('B von Osten sichtbar', SEE('hide', 'B', 62, { x: 35, tilt: -3 }) >= 3);
check('Eis kaum sichtbar', SEE('ice', 'A', 20, { tilt: 0 }) === 0 && SEE('ice', 'A', 20, { tilt: 0, gain: 8 }) > 0 && SEE('ice', 'A', 20, { tilt: -3.5 }) >= 2);
// Turbulenz nur mit Regen und bis 40 NM, MAP: Seen schwarz
{ const T = (s, o) => R.scan(RD('one', s, Object.assign({ mode: 'wxt' }, o))).some(c => c.C.includes(5)); check('Turbulenz nah', T(72, { rng: 40, tilt: -4 })); check('Turbulenz fern nicht', !T(12, { tilt: -2.5 })); }
// Scherwind (Grenzen nach Honeywell)
check('PWS', R.pws('app', 1.4, 0, 900) === 'warning' && R.pws('app', 2.5, 0, 900) === 'caution' && R.pws('dep', 2.8, 0, 0) === 'warning' && R.pws('app', 4.5, 0, 1400) === 'advisory' && !R.pws('app', 5.5, 0, 900) && !R.pws('app', 2, 0, 3000));
// Wege
{ const J = k => R.judge(R.SCN.wall.cells, R.ROUTES[k]()), w = J('west'), e = J('east'); check('Luvseite', w.d >= 20 && !w.anv && e.d < 20 && e.anv, [w.d, e.d]); }
{ const rn = R.rng(4711); for (let i = 0; i < 150; i++) { const L = R.randomField(rn); check('Feld', L.length >= 2 && L.every(c => Number.isFinite(c.x + c.z + c.r + c.top)) && R.freeWay(L, 21)); } }
// Fragen
{ const rn = R.rng(99); for (const t of ['beam', 'tilt', 'shadow', 'use']) for (let i = 0; i < 300; i++) { const q = R.makeQuestion(rn, t); check('Frage ' + t, q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why && !/NaN|undefined/.test(q.q + q.a + q.why), q); } }
// Lektionen
{ const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('const lessonItems')) + '; return LESSONS;')().filter(l => !l.g), V = ['over', 'side', 'top', 'storm', 'chase', 'pilot', 'nd', 'nose'];
  check('26 Lektionen', L.length === 26, L.length); for (const l of L) { check(l.t, l.b.startsWith('<p>') && l.x && l.acts.length > 1 && l.q.a.length === 4 && l.q.c === 0 && l.q.why && R.SCN[l.set.scn] && V.includes(l.set.view)); for (const [c, n] of l.acts) for (const p of c.split('|')) { const [k, v] = p.split(':'); check(l.t + ': ' + n, v !== undefined && (k !== 'view' || V.includes(v)) && (k !== 'scn' || R.SCN[v]) && (k !== 'rt' || R.ROUTES[v])); } } }
console.log(`${ok} Prüfungen gut, ${bad} Fehler`); process.exit(bad ? 1 : 0);
