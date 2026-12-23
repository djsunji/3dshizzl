// Prüft den Rechenkern (js/05-rechnen.js): Masse nach ICAO Anhang 14 Band II, Hindernisflächen, Flüge über den Flächen, HAPI, Leuchtfeuer, Lampenabstände.
// Aufruf: node heliport/src/pruefen.js
const R = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 40) console.log('FEHLER', t); } }, eq = (a, b, t, e = 1e-6) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
/* Masse */
for (const k in R.HELI) for (const site of ['field', 'deck']) for (const cls of [1, 2]) {
  const h = R.HELI[k], d = R.dims(k, { site, cls }), t = `${k} ${site} ${cls}`;
  eq(d.fato, 1.5 * h.D, t + ' FATO'); eq(d.sa, Math.max(3, h.D / 4), t + ' Sicherheitsfläche'); eq(d.tlof, (site === 'deck' ? 1 : 0.83) * h.D, t + ' TLOF'); eq(d.circle, h.D / 2, t + ' Kreis');
  eq(d.stand, 1.2 * h.D, t + ' Standplatz'); eq(d.air, 2 * h.RD, t + ' Luftrollweg'); eq(d.ground, 1.5 * h.RD, t + ' Bodenrollweg'); ok(d.len >= 1.5 * h.D, t + ' Länge'); ok(d.lang === (cls === 1 && site === 'field'), t + ' Klasse 1'); ok(h.D > h.RD, t + ' D > RD'); ok(d.tlof / 2 < d.hw, t + ' TLOF innen'); ok(d.circle + 1 < d.tlof, t + ' Kreis innen');
}
ok(R.dims('r44', {}).saMin && !R.dims('h145', {}).saMin, 'Mindestmass 3 m nur beim R44');
/* Flächen */
eq(R.surfH('A', 3386), 152.4, 'A Ende', 0.5); eq(R.surfH('B', 1075), 152.4, 'B Ende', 0.5); eq(R.surfH('C', 1220), 152.4, 'C Ende', 0.5); eq(R.surfH('B', 245), 19.6, 'B Knick');
ok(R.curveOk(R.CURV.L, R.CURV.R), 'Kurve erlaubt'); ok(!R.curveOk(300, 270) && R.curveOk(305, 270) && !R.curveOk(400, 200), 'Regel für Kurven');
for (const k in R.HELI) for (const site of ['field', 'deck']) for (const cat of 'ABC') for (const night of [false, true]) for (const gap of [90, 135, 180]) for (const curve of [false, true]) for (const cls of gap === 180 ? [1, 2] : [2]) {
  const d = R.dims(k, { site, cls }), o = { cat, night, gap, curve }, L = R.CAT[cat].L, t = [k, site, cat, night, gap, curve, cls].join(' ');
  eq(R.surfW(d, night, 0), 2 * d.hw, t + ' Innenbreite'); eq(R.surfW(d, night, 5000), Math.max(2 * d.hw, (night ? 10 : 7) * d.RD), t + ' Aussenbreite');
  for (const f of ['app', 'dep']) for (const u of [0.02, 0.3, 0.6, 0.97]) for (const q of [-0.9, 0, 0.9]) { const s = L * u, p = R.surfPt(d, f, o, s, q), c = R.check1(d, f, o, p[0], p[2], p[1] + 1); ok(c && Math.abs(c.s - s) < 0.01 && Math.abs(c.clr + 1) < 0.01, `${t} ${f} ${u} ${q} Hin und zurück`); }
}
/* Flüge: ab der inneren Kante immer über der Fläche */
for (const k in R.HELI) for (const site of ['field', 'deck']) for (const cat of 'ABC') for (const kind of ['app', 'dep']) for (const gap of [90, 135, 180]) for (const curve of kind === 'app' && site === 'field' ? [false, true] : [false]) for (const cls of gap === 180 && site === 'field' ? [1, 2] : [2]) {
  const d = R.dims(k, { site, cls }), F = R.flight({ heli: k, site, cls, cat, kind, gap, curve, from: 900, gp: R.GP[cat] }), o = { cat, night: false, gap, curve }, t = [k, site, cat, kind, gap, curve, cls].join(' '); let m = 1e9, im = 0, w = 0, jump = 0;
  for (let i = 0; i < F.n; i++) { const c = R.check1(d, kind, o, F.x[i], F.z[i], F.h[i]); if (c && -c.clr < m) { m = -c.clr; im = i; } if (i) jump = Math.max(jump, Math.hypot(F.x[i] - F.x[i - 1], F.h[i] - F.h[i - 1], F.z[i] - F.z[i - 1])); if (kind === 'app' && F.r[i] > -d.x0 + 1 && !c) w++; }
  ok(m > 0, `${t} unter der Fläche: ${m.toFixed(2)} m bei x ${F.x[im].toFixed(0)}`); ok(w === 0, t + ' neben der Fläche'); ok(jump < 2.2, t + ' Sprung ' + jump.toFixed(2)); ok(F.h.every(h => h > -1e-9), t + ' unter dem Boden');
  if (kind === 'app') { eq(F.h[F.n - 1], 0, t + ' steht am Ende'); eq(F.x[F.n - 1], 0, t + ' in der Mitte'); }
}
/* HAPI: Sektoren und Flug auf dem Gleitweg */
for (const [e, w] of [[1, 'fg'], [0.3, 'g'], [-0.3, 'g'], [-0.5, 'r'], [-0.7, 'fr']]) ok(R.hapi(6 + e, 6)[0] === w, 'HAPI ' + e);
for (const k in R.HELI) for (const site of ['field', 'deck']) for (const gp of [5, 6, 9, 9.5]) for (const [dev, w] of [[0, 'g'], [1.4, 'fg'], [-0.5, 'r'], [-1.6, 'fr']]) {
  const d = R.dims(k, { site, cls: 2 }), F = R.flight({ heli: k, site, cls: 2, cat: 'A', kind: 'app', gap: 180, from: 700, gp, dev }), hx = site === 'deck' ? -11.6 : -0.4 * d.hw, hz = site === 'deck' ? -11.6 : -d.hw - 4, hy = site === 'deck' ? 0.45 : 0.62;
  for (let i = 0; i < F.n && F.r[i] > (dev ? 300 : 75); i += 10) { const e = Math.atan2(F.h[i] + 1.6 - hy, Math.hypot(F.x[i] - hx, F.z[i] - hz)) * 180 / Math.PI; ok(R.hapi(e, gp)[0] === w, `HAPI ${k} ${site} ${gp} ${dev} bei ${F.r[i].toFixed(0)} m: ${R.hapi(e, gp)[0]}`); }
}
/* Leuchtfeuer: vier Blitze je Periode */
{ let f = 0, a = false; for (let t = 0; t < R.BEAC.per; t += 0.001) { const b = R.beacon(t); if (b && !a) f++; a = b; } ok(f === 4, 'vier Blitze'); }
/* Lampen */
for (const k in R.HELI) for (const site of ['field', 'deck']) { const d = R.dims(k, { site }), a = R.nLights(d.tlof, site === 'deck' ? 3 : 5, 14), b = R.nLights(d.fato, 5, 10); ok(a >= 14 && Math.PI * d.tlof / a <= (site === 'deck' ? 3 : 5), k + ' TLOF-Lampen'); ok(b >= 10 && Math.PI * d.fato / b <= 5, k + ' FATO-Lampen'); }
ok(R.APPL.filter(a => !a[2] && a[1] === 0).length === 3 && R.APPL.filter(a => a[0] === 90).length === 5, 'Anflugbefeuerung');
for (const [m, s] of [[3174, 60], [3175, 120], [5759, 120], [5760, 180], [99999, 180], [100000, 250]]) ok(R.sepRwy(m) === s, 'Abstand ' + m);
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `Alle ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
