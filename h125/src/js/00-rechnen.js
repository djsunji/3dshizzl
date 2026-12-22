/* H125, Teil 00: Rechenkern ohne Bild. Rotor (Blattelement- und Strahltheorie), Triebwerk mit FADEC, Drehzahlen, Bodeneffekt, Gieren, Autorotation.
   Läuft auch ohne Browser (node h125/src/pruefen.js). Achsen im Modell: X nach vorn, Y nach oben, Z nach rechts; der Rotormast steht bei x = 0.
   Der Hauptrotor dreht von oben gesehen im Uhrzeigersinn: das vorlaufende Blatt ist links. Zahlen: EASA TCDS R.008 (AS 350 B3 mit Arriel 2D), Airbus H125. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (x, m) => ((x % m) + m) % m;
/* Wert aus einer Tabelle [[x, y], ...], linear dazwischen */
function tab(t, x) {
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]));
  return t[t.length - 1][1];
}
const H = {
  R: 5.345, c: 0.35, nb: 3, hub: 3.14,                    // Hauptrotor: Radius, Blatttiefe, Blätter, Höhe der Nabe über Boden
  Rt: 0.93, arm: 6.05,                                     // Heckrotor: Radius, Abstand zum Mast
  mass: 2100, g: 9.81, rho: 1.225, Ir: 1250, Iz: 4300,
  nr100: 386, p100: 535, mcp: 92.7,                        // 100 % Drehmoment = 535 kW bei 386 U/min (TCDS)
  nrLow: 360, nrHigh: 410, nrMinOff: 320, nrMaxOff: 430,
  cd0: 0.0095, a: 5.7, kInd: 1.15, fPar: 1.3, loss: 1.08,
  th0: 0.6, th1: 12.6,                                     // Blattwinkel bei 75 % Radius: Blattverstellhebel unten und oben (Grad)
  ng100: 52110, nf100: 39095, tail: 2043 / 386, mgbIn: 5990 / 386
};
H.A = PI * H.R * H.R; H.sig = H.nb * H.c / (PI * H.R);
const KT = 0.514444;
/* Bodeneffekt: Faktor auf die induzierte Leistung (Hayden); z = Höhe der Rotorebene */
function groundFactor(agl) { const q = 2 * H.R / (H.hub + Math.max(0, agl)); return Math.min(1, 1 / (0.9926 + 0.0379 * q * q)); }
/* Induzierte Geschwindigkeit für Schub Th (N) bei Fluggeschwindigkeit V (m/s): Glauert */
function induced(Th, V) { const v0 = Math.sqrt(Math.max(Th, 0) / (2 * H.rho * H.A)), q = V * V / 2; return Math.sqrt(Math.max(0, -q + Math.sqrt(q * q + v0 ** 4))); }
/* Schub und Leistung aus Blattwinkel (Grad, 75 % R), Drehzahl, Fahrt, Steiggeschwindigkeit und Höhe */
function rotor(thDeg, nr, V, Vc, agl) {
  const Om = Math.max(nr, 1) * TAU / 60, vt = Om * H.R, mu = V / vt, th = thDeg * D2R; let Th = H.mass * H.g, vi = 0;
  const gf = V < 15 ? lerp(groundFactor(agl), 1, V / 15) : 1;
  let lo = 0, hi = 60000;
  for (let i = 0; i < 26; i++) {
    Th = (lo + hi) / 2; vi = induced(Th, V) * gf;
    const lam = (Vc + vi) / vt, ct = clamp(H.sig * H.a / 2 * (th / 3 * (1 + 1.5 * mu * mu) - lam / 2), 0, 0.011), t2 = ct * H.rho * H.A * vt * vt;
    if (t2 > Th) lo = Th; else hi = Th;
  }
  const pi = H.kInd * Th * vi, p0 = H.rho * H.A * vt ** 3 * H.sig * H.cd0 / 8 * (1 + 4.65 * mu * mu), pp = 0.5 * H.rho * V ** 3 * H.fPar, pc = Th * Vc;
  const pm = pi + p0 + pp + pc, om = Om, qm = pm / om, tt = Math.max(0, qm) / H.arm;                                       // Drehmoment am Mast, nötiger Heckrotorschub
  const ptr = V < 10 ? tt * Math.sqrt(tt / (2 * H.rho * PI * H.Rt ** 2)) * 1.35 : tt * 6;
  return { T: Th, vi: vi, P: pm / 1000, Pi: pi / 1000, P0: p0 / 1000, Pp: pp / 1000, Ptr: ptr / 1000, Q: qm, Tt: tt, mu: mu, req: Math.max(0, pm + ptr) / 1000 * H.loss };
}
const thOf = c => lerp(H.th0, H.th1, clamp(c, 0, 1));
/* Blattwinkel eines Blatts am Azimut psi (Grad, 0 = hinten, in Drehrichtung: 90 = links, 180 = vorn, 270 = rechts).
   lon > 0: Knüppel nach vorn, lat > 0: Knüppel nach rechts. Der Rotor kippt rund 90° nach dem Blatt mit dem grössten Winkel. */
function bladePitch(coll, lon, lat, psi) { const p = psi * D2R; return thOf(coll) - lon * 5 * Math.sin(p) + lat * 5 * Math.cos(p); }
/* Schlagwinkel: Konus plus Kippung der Rotorebene (folgt der Steuerung 90° später) plus Zurückklappen im Vorwärtsflug */
function flap(E, psi) { const p = psi * D2R; return E.cone + E.a1 * Math.cos(p) + E.b1 * Math.sin(p); }
/* Anströmung am Blatt in Rotorradien: vorlaufendes Blatt links (psi 90) schneller */
function bladeSpeed(nr, V, r, psi) { return nr * TAU / 60 * r * H.R + V * Math.sin(psi * D2R); }

function newState() {
  return { t: 0, bat: false, sw: 'OFF', gen: false, ng: 0, nr: 0, nf: 0, tq: 0, t4: 15, pw: 0, ff: 0, lit: false, starter: false, fuel: 400, oilP: 0,
    coll: 0, lon: 0, lat: 0, ped: 0, hold: null, brake: true, agl: 0, vc: 0, V: 0, yaw: 0, yr: 0, pedFix: null, trFail: false, engFail: false, hyd: [true, true], cruise: false,
    cone: 0, a1: 0, b1: 0, R: null, seq: null, note: null, noteN: 0, thr: 0, freewheel: false, horn: null, lights: false, doorF: 0, doorR: 0, int: 0, hydP: [0, 0], volts: 0, az: 0, want: null, Tt: 0, Qm: 0, bench: false, Vt: null };
}
function say(E, k, v) { E.note = k ? { k: k, v: v } : null; E.noteN++; }
/* Direkt in einen Zustand springen: aus, Leerlauf, Bodenlauf mit Flugdrehzahl, Schweben (h in m) oder Reiseflug (V in kt) */
function setMode(E, m, v) {
  const keep = { fuel: Math.max(E.fuel, 300), noteN: E.noteN, lights: E.lights };
  Object.assign(E, newState(), keep);
  if (m === 'off') return E;
  Object.assign(E, { bat: true, gen: true, brake: false, lit: true, sw: m === 'idle' ? 'IDLE' : 'FLT', ng: m === 'idle' ? 67 : 82, nr: m === 'idle' ? 270 : 390, t4: 520, oilP: 3.5 });
  if (m === 'hover') { E.agl = v; E.hold = v; E.coll = 0.55; }
  if (m === 'cruise') { E.cruise = true; E.agl = 300; E.hold = 300; E.V = v * KT; E.coll = 0.5; }
  for (let i = 0; i < 60 * 14; i++) stepSim(E, 1 / 60);
  E.t = 0; E.yaw = 0; E.yr = 0; if (E.hold != null) E.agl = E.hold; E.vc = 0;
  return E;
}
function stepSim(E, dt) {
  E.t += dt;
  if (E.seq) stepSeq(E, dt);
  /* Triebwerk und FADEC */
  const run = E.lit && !E.engFail && E.fuel > 0 && E.sw !== 'OFF';
  if (!run && E.lit) { E.lit = false; }
  const tgt = E.sw === 'FLT' ? 390 : E.sw === 'IDLE' ? 270 : 0;
  const rt = rotor(thOf(E.coll), E.nr, E.V, E.vc, E.agl); E.R = rt;
  let pw = 0;
  if (run) {
    const err = tgt - E.nr; E.int = clamp(E.int + err * dt * 1.2, -60, 60);
    const want = clamp(rt.req * clamp(E.nr / 300, 0, 1) + err * 9 + E.int * 0.6, 0, E.ng < 60 ? 25 : E.sw === 'IDLE' ? 70 : H.p100 * 1.04 * Math.max(E.nr, 200) / H.nr100);
    E.want = lerp(E.want == null ? want : E.want, want, 1 - Math.exp(-dt / 0.35)); pw = E.want;
  } else { E.want = 0; E.int = 0; }
  E.pw = lerp(E.pw, pw, 1 - Math.exp(-dt / (run ? 0.12 : 0.25)));
  E.freewheel = E.nr > 20 && E.pw < 3 && !run;
  /* Gaserzeuger */
  let ngT = 0;
  if (E.starter) ngT = 24; if (run) ngT = E.sw === 'IDLE' ? 67 + E.pw * 0.05 : tab([[0, 78], [80, 83], [200, 88], [370, 94], [497, 98], [535, 100.4], [560, 101]], E.pw);
  if (run && E.ng < 45) ngT = 70;
  E.ng += (ngT - E.ng) * (1 - Math.exp(-dt / (run ? (E.ng < 60 ? 4.5 : 0.7) : E.starter ? 2.2 : 3.2)));
  if (E.starter && E.ng > 50) { E.starter = false; }
  const t4T = run ? (E.ng < 60 ? 690 - Math.max(0, E.ng - 30) * 5 : tab([[67, 510], [80, 590], [88, 690], [94, 790], [98, 885], [100, 930], [101, 950]], E.ng)) : 40;
  E.t4 += (t4T - E.t4) * (1 - Math.exp(-dt / (run ? 1.1 : 9)));
  E.ff = run ? 32 + E.pw * 0.265 : 0; E.fuel = Math.max(0, E.fuel - E.ff / 3600 * dt);
  /* Hauptrotor: Leistungsbilanz */
  const om = Math.max(E.nr, 8) * TAU / 60, need = (rt.P + rt.Ptr) * 1000 * (H.loss) * (E.nr < 5 ? 0 : 1) + (E.brake ? 60000 * clamp(E.nr / 40, 0, 1) : 0) + (run ? 0 : (E.cruise ? 1800 : 7000) * clamp(E.nr / 60, 0, 1));
  E.nr = clamp(E.nr + (E.pw * 1000 - need) / (H.Ir * om) * 60 / TAU * dt, 0, 460);
  if (!run && E.nr < 6) E.nr = Math.max(0, E.nr - 2 * dt);
  E.nf = E.freewheel ? E.nf * Math.exp(-dt / 3) : E.nr / H.nr100 * 100;
  E.tq = E.nr > 30 ? E.pw / H.p100 * 100 * H.nr100 / Math.max(E.nr, 200) : 0;
  E.oilP = lerp(E.oilP, clamp(E.ng / 67, 0, 1) * 3.6 + E.ng * 0.008, 1 - Math.exp(-dt / 0.8));
  /* Höhe: Regler für Schwebehöhe oder Handbetrieb */
  if (E.hold != null && E.nr > 340 && !E.engFail) {
    const vcT = clamp((E.hold - E.agl) * 0.9, -1.6, 2.4), landing = E.hold <= 0;
    E.coll = clamp(E.coll + ((vcT - E.vc) * 0.35 - E.az * 0.02) * dt, 0, 1);
    if (landing && E.agl < 0.03) { E.coll = Math.max(0, E.coll - dt * 0.45); if (E.coll === 0) E.hold = null; }
  }
  E.az = (rt.T - H.mass * H.g) / H.mass - (E.cruise ? 0.05 * E.vc : 0.12 * E.vc);
  E.vc += E.az * dt; E.agl += E.vc * dt;
  if (E.bench) { E.agl = 0; E.vc = 0; }                                            // Prüfstand: Steuerung zeigen, ohne abzuheben
  if (E.agl <= 0) { E.agl = 0; E.touch = E.vc; E.vc = Math.max(0, E.vc); }
  if (!E.cruise && E.agl > 24) { E.agl = 24; E.vc = Math.min(0, E.vc); }
  if (E.cruise && E.agl > 300) { E.agl = 300; E.vc = Math.min(0, E.vc); }
  if (E.cruise && E.engFail && E.agl < 60) E.agl = 300;                             // Höhe nur Rechengrösse: der Sinkflug läuft weiter
  /* Gieren: Drehmoment gegen Heckrotor. yaw > 0 = Nase nach links */
  const free = E.agl > 0.02 || E.cruise, Qm = E.pw * 1000 / om / H.loss;
  E.Qm = E.nr > 100 ? Qm : 0;
  const Tauto = E.Qm / H.arm;
  if (free && !E.cruise) {
    if (E.trFail) { E.Tt = 0; E.yr += (E.Qm / H.Iz - 1.1 * E.yr * Math.abs(E.yr)) * dt; }
    else if (E.pedFix != null) { E.Tt = E.pedFix * (E.nr / 390) ** 2; E.yr += ((E.Qm - E.Tt * H.arm) / H.Iz - 1.4 * E.yr) * dt; }
    else { const yrT = -E.ped * 0.7; E.Tt = Math.max(0, Tauto + (E.yr - yrT) * H.Iz * 2 / H.arm); E.yr += (yrT - E.yr) * (1 - Math.exp(-dt / 0.5)); }
    E.yaw += E.yr * dt;
  } else { E.yr *= Math.exp(-dt / 0.15); E.Tt = E.trFail ? 0 : Tauto; }
  /* Schlagen: Konus, Kippung nach der Steuerung, Zurückklappen */
  const f = clamp(E.nr / 390, 0, 1.2), k = 1 - Math.exp(-dt / 0.12), drp = -4.2 * (1 - sstep(60, 300, E.nr));               // im Stillstand hängen die Blätter durch
  E.cone += ((clamp(rt.T / (H.mass * H.g), 0, 1.5) * 3.6 * clamp(1 / Math.max(f, 0.6) ** 2, 0, 2) * sstep(60, 300, E.nr) + drp) - E.cone) * k;
  const back = rt.mu * 14 * f;
  E.a1 += ((E.lon * 5 * f - back) - E.a1) * k; E.b1 += (E.lat * 5 * f - E.b1) * k;     // a1 > 0: vorn tief, hinten hoch
  /* Hydraulik, Bordnetz, Hupe */
  for (let i = 0; i < 2; i++) E.hydP[i] = lerp(E.hydP[i], E.hyd[i] ? 40 * clamp(E.nr / 200, 0, 1) : 0, 1 - Math.exp(-dt / 0.4));
  const genOn = E.gen && E.ng > 55; E.volts = E.bat ? (genOn ? 28.2 : E.starter ? 19.5 : 24.6) : genOn ? 28.2 : 0; E.genOn = genOn;
  E.horn = E.bat && E.sw !== 'IDLE' && E.nr > 250 && E.nr < H.nrLow && (E.engFail || E.sw === 'FLT') ? 'low' : E.nr > H.nrHigh ? 'high' : null;
  return E;
}
/* Abläufe: Anlassen und Abstellen, mit verkürzten Zeiten */
function runSeq(E, id) {
  if (id === 'start') { if (E.lit && E.sw === 'FLT') { say(E, 'running'); return; } setMode(E, 'off'); E.seq = { id: 'start', s: 0, t: 0 }; say(E, 's1'); E.bat = true; E.lights = true; }
  if (id === 'stop') { if (!E.lit) { say(E, 'isoff'); return; } E.hold = E.agl > 0 ? 0 : null; E.coll = E.agl > 0 ? E.coll : 0; E.seq = { id: 'stop', s: 0, t: 0 }; E.lon = E.lat = E.ped = 0; say(E, 'x1'); }
}
function stepSeq(E, dt) {
  const q = E.seq; q.t += dt; const go = k => { q.s++; q.t = 0; if (k) say(E, k); };
  if (q.id === 'start') {
    if (q.s === 0 && q.t > 3.5) { E.sw = 'IDLE'; E.starter = true; E.brake = false; go('s2'); }
    else if (q.s === 1 && E.ng > 14) { E.lit = true; go('s3'); }
    else if (q.s === 2 && E.ng > 50) go('s4');
    else if (q.s === 3 && E.ng > 65 && q.t > 5) { E.gen = true; go('s5'); }
    else if (q.s === 4 && q.t > 4) { E.sw = 'FLT'; go('s6'); }
    else if (q.s === 5 && E.nr > 384 && q.t > 4) { go('s7'); E.seq = null; }
  } else {
    if (q.s === 0 && E.agl <= 0 && E.coll < 0.02 && q.t > 2) { E.hold = null; E.sw = 'IDLE'; go('x2'); }
    else if (q.s === 1 && q.t > 5) { E.sw = 'OFF'; go('x3'); }
    else if (q.s === 2 && E.nr < 168 && q.t > 3) { E.brake = true; go('x4'); }
    else if (q.s === 3 && E.nr < 1) { E.bat = false; E.gen = false; E.lights = false; go('x5'); E.seq = null; }
  }
}
