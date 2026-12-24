// Rechenkern: Erscheinungen mit Höhe, Dauer und Ablauf, elektrisches Feld über dem Gewitter gegen die Durchbruchfeldstärke der dünnen Luft, Sichtwinkel über der gekrümmten Erde.
// Längen in km, Zeiten in ms (1 km/ms = 1000 km/s). Auch mit node prüfbar (pruefen.js).
const SP = (() => {
  const R = 6371, D = Math.PI / 180, cl = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const FL = 11.3, kft = km => km * 3280.84;                                                              // Reiseflug FL370
  // Dichte der Luft (kg/m³) nach der US-Standardatmosphäre 1976, je 10 km
  const RHO = [1.225, 0.4135, 0.0889, 0.01841, 0.003996, 0.001027, 3.097e-4, 8.283e-5, 1.846e-5, 3.416e-6, 5.604e-7];
  const rho = z => { const i = Math.min(9, Math.floor(cl(z, 0, 99.999) / 10)), u = (cl(z, 0, 100) - i * 10) / 10; return Math.exp(mix(Math.log(RHO[i]), Math.log(RHO[i + 1]), u)); };
  /* ---------- Feld ---------- */
  // M: Ladungsmoment in C·km (Ladung mal Höhe). Feld auf der Achse: Dipol mit Spiegelbildern am Boden und an der Ionosphäre (nachts bei 90 km)
  // Am unteren Rand der Ionosphäre leitet die Luft: dort bricht das Feld zusammen (Lehrverlauf von 81 bis 90 km)
  const edge = z => 1 - 0.96 * sm(z, 81.2, 88);
  const HI = 90, EPS = 8.854e-12, field = (z, M) => { let e = 0; for (let n = -2; n <= 2; n++) e += 1 / Math.pow(Math.abs(z - 2 * n * HI) * 1000, 3); return Math.abs(M) * 1000 * e / (Math.PI * EPS) * edge(z); };   // V/m
  const breakE = z => 3.2e6 * rho(z) / RHO[0], ratio = (z, M) => field(z, M) / breakE(z);
  const ZS = 75, ZH = 81;                                                                                 // Lehrgrenzen: hier muss der Durchbruch gelingen, damit Streamer oder nur ein Leuchten entsteht
  const need = z => 1 / ratio(z, 1), trigger = M => ratio(ZS, M) >= 1 ? 'sprite' : ratio(ZH, M) >= 1 ? 'halo' : 'none';
  const lowest = M => { for (let z = 40; z <= 88; z += 0.25) if (ratio(z, M) >= 1) return z; return NaN; };
  const highest = M => { for (let z = 89; z >= 40; z -= 0.25) if (ratio(z, M) >= 1) return z; return NaN; };
  // Wahrscheinlichkeit nach Hu, Cummer und Lyons (2002): unter 600 C·km unter 10 %, über 1000 C·km über 90 %
  const chance = M => M < 600 ? 'below 10 %' : M > 1000 ? 'above 90 %' : 'somewhere between';
  /* ---------- Erscheinungen ---------- */
  // T: gezeigter Ablauf in ms, c: Farbe der Marke, y: unten und oben (km), top: Höhe der Wolke, st: Gewitter (mcs = grosses System, cb = einzelner Turm)
  const EV = {
    sprite: { n: 'Sprite', T: 60, c: '#ff4a5f', y: [40, 90], st: 'mcs', col: 'Red, tendrils bluish', dur: 'a few ms to over 100 ms', w: 'clusters up to 50 km wide', from: 'Starts at 65 to 85 km', cause: 'A strong positive cloud-to-ground stroke', rate: 'about 30 per hour worldwide', d: 'Fine electric channels, called streamers. They start high above the storm, shoot down and up again, and stop far above the cloud.' },
    halo: { n: 'Sprite halo', T: 8, c: '#ff8f7a', y: [70, 85], st: 'mcs', col: 'Red', dur: 'about 1 to 2 ms', w: 'under 100 km wide', from: 'At about 80 km', cause: 'The same stroke, often just before a sprite', rate: 'about 23 per hour worldwide', d: 'A flat, smooth disc of light. The field makes the thin air glow, but there are no channels yet.' },
    elve: { n: 'Elve', T: 1.4, c: '#ff5a8a', y: [85, 100], st: 'mcs', col: 'Red', dur: 'about 1 ms', w: 'up to 400 km wide', from: 'At about 90 to 100 km', cause: 'The radio pulse of a very strong stroke', rate: 'about 190 per hour worldwide', d: 'A ring of light that runs outwards. The radio pulse of the lightning hits the lower edge of the ionosphere.' },
    starter: { n: 'Blue starter', T: 200, c: '#5aa2ff', y: [16, 21], st: 'cb', col: 'Blue', dur: 'a fraction of a second', w: 'a few km wide', from: 'At the cloud top', cause: 'Charge at the cloud top breaks out upwards', rate: 'not known well', d: 'A jet that gives up early. It ends at about 20 km.' },
    jet: { n: 'Blue jet', T: 420, c: '#5a8cff', y: [16, 45], st: 'cb', col: 'Blue', dur: 'about a quarter of a second', w: 'a narrow cone', from: 'At the cloud top', cause: 'Charge at the cloud top breaks out upwards', rate: 'not known well', d: 'A narrow blue cone that shoots out of the cloud top at about 100 km/s and fades at 40 to 50 km.' },
    gjet: { n: 'Gigantic jet', T: 620, c: '#a78bff', y: [16, 88], st: 'cb', col: 'Blue below, red above', dur: 'under one second', w: 'tens of km wide at the top', from: 'At the cloud top', cause: 'A lightning channel inside the cloud escapes upwards', rate: 'about 1 every 100 minutes seen', d: 'It connects the cloud with the edge of space. The lower part is a blue-white channel, the upper part looks like a red sprite.' },
  };
  const ORDER = ['sprite', 'halo', 'elve', 'starter', 'jet', 'gjet'], RATE = { elve: 3.23, sprite: 0.5, halo: 0.39, gjet: 0.01 };   // je Minute, weltweit (Chen u. a. 2008)
  const TOPS = { mcs: 13, cb: 16.5 }, TROP = { mcs: 12, cb: 16 };
  // Ankunft der Spitze in einer Höhe (ms nach dem Beginn); Geschwindigkeiten in km/ms
  const V0 = { down: 10, up: 14, jet: 0.1, lead: 0.05, rise: 0.27, last: 2 }, T0 = 4, Y0 = 76;
  const jetT = y => Math.max(0, (y - TOPS.cb) / V0.jet);
  const gjT = y => y <= TOPS.cb ? 0 : y < 24 ? (y - TOPS.cb) / V0.lead : y < 60 ? 150 + (y - 24) / V0.rise : 150 + 36 / V0.rise + (y - 60) / V0.last;
  const elveR = t => { const s = 300 * t, h = HI - 5; return s > h ? Math.sqrt(s * s - h * h) : 0; };   // Radius des Rings (km), Lichtgeschwindigkeit
  /* ---------- Sicht: Beobachter in Höhe ho, Ziel in Höhe h, Abstand d am Boden ---------- */
  const elev = (h, d, ho) => { const a = d / R; return Math.atan2((R + h) * Math.cos(a) - (R + ho), (R + h) * Math.sin(a)) / D; }, dip = ho => -Math.acos(R / (R + ho)) / D;
  const EDGE = 78, reach = (h, ho) => R * (Math.acos(R / (R + h)) + Math.acos(R / (R + ho)));             // Rand der Wolke ab Mitte; grösste Entfernung, aus der die Höhe h noch über dem Horizont steht
  const SKY = { dark: { n: 'Dark night', b: 1 }, moon: { n: 'Full moon', b: 3.2 }, city: { n: 'City lights', b: 5 } };
  function sight(d, ho, sky) {
    const b = elev(45, d, ho), t = elev(88, d, ho), hz = dip(ho), edge = d > EDGE + 5 ? elev(12.6, d - EDGE, ho) : 90, low = Math.max(hz, edge), vis = t > low ? cl((t - Math.max(b, low)) / (t - b), 0, 1) : 0;
    const v = d <= EDGE + 5 ? ['bad', 'Cloud in the way', 'You are under or beside the storm cloud. It hides everything above.'] : vis < 0.15 ? ['bad', 'Below the horizon', 'The Earth curves away. The sprite stays hidden.'] : t > 36 ? ['warn', 'Too high above you', 'The sprite stands steeply overhead. The cloud hides its lower part and the cockpit roof the rest.'] : sky !== 'dark' ? ['warn', 'Too bright', 'The sky is brighter than the faint red light. A camera may still catch it.'] : t < 6 ? ['warn', 'Very low', 'Haze near the horizon swallows most of the light.'] : ['good', 'Good place', 'Clear view over the storm. Look above the flashes, not at them.'];
    return { base: b, top: t, hz, edge, vis, v };
  }
  return { R, D, cl, mix, sm, FL, kft, rho, field, breakE, ratio, need, trigger, lowest, highest, chance, ZS, ZH, HI, EV, ORDER, RATE, TOPS, TROP, V0, T0, Y0, jetT, gjT, elveR, elev, dip, reach, EDGE, SKY, sight };
})();
if (typeof module !== 'undefined') module.exports = SP;
