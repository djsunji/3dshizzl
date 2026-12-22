// Prüft die Rechnungen und die Lektionen ohne Browser: Ausbreitung, Warnungen (VAA, SIGMET, ASHTAM), Umweg, Triebwerk, beide Flüge,
// verstopfte Sonden, Aufbau der Lektionen und ihre Knöpfe.
// Aufruf: node vulkanasche/src/pruefen.js
const fs = require('fs'), path = require('path'), VA = require('./js/05-rechnen.js');
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('FEHLER', m); } };
/* Ausbreitung */
const maxAt = (id, t) => { const a = VA.AP[id]; let c = 0; for (let f = 2000; f < 40000; f += 2000) c = Math.max(c, VA.concAt(a[0], a[1], f, t)); return c; };
ok(VA.colour(6) === 'RED' && VA.colour(24) === 'RED', 'Anfangs rot'); ok(VA.colour(30) === 'ORANGE', 'Nach 25 h orange'); ok(VA.plumeFL(6) > 250 && VA.plumeFL(30) <= 250, 'Farbe passt zur Höhe der Säule');
ok(maxAt('CPH', 12) < 0.2 && maxAt('CPH', 30) > 2, 'Kopenhagen: erst frei, dann über 2 mg/m³');
ok(VA.concAt(...VA.AP.CPH, 30000, 24) > VA.concAt(...VA.AP.CPH, 10000, 24), 'Oben kommt die Asche zuerst nach Kopenhagen');
ok(maxAt('ATH', 48) < 0.2, 'Athen bleibt frei');
ok([0.1, 0.2, 2, 5, 10].map(VA.qvaOf).every((q, i, a) => !i || q !== a[i - 1]), 'QVA-Stufen 0.2, 2, 5, 10');
const go = [6, 24, 42].map(t => VA.traffic(t, 2).go); ok(go[0] > go[1] && go[1] > go[2], 'Offene Strecken nehmen ab ' + go);
ok(VA.traffic(36, 0.2).go < VA.traffic(36, 2).go && VA.traffic(36, 2).go <= VA.traffic(36, 5).go, 'Strengere Grenze, weniger Strecken');
/* Umweg Zürich – Oslo, wie in der Lektion */
{ const a = VA.reroute('ZRH', 'OSL', 350, 30, 2), b = VA.reroute('ZRH', 'OSL', 350, 30, 0.2), c = VA.reroute('ZRH', 'OSL', 350, 30, 5);
  ok(a.c0 > 2 && a.ok && a.off && a.L > a.L0 + 50, 'Umweg nötig und möglich'); ok(!b.ok, 'Bei 0.2 kein Weg'); ok(c.ok && !c.off, 'Bei 5 direkt'); }
/* Warnungen */
for (let t = 6; t <= 42; t += 6) {
  const v = VA.vaa(t), txt = v.map(x => x.join(': ')).join('\n'), s = VA.sigmet(t), a = VA.ashtam(t);
  ['+6 HR', '+12 HR', '+18 HR'].forEach(k => ok(txt.includes('FCST VA CLD ' + k), t + ' h VAA ' + k)); ok(txt.includes('EXER'), 'VAA als Übung'); ok(txt.includes('COLOUR CODE: ' + VA.colour(t)), t + ' h Farbe in der VAA');
  ok(/EXER/.test(s) && /EXERCISE/.test(a) && a.includes(VA.colour(t) + ' ALERT'), t + ' h SIGMET und ASHTAM');
  const m = s.match(/VALID (\d\d)(\d\d)\d\d\/(\d\d)(\d\d)\d\d/); const h = (m[3] - m[1]) * 24 + (m[4] - m[2]); ok(h > 0 && h <= 6, t + ' h SIGMET gilt ' + h + ' h');
  [0, 1, 2].forEach(b => { const H = VA.polyAt(t, b); if (H) ok(H.length >= 3 && H.length <= 8, t + ' h Vieleck ' + H.length); });
}
/* Triebwerk: Leerlauf bleibt unter dem Schmelzpunkt, Steigleistung verstopft */
ok(VA.t4(0) < VA.MELT && VA.t4(0.72) > VA.MELT && VA.t4(1) > VA.t4(0.72), 'Temperaturen vor der Turbine');
{ const lauf = thr => { const e = VA.E0(); for (let i = 0; i < 240; i++) VA.engStep(e, thr, 1, 0.25, false); return e; }, i = lauf(0), c = lauf(1); ok(c.g > i.g + 0.3, 'Glas ' + i.g.toFixed(2) + ' im Leerlauf, ' + c.g.toFixed(2) + ' bei Steigleistung'); ok(c.sm < i.sm, 'Pumpabstand'); }
/* Flüge */
{ const r = VA.run('turn'), z = r.R[r.R.length - 1], hd = Math.max(...r.R.map(q => Math.abs(q.hd))); ok(r.R.every(q => q.e[0].lit && q.e[1].lit), 'Umkehr: Triebwerke laufen'); ok(Math.abs(hd - 180) < 2, 'Umkehr um 180° ' + hd); ok(z.ash < 0.05 && z.ft < 35000, 'Umkehr endet tiefer in klarer Luft');
  const w = Math.max(...r.R.map(q => q.z)) - Math.min(...r.R.map(q => q.z)); ok(Math.abs(w / 1000 - 19) < 1, 'Umkehr rund 19 km breit ' + w); }
{ const r = VA.run('climb'), aus = r.R.filter(q => !q.e[0].lit && !q.e[1].lit), z = r.R[r.R.length - 1]; ok(aus.length > 0, 'Steigflug: beide Triebwerke fallen aus'); ok(z.e[0].lit && z.e[1].lit, 'Am Ende laufen beide'); const an = r.R.find(q => q.t > aus[aus.length - 1].t); ok(an.ft < 22100, 'Wiederanlassen unter FL220 ' + an.ft); }
/* Fahrtmesser */
const I = (w, ft) => VA.iasBlocked(w, 270, ft, 30000); ok(Math.abs(I('ok', 33000) - 270) < 1, 'frei'); ok(I('ram', 33000) === 0, 'Öffnung zu'); ok(I('both', 35000) > 275 && I('both', 28000) < 265, 'Öffnung und Ablauf zu: wie ein Höhenmesser'); ok(I('stat', 35000) < 265 && I('stat', 28000) > 275, 'Statisch zu: umgekehrt');
/* Lektionen */
const L = new Function(fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8').replace(/\nif \(typeof module[^\n]*/, '') + '\nreturn LESSONS;')(), st = fs.readFileSync(path.join(__dirname, 'js', '70-start.js'), 'utf8'), all = L.filter(l => !l.g);
const SET = new Set(['tab', 'view', 't', ...[...st.slice(st.indexOf('const SET'), st.indexOf('// Anlassen')).matchAll(/(?:^|[ ,{])(\w+): (?:\w+|\(\)) =>/g)].map(m => m[1])]), views = [...st.matchAll(/\['(\w+)', '[^']+', '[^']+'\]/g)].map(m => m[1]);
ok(all.length === 18, '18 Lektionen'); all.forEach(l => {
  ok(l.t && l.s && l.b && l.x && l.q, l.t + ' vollständig'); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && l.q.c >= 0 && l.q.c < 4, l.t + ' Frage'); ok(views.includes(l.set.view), l.t + ' Ansicht ' + l.set.view);
  l.acts.forEach(([a, b]) => { const [k, v] = a.split(':'); ok(SET.has(k) && b, l.t + ' Knopf ' + a); if (k === 'view') ok(views.includes(v), l.t + ' Ansicht ' + v); if (k === 't') ok(+v <= (l.set.scene === 'fly' ? VA.RUNS[l.set.run].T : VA.TEND), l.t + ' Zeit ' + v); });
});
console.log(fail ? fail + ' von ' + n + ' Prüfungen fehlgeschlagen' : 'Alle ' + n + ' Prüfungen in Ordnung'); process.exit(fail ? 1 : 0);
