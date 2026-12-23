// Prüft Klimadaten, Pazifik, Ereignis 1997/98, Wirkungen, NAO, Flüge, Quizfragen und den Aufbau der Lektionen ohne Browser.
// Die Zahlen, die in den Lektionen stehen, werden hier gegen die Daten gehalten. Aufruf: node el-nino/src/pruefen.js
const fs = require('fs'), path = require('path');
const N = require('./js/05-rechnen.js'), Q = require('./js/06-fragen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : JSON.stringify(info)); } }
const near = (a, b, t) => Math.abs(a - b) <= t, E = (p, s) => ({ src: 'enso', p, s: s || 'djf' }), A = p => ({ src: 'nao', p, s: 'djf' }), V = m => ({ src: 'ev', m });
const pct = (lo, la, o) => N.dif('rain', lo, la, o) / N.bil(N.mean('rain', o), lo, la) * 100, w = (lo, la, o) => N.pac('u', lo, la, o) * N.KTS, trade = o => (w(166, 0, o) + w(170, 0, o) + w(174, 0, o)) / 3;

/* Felder endlich und in sinnvollen Grenzen */
for (const [k, lo, hi] of [['slp', 960, 1055], ['t', -80, 50], ['rain', 0, 60], ['cloud', 0, 110], ['u', -25, 25], ['v', -25, 25], ['u2', -50, 90], ['v2', -45, 45]])
  for (const o of [E(-1), E(0), E(1), E(1, 'jjas'), E(-1, 'jjas'), A(-1), A(0.5), A(1)]) { let a = 1e9, b = -1e9; for (const v of N.map(k, o)) { a = Math.min(a, v); b = Math.max(b, v); } check('Feld ' + k + ' ' + JSON.stringify(o), Number.isFinite(a) && Number.isFinite(b) && a >= lo && b <= hi, [a, b]); }
for (const k of ['slp', 't']) check('Länge läuft um: ' + k, near(N.at(k, -180, 40, E(1)), N.at(k, 180, 40, E(1)), 0.01));
check('Phase 0 ohne Abweichung', N.ano('rain', E(0)).every(v => v === 0));
for (let i = 0; i < 40; i++) { const lo = -180 + i * 9, la = -60 + i * 3; check('halbe Phase, halbe Abweichung', near(N.dif('t', lo, la, E(0.5)) * 2, N.dif('t', lo, la, E(1)), 0.01)); }

/* Pazifik: Lektionen 1 bis 7 */
const S = (lo, o) => N.pac('sst', lo, 0, o);
check('Warmwasser rund 29 °C', near(S(170, E(0)), 29, 0.6), S(170, E(0))); check('Kaltwasserzunge 22 bis 25 °C', S(250, E(0)) > 22 && S(262, E(0)) < 25.2, [S(250, E(0)), S(262, E(0))]);
check('Thermokline West rund 160 m', near(N.d20(176, E(0)), 160, 12) && near(N.d20(165, E(0)), 160, 12), N.d20(165, E(0))); check('Thermokline Ost rund 35 m', near(N.d20(265, E(0)), 35, 6), N.d20(265, E(0))); check('bei El Niño rund 75 m', near(N.d20(265, E(1)), 75, 8), N.d20(265, E(1)));
const hd = o => (N.height(147, o) - N.height(272, o)) * 100; check('Meer im Westen rund 50 cm höher', near(hd(E(0)), 50, 10), hd(E(0))); check('Gefälle: El Niño kleiner, La Niña grösser', hd(E(1)) < hd(E(0)) - 10 && hd(E(-1)) > hd(E(0)) + 10);
check('Passat: La Niña stark, El Niño schwach', trade(E(-1)) < trade(E(0)) - 2 && trade(E(1)) > trade(E(0)) + 2, [trade(E(-1)), trade(E(0)), trade(E(1))]);
for (let p = -1; p < 0.99; p += 0.1) { check('Thermokline Ost sinkt stetig mit der Phase', N.d20(265, E(p + 0.1)) >= N.d20(265, E(p)) - 0.5); check('Niño 3.4 steigt mit der Phase', N.box('n34', E(p + 0.1)) > N.box('n34', E(p))); }
check('Niño 3.4 über und unter der Grenze', N.box('n34', E(1)) > 0.5 && N.box('n34', E(-1)) < -0.5);
{ const Y = o => { const F = N.psi(o); let m = [0]; for (let j = 0; j < N.PZ; j++) for (let i = 60; i < 145; i++) { const v = F[j * N.PX + i]; if (v < m[0]) m = [v, i * 2, j * 0.5]; } return m; }, a = Y(E(0)), b = Y(E(1)), c = Y(E(-1)); check('Walker-Zelle bei El Niño schwächer und weiter östlich', b[0] > a[0] && b[1] > a[1], [a, b]); check('bei La Niña weiter westlich', c[1] <= a[1], [a, c]); }
const D = (lo, la, p) => N.dif('slp', lo, la, E(p)); check('Südliche Oszillation', D(-149.6, -17.6, 1) < -0.8 && D(130.9, -12.4, 1) > 0.8 && D(-149.6, -17.6, -1) > 0.8 && D(130.9, -12.4, -1) < -0.5);
check('RONI 1980 bis 2026', N.RONI.length === 47 && N.RONI[18] === 2.1 && N.RONI[3] === 2.4);

/* Ereignis 1997/98: Lektionen 8 bis 11 */
check('Westwind im März 1997', w(150, 0, V(2)) > 2, w(150, 0, V(2))); check('Thermokline vor Südamerika: 20 m, dann über 80 m', N.d20(265, V(0)) < 30 && Math.max(...[4, 5, 6].map(m => N.d20(265, V(m)))) > 80, [N.d20(265, V(0)), N.d20(265, V(5))]);
const top = m => { const F = N.seaA(V(m)); let q = [0, 0, -9]; for (let lo = 150; lo <= 276; lo += 3) for (let z = 40; z <= 220; z += 20) { const v = N.seaAt(F, lo, z); if (v > q[2]) q = [lo, z, v]; } return q; }; check('warmes Wasser läuft nach Osten', top(2)[0] < top(4)[0] && top(4)[0] <= top(6)[0], [top(2), top(4), top(6)]);
check('Höhepunkt fast 3 °C', near(N.n34(11), 2.9, 0.2), N.n34(11)); check('Thermokline fast eben, rund 130 m', near(N.d20(176, V(11)), 130, 15) && near(N.d20(250, V(11)), 130, 25), [N.d20(176, V(11)), N.d20(250, V(11)), N.d20(265, V(11))]);
{ let a = 99, b = 0; for (let lo = 150; lo <= 270; lo += 5) { a = Math.min(a, S(lo, V(11))); b = Math.max(b, S(lo, V(11))); } check('Oberfläche 27 bis 30 °C', a > 26.4 && b < 30.5, [a, b]); }
check('125°W: 5 °C kälter in zwei Monaten', near(S(235, V(15)) - S(235, V(17)), 5, 0.7), [S(235, V(15)), S(235, V(17))]); check('Ende 1998 La Niña', N.n34(22) < -0.5); check('SOI gegen Niño 3.4', N.soi(11) < -0.5 && N.soi(22) > 0);

/* Wirkungen: Lektionen 12 bis 16 */
const G = (k, lo, la, o) => { const a = N.agree(k, lo, la, o); return [N.dif(k, lo, la, o), a[0], a[1]]; };
check('Kiribati dreifacher Regen', near(pct(-173, -2, E(1)), 200, 35), pct(-173, -2, E(1)));
for (const [n, lo, la] of [['Ecuador', -80.5, -2], ['Golfküste', -92, 30]]) check(n + ' nasser', G('rain', lo, la, E(1))[0] > 0 && G('rain', lo, la, E(1))[1] >= 5, G('rain', lo, la, E(1)));
for (const [n, lo, la] of [['Philippinen', 124, 11], ['Nordbrasilien', -58, 1], ['südliches Afrika', 30, -19]]) check(n + ' trockener', G('rain', lo, la, E(1))[0] < 0 && G('rain', lo, la, E(1))[1] <= 2, G('rain', lo, la, E(1)));
check('Winnipeg rund 3 °C milder, 7 von 7', near(N.dif('t', -97, 50, E(1)), 3, 0.6) && N.agree('t', -97, 50, E(1))[0] === 7, G('t', -97, 50, E(1))); check('Westkanada bei La Niña kälter', near(N.dif('t', -112, 53, E(-1)), -0.8, 0.3) && N.agree('t', -112, 53, E(-1))[0] === 3, G('t', -112, 53, E(-1)));
const u2 = p => Math.hypot(N.at('u2', -125, 30, E(p)), N.at('v2', -125, 30, E(p))) * N.KTS; check('Strahlstrom vor Kalifornien 50 auf 67 kt', near(u2(0), 50, 4) && near(u2(1), 67, 4) && u2(-1) < 46, [u2(-1), u2(0), u2(1)]);
check('Mumbai rund −10 %', near(pct(73, 19, E(1, 'jjas')), -10, 5), pct(73, 19, E(1, 'jjas'))); check('Jakarta rund halber Regen', near(pct(107, -6, E(1, 'jjas')), -50, 8), pct(107, -6, E(1, 'jjas')));
const sh = (lo, la, p) => { const o = E(p, 'jjas'); return Math.hypot(N.at('u2', lo, la, o) - N.at('u', lo, la, o), N.at('v2', lo, la, o) - N.at('v', lo, la, o)); }; check('Scherung: Karibik mehr, Ostpazifik weniger', sh(-70, 15, 1) > sh(-70, 15, 0) * 1.15 && sh(-105, 13, 1) < sh(-105, 13, 0));
check('Zürich ohne Signal', N.agree('t', 8.5, 47.4, E(1))[0] === 4, N.agree('t', 8.5, 47.4, E(1)));

/* NAO: Lektionen 17 bis 22 */
{ const a = N.centres(A(1)), m = N.centres(A(0)), b = N.centres(A(-1)); check('Lissabon − Reykjavik 38 / 22 / 4 hPa', near(a.d, 38, 1.5) && near(m.d, 22, 1.5) && near(b.d, 4, 1.5), [a.d, m.d, b.d]); check('Azorenhoch und Islandtief bei positiver NAO stärker', a.az.v > m.az.v && a.ic.v < m.ic.v && b.az.v < m.az.v && b.ic.v > m.ic.v); }
check('Oslo rund 3 °C, Zürich rund 2 °C milder', near(N.dif('t', 11, 60.2, A(1)), 3, 0.5) && near(N.dif('t', 8.5, 47.4, A(1)), 2, 0.4)); check('Zürich 22 von 23', N.agree('t', 8.5, 47.4, A(1)).join() === '22,23', N.agree('t', 8.5, 47.4, A(1)));
check('Lissabon und Madrid rund halber Regen', near(pct(-9.1, 38.8, A(1)), -50, 8) && near(pct(-3.6, 40.5, A(1)), -45, 8)); check('negativ deutlich mehr', pct(-9.1, 38.8, A(-1)) > 50 && pct(-3.6, 40.5, A(-1)) > 40); check('Bergen umgekehrt', pct(5.2, 60.3, A(1)) > 30 && pct(5.2, 60.3, A(-1)) < -30);
check('Winter 2010 am tiefsten', Math.min(...N.D.naoW) === N.D.naoW[30], N.D.naoW[30]);
for (const [p, e, x] of [[1, 371, 480], [0, 380, 466], [-1, 389, 452]]) { const a = N.flight(false, A(p)).h * 60, b = N.flight(true, A(p)).h * 60; check('Flugzeiten bei NAO ' + p, near(a, e, 1.5) && near(b, x, 1.5), [a, b]); }
for (const west of [false, true]) for (const p of [-1, -0.5, 0, 0.5, 1]) { const f = N.flight(west, A(p)); check('Strecke zusammenhängend', f.P.length === 121 && f.P.every((q, i) => Number.isFinite(q.lat) && Number.isFinite(q.crs) && (!i || q.h > f.P[i - 1].h)) && f.nm < f.gcNm * 1.12 && f.nm >= f.gcNm * 0.999, [f.nm, f.gcNm]); }

/* Quiz */
let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
for (const f of Q.FIX) check('Frage: ' + f[1], Q.TYPES.includes(f[0]) && f[3].length === 3 && new Set([f[2], ...f[3]]).size === 4 && f[4].length > 10 && f[5].mode);
for (let i = 0; i < 3000; i++) { const t = i % 2 ? null : Q.TYPES[i % 5], q = Q.makeQ(rnd, t); check('Quiz', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.q && q.why && q.show.mode && (!t || q.type === t), q); }

/* Lektionen: Aufbau, Knöpfe, Ansichten */
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), lt = js('60-lektionen.js'), L = new Function(lt.slice(lt.indexOf('const LESSONS'), lt.indexOf('/* ---------- Werte in den')) + ';return LESSONS;')().filter(l => !l.g);
const VW = { pac: ['all', 'sec', 'west', 'east', 'top'], ev: ['all', 'sec', 'west', 'east', 'top'], wor: ['pac', 'amer', 'asia', 'eu', 'near'], nao: ['all', 'eu', 'near'], fly: ['all', 'east', 'west'] }, KEYS = ['p', 'm', 's', 'col', 'sec', 'view', 'wind', 'walk', 'clouds', 'iso', 'jets', 'track', 'places', 'box', 'base', 'play', 'at', 'set', 'tab'];
check('23 Lektionen', L.length === 23, L.length);
for (const l of L) {
  check(l.t + ': vollständig', l.s && l.b && l.x && l.acts.length >= 2 && l.labels.length && VW[l.set.mode].includes(l.set.view)); check(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why);
  for (const [c, n] of l.acts) { const i = c.indexOf(':'), k = c.slice(0, i), P = k === 'set' ? c.slice(4).split(',').map(x => x.split('=')) : [[k, c.slice(i + 1)]]; check(l.t + ': Knopf ' + n, n.length <= 24 && KEYS.includes(k) && P.every(([a, b]) => KEYS.includes(a) && (a !== 'view' || VW[l.set.mode].includes(b))), c); }
  check(l.t + ': kein ß', !/ß/.test(JSON.stringify(l)));
}
for (const l of L.concat(Q.FIX.map(f => ({ t: f[1], set: f[5] })))) if (l.set.mode === 'nao') check(l.t + ': Farbe passt zur NAO', ['slp', 'tA', 'rainA'].includes(l.set.col), l.set);

console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
