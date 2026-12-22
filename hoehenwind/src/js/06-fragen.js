// Übungsfragen aus dem Wetterfeld und aus Formeln, mit node prüfbar. makeQ(rnd, typ, F) → { type, q, a: [4], c, why, show }
const FRAGEN = (() => {
  const W = typeof WX !== 'undefined' ? WX : require('./05-rechnen.js');
  const pick = (r, l) => l[Math.floor(r() * l.length)], p3 = d => String(((Math.round(d / 10) * 10 - 1 + 360) % 360) + 1).padStart(3, '0');
  const fl = n => 'FL' + String(n).padStart(3, '0'), ft = n => (Math.round(n / 100) * 100).toLocaleString('en-US') + ' ft', tC = t => (t < 0 ? '−' : t > 0 ? '+' : '') + Math.abs(t) + ' °C', wd = (d, k) => p3(d) + '° / ' + k + ' kt';
  // richtige Antwort zuerst, dann falsche ohne Doppel, dann mischen
  function pack(r, type, q, right, wrong, why, show) {
    const a = [right]; for (const w of wrong) if (a.length < 4 && !a.includes(w)) a.push(w);
    const o = a.map((t, i) => [r(), t, i]).sort((x, y) => x[0] - y[0]);
    return { type, q, a: o.map(x => x[1]), c: o.findIndex(x => x[2] === 0), why, show: show || {} };
  }
  function spot(r, F, p, minKt) { for (let i = 0; i < 400; i++) { const x = -2400 + 4800 * r(), n = -1500 + 3300 * r(), a = W.at(F, x, n, p); if (a.kt > minKt) return a; } return W.at(F, 0, 160, p); }
  const T = {
    lvl(r, F) {
      const L = pick(r, W.LEVELS), k = r();
      if (k < 0.35) return pack(r, 'lvl', `Which flight level belongs to the ${L.p} hPa chart?`, fl(L.fl), W.LEVELS.filter(l => l !== L).sort((a, b) => Math.abs(a.fl - L.fl) - Math.abs(b.fl - L.fl)).map(l => fl(l.fl)), `${L.p} hPa in the standard atmosphere is at ${ft(W.isaZ(L.p) * W.FTM)}, so ${fl(L.fl)}.`, { mode: 'surf', lv: L.p });
      const a = spot(r, F, L.p, 8), dv = Math.round((a.ft - L.fl * 100) / 100) * 100;
      if (k < 0.7 && Math.abs(dv) >= 200) return pack(r, 'lvl', `The ${L.p} hPa contour at your position is ${Math.round(a.z / 10)} decametres (${ft(a.ft)}). You fly at ${fl(L.fl)}. What is your true altitude?`, 'About ' + ft(a.ft), ['About ' + ft(L.fl * 100), 'About ' + ft(L.fl * 100 - (a.ft - L.fl * 100)), 'About ' + ft(a.ft + (dv > 0 ? 1500 : -1500))], `At a flight level you stay on the pressure surface. Its contour height is your true altitude: ${ft(a.ft)}, ${dv < 0 ? 'lower' : 'higher'} than the flight level.`, { mode: 'surf', lv: L.p, x: a.x, n: a.n });
      const S = pick(r, W.LEVELS.slice(2)), b = spot(r, F, S.p, 8), t = Math.round(b.T), is = Math.round(W.isaT(S.fl * 100)), d = t - is, dS = v => v === 0 ? 'ISA' : 'ISA ' + (v < 0 ? '−' : '+') + Math.abs(v);
      return pack(r, 'lvl', `The chart gives ${tC(t)} at ${fl(S.fl)}. What is the deviation from ISA?`, dS(d), [dS(-d), dS(d + 5), dS(d - 5), dS(d + 10)], `ISA at ${fl(S.fl)} is ${tC(is)}. ${tC(t)} is ${Math.abs(d)} °C ${d < 0 ? 'colder' : d > 0 ? 'warmer' : 'away'}.`, { mode: 'surf', lv: S.p, x: b.x, n: b.n, col: 'temp' });
    },
    wind(r, F) {
      const k = r();
      if (k < 0.4) { const p = pick(r, [500, 300, 250]), a = spot(r, F, p, 45), d = a.dir; return pack(r, 'wind', `Look at the contours around the marker on the ${p} hPa surface. Where does the wind come from?`, 'About ' + p3(d) + '°', ['About ' + p3(d + 180) + '°', 'About ' + p3(d + 90) + '°', 'About ' + p3(d + 270) + '°'], `The wind blows along the contours with the low heights on its left (northern hemisphere): ${p3(d)}° at ${Math.round(a.kt)} kt.`, { mode: 'surf', lv: p, x: a.x, n: a.n, wind: 'off' }); }
      if (k < 0.7) { const right = r() < 0.5; return pack(r, 'wind', `Northern hemisphere, constant flight level. The aircraft drifts to the ${right ? 'right (starboard)' : 'left (port)'}. What happens to the true altitude?`, right ? 'It decreases: you fly towards low heights' : 'It increases: you fly towards high heights', [right ? 'It increases: you fly towards high heights' : 'It decreases: you fly towards low heights', 'It stays the same at a flight level', 'It only changes with temperature, not with drift'], `Drift to the ${right ? 'right' : 'left'} means the wind comes from the ${right ? 'left' : 'right'}. With your back to the wind the low is on your left, so it lies ${right ? 'ahead' : 'behind'}.`, { mode: 'fly', route: right ? 'low' : 'high', scn: 'zonal' }); }
      const la = pick(r, [30, 40, 45]), lb = 60, up = r() < 0.5; return pack(r, 'wind', `The same contour spacing at ${up ? la : lb}°N and ${up ? lb : la}°N. Where is the geostrophic wind stronger?`, `At ${la}°N`, [`At ${lb}°N`, 'The same at both', 'It depends on the temperature only'], `Vg ∝ 1 / sin(latitude). The Coriolis parameter is smaller at ${la}°N, so a faster wind is needed to balance the same pressure gradient force.`, { mode: 'surf', lv: 300, forces: true });
    },
    therm(r) {
      const k = r();
      if (k < 0.55) {
        const lo = pick(r, [10, 20, 30]), up = pick(r, [60, 80, 90, 110]), opp = r() < 0.5, d0 = opp ? 90 : 270, w = opp ? up + lo : up - lo;
        return pack(r, 'therm', `Wind at 850 hPa ${wd(d0, lo)}, at 300 hPa ${wd(270, up)}. What is the thermal wind of the layer?`, wd(270, w), [wd(270, opp ? up - lo : up + lo), wd(90, w), wd(270, Math.round((up + lo) / 2)), wd(270, w + 10)], `Thermal wind = upper wind minus lower wind (as vectors). ${opp ? `The lower wind is opposite, so the values add: ${up} + ${lo}` : `Same direction: ${up} − ${lo}`} = ${w} kt from 270°. Cold air is to the north.`, { mode: 'therm' });
      }
      if (k < 0.8) { const v = r() < 0.5; return pack(r, 'therm', `Northern hemisphere: the wind ${v ? 'veers' : 'backs'} with height between 850 and 500 hPa. What does this tell you?`, v ? 'Warm air is being advected' : 'Cold air is being advected', [v ? 'Cold air is being advected' : 'Warm air is being advected', 'The layer is isothermal', 'You are in the core of a jet stream'], `Veering with height: warm advection. Backing with height: cold advection (northern hemisphere, above the friction layer).`, { mode: 'therm', x: v ? -600 : -100, n: v ? 1100 : -1100, l1: 500, scn: 'wave' }); }
      const d = pick(r, [0, 180, 270]), nm = { 0: 'north', 180: 'south', 270: 'west' }, cold = { 0: 'east', 180: 'west', 270: 'north' }[d], opp = { east: 'west', west: 'east', north: 'south' }[cold];
      return pack(r, 'therm', `The thermal wind of a layer blows from the ${nm[d]} (northern hemisphere). Where is the cold air?`, 'In the ' + cold, ['In the ' + opp, 'In the ' + nm[d], 'In the ' + { 0: 'south', 180: 'north', 270: 'east' }[d]], `The thermal wind blows parallel to the isotherms with the cold air on its left.`, { mode: 'therm' });
    },
    jet(r) {
      const B = [
        ['In the northern hemisphere you look downstream along the polar front jet. Where is CAT most likely?', 'On the left, the cold side, near the tropopause break', ['On the right, in the warm air below the core', 'Exactly in the core', 'Below FL100 under the core'], 'Shear is strongest on the poleward (cold) side and just above and below the core.', { cat: true, view: 'sect' }],
        ['Where does the core of the polar front jet lie?', 'In the warm air, just below the tropopause', ['In the cold air, just above the tropopause', 'On the ground position of the front', 'In the stratosphere above FL450'], 'Below the tropopause the temperature contrast has acted through the whole troposphere; above it the contrast reverses.', { view: 'sect' }],
        ['From what speed is a strong narrow wind current called a jet stream (WMO)?', '60 kt', ['30 kt', '80 kt', '100 kt'], 'WMO: 60 kt. On the WAFS significant weather chart jets are drawn from 80 kt.', {}],
        ['At about which level and latitude do you find the subtropical jet in winter?', 'About 200 hPa (FL390), near 30°', ['About 300 hPa (FL300), near 60°', 'About 500 hPa (FL180), near 30°', 'About 100 hPa (FL530), near the equator'], 'The subtropical jet lies at the poleward edge of the Hadley cell, near 30° and about 200 hPa.', { strat: true, view: 'all' }],
        ['You cross a jet at right angles, meet CAT and the outside air temperature falls. What is the rule of thumb?', 'Descend', ['Climb', 'Accelerate', 'Turn into the core'], 'Temperature rising: climb. Falling: descend. This leaves the sloping shear layer instead of following it.', { cat: true, view: 'sect' }],
        ['Which vertical wind shear makes moderate CAT likely?', '5 kt per 1,000 ft or more', ['1 kt per 1,000 ft', '2 kt per 1,000 ft', '20 kt per 1,000 ft is the minimum'], 'FAA AC 00-30C: 5 kt per 1,000 ft vertically or 40 kt per 150 miles horizontally.', { cat: true, view: 'sect' }],
        ['The isotherms at FL340 near a jet are horizontal in the cross-section at the core. What is the horizontal temperature gradient there?', 'Almost zero: the wind no longer increases with height', ['Largest: the wind increases fastest there', 'It points towards the pole', 'It cannot be told from the section'], 'No horizontal temperature difference means no thermal wind: the speed is at its maximum in the core.', { iso: 'both', view: 'sect' }],
        ['On which side of the polar front jet do you usually see jet stream cirrus?', 'On the warm (equatorward) side', ['On the cold side', 'Below the core in the frontal zone', 'Only in the stratosphere'], 'Air rises on the warm side, so cirrus forms there, often with a sharp poleward edge.', { cirrus: true, view: 'all' }],
      ], b = pick(r, B);
      return pack(r, 'jet', b[0], b[1], b[2], b[3], Object.assign({ mode: 'jet' }, b[4]));
    },
    chart(r, F) {
      const k = r();
      if (k < 0.35) { const f = Math.floor(r() * 3), l = Math.floor(r() * 5), h = r() < 0.5 ? 1 : 0, kt = f * 50 + l * 10 + h * 5 || 35, b = W.barb(kt), n = (q, s) => q + ' ' + s + (q === 1 ? '' : 's'); const parts = [b.f && n(b.f, 'pennant'), b.l && n(b.l, 'full feather'), b.h && 'one half feather'].filter(Boolean).join(', '); return pack(r, 'chart', `A wind symbol carries ${parts}. What is the wind speed?`, kt + ' kt', [kt * 2 + ' kt', kt + 10 + ' kt', (b.f * 10 + b.l * 5 + b.h * 50) + ' kt', kt + 25 + ' kt'], 'Pennant 50 kt, full feather 10 kt, half feather 5 kt.', { mode: 'surf', lv: 300, wind: 'barbs', view: 'top' }); }
      if (k < 0.7) { const d = pick(r, [230, 250, 270, 290]), a = pick(r, [60, 80, 100]), s = pick(r, [20, 40]), t0 = pick(r, [-42, -46, -48]), dt = pick(r, [8, 6]); return pack(r, 'chart', `FL300: ${wd(d, a)}, ${tC(t0)}. FL340: ${wd(d, a + s)}, ${tC(t0 - dt)}. What do you expect at FL320?`, wd(d, a + s / 2) + ', ' + tC(t0 - dt / 2), [wd(d, a) + ', ' + tC(t0), wd(d, a + s) + ', ' + tC(t0 - dt / 2), wd(d, a + s / 2) + ', ' + tC(t0 + dt / 2)], 'FL320 is halfway between the charts, so take the mean of wind and temperature.', { mode: 'surf', lv: 300, wind: 'barbs' }); }
      if (k < 0.85) return pack(r, 'chart', 'A wind and temperature chart for FL340 shows «52» next to a wind symbol. What does it mean?', '−52 °C', ['+52 °C', 'FL520 as the level of maximum wind', '52 kt'], 'Temperatures are negative unless they carry the prefix PS or +.', { mode: 'surf', lv: 250, wind: 'barbs', view: 'top' });
      const e = r() < 0.5, f = W.flight(F, e ? 'east' : 'west', 250, 450), wc = Math.round(f.wc / 5) * 5; return pack(r, 'chart', `TAS 450 kt, mean wind component ${wc > 0 ? '+' : '−'}${Math.abs(wc)} kt over ${Math.round(f.nm / 10) * 10} NM. How long does the flight take?`, hm(Math.round(f.nm / 10) * 10 / (450 + wc)), [hm(Math.round(f.nm / 10) * 10 / 450), hm(Math.round(f.nm / 10) * 10 / (450 - wc)), hm(Math.round(f.nm / 10) * 10 / (450 + wc) + 0.7)], `Ground speed = 450 ${wc > 0 ? '+' : '−'} ${Math.abs(wc)} = ${450 + wc} kt; distance ÷ ground speed gives the time.`, { mode: 'fly', lv: 250, route: e ? 'east' : 'west' });
    },
  };
  const hm = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; };
  const TYPES = Object.keys(T);
  return { TYPES, hm, makeQ: (r, type, F) => T[type || pick(r, TYPES)](r, F) };
})();
if (typeof module !== 'undefined') module.exports = FRAGEN;
