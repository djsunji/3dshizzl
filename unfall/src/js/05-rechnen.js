// Rechenkern: Unfallflug (Anflug, Landung, Überrollen), Schall unter Wasser, Endlosspeicher, Staaten nach Annex 13, Einstufung.
// Ohne Browser prüfbar (../pruefen.js). Piste 09: Schwelle bei x = −1250 m, Ende bei x = +1250 m, Landung nach +x.
const UN = (function () {
  const DEG = Math.PI / 180, KT = 0.514444, FT = 0.3048;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Der Flug: vier Faktoren, jeder kann weg ---------- */
  const RWY = { x0: -1250, x1: 1250, len: 2500 }, PRE = 68, VAPP = 138, DT = 0.1;
  const FACT = [
    ['fast', 'Too fast', '152 kt instead of 138 kt over the threshold'],
    ['tail', 'Tailwind', '12 kt from behind on a wet runway'],
    ['long', 'Long flare', 'High over the threshold, then floating'],
    ['arm', 'Spoilers not armed', 'No automatic lift dumping, late autobrake'],
  ];
  // o: { fast, tail, long, arm } = Faktor vorhanden
  function fly(o) {
    const app = VAPP + (o.fast ? 14 : 0), wind = o.tail ? 12 : 0, gsA = (app + wind) * KT, vTd = (app - 9 + wind) * KT;
    const td = 450 + (o.fast ? 130 : 0) + (o.tail ? 100 : 0) + (o.long ? 300 : 0), xT = RWY.x0 + td, hThr = o.long ? 75 : 50;
    const x0 = RWY.x0 - gsA * PRE, hx = x => hThr * FT + (RWY.x0 - x) * Math.tan(3 * DEG);
    // Abfangen: von 40 ft bis zum Aufsetzen, Bahn als Hermite-Kurve
    const hF = Math.min(hThr * FT * 0.85, 40 * FT), xF = RWY.x0 + (hThr * FT - hF) / Math.tan(3 * DEG), LF = xT - xF;
    const hAt = x => { if (x <= xF) return hx(x); if (x >= xT) return 0; const u = (x - xF) / LF, m0 = -Math.tan(3 * DEG) * LF, m1 = -0.008 * LF, u2 = u * u, u3 = u2 * u; return Math.max(0, (2 * u3 - 3 * u2 + 1) * hF + (u3 - 2 * u2 + u) * Math.max(m0, -3 * hF) + (u3 - u2) * m1); };
    const dSp = o.arm ? 7 : 0.6, R = { o, app, wind, td, xT, D: [] };
    let x = x0, v = gsA, t = 0, tTd = null, tEnd = null, tStop = null, tThr = null, vEnd = 0, hP = hAt(x0), vsP = 0;
    for (let n = 0; n < 4000; n++) {
      const air = x < xT, off = x > RWY.x1; let a = 0, sp = 0, br = 0, rv = 0;
      if (air) { if (x > xF) a = -(gsA * gsA - vTd * vTd) / (2 * LF); }
      else { if (tTd === null) { tTd = t; } const s = t - tTd; sp = smooth(s, dSp, dSp + 1); rv = smooth(s, o.arm ? 6.5 : 2, o.arm ? 9 : 4.5) * (v > 36 ? 1 : 0.25); br = smooth(s, dSp + 0.8, dSp + 2.2); a = -(0.6 + 2.0 * br); if (off) a = -3.3; }
      if (tThr === null && x >= RWY.x0) tThr = t; if (off && tEnd === null) { tEnd = t; vEnd = v; }
      const h = hAt(x), vs = (h - hP) / DT; const stop = v <= 0.35 && !air; if (stop && tStop === null) tStop = t;
      const jolt = off && !stop ? 0.16 * Math.sin(t * 37) * Math.sin(t * 11.3) + (Math.abs(t - tEnd - 1.3) < 0.15 ? -0.45 : 0) : 0, bump = tTd !== null && t - tTd < 0.35 ? 0.42 * Math.sin((t - tTd) / 0.35 * Math.PI) : 0;
      const nz = 1 + (air && n ? clamp((vs - vsP) / DT / 9.81, -0.3, 0.4) : 0) + bump + jolt + (air ? 0.02 * Math.sin(t * 2.1) + 0.015 * Math.sin(t * 5.3) : 0);
      const pit = air ? lerp(2.2, o.long ? 5.2 : 4.6, smooth(x, xF - 40, xT)) + 0.25 * Math.sin(t * 0.9) : lerp(o.long ? 5.2 : 4.6, 0, smooth(t - tTd, 1.2, 4.6));
      const ias = Math.max(0, v / KT - wind);
      R.D.push({ t, x, h, ias: ias < 30 ? 0 : ias, gs: v / KT, ra: h / FT, nz, ax: (stop ? 0 : a) / 9.81, pit, n1: air ? (x > xF ? lerp(o.fast ? 34 : 47, 27, smooth(x, xF, xF + 160)) : (o.fast ? 34 : 47) + 3 * Math.sin(t * 0.7)) : stop || (tStop !== null) ? 20 : lerp(24, 71, rv), sp, br: tStop !== null ? 1 : br, rv, off: off ? 1 : 0 });
      hP = h; vsP = vs; t += DT; if (stop) v = 0; else { v = Math.max(0, v + a * DT); x += v * DT; }
      if (tStop !== null && t > tStop + 14) break;
    }
    R.D[0].nz = 1; const last = R.D[R.D.length - 1]; Object.assign(R, { tThr, tTd, tEnd, tStop, vEnd: vEnd / KT, xStop: last.x, over: last.x - RWY.x1, T: last.t, spT: tTd + dSp });
    R.at = q => { const i = clamp(q / DT, 0, R.D.length - 1.001), k = i | 0, u = i - k, a = R.D[k], b = R.D[k + 1], r = {}; for (const n in a) r[n] = lerp(a[n], b[n], u); return r; };
    return R;
  }
  const ACC = { fast: true, tail: true, long: true, arm: true };

  // Abschrift des Stimmenrekorders zum Unfallflug: [Sekunde, Quelle, Text]. Quellen: HOT-1/2 Bügelmikrofone, CAM Raummikrofon, RDO Funk
  function transcript(R) {
    const T = R.tThr, L = R.tTd, h = ft => R.D.find(d => d.ra <= ft).t;
    return [[h(985), 'CAM', 'ONE THOUSAND', 'Automatic call'], [h(985) + 3.2, 'HOT-2', 'Speed, plus fourteen.', 'First officer'], [h(985) + 6, 'HOT-1', 'Correcting.', 'Captain, flying'],
      [T - 47, 'RDO', 'Ready 731, wind 270 degrees 12 knots, runway 09 wet, cleared to land.', 'Tower'], [T - 40, 'RDO', 'Cleared to land runway 09, Ready 731.', 'First officer transmits'], [h(500), 'CAM', 'FIVE HUNDRED', 'Automatic call'], [h(500) + 2, 'HOT-2', 'Speed is still high. Landing checklist?', 'First officer'], [h(500) + 5.4, 'HOT-1', 'Later. It is coming back, we continue.', 'Captain, flying'],
      [h(100), 'CAM', 'ONE HUNDRED', 'Automatic call'], [T + 1.5, 'CAM', 'RETARD, RETARD', 'Automatic call'], [L, 'CAM', '(sound of touchdown)', 'Cockpit area microphone'], [L + 2.4, 'HOT-2', 'No spoilers!', 'First officer'], [L + 5.6, 'HOT-1', 'Reverse, full reverse.', 'Captain, flying'], [L + 9, 'HOT-2', 'Reverse green.', 'First officer'], [L + 13, 'HOT-2', 'Brakes, brakes, runway end!', 'First officer'],
      [R.tEnd + 0.3, 'CAM', '(sound of rumbling, impact)', 'Cockpit area microphone'], [R.tStop + 3, 'HOT-1', 'Attention crew, at stations.', 'Captain, public address']].sort((a, b) => a[0] - b[0]);
  }
  // Funkgespräche im FDR: Sendetaste VHF 1 gedrückt [von, bis]; nur eigene Sendungen
  const keying = R => [[R.tThr - 40, R.tThr - 36.2]];
  const SHIFT = 6.4;                                          // so weit läuft die CVR-Uhr der FDR-Uhr davon (s), Übung zum Abgleich

  /* ---------- Schall im Wasser ---------- */
  // Dämpfung nach Thorp (dB/km), f in kHz; Ausbreitung kugelförmig; hörbar bis 89,5 dB Verlust
  const thorp = f => { const q = f * f; return 0.11 * q / (1 + q) + 44 * q / (4100 + q) + 2.75e-4 * q + 0.003; };
  const loss = (f, r) => 20 * Math.log10(Math.max(1, r)) + thorp(f) * r / 1000;
  const FOM = 89.5;
  function range(f) { let a = 10, b = 60000; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (loss(f, m) < FOM) a = m; else b = m; } return a; }
  const SEA = { depth: 3900, bx: 2.6, bz: 1.15, hw: 7, hd: 4.5, legs: [-3.4, -2.0, -0.6, 0.8, 2.2, 3.6], v: 5.6 };   // Kilometer, v km/h
  const legLen = 2 * 6.2, turn = 1.4, LEGT = (legLen + turn) / SEA.v;
  // Ort des Schiffs nach h Stunden: Bahnen hin und her
  function ship(h) { const n = SEA.legs.length, T = LEGT * n, q = clamp(h, 0, T - 0.26), k = Math.min(n - 1, Math.floor(q / LEGT)), s = (q - k * LEGT) * SEA.v, dir = k % 2 ? -1 : 1; if (s <= legLen || k === n - 1) return { x: dir * (-6.2 + Math.min(s, legLen)), z: SEA.legs[k], dir, k, turn: 0 }; const u = (s - legLen) / turn; return { x: dir * (6.2 + 0.35 * Math.sin(u * Math.PI)), z: lerp(SEA.legs[k], SEA.legs[k + 1], u), dir, k, turn: u }; }
  const SHIPT = LEGT * SEA.legs.length - 0.3;
  // Abstand Horchgerät – Sender in Metern; dep = Tiefe des Geräts (m)
  function slant(h, dep) { const p = ship(h); return Math.hypot(p.x * 1000 - SEA.bx * 1000, p.z * 1000 - SEA.bz * 1000, SEA.depth - dep); }
  const alive = (day, bat) => day <= bat;
  function heard(h, o) { return alive(o.day, o.bat) && slant(h, o.dep) < range(o.f); }
  function firstHeard(o) { for (let h = 0; h <= SHIPT; h += 0.02) if (heard(h, o)) return h; return null; }

  /* ---------- Endlosspeicher ---------- */
  // cap: Speicherdauer (h), after: Stunden, die der Rekorder nach dem Ereignis noch weiterläuft; Ereignis dauert 10 min
  const kept = (cap, after) => clamp((cap - after) / (1 / 6), 0, 1);

  /* ---------- Staaten ---------- */
  const ST = {
    PT: { n: 'Portugal', a: 'GPIAAF', la: 40.6, lo: -8.0 }, ES: { n: 'Spain', a: 'CIAIAC', la: 40.4, lo: -3.7 }, FR: { n: 'France', a: 'BEA', la: 47.2, lo: 2.2 },
    DE: { n: 'Germany', a: 'BFU', la: 49.3, lo: 9.6 }, CH: { n: 'Switzerland', a: 'STSB', la: 46.9, lo: 8.0 }, SEA: { n: 'High seas', a: '', la: 45.6, lo: -8.6 },
  };
  const ROLE = { occ: ['State of Occurrence', '#d6246e'], reg: ['State of Registry', '#1d6fe0'], op: ['State of the Operator', '#0fa38f'], des: ['State of Design', '#e8890c'], man: ['State of Manufacture', '#7c3aed'] };
  const CASES = {
    abroad: { n: 'Accident abroad', s: 'Runway overrun in Portugal', occ: 'PT', reg: 'ES', op: 'CH', des: 'FR', man: 'DE' },
    sea: { n: 'On the high seas', s: 'Beyond every territory', occ: 'SEA', reg: 'ES', op: 'CH', des: 'FR', man: 'DE' },
    home: { n: 'Accident at home', s: 'Swiss aircraft in Switzerland', occ: 'CH', reg: 'CH', op: 'CH', des: 'FR', man: 'DE' },
  };
  // Wer eröffnet die Untersuchung? Occurrence, ausserhalb jedes Staatsgebiets der Registerstaat
  const leader = c => CASES[c].occ === 'SEA' ? CASES[c].reg : CASES[c].occ;
  const rolesOf = (c, id) => Object.keys(ROLE).filter(r => CASES[c][r] === id);
  const notified = c => [...new Set(['reg', 'op', 'des', 'man'].map(r => CASES[c][r]))].filter(s => s !== leader(c));

  /* ---------- Einstufung ---------- */
  // k: 'acc' Unfall, 'ser' schwere Störung, 'inc' Störung, 'none' nichts davon
  const EV = [
    ['Runway overrun, nose gear collapsed, nobody hurt', 'acc', 'Structural damage that needs major repair makes it an accident, even without injuries.'],
    ['Passenger breaks an ankle in turbulence', 'acc', 'A fracture is a serious injury. Only simple fractures of fingers, toes or nose do not count.'],
    ['Two airliners miss each other only because of an avoidance manoeuvre', 'ser', 'A near collision that needs an avoidance manoeuvre is a classic serious incident.'],
    ['Engine shut down in flight after a surge, normal landing', 'inc', 'Damage limited to a single engine is excluded from the definition of an accident.'],
    ['Smoke in the cabin, put out with an extinguisher', 'ser', 'Fire or smoke in the cabin counts as a serious incident, even if it was put out.'],
    ['Passenger dies of a heart attack during the cruise', 'none', 'Injuries from natural causes are excluded.'],
    ['Aircraft missing over the ocean, search ended', 'acc', 'A missing or completely inaccessible aircraft is an accident.'],
    ['Ground handler hit by a detached panel, in hospital for 3 days', 'acc', 'Direct contact with a part of the aircraft and more than 48 hours in hospital.'],
    ['Bird strike, dent in the radome, aircraft still airworthy', 'inc', 'Small dents and holes in the radome from birds or hail are excluded.'],
    ['Both pilots without oxygen for a short time, one incapacitated', 'ser', 'Flight crew incapacitation in flight has a high probability of an accident.'],
    ['Take-off from a closed runway, no contact', 'ser', 'Take-off from a closed or engaged runway is on the list of serious incidents.'],
    ['Stowaway found dead in the landing gear bay', 'none', 'Stowaways hiding outside the areas for passengers and crew are excluded.'],
  ];
  const KIND = { acc: 'Accident', ser: 'Serious incident', inc: 'Incident', none: 'None of these' };
  const serious = o => o.hosp > 48 && o.start <= 7;           // Spital länger als 48 h, Beginn innerhalb von 7 Tagen
  const fatal = days => days <= 30;

  /* ---------- Fristen ---------- */
  const TIME = [[0, 'Notification', 'Without delay, by the quickest means'], [30, 'Preliminary report', 'Within 30 days'], [270, 'Draft final report', 'To the states involved for comment'], [365, 'Final report', 'If possible within 12 months'], [455, 'Reply to recommendations', 'Within 90 days of the letter']];

  /* ---------- Prüfungen des Speichers (ED-112A) ---------- */
  const TESTS = {
    shock: ['Impact shock', '3,400 g', 'for 6.5 milliseconds'], pin: ['Penetration', '227 kg', 'dropped from 3 m on a 6.35 mm point'], crush: ['Static crush', '22.7 kN', 'on every axis for 5 minutes'],
    fire: ['Fire', '1,100 °C', 'for 60 minutes, then 260 °C for 10 hours'], deep: ['Deep sea', '6,000 m', 'pressure, and 30 days in sea water'],
  };
  return { DEG, KT, FT, clamp, lerp, smooth, RWY, PRE, VAPP, FACT, fly, ACC, transcript, keying, SHIFT, thorp, loss, range, SEA, ship, SHIPT, slant, heard, firstHeard, alive, kept, ST, ROLE, CASES, leader, rolesOf, notified, EV, KIND, serious, fatal, TIME, TESTS };
})();
if (typeof module !== 'undefined') module.exports = UN;
