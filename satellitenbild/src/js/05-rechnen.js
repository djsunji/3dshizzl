// Rechenkern: Karte, Sonnenstand, Temperaturen, Lage der Fronten und Gewitter, Strahlung (sichtbar, Infrarot, Wasserdampf,
// Nacht-RGB), Umlaufbahnen, Pixelgrösse und Radar. Auch mit node ladbar (satellitenbild/src/pruefen.js).
// Dieselben Formeln stehen für die Bilder in 25-felder.js als GLSL; der Test im Browser vergleicht beide.
const WX = (() => {
  const RE = 6371, D2R = Math.PI / 180, NM = 1.852, FTM = 3.28084;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;

  /* ---------- Karte: winkeltreue Kegelprojektion, Ursprung 48°N 7°E; x nach Osten, n nach Norden (km) ---------- */
  const L0 = 7, P0 = 48, p1 = 40 * D2R, p2 = 56 * D2R, tq = p => Math.tan(Math.PI / 4 + p / 2), XW = 1000, NW = 800;
  const nn = Math.log(Math.cos(p1) / Math.cos(p2)) / Math.log(tq(p2) / tq(p1)), FF = Math.cos(p1) * Math.pow(tq(p1), nn) / nn, r0 = RE * FF / Math.pow(tq(P0 * D2R), nn);
  const proj = (lon, lat) => { const r = RE * FF / Math.pow(tq(lat * D2R), nn), a = nn * (lon - L0) * D2R; return [r * Math.sin(a), r0 - r * Math.cos(a)]; };
  const unproj = (x, n) => { const dy = r0 - n, r = Math.hypot(x, dy), a = Math.atan2(x, dy); return [L0 + a / nn / D2R, (2 * Math.atan(Math.pow(RE * FF / r, 1 / nn)) - Math.PI / 2) / D2R]; };

  /* ---------- Wetterlagen: Tag im Jahr, Beginn (UTC), Temperatur am Boden und Tropopause ---------- */
  const SCN = {
    front: { i: 0, n: 'Autumn front', s: 'A low with its fronts', day: 288, h0: 6, T0: 13, trop: 11, tsea: 14, amp: 4 },
    storm: { i: 1, n: 'Summer storms', s: 'Heat and thunderstorms', day: 195, h0: 11, T0: 27, trop: 12.5, tsea: 19, amp: 8 },
    high: { i: 2, n: 'Winter high', s: 'Fog, snow and clear sky', day: 12, h0: 4, T0: -1, trop: 10.5, tsea: 9, amp: 4 },
  };
  const utc = (scn, t) => SCN[scn].h0 + t;
  // Sonne an einem Ort: mu = Sinus der Höhe über dem Horizont, dazu Richtung (Ost, Nord)
  function sun(scn, t, lon, lat) {
    const dec = -23.44 * Math.cos(2 * Math.PI * (SCN[scn].day + 10) / 365) * D2R, H = ((utc(scn, t) - 12) * 15 + lon) * D2R, f = lat * D2R;
    return { mu: Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H), e: -Math.cos(dec) * Math.sin(H), n: Math.sin(dec) * Math.cos(f) - Math.cos(dec) * Math.sin(f) * Math.cos(H) };
  }
  // Lufttemperatur (°C) in der Höhe z (km). Im Winterhoch liegt eine Inversion über der Kaltluft.
  function temp(scn, z) {
    const s = SCN[scn]; if (scn === 'high') { const inv = 6 * ss(0.5, 1.3, z); return Math.max(-1 - 1.5 * Math.min(z, 0.8) + inv - 6.2 * Math.max(0, z - 1.1), -61); }
    return Math.max(s.T0 - 6.5 * z, s.T0 - 6.5 * s.trop) + 2.0 * Math.max(0, z - s.trop) * 0;
  }
  // Temperatur der Oberfläche: Tagesgang über Land, Meer fast gleich
  function skin(scn, t, h, water) {
    const s = SCN[scn], d = Math.cos((utc(scn, t) - 13.5) / 24 * 2 * Math.PI); if (water > 0.5) return s.tsea;
    return scn === 'high' ? -3 + 3.5 * d - 4.0 * h : s.T0 - 6 * h + s.amp * d;
  }

  /* ---------- Front: Kern des Tiefs, Kaltfront und Warmfront wandern mit 48 km/h ---------- */
  const VF = 48, low = t => [-700 + VF * t, 560 + 6 * t];
  const coldX = (n, t) => { const c = low(t), d = c[1] - n; return c[0] + 420 * (1 - Math.exp(-d / 260)) - 0.00042 * d * d; };
  const triple = t => { const n = low(t)[1] - 260; return [coldX(n, t), n]; };
  const warmN = (x, t) => { const q = triple(t), d = x - q[0]; return q[1] - 0.25 * d - 0.00012 * d * d; };

  /* ---------- Gewitter: Ort beim Start (km), Startzeit (h), Stärke; ziehen mit 32 km/h nach Ostnordost ---------- */
  const CELLS = [[-330, -120, 1, 1], [-240, -210, 2, .9], [-120, -60, 2.6, 1], [-20, -160, 1.6, 1], [70, -190, 2.4, 1.05], [190, -170, 1.2, .95], [40, 40, 4, 1], [180, 90, 5, .95], [-420, 80, 4.6, .9], [300, -120, 3.4, 1], [120, -330, 3, .85], [-560, -330, 1.4, 1], [-180, 160, 6, .9], [420, 130, 6.4, .9]];
  const VC = [30, 11];
  function cell(i, t) {
    const c = CELLS[i], a = t - c[2]; if (a <= 0 || a > 6.5) return { x: 0, n: 0, top: 0, R: 0, dbz: 0, core: 0, a };
    const g = ss(0, 1.1, a), d = 1 - ss(3.4, 6.2, a);
    return { x: c[0] + VC[0] * a, n: c[1] + VC[1] * a, top: (3 + 9.8 * g) * (c[3] > 1 ? 1.03 : 1), R: 14 + 82 * ss(0.7, 3.6, a) * c[3], dbz: (20 + 36 * g) * c[3] * d, core: 20 + 14 * g, a, d };
  }

  /* ---------- Strahlung ---------- */
  const K0 = 273.15, C2 = 1325;                                           // c2·ν bei 10.8 µm (K)
  const B = T => Math.exp(-C2 / (T + K0)), Binv = L => -C2 / Math.log(L) - K0;
  const alb = tau => 0.13 * tau / (1 + 0.13 * tau);                       // Rückstrahlung einer Wolke mit optischer Dicke tau
  const emi = tau => 1 - Math.exp(-tau / 2);
  // c: Säule { lb, lt, ltau, ct, mb, mt, mtau, ctau, it, itau, uth, dbz }, o: { h, water, snow, mu }
  function layers(c) { return [[c.lt, c.ltau, 'l'], [c.mt, c.mtau, 'm'], [c.ct, c.ctau, 'c'], [c.it, c.itau, 'i']]; }
  function irT(scn, t, c, o) { let L = B(skin(scn, t, o.h, o.water)); for (const [z, tau] of layers(c)) { const e = emi(tau); L = L * (1 - e) + B(temp(scn, z)) * e; } return Binv(L); }
  function visR(c, o) { let r = o.water > 0.5 ? 0.05 : mix(0.16, 0.72, o.snow || 0); for (const [, tau] of layers(c)) { const a = alb(tau); r = a + (1 - a) * (1 - a) * r / (1 - a * r); } return r; }
  function wvT(scn, c) { let T = mix(-17, -46, c.uth); for (const [z, tau] of layers(c)) if (z > 4) { const e = emi(tau) * ss(4, 8, z); T = mix(T, Math.min(T, temp(scn, z)), e); } return T; }
  const greyIR = T => cl((28 - T) / 90, 0, 1), greyWV = T => cl((-14 - T) / 48, 0, 1), greyVIS = (r, mu) => Math.pow(cl(r * 1.35 * Math.max(0, mu) / (Math.max(0, mu) + 0.35) * 1.1, 0, 1), 0.62);
  // Was ist die Wolke? (oberste, die zählt)
  function kind(c, h) {
    if (c.ctau > 6 && c.ct > 6.5) return 'Cumulonimbus'; if (c.ctau > 3) return 'Cumulus';
    if (c.mtau > 14) return 'Nimbostratus'; if (c.mtau > 3) return 'Altostratus';
    if (c.itau > 5) return 'Anvil cirrus'; const l = c.ltau > 3 ? (c.lb - h < 0.12 ? 'Fog' : 'Stratus') : ''; if (l) return c.itau > 0.4 ? 'Cirrus above ' + l.toLowerCase() : l;
    return c.itau > 0.4 ? 'Cirrus' : 'Clear sky';
  }

  /* ---------- Umlaufbahnen und Pixel ---------- */
  const MU = 398600.4, RG = 42164;
  const period = alt => 2 * Math.PI * Math.sqrt(Math.pow(RE + alt, 3) / MU) / 60;         // min
  // geostationär auf 0°: Blickwinkel am Boden (von der Senkrechten) und Länge eines Pixels nach Norden (nadir = Pixel unter dem Satelliten)
  function geoView(lat, lon, nadir) {
    const c = Math.cos(lat * D2R) * Math.cos((lon || 0) * D2R), d = Math.sqrt(RE * RE + RG * RG - 2 * RE * RG * c), cz = (RG * c - RE) / d;
    return { vza: Math.acos(cl(cz, -1, 1)) / D2R, seen: cz > 0, d, across: nadir * d / (RG - RE), along: nadir * d / (RG - RE) / Math.max(cz, 0.02) };
  }
  // Parallaxe: eine Wolke der Höhe z (km) erscheint um so viel weiter vom Satelliten weg
  const parallax = (z, lat, lon) => z * Math.tan(geoView(lat, lon, 1).vza * D2R);

  /* ---------- Radar ---------- */
  const KE = 4 / 3 * RE;
  // Höhe der Strahlmitte über Meer (km) nach r km bei Elevation el (°), k-facher Erdradius (Norm 4/3)
  const beamH = (r, el, h0, k) => { const R = k ? k * RE : KE; return Math.sqrt(r * r + R * R + 2 * r * R * Math.sin(el * D2R)) - R + (h0 || 0); };
  const beamW = (r, bw) => r * (bw || 1) * D2R;
  const rain = dbz => Math.pow(Math.pow(10, dbz / 10) / 200, 1 / 1.6);                    // Marshall-Palmer, mm/h
  const dbzOf = R => 10 * Math.log10(200 * Math.pow(R, 1.6));
  const rmax = prf => 299792.458 / (2 * prf);
  const DBZ = [[10, '#7fb4e8', 'very light'], [20, '#2eb24a', 'light'], [30, '#f7dc2e', 'moderate'], [40, '#e33a2c', 'heavy'], [50, '#c02bd0', 'very heavy, hail possible']];
  const dbzCol = d => { let r = null; for (const q of DBZ) if (d >= q[0]) r = q; return r; };

  return { RE, D2R, NM, FTM, XW, NW, proj, unproj, SCN, utc, sun, temp, skin, VF, low, coldX, triple, warmN, CELLS, VC, cell, B, Binv, alb, emi, layers, irT, visR, wvT, greyIR, greyWV, greyVIS, kind, period, RG, geoView, parallax, KE, beamH, beamW, rain, dbzOf, rmax, DBZ, dbzCol, cl, ss, mix, nn, FF, r0 };
})();
if (typeof module !== 'undefined') module.exports = WX;
