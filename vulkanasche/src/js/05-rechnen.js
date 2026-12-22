// Rechnungen ohne Browser (auch mit node prüfbar): Wind, Ausbreitung der Asche als viele weiche Schwaden, Konzentration,
// Vorhersagegebiete, Warnmeldungen, Flugplan um die Asche, der Flug durch die Wolke und das Triebwerk.
// Zeit t in Stunden seit dem Ausbruch (Übung: 12. April 2027, 06:00 UTC). Höhe in ft, Konzentration in mg/m³.
const VA = (function () {
  const D2R = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Vulkan und Ausbruch ---------- */
  const VOL = { n: 'Katla', num: '372030', lat: 63.633, lon: -19.083, elevFt: 4961 };
  const TEND = 48;
  // Höhe der Aschesäule: 24 h kräftig, dann schwächer
  const COL = [[0, 370], [24, 370], [25, 230], [36, 230], [37, 140], [48, 140]];
  const plumeFL = t => { let r = COL[0][1]; for (const [a, f] of COL) if (t >= a) r = f; return r; };
  const colour = t => plumeFL(t) > 250 ? 'RED' : 'ORANGE';

  /* ---------- Wind: Nordwestlage, oben stärker, nach Osten hin auf Süd drehend ---------- */
  function wind(lat, lon, ft, t) {
    const k = clamp(ft / 36000, 0, 1.1), sp = lerp(10, 25, k);                                    // m/s
    const hd = lerp(142, 112, k) + 26 * smooth(lon, -8, 24) + 7 * Math.sin(t / 9 + lat * 0.05);    // wohin der Wind weht
    return { u: sp * Math.sin(hd * D2R), v: sp * Math.cos(hd * D2R), kt: sp / 0.5144, to: (hd + 360) % 360 };
  }

  /* ---------- Schwaden: alle 30 min aus vier Höhen, treiben mit dem Wind, werden breiter und dünner ---------- */
  const DT = 0.5, LEV = [0.30, 0.55, 0.78, 0.94], PUFFS = [];
  for (let t0 = 0; t0 < TEND; t0 += DT) {
    const top = plumeFL(t0) * 100;
    LEV.forEach((f, i) => {
      const p = { t0, m: [0.16, 0.24, 0.34, 0.26][i] * Math.pow(top / 37000, 3.2) * 7000, tr: [], sz0: 420 + 260 * i };
      let la = VOL.lat, lo = VOL.lon, z = top * f;
      for (let a = 0; a <= TEND - t0 + 1e-6; a += 1) {
        p.tr.push([la, lo, z]);
        const w = wind(la, lo, z, t0 + a);
        la += w.v * 3600 / 111200; lo += w.u * 3600 / (111200 * Math.cos(la * D2R)); z = Math.max(1500, z - 120);
      }
      PUFFS.push(p);
    });
  }
  // Schwaden zur Zeit t: Ort, Breite (m), Dicke (m) und Spitzenwert (mg/m³)
  function puffsAt(t) {
    const out = [];
    for (const p of PUFFS) {
      const a = t - p.t0; if (a < 0) break;
      const i = Math.min(p.tr.length - 1, Math.floor(a)), j = Math.min(p.tr.length - 1, i + 1), u = a - i, A = p.tr[i], B = p.tr[j];
      const sh = 1000 * (34 + 8.4 * Math.pow(a, 0.92)), sz = p.sz0 + 24 * a;
      // Masse je Schwade in 10⁹ g; grobe Asche fällt früh aus
      const m = p.m * 1e9 * (0.25 + 0.75 * Math.exp(-a / 5)) * Math.exp(-a / 30);
      out.push({ lat: A[0] + (B[0] - A[0]) * u, lon: A[1] + (B[1] - A[1]) * u, ft: A[2] + (B[2] - A[2]) * u, sh, sz, c: m * 1000 / (15.75 * sh * sh * sz) });
    }
    return out;
  }
  let pc = { t: NaN, P: null };
  const cached = t => { if (pc.t !== t) pc = { t, P: puffsAt(t) }; return pc.P; };
  function concAt(lat, lon, ft, t) {
    let c = 0; const cl = Math.cos(lat * D2R) * 111200;
    for (const p of cached(t)) {
      const dz = (ft - p.ft) * 0.3048 / p.sz; if (dz > 3 || dz < -3) continue;
      const dy = (lat - p.lat) * 111200 / p.sh, dx = (lon - p.lon) * cl / p.sh, q = dx * dx + dy * dy; if (q > 9) continue;
      c += p.c * Math.exp(-0.5 * (q + dz * dz));
    }
    return c;
  }

  /* ---------- Gitter für Bild und Karten ---------- */
  const G = { lon0: -28, lon1: 36, lat0: 35, lat1: 68, nx: 88, nz: 74, ny: 16, ft1: 42000 };
  // Dichtefeld [z][y][x]: x nach Osten, y Höhe, z nach Süden (wie die Karte)
  function field(t, out) {
    const n = G.nx * G.ny * G.nz, F = out || new Float32Array(n); F.fill(0);
    const dLo = (G.lon1 - G.lon0) / G.nx, dLa = (G.lat1 - G.lat0) / G.nz, dF = G.ft1 / G.ny, ex = new Float32Array(G.nx), ey = new Float32Array(G.ny);
    for (const p of puffsAt(t)) {
      if (p.c < 0.004) continue;
      const sLo = p.sh / (111200 * Math.cos(p.lat * D2R)), sLa = p.sh / 111200, sF = p.sz / 0.3048, K = 2.8;
      const x0 = Math.max(0, Math.floor((p.lon - K * sLo - G.lon0) / dLo)), x1 = Math.min(G.nx - 1, Math.floor((p.lon + K * sLo - G.lon0) / dLo));
      const z0 = Math.max(0, Math.floor((G.lat1 - p.lat - K * sLa) / dLa)), z1 = Math.min(G.nz - 1, Math.floor((G.lat1 - p.lat + K * sLa) / dLa));
      const y0 = Math.max(0, Math.floor((p.ft - K * sF) / dF)), y1 = Math.min(G.ny - 1, Math.floor((p.ft + K * sF) / dF));
      for (let i = x0; i <= x1; i++) { const d = (G.lon0 + (i + 0.5) * dLo - p.lon) / sLo; ex[i] = Math.exp(-0.5 * d * d); }
      for (let j = y0; j <= y1; j++) { const d = ((j + 0.5) * dF - p.ft) / sF; ey[j] = Math.exp(-0.5 * d * d); }
      for (let k = z0; k <= z1; k++) {
        const d = (G.lat1 - (k + 0.5) * dLa - p.lat) / sLa, cz = p.c * Math.exp(-0.5 * d * d);
        for (let j = y0; j <= y1; j++) { const cy = cz * ey[j], o = (k * G.ny + j) * G.nx; for (let i = x0; i <= x1; i++) F[o + i] += cy * ex[i]; }
      }
    }
    return F;
  }

  /* ---------- Stufen der quantitativen Karten (QVA, ICAO 2024–2026) ---------- */
  const QVA = [
    { lo: 0.2, hi: 2, n: 'Low', c: '#5cc8dd' }, { lo: 2, hi: 5, n: 'Medium', c: '#f0a92b' },
    { lo: 5, hi: 10, n: 'High', c: '#e0454f' }, { lo: 10, hi: Infinity, n: 'Very high', c: '#7d1f6b' },
  ];
  const qvaOf = c => c < 0.2 ? -1 : c < 2 ? 0 : c < 5 ? 1 : c < 10 ? 2 : 3;

  /* ---------- Vorhersagegebiet: Vieleck um alles über 0.2 mg/m³ in einer Schicht ---------- */
  const BANDS = [[0, 200], [200, 350], [350, 550]];
  function polygon(F, band, thr) {
    const pts = [], dF = G.ft1 / G.ny, y0 = Math.floor(band[0] * 100 / dF), y1 = Math.min(G.ny - 1, Math.ceil(band[1] * 100 / dF) - 1);
    const dLo = (G.lon1 - G.lon0) / G.nx, dLa = (G.lat1 - G.lat0) / G.nz;
    for (let k = 0; k < G.nz; k++) for (let i = 0; i < G.nx; i++) {
      let m = 0; for (let j = y0; j <= y1; j++) m = Math.max(m, F[(k * G.ny + j) * G.nx + i]);
      if (m >= (thr || 0.2)) pts.push([G.lon0 + (i + 0.5) * dLo, G.lat1 - (k + 0.5) * dLa]);
    }
    if (pts.length < 3) return null;
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = L => { const h = []; for (const p of L) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    let H = half(pts).concat(half(pts.slice().reverse()));
    // auf höchstens 7 Ecken kürzen: immer die Ecke weglassen, die am wenigsten Fläche kostet
    while (H.length > 7) { let bi = 0, ba = 1e9; H.forEach((p, i) => { const a = Math.abs(cr(H[(i + H.length - 1) % H.length], p, H[(i + 1) % H.length])); if (a < ba) { ba = a; bi = i; } }); H.splice(bi, 1); }
    return H.length > 2 ? H : null;
  }
  const FC = {}; const fieldC = t => FC[t] || (FC[t] = field(t));
  const PCH = {}; const polyAt = (t, b) => { const k = t + '|' + b; return k in PCH ? PCH[k] : (PCH[k] = t > TEND ? null : polygon(fieldC(t), BANDS[b])); };

  /* ---------- Meldungen ---------- */
  const p2 = n => String(n).padStart(2, '0');
  const ddhhmm = t => { const m = Math.round(t * 60) + 6 * 60; return p2(12 + Math.floor(m / 1440)) + p2(Math.floor(m / 60) % 24) + p2(m % 60); };
  const dtg = t => { const s = ddhhmm(t); return s.slice(0, 2) + '/' + s.slice(2) + 'Z'; };
  const co = p => { const f = (v, a, b, w) => { let m = Math.round(Math.abs(v) * 12) * 5; return (v >= 0 ? a : b) + String(Math.floor(m / 60)).padStart(w, '0') + p2(m % 60); }; return f(p[1], 'N', 'S', 2) + ' ' + f(p[0], 'E', 'W', 3); };
  const ring = H => H.concat([H[0]]).map(co).join(' - ');
  const flTxt = b => (b[0] ? 'FL' + b[0] : 'SFC') + '/FL' + b[1];
  const topOf = (t, b) => Math.min(BANDS[b][1], Math.max(plumeFL(Math.max(0, t - 12)), plumeFL(t)));
  const lineAt = t => { const L = []; [0, 1, 2].forEach(b => { const H = polyAt(t, b); if (H) L.push(flTxt(BANDS[b]) + ' ' + ring(H)); }); return L.length ? L.join('\n') : 'NO VA EXP'; };
  function vaa(t) {
    t = Math.min(TEND - 6, Math.floor(t / 6) * 6); const n = t / 6 + 1, w = wind(VOL.lat, VOL.lon, plumeFL(t) * 90, t);
    const mv = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(w.to / 45) % 8];
    const fc = h => t + h > TEND ? 'NOT AVBL' : lineAt(t + h);
    return [
      ['VA ADVISORY', ''], ['STATUS', 'EXER'], ['DTG', '202704' + ddhhmm(t).slice(0, 2) + '/' + ddhhmm(t).slice(2) + 'Z'], ['VAAC', 'LONDON'], ['VOLCANO', 'KATLA ' + VOL.num], ['PSN', 'N6338 W01905'],
      ['AREA', 'ICELAND'], ['SOURCE ELEV', VOL.elevFt + 'FT AMSL'], ['ADVISORY NR', '2027/' + String(n).padStart(3, '0')], ['INFO SOURCE', 'ICELAND MET OFFICE, SATELLITE'],
      ['AVIATION COLOUR CODE', colour(t)], ['ERUPTION DETAILS', 'ERUPTION IN PROGRESS, PLUME TO FL' + plumeFL(t)], ['OBS VA DTG', dtg(t)],
      ['OBS VA CLD', t === 0 ? 'VA NOT YET IDENTIFIABLE FM SATELLITE DATA' : lineAt(t) + ' MOV ' + mv + ' ' + Math.round(w.kt / 5) * 5 + 'KT'],
      ['FCST VA CLD +6 HR', dtg(t + 6) + ' ' + fc(6)], ['FCST VA CLD +12 HR', dtg(t + 12) + ' ' + fc(12)], ['FCST VA CLD +18 HR', dtg(t + 18) + ' ' + fc(18)],
      ['RMK', 'EXERCISE. QVA DATA AVBL.'], ['NXT ADVISORY', '202704' + ddhhmm(t + 6).slice(0, 2) + '/' + ddhhmm(t + 6).slice(2) + 'Z='],
    ];
  }
  function sigmet(t) {
    t = Math.min(TEND - 6, Math.floor(t / 6) * 6); const n = t / 6 + 1, H = clip(polyAt(Math.max(1, t), 1) || polyAt(Math.max(1, t), 0)), H2 = clip(polyAt(t + 6, 1) || polyAt(t + 6, 0)), top = plumeFL(t);
    return 'BIRD SIGMET ' + n + ' VALID ' + ddhhmm(t) + '/' + ddhhmm(t + 6) + ' BIRK-\nBIRD REYKJAVIK CTA EXER VA ERUPTION MT KATLA PSN N6338 W01905 VA CLD OBS AT ' + ddhhmm(t).slice(2) + 'Z' + (H ? ' WI ' + ring(H) : '') + ' SFC/FL' + top + ' NC' + (H2 ? ' FCST AT ' + ddhhmm(t + 6).slice(2) + 'Z WI ' + ring(H2) : '') + '=';
  }
  // nur der Teil im isländischen Kontrollgebiet (vereinfacht: nördlich 61°N, westlich 0°)
  function clip(H) {
    if (!H) return null; let P = H;
    for (const [ax, lim, sg] of [[1, 61, 1], [0, 0, -1]]) { const o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = (p[ax] - lim) * sg, b = (q[ax] - lim) * sg; if (a >= 0) o.push(p); if (a * b < 0) { const u = a / (a - b); o.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); } }); P = o; if (P.length < 3) return null; }
    return P;
  }
  function ashtam(t) {
    t = Math.min(TEND - 6, Math.floor(t / 6) * 6); const n = p2(t / 6 + 1), s = '04' + ddhhmm(t);
    return 'VABI00' + n + ' BIRK ' + s + '\nASHTAM 00' + n + '\nA) REYKJAVIK FIR/CTA\nB) 04120600\nC) KATLA ' + VOL.num + '\nD) 6338N01905W\nE) ' + colour(t) + ' ALERT\nF) SFC/FL' + plumeFL(t) + '\nG) SE\nH) ATS ROUTES WITHIN AREA IN SIGMET\nI) NIL CLOSED. REROUTE VIA ATC\nJ) VAAC LONDON\nK) EXERCISE EXERCISE EXERCISE';
  }

  /* ---------- Flughäfen und Verkehr ---------- */
  const AP = { ZRH: [47.46, 8.55], OSL: [60.19, 11.1], KEF: [63.98, -22.6], EDI: [55.95, -3.37], DUB: [53.42, -6.27], LHR: [51.47, -0.45], MAN: [53.35, -2.27], BGO: [60.29, 5.22], ARN: [59.65, 17.93], CPH: [55.62, 12.65], HEL: [60.32, 24.96], HAM: [53.63, 9.99], AMS: [52.31, 4.76], BER: [52.36, 13.5], FRA: [50.03, 8.57], MUC: [48.35, 11.79], CDG: [49.01, 2.55], BRU: [50.9, 4.48], VIE: [48.11, 16.57], WAW: [52.17, 20.97], PRG: [50.1, 14.26], BUD: [47.44, 19.26], MAD: [40.47, -3.56], BCN: [41.3, 2.08], LIS: [38.77, -9.13], FCO: [41.8, 12.25], ATH: [37.94, 23.95], NCE: [43.66, 7.22], IST: [41.28, 28.75], OTP: [44.57, 26.1], RIX: [56.92, 23.97], TOS: [69, 18.9] };
  delete AP.TOS;
  const NAMES = { ZRH: 'Zurich', OSL: 'Oslo', KEF: 'Keflavik' };
  const TRAF = []; { const ids = Object.keys(AP); let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; while (TRAF.length < 110) { const a = ids[Math.floor(R() * ids.length)], b = ids[Math.floor(R() * ids.length)]; if (a === b || distNm(AP[a], AP[b]) < 200) continue; TRAF.push({ a, b, fl: 310 + 10 * Math.floor(R() * 7), ph: R() }); } }
  function distNm(a, b) { const p1 = a[0] * D2R, p2 = b[0] * D2R, dl = (b[1] - a[1]) * D2R; return Math.acos(clamp(Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl), -1, 1)) / D2R * 60; }
  // Weg von a nach b mit seitlicher Ausweichung off (NM, + = rechts der Flugrichtung)
  function path(a, b, off, n) {
    const A = AP[a] || a, B = AP[b] || b, P = [], k = Math.cos((A[0] + B[0]) / 2 * D2R), dx = (B[1] - A[1]) * k, dy = B[0] - A[0], L = Math.hypot(dx, dy) || 1;
    for (let i = 0; i <= n; i++) { const u = i / n, h = 4 * u * (1 - u) * off / 60; P.push([lerp(A[0], B[0], u) - dx / L * h, lerp(A[1], B[1], u) + dy / L * h / k]); }
    return P;
  }
  const lenNm = P => { let s = 0; for (let i = 1; i < P.length; i++) s += distNm(P[i - 1], P[i]); return s; };
  // Höhenprofil: Steig- und Sinkflug je 110 NM
  const ftOn = (u, L, fl) => fl * 100 * clamp(Math.min(u * L, (1 - u) * L) / 110, 0, 1);
  function exposure(P, fl, t) { const L = lenNm(P); let mx = 0; P.forEach((p, i) => { mx = Math.max(mx, concAt(p[0], p[1], Math.max(1500, ftOn(i / (P.length - 1), L, fl)), t)); }); return mx; }
  // Umweg: kleinste Ausweichung, bei der die höchste Konzentration unter der Grenze des Betreibers bleibt
  function reroute(a, b, fl, t, lim) {
    const P0 = path(a, b, 0, 48), L0 = lenNm(P0), c0 = exposure(P0, fl, t);
    if (c0 < lim) return { off: 0, P: P0, L: L0, L0, c: c0, c0, ok: true };
    for (let d = 30; d <= 780; d += 30) for (const s of [1, -1]) { const P = path(a, b, d * s, 48), c = exposure(P, fl, t); if (c < lim) return { off: d * s, P, L: lenNm(P), L0, c, c0, ok: true }; }
    return { off: 0, P: P0, L: L0, L0, c: c0, c0, ok: false };
  }
  function traffic(t, lim) { let go = 0; const st = TRAF.map(f => { const r = reroute1(f, t, lim); if (r) go++; return r; }); return { st, go, n: TRAF.length }; }
  function reroute1(f, t, lim) { return exposure(path(f.a, f.b, 0, 14), f.fl, t) < lim; }

  /* ---------- Triebwerk: Temperatur, Glas auf dem Leitrad, Pumpgrenze (Lehrwerte) ---------- */
  const MELT = 1100;
  const t4 = thr => 760 + 760 * Math.pow(clamp(thr, 0, 1), 0.75);           // Turbineneintritt °C, thr 0 Leerlauf … 1 Steigleistung
  const E0 = () => ({ thr: 0.72, n1: 0.72, lit: true, g: 0, egt: 640, ero: 0, sm: 22, n: 86 });
  // Schritt dt (s): thr verlangte Leistung, ash Konzentration relativ (0 … 1, 1 = dichte Wolke)
  function engStep(e, thr, ash, dt, bleed) {
    e.thr = thr; const want = e.lit ? thr : 0; e.n1 += (want - e.n1) * Math.min(1, dt * (want > e.n1 ? 0.22 : 0.3));
    e.t4 = e.lit ? t4(e.n1) : 300;
    e.g = clamp(e.g + dt * ash * 0.0078 * smooth(e.t4, 1000, 1380) - (e.lit ? 0 : dt * 0.0045 * smooth(e.g, 0.22, 0.6)), 0, 1.2);
    e.ero = clamp(e.ero + dt * ash * 0.0008 * (0.4 + e.n1), 0, 1);
    e.sm = 26 - 5 * e.n1 - 27 * e.g - 5 * e.ero + (bleed ? 3 : 0);           // Abstand zur Pumpgrenze in %
    const eg = e.lit ? 420 + 330 * e.n1 + 330 * e.g : 120; e.egt += (eg - e.egt) * Math.min(1, dt * (eg > e.egt ? 0.25 : 0.06));
    return e;
  }

  /* ---------- Der Flug: 0 s vor der Wolke, FL350, Mach 0.78 ---------- */
  // Wolke: Rand quer zur Flugrichtung bei x = 4600 m, 70 km tief, FL180 bis FL400
  const CLD = { x0: 4600, x1: 74600, z0: -45000, z1: 45000, f0: 18000, f1: 40000 };
  const ashAt = (x, z, ft) => smooth(x, CLD.x0, CLD.x0 + 1800) * (1 - smooth(x, CLD.x1 - 3000, CLD.x1)) * smooth(ft, CLD.f0, CLD.f0 + 2500) * (1 - smooth(ft, CLD.f1 - 1500, CLD.f1));
  const RUNS = {
    turn: { n: 'Escape', s: 'Idle and a descending 180° turn', T: 300 },
    climb: { n: 'Climb', s: 'Climb power, straight on', T: 720 },
  };
  const DTS = 0.5;
  function simulate(k) {
    const R = [], ev = [], T = RUNS[k].T, E = [E0(), E0()]; let x = 0, z = 0, ft = 35000, hd = 0, bank = 0, ias = 272, thr = 0.72, vs = 0, frost = 0, pit = 0, apu = 0, turned = 0, out = 0, inA = 0;
    const once = (id, t, n, s, c) => { if (!ev.some(e => e.id === id)) ev.push({ id, t, n, s, c }); };
    const at = id => { const e = ev.find(q => q.id === id); return e ? e.t : 1e9; };
    for (let i = 0; i <= T / DTS; i++) {
      const t = i * DTS, ash = ashAt(x, z, ft); if (ash > 0.5) inA += DTS;
      if (ash > 0.12) once('in', t, 'Into the ash', 'Nothing on the weather radar', 'amber');
      const tin = at('in');
      if (t > tin + 7) once('signs', t, 'First signs', 'Smell, haze, St Elmo\'s fire', 'amber');
      let wantB = 0, wantV = 0, wantI = 272, bleed = false; const lit = E.filter(e => e.lit).length;
      if (k === 'turn') {
        if (t > tin + 14) { once('idle', t, 'Thrust to idle', 'Autothrust off', 'blue'); thr = 0; bleed = t > at('idle') + 14; }
        if (t > at('idle') + 4 && turned < 175.2) { once('turn', t, '180° descending turn', 'Left, 28° of bank', 'blue'); wantB = 28; }
        if (t > at('idle') + 14) once('aid', t, 'Anti-ice, packs and APU on', 'More bleed, more surge margin', 'blue');
        if (t > at('idle')) { wantV = -1900; wantI = 265; }
        if (ash < 0.05 && t > at('turn') + 40) { once('out', t, 'Out of the cloud', 'Back the way we came', 'green'); }
        if (t > at('out') + 14) { once('pow', t, 'Thrust up, slowly', 'Watch the EGT', 'green'); thr = 0.5; wantV = 0; bleed = true; }
        if (t > at('pow') + 25) once('div', t, 'Divert to the nearest suitable airport', 'PAN PAN, special air-report', 'green');
      } else {
        if (t > tin + 14) { once('climb', t, 'Climb power', 'The crew tries to climb over it', 'red'); }
        if (t > at('climb') && lit) { thr = 1; wantV = 900; wantI = 268; }
        E.forEach((e, j) => { if (e.lit && e.sm < 6) once('surge', t, 'Engines surge', 'Bangs, flames, EGT rising', 'red'); if (e.lit && e.sm < 0) { e.lit = false; e.at = t; once(j ? 'fo2' : 'fo1', t, j ? 'Both engines out' : 'Engine 1 flames out', j ? 'The A321 is a glider now' : 'Molten glass blocks the turbine', 'red'); } });
        if (at('fo2') < 1e9 && ft > 0) {
          const t2 = at('fo2'); if (!lit) thr = 0; wantV = lit ? 0 : -1950; wantI = lit ? 262 : 250;
          if (t > t2 + 8 && turned < 175.2) { once('turn', t, 'Turn back and glide', 'Best glide, APU start', 'blue'); wantB = 25; }
          if (ash < 0.05 && t > t2 + 60) once('out', t, 'Out of the cloud', 'The glass cools and cracks off', 'green');
          if (t > t2 + 40) once('try', t, 'First relight fails', 'Still glass on the vanes', 'amber');
          if (ash < 0.05 && ft < 22000) E.forEach((e, j) => { if (!e.lit && t > at('out') + 20 && (!j || t > at('on1') + 22) && e.g < 0.62) { e.lit = true; e.g = Math.min(e.g, 0.3); e.n1 = 0.02; e.egt = 380; once(j ? 'on2' : 'on1', t, j ? 'Both engines running' : 'Engine 1 relights', 'Below FL220, in clean air', 'green'); } });
          if (at('on1') < 1e9) { thr = 0.55; wantV = t > at('on2') ? 0 : -900; bleed = true; }
          if (t > at('on2') + 25) once('div', t, 'Divert, MAYDAY', 'Windscreen blind, land with autoland', 'green');
        }
      }
      E.forEach((e, j) => engStep(e, thr, ash * (j ? 0.965 : 1), DTS, bleed));
      bank += clamp(wantB - bank, -2.4, 2.4) * DTS * 1.6; const v = (ias + 9) * (1 + ft / 1000 * 0.0181) * 0.5144;       // wahre Geschwindigkeit m/s
      const dh = 9.81 * Math.tan(bank * D2R) / v / D2R * DTS; hd += dh; turned += dh; vs += clamp(wantV - vs, -260, 260) * DTS; ias += clamp(wantI - ias, -1.2, 1.2) * DTS;
      x += v * Math.cos(hd * D2R) * DTS; z -= v * Math.sin(hd * D2R) * DTS; ft += vs / 60 * DTS;
      frost = clamp(frost + ash * DTS * 0.0022, 0, 1); pit = clamp(pit + ash * DTS * 0.0030, 0, 1); apu = clamp((t - Math.min(at('aid'), at('turn') + (k === 'climb' ? 5 : 1e9))) / 40, 0, 1);
      R.push({ t, x, z, ft, hd, bank, vs, ias, ind: ias * (1 - 0.62 * smooth(pit, 0.18, 0.95)), tas: v, ash, thr, frost, pit, apu, e: E.map(e => ({ n1: e.n1, lit: e.lit, g: e.g, egt: e.egt, sm: e.sm, t4: e.t4 })) });
    }
    return { R, ev, T, k, inA };
  }
  const RUNC = {}; const run = k => RUNC[k] || (RUNC[k] = simulate(k));
  function sample(k, t) {
    const S = run(k), q = clamp(t / DTS, 0, S.R.length - 1), i = Math.floor(q), A = S.R[i], B = S.R[Math.min(S.R.length - 1, i + 1)], u = q - i, o = {};
    for (const n in A) if (typeof A[n] === 'number') o[n] = A[n] + (B[n] - A[n]) * u; o.e = A.e; return o;
  }

  /* ---------- Staurohr: angezeigte Geschwindigkeit bei verstopften Öffnungen ---------- */
  const pStat = ft => 1013.25 * Math.pow(1 - 6.8756e-6 * Math.min(ft, 36089), 5.2559) * (ft > 36089 ? Math.exp(-(ft - 36089) / 20806) : 1);
  const qc = kt => 1013.25 * (Math.pow(1 + 0.2 * Math.pow(kt / 661.47, 2), 3.5) - 1), kts = q => q <= 0 ? 0 : 661.47 * Math.sqrt(5 * (Math.pow(q / 1013.25 + 1, 1 / 3.5) - 1));
  // was: ok, ram (Öffnung zu, Ablauf offen), both (Öffnung und Ablauf zu), stat (statische Öffnungen zu); ft0: Höhe beim Verstopfen
  function iasBlocked(what, kt, ft, ft0) {
    const p = pStat(ft), q = qc(kt);
    if (what === 'ram') return 0; if (what === 'both') return kts(pStat(ft0) + q - p); if (what === 'stat') return kts(p + q - pStat(ft0)); return kt;
  }

  return { VOL, TEND, COL, plumeFL, colour, wind, puffsAt, concAt, field, fieldC, polyAt, polygon, G, QVA, qvaOf, BANDS, vaa, sigmet, ashtam, ddhhmm, dtg, flTxt, co, AP, NAMES, TRAF, distNm, path, lenNm, ftOn, exposure, reroute, traffic,
    MELT, t4, E0, engStep, CLD, ashAt, RUNS, run, sample, pStat, iasBlocked, clamp, lerp, smooth };
})();
if (typeof module !== 'undefined') module.exports = VA;
