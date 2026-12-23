// Rechenkern: Staubwand (Lage, Dichte, Wetter am Platz), Meldungen, Sandkörner und Anflug. Läuft im Browser und mit node (pruefen.js).
// Welt in Metern: +x = Osten (Piste 09/27), +z = Süden, y nach oben. Das Gewitter steht im Osten, die Wand läuft nach Westen.
const HB = (() => {
  const DEG = Math.PI / 180, FT = 3.28084, KT = 1.943844;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, smooth = (v, a, b) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const dirV = d => [Math.sin(d * DEG), -Math.cos(d * DEG)];                       // Kompassrichtung → x, z
  const STORM = { x: 35000, z: -4000 }, T0 = 300, HALF = 1500, ELEV = 400;         // Gewitter, Beginn des Abwinds (s), halbe Pistenlänge, Platzhöhe (m)
  // Stärke des Ausflusses: Zuggeschwindigkeit und Böen in kt, kleinste Sicht (m), Höhe der Wand (m), Abkühlung (K), Druckanstieg (hPa)
  const SEV = {
    weak: { n: 'Weak', u: 18, w: 20, g: 28, vis: 900, H: 700, dT: 6, dq: 1.5 },
    typ: { n: 'Typical', u: 28, w: 33, g: 48, vis: 150, H: 1500, dT: 12, dq: 3.5 },
    big: { n: 'Extreme', u: 40, w: 46, g: 65, vis: 60, H: 2400, dT: 15, dq: 5 },
  };
  const sev = k => SEV[k] || SEV.typ, spd = k => sev(k).u / KT;
  const R = (t, k) => Math.max(0, (t - T0) * spd(k));                              // Radius der Front um das Gewitter
  const dist = (x, z) => Math.hypot(x - STORM.x, z - STORM.z);
  const behind = (x, z, t, k) => R(t, k) - dist(x, z);                             // wie weit die Front den Ort hinter sich hat (m, negativ: kommt noch)
  const tPass = (k, x, z) => T0 + dist(x || 0, z || 0) / spd(k);
  const tEnd = k => tPass(k) + 4800;
  const S1 = 8000, S2 = 13500, sgMax = k => 3 / sev(k).vis;                        // Auslöschung (1/m), Koschmieder mit 5 %: MOR = 3 / σ
  const sigma = (s, k) => s <= 0 ? 0 : sgMax(k) * smooth(s, 0, 500) * Math.exp(-Math.max(0, s - S1) / S2);
  const visAt = (s, k) => Math.min(20000, 1 / (sigma(s, k) / 3 + 1 / 20000));
  // Kopfform: Höhe der Staubluft hinter der Front
  const head = (s, k) => s <= 0 ? 0 : sev(k).H * (0.25 + 0.75 * smooth(s, 0, 900)) * (1 - 0.45 * smooth(s, 1600, 9000));
  // Wetter am Platz
  const nse = t => 0.5 * Math.sin(t / 7.3) + 0.3 * Math.sin(t / 3.1 + 1) + 0.2 * Math.sin(t / 17.9 + 2.2);
  const TB = Math.atan2(STORM.x, -(-STORM.z)) / DEG;                               // Richtung zum Gewitter
  function wx(t, k, x, z) {
    const q = sev(k), s = behind(x || 0, z || 0, t, k), on = smooth(s, -150, 250), dec = 0.32 + 0.68 * Math.exp(-Math.max(0, s - 3000) / 22000);
    const mean = lerp(8, q.w * dec, on), gust = lerp(11, q.g * dec, on), dir = on < 0.5 ? 250 : 80, now = mean + (gust - mean) * nse(t);
    const c = smooth(s, 0, 3500), late = Math.exp(-Math.max(0, s - 20000) / 60000);
    return { s, on, mean, gust, dir, now, T: 41 - q.dT * c * late, Td: 9 + 6 * c, q: 1005 + q.dq * smooth(s, -500, 2500) * (0.55 + 0.45 * late), vis: visAt(s, k), sig: sigma(s, k), in: s > 0 };
  }
  // Höhe über Grund, bis zu der man vom Boden aus senkrecht sieht (ft): Staub bis H
  const vertVis = (s, k) => { const v = visAt(s, k), h = head(s, k); return v < h ? v * FT : null; };

  /* ---------- Meldungen ---------- */
  const p2 = n => String(n).padStart(2, '0'), p3 = n => String(n).padStart(3, '0'), r10 = d => { const q = Math.round(d / 10) * 10 % 360; return q === 0 ? 360 : q; };
  const Z0 = 15 * 60 + 10, clock = t => { const m = Math.round(Z0 + t / 60); return p2(Math.floor(m / 60) % 24) + p2(m % 60); };       // t = 0 ist 1510 UTC
  const visG = v => { const f = (s, b) => Math.floor(s / b) * b; return v >= 9999.5 ? 9999 : v < 800 ? f(v, 50) : v < 5000 ? f(v, 100) : f(v, 1000); };
  // Pistensicht am Tag nach Allard mit 10 000 cd, sonst Koschmieder; gemeldet von 50 bis 2000 m
  function rvr(mor) { const sg = 3 / mor; let a = mor, b = 4000; const E = r => 1e4 * Math.exp(-sg * r) / (r * r) - 1e-4; if (E(a) <= 0) return a; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (E(m) > 0) a = m; else b = m; } return a; }
  const rvrG = v => v < 400 ? Math.floor(v / 25) * 25 : v < 800 ? Math.floor(v / 50) * 50 : Math.floor(v / 100) * 100;
  const wxCode = v => v < 200 ? '+DS' : v < 1000 ? 'DS' : v <= 5000 ? 'BLDU' : '';
  const sgn = T => (T < 0 ? 'M' : '') + p2(Math.abs(Math.round(T)));
  function metar(t, k, kind) {
    const w = wx(t, k), v = visG(w.vis), g = w.gust - w.mean >= 9.5 ? 'G' + p2(Math.round(w.gust)) : '', rv = rvr(w.vis), out = [kind || 'METAR', 'HXXX', '15' + clock(t) + 'Z', p3(r10(w.dir)) + p2(Math.round(w.mean)) + g + 'KT', String(v).padStart(4, '0')];
    if (v < 1500) out.push('R09/' + (rv > 2000 ? 'P2000' : String(rvrG(rv)).padStart(4, '0')));
    const c = wxCode(v); if (c) out.push(c);
    out.push(w.vis < 1000 ? 'VV///' : 'FEW100CB'); out.push(sgn(w.T) + '/' + sgn(w.Td)); out.push('Q' + Math.floor(w.q)); return out.join(' ');
  }
  // Alle Meldungen: METAR zu jeder halben Stunde, SPECI bei Verschlechterung über 5000, 3000, 1500, 800 m oder mit dem Windsprung, bei Besserung nach 10 Minuten
  const LIM = [800, 1500, 3000, 5000];
  function reports(k) {
    const L = [], e = tEnd(k), cls = v => LIM.filter(a => v >= a).length; let c = cls(wx(0, k).vis), up = -1, dirOn = false;
    for (let t = 0; t <= e; t += 60) {
      const m = Math.round(Z0 + t / 60) % 30 === 0, w = wx(t, k), n = cls(w.vis); let sp = false, why = '';
      if (!dirOn && w.on > 0.9) { dirOn = true; sp = true; why = 'Gust front: wind shift and gusts'; }
      if (n < c) { sp = true; why = why || 'Visibility down'; c = n; up = -1; } else if (n > c) { if (up < 0) up = t; if (t - up >= 600) { sp = true; why = 'Visibility better for 10 minutes'; c = n; up = -1; } } else up = -1;
      if (m) L.push({ t, kind: 'METAR', why: 'Routine report', txt: metar(t, k, 'METAR') }); else if (sp) L.push({ t, kind: 'SPECI', why, txt: metar(t, k, 'SPECI') });
    }
    return L;
  }
  function sigmet(k) {
    const q = sev(k), fl = Math.ceil((ELEV + q.H * 1.15) * FT / 1000) * 10;
    if (q.vis >= 200) return null;
    return [['HXXX SIGMET 2', 'Second SIGMET of the day from the office HXXX'], ['VALID 151530/151930', 'Valid on the 15th from 1530 to 1930 UTC, 4 hours at most'], ['HXXX–', 'Issued by the meteorological watch office HXXX'], ['HXXX EXAMPLE FIR', 'The flight information region concerned'], ['HVY DS', 'Heavy duststorm: visibility below 200 m and sky obscured'], ['OBS AT 1520Z', 'Observed at 1520 UTC, not only forecast'], ['WI 40KM OF LINE N1520 E03310 – N1600 E03320', 'Area: within 40 km of this line'], ['SFC/FL' + p3(fl), 'From the surface up to flight level ' + p3(fl)], ['MOV W ' + p2(q.u) + 'KT', 'Moving west with ' + q.u + ' kt'], ['NC', 'No change in intensity expected']];
  }

  /* ---------- Sandkörner ---------- */
  const RHO = 2650, RA = 1.15, NU = 1.6e-5, G = 9.81;
  // Sinkgeschwindigkeit (m/s) nach Ferguson und Church, d in Mikrometer
  const fall = um => { const d = um * 1e-6, Rr = RHO / RA - 1; return Rr * G * d * d / (18 * NU + Math.sqrt(0.75 * Rr * G * d * d * d)); };
  // Schwelle nach Shao und Lu: Schubspannungsgeschwindigkeit, umgerechnet auf den Wind in 10 m Höhe (kt) über glattem, trockenem Boden
  const SOIL = { dry: ['Loose and dry', 1], crust: ['Crusted', 1.9], wet: ['Wet', 2.6] };
  const uStar = um => { const d = um * 1e-6; return Math.sqrt(0.0123 * (RHO / RA * G * d + 3e-4 / (RA * d))); };
  const thr = (um, soil) => uStar(um) / 0.4 * Math.log(10 / 0.0005) * KT * (SOIL[soil || 'dry'][1]);
  const THR0 = soil => thr(90, soil);                                             // leichteste Korngrösse
  const kind = um => um < 70 ? 'suspension' : um <= 500 ? 'saltation' : 'creep';
  const fallTime = (um, h) => h / fall(um);

  /* ---------- Anflug auf die Piste 09, der Wand entgegen ---------- */
  const TH = -HALF, GS = Math.tan(3 * DEG), VT = 140, X0 = TH - 14800;            // Schwelle, Gleitweg, Anfluggeschwindigkeit (kt IAS), Beginn 8 NM vor der Piste
  // gap: Abstand der Wand von der Schwelle zu Beginn (m); dec: null (weiter), oder { t, k: 'div' | 'ga' }
  const tStart = (gap, k) => T0 + (dist(TH, 0) - gap) / spd(k);
  function wind(x, y, t, k) {                                                       // Gegenwind auf Kurs 090 (kt), Vertikalwind (m/s), Sicht (m)
    const s = behind(x, 0, t, k), q = sev(k), H = q.H, on = smooth(s, -120, 420) * smooth(H * 1.15 - y, 0, 350), gu = s > 0 ? nse(t * 1.7) * 0.5 * on : 0;
    const up = 5.5 * Math.exp(-Math.pow((s + 60) / 260, 2)) * smooth(y, 20, 260) * (q.u / 28) - 2.2 * Math.exp(-Math.pow((s - 900) / 450, 2)) * smooth(y, 40, 300) * (q.u / 28);
    const h1 = head(Math.max(s, 1), k), vis = s > 0 && y < h1 ? visAt(s, k) : 20000;
    return { s, hw: lerp(-8 * (0.7 + 0.3 * smooth(y, 0, 300)), q.w + (q.g - q.w) * gu, on), up, vis };
  }
  function flight(gap, k, dec) {
    const ts = tStart(gap, k), dt = 0.25, P = []; let x = X0, y = -(X0 - TH) * GS + 15, z = 0, hd = 90, thr0 = 0, w = wind(x, y, ts, k), va = VT * 1.06, vg = va + 0 - w.hw, vs = -vg / KT * GS, mode = 'app', tm = 0, end = null, ev = [], gear = 1, conf = 5, roll = 0, pit = 2, met = false, tMet = null, last = 0;
    const EV = (t, n, c) => ev.push({ t, n, c });
    for (let t = 0; t <= 420; t += dt) {
      w = wind(x, y, ts + t, k); const c = Math.cos((hd - 90) * DEG), hw = w.hw * c; va = vg + hw;                                          // kt TAS
      const ias = va / 1.06; if (!met && w.s > -60) { met = true; tMet = t; if (y > 1) EV(t, 'Gust front', 'red'); }
      if (dec && mode === 'app' && t >= dec.t && y > 5) { mode = dec.k; tm = t; EV(t, dec.k === 'div' ? 'Approach broken off' : 'Go-around', 'green'); }
      if (mode === 'app' && y <= 61 && y > 5 && w.vis < 550) { mode = 'ga'; tm = t; EV(t, 'Minimum: no runway in sight', 'red'); }
      if (mode === 'app' && y <= 0.05 && vs <= 0) { mode = 'roll'; tm = t; EV(t, 'Touchdown', 'green'); y = 0; vs = 0; }
      // Schub: folgt der Fahrt mit Verzögerung
      const tgt = mode === 'app' ? VT : 150, want = clamp((tgt - ias) / 5, -1.5, mode === 'app' ? 2.6 : 3.4); thr0 += (want - thr0) * dt / 3.5;
      if (mode === 'roll') { vg = Math.max(0, vg - (vg > 20 ? 3.7 : 1.6) * dt); if (vg <= 0 && end === null) end = t; }
      else {
        vg += (thr0 - 0.10 * (ias - tgt) * 0.6) * dt;                                                                                     // kt/s
        const lift = G * (Math.pow(clamp(ias / VT, 0.6, 1.5), 2) - 1) * 0.16;
        if (mode === 'app') { const hg = Math.max(0, -(x - TH) * GS + 15), vg0 = y < 14 ? -0.9 : -vg / KT * GS, a = clamp(0.035 * (hg - y) * (y < 14 ? 0 : 1) + 0.55 * (vg0 - vs), -1.6, 1.6) + lift * (y < 14 ? 0 : 1) + (w.up - last) * 0.5; vs += a * dt; }
        else { const cl = clamp(9 + 0.12 * (ias - 145), 4, 12); vs += clamp(0.5 * (cl - vs), -2, 2.4) * dt + (w.up - last) * 0.4; if (y > 1220 && vs > 0) vs += -vs * dt * 0.4; if (mode === 'div' && hd > -80 && y > 120) { roll = lerp(roll, -25, dt / 2.5); } else roll = lerp(roll, 0, dt / 2); hd += -Math.tan(-roll * DEG) * G / (va / KT) / DEG * dt * 1; if (hd <= -89) hd = -89; gear = clamp(gear - dt / 12, 0, 1); conf = Math.max(1, conf - dt / 14); }
        last = w.up; y = Math.max(0, y + vs * dt);
      }
      x += vg / KT * dt * c; z += vg / KT * dt * Math.sin((hd - 90) * DEG);
      pit = lerp(pit, mode === 'roll' ? 0 : clamp(Math.atan2(vs - w.up * 0.6, va / KT) / DEG + (5.6 - (ias - VT) * 0.10), -5, 15), dt / 1.2);
      const gd = mode === 'app' ? y - Math.max(0, -(x - TH) * GS + 15) : 0;
      P.push({ t, x, y, z, hd: (hd + 360) % 360, ias, gs: vg, vs, pit: mode === 'roll' ? Math.max(0, pit) : pit, roll, hw, vis: w.vis, s: w.s, mode, gd, gear, conf, sp: mode === 'roll' ? smooth(t - tm, 0.5, 2) : 0, thr: thr0 });
      if (end !== null && t > end + 6) break; if (mode !== 'app' && mode !== 'roll' && t > tm + 130) break;
    }
    const f = i => P[clamp(i, 0, P.length - 1)], T = P[P.length - 1].t;
    const at = t => { const u = clamp(t, 0, T) / dt, i = Math.floor(u), a = f(i), b = f(i + 1), k2 = u - i, o = {}; for (const q in a) o[q] = typeof a[q] === 'number' ? (q === 'hd' && Math.abs(a[q] - b[q]) > 180 ? a[q] : lerp(a[q], b[q], k2)) : a[q]; return o; };
    const app = P.filter(p => p.mode === 'app' && p.y > 5), landed = P.some(p => p.mode === 'roll');
    return { P, T, at, ts, ev, landed, met, tMet, iasMax: Math.max(VT, ...app.map(p => p.ias)), iasMin: Math.min(VT, ...app.map(p => p.ias)), gdMax: Math.max(0, ...app.map(p => p.gd)), front: t => behind(TH, 0, ts + t, k), into: P.some(p => p.vis < 1000 && p.y > 5), last: P[P.length - 1] };
  }
  return { DEG, FT, KT, clamp, lerp, smooth, dirV, STORM, T0, HALF, ELEV, SEV, sev, spd, R, dist, behind, tPass, tEnd, S1, S2, sgMax, sigma, visAt, head, wx, vertVis, TB, clock, visG, rvr, rvrG, wxCode, metar, reports, sigmet, p2, p3, r10, fall, uStar, thr, THR0, SOIL, kind, fallTime, TH, GS, VT, X0, tStart, wind, flight, nse };
})();
if (typeof module !== 'undefined') module.exports = HB;
