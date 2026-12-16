// Rechenkern ohne Bild (auch mit node prüfbar: node rvsm/src/pruefen.js).
// Flugflächen nach ICAO Annex 2, Anhang 3 (Halbkreisregel mit und ohne RVSM), Normatmosphäre (ISA) für «Fuss je Hektopascal»,
// Höhenfehler (ASE, FTE, TVE) und vier Abläufe über der Zeit: Ausfall eines Höhenmessers, Ausweichen ohne Freigabe
// (Offset 5 NM, 500 ft), Wirbelschleppe einer 777 von 1000 ft darüber und das Steigen gegen Verkehr 1000 ft darüber (TCAS).
// Einheiten: Höhen in Fuss, Strecken in Metern, Zeit in Sekunden. x nach Osten, z nach Süden (rechts von Ostkurs).
const R = (function () {
  const FT = 0.3048, NM = 1852, D = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const ramp = (t, t0, t1, a, b) => t <= t0 ? a : t >= t1 ? b : a + (b - a) * (t - t0) / (t1 - t0);
  const V = 250;                    // Geschwindigkeit über Grund aller Flugzeuge, m/s (≈ 485 kt)

  /* ---------- Normatmosphäre ---------- */
  // Druck (hPa) in der Druckhöhe h (ft)
  function p(h) { return h <= 36089 ? 1013.25 * Math.pow(1 - 6.8756e-6 * h, 5.2559) : 226.32 * Math.exp(-(h - 36089) / 20806); }
  // Höhenänderung je hPa in der Druckhöhe h: dh/dp
  function ftPerHpa(h) { const e = 1; return 2 * e / (p(h - e) - p(h + e)); }
  function temp(h) { return h <= 36089 ? 15 - 1.98 * h / 1000 : -56.5; }

  /* ---------- Flugflächen ---------- */
  // Missweisender Kurs 000–179 = «Osten» (ungerade), 180–359 = «Westen» (gerade)
  const isEast = trk => ((trk % 360) + 360) % 360 < 180;
  // Reiseflughöhen von FL250 bis FL510 je Richtung, mit RVSM («rvsm») oder ohne («cvsm», 2000 ft über FL290)
  function levels(sep, east) {
    const L = [];
    for (let f = 250; f < 290; f += 10) if (((f / 10) % 2 === 1) === east) L.push(f);
    if (sep === 'rvsm') {
      for (let f = 290; f <= 410; f += 10) if (((f / 10) % 2 === 1) === east) L.push(f);
      for (const f of east ? [450, 490] : [430, 470, 510]) L.push(f);
    } else {
      for (const f of east ? [290, 330, 370, 410, 450, 490] : [310, 350, 390, 430, 470, 510]) L.push(f);
    }
    return L;
  }
  // Richtung einer Flugfläche: 'E', 'W' oder null (keine Reiseflughöhe)
  function dirOf(fl, sep) { if (levels(sep, true).includes(fl)) return 'E'; if (levels(sep, false).includes(fl)) return 'W'; return null; }
  const inRvsm = fl => fl >= 290 && fl <= 410;
  // Nächste erlaubte Fläche für den Kurs
  function nearest(sep, trk, fl) { const L = levels(sep, isEast(trk)); return L.reduce((a, b) => Math.abs(b - fl) < Math.abs(a - fl) ? b : a, L[0]); }

  /* ---------- Höhenfehler ---------- */
  const LIM = { ap: 65, alert: 200, alertOld: 300, aseMean: 80, ase3sd: 200, cross: 200, ground: 75, rep: { tve: 300, ase: 245, aad: 300 }, overshoot: 150, lastK: 1000, lastRate: 1500, tls: 2.5e-9, tlsAll: 5e-9 };
  // Fehler beim Höhalten (FTE): Autopilot hält ± etwa 25 ft, von Hand ± etwa 100 ft, in starker Turbulenz das Mehrfache
  function fte(t, ap, turb, seed) {
    const s = seed || 0;
    let n = 0.55 * Math.sin(0.21 * t + 1.3 + s) + 0.3 * Math.sin(0.53 * t + 0.4 + 2 * s) + 0.15 * Math.sin(1.37 * t + 2.2 + 3 * s);
    let a = ap ? 25 : 100;
    if (turb) { a *= ap ? 3.2 : 2.2; n += 0.45 * Math.sin(2.9 * t + s) * Math.sin(0.37 * t + 0.8 + s) + 0.25 * Math.sin(5.3 * t + 1.1 + s); }
    return a * n;
  }

  /* ---------- Abläufe ---------- */
  // Jeder Ablauf: { T, run: [Punkte alle dt], ev: [[t, Titel, Text]], tr: [Verkehr] }
  // Punkt: t, x, z (m), h (wahre Höhe, ft), hc, hf (Anzeige links/rechts, ft), sel (gewählte Höhe), vs (ft/min), psi (Kurs °), ph (Querlage °), lights, …
  // Verkehr: { type (Schlüssel in TYPES, 30-objekte.js: a321, b779, b748, b789, a359, a388, b732, dh8d), fl, dir (+1 Ost, −1 West), x0 (x bei t = 0), z }
  const DT = 0.1;
  function run(name, o) {
    o = o || {};
    const r = name === 'equip' ? equip(o) : name === 'offset' ? offset(o) : name === 'wake' ? wake(o) : tcas(o);
    r.name = name; return r;
  }
  function trPos(tr, t) { return { x: tr.x0 + tr.dir * V * t, z: tr.z || 0, h: tr.h != null ? tr.h : tr.fl * 100 }; }

  // Ausfall: das zweite Luftdatensystem (rechts) läuft weg; über 200 ft Unterschied → UNABLE RVSM, 2000 ft, Sinken auf FL280
  function equip() {
    const T = 285, run = [], ev = [];
    let h = 35000, firstDiff = null;
    for (let t = 0; t <= T + 1e-9; t += DT) {
      const e1 = 30, e2 = ramp(t, 10, 40, 22, 420);
      let sel = t < 55 ? 35000 : 28000;
      if (t >= 55) { const d = sel - h; const vs = clamp(d / 12, -2000 / 60, 2000 / 60); h += vs * DT; }
      const htrue = (t >= 55 ? h : 35000) - e1 + fte(t, true, false, 0.7);
      const hc = htrue + e1, hf = htrue + e2;
      if (firstDiff === null && Math.abs(hc - hf) > LIM.cross) firstDiff = t;
      run.push({ t, x: V * t - 6000, z: 0, h: htrue, hc, hf, sel, vs: t >= 55 && Math.abs(h - sel) > 5 ? clamp((sel - h) / 12, -2000 / 60, 2000 / 60) * 60 : 0, psi: 90, ph: 0, buffer: t >= 40 && htrue > 29000, ext: false });
    }
    let tLev = null; for (const q of run) if (q.t > 60 && Math.abs(q.h + 30 - 28000) < 40) { tLev = q.t; break; }
    ev.push([0, 'Cruise at FL350', 'Both primary altimeters agree within 10 ft']);
    ev.push([12, 'Right air data computer drifts', 'Its altimeter starts to read high']);
    ev.push([firstDiff, 'Altimeters differ by more than 200 ft', 'Which one is right? Height keeping can no longer be trusted']);
    ev.push([30, '«UNABLE RVSM DUE EQUIPMENT»', 'The crew tells ATC at once']);
    ev.push([40, 'ATC: 2000 ft from other traffic', 'FL340 and FL360 are kept clear']);
    ev.push([55, 'ATC: «Descend FL280»', 'Out of RVSM airspace']);
    ev.push([tLev || 265, 'Level at FL280', 'Below FL290: no RVSM approval needed']);
    const tr = [
      { type: 'b748', fl: 360, dir: -1, x0: V * 20 * 2 - 6000 + 0 },
      { type: 'a359', fl: 340, dir: -1, x0: V * 35 * 2 - 6000 },
      { type: 'a388', fl: 370, dir: 1, x0: 9000 },
      { type: 'b789', fl: 330, dir: 1, x0: -14000 },
      { type: 'b732', fl: 280, dir: -1, x0: V * 230 * 2 - 6000 },
    ];
    return { T, run, ev, tr, sel0: 35000 };
  }

  // Ausweichen ohne Freigabe (ICAO Doc 4444, 15.2.2): mindestens 30° abdrehen, 5 NM parallel versetzt, dann 500 ft hoch oder tief
  function offset() {
    const T = 165, run = [], ev = [], W = 1.5 * D, OFF = 5 * NM, BANK = 25;
    let x = -9000, z = 0, psi = 90, h = 35000, phase = 0, tStraight = null, tBack = null, tEst = null, tLev = null;
    const dzTurn = V / W * (1 - Math.cos(30 * D));
    for (let t = 0; t <= T + 1e-9; t += DT) {
      let rate = 0, ph = 0;
      if (phase === 0 && t >= 15) phase = 1;
      if (phase === 1) { rate = W; ph = BANK; if (psi >= 120) { psi = 120; phase = 2; tStraight = t; rate = 0; ph = 0; } }
      if (phase === 2 && z >= OFF - dzTurn) { phase = 3; tBack = t; }
      if (phase === 3) { rate = -W; ph = -BANK; if (psi <= 90) { psi = 90; phase = 4; tEst = t; rate = 0; ph = 0; } }
      psi += rate / D * DT;
      const sel = phase === 4 && t >= tEst + 1 ? 34500 : 35000;
      const vs = clamp((sel - h) / 6, -1000 / 60, 1000 / 60);
      h += vs * DT; if (tLev === null && sel === 34500 && Math.abs(h - sel) < 10) tLev = t;
      x += V * Math.sin(psi * D) * DT; z += -V * Math.cos(psi * D) * DT;
      const htrue = h - 20 + fte(t, true, false, 1.9);
      run.push({ t, x, z, h: htrue, hc: htrue + 20, hf: htrue + 35, sel, vs: vs * 60, psi, ph: ph * smooth(Math.abs(rate) > 0 ? 1 : 0, 0, 1), lights: t >= 15, off: z / NM });
    }
    // Querlage weich ein- und ausrollen
    for (let i = 0; i < run.length; i++) { let s = 0, n = 0; for (let j = Math.max(0, i - 25); j <= Math.min(run.length - 1, i + 25); j++) { s += run[j].ph; n++; } run[i].phs = s / n; }
    for (const q of run) q.ph = q.phs;
    ev.push([0, 'Cruise FL350 on an oceanic track', 'No radar, position reports only']);
    ev.push([15, 'Contingency: no clearance in time', 'Turn at least 30° right, all exterior lights on, 7700 if needed']);
    ev.push([tStraight, 'Heading 120°, 30° off the track', 'Moving out to a parallel track']);
    ev.push([tBack, 'Turn back to the track direction', 'Roll out on the offset track']);
    ev.push([tEst, 'Established 5 NM right of the track', 'Now leave the level by 500 ft']);
    ev.push([tLev || 140, 'Level at 34,500 ft', 'Between the normal levels: FL340 and FL350 traffic stays clear']);
    const tr = [
      { type: 'a359', fl: 350, dir: 1, x0: 12000 },
      { type: 'b779', fl: 360, dir: -1, x0: 40000 },
      { type: 'b748', fl: 340, dir: -1, x0: 52000 },
      { type: 'b789', fl: 330, dir: 1, x0: -2000 },
    ];
    return { T, run, ev, tr, sel0: 35000, off: OFF };
  }

  // Wirbelschleppe: 777 auf FL360 kommt entgegen und kreuzt bei t = 40 genau über dem Flugzeug. Die Wirbel sinken mit ~2,4 m/s.
  // Mit SLOP (o.slop) fliegt das eigene Flugzeug 1,5 NM rechts der Mittellinie und trifft sie nicht.
  const WAKE = { sink: 2.4, life: 180, tx: 40, half: 26 };
  // Höhe (ft) der Wirbel, die eine Flugfläche fl vor «age» Sekunden erzeugt hat
  const wakeH = (fl, age) => fl * 100 - WAKE.sink * age / FT;
  function wake(o) {
    const T = 140, run = [], ev = [], zOwn = o.slop ? 1.5 * NM : 0;
    let hit = null, maxW = 0, dip = 0;
    for (let t = 0; t <= T + 1e-9; t += DT) {
      const x = V * (t - WAKE.tx), age = 2 * t - 2 * WAKE.tx;                 // die 777 war vor «age» Sekunden an dieser Stelle
      let w = 0;
      if (age > 0 && age < WAKE.life) {
        const dh = (35000 - wakeH(360, age)) * FT, dz = Math.max(0, Math.abs(zOwn) - WAKE.half);
        w = Math.exp(-Math.pow(dh / 28, 2)) * Math.exp(-Math.pow(dz / 40, 2)) * (1 - age / WAKE.life);
      }
      maxW = Math.max(maxW, w); if (w > 0.25 && hit === null) hit = t;
      dip = dip * 0.985 + w * 2.2;
      const ph = w * 24 * Math.sin(2 * Math.PI * t / 2.2) + w * 8;
      const h = 35000 - 15 + fte(t, true, false, 3.1) - dip;
      run.push({ t, x, z: zOwn, h, hc: h + 15, hf: h + 28, sel: 35000, vs: 0, psi: 90, ph, w });
    }
    ev.push([0, 'Cruise FL350' + (o.slop ? ', 1.5 NM right of the centre line' : ' on the centre line'), o.slop ? 'Strategic lateral offset (SLOP)' : 'No offset']);
    ev.push([WAKE.tx, 'B777 passes 1000 ft above', 'Opposite direction, on the centre line']);
    ev.push([WAKE.tx + 20, 'Its wake sinks about 2.4 m/s', 'In 2 minutes it reaches 1000 ft below']);
    if (hit !== null) ev.push([hit, 'Wake turbulence encounter', 'Sudden roll and buffeting, 1 minute after the crossing']);
    else ev.push([WAKE.tx + 2 * 127 / 2, 'Wake passes 1.5 NM to the left', 'The offset keeps the aircraft out of it']);
    return { T, run, ev, tr: [{ type: 'a388', fl: 360, dir: -1, x0: V * WAKE.tx, z: 0 }], sel0: 35000, hit, maxW, zOwn };
  }

  // Steigen gegen Verkehr: frei für FL330, Verkehr auf FL340 kommt entgegen (geringster Abstand bei t = 70).
  // o.slow: in den letzten 1000 ft höchstens 1500 ft/min. TCAS II (vereinfacht, Empfindlichkeit über FL200):
  // TA bei Abstands-tau < 48 s und (Höhenunterschied < 850 ft oder Höhen-tau < 48 s); RA bei 35 s und 700 ft.
  const TC = { ta: 48, ra: 35, zta: 850, zra: 700, cpa: 70 };
  function tcas(o) {
    const T = 120, run = [], ev = [], RATE = 3000 / 60, SLOW = 1500 / 60, ACC = 8;
    let h = 31000, vs = 0, ta = null, ra = null, coc = null, lev = null, mode = 'climb', taOn = false;
    for (let t = 0; t <= T + 1e-9; t += DT) {
      const sel = t >= 10 ? 33000 : 31000, d = sel - h;
      let want = 0;
      if (t >= 10) {
        want = d > 2 ? Math.min(RATE, d / 10 + 4) : Math.max(0, d) / 2;
        if (o.slow && d < 1000) want = Math.min(want, SLOW);
      }
      if (mode === 'ra') want = 0;
      vs += clamp(want - vs, -ACC * DT, ACC * DT);
      h += vs * DT;
      const xo = V * (t - TC.cpa), xt = -V * (t - TC.cpa), rng = Math.abs(xt - xo), closing = t < TC.cpa;
      const tauR = closing ? rng / (2 * V) : Infinity, dz = 34000 - h, tauV = vs > 0.5 && dz > 0 ? dz / vs : Infinity;
      const taNow = tauR < TC.ta && (Math.abs(dz) < TC.zta || tauV < TC.ta), raNow = tauR < TC.ra && (Math.abs(dz) < TC.zra || tauV < TC.ra);
      if (taNow && ta === null) ta = t;
      if (raNow && ra === null && mode === 'climb') { ra = t; mode = 'ra'; }
      if (mode === 'ra' && !closing && coc === null) { coc = t + 2; }
      if (mode === 'ra' && coc !== null && t >= coc) mode = 'resume';
      taOn = taNow || (taOn && closing);
      if (lev === null && t > 10 && Math.abs(33000 - h) < 20) lev = t;
      const htrue = h - 20;
      run.push({ t, x: xo, z: 0, h: htrue, hc: h, hf: h + 12, sel, vs: vs * 60, psi: 90, ph: 0, tauR, tauV, dz, ta: taOn && mode !== 'ra', ra: mode === 'ra' });
    }
    ev.push([0, 'Level at FL310', 'Traffic at FL340 ahead, opposite direction']);
    ev.push([10, 'ATC: «Climb FL330»', o.slow ? '3000 ft/min, then 1500 ft/min in the last 1000 ft' : '3000 ft/min all the way']);
    if (ta !== null) ev.push([ta, '«TRAFFIC, TRAFFIC»', 'Traffic advisory: the TCAS sees the climb heading for the traffic']);
    if (ra !== null) ev.push([ra, '«LEVEL OFF, LEVEL OFF»', 'Resolution advisory, although the clearance was safe']);
    if (coc !== null) ev.push([coc, '«CLEAR OF CONFLICT»', 'Back to the cleared level']);
    if (lev !== null) ev.push([lev, 'Level at FL330', ra === null ? 'No resolution advisory' : 'Late, after a needless RA']);
    return { T, run, ev, tr: [{ type: 'b789', fl: 340, dir: -1, x0: V * TC.cpa }], sel0: 31000, ta, ra, coc, lev };
  }

  // Punkt zur Zeit t (linear zwischen den Stützstellen)
  function at(r, t) {
    const a = r.run, i = clamp(Math.floor(t / DT), 0, a.length - 2), u = clamp((t - a[i].t) / DT, 0, 1), p = a[i], q = a[i + 1], o = {};
    for (const k in p) o[k] = typeof p[k] === 'number' && typeof q[k] === 'number' && isFinite(p[k]) && isFinite(q[k]) ? p[k] + (q[k] - p[k]) * u : (u < 0.5 ? p[k] : q[k]);
    return o;
  }

  return { FT, NM, D, V, p, ftPerHpa, temp, isEast, levels, dirOf, inRvsm, nearest, LIM, fte, run, at, trPos, WAKE, wakeH, TC, clamp, smooth, ramp };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
