/* Zahlenprüfung des CRJ900 ohne Browser: Abmessungen des Modells gegen das Airport Planning Manual (CSP C-020) und das
   EASA-Datenblatt, Flugphysik gegen Faustformeln und gegen die Aussagen in den Lektionen.
   Aufruf: node crj900/src/pruefen.js */
'use strict';
const fs = require('fs'), path = require('path');
const lies = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const teil = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('nicht gefunden: ' + a); return s.slice(i, j); };
const core = lies('01-core.js'), fl = lies('03-wing-tail.js'), fw = lies('04-gear.js'), kab = lies('06-interior.js'), pof = lies('07d-pof.js'), doc = lies('07c-sysdoc.js');
const src = "const V = (x, y, z) => ({ x, y, z }), PI = Math.PI, D2R = PI / 180;\n" +
  core.match(/^const lerp.*$/m)[0] + '\n' + core.match(/^const clamp.*$/m)[0] + '\n' + core.match(/^const sstep.*$/m)[0] + '\n' + core.match(/^const range = .*$/m)[0] + '\n' +
  teil(core, 'function pchip(', '\n}\n') + '\n}\n' + core.match(/^const TILT = .*$/m)[0] + '\n' +
  teil(fl, 'const SB = ', 'const VT = ') + '\n' + fw.match(/^const GEAR = .*$/m)[0] + '\n' + kab.match(/^const ROWS = .*$/m)[0] + '\n' + pof +
  '\nreturn { W, WL, HT, HTIP, TIP, SB, GEAR, ROWS, AERO, MACG, isa, pfSolve, pfEnvelope, pfCL, casToM, mToCas, LESSONS, KT };';
const M = new Function(src)();
let ok = 0, fehler = 0;
const T = (name, gut, wert) => { if (gut) ok++; else { fehler++; console.log('FEHLER ' + name + (wert === undefined ? '' : ': ' + wert)); } };
const nah = (name, ist, soll, tol) => T(name + ' (Soll ' + soll + ')', Math.abs(ist - soll) <= tol, ist);
const rund = (x, n) => +x.toFixed(n === undefined ? 2 : n);

/* ---- Abmessungen ---- */
nah('Spurweite', 2 * M.GEAR.MA.z, 4.07, 0.02);
nah('Radstand', M.GEAR.MA.x - M.GEAR.NA.x, 17.30, 0.02);
/* Bezugsfläche und MAC gelten für das Trapez des Aussenflügels, bis zur Mitte verlängert (ohne die Zusatzfläche innen vor der Klappe) */
const teA = s => M.W.te(M.TIP) + (s - M.TIP) * (M.W.te(M.TIP) - M.W.te(M.TIP - 1)), cT = s => teA(s) - M.W.le(s);
let S = 0, Sm = 0, X = 0; for (let i = 0; i < 2000; i++) { const s = (i + 0.5) / 2000 * M.TIP, c = cT(s); S += c; Sm += c * c; X += c * M.W.le(s); }
const ds = M.TIP / 2000;
nah('Flügelfläche', 2 * S * ds, 71.07, 0.7);
nah('MAC aus dem Grundriss', Sm / S, 3.38, 0.05);
nah('Vorderkante der MAC', X / S, 17.50, 0.1);
nah('Spannweite Höhenleitwerk', 2 * M.HTIP, 8.54, 0.01);
let Sh = 0; for (let i = 0; i < 400; i++) Sh += M.HT.ch((i + 0.5) / 400 * M.HTIP) * M.HTIP / 400;
nah('Fläche Höhenleitwerk', 2 * Sh, 15.91, 0.4);
T('Sitze', M.ROWS.length * 4 === 88, M.ROWS.length * 4);
/* Höhe über Grund 7,51 m (APM): Oberkante der Haube auf der Seitenflosse über dem Boden unter dem Leitwerk */
const HTY = +fl.match(/const HTY = ([0-9.]+);/)[1];
nah('Höhe über Grund', HTY - 0.02 + 0.235 * 1.35 + 2.43 + (33.6 - 4.22) * Math.tan(1.6 * Math.PI / 180), 7.51, 0.06);

/* ---- Atmosphäre und Fahrt ---- */
nah('ISA FL350 Temperatur', M.isa(35000).T - 273.15, -54.3, 0.2);
nah('ISA FL410 Druck hPa', M.isa(41000).p / 100, 178.7, 1);
for (const h of [0, 10000, 35000]) for (const v of [150, 250, 300]) nah('CAS hin und zurück', M.mToCas(M.casToM(v * M.KT, M.isa(h).p), M.isa(h).p) / M.KT, v, 0.01);

/* ---- Gleichgewicht, Abriss, Leistung ---- */
const B = { prim: 'ias', ias: 250, alpha: 2, alt: 10000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: true, mtrim: true };
const P = o => M.pfSolve(Object.assign({}, B, o));
for (const m of [22, 28, 34, 38]) for (const v of [200, 250, 300]) for (const a of [2000, 15000, 25000]) {
  const r = P({ mass: m, ias: v, alt: a }); nah('L = n W bei ' + [m, v, a], r.L / r.Lreq, 1, 0.005); nah('T = D', r.Treq / r.D, 1, 1e-6);
}
/* Referenzfahrt: VREF45 = 1,23 VS1g, bei 33,3 t rund 140 kt */
const vs45 = P({ mass: 33.34, conf: 5, gear: true, alt: 0, ias: 150 }).vs1; T('VREF45 bei MLW 130 bis 150 kt', vs45 * 1.23 > 130 && vs45 * 1.23 < 150, rund(vs45 * 1.23, 1));
let vor = 1e9; for (let k = 0; k <= 5; k++) { const v = P({ conf: k, alt: 0, ias: 180 }).vs1; T('VS fällt mit Klappe ' + k, v < vor, v); vor = v; }
nah('VS wächst mit Wurzel n (60°)', P({ alt: 0, phi: 60, ias: 300 }).vsn / P({ alt: 0, ias: 300 }).vs1, Math.SQRT2, 0.09);
nah('n bei 60° Querlage', P({ phi: 60 }).nz, 2, 1e-6);
let best = 0, vmd = 0; for (let v = 160; v < 330; v++) { const r = P({ ias: v }); if (r.ld > best) { best = r.ld; vmd = v; } }
T('Beste Gleitzahl 15,5 bis 17,5', best > 15.5 && best < 17.5, rund(best)); T('VMD zwischen 1,2 und 1,7 VS', vmd / P({}).vs1 > 1.2 && vmd / P({}).vs1 < 1.7, vmd);
let b2 = 0, v2 = 0; for (let v = 160; v < 330; v++) { const r = P({ ias: v, mass: 26 }); if (r.ld > b2) { b2 = r.ld; v2 = v; } }
nah('VMD ~ Wurzel W', vmd / v2, Math.sqrt(34 / 26), 0.05);
T('Reiseflug: Schub reicht in FL350', P({ ias: 265, alt: 35000 }).Treq < P({ ias: 265, alt: 35000 }).Tmax);
const ceil = (m, n) => { const e = M.pfEnvelope(m, n).filter(q => q.lo !== null && q.hi - q.lo > 0.004); return e[e.length - 1].h; };
T('1,3-g-Grenze sinkt mit der Masse', ceil(38, 1.3) < ceil(30, 1.3), [ceil(38, 1.3), ceil(30, 1.3)]);
T('Bei 34 t liegt FL350 unter der 1,3-g-Grenze', ceil(34, 1.3) >= 35000, ceil(34, 1.3));
T('Bei 38 t schafft es FL410 nicht mit 1,3 g', ceil(38, 1.3) < 41000, ceil(38, 1.3));

/* ---- Aussagen der Lektionen, jeweils mit der dort beschriebenen Übung ---- */
const L = id => Object.assign({}, B, M.LESSONS.find(l => l.id === id).set), R = (id, o) => M.pfSolve(Object.assign(L(id), o));
T('13 Lektionen', M.LESSONS.length === 13);
T('Kräfte: Schub etwa 2 t, L/D etwa 16', Math.abs(R('kraefte').Treq / 9806.65 - 2.1) < 0.25 && Math.abs(R('kraefte').ld - 16) < 0.7, rund(R('kraefte').ld));
T('Kräfte: Steigen braucht mehr Schub', R('kraefte', { gam: 3 }).Treq > 1.7 * R('kraefte').Treq);
const wi = R('winkel'); T('Anflug: Nase fast in der Waagrechten', Math.abs(wi.aI + wi.gam) < 1, wi.aI + wi.gam); T('Anflug: Anstellwinkel bleibt', Math.abs(R('winkel', { gam: 8 }).aI - wi.aI) < 0.4);
T('Abriss jenseits des kritischen Winkels', R('stall', { alpha: 17 }).stall && !R('stall').stall);
T('Druckpunkt wandert langsam geflogen nach vorn', R('cp', { ias: 170 }).cpP < R('cp').cpP - 5, [R('cp', { ias: 170 }).cpP, R('cp').cpP]);
T('Schwerpunkt 15 und 45 % stabil, 52 % instabil', R('stab', { cg: 15 }).sm > 0 && R('stab', { cg: 45 }).sm > 0 && R('stab', { cg: 52 }).sm < 0, R('stab', { cg: 52 }).sm);
T('Kurve 60° in FL100 noch fliegbar', !R('turn', { phi: 60 }).lim && Math.abs(R('turn', { phi: 60 }).nz - 2) < 0.01, R('turn', { phi: 60 }).lim);
let va = 99; for (let k = 0; k <= 5; k++) { const a = R('hl', { conf: k }).aI; T('Gleiche Fahrt, Klappe ' + k + ': kleinerer Anstellwinkel', a < va, a); va = a; }
T('Mach: Stoss auf dem Flügel, MMO überschreitbar', R('mach').sh > 0.05 && R('mach', { ias: 300 }).M > 0.85, [R('mach').sh, R('mach', { ias: 300 }).M]);
T('Coffin corner: 38 t in FL410 unter 1,3 g', R('coffin', { mass: 38, alt: 41000 }).nBuf < 1.3, R('coffin', { mass: 38, alt: 41000 }).nBuf);
const pu = R('law', { alpha: 16 }); T('Stick Pusher hält vor dem kritischen Winkel', pu.lim === 'push' && pu.aI < pu.ac && pu.prot.floor < pu.prot.max, [pu.aI, pu.ac]);
T('Ohne Pusher geht es darüber hinaus', R('law', { alpha: 16, law: false }).stall);
T('Deep Stall: Nachlauf am Leitwerk ab etwa 20°', R('tstall', { alpha: 15 }).wake < 0.02 && R('tstall', { alpha: 20 }).wake > 0.5 && R('tstall', { alpha: 30 }).wake > 0.95, R('tstall', { alpha: 20 }).wake);
T('Deep Stall: Pusher verhindert ihn', R('tstall', { alpha: 30, law: true }).wake === 0);

/* ---- Texte ---- */
const alle = fs.readdirSync(path.join(__dirname, 'js')).map(lies).concat(fs.readFileSync(path.join(__dirname, 'shell.html'), 'utf8')).join('\n');
T('Keine Reste der 737 in sichtbaren Texten', !/JT8D|\b737\b|Boeing|Krueger|Sperry/.test(alle.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), (alle.replace(/\/\*[\s\S]*?\*\//g, '').match(/.{30}(JT8D|\b737\b|Boeing|Krueger|Sperry).{20}/) || [''])[0]);
T('21 Kapitel im Systemführer', (doc.match(/^ {2}\{ id: '/gm) || []).length === 21, (doc.match(/^ {2}\{ id: '/gm) || []).length);

console.log((ok + fehler) + ' Prüfungen, ' + ok + ' gut, ' + fehler + ' Fehler (beste Gleitzahl ' + rund(best, 1) + ' bei ' + vmd + ' kt, VREF45 bei MLW ' + rund(vs45 * 1.23, 0) + ' kt, 1,3-g-Grenze bei 38 t FL' + ceil(38, 1.3) / 100 + ')');
process.exit(fehler ? 1 : 0);
