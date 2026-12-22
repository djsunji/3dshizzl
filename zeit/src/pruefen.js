// Prüft Rechenkern, Zeitzonen, Flüge, Aufgaben und die Zahlen in den Lektionen: node zeit/src/pruefen.js
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
const R = (() => { const m = { exports: {} }; new Function('module', rd('02-zonen.js') + '\n' + rd('05-rechnen.js'))(m); return m.exports; })();
const { LESSONS } = new Function('dayNo', rd('60-lektionen.js').split('let LES = null')[0] + '\nreturn { LESSONS };')(R.dayNo);
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER ' + t); } }, nearly = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
const at = (k, d, m) => { const C = R.CITY[k], D = R.dayNo(d, m), x = R.dayOf(C.ll, D), off = R.offMin(C.z, (D - 1) * 24 + 12) / 60 - C.ll[1] / 15; return { x, utc: h => R.hhmm(h - C.ll[1] / 15), clk: h => h === null ? '–' : R.hhmm(h + off), ll: C.ll, D }; };
const min = s => +s.slice(0, 2) * 60 + +s.slice(3);

/* Sonne: Vergleichswerte aus der Bibliothek PyEphem (UTC, 2027) */
for (const [d, m, h, w] of [[20, 3, 20.4, 'dec'], [23, 9, 6.02, 'dec']]) nearly(R.sunAt((R.dayNo(d, m) - 1) * 24 + h).dec, 0, 0.005, `Tagundnachtgleiche ${d}.${m}. ${w}`);
nearly(R.sunAt((R.dayNo(21, 6) - 1) * 24 + 14.17).lam, 90, 0.02, 'Sommersonnenwende'); nearly(R.sunAt((R.dayNo(22, 12) - 1) * 24 + 2.7).lam, 270, 0.02, 'Wintersonnenwende');
{ const z = at('ZRH', 21, 6); nearly(min(z.utc(z.x.rise.up)), 3 * 60 + 28.6, 1, 'Zürich Aufgang 21.6.'); nearly(min(z.utc(z.x.rise.dn)), 19 * 60 + 26.5, 1, 'Zürich Untergang 21.6.'); }
// Auf- und Untergänge: Höhe der Sonne zur berechneten Zeit muss zur Grenze passen; Tag am Äquator fast gleich lang
for (let la = -80; la <= 80; la += 10) for (let d = 1; d <= 365; d += 13) { const ll = [la, (la * 7 + d * 11) % 180], x = R.dayOf(ll, d); for (const k in R.ALT) for (const w of ['up', 'dn']) if (x[k][w] !== null) nearly(R.sunAlt(ll, (d - 1) * 24 + x[k][w] - ll[1] / 15), R.ALT[k], 0.02, `Höhe ${k} ${w} ${ll} Tag ${d}`); if (x.rise.up !== null && x.civ.up !== null) ok(x.civ.up < x.rise.up && x.rise.dn < x.civ.dn, `Reihenfolge ${ll} ${d}`); if (!la) nearly(x.len, 12.11, 0.03, 'Äquator'); }

/* Zahlen in den Lektionen */
const eot = d => R.sunAt((d - 1) * 24 + 12).eot, E = Array.from({ length: 365 }, (_, i) => eot(i + 1)), mx = Math.max(...E), mn = Math.min(...E);
nearly(mx, 16.4, 0.2, 'Zeitgleichung max'); nearly(mn, -14.2, 0.2, 'Zeitgleichung min'); nearly(E.indexOf(mx) + 1, 307, 2, 'Tag max'); nearly(E.indexOf(mn) + 1, 42, 2, 'Tag min'); ok(E.filter((e, i) => i && Math.sign(e) !== Math.sign(E[i - 1])).length === 4, 'viermal null');
nearly(R.noonLMT([51.48, 0], R.dayNo(3, 11)) * 60, 11 * 60 + 44, 0.6, 'Durchgang Greenwich');
{ const a = Array.from({ length: 365 }, (_, i) => R.sunAt(i * 24 + 12).R), v = r => 29.7847 * Math.sqrt(2 / r - 1); nearly(a.indexOf(Math.min(...a)) + 1, 4, 2, 'Perihel'); nearly(a.indexOf(Math.max(...a)) + 1, 185, 3, 'Aphel'); nearly(Math.min(...a) * 149.598, 147, 0.5, 'Abstand Januar'); nearly(Math.max(...a) * 149.598, 152, 0.5, 'Abstand Juli'); nearly(v(Math.min(...a)), 30.3, 0.05, 'Tempo Januar'); nearly(v(Math.max(...a)), 29.3, 0.05, 'Tempo Juli');
  const cr = []; for (let t = 1; t < 8760; t++) if (Math.sign(R.sunAt(t).dec) !== Math.sign(R.sunAt(t - 1).dec)) cr.push(t / 24); nearly((cr[1] - cr[0]) - (365.24 - (cr[1] - cr[0])), 7.5, 0.6, 'Sommerhalbjahr länger'); }
{ const z = at('ZRH', 20, 3); ok(R.hhmm(z.x.rise.dn) === '18:12' && z.utc(z.x.rise.dn) === '17:38' && z.clk(z.x.rise.dn) === '18:38', 'Zürich 20.3. Tafel'); ok(R.durT(z.x.len) === '12 h 08 min', 'Zürich Taglänge'); nearly((z.x.ast.dn - z.x.rise.dn) * 60, 105, 3, 'drei Bänder');
  const hi = ll => { const e = (() => { const D = z.D; let h = z.x.rise.dn; const t0 = (D - 1) * 24 - ll[1] / 15; h = R.dayOf(ll, D).rise.dn; const h0 = h; while (R.sunAlt(ll, t0 + h) > -5 / 6 - R.dip(39000)) h += 1 / 600; return (h - h0) * 60; })(); return e; }; nearly(hi(z.ll), 21, 1, 'FL 390 Zürich'); nearly(hi([0, 0]), 14, 0.6, 'FL 390 Äquator'); nearly(R.dip(39000), 3.5, 0.05, 'Kimmtiefe'); }
{ const z = at('ZRH', 15, 1); ok(z.clk(z.x.rise.dn) === '17:02' && z.clk(z.x.civ.dn) === '17:36', 'Zürich 15.1.'); const j = at('ZRH', 21, 6), w = at('ZRH', 22, 12); nearly(j.x.len, 16, 0.1, 'Juni'); nearly(w.x.len, 8.5, 0.1, 'Dezember'); nearly(min(j.clk(j.x.ast.dn)), 30, 4, 'Ende astronomisch'); }
nearly(at('SIN', 20, 3).x.tw, 21, 0.6, 'Singapur'); nearly(at('REK', 20, 3).x.tw, 48, 1, 'Reykjavik'); nearly(at('HEL', 21, 6).x.tw, 119, 3, 'Helsinki');
{ const t = at('TOS', 21, 12), s = at('TOS', 21, 6), r = at('REK', 21, 6); ok(t.x.rise.always === 'below' && t.x.civ.dn - t.x.civ.up > 4, 'Tromsø Dezember'); ok(s.x.rise.always === 'above', 'Tromsø Juni'); ok(r.x.civ.always === 'above' && min(r.clk(r.x.rise.dn)) < 20, 'Reykjavik Juni'); let lo = 0; for (let h = 0; h < 24; h += 0.1) lo = Math.min(lo, R.sunAlt(r.ll, (r.D - 1) * 24 + h)); nearly(lo, -3, 0.7, 'Tiefe Reykjavik'); }
nearly(min(at('KHG', 20, 3).clk(at('KHG', 20, 3).x.noon)), 15 * 60, 8, 'Kashgar Mittag'); ok(at('BOS', 3, 10).x.len < 12, 'Nacht in Boston');
nearly(900 * Math.cos(51 * Math.PI / 180), 570, 5, 'Boden bei 51°'); nearly(Math.acos(480 / 900) * 180 / Math.PI, 58, 0.5, '480 kt');
for (const [d, m, o] of [[20, 3, 5], [29, 3, 6], [1, 3, 6]]) { const t = (R.dayNo(d, m) - 1) * 24 + 12; nearly((R.offMin(R.CITY.ZRH.z, t) - R.offMin(R.CITY.NYC.z, t)) / 60, o, 0, `Zürich–New York ${d}.${m}.`); }

/* Flüge */
for (const [k, ev, day, hm] of [['CON', 0.56, [20, 10], '16:55'], ['EAST', 5.05, [4, 10], '10:55'], ['NZ', null, [22, 1], '07:30'], ['BACK', null, [24, 1], '18:00']]) { const f = R.FL[k], t = f.t0 + f.T, l = t + R.offMin(f.B.z, t) / 60; ok(Math.abs(min(R.hhmm(l)) - min(hm)) <= 1, `${k} Ankunft ${R.hhmm(l)}`); ok(Math.floor(l / 24) + 1 === R.dayNo(...day), `${k} Datum`); if (ev) { const e = R.flEvents(k).filter(x => x.up)[0]; nearly(e.h, ev, 0.1, `${k} Sonnenaufgang`); } }

/* Zeitzonen */
for (const k in R.CITY) { const C = R.CITY[k]; ok(R.ZONES[C.z], `Zone ${k}`); ok(Math.abs(C.ll[0]) <= 90 && Math.abs(C.ll[1]) <= 180, `Ort ${k}`); let sys = null; try { sys = R.offMin(C.z, 12); } catch (e) {} ok(sys !== null && sys >= -720 && sys <= 840, `Abstand ${k}`); }
for (const [lo, z] of [[7.4, 0], [7.6, 1], [-7.6, -1], [172, 11], [173, 12], [-173, -12], [-52, -3], [-53, -4]]) nearly(R.seaZone(lo), z, 0, `Zone auf See ${lo}`);

/* Lektionen */
const L = LESSONS.filter(l => !l.g), keys = { utc: 1, day: 1, place: 1, view: 1, map: 1, ev: 1, run: 1, fh: 1, sid: 1, tab: 1, route: 1 }; ok(L.length === 26, '26 Lektionen'); const html = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'); ok(html.includes(L.length + ' lessons'), 'Anzahl in page.html');
for (const l of L) { ok(l.t && l.s && l.x && /<ul>/.test(l.b) && l.labels && l.acts.length === 4, `${l.t}: unvollständig`); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, `${l.t}: Frage`); for (const [c] of l.acts) { const [k, v] = [c.slice(0, c.indexOf(':')), c.slice(c.indexOf(':') + 1)]; ok(keys[k], `${l.t}: ${c}`); if (k === 'place') ok(R.CITY[v], `${l.t}: ${v}`); if (k === 'route') ok(R.FL[v], `${l.t}: ${v}`); if (k === 'ev') ok(/^(rise|civ|nau|ast)\.(up|dn)\.-?[\d.]+$/.test(v), `${l.t}: ${c}`); } if (l.set.place) ok(R.CITY[l.set.place], `${l.t}: Ort`); ok(!/radiotele/i.test(l.b), l.t); }

/* Aufgaben */
let s = 4711; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
for (const k of ['lmt', 'lmt2', 'zone', 'sunset', 'date', 'arrive', 'twilight']) for (let i = 0; i < 400; i++) { const q = R.makeQuestion(rnd, k); ok(q.a.length === 4 && new Set(q.a).size === 4, `${k}: Antworten ${q.a}`); ok(q.c >= 0 && q.c < 4 && q.why && !/NaN|undefined/.test(q.q + q.a + q.why), `${k}: ${q.q}`); if (k !== 'twilight') { const d = String(q.a[q.c]).match(/\d\d:\d\d|UTC[^ ,<]*/); ok(!d || q.why.replace(/<[^>]+>/g, '').includes(d[0]), `${k}: Lösung ${q.a[q.c]} fehlt in «${q.why}»`); } }
// LMT-Aufgaben unabhängig nachrechnen
for (let i = 0; i < 400; i++) { const q = R.makeQuestion(rnd, 'lmt'), m = q.q.match(/(\d{3})°(\d\d)?.?([EW])/), t = q.q.match(/(\d\d):(\d\d)/); if (!m || !t) { ok(false, 'lmt lesen: ' + q.q); continue; } const lon = (+m[1] + (+m[2] || 0) / 60) * (m[3] === 'E' ? 1 : -1), toU = /in UTC|UTC\?/.test(q.q.split('.').pop() + q.q.split('. ').pop()), r = (+t[1] * 60 + +t[2]) + (toU ? -1 : 1) * lon * 4; ok(Math.abs(((min(q.a[q.c].match(/\d\d:\d\d/)[0]) - r) % 1440 + 2160) % 1440 - 720) < 1, `lmt: ${q.q} ${q.a[q.c]}`); }
console.log(bad ? `${bad} von ${n} Prüfungen falsch` : `${n} Prüfungen, alles richtig`); process.exit(bad ? 1 : 0);
