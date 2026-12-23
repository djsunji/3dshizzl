// Prüft die Rechnungen, die gerechneten Anflüge und die Lektionen: node steilanflug/src/pruefen.js
const fs = require('fs'), path = require('path'), SA = require('./js/05-rechnen.js'), { FT, DEG } = SA; let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
/* Formeln */
near(SA.aim(3), 291, 1, 'Zielpunkt 3°'); near(SA.aim(4.49), 194, 1, 'Zielpunkt 4,49°'); near(SA.aim(5.5), 158, 1, 'Zielpunkt 5,5°');
near(SA.sink(125, 5.5), 1219, 5, 'Sinkrate 5,5°'); near(SA.sink(125, 3), 663, 5, 'Sinkrate 3°');
near(SA.maxLd(1319, 'jet', 0), 791, 1, 'Jet trocken'); near(SA.maxLd(1319, 'jet', 1), 688, 1, 'Jet nass'); near(SA.maxLd(1319, 'prop', 0), 923, 1, 'Turboprop');
for (const [e, w] of [[3, 0], [5.5, 2], [6, 3], [5, 1], [6.5, 4]]) ok(SA.papi(e, 5.5) === w, 'PAPI bei ' + e); ok(SA.papi(5.5, 3) === 4, '3°-PAPI vom steilen Weg');
for (const g of [3, 4.49, 5.5]) { near(SA.pathH(0, g), 50 * FT, 0.01, 'Schwellenhöhe'); for (let h = 20; h < 400; h += 20) { const x = -SA.distFor(h, g); near(SA.pathH(x, g), h, 0.01, 'Weg'); near(SA.elev(x, h, g), g, 0.001, 'Winkel'); } }
[[3, 61, 18], [4.49, 154, 136], [5.5, 218, 217]].forEach(([g, a, b]) => { near(SA.gap(SA.TOWERS[0], g), a, 1.5, 'Charrington ' + g); near(SA.gap(SA.TOWERS[1], g), b, 1.5, 'One Canada ' + g); });
/* Anflüge nach Skript */
const F = {}; for (const g of [3, 4.49, 5.5]) for (const head of [-5, 0, 6, 15]) for (const surf of ['dry', 'wet']) for (const turb of [0, 6]) {
  const r = SA.fly({ g, head, surf, turb, steep: g >= 4.5 ? 1 : 0, h: 1000 * FT }), d = r.td[0], t = `${g}° ${head} kt ${surf} Böen ${turb}`; ok(d && r.td.length === 1, 'ein Aufsetzen ' + t); if (!d) continue; F[t] = d;
  ok(d.x > 20 && d.x < SA.RWY.tdz + (g < 4 ? (head < 0 ? 90 : 45) : g < 5 && head < 0 ? 75 : 10), t + ' Aufsetzpunkt ' + d.x.toFixed(0)); ok(d.fpm < (turb ? 520 : 400), t + ' Sinkrate ' + d.fpm.toFixed(0)); ok(d.pitch > 0.5 && d.pitch < 7.5, t + ' Nicklage ' + d.pitch.toFixed(1)); ok(r.stopX < SA.RWY.lda, t + ' Halt ' + r.stopX.toFixed(0)); for (const q of r.tr) for (const k in q) if (!isFinite(q[k])) { ok(false, t + ' keine Zahl ' + k); break; }
}
const A = o => SA.fly(Object.assign({ head: 6, h: 1000 * FT }, o)); near(A({}).td[0].fpm, 340, 40, 'normales Aufsetzen'); ok(A({ flare: 'late' }).td[0].fpm > 800, 'zu spät ist hart'); ok(A({ flare: 'early' }).td[0].x > SA.RWY.tdz, 'zu früh ist zu lang');
const g5 = A({ ga: 'dh' }), g3 = A({ ga: 'dh', g: 3, steep: 0 }), g0 = A({ ga: 'dh', steep: 0 }), ge = A({ ga: 'eng' }), gt = A({ ga: 'tdz', flare: 'early' });
ok(g5.loss > 1.5 * g3.loss && g5.loss < 3 * g3.loss, `Höhenverlust ${g5.loss.toFixed(0)} gegen ${g3.loss.toFixed(0)}`); ok(g0.loss > g5.loss, `ohne Steep-Modus mehr Verlust ${g0.loss.toFixed(0)}`); for (const r of [g5, g3, g0, ge, gt]) { const z = r.tr[r.tr.length - 1]; ok(!r.td.length && z.h > 60, 'steigt weg ' + z.h.toFixed(0)); } ok(ge.loss >= g5.loss, 'ein Triebwerk');
/* Von Hand geflogen, drei Stufen */
for (const [h, head, turb] of [[300, 5, 0], [1000, 5, 0], [1000, -4, 7]]) {
  const s = SA.newPlane({ g: 5.5, steep: 1, head, turb, h: h * FT }); let idle = false, fl = false; while (s.t < 200 && (s.air || s.vx > 1)) {
    const ft = s.h / FT, on = s.td.length > 0; if (ft < 58) fl = true; if (ft < 30) idle = true; const vt = fl ? -Math.max(1.4, Math.sqrt(Math.max(0, s.h)) * 1.25) : -s.vx * Math.tan(5.5 * DEG) + SA.clamp((SA.pathH(s.x, 5.5) - s.h) * 0.3, -2, 2), y = on ? 0 : SA.clamp((vt - s.vy) * (fl ? 0.8 : 0.35) - s.q / DEG * 0.12, -1, 1);
    SA.step(s, { y, lev: idle ? 'idle' : 'app', sp: fl || on ? 0 : 1, brk: on ? 1 : 0, rev: 1 }, 0.01); }
  const d = s.td[0]; ok(d && d.x > 15 && d.x < SA.RWY.tdz + (turb ? 110 : 0) && d.fpm < 600 && d.pitch < SA.AC.tail && s.x < SA.RWY.lda, `von Hand ab ${h} ft, Wind ${head}: ` + JSON.stringify(d));
}
{ const s = SA.newPlane({ h: 1000 * FT }); let m = 0; while (s.t < 60) { SA.step(s, { y: 1, lev: 'app' }, 0.01); m = Math.max(m, s.al / DEG); } ok(m < 14, 'Anstellwinkelschutz ' + m.toFixed(1)); }
/* Lektionen und Texte */
const src = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), L = new Function(src('js/60-lektionen.js').match(/const LESSONS = \[[\s\S]*?\n\];/)[0] + 'return LESSONS')(), T = L.filter(l => !l.g); ok(T.length === 22, 'Zahl der Lektionen ' + T.length);
const KEYS = { path: /^(3|4\.49|5\.5)$/, steep: /^[01]$/, wind: /^-?\d+(_[01])?$/, flare: /^(ok|late|early)$/, ga: /^(dh|eng|tdz)?$/, surf: /^(dry|wet)$/, turb: /^\d+$/, rwy: /^(09|27)$/, view: /^(chase|pilot|side|wing|gear|tail|tdz|over|calc|city|end|map|field|eye|apron)$/, ev: /^\w+$/, rate: /^[\d.]+$/, ang: /^[\d.]+$/, gs: /^\d+$/, eye: /^[\d.]+$/, paths: /^\w+$/, lvl: /^[123]$/, new: /^1$/, tab: /^(app|fly|calc|info)$/ };
for (const l of T) { ok(l.t && l.s && l.b && l.x && l.set && l.acts.length >= 3, 'vollständig: ' + l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, 'Frage: ' + l.t); ok(/^(calc|app|fly)$/.test(l.set.scene), 'Szene: ' + l.t); for (const [a, b] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i); ok(b && KEYS[k] && KEYS[k].test(a.slice(i + 1)), `Knopf ${a} in ${l.t}`); } }
for (const f of ['page.html', ...fs.readdirSync(path.join(__dirname, 'js')).map(f => 'js/' + f)]) ok(!/[ß—→]/.test(src(f)), 'Zeichen ß, langer Strich oder Pfeil in ' + f);
const H = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'); for (const f of ['stadt.webp', 'nah.webp', 'fern.webp', 'stadt-wasser.webp', 'nah-wasser.webp', 'london-daten.js']) ok(fs.existsSync(path.join(__dirname, '..', f)) && H.includes(f.replace(/\.webp$/, '')), 'Datei ' + f);
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
