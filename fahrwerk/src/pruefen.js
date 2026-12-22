// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node fahrwerk/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;

// Federbein
const D = (f, c) => R.drop(f, c || 'ok'), end = c => R.dropAt(360, c || 'ok', R.DROP_T);
check('Ruhelage: Hub zwischen 60 und 85 %', end().s / R.L.stroke > 0.6 && end().s / R.L.stroke < 0.85, end().s); check('zu wenig Stickstoff: steht tiefer', end('gas').s > end().s + 0.05, [end('gas').s, end().s]);
let last = 0; for (const f of [120, 240, 360, 480, 600]) { const n = D(f).n; check('härter bei mehr Sinkrate ' + f, n >= last - 0.06, n); last = n; } check('600 ft/min: schlägt nicht durch', D(600).smax < R.L.stroke * 0.985, D(600).smax);
check('360 ft/min: kein Springen', R.dropAt(360, 'ok', R.DROP_T).sum.bott !== true); check('ohne Öl härter', D(600, 'oil').n > D(600).n * 1.5, D(600, 'oil').n); check('ohne Stickstoff mehr Hub', D(360, 'gas').smax > D(360).smax);
let vin = 0, vout = 0; for (let t = 0; t <= 4; t += 0.01) { const q = R.dropAt(600, 'ok', t), v = q.s > 0.05 ? q.v : 0; vin = Math.max(vin, v); vout = Math.max(vout, -v); } check('schnell ein, langsam aus', vin > 3 * vout, [vin, vout]);
// Reifen
const ty = p => R.tyre(R.TY.load, p); for (let p = 120; p < 280; p += 10) check('mehr Druck, weniger Fläche ' + p, ty(p + 10).area < ty(p).area && ty(p + 10).d < ty(p).d);
for (const k of ['c172', 'a321', 'b787', 'b777']) { const f = R.fleet[k]; check('Fläche = Last durch Druck ' + k, near(f.area, f.per * 9.80665 / (f.psi * 6894.76), f.area * 0.03), f.area); } check('Rad der 777-9 ähnlich belastet wie Rad der 787-9', near(R.fleet.b777.per / R.fleet.b787.per, 1, 0.12));
// Wärme
const H = (k, o) => R.heat(k, Object.assign({ fan: false, worn: false }, o)), at = (k, t, o) => R.heatAt(k, Object.assign({ fan: false, worn: false }, o), t);
check('Reihenfolge der Energie', H('normal').E < H('max').E && H('max').E < H('rto').E); check('Startabbruch unter 70 MJ', H('rto').E < 70e6, H('rto').E); check('Schmelzsicherung nur beim Startabbruch', H('rto').melt !== null && H('normal').melt === null && H('max').melt === null);
check('schmilzt Minuten nach dem Halt', H('rto').melt > 2 && H('rto').melt < 30, H('rto').melt); check('abgenutzt: schmilzt früher', H('rto', { worn: true }).melt < H('rto').melt); check('Sicherung schmilzt nahe 177 °C', near(at('rto', H('rto').melt).W, 177, 6), at('rto', H('rto').melt).W); check('Gebläse kühlt', at('max', 20, { fan: true }).T < at('max', 20).T - 40);
check('Gebläse: Anzeige zu tief', at('max', 12, { fan: true }).sen < at('max', 12, { fan: true }).T); check('Felge wird später warm als die Scheiben', at('normal', 1).T > 200 && at('normal', 1).W < 60);
// Schlupf und Anti-Skid
for (const s of ['dry', 'wet', 'ice']) { let m = 0, a = 0; for (let x = 0; x <= 1; x += 0.005) { const q = R.mu(s, x, 50); if (q > m) { m = q; a = x; } } check('Bestwert bei kleinem Schlupf ' + s, a >= 0.045 && a <= 0.22, a); check('blockiert schlechter ' + s, R.mu(s, 1, 50) < m * 0.85); check('mit Anti-Skid kürzer ' + s, R.stop(s, 1, 0).x < R.stop(s, 0, 0).x * 0.95); }
check('nass länger als trocken', R.stop('wet', 1, 0).x > R.stop('dry', 1, 0).x); check('ohne Anti-Skid platzt der Reifen in unter 3 s', R.stop('dry', 0, 0).burst < 3); check('mit Anti-Skid kein Platzer', !R.stop('dry', 1, 0).burst && !R.stop('dry', 1, 1).burst); check('Füsse auf der Bremse ohne Schutz: früher', R.stop('dry', 0, 1).burst < R.stop('dry', 0, 0).burst);
// Bugrad und Spornrad
check('Nachlauf 11 cm', near(R.trail(), 0.11, 0.004), R.trail()); check('Dämpfer beruhigt', Math.abs(R.shimmy(5, true)) < 0.5); let mx = 0; for (let t = 4; t < 6; t += 0.005) mx = Math.max(mx, Math.abs(R.shimmy(t, false))); check('ohne Dämpfer schwingt es auf', mx > 8, mx);
const psi = k => Math.abs(R.loopAt(k, R.LOOP_T).psi) * 180 / Math.PI; check('Bugrad bleibt gerade', psi('nose') < 10, psi('nose')); check('Spornrad dreht sich um', psi('tail') > 90, psi('tail'));

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')(), names = [...st.matchAll(/label\('([^']+)'/g)].map(m => m[1].toLowerCase()), keys = new Set([...st.slice(st.indexOf('function act('), st.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(m => m[1]));
check('29 Lektionen', L.length === 29, L.length);
for (const l of L) {
  check(l.t + ': vollständig', l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why); check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4); const mode = l.set.mode; check(l.t + ': Ansicht', VIEWS[mode] && VIEWS[mode].some(x => x[0] === l.set.view), l.set);
  for (const n of l.labels) check(l.t + ': Schild ' + n, n === 'none' || names.some(x => x.startsWith(n.toLowerCase()))); let m = mode;
  for (const [c] of l.acts) { const [k, v] = c.split(':'); check(l.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(l.t + ': Ansicht ' + v, VIEWS[m].some(x => x[0] === v)); }
  check(l.t + ': kein Gedankenstrich', !/[–—]/.test(JSON.stringify(l)));
}
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
