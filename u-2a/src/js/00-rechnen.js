/* U-2A, Teil 00: Rechenkern ohne Bild. Ein J57-P-37A, Atmosphäre bis in die Stratosphäre, Auftrieb mit Überzieh- und Schüttelgrenze über der Machzahl (Coffin Corner),
   Widerstand, Gipfelhöhe über der Masse, Gleitflug, Böen, Start und Landung auf dem Tandemfahrwerk, Kraftstoff, Kabinendruck, Kamera und die geführten Abläufe. Geprüft von pruefen.js.
   Veröffentlicht sind Spannweite 24,4 m, Flügelfläche 600 sq ft, Streckung 10,67, Lastgrenze 2,5 g, Kraftstoff 1335 US-Gallonen, Schub 11 000 lbf. Polare, Schüttelgrenze und Zeiten sind Lehrwerte. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const G0 = 9.81, KT = 0.5144, FT = 0.3048, NM = 1852;
const AC = { S: 55.74, b: 24.4, AR: 10.67, e: 0.8, cd0: 0.0107, T0: 48.9, oew: 5450, gMax: 2.5 };          // kg, kN; Leermasse mit Pilot und Kamera
const TANKS = [1400, 444, 1400, 444, 280];                                                                  // kg: links Haupttank (vorn im Flügel), links Zusatztank (dahinter), rechts Haupttank, rechts Zusatztank, Sammeltank im Rumpf (Aufteilung nach dem Rauminhalt angenähert, Summe 3968 kg = 1335 US-Gallonen)
const VREF = 160;                                                                                           // kt, Fahrt für ruhige Luft in tiefen Höhen
function newState() {
  return { e: { n1: 0, n2: 0, egt: 15, ff: 0, thr: 0, run: false, crank: false, light: 0, fail: false }, lev: 0, auto: false, cart: 0, cartOn: false, bat: true, gen: true, volts: 24, hyd: 0,
    fuel: TANKS.slice(), fuelX: 1, xfer: 0, fly: false, scene: 'apron', tas: 0, alt: 0, altTo: null, vTo: null, cas: 0, M: 0, alpha: 0, cl: 0, gz: 1, bank: 0, bankTo: 0, pit: 0, gam: 0, buf: 0, lim: '', sinkT: 0,
    stX: 0, stY: 0, ped: 0, flap: 0, flapTo: 0, ail: [0, 0], elev: 0, rud: 0, sbk: 0, sbkTo: 0, gust: 0, gustTo: 0, air: 0, wg: 0, gear: 1, gearTo: 1, pogo: 1, pogoT: 0,
    can: 0, canTo: 0, cab: 0, cabOk: true, suit: 0, cam: 0, camOn: false, camT: 0, shots: 0, wind: 0, drift: 0, sw: { nav: false, land: false },
    man: '', seq: null, note: null, noteN: 0, t: 0, warp: 1, dist: 0, hours: 0, rwx: 0, h: 0, warn: {}, D: 0, Th: 0, L: 0 };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }
const fuelSum = E => E.fuel.reduce((a, b) => a + b, 0), massOf = E => AC.oew + fuelSum(E);
/* Kraftstoff so verteilen, dass die Gesamtmasse stimmt */
function setMass(E, m) { let f = clamp(m - AC.oew, 0, 3968); const s = Math.min(280, f); E.fuel[4] = s; f -= s; const i = Math.min(TANKS[0], f / 2), o = Math.max(0, f / 2 - TANKS[0]); E.fuel[0] = E.fuel[2] = i; E.fuel[1] = E.fuel[3] = o; }

/* ---------- Atmosphäre: Troposphäre, Stratosphäre (bis 20 km gleich warm, darüber 1 K je km) ---------- */
const isaT = h => h < 11000 ? 288.15 - 0.0065 * h : h < 20000 ? 216.65 : 216.65 + 0.001 * (h - 20000);
const isaP = h => h < 11000 ? 101325 * Math.pow(1 - 2.25577e-5 * h, 5.25588) : h < 20000 ? 22632 * Math.exp(-(h - 11000) / 6341.6) : 5474.9 * Math.pow(1 + (h - 20000) / 216650, -34.1632);
const isaRho = h => isaP(h) / (287.05 * isaT(h));
const sound = h => Math.sqrt(1.4 * 287.05 * isaT(h));
const machOf = (tas, h) => tas / sound(h);
function casOf(tas, h) { const M = machOf(tas, h), qc = isaP(h) * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 2 / 7) - 1)); }
function tasOfCas(cas, h) { let a = 5, b = 500; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (casOf(m, h) < cas) a = m; else b = m; } return (a + b) / 2; }

/* ---------- Auftrieb: grösster Beiwert über der Machzahl. Links Überziehen, rechts Schütteln durch den Verdichtungsstoss ---------- */
const CLT = [[0, 1.25], [0.3, 1.24], [0.45, 1.16], [0.55, 1.05], [0.62, 0.935], [0.66, 0.875], [0.7, 0.80], [0.73, 0.70], [0.76, 0.56], [0.8, 0.36], [0.85, 0.16], [0.95, 0.05]];
function clLim(M, flap) { let i = 0; while (i < CLT.length - 2 && M > CLT[i + 1][0]) i++; const a = CLT[i], b = CLT[i + 1]; return Math.max(0.05, lerp(a[1], b[1], (M - a[0]) / (b[0] - a[0]))) + 0.0088 * Math.max(0, flap || 0); }
const LIFTA = 0.092;                                                                                        // Auftriebsanstieg je Grad
const alphaOf = (cl, flap, gust) => cl / LIFTA - 2.6 - 0.12 * (flap || 0) + 1.5 * (gust || 0);              // Böenstellung: Klappen und Querruder hoch, also mehr Anstellwinkel für gleichen Auftrieb
/* Bodeneffekt: Anteil des induzierten Widerstands, der in der Höhe h über Boden übrig bleibt */
const groundEff = h => { const q = Math.pow(16 * Math.max(0, h) / AC.b, 2); return q / (1 + q); };
function drag(E, cl, h) { const zero = AC.cd0 + 0.022 * Math.max(0, E.flap) / 35 * 1.4 + 0.014 * E.gear + 0.03 * E.sbk + 0.0022 * E.gust, ind = cl * cl / (PI * AC.AR * AC.e) * (h == null ? 1 : groundEff(h)); return { zero: zero, ind: ind, sum: zero + ind + 0.25 * Math.pow(Math.max(0, cl - 1.0), 2) }; }
const maxThr = (h, M) => AC.T0 * isaP(h) / 101325 * lerp(1 - 0.35 * Math.min(M, 0.8), 1.3, sstep(3000, 17000, h));         // kN; in kalter Höhenluft arbeitet der Verdichter mit höherer bezogener Drehzahl
/* Fahrt (CAS, kt), bei der die Tragfläche an der Überzieh- und an der Schüttelgrenze steht. null: über der aerodynamischen Gipfelhöhe */
function limits(m, h, n) {
  const need = (n || 1) * m * G0 / (0.7 * isaP(h) * AC.S), f = M => M * M * clLim(M); let best = 0, bM = 0; for (let M = 0.1; M < 0.9; M += 0.004) { const v = f(M); if (v > best) { best = v; bM = M; } }
  if (best < need) return null; let a = 0.03, b = bM; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (f(c) < need) a = c; else b = c; } const lo = b; a = bM; b = 0.95; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (f(c) > need) a = c; else b = c; }
  return { Ms: lo, Mb: a, vs: casOf(lo * sound(h), h) / KT, vb: casOf(a * sound(h), h) / KT };
}
const midSpeed = (m, h) => { const L = limits(m, h); return L ? (h > 15000 ? lerp(L.vs, L.vb, 0.5) : clamp(L.vs * 1.45, 90, 160)) : null; };
/* Höhe, in der der grösste Schub gerade noch den Widerstand trägt (Steigflug mit abnehmender Masse) */
function ceilOf(m) { let a = 12000, b = 24500; for (let i = 0; i < 30; i++) { const h = (a + b) / 2, M = 0.69, cl = m * G0 / (0.7 * isaP(h) * M * M * AC.S), c = AC.cd0 + cl * cl / (PI * AC.AR * AC.e); if (maxThr(h, M) * 1000 > 0.7 * isaP(h) * M * M * AC.S * c) a = h; else b = h; } return a; }

/* ---------- Triebwerk: Hebel 0 aus, 5 Leerlauf, 100 voller Schub ---------- */
function stepEng(E, dt) {
  const e = E.e, th = e.fail ? 0 : E.lev, to = k => 1 - Math.exp(-dt * k);
  if (!e.run) {
    const wind = E.fly ? 14 : 0, cr = e.crank && E.cart > 0.9 ? 24 : wind; e.n2 += (cr - e.n2) * to(cr > wind ? 0.35 : 0.2); e.n1 += (cr * 0.4 - e.n1) * to(0.22);
    if (e.crank && e.n2 > 13 && th > 0) { e.light += dt; if (e.light > 0.9) e.run = true; } else if (!e.crank) e.light = 0;
    e.egt += ((E.fly ? -20 : 15) - e.egt) * to(0.08); e.ff = 0; e.thr = 0; if (e.n2 < 0.05) e.n2 = 0; if (e.n1 < 0.05) e.n1 = 0;
  } else if (th <= 0) { e.run = false; e.light = 0; }
  else {
    const p = clamp(th, 0, 100) / 100, hi = sstep(9000, 19000, E.alt), k = e.n2 < 55 ? 0.22 : 0.8, id = lerp(58, 80, hi), n2T = id + (98 - id) * Math.pow(p, 0.7), n1T = lerp(38, 72, hi) + (97 - lerp(38, 72, hi)) * Math.pow(p, 0.85);
    e.n2 += (n2T - e.n2) * to(k); e.n1 += (n1T - e.n1) * to(k); if (e.n2 > 52) e.crank = false;
    e.egt += ((e.n2 < 52 ? 520 : 330 + 280 * Math.pow(p, 1.3)) - e.egt) * to(0.7);
    const f = Math.pow(clamp((e.n2 - id) / (98 - id), 0, 1), 1.43), mx = maxThr(E.alt, E.M); e.thr = Math.max(0.05 * mx, mx * f); e.ff = Math.max(360 * isaP(E.alt) / 101325 + 90, e.thr * 83);          // kg/h: rund 9000 lb/h am Boden, 700 lb/h in 70 000 ft
  }
  if (!e.run) e.thr = 0;
}
const levFor = (E, T) => { const mx = maxThr(E.alt, E.M) * 1000; return clamp(100 * Math.pow(clamp(T / mx, 0, 1), 1), 6, 100); };

/* ---------- ein Zeitschritt ---------- */
function stepSim(E, dt) {
  E.t += dt; if (E.seq) stepSeq(E, dt);
  const mv = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt);
  E.cart = clamp(E.cart + (E.cartOn ? dt / 3 : -dt / 3), 0, 1); stepEng(E, dt);
  const e = E.e, on = e.n2 > 50; E.hyd += ((e.n2 > 12 ? 3000 * clamp((e.n2 - 8) / 35, 0, 1) : 0) - E.hyd) * (1 - Math.exp(-dt * 1.8)); E.volts += ((on && E.gen ? 28 : E.bat ? 24 : 0) - E.volts) * (1 - Math.exp(-dt * 5));
  const hy = E.hyd > 800 ? 1 : 0;
  /* Kraftstoff: Flügeltanks laufen in den Sammeltank, erst die äusseren. Umpumpen von einer Seite zur anderen */
  if (e.ff > 0) { let q = e.ff / 3600 * dt * E.fuelX; const s = Math.min(E.fuel[4], q); E.fuel[4] -= s; let n = 280 - E.fuel[4]; [[1, 3], [0, 2]].forEach(p => { p.forEach(i => { const x = Math.min(E.fuel[i], n / 2); E.fuel[i] -= x; E.fuel[4] += x; }); n = 280 - E.fuel[4]; }); if (E.fuel[4] <= 0.01) { e.run = false; e.fail = true; } }
  if (E.xfer) { const d = E.fuel[0] - E.fuel[2], x = Math.min(Math.abs(d) / 2, 22 * dt); E.fuel[0] -= Math.sign(d) * x; E.fuel[2] += Math.sign(d) * x; if (Math.abs(d) < 1) { E.xfer = 0; say(E, 'xf1'); } }
  E.flap = mv(E.flap, E.gustTo ? -4 : E.flapTo, 4 * hy); E.sbk = mv(E.sbk, E.sbkTo, 0.4 * hy); E.gust = mv(E.gust, E.gustTo, 0.5 * hy); if (hy || E.gearTo) E.gear = mv(E.gear, E.gearTo, 1 / 7); if (!E.fly) { E.gear = E.gearTo = 1; }
  E.can = mv(E.can, E.fly ? 0 : E.canTo, 0.25);
  E.air = 0;
  if (E.scene === 'runway') stepRunway(E, dt); else if (E.fly) stepFly(E, dt); else { E.tas = E.alt = E.alpha = E.bank = E.pit = E.gam = E.buf = E.cl = E.h = 0; E.gz = 1; E.lim = ''; E.Th = e.thr * 1000; E.D = E.L = 0; }
  E.cas = casOf(E.tas, E.alt) / KT; E.M = machOf(E.tas, E.alt);
  /* Ruder: über Seile vom Steuerhorn. Hinterkante nach oben negativ */
  const roll = clamp(E.stX + (E.fly ? (E.bankTo - E.bank) * 0.05 : 0) + (E.scene === 'runway' ? E.bank * -0.12 : 0), -1, 1); [0, 1].forEach(i => { E.ail[i] = mv(E.ail[i], clamp(-10 * E.gust - (i ? 1 : -1) * 16 * roll, -26, 16), 60); });
  E.elev = mv(E.elev, clamp(-E.stY * (E.stY > 0 ? 28 : 12) - (E.fly && E.scene !== 'runway' ? 0.35 * E.alpha - 1 : 0) - (E.hold || 0) * 18, -30, 15), 60); E.rud = mv(E.rud, 28 * E.ped + (E.fly ? 6 * E.air / 8 : 0), 60);
  /* Kabine und Anzug: normal rund 28 000 ft Kabinenhöhe in 70 000 ft */
  const ca = E.cabOk ? Math.min(E.alt / FT, Math.max(0, E.alt / FT * 0.4)) : E.alt / FT; E.cab += (ca - E.cab) * (1 - Math.exp(-dt * (E.cabOk ? 2 : 0.8))); E.suit = mv(E.suit, E.cab > 35000 ? 1 : 0, 0.8);
  /* Kamera: sieben Stellungen quer zum Flugweg */
  if (E.camOn) { E.camT += dt; if (E.camT > 0.85) { E.camT = 0; E.cam = (E.cam + 1) % 7; E.shots++; } }
  E.pogoT = E.pogo ? 0 : E.pogoT + dt; E.drift = E.wind && E.tas > 10 ? Math.asin(clamp(E.wind * KT / E.tas, -0.5, 0.5)) / D2R : 0;
  E.warn = { sump: E.fuel[4] < 150 && (e.run || e.fail), over: E.fly && E.cas > 195, load: E.gz > 2.5 || E.gz < -1, cab: E.cab > 35000 };
}
/* Reiseflug: Höhe und Fahrt sind Sollwerte, der Schub stellt sich ein. Verlangt der Flug mehr Auftrieb, als die Grenze gibt, sinkt das Flugzeug und schüttelt */
function stepFly(E, dt) {
  const m = massOf(E), W = m * G0; E.bank += clamp((E.bankTo - E.bank) * 1.2, -12, 12) * dt; const nT = 1 / Math.cos(E.bank * D2R);
  if (E.man === 'mission') { E.hours += dt * E.warp / 3600; E.altTo = ceilOf(m); E.vTo = midSpeed(m, Math.min(E.alt, E.altTo)); E.alt += clamp(E.altTo - E.alt, -60 * dt, 90 * dt); E.dist += E.tas * dt * E.warp; }
  else if (E.man === 'glide') { const cl = E.cl || 0.6, c = drag(E, cl), g = Math.atan(c.sum / cl); E.gam += (-g - E.gam) * (1 - Math.exp(-dt)); E.alt = Math.max(1500, E.alt + E.tas * Math.sin(E.gam) * dt * E.warp); E.dist += E.tas * Math.cos(E.gam) * dt * E.warp; E.hours += dt * E.warp / 3600; const L = limits(m, E.alt); if (L) E.vTo = clamp(L.vs * 1.2, 80, L.vb - 4 < 80 ? 90 : L.vb - 4); if (E.alt <= 1500) E.warp = 1; }
  else { if (E.altTo != null) E.alt += clamp(E.altTo - E.alt, -200 * dt, 200 * dt); E.gam *= Math.exp(-dt); }
  if (E.vTo != null) { const v = tasOfCas(E.vTo * KT, E.alt); E.tas += clamp(v - E.tas, -(E.vRate || 14) * dt, (E.vRate || 14) * dt); }
  const M = machOf(E.tas, E.alt), q = 0.7 * isaP(E.alt) * M * M, cm = clLim(M, E.flap), nMax = q * AC.S * cm / W;
  /* Böen: Aufwind w ändert den Anstellwinkel und damit das Lastvielfache */
  let dn = 0; if (E.wg) { const s = E.t * 1.1; E.air = E.wg * (0.62 * Math.sin(s * 1.9) + 0.38 * Math.sin(s * 4.3 + 1)); dn = q * AC.S * LIFTA * (E.air / E.tas / D2R) * 0.72 / W; }
  const want = nT + dn, bump = M > 0.7; E.nMax = nMax;
  if (want > nMax && !dn) { E.lim = bump ? 'mach' : 'stall'; E.gz += (nMax - E.gz) * (1 - Math.exp(-dt * 3)); E.sinkT += dt; E.buf = Math.min(1, E.buf + dt * 1.6); E.alt -= Math.min(40, 9 * E.sinkT) * dt; if (E.man !== 'glide' && E.man !== 'mission') E.altTo = E.alt; }
  else { E.lim = ''; E.sinkT = 0; E.gz += (clamp(want, -1.5, nMax) - E.gz) * (1 - Math.exp(-dt * 8)); const k = want / nMax; E.buf += ((dn ? 0.1 * Math.min(1, Math.abs(dn)) : 0.4 * sstep(0.955, 1.0, k)) - E.buf) * (1 - Math.exp(-dt * 3)); }
  E.cl = E.gz * W / (q * AC.S); const c = drag(E, Math.max(0, E.cl)), aT = alphaOf(E.cl, E.flap > 0 ? E.flap : 0, E.gust) + (E.lim === 'stall' ? 4 : 0); E.alpha += (aT - E.alpha) * (1 - Math.exp(-dt * 6));
  E.cd = c; E.D = q * AC.S * c.sum; E.Di = q * AC.S * c.ind; E.Th = E.e.thr * 1000; E.L = E.gz * W;
  if (E.auto && E.e.run && !E.e.fail) { const t = E.man === 'mission' ? 100 : levFor(E, E.D); E.lev += (t - E.lev) * (1 - Math.exp(-dt * 1.5)); } else if (E.vTo == null) E.tas = Math.max(35, E.tas + (E.Th - E.D) / m * dt * 4);
  E.pit = E.alpha + E.gam / D2R - (E.lim === 'stall' ? 5 * sstep(0.5, 3, E.sinkT) : 0); E.h = E.alt;
}
/* Piste: Startlauf und Landung. h = Höhe der Räder über der Bahn, rwx = zurückgelegter Weg */
function stepRunway(E, dt) {
  const m = massOf(E), W = m * G0, q = 0.5 * 1.225 * E.tas * E.tas, cm = clLim(0.12, E.flap), nM = q * AC.S * cm / W, air = E.h > 0.02; E.Th = E.e.thr * 1000; E.gz = 1; E.nMax = nM;
  const cl = air ? Math.min(cm, W / Math.max(1, q * AC.S)) : 0.35, c = drag(E, cl, E.h + 1.6); E.cl = cl; E.cd = c; E.D = q * AC.S * c.sum; E.Di = q * AC.S * c.ind; E.L = Math.min(W, q * AC.S * cl);
  let a = (E.Th - E.D) / m; if (!air) a -= (E.tas > 0.2 ? 0.02 * G0 + (E.man === 'land' ? 1.1 * sstep(26, 16, E.tas) + 0.35 + 0.25 * E.sbk : 0) : 0);
  E.tas = Math.max(0, E.tas + a * dt); if (E.tas < 0.2 && E.lev < 20) E.tas = 0; E.rwx += E.tas * dt;
  if (E.man === 'takeoff') { if (!air && E.cas > 100) { E.h = 0.03; E.vz = 0.6; E.pogo = 0; say(E, 'to3'); } if (air) { E.vz = Math.min(E.vz + 3.2 * dt, E.gear > 0.05 ? 9 : 15); E.h += E.vz * dt; if (E.h > 9 && E.gearTo) { E.gearTo = 0; say(E, 'to4'); } E.tas = Math.min(E.tas, 66); } const pT = air ? 3 + E.vz * 0.9 : 1.2 * sstep(20, 40, E.tas); E.pit += (pT - E.pit) * (1 - Math.exp(-dt * 1.6)); }
  else {
    if (air) {
      const V = E.cas, fl = E.h < 0.75; if (fl && !E.flare) { E.flare = 1; say(E, 'la3'); }
      const sink = fl ? (nM > 1.0 ? Math.max(0.03, 0.9 * (E.h - 0.6)) : 0.9) : lerp(0.75, 3.1, sstep(3, 14, E.h)); E.h = Math.max(0, E.h - sink * dt); E.hold = fl ? sstep(0.75, 0.45, E.h) * 0.4 + 0.6 * sstep(1.5, 1.0, nM) : 0.15; if (fl && nM <= 1.0) E.buf = 0.5;
      E.pit += ((fl ? clamp(alphaOf(cl, E.flap) + 5.4, 0, 3.4) : 0.5) - E.pit) * (1 - Math.exp(-dt * 1.8)); if (E.h <= 0.02) { E.h = 0; E.buf = 0; say(E, 'la4', Math.round(V)); }
    } else { E.hold = 0.8 * sstep(8, 25, E.tas); E.pit += (0 - E.pit) * (1 - Math.exp(-dt * 2.5));
      const drop = !E.pogo && E.tas < 9; if (drop && !E.tip) { E.tip = 1; say(E, 'la5'); } E.bank += ((E.tip === 1 ? E.tipA || 8 : 0) - E.bank) * (1 - Math.exp(-dt * (E.tip === 1 ? 0.8 : 1.2))); if (E.tip === 1 && E.tas === 0) { E.stopT = (E.stopT || 0) + dt; if (E.stopT > 4) { E.tip = 2; E.pogo = 1; say(E, 'la6'); E.seq = null; } } }
  }
  E.alt = E.h; E.alpha = E.pit; E.gam = 0;
}

/* ---------- Zustände und Abläufe ---------- */
function coldState(E) { const n = newState(), t = E.noteN; for (const k in E) if (!(k in n)) delete E[k]; Object.assign(E, n); E.noteN = t + 1; setMass(E, 8400); return E; }
function engOn(E, l) { E.lev = l; Object.assign(E.e, { run: true, crank: false, fail: false, n1: 40, n2: 60, egt: 340 }); E.hyd = 3000; E.volts = 28; for (let i = 0; i < 300; i++) stepEng(E, 1 / 30); }
function idleState(E) { coldState(E); engOn(E, 5); E.sw.nav = true; for (let i = 0; i < 120; i++) stepSim(E, 1 / 60); return E; }
/* o: ft, kt (angezeigt; ohne Angabe die Mitte zwischen den Grenzen), t (Masse in Tonnen), flap, gear, gust, wg (Böen m/s), wind (kt quer), man */
function flyState(E, o) {
  o = o || {}; coldState(E); E.fly = true; E.scene = 'air'; E.pogo = 0; E.pogoT = 99; E.gear = E.gearTo = o.gear ? 1 : 0; E.flap = E.flapTo = o.flap || 0; E.gust = E.gustTo = o.gust || 0; if (E.gust) E.flap = -4; setMass(E, (o.t || 6.5) * 1000);
  E.alt = E.altTo = o.ft * FT; E.vTo = o.kt || midSpeed(massOf(E), E.alt); E.tas = tasOfCas(E.vTo * KT, E.alt); E.M = machOf(E.tas, E.alt); E.man = o.man || 'level'; E.auto = true; E.sw.nav = o.ft < 50000; E.cab = E.alt / FT * 0.4; E.wind = o.wind || 0; engOn(E, 80);
  for (let i = 0; i < 400; i++) stepSim(E, 1 / 60); E.wg = o.wg || 0; return E;
}
function runwayState(E, man) {
  coldState(E); E.scene = 'runway'; E.fly = true; E.man = man; E.sw.nav = true;
  if (man === 'land') { setMass(E, 5900); E.pogo = 0; E.pogoT = 99; E.flap = E.flapTo = 35; E.sbk = E.sbkTo = 1; E.h = E.alt = 15; E.tas = 91 * KT; E.sw.land = true; engOn(E, 5); E.hold = 0; E.pit = 0.5; } else { setMass(E, 8400); E.h = 0; engOn(E, 5); }
  E.cas = E.tas / KT; return E;
}
const SEQ = {
  start: [[0, 'st1', E => { coldState(E); E.cartOn = true; E.sw.nav = true; }], [4, 'st2', E => { E.e.crank = true; }], [8, 'st3', E => { E.lev = 5; }], [20, 'st4', E => { E.cartOn = false; }], [25, 'st5', E => {}, 1]],
  stop: [[0, 'sd1', E => { E.lev = 5; }], [2.5, 'sd2', E => { E.lev = 0; }], [16, 'sd3', E => {}, 1]],
  check: [[0, 'fc1', E => { E.stY = 1; }], [1.6, 'fc2', E => { E.stY = -1; }], [3.2, 'fc3', E => { E.stY = 0; E.stX = -1; }], [4.8, 'fc4', E => { E.stX = 1; }], [6.4, 'fc5', E => { E.stX = 0; E.ped = -1; }], [7.8, 'fc6', E => { E.ped = 1; }], [9.2, 'fc7', E => { E.ped = 0; }, 1]],
  takeoff: [[0, 'to1', E => {}], [2.5, 'to2', E => { E.lev = 100; }], [24, 'to5', E => {}, 1]],
  landing: [[0, 'la1', E => {}], [4.5, 'la2', E => {}], [60, 'la7', E => {}, 1]],
  corner: [[0, 'cc1', E => {}], [4, 'cc2', E => { const L = limits(massOf(E), E.alt); E.vRate = 6; if (L) E.vTo = L.vs - 2; }], [14, 'cc3', E => { reCruise(E); }], [21, 'cc4', E => { const L = limits(massOf(E), E.alt); if (L) E.vTo = L.vb + 2; }], [31, 'cc5', E => { reCruise(E); E.vRate = 14; }, 1]],
  mission: [[0, 'mi1', E => { flyState(E, { ft: ceilOf(9200) / FT, t: 9.2, man: 'mission' }); E.warp = E.fuelX = 600; }], [6, 'mi2', E => {}], [52, 'mi3', E => { E.warp = E.fuelX = 1; }, 1]],
  flameout: [[0, 'fo1', E => { E.dist = 0; E.hours = 0; }], [3, 'fo2', E => { E.e.fail = true; E.e.run = false; E.auto = false; }], [7, 'fo3', E => { E.man = 'glide'; E.warp = 60; }], [44, 'fo4', E => { E.warp = 1; E.e.fail = false; E.e.run = true; E.e.n2 = 40; E.lev = 70; }], [50, 'fo5', E => { E.man = 'level'; E.altTo = E.alt; E.auto = true; }, 1]],
  cabin: [[0, 'ca1', E => { E.cabOk = true; }], [3, 'ca2', E => { E.cabOk = false; }], [10, 'ca3', E => {}, 1]]
};
function reCruise(E) { E.altTo = Math.max(E.alt, 0); E.vTo = midSpeed(massOf(E), E.alt) || E.vTo; E.lim = ''; }
function runSeq(E, n) { if (!SEQ[n]) return; E.seq = { n: n, t: 0, i: 0 }; stepSeq(E, 0); }
function stepSeq(E, dt) { const s = E.seq, L = SEQ[s.n]; s.t += dt; while (E.seq === s && s.i < L.length && s.t >= L[s.i][0]) { const q = L[s.i++]; q[2](E); E.seq = s; say(E, q[1]); if (q[3]) { E.seq = null; return; } } }
