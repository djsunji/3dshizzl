// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: jeden Flug mit Haltung und mit Gegenmittel, gleiche Bahn bis zur Entscheidung,
// stetige Wege, Folgen, Reihenfolge des Schreckreflexes, Denkvermögen, Handlungen, Trainer, Selbsttest, Übungsfragen und die Lektionen.
// Aufruf: node hazardous-attitudes/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const FLY = ['anti', 'imp', 'inv', 'macho', 'res', 'v1', 'crz'], F = {}, RS = {};
for (const sc of FLY) for (const how of ['haz', 'anti']) { F[sc + how] = R.fly(sc, how); RS[sc + how] = R.result(F[sc + how]); }

// Stetige Wege, Entscheidung und Gedanke vorhanden, Ansagen in der richtigen Reihenfolge
for (const k in F) {
  const q = F[k], S = q.S; for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i]; check(k + ' Zahlen', Object.values(b).every(v => typeof v !== 'number' || Number.isFinite(v)), i); check(k + ' Lage', Math.hypot(a.x - b.x, a.z - b.z) < 0.055, i); check(k + ' Höhe', Math.abs(a.ft - b.ft) < 45, [a.ft, b.ft]); check(k + ' über Grund', b.ft >= R.THR_FT - 0.5, b.ft); check(k + ' Bank', Math.abs(b.bank) < 32, b.bank); check(k + ' Treibstoff', b.fuel >= 0, b.fuel); }
  check(k + ' Entscheidung', q.P.dec > 0); check(k + ' Ansagen', q.E.length >= 2 && q.E.every((e, i) => !i || e.t >= q.E[i - 1].t)); check(k + ' Folge', RS[k].tx.length > 8 && RS[k].bad === (q.how === 'haz'), RS[k].tx);
}
// Bis zur Entscheidung sind beide Flüge gleich
for (const sc of FLY) { const a = F[sc + 'haz'], b = F[sc + 'anti']; check(sc + ' gleiche Entscheidung', Math.abs(a.P.dec - b.P.dec) < 1e-6); for (let t = 0; t < a.P.dec; t += 0.5) { const p = R.at(a, t), q = R.at(b, t); check(sc + ' gleich bis zur Entscheidung', Math.hypot(p.x - q.x, p.z - q.z) < 1e-6 && Math.abs(p.ft - q.ft) < 1e-3, t); } }
// Aussagen der Lektionen
{ const P = F.antihaz.P, s = R.at(F.antihaz, P.dec), l = R.at(F.antihaz, P.flare - 5); check('Entscheidung bei 1,000 ft', Math.abs(s.ft - R.THR_FT - 1000) < 40, s.ft - R.THR_FT); check('171 kt im letzten Teil', Math.abs(l.kt - 171) < 3, l.kt); check('zu hoch', s.ft - R.pathFt(s.x) > 75, s.ft - R.pathFt(s.x)); check('über das Pistenende', P.overKt > 30 && P.overKt < 90 && P.over !== undefined, P.overKt); }
{ const P = F.imphaz.P, Q = F.impanti.P; check('falsches Triebwerk nach rund 4 s', Math.round(P.off - P.dec) === 4, P.off - P.dec); check('beide Triebwerke aus', R.at(F.imphaz, P.off + 8).nl < 0.1 && R.at(F.imphaz, P.off + 8).nr < 0.1); check('bestätigt vor dem Abstellen', Q.id < Q.cf && Q.cf < Q.off && Q.off - Q.dec > 20, Q); check('Triebwerk 1 läuft weiter', R.at(F.impanti, Q.off + 5).nl > 0.6); check('steigt mit einem Triebwerk', F.impanti.S[F.impanti.S.length - 1].ft > R.at(F.impanti, Q.off).ft + 200); }
{ const h = RS.invhaz; check('knapp entkommen', h.min > 150 && h.min < 500, h.min); check('wartet ausserhalb', RS.invanti.min > 2300, RS.invanti.min); const u = R.burst(6.3, 0, 600), d = R.burst(4.5, 0, 600), m = R.burst(5.4, 0, 600); check('erst Gegenwind, dann Rückenwind, dazwischen Fallwind', u.hw > 10 && d.hw < -10 && m.w < -8, [u, d, m]); }
{ const P = F.machohaz.P; check('seitlich ab der Piste', P.side !== undefined && P.over === undefined); }
{ check('ohne Treibstoff', RS.reshaz.fuel < 20 && F.reshaz.P.flame < F.reshaz.P.crash); check('landet über der Endreserve', RS.resanti.fuel > R.FUEL.res && RS.resanti.fuel < R.FUEL.start, RS.resanti.fuel); }
{ const P = F.v1haz.P; check('Knall über V1', R.at(F.v1haz, P.dec).kt >= R.V1); check('Abbruch endet hinter der Piste', P.over !== undefined); check('Weiterstart hebt ab', F.v1anti.P.lift !== undefined); }
{ check('steigt und reisst ab', RS.crzhaz.max > 37000 && F.crzhaz.P.st !== undefined && F.crzhaz.P.sw <= F.crzhaz.P.st, RS.crzhaz.max); check('bleibt auf Höhe', RS.crzanti.max < 35050 && RS.crzanti.min + R.THR_FT > 34950); }
// Schreckreflex: Reihenfolge von oben nach unten, vor dem Denken, Stärke je nach Erwartung, Zeitskala umkehrbar
{ const L = R.REF.map(r => R.LAT[r.k]); check('Reihenfolge', L.every((v, i) => !i || v > L[i - 1]), L); check('Reflex vor dem Denken', L.every(v => v < R.THINK)); for (const r of R.REF) { check(r.n + ' im Messbereich', R.LAT[r.k] >= r.a && R.LAT[r.k] <= r.b); check(r.n + ' Stärke', R.reflex(r.k, R.LAT[r.k] + 75, 'ready') < R.reflex(r.k, R.LAT[r.k] + 75, 'calm') && R.reflex(r.k, R.LAT[r.k] + 75, 'calm') < R.reflex(r.k, R.LAT[r.k] + 75, 'tense')); check(r.n + ' vorher ruhig', R.reflex(r.k, r.a - 1, 'tense') === 0); check(r.n + ' klingt ab', R.reflex(r.k, 1600, 'tense') < 0.01); } for (let m = -290; m < 5900; m += 37) check('Zeitskala', Math.abs(R.msOf(R.tOfMs(m)) - m) < 0.01, m); check('höchstens 1,5 s', Math.max(...Object.values(R.LAST)) <= 1500); }
{ for (const h in R.HOW) { check('vorher klar ' + h, R.cog(-1, h) === 1); check('nach 60 s fast klar ' + h, R.cog(60, h) > 0.95, R.cog(60, h)); } check('besprochen vor COOL vor hastig', R.cogBack('brief') < R.cogBack('cool') && R.cogBack('cool') < R.cogBack('act'), [R.cogBack('brief'), R.cogBack('cool'), R.cogBack('act')]); check('rund 30 s ohne Verfahren', R.cog(30, 'act') > 0.8 && R.cog(10, 'act') < 0.65); }
// Handlungen: nur eine sinnvolle Folge, «Triebwerk aus» immer zu früh
{ const g = R.rng(7), K = R.TASKS.map(t => t.k).concat('off'); for (let i = 0; i < 80; i++) { const d = []; let w = 0; while (d.length < 5 && w++ < 400) { const t = K[Math.floor(g() * K.length)]; if (!d.includes(t)) { const e = R.early(d, t); if (e === null) d.push(t); else check('Begründung', e.length > 20 && !e.startsWith('Not yet'), t); if (t === 'off') check('nie sofort abstellen', e !== null); } } check('Reihenfolge der Handlungen', d.join() === 'fly,calm,obs,out,lead', d); } }
// Haltung raten, Selbsttest
{ const g = R.rng(4711), n = {}; let l = ''; for (let i = 0; i < 300; i++) { const q = R.randomThought(g, l); check('kein Gedanke zweimal', q.tx !== l); check('Gedanke gehört dazu', R.ATT[q.k].say.includes(q.tx)); l = q.tx; n[q.tx] = 1; } check('alle Gedanken kommen vor', Object.keys(n).length === R.AKEYS.reduce((a, k) => a + R.ATT[k].say.length, 0), Object.keys(n).length); }
{ check('zehn Lagen', R.SELF.length === 10); for (const s of R.SELF) check('fünf Gedanken: ' + s.q, R.AKEYS.every(k => s.a[k] && s.a[k].length > 5) && new Set(Object.values(s.a)).size === 5); const p = R.profile(['anti', 'anti', null, 'res']); check('Auswertung', p.anti === 2 && p.res === 1 && p.imp === 0 && R.topOf(p).join() === 'anti', p); }
// Übungsfragen: richtige Antwort steht im Vorrat an erster Stelle, gemischt bleibt sie auffindbar
{ const g = R.rng(99), T = {}; let l = ''; for (const q of R.QBANK) { T[q.type] = (T[q.type] || 0) + 1; check('vier Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.why.length > 10, q.q); } check('jedes Thema mehrfach', ['att', 'ant', 'sta', 'act'].every(t => T[t] >= 5), T); for (let i = 0; i < 400; i++) { const t = [null, 'att', 'ant', 'sta', 'act'][i % 5], q = R.makeQuestion(g, t, l), o = R.QBANK.find(e => e.q === q.q); check('richtige Antwort', q.a[q.c] === o.a[0] && q.q !== l && (!t || q.type === t)); l = q.q; } }
{ for (const k of R.AKEYS) { const q = R.QBANK.filter(e => e.type === 'ant' && e.a[0] === R.ATT[k].ant); check('Gegenmittel wird gefragt ' + k, q.length === 1); } }

// Lektionen: Bausteine vorhanden, Ansichten, Marken und Knöpfe gibt es
{
  const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), cut = src.slice(0, src.indexOf('const lessonItems')), { LESSONS, VIEWS } = new Function(cut + '; return { LESSONS, VIEWS };')();
  const V = VIEWS.map(v => v[0]), L = LESSONS.filter(l => !l.g), MODE = ['att', 'jolt', 'ms', 'cool']; check('mindestens 20 Lektionen', L.length >= 20, L.length);
  const mark = (n, sc, how, m) => { if (m === 'go') return; check(n + ' Marke ' + m, F[sc + how].P[m] !== undefined, [sc, how]); }, COOLM = ['go', 'bang'].concat(R.TASKS.map(t => t.k));
  for (const l of L) {
    const s = Object.assign({ mode: 'att', sc: 'anti', how: 'haz' }, l.set); check(l.t + ' vollständig', l.t && l.s && l.b && l.x && l.q && l.acts.length > 1); check(l.t + ' Modus', MODE.includes(s.mode)); check(l.t + ' Ansicht', V.includes(s.view), s.view); check(l.t + ' Beschriftung', Array.isArray(l.labels) && l.labels.length >= 1 && l.labels.length <= 3);
    check(l.t + ' Frage', l.q.a.length === 4 && l.q.c === 0 && new Set(l.q.a).size === 4 && l.q.why.length > 10); check(l.t + ' HTML', (l.b.match(/<li>/g) || []).length === (l.b.match(/<\/li>/g) || []).length && (l.b.match(/<b>/g) || []).length === (l.b.match(/<\/b>/g) || []).length); check(l.t + ' ohne Gedankenstrich', !/[—–]/.test(l.b + l.x + l.q.why));
    if (s.mode === 'att' || s.mode === 'jolt') mark(l.t, s.sc, s.how, s.from[0]); else if (s.mode === 'cool') check(l.t + ' Marke', COOLM.includes(s.from[0]), s.from);
    for (const [code] of l.acts) { const o = Object.fromEntries(code.split('|').map(c => [c.slice(0, c.indexOf(':')), c.slice(c.indexOf(':') + 1)])); for (const k in o) check(l.t + ' Knopf ' + k, ['view', 'sc', 'how', 'from', 'ms', 'amp', 'rate'].includes(k), code); if (o.view) check(l.t + ' Knopf Ansicht', V.includes(o.view), code); if (o.amp) check(l.t + ' Knopf Stärke', o.amp in R.AMP); if (o.from) { const m = o.from.split(',')[0]; if (s.mode === 'cool') check(l.t + ' Knopf Marke', COOLM.includes(m), code); else mark(l.t + ' Knopf', o.sc || s.sc, o.how || s.how, m); } }
  }
}
console.log(`${ok} Prüfungen gut, ${bad} Fehler`); process.exit(bad ? 1 : 0);
