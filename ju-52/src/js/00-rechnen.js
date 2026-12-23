/* Junkers Ju 52/3m, Teil 00: Rechenkern ohne Bild. Neunzylinder-Sternmotor BMW 132 A3 mit Lader, fester Propeller, Flug mit drei und mit zwei Motoren,
   Doppelflügel mit gekoppelter Höhenflosse, Schwerpunkt, Start und Landung mit Spornrad. Läuft auch ohne Browser (node ju-52/src/pruefen.js).
   Achsen im Modell: X nach vorn, Y nach oben, Z nach rechts. Motor 0 = links, 1 = Mitte, 2 = rechts; alle drehen von hinten gesehen im Uhrzeigersinn.
   Feste Werte: Schlussbericht der SUST zur HB-HOT (Anlagen A1.1 und A1.6), Flugzeug-Handbuch Ju 52/3m (Teile 3, 4 und 6). Eichwerte und Lehrwerte sind als solche bezeichnet. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (x, m) => ((x % m) + m) % m;
function tab(t, x) {                                        // Wert aus einer Tabelle [[x, y], ...], linear dazwischen
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]));
  return t[t.length - 1][1];
}

/* ---------- Motor: BMW 132 A3, neun Zylinder im Stern. Zylinder 1 steht oben, gezählt wird von hinten gesehen im Uhrzeigersinn. ---------- */
const EN = {
  n: 9, r: 0.081, R: 0.07775,       // Kurbelradius (Hub 162 mm), halbe Bohrung (155,5 mm)
  L: 0.285, kr: 0.058,              // Länge des Hauptpleuels und Radius der Anlenkbolzen auf seinem grossen Auge (Lehrwerte)
  crown: 0.052, cr: 6.93,           // Kolbenbolzen bis Kolbenboden, Verdichtungsverhältnis
  fire: [],                         // Zündfolge 1-3-5-7-9-2-4-6-8, alle 80°
  /* Steuerzeiten im Arbeitsspiel, 0° = oberer Totpunkt beim Zünden (Lehrwerte): Arbeiten 0-180, Ausstossen 180-360, Ansaugen 360-540, Verdichten 540-720 */
  evo: 120, evc: 385, ivo: 345, ivc: 590, ign: 692,
  lift: 0.013, cam: 8, lobes: 4, imp: 10         // Nockentrommel dreht mit 1/8, das Laderrad mit dem Zehnfachen der Kurbelwelle
};
EN.La = EN.L - EN.kr;                                       // Nebenpleuel
EN.A = PI * EN.R * EN.R; EN.Vd = EN.A * 2 * EN.r; EN.Vc = EN.Vd / (EN.cr - 1);
for (let k = 0; k < 9; k++) EN.fire[(k * 2) % 9] = k * 80;
EN.inMid = (EN.ivo + EN.ivc) / 2; EN.exMid = (EN.evo + EN.evc) / 2;
const STROKES = ['Power', 'Exhaust', 'Induction', 'Compression'];
const ORDER = [1, 3, 5, 7, 9, 2, 4, 6, 8];
/* Winkel des Zylinders um die Welle: 0 = oben, zunehmend nach rechts. Punkte in der Kurbelebene als [y, z]. */
const cylA = c => c * 40 * D2R;
const pinP = th => [EN.r * Math.cos(th * D2R), EN.r * Math.sin(th * D2R)];
/* Hauptpleuel (Zylinder 1): Neigung gegen die Senkrechte */
function masterA(th) { const p = pinP(th); return Math.atan2(-p[1], Math.sqrt(EN.L * EN.L - p[1] * p[1])); }
/* Anlenkbolzen des Nebenpleuels c auf dem grossen Auge */
function knuckle(c, th) { const p = pinP(th); if (!c) return p; const a = cylA(c) + masterA(th); return [p[0] + EN.kr * Math.cos(a), p[1] + EN.kr * Math.sin(a)]; }
/* Abstand des Kolbenbolzens von der Kurbelwellenachse */
function pistonD(c, th) { const k = knuckle(c, th), a = cylA(c), u = k[0] * Math.cos(a) + k[1] * Math.sin(a), w = -k[0] * Math.sin(a) + k[1] * Math.cos(a), l = c ? EN.La : EN.L; return u + Math.sqrt(l * l - w * w); }
/* Richtung des Pleuels vom unteren zum oberen Bolzen als Winkel um die Welle */
function rodA(c, th) { const k = knuckle(c, th), a = cylA(c), d = pistonD(c, th); return Math.atan2(d * Math.sin(a) - k[1], d * Math.cos(a) - k[0]); }
function phaseOf(c, th) { return mod(th - EN.fire[c], 720); }
function strokeOf(ph) { return Math.floor(mod(ph, 720) / 180); }
function volPh(ph) { return EN.Vc + EN.A * (EN.L + EN.r - pistonD(0, ph)); }
function valveLift(kind, ph) {
  const o = kind === 'in' ? EN.ivo : EN.evo, c = kind === 'in' ? EN.ivc : EN.evc;
  if (ph <= o || ph >= c) return 0; const s = Math.sin(PI * (ph - o) / (c - o)); return EN.lift * s * s;
}
/* Erster von vier Nocken auf der Trommel: Winkel bei th = 0. Die Trommel dreht um -th/8. */
const LOBE = { in: EN.inMid / EN.cam, ex: EN.exMid / EN.cam };
/* Höhe der Nockenbahn (0 bis 1) am Winkel a (Grad) der Trommel */
function lobeH(kind, a) { const w = (kind === 'in' ? EN.ivc - EN.ivo : EN.evc - EN.evo) / EN.cam, d = mod(a - LOBE[kind] + 45, 90) - 45; if (Math.abs(d) >= w / 2) return 0; const s = Math.cos(PI * d / w); return s * s; }
function cylPressure(ph, map, q) {                          // Druck im Zylinder in bar (absolut); map = Ladedruck in bar, q = Güte der Verbrennung 0 bis 1
  ph = mod(ph, 720);
  const pex = 1.05, n1 = 1.32, n2 = 1.27, Vivc = volPh(EN.ivc), mot = v => map * Math.pow(Vivc / v, n1);
  const hot = p2 => { const v = volPh(p2), a = mod(p2 - EN.ign, 720), xb = a > 400 ? 0 : 1 - Math.exp(-5 * Math.pow(Math.min(a, 78) / 66, 3)), pm = mot(v), pb = mot(EN.Vc) * (1 + 3.4 * q) * Math.pow(EN.Vc / v, n2); return pm + xb * (pb - pm); };
  if (ph >= EN.ivc || ph < EN.evo) return hot(ph);
  if (ph < 220) { const p0 = hot(EN.evo); return pex + (p0 - pex) * Math.exp(-(ph - EN.evo) / 22); }
  if (ph < EN.ivo) return pex;
  return ph < 400 ? lerp(pex, map, sstep(EN.ivo, 400, ph)) : map;
}

/* ---------- Atmosphäre (Standard), Höhe in Metern ---------- */
function atm(h) { const T = 288.15 - 0.0065 * h, p = 101325 * Math.pow(T / 288.15, 5.2559); return { T: T, p: p, rho: p / (287.05 * T), sig: p / (287.05 * T) / 1.225 }; }
const KMH = 1 / 3.6, PS = 735.5, G = 9.81;

/* ---------- Fester Propeller: zwei Blätter, 2,90 m, Blattelemente mit Strahltheorie, einmal gerechnet ----------
   Blattwinkel am Rumpf- und Aussenmotor aus den Abnahmeflügen 1939: links und rechts 21°, Mitte 20,5°. Durchmesser: Lehrwert. */
const PR = { R: 1.45, B: 2, ref: 1.0, beta: [21, 20.5, 21], chord: 0.31, a0: 1.6, inst: 0.80 };           // inst: Schubverlust durch Motor und Haube hinter dem Propeller (Eichwert)
PR.S = PI * PR.R * PR.R; PR.pitch = TAU * PR.ref * Math.tan(21 * D2R);
const PST = [0.25, 0.38, 0.5, 0.62, 0.74, 0.86, 0.96].map(r => ({ r: r * PR.R, c: PR.chord * (r < 0.45 ? 0.6 + 0.9 * r : r > 0.8 ? 1 - 2.3 * (r - 0.8) : 1), tw: Math.atan(PR.pitch / (TAU * r * PR.R)) / D2R - 21 }));
const PDR = 0.118 * PR.R;
function bladeCoef(a) {
  const s = Math.sin(a * D2R), c = Math.cos(a * D2R), li = 0.1 * a, at = Math.abs(a), k = sstep(13, 20, at);
  return [lerp(li, 1.1 * Math.sign(a) * Math.abs(2 * s * c), k), lerp(0.013 + 0.0085 * li * li, 1.6 * s * s + 0.02, k)];
}
function propPoint(phi, beta) {
  const V = Math.sin(phi * D2R), om = Math.cos(phi * D2R) / PR.ref; let kT = 0, kQ = 0;
  PST.forEach(p => {
    const ut = om * p.r, sg = PR.B * p.c / (TAU * p.r); let vi = 0, cl, cd, ph, W2;
    for (let i = 0; i < 40; i++) {
      ph = Math.atan2(V + vi, ut); W2 = (V + vi) * (V + vi) + ut * ut; const q = bladeCoef(beta + p.tw + PR.a0 - ph / D2R); cl = q[0]; cd = q[1];
      const dT = sg * W2 * (cl * Math.cos(ph) - cd * Math.sin(ph)), F = clamp(6 * (1 - p.r / PR.R) + 0.15, 0.2, 1), den = 4 * F * Math.max(Math.abs(V + vi), 0.03);
      vi = clamp(vi + 0.3 * (dT / den - vi), -0.45 * V, 0.6);
    }
    const da = PR.B * p.c * PDR / PR.S * W2; kT += da * (cl * Math.cos(ph) - cd * Math.sin(ph)); kQ += da * (cl * Math.sin(ph) + cd * Math.cos(ph)) * p.r / PR.R;
  });
  return [kT, kQ];
}
const PT = { nf: 61, t: null };
function propTab() { if (PT.t) return; PT.t = [0, 1].map(k => { const o = []; for (let i = 0; i < PT.nf; i++) o.push(propPoint(90 * i / (PT.nf - 1), k ? 20.5 : 21)); return o; }); }
/* Schub (N) und Drehmoment (Nm) bei Fahrt V (m/s). Negatives Moment: der Fahrtwind treibt den Motor. */
function prop(V, rpm, i, rho) {
  propTab(); const u = rpm / 60 * TAU * PR.ref, W2 = V * V + u * u; if (W2 < 1e-6) return { T: 0, Q: 0 };
  const f = clamp(Math.atan2(V, u) / D2R / 90, 0, 1) * (PT.nf - 1), k = Math.min(PT.nf - 2, f | 0), a = f - k, P = PT.t[i === 1 ? 1 : 0], q = 0.5 * rho * W2 * PR.S, T = q * lerp(P[k][0], P[k + 1][0], a);
  return { T: T > 0 ? T * PR.inst : T, Q: q * PR.R * lerp(P[k][1], P[k + 1][1], a) };
}

/* ---------- Motorleistung ----------
   Vollgas am Boden 725 PS bei 2050 U/min (höchstens 1 Minute), Nennleistung 660 PS bis 900 m. Oberhalb von 900 m ist Vollgas erlaubt, darunter begrenzt ein Anschlag den Gashebel. */
const RPM_MAX = 2050, P_FULL = 725, P_NOM = 660, H_FULL = 900, INERT = 26, THR_IDLE = 0.035, THR_IDLE_GND = 0.10;
const Q_FULL = P_FULL * PS / (RPM_MAX / 60 * TAU), Q_DEAD = 230;                       // Schleppmoment des toten Motors: Lehrwert
const qFull = rpm => Q_FULL * (0.84 + 0.16 * clamp(rpm / RPM_MAX, 0, 1.1));            // der Lader fördert mit der Drehzahl mehr
const gate = (h, sig) => h >= H_FULL ? 1 : P_NOM / P_FULL / sig;                       // Stellung des Vollgas-Anschlags
/* Ladedruck in ata: ein Lader mit einem Gang, der mit der Höhe Druck verliert (Lehrwert) */
const mapOf = (thr, rpm, A) => A.p / 98066 * lerp(0.34, 1.0, Math.pow(thr, 0.85)) * (1 + 0.2 * Math.pow(clamp(rpm / RPM_MAX, 0, 1.1), 2) * thr);
/* Leistung über der Höhe bei 2050 U/min, für das Diagramm: Nennleistung halten bis 900 m, dann fällt sie mit der Luftdichte */
const pwrAt = (h, limited) => Math.min(P_FULL * atm(h).sig, limited ? P_NOM : 1e9);
/* Gemisch: Höhenluft macht das Gemisch zu fett. mix = Stellung des Höhengashebels 0 (fett) bis 1 (arm); best = nötige Stellung */
const mixBest = sig => clamp((1 - sig) * 1.5, 0, 0.95);
const mixEff = (mix, sig) => { const d = mix - mixBest(sig); return d < 0 ? 1 - 0.55 * d * d - 0.1 * -d : Math.max(0, 1 - 2.2 * Math.max(0, d - 0.08)); };

/* ---------- Flugzeug. Widerstand und Auftrieb nach Taschner (HAW Hamburg 2003): cW0 0,0298, e 0,78; Seitenbewegung sind Lehrwerte ---------- */
const AC = {
  m: 9500, S: 110.5, b: 29.25, CD0: 0.0298, K: 1 / (PI * 0.78 * 7.75), f10: 0.0051, f25: 0.019, f40: 0.047,
  zE: 3.67, xE: 2.9, toe: 8,                                  // Lage der Aussenmotoren und ihre Schrägstellung nach aussen (am Modell gemessen)
  CYb: -0.50, CYd: 0.10, Cnb: 0.045, Cnd: -0.040, dMax: 31, dArm: 0.62,
  /* Hebelarme des Schwerpunkts hinter der Bezugslinie (Senkrechte an die Flügelvorderkante an der Wurzel), in Metern; Grenzen aus dem Flughandbuch */
  cgF: 1.650, cgA: 2.060, mEmpty: 6667, aEmpty: 1.807, mMax: 10500
};
const flapCD = f => tab([[0, 0], [10, AC.f10], [25, AC.f25], [40, AC.f40]], f), clMax = f => tab([[0, 1.50], [10, 1.65], [25, 1.86], [40, 2.02]], f);      // mit Leistung auf den Propellern
const stallV = (m, f, n) => Math.sqrt(2 * m * G * (n || 1) / (1.225 * AC.S * clMax(f || 0))) / KMH;                                                             // km/h
const loadN = bank => 1 / Math.max(0.2, Math.cos(bank * D2R));
function drag(E, q, beta) { const CL = E.m * G * (E.n || 1) / (q * AC.S), CD = AC.CD0 + AC.K * CL * CL + flapCD(E.flap) + 0.5 * beta * beta + 0.004 * Math.pow((E.rud || 0) / 15, 2); return { CL: CL, D: q * AC.S * CD }; }
/* Hebelarm des Schubs. Die Aussenmotoren stehen schräg nach aussen: ihre Schublinie läuft näher am Schwerpunkt vorbei. Bei grossem Anstellwinkel zieht das abwärts laufende (rechte) Blatt mehr. */
function arms(CL, toe) { const t = (toe === false ? 0 : AC.toe) * D2R, a = AC.zE * Math.cos(t) - AC.xE * Math.sin(t), d = AC.dArm * clamp(CL, 0, 1.6) * 0.18; return [-a + d, d, a + d]; }
/* N > 0 giert nach rechts: Schub links vom Schwerpunkt */
const yawMoment = (T, CL, toe) => { const a = arms(CL, toe); return -(T[0] * a[0] + T[1] * a[1] * 0.5 + T[2] * a[2]); };
function rudderFor(N, q, bank, m) {
  const y = m * G * Math.sin(bank * D2R) / (q * AC.S), n = N / (q * AC.S * AC.b), A = AC.CYb, B = -AC.CYd, C = AC.Cnb, D = -AC.Cnd, det = A * D - B * C;
  return { d: (-n * A + y * C) / det / D2R, b: (-y * D + n * B) / det / D2R };
}
/* Gleichgewicht von Motor und festem Propeller: Drehzahl, bei der beide Momente gleich sind */
function steady(v, thr, A, i, h) { let lo = 100, hi = 2600; for (let k = 0; k < 28; k++) { const n = (lo + hi) / 2; if (prop(v, n, i, A.rho).Q < engQ(thr, n, A)) lo = n; else hi = n; } const p = prop(v, lo, i, A.rho); return { rpm: lo, T: p.T, ps: Math.max(0, p.Q) * lo / 60 * TAU / PS }; }
const engQ = (thr, rpm, A) => (qFull(rpm) * A.sig + 160) * clamp(0.02 + 0.98 * thr, 0, 1) - 160 * (0.4 + 0.6 * rpm / RPM_MAX);
const motQ = rpm => Q_DEAD * (0.5 + 0.5 * rpm / RPM_MAX);
function windmill(v, rho, i) { let lo = 0, hi = 2400; for (let k = 0; k < 24; k++) { const n = (lo + hi) / 2; if (-prop(v, n, i, rho).Q > motQ(n)) lo = n; else hi = n; } return { rpm: lo, T: prop(v, lo, i, rho).T }; }
/* Steigrate in m/s: o = { ias (km/h), alt (m), m, flap, thr, dead: Motornummer } */
function rocOf(o) {
  const A = atm(o.alt || 0), ias = (o.ias || 150) * KMH, v = ias / Math.sqrt(A.sig), q = 0.5 * 1.225 * ias * ias, thr = o.thr == null ? gate(o.alt || 0, A.sig) : o.thr;
  const T = [0, 1, 2].map(i => o.dead === i ? windmill(v, A.rho, i).T : steady(v, thr, A, i).T), F = { m: o.m || AC.m, n: 1, flap: o.flap || 0, rud: 0 }, CL = F.m * G / (q * AC.S);
  F.rud = clamp(rudderFor(yawMoment(T, CL), q, 0, F.m).d, -31, 31); const sum = T[0] + T[1] + T[2];
  return (sum - drag(F, q, 0).D) * v / (F.m * G);
}

/* ---------- Beladung: 17 Fluggäste in neun Reihen, zwei Piloten, Bordmechaniker, Kraftstoff ---------- */
const ROWS = [0.85, 1.52, 2.19, 2.86, 3.53, 4.20, 4.87, 5.54, 6.05];                   // Hebelarme der Sitzreihen in Metern (am Modell gemessen)
const PAXM = 80, FUEL_RHO = 0.72, FUEL_MAX = 2450;
function massOf(E) {
  let m = AC.mEmpty, M = AC.mEmpty * AC.aEmpty; const add = (k, a) => { m += k; M += k * a; };
  add(2 * PAXM, -0.55); add(PAXM, 0.05); for (let i = 0; i < 17; i++) if (E.seats[i]) add(PAXM, ROWS[i >> 1] + (E.shift || 0)); add(E.fuel * FUEL_RHO, 2.30); add(E.bag, 3.15);
  return { m: m, cg: M / m };
}
const LOADS = {
  full: { n: 'full cabin', s: i => true, fuel: 1150, bag: 120 }, front: { n: 'eight in front', s: i => i < 8, fuel: 1150, bag: 0 }, back: { n: 'nine in the back', s: i => i > 7, fuel: 1150, bag: 200 }, empty: { n: 'crew only', s: i => false, fuel: 1150, bag: 0 }
};

/* ---------- Zustand ---------- */
function newEng() { return { thr: 0, mix: 0, mag: 'OFF', valve: false, fail: false, running: false, rpm: 0, map: 1.03, ps: 0, T: 0, Q: 0, fly: 0, wind: false, clutch: false, crankT: 0, oilP: 0, oilT: 15, cht: 15, gated: false }; }
function newState() {
  const E = {
    e: [newEng(), newEng(), newEng()], fly: false, ias: 0, iasT: 170, alt: 0, vs: 0, tas: 0, beta: 0, bank: 0, bankT: 0, hdg: 0, pit: 0, rate: 0, n: 1, ctrl: 'auto', toe: true, altHold: false, dist: 0, roc: 0,
    m: AC.m, cg: 1.95, seats: [], fuel: 1150, bag: 120, shift: 0, load: 'full',
    master: false, sw: { nav: false, land: false, cabin: false }, gate: true, air: 1, flap: 0, flapTo: 0, stab: 0, stabTo: 0, coupled: true, wheelA: 0, pitch: 0, roll: 0, yaw: 0, brk: [0, 0], doors: false,
    run: null, hgt: 0, gp: 0, psi: 0, lat: 0, swing: false, seq: null, note: null, noteN: 0, res: {}, t: 0
  };
  setLoad(E, 'full'); return E;
}
function setLoad(E, k) { const L = LOADS[k]; E.load = k; E.seats = []; for (let i = 0; i < 17; i++) E.seats.push(!!L.s(i)); E.fuel = L.fuel; E.bag = L.bag; const q = massOf(E); E.m = q.m; E.cg = q.cg; }
function say(E, k, v) { E.note = { k: k, v: v || null }; E.noteN++; }
const GROUND_PITCH = 10.8;                                                              // Längsneigung auf dem Spornrad
function warmEng(e, thr) { Object.assign(e, { thr: thr == null ? THR_IDLE_GND : thr, mix: 0, mag: '1+2', valve: true, fail: false, running: true, rpm: 600, fly: 0, wind: false, clutch: false, cht: 170, oilT: 60, oilP: 5.5 }); }
function warmGround(E) { E.fly = false; E.run = null; E.ias = E.tas = E.vs = E.alt = E.roc = 0; E.beta = E.bank = E.bankT = E.psi = E.psiV = E.lat = E.hgt = E.drop = 0; E.n = 1; E.yaw = E.pitch = E.roll = 0; E.flap = E.flapTo = 0; E.master = true; E.e.forEach(e => warmEng(e)); settle(E, 4); return E; }
/* stetiger Flug: p = { ias, alt, thr, flap, dead, bank, load, hold } */
function warmFlight(E, p) {
  p = p || {}; E.fly = true; E.run = null; if (p.load) setLoad(E, p.load); E.ias = E.iasT = p.ias || 170; E.alt = p.alt == null ? 1000 : p.alt; E.altHold = p.hold !== false; E.flap = E.flapTo = p.flap || 0; E.stab = E.stabTo = stabOf(E.flap);
  E.beta = E.psi = E.lat = E.yaw = 0; E.bank = E.bankT = p.bank || 0; E.ctrl = 'auto'; E.master = true; E.sw.nav = true; E.toe = p.toe !== false;
  const sig = atm(E.alt).sig; E.e.forEach((e, i) => { warmEng(e, p.thr == null ? 0.62 : p.thr); e.mix = mixBest(sig); e.rpm = 1700; if (p.dead === i) { e.fail = true; e.running = false; e.rpm = 1000; } });
  settle(E, 6); return E;
}
function settle(E, s) { const a = E.alt, f = E.fuel, w = E.warm; E.warm = true; for (let i = 0; i < s * 60; i++) stepSim(E, 1 / 60); E.alt = a; E.fuel = f; E.warm = w; }
const stabOf = f => -3.5 * f / 42;                                                       // gekoppelte Höhenflosse: 3,5° auf dem ganzen Klappenweg von 42°
const aileronDroop = f => 14.5 * f / 42;                                                 // die Querruder gehen beim Ausfahren mit nach unten

/* ---------- Abläufe: [Warten in Sekunden oder Bedingung, Handlung, Meldung, Zeitlimit] ---------- */
const spinUp = i => [[0.6, E => { const e = E.e[i]; e.fail = false; e.valve = true; e.thr = 0.24; e.mix = 0; e.wind = true; }, 'st' + i], [E => E.e[i].fly > 0.96, E => { const e = E.e[i]; e.wind = false; e.mag = '1+2'; e.clutch = true; e.crankT = 0; }, 'cl' + i, 12], [E => E.e[i].running && E.e[i].rpm > 450, E => { E.e[i].thr = THR_IDLE_GND; }, i === 1 ? 'oil' : null, 12], [1.6, null, null]];
const SEQ = {
  start: [[0, E => { E.master = true; }, 'st']].concat(spinUp(1), spinUp(2), spinUp(0), [[1, null, 'stend']]),
  runup: [
    [0, E => { E.brk = [1, 1]; E.e.forEach(e => { e.thr = 0.42; }); }, 'ru1'], [8, E => { E.res.b = E.e[1].rpm; E.e[1].mag = '1'; }, 'ru2'], [4, E => { E.res.a = E.res.b - E.e[1].rpm; E.e[1].mag = '1+2'; }, 'ru3'],
    [5, E => { E.res.b = E.e[1].rpm; E.e[1].mag = '2'; }, 'ru4'], [4, E => { E.res.c = E.res.b - E.e[1].rpm; E.e[1].mag = '1+2'; }, 'ru5'], [3, E => { E.brk = [0, 0]; E.e.forEach(e => { e.thr = THR_IDLE_GND; }); }, 'ru6']
  ],
  stop: [[0, E => { E.e.forEach(e => { e.thr = THR_IDLE_GND; }); }, 'sd1'], [2, E => { E.e.forEach(e => { e.valve = false; }); }, 'sd2'], [E => E.e.every(e => e.rpm < 1), E => { E.e.forEach(e => { e.mag = 'OFF'; }); }, 'sd3', 14], [1, E => { E.master = false; for (const k in E.sw) E.sw[k] = false; }, null]]
};
function runSeq(E, name) {
  const all = E.e.every(e => e.running); if (E.fly || E.run) { say(E, 'needground'); return false; }
  if (name === 'runup' && !all) { say(E, 'needrun'); return false; } if (name === 'start' && all) return false;
  E.seq = { name: name, i: 0, t: 0 }; E.res = {}; return true;
}
function seqStep(E, dt) {
  const q = E.seq; if (!q) return; const st = SEQ[q.name][q.i]; if (!st) { E.seq = null; return; }
  q.t += dt; const ok = typeof st[0] === 'number' ? q.t >= st[0] : st[0](E);
  if (!ok) { if (st[3] && q.t > st[3]) { E.seq = null; say(E, 'abort'); } return; }
  if (st[1]) st[1](E); if (st[2]) say(E, st[2], Object.assign({}, E.res)); q.i++; q.t = 0; if (q.i >= SEQ[q.name].length) E.seq = null;
}

/* ---------- Ein Rechenschritt ---------- */
function stepEng(E, i, dt, A, v) {
  const e = E.e[i], fuelOn = e.valve && E.fuel > 1 && !e.fail, nMag = e.mag === '1+2' ? 2 : e.mag === 'OFF' ? 0 : 1, lim = E.gate ? gate(E.alt, A.sig) : 1, thr = Math.min(Math.max(e.thr, 0), lim); e.gated = E.gate && e.thr > lim + 0.005;
  /* Schwungkraftanlasser: ein Elektromotor bringt ein kleines Schwungrad auf Drehzahl, dann kuppelt es auf die Kurbelwelle */
  if (e.wind) e.fly = Math.min(1, e.fly + dt / 2.6); else if (!e.clutch) e.fly = Math.max(0, e.fly - dt / 12);
  if (e.clutch) { e.crankT += dt; e.fly = Math.max(0, e.fly - dt / 1.7); if (!e.running && e.rpm < 110) e.rpm = Math.min(110, e.rpm + 260 * dt); if (e.fly <= 0) e.clutch = false; }
  if (!e.running && e.rpm > 80 && fuelOn && nMag && (e.crankT > 0.7 || e.rpm > 350)) e.running = true;
  if (e.running && (!fuelOn || !nMag || (e.rpm < 140 && !e.clutch))) e.running = false;
  const ef = mixEff(e.mix, A.sig) * (nMag === 1 ? 0.94 : 1), Q = e.running ? (engQ(Math.max(thr, THR_IDLE), e.rpm, A) + 160) * ef - 160 * (0.4 + 0.6 * e.rpm / RPM_MAX) : 0, p = prop(v, e.rpm, i, A.rho);
  const res = e.running ? 0 : motQ(e.rpm), net = Q - p.Q - (e.rpm > 0.5 ? res : Math.min(res, Math.max(0, -p.Q)));
  if (!(e.clutch && !e.running)) e.rpm = Math.max(0, e.rpm + net / INERT / TAU * 60 * dt * (E.warm ? 3 : 1));
  e.T = p.T; e.Q = p.Q; e.ps = e.running ? Math.max(0, p.Q) * e.rpm / 60 * TAU / PS : 0; e.nMag = nMag;
  e.map += (mapOf(e.running ? thr : 1, e.running ? e.rpm : 0, A) * (e.running || e.rpm < 20 ? 1 : 0.7) - e.map) * Math.min(1, dt / 0.35);
  const lag = (k, to, tau) => { e[k] += (to - e[k]) * Math.min(1, dt / (E.warm ? tau * 0.1 : tau)); }, amb = A.T - 273.15, pw = e.ps / P_NOM;
  const wind = E.fly ? clamp(Math.pow(170 / Math.max(E.ias, 90), 0.45), 0.8, 1.3) : 1;                              // weniger Fahrt kühlt schlechter (Lehrwert)
  lag('cht', e.running ? amb + (95 + 130 * Math.sqrt(pw)) * wind : amb, e.running ? (E.fly ? 6 : 25) : 200); lag('oilT', e.running ? amb + 32 + 30 * Math.sqrt(pw) : amb, e.running ? 40 : 300); lag('oilP', e.rpm > 40 ? clamp(2 + 5 * Math.sqrt(e.rpm / RPM_MAX), 0, 7) : 0, 0.8);
  if (e.running) E.fuel = Math.max(0, E.fuel - (12 + e.ps * 0.30) / 3600 * dt * 20);                              // Liter; Verbrauch 20-fach beschleunigt
}
/* Bremsen: ein Gashebel, der über den Leerlauf hinaus nach hinten gezogen wird, öffnet das Druckluftventil. Links bremst links, rechts bremst rechts, Mitte bremst beide. */
function brakesOf(E) { const b = i => clamp(-E.e[i].thr / 0.25, 0, 1); return [Math.max(b(0), b(1)), Math.max(b(2), b(1))]; }

/* Start und Landung auf der Piste: E.run = { k: 'to' | 'ld', style, ... } */
function startRun(E, k, o) {
  o = o || {}; warmGround(E); E.seq = null; setLoad(E, o.load || 'full'); E.flap = E.flapTo = o.flap == null ? (k === 'to' ? 25 : 40) : o.flap; E.stab = E.stabTo = stabOf(E.flap); E.swing = !!o.swing; E.psi = E.psiV = E.lat = 0;
  E.run = { k: k, st: k === 'to' ? 'wait' : 'app', style: o.style || 'three', t: 0, x0: k === 'to' ? -330 : -760, d: 0 }; E.dist = 0; E.gp = k === 'to' ? GROUND_PITCH : 0; E.sw.nav = true;
  if (k === 'ld') { E.ias = E.iasT = 125; E.hgt = 27; E.e.forEach(e => { e.thr = 0.3; e.rpm = 1300; }); }
}
function stepRun(E, dt, A) {
  const R = E.run, T = E.e[0].T + E.e[1].T + E.e[2].T, v = E.ias * KMH, q = 0.5 * 1.225 * v * v, W = E.m * G; R.t += dt; E.alt = E.hgt; E.tas = E.ias; E.bank = E.beta = 0; E.rate = 0; E.n = 1; E.rud = E.yaw * AC.dMax;
  const vs = stallV(E.m, E.flap); E.stallV = vs;
  if (R.k === 'to') {
    if (R.st === 'wait') { E.e.forEach(e => { e.thr = Math.min(1, e.thr + dt * 0.4); }); if (R.t > 2.2) { R.st = 'roll'; say(E, 'to1'); } }
    const air = R.st === 'air', L = air ? W : W * clamp(Math.pow(E.ias / (vs * 1.06), 2), 0, 1) * (E.gp > 6 ? 1 : 0.6), CL = W * (air ? 1 : 0.55) / Math.max(q * AC.S, 1), D = q * AC.S * (AC.CD0 + flapCD(E.flap) + AC.K * Math.min(CL, 1.6) ** 2) + (air ? 0 : (W - L) * 0.035);
    const psi0 = Math.abs(E.psi) > 26; if (psi0 && !air && !R.loop) { R.loop = true; say(E, 'loop'); }
    if (R.loop) { E.e.forEach(e => { e.thr = Math.max(0.02, e.thr - dt * 1.5); }); }
    const a = (T - D) / E.m, climb = air ? clamp((T - D) / W * 0.9, 0, 0.14) : 0; if (R.st !== 'wait') E.ias = clamp(E.ias + (R.loop ? -26 : air && E.ias > 145 ? 0 : (a - climb * G * (air ? 0.7 : 0)) * 3.6) * dt, 0, 150);
    /* Heck: hebt sich bei etwa 90 km/h, beim Abheben wieder etwas Anstellwinkel */
    if (R.st === 'roll' && E.ias > 88) { R.st = 'tail'; say(E, 'to2'); }
    const gpT = R.st === 'roll' || R.st === 'wait' || R.loop ? GROUND_PITCH : R.st === 'tail' ? 1.6 : 6.5; E.gp += (gpT - E.gp) * Math.min(1, dt / (R.st === 'tail' ? 1.1 : 1.3)); E.pitch += ((R.st === 'tail' ? (E.gp > 4 ? -0.6 : -0.15) : air ? 0.15 : 0.2) - E.pitch) * Math.min(1, dt / 0.4);
    if (R.st === 'tail' && E.ias > Math.max(112, vs * 1.1) && !R.loop) { R.st = 'air'; R.lift = E.dist; say(E, 'to3', { d: E.dist }); }
    if (air) { E.vs += (climb * v - E.vs) * Math.min(1, dt / 1.5); E.hgt += E.vs * dt; if (E.hgt > 15 && !R.d15) { R.d15 = E.dist; say(E, 'to4', { d: E.dist, l: R.lift }); } if (E.hgt > 45) E.flapTo = 10; if (E.hgt > 75) { finishTakeoff(E); return; } } else E.vs = 0;
    /* Ausbrechen: der Schwerpunkt liegt hinter den Haupträdern, Drall und Schraubenstrahl drehen nach links; am Boden wirkt das Seitenruder erst mit der Fahrt */
    if (!air && R.st !== 'wait') {
      const eff = Math.pow(E.ias / 110, 2) + T / 60000, bias = -0.16 * T / 30000 * (E.gp > 6 ? 1 : 0.6), need = -bias / Math.max(eff * 0.62, 0.05); E.yaw += ((E.swing ? 0 : clamp(need - E.psi * 0.06, -1, 1)) - E.yaw) * Math.min(1, dt / 0.3);
      E.psiV = (E.psiV || 0) + (bias * 22 + E.yaw * eff * 22 * 0.62 + E.psi * 0.16 * clamp(E.ias / 60, 0, 1) - E.psiV * 1.1) * dt * (R.loop ? 0.6 : 1); if (R.loop && E.ias < 5) E.psiV = 0; E.psi = clamp(E.psi + E.psiV * dt, -95, 95);
      E.lat += v * Math.sin(E.psi * D2R) * dt * (E.swing ? 1 : 0); if (R.loop && E.ias <= 0) { R.st = 'wait2'; }
    } else { E.psi += -E.psi * Math.min(1, dt / 1.5); E.yaw += (0.12 - E.yaw) * Math.min(1, dt); }
  } else {
    const three = R.style === 'three';
    if (R.st === 'app') { const vd = E.ias * KMH * Math.tan(4 * D2R); E.vs = -vd; E.hgt -= vd * dt; E.ias += (118 - E.ias) * Math.min(1, dt / 5); E.gp += (0.5 - E.gp) * Math.min(1, dt); E.pitch = 0; if (E.hgt < 5.5) { R.st = 'flare'; say(E, three ? 'ld1' : 'ld1w'); } }
    else if (R.st === 'flare') { E.e.forEach(e => { e.thr = Math.max(three ? 0.0 : 0.1, e.thr - dt * 0.14); }); const tv = -Math.max(0.35, E.hgt * 0.42); E.vs += (tv - E.vs) * Math.min(1, dt / 0.5); E.hgt = Math.max(0, E.hgt + E.vs * dt); E.ias -= (three ? 3.1 : 2.0) * dt; E.gp += ((three ? GROUND_PITCH : 2.0) - E.gp) * Math.min(1, dt / (three ? 1.7 : 1.2)); E.pitch = three ? 0.55 : 0.15; if (E.hgt <= 0.01 && (!three || E.gp > GROUND_PITCH - 0.6)) { R.st = 'roll'; R.td = E.dist; R.vtd = E.ias; E.vs = 0; say(E, three ? 'ld2' : 'ld2w', { v: E.ias }); } }
    else if (R.st === 'roll') { E.hgt = 0; const slow = E.ias < 75, br = slow || three ? 1 : 0; E.e.forEach((e, i) => { e.thr += ((br && i !== 1 ? -0.16 : 0) - e.thr) * Math.min(1, dt / 0.8); }); if (E.ias < 85 || three) { E.gp += (GROUND_PITCH - E.gp) * Math.min(1, dt / 1.2); if (!R.tail && E.gp > 9 && !three) { R.tail = true; say(E, 'ld3'); } } E.pitch += ((three || E.gp > 6 ? 0.9 : -0.2) - E.pitch) * Math.min(1, dt / 0.5); E.ias = Math.max(0, E.ias - (br ? 4.4 : 2.6) * dt * (1 + E.ias / 260)); if (E.ias <= 0) { R.st = 'stop'; E.e.forEach(e => { e.thr = THR_IDLE_GND; }); E.pitch = 0; say(E, 'ld4', { d: E.dist - R.td }); } }
    E.yaw = E.psi = 0;
  }
  E.dist += E.ias * KMH * dt; E.pit = E.gp; E.stall = false; E.roc = E.vs;
}
function finishTakeoff(E) { const k = E.noteN, n = E.note; E.run = null; E.fly = true; E.iasT = 150; E.altHold = false; E.alt = E.hgt; E.flapTo = 10; E.psi = E.lat = 0; E.ctrl = 'auto'; say(E, 'to5'); }
function stepSim(E, dt) {
  E.t += dt; seqStep(E, dt); const A = atm(E.alt), v = (E.fly ? E.ias * KMH / Math.sqrt(A.sig) : E.run ? E.ias * KMH : 0); E.tas = v / KMH;
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) stepEng(E, i, dt / 2, A, v);
  const mc = massOf(E); E.cg += (mc.cg - E.cg) * Math.min(1, dt / (E.warm ? 0.05 : 0.5)); E.m = mc.m;
  const br = E.fly ? [0, 0] : brakesOf(E); if (E.seq && E.seq.name === 'runup') { br[0] = Math.max(br[0], E.brk[0]); br[1] = Math.max(br[1], E.brk[1]); } E.brake = br; E.air = clamp(E.air + (E.e[0].running || E.e[2].running ? 0.05 : 0) * dt - (br[0] + br[1]) * 0.004 * dt, 0, 1);
  /* Handrad: gekoppelt bewegt es Klappen und Höhenflosse gemeinsam (10,5 Umdrehungen auf 42°), entkoppelt nur die Höhenflosse (18 Umdrehungen auf 6°) */
  const df = clamp(E.flapTo - E.flap, -6 * dt, 6 * dt); E.flapMoving = Math.abs(df) > 1e-5; E.flap += df; if (E.flapMoving) { E.wheelA += df / 42 * 10.5 * 360; E.stab += stabOf(df); E.stabTo = E.stab; } const ds = clamp(E.stabTo - E.stab, -0.6 * dt, 0.6 * dt); if (Math.abs(ds) > 1e-6) { E.stab += ds; E.wheelA -= ds / 6 * 18 * 360; }
  if (E.run) { stepRun(E, dt, A); return; }
  if (E.fly) {
    E.ias += clamp(E.iasT - E.ias, -9 * dt, 9 * dt); const q = 0.5 * 1.225 * Math.pow(E.ias * KMH, 2), T = E.e.map(e => e.T), turn = Math.abs(E.bankT) > 8; E.n = turn || Math.abs(E.bank) > 8 ? loadN(E.drop > 0 ? Math.min(Math.abs(E.bank), Math.max(Math.abs(E.bankT), 10)) : E.bank) : 1; const pl = drag(E, q, E.beta * D2R), N = yawMoment(T, pl.CL, E.toe); E.CL = pl.CL; E.N = N;
    const n = N / (q * AC.S * AC.b), d0 = -n / -AC.Cnd; E.need = d0 / D2R;
    if (E.ctrl === 'auto') { const zero = turn ? 0 : clamp(Math.asin(clamp(q * AC.S * AC.CYd * d0 / (E.m * G), -0.3, 0.3)) / D2R, -5, 5); if (!turn) E.bankT += (zero - E.bankT) * Math.min(1, dt / 0.7); E.yaw += (clamp(rudderFor(N, q, zero, E.m).d / AC.dMax, -1, 1) - E.yaw) * Math.min(1, dt / 0.6); }
    const d = E.yaw * AC.dMax * D2R, bEq = clamp((-n - -AC.Cnd * d) / AC.Cnb / D2R, -28, 28); E.beta += (bEq - E.beta) * Math.min(1, dt / 1.8);
    /* Überziehen: langsamer als die Überziehgeschwindigkeit bei diesem Lastvielfachen kippt das Flugzeug ab */
    E.stallV = stallV(E.m, E.flap, E.n); const st = E.ias < E.stallV; if (st && !E.stall) say(E, 'stall'); E.stall = st; E.drop = clamp((E.drop || 0) + (st ? dt / 1.6 : -dt / 2), 0, 1);
    const wing = E.ctrl === 'free' ? clamp(E.beta * 0.9, -25, 25) : 0;                                  // ohne Steuerung rollt das Schieben das Flugzeug
    E.bank += (E.bankT - wing + (E.drop > 0 ? (E.bankT > 5 ? 1 : -1) * 24 * E.drop : 0) - E.bank) * Math.min(1, dt / 1.1);
    const side = Math.abs(E.bank) > 8 ? G * Math.tan(clamp(E.bank, -65, 65) * D2R) / v : (E.m * G * Math.sin(E.bank * D2R) + q * AC.S * (AC.CYb * E.beta * D2R - AC.CYd * d)) / (E.m * v); E.rate = side / D2R; E.hdg = mod(E.hdg + E.rate * dt, 360); E.rud = E.yaw * AC.dMax;
    E.radius = Math.abs(E.rate) > 0.2 ? v / Math.abs(E.rate * D2R) : 0;
    const roc = ((T[0] + T[1] + T[2]) - pl.D) * v / (E.m * G) - 9 * E.drop; E.roc = roc; E.vs += (roc - E.vs) * Math.min(1, dt / 0.8);
    if (!E.altHold) { E.alt = clamp(E.alt + E.vs * dt * 6, 60, 7000); }                               // Höhe sechsfach beschleunigt
    E.pit = pl.CL / 0.078 - 5.4 - E.flap * 0.13 + clamp(roc / v, -0.3, 0.3) / D2R - 11 * E.drop; E.dist += v * dt;
  } else { E.rud = E.yaw * AC.dMax; E.rate = 0; E.vs = E.roc = 0; E.stall = false; E.drop = 0; E.gp = GROUND_PITCH; E.pit = E.gp; E.n = 1; E.stallV = stallV(E.m, E.flap); }
}
