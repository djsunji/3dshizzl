// Prüft Rechnung, Lektionen, Aufgaben und Quiz ohne Browser: node bodenkarte/src/pruefen.js
const fs = require('fs'), path = require('path'), rd = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const box = `const localStorage = { getItem: () => null, setItem() {} }, d3 = v => String(Math.round(v)).padStart(3, '0'), mi = v => (v < 0 ? '−' : '') + Math.abs(v);\n`;
const M = new Function('module', 'require', box + ['05-rechnen.js', '06-fragen.js', '58-orte.js', '55-aufgaben.js', '60-lektionen.js'].map(rd).join('\n') + '\nreturn { SY, FRAGEN, PLACES, EX, exObs, TASKS, LESSONS, lesNums };')(undefined, require);
const { SY, FRAGEN, PLACES, EX, exObs, TASKS, LESSONS } = M, page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m); } }, near = (a, b, e, m) => ok(Math.abs(a - b) <= e, `${m}: ${a} statt ${b}`), dA = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// Karte: hin und zurück, Entfernungen
for (let lon = -30; lon <= 30; lon += 5) for (let lat = 35; lat <= 65; lat += 5) { const p = SY.proj(lon, lat), q = SY.unproj(...p); near(q[0], lon, 0.01, 'Länge'); near(q[1], lat, 0.01, 'Breite'); }
near(SY.kmTrue(SY.proj(0, 51.5), SY.proj(2.35, 48.86)), 336, 12, 'London (0°) bis Paris in km');
// Wind: Formel gegen Handrechnung, Lage zum Tief, Reibung
{ const f = 2 * 7.292e-5 * Math.sin(50 * Math.PI / 180), v = 400 / (190e3 * f * 1.25) / 0.514444; near(SY.geoKt(4 / 190, 50), v, 1.5, 'Geostrophischer Wind bei 190 km'); near(SY.spacing(30, 50), 189, 5, 'Abstand für 30 kt'); near(SY.geoKt(4 / 100, 50) / SY.geoKt(4 / 200, 50), 2, 0.001, 'halber Abstand, doppelter Wind'); ok(SY.geoKt(4 / 200, 30) > SY.geoKt(4 / 200, 60), 'weniger Breite, mehr Wind'); }
for (const s in SY.SCN) for (let t = 0; t <= 24; t += 6) for (let x = -2000; x <= 2000; x += 500) for (let y = -1500; y <= 1500; y += 500) {
  const w = SY.wind(s, t, x, y, false), P = (a, b) => SY.pres(s, t, a, b); ok(isFinite(w.kt) && w.kt >= 0 && w.kt < 130, `Wind ${s} ${t} ${x} ${y}: ${w.kt}`); if (w.kt < 5) continue;
  const v = SY.vec(1, w.to), L = [-v[1], v[0]], d = 40; ok(P(x + L[0] * d, y + L[1] * d) < P(x - L[0] * d, y - L[1] * d), `Tief nicht links vom Wind: ${s} ${t} ${x} ${y}`); ok(w.sfc < w.kt + 0.01, 'Bodenwind schwächer'); near(dA(w.sto, w.to), 30, 0.5, 'Bodenwind über Land 30° gedreht'); const u = SY.vec(1, w.sto); ok(P(x + u[0] * d, y + u[1] * d) < P(x - u[0] * d, y - u[1] * d) + 0.02, 'Bodenwind weht zum tiefen Druck');
}
// Zentren, Isobaren
for (const s in SY.SCN) for (const c of SY.SCN[s].C) if (Math.abs(c.d[0]) >= 6) for (let t = 0; t <= 24; t += 6) { const q = SY.centre(s, c, t); if (Math.abs(q.p[0]) > 2300 || Math.abs(q.p[1]) > 1800) continue; for (let a = 0; a < 8; a++) { const x = q.p[0] + 170 * Math.cos(a * 0.785), y = q.p[1] + 170 * Math.sin(a * 0.785), v = SY.pres(s, t, x, y); ok(c.k === 'L' ? v > q.hpa - 0.6 : v < q.hpa + 0.6, `Zentrum ${s} ${c.id} ${t}: ${v} gegen ${q.hpa}`); } }
// Fronten: Tempo wie auf der Karte gelehrt, Wind dreht rechts, Kaltfront holt auf
{ const N = M.lesNums(); near(N.cs / N.cg, 1, 0.15, 'Kaltfront mit vollem geostrophischem Wind'); near(N.ws / N.wg, 0.667, 0.1, 'Warmfront mit zwei Dritteln'); ok(N.l24 < N.l0, 'Tief vertieft sich'); near(N.lv, 22, 2, 'Tempo des Tiefs'); near(N.sq, 30, 6, 'Böenlinie');
  for (const k in N) ok(!/NaN|undefined/.test(String(N[k])), 'Zahl ' + k); const used = new Set([...rd('60-lektionen.js').matchAll(/data-v="(\w+)"/g)].map(m => m[1])); used.forEach(k => ok(k in N, 'data-v ohne Wert: ' + k));
  const T = SY.track('west', 'L'), a = T[0].p, b = T[4].p, dir = (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 360) % 360, q = SY.STN.find(z => z.n === 'Brest'); near(dA(dir, SY.wind('west', 12, q.x, q.y, false).to), 0, 15, 'Tief zieht parallel zum Warmsektor');
  const st = (k, t) => { const z = SY.STN.find(v => v.n === k); return SY.obs('west', t, z.x, z.y, z.sea); }, B = st('Brest', 12), C = st('Ship B', 12); ok(((C.dd - B.dd + 360) % 360) < 90 && C.dd !== B.dd, 'Wind dreht an der Kaltfront nach rechts'); ok(B.T - C.T > 6 && B.Td - C.Td > 6, 'Temperatursprung an der Kaltfront');
  // Ein Tag in London
  const L = [0, 3, 6, 9, 12, 15, 18, 21, 24].map(t => st('London', t)); ok(L[0].p > L[4].p && L[4].p > L[6].p, 'London: Druck fällt'); ok(L[8].p > L[7].p, 'London: Druck steigt am Schluss'); near(L[2].dd, 170, 15, 'London am Morgen'); near(L[4].dd, 220, 15, 'London am Mittag'); ok(L[3].ww >= 60 && L[3].ww < 70, 'London 09: Regen'); ok(L[5].T - L[1].T > 6, 'London: mild im Warmsektor'); ok(L[7].T < L[6].T || L[8].T < L[6].T, 'London: kälter nach der Kaltfront'); }
// Meldungen: in sich stimmig
for (const s in SY.SCN) for (let t = 0; t <= 24; t++) for (const z of SY.STN) { const o = SY.obs(s, t, z.x, z.y, z.sea), id = `${s} ${t} ${z.n}`; ok(o.Td <= o.T, 'Taupunkt über Temperatur ' + id); ok(SY.WW[o.ww] !== undefined, 'Wetter ' + id); ok(o.N >= 0 && o.N <= 9, 'Bedeckung ' + id); ok(!(o.ww >= 60 && o.ww < 80) || o.CL === 7 || o.CM === 2, 'Dauerregen ohne Nimbostratus ' + id); ok(o.ww < 95 || o.CL === 9 || o.CL === 3, 'Gewitter ohne Cumulonimbus ' + id); ok(o.ww !== 45 || o.N === 9 && o.Td === o.T, 'Nebel ' + id); ok(!(o.ww >= 70 && o.ww < 80) || o.T <= 3, 'Schnee zu warm ' + id); ok(o.p > 940 && o.p < 1060, 'Druck ' + id); }
// Druckziffern und Windfahnen
near(SY.fromPpp('987'), 998.7, 0.01, '987'); near(SY.fromPpp('105'), 1010.5, 0.01, '105'); for (let p = 955; p < 1049; p += 0.7) near(SY.fromPpp(SY.ppp(p)), p, 0.051, 'Druckziffern'); for (let k = 0; k <= 100; k += 5) { const b = SY.barb(k); near(b.f * 50 + b.l * 10 + b.h * 5, k, 0.01, 'Windfahne'); }

// Lektionen
const LS = LESSONS.filter(l => !l.g), VIEW = { chart: ['chart', 'sky', 'relief', 'cut', 'spot'], plot: ['scene', 'top', 'near'] }, HC = [...rd('50-tafeln.js').matchAll(/\b(scale|barbs|okta|ppp|tend|wws|fronts|met)\b/g)].map(m => m[1]), PT = ['N', 'wind', 'T', 'Td', 'p', 'a', 'ww', 'W1', 'CL', 'h', 'CM', 'CH', 'vis'], stn = SY.STN.map(z => z.n);
ok(LS.length === 28, 'Zahl der Lektionen');
const chk = (k, v, mode, w) => { if (k === 'view') ok(VIEW[mode].includes(v), `${w}: Ansicht ${v}`); else if (k === 'at') ok(stn.includes(v), `${w}: Station ${v}`); else if (k === 'pt') ok(v in PLACES, `${w}: Ort ${v}`); else if (k === 'ex') ok(v in EX, `${w}: Beispiel ${v}`); else if (k === 'scn') ok(v in SY.SCN, `${w}: Lage ${v}`); else if (k === 'part') ok(PT.includes(v), `${w}: Teil ${v}`); else if (k === 'hc') ok(HC.includes(v), `${w}: Zeichnung ${v}`); else if (k === 'tab') ok(page.includes(`data-panel="${v}"`), `${w}: Tab ${v}`); else if (k === 'hour' || k === 't') ok(+v >= 0 && +v <= 24, `${w}: Zeit ${v}`); };
for (const l of LS) {
  const mode = l.set.mode || 'chart'; for (const k in l.set) chk(k, l.set[k], mode, l.t); ok(l.acts.length > 0, l.t + ': keine Knöpfe'); for (const [c, tx] of l.acts) { ok(tx.length > 1 && tx.length < 24, `${l.t}: ${tx}`); c.split('|').forEach(p => chk(p.slice(0, p.indexOf(':')), p.slice(p.indexOf(':') + 1), mode, l.t)); }
  ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, l.t + ': Frage'); ok(l.x && l.b.includes('<ul>'), l.t + ': Text'); ok(!!l.set.hc === l.b.includes('id="lesCv"'), l.t + ': Zeichnung'); ok(!/[ß]|undefined|NaN/.test(JSON.stringify(l)), l.t + ': Zeichen');
}
for (const k in EX) { const o = exObs(k); ok(o && isFinite(o.p), 'Beispiel ' + k); } ok(exObs('storm').ww >= 95 && exObs('fog').ww === 45 && exObs('snow').ww >= 70 && exObs('snow').ww < 80 && exObs('front').ww >= 60 && exObs('sector').CL === 6 && exObs('shower').CL === 2 && exObs('halo').CH === 7, 'Beispiele zeigen das genannte Wetter');
// Aufgaben: die Lösung zählt als richtig, ein Ort weit weg nicht, und sie liegt auf der Karte
for (const q of TASKS) { const p = q.f(200, 0).p, r = q.f(p[0], p[1]), far = q.f(2300, -1900); ok(q.sc(r.d, r) === 2, 'Aufgabe ' + q.id + ': Lösung zählt nicht'); ok(q.sc(far.d, far) === 0, 'Aufgabe ' + q.id + ': weit weg zählt'); ok(Math.abs(p[0]) < 2500 && Math.abs(p[1]) < 2000, 'Aufgabe ' + q.id + ': Lösung neben der Karte'); }
// Quiz
{ let z = 7; const r = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; }; for (const t of [null, 'iso', 'wind', 'plot', 'front', 'fc']) for (let i = 0; i < 400; i++) { const q = FRAGEN.makeQ(r, t); ok(q.a.length === 4 && new Set(q.a).size === 4, 'Quiz, gleiche Antworten: ' + q.q + ' ' + q.a.join(' / ')); ok(q.c >= 0 && q.c < 4 && q.why && !/NaN|undefined/.test(JSON.stringify([q.q, q.a, q.why])), 'Quiz: ' + q.q); const s = q.show || {}; for (const k in s) chk(k, s[k], s.mode || 'chart', 'Quiz ' + q.q); } }
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
