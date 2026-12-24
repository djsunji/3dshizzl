// Prüft Rechenkern und Lektionen: node gravity-waves/src/pruefen.js
const fs = require('fs'), path = require('path'), G = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b}`), fpm = w => w * G.FPM;

// Luftpaket: Schwingungsdauer nach Brunt und Väisälä
for (const k of ['inv', 'iso', 'isa']) { const p = G.parcel(0, k).per; near(p, 2 * Math.PI / Math.sqrt(9.81 / 280 * (9.8 - G.LAPSE[k].g) / 1000), 0.5, 'Schwingungsdauer ' + k); let hi = -1e9, lo = 1e9; for (let t = 60; t < G.OST; t++) { const q = G.parcel(t, k); hi = Math.max(hi, q.y); lo = Math.min(lo, q.y); ok(q.y * q.dT <= 1e-9, k + ' oben kälter, unten wärmer ' + t); } ok(hi <= G.OUP + 1 && lo < -0.5 * G.OUP, k + ' schwingt durch die Ruhelage'); }
ok(G.parcel(0, 'inv').per < G.parcel(0, 'iso').per && G.parcel(0, 'iso').per < G.parcel(0, 'isa').per, 'stabiler heisst schneller'); near(G.parcel(0, 'iso').per / 60, 5.7, 0.06, 'Lektion: 5.7 min'); near(G.natural('iso', 40), 7000, 60, 'Lektion: 7 km'); near(G.natural('iso', 20) * 2, G.natural('iso', 40), 1e-6, 'halber Wind, halbe Wellenlänge'); near(G.OUP * G.FT, 2600, 30, 'Lektion: 2,600 ft');
eq(G.parcel(500, 'dry').y, G.OUP, 'neutral: bleibt'); near(G.parcel(500, 'dry').dT, 0, 1e-9, 'neutral: gleich warm'); ok(G.parcel(500, 'sup').y > G.OUP && G.parcel(200, 'sup').dT > 0, 'labil: steigt weiter');

// Gebirgswellen
for (const air in G.AIR) for (const kt of [0, 10, 20, 30, 40, 50, 60]) for (const ang of [0, 30, 60, 75]) {
  const R = G.wave(kt, ang, air), id = [air, kt, ang].join(' '); ok([R.up, R.dn, R.lam, R.amp, R.rotor, R.brk].every(isFinite), id + ' Zahlen'); let cross = 0; for (let i = 0; i <= G.NX; i += 5) for (let j = 1; j <= G.NZ; j++) if (R.E[j * (G.NX + 1) + i] + G.DZ < R.E[(j - 1) * (G.NX + 1) + i]) cross++; eq(cross, 0, id + ' Stromlinien kreuzen sich nicht');
}
{ let a = 0, l = 0, d = 0; for (const kt of [20, 30, 40, 50, 60]) { const R = G.wave(kt, 0, 'trap'); ok(R.amp > a && R.lam > l && R.dn < d, 'mehr Wind, längere und höhere Welle ' + kt); a = R.amp; l = R.lam; d = R.dn; } }
eq(G.report(G.wave(20, 0, 'trap').dn), 'MOD MTW', 'Lektion: 20 kt'); eq(G.report(G.wave(30, 0, 'trap').dn), 'SEV MTW', 'Lektion: 30 kt'); eq(G.report(-3), 'SEV MTW', 'Grenze 3 m/s'); ok(fpm(-G.wave(50, 0, 'trap').dn) > 1500, 'Lektion: mehr als 1,500 ft/min'); ok(G.wave(10, 0, 'trap').up < 0.8, '10 kt: fast keine Welle'); ok(G.wave(40, 0, 'none').cr.length === 0, 'labil: keine Welle');
near(G.wave(40, 60, 'trap').Uc * G.KT, 20, 0.01, 'Lektion: 60° daneben, 20 kt'); near(G.wave(40, 30, 'trap').Uc * G.KT, 34.6, 0.1, 'Lektion: 30° daneben, 35 kt'); ok(G.wave(50, 0, 'trap').rotor > 0.7 && G.wave(30, 0, 'trap').rotor < 0.2, 'Rotor erst bei starkem Wind');
for (const kt of [50, 60]) { const R = G.wave(kt, 0, 'vert'); ok(R.brk > 0.5 && R.bz * G.FT > 20000 && R.bz * G.FT < 39000, 'Lektion: bricht zwischen 20,000 und 39,000 ft ' + kt + ': ' + R.bz * G.FT); } ok(G.wave(30, 0, 'vert').brk < 0.05, '30 kt: bricht nicht');
{ const R = G.wave(50, 0, 'trap'), q = G.clouds(R, 'dry'); ok(!q.cap && !q.low && !q.high && !q.rotor, 'trocken: keine Wolken'); const s = G.clouds(R, 'some'), w = G.clouds(R, 'wet'); ok(w.low[1] > s.low[1] && w.low[2] < s.low[2], 'feuchter: dickere Linsen'); }

// Überflug mit der DA42
for (const ft of [13000, 15000, 18000]) for (const kt of [20, 30, 40, 50]) for (const cut of [90, 45]) { const Q = G.crossing({ kt, ang: 0, air: 'trap', ft, cut, turn: null }), id = [ft, kt, cut].join(' '); ok(Q.P.length > 600 && Q.P.every(p => isFinite(p.x + p.y + p.z + p.vz)), id + ' Zahlen'); if (cut === 90) ok(Q.over !== null, id + ' kommt über den Kamm'); if (kt === 20) ok(Q.loss * G.FT < 100, id + ' ruhig'); }
near(G.crossing({ kt: 50, ang: 0, air: 'trap', ft: 15000, cut: 90, turn: null }).loss * G.FT, 1000, 100, 'Lektion: rund 1,000 ft Verlust'); { const T = G.crossing({ kt: 50, ang: 0, air: 'trap', ft: 15000, cut: 45, turn: 400 }), e = T.P[T.P.length - 1]; ok(e.x > 25000 && T.over === null, 'Umkehr führt weg vom Kamm'); }

// Morning Glory: Messwerte vom 4. Oktober 1979
eq(G.MC, 11.2, 'Geschwindigkeit'); eq(G.ML, 10000, 'Abstand der Rollen'); eq(G.MH, 630, 'Tiefe der stabilen Schicht'); near(G.MC * G.KT, 22, 0.3, 'Lektion: 22 kt'); near(G.MH * G.FT, 2100, 40, 'Lektion: 2,100 ft');
ok(G.glory(1200, 700).w > 2 && G.glory(-1200, 700).w < -2, 'vorn hinauf, hinten hinunter'); near(G.glory(0, 700).w, 0, 0.35, 'über dem Berg weder noch'); eq(G.glory(500, 700, 0).w, 0, 'ohne Inversion keine Welle');
{ let mx = 0, p = 0, f = null, e = null; for (let t = 0; t <= G.MGT; t++) { const s = G.station(t); mx = Math.max(mx, s.gust); p = Math.max(p, s.p - 1012); if (s.kt > 12 && f === null) f = t; if (f !== null && e === null && s.kt < 8) e = t; ok(s.kt > 0 && s.kt < 32, 'Wind ' + t); } ok(mx > 20 && mx < 32, 'Lektion: Böen über 20 kt: ' + mx); near(p, 1.1, 0.25, 'Lektion: rund 1 hPa'); near((e - f) / 60, 7, 3, 'Lektion: 5 bis 10 Minuten Wind'); near(G.crestX(G.TPASS), 0, 1e-6, 'erste Rolle über dem Platz'); }
near(G.ARR - 24, 6.17, 0.2, 'Ankunft um 0610'); { const q = G.breeze(G.MEET); near(q.w[20][0], q.e[20][0], 5000, 'Seewinde treffen sich um 2100'); ok(G.breeze(20).b.length === 0 && G.breeze(25).b.length === 41, 'Welle erst nach dem Treffen'); }

// Segelflug und Landung
ok(G.glide('front').P.at(-1).y > 1000 && G.glide('front').hit === null, 'vor der Wolke: steigt'); ok(G.glide('top').P.at(-1).y < 700 && G.glide('top').hit === null, 'über dem Berg: sinkt langsam'); ok(G.glide('back').hit !== null, 'dahinter: Aussenlandung');
for (const rwy of ['03', '21']) for (const when of ['before', 'final', 'after']) for (const ga of [null, 12, 25]) { const Q = G.landing({ rwy, when, ga }), id = [rwy, when, ga].join(' '); ok(Q.P.every(p => isFinite(p.x + p.y + p.ias) && p.y >= 0), id + ' Zahlen'); if (ga === null) ok(Q.td && Q.td.past > 0 && !Q.over, id + ' landet auf der Piste'); else ok(!Q.td && Q.P.at(-1).y > 200, id + ' steigt weg'); if (when === 'before' && ga === null) ok(Q.max < 66.5 && Q.min > 63.5, id + ' ruhig'); if (when === 'final' && ga === null) ok(Q.max > 69, id + ' Fahrt springt: ' + Q.max); }
{ const Q = G.landing({ rwy: '03', when: 'final', ga: null }), a = Q.at(12).u, b = Math.max(...Q.P.map(p => p.u)); ok(a < 4 && b > 18 && b < 26, 'Lektion: 20 kt Gegenwind auf 03'); const R = G.landing({ rwy: '21', when: 'final', ga: null }); ok(R.at(0).u > 18 && R.at(45).u < 5, 'Lektion: 20 kt Rückenwind auf 21, der aufhört'); }

// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')().filter(l => l.t), lbl = fs.readFileSync(path.join(__dirname, 'js/70-start.js'), 'utf8');
eq(L.length, 24, 'Zahl der Lektionen');
L.forEach((l, i) => { const id = 'Lektion ' + (i + 1); ok(l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, id + ' Frage'); eq(new Set(l.q.a).size, 4, id + ' Antworten verschieden'); ok(l.x && l.b && l.s && l.set && l.acts.length && l.labels, id + ' vollständig'); ok(!/—/.test(l.b + l.x + l.s), id + ' ohne Geviertstrich');
  for (const [a, t] of l.acts) ok(t && /^(view|t|tab|flow|lap|w0|kt|ang|air|wet|show|ft|cut|turn|inv|mwet|rwy|when|dec|pos):/.test(a), id + ' Knopf ' + a); for (const s of l.labels) ok(lbl.includes(`'${s}'`), id + ' Beschriftung ' + s); });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
