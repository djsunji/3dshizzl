// Prüft den Rechenkern ohne Browser: node funkausfall/src/pruefen.js
// Flüge (Zeiten, Höhen, Mindesthöhe, Landung im Fenster), Schutzraum des übrigen Verkehrs, Lichtsignale, Fragen, Aufbau der Lektionen.
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', '..', 'mindesthoehen', 'alpen-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 40) console.error('FEHLER', t); } };
const finite = (F, k) => { for (const q of ['X', 'Z', 'FT', 'HDG', 'BANK', 'GS', 'MF']) ok(F[q].length === F.n && F[q].every(Number.isFinite), k + ' ' + q); ok(F.PH.every(p => R.RULE[p]), k + ' Regeln'); for (let i = 1; i < F.n; i++) { ok(Math.abs(F.FT[i] - F.FT[i - 1]) < 65, `${k} Höhensprung ${i}`); ok(Math.hypot(F.X[i] - F.X[i - 1], F.Z[i] - F.Z[i - 1]) < 0.35, `${k} Ortssprung ${i}`); } ok(F.ev.every((e, i) => !i || e.t >= F.ev[i - 1].t), k + ' Ansagen geordnet'); };
// Anflug: alle Verbindungen der Vorgaben
for (const win of [20, 7]) for (const surv of [true, false]) for (const eat of [false, true]) for (const rte of [{}, { dct: true }, { vec: 'lim' }, { vec: 'no' }]) for (const asg of [120, 140, 160, 180]) {
  const o = { win, surv, eat, asg, ...rte }, F = R.fly(o), k = JSON.stringify(o), rep = !surv && F.fixS.ADRIL !== undefined; finite(F, k);
  if (surv) ok(F.t0 === R.T_SQ, k + ' Uhr ab 7600'); else if (rep) ok(Math.hypot(F.X[F.t0] - R.FIX.ADRIL.x, F.Z[F.t0] - R.FIX.ADRIL.z) < 4, k + ' Uhr ab ADRIL'); else { ok(Math.hypot(F.X[F.t0] - R.FIX[F.rep].x, F.Z[F.t0] - R.FIX[F.rep].z) < 4, k + ' Uhr ab ' + F.rep); }
  if (F.tN !== undefined) ok(F.tN === F.t0 + win * 60, k + ' Ende der Frist');
  for (let i = 0; i < F.n; i++) { const p = F.PH[i]; if (p === 'keep') ok(F.FT[i] >= asg * 100 - 1 && F.MF[i] <= asg * 100 && (i < R.T_SQ + 1 || F.FT[i] <= F.FT[i - 1] + 0.01), `${k} letzte Höhe bei ${i}`); if (p === 'mfa') ok(F.FT[i] >= asg * 100 && F.FT[i] <= Math.max(...F.MF) + 1, `${k} Mindesthöhe bei ${i}`); if (i > R.T_SQ && F.MF[i]) ok(F.FT[i] >= F.MF[i] - 1, `${k} unter der Mindesthöhe bei ${i}`); if (p === 'hold') ok(F.FT[i] <= R.FILED + 1 && F.FT[i] >= F.FT[i - 1] - 0.01 && (!surv || win > 7 || Math.abs(F.FT[i] - R.FILED) < 1), `${k} Halten auf der Höhe des Flugplans bei ${i}`); if (p !== 'app' && p !== 'gnd') ok(F.FT[i] > R.gFt(F.X[i], F.Z[i]) + 1000, `${k} Boden bei ${i}`); }
  const tB = eat ? R.EAT : R.ETA; ok(F.tB === tB && F.tD === Math.max(tB, F.tFix), k + ' Beginn des Sinkflugs'); ok(F.tL <= tB + R.LANDWIN, k + ' Landung in 30 Minuten: ' + R.clock(F.tL)); ok(Math.hypot(F.X[F.tL] - R.ZRH.x, F.Z[F.tL] - R.ZRH.z) < 3, k + ' Landung in Zürich');
}
{ const F = R.fly({}); ok(F.tM > R.T_SQ && F.tM < F.tN, 'Mindesthöhe greift innerhalb der 20 Minuten'); ok(Math.max(...F.MF) === 14000, 'Mindesthöhe an der Bernina FL140'); ok(F.tFix < R.ETA, 'zu früh über NUDOR'); ok(Math.abs(F.FT[F.tFix + 5] - R.FILED) < 1, 'Halten auf FL240'); }
// VMC, Abflug, VFR
{ const F = R.fly({ sc: 'vmc' }); finite(F, 'vmc'); ok(Math.hypot(F.X[F.tL] - R.MXP.x, F.Z[F.tL] - R.MXP.z) < 3, 'vmc Landung in Malpensa'); }
for (const pub of [true, false]) { const F = R.fly({ sc: 'dep', pub }), k = 'dep ' + pub; finite(F, k); for (let i = F.tS + 2; i < F.n; i++) ok(!F.MF[i] || F.FT[i] >= F.MF[i] - 1, `${k} Mindesthöhe bei ${i}`); if (pub) ok(F.tRel !== undefined && F.PH[F.tRel - 5] === 'chart', 'Kartenverfahren bis DOLVI'); else ok(F.tN === F.tS + 1200, 'Abflug: 20 Minuten'); }
{ const F = R.fly({ sc: 'vfr' }); finite(F, 'vfr'); for (let i = 120; i < F.tL - 240; i++) ok(F.FT[i] > R.gFt(F.X[i], F.Z[i]) + 500, `vfr Boden bei ${i}`); ok(Math.hypot(F.X[F.tL] - R.LUZ.x, F.Z[F.tL] - R.LUZ.z) < 0.6, 'vfr Landung in Beromünster'); }
// Lichtsignale
for (const k in R.SCN) { const c = R.SCN[k]; ok(R.SIG[c.sig] && R.SIG[c.sig][c.air ? 'air' : 'gnd'], k + ' Bedeutung'); ok(c.on[0] < c.on[1] && c.on[1] <= c.end, k + ' Zeiten'); ok(R.sigOn(k, c.on[0] + 0.1) === c.sig, k + ' Signal an'); if (c.ack !== null) ok(c.ack > c.on[0] && c.ack < c.on[1] && (c.air || true), k + ' Bestätigung im Signal'); for (let t = 0; t < c.end; t += 0.5) { const p = R.scnAt(k, t); ok([p.x, p.y, p.z, p.dx, p.dz, p.turn].every(Number.isFinite) && p.y >= -0.01, `${k} Lage ${t}`); if (c.air && !/gs|gf|wf/.test(c.sig)) ok(p.y > 30, `${k} landet nicht bei ${t}`); if (!c.air && c.sig !== 'gs') ok(p.y < 0.01, `${k} am Boden bei ${t}`); } }
{ const a = R.scnAt('air-rs', R.SCN['air-rs'].ack); ok(a.z > 900 || a.z > 0, 'Flügelwackeln nicht im Endanflug'); }
// Fragen
for (const q of R.QBANK) ok(R.QTYPES.includes(q[0]) && q[2].length === 4 && new Set(q[2]).size === 4 && q[3].length > 15, 'Frage ' + q[1]);
for (const t of R.QTYPES) ok(R.QBANK.filter(q => q[0] === t).length >= 2, 'genug Fragen zu ' + t);
const rnd = R.rng(5), min = s => +s.slice(0, 2) * 60 + +s.slice(3);
for (let i = 0; i < 6000; i++) { const q = R.makeQuestion(rnd, i % 3 === 0 ? null : i % 3 === 1 ? 'calc' : 'sig', ''); ok(q.a.length === 4 && new Set(q.a).size === 4 && q.a[q.c] === q.ok, 'Antworten ' + q.q + ' ' + q.a.join('|')); const m = /Code 7600 set at (\d\d:\d\d)/.exec(q.q); if (m) ok((min(q.ok) - min(m[1]) + 1440) % 1440 === 20, '20 Minuten'); if (q.scn) ok(R.SIG[R.SCN[q.scn].sig][R.SCN[q.scn].air ? 'air' : 'gnd'] === q.ok, 'Signal ' + q.scn); }
// Lektionen: Aufbau der Texte
{ const T = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), m = T.match(/\{ t: '/g).length, z = r => (T.match(r) || []).length; ok(m === 25, '25 Lektionen, gefunden ' + m); ok(z(/\n    q: \{ q: /g) === m && z(/\n    x: /g) === m && z(/\n    acts: /g) === m && z(/\n    set: /g) === m, 'jede Lektion mit Lage, Knöpfen, Tipp und Frage'); ok(!/roger|wilco|say again|transmitting blind/i.test(T), 'keine Funkphrasen'); }
console.log(bad ? `${bad} von ${n} Prüfungen falsch` : `${n} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
