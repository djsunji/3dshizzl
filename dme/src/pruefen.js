// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Laufzeit, Kanäle, Decoder, Stroboskop, Suchen und Gedächtnis,
// Flüge, Sichtlinie, Auslastung, DME/DME und Übungsfragen.
// Aufruf: node dme/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, e) => Math.abs(a - b) <= e, W = R.STN.WAL, I = R.STN.IWAL;
// Laufzeit
check('12.36 µs je NM', near(R.USNM, 12.36, 0.01), R.USNM); check('20 NM = 297 µs', near(R.usOf(20), 297.1, 0.2)); check('Y wartet 56 µs', R.usOf(0, 'Y') === 56 && R.usOf(0, 'X') === 50);
for (const m of ['X', 'Y']) for (let d = 0; d <= 200; d += 0.5) { check('Zeit und zurück', near(R.nmOf(R.usOf(d, m), m), d, 1e-9), d); const c = R.cycle(d * R.NMK, m); check('Umlauf', near(c.got[0], R.usOf(d, m), 1e-6) && near(c.r[1] - c.r[0], R.MODES[m].qr, 1e-9) && c.all > c.got[1], d); }
// Kanäle: 200 VHF-Frequenzen, 63 MHz Abstand, UHF-Band
{ const seen = new Set(); for (let i = 0; i < 200; i++) { const f = 108 + i * 0.05, c = R.chanOf(f), q = R.freqOf(c); seen.add(c.n + c.m); check('hin und zurück', near(R.vhfOf(c), f, 1e-6), f); check('63 MHz', Math.abs(q.q - q.r) === 63, f); check('Band', q.q >= 1025 && q.q <= 1150 && q.r >= 962 && q.r <= 1213, f); check('Y bei .x5', (c.m === 'Y') === (i % 2 === 1), f); } check('200 verschiedene Kanäle', seen.size === 200); }
for (const [f, n, m, q, r] of [[109.5, 32, 'X', 1056, 993], [113.3, 80, 'X', 1104, 1167], [113.35, 80, 'Y', 1104, 1041], [117.95, 126, 'Y', 1150, 1087], [108, 17, 'X', 1041, 978]]) { const c = R.chanOf(f), F = R.freqOf(c); check('Kanal ' + f, c.n === n && c.m === m && F.q === q && F.r === r, JSON.stringify([c, F])); }
// Decoder: nur Paare mit richtigem Abstand
for (let k = 1; k < 200; k++) { const L = R.pairScene(k); check('Decoder', R.decode(L, 12).length === 2 && R.decode(L, 30).length === 1, k); }
check('Einzelimpuls zählt nicht', R.decode([{ t: 10 }, { t: 60 }], 12).length === 0);
// Stroboskop: die eigene Spalte ist immer die vollste, solange alle zufällig fragen
for (const nm of [3, 8, 14, 22]) { const H = {}; let own = 0; for (let i = 0; i < 300; i++) for (const p of R.strobe(i, { nm, m: 'X', n: 100, jit: true })) { if (p.k === 'own') { own++; check('eigene Zeit', near(p.t, R.usOf(nm), 1e-9)); } else H[Math.round(p.t / 8)] = (H[Math.round(p.t / 8)] || 0) + 1; } check('eigene Spalte sticht heraus', own > 220 && own > 5 * Math.max(...Object.values(H)), [nm, own, Math.max(...Object.values(H))]); }
{ const c = {}; for (let i = 0; i < 100; i++) for (const p of R.strobe(i, { nm: 8, m: 'X', n: 100, jit: false })) if (p.k === 'other') c[p.t.toFixed(2)] = (c[p.t.toFixed(2)] || 0) + 1; const v = Object.values(c); check('fester Takt: fremde Spalten', v.length >= 1 && v.every(q => q > 60), v); }
check('Station aus', R.strobe(3, { nm: 8, m: 'X', n: 100, jit: true, sta: false }).length === 0);
// Suchen, Verfolgen, Gedächtnis
for (const d of [2, 5, 9, 14, 25]) { const K = R.newTrk(); let t = 0; while (K.st === 'search' && t < 20) { R.stepTrk(K, 0.05, [d, d + 4]); t += 0.05; } check('rastet auf der direkten Antwort ein', K.st === 'track' && K.nm === d, [d, K.nm]); let m = 0; while (K.st !== 'search' && m < 20) { R.stepTrk(K, 0.05, []); m += 0.05; } check('10 s Gedächtnis', near(m, 10, 0.2), m); }
{ const K = R.newTrk(); for (let i = 0; i < 400; i++) R.stepTrk(K, 0.05, [13]); check('nur Umweg: zu weit', K.nm === 13); for (let i = 0; i < 20; i++) R.stepTrk(K, 0.05, []); R.stepTrk(K, 0.05, [13]); check('Antwort zurück', K.st === 'track'); }
for (let a = 0; a < 360; a += 15) check('Umweg immer länger', R.echoNm({ x: 10, z: 0, ft: 5000 }, W, { x: 12 * Math.cos(a * R.D2R), z: 12 * Math.sin(a * R.D2R), ft: 6000 }) > 0, a);
// Flüge: stetig, Tempo richtig
for (const s of ['over', 'pass', 'arc', 'app', 'dd']) { let p = null; for (let t = 0; t <= R.FLY[s].end; t += 0.5) { const q = R.pos(s, t, { ft: 9000 }); check(s + ' Zahl', [q.x, q.z, q.ft, q.trk].every(Number.isFinite), t); if (p) { const v = Math.hypot(q.x - p.x, q.z - p.z) / 0.5 * 3600 / R.NMK; check(s + ' Tempo', near(v, q.kt, 1.5), [t, v]); } const k = R.speedOf(s, t, { ft: 9000 }, s === 'app' ? I : W).kt; check(s + ' DME-Tempo nie über Grundtempo', Math.abs(k) <= q.kt + 3, [t, k]); if (s === 'arc') check('Bogen: 10 NM, Tempo null', near(R.slantNm(q, W), 10, 0.01) && Math.abs(k) < 1, [t, k]); p = q; } }
{ const m = Math.min(...[...Array(300)].map((_, t) => R.slantNm(R.pos('over', t, { ft: 36000 }), W))); check('überhead FL360: 5.7 NM', near(m, 5.69, 0.03), m); }
{ const q = R.pos('app', R.FLY.app.end - 0.25 / (140 * 0.000514444), {}); check('ILS-DME an der Schwelle null', R.readNm(q, I, true) < 0.03, R.readNm(q, I, true)); check('ohne Anpassung 0.16 NM', near(R.readNm(q, I, false), 0.16, 0.02)); }
// Sichtlinie
check('FL250: 194 NM', near(R.losNm(0, 25000), 194.5, 0.5)); for (let d = 30; d <= 230; d += 5) check('Mindesthöhe und Reichweite', near(R.losNm(400, R.minFt(d, 400)), d, 1e-6), d);
// Auslastung
{ let l = -1; for (let n = 0; n <= R.NAC; n += 5) { const L = R.load(n); check('höchstens 2,700, mindestens 700', L.out <= R.CAP + 1 && L.out >= R.IDLE, n); check('Summe', L.ok + L.no + L.hid === n, n); check('mehr Verkehr, nie weniger ohne Antwort', L.no >= l, n); l = L.no; const S = L.L.filter(q => q.ok).map(q => q.sig), N = L.L.filter(q => q.no).map(q => q.sig); if (N.length) check('die Stärksten bleiben', S.reduce((a, b) => a + b, 0) / S.length > Math.max(...N) - 6, n); } check('100 Flugzeuge: alle bedient', R.load(100).no === 0); check('180: viele nicht', R.load(180).no > 40 && R.load(180).far < 185, [R.load(180).no, R.load(180).far]); }
// DME/DME
check('90° ist am besten', near(R.ddErr(90, 0.2), 0.283, 0.001)); for (let a = 5; a < 90; a++) check('flacher = schlechter', R.ddErr(a, 0.2) > R.ddErr(a + 1, 0.2) && near(R.ddErr(a, 0.2), R.ddErr(180 - a, 0.2), 1e-9), a); check('30 bis 150', R.ddOk(30) && R.ddOk(150) && !R.ddOk(29) && !R.ddOk(151));
// Fragen
check('Fragen', R.QBANK.length >= 28 && R.QBANK.every(q => q.length === 4 && q[2].length === 4 && new Set(q[2]).size === 4 && R.QTYPES.includes(q[0])), R.QBANK.length);
{ const r = R.rng(5); let l = null; for (let i = 0; i < 2000; i++) { const q = R.makeQuestion(r, i % 3 ? null : 'num', l), b = R.QBANK.find(x => x[1] === q.q); check('Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.q !== l && (!b || q.a[q.c] === b[2][0]), q); l = q.q; } }
console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
