/* F-22A, Teil 00: Rechenkern ohne Bild. Zwei F119-PW-100 mit Nachbrenner und Schubvektordüse, Punktmasse mit Auftrieb, Widerstand und Lastvielfachem,
   Klappenplan der Flugsteuerung, Bremsen mit den Rudern, Hydraulik, Bordnetz, Kraftstoff, Fahrwerk, Waffenschächte und die geführten Abläufe. Geprüft von pruefen.js.
   Hauptmasse: Länge 18,92 m, Spannweite 13,56 m, Flügelfläche 78,04 m², Schub je Triebwerk 116 kN ohne und 156 kN mit Nachbrenner. Die Polare, der Schubverlauf und die Klappenpläne sind Lehrwerte. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const G0 = 9.81, KT = 0.5144, FT = 0.3048;
const AC = { S: 78.04, b: 13.56, m0: 25000, mil: 116, ab: 156, fuel: 8200, gMax: 9 };                   // kg und kN; Masse: halber Kraftstoff, acht Lenkwaffen in den Schächten
const TV_ALPHA = 28;                                                                                     // Lehrwert: so weit hebt das Höhenleitwerk die Nase ohne Schubvektor
const TANKS = [1400, 900, 900, 1400, 1800, 1800];                                                       // kg: vorn, Entnahme links und rechts, hinten, Flügel links und rechts (Aufteilung angenommen, Summe 8200)
function newEng() { return { n1: 0, n2: 0, egt: 15, ff: 0, noz: 80, thr: 0, ab: 0, run: false, crank: false, light: 0, fail: false }; }
function newState() {
  return { e: [newEng(), newEng()], thr: [0, 0], apu: 0, apuOn: false, crankTo: 0, bat: true, gen: [true, true], volts: 24, hyd: [0, 0], hydOn: [true, true], fuel: TANKS.slice(), fuelX: 2,
    fly: false, tas: 0, alt: 0, aTo: null, alpha: 0, gz: 1, gCmd: 1, bank: 0, bankTo: 0, pit: 0, gam: 0, roll: 0, buf: 0, lim: false, clean: 1,
    stX: 0, stY: 0, ped: 0, flap: 'HALF', lef: 0, tef: 0, fla: [0, 0], ail: [0, 0], stab: [0, 0], rud: [0, 0], sbk: 0, sbkTo: 0, tv: 0, tvOn: true,
    gear: 1, gearTo: 1, bay: 0, bayTo: 0, side: 0, sideTo: 0, rcp: 0, rcpTo: 0, can: 0, canTo: 0, sw: { nav: false, strobe: false, form: false, land: false },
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

/* ---------- Auftrieb und Widerstand. vor = false: gedachter Flügel ohne Wirbel, zum Vergleich ---------- */
function clOf(a, flap, vor) {
  const f = flap === 'FULL' ? 0.36 : flap === 'HALF' ? 0.2 : 0;
  const base = 0.048 * a * (1 - 0.72 * sstep(14, 52, a));                                             // anliegende Strömung: kleine Streckung, deshalb flacher Anstieg
  const vort = vor === false ? 0 : 1.35 * Math.pow(Math.sin(clamp(a, 0, 90) * D2R), 1.4) * (1 - 0.75 * sstep(38, 70, a));      // Wirbel von Rumpfkante und Flügelvorderkante, bis sie platzen
  return base + vort + f * (1 - 0.8 * sstep(16, 36, a));
}
const clSigned = (a, flap) => a >= 0 ? clOf(a, flap) : clOf(0, flap) + 0.048 * a;
function alphaOf(cl, flap) { let a = -8, b = 36; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (clSigned(m, flap) < cl) a = m; else b = m; } return (a + b) / 2; }
const CLMAX = {}; ['AUTO', 'HALF', 'FULL'].forEach(f => { let m = 0; for (let a = 0; a < 45; a += 0.5) m = Math.max(m, clOf(a, f)); CLMAX[f] = m; });
/* Widerstandsbeiwert ohne Auftrieb über der Machzahl, mit dem Anstieg im schallnahen Bereich */
const cd0Of = M => 0.0105 + 0.0135 * sstep(0.86, 1.1, M) - 0.0025 * sstep(1.15, 1.8, M);
/* Zusatzwiderstand: Fahrwerk, Bremsen mit den Rudern, Klappen, offene Schächte, gedachte Aussenlasten (ext) */
function cdParts(E, cl, M) {
  const i = (0.16 + 0.16 * sstep(0.95, 1.6, M)) * cl * cl + 0.05 * Math.pow(Math.max(0, cl - 1), 2);
  return { zero: cd0Of(M) - cd0Of(0), par: cd0Of(0), ind: i, add: 0.016 * E.gear + 0.04 * E.sbk + (E.flap === 'FULL' ? 0.045 : E.flap === 'HALF' ? 0.02 : 0) + 0.006 * (E.bay || 0) + 0.002 * (E.side || 0) + (E.ext ? 0.0085 : 0) };
}
/* Schub eines Triebwerks in kN für volle Leistung ohne und mit Nachbrenner */
const milThr = (h, M) => AC.mil * Math.pow(isaRho(h) / 1.225, 0.78) * (1 - 0.15 * Math.min(M, 0.6) + 0.14 * sstep(0.6, 1.4, M) - 0.16 * sstep(1.5, 2.2, M));
const abThr = (h, M) => AC.ab * Math.pow(isaRho(h) / 1.225, 0.78) * (1 + 0.30 * sstep(0.3, 1.6, M) - 0.16 * sstep(1.8, 2.4, M));

/* ---------- Verdichtungsstösse: Anteil des Gesamtdrucks, der übrig bleibt. Einlauf: Schrägstoss mit 10° Umlenkung, dahinter senkrechter Stoss (Umlenkung ist ein Lehrwert) ---------- */
const normRec = M => M <= 1 ? 1 : Math.pow(2.4 * M * M / (0.4 * M * M + 2), 3.5) * Math.pow(2.4 / (2.8 * M * M - 0.4), 2.5);
const CARET_D = 10 * D2R, CARET_M = 1.42;                                                                // unter Mach 1,42 kann ein Schrägstoss mit 10° nicht anliegen
const shockBeta = M => { const f = b => 2 / Math.tan(b) * (M * M * Math.pow(Math.sin(b), 2) - 1) / (M * M * (1.4 + Math.cos(2 * b)) + 2) - Math.tan(CARET_D); let b = Math.asin(1 / M); while (f(b) < 0 && b < PI / 2) b += 0.01; let a = b - 0.01; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return b; };
function caretRec(M) { if (M <= CARET_M) return normRec(M); const b = shockBeta(M), n = M * Math.sin(b), M2 = Math.sqrt((n * n + 5) / (7 * n * n - 1)) / Math.sin(b - CARET_D); return normRec(n) * normRec(M2); }
/* ---------- Druckkabine: bis 8000 ft wie aussen, dann konstant, ab 5 psi Unterschied steigt sie mit (bei Kampfflugzeugen üblicher Verlauf) ---------- */
function cabin(h) { const pa = isaRho(h) * 2.8705 * isaT(h), p8 = isaRho(2438.4) * 2.8705 * isaT(2438.4), pc = pa >= p8 ? pa : Math.min(p8, pa + 344.7); let a = 0, b = 20000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (isaRho(m) * 2.8705 * isaT(m) > pc) a = m; else b = m; } return { pa: pa, pc: pc, ft: a / FT }; }

/* ---------- Klappenplan (Lehrwerte): Die Vorderklappe folgt Anstellwinkel und Mach, die inneren Hinterklappen (Flaperons) helfen beim Kurven ---------- */
function flapPlan(E, M, cas) {
  if (E.flap === 'AUTO') { const k = 1 - sstep(0.8, 1.05, M); return { lef: E.fly ? clamp(1.25 * (E.alpha - 2), -3, 35) * k : 0, tef: E.fly ? 14 * sstep(3, 10, E.alpha) * (1 - sstep(20, 34, E.alpha)) * k : 0, droop: 0 }; }
  const slow = 1 - sstep(220, 270, cas), full = E.flap === 'FULL';
  return { lef: E.fly ? clamp(10 + 1.0 * (E.alpha - 4), 0, 35) * slow : 10, tef: (full ? 35 : 20) * slow, droop: (full ? 20 : 10) * slow };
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
    const f = Math.pow(clamp((e.n2 - 62) / 37, 0, 1), 1.5), M = machOf(E.tas, E.alt); e.thr = lerp(4 + (milThr(E.alt, M) - 4) * f, abThr(E.alt, M), e.ab);
    e.ff = lerp(500 + 9000 * f * Math.pow(isaRho(E.alt) / 1.225, 0.78), 28500 * Math.pow(isaRho(E.alt) / 1.225, 0.78), e.ab);
  }
  if (!e.run) e.thr = 0;
}

/* ---------- ein Zeitschritt ---------- */
function stepSim(E, dt) {
  E.t += dt; if (E.seq) stepSeq(E, dt);
  E.apu = clamp(E.apu + (E.apuOn ? dt / 6 : -dt / 5), 0, 1);
  stepEng(E, 0, dt); stepEng(E, 1, dt);
  const run = E.e.map(e => e.n2 > 55), M = machOf(E.tas, E.alt), cas = casOf(E.tas, E.alt) / KT;
  /* Hydraulik 4000 psi, Bordnetz 270 V Gleichstrom; im Notfall liefert das Hilfsgerät oder die Batterie */
  [0, 1].forEach(i => { const p = E.hydOn[i] && E.e[i].n2 > 25 ? 4000 : 0; E.hyd[i] += (p - E.hyd[i]) * (1 - Math.exp(-dt * 1.7)); });
  const g = [0, 1].map(i => run[i] && E.gen[i]), any = g[0] || g[1]; E.volts += ((any || E.apu > 0.95 ? 270 : E.bat ? 220 : 0) - E.volts) * (1 - Math.exp(-dt * 5));
  const pw = Math.max(E.hyd[0], E.hyd[1]) / 4000, mv = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt);
  /* Kraftstoff: Flügel, vorderer und hinterer Tank fördern in die beiden Entnahmetanks */
  E.e.forEach((e, i) => {
    let q = e.ff / 3600 * dt * E.fuelX; const feed = 1 + i;                                                          // Entnahmetank links (Triebwerk 1), rechts (Triebwerk 2)
    const take = (k, n) => { const x = Math.min(E.fuel[k], n); E.fuel[k] -= x; return x; };
    q -= take(4 + i, q); if (q > 1e-9) q -= take(i ? 3 : 0, q); if (q > 1e-9) q -= take(i ? 0 : 3, q); if (q > 1e-9) q -= take(feed, q); if (q > 1e-9) q -= take(3 - feed, q);
    if (q > 1e-6 && e.run && e.ff) { e.fail = true; e.run = false; }
  });
  /* Flug: Punktmasse. gCmd ist das verlangte Lastvielfache, der Rechner begrenzt es */
  if (E.fly) {
    const rho = isaRho(E.alt), q = 0.5 * rho * E.tas * E.tas, W = AC.m0 * G0, nAero = q * AC.S * CLMAX[E.flap] / W;
    const want = E.man === 'alpha' ? null : E.gCmd; let cl;
    if (want == null) { const aT = Math.min(E.aCmd, E.tvOn ? 62 : TV_ALPHA); E.alpha += clamp(aT - E.alpha, -14 * dt, 14 * dt); cl = clSigned(E.alpha, E.flap); E.gz = (q * AC.S * cl + (E.e[0].thr + E.e[1].thr) * 1000 * Math.sin(E.alpha * D2R)) / W; E.lim = false; }                  // bei grossem Anstellwinkel trägt der Schub mit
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
    const free = !E.holdV; if (free && E.man !== 'climb') E.tas = clamp(E.tas + (Th * Math.cos(E.alpha * D2R) - D) / AC.m0 * dt * (E.man === 'accel' ? 6 : 1), 50, 700);
    if (E.man === 'climb') E.alt = clamp(E.alt + E.tas * Math.sin(E.gam) * dt * 2, 0, 18288); else if (E.aTo != null) E.alt += clamp(E.aTo - E.alt, -150 * dt, 150 * dt);
    const nh = E.gz * Math.sin(gb); E.rad = Math.abs(nh) > 0.05 ? E.tas * E.tas / (G0 * Math.abs(nh)) : 0; E.om = E.rad ? E.tas / E.rad / D2R : 0;
    const rT = clamp((E.bankTo - E.bank) * 2.6, -160, 160); E.roll += (rT - E.roll) * (1 - Math.exp(-dt * 7)); E.bank += E.roll * dt;
    if (E.man === 'roll' && E.bank >= E.bankTo - 0.5 && E.bankTo >= 360) { E.bank -= 360; E.bankTo -= 360; E.roll = 0; }
    E.pit = E.alpha + E.gam / D2R * Math.cos(gb); E.buf = 0.55 * sstep(20, 34, E.alpha) * (1 - 0.35 * sstep(42, 60, E.alpha));
  } else { E.alpha = 0; E.gz = 1; E.bank = E.roll = E.gam = E.pit = E.buf = 0; E.lim = false; E.D = null; E.tas = 0; E.alt = 0; E.rad = E.om = 0; E.L = 0; E.Th = (E.e[0].thr + E.e[1].thr) * 1000; }
  /* Ruder: Klappenplan plus Steuerausschläge. Ohne Hydraulik bleibt alles stehen */
  const P = flapPlan(E, M, cas), sp = pw > 0.4 ? 1 : 0;
  E.lef = mv(E.lef, P.lef, 18 * sp); E.tef = mv(E.tef, P.tef, 20 * sp); E.sbk = mv(E.sbk, E.sbkTo, 0.7 * sp);
  const rol = E.fly ? clamp(E.roll / 160, -1, 1) + E.stX : E.stX, hi = 1 - 0.7 * sstep(0.85, 1.2, M), fast = 1 - 0.6 * sstep(280, 600, cas), st0 = E.fly ? clamp(-0.6 - 0.28 * E.alpha - 0.5 * (E.gz - 1) + (E.flap === 'AUTO' ? 0 : 1), -18, 4) : 0;
  const pit = E.fly ? st0 - 5 * E.stY : -E.stY * (E.stY > 0 ? 22 : 14), dif = 7 * rol * fast, B = E.sbk;                       // Vorzeichen: Hinterkante nach oben negativ
  /* Bremsen ohne Bremsklappe: Querruder hoch, Flaperons ab, beide Seitenruder nach aussen */
  [0, 1].forEach(i => { const s = i ? 1 : -1; E.ail[i] = mv(E.ail[i], clamp(P.droop - 25 * B - s * 25 * rol * hi * fast, -25, 25), 100 * sp); E.fla[i] = mv(E.fla[i], clamp(E.tef + 30 * B - s * 12 * rol * hi * fast, -20, 35), 70 * sp); E.stab[i] = mv(E.stab[i], clamp(pit - s * dif, -30, 25), 60 * sp);
    E.rud[i] = mv(E.rud[i], clamp(-s * 30 * B * -1 + 30 * E.ped + 8 * rol * (E.fly ? 1 : 0), -30, 30), 90 * sp); });
  /* Schubvektor: hilft dem Höhenleitwerk, wenn es langsam ist oder die Nase hoch steht. Positiv: Strahl nach oben, Nase nach oben */
  const need = E.fly ? sstep(14, 30, E.alpha) + 0.6 * (1 - sstep(140, 240, cas)) : 1, up = E.fly ? (E.man === 'alpha' ? clamp((Math.min(E.aCmd, 62) - E.alpha) / 7, -1, 1) * 14 + 6 * sstep(22, 50, E.alpha) : 2.4 * (E.gz - 1)) + 20 * E.stY : 20 * E.stY;
  E.tv = mv(E.tv, E.tvOn && (E.e[0].run || E.e[1].run) ? clamp(up * clamp(need, 0, 1), -20, 20) : 0, 40 * sp);
  E.gear = clamp(E.gear + (E.gearTo ? 1 : -1) * dt / 6, 0, 1); if (!E.fly) { E.gear = 1; E.gearTo = 1; }
  E.bay = mv(E.bay, E.bayTo, 0.9 * sp); E.side = mv(E.side, E.sideTo, 0.9 * sp); E.rcp = mv(E.rcp, E.rcpTo, 0.5); E.can = mv(E.can, E.fly ? 0 : E.canTo, 0.16);
  E.cas = cas; E.M = M;
  E.warn = { eng: E.e.map(e => E.seq && E.seq.n !== 'stop' && e.fail), hyd: E.hyd.map(p => p < 2000 && (E.fly || run[0] || run[1])), gen: g.map((v, i) => !v && (E.fly || run[0] || run[1])), fuel: E.fuel.reduce((a, b) => a + b, 0) < 1300, gear: E.fly && E.gear < 0.99 && E.flap !== 'AUTO' && cas < 175 && E.gearTo === 0, gearV: E.fly && E.gear > 0.02 && cas > 252, aoa: false };
}

/* ---------- Zustände und Abläufe ---------- */
function coldState(E) { const n = newState(), t = E.noteN; Object.assign(E, n); E.noteN = t + 1; return E; }
function idleState(E) { coldState(E); E.thr = [5, 5]; E.e.forEach(e => { Object.assign(e, { run: true, n1: 37, n2: 70.4, egt: 390, noz: 78, thr: 4, ff: 750 }); }); E.hyd = [4000, 4000]; E.volts = 270; E.sw.nav = true; for (let i = 0; i < 240; i++) stepSim(E, 1 / 60); return E; }
/* o: kt (angezeigt) oder mach, ft, flap, gear, g, bank, thr, man */
function flyState(E, o) {
  o = o || {}; coldState(E); E.fly = true; E.alt = (o.ft == null ? 10000 : o.ft) * FT; E.tas = o.mach ? o.mach * sound(E.alt) : tasOfCas((o.kt || 350) * KT, E.alt); E.flap = o.flap || 'AUTO'; E.gear = E.gearTo = o.gear ? 1 : 0; E.thr = [o.thr || 75, o.thr || 75]; E.ext = !!o.ext;
  const ab = E.thr[0] > 100 ? (E.thr[0] - 100) / 50 : 0; E.e.forEach(e => { Object.assign(e, { run: true, n1: 90, n2: 93, egt: 700, noz: 20, ab: ab }); }); E.hyd = [4000, 4000]; E.volts = 270; E.sw.nav = true; E.sw.strobe = true; E.man = o.man || 'level'; E.holdV = o.holdV !== false; E.gCmd = o.g || 1; E.bank = E.bankTo = o.bank || 0; E.aCmd = o.alpha == null ? 5 : o.alpha;
  for (let i = 0; i < 360; i++) stepSim(E, 1 / 60); E.sbkTo = o.sbk || 0; return E;
}
const all2 = (E, v) => { E.thr = [v, v]; };
const SEQ = {
  start: [[0, 'st1', E => { coldState(E); E.can = E.canTo = 0; E.apuOn = true; E.sw.nav = true; }], [7, 'st2', E => { E.e[1].crank = true; }], [10, 'st3', E => { E.thr[1] = 5; }], [22, 'st4', E => {}], [27, 'st5', E => { E.e[0].crank = true; }], [30, 'st5', E => { E.thr[0] = 5; }], [43, 'st6', E => { E.apuOn = false; }], [47, 'st7', E => {}, 1]],
  stop: [[0, 'sd1', E => { all2(E, 5); E.flap = 'HALF'; }], [3, 'sd2', E => { E.thr[0] = 0; }], [8, 'sd3', E => { E.thr[1] = 0; E.canTo = 0; }], [22, 'sd4', E => {}, 1]],
  check: [[0, 'fc1', E => { E.stY = 1; }], [1.6, 'fc2', E => { E.stY = -1; }], [3.2, 'fc3', E => { E.stY = 0; E.stX = -1; }], [4.8, 'fc4', E => { E.stX = 1; }], [6.4, 'fc5', E => { E.stX = 0; E.ped = -1; }], [7.8, 'fc6', E => { E.ped = 1; }], [9.2, 'fc7', E => { E.ped = 0; E.sbkTo = 1; }], [12.4, 'fc8', E => { E.sbkTo = 0; }, 1]],
  ab: [[0, 'ab1', E => { all2(E, 60); }], [3.5, 'ab2', E => { all2(E, 100); }], [8, 'ab3', E => { all2(E, 112); }], [11.5, 'ab4', E => { all2(E, 150); }], [18, 'ab5', E => { all2(E, 60); }, 1]],
  roll: [[0, 'ro1', E => { E.man = 'level'; E.bankTo = 60; }], [2.4, 'ro2', E => { E.bankTo = -60; }], [5.2, 'ro3', E => { E.bankTo = 0; }], [7.4, 'ro4', E => {}, 1]],
  turn: [[0, 'tu1', E => { E.bankTo = 60; E.gCmd = 2; }], [5, 'tu2', E => { E.bankTo = 75.5; E.gCmd = 4; }], [10, 'tu3', E => { E.bankTo = 83.6; E.gCmd = 9; E.thr = [150, 150]; }], [16, 'tu4', E => { E.bankTo = 0; E.gCmd = 1; E.thr = [80, 80]; }, 1]],
  cruise: [[0, 'su1', E => { E.holdV = true; }], [2.5, 'su2', E => { E.holdV = false; E.man = 'accel'; all2(E, 150); }], [16, 'su3', E => { all2(E, 100); }], [44, 'su4', E => { E.holdV = true; E.man = 'level'; }, 1]],
  accel: [[0, 'ac1', E => { E.holdV = true; }], [2.5, 'ac2', E => { E.holdV = false; E.man = 'accel'; all2(E, 150); }], [38, 'ac5', E => { E.holdV = true; E.man = 'level'; }, 1]],
  nose: [[0, 'no1', E => { E.aCmd = 15; }], [4, 'no2', E => { E.aCmd = 60; all2(E, 150); }], [12, 'no3', E => {}], [17, 'no4', E => { E.aCmd = 12; all2(E, 100); }, 1]],
  bays: [[0, 'ba1', E => { E.bayTo = 1; }], [4, 'ba2', E => { E.sideTo = 1; }], [9, 'ba3', E => { E.bayTo = 0; E.sideTo = 0; }], [12, 'ba4', E => {}, 1]],
  fail: [[0, 'ef1', E => { E.e.forEach(e => { e.fail = false; }); }], [3, 'ef2', E => { E.e[0].fail = true; E.ped = 0.14; }], [8, 'ef3', E => { E.thr[1] = 100; }], [13, 'ef4', E => {}, 1]]
};
function runSeq(E, n) { if (!SEQ[n]) return; E.seq = { n: n, t: 0, i: 0 }; stepSeq(E, 0); }
function stepSeq(E, dt) { const s = E.seq, L = SEQ[s.n]; s.t += dt; while (E.seq === s && s.i < L.length && s.t >= L[s.i][0]) { const q = L[s.i++], keep = E.seq; q[2](E); E.seq = keep; say(E, q[1]); if (q[3]) { E.seq = null; return; } } }
