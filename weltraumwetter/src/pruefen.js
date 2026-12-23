// Prüft den Rechenkern (js/05-rechnen.js), die Lektionen, die Übungsmeldungen und die Zahlen in den Texten ohne Browser.
// Aufruf: node weltraumwetter/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, i) => { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }, near = (a, b, d) => Math.abs(a - b) <= d;
const env = o => Object.assign({}, R.QUIET, o), hf = (w, f, o) => R.hfLink(R.WAYS[w].ac, R.WAYS[w].ll, f, env(Object.assign({ utc: R.WAYS[w].u }, o)));

// Skalen der NOAA und Stufen der ICAO
check('R', [9e-6, 1e-5, 5e-5, 1e-4, 1e-3, 2e-3].map(R.rScale).join() === '0,1,2,3,4,5');
check('S', [9, 10, 100, 1e3, 1e4, 1e5].map(R.sScale).join() === '0,1,2,3,4,5');
check('G', [4, 5, 6, 7, 8, 9].map(R.gScale).join() === '0,1,2,3,4,5', [4, 5, 6, 7, 8, 9].map(R.gScale));
check('X12 und M5', /^X12/.test(R.xClass(1.2e-3)) && /^M5/.test(R.xClass(5e-5)), [R.xClass(1.2e-3), R.xClass(5e-5)]);
check('Stufen ICAO', JSON.stringify(R.THR) === JSON.stringify({ xf: [1e-4, 1e-3], pca: [2, 5], kp: [8, 9], dep: [0.3, 0.5], tec: [125, 175], s4: [0.5, 0.8], sphi: [0.4, 0.7], rad: [30, 80] }));

// D-Schicht: Formeln von D-RAP. Höchste betroffene Frequenz bei X1 rund 25 MHz, bei X10 rund 35 MHz
check('HAF X1, X10', near(R.hafSun(1e-4), 25, 0.01) && near(R.hafSun(1e-3), 35, 0.01));
for (const w in R.WAYS) for (const xf of [1e-6, 5e-5, 1.2e-3]) for (let i = 1; i < R.FREQS.length; i++) check('höhere Frequenz, weniger Verlust', hf(w, R.FREQS[i], { xf }).loss <= hf(w, R.FREQS[i - 1], { xf }).loss, [w, xf]);
for (const f of R.FREQS) { let l = 0; for (const xf of [1e-6, 1e-5, 5e-5, 1e-4, 1e-3]) { const v = hf('nat', f, { xf }).loss; check('stärkerer Flare, mehr Verlust', v >= l); l = v; } check('Nachtseite ohne Flare-Wirkung', near(hf('nat', f, { xf: 1.2e-3, utc: 1 }).loss, hf('nat', f, { utc: 1 }).loss, 0.01)); }
// Sätze der Lektionen über HF
check('M5 schwächt 8.9, X12 löscht', hf('nat', 8.9, { xf: 5e-5 }).how === 'weak' && hf('nat', 8.9, { xf: 1.2e-3 }).how === 'lost');
check('X12: 17.9 schwach', hf('nat', 17.9, { xf: 1.2e-3 }).how === 'weak');
check('MUF 22 am Tag, 11 in der Nacht, 10 nach dem Sturm', [hf('nat', 8.9), hf('nat', 8.9, { utc: 1 }), hf('nat', 8.9, { dep: 0.55, kp: 4 })].map(l => Math.round(l.muf)).join() === '22,11,10');
check('nachts entweichen 11.3 und mehr', [8.9, 11.3, 13.3, 17.9].map(f => hf('nat', f, { utc: 1 }).how).join() === 'good,escape,escape,escape');
check('nach dem Sturm 13.3 weg, 8.9 gut', hf('nat', 13.3, { dep: 0.55, kp: 4 }).how === 'escape' && hf('nat', 8.9, { dep: 0.55, kp: 4 }).how === 'good');
check('Pol: S3 nichts, S1 hohe Frequenzen', R.FREQS.every(f => hf('pol', f, { J: 1500 }).how === 'lost') && !/lost|escape/.test(hf('pol', 17.9, { J: 10 }).how) && hf('pol', 8.9, { J: 10 }).how === 'lost');
check('Protonen lassen den Nordatlantik in Ruhe', hf('nat', 8.9, { J: 1500 }).how === 'good');
check('Polarlicht: Kp 3 gut, Kp 9 weg', hf('nat', 5.6, { kp: 3, utc: 23 }).how === 'good' && hf('nat', 5.6, { kp: 9, utc: 23 }).how === 'lost');
check('Gürtel 60° und 48°', near(R.ovalEdge(3), 60, 0.6) && near(R.ovalEdge(9), 48, 0.6), [R.ovalEdge(3), R.ovalEdge(9)]); check('Zürich nahe 48° magnetisch', near(R.mlat(R.PLACES.ZRH.ll), 48, 1.5), R.mlat(R.PLACES.ZRH.ll));

// Satelliten
check('geostationär: über 81° unter dem Horizont', R.geoEl([80.5, 0], 0) > 0 && R.geoEl([82, 0], 0) < 0 && R.geoEl([85, -30], -30) < 0); check('über dem Äquator senkrecht', near(R.geoEl([0, 10], 10), 90, 0.1));
const G = (p, rx, o) => R.gps(R.PLACES[p].ll, env(o), rx);
for (const p in R.PLACES) for (let u = 0; u < 24; u += 0.5) { const g = G(p, 'dual', { utc: u }); check('immer mindestens 6 Satelliten', g.view >= 6 && g.used === g.view && g.fix, [p, u, g.view]); check('SBAS ruhig: LPV geht', !R.PLACES[p].sbas || G(p, 'sbas', { utc: u }).lpv, [p, u]); }
const z = rx => G('ZRH', rx, { ts: 1, kp: 9 }); check('Zürich im Sturm: 34 m', Math.round(z('l1').max) === 34, z('l1').max); check('L1 > SBAS > zwei Frequenzen', z('l1').v > z('sbas').v && z('sbas').v > z('dual').v);
check('Schutzwert 56 m, kein LPV', Math.round(z('sbas').vpl) === 56 && !z('sbas').lpv, z('sbas').vpl); check('Lage trotzdem auf wenige Meter', z('sbas').v < 4);
check('São Paulo: abends Verluste, mittags keine', G('GRU', 'l1', { utc: 0.5, sc: 1 }).used < G('GRU', 'l1', { utc: 0.5, sc: 1 }).view && G('GRU', 'l1', { utc: 15, sc: 1 }).used === G('GRU', 'l1', { utc: 15, sc: 1 }).view);
check('16 cm je TECU', near(40.3e16 / 1575.42e6 ** 2, 0.1624, 0.0002));

// Verlauf des Sturms: Reihenfolge und Dauer
const at = R.storm; check('erst Licht, dann Protonen, dann Plasma', at(0.15).xf > 1e-3 && at(0.15).J < 1 && at(4).J > 100 && at(4).kp < 3 && at(48).kp >= 8.9); check('Ankunft nach 40 h, L1 rund 30 min vorher', R.TA === 40);
for (let t = 0; t < 96; t += 0.25) { const e = at(t); check('Werte endlich', Object.values(e).every(Number.isFinite), t); check('Kp 0 bis 9', e.kp >= 0 && e.kp <= 9); const s = R.status(e); check('Stufen 0 bis 2', [s.hf, s.gnss].every(x => x >= 0 && x <= 2), t); }
check('Flare nach zwei Stunden unter X1', at(2).xf < 1e-4);

// Lektionen, Meldungen, Fälle
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = js('60-lektionen.js'), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
const L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t);
check('24 Lektionen', L.length === 24, L.length); check('Titel eindeutig', new Set(L.map(l => l.t)).size === L.length);
for (const l of L) {
  check(l.t + ': vollständig', l.s && l.set && l.b && l.acts.length && l.x && l.q.why); check(l.t + ': vier verschiedene Antworten', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0); check(l.t + ': kein ß', !/ß/.test(l.b + l.x + l.q.q));
  for (const [a] of l.acts) { const [k, v] = a.split(':'); check(l.t + ': Knopf ' + a, /^(view|tab|at|layer|f|xf|J|kp|utc|dep|way|com|place|rx|ts|sc|gutc|gkp|adv|line|quiz|qk)$/.test(k) && v !== undefined); if (k === 'tab') check('Reiter ' + v, page.includes('data-tab="' + v + '"')); if (k === 'f') check('Frequenz', R.FREQS.includes(+v)); if (k === 'way') check('Strecke', !!R.WAYS[v]); if (k === 'place') check('Ort', !!R.PLACES[v]); }
}
const m = js('55-meldung.js'); for (const s of ['STATUS:', 'EXER', 'OBS SWX', 'FCST SWX', 'NXT ADVISORY']) check('Meldung enthält ' + s, m.includes(s)); check('keine alte Form', !/(OBS|FCST) SWX[^']*DAYLIGHT SIDE/.test(m));
console.log(ok + ' Prüfungen gut' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
