// Prüft Winddaten, Zeitfronten, schnellste Strecken, Zeit-Tal, Quizfragen und den Aufbau der Lektionen ohne Browser.
// Die Aussagen der Lektionen werden hier gegen die Rechnung gehalten. Aufruf: node min-time-tracks/src/pruefen.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const M = require('./js/05-rechnen.js'), W = require('./js/02-wind.js'), Q = require('./js/06-fragen.js');
for (const k in W) M.setDay(k, W[k][0], zlib.inflateRawSync(Buffer.from(W[k][1], 'base64')));
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : JSON.stringify(info)); } }
const near = (a, b, t) => Math.abs(a - b) <= t, O = (day, rt, dir, x) => Object.assign({ day, rt, dir, fl: 340, tas: 480, wk: 1, zone: false }, x), min = h => Math.round(h * 60);
const off = r => r.b.reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a, 0) * M.NM * (r.f.n[1] >= 0 ? 1 : -1);   // grösste Ablage in NM, Norden positiv

/* Winddaten */
let top = 0; for (const k in W) for (const fl of M.LV) for (let lo = 0; lo < 360; lo += 5) for (let la = -85; la <= 85; la += 5) { const w = M.windLL({ day: k, fl, wk: 1 }, lo, la), v = Math.hypot(w[0], w[1]); check('Wind ' + k, Number.isFinite(v) && v < 260, [lo, la, v]); }
for (let lo = -80; lo <= 10; lo += 1.5) for (let la = 30; la <= 65; la += 1.5) top = Math.max(top, Math.hypot(...M.windLL({ day: 'storm', fl: 340, wk: 1 }, lo, la)));
check('Sturm Ciara: starker Strahlstrom über dem Atlantik', near(top, 213, 2), top);

for (const l of ['60-lektionen.js']) { const t = fs.readFileSync(path.join(__dirname, 'js', l), 'utf8'); for (const m of t.match(/\b\d{1,2} (Jan|Feb|Jul) 20\d\d/g)) check('Datum hat Winddaten: ' + m, Object.values(W).some(w => w[0].n === m), m); }

/* Netz und Strecke, ohne Wind = Grosskreis */
for (const rt of ['atl', 'pac', 'sou']) { const r = M.solve(O('storm', rt, 0, { wk: 0 })); check('ohne Wind: schnellste = Grosskreis ' + rt, near(r.mtt.h, r.gc.h, 0.01) && Math.abs(off(r)) < 40, [r.mtt.h, r.gc.h, off(r)]); check('ohne Wind: Zeit = Weg ÷ TAS', near(r.gc.h, r.gc.nm / 480, 0.002)); }
for (const [d, rt, dir] of [['storm', 'atl', 0], ['storm', 'atl', 1], ['head', 'atl', 0], ['head', 'atl', 1], ['split', 'atl', 0], ['split', 'atl', 1], ['pac', 'pac', 0], ['pac', 'pac', 1], ['south', 'sou', 0], ['south', 'sou', 1]]) {
  const r = M.solve(O(d, rt, dir)), n = [d, rt, dir].join(); check('nie langsamer als der Grosskreis ' + n, r.mtt.h <= r.gc.h + 1e-6); check('nie kürzer als der Grosskreis ' + n, r.mtt.nm >= r.gc.nm - 1); check('Netz und Strecke gleich schnell ' + n, near(r.G.T[r.G.e], r.mtt.h, 0.03), [r.G.T[r.G.e], r.mtt.h]);
  check('Luftweg = TAS × Zeit ' + n, near(r.mtt.air, 480 * r.mtt.h, 2)); check('kleinste Zeit = kleinster Luftweg ' + n, r.mtt.air <= r.gc.air); check('Tal nie unter 0 ' + n, r.V.every(v => v >= 0)); if (r.alt) check('zweites Tal langsamer ' + n, r.alt.fl.h >= r.mtt.h);
  for (let s = -2; s <= 2; s++) if (s) { const b = r.b.map((x, i) => x + s * 0.02 * Math.sin(Math.PI * i / M.NS)); check('Nachbarstrecke nicht schneller ' + n, M.fly(r.o, r.f, b).h >= r.mtt.h - 0.002, s); }
}

/* Zahlen der Lektionen */
const s0 = M.solve(O('storm', 'atl', 0)), s1 = M.solve(O('storm', 'atl', 1)), h0 = M.solve(O('head', 'atl', 0)), h1 = M.solve(O('head', 'atl', 1)), p0 = M.solve(O('pac', 'pac', 0)), so = M.solve(O('south', 'sou', 1)), t1 = M.solve(O('split', 'atl', 1));
check('New York–London 4:58 und 4:44', min(s0.gc.h) === 298 && min(s0.mtt.h) === 284, [min(s0.gc.h), min(s0.mtt.h)]); check('2,989 NM', Math.round(s0.gc.nm) === 2989); check('ohne Steig- und Sinkflug etwas schneller als der Rekord von 4:56', near(min(s0.mtt.h), 286, 6));
check('gegen den Strahlstrom: 8:15 und 7:11, nach Norden', min(h1.gc.h) === 495 && min(h1.mtt.h) === 431 && off(h1) > 500, [min(h1.gc.h), min(h1.mtt.h), off(h1)]);
const calm = 2 * s0.gc.nm / 480; check('hin und zurück: Grosskreis langsamer, schnellste schneller als ohne Wind', s0.gc.h + s1.gc.h > calm && s0.mtt.h + s1.mtt.h < calm);
check('Pazifik: nach Süden, über 45 min gespart', off(p0) < -600 && p0.gc.h - p0.mtt.h > 0.75); check('Süden: über eine Stunde gespart', off(so) < -900 && so.gc.h - so.mtt.h > 1);
check('zwei Täler: Süd und Nord, höchstens 5 min Unterschied', t1.alt && t1.alt.fl.h - t1.mtt.h < 5 / 60 && t1.gc.h > t1.alt.fl.h && t1.alt.b[M.NS / 2] * t1.b[M.NS / 2] < 0);
check('stärkerer Wind, mehr Ersparnis', [0.5, 1, 1.5].map(wk => M.solve(O('storm', 'atl', 1, { wk }))).map(r => r.gc.h - r.mtt.h).every((v, i, a) => !i || v > a[i - 1]));
check('langsamer = mehr Einfluss des Windes', [520, 480, 420, 360].map(tas => M.solve(O('head', 'atl', 1, { tas }))).map(r => r.gc.h - r.mtt.h).every((v, i, a) => !i || v > a[i - 1]));
{ const g = [300, 340, 390].map(fl => M.solve(O('head', 'atl', 1, { fl })).gc.h); check('FL390 auf dem Grosskreis am schnellsten', g[2] < g[0] && g[2] < g[1], g); }
{ const G = s0.G, i = G.i0 + 50; let n = 0; for (let j = 0; j < G.ny; j++) if (s0.V[j * G.nx + i] < 2) n++; check('Talboden unter 2 min breiter als 100 NM', n * G.st * M.NM > 100, n * G.st * M.NM); }
{ const f = d => { const b = s0.b.map((x, i) => x + d / M.NM * Math.sin(Math.PI * i / M.NS)); return (M.fly(s0.o, s0.f, b).h - s0.mtt.h) * 60; }, a = (f(60) + f(-60)) / 2, b = (f(120) + f(-120)) / 2; check('Kosten wachsen etwa quadratisch, 60 NM rund 2 min', b > 2.8 * a && a > 1 && a < 3, [a, b]); }
{ const z = M.solve(O('storm', 'atl', 0, { zone: true })), c = z.o.zone; check('gesperrtes Gebiet bleibt frei', z.mtt.P.every(p => M.ang(p.p, c.c) > c.r * 0.985)); check('Grosskreis geht hindurch', z.gc.P.some(p => M.ang(p.p, c.c) < c.r)); check('mit Sperrung langsamer', z.mtt.h > s0.mtt.h); }
{ const a = M.solveOne(O('pac', 'pac', 0)); check('ein Steuerkurs: zwischen Grosskreis und schnellster', a.fl.h < p0.gc.h - 0.1 && a.fl.h > p0.mtt.h); }
{ const h = M.fly(h0.o, h0.f, s0.b).h; check('alte Strecke nicht schneller als der Grosskreis', h > h0.gc.h, [h, h0.gc.h]); }
{ const z = p => M.zAt(p0.o, p) / 0.3048, n = M.bellamy(z(p0.f.A), z(p0.f.B), 480, (M.ll(p0.f.A)[1] + M.ll(p0.f.B)[1]) / 2), a = M.solveOne(O('pac', 'pac', 0)), d = -Math.sin(a.g * M.D) * a.fl.h * 480; check('Bellamy nahe am Modell', near(n, d, 15), [n, d]); }
// Steuerkurs senkrecht zur Zeitfront
for (const a of [0.3, 0.5, 0.7]) { const i = Math.round(a * M.NS), A = i / M.NS * s0.f.L, b = s0.b[i], e = 0.03, g = [M.gAt(s0.G, A + e, b) - M.gAt(s0.G, A - e, b), M.gAt(s0.G, A, b + e) - M.gAt(s0.G, A, b - e)], P = s0.mtt.P[i], q = M.ll(P.p), w = M.windLL(s0.o, q[0], q[1]), n = M.posAt(s0.mtt, P.h), wca = n.wca, tr = Math.atan2(s0.b[i + 1] - s0.b[i - 1], 2 * s0.f.L / M.NS * Math.cos(b)) / M.D; check('Steuerkurs senkrecht zur Front', near(tr - wca, Math.atan2(g[1], g[0] / Math.cos(b)) / M.D, 4) && w.length === 2, [tr, wca, Math.atan2(g[1], g[0]) / M.D]); }

/* Quiz */
let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
for (const f of Q.FIX) check('Frage: ' + f[1], Q.TYPES.includes(f[0]) && f[3].length === 3 && new Set([f[2], ...f[3]]).size === 4 && f[4].length > 10 && f[5]);
for (let i = 0; i < 3000; i++) { const t = i % 10 === 4 ? 'picture' : Q.TYPES[i % 4], q = Q.makeQ(rnd, t, M); check('Quiz', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.q && q.why && q.type === t && !/NaN|undefined/.test(q.q + q.a + q.why), q); }
for (const [d, rt, dir] of Q.PIC) { const r = M.solve(O(d, rt, dir)); check('Bildfrage eindeutig ' + d + rt + dir, r.gc.h - r.mtt.h > 2 / 60, min(r.gc.h) - min(r.mtt.h)); }

/* Lektionen: Aufbau, Knöpfe, Ansichten */
const lt = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function(lt.slice(lt.indexOf('const vs'), lt.indexOf('/* ---------- Werte in den')) + ';return LESSONS;')().filter(l => !l.g);
const VW = { trk: ['all', 'top', 'dep', 'near'], val: ['all', 'floor', 'top'], fly: ['all', 'top', 'near'] }, KEYS = ['mode', 'day', 'rt', 'dir', 'fl', 'tas', 'wk', 'gc', 'mtt', 'ret', 'alt', 'one', 'old', 'zone', 'wind', 'fronts', 'tri', 'h0', 'view', 'play', 'rev', 'H', 'set', 'tab'];
check('23 Lektionen', L.length === 23, L.length);
for (const l of L) {
  const m = l.set.mode || 'trk'; check(l.t + ': vollständig', l.s && l.b && l.x && l.acts.length >= 2 && l.labels.length && VW[m].includes(l.set.view) && W[l.set.day] && M.ROUTES[l.set.rt]); check(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why);
  for (const [c, n] of l.acts) { const i = c.indexOf(':'), k = c.slice(0, i), P = k === 'set' ? c.slice(4).split(',').map(x => x.split('=')) : [[k, c.slice(i + 1)]], pm = (P.find(p => p[0] === 'mode') || [0, m])[1]; check(l.t + ': Knopf ' + n, n.length <= 24 && KEYS.includes(k) && P.every(([a, b]) => KEYS.includes(a) && (a !== 'view' || VW[pm].includes(b)) && (a !== 'day' || W[b])), c); }
  check(l.t + ': kein ß', !/ß/.test(JSON.stringify(l)));
}

console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
