// Orte und Beispiele, auf die Lektionen und Fragen zeigen. Punkte auf Fronten wandern mit der Zeit.
const PLACES = (() => {
  const P = (lon, lat) => () => SY.proj(lon, lat), F = (s, id, u) => t => { const L = SY.line(SY.SCN[s].f[id], t); return L[Math.round(u * (L.length - 1))].slice(); };
  return { trough: ['Trough', F('west', 'c', 0.3)], ridge: ['Ridge', P(-18, 63)], col: ['Col', P(1.8, 41.1)], open: ['Atlantic', P(-20, 48.5)], wide: ['Eastern Europe', P(20, 47)], land: ['France', P(1.6, 47)], sea: ['Bay of Biscay', P(-12, 46)], triple: ['Triple point', F('west', 'c', 0)], squall: ['Squall line', F('flat', 'sq', 0.45)], trline: ['Trough', F('west', 'tr', 0.35)], cfront: ['Cold front', F('west', 'c', 0.35)], wfront: ['Warm front', F('west', 'w', 0.35)] };
})();
// Beispiele für das Stationszeichen: Lage, Zeit, Station
const EX = { front: ['Warm front', 'west', 9, 'Paris'], sector: ['Warm sector', 'west', 12, 'Brest'], cold: ['Cold front', 'west', 12, 'Shannon'], gale: ['Behind the front', 'west', 15, 'Ship A'], shower: ['Showers', 'west', 9, 'Ship B'], halo: ['Rain is coming', 'west', 0, 'Paris'], fog: ['Winter fog', 'high', 6, 'Zurich'], snow: ['Snow', 'lee', 3, 'Zurich'], storm: ['Thunderstorm', 'flat', 15, 'Lyon'], dry: ['Dry air', 'flat', 6, 'Zurich'] };
const exObs = k => { const [n, s, t, st] = EX[k], q = SY.STN.find(x => x.n === st); return SY.obs(s, t, q.x, q.y, q.sea); };
if (typeof module !== 'undefined') module.exports = { PLACES, EX, exObs };
