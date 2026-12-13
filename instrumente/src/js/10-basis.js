// Grundlagen: Hilfen, Zustand und die Rechnungen der drei Teile (Pitot-statisch, Kreisel, Kompass).
// Masse im Bild: 1 Einheit ≈ 10 cm (die Instrumente sind stark vergrössert). Y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const wrap360 = d => ((d % 360) + 360) % 360;
const wrap180 = d => ((d + 180) % 360 + 360) % 360 - 180;
const hdg = d => String(Math.round(wrap360(d)) % 360 || 360).padStart(3, '0') + '°';
const sgn = (v, unit) => (v > 0.5 ? '+' : v < -0.5 ? '−' : '') + fmt(Math.abs(v)) + (unit || '');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  mode: 'pitot', play: true, t: 0,
  fault: 'none',              // Pitot-statisch: none, pitotDrain, pitotAll, static, alt
  gy: 'rigid', spin: true, lat: 47,  // Kreisel
  cmp: 'turnN', hemi: 'N', mlat: 45, // Kompass
  labels: true, flow: true, view: 'all',
};

/* ---------- Normatmosphäre (ISA) ---------- */
const P0 = 1013.25;
const pOf = ft => P0 * Math.pow(1 - 6.8756e-6 * ft, 5.2559);      // hPa
const ftOf = p => (1 - Math.pow(p / P0, 1 / 5.2559)) / 6.8756e-6;  // Druckhöhe
const qOf = kt => 0.5 * 1.225 * Math.pow(kt * 0.51444, 2) / 100;   // Staudruck in hPa (inkompressibel, Meereshöhe: IAS)
const ktOf = q => Math.sqrt(Math.max(0, q) * 200 / 1.225) / 0.51444;

/* ---------- Pitot-statisch: Flug und Fehler ---------- */
// 0–15 s Reiseflug 4,000 ft / 140 kt · 15–55 s Steigflug 1,500 ft/min · 55–70 s gerade, beschleunigen auf 170 kt ·
// 70–110 s Sinkflug 1,500 ft/min · 110–125 s gerade, verzögern auf 140 kt. Der Fehler beginnt bei 10 s.
const PS = { T: 125, DT: 0.05, tF: 10, tauVsi: 5, cabin: 1.6 };
const PS_PHASES = [[0, 'Level at 4,000 ft, 140 kt'], [15, 'Climb at 1,500 ft/min'], [55, 'Level, speed up to 170 kt'], [70, 'Descend at 1,500 ft/min'], [110, 'Level, slow down to 140 kt']];
function psTruth(t) {
  const climb = clamp((t - 15) / 40, 0, 1) * 1000, desc = clamp((t - 70) / 40, 0, 1) * 1000;
  const kt = t < 55 ? 140 : t < 70 ? lerp(140, 170, smooth(t, 55, 68)) : t < 110 ? 170 : lerp(170, 140, smooth(t, 110, 123));
  return { h: 4000 + climb - desc, kt };
}
function psRun(fault) {
  const n = Math.round(PS.T / PS.DT), R = [], ev = [];
  let pt = 0, ps = 0, pc = 0, lastPs = 0, lastPt = 0, lastPc = 0;
  for (let i = 0; i <= n; i++) {
    const t = i * PS.DT, tr = psTruth(t), pA = pOf(tr.h), q = qOf(tr.kt), on = t >= PS.tF;
    let ptT = pA + q, psT = pA;
    if (i === 0) { pt = ptT; ps = psT; pc = psT; }
    // Pitotleitung
    if (on && fault === 'pitotDrain') pt += (ps - pt) * (1 - Math.exp(-PS.DT / 1.2));       // Luft entweicht durch das Wasserloch: Staudruck fällt auf den statischen Druck
    else if (on && fault === 'pitotAll') { /* eingeschlossen: bleibt */ }
    else pt = ptT;
    // statische Leitung
    if (on && fault === 'static') { /* eingeschlossen */ }
    else if (on && fault === 'alt') ps += (pA - PS.cabin - ps) * (1 - Math.exp(-PS.DT / 0.8)); // Kabine: etwas tieferer Druck (Sog am Rumpf)
    else ps = psT;
    // Variometer: Gehäuse über die Drossel (kalibriertes Leck)
    pc += (ps - pc) * (1 - Math.exp(-PS.DT / PS.tauVsi));
    const hInd = ftOf(ps), dPdh = (pOf(hInd + 50) - pOf(hInd - 50)) / 100; // hPa je ft (negativ)
    const vsInd = (pc - ps) / PS.tauVsi / -dPdh * 60;
    const ias = ktOf(pt - ps);
    R.push({ t, h: tr.h, vs: psTruthVs(t), kt: tr.kt, pt, ps, pc, hInd, vsInd, ias,
      dPt: i ? (pt - lastPt) / PS.DT : 0, dPs: i ? (ps - lastPs) / PS.DT : 0, dPc: i ? (pc - lastPc) / PS.DT : 0,
      eAsi: (pt - ps) / qOf(200), eAlt: (P0 - ps) / 120, eVsi: (ps - pc) / 1.2 });
    lastPt = pt; lastPs = ps; lastPc = pc;
  }
  for (const [t, txt] of PS_PHASES) ev.push({ t, k: 'phase', b: txt, s: psPhaseNote(fault, t) });
  if (fault !== 'none') ev.push({ t: PS.tF, k: 'fault', b: FAULTS[fault].ev, s: FAULTS[fault].evs });
  ev.sort((a, b) => a.t - b.t);
  return { R, ev, T: PS.T, fault };
}
function psTruthVs(t) { return 1500 * (smooth(t, 14, 16) - smooth(t, 54, 56) - smooth(t, 69, 71) + smooth(t, 109, 111)); }
const FAULTS = {
  none: { n: 'Nothing wrong', ev: '', evs: '' },
  pitotDrain: { n: 'Pitot tube iced, drain open', ev: 'Ice blocks the pitot tube, the drain hole stays open', evs: 'The air in the pitot line escapes through the drain hole: the airspeed drops to zero.' },
  pitotAll: { n: 'Pitot tube and drain blocked', ev: 'Ice blocks the pitot tube and the drain hole', evs: 'The pressure in the pitot line is trapped. The airspeed indicator now works like an altimeter.' },
  static: { n: 'Static port blocked', ev: 'The static port is blocked', evs: 'The static pressure is trapped: the altimeter freezes, the VSI goes to zero.' },
  alt: { n: 'Alternate static in the cabin', ev: 'Static port blocked, the pilot opens the alternate static', evs: 'The cabin pressure is a little lower than outside: the altimeter and the airspeed read high, the VSI jumps up for a moment.' },
};
function psPhaseNote(f, t) {
  const climb = t === 15, desc = t === 70, fast = t === 55, slow = t === 110;
  if (f === 'pitotDrain') return t >= 15 ? 'Airspeed stays at zero, altimeter and VSI are right.' : 'All three are right before the ice.';
  if (f === 'pitotAll') return climb ? 'Airspeed creeps up although the speed stays the same: it over-reads.' : fast ? 'The speed goes up, the airspeed needle does not move.' : desc ? 'Airspeed falls although we fly faster: it under-reads.' : slow ? 'The speed goes down, the airspeed needle does not move.' : 'All three are right before the ice.';
  if (f === 'static') return climb ? 'Altimeter stuck, VSI at zero, airspeed under-reads.' : fast ? 'Airspeed follows the speed change, but with the old error.' : desc ? 'Altimeter stuck, VSI at zero, airspeed over-reads.' : slow ? 'Back at 4,000 ft: the airspeed is right again.' : 'All three are right before the blockage.';
  if (f === 'alt') return climb ? 'All three follow again, the altimeter and airspeed slightly high.' : t === 0 ? 'All three are right before the blockage.' : 'The small error stays.';
  return climb ? 'The VSI follows after a few seconds of lag.' : desc ? 'The altimeter unwinds, the VSI shows the descent.' : fast ? 'Only the airspeed changes.' : slow ? 'Only the airspeed changes.' : 'All three instruments are right.';
}

/* ---------- Kreisel ---------- */
const GY = {
  rigid: { T: 24, n: 'Rigidity' }, prec: { T: 14, n: 'Precession' }, ai: { T: 32, n: 'Attitude indicator' },
  di: { T: 30, n: 'Heading indicator' }, turn: { T: 36, n: 'Turn indicator' }, earth: { T: 24, n: 'Earth rotation' },
};
// Lage des Flugzeugs (Grad) über die Zeit, für Lagekreisel und Kurskreisel
function aiAtt(t) {
  const bank = 30 * (smooth(t, 2, 5) - smooth(t, 10, 13)) - 30 * (smooth(t, 14, 17) - smooth(t, 21, 24));
  const pitch = 10 * (smooth(t, 24, 26) - smooth(t, 28, 30.5));
  return { bank, pitch };
}
// Kurskreisel: Rechtskurve von 000° bis 090°, dann Linkskurve zurück (im Modell 9°/s, damit es nicht zu lange dauert)
function diRate(t) { return 9 * (smooth(t, 2, 3.5) - smooth(t, 12, 13.5)) - 9 * (smooth(t, 15, 16.5) - smooth(t, 25, 26.5)); }
const DI_H = (() => { const a = [0]; for (let i = 1; i <= 30 * 20; i++) a.push(a[i - 1] + diRate((i - 0.5) / 20) / 20); return a; })();
function diHdg(t) { const k = clamp(t * 20, 0, DI_H.length - 1), i = Math.floor(k), u = k - i; return lerp(DI_H[i], DI_H[Math.min(i + 1, DI_H.length - 1)], u); }
function diBank(t) { return diRate(t) / 9 * 25; }
// Wendezeiger: gerade, Rate eins rechts (3°/s), Rate zwei rechts, Rate eins links
function turnRate(t) { return 3 * (smooth(t, 3, 5) - smooth(t, 11, 13)) + 6 * (smooth(t, 15, 17) - smooth(t, 23, 25)) - 3 * (smooth(t, 27, 29) - smooth(t, 33, 35)); }
// Erddrehung: 1 s im Modell = 1 Stunde. Scheinbares Wandern 15° × sin(Breite) je Stunde, im Norden liest der Kurskreisel weniger.
const earthDrift = (lat, h) => 15 * Math.sin(lat * DEG) * h;

/* ---------- Kompass ---------- */
// Inklination aus dem Dipolfeld: tan(I) = 2 tan(magnetische Breite). Zürich: etwa 63°.
const dipOf = mlat => Math.atan(2 * Math.tan(mlat * DEG)) / DEG;
const CMP = {
  turnN: { n: 'Turn through north', h0: 300, T: 48 }, turnS: { n: 'Turn through south', h0: 120, T: 48 },
  accE: { n: 'Speed up on east', h0: 90, T: 26 }, decE: { n: 'Slow down on east', h0: 90, T: 26 },
  accW: { n: 'Speed up on west', h0: 270, T: 26 }, accN: { n: 'Speed up on north', h0: 360, T: 26 },
};
// Flug: Rechtskurve mit Rate eins (3°/s, 40 s = 120°) bei 120 kt, oder Beschleunigen/Verzögern um etwa 0,1 g
const cmpRate = (id, t) => /^turn/.test(id) ? 3 * (smooth(t, 3, 5) - smooth(t, 43, 45)) : 0;
const cmpAcc = (id, t) => /^turn/.test(id) ? 0 : (id === 'decE' ? -1 : 1) * (smooth(t, 4, 5.5) - smooth(t, 16, 17.5));
// Pendelkompass: Die Beschleunigung lenkt den tief liegenden Schwerpunkt aus. Die senkrechte Feldkomponente Z dreht
// dann das Magnetsystem. Fehler ≈ −K × tan(I) × (Ostkomponente der Beschleunigung) / g; Flüssigkeit dämpft (Zeitkonstante 0,8 s).
function cmpRun(id, hemi, mlat) {
  const c = CMP[id], DT = 0.05, n = Math.round(c.T / DT), R = [], dip = dipOf(mlat) * (hemi === 'S' ? -1 : 1), K = 38, V = 61.7, G = 9.81;
  let err = 0, hd = c.h0;
  for (let i = 0; i <= n; i++) {
    const t = i * DT, r = cmpRate(id, t), aLong = cmpAcc(id, t), aLat = V * r * DEG, h = hd * DEG;
    // Beschleunigung nach Nord und Ost: längs (Kurs) und quer (zum Kurvenmittelpunkt, rechts = Kurs + 90°)
    const aN = aLong * Math.cos(h) - aLat * Math.sin(h), aE = aLong * Math.sin(h) + aLat * Math.cos(h);
    const target = clamp(-K * Math.tan(dip * DEG) * aE / G, -40, 40);
    err += (target - err) * (1 - Math.exp(-DT / 0.8));
    R.push({ t, hd: wrap360(hd), rate: r, bank: Math.atan(aLat / G) / DEG, aN, aE, aLong, aLat, err, ind: wrap360(hd + err) });
    hd += r * DT;
  }
  return { R, T: c.T, dip, id };
}
