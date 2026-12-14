// Rechnungen ohne Bild: Wirbelschleppen (Stärke, Sinken, Bodeneffekt, Seitenwind, Zerfall), die Begegnung eines
// folgenden Flugzeugs mit den Wirbeln (Rollmoment, Querneigung), Staffelung nach ICAO und RECAT-EU, Microburst
// (Oseguera-Bowles) und der Flug der E195-E2 hindurch (Massenpunkt in der senkrechten Ebene, mit Wind).
// Alles in SI (m, s, kg, N); kt und ft nur für die Anzeige. Auch mit node prüfbar:
//   node -e "const W=require('./wirbelschleppen/src/js/05-rechnen.js'); console.log(W.wakeOf('heavy'))"
// Werte sind gerundete Lehrwerte, keine Herstellerdaten.
const WK = (function () {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, NM = 1852, DEG = Math.PI / 180, RHO0 = 1.225;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const ELEV = 1400;                                       // Flugplatzhöhe in ft (wie Piste 27 der Startstrecken)
  const atm = hft => { const h = hft * FT, T = 288.15 - 0.0065 * h, d = Math.pow(T / 288.15, 5.2559); return { rho: RHO0 * d * 288.15 / T, sigma: d * 288.15 / T, delta: d }; };
  const RHO = atm(ELEV).rho;

  /* ---------- Flugzeuge ---------- */
  // m: übliche Masse im Anflug (kg), mtom, b Spannweite, S Fläche, len Länge, vapp/vr Fahrt (kt), Rx: Trägheitsradius um
  // die Längsachse in Spannweiten, clc: grösstes Rollmoment der Steuerung (Querruder und Spoiler), Kategorien ICAO und RECAT-EU
  const AC = {
    super: { name: 'Super (A380)', short: 'A380', mtom: 575000, b: 79.8, icao: 'J', recat: 'A', table: true },
    heavy: { name: 'Boeing 777-300ER', short: 'B777', mtom: 351500, m: 220000, b: 64.8, S: 440, len: 73.9, vapp: 145, vr: 155, acc: 1.75, gam: 4.2, Rx: 0.18, clc: 0.045, icao: 'H', recat: 'B', ex: 'B777, A350, B787' },
    e195: { name: 'Embraer E195-E2', short: 'E195-E2', mtom: 61500, m: 52000, b: 35.12, S: 103, len: 41.5, vapp: 135, vr: 130, acc: 2.3, gam: 6.5, Rx: 0.18, clc: 0.05, icao: 'M', recat: 'D', ex: 'A320, B737, E195-E2' },
    c172: { name: 'Cessna 172', short: 'C172', mtom: 1157, m: 1050, b: 11.0, S: 16.2, len: 8.3, vapp: 65, vr: 55, acc: 1.5, gam: 4.5, Rx: 0.13, clc: 0.07, icao: 'L', recat: 'F', ex: 'C172, PA-28, DA42' },
  };
  const TYPES = ['heavy', 'e195', 'c172'];

  /* ---------- Staffelung ---------- */
  // ICAO Doc 4444 (PANS-ATM) 8.7.3: Radarstaffelung im Anflug (NM) und Startfolge (min); fehlt ein Paar: nur die
  // gewöhnliche Radarstaffelung (MRS, meist 3 NM, unter Bedingungen 2,5 NM)
  const ICAO_CAT = { J: 'Super', H: 'Heavy', M: 'Medium', L: 'Light' };
  const ICAO_ARR = { J: { H: 5, M: 7, L: 8 }, H: { H: 4, M: 5, L: 6 }, M: { L: 5 } };
  const ICAO_DEP = { J: { H: 2, M: 3, L: 3 }, H: { M: 2, L: 2 }, M: { L: 2 } };
  // RECAT-EU (EUROCONTROL, Ausgabe 2015): sechs Kategorien, Anflug in NM, Start in s
  const RECAT_CAT = { A: 'Super Heavy', B: 'Upper Heavy', C: 'Lower Heavy', D: 'Upper Medium', E: 'Lower Medium', F: 'Light' };
  const RECAT_ARR = { A: { A: 3, B: 4, C: 5, D: 5, E: 6, F: 8 }, B: { B: 3, C: 4, D: 4, E: 5, F: 7 }, C: { C: 3, D: 3, E: 4, F: 6 }, D: { F: 5 }, E: { F: 4 }, F: { F: 3 } };
  const RECAT_DEP = { A: { B: 100, C: 120, D: 140, E: 160, F: 180 }, B: { D: 100, E: 120, F: 140 }, C: { D: 80, E: 100, F: 120 }, D: { F: 120 }, E: { F: 100 }, F: { F: 80 } };
  const MRS = 3;
  // Mindestabstand für ein Paar: { v: Wert, u: 'NM' | 's', wake: true, wenn er wegen der Wirbel gilt }
  function minimum(scheme, kind, lead, foll) {
    const a = AC[lead], b = AC[foll];
    if (scheme === 'recat') {
      const t = (kind === 'dep' ? RECAT_DEP : RECAT_ARR)[a.recat] || {}, v = t[b.recat];
      if (kind === 'dep') return v ? { v, u: 's', wake: true } : { v: 60, u: 's', wake: false };
      return v ? { v, u: 'NM', wake: v > MRS - 0.01 && !(a.recat === b.recat && v <= MRS) } : { v: MRS, u: 'NM', wake: false };
    }
    const t = (kind === 'dep' ? ICAO_DEP : ICAO_ARR)[a.icao] || {}, v = t[b.icao];
    if (kind === 'dep') return v ? { v: v * 60, u: 's', wake: true } : { v: 60, u: 's', wake: false };
    return v ? { v, u: 'NM', wake: true } : { v: MRS, u: 'NM', wake: false };
  }

  /* ---------- Wirbelpaar ---------- */
  // Elliptisch verteilter Auftrieb: Abstand der Wirbel b0 = π/4 · b, Zirkulation Γ0 = m·g / (ρ·V·b0),
  // Sinkgeschwindigkeit w0 = Γ0 / (2π·b0), Bezugszeit t0 = b0 / w0. Klappen draussen: der Auftrieb verteilt sich auf
  // mehrere Wirbel, die sich gegenseitig stören (im Modell 15 % schwächer).
  function wakeOf(type, o) {
    o = o || {}; const a = AC[type], m = o.m || a.m, V = (o.kt || a.vapp) * KT, rho = o.rho || RHO;
    const b0 = Math.PI / 4 * a.b, G0 = m * G / (rho * V * b0) * (o.flaps ? 0.85 : 1), w0 = G0 / (2 * Math.PI * b0);
    return { b0, G0, w0, t0: b0 / w0, rc: 0.035 * a.b + 0.25, V, m };
  }
  // Zerfall: Γ* bleibt fast gleich (Diffusion), bis die Turbulenz die Wirbel zerreisst (T2: ruhig 5 t0, leicht 3 t0,
  // mässig 2 t0); in Bodennähe (unter b0) zerfallen sie schneller.
  const AIR = { calm: { T2: 5.0, k: 0.85 }, light: { T2: 3.0, k: 1.0 }, mod: { T2: 2.0, k: 1.3 } };
  // Ein Querschnitt: zwei Wirbel (links Γ < 0, rechts Γ > 0; von hinten gesehen dreht der linke im Uhrzeigersinn) und
  // ihre Spiegelbilder unter dem Boden. Gibt alle ds Sekunden { zL, yL, zR, yR, g } zurück (ohne Wind).
  function stripRun(h0, wk, air, tMax, ds) {
    const A = AIR[air] || AIR.light, n = Math.ceil(tMax / ds) + 1, out = new Float32Array(n * 5);
    let zL = -wk.b0 / 2, zR = wk.b0 / 2, yL = h0, yR = h0, g = 1;
    const rc2 = wk.rc * wk.rc, G0 = wk.G0, dt = Math.min(0.5, ds / 2);
    const vel = (z, y, zs, ys, Gs) => { const dz = z - zs, dy = y - ys, r2 = dz * dz + dy * dy + 1e-6, f = (1 - Math.exp(-r2 / rc2)) / (2 * Math.PI * r2); return [-Gs * dy * f, Gs * dz * f]; };
    const deriv = (zL, yL, zR, yR, g) => {
      const Gm = G0 * g, vs = [[zL, yL, -Gm], [zR, yR, Gm], [zL, -yL, Gm], [zR, -yR, -Gm]];
      const at = (z, y, skip) => { let u = 0, v = 0; vs.forEach((s, i) => { if (i === skip) return; const q = vel(z, y, s[0], s[1], s[2]); u += q[0]; v += q[1]; }); return [u, v]; };
      const a = at(zL, yL, 0), b = at(zR, yR, 1);
      return [a[0], a[1], b[0], b[1]];
    };
    let t = 0, k = 0;
    const put = () => { out[k * 5] = zL; out[k * 5 + 1] = yL; out[k * 5 + 2] = zR; out[k * 5 + 3] = yR; out[k * 5 + 4] = g; k++; };
    put();
    while (k < n) {
      const tEnd = k * ds;
      while (t < tEnd - 1e-9) {
        const h = Math.min(dt, tEnd - t), d1 = deriv(zL, yL, zR, yR, g);
        const d2 = deriv(zL + d1[0] * h / 2, yL + d1[1] * h / 2, zR + d1[2] * h / 2, yR + d1[3] * h / 2, g);
        zL += d2[0] * h; yL += d2[1] * h; zR += d2[2] * h; yR += d2[3] * h;
        yL = Math.max(yL, wk.rc * 1.2); yR = Math.max(yR, wk.rc * 1.2);
        const ts = t / wk.t0, ground = Math.min(yL, yR) < wk.b0 ? 0.12 : 0;
        const rate = 0.025 + (ts > A.T2 ? A.k * Math.min(1, (ts - A.T2) / 1.2) : 0) + ground;
        g *= Math.exp(-rate * h / wk.t0);
        t += h;
      }
      put();
    }
    return out;
  }

  /* ---------- Flugwege (kinematisch) ---------- */
  // Koordinaten wie in den Startstrecken: x in Startrichtung 27 (0 = Anfang der Piste), y Höhe über der Piste, z rechts.
  const RWY = { thr: 250, len: 2200, gs: 3 * DEG, aim: 250 + 300 };
  // Anflug auf Piste 27: 3°-Gleitweg (über der Schwelle 50 ft), Ausschweben, Aufsetzen, Ausrollen.
  // o.x0: Start (m vor der Schwelle), o.t0: Zeit am Start, o.hw: Gegenwind (kt, − Rückenwind), o.low: so viele m unter dem Gleitweg (auf den ersten 2 km langsam hinunter, unter 750 ft zurück auf den Gleitweg), o.beyond: Zielpunkt weiter (m). Gibt Spur mit { t, x, h, v (Fahrt m/s), gs, lift (0…1), th (Längsneigung °), gear, flap } alle dt s.
  function approach(type, o) {
    const a = AC[type], V = (o.kt || a.vapp) * KT, gsp = V - (o.hw || 0) * KT, dt = o.dt || 0.25;
    const gam = 3 * DEG, aim = RWY.aim + (o.beyond || 0), low = o.low || 0;
    const flareH = Math.max(4, a.b * 0.28), xF = aim - flareH / Math.tan(gam), xTd = xF + flareH / Math.tan(gam) * 1.9;
    const dec = type === 'heavy' ? 1.9 : type === 'e195' ? 2.4 : 1.6, out = [];
    const x0 = RWY.thr - o.x0; let x = x0, t = o.t0 || 0, v = gsp, tTd = null, h = (aim - x) * Math.tan(gam);
    for (let i = 0; i < 40000; i++) {
      let lift = 1, th = type === 'c172' ? 2 : 3.5;
      if (x < xF) { h = (aim - x) * Math.tan(gam); if (low) h -= low * clamp((h - 80) / 150, 0, 1) * clamp((x - x0) / 2000, 0, 1); }
      else if (x < xTd) { const u = (x - xF) / (xTd - xF); h = flareH * Math.pow(1 - u, 2); th += 2.5 * u; }
      else { h = 0; if (tTd === null) tTd = t; }
      if (tTd !== null) { const s = t - tTd; lift = clamp(1 - s / 4.5, 0, 1); th = Math.max(0, th * (1 - s / 4)); v = Math.max(0, v - dec * dt * clamp(s / 2, 0, 1)); }
      out.push({ t, x, h, v: tTd === null ? V : Math.max(0, v + (o.hw || 0) * KT), gs: v, lift, th, gear: 1, flap: 1, td: tTd !== null });
      if (tTd !== null && v < 8 * KT) break;
      x += v * dt; t += dt;
    }
    return out;
  }
  // Start auf Piste 27 vom Anfang: Rollen, Rotieren bei VR, Abheben, Steigen. o.t0: Zeit beim Lösen der Bremsen,
  // o.late: später rotieren und flacher steigen (schwer beladen), o.tMax: Dauer der Spur.
  function takeoff(type, o) {
    const a = AC[type], acc = a.acc * (o.late ? 0.6 : 1), Vr = a.vr * KT * (o.late ? 1.06 : 1), gam = a.gam * (o.late ? 0.3 : 1) * DEG, dt = o.dt || 0.25, hw = (o.hw || 0) * KT;
    const out = []; let t = o.t0 || 0, x = 0, h = 0, v = 0, rot = null, lof = null, gamNow = 0;
    for (let i = 0; i < 40000 && t <= (o.t0 || 0) + (o.tMax || 160); i++) {
      let lift = 0, th = 0;
      if (rot === null) { v += acc * dt; if (v - hw >= 0 && v >= Vr) rot = t; }
      else {
        const s = t - rot; th = Math.min(s * 3, type === 'c172' ? 8 : 15); lift = clamp(s / 3, 0, 1);
        if (s >= 3 && lof === null) lof = t;
        if (lof !== null) { gamNow = Math.min(gam, gamNow + 1.2 * DEG * dt); h += (v - hw) * Math.sin(gamNow) * dt; }
        v += acc * 0.25 * dt * (lof !== null ? 0.4 : 1);
      }
      out.push({ t, x, h, v, gs: v - hw, lift, th: lof !== null ? Math.max(th, gamNow / DEG + 6) : th, gear: lof !== null && t - lof > 4 ? Math.max(0, 1 - (t - lof - 4) / 6) : 1, flap: 0.5, rot: rot !== null && t - rot < dt, lof: lof !== null && t - lof < dt });
      x += (v - hw) * Math.cos(gamNow) * dt; t += dt;
    }
    return out;
  }
  // Waagrechter Flug in der Höhe hft (für die Lektionen zum Sinken der Wirbel)
  function level(type, o) {
    const a = AC[type], V = (o.kt || a.vapp + 60) * KT, dt = o.dt || 0.25, out = [];
    for (let t = o.t0 || 0, x = o.x0 || -12000; t <= (o.t0 || 0) + o.tMax; t += dt, x += (V - (o.hw || 0) * KT) * dt)
      out.push({ t, x, h: o.hft * FT, v: V, gs: V - (o.hw || 0) * KT, lift: 1, th: 2.5, gear: o.flaps ? 1 : 0, flap: o.flaps ? 1 : 0 });
    return out;
  }
  // Ort auf einer Spur zur Zeit t (linear)
  function at(tr, t) {
    if (!tr.length) return null; const dt = tr.length > 1 ? tr[1].t - tr[0].t : 1, f = (t - tr[0].t) / dt;
    if (f <= 0) return tr[0]; if (f >= tr.length - 1) return tr[tr.length - 1];
    const i = Math.floor(f), u = f - i, A = tr[i], B = tr[i + 1], o = {};
    for (const k in A) o[k] = typeof A[k] === 'number' ? lerp(A[k], B[k], u) : A[k];
    return o;
  }

  /* ---------- Die Spur der Wirbel hinter einem Flugzeug ---------- */
  // Alle dtg Sekunden entsteht ein Querschnitt, der sich danach für sich allein bewegt (2-D-Näherung). Wind: hw Gegenwind
  // (kt, trägt die Wirbel nach hinten), xw Seitenwind von links (kt, trägt sie nach rechts, + z).
  function wake(type, tr, o) {
    const dtg = o.dtg || 1, ds = o.ds || 1, tMax = o.tMax || 200, air = o.air || 'light';
    const t0 = tr[0].t, t1 = tr[tr.length - 1].t, n = Math.floor((t1 - t0) / dtg) + 1, S = [];
    const base = wakeOf(type, { m: o.m, kt: o.kt, flaps: o.flaps });
    for (let i = 0; i < n; i++) {
      const tg = t0 + i * dtg, p = at(tr, tg), wk = Object.assign({}, base);
      const V = Math.max(p.v, 20 * KT); wk.G0 = base.G0 * (base.V / V) * p.lift;
      if (wk.G0 < 1) { S.push({ tg, x: p.x, h: p.h, G0: 0 }); continue; }
      wk.w0 = wk.G0 / (2 * Math.PI * wk.b0); wk.t0 = base.t0; // Zeitmass fest (vom Flug), damit der Zerfall nicht vom Rollen abhängt
      S.push({ tg, x: p.x, h: p.h, G0: wk.G0, run: stripRun(p.h, wk, air, tMax, ds) });
    }
    return { S, dtg, ds, tMax, base, hw: (o.hw || 0) * KT, xw: (o.xw || 0) * KT, t0, type, b: AC[type].b };
  }
  // Wirbel eines Querschnitts i im Alter tau: { x, zL, yL, zR, yR, G } (mit Wind) oder null
  function stripAt(W, i, tau) {
    const s = W.S[i]; if (!s || !s.run || tau < 0 || tau > W.tMax) return null;
    const f = tau / W.ds, k = Math.min(Math.floor(f), s.run.length / 5 - 2), u = f - k, r = s.run, j = k * 5;
    const L = q => lerp(r[j + q], r[j + 5 + q], u), dz = W.xw * tau;
    return { x: s.x - W.hw * tau, zL: L(0) + dz, yL: L(1), zR: L(2) + dz, yR: L(3), G: s.G0 * L(4), G0: s.G0 };
  }
  // Querschnitt, der zur Zeit t gerade bei x liegt (Index mit Bruchteil) oder −1
  function stripNear(W, x, t) {
    const S = W.S, n = S.length; let lo = 0, hi = n - 1;
    const xs = i => S[i].x - W.hw * (t - S[i].tg);
    while (hi > 0 && S[hi].tg > t) hi--;
    if (hi <= 0 || xs(0) > x || xs(hi) < x) return -1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs(m) < x) lo = m; else hi = m; }
    const a = xs(lo), b = xs(hi); return lo + (b > a ? (x - a) / (b - a) : 0);
  }
  // Wind der Wirbel an einem Punkt (z, y) des Querschnitts: [quer, senkrecht] in m/s
  function induced(v, rc, z, y) {
    let u = 0, w = 0; const rc2 = rc * rc;
    for (const [zs, ys, Gs] of [[v.zL, v.yL, -v.G], [v.zR, v.yR, v.G], [v.zL, -v.yL, v.G], [v.zR, -v.yR, -v.G]]) {
      const dz = z - zs, dy = y - ys, r2 = dz * dz + dy * dy + 1e-6, f = Gs * (1 - Math.exp(-r2 / rc2)) / (2 * Math.PI * r2); u += -dy * f; w += dz * f;
    }
    return [u, w];
  }
  // Rollmoment der Wirbel auf ein folgendes Flugzeug (Streifenmethode, elliptische Flügeltiefe), bezogen auf q·S·b
  function rollOn(v, rc, foll, V, z, y, bank) {
    const a = AC[foll], n = 16, a0 = 5.0, cb = Math.cos(bank || 0), sb = Math.sin(bank || 0); let s = 0, wc = 0;
    for (let i = 0; i < n; i++) {
      const e = -1 + (i + 0.5) * 2 / n, yy = e * a.b / 2, c = Math.sqrt(1 - e * e) * 4 / Math.PI * a.S / a.b;
      const w = induced(v, rc, z + yy * cb, y + yy * sb)[1];
      s += c * (w / V) * a0 * yy * (a.b / n); if (Math.abs(e) < 0.2) wc += w / 2;
    }
    return { cl: s / (a.S * a.b), w: wc };
  }
  // Begegnung: das folgende Flugzeug fliegt seine Spur trF; die Wirbel kommen von W. Gibt eine Spur alle dt s mit
  // Rollmoment der Wirbel (clv), der Steuerung (clc), Querneigung (bank, °), Alter und Stärke des nächsten Wirbels,
  // Abstand und Höhe dazu; dazu die grössten Werte.
  function encounter(W, trF, foll, o) {
    const a = AC[foll], dt = 0.05, out = [], rc = W.base.rc;
    const m = a.m, Ixx = m * Math.pow(a.Rx * a.b, 2);
    // Seitlich: in der Luft fliegt das folgende Flugzeug genau entlang des rechten Wirbels (schlimmster Fall, b0/2 rechts
    // der Achse), über der Piste auf der Pistenachse.
    const offAir = o.off === undefined ? W.base.b0 / 2 : o.off;
    let off = 0;
    let phi = 0, p = 0, clc = 0, dh = 0, maxBank = 0, maxR = 0, tMax = null, near = Infinity, maxDrop = 0, tUp = null;
    const T0 = trF[0].t, T1 = Math.min(trF[trF.length - 1].t, o.tEnd || 1e9);
    for (let t = T0, k = 0; t <= T1; t += dt, k++) {
      const P = at(trF, t), V = Math.max(P.v, 15 * KT), q = 0.5 * RHO * V * V, Kq = q * a.S * a.b / Ixx;
      const Lp = q * a.S * a.b * a.b * 0.45 / (2 * V * Ixx);
      let clv = 0, info = null, wv = 0;
      off = offAir * Math.min(1, Math.max(0, (P.h - 25) / 55));
      const f = P.h > 0.3 || P.lift > 0.2 ? stripNear(W, P.x, t) : -1;
      if (f >= 0) {
        const i = Math.floor(f), tau = t - W.S[i].tg, v = stripAt(W, i, tau);
        if (v && v.G > 1) {
          const y = Math.max(P.h + dh, 0) + a.b * 0.05, r = rollOn(v, rc, foll, V, off, y, phi * DEG);
          clv = r.cl; wv = r.w;
          const dL = Math.hypot(v.zL - off, v.yL - y), dR = Math.hypot(v.zR - off, v.yR - y), nv = dL < dR ? [v.zL, v.yL] : [v.zR, v.yR];
          info = { tau, G: v.G, g: v.G / W.base.G0, d: Math.min(dL, dR), dz: nv[0] - off, dy: nv[1] - y, w: r.w };
          near = Math.min(near, info.d);
        }
      }
      // über 45° Querneigung: das Flugzeug wird aus dem Wirbel geworfen, die Besatzung fängt es ab
      if (tUp !== null) { const k = Math.exp(-(t - tUp) / 1.5); clv *= k; wv *= k; }
      // Besatzung: hält die Flügel waagrecht, mit voller Steuerung, wenn nötig (Reaktion 0,4 s)
      const want = clamp(-(1.6 * phi * DEG + 1.1 * p) * (2.2 / Math.max(Kq, 0.5)), -a.clc, a.clc);
      clc += (want - clc) * Math.min(1, dt / 0.4);
      const onGround = P.h < 0.3 && P.lift < 0.2;
      if (onGround) { phi *= 0.9; p = 0; }
      else { const pd = Kq * (clv + clc) - Lp * p; p += pd * dt; phi += p * dt / DEG; phi = clamp(phi, -120, 120); }
      // senkrecht: das Flugzeug geht mit der Luft mit (Ab- oder Aufwind der Wirbel), die Besatzung korrigiert langsam
      if (!onGround) { dh += (wv - 0.4 * dh) * dt; if (P.h + dh < 0) dh = -P.h; } else dh *= 0.9;
      maxDrop = Math.min(maxDrop, dh);
      if (tUp === null && Math.abs(phi) > 45) tUp = t;
      const R = Math.abs(clv) / a.clc;
      if (R > maxR) { maxR = R; tMax = t; }
      maxBank = Math.max(maxBank, Math.abs(phi));
      if (k % 2 === 0) out.push({ t, clv, clc, R, bank: phi, info, x: P.x, h: P.h + dh, dh, z: off });
    }
    return { tr: out, maxBank, maxR, tMax, near, maxDrop, tUp };
  }


  /* ---------- Staffelung: zwei Flugzeuge hintereinander ---------- */
  // o = { kind: 'arr' | 'dep', lead, foll, sep (NM oder s), tech ('gs' | 'low' | 'beyond' beim Anflug, 'early' | 'late'
  // beim Start), xw, hw (kt), air }. Anflug: t = 0, wenn das folgende Flugzeug 7 km vor der Schwelle ist.
  // Start: t = 0 beim Lösen der Bremsen des ersten, das zweite sep Sekunden später.
  function spacing(o) {
    const hw = o.hw || 0; let trL, trF;
    if (o.kind === 'dep') {
      // Die Zeit zählt von Abheben zu Abheben (wie die Staffelung beim Start); das zweite steht bis dahin auf der Piste.
      const lofOf = tr => (tr.find(p => p.lof) || tr[tr.length - 1]).t;
      const pre = takeoff(o.foll, { t0: 0, tMax: 80, hw, late: o.tech === 'late' }), dF = lofOf(pre);
      trL = takeoff(o.lead, { t0: 0, tMax: 400, hw });
      const t0F = lofOf(trL) + o.sep - dF;
      trF = takeoff(o.foll, { t0: t0F, tMax: dF + 55, hw, late: o.tech === 'late' });
    } else {
      const dF = 7000, gsL = AC[o.lead].vapp * KT - hw * KT, gsF = AC[o.foll].vapp * KT - hw * KT, sepM = o.sep * NM;
      const x0L = 26000, tL0 = -(x0L - (dF - sepM)) / gsL;
      trL = approach(o.lead, { x0: x0L, t0: tL0, hw });
      trF = approach(o.foll, { x0: dF, t0: 0, hw, low: o.tech === 'low' ? 100 : 0, beyond: o.tech === 'beyond' ? 350 : 0 });
    }
    const tEnd = trF[trF.length - 1].t, need = tEnd - trL[0].t + 5;
    const W = wake(o.lead, trL, { air: o.air, hw, xw: o.xw || 0, tMax: Math.min(need, 420), dtg: 1, ds: 1 });
    const enc = encounter(W, trF, o.foll, { tEnd, off: o.off });
    return { trL, trF, W, enc, T: tEnd };
  }

  /* ---------- Microburst (Oseguera-Bowles, NASA TM-100632) ---------- */
  // Fallwind im Kern mit dem Radius R, Ausfluss am Boden in alle Richtungen, stärkste Ausströmung in rund 120 m Höhe
  // (ε = 40 m, z* = 650 m). λ so gewählt, dass der Unterschied Gegenwind–Rückenwind dV (kt) beträgt.
  const MB = { R: 850, zs: 650, eps: 40 };
  const BURSTS = { mod: 40, strong: 65, severe: 90 };      // Unterschied Gegenwind–Rückenwind in kt
  function burst(dvKt, xc, zc) {
    const R = MB.R, gx = (1 - Math.exp(-1.2544)) / 1.12, hp = MB.eps * MB.zs / (MB.zs - MB.eps) * Math.log(MB.zs / MB.eps);
    const fz = Math.exp(-hp / MB.zs) - Math.exp(-hp / MB.eps), lam = dvKt * KT / 2 / (R / 2 * gx * fz);
    return { xc, zc: zc || 0, R, lam, dv: dvKt, hp };
  }
  // Wind des Microbursts am Ort (x, y, z): [wx, wy, wz] in m/s (wx > 0: Luft strömt nach +x)
  function burstWind(B, x, y, z) {
    if (!B) return [0, 0, 0];
    const dx = x - B.xc, dz = z - B.zc, r = Math.hypot(dx, dz) + 1e-3, h = Math.max(y, 0), e = Math.exp(-(r * r) / (B.R * B.R));
    const fz = Math.exp(-h / MB.zs) - Math.exp(-h / MB.eps), ur = B.lam * B.R * B.R / (2 * r) * (1 - e) * fz;
    const w = -B.lam * (MB.eps * (Math.exp(-h / MB.eps) - 1) - MB.zs * (Math.exp(-h / MB.zs) - 1)) * e;
    return [ur * dx / r, w, ur * dz / r];
  }

  /* ---------- Flug der E195-E2 durch den Microburst ---------- */
  // Massenpunkt mit Wind (Frost und Bowles): dV/dt = (T cos α − D)/m − g sin γ − Ẇx cos γ − Ẇh sin γ,
  // V dγ/dt = (T sin α + L cos φ)/m − g cos γ + Ẇx sin γ − Ẇh cos γ (γ gegen die Luft). Steuerung: Längsneigung mit
  // höchstens 3°/s, Schub mit Ansprechzeit. kind: 'app' | 'to'; crew: 'cont' (weiterfliegen), 'esc' (Escape bei der
  // Warnung), 'avoid' (vorausschauende Warnung: Durchstarten und abdrehen; beim Start: warten).
  const E2 = { S: 103, T0: 102000, alt: ELEV };
  const CFG = {
    land: { cl0: 1.30, cla: 0.085, clmax: 2.72, ass: 14.2, cd0: 0.090, k: 0.045 },
    to: { cl0: 0.80, cla: 0.085, clmax: 2.16, ass: 13.2, cd0: 0.040, k: 0.040 },
  };
  function thrustMax(tas) { const a = atm(ELEV), vk = tas / KT; return 2 * E2.T0 * Math.pow(a.delta, 0.82) * (1 - 0.0026 * vk + 0.0000045 * vk * vk); }
  const FLEX = 0.82;                                       // Start mit reduziertem Schub (flex), wie im Alltag
  function shear(o) {
    const kind = o.kind || 'app', crew = o.crew || 'esc', dv = o.dv === undefined ? 60 : o.dv, sig = Math.sqrt(atm(ELEV).sigma);
    const m = kind === 'app' ? 52000 : 58000, W = m * G, dt = 0.05;
    const xc = kind === 'app' ? RWY.aim - (o.xd || 2000) : (o.xd || 2800), B = dv > 0 ? burst(dv, xc, o.zc || 0) : null;
    const cfg = Object.assign({}, kind === 'app' ? CFG.land : CFG.to);
    const vT = (kind === 'app' ? 137 : 0) * KT / sig;     // Anflugfahrt 137 kt IAS (TAS hier)
    const vR = 130 * KT / sig, v2 = 140 * KT / sig, vTo = v2 + 10 * KT / sig;
    let x, y, z = 0, psi = 0, V, Vg = 0, gam, th, thr, lev, gear = 1, phase, wx = 0, wy = 0;
    if (kind === 'app') {
      x = RWY.thr - 9000; y = (RWY.aim - x) * Math.tan(RWY.gs); V = vT; gam = -RWY.gs; th = 0; lev = 0.28; thr = 0.28; phase = 'app';
    } else { x = 0; y = 0; V = 0; gam = 0; th = 0; lev = FLEX; thr = FLEX; phase = 'roll'; }
    // Gleichgewicht im Anflug: Anstellwinkel für den Auftrieb, Schub für den Widerstand
    const CL = a => Math.min(cfg.cl0 + cfg.cla * a, cfg.clmax - Math.max(0, a - (cfg.clmax - cfg.cl0) / cfg.cla) * 0.08);
    const rho = atm(ELEV).rho;
    if (kind === 'app') { const q = 0.5 * rho * V * V; let a = (W / (q * E2.S) - cfg.cl0) / cfg.cla; th = a - 3; }
    const out = [], ev = [];
    let t = 0, Ff = 0, warnT = null, pwsT = null, escT = null, clearT = null, gaT = null, hMin = 1e9, end = null, wPrev = null, xPrev = x, yPrev = y;
    let iasF = vT * sig / KT, integ = 0, up = false;
    const tEnd = o.tEnd || (kind === 'app' ? 150 : 110);
    const say = (k, b, s, c) => ev.push({ t, k, b, s: s || '', c: c || 'blue' });
    if (kind === 'to' && crew === 'avoid') { say('pws', 'WINDSHEAR AHEAD', 'Predictive warning before take-off: the crew does not start the take-off', 'red'); }
    while (t <= tEnd) {
      const q = 0.5 * rho * V * V, ias = V * sig / KT;
      // Wind am Flugzeug und seine Änderung entlang des Wegs
      const w3 = burstWind(B, x, y, z), cps = Math.cos(psi), sps = Math.sin(psi);
      wx = w3[0] * cps + w3[2] * sps; wy = w3[1];
      let dWx = 0, dWy = 0;
      if (wPrev) { dWx = (wx - wPrev[0]) / dt; dWy = (wy - wPrev[1]) / dt; }
      wPrev = [wx, wy];
      const Fi = V > 30 ? dWx / G - wy / V : 0;
      Ff += (Fi - Ff) * Math.min(1, dt / 3);           // Mittel über rund 3 s (etwa 200 m)
      // Besatzung und Automatik
      const agl = y, alt = agl / FT;
      let thCmd = th, levCmd = lev, phiCmd = 0;
      if (phase === 'app') {
        const hgs = Math.max(0, (RWY.aim - x) * Math.tan(RWY.gs)), dh = y - hgs, gi = Math.atan2(V * Math.sin(gam) + wy, V * Math.cos(gam) + wx) / DEG;
        // Gleitweg mit der Längsneigung; fällt die Fahrt unter VREF − 5 kt, nimmt die Besatzung die Nase herunter
        // («die Fahrt verteidigen»): ohne Warnung die Falle im Microburst
        const gc = clamp(-3 - 0.09 * dh, -6, 1.5);
        thCmd = clamp(th + 1.3 * (gc - gi), -6, 7) - 0.8 * Math.max(0, 128 - iasF);
        // Fahrt: die Besatzung (oder die Automatik) stellt den Schub nach, mit etwa 2 s Verzögerung
        iasF += (ias - iasF) * Math.min(1, dt / 2); integ = clamp(integ + 0.004 * (137 - iasF) * dt, -0.3, 0.8);
        levCmd = clamp(0.3 + integ + 0.03 * (137 - iasF), 0.05, crew === 'cont' ? 0.75 : 1);
        // vorausschauende Warnung (Wetterradar), unter 1200 ft, rund 1,5 NM voraus
        if (crew === 'avoid' && B && pwsT === null && alt < 1200 && B.xc - x < 2800 + B.R * 0.6 && B.xc - x > 0) { pwsT = t; say('pws', 'GO AROUND, WINDSHEAR AHEAD', 'Predictive windshear: the radar sees the microburst ahead', 'red'); }
        if (pwsT !== null && t - pwsT > 1.5) { phase = 'ga'; gaT = t; say('ga', 'Go-around', 'TOGA, pitch up, then turn away from the cell', 'green'); }
      }
      if (phase === 'climb') {
        // nach dem Abheben: Fahrt V2 + 10 kt mit der Längsneigung (wie der Flugregler)
        thCmd = clamp(15 + 0.6 * (V - vTo) / KT * sig, crew === 'cont' ? 2 : 10, 18);
        levCmd = FLEX;
        if (gear > 0 && y > 12) gear = Math.max(0, gear - dt / 6);
      }
      // Windscherungswarnung (reaktiv, GPWS-Modus 7), 50 bis 1500 ft über Grund
      if (warnT === null && phase !== 'roll' && phase !== 'ga' && alt > 30 && alt < 1500 && Ff > 0.105) { warnT = t; say('warn', 'WINDSHEAR, WINDSHEAR, WINDSHEAR', 'Reactive warning: the performance is falling fast', 'red'); }
      if (crew === 'esc' && warnT !== null && escT === null && t - warnT >= 1.0) { escT = t; phase = 'esc'; say('esc', 'Escape manoeuvre', 'TOGA, pitch towards 15°, keep gear and flaps', 'amber'); }
      if (phase === 'esc' || phase === 'ga') {
        levCmd = 1; const lim = gam / DEG + cfg.ass - 0.3;
        thCmd = Math.min(phase === 'ga' && t - gaT > 12 ? 12 : 15, lim);
        if (phase === 'ga') { if (gear > 0 && t - gaT > 4 && (V * Math.sin(gam) + wy) > 2) gear = Math.max(0, gear - dt / 6); if (t - gaT > 4) phiCmd = 18; }
        if (phase === 'esc' && clearT === null && Ff < 0.02 && (V * Math.sin(gam) + wy) > 1.5 && B && x > B.xc + B.R) { clearT = t; say('clear', 'Clear of windshear', 'Climbing again, the speed builds up', 'green'); }
      }
      // Längsneigung und Schub folgen langsam
      const thr0 = thr;
      th += clamp(thCmd - th, -3 * dt, (phase === 'esc' || phase === 'ga' ? 2.5 : 3) * dt);
      lev += clamp(levCmd - lev, -0.4 * dt, 0.5 * dt);
      const tauE = thr < 0.35 && lev > thr ? 3.2 : 1.6;
      thr += (lev - thr) * Math.min(1, dt / tauE);
      if (phase === 'roll' && crew === 'avoid' && kind === 'to') { thr = 0; lev = 0; }
      // Kräfte
      const alpha = phase === 'roll' ? th : th - gam / DEG, cl = CL(alpha), cd = cfg.cd0 + 0.016 * gear + cfg.k * cl * cl;
      const L = q * E2.S * cl, D = q * E2.S * cd, T = thr * thrustMax(V), phi = phiCmd * DEG;
      const yaw = phiCmd ? G * Math.tan(phi) / Math.max(V, 30) : 0;
      if (phase === 'roll') {
        // am Boden: Vg über Grund, die Luft strömt mit wx (Gegenwind: wx < 0)
        Vg = Math.max(0, Vg + (T - D - 0.02 * Math.max(0, W - L)) / m * dt); V = Math.max(0, Vg - wx);
        // Rotieren bei VR, Abheben wenn der Auftrieb trägt
        if (V * sig >= vR && th < 15) { th = Math.min(th + 3 * dt, 15); if (!ev.some(e => e.k === 'vr')) say('vr', '"Rotate"', Math.round(V * sig / KT) + ' kt', 'blue'); }
        if (L >= W && th > 3) { phase = 'climb'; gam = 1 * DEG; say('lof', 'Lift-off', Math.round(x) + ' m from the start', 'green'); }
        x += Vg * dt;
      } else {
        const ca = Math.cos(alpha * DEG), sa = Math.sin(alpha * DEG), cg = Math.cos(gam), sg = Math.sin(gam);
        const dV = (T * ca - D) / m - G * sg - (dWx * cg + dWy * sg);
        const dG = ((T * sa + L * Math.cos(phi)) / m - G * cg + (dWx * sg - dWy * cg)) / Math.max(V, 20);
        V = Math.max(10, V + dV * dt); gam += dG * dt; psi += yaw * dt;
        const vx = V * Math.cos(gam) + wx, vy = V * Math.sin(gam) + wy;
        x += vx * Math.cos(psi) * dt; z += vx * Math.sin(psi) * dt; y += vy * dt;
      }
      // Stick shaker
      const shaker = phase !== 'roll' && alpha > cfg.ass;
      if (shaker && !ev.some(e => e.k === 'shk' && t - e.t < 6)) say('shk', 'Stick shaker', 'Angle of attack at the limit: pitch only as far as the shaker allows', 'amber');
      if (y > 15) up = true;
      if (phase !== 'roll' && (kind === 'app' ? x < RWY.thr - 200 : up && warnT !== null)) hMin = Math.min(hMin, y);
      const vs = (y - yPrev) / dt; xPrev = x; yPrev = y;
      if (k(t)) out.push({ t, x, y, z, psi, V, ias: V * sig / KT, gs: (V * Math.cos(gam) + wx), wx, wy, F: Ff, Fi, th, gam: gam / DEG, alpha, thr, lev, gear, vs, phase, shaker, cl });
      // Ende: am Boden
      if (phase !== 'roll' && y <= 0 && (kind === 'app' || out.length && t - (ev.find(e => e.k === 'lof') || { t }).t > 3)) {
        const onRwy = x >= RWY.thr && x <= RWY.len && Math.abs(z) < 30;
        if (onRwy && kind === 'app' && vs > -4.5) { end = { k: 'land', t, b: 'Landed', s: 'Lowest point on the approach ' + Math.round(hMin / FT) + ' ft, touch-down ' + Math.round(-vs / FT * 60) + ' ft/min', c: hMin / FT < 150 ? 'amber' : 'green' }; }
        else end = { k: 'crash', t, b: onRwy ? 'Very hard landing' : 'Ground contact', s: (onRwy ? '' : x > RWY.len ? ((x - RWY.len) / 1000).toFixed(1) + ' km after the runway end, ' : Math.round(RWY.thr - x) + ' m short of the runway, ') + Math.round(-vs / FT * 60) + ' ft/min', c: 'red' };
        y = 0; ev.push(Object.assign({}, end)); out.push(Object.assign({}, out[out.length - 1], { t, x, y: 0, end: true }));
        break;
      }
      if (kind === 'to' && crew === 'avoid' && t > 20) { end = { k: 'wait', t, b: 'Take-off delayed', s: 'The microburst is over after 5 to 15 minutes', c: 'green' }; ev.push(Object.assign({}, end)); break; }
      t += dt;
    }
    if (!end) { end = hMin > 1e8 ? { k: 'ok', t, b: 'Through', s: 'No windshear warning', c: 'green' } : { k: 'ok', t, b: 'Through', s: 'Lowest point ' + Math.round(hMin / FT) + ' ft above the ground', c: hMin / FT < 100 ? 'amber' : 'green' }; ev.push(Object.assign({}, end, { t: Math.min(t, tEnd) })); }
    function k(tt) { return Math.abs(tt / 0.25 - Math.round(tt / 0.25)) < 1e-6; }
    return { tr: out, ev, end, hMin, B, kind, crew, T: out.length ? out[out.length - 1].t : 0, warnT, escT, pwsT, cfg, vApp: 137, vTo: vTo * sig / KT };
  }

  return { G, KT, FT, NM, DEG, RHO, ELEV, AC, TYPES, ICAO_CAT, ICAO_ARR, ICAO_DEP, RECAT_CAT, RECAT_ARR, RECAT_DEP, MRS, minimum, AIR, RWY,
    wakeOf, stripRun, approach, takeoff, level, at, wake, stripAt, stripNear, induced, rollOn, encounter, spacing, MB, BURSTS, burst, burstWind, shear, thrustMax, atm };
})();
if (typeof module !== 'undefined') module.exports = WK;
