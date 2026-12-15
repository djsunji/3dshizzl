// Rechenkern ohne Bild (auch mit node prüfbar: node staffelung/src/pruefen.js).
// Staffelungsminima nach ICAO Doc 4444 (PANS-ATM) Kapitel 5 (Verfahren ohne Radar: Zeit, DME, Machzahl-Technik, Gegenkurs,
// Seitenstaffelung über VOR, NDB und Koppelnavigation) und Kapitel 8 (Radar, 5 NM und 3 NM), dazu der Nordatlantik
// (NAT Doc 007: Tracks, PBCS, SLOP, Ausweichen vor Gewittern nach Doc 4444 15.2.4). Jeder Fall wird als Flug über der Zeit
// gerechnet: wo die Flugzeuge sind, wie weit sie auseinander sind und was verlangt ist.
// Einheiten: Strecken in Metern, Höhen in Fuss, Zeit in Sekunden, Geschwindigkeiten in Knoten.
// x nach Osten, z nach Süden, Kurs psi in Grad (000 = Norden, 090 = Osten).
const R = (function () {
  const NM = 1852, KT = NM / 3600, FT = 0.3048, D = Math.PI / 180;
  const A350 = 576.4;                      // Schallgeschwindigkeit auf FL350 in der Normatmosphäre (−54 °C), kt
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const wrap180 = a => ((a + 540) % 360) - 180;
  const tas = m => m * A350;               // Machzahl → wahre Fahrt auf FL350, kt (ohne Wind = Fahrt über Grund)

  /* ---------- Minima ---------- */
  // Längsstaffelung, gleiche Höhe, gleicher Kurs. dv = Vorausfliegender schneller um … kt (Fahrt), dm = … Mach × 100.
  function reqLong(cs, o) {
    o = o || {};
    if (cs === 'time') {
      if (o.dv >= 40) return { v: 3, u: 'min', why: 'preceding 40 kt or more faster' };
      if (o.dv >= 20) return { v: 5, u: 'min', why: 'preceding 20 kt or more faster' };
      if (o.fix) return { v: 10, u: 'min', why: 'frequent position fixes from navigation aids' };
      return { v: 15, u: 'min', why: 'basic time minimum' };
    }
    if (cs === 'dme') return o.dv >= 20 ? { v: 10, u: 'NM', why: 'preceding 20 kt or more faster' } : { v: 20, u: 'NM', why: 'both on-track DME, same station' };
    if (cs === 'mnt') {
      const d = Math.round(o.dm || 0);
      if (d >= 6) return { v: 5, u: 'min', why: 'preceding Mach 0.06 or more faster' };
      if (d >= 2) return { v: 11 - d, u: 'min', why: 'preceding Mach 0.0' + d + ' faster' };
      return { v: 10, u: 'min', why: d < 0 ? 'same Mach or faster behind: 10 min and closing' : 'same Mach number' };
    }
    return { v: 0, u: 'min', why: '' };
  }
  // Seitenstaffelung über eine Funkstation: Mindestwinkel der Kurse, Mindestabstand von der Station (beide Flugzeuge)
  const LAT = { vor: { ang: 15, dist: 15, name: 'VOR' }, ndb: { ang: 30, dist: 15, name: 'NDB' }, dr: { ang: 45, dist: 15, name: 'Fix (dead reckoning)' } };
  // Radar: 5 NM, mit geeigneter Anlage auf 3 NM reduziert; senkrecht 1000 ft
  const RADAR = [5, 3];
  // Nordatlantik: Abstand der Tracks und Längsstaffelung
  const NAT = { trackStd: 60, trackPbcs: 30, latPbcs: 23, latAseps: 19, longMnt: 10, longPbcs: 5, longAseps: 14, hla: [285, 420], pbcsFl: [350, 390] };

  /* ---------- Fliegen: Kurs, Höhe und Fahrt folgen Befehlen ---------- */
  // init { x, z, h, psi, v }; cmds: [{ t, psi?, h?, vs?, v? }] nach Zeit sortiert; Kurvenrate 1,6 °/s mit 25° Querlage
  function fly(init, cmds, T, dt) {
    dt = dt || 1; const out = []; const s = Object.assign({ vs: 1500, ph: 0 }, init); s.tp = s.psi; s.th = s.h; s.tv = s.v;
    let ci = 0;
    for (let t = 0; t <= T + 1e-9; t += dt) {
      while (ci < cmds.length && cmds[ci].t <= t + 1e-9) { const c = cmds[ci++]; if (c.psi !== undefined) s.tp = c.psi; if (c.h !== undefined) s.th = c.h; if (c.vs) s.vs = c.vs; if (c.v !== undefined) s.tv = c.v; }
      out.push({ t, x: s.x, z: s.z, h: s.h, psi: (s.psi + 360) % 360, ph: s.ph, v: s.v, vsNow: s.vsNow || 0 });
      const e = wrap180(s.tp - s.psi), r = 1.6 * dt;
      if (Math.abs(e) > r) { s.psi += Math.sign(e) * r; s.ph += (Math.sign(e) * 25 - s.ph) * Math.min(1, dt * 0.8); } else { s.psi = s.tp; s.ph += (0 - s.ph) * Math.min(1, dt * 0.8); }
      const dh = s.th - s.h, step = s.vs / 60 * dt;
      s.vsNow = Math.abs(dh) > step ? Math.sign(dh) * s.vs : dh / dt * 60; s.h += Math.abs(dh) > step ? Math.sign(dh) * step : dh;
      const dv = s.tv - s.v; s.v += clamp(dv, -1.2 * dt, 1.2 * dt);
      s.x += Math.sin(s.psi * D) * s.v * KT * dt; s.z -= Math.cos(s.psi * D) * s.v * KT * dt;
    }
    return out;
  }
  // Zustand eines Laufs zur Zeit t (linear zwischen den Stützstellen)
  function at(path, t) {
    const dt = path.length > 1 ? path[1].t - path[0].t : 1, f = clamp(t / dt, 0, path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), u = f - i;
    if (path.length < 2) return path[0];
    const a = path[i], b = path[i + 1], o = {};
    for (const k in a) o[k] = k === 'psi' ? (a.psi + wrap180(b.psi - a.psi) * u + 360) % 360 : a[k] + (b[k] - a[k]) * u;
    return o;
  }
  // geradeaus mit fester Fahrt
  const line = (x, z, h, psi, v, T) => fly({ x, z, h, psi, v }, [], T, 2);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  /* ---------- Fälle ---------- */
  // Jeder Fall: { T (s), ac: [{ type, own, col, path, fl? }], info(t) → Werte, ev: [[t, Titel, Text]] }
  function run(cs, o) {
    o = o || {};
    if (cs === 'time' || cs === 'dme' || cs === 'mnt') return runLong(cs, o);
    if (cs === 'opp') return runOpp(o);
    if (cs === 'vor' || cs === 'ndb' || cs === 'dr') return runLat(cs, o);
    if (cs === 'cross') return runCross(o);
    if (cs === 'trail') return runTrail(o);
    if (cs === 'ots') return runOts(o);
    if (cs === 'slop') return runSlop(o);
    if (cs === 'wx') return runWx(o);
    throw new Error('Fall ' + cs);
  }

  // Längs: zwei Flugzeuge auf FL350 ostwärts hintereinander. Zeit und Machzahl: der vordere passiert den Meldepunkt (x = 0)
  // bei t = 0, der hintere gap Minuten später. DME: Station bei x = 0, der hintere 10 NM davon, der vordere gap NM weiter.
  function runLong(cs, o) {
    const T = cs === 'dme' ? 900 : 1500;
    let vF, vL;
    if (cs === 'mnt') { vF = tas(0.80); vL = tas(0.80 + (o.dm || 0) / 100); } else { vF = 470; vL = 470 + (o.dv || 0); }
    const g = o.gap === undefined ? (cs === 'dme' ? 20 : 10) : o.gap;
    let lead, fol;
    if (cs === 'dme') { fol = line(10 * NM, 0, 35000, 90, vF, T); lead = line((10 + g) * NM, 0, 35000, 90, vL, T); }
    else { lead = line(0, 0, 35000, 90, vL, T); fol = line(-g * 60 * vF * KT, 0, 35000, 90, vF, T); }
    const req = reqLong(cs, o);
    const info = t => {
      const a = at(lead, t), b = at(fol, t), dNm = (a.x - b.x) / NM, dMin = (a.x - b.x) / (vF * KT) / 60;
      const have = req.u === 'NM' ? dNm : dMin;
      return { dNm, dMin, have, req, ok: have >= req.v - 1e-6, dmeL: a.x / NM, dmeF: b.x / NM, lead: a, fol: b };
    };
    const ev = [[0, cs === 'dme' ? 'Both outbound from the DME' : 'Leader over the reporting point', cs === 'dme' ? 'Gap ' + g + ' NM, both read the same station' : 'The follower is ' + g + ' min behind']];
    if (cs !== 'dme') ev.push([g * 60, 'Follower over the same point', 'ATC compares the times: ' + g + ' min']);
    // wann die Staffelung verloren geht (der hintere holt auf)
    let lost = null; for (let t = 0; t <= T; t += 5) if (!info(t).ok) { lost = t; break; }
    if (lost !== null && lost > 0) ev.push([lost, 'Separation lost', 'Below ' + req.v + ' ' + req.u]);
    else if (lost === 0) ev.push([0, 'Not separated', 'Less than ' + req.v + ' ' + req.u + ' from the start']);
    if (vL > vF + 1) ev.push([T * 0.7, 'Gap growing', 'The faster aircraft is in front']);
    ev.sort((a, b) => a[0] - b[0]);
    return { cs, T, ac: [{ type: 'b777', path: lead, fl: 350, role: 'lead' }, { type: 'a321', own: true, path: fol, fl: 350, role: 'fol' }], info, ev, req, lost, vF, vL };
  }

  // Gegenkurs: eigenes Flugzeug FL360 westwärts, 777 FL350 ostwärts. Abstieg auf FL340 durch FL350 erst 10 min nach dem
  // geschätzten Kreuzen, oder sobald beide das Kreuzen gemeldet haben (DME) und 10 NM auseinander sind.
  function runOpp(o) {
    const T = 1500, P = 600, v = 470, x0 = P * v * KT;
    const allow = o.pass ? P + 10 * NM / (2 * v * KT) : P + 600;
    const own = fly({ x: x0, z: 0, h: 36000, psi: 270, v }, [{ t: allow, h: 34000, vs: 2000 }], T, 2);
    const tr = line(-x0, 0, 35000, 90, v, T);
    const info = t => {
      const a = at(own, t), b = at(tr, t), d = Math.abs(a.x - b.x) / NM, dt = t - P;
      const win = Math.abs(dt) < 600, vert = Math.abs(a.h - b.h) >= 1000 - 1;
      return { d, dt, win, allow, vert, own: a, tr: b, passed: t >= P, ok: vert || !win || (o.pass && t >= allow) };
    };
    const ev = [[0, 'Request: descend to FL340', 'Opposite traffic on FL350'], [P - 600, '10 min before passing', 'From here vertical separation must exist'], [P, 'Estimated passing', o.pass ? 'Both report passing, DME confirms' : 'Estimate only'],
      [allow, 'Cleared to descend', o.pass ? 'Passed and 10 NM apart' : '10 min after passing'], [allow + 60, 'FL340 reached', '']];
    return { cs: 'opp', T, P, allow, ac: [{ type: 'a321', own: true, path: own, fl: 360 }, { type: 'b777', path: tr, fl: 350 }], info, ev };
  }

  // Seitenstaffelung: beide überfliegen die Station bei t = 0 und fliegen auf Kursen 090 ± ang/2 weg.
  // Der zweite fliegt auf FL360 (senkrecht gestaffelt) und darf auf FL350, sobald die Seitenstaffelung besteht.
  function runLat(cs, o) {
    const L = LAT[cs], ang = o.ang === undefined ? L.ang : o.ang, v = 470, T = 420;
    const okAt = ang >= L.ang - 1e-6 ? L.dist * NM / (v * KT) : null;   // beide gleich schnell: zugleich 15 NM weg
    const a = line(0, 0, 35000, 90 - ang / 2, v, T);
    const b = fly({ x: 0, z: 0, h: 36000, psi: 90 + ang / 2, v }, okAt !== null ? [{ t: okAt, h: 35000, vs: 1500 }] : [], T, 2);
    const info = t => {
      const p = at(a, t), q = at(b, t), dA = Math.hypot(p.x, p.z) / NM, dB = Math.hypot(q.x, q.z) / NM;
      const est = ang >= L.ang - 1e-6 && (dA >= L.dist - 1e-6 || dB >= L.dist - 1e-6);   // mindestens eines 15 NM weg
      return { dA, dB, est, gap: dist(p, q) / NM, vert: Math.abs(p.h - q.h), a: p, b: q, ok: est || Math.abs(p.h - q.h) >= 999 };
    };
    const ev = [[0, 'Both over the ' + (cs === 'dr' ? 'fix' : L.name), 'Tracks ' + ang + '° apart, 1000 ft vertical']];
    if (okAt !== null) ev.push([okAt, 'Lateral separation exists', 'Both 15 NM out, ' + ang + '° ≥ ' + L.ang + '°'], [okAt + 40, 'Second aircraft on FL350', 'Same level, separated laterally']);
    else ev.push([T * 0.5, 'Angle too small', ang + '° < ' + L.ang + '°: vertical separation stays']);
    return { cs, T, okAt, ang, L, ac: [{ type: 'a321', own: true, path: a, fl: 350 }, { type: 'b777', path: b, fl: 360 }], info, ev };
  }

  // Radar, kreuzende Kurse: eigenes Flugzeug 090, 777 000, beide FL350, ohne Eingriff am selben Punkt nach 8 min.
  // Mit Eingriff dreht der Lotse das eigene Flugzeug 30° rechts, so spät wie möglich und so, dass min + 0,5 NM bleiben.
  function crossPair(tv, P, v) {
    const T = P + 300, x0 = P * v * KT;
    const own = fly({ x: -x0, z: 0, h: 35000, psi: 90, v }, tv !== null ? [{ t: tv, psi: 120 }, { t: tv + 260, psi: 90 }] : [], T, 1);
    const tr = line(0, x0, 35000, 0, v, T);
    let m = 1e9, tm = 0; for (let t = 0; t <= T; t += 1) { const d = dist(at(own, t), at(tr, t)); if (d < m) { m = d; tm = t; } }
    return { own, tr, cpa: m / NM, tcpa: tm, T };
  }
  function runCross(o) {
    const P = 480, v = 470, rmin = o.rmin || 5;
    let tv = null;
    if (o.vec) { let lo = 0, hi = P; for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; if (crossPair(mid, P, v).cpa >= rmin + 0.5) lo = mid; else hi = mid; } tv = Math.floor(lo); }
    const c = crossPair(tv, P, v);
    const info = t => { const a = at(c.own, t), b = at(c.tr, t), d = dist(a, b) / NM; return { d, rmin, ok: d >= rmin - 1e-6, own: a, tr: b, cpa: c.cpa }; };
    let lost = null; for (let t = 0; t <= c.T; t += 2) if (!info(t).ok) { lost = t; break; }
    const ev = [[0, 'Crossing tracks, same level', 'Both FL350, 470 kt']];
    if (tv !== null) ev.push([tv, 'Turn right heading 120', 'Vector to pass behind'], [tv + 260, 'Resume own navigation', '']);
    if (lost !== null) ev.push([lost, 'Less than ' + rmin + ' NM', 'Separation lost']);
    ev.push([c.tcpa, 'Closest point', (Math.round(c.cpa * 10) / 10) + ' NM']);
    ev.sort((a, b) => a[0] - b[0]);
    return { cs: 'cross', T: c.T, tv, cpa: c.cpa, tcpa: c.tcpa, lost, ac: [{ type: 'a321', own: true, path: c.own, fl: 350 }, { type: 'b777', path: c.tr, fl: 350 }], info, ev, rmin };
  }
  // Radar, Aufholen: eigenes Flugzeug 490 kt hinter einer 777 mit 450 kt, 14 NM, gleiche Höhe.
  // Mit Eingriff: Geschwindigkeit angleichen bei min + 2 NM. Radarausfall: ab 4 min gilt die Staffelung ohne Radar (10 min),
  // der Lotse lässt das eigene Flugzeug sofort auf FL330 sinken.
  function runTrail(o) {
    const T = 960, rmin = o.rmin || 5, v1 = 490, v2 = 450, g0 = 14;
    const tSlow = o.vec ? (g0 - rmin - 2) * NM / ((v1 - v2) * KT) : null, tLost = o.lost ? 240 : null;
    const cmds = []; if (tSlow !== null) cmds.push({ t: tSlow, v: v2 }); if (tLost !== null) cmds.push({ t: tLost + 20, h: 33000, vs: 2000 });
    cmds.sort((a, b) => a.t - b.t);
    const own = fly({ x: 0, z: 0, h: 35000, psi: 90, v: v1 }, cmds, T, 1), tr = line(g0 * NM, 0, 35000, 90, v2, T);
    const info = t => {
      const a = at(own, t), b = at(tr, t), d = (b.x - a.x) / NM, proc = tLost !== null && t >= tLost;
      const vert = Math.abs(a.h - b.h) >= 999, need = proc ? 10 : rmin, have = proc ? d / (a.v / 60) : d;
      return { d, dMin: d / (a.v / 60), proc, need, unit: proc ? 'min' : 'NM', ok: vert || have >= need - 1e-6, vert, own: a, tr: b, rmin };
    };
    let lost = null; for (let t = 0; t <= T; t += 2) if (!info(t).ok) { lost = t; break; }
    const ev = [[0, 'Same track, same level', 'You are 40 kt faster, 14 NM behind']];
    if (tSlow !== null) ev.push([tSlow, 'Reduce speed, Mach .78', 'Gap held above ' + rmin + ' NM']);
    if (tLost !== null) ev.push([tLost, 'Radar service terminated', 'Procedural: 10 min needed'], [tLost + 20, 'Descend FL330', 'Vertical separation instead'], [tLost + 80, '1000 ft below the 777', '']);
    if (lost !== null) ev.push([lost, lost === tLost ? 'Not separated' : 'Less than ' + rmin + ' NM', lost === tLost ? 'Until vertical separation exists' : 'Separation lost']);
    ev.sort((a, b) => a[0] - b[0]);
    return { cs: 'trail', T, tSlow, tLost, lost, ac: [{ type: 'a321', own: true, path: own, fl: 350 }, { type: 'b777', path: tr, fl: 350 }], info, ev, rmin };
  }

  // Nordatlantik, Tracks: Westverkehr auf parallelen Tracks. z = 0 ist «Track C» (eigenes Flugzeug), nördlich negativ.
  // Ohne PBCS: Tracks im Abstand 1° (60 NM), 10 min hintereinander. Mit PBCS: dazwischen Tracks auf ½° (30 NM, Minimum 23 NM),
  // auf diesen und auf C (FL350–390) 5 min hintereinander.
  const OTS = [{ n: 'A', z: -60 }, { n: 'B', z: -30, pb: true }, { n: 'C', z: 0, pb: true, own: true }, { n: 'D', z: 30, pb: true }, { n: 'E', z: 60 }];
  function runOts(o) {
    const T = 1200, tracks = OTS.filter(k => o.pbcs || !(k.pb && !k.own)).map((k, i) => Object.assign({}, k, { n: 'ABCDE'[i] })), ac = [];
    let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (const k of tracks) {
      // je Track zwei Höhen im Wechsel: auf derselben Höhe gapMin hintereinander, alle mit Mach 0.80
      const pb = o.pbcs && k.pb, gapMin = pb ? NAT.longPbcs : NAT.longMnt, lv = k.own ? [350, pb ? 370 : 330] : pb ? [360, 380] : k.z < 0 ? [340, 360] : [320, 380];
      for (let i = -4; i <= 4; i++) {
        const own = k.own && i === 0, fl = lv[(i + 8) % 2], x0 = i * gapMin / 2 * 60 * tas(0.8) * KT + (k.own ? 0 : (k.z + 7) * 900);
        ac.push({ type: own ? 'a321' : (i + k.z / 30 + 9) % 3 === 0 ? 'b777' : (i + 9) % 2 ? 'b777' : 'a321', own, fl, m: 0.8, trk: k.n, gap: gapMin, path: line(x0, k.z * NM, fl * 100, 270, tas(0.8), T) });
      }
    }
    const info = t => {
      const me = ac.find(a => a.own), p = at(me.path, t);
      const ownTrk = ac.find(a => a.own).trk, same = ac.filter(a => !a.own && a.trk === ownTrk && a.fl === 350).map(a => (p.x - at(a.path, t).x) / (tas(0.8) * KT) / 60);
      const ahead = same.filter(d => d > 0), behind = same.filter(d => d < 0);
      return { own: p, ahead: ahead.length ? Math.min(...ahead) : null, behind: behind.length ? Math.min(...behind.map(Math.abs)) : null, need: o.pbcs ? NAT.longPbcs : NAT.longMnt, lat: o.pbcs ? NAT.trackPbcs : NAT.trackStd, ok: true };
    };
    return { cs: 'ots', T, ac, info, tracks, ev: [[0, 'Westbound OTS, day', '1130–1900 UTC at 30°W'], [300, o.pbcs ? 'PBCS tracks ½° apart' : 'Tracks 1° apart', o.pbcs ? 'FL350–390, 23 NM minimum' : '60 NM'], [600, 'In trail: Mach number technique', (o.pbcs ? '5' : '10') + ' min on the same level']] };
  }

  // SLOP: eigenes Flugzeug westwärts auf FL350 mit Versatz off NM rechts (nördlich), eine 777 kommt fälschlich auf FL350 entgegen
  // (Höhenfehler), mit oder ohne eigenen Versatz rechts (südlich). Mit GNSS fliegen beide genau auf der Linie.
  function runSlop(o) {
    const T = 240, v = tas(0.80), P = 150, x0 = P * v * KT, off = o.off || 0, off2 = o.slop2 ? 1.5 : 0;
    const own = line(0, -off * NM, 35000, 270, v, T);
    const tr = line(-2 * x0, off2 * NM, 35000, 90, v, T);
    const pass = (off + off2);
    const info = t => { const a = at(own, t), b = at(tr, t); return { d: dist(a, b) / NM, lat: Math.abs(a.z - b.z) / NM, own: a, tr: b, off, off2, ok: pass > 0.05 }; };
    return { cs: 'slop', T, P, pass, ac: [{ type: 'a321', own: true, path: own, fl: 350 }, { type: 'b777', path: tr, fl: 350 }], info,
      ev: [[0, 'Opposite traffic on your level', 'A level bust: the 777 should be on FL360'], [P - 30, 'Half a minute to pass', ''], [P, pass > 0.05 ? 'Passing ' + (Math.round(pass * 10) / 10) + ' NM apart' : 'Passing on the same line', pass > 0.05 ? 'Offsets add up' : 'Only luck separates them']] };
  }

  // Ausweichen vor einem Gewitter ohne Freigabe (Doc 4444 15.2.4): westwärts, Zelle auf dem Track bei x = 0, 8 NM Radius.
  // Rechts (Norden) oder links (Süden) um 30° abdrehen; etwa 5 NM neben dem Track 300 ft steigen oder sinken
  // (Ost: links sinken, rechts steigen; West: links steigen, rechts sinken). Zurück auf die Höhe, bevor 5 NM erreicht sind.
  function runWx(o) {
    const v = tas(0.80), sd = o.dev === 'left' ? -1 : 1;   // rechts von West = Norden = −z
    const dh = (o.dir === 'E' ? 1 : -1) * sd * 300;                   // Ost: rechts steigen; West: rechts sinken
    const x0 = 50 * NM, dir = o.dir === 'E' ? 1 : -1, psi0 = o.dir === 'E' ? 90 : 270, turn = (psi0 + sd * 30 + 360) % 360;
    // Ablauf: abdrehen bei 30 NM vor der Zelle, 13 NM neben dem Track parallel, zurück
    const vm = v * KT, t1 = 20 * NM / vm;
    const tOut = 13 * NM / (vm * Math.sin(30 * D)), t5 = t1 + 5 * NM / (vm * Math.sin(30 * D));
    const t2 = t1 + tOut, t3 = t2 + 26 * NM / vm, t4b = t3 + (13 - 5.5) * NM / (vm * Math.sin(30 * D)), t4 = t3 + tOut;
    const back = (psi0 - sd * 30 + 360) % 360, T = Math.ceil(t4 + 80);
    const cmds = [{ t: t1, psi: turn }, { t: t5 + 6, h: 35000 + dh, vs: 1000 }, { t: t2, psi: psi0 }, { t: t3, psi: back }, { t: t4b - 30, h: 35000, vs: 1000 }, { t: t4, psi: psi0 }];
    cmds.sort((a, b) => a.t - b.t);
    const own = fly({ x: -dir * x0, z: 0, h: 35000, psi: psi0, v }, cmds, T, 1);
    // Verkehr: auf den Nachbarflächen in der Gegenrichtung (wie auf einer Luftstrasse in beide Richtungen)
    const t1x = line(dir * 70 * NM, -sd * 13 * NM * 0, 36000, (psi0 + 180) % 360, v, T), t2x = line(dir * 110 * NM, 0, 34000, (psi0 + 180) % 360, v, T);
    const info = t => { const a = at(own, t); return { own: a, off: Math.abs(a.z) / NM, dh: a.h - 35000, ok: true }; };
    return { cs: 'wx', T, dh, sd, cell: { x: 0, z: 0, r: 8 * NM }, ac: [{ type: 'a321', own: true, path: own, fl: 350 }, { type: 'b777', path: t1x, fl: 360 }, { type: 'a321', path: t2x, fl: 340 }], info,
      ev: [[0, 'Thunderstorm on the track', 'No reply from ATC'], [t1, 'Turn 30° ' + (sd > 0 ? 'right' : 'left'), 'Lights on, broadcast on 121.5 and 123.45'], [t5, '5 NM off the track', (dh > 0 ? 'Climb' : 'Descend') + ' 300 ft'], [t2, 'Parallel, clear of the cell', fmtH(35000 + dh)], [t4b - 30, 'Back to FL350', 'Before 5 NM from the track'], [t4, 'On the track again', '']] };
  }
  function fmtH(h) { return Math.round(h).toLocaleString('en-US') + ' ft'; }

  return { NM, KT, FT, D, A350, tas, reqLong, LAT, RADAR, NAT, OTS, fly, at, run, dist, clamp, smooth, wrap180 };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
