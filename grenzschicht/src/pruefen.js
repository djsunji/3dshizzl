// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Panelverfahren, Grenzschicht, Umschlag, Ablösung, Beiwerte, Traglinie, Deep Stall.
// Aufruf: node grenzschicht/src/pruefen.js
const B = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d, fl = (foil, aoa, o) => B.flow(Object.assign({ foil, aoa, V: 50 }, o));

// Panelverfahren: symmetrisches Profil ohne Auftrieb, Auftriebsanstieg nahe 2π, Kreis mit Staupunkt und doppelter Geschwindigkeit oben
check('symmetrisch bei 0°: kein Auftrieb', near(fl('thin', 0).att.cl, 0, 0.005));
{ const s = (fl('thin', 4).att.cl - fl('thin', 0).att.cl) / (4 * B.DEG); check('Auftriebsanstieg etwa 2π', near(s, 2 * Math.PI, 0.6), s); }
{ const P = []; for (let k = 0; k <= 80; k++) { const a = -k / 80 * 2 * Math.PI; P.push([Math.cos(a), Math.sin(a)]); } const c = B.panels(P, 0), m = Math.max(...c.ut.map(Math.abs)), v = c.vel(3, 0, [0, 0]); check('Kreis: grösste Geschwindigkeit 2', near(m, 2, 0.03), m); check('Kreis: u auf der Achse = 1 − 1/r²', near(v[0], 1 - 1 / 9, 0.01), v[0]); }
// Laminare Grenzschicht der ebenen Platte (Blasius): θ = 0.664 x/√Re, cf = 0.664/√Re
{ const n = 100, s = [], U = [], x = []; for (let i = 0; i < n; i++) { s.push(0.002 + i * 0.002); U.push(10); x.push(0.5); } const p = B.layer(s, U, x, { V: 10 }).p, q = p[n - 1], Re = 10 * q.s / B.NU; check('Blasius θ', near(q.th / (0.664 * q.s / Math.sqrt(Re)), 1, 0.05), q.th); check('Blasius cf', near(q.cf / (0.664 / Math.sqrt(Re)), 1, 0.06), q.cf); }
// Profil der Geschwindigkeit
check('Wand: Geschwindigkeit 0', B.prof(0, 0) === 0 && B.prof(0, 1) === 0); check('turbulent nahe der Wand schneller', B.prof(0.1, 1) > 2 * B.prof(0.1, 0)); check('abgelöst: Rückströmung', B.prof(0.2, 1, true) < 0);
// Umschlag wandert nach vorne mit Fahrt und Anstellwinkel, Rauigkeit
const xt = (f, a, o) => fl(f, a, o).bl.xt;
check('schneller → weiter vorne', xt('round', 0, { V: 80 }) < xt('round', 0, { V: 20 })); check('grösserer Anstellwinkel → weiter vorne', xt('round', 8) < xt('round', 0) - 0.1);
check('rauh → Umschlag an der Nase', xt('lam', 1, { rough: true }) < 0.07); check('Laminarprofil: länger laminar', xt('lam', 1) > 0.5 && xt('lam', 1) > xt('round', 1) + 0.1, [xt('lam', 1), xt('round', 1)]);
check('Laminarprofil: weniger Reibung', fl('lam', 1).cdf < fl('round', 1).cdf); check('Laminarprofil bei 6°: Vorteil weg', xt('lam', 6) < 0.2); check('rauh: mehr Reibung', fl('lam', 1, { rough: true }).cdf > 1.5 * fl('lam', 1).cdf);
{ const p = fl('round', 2).bl.p; check('Schicht wird dicker', p[p.length - 1].dv > 5 * p[20].dv); check('Dicke hinten 10–25 mm', p[p.length - 1].dv > 0.01 && p[p.length - 1].dv < 0.025, p[p.length - 1].dv); const i = p.findIndex(q => q.turb); check('Reibung springt beim Umschlag', p[i + 3].cf > 1.8 * p[i - 2].cf); }
// Ablösung und Beiwerte
for (const f of ['round', 'thin', 'lam']) { let q = 2; for (let a = -2; a <= 24; a++) { const r = fl(f, a); check(`${f} ${a}°: Ablösepunkt wandert nach vorne`, r.f <= q + 1e-9); q = r.f; if (r.sep) check(`${f} ${a}°: Strömungsfeld passt zum Beiwert`, near(r.sol.cl, r.cl, 0.2), [r.sol.cl, r.cl]); } }
const P = o => B.polar(Object.assign({ foil: 'round', V: 50 }, o)), c0 = P({});
check('kritischer Anstellwinkel 14–16°', c0.amax >= 14 && c0.amax <= 16, c0.amax); check('CLmax 1.4–1.6', c0.clmax > 1.4 && c0.clmax < 1.6);
check('Wirbelerzeuger: später und mehr', P({ vg: true }).amax > c0.amax + 1.5 && P({ vg: true }).clmax > c0.clmax + 0.2); check('Vorflügel: grösserer Winkel', P({ slat: true }).amax > c0.amax + 6); check('Klappe: mehr Auftrieb, kleinerer Winkel', P({ flap: true }).clmax > c0.clmax + 0.5 && P({ flap: true }).amax < c0.amax - 2);
check('beide: am meisten', P({ slat: true, flap: true }).clmax > Math.max(P({ slat: true }).clmax, P({ flap: true }).clmax)); check('rauh: kleinerer Winkel und CLmax', P({ rough: true }).amax < c0.amax - 2 && P({ rough: true }).clmax < c0.clmax - 0.2);
check('dünnes Profil: früher', P({ foil: 'thin' }).amax < 10 && P({ foil: 'thin' }).clmax < 1); check('dünnes Profil: plötzlich', fl('thin', 9).f > 0.7 && fl('thin', 11).f < 0.2); check('rundes Profil bei 11° anliegend', fl('round', 11).f > 0.9);
check('Druckpunkt: nach vorne, dann zurück', fl('round', 13).xcp < fl('round', 3).xcp - 0.035 && fl('round', 20).xcp > fl('round', 13).xcp + 0.04);
// Kugel
{ const a = B.ball(false, 60), b = B.ball(true, 60); check('glatt laminar, Golfball turbulent', !a.turb && b.turb); check('Golfball: halber Widerstand', near(b.cd / a.cd, 0.5, 0.05)); check('Golfball löst später ab', b.th > 90 && a.th < 90); for (const V of [15, 80]) check('Lektion gilt bei ' + V + ' m/s', B.ball(true, V).turb && !B.ball(false, V).turb); }
// Flügelformen: gleiche Fläche, Ort des Abreissens
for (const k in B.PLAN) { let s = 0; for (let i = 0; i < 2000; i++) s += B.PLAN[k].c((i + 0.5) / 2000); check(k + ': Fläche 24', near(s / 2000 * 12, 24, 0.15), s / 2000 * 12); }
const W = (plan, o) => B.wingStall(Object.assign({ plan }, o)), w = (plan, aoa, o) => B.wing(Object.assign({ plan, aoa }, o));
check('Rechteck: Wurzel zuerst', W('rect').e < 0.2); check('Zuspitzung: aussen zuerst', W('taper').e > 0.6); check('Pfeilflügel: aussen zuerst und früher', W('swept').e > 0.7 && W('swept').aoa < W('rect').aoa);
{ const q = w('ell', 10).st.filter(s => s.e < 0.9).map(s => s.cl); check('Ellipse: gleicher örtlicher Beiwert', (Math.max(...q) - Math.min(...q)) / q[0] < 0.03, q[0]); }
check('Rechteck 19°: Querruder arbeiten', w('rect', 19).ail === 0, w('rect', 19).ail); check('Pfeilflügel 17°: Querruder abgerissen', w('swept', 17).ail > 0.5);
check('Pfeilflügel: Nase hoch', w('swept', 17).dCm > 0.012, w('swept', 17).dCm); check('Rechteck: Nase runter', w('rect', 20).dCm < 0, w('rect', 20).dCm);
{ const a = w('taper', 18.5), b = w('taper', 18.5, { wash: 4, strip: true }); check('Schränkung und Streifen: Wurzel zuerst, Querruder frei', a.ail > 0.3 && b.ail === 0 && b.first < 0.33, [a.ail, b.ail, b.first]); }
check('nur die Ellipse gleichmässig', w('ell', 21).wide && !w('rect', 21).wide && !w('taper', 21).wide && !w('swept', 17).wide);
check('Grenzschichtzaun hilft', W('swept', { fence: true }).aoa > W('swept').aoa + 1); check('Vorflügel aussen: weiter innen zuerst', W('swept', { slatO: true }).e < 0.55);
// Leitwerk
check('T-Leitwerk: gefangen', !!B.locked('T'), B.locked('T')); check('tiefes Leitwerk: nie gefangen', B.locked('low') === null); check('T vor dem Überziehen in sauberer Luft', B.tailWake('T', 12) < 0.05); check('T im Nachlauf bei 30°', B.tailWake('T', 30) > 0.5); check('tief bei 18° unter dem Nachlauf', B.tailWake('low', 18) < 0.1);
{ const d = B.run('deep'), p = B.run('pusher'), l = B.run('low'); check('Deep Stall endet gross', d.at(22)[1] > 32 && Math.abs(d.at(22)[1] - d.at(20)[1]) < 1, d.at(22)[1]); check('voll gedrückt', d.at(18)[2] > 18); check('Pusher: nie im Deep Stall', Math.max(...p.p.map(q => q[1])) < 16); check('Pusher erholt', p.at(15)[1] < 7); check('tief: erholt bei 13 s', l.at(13)[1] < 8 && Math.max(...l.p.map(q => q[1])) > 16); check('Zeit 6.3 s: Shaker', p.at(6.3)[1] > B.SHAKE - 0.2 && p.at(6.3)[1] < B.PUSH, p.at(6.3)[1]); check('Zeit 7.6 s: Pusher', p.at(7.6)[5] === 1); console.log('Deep Stall bei', d.at(22)[1].toFixed(1) + '°, gefangen', B.locked('T')); }
console.log(ok + ' ok, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
