// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Peilungen, Radial/QDM, CDI mit TO/FROM, DME, Steuerung, Übungsfragen.
// Aufruf: node funknavigation/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d, nearA = (a, b, d) => Math.abs(R.w180(a - b)) <= d;
const V = R.STN.vor;
// Ort auf Radial 090 in 20 NM liegt östlich (wahr 093°)
for (const rad of [0, 45, 90, 135, 180, 225, 270, 315, 359]) {
  const p = Object.assign(R.placeAt(rad, 20), { ft: 5000 });
  check('Radial zurück ' + rad, nearA(R.radialOf(p), rad, 1e-6), R.radialOf(p));
  check('QDM = QDR + 180 ' + rad, nearA(R.qdmOf(p, V), rad + 180, 1e-6));
  check('Grundabstand 20 NM', near(R.dmeOf(p).ground, 20, 1e-6));
}
const e = R.placeAt(90, 10); check('R-090 liegt östlich', e.x > 9 * 1.852 && Math.abs(e.z) < 2, e);
check('Missweisung Ost: wahr = mw + 3', R.trueOf(90) === 93 && R.magOf(93) === 90);
// relative Peilung: Steuerkurs + RB = QDM
{ const p = { x: 10, z: -5, ft: 3000 }; for (const h of [0, 77, 200, 345]) check('HDG + RB = QDM ' + h, nearA(h + R.rbOf(p, h), R.qdmOf(p, R.STN.ndb), 1e-9)); }
// CDI: FROM auf dem gewählten Radial, TO auf der Gegenseite; Nadel zeigt zum Kurs
{
  const p = Object.assign(R.placeAt(95, 20), { ft: 5000 });
  let c = R.cdi(p, 90); check('R-095, OBS 090: FROM', c.from && !c.flag); check('R-095, OBS 090: Nadel links (Kurs nördlich = links)', c.dev < 0 && near(c.dev, -5, 1e-6), c.dev);
  c = R.cdi(p, 270); check('R-095, OBS 270: TO', c.to); check('R-095, OBS 270 (einwärts westwärts): Nadel rechts', c.dev > 0 && near(c.dev, 5, 1e-6), c.dev);
  c = R.cdi(Object.assign(R.placeAt(91, 20), { ft: 5000 }), 0); check('abeam: Flagge', c.flag && c.abeam);
  check('Vollausschlag 10° = 5 Punkte', R.cdi(Object.assign(R.placeAt(120, 20), { ft: 5000 }), 90).dots === -5);
  // TO/FROM hängt nicht vom Steuerkurs ab: cdi kennt keinen Steuerkurs
  check('cdi ohne Steuerkurs', R.cdi.length <= 3);
}
// Kegel über der Anlage
{ const p = { x: 0.5, z: 0, ft: 30000 }; check('über der VOR: Flagge (Kegel)', R.cdi(p, 90).cone && R.cdi(p, 90).flag); }
// DME: FL360 über der Anlage ≈ 5.7 NM schräg
{ const p = { x: 0, z: 0, ft: 36000 + V.ft }; check('DME über der Anlage auf 36,000 ft ≈ 5.9 NM', near(R.dmeOf(p).slant, 5.92, 0.05), R.dmeOf(p).slant); }
check('Grund aus Schräg: 10 NM bei 6,076 ft = 9.95 NM', near(R.groundFromSlant(10, 6076.1), Math.sqrt(99), 0.01));
// xtk: rechts der Kurslinie positiv
{ const p = R.placeAt(100, 20); check('R-100, Kurs 090 auswärts: rechts', R.xtk(p, 90) > 0); check('R-100, Kurs 270 einwärts: links', R.xtk(p, 270) < 0); }
// Luvwinkel: Wind von rechts → Steuerkurs nach rechts
check('Wind von rechts: WCA +', R.wcaFor(0, 200, 90, 30) > 8 && R.wcaFor(0, 200, 90, 30) < 9, R.wcaFor(0, 200, 90, 30));
// Abfangen und Halten eines Radials mit Wind
function fly(st, o, sec) { for (let t = 0; t < sec; t += 0.5) R.stepFly(st, 0.5, o); return st; }
{
  const p0 = R.placeAt(60, 25), st = { x: p0.x, z: p0.z, ft: 6000, hdg: 180, bank: 0 };
  const o = { mode: 'vor', crs: 90, ia: 45, tas: 220, wd: 0, ws: 30 };
  fly(st, o, 1200);
  const c = R.cdi(st, 90);
  check('Radial 090 abgefangen (|dev| < 0.5°)', Math.abs(c.dev) < 0.5 && c.from, c);
  check('Kurs über Grund ≈ 090', nearA(st.trk, 90, 1), st.trk);
  check('Steuerkurs mit Luv nach links (Wind von Norden)', R.w180(st.hdg - 90) < -5, st.hdg);
}
{ // einwärts TO
  const p0 = R.placeAt(262, 60), st = { x: p0.x, z: p0.z, ft: 6000, hdg: 0, bank: 0 };
  const o = { mode: 'vor', crs: 90, ia: 30, tas: 220, wd: 200, ws: 25 };
  fly(st, o, 500);
  const c = R.cdi(st, 90); check('Einwärts auf R-270 (Kurs 090): TO, zentriert', c.to && Math.abs(c.dev) < 0.5, c);
}
{ // Homing endet am NDB
  const p0 = { x: 30, z: -20 }, st = { x: p0.x, z: p0.z, ft: 4000, hdg: 0, bank: 0 };
  let mn = 1e9; for (let t = 0; t < 1500; t += 0.5) { R.stepFly(st, 0.5, { mode: 'home', hdg: 0, tas: 150, wd: 0, ws: 40 }); mn = Math.min(mn, R.groundKm(st, R.STN.ndb)); }
  check('Homing erreicht das NDB', mn < 0.8, mn);
}
{ // DME-Bogen hält 15 NM
  const p0 = R.placeAt(180, 15), st = { x: p0.x, z: p0.z, ft: 6000, hdg: 270, bank: 0 };
  const o = { mode: 'arc', arcR: 15, arcDir: 1, tas: 200, wd: 300, ws: 20 };
  let mx = 0; for (let t = 0; t < 900; t += 0.5) { R.stepFly(st, 0.5, o); if (t > 60) mx = Math.max(mx, Math.abs(R.dmeOf(st).ground - 15)); }
  check('DME-Bogen ±0.3 NM', mx < 0.3, mx);
  check('Bogen im Uhrzeigersinn: Radial wächst', R.radialOf(st) > 200 || R.radialOf(st) < 90, R.radialOf(st));
}
// Fragen: 700 zufällige, richtige Antwort vorhanden und eindeutig, Antworten verschieden
{
  const rnd = R.rng(42); let n = 0, fine = 0;
  for (let i = 0; i < 700; i++) {
    const q = R.makeQuestion(rnd, R.QTYPES[i % R.QTYPES.length]); n++;
    const uniq = new Set(q.a).size === q.a.length;
    if (q.a.length === 4 && uniq && q.c >= 0 && q.c < 4 && q.q && q.why) fine++; else if (n - fine < 4) console.log('Frage', q);
    if (q.type === 'tofrom') { const c = R.cdi(q.p, q.obs); if (q.a[q.c] !== (c.to ? 'TO' : 'FROM')) console.log('TO/FROM falsch', q); }
  }
  check('Fragen gültig', fine === n, fine + ' / ' + n);
}
console.log(bad ? bad + ' Fehler, ' + ok + ' in Ordnung' : 'Alles in Ordnung: ' + ok + ' Prüfungen');
process.exit(bad ? 1 : 0);
