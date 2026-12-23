// Rechenkern des Modells «Radio Altimeter» (auch mit node prüfbar, siehe ../pruefen.js): FMCW-Verfahren, Antennenkegel über Gelände und
// Wald, Nullpunkt beim Aufsetzen, Fehler (falsches Echo, Schnee, 5G), Anzeige, Ansagen, Warnlogik, Flüge als Zeitreihe, Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft. Flughöhe a.ft = Höhe der Haupträder.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Flugplatz ---------- */
// Waldau (erfunden, aus ils/ und circling/): Piste 09/27, 2,600 m, hier auf einer Terrasse in 1,460 ft. Vor der Schwelle 27 liegt ein
// Taleinschnitt, weiter draussen ein bewaldeter Rücken.
const THR_FT = 1460, GPA = 3, RWY_LEN = 2.6, TCH = 50;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                            // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const RAOA = { len: 0.3, half: 0.06 };                       // radio altimeter operating area (Annex 14): 300 m vor der Schwelle, 60 m beidseits
const onPath = d => THR_FT + TCH + d * Math.tan(GPA * D2R) / FTK;   // d = km vor der Schwelle

/* ---------- FMCW ---------- */
// Dreieck: 100 MHz in 5 ms, um 4,300 MHz. Laufzeit 2h/c, Frequenzunterschied = Laufzeit × Steigung (rund 41 Hz je Fuss).
const FM = { f0: 4300, span: 100, ms: 5, c: 299.792458 };    // MHz, MHz, ms, m/µs
const tau = ft => 2 * ft * 0.3048 / FM.c;                    // µs
const beat = ft => tau(ft) * FM.span / (FM.ms * 1000) * 1000;   // kHz
const beatToFt = khz => khz / 1000 * (FM.ms * 1000) / FM.span * FM.c / 2 / 0.3048;
const tri = u => { const v = ((u % 1) + 1) % 1; return v < 0.5 ? v * 2 : 2 - v * 2; };   // 0 … 1 … 0
const freqAt = u => FM.f0 - FM.span / 2 + FM.span * tri(u);
const tauVis = ft => 0.36 * clampN(ft, 0, 2600) / 2500;      // Laufzeit im Bild als Anteil einer Schwingung (stark übertrieben)

/* ---------- Antennenkegel über dem Boden ---------- */
// GROUND: Bodenhöhe (km), COVER: Höhe des Echos über dem Boden (km), z. B. Baumkronen. Die Seite setzt beide auf das gezeichnete Gelände.
const W = { ground: () => THR_FT * FTK, cover: () => 0 };
const ANT_M = 2.1, ANT_X = 0.0073, BEAM = 40, RMAX = 2500;                   // Antenne über den Rädern beim Aufsetzen (m), hinter der Flugzeugmitte (km), nutzbarer halber Winkel, Anzeigegrenze (ft)
const RINGS = [0, 0.06, 0.13, 0.22, 0.34, 0.48, 0.66, 0.9, 1.2, 1.6], AZN = 12;
// Kürzester Weg zur Erde innerhalb des Kegels: der Höhenmesser nimmt das erste Echo. Ergebnis in ft über den Rädern, ohne Echo null.
function echo(p) {
  const hy = p.ft * FTK + ANT_M / 1000, d = dirT(p.trk || 270), X = p.x - d.x * ANT_X, Z = p.z - d.z * ANT_X, b = (p.bank || 0) * D2R, q = (p.pitch || 0) * D2R;
  // Achse des Kegels: senkrecht zum Rumpf nach unten, mit Quer- und Längsneigung gekippt
  const r = { x: -d.z, z: d.x }, sb = Math.sin(b), cb = Math.cos(b), sq = Math.sin(q), cq = Math.cos(q);
  const ax = -r.x * sb * 1 + d.x * sq * cb, az = -r.z * sb * 1 + d.z * sq * cb, ay = -cb * cq, al = Math.hypot(ax, ay, az);
  const H = Math.max(0.0005, hy - W.ground(X, Z)), cm = Math.cos(BEAM * D2R); let best = null;
  for (let i = 0; i < RINGS.length; i++) for (let k = 0; k < (i ? AZN : 1); k++) {
    const R = RINGS[i] * H, a = k / AZN * 2 * Math.PI + i * 0.26, dx = R * Math.cos(a), dz = R * Math.sin(a), g = W.ground(X + dx, Z + dz) + W.cover(X + dx, Z + dz), dy = g - hy, L = Math.hypot(dx, dy, dz);
    if ((dx * ax + dy * ay + dz * az) / (L * al) < cm) continue; if (!best || L < best.L) best = { L, x: X + dx, y: g, z: Z + dz, dx, dz };
  }
  if (!best) return null; best.ft = (best.L - ANT_M / 1000) / FTK; return best;
}
// Anzeige: err = none, leak (Sender streut direkt in den Empfänger), double (Echo geht zweimal hin und her), snow (Schneetiefe in m)
function reading(p, err) {
  if (err === 'minus8') return -8;
  const e = echo(p); if (!e) return null; let v = e.ft;
  if (err === 'leak') v = 6; if (err === 'double') v = 2 * v;
  return v > RMAX ? null : v;
}
const baroAgl = p => p.ft - THR_FT;
// Ablesung wie im A320/A321: ab 50 ft in Schritten von 10, darunter 5, unter 10 ft jeder Fuss
function rounded(v) { if (v === null || v === undefined) return null; const s = v >= 50 ? 10 : v >= 10 ? 5 : 1, r = Math.round(v / s) * s; return r === 0 ? 0 : r; }

/* ---------- Wer benutzt die Radiohöhe ---------- */
// [Name, ab dieser Höhe, darunter anders, Text darüber, Text darunter]
const USERS = [
  ['Radio height display', 2500, 'blank', 'shown'],
  ['GPWS basic modes', 2450, 'off', 'armed'],
  ['TCAS "increase descent"', 1450, 'allowed', 'inhibited'],
  ['TCAS "descend"', 1100, 'allowed', 'inhibited'],
  ['TCAS all RAs', 1000, 'RA mode', 'TA only'],
  ['TCAS voice', 500, 'on', 'silent'],
  ['Autoland flare', 50, 'waiting', 'flare'],
];
const usersAt = ra => USERS.map(([n, h, up, dn]) => ({ n, h, on: ra !== null && ra < h, t: ra !== null && ra < h ? dn : up }));

/* ---------- Flüge ---------- */
const DT = 0.25, KEYS_F = ['x', 'z', 'ft', 'trk', 'bank', 'pitch', 'kt', 'vs'], NONE = 9999, SHAKER = 108;
const CALLS = [2500, 1000, 500, 50, 40, 30, 20, 10];
const CWORD = { 2500: 'TWO THOUSAND FIVE HUNDRED', 1000: 'ONE THOUSAND', 500: 'FIVE HUNDRED', 50: 'FIFTY', 40: 'FORTY', 30: 'THIRTY', 20: 'TWENTY', 10: 'TEN' };
const HILL = { ft: 4000, z: 1, x0: -5 };                  // Flug gegen den Berg: Höhe, Lage, Start
const aoa = kt => clampN(3.2 + (150 - kt) * 0.17, 1, 11.5);
function fly(mode, o) {
  o = Object.assign({ dh: 0, fault: null, caught: false, g5: false }, o); const S = [], P = { go: 0 }, EV = []; let t = 0;
  const mark = k => { if (P[k] === undefined) P[k] = t; }, ev = (c, s, b, say) => EV.push({ t, c, s, b, say });
  let x = THR27.x + 9.6 * NMK, z = 0, ft = THR_FT + 3000, kt = 185, vs = 0, pitch = 3, ph = 'app', tEnd = 900, last = null, tga = null, ret = false, tShk = null, tW = null, r0 = null;
  if (o.fault) kt = 160;
  if (mode === 'lvl') { x = THR27.x + 8.4; ft = THR_FT + 1000; kt = 180; ph = 'level'; }
  if (mode === 'terr') { x = HILL.x0; z = HILL.z; ft = HILL.ft; kt = 220; ph = 'level'; }
  for (; t < tEnd; t += DT) {
    const d = x - THR27.x, p = { x, z, ft, trk: 270, bank: 0, pitch }, v = reading(p), agl = ft - THR_FT, gFt = W.ground(x, z) / FTK;
    let ra1 = v, ra2 = v;
    if (o.fault && agl < 1950 && mode === 'app') { if (P.fault === undefined) { mark('fault'); ev('amber', 'Radio altimeter 1', 'Jumps to −8 ft'); } if (ph !== 'ga2') ra1 = -8; }
    if (o.g5 && v !== null && d < 5.2 && d > 0.6) { const n = Math.sin(t * 7.1) * Math.sin(t * 3.7 + 1) + 0.5 * Math.sin(t * 13.3); if (P.g5 === undefined) { mark('g5'); ev('amber', 'Radio altimeter 1', 'Interference: the reading jumps'); } ra1 = n > 0.75 ? null : Math.max(-5, v * (1 + 0.38 * n)); }
    const rc = ra2;                                          // Ansagen nach dem gesunden Gerät
    if (rc !== null && last !== null && mode === 'app' && (ph === 'app' || ph === 'flare') && !o.fault) {
      for (const c of CALLS) if (last > c && rc <= c) { mark('c' + c); ev(c <= 50 ? 'blue' : 'green', 'Callout', CWORD[c], CWORD[c].toLowerCase()); }
      if (o.dh) { if (last > o.dh + 100 && rc <= o.dh + 100) { mark('above'); ev('green', 'Callout', 'HUNDRED ABOVE', 'hundred above'); } if (last > o.dh && rc <= o.dh) { mark('min'); ev('amber', 'Callout', 'MINIMUM', 'minimum'); } }
    }
    if (rc !== null && last === null && mode === 'app' && t > 5 && !o.fault) { mark('c2500'); ev('green', 'Callout', CWORD[2500], 'two thousand five hundred'); }
    // Marken nach Ort
    if (mode !== 'terr') { if (d < 5.6) mark('ridge'); if (d < 2.5) mark('mast'); if (d < 3.4) mark('after'); if (d < 1.15) mark('valley'); if (d < 0.3) mark('raoa'); if (agl <= 200) mark('h200'); if (agl <= 100) mark('h100'); }
    last = rc;
    S.push([x, z, ft, 270, 0, pitch, kt, vs, ph, ra1 === null ? NONE : ra1, ra2 === null ? NONE : ra2, ret ? 1 : 0]);
    // Bewegung
    const v3 = -kt * KT * Math.tan(GPA * D2R) * 196.85; let vc = 0, acc = 0, nz = 0.08, pT = null;
  if (mode === 'lvl') { if (d < 0.1) tEnd = Math.min(tEnd, t + 3); pT = 2.4; }
    else if (mode === 'terr') {
      pT = 2; if (r0 !== null && v !== null && ph === 'level') { const cl = (r0 - v) / DT, s = cl > 5 ? v / cl : 99; if (P.look === undefined) { mark('look'); ev('green', 'Radio altimeter', 'The ground comes into range: 2,500 ft'); }
        if (s < 24 && cl > 40 && P.warn === undefined) { mark('warn'); tW = t; ev('amber', 'GPWS', 'TERRAIN, TERRAIN', 'terrain, terrain'); } if (P.warn !== undefined && (s < 17 || t > tW + 3) && P.pull === undefined) { mark('pull'); ev('red', 'GPWS', 'PULL UP', 'pull up'); } }
      if (P.pull !== undefined && t > P.pull + 1.5) { ph = 'ga'; if (tga === null) { tga = t; mark('ga'); } vc = 5200; nz = 0.55; pT = 17; acc = -0.5; tEnd = Math.min(tEnd, tga + 30); }
      r0 = v;
    } else if (ph === 'app') {
      const tgt = d > 8 ? (o.fault ? 160 : 180) : d > 5 ? 160 : 140; acc = clampN((ret ? 0 : tgt - kt) * 0.4, -0.75, 0.75);
      if (onPath(d) < ft + 60) { vc = v3 + (onPath(d) - ft) * 6; mark('gs'); }
      if (o.fault && P.fault !== undefined && t > P.fault + 1.5) { if (!ret) { ret = true; mark('ret'); ev('amber', 'Autothrottle', 'RETARD: thrust goes to idle'); } acc = -0.41; if (kt < 140 && P.slow === undefined) { mark('slow'); ev('amber', 'Speed', 'Below the approach speed, nose still rising'); } }
      if (o.fault && o.caught && kt < 138 && tga === null) { ph = 'ga'; tga = t; mark('ga'); ev('green', 'Crew', 'Autothrottle off, manual thrust, go around'); }
      if (o.fault && kt < SHAKER && tShk === null) { tShk = t; mark('shk'); ev('red', 'Stick shaker', 'Speed ' + Math.round(kt) + ' kt, close to the stall'); }
      if (tShk !== null && t > tShk + 1) { ph = 'ga'; tga = t; mark('ga'); ev('red', 'Crew', 'Nose down, full thrust at once'); }
      if (!o.fault && v !== null && v < 45) { ph = 'flare'; mark('flare'); ev('green', 'Flight mode', 'FLARE'); }
    }
    if (ph === 'flare') { nz = 0.11; vc = v3 * clampN((v + 6) / 52, 0.2, 1); acc = -0.9; if (agl < 11 && !ret) { ret = true; mark('ret'); } if (agl <= 0.3) { ph = 'roll'; mark('td'); ft = THR_FT; vs = 0; ev('green', 'Main wheels', 'Touchdown: 0 ft'); } }
    if (ph === 'roll') { acc = kt > 60 ? -3.4 : -1.8; vc = 0; vs = 0; ft = THR_FT; if (kt < 50) tEnd = Math.min(tEnd, t + 2); }
    if (ph === 'ga' && mode === 'app') { const u = t - tga; acc = kt < 150 ? 3.2 : 0; nz = 0.3; vc = tShk !== null && u < 5 ? -1500 : kt < 125 ? -200 : 2200; tEnd = Math.min(tEnd, tga + 32); ret = false; pT = tShk !== null && u < 5 ? -3 : kt < 125 ? 5 : 12; }
    kt = Math.max(30, kt + acc * DT); if (ph !== 'roll') { const m = nz * G0 * 196.85 * DT; vs += clampN(vc - vs, -m, m); ft = Math.max(gFt, ft + vs / 60 * DT); }
    const gam = Math.atan2(vs / 196.85, kt * KT) / D2R; if (pT === null) pT = ph === 'roll' ? Math.max(0, 4.6 - (t - P.td) * 1.1) : ph === 'flare' ? 5 : gam + aoa(kt); pitch += clampN(pT - pitch, -4 * DT, 4 * DT);
    x -= kt * KT / 1000 * DT;
  }
  mark('end'); return { mode, S, P, EV, o, end: (S.length - 1) * DT };
}
const raOf = v => (v > 5000 ? null : v);
function at(F, t) {
  const u = clampN(t / DT, 0, F.S.length - 1), i = Math.min(F.S.length - 2, Math.floor(u)), f = u - i, a = F.S[i], b = F.S[i + 1], r = {};
  KEYS_F.forEach((k, j) => { r[k] = a[j] + (b[j] - a[j]) * f; });
  const q = j => (a[j] > 5000 || b[j] > 5000 || Math.abs(a[j] - b[j]) > 150 ? raOf((f > 0.5 ? b : a)[j]) : a[j] + (b[j] - a[j]) * f);
  r.ph = (f > 0.5 ? b : a)[8]; r.ra1 = q(9); r.ra2 = q(10); r.ret = !!a[11]; r.d = r.x - THR27.x; r.nm = r.d / NMK; if (r.ph === 'roll') { const w = clampN((t - F.P.td) / 4, 0, 1); r.ra1 = r.ra2 = -2 * w; } return r;
}
// Radiohöhe entlang des Anflugs für die Grafik: [km vor der Schwelle, Höhe über der Schwelle, Radiohöhe, Boden über der Schwelle]
function profile(n, dMax, level) {
  const L = []; for (let i = 0; i <= n; i++) { const d = dMax * (1 - i / n), x = THR27.x + d, ft = level ? THR_FT + level : onPath(d), v = reading({ x, z: 0, ft, trk: 270, pitch: 3 }); L.push([d, ft - THR_FT, v, W.ground(x, 0) / FTK - THR_FT]); } return L;
}

/* ---------- Von Hand abfangen ---------- */
// 140 kt, 3° (rund 740 ft/min). Nach dem Ziehen geht die Sinkrate mit 2.4 s Zeitkonstante auf 60 ft/min zurück. Rechnet das Aufsetzen aus.
const FLARE = { vs0: -740, vs1: -60, T: 2.4 };
function flareStep(s, dt) { if (s.pull) s.vs += (FLARE.vs1 - s.vs) * Math.min(1, dt / FLARE.T); s.h += s.vs / 60 * dt; s.x -= 140 * KT / 1000 * dt; if (s.pull) s.fl += dt; return s; }
function flareFrom(h) { const s = { h, vs: FLARE.vs0, pull: h > 0, x: 0, fl: 0 }; for (let i = 0; i < 4000 && s.h > 0; i++) flareStep(s, 0.02); return { vs: -s.vs, t: s.fl, m: -s.x * 1000 }; }
function flareGrade(vs, m) {
  if (vs > 480) return [false, 'Hard landing.', 'You pulled too late. Start when you hear THIRTY.'];
  if (vs > 300) return [false, 'Firm landing.', 'A little too late. Pull just before THIRTY.'];
  if (m > 780) return [false, 'Long landing.', 'You pulled too early and floated along the runway.'];
  return [true, 'Good landing.', 'The rhythm of the callouts told you when to pull.'];
}

/* ---------- Übungsfragen ---------- */
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const fm = n => n.toLocaleString('en-US');
const QBANK = [
  ['sig', 'What does a radio altimeter measure?', ['The height above the ground directly below', 'The altitude above mean sea level', 'The height above the runway threshold', 'The distance to terrain ahead'], 'It looks down and times the echo from the surface.'],
  ['sig', 'In which band does a radio altimeter work?', ['SHF, 4,200 to 4,400 MHz', 'UHF, 329 to 335 MHz', 'SHF, 9,300 to 9,500 MHz', 'VHF, 108 to 118 MHz'], 'The band around 4,300 MHz is reserved for radio altimeters worldwide.'],
  ['sig', 'How does an FMCW radio altimeter find the height?', ['From the frequency difference between the sent wave and the echo', 'From the strength of the echo', 'From the Doppler shift of the echo', 'From the phase of two ground stations'], 'While the wave is on its way the transmitter frequency has moved on. The difference grows with height.'],
  ['sig', 'The aircraft descends. What happens to the frequency difference between transmitted and received signal?', ['It becomes smaller', 'It becomes larger', 'It stays constant', 'It changes sign'], 'Shorter way, less time, smaller difference.'],
  ['sig', 'Why does a radio altimeter use two antennas?', ['It sends and receives at the same time', 'One looks ahead, one looks down', 'One is for high, one for low heights', 'To measure drift'], 'A continuous wave never pauses to listen, so sending and receiving need separate antennas.'],
  ['sig', 'Which ground equipment does a radio altimeter need?', ['None', 'A transponder at the runway', 'The ILS glide path mast', 'A GBAS station'], 'It is self-contained. The ground only reflects.'],
  ['sig', 'Why must the beam of a radio altimeter be wide?', ['So that it still hits the ground below when the aircraft banks or pitches', 'To see obstacles ahead', 'To reach 40,000 ft', 'To measure wind'], 'The nearest point must stay inside the beam.'],
  ['use', 'What is the usual display range of a radio altimeter in an airliner?', ['Up to 2,500 ft', 'Up to 10,000 ft', 'Up to 500 ft', 'Up to 45,000 ft'], 'Above about 2,500 ft the display is blank.'],
  ['use', 'What does the radio altimeter show when the main wheels touch the runway?', ['0 ft', 'The height of the antennas above the ground', 'The aerodrome elevation', '50 ft'], 'Cable length, antenna height and landing attitude are compensated.'],
  ['use', 'Which minimum is flown with the radio altimeter?', ['The decision height of a CAT II approach', 'The decision altitude of a CAT I approach', 'The MDA of a VOR approach', 'The circling minimum'], 'DH with radio height for CAT II and III. CAT I uses the barometric DA.'],
  ['use', 'Which system does NOT need radio height?', ['The VOR receiver', 'The GPWS', 'The autoland system', 'TCAS'], 'GPWS, autoland and TCAS all use it close to the ground.'],
  ['use', 'What does TCAS do with radio height?', ['It inhibits certain RAs close to the ground', 'It measures the distance to the intruder', 'It selects the transponder code', 'It calculates closing speed'], 'For example no "descend" below about 1,100 ft and no RAs at all below about 1,000 ft.'],
  ['use', 'What usually starts the flare of an automatic landing?', ['Radio height', 'Barometric altitude', 'The DME distance', 'The outer marker'], 'At about 50 ft above the runway the ILS glide path is no longer precise enough.'],
  ['use', 'Which part of the GPWS looks ahead of the aircraft?', ['The forward-looking function with a terrain database and position', 'The radio altimeter', 'The pitot tube', 'The marker receiver'], 'The radio altimeter sees only what is below.'],
  ['ter', 'You fly level at 3,000 ft QNH over rising ground. What do you see?', ['Radio height decreases, altitude stays constant', 'Both decrease', 'Radio height stays constant, altitude decreases', 'Both stay constant'], 'The barometric altimeter does not know the ground.'],
  ['ter', 'Why is radio height not used for CAT I minima?', ['The terrain before the runway may be uneven', 'It works only below 100 ft', 'It needs an extra licence', 'It is too slow'], 'A valley or a hill under the approach would give a wrong picture of the height above the runway.'],
  ['ter', 'Why must the ground just before the threshold of a CAT II/III runway be level?', ['Autoland takes its radio height from there', 'For the rescue vehicles', 'So that the PAPI is visible', 'To drain the runway'], 'The radio altimeter operating area reaches at least 300 m before the threshold.'],
  ['ter', 'The aircraft crosses a dense forest in level flight over flat ground. What can happen?', ['The radio height drops to the height above the tree tops', 'The radio height rises', 'The altimeter fails', 'Nothing can change'], 'Dense crowns reflect the wave before it reaches the ground.'],
  ['ter', 'Over deep, dry snow on ice a radio altimeter may …', ['show more height than there is above the snow surface', 'always show zero', 'show less height than there is', 'show the altitude above sea level'], 'Dry snow lets part of the wave through, so the echo comes from deeper down.'],
  ['err', 'Radio altimeter 1 fails to −8 ft on the approach, and the autothrottle uses it. What can the autothrottle do?', ['Go to RETARD and reduce to idle', 'Add thrust for a go-around', 'Disconnect the ILS', 'Lower the flaps'], 'It believes the aircraft is about to touch down. That happened at Amsterdam in 2009.'],
  ['err', 'What is the best protection against a thrust reduction caused by a wrong radio height?', ['Read the flight mode annunciator and watch the speed', 'Switch off the transponder', 'Fly with the back course', 'Set QFE'], 'The mode RETARD is shown on the FMA long before the speed is low.'],
  ['err', 'Which signals can disturb a radio altimeter?', ['Strong 5G transmitters in the band next to it', 'NDB beacons', 'VHF voice radio', 'The magnetic compass'], 'Mobile networks near 3.7 to 4.2 GHz lie next to the band 4.2 to 4.4 GHz.'],
  ['err', 'What does the pilot see if the radio altimeter detects its own failure?', ['A flag or no digits', 'Always 0 ft', 'The barometric altitude instead', 'A green light'], 'A detected failure gives a flag. The dangerous case is a wrong but plausible reading.'],
  ['err', 'What happens in a very steep bank, for example 60°?', ['The reading becomes too large or disappears', 'The reading becomes zero', 'The reading is more precise', 'The frequency band changes'], 'The point directly below leaves the beam, so the way becomes longer.'],
];
const QTYPES = ['sig', 'use', 'ter', 'err', 'num'];
function shuffleQ(R, type, q, a, why) { const o = a.map((x, i) => [x, i]); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(x => x[0]), c: o.findIndex(x => x[1] === 0), why }; }
function numQ(R) {
  const k = Math.floor(R() * 4);
  if (k === 0) { const e = (3 + Math.floor(R() * 20)) * 100, a = e + 700 + Math.floor(R() * 13) * 100; return ['num', `The altimeter shows ${fm(a)} ft on QNH. The ground below is ${fm(e)} ft above sea level. What does the radio altimeter show?`, [`${fm(a - e)} ft`, `${fm(a)} ft`, `${fm(a + e)} ft`, `${fm(a - e + 200)} ft`], `${fm(a)} − ${fm(e)} = ${fm(a - e)} ft.`]; }
  if (k === 1) { const h = [500, 1000, 1500, 2000][Math.floor(R() * 4)], u = (h * 0.3048 * 2 / 299.8).toFixed(1); return ['num', `How long does the wave need down and back from ${fm(h)} ft?`, [`about ${u} microseconds`, `about ${u} milliseconds`, `about ${(u * 10).toFixed(0)} microseconds`, `about ${u} seconds`], `2 × ${Math.round(h * 0.3048)} m at 300 m per microsecond.`]; }
  if (k === 2) { const s = [20, 25, 40][Math.floor(R() * 3)], h = [100, 200, 500, 1000][Math.floor(R() * 4)]; return ['num', `A radio altimeter gives ${s} Hz of frequency difference per foot. It measures ${fm(s * h)} Hz. How high is the aircraft?`, [`${fm(h)} ft`, `${fm(h * 2)} ft`, `${fm(h / 2)} ft`, `${fm(h * 4)} ft`], `${fm(s * h)} / ${s} = ${fm(h)} ft.`]; }
  const v = (4 + Math.floor(R() * 9)) * 10, h = 200; return ['num', `You are ${h} ft above threshold elevation. The ground below lies ${v} ft lower than the threshold. What does the radio altimeter show?`, [`${h + v} ft`, `${h - v} ft`, `${h} ft`, `${h + 2 * v} ft`], `${h} + ${v} = ${h + v} ft. The valley makes the radio height larger.`];
}
function makeQuestion(R, type, last) {
  for (let i = 0; i < 40; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)], L = QBANK.filter(q => q[0] === ty), q = ty === 'num' ? numQ(R) : L[Math.floor(R() * L.length)]; if (q[1] !== last || i > 30) return shuffleQ(R, ...q); }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, THR_FT, THR27, RAOA, FM, tau, beat, beatToFt, tri, freqAt, W, echo, reading, rounded, usersAt, fly, at, onPath, profile, DT, SHAKER, HILL, flareFrom, flareGrade, QBANK, QTYPES, makeQuestion, rng };
