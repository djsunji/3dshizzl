// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node wiring-faults/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;

// Auslösezeiten: Bereiche aus dem Katalog der Klixon 7274 bei 25 °C
const T = k => R.tripTime(k, 0); for (const [k, lo, hi] of [[2, 2, 20], [5, 0.16, 1.2], [10, 0.046, 0.8]]) check(k * 100 + ' % im Katalogbereich', T(k) >= lo && T(k) <= hi, T(k));
check('115 % hält', T(1.15) === Infinity); check('150 % löst aus', T(1.5) < 3600); check('Normallast löst nie aus', T(0.6) === Infinity); for (let k = 1.35; k < 30; k += 0.05) { check('mehr Strom, kürzere Zeit', T(k + 0.05) < T(k), k); check('vorgewärmt schneller', R.tripTime(k, 0.36) < T(k), k); }
// Prüfstand: jeder Fehler mit beiden Automaten, in verschiedenen Bildraten
const go = (fault, prot, s, dt) => { const b = R.bench({ fault, prot }); while (b.t < s && b.on) R.run(b, dt); return b; };
for (const dt of [1 / 30, 1 / 60, 1 / 144]) {
  for (const p of ['th', 'af']) { for (const f of ['none', 'series']) check(f + ' ' + p + ': nie', go(f, p, 60, dt).on); const o = go('over', p, 60, dt), s = go('short', p, 5, dt); check('Überlast: Sekunden', o.why === 'heat' && o.at > 2 && o.at < 20, o.at); check('Kurzschluss: unter 0.1 s', s.why === 'heat' && s.at < 0.1, s.at); }
  const k = go('tick', 'th', 60, dt), a = go('tick', 'af', 60, dt), c = go('cont', 'th', 5, dt), d = go('cont', 'af', 5, dt); check('Funken: thermischer Automat bleibt zu', k.on && k.th < R.CB.th * 0.95, k.th); check('Funken: über 160 in einer Minute', k.hits > 160, k.hits); check('rund 10 J je Funke', near(k.E / k.hits, 9.8, 0.3), k.E / k.hits); check('Lichtbogenschutz: dritter Funke', a.why === 'arc' && a.hits === 3 && a.at > 0.5 && a.at < 1, [a.hits, a.at]); check('Dauerbogen: thermisch später als mit Schutz', c.why === 'heat' && d.why === 'arc' && d.at < c.at, [c.at, d.at]);
}
check('Bogen an der Klemme unter Normalstrom', R.FAULT.series.k < R.FAULT.none.k);
// Scheuern
const C = (h, cl, g) => R.chafe({ h, clamp: cl, grom: g }); let was = -1; for (let h = 0; h <= 3000; h += 50) { const c = C(h, false, false); check('Kerbe wächst', c.d > was, h); was = c.d; check('mit Schelle nie', C(h, true, false).d === 0); check('Kantenschutz hält 3000 h', !C(h, false, true).arc); check('Funken erst ohne Isolierung', c.arc === (c.wall === 0), h); }
check('1,300 h: noch dicht', !C(1300, false, false).arc); check('1,400 h: durch', C(1400, false, false).arc); check('1,500 h: blank', C(1500, false, false).st === 'bare'); check('2,800 h: Adern zerschnitten', C(2800, false, false).st === 'cut');
// Kriechspur
const sum = o => o.off.reduce((a, b) => a + b, 0); for (let t = 0; t <= 24; t += 0.1) { const d = R.track(t, 'pi', false, true), e = R.track(t, 'et', true, false), p = R.track(t, 'pi', true, false), r = R.track(t, 'pi', true, true); check('trocken: nichts', !d.arc && !sum(d) && !d.char); check('ETFE: kein Automat, kein Überschlag', !e.arc && !sum(e)); check('vor dem Überschlag merkt es niemand', t >= 14 || !sum(p)); check('höchstens fünf ohne Wiedereinschalten', sum(p) <= 5); check('vor dem Wiedereinschalten gleich', t >= 20 || JSON.stringify(p) === JSON.stringify(r), t); check('Kohle nimmt nicht ab', t < 0.1 || R.track(t - 0.1, 'pi', true, true).char <= r.char + 1e-9, t); }
check('fünf Automaten', sum(R.track(17, 'pi', true, false)) === 5); const z = R.track(23, 'pi', true, true); check('nach dem Wiedereinschalten alle sieben', sum(z) === 7 && z.hurt === 7 && !z.arc);
// Einbau
for (let i = 0; i < 16; i++) { const o = { clamp: !!(i & 1), far: !!(i & 2), loop: !!(i & 4), swarf: !!(i & 8) }, q = R.install(o); check('Schelle', q.ok.clamp === o.clamp); check('Abstand', q.ok.line === (o.far && o.clamp), [o, q.line]); check('Schlaufe und Späne', q.ok.loop === o.loop && q.ok.clean === !o.swarf); }
// Brand
let f0 = R.fire(0, true); for (let t = 0.5; t <= 20; t += 0.5) { const f = R.fire(t, true); check('Brand wächst', f.r > f0.r && f.s >= f0.s, t); f0 = f; check('neue Folie bleibt klein', R.fire(t, false).r <= 0.1 && !R.fire(t, false).on); } check('Ereignisse der Reihe nach', R.SR.every((e, i) => !i || e[0] > R.SR[i - 1][0])); for (const [t, i] of [[0, 0], [3.5, 1], [13, 2], [20, 4]]) check('Swissair ' + t, R.srNow(t) === i);

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), ba = read('10-basis.js'), fl = read('57-flugzeug.js'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const cut = (s, a, b, n) => new Function(s.slice(s.indexOf(a), s.indexOf(b)) + 'return ' + n + ';')(), VIEWS = cut(st, 'const VIEWS', 'function buildViews', 'VIEWS'), SPOTS = cut(fl, 'const SPOTS', 'function buildJet', 'SPOTS'), S0 = cut(ba, 'const S0', 'const S =', 'S0'), COND = cut(st, 'const COND', 'function act(', 'COND');
const names = [...st.matchAll(/label\('([^']+)'/g)].map(m => m[1].toLowerCase()).concat(Object.values(SPOTS).map(s => s.t.toLowerCase())), A = st.slice(st.indexOf('function act('), st.indexOf('function isActive')), keys = new Set([...A.matchAll(/k === '(\w+)'/g)].map(m => m[1])), B = { spot: SPOTS, cond: COND, run: R.FAULT, prot: { th: 1, af: 1 }, mat: { pi: 1, et: 1 }, sys: { all: 1, s1: 1, s2: 1 }, blk: { old: 1, new: 1 } };
check('25 Lektionen', L.length === 25, L.length); check('jeder Titel einmal', new Set(L.map(l => l.t)).size === L.length); check('acht Stellen', Object.keys(SPOTS).length === 8);
for (const l of L) {
  check(l.t + ': vollständig', l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why); check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4); check(l.t + ': kein Gedankenstrich', !/—/.test(l.b + l.x + l.q.why));
  const vs = v => VIEWS[l.set.mode].some(x => x[0] === v); check(l.t + ': Ansicht', VIEWS[l.set.mode] && vs(l.set.view), l.set.view); for (const k in l.set) check(l.t + ': Zustand ' + k, k in S0 || ['mode', 'view', 'play'].includes(k));
  for (const n of l.labels) check(l.t + ': Schild ' + n, names.includes(n.toLowerCase()));
  for (const [c] of l.acts) { const [k, v] = c.split(':'); check(l.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(l.t + ': Ansicht ' + v, vs(v)); if (B[k]) check(l.t + ': Fall ' + c, v in B[k]); }
}
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
