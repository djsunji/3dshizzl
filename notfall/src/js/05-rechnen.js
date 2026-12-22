// Rechenkern: Rauch in der Kabine, Räumung über die Rutschen, Notwasserung. Ohne Browser prüfbar (../pruefen.js).
// Flugzeugrahmen: x nach vorn (0 = Station OX), y ab Radunterkante, z nach rechts. Station X = Meter ab der Nase.
const NF = (function () {
  const DEG = Math.PI / 180, KT = 0.514444, FT = 0.3048;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const norm = a => ((a % 360) + 360) % 360, diff = (a, b) => { const d = norm(a - b); return d > 180 ? d - 360 : d; };
  const OX = 21, FLY = 3.39, MLG = 21.97;

  /* ---------- Ausrüstung nach Air OPS ---------- */
  // Handfeuerlöscher in der Kabine je MOPSC (CAT.IDE.A.250)
  const extinguishers = n => n < 7 ? 0 : n <= 30 ? 1 : n <= 60 ? 2 : n <= 200 ? 3 : n <= 300 ? 4 : n <= 400 ? 5 : n <= 500 ? 6 : n <= 600 ? 7 : 8;
  const axes = n => n > 200 ? 2 : 1;                         // CAT.IDE.A.255: Cockpit, über 200 Sitze eine zweite hinten
  const megaphones = n => n <= 60 ? 0 : n <= 99 ? 1 : 2;     // CAT.IDE.A.270
  // Flug über Wasser (CAT.IDE.A.285): Strecke (NM) zur Küste bzw. zu einem Notlandeplatz, Reisegeschwindigkeit in kt
  const raftDist = (gs, oei) => oei ? Math.min(400, 2 * gs) : Math.min(100, 0.5 * gs);

  /* ---------- Ausgänge und Sitze ---------- */
  const EXITS = [];
  [[1, 5.33, 3.44, 6.2], [2, 14.11, 3.55, 6.2], [3, 24.50, 3.55, 6.2], [4, 36.13, 3.44, 6.2]].forEach(([n, X, y, L]) => [-1, 1].forEach(sd =>
    EXITS.push({ id: n + (sd < 0 ? 'L' : 'R'), n, X, sd, x: OX - X, y, L, raft: n === 1 || n === 4 })));
  const SEATS = [];
  for (let r = 0; r < 4; r++) for (const z of [-1.32, -0.62, 0.62, 1.32]) SEATS.push({ X: 6.33 + r * 0.89, z });
  [[9.75, 5], [14.86, 13], [25.25, 13]].forEach(([X0, n]) => { for (let r = 0; r < n; r++) for (const z of [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5]) SEATS.push({ X: X0 + r * 0.737 + 0.13, z }); });
  const NPAX = SEATS.length;

  /* ---------- Lage nach einem Fahrwerksschaden ---------- */
  const GEAR = {
    ok: { n: 'Gear down', pitch: 0, roll: 0, dy: 0 },
    nose: { n: 'Nose gear collapsed', pitch: -5.4, roll: 0, dy: 0 },        // Nase tief, dreht um das Hauptfahrwerk
    main: { n: 'Left main gear collapsed', pitch: 0.8, roll: -6, dy: -0.35 }, // kippt nach links auf die Gondel
    belly: { n: 'Gear up', pitch: 0, roll: 0, dy: -1.15 },                  // liegt auf den Gondeln
  };
  // Höhe eines Punkts (Station X, y, z) nach der Lage; Drehpunkt Hauptfahrwerk am Boden
  function heightAt(g, X, y, z) { const G = GEAR[g], dx = MLG - X; return y * Math.cos(G.pitch * DEG) + dx * Math.sin(G.pitch * DEG) + G.dy - z * Math.sin(G.roll * DEG); }
  function slide(e, g) {
    const h = Math.max(0.2, heightAt(g, e.X, e.y, e.sd * 1.95)), a = Math.asin(Math.min(0.99, h / e.L)) / DEG;
    const k = a > 46 ? 'steep' : a < 21 ? 'shallow' : 'ok';
    return { h, a, k, f: k === 'ok' ? 1 : 0.7 };
  }

  /* ---------- Feuer und Wind ---------- */
  // Wind von «from» (Grad im Uhrzeigersinn ab der Nase, 0 = von vorn, 90 = von rechts), Vektor wohin er weht (x, z)
  const windVec = from => ({ x: -Math.cos(from * DEG), z: -Math.sin(from * DEG) });
  const FIRES = {
    none: { n: 'No fire' },
    engL: { n: 'Left engine', x: OX - 17.4, z: -5.75, y: 2.2, r: 5.5 },
    engR: { n: 'Right engine', x: OX - 17.4, z: 5.75, y: 2.2, r: 5.5 },
    fuelL: { n: 'Fuel under the left wing', x: OX - 21.5, z: -9, y: 0.4, r: 9.5 },
  };
  // Warum ein Ausgang nicht taugt: 'fire' (zu nah), 'smoke' (im Rauch), '' (frei)
  function blocked(e, o) {
    const F = FIRES[o.fire]; if (!F || F.x == null) return '';
    const w = windVec(o.from);
    for (const d of [1.95, 4.5, 7.5]) { const dx = e.x - F.x, dz = e.sd * d - F.z; if (Math.sign(F.z) === e.sd && Math.hypot(dx, dz) < F.r) return 'fire'; }
    if (o.kt < 3) return '';
    for (const d of [1.95, 4.5, 7.5]) { const dx = e.x - F.x, dz = e.sd * d - F.z, al = dx * w.x + dz * w.z, cr = Math.abs(dx * w.z - dz * w.x);
      if (al > 0 && al < 45 && cr < 2 + 0.24 * al) return 'smoke'; }
    return '';
  }
  const DOOR_T = 3.5, INFL_T = 5, RATE = 0.75, WALK = 1.1, SLIDE_T = 2.6, T0 = 14;
  // Räumung: o = { fire, from, kt, gear, open: null | [id…] } → Ausgänge, Weg jedes Fluggasts, Zeiten ab dem Kommando
  function evac(o) {
    const ex = EXITS.map(e => { const why = blocked(e, o), s = slide(e, o.gear); return Object.assign({}, e, { why, s, use: o.open ? o.open.includes(e.id) : !why }); });
    const use = ex.filter(e => e.use), pax = [];
    use.forEach(e => { e.free = DOOR_T + INFL_T; e.cnt = 0; e.rate = RATE * e.s.f * (e.why ? 0.45 : 1); });
    if (use.length) {
      const L = SEATS.map((s, i) => ({ i, s, d: Math.min(...use.map(e => Math.abs(e.X - s.X))) })).sort((a, b) => a.d - b.d);
      for (const q of L) {
        let best = null;
        for (const e of use) { const dist = Math.abs(e.X - q.s.X) + Math.abs(q.s.z), arr = 2 + dist / WALK, t = Math.max(arr, e.free) + 1 / e.rate; if (!best || t < best.t - 1e-9) best = { e, t, dist }; }
        best.e.free = best.t; best.e.cnt++;
        pax.push({ i: q.i, X: q.s.X, z: q.s.z, e: best.e.id, k: best.e.cnt, out: best.t, gnd: best.t + SLIDE_T, dist: best.dist });
      }
    }
    const total = pax.length ? Math.max(...pax.map(p => p.gnd)) : Infinity;
    // Sammelplatz: 100 m gegen den Wind
    const w = windVec(o.from), as = { x: -w.x * 100, z: -w.z * 100 };
    if (Math.abs(as.z) < 45) as.z = 45 * (o.fire === 'engR' ? -1 : 1);
    return { ex, use, pax, total, ok: total <= 90, as, bad: ex.filter(e => e.use && e.why) };
  }

  /* ---------- Rauch in der Kabine: zwölf Zonen von vorn nach hinten, Feuer wächst, bis es bekämpft wird ---------- */
  const NZ = 12, CX0 = 4.0, CX1 = 38.2, zoneX = i => CX0 + (i + 0.5) * (CX1 - CX0) / NZ;
  const SRC = { lav: { n: 'Aft lavatory', X: 35.1, y: 4.0, z: 0.95 }, bin: { n: 'Lithium battery in a bin', X: 20.9, y: 5.1, z: 1.05 }, galley: { n: 'Forward galley oven', X: 4.4, y: 4.5, z: 0.75 } };
  // o: { src, act: 'fast' | 'slow' | 'none', recirc: bool, div: min bis zur Landung }; Minuten; Alarm bei 1 min
  function smoke(o) {
    const T = 32, dt = 1 / 30, out = [], z = new Array(NZ).fill(0), s0 = clamp(Math.floor((SRC[o.src].X - CX0) / (CX1 - CX0) * NZ), 0, NZ - 1);
    let q = 0, un = null, lost = null;
    const tf = o.act === 'fast' ? 1.8 : o.act === 'slow' ? 6 : 1e9;
    for (let n = 0; n <= T / dt; n++) {
      const t = n * dt;
      if (t > 0.5) q = t < tf ? Math.min(1, 0.06 + 0.0082 * Math.pow(t - 0.5, 2)) : Math.max(0, q - dt * (o.act === 'fast' ? 0.12 : 0.035));
      const mean = z.reduce((a, b) => a + b, 0) / NZ, nz = z.slice();
      for (let i = 0; i < NZ; i++) {
        const a = z[Math.max(0, i - 1)], b = z[Math.min(NZ - 1, i + 1)];
        let d = 0.9 * (a + b - 2 * z[i]) + 1.6 * ((i ? a : 0) - z[i]);                       // mischen, langsamer Zug zum Ausflussventil hinten
        d -= z[i] * (i >= NZ - 2 ? 1.6 : 0.16);                                    // verlässt die Kabine hinten
        if (o.recirc) d += 1.7 * (mean - z[i]) + 0.05 * mean; else d -= z[i] * 0.2; // Umluft verteilt den Rauch überall, ohne sie nur Frischluft
        if (i === s0) d += q * 15;
        nz[i] = Math.max(0, z[i] + d * dt);
      }
      for (let i = 0; i < NZ; i++) z[i] = nz[i];
      const mx = z.reduce((a, b) => a + b, 0) / NZ;
      if (un === null && mx > 0.62) un = t;
      if (lost === null && q >= 0.98) lost = t;
      if (n % 6 === 0) out.push({ t, q, z: z.map(v => Math.min(1.6, v)), m: mx });
    }
    if (lost !== null && (un === null || un > lost + 1)) un = lost + 1;                 // Feuer ausser Kontrolle: auch ohne dichten Rauch nicht mehr zu halten
    const at = t => { const u = clamp(t / (6 * dt), 0, out.length - 1), i = Math.floor(u), j = Math.min(out.length - 1, i + 1), f = u - i;
      return { q: lerp(out[i].q, out[j].q, f), m: lerp(out[i].m, out[j].m, f), z: out[i].z.map((v, k) => lerp(v, out[j].z[k], f)) }; };
    return { at, un, lost, tf, land: 2 + o.div, safe: un === null || un > 2 + o.div, front: Math.max(...out.map(r => r.z[0])) };
  }
  const vis = s => s < 0.02 ? 30 : Math.min(30, 0.9 / s);    // Sichtweite (m) aus der Rauchdichte einer Zone

  /* ---------- Notwasserung ---------- */
  const TAS = 125, SINK = 1.0;                               // kt, m/s beim Aufsetzen
  const swellLen = h => 60 + 30 * h, swellC = L => Math.sqrt(9.81 * L / (2 * Math.PI));
  // o: { hdg, swFrom, swH (m), windFrom, wind (kt), sec: bool }
  function ditch(o) {
    const L = swellLen(o.swH), c = swellC(L), hw = o.wind * Math.cos(diff(o.windFrom, o.hdg) * DEG), xw = o.wind * Math.sin(diff(o.windFrom, o.hdg) * DEG);
    const gs = TAS - hw, v = gs * KT, rel = diff(o.hdg, o.swFrom);          // 0 = gegen die Dünung, ±90 = entlang
    const slope = Math.PI * o.swH / L, co = Math.cos(rel * DEG);
    const strong = o.wind >= 30;
    // Auf dem Rücken der Dünung aufgesetzt fällt die Fläche weg; der nächste Hang kommt nach dem ersten Stoss, langsamer
    const back = strong && Math.abs(co) > 0.35 && hw > 0.7 * o.wind;
    const enc = Math.abs(v * co + c * Math.sign(co || 1) * (Math.abs(co) > 0.05 ? Math.abs(co) : 0)) * slope * (co < 0 ? 0.85 : 1) * (back ? 0.28 : 1);
    const second = o.sec ? 0.3 * Math.abs(Math.sin(rel * DEG)) * (Math.sin(diff(o.hdg, norm(o.swFrom + 90)) * DEG + Math.PI / 2) > 0 ? 1 : 0.4) : 0;
    const impact = SINK + enc + second + Math.max(0, Math.abs(xw) - 15) * 0.12;
    const level = impact < 1.9 ? 'good' : impact < 3 ? 'hard' : 'bad';
    return { gs, hw, xw, rel, along: Math.abs(co) < 0.26, into: co > 0.26, L, c, slope, enc, impact, fpm: impact / FT * 60, level, back };
  }
  // Bester Kurs: bis 30 kt entlang der Dünung mit Gegenwindanteil, darüber in den Wind auf den Rücken der Dünung
  function bestHdg(o) {
    if (o.wind >= 30) return norm(Math.round(o.windFrom / 10) * 10);
    const a = norm(o.swFrom + 90), b = norm(o.swFrom - 90), h = x => o.wind * Math.cos(diff(o.windFrom, x) * DEG), s = x => o.sec ? -Math.cos(diff(x, norm(o.swFrom + 90)) * DEG) * 0.5 : 0;
    return h(a) + s(a) >= h(b) + s(b) - 1e-6 ? a : b;
  }
  // Schwimmlage: Schaden hinten → Wasser in der Kabine, Heck tiefer. WL = Wasserlinie im Flugzeugrahmen bei x = 0
  const FLOAT = { good: { pitch: 1.0, wl: 2.75 }, hard: { pitch: 3.2, wl: 2.85 }, bad: { pitch: 5.5, wl: 3.0 } };
  function floatExits(level) { const F = FLOAT[level]; return EXITS.map(e => { const free = e.y + Math.tan(F.pitch * DEG) * e.x - F.wl; return Object.assign({}, e, { free, use: free > 0.15 && (e.raft || free > 0.3) }); }); }
  const DT = { BRACE: 48, TD: 62, STOP: 72, DOOR: 78, RAFT: 83 };
  const RAFT = { rated: 55, over: 82 };                      // Lehrwerte je Rutschenfloss: Nennzahl und Überlast (1,5 ×)
  function ditchEvac(level) {
    const ex = floatExits(level), rafts = ex.filter(e => e.raft && e.use), pax = [];
    const aids = ex.filter(e => !e.raft && e.use);
    [...rafts, ...aids].forEach(e => { e.free_t = DT.RAFT + 1; e.cnt = 0; });
    SEATS.map((s, i) => ({ i, s, d: Math.min(...rafts.map(e => Math.abs(e.X - s.X))) })).sort((a, b) => a.d - b.d).forEach(q => {
      let best = null;
      for (const e of rafts) { if (e.cnt >= RAFT.over) continue; const dist = Math.abs(e.X - q.s.X) + Math.abs(q.s.z), t = Math.max(DT.DOOR + 2 + dist / WALK, e.free_t) + 1 / 0.95; if (!best || t < best.t) best = { e, t, dist }; }
      // Flösse voll: die Rutschen der Türen 2 und 3 dienen als Schwimmhilfe
      if (!best) for (const e of aids) { const dist = Math.abs(e.X - q.s.X) + Math.abs(q.s.z), t = Math.max(DT.DOOR + 6 + dist / WALK, e.free_t) + 1 / 0.75; if (!best || t < best.t) best = { e, t, dist }; }
      best.e.free_t = best.t; best.e.cnt++; pax.push({ i: q.i, X: q.s.X, z: q.s.z, e: best.e.id, k: best.e.cnt, out: best.t, dist: best.dist });
    });
    return { ex, rafts, pax, cap: rafts.length * RAFT.over, aids, left: aids.reduce((a, e) => a + e.cnt, 0), total: Math.max(...pax.map(p => p.out)) };
  }
  // Wind aus dem Seegang (Lehrbuchwerte, Beaufort)
  const SEA = [[0, 'Glassy, mirror-like'], [4, 'Small ripples, no foam'], [7, 'Small waves, very few whitecaps'], [11, 'Many whitecaps'], [22, 'White foam crests everywhere, some spray'], [28, 'Foam blown into streaks along the wind'], [34, 'Long streaks, spindrift off the crests']];
  const seaState = k => { let r = SEA[0]; for (const s of SEA) if (k >= s[0]) r = s; return r[1]; };
  return { DEG, KT, FT, OX, FLY, MLG, clamp, lerp, smooth, norm, diff, extinguishers, axes, megaphones, raftDist, EXITS, SEATS, NPAX, GEAR, heightAt, slide, windVec, FIRES, blocked, evac, DOOR_T, INFL_T, SLIDE_T, WALK, RATE, T0,
    NZ, CX0, CX1, zoneX, SRC, smoke, vis, TAS, swellLen, swellC, ditch, bestHdg, FLOAT, floatExits, DT, RAFT, ditchEvac, seaState };
})();
if (typeof module !== 'undefined') module.exports = NF;
