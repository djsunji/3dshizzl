// Rechenkern: die zehn Gattungen mit Höhe, Aufbau und Flugwetter, Stockwerke je nach geografischer Breite, Normatmosphäre, Vereisung, Flugwege.
// Auch mit node prüfbar (wolkenatlas/src/pruefen.js). Höhen in Metern über Meer.
// Quellen: Wolkenatlas der WMO (WMO-No. 407) für Stockwerke, Gattungen und Sicht vom Flugzeug aus. Untergrenze und Dicke der gezeigten Wolken sind Beispiele.
const CA = (() => {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u, FT = 0.3048, GND = 425;
  // Stockwerke nach WMO (km); trop: Beispiel für die Tropopause
  const LAT = {
    polar: { n: 'Polar', low: [0, 2], mid: [2, 4], high: [3, 8], trop: 8.5 },
    temp: { n: 'Temperate', low: [0, 2], mid: [2, 7], high: [5, 13], trop: 11.5 },
    trop: { n: 'Tropical', low: [0, 2], mid: [2, 8], high: [6, 18], trop: 16.5 },
  };
  const LVL = { low: { n: 'Low', c: '#2f9e6b' }, mid: { n: 'Middle', c: '#e08a1e' }, high: { n: 'High', c: '#1d6fe0' } };
  // y: Untergrenze und Obergrenze der gezeigten Wolke; made: Teilchen; rain, ice, turb: Text der Karte; tb: Stärke der Unruhe 0 … 1; ic: Eisansatz im besten Fall 0 … 3
  const G = {
    ci: { n: 'Cirrus', ab: 'Ci', lvl: 'high', y: [8300, 10600], look: 'White threads, hooks or feathers with a silky shine', made: 'Ice crystals', rain: 'None reaches the ground', ice: 'Little or none', turb: 'Usually light', tb: 0.12, ic: 0, vis: 'Ground often visible', sp: [['fib', 'fibratus', 'straight threads'], ['unc', 'uncinus', 'hooks'], ['spi', 'spissatus', 'dense patches']] },
    cc: { n: 'Cirrocumulus', ab: 'Cc', lvl: 'high', y: [8400, 8580], look: 'Thin white patch of tiny grains or ripples, no shading', made: 'Ice crystals, some supercooled droplets', rain: 'None', ice: 'Little or none', turb: 'Light', tb: 0.25, ic: 0, vis: 'Like thin fog', sp: [['str', 'stratiformis', 'wide sheet'], ['und', 'undulatus', 'ripples']] },
    cs: { n: 'Cirrostratus', ab: 'Cs', lvl: 'high', y: [7600, 9000], look: 'Thin veil, sun with sharp shadows, often a halo', made: 'Ice crystals', rain: 'None', ice: 'Little or none', turb: 'Little', tb: 0.04, ic: 0, vis: 'A few km', sp: [['neb', 'nebulosus', 'smooth veil'], ['fib', 'fibratus', 'with threads']] },
    ac: { n: 'Altocumulus', ab: 'Ac', lvl: 'mid', y: [3900, 4240], look: 'White and grey rolls or flakes, 1° to 5° wide', made: 'Mostly water droplets, often supercooled', rain: 'Rare, often virga', ice: 'Light to moderate', turb: 'Light to moderate', tb: 0.35, ic: 2, vis: 'Poor inside', sp: [['str', 'stratiformis', 'wide sheet'], ['cas', 'castellanus', 'turrets'], ['len', 'lenticularis', 'lens, waves']] },
    as: { n: 'Altostratus', ab: 'As', lvl: 'mid', y: [3200, 5600], look: 'Grey sheet, sun as through ground glass, no halo', made: 'Droplets and ice crystals', rain: 'Light, continuous', ice: 'Generally light', turb: 'Weak', tb: 0.1, ic: 1, vis: 'Fair to poor', sp: [['tra', 'translucidus', 'sun visible'], ['opa', 'opacus', 'sun hidden']] },
    ns: { n: 'Nimbostratus', ab: 'Ns', lvl: 'mid', y: [900, 5600], look: 'Thick dark grey layer, sun hidden, base blurred by rain', made: 'Droplets, rain, snow, ice crystals', rain: 'Continuous rain or snow', ice: 'Moderate, can be severe', turb: 'Moderate', tb: 0.4, ic: 2, vis: 'Often below 50 m', sp: [['pra', 'praecipitatio', 'steady rain'], ['pan', 'pannus', 'ragged scud below']] },
    sc: { n: 'Stratocumulus', ab: 'Sc', lvl: 'low', y: [1350, 1850], look: 'Grey and white rolls or lumps, more than 5° wide', made: 'Water droplets', rain: 'None or light', ice: 'Light to moderate', turb: 'Light to moderate', tb: 0.35, ic: 2, vis: 'Poor inside', sp: [['str', 'stratiformis', 'lumps with gaps'], ['und', 'undulatus', 'parallel rolls'], ['opa', 'opacus', 'closed layer']] },
    st: { n: 'Stratus', ab: 'St', lvl: 'low', y: [600, 920], look: 'Grey, uniform layer with a low base, hides hills', made: 'Small water droplets', rain: 'Drizzle, snow grains', ice: 'Light to moderate', turb: 'Light', tb: 0.15, ic: 2, vis: 'Almost zero near the top', sp: [['neb', 'nebulosus', 'uniform layer'], ['fra', 'fractus', 'ragged shreds']] },
    cu: { n: 'Cumulus', ab: 'Cu', lvl: 'low', y: [1400, 2300], look: 'Detached heaps with flat bases and sharp edges', made: 'Water droplets', rain: 'Showers from congestus', ice: 'Moderate to severe in congestus', turb: 'Light to severe, grows with height', tb: 0.55, ic: 3, vis: 'Very poor inside', sp: [['hum', 'humilis', 'flat, fair weather'], ['med', 'mediocris', 'medium height'], ['con', 'congestus', 'towering (TCU)']] },
    cb: { n: 'Cumulonimbus', ab: 'Cb', lvl: 'low', y: [1300, 11600], look: 'Huge tower, top smooth, fibrous or shaped like an anvil', made: 'Droplets, above them ice crystals, hail', rain: 'Heavy showers, hail', ice: 'Severe', turb: 'Severe', tb: 1, ic: 3, vis: 'Often zero', sp: [['cal', 'calvus', 'smooth top'], ['cap', 'capillatus', 'anvil'], ['mam', 'mamma', 'pouches under the anvil']] },
  };
  const ORDER = ['ci', 'cc', 'cs', 'ac', 'as', 'ns', 'sc', 'st', 'cu', 'cb'];
  // Höhe der gezeigten Wolke je nach Art und Breite
  const TOPS = { 'cu.hum': 1750, 'cu.med': 2400, 'cu.con': 5200, 'cb.cal': 8600 };
  function levels(g, sp, lat) {
    const L = LAT[lat || 'temp'], T = LAT.temp, a = G[g], y0 = a.y[0], y1 = TOPS[g + '.' + sp] || a.y[1]; if (!lat || lat === 'temp' || a.lvl === 'low' && g !== 'cb') return [y0, y1];
    if (g === 'cb') return [y0, y0 + (y1 - y0) * (L.trop * 1000 - y0) / (T.trop * 1000 - y0)];
    const k = a.lvl, u = (y0 / 1000 - T[k][0]) / (T[k][1] - T[k][0]), b = g === 'ns' ? y0 : (L[k][0] + u * (L[k][1] - L[k][0])) * 1000; return [b, b + (y1 - y0) * (g === 'cc' || g === 'ac' ? 1 : L.trop / T.trop)];
  }
  const isaT = (m, d) => Math.max(-56.5, 15 - 0.0065 * m) + (d || 0);
  const kft = m => Math.round(m / FT / 100) * 100;
  // Vereisung: nur bei Minusgraden und mit unterkühlten Tropfen; am stärksten knapp unter 0 °C, unter −20 °C nimmt sie ab, unter −40 °C ist alles Eis
  const ICE = ['none', 'light', 'moderate', 'severe'];
  function icing(g, m, d, inside) { const t = isaT(m, d); if (!inside || t > 0 || t < -40 || !G[g].ic) return 0; return Math.max(0, G[g].ic - (t < -20 ? 1 : 0)); }
  const TURB = b => b < 0.08 ? 'none' : b < 0.3 ? 'light' : b < 0.7 ? 'moderate' : 'severe';
  // Flugwege: Höhe am Anfang und am Ende (m), Weg (m), Dauer (s)
  const FLY = {
    ci: [9500, 9700, 26000, 34], cc: [8050, 8950, 17000, 34], cs: [7000, 9700, 40000, 36], ac: [3300, 4800, 21000, 34], as: [2700, 6200, 46000, 36], ns: [700, 6200, 60000, 44],
    sc: [800, 2400, 20000, 36], st: [500, 1300, 11000, 32], cu: [1720, 1720, 15000, 36], cb: [5200, 5200, 34000, 40], tour: [700, 10900, 95000, 70],
  };
  const smooth3 = u => u * u * (3 - 2 * u);
  function flyAt(k, u) { const f = FLY[k], x = (u - 0.5) * f[2]; return { x, y: mix(f[0], f[1], u * 0.6 + smooth3(u) * 0.4) }; }
  const speed = k => FLY[k][2] / FLY[k][3], lapse = k => speed(k) / 200;
  // Scheinbare Breite in Grad: Grösse w (m) auf der Höhe h (m über dem Boden) bei Höhenwinkel e (Grad)
  const width = (w, h, e) => 2 * Math.atan(w / 2 * Math.sin(e * Math.PI / 180) / h) * 180 / Math.PI;
  const byWidth = d => d < 1 ? 'cc' : d <= 5 ? 'ac' : 'sc';
  const metar = (g, sp) => g === 'cb' ? 'CB' : g === 'cu' && sp === 'con' ? 'TCU' : '';
  return { cl, sm, mix, FT, GND, LAT, LVL, G, ORDER, TOPS, levels, isaT, kft, ICE, icing, TURB, FLY, flyAt, speed, lapse, width, byWidth, metar };
})();
if (typeof module !== 'undefined') module.exports = CA;
