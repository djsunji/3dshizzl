// Klartext zu jedem Teil des Stationszeichens und Tafeln im Menü: grosses Zeichen, Tagesgang, Windskala, Druckziffern, Windfahnen.
const PN = { N: 'Cloud cover', wind: 'Wind', T: 'Temperature', Td: 'Dew point', ww: 'Present weather', p: 'Pressure', a: 'Pressure tendency', W1: 'Past weather', CL: 'Low cloud', CM: 'Middle cloud', CH: 'High cloud', h: 'Height of cloud base', vis: 'Visibility' };
const PORD = ['N', 'wind', 'T', 'Td', 'p', 'a', 'ww', 'W1', 'CL', 'h', 'CM', 'CH', 'vis'];
const mi = v => (v < 0 ? '−' : '') + Math.abs(v), visT = m => m >= 20000 ? 'more than 20 km' : m >= 10000 ? '10 km or more' : m >= 5000 ? Math.round(m / 1000) + ' km' : fmt(m) + ' m';
const barbT = ff => { const b = SY.barb(ff), L = []; if (b.f) L.push(b.f + (b.f > 1 ? ' triangles' : ' triangle')); if (b.l) L.push(b.l + (b.l > 1 ? ' long feathers' : ' long feather')); if (b.h) L.push('1 short feather'); return L.join(' and ') || 'a bare shaft'; };
const W1T = { 0: 'Cloud half or less', 1: 'Cloud changing', 2: 'Cloudy', 3: 'Blowing snow or sand', 4: 'Fog', 5: 'Drizzle', 6: 'Rain', 7: 'Snow', 8: 'Showers', 9: 'Thunderstorm' };
// Wert und Erklärung zu einem Teil
function explain(k, o) {
  const f5 = Math.round(o.ff / 5) * 5;
  return {
    N: () => [o.N === 9 ? 'Sky not visible' : o.N === 8 ? '8 oktas, overcast' : o.N ? o.N + (o.N > 1 ? ' oktas' : ' okta') : 'Clear sky', o.N === 9 ? 'A cross in the circle: fog or snow hides the sky, so nobody can count the cloud.' : 'The circle shows how many eighths of the sky are covered. Empty is clear, full is overcast.'],
    wind: () => [o.ff < 0.5 ? 'Calm' : `${d3(o.dd)}° / about ${f5} kt`, o.ff < 0.5 ? 'A second ring around the station means calm.' : `The shaft points to where the wind comes from. Count ${barbT(o.ff)}: about ${f5} kt.`],
    T: () => [mi(o.T) + ' °C', 'Air temperature in whole degrees, at the upper left.'], Td: () => [mi(o.Td) + ' °C', o.T - o.Td <= 1 ? 'Spread of ' + (o.T - o.Td) + ' °C: the air is almost saturated. Expect mist, fog or low stratus.' : `Dew point at the lower left. The spread is ${o.T - o.Td} °C.`],
    p: () => [o.p.toFixed(1) + ' hPa', `The plot says ${SY.ppp(o.p)}: tens, units and tenths. Put ${+SY.ppp(o.p) < 500 ? '10' : '9'} in front and a point before the last digit.`],
    a: () => [(o.pp > 0 ? '+' : o.pp < 0 ? '−' : '') + (Math.abs(o.pp) / 10).toFixed(1) + ' hPa in 3 h', `${SY.AN[o.a]}. The number is in tenths of a hectopascal, the line shows how the pressure went.`],
    ww: () => [SY.WW[o.ww], o.ww ? 'The symbol on the left shows the weather at the time of the report.' : 'No symbol on the left: no significant weather.'], W1: () => [W1T[o.W1], o.W1 > 3 ? 'The symbol at the lower right is the main weather of the last hours.' : 'Not plotted, because it is not significant.'],
    CL: () => [SY.CLN[o.CL], o.ww === 45 ? 'Fog hides the cloud.' : 'Low cloud stands below the circle: cumulus, stratocumulus, stratus, cumulonimbus.'], CM: () => [SY.CMN[o.CM], o.CM ? 'Middle cloud stands just above the circle: altocumulus, altostratus, nimbostratus.' : 'No symbol above the circle. A full layer of low cloud can also hide it.'], CH: () => [SY.CHN[o.CH], o.CH ? 'High cloud stands at the very top: cirrus, cirrostratus, cirrocumulus.' : 'No symbol at the top. Lower layers can hide it.'],
    h: () => [SY.HTX[o.h], `Code ${o.h} below the low cloud symbol gives the height of the lowest cloud above the ground.`], vis: () => [visT(o.vis), `Code ${String(SY.VVc(o.vis)).padStart(2, '0')}: ${SY.VVc(o.vis) <= 50 ? 'up to 50 the code is hundreds of metres.' : 'above 50 subtract 50 to get kilometres.'}`],
  }[k]();
}
function setPart(k) { S.part = S.part === k ? '' : k; refresh(); syncUi(); }

/* ---------- Grosses Stationszeichen zum Antippen ---------- */
function drawBig(c, o, part, lvl) { const g = c.getContext('2d'), I = inkC(), W = c.width, H = c.height, r = Math.min(W / 17.5, H / 14.5); g.fillStyle = I.pan; g.fillRect(0, 0, W, H); drawPlot(g, W * 0.5 + r * 0.8, H * 0.5, r, o, { ink: I.ink, halo: '', bg: I.pan, lvl: lvl === undefined ? 2 : lvl, part, len: 6 }); c._r = r; }
function tapBig(c, e, o) { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * c.width, y = (e.clientY - b.top) / b.height * c.height, r = c._r; return partAt((x - c.width * 0.5 - r * 0.8) / r, (y - c.height * 0.5) / r, o); }

/* ---------- Tagesgang am Ort der Marke ---------- */
let MT = null, mtK = '';
function meteoNow() { const k = [S.scn, Math.round(S.px), Math.round(S.pn), !!HG].join(); if (mtK !== k) { mtK = k; MT = SY.meteo(S.scn, S.px, S.pn, seaAt(), 1); } return MT; }
function drawMet(c) {
  const g = c.getContext('2d'), I = inkC(), W = c.width, H = c.height, M = meteoNow(), x0 = 62, x1 = W - 20, X = t => lerp(x0, x1, t / 24), P = M.map(q => q.p), lo = Math.min(...P), hi = Math.max(...P), pad = Math.max(2, (hi - lo) * 0.15), a = lo - pad, b = hi + pad, y0 = 208, y1 = 24, Y = p => lerp(y0, y1, (p - a) / (b - a));
  g.fillStyle = I.pan; g.fillRect(0, 0, W, H); for (let t = 0; t <= 24; t += 6) { g.strokeStyle = I.grid; g.lineWidth = 2; trace(g, [[X(t), y1], [X(t), H - 34]]); g.stroke(); txt(g, String(t).padStart(2, '0'), X(t), H - 17, 19, I.mut, '', 'center', 600); }
  const st = b - a > 24 ? 8 : b - a > 10 ? 4 : 2; for (let v = Math.ceil(a / st) * st; v <= b; v += st) { g.strokeStyle = I.grid; g.lineWidth = 1.5; trace(g, [[x0, Y(v)], [x1, Y(v)]]); g.stroke(); txt(g, String(v), x0 - 8, Y(v), 18, I.mut, '', 'right', 600); }
  g.strokeStyle = COL.geo; g.lineWidth = 5; g.lineJoin = 'round'; trace(g, M.map(q => [X(q.t), Y(q.p)])); g.stroke(); txt(g, 'hPa', x0 + 8, y1 + 4, 17, COL.geo, '', 'left', 700);
  const nr = 0; for (let t = 0; t <= 24; t += 3) { const q = M[t]; drawBarb(g, X(t), 262, 7, q.dd + nr, q.ff, I.ink, 5.4, 2.4); g.beginPath(); g.arc(X(t), 262, 4, 0, TAU); g.fillStyle = I.ink; g.fill(); if (q.ww) gly(g, 'w' + q.ww, X(t), 326, 30, q.ww >= 95 || q.ww === 29 ? I.red : q.ww === 45 || q.ww === 10 || q.ww === 28 ? I.amb : I.grn); txt(g, mi(q.T), X(t), 366, 20, I.red, '', 'center', 700); }
  g.strokeStyle = COL.mk; g.lineWidth = 3; trace(g, [[X(S.t), y1], [X(S.t), H - 34]]); g.stroke(); const i = Math.min(23, Math.floor(S.t)); g.beginPath(); g.arc(X(S.t), Y(lerp(M[i].p, M[i + 1].p, S.t - i)), 8, 0, TAU); g.fillStyle = COL.mk; g.fill();
}

/* ---------- Tafeln in den Lektionen ---------- */
const LCV = {
  // Windskala: Abstand der Isobaren gegen den geostrophischen Wind, drei Breiten
  scale(g, W, H, I) {
    const x0 = 66, x1 = W - 20, y0 = H - 54, y1 = 22, X = k => lerp(x0, x1, k / 600), Y = v => lerp(y0, y1, v / 100); for (let k = 0; k <= 600; k += 100) { g.strokeStyle = I.grid; g.lineWidth = 2; trace(g, [[X(k), y0], [X(k), y1]]); g.stroke(); txt(g, String(k), X(k), y0 + 18, 18, I.mut, '', 'center', 600); } for (let v = 0; v <= 100; v += 20) { trace(g, [[x0, Y(v)], [x1, Y(v)]]); g.stroke(); txt(g, String(v), x0 - 10, Y(v), 18, I.mut, '', 'right', 600); }
    txt(g, 'km between isobars (4 hPa)', (x0 + x1) / 2, H - 14, 18, I.mut, '', 'center', 600); txt(g, 'kt', x0 + 10, y1 + 4, 18, I.mut, '', 'left', 700); g.save(); g.beginPath(); g.rect(x0, y1, x1 - x0, y0 - y1); g.clip();
    [[30, '#e8590c'], [50, '#1d6fe0'], [70, '#7c3aed']].forEach(([la, c]) => { const L = []; for (let k = 40; k <= 600; k += 5) L.push([X(k), Y(SY.geoKt(4 / k, la))]); g.strokeStyle = c; g.lineWidth = 5; trace(g, L); g.stroke(); }); g.restore(); [[30, '#e8590c'], [50, '#1d6fe0'], [70, '#7c3aed']].forEach(([la, c], i) => txt(g, la + '° N', x1 - 8, y1 + 14 + i * 27, 21, c, '', 'right', 800));
    if (S.mk) { const w = SY.wind(S.scn, tq(), S.px, S.pn); if (w.sp < 600 && w.geo < 100) { g.beginPath(); g.arc(X(w.sp), Y(w.geo), 10, 0, TAU); g.fillStyle = COL.mk; g.fill(); txt(g, Math.round(w.geo / 5) * 5 + ' kt', X(w.sp) + 18, Y(w.geo) - 14, 21, COL.mk, I.pan, 'left'); } }
  },
  barbs(g, W, H, I) { [[270, 5], [270, 15], [270, 25], [270, 50], [270, 65]].forEach(([d, f], i) => { const x = W * (i + 0.5) / 5 + 42, y = 84; drawBarb(g, x, y, 13, d, f, I.ink, 6.6, 4.5); okta(g, x, y, 13, 4, '#101a28', '#fff'); txt(g, f + ' kt', x - 42, y + 62, 24, I.ink, '', 'center', 800); }); txt(g, 'All from 270°. Feathers point towards low pressure.', W / 2, H - 22, 20, I.mut, '', 'center', 600); },
  ppp(g, W, H, I) { [['963', '996.3'], ['105', '1010.5'], ['284', '1028.4']].forEach(([a, b], i) => { const x = W * (i + 0.5) / 3; txt(g, a, x, 46, 46, I.ink, ''); txt(g, '↓', x, 92, 30, I.mut, ''); txt(g, b, x, 136, 38, COL.geo, ''); txt(g, +a >= 500 ? '500 or more: 9 in front' : 'below 500: 10 in front', x, 178, 17, I.mut, '', 'center', 600); }); },
  tend(g, W, H, I) { [[7, 'Falling', 'front coming'], [5, 'Falls, then rises', 'front passed'], [2, 'Rising', 'getting better'], [4, 'Steady', '']].forEach(([a, t, s], i) => { const x = W * (i + 0.5) / 4; gly(g, 'a' + a, x, 56, 58, I.ink); txt(g, t, x, 124, 21, I.ink, '', 'center', 700); txt(g, s, x, 152, 18, I.mut, '', 'center', 600); }); },
  okta(g, W, H, I) { [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((n, i) => { const x = W * ((i % 5) + 0.5) / 5, y = i < 5 ? 50 : 160; okta(g, x, y, 25, n, '#101a28', '#fff'); txt(g, n === 9 ? 'hidden' : n + '/8', x, y + 48, 19, I.mut, '', 'center', 700); }); },
  wws(g, W, H, I) { [[10, 'Mist'], [45, 'Fog'], [51, 'Drizzle'], [61, 'Light rain'], [63, 'Moderate rain'], [71, 'Light snow'], [80, 'Rain shower'], [85, 'Snow shower'], [95, 'Thunderstorm'], [96, 'TS with hail']].forEach(([w, t], i) => { const x = W * ((i % 5) + 0.5) / 5, y = i < 5 ? 44 : 150; gly(g, 'w' + w, x, y, 46, w >= 95 ? I.red : w < 50 ? I.amb : w >= 70 && w < 80 || w === 85 ? I.blu : I.grn); txt(g, t, x, y + 50, 17, I.mut, '', 'center', 700); }); },
  fronts(g, W, H, I) { [['c', 'Cold front', 0, 0], ['w', 'Warm front', 1, 0], ['o', 'Occlusion', 0, 1], ['tr', 'Trough', 1, 1], ['sq', 'Squall line', 0, 2]].forEach(([k, t, a, b]) => { const x = 30 + a * W / 2, y = 50 + b * 74; drawFront(g, [[x, y], [x + 60, y], [x + 120, y], [x + 175, y]], k, 13); txt(g, t, x + 190, y, 21, I.ink, '', 'left', 700); }); txt(g, 'Symbols point where the front goes.', W / 2 + 30, 198, 17, I.mut, '', 'left', 600); },
  met(g, W, H, I) { const c = $('#lesCv'); drawMet(c); }, plot(g, W, H, I) { const c = $('#lesCv'); drawBig(c, S.o || obsAt(), S.part); },
};
function drawLes() { const c = $('#lesCv'); if (!c || !S.hc || !LCV[S.hc]) return; const k = [S.hc, S.scn, tq(), S.mk && [Math.round(S.px), Math.round(S.pn)], S.mode, isDark(), !!HG, S.part, S.hc === 'plot' && S.o && JSON.stringify(S.o, (a, b) => a === 'W' ? undefined : b)].join(); if (c._k === k) return; c._k = k; const g = c.getContext('2d'), I = inkC(); g.fillStyle = I.pan; g.fillRect(0, 0, c.width, c.height); LCV[S.hc](g, c.width, c.height, I); }
const seaAt = () => { const q = SY.STN.find(s => s.n === S.at); return q ? q.sea : SY.water ? SY.water(S.px, S.pn) : false; };
const obsAt = t => SY.obs(S.scn, t === undefined ? tq() : t, S.px, S.pn, seaAt());
