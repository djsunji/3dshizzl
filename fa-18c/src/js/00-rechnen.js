/* F/A-18C, Teil 00: Rechenkern ohne Bild. Zwei F404-GE-402 mit Nachbrenner und Verstelldüse, Punktmasse mit Auftrieb, Widerstand und Lastvielfachem,
   Klappenplan der Flugsteuerung, Hydraulik, Bordnetz, Kraftstoff, Fahrwerk und die geführten Abläufe. Geprüft von pruefen.js.
   Hauptmasse: Länge 17,07 m, Spannweite 11,43 m, Flügelfläche 37,16 m², Schub je Triebwerk 78,7 kN mit Nachbrenner. Die Polare und die Klappenpläne sind Lehrwerte. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const G0 = 9.81, KT = 0.5144, FT = 0.3048;
const AC = { S: 37.16, b: 11.43, m0: 14500, mil: 49, ab: 78.7, fuel: 4925, gMax: 7.5, aLex: 0.45 };          // kg und kN; Masse: Luftpolizei mit halbem Kraftstoff
const TANKS = [1350, 800, 650, 1325, 400, 400];                                                         // kg: Tank 1 bis 4, Flügel links und rechts (Aufteilung gerundet, Summe 4925)
function newEng() { return { n1: 0, n2: 0, egt: 15, ff: 0, noz: 80, thr: 0, ab: 0, run: false, crank: false, light: 0, fail: false }; }
function newState() {
  return { e: [newEng(), newEng()], thr: [0, 0], apu: 0, apuOn: false, crankTo: 0, bat: true, gen: [true, true], volts: 24, hyd: [0, 0], hydOn: [true, true], fuel: TANKS.slice(), fuelX: 20,
    fly: false, tas: 0, alt: 0, aTo: null, alpha: 0, gz: 1, gCmd: 1, bank: 0, bankTo: 0, pit: 0, gam: 0, roll: 0, buf: 0, lim: false, clean: 1,
    stX: 0, stY: 0, ped: 0, flap: 'HALF', lef: 0, tef: 0, ail: [0, 0], stab: [0, 0], rud: [0, 0], sbk: 0, sbkTo: 0, fcs: 'CAS',
    gear: 1, gearTo: 1, hook: 0, hookTo: 0, probe: 0, probeTo: 0, can: 0, canTo: 0, fold: 0, foldTo: 0, sw: { nav: false, strobe: false, form: false, land: false },
    seq: null, note: null, noteN: 0, t: 0, warn: {}, man: '', rad: 0, dist: 0 };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }

/* ---------- Atmosphäre ---------- */
const isaT = h => Math.max(216.65, 288.15 - 0.0065 * h);
const isaRho = h => h < 11000 ? 1.225 * Math.pow(1 - 2.25577e-5 * h, 4.2559) : 0.3639 * Math.exp(-(h - 11000) / 6341.6);
const sound = h => Math.sqrt(1.4 * 287.05 * isaT(h));
const machOf = (tas, h) => tas / sound(h);
/* Angezeigte Fahrt (kalibriert) aus der wahren, mit Kompressibilität im Unterschall; darüber genähert */
function casOf(tas, h) { const M = machOf(tas, h), p = isaRho(h) * 287.05 * isaT(h), qc = p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 2 / 7) - 1)); }
function tasOfCas(cas, h) { let a = 10, b = 700; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (casOf(m, h) < cas) a = m; else b = m; } return (a + b) / 2; }

/* ---------- Auftrieb und Widerstand. lex = false: gedachter Flügel ohne Wirbel der Strakes, zum Vergleich ---------- */
function clOf(a, flap, lex) {
  const f = flap === 'FULL' ? 0.7 : flap === 'HALF' ? 0.45 : 0;
  const base = 0.06 * a * (1 - 0.74 * sstep(13, 50, a));                                                                                                              // Flügel allein: die Strömung löst ab etwa 15° zunehmend ab
  const vort = lex === false ? 0 : 1.6 * Math.pow(Math.sin(clamp(a, 0, 90) * D2R), 1.35) * (1 - 0.8 * sstep(36, 62, a));                                           // Wirbelauftrieb wächst mit dem Anstellwinkel, bis die Wirbel platzen
  return base + vort + f * (1 - 0.8 * sstep(14, 34, a));
}
function alphaOf(cl, flap) { let a = -8, b = 36; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (clSigned(m, flap) < cl) a = m; else b = m; } return (a + b) / 2; }
const clSigned = (a, flap) => a >= 0 ? clOf(a, flap) : clOf(0, flap) + 0.06 * a;
let CLMAX = {}; ['AUTO', 'HALF', 'FULL'].forEach(f => { let m = 0; for (let a = 0; a < 45; a += 0.5) m = Math.max(m, clOf(a, f)); CLMAX[f] = m; });
/* Widerstandsbeiwert ohne Auftrieb über der Machzahl, mit dem Anstieg im schallnahen Bereich */
const cd0Of = M => 0.021 + 0.024 * sstep(0.84, 1.08, M) - 0.002 * sstep(1.15, 1.9, M);
function cdParts(E, cl, M) {
  const i = (0.115 + 0.12 * sstep(0.9, 1.4, M)) * cl * cl + 0.05 * Math.pow(Math.max(0, cl - 0.9), 2);
  return { zero: cd0Of(M) - cd0Of(0), par: cd0Of(0) + (E.clean ? 0 : 0.007), ind: i, add: 0.022 * E.gear + 0.055 * E.sbk + (E.flap === 'FULL' ? 0.075 : E.flap === 'HALF' ? 0.035 : 0) };
}
/* Schub eines Triebwerks in kN für volle Leistung ohne und mit Nachbrenner */
const milThr = (h, M) => AC.mil * Math.pow(isaRho(h) / 1.225, 0.78) * (1 - 0.22 * Math.min(M, 0.6) + 0.16 * sstep(0.6, 1.4, M));
const abThr = (h, M) => AC.ab * Math.pow(isaRho(h) / 1.225, 0.78) * (1 + 0.42 * sstep(0.3, 1.6, M));

/* ---------- Klappenplan (Lehrwerte): Vorderklappe folgt Anstellwinkel und Mach, Hinterklappe hilft bei mittlerem Anstellwinkel ---------- */
function flapPlan(E, M, cas) {
  if (E.flap === 'AUTO') { const k = 1 - sstep(0.75, 1.05, M); return { lef: E.fly ? clamp(1.35 * (E.alpha - 1), -3, 33) * k : 0, tef: E.fly ? 17 * sstep(2, 9, E.alpha) * (1 - sstep(18, 30, E.alpha)) * k : 0, droop: 0 }; }
  const slow = 1 - sstep(195, 250, cas), full = E.flap === 'FULL';
  return { lef: E.fly ? clamp(12 + 1.1 * (E.alpha - 3), 0, 33) * slow : 12, tef: (full ? 45 : 30) * slow, droop: (full ? 42 : 30) * slow };
}

/* ---------- Triebwerk: Schubhebel 0 bis 100 (MIL), bis 150 (voller Nachbrenner) ---------- */
function stepEng(E, i, dt) {
  const e = E.e[i], T0 = 15, th = e.fail ? 0 : E.thr[i], to = (v, k) => (v < 0 ? 0 : 1 - Math.exp(-dt * k));
  if (!e.run) {
    const cr = e.crank && E.apu > 0.9 ? 28 : 0; e.n2 += (cr - e.n2) * to(1, cr ? 0.28 : 0.16); e.n1 += (cr * 0.35 - e.n1) * to(1, 0.2);
    if (e.crank && e.n2 > 12 && th > 0) { e.light += dt; if (e.light > 0.8) e.run = true; }
    e.egt += (T0 - e.egt) * to(1, 0.05); e.ff = 0; e.ab = 0; e.noz += (80 - e.noz) * to(1, 0.8); if (e.n2 < 0.05) e.n2 = 0; if (e.n1 < 0.05) e.n1 = 0;
  } else if (th <= 0) { e.run = false; e.light = 0; }
  else {
    const mil = Math.min(th, 100) / 100, n2T = 67 + 32 * Math.pow(mil, 0.75), n1T = 33 + 66 * Math.pow(mil, 0.9), k = e.n2 < 62 ? 0.2 : 0.9;
    e.n2 += (n2T - e.n2) * to(1, k); e.n1 += (n1T - e.n1) * to(1, k * 1.0); if (e.n2 > 60) { e.crank = false; }
    const abT = th > 100 && e.n2 > 92 ? (th - 100) / 50 : 0; e.ab += clamp(abT - e.ab, -dt * 1.6, dt * 0.8);
    const egtT = e.n2 < 62 ? 640 : 380 + 440 * Math.pow(mil, 1.4) + 15 * e.ab; e.egt += (egtT - e.egt) * to(1, 0.7);
    const nT = e.ab > 0.01 ? 45 + 50 * e.ab : mil < 0.08 ? 78 : lerp(60, 12, sstep(0.08, 0.95, mil)); e.noz += (nT - e.noz) * to(1, 2.2);
    const f = Math.pow(clamp((e.n2 - 62) / 37, 0, 1), 1.5), M = machOf(E.tas, E.alt); e.thr = lerp(1.6 + (milThr(E.alt, M) - 1.6) * f, abThr(E.alt, M), e.ab);
    e.ff = lerp(280 + 3700 * f * Math.pow(isaRho(E.alt) / 1.225, 0.78), 14200 * Math.pow(isaRho(E.alt) / 1.225, 0.78), e.ab);
  }
  if (!e.run) e.thr = 0;
}

/* ---------- ein Zeitschritt ---------- */
function stepSim(E, dt) {
  E.t += dt; if (E.seq) stepSeq(E, dt);
  E.apu = clamp(E.apu + (E.apuOn ? dt / 6 : -dt / 5), 0, 1);
  stepEng(E, 0, dt); stepEng(E, 1, dt);
  const run = E.e.map(e => e.n2 > 55), M = machOf(E.tas, E.alt), cas = casOf(E.tas, E.alt) / KT;
  /* Hydraulik 3000 psi, Bordnetz */
  [0, 1].forEach(i => { const p = E.hydOn[i] && E.e[i].n2 > 25 ? 3000 : 0; E.hyd[i] += (p - E.hyd[i]) * (1 - Math.exp(-dt * 1.7)); });
  const g = [0, 1].map(i => run[i] && E.gen[i]), any = g[0] || g[1]; E.volts += ((any ? 28 : E.bat ? 24 : 0) - E.volts) * (1 - Math.exp(-dt * 5));
  const pw = Math.max(E.hyd[0], E.hyd[1]) / 3000, mv = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt);
  /* Kraftstoff: Flügel und Tank 1 und 4 fördern in die Entnahmetanks 2 und 3 */
  E.e.forEach((e, i) => {
    let q = e.ff / 3600 * dt * E.fuelX; const feed = 1 + i;                                                          // Tank 2 (Triebwerk 1), Tank 3 (Triebwerk 2)
    const take = (k, n) => { const x = Math.min(E.fuel[k], n); E.fuel[k] -= x; return x; };
    q -= take(4 + i, q); if (q > 1e-9) q -= take(i ? 3 : 0, q); if (q > 1e-9) q -= take(i ? 0 : 3, q); if (q > 1e-9) q -= take(feed, q); if (q > 1e-9) q -= take(3 - feed, q);
    if (q > 1e-6 && e.run && e.ff) { e.fail = true; e.run = false; }
  });
  /* Flug: Punktmasse. gCmd ist das verlangte Lastvielfache, der Rechner begrenzt es */
  if (E.fly) {
    const rho = isaRho(E.alt), q = 0.5 * rho * E.tas * E.tas, W = AC.m0 * G0, nAero = q * AC.S * CLMAX[E.flap] / W;
    const want = E.man === 'alpha' ? null : E.gCmd; let cl;
    if (want == null) { const aT = E.aCmd; E.alpha += clamp(aT - E.alpha, -9 * dt, 9 * dt); cl = clSigned(E.alpha, E.flap); E.gz = q * AC.S * cl / W; E.lim = false; }
    else {
      const lim = Math.min(want, AC.gMax); E.lim = want > AC.gMax + 0.01 || lim > nAero; const n = Math.min(lim, nAero); E.gz += clamp(n - E.gz, -4 * dt, 3 * dt);
      cl = E.gz * W / (q * AC.S); const aT = alphaOf(cl, E.flap); E.alpha += (aT - E.alpha) * (1 - Math.exp(-dt * 6));
    }
    const c = cdParts(E, cl, M), D = q * AC.S * (c.zero + c.par + c.ind + c.add), Th = (E.e[0].thr + E.e[1].thr) * 1000;
    E.D = { zero: q * AC.S * c.zero, par: q * AC.S * (c.par + c.add), ind: q * AC.S * c.ind, sum: D }; E.Th = Th; E.L = q * AC.S * cl;
    const gb = E.bank * D2R;
    if (E.man === 'climb') E.gam += (Math.asin(clamp((Th - D) / W, -0.4, 0.95)) - E.gam) * (1 - Math.exp(-dt * 0.9));
    else if (E.man === 'approach') E.gam += (-3 * D2R - E.gam) * (1 - Math.exp(-dt));
    else E.gam += (0 - E.gam) * (1 - Math.exp(-dt * 1.2));
    const free = !E.holdV; if (free && E.man !== 'climb') E.tas = clamp(E.tas + (Th * Math.cos(E.alpha * D2R) - D) / AC.m0 * dt * (E.man === 'accel' ? 6 : 1), 55, 620);
    if (E.man === 'climb') E.alt = clamp(E.alt + E.tas * Math.sin(E.gam) * dt * 2, 0, 15240); else if (E.aTo != null) E.alt += clamp(E.aTo - E.alt, -150 * dt, 150 * dt);
    const nh = E.gz * Math.sin(gb); E.rad = Math.abs(nh) > 0.05 ? E.tas * E.tas / (G0 * Math.abs(nh)) : 0; E.om = E.rad ? E.tas / E.rad / D2R : 0;
    const rT = clamp((E.bankTo - E.bank) * 2.6, -160, 160); E.roll += (rT - E.roll) * (1 - Math.exp(-dt * 7)); E.bank += E.roll * dt;
    if (E.man === 'roll' && E.bank >= E.bankTo - 0.5 && E.bankTo >= 360) { E.bank -= 360; E.bankTo -= 360; E.roll = 0; }
    E.pit = E.alpha + E.gam / D2R * Math.cos(gb); E.buf = sstep(17, 28, E.alpha) * (1 - 0.35 * sstep(38, 50, E.alpha));
  } else { E.alpha = 0; E.gz = 1; E.bank = E.roll = E.gam = E.pit = E.buf = 0; E.lim = false; E.D = null; E.tas = 0; E.alt = 0; E.rad = E.om = 0; E.L = 0; E.Th = (E.e[0].thr + E.e[1].thr) * 1000; }
  /* Ruder: Klappenplan plus Steuerausschläge. Ohne Hydraulik bleibt alles stehen */
  const P = flapPlan(E, M, cas), sp = pw > 0.4 ? 1 : 0;
  E.lef = mv(E.lef, P.lef, 15 * sp); E.tef = mv(E.tef, P.tef, 18 * sp);
  const rol = E.fly ? clamp(E.roll / 160, -1, 1) + E.stX : E.stX, hi = 1 - sstep(0.85, 1.1, M), fast = 1 - 0.6 * sstep(250, 550, cas), st0 = E.fly ? clamp(-1.2 - 0.32 * E.alpha - 0.7 * (E.gz - 1) + (E.flap === 'AUTO' ? 0 : 1), -14, 4) : 0;
  const pit = E.fly ? st0 - 5 * E.stY : -E.stY * (E.stY > 0 ? 20 : 9), dif = 7 * rol * fast;                                       // Vorzeichen: Hinterkante nach oben negativ
  [0, 1].forEach(i => { const s = i ? 1 : -1; E.ail[i] = mv(E.ail[i], clamp(P.droop - s * 25 * rol * hi * fast, -25, 45), 100 * sp); E.stab[i] = mv(E.stab[i], clamp(pit - s * dif, -24, 10.5), 40 * sp);
    const toe = !E.fly || E.flap !== 'AUTO' ? (E.fly && E.alpha > 12 ? 0 : -s * 25 * (E.fly ? 1 - sstep(150, 230, cas) : 0)) : 0; E.rud[i] = mv(E.rud[i], clamp(toe + 30 * E.ped + 8 * rol * (E.fly ? 1 : 0), -30, 30), 82 * sp); });
  E.sbk = mv(E.sbk, E.sbkTo, 0.42 * sp);
  E.gear = clamp(E.gear + (E.gearTo ? 1 : -1) * dt / 6, 0, 1); if (!E.fly) { E.gear = 1; E.gearTo = 1; }
  E.hook = mv(E.hook, E.hookTo, 0.6); E.probe = mv(E.probe, E.probeTo, 0.25); E.can = mv(E.can, E.fly ? 0 : E.canTo, 0.16); E.fold = E.fly ? 0 : mv(E.fold, E.foldTo, 0.18);
  E.cas = cas; E.M = M;
  E.warn = { eng: E.e.map(e => E.seq && E.seq.n !== 'stop' && e.fail), hyd: E.hyd.map(p => p < 1500 && (E.fly || run[0] || run[1])), gen: g.map((v, i) => !v && (E.fly || run[0] || run[1])), fuel: E.fuel.reduce((a, b) => a + b, 0) < 900, gear: E.fly && E.gear < 0.99 && E.flap !== 'AUTO' && cas < 175 && E.gearTo === 0, gearV: E.fly && E.gear > 0.02 && cas > 252, aoa: E.fly && E.alpha > 33 };
}

/* ---------- Zustände und Abläufe ---------- */
function coldState(E) { const n = newState(), t = E.noteN; Object.assign(E, n); E.noteN = t + 1; return E; }
function idleState(E) { coldState(E); E.thr = [5, 5]; E.e.forEach(e => { Object.assign(e, { run: true, n1: 37, n2: 70.4, egt: 390, noz: 78, thr: 2, ff: 420 }); }); E.hyd = [3000, 3000]; E.volts = 28; E.sw.nav = true; for (let i = 0; i < 240; i++) stepSim(E, 1 / 60); return E; }
/* o: kt (angezeigt) oder mach, ft, flap, gear, g, bank, thr, man */
function flyState(E, o) {
  o = o || {}; coldState(E); E.fly = true; E.alt = (o.ft == null ? 10000 : o.ft) * FT; E.tas = o.mach ? o.mach * sound(E.alt) : tasOfCas((o.kt || 350) * KT, E.alt); E.flap = o.flap || 'AUTO'; E.gear = E.gearTo = o.gear ? 1 : 0; E.thr = [o.thr || 75, o.thr || 75];
  const ab = E.thr[0] > 100 ? (E.thr[0] - 100) / 50 : 0; E.e.forEach(e => { Object.assign(e, { run: true, n1: 90, n2: 93, egt: 700, noz: 20, ab: ab }); }); E.hyd = [3000, 3000]; E.volts = 28; E.sw.nav = true; E.sw.strobe = true; E.man = o.man || 'level'; E.holdV = o.holdV !== false; E.gCmd = o.g || 1; E.bank = E.bankTo = o.bank || 0; E.aCmd = o.alpha == null ? 5 : o.alpha;
  for (let i = 0; i < 360; i++) stepSim(E, 1 / 60); E.sbkTo = o.sbk || 0; return E;
}
const all2 = (E, v) => { E.thr = [v, v]; };
const SEQ = {
  start: [[0, 'st1', E => { coldState(E); E.can = E.canTo = 0; E.apuOn = true; E.sw.nav = true; }], [7, 'st2', E => { E.e[1].crank = true; }], [10, 'st3', E => { E.thr[1] = 5; }], [22, 'st4', E => {}], [27, 'st5', E => { E.e[0].crank = true; }], [30, 'st5', E => { E.thr[0] = 5; }], [43, 'st6', E => { E.apuOn = false; }], [47, 'st7', E => {}, 1]],
  stop: [[0, 'sd1', E => { all2(E, 5); E.flap = 'HALF'; }], [3, 'sd2', E => { E.thr[0] = 0; }], [8, 'sd3', E => { E.thr[1] = 0; E.canTo = 0; }], [22, 'sd4', E => {}, 1]],
  check: [[0, 'fc1', E => { E.stY = 1; }], [1.6, 'fc2', E => { E.stY = -1; }], [3.2, 'fc3', E => { E.stY = 0; E.stX = -1; }], [4.8, 'fc4', E => { E.stX = 1; }], [6.4, 'fc5', E => { E.stX = 0; E.ped = -1; }], [7.8, 'fc6', E => { E.ped = 1; }], [9.2, 'fc7', E => { E.ped = 0; E.sbkTo = 1; }], [12.4, 'fc8', E => { E.sbkTo = 0; }, 1]],
  ab: [[0, 'ab1', E => { all2(E, 60); }], [3.5, 'ab2', E => { all2(E, 100); }], [8, 'ab3', E => { all2(E, 112); }], [11.5, 'ab4', E => { all2(E, 150); }], [18, 'ab5', E => { all2(E, 60); }, 1]],
  roll: [[0, 'ro1', E => { E.man = 'level'; E.bankTo = 60; }], [2.4, 'ro2', E => { E.bankTo = -60; }], [5.2, 'ro3', E => { E.bankTo = 0; }], [7.4, 'ro4', E => {}, 1]],
  turn: [[0, 'tu1', E => { E.bankTo = 60; E.gCmd = 2; }], [5, 'tu2', E => { E.bankTo = 75.5; E.gCmd = 4; }], [10, 'tu3', E => { E.bankTo = 82.3; E.gCmd = 7.5; E.thr = [150, 150]; }], [16, 'tu4', E => { E.bankTo = 0; E.gCmd = 1; E.thr = [80, 80]; }, 1]],
  accel: [[0, 'ac1', E => { E.holdV = true; }], [2.5, 'ac2', E => { E.holdV = false; E.man = 'accel'; all2(E, 150); }], [30, 'ac5', E => { E.holdV = true; E.man = 'level'; }, 1]],
  intercept: [[0, 'in1', E => { E.sw.strobe = true; }], [6, 'in2', E => { E.bankTo = 25; }], [7.2, 'in2', E => { E.bankTo = -25; }], [8.6, 'in2', E => { E.bankTo = 25; }], [10, 'in2', E => { E.bankTo = -25; }], [11.4, 'in2', E => { E.bankTo = 0; }], [15, 'in3', E => { E.bankTo = -20; E.gCmd = 1.06; }], [23, 'in4', E => { E.bankTo = 0; E.gCmd = 1; }, 1]],
  fail: [[0, 'ef1', E => { E.e.forEach(e => { e.fail = false; }); }], [3, 'ef2', E => { E.e[0].fail = true; E.ped = 0.14; }], [8, 'ef3', E => { E.thr[1] = 100; }], [13, 'ef4', E => {}, 1]]
};
function runSeq(E, n) { if (!SEQ[n]) return; E.seq = { n: n, t: 0, i: 0 }; stepSeq(E, 0); }
function stepSeq(E, dt) { const s = E.seq, L = SEQ[s.n]; s.t += dt; while (E.seq === s && s.i < L.length && s.t >= L[s.i][0]) { const q = L[s.i++], keep = E.seq; q[2](E); E.seq = keep; say(E, q[1]); if (q[3]) { E.seq = null; return; } } }
