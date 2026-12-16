// Prüft den Rechenkern ohne Browser: Schichten, Sprungdistanz Tag und Nacht, tote Zone, MUF, LUF, Bodenwelle, VHF-Sichtweite.
// Aufruf: node funk/src/pruefen.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'js', '05-rechnen.js'), 'utf8');
const K = new Function(src + '\nreturn { DEG, R_E, NM, FT, layers, ray, propagate, reception, muf, luf, groundKm, vhfNm, losPoint, lambdaM, bandOf, hopKm };')();
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FEHLER:', m); } };
const r0 = x => Math.round(x);
const show = (f, d) => { const P = K.propagate(f, d, false); console.log(`${f} MHz ${d ? 'Tag ' : 'Nacht'}: Boden ${r0(P.ground)} km, Sprung ${P.sky ? r0(P.skip) : '–'} km (${P.skipLayer || '–'}), weit ${P.sky ? r0(P.far) : '–'}, tote Zone ${P.dead ? r0(P.dead[0]) + '–' + r0(P.dead[1]) : 'keine'}, Strahlen ${P.nRef}/${P.nEsc}/${P.nAbs}`); return P; };
const d13 = show(13.3, 1), n13 = show(13.3, 0), d89 = show(8.9, 1), n89 = show(8.9, 0), d56 = show(5.6, 1), n56 = show(5.6, 0), d3 = show(3, 1), n3 = show(3, 0), d179 = show(17.9, 1), n179 = show(17.9, 0), ndbD = show(0.4, 1), ndbN = show(0.4, 0), d25 = show(25, 1), n25 = show(25, 0);
// Nachts längere Sprungdistanz bei gleicher Frequenz
ok(n13.skip > d13.skip * 1.5, 'Nacht: Sprung länger');
// Höhere Frequenz: längere Sprungdistanz
ok(d179.skip > d13.skip && d13.skip >= d89.skip, 'höhere Frequenz, längerer Sprung');
// Unter der kritischen Frequenz: auch senkrecht gespiegelt, keine tote Zone
ok(d89.skip < 50 && !d89.dead, '8.9 MHz am Tag unter fc F2');
// Tag, tiefe Frequenz: D-Schicht schluckt
ok(!d3.sky || d3.nAbs > d3.nRef, '3 MHz am Tag geschluckt'); ok(!ndbD.sky, 'NDB am Tag ohne Raumwelle'); ok(ndbN.sky, 'NDB nachts mit Raumwelle (Nachteffekt)');
// Sehr hohe Frequenz in der Nacht: alles entweicht
ok(!n25.sky, '25 MHz nachts: über der MUF');
// MUF steigt mit der Entfernung, nachts tiefer
ok(K.muf(3000, 1) > K.muf(1000, 1) && K.muf(1000, 1) > K.muf(0.1, 1) * 1.5, 'MUF steigt mit Entfernung');
ok(K.muf(2000, 0) < K.muf(2000, 1), 'MUF nachts tiefer');
console.log('MUF Tag 1000/2000/3000 km:', [1000, 2000, 3000].map(d => K.muf(d, 1).toFixed(1)).join(' / '), ' Nacht:', [1000, 2000, 3000].map(d => K.muf(d, 0).toFixed(1)).join(' / '), ' LUF Tag 2000 km:', K.luf(2000, 1).toFixed(1));
ok(K.luf(2000, 0) === 0 && K.luf(2000, 1) > 2, 'LUF nur am Tag');
// Spiegelung: kritischer Winkel
ok(K.ray(13.3, 80 * K.DEG, 1).kind === 'escaped' && K.ray(13.3, 10 * K.DEG, 1).kind === 'reflected', 'steiler Strahl entweicht, flacher wird gespiegelt');
// Empfang
ok(K.reception(d13, 50).how === 'ground' && K.reception(n13, 1000).how === 'dead' && K.reception(n13, 2500).how === 'sky', 'Empfang Boden/tot/Raum');
// Bodenwelle: tiefer und über See weiter
ok(K.groundKm(0.4) > K.groundKm(8.9) && K.groundKm(5) > K.groundKm(5, true) * 2, 'Bodenwelle');
// VHF: 1.23 √h
ok(Math.abs(K.vhfNm(35000, 0) - 230.1) < 0.2, 'FL350: 230 NM'); ok(Math.abs(K.vhfNm(10000, 100) - 135.3) < 0.2, 'FL100 + 100 ft');
const m = K.losPoint(400, 10, 0, 0.5); ok(m.h > 0, 'Sichtlinie 400 km über der Erde'); ok(K.losPoint(1000, 10, 0, 0.5).h < 0, 'Sichtlinie 1000 km unter der Erde');
ok(Math.abs(K.lambdaM(118) - 2.54) < 0.01 && K.bandOf(0.4) === 'MF' && K.bandOf(8.9) === 'HF' && K.bandOf(121.5) === 'VHF' && K.bandOf(1575) === 'UHF', 'Bänder');
// Die Lektionen: was sie im Text versprechen, muss das Modell zeigen
const at = (f, day, nmi) => K.reception(K.propagate(f, day, false), nmi * K.NM).how;
ok(at(13.3, 0, 50) === 'ground' && at(13.3, 0, 500) === 'dead' && at(13.3, 0, 1500) === 'sky', 'Lektion tote Zone: 50/500/1500 NM');
ok(at(13.3, 1, 600) === 'sky' && at(13.3, 0, 600) === 'dead' && at(5.6, 0, 600) === 'sky', 'Lektion Tag/Nacht 600 NM');
ok(K.vhfNm(10000, 0) * K.NM < 140 * K.NM && K.vhfNm(10000, 1600) > 140 && K.vhfNm(20000, 0) > 140, 'Lektion VHF 140 NM');
ok(K.vhfNm(35000, 300) < 320, 'Lektion VHF 320 NM ausser Reichweite');
// Sichtlinie: genau an der Grenze der Formel streift sie die Erde (4/3-Erdradius)
{ const d = K.vhfNm(35000, 0) * K.NM; let mn = 1e9; for (let u = 0; u <= 1; u += 0.001) mn = Math.min(mn, K.losPoint(d, 0, 35000 * K.FT, u).h); ok(Math.abs(mn) < 0.3, 'Sichtlinie streift bei 1.23 √h: ' + mn.toFixed(3)); }
console.log(bad ? bad + ' Fehler' : 'alles gut');
process.exit(bad ? 1 : 0);
