// Prüft den Rechenkern ohne Browser. Aufruf: node gnss-stoerung/src/pruefen.js
const path = require('path'), fs = require('fs'); global.HOEHEN = require('./js/04-hoehen.js'); const R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FEHLER:', m); } };
/* Funk */
ok(Math.abs(R.cn0(0) - 43.5) < 1, 'C/N0 ohne Störung ' + R.cn0(0)); for (const [w, a, b] of [[0.01, 500, 1000], [1, 5e3, 1e4], [100, 5e4, 1e5], [2000, 2.5e5, 4e5]]) { const r = R.jamRange(w); ok(r > a && r < b, w + ' W reicht ' + r); }
ok(Math.abs(R.jamRange(400) / R.jamRange(100) - 2) < 0.02, 'vierfache Leistung, doppelte Reichweite');
ok(Math.abs(R.horizon(35000 * R.FT, 0) / R.NM - 230) < 6, 'Radiohorizont FL350 ' + R.horizon(35000 * R.FT, 0) / R.NM);
ok(R.hgt(24000, 29000) > 800, 'Troodos ' + R.hgt(24000, 29000)); ok(R.hgt(-150000, 60000) === 0, 'Meer'); ok(Math.abs(R.RWYL - 2990) < 30 && Math.abs(R.RWYH - 225) < 1, 'Piste 22 ' + R.RWYL + ' ' + R.RWYH);
{ const s = R.TXS.ship; ok(!R.los(s, s.h, { x: -20000, z: 10000 }, 600), 'Troodos schattet ab'); ok(R.los(s, s.h, { x: -150000, z: 14000 }, 10668), 'Sicht aus FL350'); }
/* Flüge */
const run = (id, o, on, T) => { const C = R.newFlight(id, o); for (let t = 0; t < (T || 1500) && !C.end; t += 0.2) { R.step(C, 0.2); if (on) on(C); if (!isFinite(C.x + C.h + C.epu + C.fms.x)) { ok(false, id + ' Zahlen'); break; } } return C; };
for (const id in R.SC) { const C = run(id); console.log(id.padEnd(5), Math.round(C.t) + 's', '|', C.end, C.ok, '| Ereignisse', Object.entries(C.ev).map(e => e[0] + ' ' + Math.round(e[1])).join(', '), '| FMS', C.fms.src, 'max', C.maxErr.toFixed(2), 'NM, ab', C.maxOff.toFixed(2), 'NM, x', Math.round(C.x / 1000), 'km'); ok(C.end, id + ' endet'); }
{ const C = run('norm'); ok(Object.values(R.checks(C)).every(r => r[3] === 0), 'normal: nichts auffällig'); }
{ let j = 0; const C = run('jam', {}, c => { if (c.gps.st === 'jam') j = 1; }); ok(j && C.maxErr < 0.4 && C.maxOff < 0.5, 'Jamming: bleibt auf der Strecke ' + C.maxOff); const K = run('jam', { nodme: 1 }); ok(K.maxErr > C.maxErr || K.epu > C.epu, 'ohne DME ungenauer'); }
{ const C = run('drag'); ok(!C.ok && C.maxOff > 11, 'langsames Spoofing zieht weg'); const k = R.checks(C); ok(k.pos[3] === 2 && k.dme[3] === 2 && k.clk[3] === 0, 'IRS und DME verraten es'); }
for (const f of [c => R.CREW.gps(c, 0), c => { R.CREW.tell(c); R.CREW.lat(c, 'hdg'); R.CREW.gps(c, 0); }]) { let d = 0; const C = run('drag', {}, c => { if (!d && c.maxOff > 4) { d = 1; f(c); } }, 3000); ok(C.ok, 'langsames Spoofing gelöst: ' + C.end + ' ' + C.maxOff); }
{ let w = 0, r = 0, k = 0; const C = run('jump', {}, c => { if (c.warn) w = 1; if (c.rej) r = 1; if (c.dtClk) k = 1; }); ok(w && r && k && C.maxOff < 0.5, 'Sprung: Alarm, Ablehnung, Uhr'); let q = 0; run('jump', { pre: 1 }, c => { if (c.warn || c.dtClk) q = 1; }); ok(!q, 'vorbereitet: kein Alarm, Uhr richtig'); }
{ const C = run('out'); ok(C.gps.st === 'ok' && C.fms.src === 'GPS', 'nach dem Gebiet wieder GPS ' + C.fms.src); }
{ let d = 0; const C = run('rnp', {}, c => { if (!d && c.gps.st === 'jam') { d = 1; R.CREW.ga(c); } }); ok(C.ok && C.h > 2500, 'Durchstart ' + C.end); ok(!run('rnp').ok, 'RNP weiter: schlecht'); }
{ let d = 0; const C = run('ils', {}, c => { if (!d && c.warn) { d = 1; R.CREW.pull(c); ok(c.h > 700, 'Alarmhöhe ' + c.h); } }); ok(C.ok && d, 'Hochziehen ' + C.end); const K = run('ils', { pre: 1 }); ok(K.ok && Math.abs(R.alongRwy(K.x, K.z).r) < 6 && R.alongRwy(K.x, K.z).a > 100 && R.alongRwy(K.x, K.z).a < 900, 'ILS landet ' + JSON.stringify(R.alongRwy(K.x, K.z))); }
{ let d = 0; const C = run('gnd', {}, c => { if (!d && c.gps.st === 'spoof') { d = 1; R.CREW.gate(c); } }); ok(C.ok && C.fmsErr < 0.1, 'Gate ' + C.end); ok(run('gnd').fmsErr > 50, 'falsche Ausrichtung'); }
{ const F = path.join(__dirname, 'js', '60-lektionen.js'); if (fs.existsSync(F)) { const L = new Function(fs.readFileSync(F, 'utf8').split('/* ENDE LEKTIONEN */')[0] + ';return LESSONS;')().filter(l => l.t), c = [0, 0, 0, 0]; L.forEach(l => { c[l.q.c]++; ok(l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why && l.x && l.acts.length > 1 && new Set(l.q.a).size === 4, l.t); l.acts.forEach(a => { const [k, v] = a[0].split(':'); if (k === 'scn') ok(R.SC[v.split('+')[0]], l.t + ' ' + a[0]); }); }); console.log(L.length, 'Lektionen, richtige Antworten auf Platz', c.join('/')); } }
console.log(n + ' Prüfungen, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
