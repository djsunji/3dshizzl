// Prüft Rechnung, Lehrsituationen, Lektionen und Übungsfälle ohne Browser. Aufruf: node wing-frost/src/pruefen.js
const fs = require('fs'), path = require('path'), W = require('./js/07-reif.js'), IDS = ['c172', 'pc24', 'a321'];
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e;
const F = (mm, L = 1, R = 1, part = 'full') => ({ mm, L, R, part }), T = (id, how, f) => W.takeoff({ id, how, f }), bank = r => Math.abs(r.s.phm);
/* ---------- Rauheit ---------- */
ok('NASA/NRC: 20 bis 30 % bei k/c 0.00005 bis 0.00023', near(W.loss(5e-5), 0.2, 0.02) && near(W.loss(2.3e-4), 0.3, 0.02)); ok('glatt heisst kein Verlust', W.loss(0) === 0 && W.loss(1e-6) < 0.01);
const MM = [0, 0.05, 0.1, 0.2, 0.4, 0.8, 1.5, 2];
for (const id of IDS) {
  MM.forEach((m, i) => { if (!i) return; const a = F(MM[i - 1]), b = F(m); ok(`${id} ${m} mm: mehr Verlust`, W.mean(id, b) >= W.mean(id, a)); ok(`${id} ${m} mm: kleinerer Abreisswinkel`, W.asOf(id, b) <= W.asOf(id, a)); ok(`${id} ${m} mm: höhere Überziehgeschwindigkeit`, W.vsKt(id, b) >= W.vsKt(id, a) - 0.01); });
  const A = W.AC[id], vs = W.vsKt(id, F(0)), v = p => W.mean(id, F(0.4, 1, 1, p)); ok(id + ': saubere Reserve bei V2', A.v2 / vs > 1.1 && A.v2 / vs < 1.35); ok(id + ': Warnung vor dem sauberen Abreissen', W.warnA(id) < W.cf(id).as - 3);
  ok(id + ': Nase zählt am meisten', v('full') > v('le') && v('le') > v('smooth') && v('smooth') > v('aft') && v('aft') > 0); const s = W.strips(id); ok(id + ': Spitze empfindlicher als Wurzel', W.rough(id, F(0.1), s.length - 1, 1) >= W.rough(id, F(0.1), 0, 1));
  for (const how of ['normal', 'pull', 'low', 'fast']) { const r = T(id, how, F(0)); ok(`${id} ${how}: sauber steigt weg`, r.res === 'ok' && !r.e('stall') && bank(r) < 3); }
}
ok('kleine Flügel leiden mehr', W.mean('c172', F(0.4)) > W.mean('a321', F(0.4)) && W.mean('pc24', F(0.4)) > W.mean('a321', F(0.4))); ok('Text: rund 30 % bei 0.4 mm', near(W.mean('c172', F(0.4)), 0.3, 0.03));
ok('Text: Warnung liegt über dem Abreisswinkel mit Reif', W.asOf('c172', F(0.2)) < W.warnA('c172')); ok('Text: 25 % weniger gibt 15 % mehr Fahrt', near(1 / Math.sqrt(0.75), 1.15, 0.01) && near(1 - 1 / 1.13 ** 2, 0.22, 0.01));
/* ---------- Start ---------- */
{ const r = T('c172', 'pull', F(0.2, 1, 0.93)), w = r.e('warn'), s = r.e('stall') || r.e('stallG'); ok('Cessna 0.2 mm: hebt ab und sinkt zurück', r.lift && r.res === 'back' && r.s.hmax < 2); ok('Text: Warnung kommt nach dem Abreissen', s && (!w || w.t > s.t)); }
{ const r = T('pc24', 'normal', F(0.15, 1, 0.3)), q = T('pc24', 'normal', F(0.15, 0.3, 1)); ok('PC-24 links mehr: rollt links auf die Spitze', r.res === 'tip' && r.s.phm < -20); ok('PC-24 rechts mehr: rollt rechts', q.res === 'tip' && q.s.phm > 20); }
{ const a = T('a321', 'normal', F(0.2, 1, 0.93)), b = T('a321', 'pull', F(0.2, 1, 0.93)); ok('A321neo: ziehen macht es schlimmer', a.res === 'ok' && b.res !== 'ok' && bank(b) > bank(a) + 10); }
ok('Birmingham-Bild: Flügel fällt nach links', (r => r.res === 'tip' && r.s.phm < -20)(T('pc24', 'normal', F(0.15, 1, 0.6)))); ok('Text: A321neo 0.1 mm steigt, 0.4 mm nicht', T('a321', 'normal', F(0.1, 1, 0.93)).res === 'ok' && T('a321', 'normal', F(0.4, 1, 0.93)).res !== 'ok');
ok('Text: 0.2 mm gelingen beide Tricks', ['fast', 'low'].every(h => T('c172', h, F(0.2)).res === 'ok')); ok('Text: 0.8 mm gelingt keiner', ['normal', 'fast', 'low', 'pull'].every(h => T('c172', h, F(0.8)).res !== 'ok'));
/* ---------- Lektionen und Übung ---------- */
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), src = rd('js/60-lektionen.js'), start = rd('js/70-start.js'), page = rd('page.html'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('for (const l of LESSONS)')) + 'return LESSONS;')().filter(l => !l.g);
const keys = [...src.matchAll(/k === '(\w+)'\)/g)].map(m => m[1]), lists = new Function(start.match(/const VLIST = (\{.*?\}),/)[0].slice(0, -1) + ';return VLIST;')(), lab = start.slice(start.indexOf('Schilder')), VAL = { ac: IDS, how: ['normal', 'pull', 'low', 'fast'], part: Object.keys(W.PART), grain: ['frost', 'salt', 'p80', 'p40'], LR: ['both', 'left', 'right'] }, NUM = ['mm', 'aoa', 'bot', 'wipe', 'map', 'play', 'new'];
ok('Anzahl Lektionen', L.length === 23); ok('Zahl im Seitenkopf', page.includes('23 short lessons')); ok('Titel eindeutig', new Set(L.map(l => l.t)).size === L.length);
for (const l of L) {
  ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); ok(l.t + ': Text in Watch und Try it', /^<p>/.test(l.b) && /<ul>|<table/.test(l.b)); ok(l.t + ': kein Gedankenstrich', !/[—–]/.test(JSON.stringify(l))); ok(l.t + ': Ansicht', lists[l.set.place].includes(l.set.view)); ok(l.t + ': Knöpfe', l.acts.length >= 4);
  for (const [a] of l.acts) { const [k, v] = a.split(':'); ok(l.t + ': Knopf ' + a, k === 'view' ? lists[l.set.place].includes(v) : k === 'tab' ? page.includes(`data-tab="${v}"`) : VAL[k] ? VAL[k].includes(v) : NUM.includes(k) && !isNaN(+v)); }
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], keys.includes(m[1])); for (const s of l.labels) ok(l.t + ': Schild ' + s, lab.includes(`'${s}'`));
}
const us = rd('js/66-uebung.js'), P = new Function(us.slice(us.indexOf('const PRAC'), us.indexOf('const PQ')) + 'return PRAC;')(); ok('acht Fälle, beide Antworten kommen vor', P.length === 8 && P.some(p => p.go) && P.some(p => !p.go));
for (const p of P) { ok(p.n + ': Fall', lists.look.includes(p.set.view) && IDS.includes(p.set.ac) && [0, 1].includes(p.go) && p.w && p.q && !/[—–]/.test(p.q + p.w)); ok(p.n + ': Go nur mit sauberer Oberseite', !p.go || p.set.mm === 0); }
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
