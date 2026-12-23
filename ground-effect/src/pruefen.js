// Prüft Rechnung, Lehrsituationen und Lektionen ohne Browser. Aufruf: node ground-effect/src/pruefen.js
const fs = require('fs'), path = require('path'), G = require('./js/06-bodenflug.js'), IDS = ['c172', 'da42', 'a321'];
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e;
const hAt = (id, q) => q * G.R.AC[id].b - G.SET[id].fl - G.SET[id].zw;   // Radhöhe für eine Flügelhöhe in Spannweiten
/* ---------- Bodeneffekt je Flugzeug ---------- */
for (const id of IDS) {
  const e = h => G.eff(id, h), N = G.NO(id), A = G.AC[id], H = [0, 0.3, 1, 2, 4, 8, 15, 30, 60].map(e);
  H.forEach((v, i) => { if (!i) return; const p = H[i - 1]; ok(id + ': höher heisst mehr induzierter Widerstand', v.kd >= p.kd - 1e-9); ok(id + ': höher heisst weniger Auftriebsgewinn', v.ka <= p.ka + 1e-9); ok(id + ': höher heisst mehr Abwind am Leitwerk', v.td >= p.td - 1e-9); });
  ok(id + ': eine Spannweite', near(e(hAt(id, 1)).kd, 0.986, 0.025)); ok(id + ': ¼ Spannweite', near(e(hAt(id, 0.25)).kd, 0.765, 0.04)); ok(id + ': 1/10 Spannweite', near(G.table(id).L.find(q => q.q === 0.1).kd, 0.524, 0.05));
  ok(id + ': in freier Luft alles 1', N.kd === 1 && N.ka === 1); ok(id + ': Abwind am Leitwerk nach unten', N.td > 0.5);
  for (const k of ['full', 'to']) { const c = A.conf[k], g = e(0.3), s0 = G.stallA(c, N), s1 = G.stallA(c, g); ok(id + k + ': Abreisswinkel am Boden kleiner', s1 < s0 - 0.4 && s1 > s0 - 3.5); ok(id + k + ': mehr Auftrieb bei gleichem Winkel', G.cl(A, c, 5, g) > G.cl(A, c, 5, N) * 1.02);
    const v = G.stallKt(id, k, A.m, N) * 1.25, a = G.drag(id, k, A.m, v, g), b = G.drag(id, k, A.m, v, N); ok(id + k + ': gleicher Auftrieb, weniger Winkel und Widerstand', a.al < b.al && a.di < b.di && a.d < b.d); ok(id + k + ': übriger Widerstand gleich', near(a.dp / b.dp, 1, 0.08)); }
  ok(id + ': Anzeige zu tief', G.iasErr(A.vref, e(0.3)) < 0 && G.altErr(A.vref, e(0.3)) < 0 && Math.abs(G.iasErr(A.vref, N)) < 1e-9); ok(id + ': VREF über 1.2 Vs', A.vref > 1.2 * G.stallKt(id, 'full', A.mL, N) * 0.95);
}
ok('Tiefdecker näher am Boden als Hochdecker', near(G.hb('c172', 0.3), 0.2, 0.02) && near(G.hb('da42', 0.3), 0.1, 0.02)); { const l = id => 1 - G.eff(id, 0.5).td / G.NO(id).td, a = id => (G.NO(id).td - G.eff(id, 0.5).td); ok('T-Leitwerk verliert weniger Abwind', l('da42') < l('c172') && a('da42') < a('c172')); }
/* ---------- Landung ---------- */
const flo = r => r.td.x - r.e('float').x;
for (const id of IDS) { let last = 0; for (const dv of [0, 5, 10, 15]) { const a = G.land({ id, dv, ge: 1 }), b = G.land({ id, dv, ge: 0 }); ok(`${id} +${dv}: schwebt weiter als ohne Bodeneffekt`, a.td.x > b.td.x && flo(a) > flo(b)); ok(`${id} +${dv}: weich auf den Haupträdern`, a.td.fpm < 200 && a.td.th > 3); ok(`${id} +${dv}: mehr Fahrt, längere Strecke`, a.td.x > last + 30); ok(`${id} +${dv}: steht`, a.s.V < 1 && a.s.x > a.td.x); last = a.td.x; }
  const p = G.land({ id, dv: 15, push: 1 }); ok(id + ': gedrückt setzt früher und flach auf', p.td.x < last && p.td.th < 3.5); }
{ const x = (id, dv) => G.land({ id, dv }).td.x; ok('Text: 5 kt kosten die Cessna rund 70 m', near(x('c172', 5) - x('c172', 0), 70, 8)); ok('Text: 5 kt kosten den A321neo rund 190 m', near(x('a321', 5) - x('a321', 0), 190, 12)); ok('Text: Bugrad zuerst', G.land({ id: 'c172', dv: 15, push: 1 }).td.th < 0); }
/* ---------- Start ---------- */
const T = o => G.takeoff(o);
for (const id of IDS) for (const how of ['normal', 'early', 'soft']) { const a = T({ id, how, ge: 1 }), b = T({ id, how, ge: 0 }); ok(`${id} ${how}: hebt mit Bodeneffekt früher ab`, a.lift.x < b.lift.x && a.lift.kt <= b.lift.kt + 0.5); ok(`${id} ${how}: kühl auf Meereshöhe frei`, !a.e('trees')); }
{ const e = T({ how: 'early', hot: 1 }), m = T({ how: 'normal', hot: 1 }), s = T({ how: 'soft', hot: 1, soft: 1 }), g = e.tr.filter(p => p.t > e.lift.t + 8);
  ok('zu früh: bleibt unten hängen und trifft die Bäume', e.e('trees') && e.s.hmax < 10); ok('Text: Fahrt bleibt nahe 50 kt', g.every(p => near(p.kt, 50, 3))); ok('Text: hebt bei rund 52 kt ab', near(e.lift.kt, 52, 1.5)); ok('normal kommt knapp frei', !m.e('trees') && G.reach(m, 15) < 1800);
  ok('weich und heiss: nur tief beschleunigen kommt frei', !s.e('trees') && T({ how: 'early', hot: 1, soft: 1 }).e('trees') && T({ how: 'normal', hot: 1, soft: 1 }).e('trees')); ok('Text: steigt ab 63 kt', near(s.e('climb').kt, 63, 1)); ok('tief beschleunigen: bleibt unter 2 m', s.tr.filter(p => p.t > s.lift.t && p.t < s.e('climb').t).every(p => p.h < 2)); }
/* ---------- Lektionen ---------- */
const rd = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = rd('60-lektionen.js'), start = rd('70-start.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('for (const l of LESSONS)')) + 'return LESSONS;')().filter(l => !l.g);
const keys = [...src.matchAll(/k === '(\w+)'\)/g)].map(m => m[1]), ACT = ['tab', 'view', 'play', 'new', 'ac', 'how', 'hw', 'dv', 'push', 'hot', 'soft', 'fdv', 'sheet', 'strands', 'flow', 'mirror', 'force', 'tail', 'zone', 'ghost'], lists = new Function(start.match(/const VLIST = .*?;\n/)[0] + 'return VLIST;')(), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
ok('Anzahl Lektionen', L.length === 22); ok('Zahl im Seitenkopf', page.includes('22 short lessons'));
for (const l of L) {
  ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); ok(l.t + ': Text in Watch und Try it', /^<p>/.test(l.b) && /<ul>|<table/.test(l.b)); ok(l.t + ': kein Gedankenstrich', !/[—–]/.test(JSON.stringify(l))); ok(l.t + ': Ansicht', lists[l.set.place].includes(l.set.view));
  ok(l.t + ': Knöpfe', l.acts.length >= 4 && l.acts.every(a => ACT.includes(a[0].split(':')[0]))); for (const a of l.acts) { const [k, v] = a[0].split(':'); if (k === 'view') ok(l.t + ': Knopf ' + a[0], lists[l.set.place].includes(v)); if (k === 'tab') ok(l.t + ': Reiter ' + v, page.includes(`data-panel="${v}"`)); if (k === 'ac') ok(l.t + ': Flugzeug ' + v, IDS.includes(v)); }
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], keys.includes(m[1])); for (const s of l.labels) ok(l.t + ': Schild ' + s, start.includes(`'${s}'`));
}
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
