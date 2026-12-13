// TCAS II 7.1 im Kleinen: Bereichstest und Höhentest mit Tau (Sekunden bis zur Begegnung), Verkehrshinweis (TA),
// Ausweichanweisung (RA) mit Abstimmung zwischen zwei TCAS über Mode S, Verstärkung, Umkehr und «Clear of conflict»,
// dazu die Reaktion der Besatzungen (erste RA: 5 s, 0.25 g, 1500 ft/min; Verstärkung und Umkehr: 2.5 s, 0.35 g).
// Die ganze Begegnung wird im Voraus gerechnet (Zeitschritt 0.1 s): so kann man in der Zeit vor- und zurückspringen.
const DT = 0.1;
const RA_TXT = {
  climb: 'CLIMB, CLIMB', descend: 'DESCEND, DESCEND', incclimb: 'INCREASE CLIMB, INCREASE CLIMB', incdescend: 'INCREASE DESCENT, INCREASE DESCENT',
  revclimb: 'CLIMB, CLIMB NOW', revdescend: 'DESCEND, DESCEND NOW',
};
const raKey = (kind, s) => (kind || '') + (s > 0 ? 'climb' : 'descend');
const raShort = q => !q ? '' : (q.kind === 'inc' ? 'Increase ' + (q.s > 0 ? 'climb' : 'descent') : q.kind === 'rev' ? (q.s > 0 ? 'Climb now' : 'Descend now') : q.s > 0 ? 'Climb' : 'Descend');
// so weit kommt ein Flugzeug in tc Sekunden, wenn die Besatzung nach d Sekunden mit der Beschleunigung a auf vt geht (km)
function respDisp(tc, d, a, vt) {
  if (tc <= d) return 0;
  const tr = vt / a, u = tc - d;
  return u <= tr ? 0.5 * a * u * u : 0.5 * a * tr * tr + vt * (u - tr);
}
// ein Zeitschritt der Besatzung: Steigrate v mit höchstens acc (km/s²) zum Ziel vt
const toward = (v, vt, acc) => v + clamp(vt - v, -acc * DT, acc * DT);
// Höhe halten oder anfliegen: Ziel-Steigrate, höchstens 1500 ft/min
const capture = (h, hold) => clamp((hold - h) / 12, -1500 * FPM, 1500 * FPM);

function tcasRun(intrId, resp) {
  const I = INTR[intrId], Vo = ENC.kt * KT, Vi = I.kt * KT, N = Math.round(ENC.T / DT);
  const acc1 = 0.25 * G0, acc2 = 0.35 * G0, v15 = 1500 * FPM, v25 = 2500 * FPM;
  const R = { sc: 'tcas', T: ENC.T, own: [], it: [], st: [], ev: [], I, resp, intr: intrId };
  let ho = ENC.h, vo = 0, hi = ENC.h, vi = 0;
  let ta = false, ra = null, ira = null, coc = -1, atcT = -1;
  let oHold = ENC.h; const iHold = ENC.h;
  const ev = (t, k, txt, c, o) => R.ev.push(Object.assign({ t, k, txt, c }, o));
  for (let k = 0; k <= N; k++) {
    const t = k * DT;
    const xo = ENC.x + (t - ENC.tC) * Vo, no = ENC.n, xi = ENC.x - (t - ENC.tC) * Vi, ni = ENC.n - ENC.off;
    const dx = xi - xo, dn = ni - no, r = Math.hypot(dx, dn), clos = dx * (Vi + Vo) / r; // clos > 0: sie kommen sich näher
    const a = hi - ho, adot = vi - vo;
    const L = slOf(ftOf(ho), ftOf(ho - terrKm(xo, no))), tTA = L[1], tRA = L[2], dTA = L[3] * NM, dRA = L[4] * NM, zTA = ft(L[5]), zRA = ft(L[6]), alim = ft(L[7]);
    const rng = (tau, d) => r < d || (clos > 0 && (r * r - d * d) / (r * clos) < tau);
    const vert = (tau, z) => Math.abs(a) < z || (a * adot < 0 && Math.abs(a) / Math.abs(adot) < tau);
    const tc = clos > 0 ? r / clos : 0;
    // getrennt bei der Begegnung, wenn beide so weiterfliegen (positiv: wir oben)
    const proj = () => (ho + vo * tc) - (hi + vi * tc);
    if (I.xp) {
      const div = clos <= 0;
      if (!ta && coc < 0 && !div && rng(tTA, dTA) && (!I.alt || vert(tTA, zTA))) { ta = true; ev(t, 'ta', 'TRAFFIC, TRAFFIC', 'amber'); }
      if (ta && div && r > dTA) ta = false;
      if (!ra && coc < 0 && I.alt && tRA > 0 && !div && rng(tRA, dRA) && vert(tRA, zRA)) {
        // Richtung: die mit dem grösseren Abstand bei der Begegnung; bei Gleichstand steigen wir (die Abstimmung legt das fest)
        const d = respDisp(tc, 5, acc1, v15), up = proj() + d, dn2 = proj() - d;
        const s = Math.abs(up) >= Math.abs(dn2) ? 1 : -1;
        ra = { s, kind: '', t0: t, go: t + 5 };
        ev(t, 'ra', RA_TXT[raKey('', s)], 'red');
        if (I.tcas) { ira = { s: -s, kind: '', t0: t, go: t + 5 }; ev(t, 'ira', RA_TXT[raKey('', -s)], 'red', { who: 'i' }); }
        if (resp === 'atc') { atcT = t + 1; oHold = ENC.h - ft(1000); ev(atcT, 'atc', 'Descend immediately to 6,000 ft', 'atc'); }
      }
      if (ra) {
        const tin = t - ra.t0;
        // Umkehr (neu in 7.1): beide fliegen in dieselbe Richtung und der Abstand reicht nicht
        if (I.tcas && ira && ra.kind !== 'rev' && tin > 7 && vo * ra.s < -300 * FPM && vi * ira.s > 300 * FPM && Math.abs(proj()) < alim) {
          ra = { s: -ra.s, kind: 'rev', t0: t, go: t + 2.5 }; ira = { s: -ira.s, kind: 'rev', t0: t, go: t + 2.5 };
          ev(t, 'rev', RA_TXT[raKey('rev', ra.s)], 'red'); ev(t, 'irev', RA_TXT[raKey('rev', ira.s)], 'red', { who: 'i' });
        }
        // Verstärkung: unsere Besatzung kommt nicht auf genug Abstand
        else if (!ra.kind && t > ra.go + 3 && tc > 4 && ra.s * proj() < alim && !(I.tcas && resp === 'atc')) {
          ra = { s: ra.s, kind: 'inc', t0: t, go: t + 2.5 }; ev(t, 'inc', RA_TXT[raKey('inc', ra.s)], 'red');
        }
        if (clos <= 0 && r > dRA) {
          coc = t; ra = null; ira = null; ev(t, 'coc', 'CLEAR OF CONFLICT', 'green');
          if (I.tcas) ev(t, 'icoc', 'CLEAR OF CONFLICT', 'green', { who: 'i' });
        }
      }
    }
    if (Math.abs(t - ENC.tC) < DT / 2) R.cpa = { t, dh: Math.abs(hi - ho), dr: r, own: { x: xo, n: no, h: ho }, it: { x: xi, n: ni, h: hi } };
    R.own.push({ x: xo, n: no, h: ho, v: vo, hd: 90 * DEG, gs: ENC.kt });
    R.it.push({ x: xi, n: ni, h: hi, v: vi, hd: 270 * DEG, gs: I.kt });
    R.st.push({ ta, ra: ra ? { s: ra.s, kind: ra.kind } : null, ira: ira ? { s: ira.s, kind: ira.kind } : null, coc: coc >= 0, sl: L[0], r, a: hi - ho });
    // Besatzungen
    let vt = 0, ac = acc1;
    if (resp === 'follow' && ra) { vt = t >= ra.go ? ra.s * (ra.kind === 'inc' ? v25 : v15) : vo; ac = ra.kind ? acc2 : acc1; }
    else if (resp === 'atc' && atcT >= 0) { vt = t >= atcT + 2 ? (coc >= 0 ? capture(ho, oHold) : Math.min(-v15, capture(ho, oHold))) : vo; }
    else if (coc >= 0 || resp !== 'follow') vt = capture(ho, oHold);
    vo = toward(vo, vt, ac); ho += vo * DT;
    let wt = 0, wa = acc1;
    if (ira) { wt = t >= ira.go ? ira.s * (ira.kind === 'inc' ? v25 : v15) : vi; wa = ira.kind ? acc2 : acc1; }
    else wt = capture(hi, iHold);
    vi = toward(vi, wt, wa); hi += vi * DT;
  }
  R.ev.sort((p, q) => p.t - q.t);
  return R;
}
