/* Robinson R44 Raven II, Teil 00: Rechenkern ohne Bild. Rotorgeometrie, Leistungsbedarf, Drehzahlen, Regler, Kupplung, Autorotation.
   Läuft auch ohne Browser (node r44/src/pruefen.js). Einheiten SI, wo nichts anderes steht.
   Achsen im Modell: X nach vorn, Y nach oben, Z nach rechts. Der Hauptrotor dreht von oben gesehen gegen den Uhrzeigersinn. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (x, m) => ((x % m) + m) % m;
const KT = 0.514444, FT = 0.3048, HP = 745.7, G = 9.80665, RHO = 1.225;
/* Angaben aus dem Flughandbuch (RTR 462): Durchmesser, Tiefen, Übersetzungen, Drehzahlen, Massen, Leistungen */
const R44 = {
  R: 5.029, chord: 0.262, twist: -6, n: 2, m: 1134, mEmpty: 683, rpm100: 400, eng100: 2665,
  belt: 0.778, mgb: 11 / 57, tgb: 31 / 27, Rt: 0.737, chordT: 0.13,
  mcp: 205, top: 245, vne: 130, vneHeavy: 120, vneAuto: 100, fuelMain: 29.5, fuelAux: 17.0,
  Irot: 440, f: 0.72, cd0: 0.0095, kInd: 1.15
};
R44.A = PI * R44.R * R44.R; R44.W = R44.m * G; R44.sigma = R44.n * R44.chord / (PI * R44.R);
const omega = pct => pct / 100 * R44.rpm100 * TAU / 60, tipSpeed = pct => omega(pct) * R44.R;
/* induzierte Geschwindigkeit nach Glauert bei Fluggeschwindigkeit V (m/s); Schub T */
function vInd(V, T) { const h2 = (T == null ? R44.W : T) / (2 * RHO * R44.A); return Math.sqrt(-V * V / 2 + Math.sqrt(V * V * V * V / 4 + h2 * h2)); }
/* Bodeneffekt nach Cheeseman und Bennett: Anteil der induzierten Leistung, z = Höhe der Rotorebene */
function kGround(h, V) { const z = Math.max(h + 3.13, 0.5 * R44.R), vi = vInd(0), a = 1 / (1 + Math.pow((V || 0) / vi, 2)); return 1 - Math.pow(R44.R / (4 * z), 2) * a * 1.9; }
/* Leistungsbedarf in PS an der Welle: induziert, Profil, Rumpfwiderstand, Heckrotor mit Getrieben */
function power(V, h, pct, vc) {
  const N = tipSpeed(pct == null ? 102 : pct), mu = V / N;
  const ind = R44.W * vInd(V) * R44.kInd * (h == null ? 1 : kGround(h, V));
  const prof = RHO * R44.A * N * N * N * R44.sigma * R44.cd0 / 8 * (1 + 4.65 * mu * mu);
  const par = 0.5 * RHO * V * V * V * R44.f, climb = R44.W * (vc || 0);
  const tail = 0.1 * (ind + prof) * (1 - 0.55 * sstep(0, 30, V)), los = 0.035 * (ind + prof + par);
  return { ind: ind / HP, prof: prof / HP, par: par / HP, tail: (tail + los) / HP, climb: climb / HP, tot: (ind + prof + par + tail + los + climb) / HP };
}
/* Blatteinstellwinkel bei 75 % Radius (Grad) für den Auftrieb T */
function thetaFor(V, h, pct, T) {
  const N = tipSpeed(pct == null ? 102 : pct), t = T == null ? R44.W : T, CT = t / (RHO * R44.A * N * N), mu = V / N;
  const vi = vInd(V, t) * Math.sqrt(h == null ? 1 : kGround(h, V)), al = 0.5 * RHO * V * V * R44.f / R44.W, lam = (vi + V * Math.sin(al)) / N;
  return ((2 * CT / (R44.sigma * 5.7) + lam / 2) * 3 / (1 + 1.5 * mu * mu)) / D2R;
}
const COLL = [1.5, 12.5];                       // Einstellwinkel bei Blatthebel ganz unten und ganz oben (Grad, Lehrwerte)
const collFor = th => clamp((th - COLL[0]) / (COLL[1] - COLL[0]), 0, 1);
/* Anströmung eines Blattelements: r = Radiusanteil, psi = Azimut in Grad ab hinten in Drehrichtung (90° = vorlaufendes Blatt rechts) */
const relSpeed = (r, psi, V, pct) => tipSpeed(pct == null ? 102 : pct) * r + V * Math.sin(psi * D2R);
/* vereinfachter Anstellwinkel im Vorwärtsflug: das rücklaufende Blatt braucht mehr, weil es langsamer angeströmt wird */
function aoa(r, psi, V, pct) {
  const N = tipSpeed(pct == null ? 102 : pct), u = relSpeed(r, psi, V, pct) / N, mu = V / N;
  if (u <= 0.02) return -99;                    // Rückanströmung
  const base = 5.6 * (pct == null ? 1 : Math.pow(102 / pct, 2));
  const s = Math.sin(psi * D2R);
  return base * (1 - 1.9 * mu * s + 3.6 * mu * mu * (s < 0 ? s * s : 0)) + (0.75 - r) * -1.2 + (s < 0 ? 26 * mu * mu * s * s * sstep(0.45, 1, r) : 0);
}
/* stationäre Sinkrate in der Autorotation (m/s) bei V */
const autoSink = (V, pct) => { const p = power(V, null, pct); return (p.tot - p.tail * 0.1) * HP / R44.W; };

/* ---------- Zustand und Ablauf ---------- */
const newState = () => ({
  mode: 'ground', master: false, ign: false, mix: false, clutch: false, belt: 0, starter: false, running: false, gov: true, hyd: true, rbrake: false, alt: true,
  eng: 0, rot: 0, thr: 0, coll: 0, lon: 0, lat: 0, ped: 0, tColl: 0, tLon: 0, tLat: 0, tPed: 0,
  h: 0, vs: 0, V: 0, tV: 0, tH: 0, pit: 0, rol: 0, tail: 0, yaw: 0, yawRate: 0, P: 0, map: 29.9, n: 1,
  fail: false, tAuto: 0, phase: '', main: 26, aux: 14, lights: false, land: false, doors: 0, note: null, noteN: 0, seq: null, warm: 0, t: 0, x: 0
});
function say(E, k) { if (E.note === k) return; E.note = k; E.noteN++; }
const horn = E => E.master && E.rot < 97 && E.coll > 0.03 && E.rot > 1;
/* Warnleuchten */
function lamps(E) {
  const on = E.master;
  return { clutch: on && E.clutch && E.belt < 1, oil: on && E.eng < 25, alt: on && (E.eng < 50 || !E.alt), rpm: on && E.rot < 97, gov: on && !E.gov, brake: on && E.rbrake, hyd: on && !E.hyd, fuel: on && E.main < 3, starter: on && E.starter };
}
/* sofort laufender Zustand: alle Drehzahlen auf 102 % */
function runNow(E) { Object.assign(E, { master: true, ign: true, mix: true, clutch: true, belt: 1, starter: false, running: true, gov: true, hyd: true, rbrake: false, alt: true, eng: 102, rot: 102, fail: false, seq: null, thr: 0.4 }); }
function allOff(E) { Object.assign(E, { mode: 'ground', master: false, ign: false, mix: false, clutch: false, belt: 0, starter: false, running: false, hyd: true, gov: true, rbrake: false, eng: 0, rot: 0, thr: 0, fail: false, seq: null, h: 0, vs: 0, V: 0, tV: 0, tH: 0, coll: 0, lon: 0, lat: 0, ped: 0, tColl: 0, tLon: 0, tLat: 0, tPed: 0, pit: 0, rol: 0, yawRate: 0, lights: false, land: false, P: 0, map: 29.9, phase: '', n: 1 }); }
/* Flugzustände: ground (Hebel frei), hover, cruise, auto (Triebwerksausfall bis zur Landung), hold (eingefroren für VRS und Low-G) */
function setMode(E, m, a) {
  if (m === 'ground') { Object.assign(E, { mode: 'ground', tV: 0, V: 0, tH: 0, h: 0, vs: 0, phase: '', tColl: 0, tLon: 0, tLat: 0, tPed: 0, n: 1, fail: false }); return; }
  if (!E.running || E.rot < 95 || E.fail) runNow(E);
  E.phase = ''; E.n = 1; E.tPed = 0; E.tLon = E.tLat = 0;
  if (m === 'hover') { if (E.mode !== 'hover' && E.mode !== 'ground') { E.h = a == null ? 1.5 : a; E.V = 0; } E.mode = 'hover'; E.tV = 0; E.tH = a == null ? 1.5 : a; }
  if (m === 'cruise') { E.mode = 'cruise'; E.tV = (a == null ? 100 : a) * KT; E.V = E.tV; E.h = E.tH = 300; E.vs = 0; }
  if (m === 'auto') { E.mode = 'auto'; E.V = E.tV = 80 * KT; E.h = 152; E.vs = 0; E.tAuto = 0; E.phase = 'cruise'; say(E, 'au0'); }
  if (m === 'glide') { Object.assign(E, { mode: 'glide', fail: true, running: false, eng: 0, rot: 100, V: 70 * KT, h: 300, vs: -autoSink(70 * KT, 100), note: null }); }
  if (m === 'vrs') { E.mode = 'vrs'; E.V = 0; E.h = E.tH = 300; E.vs = -1.5; E.phase = 'enter'; E.tAuto = 0; say(E, 'vr0'); }
  if (m === 'lowg') { E.mode = 'lowg'; E.V = E.tV = 90 * KT; E.h = 300; E.vs = 0; E.phase = 'level'; E.tAuto = 0; say(E, 'lg0'); }
}
const ROTE = pct => 0.5 * R44.Irot * omega(pct) * omega(pct);
const toPct = e => Math.sqrt(Math.max(e, 0) * 2 / R44.Irot) * 60 / TAU / R44.rpm100 * 100;
const appr = (x, t, tau, dt) => x + (t - x) * (1 - Math.exp(-dt / tau));
const ramp = (x, t, rate, dt) => x + clamp(t - x, -rate * dt, rate * dt);

/* Ablauf am Boden: Schritte [Zeit, Befehl]. Bis zur nächsten Zeile läuft die Simulation weiter. */
const SEQ = {
  start: [[0, E => { allOff(E); E.master = true; E.lights = true; say(E, 'st1'); }], [3.5, E => { E.mix = true; E.ign = true; say(E, 'st2'); }], [6.5, E => { E.starter = true; say(E, 'st3'); }],
    [8.2, E => { E.running = true; E.starter = false; E.thr = 0.05; say(E, 'st4'); }], [12, E => { E.clutch = true; say(E, 'st5'); }], [25, E => { E.thr = 0.18; say(E, 'st6'); }], [32, E => { E.thr = 0.32; E.gov = true; say(E, 'st7'); }], [41, E => { E.thr = 0.4; say(E, 'st8'); }]],
  stop: [[0, E => { E.mode = 'ground'; E.h = 0; E.V = 0; E.tColl = 0; E.thr = 0.12; say(E, 'sd1'); }], [6, E => { E.thr = 0.05; E.clutch = false; say(E, 'sd2'); }], [11, E => { E.mix = false; E.running = false; say(E, 'sd3'); }], [24, E => { E.rbrake = true; say(E, 'sd4'); }], [33, E => { E.ign = false; E.lights = false; E.master = false; say(E, 'sd5'); }]]
};
function runSeq(E, k) { E.seq = { k: k, t: 0, i: 0 }; }
function stepSeq(E, dt) { const q = E.seq; if (!q) return; const L = SEQ[q.k]; while (q.i < L.length && q.t >= L[q.i][0]) { L[q.i][1](E); E.seq = q; q.i++; } if (q.i >= L.length) { E.seq = null; return; } q.t += dt; }

function stepSim(E, dt) {
  E.t += dt; stepSeq(E, dt);
  if (E.running && (!E.mix || !E.ign) && !E.fail) E.running = false;
  /* Kupplung: der Stellantrieb spannt die Riemen */
  E.belt = ramp(E.belt, E.clutch ? 1 : 0, 1 / 11, dt);
  const grip = sstep(0.12, 0.75, E.belt);
  /* Zieldrehzahl des Motors: Regler hält 102 % ab 80 %, sonst Gasgriff */
  let nT = E.running && !E.fail ? 55 + E.thr * 118 : E.starter ? 9 : 0;
  if (E.running && !E.fail && E.gov && E.eng > 80 && E.thr >= 0.3) nT = 102;
  if (E.mode === 'ground' || E.seq) {
    E.eng = appr(E.eng, nT, E.running ? 1.4 : E.starter ? 0.3 : 1.1, dt);
    if (E.rot < E.eng && grip > 0) E.rot = ramp(E.rot, E.eng, grip * 16, dt);                // Riemen schleifen, bis der Rotor nachkommt
    else E.rot = Math.max(0, E.rot - (1.1 + 5e-4 * E.rot * E.rot + (E.rbrake ? 14 : 0)) * dt);     // Freilauf: der Rotor dreht weiter
    if (grip > 0.98 && E.eng > E.rot && E.eng - E.rot < 1.5) E.rot = E.eng;
  }
  const ctl = (k, t, r) => { E[k] = ramp(E[k], t, r, dt); };
  if (E.mode === 'ground') {
    ctl('coll', E.tColl, 0.9); ctl('lon', E.tLon, 1.6); ctl('lat', E.tLat, 1.6); ctl('ped', E.tPed, 1.6);
    const pw = E.rot > 60 ? power(0, 0, E.rot) : null; E.P = pw ? (pw.prof * 1.15 + pw.ind * 0.9 * Math.pow(E.coll / 0.55, 1.5)) : E.running ? 12 * E.eng / 60 : 0;
    E.pit = appr(E.pit, 0, 0.4, dt); E.rol = appr(E.rol, 0, 0.4, dt); E.yawRate = 0;
  } else if (E.mode === 'hover') {
    const e = clamp(E.tH - E.h, -1.6, 1.6); E.vs = appr(E.vs, e * 0.9, 0.5, dt); E.h = Math.max(0, E.h + E.vs * dt); E.V = 0;
    if (!E.seq) { E.eng = E.rot = appr(E.rot, 102, 0.8, dt); }
    const pw = power(0, E.h, E.rot, E.vs); E.P = pw.tot; const w = E.h < 0.02 ? 0.75 : 1;
    ctl('coll', collFor(thetaFor(0, E.h, E.rot)) * w + E.vs * 0.03, 0.8); ctl('lat', -0.1 + E.tLat * 0.35, 1.2); ctl('lon', 0.02 + E.tLon * 0.35, 1.2);
    ctl('ped', -0.22 * E.P / 190 + 0.05 + E.tPed * 0.55, 1.5);                                  // mehr Leistung braucht mehr linkes Pedal
    E.pit = appr(E.pit, 1.5 - E.tLon * 5, 0.7, dt); E.rol = appr(E.rol, E.h < 0.05 ? 0 : -2 + E.tLat * 5, 0.7, dt);         // links tiefer: Kufe links zuerst am Boden
    E.yawRate = appr(E.yawRate, E.h > 0.1 ? E.tPed * 28 : 0, 0.8, dt); E.yaw += E.yawRate * dt;
  } else if (E.mode === 'cruise') {
    E.V = appr(E.V, E.tV, 1.2, dt); E.vs = 0; E.h = 300; E.eng = E.rot = appr(E.rot, 102, 0.8, dt);
    E.P = power(E.V, null, E.rot).tot; ctl('coll', collFor(thetaFor(E.V, null, E.rot)), 0.8);
    ctl('lon', 0.55 * E.V / 60, 1.2); ctl('lat', -0.06, 1.2); ctl('ped', -0.12 * E.P / 190 + 0.05, 1.2);
    E.pit = appr(E.pit, 1 - 7 * Math.pow(E.V / 60, 2), 0.7, dt); E.rol = appr(E.rol, -1, 0.7, dt); E.yawRate = 0;
  } else if (E.mode === 'auto') stepAuto(E, dt, ctl);
  else if (E.mode === 'glide') {                                                             // stationäre Autorotation zum Betrachten, Höhe festgehalten
    E.V = appr(E.V, 70 * KT, 1, dt); E.vs = -autoSink(E.V, 100); E.h = 300; E.rot = appr(E.rot, 100, 0.8, dt); E.eng = 0; E.P = 0; E.running = false; ctl('coll', 0.05, 1); ctl('lon', 0.25, 1); ctl('ped', 0.22, 1); E.pit = appr(E.pit, 0, 0.6, dt); E.rol = 0; E.yawRate = 0;
  } else if (E.mode === 'vrs') stepVrs(E, dt, ctl);
  else if (E.mode === 'lowg') stepLowG(E, dt, ctl);
  if (E.fail) { E.eng = appr(E.eng, 0, 1.0, dt); E.P = 0; }
  E.x += E.V * dt;
  const u = E.running && !E.fail; E.map = u ? clamp(12 + 13.8 * E.P / 245 * 102 / Math.max(E.eng, 60), 11, 28) : 29.9;
  if (u) { const q = (E.P * 0.42 / 6 + 2) / 3600 * dt; if (E.aux > 0) E.aux = Math.max(0, E.aux - q); else E.main = Math.max(0, E.main - q); }
}
/* Autorotation aus 500 ft über die Energie: Drehenergie + Höhe + Fahrt. Der Pilot der Simulation folgt dem Flughandbuch. */
function stepAuto(E, dt, ctl) {
  E.tAuto += dt; const t = E.tAuto, V0 = E.V, vs0 = E.vs; let P = 0;
  if (E.phase === 'cruise') { E.eng = E.rot = 102; P = E.P = power(E.V, null, 102).tot; ctl('coll', collFor(thetaFor(E.V)), 0.9); ctl('lon', 0.36, 1); E.pit = appr(E.pit, -2.5, 0.6, dt); if (t > 3.5) { E.fail = true; E.phase = 'fail'; E.tF = t; say(E, 'au1'); } return stepH(E, dt); }
  const tf = t - E.tF, ft = E.h / FT;
  if (E.phase === 'fail') { E.vs = appr(E.vs, -2.2, 0.8, dt); if (tf > 0.8) { E.phase = 'entry'; say(E, 'au2'); } }
  else if (E.phase === 'entry' || E.phase === 'glide') {
    E.tV = 70 * KT; E.V = appr(E.V, E.tV, 2.2, dt);
    const vg = -autoSink(E.V, 100) - 0.32 * (100 - E.rot); E.vs = appr(E.vs, clamp(vg, -13, -3), 1.1, dt);
    ctl('coll', 0.04 + 0.012 * Math.max(0, E.rot - 100), 1.6); ctl('lon', 0.25, 0.8); ctl('ped', 0.22, 1); E.pit = appr(E.pit, 0, 1, dt);
    if (E.phase === 'entry' && tf > 5) { E.phase = 'glide'; say(E, 'au3'); }
    if (ft < 48) { E.phase = 'flare'; say(E, 'au4'); }
  } else if (E.phase === 'flare') {
    E.V = Math.max(9 * KT, E.V - 6.2 * dt); E.vs = appr(E.vs, ft > 10 ? -2.6 : -1.5, 0.55, dt); ctl('lon', -0.45, 2.4); ctl('coll', 0.1, 1); E.pit = appr(E.pit, 13, 0.5, dt);
    if (ft < 8) { E.phase = 'level'; say(E, 'au5'); }
  } else if (E.phase === 'level') {
    E.V = appr(E.V, 6 * KT, 1.4, dt); E.vs = appr(E.vs, ft > 3 ? -1.3 : -0.55, 0.35, dt); E.pit = appr(E.pit, 0, 0.35, dt); ctl('lon', 0.15, 3); ctl('coll', ft < 5 ? 0.95 : 0.2, 0.55); ctl('ped', 0.1, 1);
    if (E.h <= 0.01) { E.phase = 'down'; say(E, 'au6'); }
  } else { E.h = 0; E.vs = 0; E.V = appr(E.V, 0, 0.5, dt); E.pit = appr(E.pit, 0, 0.2, dt); ctl('coll', 0, 0.35); ctl('lon', 0, 1); E.rot = Math.max(0, E.rot - (1.4 + 9e-4 * E.rot * E.rot) * dt); E.n = 1; return; }
  E.rol = appr(E.rol, 0, 0.8, dt); stepH(E, dt);
  const need = power(E.V, E.h < 12 ? E.h : null, E.rot), Pn = (need.tot - need.tail * 0.1) * HP * (0.75 + 0.45 * E.coll);
  const eR = ROTE(E.rot) + (-Pn - R44.W * E.vs - R44.m * E.V * (E.V - V0) / dt - R44.m * E.vs * (E.vs - vs0) / dt) * dt;
  E.rot = clamp(toPct(eR), 0, 107.5);                                                       // über 108 % hebt der Pilot den Blatthebel etwas
}
function stepH(E, dt) { E.h = Math.max(0, E.h + E.vs * dt); }
function stepVrs(E, dt, ctl) {
  E.tAuto += dt; const t = E.tAuto; E.eng = E.rot = appr(E.rot, 102, 0.8, dt); E.P = appr(E.P, E.phase === 'exit' ? 150 : 175, 0.8, dt); E.h = Math.max(E.h, 120);
  if (E.phase === 'enter') { E.vs = appr(E.vs, -8, 2.6, dt); ctl('coll', 0.42, 0.4); if (t > 5) { E.phase = 'vrs'; say(E, 'vr1'); } }
  if (E.phase === 'vrs') { E.vs = appr(E.vs, -9.5 + 1.2 * Math.sin(t * 2.3), 0.8, dt); ctl('coll', 0.7, 0.3); E.pit = 2 * Math.sin(t * 3.1) + 1.2 * Math.sin(t * 5.3); E.rol = 2.2 * Math.sin(t * 2.7 + 1); }
  if (E.phase === 'exit') { E.tV = 45 * KT; E.V = appr(E.V, E.tV, 2.2, dt); E.vs = appr(E.vs, E.V > 12 ? 1 : -5, 1.2, dt); ctl('coll', 0.5, 0.5); ctl('lon', 0.4, 2); E.pit = appr(E.pit, -5, 0.6, dt); E.rol = appr(E.rol, 0, 0.6, dt); }
}
function stepLowG(E, dt, ctl) {
  E.tAuto += dt; const t = E.tAuto; E.eng = E.rot = 102; E.P = 150; E.h = Math.max(E.h, 120);
  if (E.phase === 'level') { E.n = 1; E.pit = appr(E.pit, -3, 0.6, dt); E.rol = appr(E.rol, 0, 0.6, dt); ctl('lon', 0.4, 1); ctl('lat', 0, 1); ctl('coll', 0.5, 1); }
  if (E.phase === 'push') { E.n = appr(E.n, 0.08, 0.35, dt); ctl('lon', 0.95, 4); E.pit = appr(E.pit, -13, 1.1, dt); if (E.n < 0.45) E.rol = Math.min(32, E.rol + (10 + E.rol * 0.7) * dt); E.vs = appr(E.vs, -4, 2, dt); if (E.rol > 30) { E.phase = 'held'; say(E, 'lg2'); } }
  if (E.phase === 'reload') { E.n = appr(E.n, 1.15, 0.6, dt); ctl('lon', 0.05, 2.5); E.pit = appr(E.pit, 2, 1.1, dt); if (E.n > 0.9) { E.rol = appr(E.rol, 0, 0.8, dt); ctl('lat', -0.35, 1.5); if (Math.abs(E.rol) < 1.5) { E.phase = 'level'; E.n = 1; say(E, 'lg4'); } } E.vs = appr(E.vs, 0, 1, dt); }
}
