// Prüft Rechenkern und Lektionen: node waterspouts/src/pruefen.js
const fs = require('fs'), path = require('path'), W = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b}`);

// Wirbel: Wind und Druck
for (const k in W.KIND) {
  const q = W.KIND[k]; near(W.rankine(q.rc, q.rc, q.v), q.v, 1e-9, k + ' stärkster Wind am Rand des Kerns'); near(W.rankine(2 * q.rc, q.rc, q.v), q.v / 2, 1e-9, k + ' doppelt so weit, halber Wind'); eq(W.rankine(0, q.rc, q.v), 0, k + ' Mitte windstill');
  let p = -1e9; for (let i = 0; i <= 400; i++) { const r = i / 40 * q.rc, d = W.drop(r, q.rc, q.v, q.rho); ok(d >= p && d < 0, k + ' Druck steigt nach aussen ' + r); p = d; }
  near(W.drop(q.rc - 1e-6, q.rc, q.v), W.drop(q.rc + 1e-6, q.rc, q.v), 1e-3, k + ' Druck am Kernrand stetig');
  // Gleichgewicht: Druckgefälle = Dichte mal v² / r
  for (const f of [0.5, 2, 4]) { const r = f * q.rc, e = r * 1e-4, g = (W.drop(r + e, q.rc, q.v, q.rho) - W.drop(r - e, q.rc, q.v, q.rho)) * 100 / (2 * e), v = W.rankine(r, q.rc, q.v) / W.KT; near(g / (q.rho * v * v / r), 1, 1e-3, k + ' zyklostrophisch ' + f); }
}
eq(Math.round(-W.drop(0, 5, 30, 1.1)), 3, 'Lektion: Staubteufel 3 hPa'); eq(Math.round(-W.drop(0, 20, 60, 1.15)), 11, 'Lektion: Wasserhose 11 hPa'); eq(Math.round(-W.drop(0, 130, 140, 1.1)), 57, 'Lektion: Tornado 57 hPa');

// Luftsäule: Volumen und Drehimpuls bleiben
for (let s = 1; s <= 16; s += 0.5) { const q = W.column(s); near(q.r * q.r * q.h, 6000, 1e-6, 'Volumen ' + s); near(q.r * q.v, 100, 1e-9, 'Radius mal Wind ' + s); }
eq(W.column(4).r, 10, 'viermal gestreckt: halber Radius'); eq(W.column(4).v, 10, 'viermal gestreckt: doppelter Wind'); eq(Math.round(W.column(1).turn), 49, 'Lektion: 49 s je Umdrehung'); eq(Math.round(W.column(16).turn), 3, 'Lektion: 3 s je Umdrehung');

// Leben und Tagesgang
for (let t = 0; t <= W.DDT; t++) { const d = W.devil(t); ok(d.k >= 0 && d.k <= 1 && d.h >= 0 && d.h <= 1, 'Staubteufel ' + t); } ok(W.devil(100).k > 0.99 && W.devil(W.DDT).k < 0.01, 'Staubteufel wächst und verschwindet');
{ let b = 0, m = -1; for (let h = 6; h <= 21; h += 0.25) { const a = W.day(h, 5, 'sand', 0).act; if (a > m) { m = a; b = h; } } ok(b >= 13 && b <= 14, 'Höchststand zwischen 1300 und 1400: ' + b); }
eq(W.day(13.5, 5, 'sand', 0).n, 3, 'bester Fall'); for (const [h, w, s, c, t] of [[9, 5, 'sand', 0, 'Morgen'], [18.5, 5, 'sand', 0, 'Abend'], [13.5, 20, 'sand', 0, 'starker Wind'], [13.5, 5, 'sand', 6, 'bewölkt'], [13.5, 5, 'wet', 0, 'nass']]) eq(W.day(h, w, s, c).n, 0, 'keine: ' + t);
{ const d = W.day(13.5, 5, 'sand', 0); let p = 1e9; for (let z = 0.01; z < 300; z *= 1.2) { const T = W.prof(z, d); ok(T < p, 'Temperatur fällt mit der Höhe ' + z); p = T; } ok((W.prof(0.1, d) - W.prof(2, d)) / 1.9 > 0.0098 * 20, 'überadiabatisch am Boden'); }

// Wasserhose
let vm = 0; for (let t = 0; t <= W.WSE; t += 5) { const s = W.spout(t); vm = Math.max(vm, s.v); ok(s.len >= 0 && s.len <= 1.03 && s.v >= 0, 'Wasserhose ' + t); if (s.ring > 0.25) ok(s.v > 40, 'Gischtring erst über 40 kt ' + t); }
near(vm, 65, 0.5, 'stärkster Wind'); [[60, 0], [270, 1], [430, 2], [640, 3], [850, 4]].forEach(([t, i]) => eq(W.spout(t).i, i, 'Knopf Stadium ' + (i + 1))); ok(W.spout(60).len === 0 && W.spout(60).spot > 0.9, 'dunkler Fleck ohne Schlauch'); ok(W.spout(640).len > 0.99, 'reif: Schlauch bis zum Wasser');
eq(W.lake(20, 2, 10, true).k, 2, 'Lektion: kalt über warm'); eq(W.lake(20, 12, 10, true).k, 0, 'warme Höhenluft'); eq(W.lake(20, 2, 10, false).k, 0, 'kein Zusammenströmen'); eq(W.lake(20, 2, 45, true).k, 0, '45 kt in der Höhe');
for (let a = -5; a <= 20; a++) for (const w of [0, 20, 39, 40, 60]) { const q = W.lake(20, a, w, true); ok(isFinite(q.depth) && q.why, 'Lage ' + a + ' ' + w); if (w >= 40) eq(q.k, 0, 'ab 40 kt keine ' + a); }

// Landung
for (const m in W.MEET) for (const s in W.SIZE) for (const d of [null, 5, 14, 25]) {
  const f = W.flight(m, s, d === null ? null : { t: d, k: 'ga' }), id = [m, s, d].join(' '); ok(f.P.length > 100 && f.P.every(p => isFinite(p.x + p.y + p.z + p.roll + p.ias) && p.y >= 0), id + ' Zahlen'); eq(f.hit, '', id + ' keine Berührung');
  if (d === null) ok(f.landed, id + ' landet'); else { ok(f.last.y > 100, id + ' steigt weg'); if (m !== 'none' && d < W.tEnc(W.MEET[m].x) - 9) ok(!f.met, id + ' weicht aus'); ok(f.last.z > 20 || m === 'none', id + ' nach Süden, auf die Luvseite'); }
}
ok(W.flight('none', 'typ', null).bankM < 0.5, 'ohne Staubteufel Flügel waagrecht'); near(W.flight('flare', 'big', null).bankM, 30, 4, 'Lektion: rund 30° Querlage'); ok(W.flight('flare', 'small', null).bankM < W.flight('flare', 'typ', null).bankM, 'klein stört weniger'); ok(W.flight('final', 'typ', null).P.some(p => p.d < 6 && p.y > 24 && p.y < 38), 'Lektion: kurzer Endanflug auf rund 100 ft');
ok(Math.abs(W.parked(40, false).yaw) > 50, 'nicht angebunden: gedreht'); eq(W.parked(40, true).yaw, 0, 'angebunden: bleibt stehen');

// Meldungen
for (const k in W.REP) { const r = W.REP[k]; ok(/^(METAR|SPECI) [HL]XXX \d{6}Z (VRB|\d{3})\d\dKT 9999 (PO|FC|\+FC|VCPO)( (FEW|SCT|BKN)\d{3}(TCU|CB)?)+ \d\d\/\d\d Q\d{4}$/.test(r.txt), 'Aufbau: ' + r.txt); r.p.forEach(p => ok(r.txt.includes(p[0]), k + ' erklärt ' + p[0])); if (r.txt.startsWith('METAR')) ok(/[0-5]0Z/.test(r.txt), 'METAR zur festen Zeit ' + r.txt); }

// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')().filter(l => l.t), lbl = fs.readFileSync(path.join(__dirname, 'js/70-start.js'), 'utf8');
eq(L.length, 20, 'Zahl der Lektionen');
L.forEach((l, i) => { const id = 'Lektion ' + (i + 1); ok(l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, id + ' Frage'); eq(new Set(l.q.a).size, 4, id + ' Antworten verschieden'); ok(l.x && l.b && l.s && l.set && l.acts.length && l.labels, id + ' vollständig');
  for (const [a, t] of l.acts) ok(t && /^(view|t|tab|size|dust|rot|h|wind|surf|cloud|str|conv|ta|tw|w8|meet|fsz|dec|tie):/.test(a), id + ' Knopf ' + a); for (const s of l.labels) ok(lbl.includes(`'${s}'`), id + ' Beschriftung ' + s); });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
