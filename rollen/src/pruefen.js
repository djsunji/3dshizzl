// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Netz und Abzweigungen, Rollhalteorte, Schilder, Rollweg, Verkehr, Signale, Fragen.
// Aufruf: node rollen/src/pruefen.js
const X = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);

// Richtungen: +x = Westen, +z = Norden
near(X.hdg(1, 0), 270, 1e-6, 'Kurs West'); near(X.hdg(0, 1), 0, 1e-6, 'Kurs Nord'); near(X.hdg(-1, 0), 90, 1e-6, 'Kurs Ost'); near(X.hdg(X.X2.ux, X.X2.uz), 330, 0.01, 'Piste 33');
// Hot Spot 1: aus N1 rechts auf A (Osten, zur Piste 27), links auf A nach Westen, geradeaus nach B
const c1 = X.choices('T1', 'J1'); ok(c1.right === 'X' && c1.left === 'J2' && c1.straight === 'RB', 'Abzweigungen bei HS 1'); ok(X.turnOf('X', 'E1', 'R1') === 'left', 'von A links auf A1'); ok(X.turnOf('E1', 'R1', 'RB') === 'left', 'aus A1 links auf die Piste 27');
ok(!Object.values(X.choices('J1', 'RB')).includes('R1'), 'keine Abzweigung gegen die Startrichtung');
for (const [a, b] of X.EDGES) ok(X.N[a] && X.N[b], 'Kante ' + a + b);

// Rollhalteorte: 90 m von der Pistenachse, CAT II/III weiter weg, an 15/33 über 75 m senkrecht zur Achse
for (const id of ['H1', 'HB', 'HC', 'HD']) near(Math.abs(X.H[id].z), 90, 0.01, id);
ok(Math.abs(X.H.H1C.z) >= 107.5, 'CAT II/III mindestens 107.5 m'); for (const id of ['HXW', 'HXE']) ok(X.distX2(X.H[id].x, X.H[id].z) >= 75, id + ' Abstand 15/33');
const P = X.pathOf(['TP', 'TS', 'T2', 'T1', 'J1', 'X', 'E1', 'R1', 'RB']), hs = X.holdsOn(P).filter(o => o.toward).map(o => o.h.id); ok(hs.join() === 'I1,HXW,H1C,H1', 'Halteorte auf dem Weg: ' + hs);
ok(!X.holdsOn(P).find(o => o.h.id === 'HXE').toward, 'HXE liegt hinter der Kreuzung');
const wrong = X.holdsOn(X.pathOf(['T2', 'T1', 'J1', 'RB', 'RC'])).filter(o => o.toward).map(o => o.h.id); ok(wrong.join() === 'I1,HB', 'falsche Abzweigung: ' + wrong);
for (const o of X.holdsOn(P)) near(o.sLine - o.s, X.NOSE, 1e-9, 'Radomspitze vor dem Bugrad');

// Rollweg: Bugrad auf dem Weg, Radstand konstant, Hauptfahrwerk schneidet die Kurve, Tempo in Kurven
let inside = 0; for (let s = 5; s < P.len; s += 7) { const p = X.poseAt(P, s); near(Math.hypot(p.nx - p.x, p.nz - p.z), X.WB, 0.02, 'Radstand bei ' + s); }
{ const K = X.pathOf(['T2', 'T1', 'J1']), cs = K.corners[0].s, m = X.poseAt(K, cs + 36), c = [900 + 32, X.TLZ + 32]; inside = Math.hypot(m.x - c[0], m.z - c[1]) - Math.hypot(m.nx - c[0], m.nz - c[1]); ok(inside < -1, 'Hauptfahrwerk innen: ' + inside); near(X.vMax(K, cs + 10, null) / X.KT, 10, 0.5, 'Kurventempo'); }
ok(X.vMax(P, 100, 100) < 0.01, 'Halt'); near(X.stopDist(10), 38.5, 0.1, 'Bremsweg');

// Schilder: links steht links aus Sicht des Lesers, Pflichtschilder an jedem Rollhalteort beidseits
for (const s of X.SIGNS) { const h = s.h * X.DEG, dx = -Math.sin(h), dz = Math.cos(h); if (/^(A1|B|C|D|Xw|Xe)[lr]$/.test(s.id)) { const H = X.HOLDS.filter(q => q.pat === 'A').sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0], r = (s.x - H.x) * -dz + (s.z - H.z) * dx; ok(s.side === 'r' ? r > 11.5 : r < -11.5, 'Seite von ' + s.id); ok(s.p.some(q => q[0] === 'm' && q[1] === H.sign), 'Aufschrift ' + s.id + ' = ' + H.sign); } }
// 15-33: aus Westen kommend (Kurs Ost) liegt der Anfang der Piste 15 (Norden) links
ok(X.N.XN[1] > X.AZ && X.H.HXW.sign === '15-33' && X.H.HXE.sign === '33-15', 'Reihenfolge 15-33');

// Verkehr: Landung kommt aus Osten, setzt auf, rollt bei C ab; Durchstart bleibt in der Luft; Dash 8 hebt vor dem Pistenende ab
{ let y = 1e9, t = 0, up = false; for (; t < 60; t += 0.5) { const p = X.landing(t, 2100, null); if (p.y > y + 0.01) up = true; y = p.y; } ok(!up, 'Landung sinkt stetig'); ok(X.landing(0, 2100).x === -2100, 'Beginn'); ok(X.landing(60, 2100).y === 0, 'am Boden'); const g = X.landing(150, 2100); ok(Math.abs(g.z) > 30, 'von der Piste weg'); }
{ let m = 1e9; for (let t = 0; t < 60; t += 0.5) m = Math.min(m, X.landing(t, 5200, 3800).y); ok(m > 60, 'Durchstart: tiefster Punkt ' + m); }
{ let l = 0; for (let t = 0; t < 60; t += 0.2) { const p = X.dashTo(t); ok(p.y >= 0, 'Dash 8 nie unter dem Boden'); if (!l && p.y > 0.5) l = p.s; } ok(l > 0 && l < X.X2.s1, 'Dash 8 hebt ab bei ' + l); }

// Lichtsignale (SERA Anhang 1), Einwinker, Schweregrade
const L = id => X.LIGHTS.find(l => l.id === id); ok(L('gs').gnd === 'Cleared for take-off' && L('gs').air === 'Cleared to land', 'Grün dauernd'); ok(L('rs').gnd === 'Stop', 'Rot dauernd'); ok(L('py').gnd === null, 'Leuchtkugel nur im Flug');
ok(new Set(X.MARSH.map(m => m.id)).size === 10, 'Einwinker'); ok(X.severity(null) === 'D' && X.severity(100) === 'A' && X.severity(1000) === 'B' && X.severity(5000) === 'C', 'Schweregrade');

// Übungsfragen: vier verschiedene Antworten, die richtige am angegebenen Platz
const R = X.rng(7), seen = new Set(); for (let i = 0; i < 1200; i++) { const q = X.makeQuestion(R, ['sign', 'light', 'marsh', 'rule', null][i % 5]); seen.add(q.key); ok(q.a.length === 4 && new Set(q.a).size === 4 && q.a[q.c] === q.right && q.why, 'Frage ' + q.q); }
ok(seen.size > 35, 'verschiedene Fragen: ' + seen.size);
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
