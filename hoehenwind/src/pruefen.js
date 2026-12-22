// Prüft Wetterfeld, Wind, Strahlströme, CAT, Flüge, Übungsfragen und den Aufbau der Lektionen ohne Browser.
// Aufruf: node hoehenwind/src/pruefen.js
const fs = require('fs'), path = require('path');
const W = require('./js/05-rechnen.js'), Q = require('./js/06-fragen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : JSON.stringify(info)); } }
const near = (a, b, t) => Math.abs(a - b) <= t;

/* Normatmosphäre: Druckniveau und Flugfläche gehören zusammen */
for (const [p, fl] of [[850, 50], [700, 100], [500, 180], [300, 300], [250, 340], [200, 390]]) {
  const l = W.LEVELS.find(q => q.p === p); check(p + ' hPa ist FL' + fl, l && l.fl === fl && near(W.isaZ(p) * W.FTM / 100, fl, 5), W.isaZ(p) * W.FTM);
  check('isaP kehrt isaZ um ' + p, near(W.isaP(W.isaZ(p) * W.FTM), p, 1));
}
for (const [ft, t] of [[30000, -44.4], [34000, -52.4], [39000, -56.5]]) check('ISA ' + ft, near(W.isaT(ft), t, 0.3), W.isaT(ft));

/* Formeln der Lektionen */
check('Dicke 1000–500: 20 m je °C', near(W.RD / W.G * Math.log(2), 20, 0.5));
check('geostrophisch 45°N', near(W.geo(0.4, 45), 74, 1), W.geo(0.4, 45));
check('30°N zu 60°N = 1.73', near(W.geo(0.4, 30) / W.geo(0.4, 60), 1.732, 0.01));
let d = W.wdiff(270, 60, 90, 20); check('thermischer Wind gegenläufig', near(d.kt, 80, 0.1) && near(d.dir, 270, 0.1), d);
d = W.wdiff(270, 80, 270, 20); check('thermischer Wind gleichläufig', near(d.kt, 60, 0.1) && near(d.dir, 270, 0.1), d);
check('rechtsdrehend', W.turn(180, 240) === 60 && W.turn(350, 20) === 30 && W.turn(20, 340) === -40);
let b = W.barb(115); check('Windfahne 115 kt', b.f === 2 && b.l === 1 && b.h === 1, b); b = W.barb(48); check('Windfahne 48 → 50 kt', b.f === 1 && !b.l && !b.h, b);
for (const [lo, la] of [[-8, 47], [-44, 50], [20, 30], [3, 65]]) { const q = W.proj(lo, la), u = W.unproj(...q); check('Projektion hin und zurück', near(u[0], lo, 1e-6) && near(u[1], la, 1e-6), u); }

/* Wetterfelder */
for (const key of Object.keys(W.SCN)) {
  const F = W.build(key), n = m => key + ': ' + m;
  let fin = true; for (const m of ['Z', 'T', 'U', 'V']) for (const v of F[m]) if (!Number.isFinite(v)) { fin = false; break; }
  check(n('nur endliche Werte'), fin);
  // hydrostatisch: Dicke 1000–500 hPa aus der Mitteltemperatur
  for (const [lo, la] of [[8, 53], [-14, 37], [-30, 50]]) { const q = W.proj(lo, la); let t = 0; for (let i = 0; i < 40; i++) t += W.tri(F.T, q[0], q[1], 1000 * Math.pow(0.5, (i + 0.5) / 40)) / 40; const th = W.tri(F.Z, q[0], q[1], 500) - W.tri(F.Z, q[0], q[1], 1000); check(n('Dicke passt zur Temperatur'), near(th, W.RD * t / W.G * Math.log(2), 6), [th, t]); }
  // Wind längs der Höhenlinien, tiefe Höhen links
  let par = 0, left = 0, N = 0; for (let x = -2600; x <= 2600; x += 325) for (let y = -1900; y <= 1900; y += 325) { const a = W.at(F, x, y, 300); if (a.kt < 30) continue; N++; const s = Math.hypot(a.u, a.v), e = 40, gx = (W.at(F, x + e, y, 300).z - W.at(F, x - e, y, 300).z) / 2 / e, gy = (W.at(F, x, y + e, 300).z - W.at(F, x, y - e, 300).z) / 2 / e, g = Math.hypot(gx, gy); if (Math.abs((a.u * gx + a.v * gy) / s / g) < 0.2) par++; if (-a.v * gx + a.u * gy < 0) left++; }
  check(n('Wind folgt den Höhenlinien'), N > 40 && par / N > 0.97, [par, N]); check(n('tiefe Höhen links'), left === N, [left, N]);
  // Subtropenstrahlstrom
  for (const lon of [-30, -8, 10]) { const s = W.core(F, lon, 25, 32.5); check(n('Subtropenstrahl bei ' + lon), s.kt > 75 && s.kt < 125 && s.p > 165 && s.p < 230 && s.lat > 27 && s.lat < 32.5, s); }
}
const F = W.build('wave'), Zo = W.build('zonal');
for (const [G, lon, lo, hi] of [[F, -22, 110, 140], [F, -8, 130, 160], [F, -40, 95, 135], [Zo, -22, 115, 155], [Zo, -8, 100, 140]]) {
  const fl = W.frontLat(G.o, lon), c = W.core(G, lon, Math.max(34, fl - 5), fl + 3), t = W.ptrop(G, c.x, c.n); check('Polarfrontstrahl ' + lon, c.kt > lo && c.kt < hi && c.p > 240 && c.p < 310, c); check('Kern an der Tropopause ' + lon, Math.abs(Math.log(t / c.p)) < 0.3, [t, c.p]);
  // Scherung: kalte Seite stärker als warme, über und unter dem Kern weniger Wind
  let cold = 0, warm = 0; for (let k = 1; k <= 12; k++) { const A = W.proj(lon, c.lat + k / 2), B = W.proj(lon, c.lat - k / 2); cold = Math.max(cold, W.shear(G, A[0], A[1], c.p).hs); warm = Math.max(warm, -W.shear(G, B[0], B[1], c.p).hs); }
  check('Scherung auf der kalten Seite grösser ' + lon, cold > warm * 1.3 && cold > 40, [cold, warm]);
  check('Wind nimmt über dem Kern ab ' + lon, W.at(G, c.x, c.n, 170).kt < c.kt * 0.85 && W.at(G, c.x, c.n, 500).kt < c.kt * 0.75);
}
{ // CAT-Fläche im Schnitt 8°W: überwiegend auf der kalten Seite des Windmaximums der jeweiligen Druckfläche
  let k = 0, w = 0; for (let p = 180; p <= 600; p += 10) { const R = []; for (let la = 40; la <= 58; la += 0.25) { const q = W.proj(-8, la); R.push([la, W.shear(F, q[0], q[1], p)]); } const m = R.reduce((a, b) => b[1].kt > a[1].kt ? b : a)[0]; for (const [la, s] of R) if (s.c >= 1) la > m ? k++ : w++; }
  check('CAT vor allem auf der kalten Seite', k > 1.8 * w && k > 50, [k, w]); }
{ const at = (G, lo, la, p) => W.at(G, ...W.proj(lo, la), p), t = (lo, la) => W.turn(at(F, lo, la, 850).dir, at(F, lo, la, 500).dir);
  check('südlich von Island rechtsdrehend', t(-18, 57) > 25, t(-18, 57)); check('vor Portugal rückdrehend', t(-9, 37) < -25, t(-9, 37));
  let a = at(F, 8, 40, 300); check('Trog: unter dem geostrophischen Wind', a.kt < a.gkt * 0.9, [a.kt, a.gkt]); a = at(F, -22, 54, 300); check('Rücken: über dem geostrophischen Wind', a.kt > a.gkt * 1.1, [a.kt, a.gkt]);
  a = at(Zo, -14, 50, 300); check('enge Höhenlinien, starker Wind', a.kt > 95, a.kt); check('weite Höhenlinien, schwächer', at(Zo, -14, 40, 300).kt < 60);
  check('FL390: Norden wärmer als Süden', at(F, -8, 60, 200).T > at(F, -8, 40, 200).T + 3); check('500 hPa: Norden kälter', at(F, -8, 60, 500).T < at(F, -8, 40, 500).T - 8); }

/* Flüge */
{ const l = W.flight(Zo, 'low', 300, 450), h = W.flight(Zo, 'high', 300, 450), n = l.pts.length - 1;
  check('zum Tief: wahre Höhe sinkt', l.pts[n].ft < l.pts[0].ft - 1500); check('zurück: steigt', h.pts[n].ft > h.pts[0].ft + 1500);
  check('zum Tief: Drift rechts', l.pts[80].drift > 3); check('zum Hoch: Drift links', h.pts[80].drift < -3);
  const e = W.flight(F, 'east', 250, 450), w = W.flight(F, 'west', 250, 450); check('ostwärts schneller', e.wc > 40 && w.wc < -40 && e.h < w.h - 1, [e.wc, w.wc]); check('Zeit = Strecke ÷ GS', near(e.h, e.nm / (450 + e.wc), 0.01)); }

/* Übungsfragen */
let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
for (const t of Q.TYPES) for (let i = 0; i < 300; i++) { const q = Q.makeQ(rnd, t, i % 2 ? F : Zo); const good = q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.why && q.q && !/NaN|undefined|Infinity/.test(JSON.stringify(q)); check('Frage ' + t, good, q); }
for (let i = 0; i < 600; i++) {   // Rechenfragen nachrechnen
  const q = Q.makeQ(rnd, null, F), r = q.a[q.c]; let m;
  if ((m = q.q.match(/Wind at 850 hPa (\d+)° \/ (\d+) kt, at 300 hPa (\d+)° \/ (\d+)/))) { const v = W.wdiff(+m[3], +m[4], +m[1], +m[2]); check('Nachrechnung thermischer Wind', r === W.windS(v.dir, v.kt), [q.q, r]); }
  if ((m = q.q.match(/component ([+−])(\d+) kt over (\d+) NM/))) check('Nachrechnung Flugzeit', r === Q.hm(+m[3] / (450 + (m[1] === '+' ? 1 : -1) * m[2])), [q.q, r]);
  if ((m = q.q.match(/^A wind symbol carries (.*)\. What/))) { const g = s => +((m[1].match(new RegExp('(\\d+) ' + s)) || [0, 0])[1]); check('Nachrechnung Windfahne', r === g('pennant') * 50 + g('full') * 10 + (/half/.test(m[1]) ? 5 : 0) + ' kt', [q.q, r]); }
}

/* Lektionen: Aufbau, Fragen, Befehle der Knöpfe */
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('/* ---------- Zahlen im Text')) + '\nreturn LESSONS;')(), les = L.filter(l => !l.g);
check('22 Lektionen in 5 Gruppen', les.length === 22 && L.filter(l => l.g).length === 5, les.length);
const VIEWS = { surf: ['all', 'side', 'top', 'probe'], therm: ['all', 'mast', 'hodo', 'cols', 'side'], jet: ['all', 'sect', 'along', 'top', 'cirrus'], fly: ['all', 'side', 'follow', 'top'] };
for (const l of les) {
  check('vollständig: ' + l.t, l.t && l.s && l.b && l.x && l.acts.length && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why);
  check('Ansicht: ' + l.t, VIEWS[l.set.mode].includes(l.set.view), l.set.view);
  for (const [c] of l.acts) { const m = c.match(/view[:=](\w+)/); if (m) check('Knopf ' + c, VIEWS[l.set.mode].includes(m[1])); }
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Zahl ' + m[1] + ' wird gefüllt', new RegExp('\\bo\\.' + m[1] + '\\b').test(src) || /^g\d\d$/.test(m[1]));
}
console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
