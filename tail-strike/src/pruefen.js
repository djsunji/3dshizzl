// Prüft Rechenkern, Lektionstexte und Knöpfe ohne Browser. Aufruf: node tail-strike/src/pruefen.js
const fs = require('fs'), path = require('path'), L = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (b, t) => { n++; if (!b) { bad++; console.log('FEHLER', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${(+a).toFixed(2)} statt ${b} ± ${d}`);
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), base = rd('js/10-basis.js');
const { TOC, LDC } = new Function('const C = {};' + base.slice(base.indexOf('const TOC'), base.indexOf('const AFTER')) + 'return { TOC, LDC };')();
const deg = o => o.th / L.DEG, td = R => R.td[0];
// Grenzen
near(L.pitchLimit(0), 9.7, 0.05, 'Heck eingefedert'); near(L.pitchLimit(1), 11.2, 0.05, 'Heck ausgefedert');
// Starts
const TO = {}; for (const k in TOC) { const R = TO[k] = L.takeoff(TOC[k].c), hit = /fast|early|weight|trim|shear/.test(k); ok(!!R.e('tail') === hit, `Start ${k}: Heck ${hit ? 'berührt' : 'frei'}`); ok(!!R.e('lift'), `Start ${k}: hebt ab`); if (hit) { ok(R.e('tail').t <= R.e('lift').t + 0.1, `Start ${k}: Heck vor dem Abheben`); near(deg(L.at(R.tr, R.e('tail').t)), 11.1, 0.5, `Start ${k}: Pitch beim Aufsetzen`); } }
{ const R = TO.ok, a = R.e('rot'), b = R.e('lift'), o = L.at(R.tr, b.t); near(a.t && L.at(R.tr, a.t).kt, 147, 1, 'VR'); near(b.t - a.t, 4, 0.7, 'Abheben nach 4 bis 5 s'); near(deg(o), 10, 0.5, 'Abheben bei 10°'); near(Math.max(...R.tr.filter(q => q.t > a.t && q.t < b.t).map(q => q.q)) / L.DEG, 3, 0.4, 'Drehrate'); near(Math.min(...R.tr.filter(q => q.t > a.t && q.t < b.t + 3).map(q => q.tail)), 0.3, 0.05, 'Heck 30 cm über der Piste'); }
near(L.vrot(89000) - L.vrot(69000), 18, 0.6, 'VR 18 kt zu tief'); { const x35 = R => R.tr.find(o => o.h > 35 * L.FT).x; near(x35(TO.slow) - x35(TO.ok), 300, 40, '300 m später auf 35 ft'); }
// Landungen
const LD = {}; for (const k in LDC) for (const a of LDC[k].a || ['']) LD[k + (a && '.' + a)] = L.land(Object.assign({}, LDC[k].c, a ? { after: a } : {}));
for (const k in LD) { const hit = /^(slow|held|back)$|pull$/.test(k); ok(!!LD[k].e('tail') === hit, `Landung ${k}: Heck ${hit ? 'berührt' : 'frei'}`); ok(LD[k].tr.every((o, i, A) => Object.values(o).every(v => typeof v !== 'number' || isFinite(v)) && (!i || o.t > A[i - 1].t)), `Landung ${k}: Zahlen`); }
near(td(LD.ok).pitch, 7, 0.6, 'normal: 7°'); near(td(LD.ok).fpm, 120, 40, 'normal: sanft'); ok(td(LD.slow).pitch > 10, 'zu langsam: über 10°'); near(td(LD.held).pitch, 8.9, 0.3, 'gehalten: fast 9°'); ok(td(LD['light.hold']).fpm > 500, 'Hüpfer: über 500 ft/min'); near(LD['light.hold'].hop / L.FT, 5, 1, 'leichter Hüpfer 5 ft'); ok(LD['light.hold'].td[1].fpm < td(LD['light.hold']).fpm / 2, 'zweites Aufsetzen weicher'); ok(LD['high.hold'].hop / L.FT > 15, 'hoher Hüpfer über 15 ft');
for (const k of ['light.ga', 'high.ga', 'roll.ga']) ok(LD[k].tr[LD[k].tr.length - 1].h > 10, k + ' steigt weg');
// Lektionen
const src = rd('js/60-lektionen.js'), LES = new Function(src.slice(0, src.indexOf('let LES =')) + 'return LESSONS;')().filter(l => !l.g); ok(LES.length === 26, 'sechsundzwanzig Lektionen');
const VL = { to: ['side', 'tail', 'chase', 'pilot', 'seq'], land: ['side', 'tail', 'gear', 'chase', 'pilot', 'seq'], fly: ['side', 'tail', 'chase', 'pilot'], geo: ['gside', 'gtail', 'inside', 'fleet'] }, all = Object.values(VL).flat();
const VAL = { view: v => all.includes(v), to: v => v in TOC, ld: v => v in LDC, after: v => /^(hold|ga|pull|push)$/.test(v), roll: v => /^(ga|gapull)$/.test(v), pullhigh: v => v === '1', pitch: v => +v > 0 && +v <= 15, ext: v => /^[01]$/.test(v), rate: v => v === '0.5', hop: v => /^(any|light|high)$/.test(v), new: v => v === '1', tab: v => /^(to|land|fly|geo)$/.test(v) };
for (const l of LES) { ok(l.t && l.s && l.b && l.x && l.q && l.acts.length >= 3, l.t + ': vollständig'); ok(l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why && new Set(l.q.a).size === 4, l.t + ': Frage'); ok(VL[l.set.scene].includes(l.set.view), l.t + ': Ansicht'); for (const [g, t] of l.acts) { const i = g.indexOf(':'); ok(t && VAL[g.slice(0, i)] && VAL[g.slice(0, i)](g.slice(i + 1)), l.t + ': Knopf ' + g); } ok(!/ß|—/.test(JSON.stringify(l)), l.t + ': Zeichen'); }
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
