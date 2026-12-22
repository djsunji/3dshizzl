// Prüft den Rechenkern (js/05-rechnen.js), die Lektionen, die Übungsfragen und die Zahlen in ihren Texten ohne Browser.
// Aufruf: node luftrecht/src/pruefen.js
const fs = require('fs'), path = require('path'), lies = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), vm = require('vm');
const R = vm.runInNewContext(lies('js/02-laender.js') + '\n' + lies('js/05-rechnen.js') + '\nmodule.exports', { module: { exports: {} }, console, Math });
let ok = 0, bad = 0; const check = (n, c, i) => { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }, fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
// Mitgliederlisten: amtliche Zahlen, nur bekannte Staaten
const N = { icao: 193, transit: 135, transport: 11, mc99: 142, easa: 31, eurocontrol: 42, ecac: 44, council: 40 };
for (const k in N) if (R.SETS[k]) check('Anzahl ' + k, R.SETS[k].size === N[k], R.SETS[k].size);
check('Teile des Rats', ['c1', 'c2', 'c3', 'c4'].map(k => R.SETS[k].size).join() === '10,12,14,4');
for (const k in R.SETS) for (const s of R.SETS[k]) { check('Staat bekannt ' + k, !!R.NAMES[s], s); if (k !== 'icao' && s !== 'LI') check('ist ICAO-Mitglied ' + k, R.SETS.icao.has(s), s); }
check('Aussagen der Lektionen', !R.SETS.transit.has('CA') && !R.SETS.transit.has('RU') && R.SETS.transit.has('CH') && !R.SETS.icao.has('LI') && R.SETS.icao.has('CK') && R.SETS.easa.has('LI') && !R.SETS.easa.has('GB') && R.SETS.eurocontrol.has('GB'));
{ const [A, F] = vm.runInNewContext(lies('js/02-laender.js') + ';[WELT_A, WELT_F]'); R.geo(A, F); }
// Ort: Land, Küstenmeer, hohe See
for (const [ll, k] of [[[47.4, 8.5], 'CH'], [[41.9, 12.5], 'IT'], [[62, 100], 'RU'], [[66, -173], 'RU'], [[-17.8, 178], 'FJ'], [[-26, 28], 'ZA'], [[-33.4, -70.7], 'CL'], [[52, -106], 'CA'], [[72, -40], 'DK']]) { const g = R.gebAt(ll); check('Staat an ' + ll, g && (g.k === k || k === 'DK'), g && g.k); }
for (const ll of [[45, -40], [0, -20], [85, 0], [-60, 180]]) check('kein Staat an ' + ll, !R.gebAt(ll));
// Strecken
for (const k in R.ROUTES) { const L = R.legs(k); let u = 0; for (const l of L) { check('lückenlos ' + k, Math.abs(l.u0 - u) < 1e-6 && l.u1 > l.u0, [l.u0, u]); u = l.u1; } check('bis zum Ziel ' + k, Math.abs(u - 1) < 1e-6); }
const jnb = [...new Set(R.legs('JNB').filter(l => !l.high).map(l => l.k))]; check('zehn Staaten bis Johannesburg', jnb.length === 10, jnb);
check('hohe See auf BOS', R.legAt('BOS', 0.5).high === true || R.legAt('BOS', 0.5).high === 1); for (const [r, u, k] of [['JNB', 0.04, 'IT'], ['JNB', 0.43, 'TD'], ['BOS', 0.06, 'FR'], ['BOS', 0.78, 'CA']]) check('Knopf ' + r + ' ' + u, R.legAt(r, u).k === k, R.legAt(r, u).k);
// Montréal 1999: Geltung und Beträge
check('CH-US', R.mc99('CH', 'US', false).on); check('CH-DZ einfach', !R.mc99('CH', 'DZ', false).on); check('CH-DZ und zurück', R.mc99('CH', 'DZ', true).on); check('Inland', !R.mc99('CH', 'CH', false).on); check('DZ-CH und zurück', !R.mc99('DZ', 'CH', true).on);
const P = (k, o) => R.pay(k, Object.assign({ claim: 0, kg: 0, defence: false, wilful: false }, o)).paid;
for (let c = 0; c <= 400000; c += 2500) { check('Person, kein Beweis', P('injury', { claim: c }) === c); check('Person, Beweis', P('injury', { claim: c, defence: true }) === Math.min(c, R.SDR.injury)); check('Gepäck', P('bag', { claim: c }) === Math.min(c, 1519)); check('Gepäck, Absicht', P('bag', { claim: c, wilful: true }) === c); check('Verspätung', P('delay', { claim: c }) === Math.min(c, 6303) && P('delay', { claim: c, defence: true }) === 0); for (const kg of [10, 100, 500]) check('Fracht', P('cargo', { claim: c, kg, wilful: true }) === Math.min(c, kg * 26)); }
for (const [km, e] of [[200, 250], [1499, 250], [1501, 400], [3499, 400], [3501, 600], [9000, 600]]) check('EG 261 ' + km, R.EU261(km / 1.852) === e);
// Tokio: Art. 5 umschliesst Art. 1
for (let t = 0; t <= R.TK.end; t += 0.25) { const k = R.tokyo(t); check('Tokio ' + t, !!k.powers === (t >= R.TK.close && t < R.TK.open) && !!k.flight === (t >= R.TK.power && t < R.TK.stop) && (!k.flight || k.powers)); }
check('Zweidrittel', R.twoThirds(40) === 27 && R.twoThirds(36) === 24); check('19 Annexe', R.ANNEX.length === 20 && R.ANNEX.slice(1).every(a => a.length === 3) && new Set(R.ANNEX.slice(1).map(a => a[0])).size === 19);
// Lektionen
const les = lies('js/60-lektionen.js'), L = new Function(les.slice(0, les.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), CODES = [...les.slice(les.indexOf('function act(')).matchAll(/k === '(\w+)'/g)].map(m => m[1]);
check('23 Lektionen', L.length === 23, L.length); check('Titel eindeutig', new Set(L.map(l => l.t)).size === L.length);
const frage = (n, a, w) => { check(n + ': vier verschiedene Antworten', a.length === 4 && new Set(a).size === 4); check(n + ': Begründung', !!w); };
for (const l of L) {
  check(l.t + ': vollständig', l.s && l.set && l.b && l.acts.length >= 4 && l.x && l.q); frage(l.t, l.q.a, l.q.why); check(l.t + ': Antwort', l.q.c >= 0 && l.q.c < 4);
  for (const [c, n] of l.acts) { const k = c.split(':')[0], v = c.slice(k.length + 1); check(l.t + ': Knopf ' + c, CODES.includes(k) && n); if (k === 'sel' && v) check('Staat ' + v, !!R.NAMES[v]); if (k === 'annex') check('Annex ' + v, !!R.ANNEX[+v]); if (k === 'trip') check('Reise ' + v, v.split('-').slice(0, 2).every(x => R.NAMES[x])); }
  check(l.t + ': offene Marken', (l.b.match(/<(p|ul|li|b)>/g) || []).length === (l.b.match(/<\/(p|ul|li|b)>/g) || []).length); check(l.t + ': kein Gedankenstrich', !/[–—]/.test(l.b + l.x + l.q.why + l.s));
}
const T = L.map(l => l.b + l.s + l.x).join(' '); for (const x of [R.SDR.injury, R.SDR.delay, R.SDR.bag, R.SDR19.injury, R.SDR99.injury]) check('Betrag im Text', T.includes(fmt(x)), x); check('Fracht im Text', T.includes(R.SDR.cargo + ' SDR per kilogram')); check('Transit im Text', T.includes('135')); check('zehn Staaten im Text', T.includes('ten States'));
// Übungsfragen
const ueb = lies('js/65-uebung.js'), Q = new Function(ueb.slice(0, ueb.indexOf('const ANX')) + 'return QX;')(); check('28 weitere Fragen', Q.length === 28, Q.length);
for (const q of Q) { frage(q[1], [q[2]].concat(q[3]), q[4]); check(q[1] + ': Bild', !!q[5]); } const all = Q.map(q => q[1]).concat(L.map(l => l.q.q)); check('keine Frage doppelt', new Set(all).size === all.length);
console.log(`${ok} Prüfungen in Ordnung, ${bad} Fehler`); process.exit(bad ? 1 : 0);
