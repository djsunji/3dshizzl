// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node verdichter/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;
// Stufe: Dreiecke schliessen sich, der Winkel folgt dem Verhältnis von Luft zu Drehzahl
for (let u = 0.6; u <= 1.1; u += 0.1) for (let v = 0.5; v <= 1.5; v += 0.1) { const s = R.stage(u, v), n = 'Stufe ' + u.toFixed(1) + '/' + v.toFixed(1); check(n + ': Zahlen', [s.i, s.pr, s.w1, s.c2, s.p3].every(Number.isFinite)); check(n + ': w² = va² + (u − cu)²', near(s.w1, Math.hypot(s.Va, s.U - s.cu1), 0.5)); }
{ const d = R.stage(1, 1); check('Auslegung: Winkel 0°', near(d.i, 0, 0.1), d.i); check('gleicher Winkel bei gleichem Verhältnis', near(R.stage(0.7, 0.7).i, d.i, 0.1)); check('weniger Luft: steiler', R.stage(1, 0.85).i > d.i + 3); check('viel zu wenig Luft: Abriss, Druck fällt', R.stage(1, 0.62).sep > 0.5 && R.stage(1, 0.62).pr < R.stage(1, 0.85).pr); check('zu viel Luft: negativer Winkel', R.stage(1, 1.5).neg > 0.05); check('Vordrall senkt den Winkel', R.stage(0.8, 0.58, { v: 15 }).i < R.stage(0.8, 0.58, { v: 0 }).i - 3); }
// Schaufel: verdreht passt überall, gerade nicht
for (const h of [0, 0.25, 0.5, 0.75, 1]) check('verdrehte Schaufel bei ' + h, near(R.span(h, 1, 1, false).i, 0, 0.2)); check('gerade Schaufel: Nabe zu flach, Spitze zu steil', R.span(0.06, 1, 1, true).i < -8 && R.span(0.94, 1, 1, true).i > 5); check('Spitze schneller als der Schall, Nabe nicht', R.span(1, 1, 1, false).M > 1 && R.span(0, 1, 1, false).M < 1);
// Kennfeld
{ const e = R.core(1), M = (n, o) => R.margin(n, Object.assign({ vsv: 'auto', bleed: 'auto' }, o)); check('Druckverhältnis rund 22', near(e.p, 22.4, 0.6), e.p); for (const n of [0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1]) { check('Abstand bei ' + n, M(n) > 15, M(n)); check('verschmutzt kleiner bei ' + n, !(M(n, { wear: true }) >= M(n))); check('gestört kleiner oder gleich bei ' + n, !(M(n, { dist: 0.07 }) > M(n) + 1)); } check('Schaufeln offen und Ventil zu: bei 80 % kein stabiler Punkt', !(M(0.8, { vsv: 'open', bleed: 'shut' }) > 0)); check('Beschleunigen frisst Abstand', M(1, { q: 1.35 }) < M(1) - 10); }
// Verlauf über die Zeit: Pumpen, umlaufender Abriss, Erholung
const run = (n, o, t, e) => { e = e || R.core(n); const s = Object.assign({ n, q: 1, vsv: 'auto', bleed: 'auto', wear: false, dist: 0 }, o); for (let i = 0; i < t * 50; i++) R.step(e, s, 0.02); return e; };
{ const e = run(1, { q: 2.1 }, 8); check('zu viel Treibstoff: Pumpen', e.bangs >= 4, e.bangs); const hot = e.egt; run(0.86, { q: 0.7 }, 6, e); check('Hebel zurück: erholt', e.stall < 0.1 && e.egt < hot - 100, e.stall); }
for (const n of [0.75, 0.85, 0.95, 1]) check('gesund: kein Pumpen bei ' + n, (e => e.bangs === 0 && e.stall < 0.1)(run(n, {}, 8)));
check('Schub mit Begrenzung: kein Pumpen', run(1, { q: 1.35 }, 8).bangs === 0); check('verschmutzt und beschleunigt: Pumpen', run(1, { wear: true, q: 1.5 }, 8).bangs > 1); check('gestört und beschleunigt: Pumpen', run(0.95, { dist: 0.07, q: 1.5 }, 8).bangs > 1);
for (const o of [{ vsv: 'open', bleed: 'shut' }, { vsv: 'open' }]) { const e = run(0.75, o, 10); check('tiefe Drehzahl: umlaufender Abriss ohne Knall', e.stall > 0.9 && e.bangs === 0, e.stall); check('Leitschaufeln wieder in Ordnung', run(0.75, {}, 0.02).stall < 0.1); }
// Ring: Zelle bleibt oder stirbt, und sie wandert langsamer als der Läufer
{ const go = (c, va) => { const r = R.ring(c), b = R.stage(1, va).i; for (let i = 0; i < 400; i++) R.ringStep(r, b, 1, 0.03); return R.block(r); }; check('Zelle bei 85 % bleibt', go(1, 0.85) > 0.1); check('Zelle bei 100 % verschwindet', go(1, 1) < 0.01); check('drei Zellen bleiben', go(3, 0.8) > 0.1); check('ohne Störung sauber', go(0, 0.85) < 0.01); }
// Radialverdichter
check('Rad: ein Rad rund 5.8', near(R.radial(1).pr, 5.8, 0.4), R.radial(1).pr); { let q = 0; for (let u = 0.4; u <= 1; u += 0.1) { const p = R.radial(u).pr; check('Rad: mehr Drehzahl, mehr Druck', p > q); q = p; } }

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'), LE = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')(), names = {}, keys = new Set([...st.slice(st.indexOf('function act('), st.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(x => x[1])); for (const x of st.matchAll(/L0\('(\w+)', \[[^\]]*\], '([^']+)'/g)) (names[x[1]] = names[x[1]] || []).push(x[2].toLowerCase());
names.bld.push('hub', 'middle', 'tip'); const TABS = ['lessons', 'stg', 'stl', 'eng', 'typ']; check('26 Lektionen', LE.length === 26, LE.length);
for (const x of LE) {
  check(x.t + ': vollständig', x.b && x.x && x.acts.length && x.q.a.length === 4 && x.q.c >= 0 && x.q.c < 4 && x.q.why); check(x.t + ': Watch beginnt mit einem Absatz', x.b.startsWith('<p>')); check(x.t + ': Antworten verschieden', new Set(x.q.a).size === 4); const md = x.set.mode; check(x.t + ': Ansicht', VIEWS[md].some(v => v[0] === x.set.view), x.set.view);
  for (const q of x.labels) check(x.t + ': Schild ' + q, names[md].some(y => y.startsWith(q.toLowerCase())));
  for (const [c] of x.acts) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); check(x.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(x.t + ': Ansicht ' + v, VIEWS[md].some(y => y[0] === v)); if (k === 'tab') check(x.t + ': Reiter ' + v, TABS.includes(v)); }
}
for (const x of page.matchAll(/data-act="(\w+):/g)) check('Menüknopf ' + x[1], keys.has(x[1]));
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
