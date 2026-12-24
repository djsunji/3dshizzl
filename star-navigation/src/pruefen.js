// Prüft die Rechnung und die Texte des Moduls. Aufruf: node star-navigation/src/pruefen.js
const S = require('./js/02-sterne.js'), M = require('./js/05-rechnen.js'), Q = require('./js/08-fragen.js'), fs = require('fs'), path = require('path');
// 08-fragen.js nutzt die Helfer aus 05-rechnen.js als Globale der Seite
Object.assign(global, M, { p3: a => String(Math.round(M.n360(a)) % 360).padStart(3, '0') + '°' });
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 30) console.log('FEHLER', t); } }, nah = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`), rnd = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
/* Sterne: bekannte Werte (Nautical Almanac, ganze Grad) */
ok(Object.keys(S.NAVST).length === 57, '57 Sterne'); ok(S.STERNE.length > 1100, 'Anzahl Sterne');
for (const [k, sha, dec] of [['Sirius', 258.4, -16.75], ['Capella', 280.4, 46.02], ['Vega', 80.5, 38.8], ['Arcturus', 145.8, 19.05], ['Rigel', 281.0, -8.17], ['Acrux', 173.0, -63.25]]) { const s = S.STERNE[S.NAVST[k]]; nah(M.shaOf(s[0]), sha, 0.25, 'SHA ' + k); nah(s[1], dec, 0.12, 'Dec ' + k); }
ok(S.STERNE[S.MEHR.Polaris][1] > 89.3, 'Polaris weniger als 1° vom Pol');
/* Kugel: Hin und zurück, Höhe und Bildpunkt */
for (let i = 0; i < 4000; i++) {
  const a = [rnd() * 170 - 85, rnd() * 360 - 180], z = rnd() * 360, d = rnd() * 5000 + 5, b = M.dest(a, z, d); nah(M.distNM(a, b), d, 0.05, 'dest Strecke'); if (d < 4000 && Math.abs(a[0]) < 80) ok(Math.abs(M.n180(M.brg(a, b) - z)) < 0.02, 'dest Peilung');
  const q = M.altAz(a, b); nah((90 - q.h) * 60, d, 0.05, 'Zenitdistanz = Strecke'); const v = M.llOf(M.vOf(a)); nah(v[0], a[0], 1e-6, 'llOf'); nah(M.n180(v[1] - a[1]), 0, 1e-6, 'llOf Länge');
}
nah(M.altAz([47, 8], [90, 0]).h, 47, 1e-9, 'Polhöhe = Breite'); nah(M.mod(M.gst(24) - M.gst(0), 360), 0.98565, 0.001, 'Sterntag'); nah(M.gst(1) - M.gst(0), 15.041, 0.001, '15.04° je Stunde');
/* Standlinien */
for (let i = 0; i < 3000; i++) {
  const P = [rnd() * 40 - 20, rnd() * 40 - 20], z0 = rnd() * 360, st = [0, 120, 240].map(k => ({ z: M.n360(z0 + k), h: 45 })), o = { P, st, lat: 31, gs: 290, trk: rnd() * 360, move: true, cor: true, dt: [8, 4, 0] }; let F = M.fixOf(M.shots(o)); nah(F[0], P[0], 1e-6, 'Standort x'); nah(F[1], P[1], 1e-6, 'Standort y');
  F = M.fixOf(M.shots(Object.assign({}, o, { bias: 12 }))); nah(Math.hypot(F[0] - P[0], F[1] - P[1]), 0, 1e-6, 'gleicher Fehler hebt sich bei 120° auf');
  F = M.fixOf(M.shots(Object.assign({}, o, { watch: 60 }))); nah(F[0] - P[0], -15 * M.cosD(31), 1e-6, 'Uhr 60 s vor: 15′ nach Westen'); nah(F[1], P[1], 1e-6, 'Uhr: Breite bleibt');
  F = M.fixOf(M.shots(Object.assign({}, o, { cor: false }))); const c = M.coriolis(290, 31), dx = F[0] - P[0], dy = F[1] - P[1]; nah(dx * M.cosD(o.trk) - dy * M.sinD(o.trk), -c, 1e-6, 'Coriolis: links vom Kurs'); nah(dx * M.sinD(o.trk) + dy * M.cosD(o.trk), 0, 1e-6, 'Coriolis: nicht längs');
  const A = { z: rnd() * 360, a: rnd() * 20 }, B = { z: A.z + 30 + rnd() * 100, a: rnd() * 20 }, x = M.cross(A, B); nah(x[0] * M.sinD(A.z) + x[1] * M.cosD(A.z), A.a, 1e-6, 'Schnitt auf A'); nah(x[0] * M.sinD(B.z) + x[1] * M.cosD(B.z), B.a, 1e-6, 'Schnitt auf B');
}
// Uhrfehler gegen die Himmelsrechnung: Bildpunkt 60 s später liegt 15′ weiter westlich
{ const s = S.STERNE[S.NAVST.Rigel]; nah(M.n180(M.gpOf(s, 8.5 + 1 / 60)[1] - M.gpOf(s, 8.5)[1]) * 60, -15.04, 0.01, 'Bildpunkt nach 60 s'); }
nah(M.coriolis(290, 31), 3.92, 0.05, 'Coriolis'); nah(M.accTilt(0.01), 34.4, 0.1, '0.01 g'); nah(M.refr(25, 0), 2.1, 0.1, 'Refraktion am Boden'); nah(M.refr(25, 20000), 1.1, 0.1, 'Refraktion in 20 000 ft');
/* Messung: Einzelwert bis etwa 30′, Mittel über 120 s klein */
{ let mx = 0; for (let s = 0; s < 120; s++) mx = Math.max(mx, Math.abs(M.wobble(s))); ok(mx > 25 && mx < 50, 'Zappeln ' + mx); ok(Math.abs(M.wobMean(0, 120)) < 5, 'Mittel ' + M.wobMean(0, 120)); }
/* Flug */
{ const d = M.fly(false), f = M.fly(true); ok(d.F.length === 0 && f.F.length >= 6, 'Anzahl Standorte'); ok(d.end.off > 90 && f.end.off < 20, `Fehler am Ende ${d.end.off} / ${f.end.off}`); ok(Math.abs(d.end.off / d.T - 15) < 1.5, '15 NM je Stunde: ' + d.end.off / d.T); ok(M.distNM(f.end.P, M.FLT.B.ll) < 30, 'kommt an'); nah(M.distNM(M.FLT.A.ll, M.FLT.B.ll), 2110, 6, 'Strecke im Text'); ok(d.R.every(r => r.off <= r.r + 8), 'Kreis der Unsicherheit umfasst den wahren Ort'); }
/* Aufgaben */
for (const k of Q.QK) for (let i = 0; i < 1500; i++) { const q = Q.makeQuestion(rnd, k); ok(q.a.length === 4, k + ': vier Antworten, hat ' + q.a.length + ' ' + q.q); ok(new Set(q.a).size === q.a.length, k + ': Antworten verschieden'); ok(q.c >= 0 && q.c < q.a.length, k + ' richtig'); ok(!/NaN|undefined|null/.test(q.q + q.a.join() + q.why), k + ' Text: ' + q.q + q.a.join('|')); }
/* Texte der Lektionen */
{ const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function('TREF', src.slice(0, src.indexOf('/* ---------- Lektion öffnen')) + 'return LESSONS;')(8.5), l = L.filter(x => !x.g); ok(l.length === 23, 'Lektionen ' + l.length);
  l.forEach((x, i) => { const w = `Lektion ${i + 1} ${x.t}`; ok(/class="ex (no|yes)"/.test(x.x), w + ': sagt nicht, ob geprüft'); ok(x.q.a.length === 4 && new Set(x.q.a).size === 4 && x.q.c < 4, w + ': Antworten'); ok(x.acts.length >= 2 && x.acts.length <= 4, w + ': Knöpfe'); ok(!/ß|—|–/.test(JSON.stringify(x)), w + ': Zeichen'); ok((x.b.match(/<p>/g) || []).length === (x.b.match(/<\/p>/g) || []).length, w + ': p'); }); }
console.log(bad ? `${bad} von ${n} Prüfungen falsch` : `${n} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
