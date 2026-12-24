// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Horizontalflug und Gleiten gegen das Handbuch, Bereiche der Rotorscheibe, alle Flüge auf
// stetigen Verlauf und das richtige Ende, die Karte der Motorausfälle, dazu Lektionen, Knöpfe und Fragen.
// Aufruf: node autogyro/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { KTM, FPM, FTM, D2, LIM } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const nah = (n, v, z, t) => check(n + ' ' + z, Math.abs(v - z) <= t, v);
const at = R.atmo(0, 15), lv = (m, kt, n) => R.trim(at, m, kt * KTM, 'level', n), gl = (m, kt) => R.trim(at, m, kt * KTM, 'glide');

// Horizontalflug (Handbuch MTOsport: langsamster Horizontalflug 26 bis 30 kt)
{ const P = []; for (let k = 24; k <= 100; k++) { const t = lv(450, k); if (t) P.push([k, t.P, t]); } const lo = P.reduce((a, b) => b[1] < a[1] ? b : a); nah('geringste Leistung bei kt', lo[0], 38, 5); check('Rückseite der Leistungskurve', P.find(p => p[0] === 28)[1] > lo[1] && P.find(p => p[0] === 80)[1] > lo[1]);
  const kann = P.filter(p => p[2].can).map(p => p[0]); nah('langsamster Horizontalflug kt', kann[0], 28, 4); check('schnellster unter VNE', kann[kann.length - 1] < 104 && kann[kann.length - 1] > 75, kann[kann.length - 1]); check('langsam: Scheibe weiter nach hinten', lv(450, 30).A > lv(450, 60).A + 0.05); check('Scheibe immer nach hinten', P.every(p => p[2].A > 0)); }
for (const kt of [40, 60, 80]) { let v = 0; for (const m of [340, 400, 450, 500]) { const t = lv(m, kt); check('schwerer dreht schneller ' + kt + ' ' + m, t.rpm > v); v = t.rpm; check('Drehzahl im grünen Bereich ' + kt + ' ' + m, t.rpm > 280 && t.rpm < 550, t.rpm); } }
nah('Drehzahl wächst mit der Wurzel der Last', lv(450, 60, 2) ? lv(450, 60, 2).rpm / lv(450, 60).rpm : NaN, Math.SQRT2, 0.06);

// Gleiten (Handbuch: langsamstes Sinken 35 kt, bestes Gleiten 52 kt mit 1 : 4) und senkrechtes Sinken
{ let lo = [0, 1e9], be = [0, 0]; for (let k = 26; k <= 90; k += 2) { const t = gl(450, k); if (t.fpm < lo[1]) lo = [k, t.fpm]; if (t.gr > be[1]) be = [k, t.gr]; } nah('langsamstes Sinken bei kt', lo[0], 35, 4); nah('Sinken ft/min', lo[1], 900, 150); nah('bestes Gleiten bei kt', be[0], 53, 5); nah('Gleitzahl', be[1], 4.2, 0.5); const v = R.vert(at, 450); check('senkrecht am schlechtesten', v.fpm > 1.8 * lo[1], v.fpm); check('Rotor dreht senkrecht weiter', v.rpm > 280, v.rpm); }

// Flüge: Zahlen, Stetigkeit, Ende
const lauf = (o, ende) => { const f = R.flight(o), n = JSON.stringify(o); let g = true, s = null; for (const k of ['x', 'h', 'vx', 'vy', 'rpm', 'pit', 'B1', 'V', 'thr']) for (let i = 0; i < f.n; i++) if (!isFinite(f[k][i])) g = false; for (let i = 1; i < f.n; i++) if (Math.abs(f.h[i] - f.h[i - 1]) > 1 || Math.abs(f.rpm[i] - f.rpm[i - 1]) > 6 || Math.abs(f.pit[i] - f.pit[i - 1]) > 0.06) s = s || [i, f.h[i] - f.h[i - 1], f.rpm[i] - f.rpm[i - 1], f.pit[i] - f.pit[i - 1]]; check('Zahlen ' + n, g); check('stetig ' + n, !s, s); if (ende) check('Ende ' + n + ' erwartet ' + ende, ende.split('|').includes(f.end), f.end); return f; };
for (const m of [340, 400, 450, 500]) for (const wind of [0, 10, 20]) { const f = lauf({ kind: 'takeoff', m, wind }, 'ok'), a = R.stateAt(f, f.M.accel); check('Startlauf 20 bis 170 m ' + m + ' ' + wind, a.x - f.x[0] > 15 && a.x - f.x[0] < 175, a.x - f.x[0]); let ab = 0; for (let i = 0; i < f.n; i++) if (f.T[i] > f.M.accel + 1) ab = Math.min(ab, f.vy[i]); check('sackt nach dem Abheben kaum durch ' + m + ' ' + wind, ab * FPM > -160, ab * FPM); lauf({ kind: 'land', m, wind, h0: 300, kt: 60 }, 'ok'); }
lauf({ kind: 'takeoff', act: 'flap' }, 'flap'); { const f = lauf({ kind: 'takeoff', act: 'early', m: 500 }, 'early'); check('zu früh gestiegen: kein Steigen mehr', f.vy[f.n - 1] * FPM < 150, f.vy[f.n - 1] * FPM); }
for (const a of ['noflare', 'high', 'slow']) lauf({ kind: 'land', act: a, h0: 300, kt: 60 }, 'crash|hard');
{ const f = lauf({ kind: 'land', h0: 300, kt: 60 }, 'ok'), i = Math.round(f.tF / f.dt); check('Motorausfall: Rotor bleibt in Drehzahl', Math.min(...f.rpm.slice(i, i + 150)) > 280, Math.min(...f.rpm.slice(i, i + 150))); check('Flare hebt die Drehzahl', Math.max(...f.rpm.slice(Math.round(f.M.flare / f.dt))) > 1.03 * R.stateAt(f, f.M.flare).rpm); }
lauf({ kind: 'push', act: 'hard', zt: 0.25 }, 'strike'); lauf({ kind: 'push', act: 'close', zt: 0.25 }, 'ok'); { const h = lauf({ kind: 'push', act: 'hard' }, 'ok'), s = lauf({ kind: 'push', act: 'ok' }, 'ok'); check('harter Druck entlastet mehr', h.gMin < 0.5 && s.gMin > h.gMin + 0.15, [h.gMin, s.gMin]); check('Drehzahl fällt bei wenig Last', h.rMin < lv(450, 60).rpm - 15); }
for (const f0 of [0.8, 1.25]) { const f = lauf({ kind: 'rpm', f: f0 }); nah('Drehzahl kommt zurück', f.rpm[f.n - 1], lv(450, 60).rpm, 6); }
{ const f = lauf({ kind: 'slow', h0: 1500, kt: 60 }, 'ok'), v = R.stateAt(f, f.M.dive - 0.5); check('Sackflug ohne Vorwärtsfahrt', Math.abs(v.vx) < 3 && v.vy * FPM < -1500 && v.rpm > 280, [v.vx, v.vy * FPM, v.rpm]); }

// Karte der Motorausfälle: Rechnung und gespeicherte Karte stimmen an Stichproben überein
{ const src = fs.readFileSync(path.join(__dirname, 'js/06-karte.js'), 'utf8'), H = vm.runInNewContext(src.replace(/const HVT/, 'HVT') + ';HVT'), N = { ok: '0', hard: '1', crash: '2' }; for (const [i, f] of H.ft.entries()) for (const [j, k] of H.kt.entries()) if ((i + 2 * j) % 5 === 0) { const e = R.flight({ kind: 'land', act: 'ok', m: 450, h0: f, kt: k }).end; check(`Karte ${f} ft ${k} kt`, H.z[i][j] === N[e], [H.z[i][j], e]); } }

// Lektionen und Fragen: Aufbau, erlaubte Knöpfe und Diagramme, vier verschiedene Antworten
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), dia = src('50-diagramme.js'), les = src('60-lektionen.js'), ueb = src('65-uebung.js'), st = src('70-start.js');
const L = vm.runInNewContext("const CV=(n)=>'<canvas data-ch=\"'+n+'\">',VAL=k=>'<b><span data-v=\"'+k+'\"></span></b>';" + les.slice(les.indexOf('const LESSONS'), les.indexOf('const lessonItems')) + ';LESSONS'), I = L.filter(l => !l.g);
const KN = ['air', 'view', 'show', 'kt', 'stead', 'blatt', 'f', 'mb', 'rud', 'jump', 'act', 'glide', 'hv', 'pz', 'hand', 'tab'], text = n => n.replace(/<[^>]+>/g, '');
check('23 Lektionen', I.length === 23, I.length);
for (const l of I) { check('Aufbau ' + l.t, l.t && l.s && l.b.startsWith('<p>') && l.x && l.set && l.acts.length > 1 && Array.isArray(l.labels) && l.set.view); check('Frage ' + l.t, l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why); for (const [c] of l.acts) check('Knopf ' + c, KN.includes(c.split(':')[0])); for (const [, k] of l.b.matchAll(/data-v="(\w+)"/g)) check('Wert ' + k, les.includes(`case '${k}'`)); for (const [, k] of l.b.matchAll(/data-ch="(\w+)"/g)) check('Diagramm ' + k, dia.includes(`\n  ${k}(c)`)); check('kein Gedankenstrich ' + l.t, !/[—–]/.test(text(l.b + l.x + l.q.q + l.q.why))); }
const Q = vm.runInNewContext("const pick=a=>a[(Math.random()*a.length)|0],fmt=v=>String(Math.round(v)),rund=(v,s)=>Math.round(v/s)*s,TAU=2*Math.PI,PI=Math.PI,KTM=0.514444;" + ueb.slice(ueb.indexOf('const RULES'), ueb.indexOf('const setQ')) + ueb.slice(ueb.indexOf('const CALC'), ueb.indexOf('// [Frage, Zeitpunkt')) + ';({RULES,CALC})');
for (const [q, a, why, set] of Q.RULES) check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && why && set.kind);
for (const [i, c] of Q.CALC.entries()) for (let n = 0; n < 60; n++) { const o = c(); check('Rechnung ' + i, o.a.length === 4 && new Set(o.a).size === 4 && !/NaN|undefined/.test(o.q + o.a + o.why), o.a); }
check('Kameras', ['side', 'path', 'chase', 'rotor', 'top', 'head', 'pilot'].every(v => st.includes(`['${v}', `)));
console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
