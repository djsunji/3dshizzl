// Prüft den Rechenkern ohne Browser: node staffelung/src/pruefen.js
const R = require('./js/05-rechnen.js');
let bad = 0;
const ok = (cond, msg, val) => { console.log((cond ? '  ok   ' : '  FEHLER ') + msg + (val !== undefined ? '  (' + val + ')' : '')); if (!cond) bad++; };
const f = v => (Math.round(v * 10) / 10).toFixed(1);

console.log('Minima Längsstaffelung (Doc 4444 5.4.2)');
ok(R.reqLong('time', {}).v === 15 && R.reqLong('time', { fix: true }).v === 10, 'Zeit: 15 min, 10 min mit Navigationshilfen');
ok(R.reqLong('time', { dv: 20 }).v === 5 && R.reqLong('time', { dv: 40 }).v === 3, 'Zeit: 5 min (+20 kt), 3 min (+40 kt)');
ok(R.reqLong('dme', {}).v === 20 && R.reqLong('dme', { dv: 20 }).v === 10, 'DME: 20 NM, 10 NM (+20 kt)');
ok([0, 2, 3, 4, 5, 6, 8].map(d => R.reqLong('mnt', { dm: d }).v).join() === '10,9,8,7,6,5,5', 'Machzahl-Technik 10 … 5 min');
ok(Math.abs(R.tas(0.8) - 461) < 2, 'M0.80 auf FL350 ≈ 461 kt', f(R.tas(0.8)));

console.log('Längs, Läufe');
const l1 = R.run('time', { gap: 10, dv: 0, fix: true });
ok(l1.info(0).ok && Math.abs(l1.info(700).dMin - 10) < 0.05, '10 min, gleiche Fahrt: bleibt 10 min', f(l1.info(700).dMin));
const l2 = R.run('time', { gap: 10, dv: -20, fix: true });
ok(l2.lost !== null && l2.lost > 0, 'hinten schneller: Staffelung geht verloren', l2.lost);
const l3 = R.run('dme', { gap: 20, dv: 0 });
ok(Math.abs(l3.info(300).dNm - 20) < 0.1 && l3.info(300).ok, 'DME 20 NM gehalten', f(l3.info(300).dNm));
ok(Math.abs(l3.info(0).dmeF - 10) < 0.01, 'hinterer 10 NM von der Station');
const l4 = R.run('mnt', { gap: 7, dm: 4 });
ok(l4.info(0).ok && l4.info(1400).dMin > 7.5, 'Mach .04 schneller vorne: 7 min genügen, Abstand wächst', f(l4.info(1400).dMin));

console.log('Gegenkurs');
const o1 = R.run('opp', {}), o2 = R.run('opp', { pass: true });
ok(o1.allow === 1200, 'ohne Meldung: Sinken 10 min nach dem Kreuzen', o1.allow);
ok(o2.allow > 600 && o2.allow < 650, 'mit DME: kurz danach (10 NM)', f(o2.allow));
let bad1 = 0; for (let t = 0; t <= o1.T; t += 2) if (!o1.info(t).ok) bad1++; ok(bad1 === 0, 'immer gestaffelt');
ok(Math.abs(R.at(o1.ac[0].path, o1.T).h - 34000) < 1, 'am Ende FL340');
const pp = o1.info(600); ok(pp.d < 1 && pp.vert, 'Kreuzen mit 1000 ft', f(pp.d));

console.log('Seitenstaffelung');
for (const [cs, a] of [['vor', 15], ['ndb', 30], ['dr', 45]]) {
  const r = R.run(cs, { ang: a }); ok(r.okAt !== null && Math.abs(r.info(r.okAt + 1).dA - 15) < 0.2, cs + ': ' + a + '° und 15 NM', f(r.okAt));
  const r2 = R.run(cs, { ang: a - 5 }); ok(r2.okAt === null && !r2.info(400).est, cs + ': ' + (a - 5) + '° genügt nicht');
}
const v15 = R.run('vor', { ang: 15 }); ok(Math.abs(v15.info(v15.okAt + 1).gap - 2 * 15 * Math.sin(7.5 * R.D)) < 0.3, 'bei 15° und 15 NM nur ~3,9 NM auseinander', f(v15.info(v15.okAt + 1).gap));
ok(Math.abs(R.at(v15.ac[1].path, v15.T).h - 35000) < 1, 'zweiter danach auf FL350');

console.log('Radar');
const c0 = R.run('cross', { rmin: 5 }), c1 = R.run('cross', { rmin: 5, vec: true }), c3 = R.run('cross', { rmin: 3, vec: true });
ok(c0.cpa < 0.5 && c0.lost !== null, 'ohne Eingriff: Treffen', f(c0.cpa));
ok(c1.cpa >= 5.4 && c1.cpa < 6.5 && c1.lost === null, 'mit Kurs 120: mehr als 5 NM', f(c1.cpa) + ' NM, Kurve bei ' + c1.tv + ' s');
ok(c3.tv > c1.tv && c3.cpa >= 3.4, '3 NM: Kurve später', c3.tv);
const t0 = R.run('trail', { rmin: 5 }), t1 = R.run('trail', { rmin: 5, vec: true }), t2 = R.run('trail', { rmin: 5, lost: true });
ok(t0.lost !== null && t0.lost > 600, 'Aufholen: nach ~13 min unter 5 NM', t0.lost);
let mn = 99; for (let t = 0; t <= t1.T; t += 5) mn = Math.min(mn, t1.info(t).d); ok(t1.lost === null && mn > 5, 'mit Geschwindigkeit: bleibt über 5 NM', f(mn));
ok(t2.lost === 240 && t2.info(t2.T).ok && t2.info(t2.T).vert, 'Radarausfall: kurz nicht gestaffelt, dann 1000 ft darunter');

console.log('Nordatlantik');
const n0 = R.run('ots', {}), n1 = R.run('ots', { pbcs: true });
ok(n0.tracks.length === 3 && n1.tracks.length === 5, 'Tracks: 3 auf 1°, 5 mit PBCS');
ok(Math.abs(n0.info(100).ahead - 10) < 0.05 && Math.abs(n1.info(100).ahead - 5) < 0.05, 'hintereinander 10 min / 5 min', f(n0.info(100).ahead) + ' / ' + f(n1.info(100).ahead));
// keine zwei Flugzeuge auf gleicher Höhe näher als ihr Minimum
let close = 0; for (const r of [n0, n1]) for (const a of r.ac) for (const b of r.ac) if (a !== b && a.fl === b.fl && a.trk === b.trk) { const d = Math.abs(a.path[0].x - b.path[0].x) / (R.tas(0.8) * R.KT) / 60; if (d < a.gap - 0.01) close++; }
ok(close === 0, 'gleicher Track und Höhe: Minimum eingehalten', close);
const s0 = R.run('slop', { off: 0 }), s1 = R.run('slop', { off: 2, slop2: true });
ok(s0.info(s0.P).d < 0.2, 'ohne SLOP: auf derselben Linie', f(s0.info(s0.P).d));
ok(Math.abs(s1.info(s1.P).lat - 3.5) < 0.05, 'SLOP 2 NM + 1,5 NM: 3,5 NM', f(s1.info(s1.P).lat));
for (const [dir, dev, want] of [['W', 'right', -300], ['W', 'left', 300], ['E', 'right', 300], ['E', 'left', -300]]) {
  const w = R.run('wx', { dir, dev }); let mxo = 0, hAt = null, h5 = []; for (let t = 0; t <= w.T; t += 1) { const i = w.info(t); mxo = Math.max(mxo, i.off); if (i.off > 10) hAt = i.dh; if (Math.abs(i.dh) > 5) h5.push(i.off); }
  const mind = Math.min(...h5);
  ok(hAt === want && mxo > 11 && mind > 4.4 && Math.abs(w.info(w.T).dh) < 1 && w.info(w.T).off < 0.5, 'Gewitter ' + dir + ' ' + dev + ': ' + want + ' ft, erst ab 5 NM neben dem Track', f(mxo) + ' NM, ab ' + f(mind) + ' NM');
  let inCell = 0; for (let t = 0; t <= w.T; t += 2) { const p = w.info(t).own; if (Math.hypot(p.x, p.z) < 8 * R.NM) inCell++; } ok(inCell === 0, '… nicht durch die Zelle');
}

console.log(bad ? bad + ' Fehler' : 'alles gut');
process.exit(bad ? 1 : 0);
