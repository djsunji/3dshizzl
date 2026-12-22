// Prüft den Rechenkern ohne Browser: jede Falle trennt die beiden Flüge wie beschrieben, jeder Ausweg führt zu einem guten Ende,
// ohne Falle bleiben beide Flugzeuge zusammen, die FMA zeigt die richtigen Betriebsarten.
// Aufruf: node automation-surprise/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
const GEL = new Function(fs.readFileSync(path.join(__dirname, 'js', '24-gelaende-daten.js'), 'utf8') + ';return GEL_DATEN;')();
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FEHLER:', m); } };
const hts = {}; for (const k in GEL) { const q = GEL[k], b = Buffer.from(q.d, 'base64'), H = []; let s = 0; for (let i = 0; i < b.length / 2; i++) H.push(s += b.readInt16LE(i * 2)); ok(H.length === q.nx * q.nz, k + ': Netz vollständig');
  hts[k] = (x, z) => { const u = Math.max(0, Math.min(q.nx - 1.001, (x - q.x0) / q.st)), v = Math.max(0, Math.min(q.nz - 1.001, (z - q.z0) / q.st)), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * q.nx + i; return ((H[o] * (1 - a) + H[o + 1] * a) * (1 - c) + (H[o + q.nx] * (1 - a) + H[o + q.nx + 1] * a) * c) / 0.3048; }; }
const run = (id, o, T, on) => { const C = R.newFlight(id, o, hts[R.SC[id].W.gel]); for (let t = 0; t < T && !C.end; t += 0.1) { R.stepFlight(C, 0.1); if (on) on(C); ok(isFinite(C.r.x + C.r.h + C.r.v + C.g.h) , id + ' Zahlen'); } return C; };
const F = s => R.fma(s).slice(0, 3).map(c => c.map(r => r[0]).join('/')).join(' | ');
for (const id of R.TRAPS) {
  let mx = 0; const C = run(id, {}, 1500, c => { mx = Math.max(mx, R.gapOf(c).d); }), g = R.gapOf(C);
  ok(C.end && !C.ok, id + ': endet ohne Eingriff schlecht: ' + C.end); ok(mx > (R.SC[id].off ? 10 : 200), id + ': Abstand ' + mx.toFixed(0));
  console.log(id.padEnd(5), 'Ende', C.r.t.toFixed(0) + 's (Falle bei ' + C.ton.toFixed(0) + 's)', C.end, '| Abstand', g.d.toFixed(0), 'm, Höhe', g.h.toFixed(0), 'ft, Fahrt', g.v.toFixed(0), 'kt | r', C.r.h.toFixed(0), 'ft', C.r.v.toFixed(0), 'kt', C.r.vs.toFixed(0), 'g', C.g.h.toFixed(0), 'ft', C.g.v.toFixed(0), 'kt', C.g.vs.toFixed(0), '|', F(C.r), '||', F(C.g), 'ra', C.r.ra.toFixed(0));
  ok((R.fmaKey(C.r) !== R.fmaKey(C.g)) === (id !== 'wpt'), id + ': FMA verschieden');   // beim falschen Wegpunkt sind die Betriebsarten gleich, nur der Punkt nicht
  for (const k in R.SC[id].fix) for (const w of [4, 12]) { let done = 0; const lead = id === 'hdg' || id === 'wpt' ? w * 5 : w === 12 && id === 'ga' ? 6 : w; const Q = run(id, {}, 3000, c => { if (!done && c.on && c.r.t > c.ton + lead) { done = 1; ok(R.applyFix(c, k), id + ' ' + k); } }); ok(Q.ok, `${id}/${k} nach ${lead}s: ${Q.end || 'kein Ende'} h ${Q.r.h.toFixed(0)} v ${Q.r.v.toFixed(0)} ra ${Q.r.ra.toFixed(0)}`); }
  const K = run(id, { clean: 1 }, 70); ok(R.gapOf(K).d < 1 && !K.end, id + ': ohne Falle gleich');
  const E = run(id, { delay: 9 }, 1500); ok(E.end && !E.ok, id + ': mit Verzögerung ' + E.end);
}
{ const C = run('mem', { plain: 1 }, 200); ok(C.ok && C.r.h > 4850, 'gewöhnlicher Rückfall steigt weiter: ' + C.end); let mn = 0; run('mem', {}, 200, c => { mn = Math.min(mn, c.r.vs); }); ok(mn < -2300, 'alter Wert: sinkt mit ' + mn.toFixed(0)); }
{ const a = run('rwy', { fms: 1 }, 300), b = run('rwy', {}, 300); ok(a.ok && b.ok && a.dist > 5 * b.dist, 'Pistenwechsel: ' + a.end + ' ' + b.end); }
{ const C = R.newFlight('fpa', {}, hts.vosges); while (!C.on) R.stepFlight(C, 0.1); for (let i = 0; i < 80; i++) R.stepFlight(C, 0.1); const q = R.ahead(C.r, C.W, 90); ok(q.hit > 20 && q.hit < 60, 'Gelände voraus in ' + q.hit); ok(!R.ahead(C.g, C.W, 90).hit, 'Plan ist frei'); }
{ const C = R.newFlight('scan', {}), p = R.newPic(C.r); for (let i = 0; i < 600; i++) { R.stepFlight(C, 0.1); R.stepPic(p, C.W, 0.1); } const a = R.picState(p), d = Math.hypot(a.x - C.r.x, a.z - C.r.z, (a.h - C.r.h) * R.FT); ok(d > 800, 'Bild veraltet: ' + d.toFixed(0)); R.look(p, C.r, 'alt'); R.look(p, C.r, 'spd'); R.look(p, C.r, 'hdg'); const b = R.picState(p); ok(Math.hypot(b.x - C.r.x, b.z - C.r.z) < 1 && Math.abs(b.h - C.r.h) < 1, 'nach dem Hinsehen wieder aktuell'); }
{ const v = R.speeds(5); ok(v.vls > 120 && v.vls < 139 && v.vsw > v.vs, 'VLS ' + v.vls.toFixed(0) + ' vsw ' + v.vsw.toFixed(0)); }
{ const Les = path.join(__dirname, 'js', '60-lektionen.js'); if (fs.existsSync(Les)) { const L = new Function(fs.readFileSync(Les, 'utf8').split('/* ENDE LEKTIONEN */')[0] + ';return LESSONS;')().filter(l => l.t); L.forEach(l => { ok(l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why && l.x && l.acts.length, l.t + ': vollständig'); ok(new Set(l.q.a).size === 4, l.t + ': Antworten verschieden'); (l.acts || []).forEach(a => { const [k, v] = [a[0].split(':')[0], a[0].split(':')[1]]; if (k === 'scn') ok(R.SC[v.split('+')[0]], l.t + ': ' + a[0]); if (k === 'fix') ok(R.SC[l.set.scn] && R.SC[l.set.scn].fix[v], l.t + ': ' + a[0]); }); }); console.log(L.length, 'Lektionen'); } }
console.log(n + ' Prüfungen, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
