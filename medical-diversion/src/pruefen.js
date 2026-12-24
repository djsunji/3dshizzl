// Prüft Rechenkern, Ablauf, Ausweichplätze, Fragen und Lektionen: node medical-diversion/src/pruefen.js
const fs = require('fs'), path = require('path'), M = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`);

// Überleben: mehr Zeit nie besser, Massage hilft immer
for (let t = 1; t <= 20; t++) { ok(M.curve(t, null) <= M.curve(t - 1, null), 'Kurve fällt ' + t); ok(M.curve(t, 1) >= M.curve(t, null), 'Massage hilft ' + t); }

// Ablauf in der Kabine
const Q = M.STEPS, K = Q.map(q => q.k); eq(new Set(K).size, K.length, 'Namen'); ok(M.TRAPS.every(t => !K.includes(t.k) && t.w), 'Fallen');
for (const q of Q) { ok(q.need.every(x => K.includes(x)), q.k + ' Vorbedingung'); eq(M.early(K, q.k), '', q.k + ' frei'); for (const m of q.need) ok(M.early(K.filter(x => x !== m), q.k), q.k + ' ohne ' + m + ' begründet'); }
const free = st => { for (const a of Q) for (const b of Q) if (a.k < b.k && st[a.k] !== undefined && st[b.k] !== undefined && (a.who === b.who || a.also === b.who || a.who === b.also)) ok(st[a.k] + a.d <= st[b.k] + 1e-9 || st[b.k] + b.d <= st[a.k] + 1e-9, `${a.k}/${b.k} zugleich`); };
for (const o of [{}, { late: 60 }, { skip: 'aed' }, { late: 20 }]) { const st = M.plan(o), r = M.arrest(st); free(st); ok(r.cpr < r.shock, 'erst Massage'); eq(r.all, !o.skip, 'alles da'); ok(isFinite(r.end) && r.end > 40, 'Ende'); if (!o.skip) { ok(r.shock < st.land, 'Schock vor der Landung'); ok(!r.press(r.shock) && r.press(r.shock + 2) && !r.press(r.rosc + 1), 'Hände weg beim Schock'); eq(r.rhythm(r.rosc + 1), 'sinus', 'Puls'); } }
{ const a = M.arrest(M.plan({})); ok(a.clk(a.cpr) < 120 && a.clk(a.shock) < 180, 'Schock vor 3 min'); }
for (let s = 1; s <= 120; s++) { let x = s * 7919, now = M.T0; const st = {}, done = []; while (done.length < K.length) { const F = K.filter(k => !done.includes(k) && !M.early(done, k)); ok(F.length > 0, 'Sackgasse'); if (!F.length) break; x = (x * 48271) % 2147483647; const k = F[x % F.length]; st[k] = M.startFor(st, k, now); done.push(k); now = Math.max(now, Math.min(st[k], now + 6)); } free(st); const r = M.arrest(st); ok(r.all && r.cpr < r.shock && r.shock < r.land, 'Zufall ' + s); }

// Flug und Ausweichplätze
ok(Math.abs(M.DIST - 931) < 5 && M.TOT > 130 && M.TOT < 160, 'Strecke'); eq(M.ALT.length, 13, 'Plätze');
for (let m = 10; m <= 120; m += 5) for (const day in M.DAY) for (const cs of ['heart', 'stroke', 'arrest']) {
  const L = M.rank(m, cs, day), b = L[0], id = `${m} ${day} ${cs}`; ok(L.length >= 12 && !b.bad, id + ' hat einen Platz'); ok(L.every(r => isFinite(r.total) && r.fly > 8 && r.fly < 150 && r.track >= r.d - 1e-9), id + ' Werte'); ok(M.judge(b.k, m, cs, day).ok, id + ' bester ist gut'); for (const r of L.filter(r => r.bad)) ok(!M.judge(r.k, m, cs, day).ok, id + ' ' + r.k + ' ungeeignet'); for (const c of ['faint', 'infect', 'dead']) { ok(M.judge('LPPT', m, c, day).ok && !M.judge('LFBO', m, c, day).ok, id + ' weiterfliegen'); }
}
{ const f = k => M.divert(k, 60, 'arrest', 'clear').fly; ok(Math.abs(f('LFBO') - f('LFBD')) < 1.5 && f('LFBO') > 20 && f('LFBO') < 24, 'nah ist nicht schneller'); ok(M.mass(20) > M.MLW && M.mass(60) < M.MLW, 'Übergewicht'); eq(M.rank(60, 'heart', 'fog')[0].k, 'LFLC', 'Nebel'); eq(M.rank(60, 'arrest', 'clear')[0].k, 'LFBO', 'klar'); eq(M.rank(75, 'heart', 'clear')[0].k, 'LEBB', 'Bilbao'); ok(M.divert('LESO', 75, 'heart', 'clear').bad === 'short', 'San Sebastian'); }
M.DECK.forEach((q, i) => ok(q.x && q.d > 5 && (!i || q.t >= M.DECK[i - 1].t + M.DECK[i - 1].d), 'Cockpit ' + q.n)); ok(M.DECKEND > M.DECK[6].t + M.DECK[6].d, 'Cockpit Ende'); eq(M.PAN.length, 7, 'PAN PAN'); for (const r of ['sinus', 'fast', 'slow', 'st', 'vf', 'flat']) for (let t = 0; t < 5; t += 0.01) ok(Math.abs(M.ecg(r, t)) < 1.5, 'EKG ' + r);

// Fragen und Lektionen
eq(new Set(M.QBANK.map(q => q.q)).size, M.QBANK.length, 'Fragen verschieden'); M.QBANK.forEach(q => { eq(new Set(q.a).size, 4, q.q); ok(q.why && q.q, q.q); });
{ let s = 5; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 300; i++) { const q = M.question(rnd, i % 2 ? 'deck' : null, ''); ok(q.a[q.c] === M.QBANK.find(z => z.q === q.q).a[0], 'Mischen'); } }
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), A = new Function('MD', 'clamp', src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')(M, M.clamp), Z = A.filter(l => l.t); eq(Z.length, 25, 'Zahl der Lektionen');
Z.forEach((l, i) => { const id = 'Lektion ' + (i + 1), h = l.b + (l.w || ''); ok(l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why && new Set(l.q.a).size === 4, id + ' Frage'); ok(l.x && l.b && l.s && l.labels.length, id + ' Texte'); ok(l.acts.length >= 3, id + ' Knöpfe'); ok(!/undefined|NaN|—|–\s/.test(h + l.x), id + ' Zeichen'); for (const g of ['p', 'ul', 'li', 'b', 'table', 'tr', 'td']) eq((h.match(new RegExp('<' + g + '[ >]', 'g')) || []).length, (h.match(new RegExp('</' + g + '>', 'g')) || []).length, id + ' ' + g);
  for (const [a, t] of l.acts) { ok(t && /^(tab|view|t|at|shock|fix|late|skip|cs|m|day|sel):/.test(a), id + ' Knopf ' + a); if (/^at:/.test(a)) ok(K.includes(a.slice(3)), id + ' Schritt ' + a); if (/^sel:/.test(a)) ok(M.AD[a.slice(4)], id + ' Platz ' + a); } });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
