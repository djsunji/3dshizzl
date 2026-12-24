// Prüft den Rechenkern und die Lektionen ohne Browser: node sterile-cockpit/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 20) console.log('FEHLER', t); } };
// Rollweg: keine Sprünge, Ende auf der Pistenmitte in Startrichtung
let q = R.route(0); for (let s = 0.5; s <= R.LTAX; s += 0.5) { const p = R.route(s); ok(Math.hypot(p.x - q.x, p.z - q.z) < 0.52 && p.h >= q.h - 1e-9 && p.h - q.h < 0.04, 'Rollweg ' + s); q = p; }
q = R.route(R.LTAX); ok(Math.abs(q.z) < 1e-6 && Math.abs(q.h - 2 * Math.PI) < 1e-6, 'Startposition');
// Abläufe: Zeiten steigen, jede Störung hat die richtige Folge
const plan = (P, t) => { ok(P.end > 5 && P.ev.length > 3, t); P.ev.forEach((e, i) => { ok((e.s ? e.w : e.h || e.mv || e.r || e.l) && e.t >= 0 && e.t <= P.end, t + ' Satz ' + i); if (i) ok(e.t >= P.ev[i - 1].t - 1e-9, t + ' Reihenfolge ' + i); }); P.items.forEach(i => ok(i.n && i.t <= P.end, t + ' Punkt')); for (let s = 0; s <= P.end; s += 0.5) { const a = R.stateAt(P, s); ok(a && a.s && a.mv, t + ' Zustand ' + s); } };
for (let at = -1; at < 6; at++) for (const how of ['on', 'mark', 'again']) for (const horn of [false, true]) {
  const P = R.planOf({ kind: 'int', at, how, horn }), t = `int ${at} ${how} ${horn}`; plan(P, t); const skip = P.items.filter(i => i.st === 'skip'), okI = P.items.filter(i => i.st === 'ok');
  if (at >= 0 && how === 'on') ok(skip.length === 1 && skip[0].k === R.LIST[at] && okI.length === 5, t + ' genau ein Punkt fehlt'); else ok(!skip.length && okI.length === 6, t + ' alles erledigt');
  ok(!!P.warn === (at === 0 && how === 'on' && horn), t + ' Warnung nur ohne Klappen'); ok(!!P.warn !== !!P.run, t + ' Warnung oder Startlauf');
}
for (const id of ['clt', 'dtw', 'dfw', 'mad']) plan(R.planOf({ kind: 'case', id }), id); for (const sty of ['flow', 'do', 'abn']) plan(R.planOf({ kind: 'list', sty }), sty);
for (const id of ['dtw', 'dfw', 'mad']) { const P = R.planOf({ kind: 'case', id }); ok(!P.flapSet && !P.warn && P.items.every(i => i.st !== 'ok'), id + ' ohne Klappen, ohne Warnung'); }
// Charlotte: Höhe fällt, am Ende unter dem erlaubten Wert
{ const P = R.planOf({ kind: 'case', id: 'clt' }); let h = 1e9; for (let t = 0; t <= P.end; t += 0.5) { const v = R.cltH(t); ok(v <= h + 1e-6, 'Sinkflug ' + t); h = v; } ok(h < 60 && R.cltH(P.end) < R.cltFloor(P.end), 'zu tief'); }
// Sterile Zeit: kritische Phasen und Rollen immer, Reiseflug nie, sonst unter 10 000 ft
const crit = ['Take-off run', 'Take-off flight path', 'Final approach', 'Landing roll'];
for (const low of [false, true]) for (let u = 0; u <= 1; u += 0.001) { const f = R.prof(u, low), t = `Profil ${low} ${u.toFixed(3)} ${f.ph}`; ok(f.critical === crit.includes(f.ph), t); if (f.critical || /^Taxi/.test(f.ph)) ok(f.sterile, t); if (f.ph === 'Cruise' || f.ph === 'Parked') ok(!f.sterile, t); if (/Climb|Descent/.test(f.ph)) if (Math.abs(f.h - 10000) > 0.01) ok(f.sterile === (f.h < 10000), t + f.h); ok(f.h >= 0 && f.h <= 35000, t); }
R.CALLS.forEach((c, i) => { ok(c.s && c.why && c.u > 0 && c.u < 1 && (R.prof(c.u, false).sterile || (R.prof(c.u, false).ph === 'Cruise' && c.go)), 'Anruf ' + i); if (i) ok(c.u > R.CALLS[i - 1].u, 'Anrufe in Reihenfolge'); }); ok(R.CALLS.length === 8 && R.CALLS.some(c => c.go) && R.CALLS.some(c => !c.go), 'acht Anrufe');
// Versuche
for (let s = 1; s <= 3000; s++) {
  const P = R.runPlan(s); ok(new Set(P.list).size === 8 && P.cut[0] < P.cut[1] && P.cut[1] < 8 && new Set(P.talk).size === 4, 'Listenplan ' + s); ok(R.runScore(P.list, P.list, P.cut).ok && R.runScore(P.list, P.list, P.cut).lost === 0, 'fehlerfrei ' + s);
  const T = P.list.filter((_, i) => i !== P.cut[0]), z = R.runScore(P.list, T, P.cut); ok(!z.ok && z.miss.length === 1 && z.miss[0] === P.list[P.cut[0]] && z.lost >= 1, 'ausgelassen ' + s);
  const L = R.lookPlan(s); ok(L.length === 10 && L.filter(x => x.bad).length === 2 && L.slice(0, 4).every(x => !x.bad) && L.every((x, i) => (x.is !== R.ITEM[x.k].a) === x.bad && (!i || x.k !== L[i - 1].k)), 'Hinsehen ' + s);
}
R.TALK.forEach(c => ok(c.w && c.s && c.q && c.a.length === 3 && new Set(c.a).size === 3, 'Funkruf'));
// Studien: Summen aus dem Bericht
ok(R.DEV.reduce((a, d) => a + d[1], 0) === 194, '194 Abweichungen'); ok(R.ASRS.reduce((a, d) => a + d[1], 0) === 100, 'ASRS 100 %'); ok(R.RESU.map(d => d[1]).join() === '0.48,0.65,0.65,0.88,0.9' || R.RESU.every(d => d[1] > 0.4 && d[1] < 1), 'Rückkehr');
// Lektionen: Aufbau, Knöpfe, Fragen
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')(), I = L.filter(l => !l.g);
ok(I.length === 21, '21 Lektionen'); const KEYS = 'mode view seek pos low card d at how horn id sty mark'.split(' '), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
for (const l of I) { ok(l.t && l.s && l.b && l.x && l.set.mode, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && l.q.a[l.q.c], 'Frage ' + l.t); const cnt = r => (l.b.match(r) || []).length; ok(/^<p>/.test(l.b) && cnt(/<b>/g) === cnt(/<\/b>/g) && cnt(/<li/g) === cnt(/<\/li>/g) && cnt(/<ul/g) === cnt(/<\/ul>/g), 'HTML ' + l.t); ok(!/—/.test(JSON.stringify(l)), 'Gedankenstrich ' + l.t); for (const [a, t] of l.acts) ok(KEYS.includes(a.split(':')[0]) && t, a); }
for (const a of page.matchAll(/data-act="([^"]+)"/g)) ok(KEYS.includes(a[1].split(':')[0]), 'Menü ' + a[1]);
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
