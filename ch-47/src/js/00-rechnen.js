/* CH-47F, Teil 00: Rechenkern ohne Bild. Zwei Wellentriebwerke mit Regler, Freiläufe, gemeinsame Drehzahl beider Rotoren aus der Leistungsbilanz, Schweben über dem Platz,
   Aussenlast, Steuerung über zwei Rotoren (Pitch, unterschiedlicher Pitch, seitliche Neigung, Trimmung der Rotorebenen), Autorotation, Kraftstoff in sechs Tanks,
   drei Hydrauliksysteme, Drehstromnetz mit APU und die geführten Abläufe. Geprüft von pruefen.js.
   Leistungen in kW: Getriebe 7500 shp mit zwei Triebwerken (= 100 % Drehmoment je Triebwerk), 4600 shp mit einem (= 123 %); T55-GA-714A 4777 shp. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const ROT = { R: 9.144, n: 3, rpm: 225, sep: 11.94, chord: 0.813 };                      // je Rotor; sep = Abstand der beiden Naben
const PW = { tq100: 2796, xTop: 5593, xOne: 3430, eTop: 3430, eOei: 3430, eng: 3562 };
const MASS = 15000, MMAX = 22680, WGT = MASS * 9.81, JROT = 26800, OM0 = ROT.rpm * TAU / 60;
const TANK = [370, 830, 365];                                                            // kg je Seite: vorderer Zusatztank, Haupttank, hinterer Zusatztank (zusammen 3130 kg, 1030 US gal)
const IDLE_NR = 62;
const HOOK = { y: 0.42, rope: 5.4, box: 2.4 };                                           // Lasthaken über den Rädern, Seillänge, Höhe der Last
function newEng() { return { sw: 'OFF', n1: 0, n2: 0, tot: 15, p: 0, tq: 0, ff: 0, run: false, starter: false, ign: false, fail: false, fire: false, drive: false, bottle: false }; }
const fullTanks = () => [[300, 800, 300], [300, 800, 300]];
function newState() {
  return { e: [newEng(), newEng()], nr: 0, coll: 0, cycX: 0, cycY: 0, ped: 0, yaw: 0, yawR: 0, hdg: 0, rol: 0, h: 0, vs: 0, fly: false, ias: 0, agl: 0, afcs: true, lift: 0, pReq: 0, mass: MASS, cg: 0,
    lct: 0, lctAuto: true, lctTo: 0, load: 0, left: false, loadM: 6000, lifted: 0, ly: 0, lyR: 0, lsw: 0, lswR: 0,
    tank: fullTanks(), xf: false, auxOn: true, hydOn: [true, true], hyd: [0, 0, 0], bat: true, gen: [true, true], ac: 0, volts: 0, amps: 0, charge: 0.9, apu: false, apuN: 0, oei: false, fuelX: 20,
    sw: { nav: false, strobe: false, beacon: false, land: false }, doorD: 0, doorR: 0, doorTo: { d: 0, r: 0 }, seq: null, note: null, noteN: 0, t: 0, warn: {} };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }
const gross = E => E.mass + E.lifted * E.loadM;
/* Schub beider Rotoren als Vielfaches des Gewichts. Bei 100 % NR und 15 t schwebt der Hubschrauber mit gut halb gezogenem Hebel */
const liftRatio = (coll, nr, mass) => (0.06 + 1.62 * coll) * Math.pow(nr / 100, 2) * MASS / (mass || MASS) * (mass > MASS ? 1 + 0.22 * (mass - MASS) / (MMAX - MASS) : 1);
/* Hebelstellung für einen Schub vom lift-fachen Gewicht */
const collFor = (lift, nr, mass) => (lift / liftRatio(1, nr, mass) * 1.68 - 0.06) / 1.62;
/* Bodeneffekt: Anteil der induzierten Leistung, der in der Höhe h (Räder über Boden) noch nötig ist */
const groundEff = h => { const z = (h + 4.8) / ROT.R; return clamp(1 - Math.pow(1 / (4 * z), 2) * 1.5, 0.5, 1); };
/* Induzierte Leistung im Vorwärtsflug, bezogen auf den Schwebeflug. Der hintere Rotor läuft dann im Abwind des vorderen und braucht mehr */
const indFwd = (kt, vh) => { const q = kt * 0.5144 / vh; return Math.sqrt(-q * q / 2 + Math.sqrt(q * q * q * q / 4 + 1)); };
function powerReq(E) {
  const n = E.nr / 100, l = Math.max(E.lift, 0), v = E.ias * 0.5144, W = gross(E) * 9.81, A = 2 * PI * ROT.R * ROT.R, vh = Math.sqrt(W / (2 * 1.225 * A));
  const over = lerp(1.13, 1.6, sstep(10, 60, E.ias));                                    // Verlust durch die Überdeckung der Rotoren, im Reiseflug durch den Nachlauf des vorderen
  const prof = 650 * n * n * n * (1 + 4.6 * Math.pow(v / 215, 2)), ind = W * vh / 1000 * 1.15 * over * Math.pow(l, 1.5) * groundEff(E.fly ? 60 : E.h) * indFwd(E.ias, vh) / Math.max(n, 0.4), par = 0.5 * 1.225 * 4.0 * v * v * v / 1000;
  const climb = E.vs * l * W / 1000, acc = 90 * n;                                       // Generatoren, Pumpen, Gebläse
  return { prof: prof, ind: ind, par: par, climb: climb, acc: acc, sum: prof + ind + par + climb + acc };
}
/* Trimmung der Rotorebenen nach vorn (Longitudinal Cyclic Trim): 0 = eingefahren, 1 = ganz ausgefahren */
const lctSched = kt => clamp((kt - 60) / 90, 0, 1);
/* Längsneigung des Rumpfs in Grad, Nase hoch positiv. Die Rotorwellen sind 9° und 4° nach vorn geneigt, im Schwebeflug steht der Rumpf deshalb Nase hoch */
const pitchAt = (kt, lct) => 5 - 15 * Math.pow(kt / 140, 1.6) + 10 * lct;
/* Anteil des vorderen Rotors am Gewicht. cg: -1 hinten, 1 vorn */
const share = E => clamp(0.5 + 0.13 * E.cg - 0.045 * E.cycX, 0.2, 0.8);
/* Stellung der beiden Rotoren aus den Steuereingaben: Pitch (0..1), seitliche Neigung (-1..1, rechts positiv), Trimmung nach vorn */
function mix(E) { const d = 0.10 * E.cycX - 0.10 * E.cg; return { cf: E.coll - d, ca: E.coll + d, lf: clamp(E.cycY + E.ped, -1.4, 1.4), la: clamp(E.cycY - E.ped, -1.4, 1.4), fwd: E.lct }; }
/* Geschwindigkeit eines Blattelements senkrecht zum Blatt (m/s) */
const bladeSpeed = (r, psi, kt, nr) => OM0 * (nr == null ? 1 : nr / 100) * r + kt * 0.5144 * Math.sin(psi * D2R);
const reverseD = kt => kt * 0.5144 / OM0;

function stepEng(E, i, dt, want) {
  const g = E.e[i], own = E.tank[i], oth = E.tank[1 - i], src = own[1] > 0.05 ? own : E.xf && oth[1] > 0.05 ? oth : null, fuel = !!src;
  const press = E.hyd[2] > 150;                                                          // der Anlasser ist ein Hydraulikmotor: die APU hält das Utility-System unter Druck
  if (g.sw === 'OFF' || g.fail || !fuel) { if (g.run || g.starter) { g.run = false; g.starter = false; g.ign = false; } }
  if (!g.run && !g.starter && g.sw !== 'OFF' && !g.fail && fuel && press && E.volts > 18 && g.n1 < 30 && !g.bottle) g.starter = true;
  if (g.starter) {
    g.n1 += (g.n1 < 18 ? 4.5 : 7.5) * dt; g.ign = g.n1 > 10;
    if (g.n1 > 48) { g.starter = false; g.ign = false; g.run = true; }
  }
  const lit = g.run || (g.starter && g.n1 > 15);
  let p = 0;
  if (g.run) {
    p = clamp(want, 0, Math.min(PW.eTop, g.sw === 'IDLE' ? 520 : 5e3, 320 + 33 * E.nr));      // im Leerlauf und bei tiefer Drehzahl begrenzt der FADEC die Leistung
    g.p += (p - g.p) * Math.min(1, dt * 2.8);
    const t = (g.sw === 'FLIGHT' ? 68 : 58) + 30 * Math.pow(g.p / PW.eng, 0.62); g.n1 += (t - g.n1) * Math.min(1, dt * 1.5);
  } else { g.p = Math.max(0, g.p - g.p * dt * 6 - dt * 60); if (!g.starter) g.n1 = Math.max(0, g.n1 - g.n1 * 0.22 * dt - 0.7 * dt); }
  const tt = lit ? (g.starter ? 380 + 9 * (g.n1 - 15) : 470 + 400 * g.p / PW.eng) : 15;
  g.tot += (tt - g.tot) * Math.min(1, dt * (lit ? 1.3 : 0.12));
  g.ff = lit ? 90 + 0.27 * g.p : 0;
  if (lit) { const m = g.ff / 3600 * dt * E.fuelX; if (E.xf && own[1] > 0.05 && oth[1] > 0.05) { const k = clamp(0.5 + (own[1] - oth[1]) / 200, 0, 1); own[1] -= m * k; oth[1] -= m * (1 - k); } else if (src) src[1] = Math.max(0, src[1] - m); }
}
function stepSim(E, dt) {
  E.t += dt;
  stepSeq(E, dt);
  const e = E.e;
  /* APU: läuft mit der Batterie an, treibt eine Hydraulikpumpe und einen kleinen Generator */
  const want = E.apu && (E.apuN > 5 || E.bat); E.apuN = clamp(E.apuN + (want ? 14 : -14) * dt, 0, 100);
  /* Bordnetz: zwei Drehstromgeneratoren am hinteren Getriebe (Rotordrehzahl), APU-Generator, Umformer auf 28 V, Batterie als letzte Reserve */
  const g0 = E.gen[0] && E.nr > 82, g1 = E.gen[1] && E.nr > 82, ga = E.apuN > 96, load = 42 + (E.sw.land ? 18 : 0) + (E.sw.nav ? 4 : 0) + (E.sw.beacon ? 5 : 0);
  E.genOn = [g0, g1, ga && !(g0 && g1)]; E.ac = g0 || g1 || ga ? 115 : 0;
  E.volts = E.ac ? 28 : E.bat && E.charge > 0.02 ? 24.4 : 0;
  E.amps = !E.bat ? 0 : E.ac ? 60 * (1 - E.charge) : E.volts ? -load : 0;
  E.charge = clamp(E.charge + E.amps / 40 / 3600 * dt * 12, 0, 1);
  /* Zusatztanks: elektrische Pumpen füllen den Haupttank nach, solange noch etwas drin ist */
  if (E.auxOn && E.ac) E.tank.forEach(t => { [0, 2].forEach(k => { const m = Math.min(t[k], Math.max(0, TANK[1] - 20 - t[1]), 0.9 * dt * E.fuelX * 0.5); t[k] -= m; t[1] += m; }); });
  /* Aussenlast: hebt ab, sobald die Seile straff sind */
  const slack = HOOK.rope + HOOK.box - HOOK.y; E.lifted = E.load && !E.fly ? clamp((E.h - slack) / 0.3, 0, 1) : E.load && E.fly ? 1 : 0;
  if (E.lifted > 0.9) {
    /* Pendeln und Drehen der Last. An einem Haken dreht sie frei, an zweien wird sie gerade gehalten */
    const w2 = 9.81 / (HOOK.rope + HOOK.box / 2); E.lswR += (-w2 * E.lsw - E.lswR * (E.load === 2 ? 0.7 : 0.12)) * dt; E.lsw += E.lswR * dt;
    if (E.load === 2) E.lyR += (-3 * E.ly - 2.4 * E.lyR) * dt; else E.lyR += (0.10 * Math.sin(E.t * 0.23) + 0.06 - 0.10 * E.lyR - 0.012 * E.ly) * dt; E.ly += E.lyR * dt;
  } else { E.lsw *= Math.max(0, 1 - 3 * dt); E.lswR = 0; E.lyR = 0; }
  /* Auftrieb und Leistungsbedarf */
  const M = gross(E);
  E.lift = Math.max(0, liftRatio(E.coll, E.nr, M) - (E.fly ? 0.04 * E.vs * Math.pow(E.nr / 100, 2) : 0));     // Luft von unten vergrössert im Sinkflug den Anstellwinkel der Blätter
  if (!E.fly) E.ias = 0;
  const P = powerReq(E); E.pw = P; E.pReq = Math.max(P.sum, 0);
  /* FADEC: hält N2 auf dem Sollwert. Vorsteuerung mit dem Bedarf, dazu ein Regler auf die Abweichung */
  const live = e.filter(g => g.run), tgt = live.length ? Math.max.apply(null, live.map(g => g.sw === 'FLIGHT' ? 100 : IDLE_NR)) : 0;
  E.oei = live.length === 1 && e.some(g => g.fail || (g.sw === 'OFF' && (E.h > 0 || E.fly)));
  const act = live.filter(g => (g.sw === 'FLIGHT' ? 100 : IDLE_NR) >= tgt - 1), tot = Math.max(0, E.pReq + (tgt - E.nr) * 330);
  e.forEach((g, i) => stepEng(E, i, dt, act.indexOf(g) >= 0 ? Math.min(tot, PW.xTop + 60) / act.length : 30));
  /* Rotoren: Energiebilanz. Beide hängen an derselben Welle. Ein Triebwerk treibt nur, wenn sein Freilauf greift */
  let pin = 0;
  e.forEach(g => {
    const own = g.run ? (g.sw === 'FLIGHT' ? 100 : IDLE_NR) : 0;
    g.drive = g.run && own >= E.nr - 6 && act.indexOf(g) >= 0 && g.p > 1;
    if (g.drive) { pin += g.p; g.n2 += (E.nr - g.n2) * Math.min(1, dt * 5); }
    else { g.n2 += ((g.run ? Math.min(own, 100) : 0) - g.n2) * Math.min(1, dt * (g.run ? 0.9 : 0.35)); if (g.n2 > E.nr + 0.5 && !g.run) g.n2 = Math.max(E.nr, g.n2 - 20 * dt); }
    g.tq = g.drive ? g.p / PW.tq100 * 100 * (100 / Math.max(E.nr, 40)) * clamp(E.nr / 30, 0.2, 1) : 0;
  });
  const om = Math.max(E.nr / 100 * OM0, 1.2), loss = 36 * Math.sqrt(E.nr / 100) + (E.nr < 40 && !live.length ? 60 : 0);
  let dn = (pin - P.sum - loss) * 1000 / (JROT * om) / OM0 * 100; if (E.nr < 25) dn = clamp(dn, -4.5, 5);
  E.nr = clamp(E.nr + clamp(dn, -40, 22) * dt, 0, 116); if (E.nr < 0.4 && !pin) E.nr = 0;
  /* Höhe: Schweben über dem Platz oder Reise- und Sinkflug in der Vorführung (fly) */
  const top = E.load ? 13 : 6, ge = E.fly ? 1 : Math.pow(1 / groundEff(E.h), 0.45), acc = 9.81 * (E.lift * ge - 1) - E.vs * (E.fly ? 0.12 : 1.1);
  if (E.fly) { E.vs = clamp(E.vs + acc * dt, -22, 8); E.agl = Math.max(0, E.agl + E.vs * 3.281 * dt); E.h += (0 - E.h) * Math.min(1, dt * 1.2); }
  else if (E.h > 0 || acc > 0) { E.vs = clamp(E.vs + acc * dt, -1.6, 1.6); E.h += E.vs * dt; if (E.h <= 0) { E.h = 0; E.vs = 0; } if (E.h > top) { E.h = top; E.vs = Math.min(0, E.vs); } }
  else E.vs = 0;
  /* Gieren und Rollen: die Drehmomente beider Rotoren heben sich auf. Pedale neigen die Rotorebenen gegeneinander, der Knüppel neigt beide gleich */
  E.mq = pin / 2900 * (100 / Math.max(E.nr, 50));                                       // Drehmoment, 1 = Schwebeflug mit 15 t
  const hydOk = E.hyd[0] > 100 || E.hyd[1] > 100, air = E.h > 0.05 || E.fly, wob = E.afcs ? 0 : 1;
  if (Math.abs(E.ped) > 0.02 || !air || !E.afcs) E.hdg = E.yaw;                          // der Autopilot hält den Kurs, sobald die Pedale in der Mitte sind
  const wr = air && hydOk ? E.ped * 0.5 + wob * (0.10 * Math.sin(E.t * 0.55) + 0.05) - (E.afcs ? clamp((E.yaw - E.hdg) * 0.8, -0.3, 0.3) : 0) : 0; E.yawR += (wr - E.yawR) * Math.min(1, dt * 1.6); if (!E.fly && E.h > 0.04) E.yaw += E.yawR * dt;
  const rr = air ? E.cycY * 9 * D2R + wob * 2.6 * D2R * Math.sin(E.t * 0.8 + 1) : 0; E.rol += (rr - E.rol) * Math.min(1, dt * 1.4);
  /* Hydraulik: System 1 am vorderen, System 2 und Utility am hinteren Getriebe. Am Boden hält die APU das Utility-System unter Druck (3000 psi = 207 bar) */
  [0, 1].forEach(i => { const t = E.hydOn[i] ? 207 * clamp(E.nr / 40, 0, 1) : 0; E.hyd[i] += (t - E.hyd[i]) * Math.min(1, dt * 3); });
  E.hyd[2] += (207 * Math.max(clamp(E.nr / 40, 0, 1), E.apuN > 94 ? 1 : 0) - E.hyd[2]) * Math.min(1, dt * 3);
  /* Trimmung der Rotorebenen: folgt der Fahrt oder steht, wo der Pilot sie hingestellt hat */
  if (E.lctAuto) E.lctTo = lctSched(E.ias); if (E.ac) E.lct += clamp(E.lctTo - E.lct, -0.16 * dt, 0.16 * dt);
  /* Rampe und Tür */
  E.doorD += clamp(E.doorTo.d - E.doorD, -dt * 0.9, dt * 0.9); if (E.hyd[2] > 100 || E.doorTo.r > E.doorR || E.handR) E.doorR += clamp(E.doorTo.r - E.doorR, -dt * 0.28, dt * 0.28);
  e.forEach(g => { if (g.spray > 0) g.spray -= dt; });
  E.warn = { lowNr: (air || E.nr > 60) && E.nr < 91 && (air || e.some(g => g.run && g.sw === 'FLIGHT')), highNr: E.nr > 108, over: pin > PW.xTop + 40, eng: [0, 1].map(i => e[i].fail), fire: [0, 1].map(i => e[i].fire), fuel: [0, 1].map(i => E.tank[i][1] < 145), hyd: [0, 1].map(i => E.nr > 40 && E.hyd[i] < 125), gen: [0, 1].map(i => E.nr > 82 && !E.gen[i]), lct: !E.lctAuto };
}
/* Flugleistung ohne Zeitablauf, für die Leistungskurve */
function powerCurve(kt, mass) { return powerReq({ nr: 100, lift: 1, ias: kt, vs: 0, h: 50, fly: true, mass: mass || MASS, lifted: 0, loadM: 0 }); }

/* ---------- Geführte Abläufe: [Wartezeit s oder Bedingung, Aktion] ---------- */
const SEQ = {
  start: [
    [0, E => { E.bat = true; E.coll = 0; E.cycX = E.cycY = E.ped = 0; E.sw.beacon = true; say(E, 'st1'); }],
    [2.5, E => { E.apu = true; say(E, 'st2'); }], [E => E.apuN > 97 && E.hyd[2] > 190, E => say(E, 'st3')], [4, E => { E.e[0].sw = 'IDLE'; say(E, 'st4'); }], [E => E.e[0].n1 > 16, E => say(E, 'st5')], [E => E.e[0].run, E => say(E, 'st6')],
    [E => E.nr > IDLE_NR - 6, E => { E.e[1].sw = 'IDLE'; say(E, 'st7'); }], [E => E.e[1].run && E.e[1].n1 > 56, E => { E.e[0].sw = E.e[1].sw = 'FLIGHT'; say(E, 'st8'); }], [E => E.nr > 99, E => { E.apu = false; say(E, 'st9'); }]],
  stop: [
    [E => { E.coll = Math.max(0, E.coll - 0.006); return E.h <= 0; }, E => { E.coll = 0; E.cycX = E.cycY = E.ped = 0; E.e[0].sw = E.e[1].sw = 'IDLE'; E.apu = true; say(E, 'sd1'); }],
    [7, E => { E.e[0].sw = E.e[1].sw = 'OFF'; say(E, 'sd2'); }], [E => E.nr < 40, E => say(E, 'sd3')], [E => E.nr < 0.5, E => { E.sw.beacon = false; E.apu = false; E.bat = false; say(E, 'sd4'); }]],
  oei: [
    [0, E => { flyDemo(E, 80); E.agl = 1500; say(E, 'oe1'); }], [4, E => { E.e[0].fail = true; say(E, 'oe2'); }], [7, E => say(E, 'oe3')], [7, E => say(E, 'oe4')]],
  auto: [
    [0, E => { flyDemo(E, 80); E.agl = 1700; say(E, 'au1'); }], [4, E => { E.e[0].fail = E.e[1].fail = true; say(E, 'au2'); }], [1.1, E => { E.coll = 0.24; E.holdNr = true; say(E, 'au3'); }],
    [8, E => say(E, 'au4')], [E => E.agl < 45, E => { E.holdNr = false; E.flare = 1; say(E, 'au5'); }]],
  fire: [
    [0, E => { warmFlight(E); say(E, 'fi1'); }], [3, E => { E.e[0].fire = true; say(E, 'fi2'); }], [5, E => { E.e[0].sw = 'OFF'; E.e[0].fail = true; say(E, 'fi3'); }], [4, E => { E.e[0].spray = 3; E.e[0].bottle = true; say(E, 'fi4'); }], [3.2, E => { E.e[0].fire = false; say(E, 'fi5'); }]],
  free: [
    [0, E => { E.e[0].fail = false; warmFlight(E); say(E, 'fw1'); }], [4, E => { E.e[0].sw = 'OFF'; say(E, 'fw2'); }], [7, E => say(E, 'fw3')]],
  lct: [
    [0, E => { flyDemo(E, 0); E.ias = 0; E.agl = 1200; E.lctAuto = true; E.lct = 0; E.accTo = 140; say(E, 'lc1'); }], [E => E.ias > 62, E => say(E, 'lc2')], [E => E.ias > 110, E => say(E, 'lc3')], [E => E.ias > 138, E => { E.accTo = null; say(E, 'lc4'); }]]
};
function flyDemo(E, kt) { warmFlight(E); E.load = 0; E.lifted = 0; E.fly = true; E.ias = kt; E.coll = collFor(1, 100, gross(E)); E.vs = 0; E.h = 0; E.holdNr = false; E.flare = 0; E.trimFly = true; if (E.lctAuto) E.lct = E.lctTo = lctSched(kt); }
function runSeq(E, n) { E.accTo = null; if (n === 'start' && E.e[0].run && E.e[1].run) return; if (n !== 'start') E.flare = 0; if (n === 'start') { if (E.fly || E.e.some(g => g.fail)) coldState(E); } E.seq = SEQ[n] ? { n: n, i: 0, t: 0 } : null; }
function stepSeq(E, dt) {
  if (E.trimFly && E.fly && E.e.some(g => g.run) && !E.holdNr) { const w = collFor(1, Math.max(E.nr, 60), gross(E)); E.coll += (w - E.vs * 0.05 - E.coll) * Math.min(1, dt * 1.5); }        // im Reiseflug hält der Autopilot die Höhe
  if (E.accTo != null && E.fly) E.ias = Math.min(E.accTo, E.ias + 6 * dt);
  if (E.holdNr) E.coll = clamp(E.coll + (0.2 + (E.nr - 100) * 0.02 - E.coll) * dt * 1.6, 0.06, 0.5);           // in der Autorotation hält der Pitch die Drehzahl
  if (E.flare) {                                                                       // Abfangen und Aufsetzen
    E.ias = Math.max(0, E.ias - 11 * dt); if (E.agl > 6) { E.vs += (-3.2 - E.vs) * dt * 1.4; E.coll = 0.5; } else { E.coll = Math.min(0.72, E.coll + 0.5 * dt); E.vs += (-0.8 - E.vs) * dt * 2.4; }
    if (E.agl <= 0.05) { E.flare = 0; E.fly = false; E.ias = 0; E.h = 0; E.vs = 0; E.coll = 0; say(E, 'au6'); }
  }
  const s = E.seq; if (!s) return;
  const q = SEQ[s.n][s.i]; if (!q) { E.seq = null; return; }
  s.t += dt; const ok = typeof q[0] === 'function' ? q[0](E) : s.t >= q[0];
  if (ok) { q[1](E); if (E.seq === s) { s.i++; s.t = 0; } }
}
function coldState(E) {
  const k = newState(), keep = { doorD: 1, doorR: 1, doorTo: 1, note: 1, noteN: 1, t: 1, seq: 1, sw: 1, warn: 1 }; Object.keys(k).forEach(a => { if (!keep[a]) E[a] = k[a]; });
  E.accTo = null; E.holdNr = false; E.flare = 0; E.trimFly = false; E.bat = false; E.sw.beacon = false; return E;
}
/* Beide Triebwerke auf FLT, Rotoren bei 100 %, am Boden */
function warmFlight(E) {
  const f = E.fly; if (f || E.e.some(g => g.fail || g.fire || g.bottle)) { const m = E.mass, c = E.cg; coldState(E); E.mass = m; E.cg = c; }
  E.bat = true; E.sw.beacon = true;
  if (!E.e[0].run || !E.e[1].run || E.nr < 95) { E.e.forEach(g => { Object.assign(g, newEng(), { sw: 'FLIGHT', run: true, n1: 76, n2: 100, tot: 540, p: 380 }); }); E.nr = 100; E.coll = 0; E.h = 0; E.hyd = [207, 207, 207]; E.apu = false; E.apuN = 0; }
  E.e.forEach(g => { g.sw = 'FLIGHT'; }); return E;
}
