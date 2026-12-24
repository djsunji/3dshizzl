// Prüft den Rechenkern und die Lektionen: node polar-operations/src/pruefen.js
const fs = require('fs'), path = require('path'), P = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (b, t) => { n++; if (!b) { bad++; console.error('FEHLER:', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
/* Strecke und Ausweichplätze */
near(P.dist([90, 0], [78, 15]), 720.5, 1, '78° bis Pol'); near(P.dist(P.HEL, P.NRT), 4227, 15, 'Helsinki – Tokio direkt'); near(P.RT.pol.h, 12.8, 0.2, 'Flugzeit über den Pol'); near(P.RT.rus.h, 9, 0.3, 'Flugzeit über Russland'); near((P.RT.um.h - P.RT.pol.h) * 60, 57, 5, 'Umweg');
for (const k in P.RT) { const r = P.RT[k]; let a = r.at(0); near(P.dist(a, P.HEL), 0, 0.1, 'Anfang ' + k); near(P.dist(r.at(r.L), P.NRT), 0, 0.1, 'Ende ' + k); for (let d = 20; d <= r.L; d += 20) { const b = r.at(d), s = P.dist(a, b); ok(s > 15 && s < 20.5, 'Schritt ' + k + ' ' + d); a = b; } }
for (let d = 1000; d < 3400; d += 25) { const p = P.RT.pol.at(d); ok(P.near(p, 'perm').min <= P.near(p, 'plan').min + 1e-9 && P.near(p, 'all').min <= P.near(p, 'perm').min + 1e-9, 'mehr Plätze, kürzerer Weg'); }
ok(P.worst('pol', 'plan').min > 180 && P.worst('pol', 'plan').min < 210, 'EDTO 180 reicht ohne Pituffik nicht'); ok(P.worst('pol', 'perm').min < 180, 'mit Pituffik reicht es');
/* Funk */
near(P.geoEl(81.3), 0, 0.05, 'Satellit am Horizont'); ok(P.geoEl(70) > 10 && P.geoEl(85) < 0, 'Höhe des Satelliten'); for (let la = 60; la < 90; la += 0.5) ok(P.com([la, 0]).geo === (la < 82), 'SATCOM ' + la); ok(!P.com([88, 0]).vhf && P.com([60.3, 25]).vhf, 'VHF');
/* Temperaturen */
near(P.tat(-60, 0.85), -29.2, 0.3, 'TAT'); near(P.tat(-65, 0.86) - P.tat(-65, 0.85), 0.71, 0.1, '+0.01 Mach'); near(P.tat(-65 + 7, 0.85) - P.tat(-65, 0.85), 8, 1, '7,000 ft tiefer');
const R = (day, fuel, fix) => P.fuelRun({ day, fuel, fix }); for (const day in P.DAYS) for (const fuel in P.FUEL) for (const fix of ['none', 'down', 'fast', 'um']) { const r = R(day, fuel, fix); ok(r.margin >= 0 === (r.cross === null), 'Grenze ' + [day, fuel, fix]); for (const q of r.P) { ok(q.out < 25 && q.out > -60, 'Treibstoff im Rahmen'); if (q.h > 1 && q.h < r.H - 1) ok(q.tat > q.sat + 20 && q.out > q.sat, 'SAT unter TAT und Treibstoff'); } if (fix === 'down') ok(r.min >= R(day, fuel, 'none').min - 1e-9, 'Sinken wärmt'); }
ok(R('mild', 'a', 'none').margin > 0, 'üblicher Tag mit Jet A'); ok(R('cold', 'a1', 'none').margin > 0 && R('cold', 'a', 'none').margin < 0, 'kalter Tag: Jet A-1 ja, Jet A nein'); near(R('cold', 'a', 'none').min, -40, 1, 'kalter Tag'); ok(R('ext', 'a1', 'none').cross > 4.8 && R('ext', 'a1', 'none').cross < 5.6, 'nach 5 Stunden'); ok(R('ext', 'a1', 'down').margin > 0 && R('ext', 'a1', 'um').margin > 0, 'Sinken und Umweg helfen'); near(R('ext', 'a1', 'fast').min - R('ext', 'a1', 'none').min, 0.6, 0.6, 'schneller hilft wenig');
/* Höhenmesser: 4 % je 10 °C und ICAO-Tabelle (Doc 8168) */
near(P.altErr(1000, -25, 0), 160, 5, '−25 °C'); near(P.altErr(1000, -30, 0), 190, 10, 'ICAO −30 °C'); near(P.altErr(1000, -20, 0), 140, 10, 'ICAO −20 °C'); near(P.altErr(1000, 15, 0), 0, 0.01, 'ISA');
/* Am Boden */
const G = o => P.ground(Object.assign({ heat: 'apu', stay: 'board', resc: 'ready', rwy: 'clear', suits: true }, o)); ok(G({}).cold === null, 'APU hält warm'); near(G({ heat: 'none' }).frz, 3, 0.3, 'ohne Heizung'); ok(G({ rwy: 'blocked' }).arr > G({}).arr + 5, 'Piste blockiert'); ok(G({ resc: 'late' }).arr > G({}).arr + 8, 'kein Plan'); ok(G({ heat: 'cart', suits: false }).cartOn > G({ heat: 'cart' }).cartOn, 'Anzüge'); for (const h of [0, 5, 20, 47]) ok(isFinite(G({}).cab(h)), 'Kabine ' + h);
/* Lektionen */
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES = null')) + 'return LESSONS;')().filter(l => l.t); ok(L.length === 23, 'Zahl der Lektionen');
for (const l of L) { ok(l.b && l.x && l.q && l.s && l.set && l.labels.length, 'Teile ' + l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); ok(l.acts.every(a => a.length === 2 && a[0].includes(':')), 'Knöpfe ' + l.t); if (l.b.includes('<table')) ok(/:<\/p>\s*<table/.test(l.b), 'Tabelle braucht Doppelpunkt ' + l.t); }
console.log(n + ' Prüfungen, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
