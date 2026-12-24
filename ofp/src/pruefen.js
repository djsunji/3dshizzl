// Prüft Rechnung, Bogen, Lektionen und Übungsfragen von «Reading an Operational Flight Plan». Aufruf: node ofp/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm'), here = __dirname, rd = f => fs.readFileSync(path.join(here, f), 'utf8');
const teil = (f, a, b) => { const s = rd('js/' + f), i = a ? s.indexOf(a) : 0, j = b ? s.indexOf(b) : s.length; if (i < 0 || j < 0) throw new Error(f + ': ' + a + ' / ' + b); return s.slice(i, j); };
const ctx = { console, atob: s => Buffer.from(s, 'base64').toString('binary'), Uint8Array }; vm.createContext(ctx);
vm.runInContext([rd('js/05-rechnen.js'), rd('../../flugplan/src/js/06-hoehen.js'),
  "const fmt = n => Math.round(n).toLocaleString('en-US'), p3 = v => String(Math.round(v)).padStart(3, '0'), sgn = v => (v < 0 ? '−' : '+') + fmt(Math.abs(v)), S = {}, LAT0 = 45, KZ = 1, LON0 = 9, KX = 1, YM = m => m, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, MAP = { lon0: -12.5, lon1: 11.0, lat0: 36.9, lat1: 50.0 }, $ = () => null;",
  "const ROWS = P0.rows, F0 = P0.F, rowI = n => ROWS.findIndex(r => r.n === n);", rd('js/25-gelaende.js').split('\n').slice(0, 7).join('\n'),
  "const MORA = WPT.slice(1).map((w, i) => mora(WPT[i], w, hM)); ROWS.forEach(r => { r.mora = r.d > 0 ? MORA[r.x ? MAIN.leg(r.d) : r.w - 1].ft : 0; }); P0.alt.forEach((r, i) => { r.mora = i ? mora(ALT[i - 1], ALT[i], hM).ft : 0; });",
  teil('40-bogen.js', '', 'const PAPER'), teil('60-lektionen.js', '', 'const lessonItems'), teil('65-uebung.js', '', '/* ---------- Bedienung'),
  'globalThis.X = { P0, F0, ROWS, MORA, AVG, COR, LIM, DAYS, dayRun, check, LESSONS, FIND, READ, CALC, FUELQ, ERR, makeQuestion, rng, mkD, TO, FLT, clk, hm, rowI, MAIN };'].join('\n;\n'), ctx);
const X = ctx.X, { P0, F0, ROWS, LIM } = X; let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } };
// Treibstoff und Massen
ok(F0.min === F0.trip + F0.cont + F0.alt + F0.frf, 'Mindestmenge'); ok(F0.tof === F0.min + F0.extra, 'Startmenge'); ok(F0.block === F0.tof + F0.taxi, 'Blockmenge'); ok(F0.cont >= F0.trip * 0.05, '5 %');
ok(P0.tow === P0.zfw + F0.tof && P0.lw === P0.tow - F0.trip, 'Massen'); ok(P0.zfw <= LIM.mzfw && P0.tow <= LIM.mtow && P0.lw <= LIM.mlw, 'Grenzen'); ok(P0.ld === F0.tof - F0.trip, 'Rest bei der Landung');
// Streckenteil: Summen und Reihenfolge
let d = 0, t = 0; ROWS.forEach((r, i) => { if (!i) return; const v = ROWS[i - 1]; d += r.dist; t += r.eet; ok(r.acc === t, 'Zeit ' + r.n); ok(r.rem === X.AVG.gd - d, 'Reststrecke ' + r.n); ok(r.fob < v.fob, 'Treibstoff ' + r.n); ok(r.acc > v.acc, 'Reihenfolge ' + r.n); ok(Math.abs(r.gs - r.tas - r.wc) <= 1, 'GS ' + r.n); ok(Math.abs(r.dist / r.gs * 60 - r.eet) <= 1.6, `Teilzeit ${r.n}: ${r.dist / r.gs * 60} / ${r.eet}`); ok(r.mora >= 2000 && r.mora % 100 === 0, 'MORA ' + r.n); });
ok(d === X.AVG.gd && t === F0.tTrip, 'Summe Strecke und Zeit'); ok(ROWS[0].fob === F0.tof && ROWS[ROWS.length - 1].fob === P0.ld, 'Anfang und Ende EFOB'); ok(ROWS.every((r, i) => !i || r.dist <= 0 || r.eet <= 60), 'Kontrollen höchstens 60 Minuten auseinander');
// Flugtage
const letzte = ROWS.length - 1, miss = k => { const c = X.check(k, letzte); return c.tof - c.sum; };
for (const k in X.DAYS) { const c = X.check(k, letzte); ok(k === 'leak' ? miss(k) > 500 && c.land < c.need : Math.abs(miss(k)) <= 20 && c.land >= c.need, `Tag ${k}: fehlt ${miss(k)}, Rest ${c.land}`); X.dayRun(k).x.filter((x, i) => !ROWS[i].x).forEach((x, i, A) => ok(!i || x.t > A[i - 1].t, `Tag ${k}, Zeile ${i}`)); }
ok(ROWS.every((r, i) => { const c = X.check('plan', i); return c.dF === 0 && c.dT === 0; }), 'Tag «plan» gleich dem Plan');
// Lektionen: Angaben, Zeilen, Fragen
const items = new Set([...rd('js/42-teile.js').matchAll(/\{ k: '(\w+)'/g)].map(m => m[1])), L = X.LESSONS.filter(l => !l.g); ok(L.length === 25, 'Lektionen ' + L.length);
const text = (s, w) => ok(s && !/undefined|NaN|\$\{/.test(s), w + ': ' + s);
for (const l of L) { text(l.b + l.x + l.q.q + l.q.why + l.q.a.join(), l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4, 'Antworten ' + l.t); ok(!l.set.item || items.has(l.set.item), 'Angabe ' + l.t); for (const [a] of l.acts) { const [k, v, w] = a.split(':'); ok(k === 'item' ? items.has(v) : k === 'row' ? items.has(v) && X.rowI(w) >= 0 : k === 'day' ? X.DAYS[v] : k === 'go' ? X.rowI(v) >= 0 : k === 'view', `Knopf ${a} in ${l.t}`); } }
// Übung: jede Vorlage oft, genau eine richtige Antwort unter vier verschiedenen
const r = X.rng(5); for (const g of ['find', 'read', 'calc', 'fuel', 'err']) for (let i = 0; i < 1200; i++) { const q = X.makeQuestion(r, g, null); text(q.q + (q.why || ''), q.id); ok(items.has(q.item) && (!q.row || X.rowI(q.row) >= 0), 'Stelle ' + q.id); if (q.find) q.find.forEach(([k, w]) => ok(items.has(k) && (!w || X.rowI(w) >= 0), 'Ziel ' + q.id)); else { ok(q.a.length === 4 && new Set(q.a).size === 4, `Antworten ${q.id}: ${q.a.join(' | ')}`); ok(q.c >= 0 && q.c < 4, 'Richtig ' + q.id); q.a.forEach(a => text(a, q.id)); } }
// Jeder fehlerhafte Plan unterscheidet sich vom richtigen, und genau an einer Stelle
const flach = (o, p, A) => { for (const k in o) if (o[k] && typeof o[k] === 'object') flach(o[k], p + k + '.', A); else A[p + k] = o[k]; return A; }, gut = flach(X.mkD(), '', {});
X.ERR.forEach((e, i) => { const D = X.mkD(); e.d(D); const f = flach(D, '', {}), u = Object.keys(f).filter(k => String(f[k]) !== String(gut[k])); ok(u.length === 1, `Fehlerplan ${i}: ${u.join(', ') || 'kein Unterschied'}`); });
const html = rd('../index.html'); ok(html.includes('Reading an Operational Flight Plan') && !/src="(?!https:|\.\.\/)/.test(html), 'gebaute Seite');
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
