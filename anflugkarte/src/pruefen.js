// Prüft Gelände, Verfahren, Karte und Fragen von «Reading an Approach Chart». Aufruf: node anflugkarte/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm'), here = __dirname, rd = f => fs.readFileSync(path.join(here, f), 'utf8');
const ctx = { console, atob: s => Buffer.from(s, 'base64').toString('binary'), Math, Uint8Array, Uint16Array, Int16Array, Int8Array, Float32Array, Float64Array, DataView, ArrayBuffer }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(rd('../bern-data.js'), ctx);
vm.runInContext(rd('js/05-rechnen.js') + '\n' + rd('js/06-fragen.js') + '\n;globalThis.X = { PR, MIN, MSA, CATS, FIX, hAt, gFt, along, at, gpAlt, gpDist, rod, tMapt, maCheck, fly, inLoc, sOf, lOf, dme, trueFt, coldErr, peak, msaZone, QBANK, FIND, makeQuestion, NM, FTK };', ctx);
const X = ctx.X; let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b}`);
const { PR, MIN, MSA, CATS } = X, PANS = 246;
// Bezugswerte
near(X.gpAlt(0), PR.thr + PR.rdh, 0.5, 'Höhe über der Schwelle'); near(X.gpAlt(PR.fap), PR.fapAlt, 25, 'Gleitweg am FAP'); near(X.gFt(0, 0), PR.thr, 25, 'Gelände an der Schwelle'); near(X.rod(140), 743, 3, 'Sinkrate 140 kt'); near(X.tMapt(140), 200.6, 1, 'Zeit FAF–MAPt'); near(X.gpAlt(5), 3300, 15, 'DME-Tabelle D5');
// Hindernisfreiheit auf dem LOC-Anflug: jedes Rasterfeld im Schutzraum
let o1 = 0, o2 = 0, o0 = 0; for (let s = -0.2; s < 12.5; s += 0.04) for (let l = -2.2; l <= 2.2; l += 0.04) { const p = X.along(s, l); if (!X.inLoc(p.x, p.z, -1, 13)) continue; const f = X.gFt(p.x, p.z); if (s > PR.fap) o0 = Math.max(o0, f); else if (s > PR.sdf) o1 = Math.max(o1, f); else if (s > 0.3) o2 = Math.max(o2, f); }
ok(PR.fapAlt >= o0 + 492, `Zwischenanflug: ${o0}`); ok(PR.sdfAlt >= o1 + PANS, `bis D5: ${o1}`); ok(MIN.C.mda >= o2 + PANS, `nach D5: ${o2}`); ok(PR.sdfAlt - 100 < o1 + PANS, 'Step-down fix ist nötig'); ok(X.gpAlt(PR.sdf) > PR.sdfAlt, 'Gleitweg über dem Step-down fix');
// MSA: 984 ft über allem in 25 NM (5 NM Rand)
const top = MSA.map(() => 0); for (let x = -56; x <= 56; x += 0.35) for (let z = -56; z <= 56; z += 0.35) { const r = Math.hypot(x, z) / X.NM; if (r > 25 || r < 0.1) continue; const to = ((Math.atan2(x, -z) * 180 / Math.PI + 180 - 3) % 360 + 360) % 360, k = MSA.findIndex(m => m.a < m.b ? to >= m.a && to < m.b : to >= m.a || to < m.b); ok(k >= 0, 'MSA-Sektor fehlt bei ' + to); top[k] = Math.max(top[k], X.gFt(x, z)); }
MSA.forEach((m, i) => { ok(m.ft >= top[i] + 984, `MSA ${m.n}: höchster Punkt ${Math.round(top[i])}`); ok(m.ft % 100 === 0, 'MSA auf 100 ft'); });
// Bogen und Warteschleife
for (let b = -40; b <= 50; b += 0.5) for (let r = 7; r <= 17; r += 0.2) { const p = X.at(r, b); if (Math.abs(r - 12) <= 5) ok(PR.arcMin >= X.gFt(p.x, p.z) + 984 || Math.abs(r - 12) > 2.5, `Bogen ${b}/${r}`); }
// Fehlanflug
const lo = X.maCheck(2.5, MIN.C.da), hi = X.maCheck(PR.maGrad, MIN.C.da); ok(lo.worst.mar < 0, '2.5 % reicht nicht'); ok(hi.L.filter(q => q.d > 1.2).every(q => q.mar > -5), '4 % bleibt frei');
// Minima
CATS.forEach((c, i) => { const q = MIN[c]; ok(q.da - PR.thr === q.dh && q.mda - PR.thr === 590, 'Höhen ' + c); ok(q.cda - PR.adElev === q.cdh, 'Circling ' + c); ok(q.r.full <= q.r.out && q.m.full <= q.m.out, 'RVR ' + c); if (i) { const p = MIN[CATS[i - 1]]; ok(q.da >= p.da && q.cda >= p.cda && q.cv >= p.cv, 'Reihe ' + c); } });
// Flüge
let flights = 0; for (const app of ['ils', 'loc']) for (const route of ['arc', 'hold']) for (const end of ['land', 'ga']) for (const tech of ['cdfa', 'step']) for (const ws of [0, 30]) for (const oat of [15, -25]) { const f = X.fly({ app, route, end, tech, grad: 10, dec: app === 'ils' ? MIN.C.da : MIN.C.mda, wd: 140, ws, oat }), A = f.T.map((t, i) => ({ x: f.X[i], z: f.Z[i], ft: f.FT[i], ind: f.IND[i], ias: f.IAS[i], gs: f.GS[i], ph: f.PH[i], s: f.S[i] })); flights++; ok(A.length > 200, 'Flug zu kurz'); let px = null; for (const a of A) { ok([a.x, a.z, a.ft, a.ind, a.ias, a.gs].every(Number.isFinite), 'Zahl fehlt'); if (px) ok(Math.hypot(a.x - px.x, a.z - px.z) < 0.12 && Math.abs(a.ind - px.ind) < 60, `Sprung bei ${app}/${route}/${end} s=${a.s}`); px = a; if (oat === 15 && a.ph === 'nebar' && a.s > 1 && app === 'loc') ok(a.ind >= (a.s > PR.fap + 0.05 ? 4490 : a.s > PR.sdf ? 2990 : end === 'ga' ? MIN.C.mda - 5 : 0), `LOC-Mindesthöhe ${tech} s=${a.s.toFixed(1)} ${a.ind}`); if (a.ph === 'sorux') ok(a.ind >= 4990, 'Bogenhöhe'); } const e = A[A.length - 1]; if (end === 'land') near(e.ind, PR.thr, 20, 'Landung endet auf der Piste'); }
// Fragen
let sd = 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const items = new Set([...rd('js/42-teile.js').matchAll(/\{ k: '(\w+)'/g)].map(m => m[1]));
for (let i = 0; i < 1500; i++) { const q = X.makeQuestion(rnd, null, null); ok(q.q && !/undefined|NaN/.test(q.q + (q.why || '')), 'Fragetext ' + q.q); if (q.find) ok(items.has(q.find), 'Zeichen ' + q.find); else { ok(q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4, 'Antworten: ' + q.q); ok(items.has(q.item), 'Zeichen zur Frage: ' + q.item); } }
ok(items.size === 33, 'Zeichen: ' + items.size);
// Gebaute Seite
const html = rd('../index.html'); for (const f of ['bern-data.js', 'bern-weit.webp', 'bern-luftbild.webp', 'bern-nah.webp', 'bern-platz.webp', 'bern-piste.webp']) { ok(fs.existsSync(path.join(here, '..', f)), f); ok(html.includes(f), f + ' nicht eingebunden'); }
console.log(`${n} Prüfungen (${flights} Flüge), ${bad} Fehler`); process.exit(bad ? 1 : 0);
