// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Gelände, Dichtehöhe, Steigen, Kurven, Wind, alle Flüge auf Sprünge, Abstand
// zum Boden und das Ergebnis, das die Lektionen versprechen, dazu die Fragen.
// Aufruf: node gebirgsflug/src/pruefen.js
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', 'gotthard-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d, W = (wd, ws, b) => ({ wd, ws, breeze: b || '' });
// Gelände: bekannte Höhen (m)
check('Passhöhe', near(R.hAt(R.PASS.x, R.PASS.z) * 1000, 2106, 25), R.hAt(R.PASS.x, R.PASS.z)); check('Andermatt', near(R.hAt(2.1, -8) * 1000, 1440, 40)); check('Ambrì', near(R.gFt(9.8, 5.5), 3214, 40), R.gFt(9.8, 5.5));
{ let a = 1e9, b = 0; for (let t = 0; t <= 1; t += 0.02) { const h = R.gFt(R.RW.w.x + (R.RW.e.x - R.RW.w.x) * t, R.RW.w.z + (R.RW.e.z - R.RW.w.z) * t); a = Math.min(a, h); b = Math.max(b, h); } check('Piste eben', b - a < 60, b - a); }
for (let i = 0; i < 400; i++) { const t = i / 400 * 31.9 - 15.95; for (const s of [-16, 16]) check('Rand innen = aussen', near(R.hAt(t, s * 0.9999), R.hAt(t, s * 1.0001), 0.012), [t, s]); }
// Leistung
check('Dichtehöhe', near(R.densAlt(3214, 20), 5590, 5)); check('Steigen Meereshöhe', near(R.rocMax(0, 0), 730, 1e-9)); check('Dienstgipfelhöhe', near(R.rocMax(14000, 0), 100, 1e-9)); check('warm steigt schlechter', R.rocMax(5000, 20) < R.rocMax(5000, 0));
check('TAS 2 % je 1,000 ft', near(R.tasOf(100, 8000, 0), 113, 2), R.tasOf(100, 8000, 0)); check('Radius 100 kt 30°', near(R.turnR(100, 30), 0.467, 0.003), R.turnR(100, 30)); check('Radius ~ v²', near(R.turnR(100, 30) / R.turnR(50, 30), 4, 1e-9)); check('VS 60°', near(R.vsBank(60), 67.9, 0.1)); check('Startstrecke', R.toRoll(0) === 960 && R.to50(0) === 1630);
// Wind: Luv steigt, Lee sinkt
check('Südwind sinkt im Norden', R.windAt(-0.4, -2.2, 7500, W(180, 30)).fpm < -200 || R.windAt(-0.2, -4.6, 7500, W(180, 30)).fpm < -200); check('Südwind steigt im Süden', R.windAt(1.2, 2.4, 7500, W(180, 30)).fpm > 200);
check('Pass beschleunigt', Math.hypot(R.windAt(-0.44, 0.64, 7900, W(180, 25)).u, R.windAt(-0.44, 0.64, 7900, W(180, 25)).v) > 25);
{ const d = R.windAt(8.2, 5.2, 4300, W(0, 0, 'day')), n = R.windAt(8.2, 5.2, 4300, W(0, 0, 'night')); check('Talwind am Tag talaufwärts (Westen)', d.u < -6, d.u); check('Bergwind in der Nacht talabwärts', n.u > 2, n.u); check('Bergwind schwächer', Math.abs(n.u) < Math.abs(d.u)); }
// Flüge
function smooth(n, F) { let j = 0, h = 0, t = 0; for (let i = 1; i < F.X.length; i++) { j = Math.max(j, Math.hypot(F.X[i] - F.X[i - 1], F.Z[i] - F.Z[i - 1])); h = Math.max(h, Math.abs(F.FT[i] - F.FT[i - 1])); t = Math.max(t, Math.abs(R.w180(F.HDG[i] - F.HDG[i - 1]))); } check(n + ' Lage', j < 0.05, j); check(n + ' Höhe', h < 40, h); check(n + ' Kurs', t < 8, t); check(n + ' endlich', F.X.every(isFinite) && F.FT.every(isFinite)); check(n + ' Dauer', F.T[F.T.length - 1] < 2400, F.T[F.T.length - 1]); }
const low = F => { let m = 1e9; F.FT.forEach((f, i) => { if (F.PH[i] !== 'to' && !(F.PH[i] === 'climb' && f < 4200)) m = Math.min(m, f - F.G[i]); }); return m; };
for (const alt of [8000, 9000]) for (let wd = 0; wd < 360; wd += 45) for (const ws of [0, 15, 25]) for (const angle of [45, 90]) { const F = R.flyPass({ alt, angle, side: 'right', dT: 10, W: W(wd, ws) }), n = `Pass ${alt} ${wd}/${ws} ${angle}`; smooth(n, F); if (ws < 25) check(n + ' kein Bodenkontakt', F.hit < 0, low(F)); }
for (const alt of [7000, 8000, 9000]) { const F = R.flyPass({ alt, angle: 45, side: 'right', dT: 10, W: W(180, 0) }); check('Höhe am Eingang ' + alt, near(R.entryFt(F), alt, 20), R.entryFt(F)); check('ruhig: über den Pass ' + alt, R.passFt(F) > alt + 400, R.passFt(F)); }
{ const p = a => R.flyPass({ alt: a, angle: 45, side: 'right', dT: 10, W: W(180, 30) }); check('7,000 ft mit 30 kt Südwind: kehrt um', p(7000).rev > 0 && p(7000).hit < 0); check('9,000 ft: kommt hinüber', R.passFt(p(9000)) > 8800, R.passFt(p(9000))); }
{ const F = R.flyPass({ alt: 8000, angle: 45, side: 'right', dT: 10, shut: true, W: W(180, 20) }); check('Pass in Wolken: kehrt vorher um', F.rev > 0 && F.hit < 0 && Math.max(...F.Z) < -2, Math.max(...F.Z)); }
{ const at = s => { const F = R.flyPass({ alt: 8000, angle: 90, side: s, dT: 10, W: W(270, 25) }), i = F.PH.indexOf('valley') + 80; return F.W[i]; }; check('Westwind: rechts sinkt, links steigt', at('right') < -200 && at('left') > 200, [at('right'), at('left')]); }
const dead = o => R.flyDead({ alt: 6500, dT: 20, side: 'right', ias: 70, bank: 30, W: W(0, 0), ...o });
for (const turn of ['early', 'mid', 'late', 'none']) for (const side of ['left', 'mid', 'right']) for (const ias of [70, 85, 100]) for (const bank of [20, 30, 45]) smooth(`Unteralp ${turn} ${side} ${ias}/${bank}`, dead({ turn, side, ias, bank }));
check('70 kt früh: gelingt', dead({ turn: 'early' }).hit < 0); check('70 kt Mitte des Tals entlang der Seite: gelingt', dead({ turn: 'mid' }).hit < 0); check('100 kt spät aus der Mitte: reicht nicht', dead({ turn: 'late', side: 'mid', ias: 100 }).hit > 0); check('100 kt ohne Umkehr: Boden', dead({ turn: 'none', ias: 100 }).hit > 0);
for (const dT of [-15, 0, 10, 20, 25]) for (const w of [W(0, 0), W(180, 15)]) { const F = R.flyAmbri({ dT, W: w }), n = `Ambrì ${dT} ${w.ws}`; smooth(n, F); check(n + ' kommt über den Pass', F.hit < 0 && R.passFt(F) > R.PASS.ft + 900, R.passFt(F)); }
check('heiss braucht mehr Runden', R.flyAmbri({ dT: 25, W: W(0, 0) }).loops > R.flyAmbri({ dT: 0, W: W(0, 0) }).loops); check('direkt reicht nicht', R.flyAmbri({ dT: 20, W: W(0, 0), loops: 0 }).hit > 0);
for (const b of ['day', 'night']) for (const side of ['left', 'mid', 'right']) for (const alt of [5000, 5500, 7000]) { const F = R.flyValley({ alt, side, dT: 10, W: W(0, 0, b) }); smooth('Leventina ' + b + side + alt, F); check('Leventina frei ' + b + side + alt, F.hit < 0 && low(F) > 200, low(F)); }
// Fragen
const seen = new Set(); for (const q of R.QBANK) { check('vier Antworten', q[2].length === 4 && new Set(q[2]).size === 4, q[1]); check('Frage einmalig', !seen.has(q[1]), q[1]); seen.add(q[1]); check('Begründung', q[3].length > 10); }
{ const rn = R.rng(5); for (let i = 0; i < 300; i++) { const q = R.makeQuestion(rn), s = R.QBANK.find(x => x[1] === q.q); check('richtige Antwort', q.a[q.c] === s[2][0]); } }
console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
