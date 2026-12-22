/* A109S, Teil 00: Rechenkern ohne Bild. Zwei Wellentriebwerke mit FADEC, Freiläufe, Rotordrehzahl aus der Leistungsbilanz, Schweben über dem Platz,
   Autorotation, Heckrotor gegen das Drehmoment, Fahrwerk, Kraftstoff, Hydraulik, Bordnetz und die geführten Abläufe. Geprüft von pruefen.js.
   Leistungen in kW nach EASA TCDS R.005 (Getriebe AEO 960 shp = 716, dauernd 900 shp = 671, OEI 2,5 min 730 shp = 544, dauernd 600 shp = 447; PW207C 572 shp = 426,
   OEI 745 shp = 555 und 646 shp = 482). 100 % Drehmoment = 450 shp = 336 kW je Triebwerk. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const ROT = { R: 5.415, n: 4, rpm: 384, fanR: 0.97 };                                       // Hauptrotor, 100 % (Drehzahl der A109E), Heckrotor
const PW = { tq100: 335.6, xTop: 716, xMcp: 671, oei2: 544, oeiC: 447, eTop: 426, eOei: 555 };
const MASS = 3000, WGT = MASS * 9.81, JROT = 2300, OM0 = ROT.rpm * TAU / 60;
const TANK = { main: 130, sup: 160 };                                                    // kg: dritte Zelle, je Entnahmezelle (zusammen 450 kg = 563 l). Die Aufteilung ist angenommen
function newEng() { return { sw: 'OFF', n1: 0, n2: 0, tot: 15, p: 0, tq: 0, ff: 0, run: false, starter: false, ign: false, fail: false, fire: false, drive: false, bottle: false }; }
function newState() {
  return { e: [newEng(), newEng()], nr: 0, coll: 0, cycX: 0, cycY: 0, ped: 0, fan: 0.1, yaw: 0, yawR: 0, hdg: 0, h: 0, vs: 0, fly: false, ias: 0, agl: 0, afcs: true, lift: 0, pReq: 0,
    main: 100, sup: [TANK.sup, TANK.sup], pump: [true, true], xfeed: false, fp: [0, 0], src: [0, 1], gear: 1, gearTo: 1, hydOn: [true, true], hyd: [0, 0], bat: true, gen: [true, true], volts: 0, amps: 0, charge: 0.9, rbrake: false, oei: false, fuelX: 20,
    sw: { nav: false, strobe: false, beacon: false, land: false }, doorC: 0, doorS: 0, doorR: 0, doorTo: { c: 0, s: 0, r: 0 }, seq: null, note: null, noteN: 0, t: 0, warn: {} };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }
/* Auftrieb als Vielfaches des Gewichts. Bei 100 % NR und halb gezogenem Pitch schwebt der Hubschrauber. */
const liftRatio = (coll, nr) => (0.06 + 1.62 * coll) * Math.pow(nr / 100, 2);
/* Bodeneffekt: Anteil der induzierten Leistung, der in der Höhe h (Räder über Boden) noch nötig ist */
const groundEff = h => { const z = (h + 3.04) / ROT.R; return clamp(1 - Math.pow(1 / (4 * z), 2) * 1.5, 0.5, 1); };
/* Induzierte Leistung im Vorwärtsflug, bezogen auf den Schwebeflug */
const indFwd = kt => { const q = kt * 0.5144 / 11.4; return Math.sqrt(-q * q / 2 + Math.sqrt(q * q * q * q / 4 + 1)); };
function powerReq(E) {
  const n = E.nr / 100, l = Math.max(E.lift, 0), v = E.ias * 0.5144;
  const prof = 140 * n * n * n * (1 + 4.6 * Math.pow(v / 217, 2)), ind = 355 * Math.pow(l, 1.5) * groundEff(E.fly ? 50 : E.h) * indFwd(E.ias) / Math.max(n, 0.4), par = 0.5 * 1.225 * (1.2 + 0.4 * (E.gear || 0)) * v * v * v / 1000;
  const climb = E.vs * l * WGT / 1000, tail = 13 * n * n * n + 0.05 * ind;
  return { prof: prof, ind: ind, par: par, climb: climb, tail: tail, sum: prof + ind + par + climb + tail };
}
/* Geschwindigkeit eines Blattelements senkrecht zum Blatt (m/s). psi: 0 hinten, 90° rechts (vorlaufend: der Rotor dreht von oben gesehen gegen den Uhrzeigersinn) */
const bladeSpeed = (r, psi, kt, nr) => OM0 * (nr == null ? 1 : nr / 100) * r + kt * 0.5144 * Math.sin(psi * D2R);
/* Durchmesser des Gebiets mit Anströmung von hinten, auf der Seite des rücklaufenden Blatts (m) */
const reverseD = kt => kt * 0.5144 / OM0;

function stepEng(E, i, dt, want) {
  const g = E.e[i], fuel = E.src[i] >= 0, bus = E.volts > 18;
  if (g.sw === 'OFF' || g.fail || !fuel) { if (g.run || g.starter) { g.run = false; g.starter = false; g.ign = false; } }
  if (!g.run && !g.starter && g.sw !== 'OFF' && !g.fail && fuel && bus && g.n1 < 30 && !g.bottle) g.starter = true;
  if (g.starter) {
    g.n1 += (g.n1 < 17 ? 5.5 : 9) * dt; g.ign = g.n1 > 12;
    if (g.n1 > 48) { g.starter = false; g.ign = false; g.run = true; }
  }
  const lit = g.run || (g.starter && g.n1 > 14);
  let p = 0;
  if (g.run) {
    p = clamp(want, 0, Math.min(E.oei ? PW.oei2 : PW.eTop, g.sw === 'IDLE' ? 125 : 1e3, 60 + 7.6 * E.nr));      // im Leerlauf und bei tiefer Drehzahl begrenzt der FADEC das Drehmoment
    g.p += (p - g.p) * Math.min(1, dt * 3.2);
    const t = (g.sw === 'FLIGHT' ? 74 : 69) + 27 * Math.pow(g.p / PW.eOei, 0.62); g.n1 += (t - g.n1) * Math.min(1, dt * 1.6);
  } else { g.p = Math.max(0, g.p - g.p * dt * 6 - dt * 20); if (!g.starter) g.n1 = Math.max(0, g.n1 - g.n1 * 0.22 * dt - 0.7 * dt); }
  const tt = lit ? (g.starter ? 380 + 11 * (g.n1 - 14) : 470 + 430 * g.p / PW.eOei) : 15;
  g.tot += (tt - g.tot) * Math.min(1, dt * (lit ? 1.3 : 0.12));
  g.ff = lit ? 38 + 0.262 * g.p : 0;
  if (lit) E.sup[E.src[i]] = Math.max(0, E.sup[E.src[i]] - g.ff / 3600 * dt * E.fuelX);
}
function stepSim(E, dt) {
  E.t += dt;
  stepSeq(E, dt);
  const e = E.e;
  /* Bordnetz: Batterie 24 V, jeder Starter-Generator 28 V, sobald sein Triebwerk läuft */
  const g0 = e[0].run && E.gen[0], g1 = e[1].run && E.gen[1], load = 38 + (E.sw.land ? 18 : 0) + (E.sw.nav ? 4 : 0) + (E.sw.strobe ? 6 : 0) + (E.sw.beacon ? 3 : 0), st = e[0].starter || e[1].starter;
  E.volts = g0 || g1 ? 28 : E.bat && E.charge > 0.02 ? 24.4 - (st ? 5.2 : 0) : 0;
  E.amps = !E.bat ? 0 : g0 || g1 ? 60 * (1 - E.charge) : E.volts ? -(load + (st ? 420 : 0)) : 0;
  E.charge = clamp(E.charge + E.amps / 40 / 3600 * dt * 12, 0, 1);
  /* Kraftstoff: jedes Triebwerk nimmt aus seiner Zelle. Bei offenem Querventil versorgt eine laufende Pumpe beide Seiten, sonst saugt die Triebwerkspumpe */
  const pon = [0, 1].map(i => E.pump[i] && E.volts > 18 && E.sup[i] > 0.05);
  [0, 1].forEach(i => { const o = 1 - i; E.src[i] = pon[i] ? i : E.xfeed && pon[o] ? o : E.sup[i] > 0.05 ? i : -1; const p = pon[i] || (E.xfeed && pon[o]) ? 1.2 : 0.2; E.fp[i] += (p - E.fp[i]) * Math.min(1, dt * 4); });
  /* Auftrieb und Leistungsbedarf */
  E.lift = Math.max(0, liftRatio(E.coll, E.nr) - (E.fly ? 0.04 * E.vs * Math.pow(E.nr / 100, 2) : 0));          // Luft von unten vergrössert im Sinkflug den Anstellwinkel der Blätter
  if (!E.fly) E.ias = E.h > 0.05 ? E.ias : (E.iasDemo ? E.ias : 0);
  const P = powerReq(E); E.pw = P; E.pReq = Math.max(P.sum, 0);
  /* FADEC: hält N2 auf dem Sollwert. Vorsteuerung mit dem Bedarf, dazu ein Regler auf die Abweichung */
  const live = e.filter(g => g.run), tgt = live.length ? Math.max.apply(null, live.map(g => g.sw === 'FLIGHT' ? 100 : 76)) : 0;
  E.oei = live.length === 1 && e.some(g => g.fail || (g.sw === 'OFF' && (E.h > 0 || E.fly)));
  const act = live.filter(g => (g.sw === 'FLIGHT' ? 100 : 76) >= tgt - 1), tot = Math.max(0, E.pReq + (tgt - E.nr) * 42);
  e.forEach((g, i) => stepEng(E, i, dt, act.indexOf(g) >= 0 ? tot / act.length : 6));
  /* Rotor: Energiebilanz. Ein Triebwerk treibt nur, wenn sein Freilauf greift (N2 will schneller drehen als NR) */
  let pin = 0;
  e.forEach(g => {
    const own = g.run ? (g.sw === 'FLIGHT' ? 100 : 76) : 0;
    g.drive = g.run && own >= E.nr - 6 && act.indexOf(g) >= 0 && g.p > 1;
    if (g.drive) { pin += g.p; g.n2 += (E.nr - g.n2) * Math.min(1, dt * 5); }
    else { g.n2 += ((g.run ? Math.min(own, 100) : 0) - g.n2) * Math.min(1, dt * (g.run ? 0.9 : 0.35)); if (g.n2 > E.nr + 0.5 && !g.run) g.n2 = Math.max(E.nr, g.n2 - 20 * dt); }
    g.tq = g.drive ? g.p / PW.tq100 * 100 * (100 / Math.max(E.nr, 40)) * clamp(E.nr / 30, 0.2, 1) : 0;
  });
  const om = Math.max(E.nr / 100 * OM0, 1.2), loss = 6 * Math.sqrt(E.nr / 100) + (E.rbrake && E.nr < 40 ? 55 : 0);
  let dn = (pin - P.sum - loss) * 1000 / (JROT * om) / OM0 * 100; if (E.nr < 25) dn = clamp(dn, -4.5, 5);
  E.nr = clamp(E.nr + clamp(dn, -40, 22) * dt, 0, 116); if (E.nr < 0.4 && !pin) E.nr = 0;
  /* Höhe: Schweben über dem Platz oder Sinkflug in der Vorführung (fly) */
  const ge = E.fly ? 1 : Math.pow(1 / groundEff(E.h), 0.45), acc = 9.81 * (E.lift * ge - 1) - E.vs * (E.fly ? 0.12 : 1.1);
  if (E.fly) { E.vs = clamp(E.vs + acc * dt, -22, 8); E.agl = Math.max(0, E.agl + E.vs * 3.281 * dt); E.h += (0 - E.h) * Math.min(1, dt * 1.2); }
  else if (E.h > 0 || acc > 0) { E.vs = clamp(E.vs + acc * dt, -1.6, 1.6); E.h += E.vs * dt; if (E.h <= 0) { E.h = 0; E.vs = 0; } if (E.h > 5) { E.h = 5; E.vs = Math.min(0, E.vs); } }
  else E.vs = 0;
  /* Gieren: das Drehmoment dreht den Bug nach rechts, der Schub des Heckrotors (Heck nach rechts) hält dagegen */
  E.mq = pin / 540 * (100 / Math.max(E.nr, 50));                                       // Drehmoment, 1 = Schwebeflug
  const hydOk = E.hyd[0] > 60 || E.hyd[1] > 60;
  if (Math.abs(E.ped) > 0.02 || E.h < 0.04 || !E.afcs) E.hdg = E.yaw;                  // der Autopilot hält den Kurs, sobald die Pedale in der Mitte sind
  const trim = E.afcs ? clamp(E.mq * 0.5 + E.yawR * 0.45 + (E.yaw - E.hdg) * 0.6, 0, 1) : 0.5, tg = clamp(trim - E.ped * 0.34, -0.3, 1)                       ;
  if (hydOk || E.nr < 5) E.fan += (tg - E.fan) * Math.min(1, dt * 7);
  if (E.h > 0.04) { E.yawR += ((E.mq - 2 * E.fan * Math.pow(E.nr / 100, 2)) * 1.5 - E.yawR * 0.9) * dt; if (!E.fly) E.yaw += E.yawR * dt; } else E.yawR = 0;
  /* Hydraulik: zwei Pumpen am Hauptgetriebe, sie drehen mit dem Rotor */
  [0, 1].forEach(i => { const t = E.hydOn[i] ? 103 * clamp(E.nr / 35, 0, 1) : 0; E.hyd[i] += (t - E.hyd[i]) * Math.min(1, dt * 3); });
  /* die dritte Zelle läuft durch Schwerkraft in die beiden Entnahmezellen nach */
  [0, 1].forEach(i => { const q = Math.min(TANK.sup - E.sup[i], 6 * dt, E.main); if (q > 0) { E.sup[i] += q; E.main -= q; } });
  /* Fahrwerk: fährt nur mit Hydraulikdruck und nicht am Boden ein */
  if (!E.fly && E.h < 0.9) E.gearTo = 1;
  { const d = E.gearTo - E.gear, on = E.hyd[0] > 40 || E.hyd[1] > 40 || E.gearTo === 1; if (on) E.gear += clamp(d, -dt / 5, dt / 5); if (Math.abs(E.gearTo - E.gear) < 1e-6) E.gear = E.gearTo; }
  [['doorC', 'c'], ['doorS', 's'], ['doorR', 'r']].forEach(k => { const d = E.doorTo[k[1]] - E[k[0]]; E[k[0]] += clamp(d, -dt * 0.9, dt * 0.9); });
  e.forEach(g => { if (g.spray > 0) g.spray -= dt; });
  const air = E.h > 0.05 || E.fly;
  E.warn = { lowNr: (air || E.nr > 60) && E.nr < 94 && (air || e.some(g => g.run && g.sw === 'FLIGHT')), highNr: E.nr > 107, over: pin > PW.xTop + 8, eng: [0, 1].map(i => e[i].fail), fire: [0, 1].map(i => e[i].fire), fuel: [0, 1].map(i => E.sup[i] < 30), fp: [0, 1].map(i => e[i].run && E.fp[i] < 0.5), gear: E.gear < 0.999 && E.fly && E.agl < 200 && E.ias < 60, gearV: E.gear > 0.001 && E.ias > 140, hyd: [0, 1].map(i => E.nr > 40 && E.hyd[i] < 60), gen: [0, 1].map(i => e[i].run && !E.gen[i]) };
}
/* Reiseflugleistung ohne Zeitablauf, für die Leistungskurve */
function powerCurve(kt, gear) { return powerReq({ nr: 100, lift: 1, ias: kt, vs: 0, h: 50, fly: true, gear: gear || 0 }); }

/* ---------- Geführte Abläufe: [Wartezeit s oder Bedingung, Aktion] ---------- */
const SEQ = {
  start: [
    [0, E => { E.bat = true; E.rbrake = false; E.coll = 0; E.cycX = E.cycY = E.ped = 0; E.sw.beacon = true; say(E, 'st1'); }],
    [3, E => { E.e[0].sw = 'IDLE'; say(E, 'st2'); }], [E => E.e[0].n1 > 15, E => say(E, 'st3')], [E => E.e[0].run, E => say(E, 'st4')],
    [E => E.nr > 70, E => { E.e[1].sw = 'IDLE'; say(E, 'st5'); }], [E => E.e[1].run && E.e[1].n1 > 66, E => { E.e[0].sw = E.e[1].sw = 'FLIGHT'; say(E, 'st6'); }], [E => E.nr > 99, E => say(E, 'st7')]],
  stop: [
    [E => { E.coll = Math.max(0, E.coll - 0.006); return E.h <= 0; }, E => { E.coll = 0; E.cycX = E.cycY = E.ped = 0; E.e[0].sw = E.e[1].sw = 'IDLE'; say(E, 'sd1'); }],
    [5, E => { E.e[0].sw = E.e[1].sw = 'OFF'; say(E, 'sd2'); }], [E => E.nr < 39, E => { E.rbrake = true; say(E, 'sd3'); }], [E => E.nr < 0.5, E => { E.rbrake = false; E.sw.beacon = false; E.bat = false; say(E, 'sd4'); }]],
  oei: [
    [0, E => { flyDemo(E, 75, 0.55); E.agl = 1500; say(E, 'oe1'); }], [4, E => { E.e[0].fail = true; say(E, 'oe2'); }], [7, E => say(E, 'oe3')], [7, E => say(E, 'oe4')]],
  auto: [
    [0, E => { flyDemo(E, 70, 0.55); E.agl = 1300; say(E, 'au1'); }], [4, E => { E.e[0].fail = E.e[1].fail = true; say(E, 'au2'); }], [1.1, E => { E.coll = 0.24; E.holdNr = true; say(E, 'au3'); }],
    [7, E => { E.gearTo = 1; say(E, 'au4'); }], [E => E.agl < 45, E => { E.holdNr = false; E.flare = 1; say(E, 'au5'); }]],
  fire: [
    [0, E => { warmFlight(E); say(E, 'fi1'); }], [3, E => { E.e[0].fire = true; say(E, 'fi2'); }], [5, E => { E.e[0].sw = 'OFF'; E.e[0].fail = true; say(E, 'fi3'); }], [4, E => { E.e[0].spray = 3; E.e[0].bottle = true; say(E, 'fi4'); }], [3.2, E => { E.e[0].fire = false; say(E, 'fi5'); }]],
  free: [
    [0, E => { E.e[0].fail = false; warmFlight(E); say(E, 'fw1'); }], [4, E => { E.e[0].sw = 'OFF'; say(E, 'fw2'); }], [7, E => say(E, 'fw3')]]
};
function flyDemo(E, kt, coll) { warmFlight(E); E.fly = true; E.gear = E.gearTo = 0; E.ias = kt; E.coll = coll; E.vs = 0; E.h = 0; E.holdNr = false; E.flare = 0; E.trimFly = true; }
function runSeq(E, n) { if (n === 'start' && E.e[0].run && E.e[1].run) return; if (n !== 'start') E.flare = 0; if (n === 'start') { if (E.fly || E.e.some(g => g.fail)) coldState(E); } E.seq = SEQ[n] ? { n: n, i: 0, t: 0 } : null; }
function stepSeq(E, dt) {
  if (E.trimFly && E.fly && E.e.some(g => g.run) && !E.holdNr) { const w = (1 / Math.pow(Math.max(E.nr, 60) / 100, 2) - 0.06) / 1.62; E.coll += (w - E.vs * 0.05 - E.coll) * Math.min(1, dt * 1.5); }        // im Reiseflug hält der Autopilot die Höhe
  if (E.holdNr) E.coll = clamp(E.coll + (0.2 + (E.nr - 100) * 0.02 - E.coll) * dt * 1.6, 0.06, 0.5);           // in der Autorotation hält der Pitch die Drehzahl
  if (E.flare) {                                                                       // Abfangen und Aufsetzen
    E.ias = Math.max(0, E.ias - 14 * dt); if (E.agl > 6) { E.vs += (-3.2 - E.vs) * dt * 1.4; E.coll = 0.5; } else { E.coll = Math.min(0.72, E.coll + 0.5 * dt); E.vs += (-0.8 - E.vs) * dt * 2.4; }
    if (E.agl <= 0.05) { E.flare = 0; E.fly = false; E.ias = 0; E.h = 0; E.vs = 0; E.coll = 0; say(E, 'au6'); }
  }
  const s = E.seq; if (!s) return;
  const q = SEQ[s.n][s.i]; if (!q) { E.seq = null; return; }
  s.t += dt; const ok = typeof q[0] === 'function' ? q[0](E) : s.t >= q[0];
  if (ok) { q[1](E); if (E.seq === s) { s.i++; s.t = 0; } }
}
function coldState(E) {
  const k = newState(); ['e', 'nr', 'coll', 'cycX', 'cycY', 'ped', 'fan', 'yaw', 'yawR', 'h', 'vs', 'fly', 'ias', 'agl', 'afcs', 'pump', 'xfeed', 'fp', 'src', 'gear', 'gearTo', 'hydOn', 'hyd', 'gen', 'volts', 'rbrake', 'oei', 'sup', 'main', 'charge', 'bat'].forEach(a => { E[a] = k[a]; });
  E.holdNr = false; E.flare = 0; E.trimFly = false; E.hdg = 0; E.iasDemo = false; E.bat = false; E.fuelX = 20; E.sw.beacon = false; return E;
}
/* Beide Triebwerke auf FLIGHT, Rotor bei 100 %, am Boden */
function warmFlight(E) {
  const f = E.fly; if (f || E.e.some(g => g.fail || g.fire || g.bottle)) coldState(E);
  E.bat = true; E.sw.beacon = true; E.rbrake = false;
  if (!E.e[0].run || !E.e[1].run || E.nr < 95) { E.e.forEach(g => { Object.assign(g, newEng(), { sw: 'FLIGHT', run: true, n1: 80, n2: 100, tot: 560, p: 90 }); }); E.nr = 100; E.coll = 0; E.h = 0; E.hyd = [103, 103]; E.fp = [1.2, 1.2]; }
  E.e.forEach(g => { g.sw = 'FLIGHT'; }); return E;
}
