// Rechenkern ohne Bild: Einheiten, Normatmosphäre, Kurven, Werte aus PANS-OPS (ICAO Doc 8168), Einflugverfahren
// in die Warteschleife und der Flug in der Warteschleife mit Wind. Läuft auch mit node (siehe ../pruefen.js).
// Längen in km, Zeiten in s, Winkel im Bogenmass; Kurse rechtweisend, 0 = Nord, im Uhrzeigersinn.
const DEG = Math.PI / 180, FT = 0.0003048, NM = 1.852, KT = NM / 3600, FPM = FT / 60, G0 = 0.00980665; // G0 in km/s²
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pos2 = a => { a %= 2 * Math.PI; return a < 0 ? a + 2 * Math.PI : a; }; // auf 0 … 2π
const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; }; // auf −π … π
const brg = a => ((a / DEG) % 360 + 360) % 360; // Bogenmass → 0 … 360°
const d3 = a => String(Math.round(brg(a)) % 360 || 360).padStart(3, '0') + '°'; // «042°», Nord als «360°»
const ftOf = km => km / FT;
const ft = f => f * FT;
const up100 = km => ft(Math.ceil(ftOf(km) / 100 - 1e-9) * 100); // auf die nächsten 100 ft aufrunden
const up10 = km => ft(Math.ceil(ftOf(km) / 10 - 1e-9) * 10);

/* ---------- Normatmosphäre ---------- */
function isaSigma(hKm) { const T = 288.15 - 6.5 * Math.min(hKm, 11); return Math.pow(T / 288.15, 4.2559); } // Dichteverhältnis
const tasOf = (ias, hKm) => ias / Math.sqrt(isaSigma(hKm)); // ohne Kompressibilität: für diese Höhen genau genug

/* ---------- Kurven: 25° Querneigung oder Standardkurve (3°/s), je nachdem, was weniger Querneigung braucht ---------- */
const turnRate = tasKt => Math.min(3 * DEG, G0 * Math.tan(25 * DEG) / (tasKt * KT)); // rad/s
const turnRadius = tasKt => tasKt * KT / turnRate(tasKt); // km
const bankFor = tasKt => Math.atan(turnRate(tasKt) * tasKt * KT / G0); // rad

/* ---------- PANS-OPS (ICAO Doc 8168), die Werte der Prüfung ---------- */
const MOC = { arr: ft(984), ini: ft(984), int: ft(492), fafNpa: ft(246), noFaf: ft(295), maInt: ft(98), maFin: ft(164), hold: ft(984), msa: ft(1000), turnDep: ft(295) };
// Höchstgeschwindigkeit in der Warteschleife (ICAO): bis 14 000 ft 230 kt, bis FL200 240 kt, bis FL340 265 kt, darüber M0.83
const HOLD_SPD = [[14000, '230 kt'], [20000, '240 kt'], [34000, '265 kt'], [Infinity, 'M0.83']];
const holdLimit = hFt => HOLD_SPD.find(r => hFt <= r[0])[1];
const holdLegT = hFt => hFt <= 14000 ? 60 : 90; // Dauer des Anflugschenkels (inbound leg)
const DEP = { ois: 0.025, moc: 0.008, pdg: 0.033, der: ft(16), turnH: ft(394), splay: 15 * DEG, half0: 0.15, closeIn: ft(200) };

/* ---------- Einflugverfahren (Sektoren, ICAO): je nach Steuerkurs beim Erreichen des Funkfeuers ---------- */
// Rechtskurven: Kurs (hdg) relativ zum Abflugkurs (outbound): −70 … 0° offset (Sektor 2), 0 … 110° parallel (Sektor 1),
// sonst direct (Sektor 3). Linkskurven gespiegelt. An den Grenzen gilt eine Toleranz von ±5°.
function holdRel(hdg, inb, right) { return wrap(hdg - (inb + Math.PI)) / DEG * (right ? 1 : -1); }
function holdEntry(hdg, inb, right) {
  const d = holdRel(hdg, inb, right);
  return d >= -70 && d <= 0 ? 'offset' : d > 0 && d <= 110 ? 'parallel' : 'direct';
}
const ENTRY = {
  direct: { name: 'Direct entry', sec: 'Sector 3' },
  parallel: { name: 'Parallel entry', sec: 'Sector 1' },
  offset: { name: 'Offset (teardrop) entry', sec: 'Sector 2' },
};

/* ---------- Flug in der Warteschleife ---------- */
// o: { fx, fn (Funkfeuer, km), inb (Anflugkurs, rad), right, tas (kt), wFrom (rad), wKt, corr (Windkorrektur), legT (s),
//      arr (Kurs zum Funkfeuer beim Ankommen, rad), laps (ganze Runden nach dem Einflug), dt, name (Funkfeuer) }
// Ergebnis: { pts: [{ t, x, n, hd, ph }], ev: [{ t, k, txt, c }], entry, outT, inbT: [Dauer der Anflugschenkel], tEnd }
function holdSim(o) {
  const r = o.right ? 1 : -1, V = o.tas * KT, dt = o.dt || 0.1, F = o.name || 'the fix';
  const w = [-Math.sin(o.wFrom) * o.wKt * KT, -Math.cos(o.wFrom) * o.wKt * KT];
  const om = turnRate(o.tas), c = o.inb, co = wrap(c + Math.PI);
  const wperp = trk => w[0] * Math.cos(trk) - w[1] * Math.sin(trk); // Wind von links nach rechts zur Bahn
  const hdgFor = trk => trk - Math.asin(clamp(wperp(trk) / V, -0.9, 0.9)); // Steuerkurs für diese Bahn über Grund
  const hOut = o.corr ? co - 3 * Math.asin(clamp(wperp(co) / V, -0.3, 0.3)) : co; // dreifacher Abdrift auf dem Abflugschenkel
  const ux = Math.sin(c), un = Math.cos(c);
  const turnSide = r > 0 ? 'right' : 'left', otherSide = r > 0 ? 'left' : 'right';
  // Bahn entlang der Linie durch das Funkfeuer mit Kurs k halten (Abweichung rechts positiv), höchstens 45° Anschneiden
  function steerHdg(x, n, k) {
    const e = (x - o.fx) * Math.cos(k) - (n - o.fn) * Math.sin(k);
    return hdgFor(k - clamp(Math.atan(e / 1.2), -45 * DEG, 45 * DEG));
  }
  // nur der Abflugschenkel ohne Einflug: wie lange dauert der Anflugschenkel bei einer Abflugzeit tOut?
  function patternInbound(tOut) {
    let x = o.fx, n = o.fn, h = hdgFor(c), ph = 'turnOut', tm = -1, turned = 0, tIn = 0, t = 0;
    const need = pos2(r * (hOut - h));
    for (let k = 0; k < 6000; k++) {
      t += dt;
      if (ph === 'turnOut') { if (turned + om * dt >= need) { h = hOut; ph = 'out'; } else { h += r * om * dt; turned += om * dt; } }
      else if (ph === 'out') { if (tm < 0 && (x - o.fx) * Math.sin(co) + (n - o.fn) * Math.cos(co) >= 0) tm = 0; if (tm >= 0) tm += dt; if (tm >= tOut) { ph = 'inTurn'; turned = 0; } }
      else if (ph === 'inTurn') { const want = steerHdg(x, n, c); if (turned > 90 * DEG && Math.abs(wrap(want - h)) < 3 * DEG) { ph = 'inb'; tIn = t; } else { h += r * om * dt; turned += om * dt; } }
      else { const want = steerHdg(x, n, c); h += clamp(0.8 * wrap(want - h), -om, om) * dt; if ((x - o.fx) * ux + (n - o.fn) * un >= 0) return t - tIn; }
      x += (Math.sin(h) * V + w[0]) * dt; n += (Math.cos(h) * V + w[1]) * dt;
    }
    return 0;
  }
  // Abflugzeit: ohne Windkorrektur immer legT; mit Korrektur so, dass der Anflugschenkel legT dauert
  let outT = o.legT;
  if (o.corr && o.wKt > 0) {
    let a = 5, b = o.legT * 3;
    for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (patternInbound(m) < o.legT) a = m; else b = m; }
    outT = (a + b) / 2;
  }
  const entry = holdEntry(o.arr, c, o.right);
  const R = { pts: [], ev: [], entry, outT, inbT: [], hOut, w, V, om };
  const ev = (t, k, txt, cl, x) => R.ev.push(Object.assign({ t, k, txt, c: cl || 'info' }, x));
  // Anflug zum Funkfeuer: 80 s vorher, auf der Bahn arr
  const lead = Math.max(80, 2.2 * Math.PI / om * 0.25);
  let x = o.fx - Math.sin(o.arr) * V * lead, n = o.fn - Math.cos(o.arr) * V * lead, h = hdgFor(o.arr);
  let ph = 'arr', tm = -1, turned = 0, need = 0, tIn = 0, laps = 0, tEnd = Infinity, lastQ = -1;
  const toOut = () => { ph = 'turnOut'; turned = 0; tm = -1; need = pos2(r * (hOut - h)); };
  const passed = (k) => (x - o.fx) * Math.sin(k) + (n - o.fn) * Math.cos(k);
  const outTxt = () => `${o.corr && Math.abs(wrap(hOut - co)) > 0.5 * DEG ? 'heading ' + d3(hOut) + ' (three times the drift)' : 'heading ' + d3(hOut)}`;
  const tTxt = s => { const m = Math.floor(s / 60), q = Math.round(s - m * 60); return q === 60 ? (m + 1) + ' min' : m ? m + ' min' + (q ? ' ' + q + ' s' : '') : q + ' s'; };
  const legTxt = tTxt(o.legT);
  for (let k = 0, t = 0; t < tEnd && k < 20000; k++, t += dt) {
    R.pts.push({ t, x, n, hd: h, ph, tm: ph === 'out' || ph === 'pOut' || ph === 'oOut' ? Math.max(0, tm) : -1 });
    if (ph === 'arr') {
      h += clamp(0.8 * wrap(steerHdg(x, n, o.arr) - h), -om, om) * dt;
      if (passed(o.arr) >= 0) {
        if (entry === 'direct') { toOut(); ev(t, 'fix', `Over ${F}: direct entry`, 'good', { s: `Turn ${turnSide} onto the outbound leg, ${outTxt()}` }); }
        else if (entry === 'parallel') { ph = 'pTurn'; ev(t, 'fix', `Over ${F}: parallel entry`, 'good', { s: `Turn ${otherSide} onto ${d3(o.corr ? hdgFor(co) : co)}, parallel to the inbound track on the non-holding side` }); }
        else { ph = 'oTurn'; ev(t, 'fix', `Over ${F}: offset entry`, 'good', { s: `Turn onto a track 30° into the holding side: ${d3(co - r * 30 * DEG)}` }); }
        if (entry !== 'direct') tm = 0;
      }
    } else if (ph === 'pTurn' || ph === 'oTurn') {
      const trk = ph === 'pTurn' ? co : co - r * 30 * DEG, want = o.corr ? hdgFor(trk) : trk;
      const dir = ph === 'pTurn' ? -r : Math.sign(wrap(want - h)) || 1, d = wrap(want - h) * dir;
      if (d <= om * dt || d > 300 * DEG) { h = want; ph = ph === 'pTurn' ? 'pOut' : 'oOut'; if (ph === 'pOut') tm = 0; } else h += dir * om * dt;
      tm += dt;
    } else if (ph === 'pOut' || ph === 'oOut') {
      const trk = ph === 'pOut' ? co : co - r * 30 * DEG; if (o.corr) h = hdgFor(trk);
      tm += dt;
      if (tm >= o.legT) {
        if (ph === 'pOut') { ph = 'pBack'; ev(t, 'pb', `${legTxt}: turn ${otherSide} into the holding side`, 'info', { s: 'More than 180°, to intercept the inbound track or return to the fix' }); }
        else { ph = 'inTurn'; turned = 0; ev(t, 'ob', `${legTxt}: turn ${turnSide} to intercept the inbound track`, 'info', { s: 'Inbound ' + d3(c) }); }
      }
    } else if (ph === 'pBack') {
      const want = c + r * 45 * DEG, d = wrap(want - h) * -r;
      if (d <= om * dt || d > 330 * DEG) { h = want; ph = 'inb'; tIn = t; ev(t, 'icp', 'Intercept the inbound track', 'info', { s: 'Back to the fix, then turn ' + turnSide + ' into the pattern' }); } else h -= r * om * dt;
    } else if (ph === 'turnOut') {
      if (turned + om * dt >= need) { h = hOut; ph = 'out'; if (tm < 0 && passed(co) >= 0) { tm = 0; ev(t, 'abm', 'Wings level, already abeam: start the clock', 'info', { s: 'Outbound ' + tTxt(outT) }); } }
      else { h += r * om * dt; turned += om * dt; }
    } else if (ph === 'out') {
      if (tm < 0 && passed(co) >= 0) { tm = 0; ev(t, 'abm', `Abeam ${F}: start the clock`, 'info', { s: 'Outbound ' + tTxt(outT) + (Math.abs(outT - o.legT) > 1 ? ' (corrected for the wind)' : '') }); }
      if (tm >= 0) tm += dt;
      if (tm >= outT) { ph = 'inTurn'; turned = 0; ev(t, 'ob', `${tTxt(outT)} outbound: turn ${turnSide} inbound`, 'info', { s: 'Inbound ' + d3(c) }); }
    } else if (ph === 'inTurn') {
      const want = steerHdg(x, n, c);
      if (turned > 90 * DEG && Math.abs(wrap(want - h)) < 3 * DEG) { ph = 'inb'; tIn = t; } else { h += r * om * dt; turned += om * dt; }
    } else if (ph === 'inb') {
      h += clamp(0.8 * wrap(steerHdg(x, n, c) - h), -om, om) * dt;
      const q = passed(c);
      if (q >= 0 && lastQ < 0) {
        R.inbT.push(t - tIn);
        laps++;
        if (laps > o.laps) { tEnd = t + 8; ph = 'done'; ev(t, 'fix', `Over ${F}`, 'good', { s: 'Inbound leg ' + tTxt(t - tIn) }); }
        else { toOut(); ev(t, 'fix', `Over ${F}: turn ${turnSide} outbound`, 'good', { s: (laps > 1 ? 'Inbound leg ' + tTxt(t - tIn) + ' · ' : '') + outTxt() }); }
      }
      lastQ = q;
    } else if (ph === 'done') {
      h += clamp(0.8 * wrap(steerHdg(x, n, c) - h), -om, om) * dt;
    }
    if (ph !== 'inb') lastQ = -1;
    x += (Math.sin(h) * V + w[0]) * dt; n += (Math.cos(h) * V + w[1]) * dt;
  }
  R.tEnd = R.pts[R.pts.length - 1].t;
  return R;
}
