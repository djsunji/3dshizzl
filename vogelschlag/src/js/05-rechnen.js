// Rechnungen für Bird Strike & Wildlife (070), ohne Bild: im Browser und mit node (pruefen.js) nutzbar.
// Vogelarten, Aufprallenergie, Zulassungswerte (CS-25.631, CS-E 800), Wirkung im Triebwerk, Verteilung nach Höhe, Vögel am
// Flughafen je nach Gras, Wasser und Deponie, Vertreiben mit Gewöhnung und die Flüge der A321neo als Punktmasse.
// Gerundete Lehrwerte. SI innen; x = Start- und Landerichtung ab der Schwelle 27, z = rechts, h = Höhe über dem Flugplatz.
const BS = (() => {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, NM = 1852, DEG = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Vögel (typische Masse, Länge, Spannweite) ---------- */
  const BIRDS = {
    star: { n: 'Starling', m: 0.08, len: 0.21, span: 0.40, flock: 'hundreds to thousands, very dense', f: 9 },
    gull: { n: 'Herring gull', m: 1.0, len: 0.60, span: 1.40, flock: 'tens to hundreds', f: 3 },
    buzz: { n: 'Common buzzard', m: 0.9, len: 0.54, span: 1.22, flock: 'alone or in pairs, soaring', f: 2.6 },
    goose: { n: 'Canada goose', m: 3.6, len: 0.95, span: 1.65, flock: 'groups of 10 to 50, in a V', f: 3.6 },
  };

  /* ---------- Energie und Zulassung ---------- */
  const energy = (m, kt) => 0.5 * m * (kt * KT) ** 2;                // J
  const VC = 340;                                                     // Lehrwert: Auslegungsreisefahrt Vc in Meereshöhe, kt
  // Zulassung der Zelle: 1.8 kg bei Vc (CS-25.631); Leitwerk nach FAA 25.631: 3.6 kg
  const PARTS = {
    wind: { n: 'Windscreen', m: 1.8, r: '1.8 kg at Vc, no penetration' },
    nose: { n: 'Radome', m: 1.8, r: '1.8 kg at Vc, continued safe flight and landing' },
    wing: { n: 'Wing leading edge', m: 1.8, r: '1.8 kg at Vc, continued safe flight and landing' },
    tail: { n: 'Tail', m: 1.8, r: '1.8 kg at Vc (EASA); 3.6 kg in the USA' },
    engine: { n: 'Engine', m: 2.75, r: 'one 2.75 kg bird: safe shutdown' },
  };
  function hitPart(part, bird, kt) {
    const E = energy(BIRDS[bird].m, kt), L = energy(PARTS[part].m, VC), k = E / L;
    return { E, L, k, lvl: k < 0.02 ? 0 : k < 0.25 ? 1 : k < 1 ? 2 : 3 };   // 0 Fleck, 1 Kratzer oder kleine Beule, 2 Beule oder Riss, 3 über der Zulassung
  }
  // Triebwerke nach Fläche des Einlaufs (CS-E 800, gleich FAR 33.76)
  const LARGE = [[1.35, 1.85], [3.9, 2.75], [99, 3.65]];
  const largeBird = A => LARGE.find(r => A < r[0])[1];
  const mediumFlock = A => A < 1.35 ? [[4, 0.7]] : A < 1.7 ? [[1, 1.15], [3, 0.7]] : A < 2.1 ? [[1, 1.15], [4, 0.7]] : A < 2.5 ? [[1, 1.15], [5, 0.7]] : A < 3.9 ? [[1, 1.15], [6, 0.7]] : A < 4.5 ? [[3, 1.15]] : [[4, 1.15]];
  const A_IN = 2.7;                                                   // LEAP-1A, Einlauf rund 2.7 m² (aus dem Fan von 1.98 m geschätzt)

  /* ---------- Wirkung im Triebwerk (Lehrmodell) ---------- */
  // Schaden wächst mit Masse, Drehzahl im Quadrat und stark, wenn der Vogel in den Kern gerät.
  function ingest(bird, n, n1, core) {
    const m = BIRDS[bird].m, d = n * m * (n1 / 90) ** 2 * (core ? 1 : 0.16);
    const loss = clamp(d < 0.05 ? 0 : d < 1 ? 0.12 * d : d < 2.7 ? 0.12 + (d - 1) * 0.12 : 0.33 + (d - 2.7) * 0.75, 0, 1);
    const out = loss > 0.9, surge = d > 0.6;
    return { d, loss, thrust: 1 - loss, out, surge, vib: clamp(0.4 + n * m * (n1 / 90) * 1.6, 0.4, 9.9), n1: out ? 14 : n1 * (1 - 0.45 * loss), egt: out ? 420 : 780 + 260 * Math.min(1, d / 2), blades: Math.min(5, Math.floor(n * m * (n1 / 90) * 1.1)) };
  }

  /* ---------- Höhe der Einschläge ---------- */
  // FAA 1990–2025, Verkehrsflugzeuge: 71 % bis 500 ft, 92 % bis 3500 ft; darüber je 1000 ft rund 35 % weniger
  const share = ft => ft <= 0 ? 0.43 : ft <= 500 ? 0.43 + 0.28 * Math.pow(ft / 500, 0.8) : 1 - 0.29 * Math.pow(0.65, (ft - 500) / 1000);
  const BANDS = [[0, 500, share(500)], [500, 3500, 0.92 - 0.71], [3500, 10000, 0.08]];

  /* ---------- Vögel am Flughafen (Lehrmodell) ---------- */
  function habitat(o) {
    const s = o.grass === 'short', tip = o.tip === 'open', p = !!o.pond;
    const c = { gull: Math.round(40 * (s ? 1 : 0.15) * (tip ? 1 : 0.6)), star: Math.round(60 * (s ? 1 : 0.2)), buzz: s ? 1 : 2, goose: p ? 12 : 0, line: tip ? 24 : 0 };
    const w = c.gull * 0.45 + c.star * 0.12 + c.buzz * 2 + c.goose * 2 + c.line * 1.1;
    return Object.assign(c, { risk: Math.round(clamp(w / 0.88, 0, 100)) });
  }
  // Vertreiben: Grundwirkung je Mittel und Art; jede Wiederholung desselben Mittels wirkt weniger, die anderen erholen sich
  const MEANS = {
    pyro: { n: 'Pyrotechnics', e: { gull: 0.95, star: 0.9, goose: 0.85 } },
    call: { n: 'Distress call', e: { gull: 0.9, star: 0.9, goose: 0.35 } },
    laser: { n: 'Laser', e: { gull: 0.85, star: 0.7, goose: 0.9 } },
  };
  const scareStart = () => ({ pyro: 1, call: 1, laser: 1 });
  function scare(hab, mean, bird, dusk) {
    const r = MEANS[mean].e[bird] * hab[mean] * (mean === 'laser' && !dusk ? 0.25 : 1), h = {};
    for (const k in hab) h[k] = k === mean ? hab[k] * 0.62 : Math.min(1, hab[k] + 0.3);
    return { r, res: r > 0.5 ? 'away' : r > 0.28 ? 'circle' : 'stay', hab: h };
  }

  /* ---------- A321neo als Punktmasse ---------- */
  const RWY = { len: 2800, w: 45 };
  const AC = { S: 122.6, m: 86000, mL: 73500, T0: 268e3, k: 0.0385, cd0: 0.021, gear: 0.022, v1: 145, vr: 149, v2: 153, vapp: 140 };
  const CD = [0, 0.008, 0.016, 0.03, 0.042, 0.062];                   // Zusatzwiderstand je Klappenstufe 0, 1, 1+F, 2, 3, Full
  const cdf = c => { const i = clamp(Math.floor(c), 0, 5), j = Math.min(5, i + 1); return lerp(CD[i], CD[j], c - i); };
  const drag = (m, v, conf, gear) => { const q = 0.6125 * v * v, cl = m * G / (q * AC.S); return q * AC.S * (AC.cd0 + cdf(conf) + gear * AC.gear + AC.k * cl * cl); };
  const lapse = v => { const M = v / 340; return 1 - 0.9 * M + 0.5 * M * M; };

  // Start mit Vogelschlag bei hit = 'low' (80 kt), 'mid' (125 kt), 'late' (gleich nach V1) oder ohne (null);
  // act = 'stop' oder 'go'. Rechtes Triebwerk fällt bei 'mid' und 'late' ganz aus, bei 'low' bleibt der Schub fast voll.
  function takeoff(p) {
    const hv = { low: 80, mid: 125, late: AC.v1 + 3 }[p.hit] || 0, top = p.top || 1500, m = AC.m, dt = 0.25, tr = [], E = [];
    let t = 0, x = 0, h = 0, v = 0, conf = 3, gear = 1, ph = 'roll', th = 0, tL = 0, hit = null, stop = null, n2 = 1, tEnd = null;
    const ev = (k, b, s) => E.push({ k, t, x, h, b, s: s || '' });
    while (t < 400) {
      const vk = v / KT, sp = 0.3 + 0.7 * smooth(t, 0, 5); let T = AC.T0 / 2 * lapse(v) * sp;
      if (hit) n2 = p.hit === 'low' ? 0.93 : t < hit.t + 0.4 ? 1 : 0.02 + 0.98 * (1 - smooth(t, hit.t + 0.4, hit.t + 2.6)) * (0.7 + 0.3 * Math.sin((t - hit.t) * 9));
      let e1 = 1, brake = 0;
      if (stop !== null && t >= stop) { const u = smooth(t, stop, stop + 1); e1 = 1 - u; brake = u; }
      const T1 = T * e1, T2 = T * n2 * (hit ? e1 : 1), Tt = T1 + T2, thr = [sp * e1, sp * n2 * (stop !== null ? e1 : 1)];
      if (hv && !hit && vk >= hv) { hit = { t, x, h, v: vk }; ev('hit', p.hit === 'low' ? 'Gulls at 80 kt' : p.hit === 'mid' ? 'Gulls at 125 kt' : 'Gulls just after V1', 'bang, right engine'); if (p.act === 'stop') stop = t + 1.6; }
      if (!E.some(e => e.k === 'v1') && vk >= AC.v1 && stop === null) ev('v1', 'V1', AC.v1 + ' kt');
      const o = { t, x, z: 0, h, v: vk, conf, gear, th, yaw: 0, bank: 0, thr, brake, ph };
      tr.push(o); let gam = 0;
      if (ph === 'roll') {
        const D = drag(m, Math.max(v, 40), 3, 1) * Math.min(1, v * v / 1600) * 0.55, a = (Tt - D - 0.02 * m * G) / m - brake * 2.3;
        if (stop !== null && !E.some(e => e.k === 'rto') && t >= stop) ev('rto', 'Reject', 'idle, brakes, spoilers');
        v = Math.max(0, v + a * dt); x += v * dt;
        if (stop === null && v / KT >= AC.vr && x <= RWY.len) { ph = 'rot'; tL = t + 3; ev('rot', 'Rotate', ''); }
        if (stop !== null && v < 0.3) { if (tEnd === null) { tEnd = t; ev('halt', 'Stopped', ''); } if (t > tEnd + 6) break; }
        if (x > RWY.len && !E.some(e => e.k === 'over')) ev('over', 'Off the runway end', 'at ' + Math.round(v / KT) + ' kt');
        if (x > RWY.len + 260) break;                                 // zu langsam zum Abheben: Lauf endet hinter der Piste
      } else {
        const D = drag(m, v, conf, gear) * (hit && n2 < 0.5 ? 1.06 : 1), ex = (Tt - D) / (m * G); let a = 0;
        if (t < tL) a = ex * G * 0.8; else {
          if (!E.some(e => e.k === 'lof')) ev('lof', 'Lift-off', '');
          const vt = AC.v2 + (hit && n2 < 0.5 ? 0 : 12); if (vk < vt) a = ex * G * 0.35; gam = Math.asin(clamp(ex - a / G, 0.004, 0.3)) * smooth(t, tL, tL + 5);
          gear = 1 - smooth(t, tL + 4, tL + 13);
        }
        th = lerp(th, gam / DEG + (t < tL ? 9 * smooth(t, tL - 3, tL) : 7.5), 0.18);
        v += a * dt; x += v * Math.cos(gam) * dt; h += v * Math.sin(gam) * dt;
        if (h > top * FT) { ev('top', Math.round(top).toLocaleString('en-US') + ' ft', hit ? 'return to land' : ''); break; }
      }
      t += dt;
    }
    return fin({ kind: 'to', p, tr, E, hit, over: Math.max(0, tr[tr.length - 1].x - RWY.len), stopX: tr[tr.length - 1].x });
  }

  // Zwei Triebwerke weg in 2800 ft: Kurve zum See und Gleitflug. Weg fest vorgegeben, Höhe linear über die Strecke.
  const LAKE = { x: 19500, z: -7600 };
  function geese() {
    const dt = 0.25, tr = [], E = [], h1 = 2800 * FT, v0 = 215 * KT, tan = 0.105, xh = 8300;
    let t = 0, x = xh - v0 * 16, z = 0, h = h1 - v0 * 16 * tan, v = v0, yaw = 0, bank = 0, hit = null; const ev = (k, b, s) => E.push({ k, t, x, z, h, b, s: s || '' });
    ev('climb', 'Climbing, 215 kt', 'both engines at climb thrust');
    for (; x < xh; t += dt) { tr.push({ t, x, z, h, v: v / KT, conf: 0, gear: 0, th: 8, yaw: 0, bank: 0, thr: [0.86, 0.86], ph: 'air' }); x += v * dt; h += v * tan * dt; }
    hit = { t, x, h, v: v / KT }; ev('hit', 'Geese at 2,800 ft', 'both engines hit');
    const t0 = t, h0 = h; let s = 0;
    // zuerst Weg rechnen (Kurve mit 25° bis das Ziel voraus liegt), dann Höhe verteilen
    const W = []; let on = false;
    for (let k = 0; k < 2000; k++) {
      W.push({ t, x, z, yaw, bank, v }); v = lerp(v, 190 * KT, 0.012); const want = Math.atan2(LAKE.z - z, LAKE.x - x), er = want - yaw; if (Math.abs(er) < 0.015 && t > t0 + 3) on = true;
      const bt = t < t0 + 6 ? 0 : on ? clamp(er * 60, -10, 10) : 25 * Math.sign(er); bank = lerp(bank, bt, 0.08);
      yaw += G * Math.tan(bank * DEG) / v * dt; x += v * Math.cos(yaw) * dt; z += v * Math.sin(yaw) * dt; s += v * dt; t += dt;
      if (Math.hypot(x - LAKE.x, z - LAKE.z) < v * dt * 1.2) break;
    }
    const zoom = 60, gr = s / (h0 + zoom - 12); let q = 0;                 // kurzer Schwung nach oben, während die Fahrt sinkt
    W.forEach((w, i) => { const u = smooth(w.t, t0, t0 + 10), thr = 0.86 * (1 - smooth(w.t, t0 + 0.3, t0 + 4)) * (w.t < t0 + 4 ? 0.75 + 0.25 * Math.sin((w.t - t0) * 11) : 1) + 0.03;
      const hh = h0 + zoom * u - q / gr, fl = smooth(w.t, t0 + 45, t0 + 65); tr.push({ t: w.t, x: w.x, z: w.z, h: Math.max(hh, 12), v: w.v / KT, conf: 3 * fl, gear: 0, th: 8 - 6 * u + 3 * fl, yaw: w.yaw, bank: w.bank, thr: [thr, thr], ph: 'air' }); q += w.v * dt; });
    const at1 = (tt, k, b, ss) => { const o = at(tr, tt); E.push({ k, t: tt, x: o.x, z: o.z, h: o.h, b, s: ss }); };
    at1(t0 + 4, 'dual', 'No thrust', 'relight, start the APU'); at1(t0 + 14, 'glide', 'Best glide speed', 'choose where to land'); at1(t - 1, 'water', 'Over the lake', 'ditching drill complete');
    return fin({ kind: 'geese', p: {}, tr, E, hit, gr, sec: t - t0 });
  }

  // Vögel voraus im Steigflug: darüber oder darunter ausweichen (act 'up' | 'down' | 'none'); der Schwarm taucht weg
  function avoid(act) {
    const dt = 0.2, tr = [], E = [], v = 230 * KT, h1 = 2400 * FT, xh = 9000, tm = 16, tan0 = 0.06, see = 7.5;
    const ho = t => h1 + (t - tm) * v * tan0 + (act === 'none' ? 0 : (act === 'up' ? 62 : -40) * smooth(t, tm - see + 1.2, tm + 1.6) + (act === 'down' ? -Math.max(0, t - tm) * v * tan0 * 1.6 : 0));
    const dive = t => -46 * smooth(t, tm - 3.6, tm + 1.4);
    let last = 8; for (let t = 0; t <= 34; t += dt) { const g = Math.atan((ho(t + 0.1) - ho(t - 0.1)) / (0.2 * v)); last = lerp(last, g / DEG + 4, 0.35); tr.push({ t, x: xh + (t - tm) * v, z: 0, h: ho(t), v: 230 - (act === 'up' ? 9 : 0) * smooth(t, tm - 5, tm + 2), conf: 0, gear: 0, th: last, yaw: 0, bank: 0, thr: [0.86, 0.86], ph: 'air' }); }
    const miss = ho(tm) - (h1 + dive(tm)), bang = Math.abs(miss) < 8;
    E.push({ k: 'see', t: tm - see, x: xh - see * v, h: ho(tm - see), b: 'Birds ahead', s: '12 o’clock, same height' }, { k: bang ? 'hit' : 'pass', t: tm, x: xh, h: ho(tm), b: bang ? 'Strike' : 'Clear', s: bang ? 'the flock dived too' : Math.round(Math.abs(miss) / FT / 10) * 10 + (miss > 0 ? ' ft above the birds' : ' ft below the birds') });
    return fin({ kind: 'avoid', p: { act }, tr, E, hit: bang ? { t: tm, x: xh, h: ho(tm), v: 230 } : null, pass: { t: tm, x: xh, h: h1, dive }, miss });
  }

  // Stare im kurzen Endteil: weiter landen (act 'land') oder durchstarten ('ga')
  function approach(act) {
    const dt = 0.2, tr = [], E = [], tan3 = Math.tan(3 * DEG), xh = -190; let t = 0, x = -2100, v = AC.vapp * KT, h = 15.2 + 2100 * tan3, hit = null, th = 2.5, td = null, vs = 0, tG = null, n = 0.42, sp = 0;
    const ev = (k, b, s) => E.push({ k, t, x, h, b, s: s || '' }); ev('fin', 'Stable approach', '140 kt, landing flaps');
    while (t < 90) {
      if (!hit && x >= xh) { hit = { t, x, h, v: v / KT }; ev('hit', 'Starlings', act === 'ga' ? 'at high thrust' : 'at low thrust'); }
      if (!E.some(e => e.k === 'see') && x >= xh - 420) ev('see', 'Birds on short final', '');
      const s0 = Math.sin(t * 13) * 0.06;
      if (act === 'land') {
        n = td !== null ? 0.25 : hit ? lerp(n, 0.25, x > 60 ? 0.12 : 0.02) + s0 * 0.2 : 0.42;
        if (td === null) { if (x < 60) { h = 15.2 - x * tan3; } else { const u = clamp((x - 60) / 380, 0, 1); h = (15.2 - 60 * tan3) * Math.pow(1 - u, 1.7); v -= 0.45 * dt; th = 2.5 + 2.4 * u; if (u >= 1) { h = 0; td = t; ev('td', 'Touchdown', 'land and stop'); } } }
        else { v = Math.max(0, v - 2.1 * dt); th = 5 * (1 - smooth(t, td, td + 5)); sp = smooth(t, td, td + 1); }
      } else {
        if (tG === null && x >= xh - 330) { tG = t; ev('ga', 'Go-around', 'thrust levers forward'); vs = -v * tan3; }
        if (tG === null) h = 15.2 - x * tan3;
        else if (td === null) {
          const T1 = hit ? 0.95 - 0.67 * smooth(t, hit.t + 0.3, hit.t + 2.6) + s0 * 1.6 : lerp(0.42, 0.95, smooth(t, tG, tG + 5)); n = T1;
          vs += (hit && t > hit.t + 2 ? -1.0 : 1.35) * dt; vs = clamp(vs, -4.9, 1.2); h += vs * dt; v += (hit ? -1.15 : 0.1) * dt; th = lerp(th, hit ? 11 : 9, 0.08);
          if (h <= 0) { h = 0; td = t; ev('td', 'Hard touchdown', Math.round(v / KT) + ' kt, nose high, ' + Math.round(x / 10) * 10 + ' m down the runway'); }
        } else { n = 0.2; v = Math.max(0, v - 2.4 * dt); th = 11 * (1 - smooth(t, td, td + 1.6)); sp = smooth(t, td, td + 1); }
      }
      tr.push({ t, x, z: 0, h, v: v / KT, conf: 5, gear: 1, th, yaw: 0, bank: 0, thr: [n, n], ph: td === null ? 'app' : 'gnd', brake: sp });
      if (td !== null && v < 0.3) { ev('halt', 'Stopped', Math.round(x / 10) * 10 + ' m from the threshold'); break; }
      x += v * dt; t += dt;
    }
    return fin({ kind: 'app', p: { act }, tr, E, hit, stopX: x, tdX: E.find(e => e.k === 'td').x });
  }
  function fin(R) { R.T = R.tr[R.tr.length - 1].t; R.E.sort((a, b) => a.t - b.t); return R; }

  function at(tr, t) {
    let a = 0, b = tr.length - 1; if (t <= tr[0].t) return Object.assign({}, tr[0]); if (t >= tr[b].t) return Object.assign({}, tr[b]);
    while (b - a > 1) { const m = (a + b) >> 1; if (tr[m].t <= t) a = m; else b = m; }
    const p = tr[a], q = tr[b], u = (t - p.t) / (q.t - p.t), o = {}; for (const k in p) o[k] = typeof p[k] === 'number' ? lerp(p[k], q[k], u) : Array.isArray(p[k]) ? p[k].map((y, i) => lerp(y, q[k][i], u)) : p[k]; return o;
  }
  const evOf = (R, k) => R.E.find(e => e.k === k);
  return { G, KT, FT, NM, DEG, clamp, lerp, smooth, BIRDS, PARTS, VC, A_IN, BANDS, MEANS, RWY, AC, LAKE, energy, hitPart, largeBird, mediumFlock, ingest, share, habitat, scareStart, scare, takeoff, geese, avoid, approach, at, evOf };
})();
if (typeof module !== 'undefined') module.exports = BS;
