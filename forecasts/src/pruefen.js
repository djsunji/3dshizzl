// Prüft Rechnung, Läufe, Lektionen und Quiz ohne Browser: node forecasts/src/pruefen.js
const fs = require('fs'), path = require('path'), rd = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const M = new Function('module', 'require', `const fmt = v => Math.round(v).toLocaleString('en-US');\n` + ['05-rechnen.js', '06-fragen.js', '60-lektionen.js'].map(rd).join('\n') + '\nreturn { FC, FRAGEN, LESSONS, lesNums };')(undefined, require);
const { FC, FRAGEN, LESSONS } = M, page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'); require('./laden.js')(FC);
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m); } }, near = (a, b, e, m) => ok(Math.abs(a - b) <= e, `${m}: ${a} statt ${b}`);

// Karte
for (let lon = -40; lon <= 40; lon += 5) for (let lat = 35; lat <= 65; lat += 5) { const p = FC.proj(lon, lat), q = FC.unproj(...p); near(q[0], lon, 0.01, 'Länge'); near(q[1], lat, 0.01, 'Breite'); }
near(FC.dist([-0.5, 51.5], [8.5, 47.4]), 791, 15, 'London bis Zürich in km');
// Läufe: Umfang, Bereiche, Start fast gleich, Streuung wächst
const RG = { pm: [925, 1078], z5: [4600, 6130], rl: [-0.01, 1.3], rm: [-0.01, 1.3], ra: [0, 8], cp: [925, 1052], cw: [0, 80], ct: [-30, 60], cr: [0, 10], lp: [925, 1078], pw: [0, 1.1], pr: [0, 1.1], ph: [0, 1.1] };
for (const k in FC.CASES) {
  const R = FC.RUN[k]; ok(!!R && R.F.pm.length === 51 * 21 && R.F.lp.length === 400 && R.tr[0].length === 51, 'Umfang ' + k); for (const f in RG) for (const A of R.F[f]) { let a = 1e9, b = -1e9; for (const v of A) { a = Math.min(a, v); b = Math.max(b, v); } ok(a >= RG[f][0] && b <= RG[f][1], `${k} ${f}: ${a} bis ${b}`); }
  const s = [24, 72, 144, 240].map(t => FC.spread(R, 'z5', t)); ok(s[0] < 8 && s.every((v, i) => !i || v > s[i - 1]), `${k}: Streuung wächst ${s}`); const l = R.leads.map(d => FC.spreadLead(R, d)); ok(l[0] > 3 * l[7], `${k}: jüngere Vorhersagen streuen weniger`);
  for (const b of R.bal) ok(FC.fan(R, b, 144).far > 3 * FC.fan(R, b, 24).far, `${k}: Ballone aus ${b} laufen auseinander`);
  // Mittel besser als der mittlere Lauf
  for (const t of [72, 144, 240]) { const T = FC.member(R, 'z5', 50, t), A = FC.runsAt(R, 'z5', t), e = A.map(a => FC.err(a, T)).sort((a, b) => a - b); ok(FC.err(FC.stats(A).m, T) < e[25], `${k} ${t} h: Mittel besser als der mittlere Lauf`); }
  for (const q of ['w', 'r', 'h']) for (const L of R.pc[q]) ok(L.length === R.city.length && L.every(v => v >= 0 && v <= 100 && v % 2 === 0), `${k}: Prozent ${q}`);
  // Beobachtungen: jedes Netz verkleinert den Fehler, alle zusammen auf unter 42 %
  FC.network((x, y) => Math.sin(x / 700) + Math.cos(y / 500) > 0); const tr = FC.member(R, 'z5', 50, 120), fg = FC.member(R, 'z5', 7, 120), O = q => FC.analyse(fg, tr, q.split('')); let e = O('').e1; for (const q of ['b', 'ba', 'bag', 'bags']) { const a = O(q).e1; ok(a < e, `${k}: Netz ${q} ${a} < ${e}`); e = a; } ok(e < 0.42 * O('').e0, `${k}: Analyse ${e} von ${O('').e0}`);
}
// Aussagen der Lektionen gegen die Daten
{ const C = FC.RUN.ciaran, D = FC.RUN.darragh, H = FC.RUN.heat, L6 = FC.lows(C, 6).L.map(l => l.p), at = (R, c, v) => FC.plumes(R, c, v).map(l => l[24]), pc = (R, q, d, c) => R.pc[q][FC.lead(R, d)][R.city.find(a => a.n === c).i];
  ok(Math.max(...L6) < 975, 'Ciarán: alle Läufe haben sechs Tage vorher ein tiefes Tief'); ok(at(C, 'Brest', 'p').every(p => p > FC.plume(C, 'Brest', 'p', 50)[24]), 'Brest: Druck tiefer als in allen Läufen');
  ok(FC.fan(C, 'Shannon', 48).far < 600 && FC.fan(C, 'Shannon', 144).far > 5000, 'Shannon: zwei Tage zusammen, dann auseinander'); { const g = FC.fan(C, 'Shannon', 144).P.slice(0, 50).map(p => FC.unproj(...p)); ok(g.some(q => q[0] < -20 && q[1] > 60) && g.some(q => q[0] > 30), 'Shannon: Grönland und Russland'); }
  ok(FC.stats(FC.runsAt(C, 'pm', 144)).m.reduce((a, b) => Math.min(a, b)) > FC.pct(L6, 0.5) + 5, 'Mittel flacher als die Läufe'); ok(pc(C, 'w', 6, 'Brest') < pc(C, 'w', 3, 'Brest') && pc(C, 'w', 3, 'Brest') < pc(C, 'w', 1, 'Brest'), 'Brest: Wahrscheinlichkeit steigt'); ok(FC.plume(C, 'Brest', 'w', 50)[24] >= 30, 'Brest: Wind ab 30 kt');
  const w = d => FC.lows(D, d).near; ok(w(6) < 20 && w(3) < 25 && w(2) > 40, 'Darragh: erst zwei Tage vorher klar'); ok(FC.lows(C, 3).near > 30, 'Ciarán: drei Tage vorher einig');
  ok(pc(H, 'h', 6, 'Paris') > 90 && FC.plume(H, 'Paris', 't', 50)[24] >= 32 && pc(H, 'h', 6, 'Berlin') > 80 && pc(H, 'h', 3, 'Berlin') < 10 && FC.plume(H, 'Berlin', 't', 50)[24] < 32, 'Hitze: Paris ja, Berlin nein'); }
// Güte: Kurven
{ const K = FC.SKILL, x = A => A.findIndex((v, i) => v > K.clim[i]) / 2; ok(x(K.pers) >= 2 && x(K.pers) <= 3, 'Beharrung nach ' + x(K.pers)); ok(Math.abs(x(K.one) - 10) <= 1, 'ein Lauf nach ' + x(K.one)); ok(x(K.mean) < 0, 'Mittel bleibt besser'); }
// Lorenz: Vorgaben und Horizont
{ const sp = (k, t) => { const P = FC.cloud(FC.attractor()[k], 0.6, 80, 4).map(p => FC.lzPath(p, Math.round(t * 100)).pop()); return FC.lzSpread(P); }; ok(sp(25, 3) < 3, 'ruhiger Start bleibt zusammen'); ok(sp(3075, 3) > 8, 'früher Zerfall'); ok(sp(3500, 1) < 3 && sp(3500, 4) > 8, 'später Zerfall'); const h = [1, 0.1, 0.01, 0.001, 0.0001].map(FC.horizon); for (let i = 1; i < 5; i++) near(h[i] - h[i - 1], 2.55, 0.35, 'Zuwachs je Faktor 10'); }
near(FC.cost(4.5, 9), 8, 1e-9, 'halbe Kantenlänge');
// Lektionen: Aufbau, Knöpfe, Orte, Zeiten
const V = { obs: ['err', 'chart'], grid: ['tilt', 'side', 'top'], ens: ['lines', 'tree', 'maps', 'prob', 'sky'], chaos: ['tilt', 'front'] }, L = LESSONS.filter(l => !l.g), N = M.lesNums(), FIGS = [...rd('50-tafeln.js').matchAll(/^ {2}(\w+): c =>/gm)].map(a => a[1]).concat('days', 'chaos'); ok(L.length >= 22, 'Zahl der Lektionen');
const TAGS = ['p', 'ul', 'ol', 'li', 'b', 'span', 'code'];
for (const l of L) {
  ok(l.t && l.s && l.b && l.x && l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.why, 'unvollständig: ' + l.t); ok(new Set(l.q.a).size === 4, 'doppelte Antwort: ' + l.t); ok(!/—|–/.test(JSON.stringify(l)), 'Gedankenstrich: ' + l.t); for (const t of TAGS) ok((l.b.match(new RegExp(`<${t}[ >]`, 'g')) || []).length === (l.b.match(new RegExp(`</${t}>`, 'g')) || []).length, `Tag ${t} offen: ${l.t}`);
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(/Sion$/.test(m[1]) || N[m[1]] !== undefined && !/NaN|undefined/.test(N[m[1]]), `Zahl ${m[1]} fehlt: ${l.t}`); for (const m of l.b.matchAll(/data-f="(\w+)"/g)) ok(FIGS.includes(m[1]), 'Zeichnung fehlt: ' + m[1]);
  let mode = l.set.mode || 'ens'; const st = s => { const R = FC.RUN[s.cas || l.set.cas || 'ciaran']; ok(!!R, 'Lage ' + s.cas); ok(!s.at || R.city.some(c => c.n === s.at), 'Ort ' + s.at); ok(!s.bal || R.bal.includes(s.bal), 'Ballon ' + s.bal); ok(!s.view || V[mode].includes(s.view), `Ansicht ${s.view} in ${l.t}`); ok(s.t === undefined || s.t >= 0 && s.t <= 240, 'Zeit ' + l.t); ok(s.ld === undefined || R.leads.includes(+s.ld), 'Vorlauf ' + l.t); ok(s.cell === undefined || +s.cell === 0 || FC.CELLS.some(c => c[0] === +s.cell), 'Zelle ' + s.cell); ok(!s.pl || FC.PLACES.some(p => p.n === s.pl), 'Ort ' + s.pl); ok(s.net === undefined || /^b?a?g?s?$/.test(s.net), 'Netz ' + s.net); ok(s.q !== 's' || !!R.lows, 'Tief ' + l.t); }; st(l.set);
  for (const [code] of l.acts) { const o = {}; for (const p of code.split('|')) { const i = p.indexOf(':'); ok(i > 0, 'Knopf ' + code); o[p.slice(0, i)] = p.slice(i + 1); } if (o.h !== undefined) o.t = +o.h; if (o.tab) { ok(page.includes(`data-tab="${o.tab}"`), 'Reiter ' + o.tab); continue; } const m0 = mode; if (o.mode) mode = o.mode; st(o); mode = m0; }
}
// Quiz
for (const k of FRAGEN.KNOW) ok(k[3].length === 3 && !k[3].includes(k[2]) && FRAGEN.TYPES.includes(k[0]), 'Frage ' + k[1]);
const r = FC.rng(3); for (let i = 0; i < 6000; i++) { const q = FRAGEN.makeQ(r); ok(q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.why && !/NaN|undefined|—|–/.test(q.q + q.a.join() + q.why), 'Quiz: ' + q.q); const s = q.show; ok(!s.view || V[s.mode].includes(s.view), 'Bild: ' + q.q); }
for (const m of new Set([...rd('70-start.js').matchAll(/\$\('#(\w+)'\)/g)].map(a => a[1]))) ok(page.includes(`id="${m}"`), 'Element fehlt: ' + m);
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
