// Prüft Rechenkern, Abläufe, Regeln, Fragen und Lektionen: node lithium-battery/src/pruefen.js
const fs = require('fs'), path = require('path'), L = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`);

// Zellen
const sim = (dev, soc, trig, acts) => L.sim({ dev, soc, trig, acts });
for (const d in L.DEV) for (const g of ['short', 'crush', 'over']) for (const s of [0.1, 0.3, 0.6, 1]) {
  const r = sim(d, s, g), id = `${d} ${g} ${s}`; ok(r.S.every(q => q.T.every(v => isFinite(v) && v >= 23.9 && v < 1000)), id + ' Temperaturen'); ok(r.S.every(q => q.sm >= 0 && q.fl >= 0), id + ' Rauch');
  const o = r.on.filter(v => v !== null); ok(o.every((v, i) => !i || v > o[i - 1]), id + ' Reihenfolge'); if (r.lost) ok(r.tm > 170, id + ' heiss');
}
for (const d of ['bank', 'laptop', 'tablet']) {
  const N = L.DEV[d].cells, k = a => sim(d, 1, 'crush', a).lost; eq(k([]), N, d + ' ohne Hilfe'); eq(k([[10, 'halon']]), N, d + ' nur Halon'); eq(k([[10, 'halon'], [18, 'water']]), 1, d + ' Halon und Wasser'); eq(k([[10, 'ice']]), N, d + ' Eis'); eq(k([[10, 'cover']]), N, d + ' zugedeckt'); eq(k([[10, 'dunk']]), 1, d + ' unter Wasser');
  ok(sim(d, 1, 'crush', [[10, 'ice']]).end < sim(d, 1, 'crush').end, d + ' Eis macht es schneller');
}
ok(sim('bank', 1, 'crush', [[10, 'glass']]).lost > 1, 'ein Glas reicht nicht'); eq(sim('bank', 0.3, 'crush').lost, 1, '30 %'); eq(sim('bank', 0.6, 'crush').lost, 1, '60 %'); ok(sim('bank', 0.3, 'crush').tm < sim('bank', 1, 'crush').tm - 200, 'Ladung und Hitze');
ok(sim('bank', 1, 'crush', [[10, 'halon']]).at(13).fl < 0.2 && sim('bank', 1, 'crush').at(13).fl > 0.5, 'Halon löscht Flammen');

// Abläufe
for (const sc of ['cab', 'deck']) {
  const Q = L.listOf(sc), K = Q.map(q => q.k); eq(new Set(K).size, K.length, sc + ' Namen'); ok(L.TRAPS[sc].every(t => !K.includes(t.k) && t.w), sc + ' Fallen');
  for (const q of Q) { ok(q.need.every(x => K.indexOf(x) >= 0 && K.indexOf(x) < K.indexOf(q.k)), q.k + ' Vorbedingung'); if (q.need.length) ok(/\w/.test(L.early(sc, [], q.k) || ''), sc + ' ' + q.k + ' Begründung'); eq(L.early(sc, K, q.k), null, q.k + ' frei'); for (const m of q.need) ok(L.early(sc, K.filter(x => x !== m), q.k), sc + ' ' + q.k + ' ohne ' + m + ' begründet'); }
  for (const late of [0, 60]) { const st = L.plan(sc, late); for (const q of Q) for (const m of q.need) ok(st[q.k] >= st[m] + Q.find(x => x.k === m).d, `${sc} ${q.k} nach ${m}`); for (const a of Q) for (const b of Q) if (a.k < b.k && a.who === b.who) ok(st[a.k] + a.d <= st[b.k] || st[b.k] + b.d <= st[a.k], `${sc} ${a.k}/${b.k} zugleich`); }
  // zufällige zulässige Reihenfolgen, wie im Übungsteil
  for (let s = 1; s <= 60; s++) { let x = s * 7919, now = L.T0; const st = {}, done = []; while (done.length < K.length) { const F = K.filter(k => !done.includes(k) && !L.early(sc, done, k)); ok(F.length > 0, sc + ' Sackgasse'); if (!F.length) break; x = (x * 48271) % 2147483647; const k = F[x % F.length]; st[k] = L.startFor(sc, st, k, now); done.push(k); now = Math.max(now, Math.min(st[k], now + 6)); }
    for (const q of Q) for (const m of q.need) ok(st[q.k] >= st[m] + Q.find(z => z.k === m).d - 1e-9, `${sc} Zufall ${s} ${q.k}`); const r = L.scene({ sc, place: 'bin', st }); ok(r.all && isFinite(r.end) && r.B.lost >= 1, sc + ' Zufall Ergebnis'); }
}
const sc = o => L.scene(Object.assign({ st: L.plan(o.sc, o.late || 0) }, o)); ok(sc({ sc: 'cab', place: 'bin' }).B.lost < sc({ sc: 'cab', place: 'bin', no: 'water' }).B.lost, 'Wasser rettet Zellen'); eq(L.scene({ sc: 'cab', place: 'bin', st: {} }).B.lost, 4, 'niemand hilft');
eq(sc({ sc: 'deck' }).air(200).dose < 0.02, true, 'Maske sofort'); ok(sc({ sc: 'deck', late: 60 }).air(200).dose > 0.25, 'Maske spät'); { const r = sc({ sc: 'cab', place: 'seat' }), st = r.st; ok(Math.abs(r.clk(st.wait + L.WAIT) - r.clk(st.wait) - 600) < 1e-6, '10 Minuten Warten'); }

// Regeln
const R = (i, w, p, c) => L.rule(i, w, p, c).v; [['bank', 74, 'cabin', 2, 'ok'], ['bank', 74, 'cabin', 3, 'no'], ['bank', 111, 'cabin', 1, 'no'], ['bank', 37, 'hold', 1, 'no'], ['spare', 150, 'cabin', 2, 'ask'], ['spare', 150, 'cabin', 3, 'no'], ['spare', 74, 'hold', 1, 'no'], ['dev', 60, 'hold', 1, 'ok'], ['dev', 130, 'cabin', 1, 'ask'], ['dev', 161, 'cabin', 1, 'no'], ['ride', 280, 'hold', 1, 'no'], ['ecig', 2, 'hold', 1, 'no'], ['ecig', 2, 'cabin', 1, 'ok']].forEach(a => eq(R(...a), a[4], 'Regel ' + a.slice(0, 4).join(' ')));
eq(L.wh(20000, 3.7), 74, '74 Wh');

// Fragen und Lektionen
eq(new Set(L.QBANK.map(q => q.q)).size, L.QBANK.length, 'Fragen verschieden'); L.QBANK.forEach(q => { eq(new Set(q.a).size, 4, q.q); ok(q.why, q.q + ' Begründung'); });
{ let s = 5; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 300; i++) { const q = L.question(rnd, i % 2 ? 'deck' : null, ''); ok(q.a[q.c] === L.QBANK.find(z => z.q === q.q).a[0], 'Mischen'); } }
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), A = new Function('LB', src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')(L), Z = A.filter(l => l.t); eq(Z.length, 25, 'Zahl der Lektionen');
Z.forEach((l, i) => { const id = 'Lektion ' + (i + 1); ok(l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why && new Set(l.q.a).size === 4, id + ' Frage'); ok(l.x && l.b && l.s && l.labels.length, id + ' Texte'); ok(l.acts.length >= 3, id + ' Knöpfe'); ok(!/undefined|NaN|—|–\s/.test(l.b + l.x), id + ' Zeichen'); for (const g of ['p', 'ul', 'li', 'b', 'table', 'tr', 'td']) eq((l.b.match(new RegExp('<' + g + '[ >]', 'g')) || []).length, (l.b.match(new RegExp('</' + g + '>', 'g')) || []).length, id + ' ' + g);
  for (const [a, t] of l.acts) { ok(t && /^(tab|view|t|at|mix|dev|soc|trig|no|late|plan|item|w|where|cnt):/.test(a), id + ' Knopf ' + a); if (/^at:/.test(a)) ok(L.listOf(l.set.mode).some(q => q.k === a.slice(3)), id + ' Schritt ' + a); } });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
