// Prüft Rechenkern, Fragen und Lektionen ohne Browser. Aufruf: node satellitenbild/src/pruefen.js
const fs = require('fs'), path = require('path'), W = require('./js/05-rechnen.js'), Q = require('./js/06-fragen.js');
let ok = 0, bad = 0; const check = (n, c, x) => { if (c) ok++; else { bad++; console.log('FEHLER', n, x === undefined ? '' : x); } }, near = (n, a, b, d) => check(n, Math.abs(a - b) <= d, [a, b]);
/* Karte und Sonne */
for (const [lon, lat] of [[7, 48], [-6, 54], [20, 42], [8.5, 47.4]]) { const p = W.proj(lon, lat), q = W.unproj(...p); near('Karte hin und zurück', q[0], lon, 1e-6); near('Karte hin und zurück', q[1], lat, 1e-6); }
near('Zürich östlich der Mitte', W.proj(8.5, 48)[0], 111, 4); check('Tag und Nacht im Januar', W.sun('high', 0, 8, 47).mu < 0 && W.sun('high', 7, 8, 47).mu > 0.2); near('Mittagshöhe Juli', Math.asin(W.sun('storm', 0.45, 8, 47).mu) / W.D2R, 64.5, 1.5);
/* Umlaufbahnen */
near('Umlauf Meteosat (min)', W.period(35786), 1436, 2); near('Umlauf Metop (min)', W.period(817), 101.2, 0.5); near('Rand des Blickfelds', Math.acos(W.RE / W.RG) / W.D2R, 81.3, 0.2); check('bei 85° nicht sichtbar', !W.geoView(85, 0, 1).seen); near('Pixel am Äquator', W.geoView(0, 0, 2).along, 2, 1e-6); let v = 0; for (let l = 0; l <= 75; l += 5) { const a = W.geoView(l, 0, 2).along; check('Pixel wächst', a > v); v = a; }
/* Radar */
near('Strahlhöhe 100 km, 0.5°', W.beamH(100, 0.5, 0), 1.46, 0.03); near('Strahlbreite 100 km', W.beamW(100), 1.745, 0.01); near('Marshall-Palmer 40 dBZ', W.rain(40), 11.5, 0.3); near('30 dBZ', W.rain(30), 2.7, 0.2); near('50 dBZ', W.rain(50), 48.6, 1); near('hin und zurück', W.dbzOf(W.rain(37)), 37, 1e-9);
/* Strahlung: die Tabelle hell/dunkel */
const Z = { lb: 0, lt: 0, ltau: 0, ct: 0, mb: 0, mt: 0, mtau: 0, ctau: 0, it: 0, itau: 0, uth: 0.5, dbz: 0 }, G = { h: 0.3, water: 0, snow: 0 }, see = (c, s = 'front') => { const q = { ...Z, ...c }; return [W.greyVIS(W.visR(q, G), 0.55), W.greyIR(W.irT(s, 6, q, G))]; };
const cb = see({ ct: 11, ctau: 45 }), st = see({ lb: 0.4, lt: 1.4, ltau: 14 }), ci = see({ it: 9.5, itau: 1.6 }), cl = see({}); check('Cb weiss/weiss', cb[0] > 0.75 && cb[1] > 0.85, cb); check('Stratus hell/grau', st[0] > 0.65 && st[1] < 0.35, st); check('Cirrus dunkler im VIS, heller im IR', ci[0] < st[0] && ci[1] > st[1] + 0.1, ci); check('klar dunkel', cl[0] < 0.45 && cl[1] < 0.25, cl);
near('Planck hin und zurück', W.Binv(W.B(-40)), -40, 1e-9); { const F = { ...Z, lt: 0.35, ltau: 14 }; check('Nebel nachts im IR kaum zu sehen', Math.abs(W.irT('high', 0, F, G) - W.irT('high', 0, Z, G)) < 7, [W.irT('high', 0, F, G), W.irT('high', 0, Z, G)]); }
/* Front und Gewitter */
near('Front 26 kt', W.VF / W.NM, 26, 0.1); for (const t of [0, 5, 12]) { const q = W.triple(t); near('Tripelpunkt auf beiden Fronten', W.warmN(q[0], t), q[1], 1e-9); check('Kaltfront hängt nach Südwesten', W.coldX(-600, t) < W.coldX(0, t)); } W.CELLS.forEach((c, i) => check('Zelle reift', W.cell(i, c[2] + 2.5).top > 11, i));
/* Fragen */
let s = 5; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, seen = {};
for (let i = 0; i < 3000; i++) { const q = Q.makeQ(rnd); seen[q.type] = 1; check('vier verschiedene Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0, [q.q, q.a]); const r = q.a[q.c]; let m;
  if ((m = q.q.match(/^The (\d\d)(\d\d) UTC.* (\d+) NM west.* at (\d+) kt/))) check('Nachrechnung Ankunft', r === 'About ' + Q.utc(+m[1] * 60 + +m[2] + m[3] / m[4] * 60), [q.q, r]); if ((m = q.q.match(/moved (\d+) NM/))) check('Nachrechnung Tempo', r === m[1] / q.q.match(/images (\d)/)[1] + ' kt'); if ((m = q.q.match(/after ([\d,]+) micro/))) near('Nachrechnung Echo', parseFloat(r), +m[1].replace(',', '') * 0.15, 0.6); }
check('alle Themen', Object.keys(seen).length === 5);
/* Lektionen */
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('/* ---------- Zahlen im Text')) + '\nreturn LESSONS;')(), les = L.filter(l => !l.g); check('23 Lektionen in 6 Gruppen', les.length === 23 && L.filter(l => l.g).length === 6, [les.length, L.filter(l => l.g).length]);
const VIEWS = { wx: ['all', 'image', 'stack', 'cut', 'warm', 'spot', 'alps', 'jet'], orbit: ['space', 'sat', 'earth', 'pixel'], radar: ['all', 'side', 'top', 'tower', 'south', 'band'] };
for (const l of les) { check('vollständig: ' + l.t, l.t && l.s && l.b && l.x && l.acts.length && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why); check('Ansicht: ' + l.t, VIEWS[l.set.mode].includes(l.set.view)); for (const [c] of l.acts) { const m = c.match(/^view:(\w+)/); if (m) check('Knopf ' + c, VIEWS[l.set.mode].includes(m[1])); } for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Zahl ' + m[1] + ' wird gefüllt', new RegExp('\\bo\\.' + m[1] + '\\b').test(src)); }
console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
