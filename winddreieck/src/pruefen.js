// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Winddreieck vorwärts und rückwärts, Anteile, Uhrregel, Wind finden,
// 1-in-60, Strecke, Flugschritt mit Wind und Übungsfragen.
// Aufruf: node winddreieck/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d, nearA = (a, b, d) => Math.abs(R.w180(a - b)) <= d;

// ohne Wind: Kurs = Steuerkurs, GS = TAS
{ const r = R.fromHeading(70, 110, 0, 0); check('kein Wind', nearA(r.trk, 70, 1e-9) && near(r.gs, 110, 1e-9) && near(r.drift, 0, 1e-9), r); }
// Gegenwind und Rückenwind genau von vorn/hinten
check('Gegenwind 20 kt', near(R.fromHeading(90, 110, 90, 20).gs, 90, 1e-9));
check('Rückenwind 20 kt', near(R.fromHeading(90, 110, 270, 20).gs, 130, 1e-9));
// Wind von links (Nord auf Kurs Ost) → Abtrift nach rechts (Süden, Kurs > 90)
{ const r = R.fromHeading(90, 110, 0, 20); check('Wind von links → Drift rechts', r.drift > 0 && nearA(r.trk, 90 + Math.atan2(20, 110) / (Math.PI / 180), 1e-9), r); }
// rückwärts: Wind von rechts → Luvwinkel nach rechts; vorwärts mit dem Ergebnis gibt wieder den Kurs
for (const [trk, tas, wd, ws] of [[60, 110, 300, 25], [60, 110, 120, 25], [0, 100, 90, 30], [215, 150, 30, 40], [350, 240, 200, 60], [100, 95, 90, 20]]) {
  const s = R.forTrack(trk, tas, wd, ws), f = R.fromHeading(s.hdg, tas, wd, ws);
  check(`hin und zurück ${trk}/${tas} ${wd}/${ws}`, nearA(f.trk, trk, 1e-9) && near(f.gs, s.gs, 1e-9), { s, f });
  check(`WCA zur Windseite ${trk} ${wd}`, Math.sign(s.wca) === Math.sign(Math.sin((wd - trk) * Math.PI / 180)) || Math.abs(s.wca) < 1e-9, s.wca);
}
// Beispiel aus dem Lehrbuch: TR 060, TAS 110, W/V 300/25 → Wind von links hinten, WCA ≈ −11°, GS ≈ 120 kt
{ const s = R.forTrack(60, 110, 300, 25); check('Beispiel WCA', near(s.wca, -11.3, 0.2), s.wca); check('Beispiel GS', near(s.gs, 119.9, 0.5), s.gs); }
// zu viel Wind
check('Wind stärker als TAS quer: nicht lösbar', !R.forTrack(0, 50, 90, 60).ok);
// Anteile
{ const c = R.comps(270, 300, 20); check('Gegenwind 30° ≈ 17.3', near(c.head, 17.32, 0.01)); check('Seitenwind von rechts 10', near(c.cross, 10, 1e-9)); }
{ const c = R.comps(270, 240, 20); check('Seitenwind von links', c.cross < 0); }
check('Rückenwind negativ', R.comps(90, 270, 15).head < 0);
// Uhrregel
check('Uhr 15° = ¼', R.clockFrac(15) === 0.25); check('Uhr 30° = ½', R.clockFrac(30) === 0.5); check('Uhr 45° = ¾', R.clockFrac(45) === 0.75); check('Uhr 80° = ganz', R.clockFrac(80) === 1);
check('Uhr −30° = ½', R.clockFrac(-30) === 0.5); check('Uhr 150° (Rückenwind schräg) = ½', R.clockFrac(150) === 0.5);
// Uhrregel ist nahe am Sinus (höchstens ~0.13 daneben)
for (let a = 0; a <= 90; a += 5) check('Uhr ≈ sin ' + a, Math.abs(R.clockFrac(a) - Math.sin(a * Math.PI / 180)) < 0.14, [R.clockFrac(a), Math.sin(a * Math.PI / 180)]);
// grösste Abtrift: 20 kt bei 120 kt TAS = 10°; genau atan(20/120) ≈ 9.5°
check('grösste Abtrift', R.maxDrift(20, 120) === 10);
// Wind finden: aus dem vorwärts gerechneten Dreieck kommt der Wind zurück
for (const [h, tas, wd, ws] of [[60, 110, 300, 25], [0, 100, 90, 30], [215, 150, 30, 40], [123, 180, 250, 35]]) {
  const r = R.fromHeading(h, tas, wd, ws), f = R.findWind(h, tas, r.trk, r.gs);
  check(`Wind finden ${wd}/${ws}`, nearA(f.wd, wd, 1e-6) && near(f.ws, ws, 1e-6), f);
}
// 1-in-60
check('1-in-60: 3 NM nach 20 NM = 9°', R.trackErr(3, 20) === 9);
check('Schliesswinkel 3 NM bei 40 NM = 4.5°', R.closingAng(3, 40) === 4.5);
for (const along of [6, 10, 20, 60]) check('1-in-60 nahe am Arcustangens ' + along, Math.abs(R.trackErr(1, along) / R.trackErrExact(1, along) - 1) < 0.06, [R.trackErr(1, along), R.trackErrExact(1, along)]);
// Strecke: 60 NM auf 060
{
  const { A, B } = R.ROUTE;
  check('Strecke 60 NM', near(R.groundKm(A, B) / R.NMK, 60, 1e-9)); check('Strecke 060', nearA(R.brgT(A, B), 60, 1e-9));
  const p = R.onLeg(20, 3), l = R.legPos(p);
  check('onLeg/legPos', near(l.along, 20, 1e-9) && near(l.xt, 3, 1e-9) && near(l.togo, 40, 1e-9), l);
  check('rechts der Linie liegt südöstlich', p.z > R.onLeg(20, 0).z);
}
// Fliegen: Kursmodus mit dem richtigen Wind bleibt auf der Linie; mit falsch vorhergesagtem Wind driftet es weg
function fly(st, o, sec) { for (let t = 0; t < sec; t += 0.5) R.stepFly(st, 0.5, o); return st; }
{
  const A = R.ROUTE.A, base = { mode: 'trk', trk: 60, tas: 110, wd: 330, ws: 25, fwd: 330, fws: 25 };
  const st = fly({ x: A.x, z: A.z, hdg: 60, bank: 0 }, base, 20 * 60), l = R.legPos(st);
  check('Kursmodus hält die Linie', Math.abs(l.xt) < 0.15, l); check('Kursmodus: Steuerkurs nach links (Wind von links)', st.hdg < 55, st.hdg);
  check('GS ≈ Rechnung', near(st.gs, R.forTrack(60, 110, 330, 25).gs, 0.01), st.gs);
  const st2 = fly({ x: A.x, z: A.z, hdg: 60, bank: 0 }, Object.assign({}, base, { fwd: 330, fws: 10 }), 20 * 60), l2 = R.legPos(st2);
  check('falscher Wind (zu schwach): Ablage nach rechts', l2.xt > 1, l2);
  // Steuerkurs fest, Wind von links: Spur rechts der Linie
  const st3 = fly({ x: A.x, z: A.z, hdg: 60, bank: 0 }, { mode: 'hdg', hdg: 60, tas: 110, wd: 330, ws: 25 }, 15 * 60), l3 = R.legPos(st3);
  check('Steuerkurs fest: Abtrift rechts', l3.xt > 4 && nearA(st3.trk, R.fromHeading(60, 110, 330, 25).trk, 1e-9), l3);
}
// Übungsfragen: vier verschiedene Antworten, die richtige ist dabei
{
  const rnd = R.rng(12345); let n = 0;
  for (const t of R.QTYPES) for (let i = 0; i < 120; i++) {
    const q = R.makeQuestion(rnd, t); n++;
    check('Frage ' + t + ': 4 Antworten', q.a.length === 4 && new Set(q.a).size === 4, q.a);
    check('Frage ' + t + ': richtige Antwort', q.c >= 0 && q.c < 4, q);
    check('Frage ' + t + ': keine NaN', !/NaN|undefined|Infinity/.test(q.q + q.a.join() + q.why), q);
  }
  console.log(n, 'Fragen geprüft');
}
console.log(ok, 'Prüfungen bestanden', bad ? bad + ' FEHLER' : '');
process.exit(bad ? 1 : 0);
