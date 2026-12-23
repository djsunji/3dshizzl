// Rechenkern: Wirbel (Wind und Druck), Leben des Staubteufels und der Wasserhose, Tagesgang, Wetterlage über dem See, Landung der Cessna 172
// durch einen Staubteufel und abgestelltes Flugzeug. Läuft im Browser und mit node (pruefen.js). Welt in Metern: +x = Osten, +z = Süden, y nach oben.
const WD = (() => {
  const DEG = Math.PI / 180, FT = 3.28084, KT = 1.943844, G = 9.81;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, smooth = (v, a, b) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

  /* ---------- Arten: Halbmesser des stärksten Windes (m), Höhe (m), Wind (kt), Zugtempo (kt) ---------- */
  const KIND = {
    dd: { n: 'Dust devil', rc: 5, H: 100, v: 30, mv: 8, rho: 1.1, life: 'a few minutes' },
    ws: { n: 'Fair-weather waterspout', rc: 20, H: 620, v: 60, mv: 12, rho: 1.15, life: '5 to 15 minutes' },
    to: { n: 'Tornado', rc: 130, H: 760, v: 140, mv: 30, rho: 1.1, life: 'minutes to 1 h' },
  };
  // Staubteufel in drei Grössen
  const SIZE = { small: { n: 'Small', rc: 1.5, H: 25, v: 18, up: 2.5 }, typ: { n: 'Typical', rc: 5, H: 100, v: 30, up: 6.5 }, big: { n: 'Large', rc: 15, H: 600, v: 50, up: 10 } };
  // Rankine-Wirbel: innen dreht er wie ein Rad, aussen nimmt der Wind mit 1/r ab. Druck aus dem Gleichgewicht mit der Fliehkraft
  const rankine = (r, rc, v) => r <= rc ? v * r / rc : v * rc / Math.max(r, 1e-6);
  const drop = (r, rc, vk, rho) => { const v = vk / KT, x = r / rc, q = (rho || 1.1) * v * v / 100; return -(x <= 1 ? q * (1 - x * x / 2) : q / (2 * x * x)); };       // hPa unter der Umgebung

  /* ---------- Strecken der Luftsäule: das Volumen bleibt, der Drehimpuls bleibt ---------- */
  const COL = { r: 20, h: 15, v: 5 };
  const column = s => ({ s, r: COL.r / Math.sqrt(s), h: COL.h * s, v: COL.v * Math.sqrt(s), turn: 2 * Math.PI * (COL.r / Math.sqrt(s)) / (COL.v * Math.sqrt(s) / KT) });      // turn: Sekunden je Umdrehung

  /* ---------- Leben des Staubteufels, t in s ---------- */
  const DDT = 240;
  const devil = t => { const g = smooth(t, 4, 45), d = smooth(t, 180, 236); return { k: g * (1 - d), h: smooth(t, 6, 70) * (1 - 0.6 * d), stage: t < 45 ? 0 : t < 180 ? 1 : 2 }; };
  const DST = ['Forming', 'Mature', 'Fading'];

  /* ---------- Wann entstehen sie? Tagesgang, Wind, Bewölkung und Boden ---------- */
  const SURF = { sand: { n: 'Dry bare soil', d: 28, k: 1 }, grass: { n: 'Dry grass', d: 13, k: 0.4 }, wet: { n: 'Wet ground', d: 4, k: 0.04 } };
  const sunK = h => Math.max(0, Math.sin((h - 6.6) / 13.8 * Math.PI));                                             // Sonne: Höchststand um 1330 Ortszeit
  const air = h => 19 + 15 * smooth(h, 6, 15.5) - 9 * smooth(h, 17, 24);
  const day = (h, wind, sf, cloud) => {
    const s = sunK(h) * (1 - 0.75 * cloud / 8), q = SURF[sf], heat = q.d * Math.pow(s, 1.5), T = air(h) - cloud * 0.4;
    const act = 10 * q.k * smooth(s, 0.45, 1) * (1 - smooth(wind, 9, 22));
    return { s, T, Tg: T + heat, act, n: act > 6 ? 3 : act > 3 ? 2 : act > 0.8 ? 1 : 0, wind };
  };
  // Temperatur in der Höhe z über Grund (m): dünne überhitzte Schicht, darüber trockenadiabatisch
  const prof = (z, d) => d.T - 0.0098 * (z - 2) + (d.Tg - d.T) * (0.72 * Math.exp(-z / 0.08) + 0.23 * Math.exp(-z / 0.9) + 0.05 * Math.exp(-z / 12));

  /* ---------- Wasserhose: fünf Stadien, t in s ---------- */
  const WST = [[0, 'Dark spot'], [150, 'Spiral pattern'], [330, 'Spray ring'], [510, 'Mature'], [780, 'Decay']], WSE = 960, BASE = 620;      // BASE: Wolkenuntergrenze über dem See (m)
  function spout(t) {
    let i = 0; WST.forEach((s, k) => { if (t >= s[0]) i = k; }); const d = smooth(t, 780, 930);
    const v = lerp(lerp(lerp(12, 28, smooth(t, 0, 200)), 45, smooth(t, 200, 360)), 65, smooth(t, 380, 600)) * (1 - 0.85 * d);
    return { i, stage: WST[i][1], v, d, spot: smooth(t, 0, 60) * (1 - smooth(t, 840, 950)), spiral: smooth(t, 120, 260) * (1 - 0.65 * smooth(t, 480, 620)) * (1 - d), ring: smooth(v, 38, 62) * (1 - d),
      len: Math.max(0, 0.10 * smooth(t, 90, 200) + 0.35 * smooth(t, 260, 440) + 0.57 * smooth(t, 420, 600) - 1.02 * smooth(t, 850, 950)), rc: lerp(lerp(9, 20, smooth(t, 200, 600)), 6, d), tilt: lerp(40, 420, smooth(t, 700, 930)), rain: smooth(t, 700, 880) };
  }
  // Wetterlage: Wassertemperatur, Temperatur in 850 hPa, Wind dort, zusammenströmender Wind
  function lake(tw, ta, w, conv) {
    const d = tw - ta, depth = clamp((d - 11.5) * 0.75, 0, 8), un = d >= 13, k = !un || w >= 40 || !conv ? 0 : d >= 17 && w < 25 ? 2 : 1;
    return { d, depth, k, txt: ['Unlikely', 'Possible', 'Likely'][k], why: !un ? 'The air is too stable for deep clouds.' : w >= 40 ? 'The wind aloft is too strong and tears the whirl apart.' : !conv ? 'Clouds grow, but no converging winds give them spin.' : k === 2 ? 'Cold air over warm water, light wind and winds that meet over the lake.' : d >= 17 ? 'The air is unstable enough, but the wind aloft is rather strong.' : 'The clouds stay fairly shallow.' };
  }

  /* ---------- Landung der C172 auf Piste 09 (Schwelle bei x = -1500, Zielpunkt -1320) ---------- */
  const TH = -1500, AIM = -1320, GS = Math.tan(3 * DEG), VREF = 63 / KT, X0 = -2560, HALF = 1500, DV = 2.6;       // DV: Zugtempo des Staubteufels nach Norden (5 kt)
  const MEET = { final: { n: 'Short final', x: -1880 }, flare: { n: 'Flare', x: -1290 }, roll: { n: 'Landing roll', x: -1130 }, none: { n: 'No dust devil', x: 0 } };
  const tEnc = x => (x - X0) / VREF;
  const ddPos = (m, t, sz) => m === 'none' ? null : { x: MEET[m].x, z: 1 + 0.85 * SIZE[sz || 'typ'].rc - DV * (t - tEnc(MEET[m].x)) };      // zieht quer über die Piste; trifft das Flugzeug mit dem Rand, so dass nur eine Fläche angehoben wird
  // Wind des Staubteufels an einem Ort: dreht im Gegenuhrzeigersinn, strömt am Boden hinein, steigt innen
  function ddWind(x, z, y, c, q) {
    if (!c) return [0, 0, 0]; const dx = x - c.x, dz = z - c.z, r = Math.hypot(dx, dz) + 1e-6, f = 1 - smooth(y, q.H * 0.7, q.H * 1.3), v = rankine(r, q.rc, q.v / KT) * f, i = 0.35 * v * (1 - smooth(y, 8, 40)), w = q.up * f * Math.exp(-Math.pow(r / (1.25 * q.rc), 4)) - 0.09 * q.up * f * Math.exp(-Math.pow((r - 2.4 * q.rc) / q.rc, 2));
    return [(dz * v - dx * i) / r, w * (0.35 + 0.65 * smooth(y, 0, 5)), (-dx * v - dz * i) / r];
  }
  // dec: { t, k: 'ga' } = Durchstart mit Ausweichen nach Süden, auf die Seite, aus der der Wind kommt
  function flight(meet, size, dec) {
    const q = SIZE[size], P = [], dt = 0.02; let x = X0, y = (AIM - X0) * GS, z = 0, vx = VREF, vy = -VREF * GS, vz = 0, ph = 0, p = 0, mode = 'app', t = 0, d1 = 0, td = null, hit = '', bankM = 0, nMax = 1, nMin = 1, hard = 0, y0 = y, next = 0, met = false, ias = VREF;
    for (; t < 90; t += dt) {
      if (dec && mode === 'app' && t >= dec.t) mode = 'ga';
      const c = ddPos(meet, t, size), w = ddWind(x, z, y + 1.5, c, q), wl = ddWind(x, z - 3.4, y + 2, c, q)[1], wr = ddWind(x, z + 3.4, y + 2, c, q)[1], gnd = y <= 0.001, th = AIM;
      if (c && Math.hypot(x - c.x, z - c.z) < 2 * q.rc && y < q.H) met = true;
      ias = Math.max(5, vx - w[0]);
      const want = mode === 'ga' ? 4.5 * smooth(t - dec.t, 0.3, 3.5) : y < 5 ? -0.35 - 0.24 * y : clamp(-VREF * GS + ((th - x) * GS - y) * 0.35, -4, 0.5);
      const n = gnd && mode === 'roll' ? 1 : clamp(Math.pow(ias / Math.max(vx, 22), 2) * (1 + 4.2 * (w[1] - (vy - want)) / Math.max(vx, 22)), -0.5, 1.75) * Math.cos(ph);
      const zT = mode === 'ga' ? 160 * smooth(t - dec.t, 0, 14) : 0, vT = clamp((zT - z) * 0.35, -12, 12), bT = gnd ? 0 : clamp((vT - vz) * 0.09, -0.42, 0.42);
      d1 += (ph - bT - d1) * dt / 0.35;                                                                     // der Mensch reagiert mit Verzögerung
      const pg = (wl - wr) / 6.8 * 1.35, aM = y < 6 ? 0.36 : 0.5, pc = clamp(-2.6 * d1 - 0.3 * p, -aM, aM);                         // rechte Fläche angehoben: rollt nach links (ph < 0)
      if (gnd && mode === 'roll') { const lift = (ias * ias - vx * vx) / 676 + 4 * w[1] / Math.max(vx, 12); vx = Math.max(0, vx - 2.4 * dt); ph += ((lift > 0.2 ? pg : 0) * 0.55 - ph * 3.2) * dt; vz += (w[2] * 0.25 - (z - 0) * 0.3 - vz) * dt * 1.2; if (lift > 0.45 && vx > 17) { vy = 0.9; y = 0.002; mode = 'float'; } }
      else { p += (6 * (pg + pc - p)) * dt; ph += p * dt; vy += G * (n - 1) * dt; vz += (G * Math.tan(clamp(ph, -1, 1)) + (w[2] - vz) * 0.25) * dt; vx += ((mode === 'ga' ? VREF + 5 * smooth(t - dec.t, 0, 9) : y < 5 && mode !== 'ga' ? VREF - 4 : VREF) - vx) * 0.22 * dt + w[0] * 0.10 * dt; }
      x += vx * dt; z += vz * dt; y = Math.max(0, y + (gnd && mode === 'roll' ? 0 : vy * dt));
      if (y <= 0 && mode !== 'roll') { if (vy < -2.2) hard = Math.max(hard, -vy); if (td === null) td = t; mode = mode === 'ga' ? 'ga' : 'roll'; vy = 0; p = 0; }
      if (c && Math.hypot(x - c.x, z - c.z) < 5 * q.rc + 15 || Math.abs(ph) > bankM * DEG) bankM = Math.max(bankM, Math.abs(ph) / DEG);
      nMax = Math.max(nMax, n); nMin = Math.min(nMin, n);
      if (t >= next - 1e-6) { P.push({ t, x, y, z, ias: gnd ? Math.max(0, vx - w[0]) * KT : ias * KT, gs: vx * KT, roll: ph / DEG, pit: gnd ? 0 : clamp(vy / Math.max(vx, 10) / DEG + (y < 5 ? 5 : 3), -10, 14), n, up: w[1], mode, vy, d: c ? Math.hypot(x - c.x, z - c.z) : 1e4 }); next += 0.1; }
      if (y + 2.2 - 5.5 * Math.sin(Math.abs(ph)) < 0) { hit = 'wing'; t += dt; break; }
      if (mode === 'roll' && vx < 3 || mode === 'ga' && (y > 190 || t > dec.t + 32) || Math.abs(z) > 400) break;
    }
    const last = P[P.length - 1];
    return { P, T: last.t, last, hit, hard, bankM, nMax, nMin, met, landed: mode === 'roll' && !hit, size, meet, dec, off: Math.abs(z) > 11, at(s) { const i = clamp(s / 0.1, 0, P.length - 1), a = P[Math.floor(i)], b = P[Math.min(P.length - 1, Math.floor(i) + 1)], k = i - Math.floor(i), r = {}; for (const m in a) r[m] = typeof a[m] === 'number' ? lerp(a[m], b[m], k) : a[m]; return r; } };
  }

  /* ---------- abgestellte C172: ein Staubteufel zieht vorbei (t = 20 s am Flugzeug), angebunden oder nicht ---------- */
  const PKT = 45, PKV = 3;
  function parked(t, tie) {
    const x = (t - 20) * PKV, v = rankine(Math.abs(x), 7, 38) * (1 - smooth(Math.abs(x), 25, 70)), k = Math.pow(v / 38, 2), sh = Math.sin(t * 7.1) * 0.6 + Math.sin(t * 11.3) * 0.4;
    const g = smooth(t, 16.5, 21.5), e = smooth(t, 18, 20.4) * (1 - smooth(t, 20.8, 23));
    return { x, v, yaw: tie ? 0 : -62 * g, roll: tie ? 0.9 * k * sh : 15 * e + 2 * k * sh, up: tie ? 0 : 0.55 * e, dx: tie ? 0 : -3.2 * g, dz: tie ? 0 : 2.6 * g };
  }

  /* ---------- Meldungen ---------- */
  const REP = {
    po: { txt: 'METAR HXXX 151230Z VRB04KT 9999 PO FEW080 36/06 Q1009', p: [['PO', 'Dust or sand whirls (dust devils)'], ['VRB04KT', 'Light, variable wind'], ['36/06', 'Hot and very dry air']] },
    fc: { txt: 'METAR LXXX 170720Z 24006KT 9999 FC FEW012 BKN020TCU 14/11 Q1011', p: [['FC', 'Funnel cloud that does not reach the surface'], ['BKN020TCU', 'Towering cumulus, base 2,000 ft']] },
    pf: { txt: 'SPECI LXXX 170727Z 26007KT 9999 +FC FEW012 BKN020TCU 14/11 Q1011', p: [['+FC', 'Tornado or waterspout: the whirl has reached the surface'], ['26007KT', 'Light wind at the station'], ['BKN020TCU', 'Towering cumulus, not a thunderstorm']] },
    vc: { txt: 'METAR HXXX 151300Z 18005KT 9999 VCPO SCT090 37/05 Q1008', p: [['VC', 'In the vicinity: about 8 to 16 km from the aerodrome reference point'], ['PO', 'Dust or sand whirls']] },
  };
  return { DEG, FT, KT, clamp, lerp, smooth, KIND, SIZE, rankine, drop, COL, column, DDT, devil, DST, SURF, day, prof, sunK, air, WST, WSE, BASE, spout, lake, TH, AIM, GS, VREF, X0, HALF, DV, MEET, tEnc, ddPos, ddWind, flight, PKT, PKV, parked, REP };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = WD;
