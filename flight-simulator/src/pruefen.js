// Prüft den Rechenkern und die Lektionen ohne Browser: node flight-simulator/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 20) console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
// Beine: Mitte ist Hubmitte, Wege nahe am Datenblatt (Moog E60, einzelne Achsen)
const l0 = R.legs(R.NEUTRAL); l0.forEach(l => near(l, R.LMID, 0.002, 'Hubmitte')); R.legs(R.DOWN).forEach(l => near(l, R.LMIN, 0.002, 'unten'));
near(R.LMAX - R.LMIN, 1.52, 1e-9, 'Hub'); const M = R.MOOG, D = R.D, W = (k, s, v, p) => { const r = R.reach(k, s) / (k > 2 ? D : 1); ok(Math.abs(r - v) / v < p, `Weg Achse ${k} ${r.toFixed(2)} gegen ${v}`); };
W(0, 1, M.surge[0], 0.12); W(0, -1, M.surge[1], 0.12); W(2, 1, M.sway, 0.12); W(1, 1, M.heave, 0.16); W(1, -1, M.heave, 0.16); W(3, 1, M.roll, 0.1); W(4, 1, M.pitch[0], 0.1); W(4, -1, M.pitch[1], 0.1); W(5, 1, M.yaw, 0.1);
near(R.reach(3, 1), R.reach(3, -1), 0.003, 'Rollen symmetrisch'); near(R.reach(2, 1), R.reach(2, -1), 0.01, 'Seitwärts symmetrisch');
// eine einzelne Achse bewegt fast immer alle sechs Beine
for (let k = 0; k < 6; k++) { const q = R.NEUTRAL.slice(); q[k] = k < 3 ? 0.3 : 8 * D; ok(R.legs(q).filter(l => Math.abs(l - R.LMID) > 0.003).length === 6, 'sechs Beine bei Achse ' + k); }
const r = R.rng(3); for (let i = 0; i < 4000; i++) { const q = [0, 1, 2, 3, 4, 5].map(k => (r() - 0.5) * (k < 3 ? 3 : 70 * D)), L = R.limit(q); ok(R.inside(L.q.map(v => v * 0.9999)), 'Grenze'); ok(L.hit === !R.inside(q), 'Anschlag gemeldet'); }
for (let i = 0; i < 500; i++) { const p = [r(), r(), r()], a = [r(), r(), r()], q = R.unrot(R.rot(p, ...a), ...a); q.forEach((v, k) => near(v, p[k], 1e-9, 'Drehung hin und zurück')); }
// Texte: 1,3 m bei 0,27 g in einer Sekunde; 15° geben 0,26 g; 12° bei 3°/s in 4 s; 45° Querneigung 1,41 g
near(R.surgeTime(0.27 * R.G, 1.3), 1, 0.05, 'eine Sekunde'); near(Math.sin(15 * D), 0.26, 0.005, '15 Grad'); near(1 / Math.cos(45 * D), 1.41, 0.01, '45 Grad');
// Abläufe: nie am Anschlag, Kippen bleibt unter der Schwelle, Ende der Beschleunigung stimmt
for (const k in R.FLIGHTS) { const S = R.ride(k); ok(S.hits === 0, k + ': Anschlag'); ok(S.over === 0, k + ': Kippen bemerkt'); S.q.forEach((q, i) => { if (i % 5 === 0) ok(R.inside(q.map(v => v * 0.9999)), k + ' Pose'); }); S.fx.forEach((v, i) => ok(Number.isFinite(v) && Math.abs(v) < 12, k + ' Kraft')); let p = -1; R.FLIGHTS[k].phases.forEach(([t]) => { ok(t > p && t < S.T, k + ' Ansagen'); p = t; }); }
const T = R.ride('takeoff'), at = (L, t) => R.at(L, t); ok(at(T.fx, 10) > 0.8 * at(T.A.fx, 10), 'nach 10 s trägt die Schwerkraft'); ok(at(T.q, 10)[4] > 9 * D, 'Kabine gekippt'); const st = R.ride('steep'); near(at(st.A.fy, 11) / R.G, 1.41, 0.01, 'Flugzeug 1,41 g'); near(at(st.fy, 11) / R.G, 1, 0.03, 'Kabine 1 g');
const tn = R.ride('turn'); ok(at(tn.q, 5)[3] > 4 * D && at(tn.q, 13)[3] < 2 * D, 'Rückkehr zur Mitte'); const ro = R.ride('rto'); ok(at(ro.q, 18)[4] < -6 * D, 'Bremsen: Nase tief'); const la = R.ride('landing'); near(at(la.A.h, 8.01), 0, 0.01, 'aufgesetzt'); ok(Math.max(...la.fy.slice(780, 830)) > 1.12 * R.G, 'Stoss beim Aufsetzen');
// Versuch Bewegung: bestes Ergebnis über 90, Extreme schlecht
const F = R.flight('takeoff'), sc = (ks, kt, rate) => R.score(R.ride(F, { ks, kt, rate })); let best = 0, bk = ''; for (let ks = 0; ks <= 1; ks += 0.1) for (let kt = 0; kt <= 1; kt += 0.1) for (const v of [2, 3, 4, 8]) { const p = sc(ks, kt, v).points; ok(p >= 0 && p <= 100, 'Punkte'); if (p > best) { best = p; bk = [ks.toFixed(1), kt.toFixed(1), v].join(); } }
ok(best >= 92, 'bestes Ergebnis ' + best); ok(sc(0, 0.5, 8).points < 60, 'Anfang'); ok(sc(1, 1, 12).points < 40, 'Maximum'); ok(sc(0.5, 0.95, 3).points >= 88, 'gute Wahl ' + sc(0.5, 0.95, 3).points);
// Spiegel: beide Augen sehen dieselbe Richtung, das Licht kommt fast vom selben Bildpunkt; gewöhnlicher Schirm 20°
for (let az = -40; az <= 40; az += 10) for (let el = -18; el <= 12; el += 6) { const a = R.trace(R.EYES[0], R.dirOf(az, el)), b = R.trace(R.EYES[1], R.dirOf(az, el)); ok(a.S && b.S, 'Strahl trifft den Schirm'); if (a.S && b.S) ok(Math.hypot(a.S[0] - b.S[0], a.S[1] - b.S[1], a.S[2] - b.S[2]) < 0.16, `gleicher Bildpunkt ${az} ${el}`); }
near(R.screenError(0.56), -20, 1, 'Schirm: 20° nach links'); near(R.screenError(-0.56), 0, 1e-6, 'Kapitän richtig');
// Verspätung: je später, desto schlechter
for (let s = 1; s < 8; s++) ok(R.robot(0.1, s) < R.robot(0.3, s) && R.robot(0.3, s) < R.robot(0.6, s), 'Verspätung ' + s);
// Lektionen: Knöpfe und Einstellungen gibt es, Fragen vollständig, keine doppelten Titel
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g), start = fs.readFileSync(path.join(__dirname, 'js/70-start.js'), 'utf8'), V = new Function('return {' + start.slice(start.indexOf('const VIEWS = {') + 15, start.indexOf('\n};', start.indexOf('const VIEWS = {'))) + '}')();
const val = { up: '01', mot: '01', coll: '01', seat: '01', axis: 'surge heave sway roll pitch yaw', fl: Object.keys(R.FLIGHTS).join(' '), lvl: 'A B C D', pm: '11 10 01', slow: '1 0.35', tab: 'machine' }; ok(L.length === 21, 'Zahl der Lektionen'); ok(new Set(L.map(l => l.t)).size === L.length, 'Titel');
for (const l of L) { ok(l.b && l.x && l.q && l.q.a.length === 4 && l.q.why && l.q.c < 4, l.t); const vs = (V[l.set.mode] || [['pilot']]).map(x => x[0]); if (l.set.view) ok(vs.includes(l.set.view), l.t + ': Ansicht ' + l.set.view); for (const [c] of l.acts) { const [k, v] = c.split(':'); if (k === 'view') ok(vs.includes(v), l.t + ': ' + c); else if (k === 't') ok(+v < R.FLIGHTS[l.set.fl].T, l.t + ': ' + c); else if (val[k]) ok(val[k].includes(v), l.t + ': ' + c); else ok(['rate', 'pre', 'mode'].includes(k), l.t + ': ' + c); } ok(!/—|–/.test(l.b + l.x + l.t), l.t + ': Gedankenstrich'); }
console.log(`${n} Prüfungen, ${bad} Fehler, bestes Ergebnis ${best} bei ${bk}`); process.exit(bad ? 1 : 0);
