// Prüft den Rechenkern und die Lektionen ohne Browser: node cockpit-design/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 20) console.log('FEHLER', t); } };
// Sicht über die Nase
let last = -1; for (let c = -10; c <= 6; c += 0.5) { const a = R.cutoff(c / 100); ok(a > last, 'Winkel wächst mit der Sitzhöhe ' + c); last = a; }
ok(R.cutoff(0) >= 17, 'mindestens 17° nach unten (AC 25.773-1)'); ok(R.segment(0, 366).ok, '3 s Boden bei 366 m am Augpunkt'); ok(!R.segment(-0.08, 366).ok, '8 cm zu tief reicht nicht');
for (let c = -10; c <= 6; c++) for (let v = 200; v <= 800; v += 10) { const s = R.segment(c / 100, v); ok(s.near > 0 && s.seg >= 0 && s.h > 30, 'Sichtstreifen ' + c + ' ' + v); ok(R.segment(c / 100, v + 10).seg >= s.seg, 'mehr Sicht, mehr Boden'); ok(R.segment((c + 1) / 100, v).near < s.near, 'höher sitzen, weniger verdeckt'); }
// Körpergrösse
for (let h = 158; h <= 190; h++) { const H = h / 100, e = R.eyeAt(H, true); ok(R.dist3(e, R.EYE) < 1e-9, 'Auge am Augpunkt bei ' + h); ok(R.armLen(H, false) > R.armLen(H, true), 'Fingerspitzen weiter als Griff'); const y = R.eyeAt(H, false)[1]; ok(h > 178 ? y > R.EYE[1] : h < 178 ? y < R.EYE[1] : true, 'ohne Verstellen stimmt die Augenhöhe nicht'); }
for (let x = 18.3; x <= 19; x += 0.05) for (let y = 3.9; y <= 4.6; y += 0.05) for (let z = -1; z <= 0.4; z += 0.1) { let p = 99; for (let h = 158; h <= 190; h += 4) { const r = R.reach(h / 100, true, [x, y, z], true); ok(r.lean === null || (r.lean >= 0 && r.lean <= R.FIG.lean), 'Neigung im Bereich'); const a = r.lean === null ? 60 : r.lean; ok(a <= p + 14, 'Grössere lehnen sich nicht viel weiter vor'); p = a; } }
// Blickwinkel, Höhenmesser
ok(R.look([R.EYE[0] + Math.cos(15 * R.D), R.EYE[1] - Math.sin(15 * R.D), R.EYE[2]]).a < 1e-4, 'Blicklinie 15° nach unten');
for (let a = 0; a < 50000; a += 20) { const h = R.hands(a); ok(h.h100 >= 0 && h.h100 < 360 && h.h1000 >= 0 && h.h1000 < 360 && h.h10000 < 360, 'Zeiger ' + a); }
// Pläne der Versuche
for (let s = 1; s <= 2000; s++) {
  for (const p of R.altPlan(s, 6)) { ok(p.a.length === 4 && new Set(p.a).size === 4 && p.a.includes(p.alt), 'vier verschiedene Höhen'); ok(p.a.every(a => a > 0 && a < 45000), 'Höhe im Bereich'); }
  const w = R.swPlan(s, 8); ok(w.some(x => x.want === 'gear') && w.some(x => x.want === 'flap') && w.some(x => x.flapLeft) && w.some(x => !x.flapLeft), 'Hebel wechseln');
  for (const m of ['match', 'cross', 'type']) { const L = R.levPlan(s, m); ok(L.length === (m === 'type' ? 12 : 8), 'Runden'); L.forEach((x, i) => ok(R.ORD[x.ord] && x.k >= 0 && x.k < 4 && (!i || L[i - 1].k !== x.k), 'Hebelplan')); }
  for (const q of R.chkPlan(s, 8)) { const lim = q.row === 3 ? 0.5 : 0.85; q.v.forEach((v, e) => v.forEach((x, r) => ok((x > (r === 3 ? 0.5 : 0.85)) === (e === q.e && r === q.row), 'genau eine Störung'))); ok(lim > 0, ''); }
  const d = R.darkPlan(s, 5, 34); ok(d.length === 5 && new Set(d).size === 5 && d.every(x => x >= 0 && x < 34), 'Lampen');
}
Object.values(R.ORD).forEach(o => ok([...o].sort().join() === '0,1,2,3', 'Reihenfolge vollständig')); R.WAYS.forEach(w => ok(w.a.length === 2 && w.c in w.a, w.k));
// Lektionen: Aufbau, Knöpfe, Fragen
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')(), I = L.filter(l => !l.g);
ok(I.length === 22, '22 Lektionen'); const KEYS = 'seat rvr stat fit to spot look mv col cvd quiet knob night shaped map alt chk tee view mode'.split(' ');
for (const l of I) { ok(l.t && l.s && l.b && l.x && l.set.mode, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && l.q.a[l.q.c], 'Frage ' + l.t); ok(/^<p>/.test(l.b) && (l.b.match(/<b>/g) || []).length === (l.b.match(/<\/b>/g) || []).length && (l.b.match(/<li/g) || []).length === (l.b.match(/<\/li>/g) || []).length, 'HTML ' + l.t); for (const [a, t] of l.acts) ok(KEYS.includes(a.split(':')[0]) && t, a); }
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
