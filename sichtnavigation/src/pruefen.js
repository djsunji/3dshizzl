// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Strecke, Höhen, Luftraum, Winddreieck, alle Flüge auf Sprünge und auf die
// Zahlen, die in den Lektionen stehen, das Selbernavigieren mit zufälligem Wind und die Fragen.
// Aufruf: node sichtnavigation/src/pruefen.js
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', 'route-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d, mag = t => R.w360(t - 3), text = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8');
// Strecke und Gelände
check('60 NM', near(R.LEG, 60, 0.5), R.LEG); check('Kurs 051', near(R.TT, 51, 0.5), R.TT); check('missweisend 048', near(mag(R.TT), 48, 0.5));
check('La Blécherette', near(R.gFt(R.DEP.x, R.DEP.z), 2041, 60)); check('Langenthal', near(R.gFt(R.DST.x, R.DST.z), 1575, 30)); check('Seen flach', near(R.gFt(R.PL.murten.x, R.PL.murten.z), 1407, 30), R.gFt(R.PL.murten.x, R.PL.murten.z));
for (let s = 0; s <= 60; s += 0.5) for (const q of [-6, 0, 3]) { const p = R.pt(s, q), r = R.sq(p.x, p.z); check('hin und zurück', near(r.s, s, 1e-6) && near(r.q, q, 1e-6)); check('über Grund', 3300 - R.gFt(p.x, p.z) > (Math.abs(q) < 1 ? 300 : -2000), [s, q, R.gFt(p.x, p.z)]); }
check('Gibloux höchstes', R.MAST.gibloux > R.HIGH.ft && Math.abs(R.PL.gibloux.q) < 5 && R.MAST.gibloux + 1000 < 5500, R.HIGH); for (const k in R.MAST) check('Mast über Boden ' + k, R.MAST[k] > R.gFt(R.PL[k].x, R.PL[k].z) + 100, k);
check('TMA Bern', near(R.tmaS[0], 37.6, 1) && near(R.tmaS[1], 47.3, 1), R.tmaS); let last = 0; for (const c of R.CPS) { check('Kontrollpunkt ' + c.n, Math.abs(c.q) < 1.6 && c.s > last, [c.s, c.q]); last = c.s; }
// Plan
check('Kurs 041 / 038', Math.round(R.PLAN.hdg) === 41 && Math.round(mag(R.PLAN.hdg)) === 38); check('GS 115', Math.round(R.PLAN.gs) === 115 || near(R.PLAN.gs, 115.5, 0.1), R.PLAN.gs); { const L = R.log().L, t = n => Math.round(L.find(l => l.n === n).t * 60); check('Belfaux 13:36', near(t('Belfaux'), 816, 2), t('Belfaux')); check('Langenthal 31:08', near(t('Langenthal'), 1868, 2), t('Langenthal')); }
for (let wd = 10; wd <= 360; wd += 10) for (const ws of [5, 20, 35]) { const s = R.solve(R.TT, 110, wd, ws), m = R.move(s.hdg, 110, wd, ws); check('Winddreieck', near(R.w180(m.trk - R.TT), 0, 1e-6) && near(m.gs, s.gs, 1e-6), [wd, ws]); }
// Flüge
function smooth(n, F) { let j = 0, h = 0, t = 0; for (let i = 1; i < F.x.length; i++) { j = Math.max(j, Math.hypot(F.x[i] - F.x[i - 1], F.z[i] - F.z[i - 1])); h = Math.max(h, Math.abs(F.ft[i] - F.ft[i - 1])); t = Math.max(t, Math.abs(R.w180(F.hdg[i] - F.hdg[i - 1]))); if (F.ft[i] - R.gFt(F.x[i], F.z[i]) < 500) check(n + ' Höhe', false, [F.s[i], F.ft[i], R.gFt(F.x[i], F.z[i])]); } check(n + ' ohne Sprung', j < 0.16 && h < 20 && t < 6.1, [j, h, t]); check(n + ' endet', F.t[F.end] < 2600, F.t[F.end]); }
const L = (n, m, o, miss, tol) => { const F = R.fly(m, o); smooth(n, F); check(n + ' Ziel', near(F.miss, miss, tol), F.miss); return F; }, W = R.WREAL, ev = (F, n) => F.ev.find(e => e.n === n);
L('Plan', 'leg', { W: R.FC }, 0, 0.2); { const F = L('ohne Korrektur', 'leg', { W }, 5.96, 0.2), i = F.s.findIndex(s => s >= 20); check('2 NM rechts nach 20', near(F.q[i], 2, 0.03), F.q[i]); }
{ const e = ev(L('direkt', 'leg', { W, fix: 'direct' }, 0, 0.6), 'turn'); check('6 + 3 = 9 links', Math.round(e.te) === 6 && Math.round(e.ca) === 3 && e.d === -9, e); }
{ const F = L('auf die Linie', 'leg', { W, fix: 'double' }, 0, 0.6), e = ev(F, 'turn'), b = ev(F, 'back'); check('12 links, 6 rechts', e.d === -12 && b.d === 6, [e.d, b.d]); check('gleiche Zeit zurück', near(b.t - e.t, e.t, 120), [e.t, b.t]); }
{ const e = ev(L('Hälfte', 'leg', { W, fix: 'half' }, 0, 0.6), 'turn'); check('3 NM, 12 links', near(e.q, 3, 0.05) && e.d === -12, e); }
check('nur 6° bleibt daneben', R.fly('leg', { W, fix: 'six' }).miss > 1.3, R.fly('leg', { W, fix: 'six' }).miss); L('Kreisel', 'gyro', { W: R.FC, err: 10 }, 7.3, 0.4); L('Kreisel geprüft', 'gyro', { W: R.FC, err: 10, check: true }, 0, 0.3);
{ const F = L('Zielversatz', 'aim', { W: R.FC }, 0, 0.3); check('2 NM rechts am Tal', near(ev(F, 'line').q, 2, 0.4), ev(F, 'line').q); } L('Ausweichen', 'divert', { W: R.FC }, 0, 0.2); { const F = L('Ort unsicher', 'lost', { W: R.FC }, 0, 0.3); check('Reihenfolge', ['unsure', 'line', 'found', 'resume'].every((n, i, a) => !i || ev(F, n).t > ev(F, a[i - 1]).t)); }
for (const ft of [3300, 4500, 5500, 7500]) L('Höhe ' + ft, 'leg', { W: R.FC, ft }, 0, 0.2);
{ const F = R.fly('leg', { W: R.FC, ft: 3300 }); for (let i = 0; i < F.s.length; i++) if (F.s[i] > R.tmaS[0] - 0.8 && F.s[i] < R.tmaS[1]) check('unter der TMA', F.ft[i] < 3480, [F.s[i], F.ft[i]]); }
// selber navigieren: nach 1:60 aus zwei Marken korrigiert, findet man das Ziel bei jedem zugelassenen Wind
{ const r = R.rng(5); let n = 0; for (let k = 0; n < 200 && k < 9999; k++) { const w = [Math.round(r() * 35) * 10 + 10, 10 + Math.round(r() * 24)], te = R.w180(R.move(R.PLAN.hdg, 110, ...w).trk - R.TT); if (Math.abs(te) < 3 || Math.abs(te) > 10) continue; n++;
  const s = R.start({}), c = { hdg: s.hdg, ft: s.ft }; let a = { ...R.DEP }, far = 99, marks = 0, next = 480; for (let i = 0; i < 2200; i++) { R.step(s, c, w, 2); far = Math.min(far, R.dist(s, R.DST) / R.NM); if (s.t >= next && marks < 3) { marks++; next += 420; c.hdg = R.w360(c.hdg + Math.round(R.w180(R.brg(s, R.DST) - R.brg(a, s)))); a = { x: s.x, z: s.z }; } } check('Ziel gefunden ' + w, far < 1.5, far); } check('genug Winde', n === 200); }
// Fragen: vier verschiedene Antworten, die richtige steht drin; Zahlen unabhängig nachgerechnet
{ const r = R.rng(3); for (const t in R.QB) for (let i = 0; i < 400; i++) { const q = R.makeQuestion(r, t), a = q.a[q.c]; let m; check('Antworten ' + q.q, q.a.length >= 3 && new Set(q.a).size === q.a.length && !q.a.some(x => /NaN|undefined/.test(x)) && q.why.length > 10, q.a);
  if ((m = q.q.match(/After (\d+) NM you are ([\d.]+) NM (left|right) of/))) check('Kursfehler', near(parseFloat(a), m[2] * 60 / m[1], 0.7) && a.includes(m[3]), [q.q, a]);
  if ((m = q.q.match(/After (\d+) NM you are ([\d.]+) NM (left|right)\. (\d+) NM remain/))) check('Drehung', near(parseFloat(a), m[2] * 60 / m[1] + m[2] * 60 / m[4], 0.7) && !a.includes(m[3]), [q.q, a]);
  if ((m = q.q.match(/True track (\d+)°, variation (\d+)° ([EW])/))) check('Missweisung', near(R.w180(parseInt(a, 10) - (+m[1] - (m[3] === 'E' ? 1 : -1) * m[2])), 0, 0.01), [q.q, a]); if ((m = q.q.match(/are (\d+) NM apart\. You need (\d+) minutes/))) check('GS', near(parseFloat(a), m[1] / m[2] * 60, 0.6), [q.q, a]); } }
check('Lektionen', (text.match(/\n  \{ t: '/g) || []).length === 23); check('jede mit Frage und Prüfungstipp', (text.match(/ why: '/g) || []).length === 23 && (text.match(/\n    x: '/g) || []).length === 23);
console.log(`${ok} Prüfungen in Ordnung, ${bad} Fehler`); process.exit(bad ? 1 : 0);
