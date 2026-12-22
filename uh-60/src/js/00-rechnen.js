/* UH-60L, Teil 00: Rechenkern ohne Bild. Zwei Wellentriebwerke mit Regler, Freiläufe, Rotordrehzahl aus der Leistungsbilanz, Schweben über dem Platz,
   Autorotation, Heckrotor gegen das Drehmoment, Stabilator, Kraftstoff, drei Hydrauliksysteme, Drehstromnetz mit APU und die geführten Abläufe. Geprüft von pruefen.js.
   Leistungen in kW: Hauptgetriebe 3400 shp mit zwei Triebwerken (= 120 % Drehmoment je Triebwerk), einzeln 135 %; T700-GE-701C 1890 shp (10 min), 1940 shp (2,5 min). */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const ROT = { R: 8.18, n: 4, rpm: 258, trRpm: 1190, trR: 1.676 };                         // Hauptrotor und Heckrotor, 100 %
const PW = { tq100: 1057, xTop: 2535, xOne: 1427, eTop: 1409, eOei: 1447 };
const MASS = 7700, WGT = MASS * 9.81, JROT = 10700, OM0 = ROT.rpm * TAU / 60;
const TANK = { one: 547 };                                                               // kg je Tank (180 US gal), zusammen 1094
const IDLE_NR = 72;
function newEng() { return { sw: 'OFF', n1: 0, n2: 0, tot: 15, p: 0, tq: 0, ff: 0, run: false, starter: false, ign: false, fail: false, fire: false, drive: false, bottle: false }; }
function newState() {
  return { e: [newEng(), newEng()], nr: 0, coll: 0, cycX: 0, cycY: 0, ped: 0, fan: 0.1, yaw: 0, yawR: 0, hdg: 0, h: 0, vs: 0, fly: false, ias: 0, agl: 0, afcs: true, lift: 0, pReq: 0,
    tank: [470, 470], sel: ['DIR', 'DIR'], hydOn: [true, true], bkOn: true, hyd: [0, 0, 0], bat: true, gen: [true, true], ac: 0, volts: 0, amps: 0, charge: 0.9, apu: false, apuN: 0, rbrake: false, oei: false, fuelX: 20,
    stab: 39, stabAuto: true, stabTo: 39,
    sw: { nav: false, strobe: false, beacon: false, land: false }, doorC: 0, doorS: 0, doorTo: { c: 0, s: 0 }, seq: null, note: null, noteN: 0, t: 0, warn: {} };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }
/* Auftrieb als Vielfaches des Gewichts. Bei 100 % NR und halb gezogenem Pitch schwebt der Hubschrauber. */
const liftRatio = (coll, nr) => (0.06 + 1.62 * coll) * Math.pow(nr / 100, 2);
/* Bodeneffekt: Anteil der induzierten Leistung, der in der Höhe h (Räder über Boden) noch nötig ist */
const groundEff = h => { const z = (h + 3.5) / ROT.R; return clamp(1 - Math.pow(1 / (4 * z), 2) * 1.5, 0.5, 1); };
/* Induzierte Leistung im Vorwärtsflug, bezogen auf den Schwebeflug */
const indFwd = kt => { const q = kt * 0.5144 / 12.1; return Math.sqrt(-q * q / 2 + Math.sqrt(q * q * q * q / 4 + 1)); };
function powerReq(E) {
  const n = E.nr / 100, l = Math.max(E.lift, 0), v = E.ias * 0.5144;
  const prof = 290 * n * n * n * (1 + 4.6 * Math.pow(v / 221, 2)), ind = 1040 * Math.pow(l, 1.5) * groundEff(E.fly ? 50 : E.h) * indFwd(E.ias) / Math.max(n, 0.4), par = 0.5 * 1.225 * 2.9 * v * v * v / 1000;
  const climb = E.vs * l * WGT / 1000, tail = (24 + 45) * n * n * n + 0.09 * ind;                                     // Heckrotor, dazu Generatoren und Pumpen
  return { prof: prof, ind: ind, par: par, climb: climb, tail: tail, sum: prof + ind + par + climb + tail };
}
/* Sollstellung des Stabilators in Grad (Hinterkante nach unten). Er schaut im Schwebeflug nach unten, damit der Abwind ihn nicht hinunterdrückt, und legt sich mit der Fahrt flach */
const STAB = [[0, 39], [30, 39], [45, 34], [60, 24], [80, 13], [100, 7], [120, 4], [150, 1], [180, -1]];
function stabSched(kt, coll) { let i = 0; while (i < STAB.length - 2 && kt > STAB[i + 1][0]) i++; const a = STAB[i], b = STAB[i + 1]; return clamp(lerp(a[1], b[1], clamp((kt - a[0]) / (b[0] - a[0]), 0, 1)) + (kt > 60 ? (coll - 0.5) * 8 : 0), -8, 39); }
/* Geschwindigkeit eines Blattelements senkrecht zum Blatt (m/s). psi: 0 hinten, 90° rechts (vorlaufend: der Rotor dreht von oben gesehen gegen den Uhrzeigersinn) */
const bladeSpeed = (r, psi, kt, nr) => OM0 * (nr == null ? 1 : nr / 100) * r + kt * 0.5144 * Math.sin(psi * D2R);
/* Durchmesser des Gebiets mit Anströmung von hinten, auf der Seite des rücklaufenden Blatts (m) */
const reverseD = kt => kt * 0.5144 / OM0;

function stepEng(E, i, dt, want) {
  const g = E.e[i], src = E.sel[i] === 'OFF' ? -1 : E.sel[i] === 'XFD' ? 1 - i : i, fuel = src >= 0 && E.tank[src] > 0.05;
  const air = E.apuN > 95 || E.e[1 - i].n1 > 85;                                           // Druckluft für den Starter: von der APU oder vom laufenden Triebwerk
  if (g.sw === 'OFF' || g.fail || !fuel) { if (g.run || g.starter) { g.run = false; g.starter = false; g.ign = false; } }
  if (!g.run && !g.starter && g.sw !== 'OFF' && !g.fail && fuel && air && E.volts > 18 && g.n1 < 30 && !g.bottle) g.starter = true;
  if (g.starter) {
    g.n1 += (g.n1 < 20 ? 5.5 : 8) * dt; g.ign = g.n1 > 14;
    if (g.n1 > 54) { g.starter = false; g.ign = false; g.run = true; }
  }
  const lit = g.run || (g.starter && g.n1 > 18);
  let p = 0;
  if (g.run) {
    p = clamp(want, 0, Math.min(E.oei ? PW.eOei : PW.eTop, g.sw === 'IDLE' ? 300 : 2e3, 130 + 14 * E.nr));      // im Leerlauf und bei tiefer Drehzahl begrenzt der FADEC das Drehmoment
    g.p += (p - g.p) * Math.min(1, dt * 3.2);
    const t = (g.sw === 'FLIGHT' ? 72 : 66) + 27 * Math.pow(g.p / PW.eOei, 0.62); g.n1 += (t - g.n1) * Math.min(1, dt * 1.6);
  } else { g.p = Math.max(0, g.p - g.p * dt * 6 - dt * 40); if (!g.starter) g.n1 = Math.max(0, g.n1 - g.n1 * 0.22 * dt - 0.7 * dt); }
  const tt = lit ? (g.starter ? 360 + 11 * (g.n1 - 18) : 480 + 400 * g.p / PW.eOei) : 15;
  g.tot += (tt - g.tot) * Math.min(1, dt * (lit ? 1.3 : 0.12));
  g.ff = lit ? 60 + 0.235 * g.p : 0;
  if (lit) E.tank[src] = Math.max(0, E.tank[src] - g.ff / 3600 * dt * E.fuelX);
}
function stepSim(E, dt) {
  E.t += dt;
  stepSeq(E, dt);
  const e = E.e;
  /* APU: läuft mit der Batterie an, liefert Druckluft für den Start und Drehstrom am Boden */
  const want = E.apu && (E.apuN > 5 || E.bat); E.apuN = clamp(E.apuN + (want ? 16 : -14) * dt, 0, 100);
  /* Bordnetz: zwei Drehstromgeneratoren am Hauptgetriebe (Rotordrehzahl), APU-Generator, Umformer auf 28 V Gleichstrom, Batterie als letzte Reserve */
  const g0 = E.gen[0] && E.nr > 88, g1 = E.gen[1] && E.nr > 88, ga = E.apuN > 96, load = 38 + (E.sw.land ? 18 : 0) + (E.sw.nav ? 4 : 0) + (E.sw.strobe ? 6 : 0) + (E.sw.beacon ? 3 : 0);
  E.genOn = [g0, g1, ga && !(g0 && g1)]; E.ac = g0 || g1 || ga ? 115 : 0;
  E.volts = E.ac ? 28 : E.bat && E.charge > 0.02 ? 24.4 : 0;
  E.amps = !E.bat ? 0 : E.ac ? 60 * (1 - E.charge) : E.volts ? -load : 0;
  E.charge = clamp(E.charge + E.amps / 40 / 3600 * dt * 12, 0, 1);
  /* Auftrieb und Leistungsbedarf */
  E.lift = Math.max(0, liftRatio(E.coll, E.nr) - (E.fly ? 0.04 * E.vs * Math.pow(E.nr / 100, 2) : 0));          // Luft von unten vergrössert im Sinkflug den Anstellwinkel der Blätter
  if (!E.fly) E.ias = E.h > 0.05 ? E.ias : (E.iasDemo ? E.ias : 0);
  const P = powerReq(E); E.pw = P; E.pReq = Math.max(P.sum, 0);
  /* FADEC: hält N2 auf dem Sollwert. Vorsteuerung mit dem Bedarf, dazu ein Regler auf die Abweichung */
  const live = e.filter(g => g.run), tgt = live.length ? Math.max.apply(null, live.map(g => g.sw === 'FLIGHT' ? 100 : IDLE_NR)) : 0;
  E.oei = live.length === 1 && e.some(g => g.fail || (g.sw === 'OFF' && (E.h > 0 || E.fly)));
  const act = live.filter(g => (g.sw === 'FLIGHT' ? 100 : IDLE_NR) >= tgt - 1), tot = Math.max(0, E.pReq + (tgt - E.nr) * 130);
  e.forEach((g, i) => stepEng(E, i, dt, act.indexOf(g) >= 0 ? tot / act.length : 15));
  /* Rotor: Energiebilanz. Ein Triebwerk treibt nur, wenn sein Freilauf greift (N2 will schneller drehen als NR) */
  let pin = 0;
  e.forEach(g => {
    const own = g.run ? (g.sw === 'FLIGHT' ? 100 : IDLE_NR) : 0;
    g.drive = g.run && own >= E.nr - 6 && act.indexOf(g) >= 0 && g.p > 1;
    if (g.drive) { pin += g.p; g.n2 += (E.nr - g.n2) * Math.min(1, dt * 5); }
    else { g.n2 += ((g.run ? Math.min(own, 100) : 0) - g.n2) * Math.min(1, dt * (g.run ? 0.9 : 0.35)); if (g.n2 > E.nr + 0.5 && !g.run) g.n2 = Math.max(E.nr, g.n2 - 20 * dt); }
    g.tq = g.drive ? g.p / PW.tq100 * 100 * (100 / Math.max(E.nr, 40)) * clamp(E.nr / 30, 0.2, 1) : 0;
  });
  const om = Math.max(E.nr / 100 * OM0, 1.2), loss = 14 * Math.sqrt(E.nr / 100) + (E.rbrake && E.nr < 42 ? 170 : 0);
  let dn = (pin - P.sum - loss) * 1000 / (JROT * om) / OM0 * 100; if (E.nr < 25) dn = clamp(dn, -4.5, 5);
  E.nr = clamp(E.nr + clamp(dn, -40, 22) * dt, 0, 116); if (E.nr < 0.4 && !pin) E.nr = 0;
  /* Höhe: Schweben über dem Platz oder Sinkflug in der Vorführung (fly) */
  const ge = E.fly ? 1 : Math.pow(1 / groundEff(E.h), 0.45), acc = 9.81 * (E.lift * ge - 1) - E.vs * (E.fly ? 0.12 : 1.1);
  if (E.fly) { E.vs = clamp(E.vs + acc * dt, -22, 8); E.agl = Math.max(0, E.agl + E.vs * 3.281 * dt); E.h += (0 - E.h) * Math.min(1, dt * 1.2); }
  else if (E.h > 0 || acc > 0) { E.vs = clamp(E.vs + acc * dt, -1.6, 1.6); E.h += E.vs * dt; if (E.h <= 0) { E.h = 0; E.vs = 0; } if (E.h > 5) { E.h = 5; E.vs = Math.min(0, E.vs); } }
  else E.vs = 0;
  /* Gieren: das Drehmoment dreht den Bug nach rechts, der Schub des Heckrotors (Heck nach rechts) hält dagegen */
  E.mq = pin / 1480 * (100 / Math.max(E.nr, 50));                                       // Drehmoment, 1 = Schwebeflug
  const hydOk = E.hyd.some(p => p > 100);
  if (Math.abs(E.ped) > 0.02 || E.h < 0.04 || !E.afcs) E.hdg = E.yaw;                  // der Autopilot hält den Kurs, sobald die Pedale in der Mitte sind
  const trim = E.afcs ? clamp(E.mq * 0.5 + E.yawR * 0.45 + (E.yaw - E.hdg) * 0.6, 0, 1) : 0.5, tg = clamp(trim - E.ped * 0.34, -0.3, 1)                       ;
  if (hydOk || E.nr < 5) E.fan += (tg - E.fan) * Math.min(1, dt * 7);
  if (E.h > 0.04) { E.yawR += ((E.mq - 2 * E.fan * Math.pow(E.nr / 100, 2)) * 1.5 - E.yawR * 0.9) * dt; if (!E.fly) E.yaw += E.yawR * dt; } else E.yawR = 0;
  /* Hydraulik: Pumpe 1 und 2 am Hauptgetriebe, die Reservepumpe läuft elektrisch und springt ein, sobald eine Pumpe ausfällt (3050 psi = 210 bar) */
  [0, 1].forEach(i => { const t = E.hydOn[i] ? 210 * clamp(E.nr / 40, 0, 1) : 0; E.hyd[i] += (t - E.hyd[i]) * Math.min(1, dt * 3); });
  const bk = E.bkOn && E.ac > 0 && (E.apuN > 96 && E.nr < 40 || E.nr > 40 && E.hyd.slice(0, 2).some(p => p < 130)); E.hyd[2] += ((bk ? 210 : 0) - E.hyd[2]) * Math.min(1, dt * 3);
  /* Stabilator: folgt automatisch der Fahrt und dem Pitch, oder steht, wo der Pilot ihn hingestellt hat */
  if (E.stabAuto) E.stabTo = stabSched(E.ias, E.coll); if (E.ac) E.stab += clamp(E.stabTo - E.stab, -9 * dt, 9 * dt);
  [['doorC', 'c'], ['doorS', 's']].forEach(k => { const d = E.doorTo[k[1]] - E[k[0]]; E[k[0]] += clamp(d, -dt * 0.9, dt * 0.9); });
  e.forEach(g => { if (g.spray > 0) g.spray -= dt; });
  const air = E.h > 0.05 || E.fly;
  E.warn = { lowNr: (air || E.nr > 60) && E.nr < 95 && (air || e.some(g => g.run && g.sw === 'FLIGHT')), highNr: E.nr > 107, over: pin > PW.xTop + 20, eng: [0, 1].map(i => e[i].fail), fire: [0, 1].map(i => e[i].fire), fuel: [0, 1].map(i => E.tank[i] < 78), hyd: [0, 1].map(i => E.nr > 40 && E.hyd[i] < 130), gen: [0, 1].map(i => E.nr > 88 && !E.gen[i]), stab: !E.stabAuto };
}
/* Reiseflugleistung ohne Zeitablauf, für die Leistungskurve */
function powerCurve(kt) { return powerReq({ nr: 100, lift: 1, ias: kt, vs: 0, h: 50, fly: true }); }

/* ---------- Geführte Abläufe: [Wartezeit s oder Bedingung, Aktion] ---------- */
const SEQ = {
  start: [
    [0, E => { E.bat = true; E.rbrake = false; E.coll = 0; E.cycX = E.cycY = E.ped = 0; E.sw.beacon = true; say(E, 'st1'); }],
    [2.5, E => { E.apu = true; say(E, 'st2'); }], [E => E.apuN > 97, E => say(E, 'st3')], [4, E => { E.e[0].sw = 'IDLE'; say(E, 'st4'); }], [E => E.e[0].n1 > 20, E => say(E, 'st5')], [E => E.e[0].run, E => say(E, 'st6')],
    [E => E.nr > IDLE_NR - 6, E => { E.e[1].sw = 'IDLE'; say(E, 'st7'); }], [E => E.e[1].run && E.e[1].n1 > 64, E => { E.e[0].sw = E.e[1].sw = 'FLIGHT'; say(E, 'st8'); }], [E => E.nr > 99, E => { E.apu = false; say(E, 'st9'); }]],
  stop: [
    [E => { E.coll = Math.max(0, E.coll - 0.006); return E.h <= 0; }, E => { E.coll = 0; E.cycX = E.cycY = E.ped = 0; E.e[0].sw = E.e[1].sw = 'IDLE'; E.apu = true; say(E, 'sd1'); }],
    [7, E => { E.e[0].sw = E.e[1].sw = 'OFF'; say(E, 'sd2'); }], [E => E.nr < 40, E => { E.rbrake = true; say(E, 'sd3'); }], [E => E.nr < 0.5, E => { E.rbrake = false; E.sw.beacon = false; E.apu = false; E.bat = false; say(E, 'sd4'); }]],
  oei: [
    [0, E => { flyDemo(E, 80, 0.55); E.agl = 1500; say(E, 'oe1'); }], [4, E => { E.e[0].fail = true; say(E, 'oe2'); }], [7, E => say(E, 'oe3')], [7, E => say(E, 'oe4')]],
  auto: [
    [0, E => { flyDemo(E, 80, 0.55); E.agl = 1700; say(E, 'au1'); }], [4, E => { E.e[0].fail = E.e[1].fail = true; say(E, 'au2'); }], [1.1, E => { E.coll = 0.24; E.holdNr = true; say(E, 'au3'); }],
    [8, E => say(E, 'au4')], [E => E.agl < 45, E => { E.holdNr = false; E.flare = 1; say(E, 'au5'); }]],
  fire: [
    [0, E => { warmFlight(E); say(E, 'fi1'); }], [3, E => { E.e[0].fire = true; say(E, 'fi2'); }], [5, E => { E.e[0].sw = 'OFF'; E.e[0].fail = true; say(E, 'fi3'); }], [4, E => { E.e[0].spray = 3; E.e[0].bottle = true; say(E, 'fi4'); }], [3.2, E => { E.e[0].fire = false; say(E, 'fi5'); }]],
  free: [
    [0, E => { E.e[0].fail = false; warmFlight(E); say(E, 'fw1'); }], [4, E => { E.e[0].sw = 'OFF'; say(E, 'fw2'); }], [7, E => say(E, 'fw3')]],
  stab: [
    [0, E => { flyDemo(E, 0, 0.55); E.ias = 0; E.agl = 1200; E.stabAuto = true; E.stab = 39; E.accTo = 130; say(E, 'sb1'); }], [E => E.ias > 45, E => say(E, 'sb2')], [E => E.ias > 100, E => say(E, 'sb3')], [E => E.ias > 128, E => { E.accTo = null; say(E, 'sb4'); }]]
};
function flyDemo(E, kt, coll) { warmFlight(E); E.fly = true; E.ias = kt; E.coll = coll; E.vs = 0; E.h = 0; E.holdNr = false; E.flare = 0; E.trimFly = true; E.stabTo = E.stab = E.stabAuto ? stabSched(kt, coll) : E.stab; }
function runSeq(E, n) { E.accTo = null; if (n === 'start' && E.e[0].run && E.e[1].run) return; if (n !== 'start') E.flare = 0; if (n === 'start') { if (E.fly || E.e.some(g => g.fail)) coldState(E); } E.seq = SEQ[n] ? { n: n, i: 0, t: 0 } : null; }
function stepSeq(E, dt) {
  if (E.trimFly && E.fly && E.e.some(g => g.run) && !E.holdNr) { const w = (1 / Math.pow(Math.max(E.nr, 60) / 100, 2) - 0.06) / 1.62; E.coll += (w - E.vs * 0.05 - E.coll) * Math.min(1, dt * 1.5); }        // im Reiseflug hält der Autopilot die Höhe
  if (E.accTo != null && E.fly) E.ias = Math.min(E.accTo, E.ias + 7 * dt);              // Beschleunigen in der Stabilator-Vorführung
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
  const k = newState(); ['e', 'nr', 'coll', 'cycX', 'cycY', 'ped', 'fan', 'yaw', 'yawR', 'h', 'vs', 'fly', 'ias', 'agl', 'afcs', 'sel', 'hydOn', 'bkOn', 'hyd', 'gen', 'ac', 'volts', 'rbrake', 'oei', 'tank', 'charge', 'bat', 'apu', 'apuN', 'stab', 'stabAuto', 'stabTo'].forEach(a => { E[a] = k[a]; });
  E.accTo = null; E.holdNr = false; E.flare = 0; E.trimFly = false; E.hdg = 0; E.iasDemo = false; E.bat = false; E.fuelX = 20; E.sw.beacon = false; return E;
}
/* Beide Triebwerke auf FLIGHT, Rotor bei 100 %, am Boden */
function warmFlight(E) {
  const f = E.fly; if (f || E.e.some(g => g.fail || g.fire || g.bottle)) coldState(E);
  E.bat = true; E.sw.beacon = true; E.rbrake = false;
  if (!E.e[0].run || !E.e[1].run || E.nr < 95) { E.e.forEach(g => { Object.assign(g, newEng(), { sw: 'FLIGHT', run: true, n1: 80, n2: 100, tot: 560, p: 200 }); }); E.nr = 100; E.coll = 0; E.h = 0; E.hyd = [210, 210, 0]; E.apu = false; E.apuN = 0; }
  E.e.forEach(g => { g.sw = 'FLIGHT'; }); return E;
}
