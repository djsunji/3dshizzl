// Prüft Rechnung, Wetterlagen, Lektionen und Quiz ohne Browser: node blocking/src/pruefen.js
const fs = require('fs'), path = require('path'), rd = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const box = `const localStorage = { getItem: () => null, setItem() {} }, mi = v => (Math.round(v) < 0 ? '−' : '') + Math.abs(Math.round(v)), fmt = v => Math.round(v).toLocaleString('en-US'), hmin = m => Math.floor(m / 60) + ':' + String(Math.round(m) % 60).padStart(2, '0');\n`;
const M = new Function('module', 'require', box + ['05-rechnen.js', '06-fragen.js', '60-lektionen.js'].map(rd).join('\n') + '\nreturn { BK, FRAGEN, LESSONS, lesNums };')(undefined, require);
const { BK, FRAGEN, LESSONS } = M, page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'); require('./laden.js')(BK);
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m); } }, near = (a, b, e, m) => ok(Math.abs(a - b) <= e, `${m}: ${a} statt ${b}`);

// Karte: hin und zurück, Entfernung, Vergrösserung
for (let lon = -40; lon <= 40; lon += 5) for (let lat = 35; lat <= 65; lat += 5) { const p = BK.proj(lon, lat), q = BK.unproj(...p); near(q[0], lon, 0.01, 'Länge'); near(q[1], lat, 0.01, 'Breite'); }
near(BK.dist([-0.5, 51.5], [8.5, 47.4]), 791, 15, 'London bis Zürich in km');
// Wellen: Formel gegen Handrechnung, stehende Welle, geschlossene Kreise
for (let U = 5; U <= 30; U += 5) { const L = BK.statL(U); near(U - BK.swim(L), 0, 0.01, 'stehende Welle ' + U); ok(BK.statL(U + 5) > L, 'mehr Wind, längere Welle'); for (let k = 2; k < 8; k++) ok(BK.phase(U, k + 1) > BK.phase(U, k), 'kürzere Wellen ziehen schneller nach Osten'); }
near(BK.BETA, 1.31e-11, 0.02e-11, 'Beta auf 55° N'); near(BK.waveL(4), 5740, 30, 'Wellenlänge bei 4 Wellen');
{ const c = A => BK.closed({ U: 11, n: 4, A }); ok(c(60).ridge > 0 && c(60).trough > 0, 'kleine Welle offen'); ok(c(220).ridge < 0 && c(220).trough < 0, 'grosse Welle geschlossen'); }
near(BK.phase(11, 4), 0, 0.8, '4 Wellen bei 21 kt stehen'); near(BK.phase(20, 3), 0, 2.5, '3 Wellen bei 39 kt fast');
// Wetterfelder: sinnvolle Werte, Wind passt zu den Höhenlinien (Tief links), kalte Luft im Kaltlufttropfen
const R = { z5: [4600, 6050], z3: [8000, 9900], pm: [930, 1065], t5: [215, 275], t3: [205, 251], t2: [220, 325], zt: [3.3, 18], cc: [-0.05, 1.11] };
for (const k in BK.CASES) { const W = BK.WX[k]; ok(!!W, 'Lage fehlt ' + k); for (const f in R) for (const F of W.F[f]) { let a = 1e9, b = -1e9; for (const v of F) { a = Math.min(a, v); b = Math.max(b, v); } ok(a > R[f][0] && b < R[f][1], `${k} ${f}: ${a} bis ${b}`); }
  let r = 0, m = 0; for (let t = 0; t <= W.end; t += W.h * 4) for (let x = -2400; x <= 2400; x += 600) for (let y = -1800; y <= 1200; y += 600) { const u = BK.val(k, 'u3', t, x, y), v = BK.val(k, 'v3', t, x, y), s = Math.hypot(u, v); if (s < 20) continue; m++; const d = 200 / s; if (BK.val(k, 'z3', t, x - v * d, y + u * d) < BK.val(k, 'z3', t, x + v * d, y - u * d)) r++; } ok(r / m > 0.97, `${k}: Tief links vom Wind nur ${r}/${m}`); }
// Aussagen der Lektionen gegen die Daten
{ const L = (c, t, lo, la) => { const p = BK.proj(lo, la); return BK.centres(c, 'z5', t, 'L', 20).slice().sort((a, b) => Math.hypot(a.x - p[0], a.n - p[1]) - Math.hypot(b.x - p[0], b.n - p[1]))[0]; }, v = (c, f, t, l, d) => BK.val(c, f, t, l.x + (d || 0), l.n), D = (c, q) => { const p = BK.city(q); return BK.diary(c, p.x, p.y); };
  ok(D('west', 'London').dp > 2.5 * D('omega', 'London').dp, 'Druck in London: Westlage wechselt viel stärker'); ok(D('omega', 'Moscow').wet <= 2 && D('omega', 'Zurich').wet >= 8, 'Moskau trocken, Zürich nass');
  ok(BK.runDays('omega', 0, 75) >= 7 && BK.runDays('dipole', -60, 30) >= 5 && BK.runDays('west', -30, 30) < 3, 'Index: Omega und Dipol lange, Westlage kurz');
  const c = L('cut', 96, -1, 36); ok(v('cut', 'pm', 96, c) > 1013, 'Bodendruck unter dem Kaltlufttropfen hoch'); ok(v('cut', 't5', 96, c) < v('cut', 't5', 96, c, 1000) - 4, 'kalter Kern'); const f = L('cut', 90, -1, 36); ok(v('cut', 'zt', 90, f) < 8 && v('cut', 'zt', 90, f, -1200) > 11.5, 'Trichter der Tropopause');
  const o = L('omega', 228, -12, 57); ok(v('omega', 't5', 228, o) < v('omega', 't5', 228, o, 1200) - 6 && v('omega', 't3', 228, o) > v('omega', 't3', 228, o, 900) + 4, 'August 2010: unten kalt, oben warm');
  const T = BK.tracks('flood', 'z5', 'L', 25)[0], z = t => T.find(q => q.t === t).v; ok(z(174) > z(72), 'Juli 2021 füllt sich'); { const q = BK.city('Cologne'), a = BK.at('fog', 264, q.x, q.y); ok(a.w === 'st', 'Köln an Weihnachten 2016: Stratus, ist ' + a.w); }
  { const q = BK.city('London'), a = BK.at('dipole', 156, q.x, q.y); ok(a.dd > 40 && a.dd < 130 && a.T < 0, 'London 2018 Ostwind und Frost'); }
  { const F = BK.flight('cut', 'lis-rom', 84, 300).P; ok(F[8].xw > 15 && F[56].xw < -10, 'Querwind wechselt die Seite'); const w = BK.week('west', 'snn-gan', 300), e = BK.week('west', 'gan-snn', 300); ok(Math.min(...w.map(a => a.min)) > Math.max(...e.map(a => a.min)) + 20, 'Westflug länger als Ostflug'); } }
// Datum: bekannte Ereignisse liegen am richtigen Tag, und jedes Datum in Lektionen und Zeichnungen passt zur Stunde
{ const deep = (c, t, lo, la) => { const p = BK.proj(lo, la); return Math.min(...BK.centres(c, 'pm', t, 'L', 8).filter(q => Math.hypot(q.x - p[0], q.n - p[1]) < 900).map(q => q.v)); }, at = (c, iso) => (Date.parse(iso) - Date.parse(BK.WX[c].d0 + 'T00:00Z')) / 36e5;
  ok(deep('west', at('west', '2020-02-10T00:00Z'), 5, 64) < 950, 'Ciara am 10. Februar 2020 vor Norwegen'); ok(deep('west', at('west', '2020-02-16T12:00Z'), -19, 62) < 945, 'Dennis am 16. Februar 2020 bei Island');
  { const q = BK.city('Cologne'), a = BK.at('flood', at('flood', '2021-07-14T12:00Z'), q.x, q.y); ok(a.w === 'hr', 'Köln am 14. Juli 2021: starker Regen, ist ' + a.w); }
  const day = (c, t, d, m, w) => { const q = BK.date(c, t); ok(q.getUTCDate() === +d && q.toLocaleString('en', { month: 'short', timeZone: 'UTC' }) === m.slice(0, 3), `${w}: ${d} ${m}, Daten vom ${BK.dateS(c, t)}`); };
  for (const l of LESSONS) if (!l.g) { const c = l.set.cas, txt = l.b.replace(/aria-label="[^"]*"/g, ''), m = txt.match(/(\d{1,2}) (August|February|September|December) 20\d\d/) || txt.match(/(\d{1,2}) (August|February|September|December), noon/); if (m && c && l.set.t !== undefined) day(c, l.set.t, m[1], m[2], l.t);
    for (const [a, s] of l.acts || []) { const h = a.match(/(?:^|\|)h:(\d+)/), k = a.match(/cas:(\w+)/), d = s.match(/^(\d{1,2}) ([A-Z][a-z]+)/); if (h && d) day(k ? k[1] : c, +h[1], d[1], d[2], l.t + ' / ' + s); } }
  for (const m of rd('50-tafeln.js').matchAll(/\[(\d+), '(\d{1,2}) (Sep): /g)) day('cut', +m[1], m[2], m[3], 'Zeichnung'); }
// Lektionen: Aufbau, Knöpfe, Orte, Zeiten
const V = { wx: ['chart', 'relief', 'sky', 'trop', 'cut'], wave: ['tilt', 'pole'], fly: ['air', 'route', 'map'] }, L = LESSONS.filter(l => !l.g), N = M.lesNums(), FIGS = [...rd('50-tafeln.js').matchAll(/^ {2}(\w+): c =>/gm)].map(a => a[1]).concat('dia');
for (const l of L) {
  ok(l.t && l.s && l.b && l.x && l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.why, 'unvollständig: ' + l.t); ok(new Set(l.q.a).size === 4, 'doppelte Antwort: ' + l.t); ok(!/—/.test(l.b + l.x), 'Gedankenstrich: ' + l.t); ok((l.b.match(/<(p|ul|li|b)>/g) || []).length === (l.b.match(/<\/(p|ul|li|b)>/g) || []).length, 'Tags offen: ' + l.t);
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(N[m[1]] !== undefined && !/NaN|undefined/.test(N[m[1]]), `Zahl ${m[1]} fehlt: ${l.t}`); for (const m of l.b.matchAll(/data-f="(\w+)"/g)) ok(FIGS.includes(m[1]), 'Zeichnung fehlt: ' + m[1]);
  let c = l.set.cas || 'omega'; const mode = l.set.mode || 'wx'; const st = s => { ok(!s.cas || BK.CASES[s.cas], 'Lage ' + s.cas); ok(!s.at || BK.city(s.at), 'Ort ' + s.at); ok(!s.view || V[mode].includes(s.view), `Ansicht ${s.view} in ${l.t}`); ok(s.t === undefined || s.t <= BK.WX[c].end, 'Zeit ' + l.t); ok(!s.route || BK.ROUTES[s.route], 'Strecke ' + s.route); }; st(l.set);
  for (const [code] of l.acts) { const o = {}; for (const p of code.split('|')) { const i = p.indexOf(':'); ok(i > 0, 'Knopf ' + code); o[p.slice(0, i)] = p.slice(i + 1); } if (o.cas) c = o.cas; if (o.h !== undefined) o.t = +o.h; if (o.tab) { ok(page.includes(`data-tab="${o.tab}"`), 'Reiter ' + o.tab); continue; } st(o); }
}
// Quiz
for (const k of FRAGEN.KNOW) ok(k[3].length === 3 && !k[3].includes(k[2]) && FRAGEN.TYPES.includes(k[0]), 'Frage ' + k[1]);
const r = BK.rng(3); for (let i = 0; i < 6000; i++) { const q = FRAGEN.makeQ(r); ok(q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.why && !/NaN|undefined/.test(q.q + q.a.join() + q.why), 'Quiz: ' + q.q); const s = q.show; ok(V[s.mode || 'wx'].includes(s.view || V[s.mode || 'wx'][0]) && (!s.at || BK.city(s.at)), 'Bild: ' + q.q); if (q.after && q.after.view) ok(V[s.mode || 'wx'].includes(q.after.view), 'Bild danach'); }
for (const m of new Set([...rd('70-start.js').matchAll(/\$\('#(\w+)'\)/g)].map(a => a[1]))) ok(page.includes(`id="${m}"`), 'Element fehlt: ' + m);
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
