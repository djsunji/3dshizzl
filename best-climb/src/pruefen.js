// Prüft den Rechenkern (js/05-rechnen.js) und die Lektionen ohne Browser.
// Aufruf: node best-climb/src/pruefen.js
const fs = require('fs'), path = require('path'), P = require('./js/05-rechnen.js'), { FT, KT } = P;
let ok = 0, bad = 0;
const check = (n, c, i) => { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } };
const nah = (n, v, z, t) => check(`${n}: ${z}`, Math.abs(v - z) <= t, v);
const C = o => ({ ...P.defaults(), ...o }), at = h => C({ pa: h, oat: P.isaT(h) }), J = { ac: 'a321', m: 75000, pa: 10000, oat: -5 };

// Handbuch der Cessna 172S: VX 62 kt (Meereshöhe) und 67 kt (10,000 ft), VY 74 und 72 kt, 730 ft/min auf Meereshöhe
const s0 = P.speeds(C({})), s10 = P.speeds(at(10000));
nah('VX Meereshöhe', s0.vx, 62, 0.6); nah('VX 10,000 ft', s10.vx, 67, 0.6); nah('VY Meereshöhe', s0.vy, 74, 0.6); nah('VY 10,000 ft', s10.vy, 72, 0.6); nah('Steigrate', s0.py.roc, 730, 12);
const sv = P.ceiling(C({}), 100), ab = P.ceiling(C({}), 0); nah('Dienstgipfel', sv, 14500, 700); check('absolut über Dienstgipfel', ab > sv + 1000, ab);
{ const s = P.speeds(at(ab - 50)); check('VX und VY treffen sich', Math.abs(s.vx - s.vy) < 1.5, [s.vx, s.vy]); }
for (let h = 0, vx = 0, vy = 99; h <= 16000; h += 1000) { const s = P.speeds(at(h)); check(`VX steigt, VY fällt ${h}`, s.vx > vx && s.vy < vy && s.vx < s.vy); vx = s.vx; vy = s.vy; }

// Bester Winkel und beste Rate sind wirklich die besten, bei vielen Bedingungen; Kräfte und Leistung passen zusammen
for (const o of [{}, { m: 907 }, { flap: 10 }, { flap: 30 }, { pa: 5000, oat: 30 }, { wind: 20 }, { wind: -10 }, J, { ...J, m: 62000 }]) {
  const c = C(o), n = JSON.stringify(o), s = P.speeds(c), A = P.AC[c.ac]; check('Reihenfolge ' + n, s.vs < s.vx && s.vx < s.vy);
  for (let v = Math.ceil(s.vs + 1); v <= A.v1; v++) { const p = P.perf(c, v); check(`Winkel ${v} ${n}`, p.X <= s.px.X + 1e-9); check(`Rate ${v} ${n}`, p.roc <= s.py.roc + 1e-6); check(`Kräfte ${v} ${n}`, Math.abs((p.TN - p.DN) / p.WN - Math.sin(p.gam)) < 1e-6); check(`Leistung ${v} ${n}`, Math.abs((p.Pa - p.Pr) / p.WN - p.vz) < 1e-6); }
}
const L = P.speeds(C({ m: 907 })), F = P.speeds(C({ flap: 30 })), H = P.speeds(C({ pa: 5000, oat: 30 }));
check('leicht: kleinere Fahrten, besser', L.vx < s0.vx && L.vy < s0.vy && L.px.grad > s0.px.grad && L.py.roc > s0.py.roc); check('Klappen: kleinere Fahrt, flacher', F.vx < s0.vx && F.px.grad < s0.px.grad); check('heiss und hoch: schlechter', H.py.roc < s0.py.roc && H.px.grad < s0.px.grad);
{ const a = P.perf(C({ wind: 20 }), 62), b = P.perf(C({}), 62), t = P.perf(C({ wind: -10 }), 62); nah('Wind ändert die Rate nicht', a.roc, b.roc, 1e-6); check('Gegenwind steiler, Rückenwind flacher', a.gnd > b.gnd && t.gnd < b.gnd); }
{ const j = P.speeds(C(J)); nah('Jet: VX gleich VMD', j.vx, j.vmd, 0.5); check('Jet: VY weit über VMD', j.vy > 1.3 * j.vmd); check('Propeller: VX unter VMD', s0.vx < s0.vmd - 5); }

// Rennen und Start: gleicher Weg, gleiche Höhe, Stromleitung
{ const x = P.runAir(C({}), 'vx', { T: 200 }), y = P.runAir(C({}), 'vy', { T: 200 }); for (const d of [500, 1000, 2000, 4000]) check('VX höher nach ' + d, P.atX(x, d).h > P.atX(y, d).h); for (const h of [250, 500, 1000]) check('VY früher auf ' + h, P.atH(y, h * FT).t < P.atH(x, h * FT).t && P.atH(y, h * FT).x > P.atH(x, h * FT).x); }
const ob = (o, v) => P.runDep(C({ ob: true, obx: 1000, obh: 48.8, ...o }), v, { T: 200 }), cl = r => r.ev.find(e => e.k === 'ob').clear;
check('VX über die Leitung', cl(ob({}, 'vx')) > 0); check('VY zu tief', cl(ob({}, 'vy')) < 0 && ob({}, 'vy').end === 'hit');
for (const o of [{}, { obh: 45 }, { obh: 61 }, { pa: 3000, oat: 25, obx: 1500 }, { m: 998 }, { wind: 10 }, { flap: 10 }]) for (const v of ['vx', 'vy', 'vxy', 58, 85]) { const r = ob(o, v), n = JSON.stringify(o) + v; let g = true; for (let i = 1; i < r.tr.length; i++) { const a = r.tr[i - 1], b = r.tr[i]; if (![b.x, b.h, b.v, b.gam].every(isFinite) || b.x < a.x || b.h < a.h - 0.01 || Math.abs(b.v - a.v) > 1.5) g = false; } check('stetig ' + n, g); }

// Handflug: gute Neigung kommt an, zu flach trifft die Drähte, zu steil überzieht
const flug = (o, a, b) => { const c = C({ ob: true, ...o }), s = P.flyStart(c), e = P.env(c); while (!s.end) P.flyStep(c, s, s.x < c.obx + 20 ? a : b, 0.05, e); return s; };
for (const o of [{ obh: 35, obx: 1100 }, { obh: 45, obx: 1000 }, { obh: 38, obx: 1350, pa: 3000, oat: 25 }]) { const c = C({ ob: true, ...o }), s = P.speeds(c), n = JSON.stringify(o), x = P.thetaFor(c, s.vx), y = P.thetaFor(c, s.vy), g = flug(o, x, y), i = P.flyIdeal(c); check('Handflug gelingt ' + n, g.end === 'top' && g.clear > 0, [g.end, g.clear]); check('nahe am Vorbild ' + n, Math.abs(g.t - i.t) < 12, [g.t, i.t]); check('zu flach ' + n, flug(o, 3, 3).end === 'hit'); { const z = flug(o, 21, 21); check('zu steil bringt nichts ' + n, z.end === 'stall' || z.end === 'top' && z.t > g.t + 5, [z.end, z.t, g.t]); } }

// Übungsfragen: vier verschiedene Antworten, genau eine richtig
const R = P.rng(5); for (let i = 0; i < 1500; i++) { const q = P.makeQuestion(R, null, ''); check('Frage ' + q.q, q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.why && !/NaN|undefined|-\d/.test(q.a.join() + q.q + q.why), q.a); }

// Lektionen: Text, Tipp, Frage und bekannte Knöpfe
const S = { }, kt = v => Math.round(v) + ' kt', src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), hd = 'const fmt = n => Math.round(n).toLocaleString("en-US"), fm = n => fmt(n) + " m", kt = n => Math.round(n) + " kt", ft = m => fmt(m / FT) + " ft", clamp = P.clampN; const COL = {}, C = COL, LX = {}, LY = {};', pc = (fs.readFileSync(path.join(__dirname, 'js/50-anzeige.js'), 'utf8').match(/pc = [^;,]+(?:,[^;,]*\))?[^;,]*/) || ['pc = v => (v * 100).toFixed(1) + " %"'])[0];
const LS = new Function('P', 'FT', 'KT', `${hd} const ${pc}; ${src.slice(0, src.indexOf('let curLes'))}; return lessonItems;`)(P, FT, KT);
check('21 Lektionen', LS.length === 21, LS.length);
for (const l of LS) { const all = [l.t, l.s, l.b, l.x, l.q.q, ...l.q.a, l.q.why].join(' '); check('vollständig ' + l.t, l.set && l.acts.length && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0); check('Zahlen ' + l.t, !/NaN|undefined|null|Infinity/.test(all)); check('ohne Gedankenstrich ' + l.t, !/[\u2014]/.test(all)); for (const [a] of l.acts) check('Knopf ' + a, /^(t|c|v|v2|v12|f2|w1|gate|plane|ex|arrows|h|view|tab|noses):.+/.test(a)); }

// Die gebaute Seite ist auf dem Stand der Quellen
{ const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'); for (const f of fs.readdirSync(path.join(__dirname, 'js'))) check('gebaut ' + f, html.includes(fs.readFileSync(path.join(__dirname, 'js', f), 'utf8').trim().slice(0, 1500)), 'node best-climb/src/build.js'); }
console.log(`${ok} in Ordnung, ${bad} Fehler`); process.exit(bad ? 1 : 0);
