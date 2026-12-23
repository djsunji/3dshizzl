// Mittlerer Wind auf 200 hPa aus zirkulation/ (ERA5 1990–2019, 1,5°): Dezember–Februar und Juni–September. Aufruf siehe klima.py.
const G = require('../../../zirkulation/src/js/05-rechnen.js'), mean = (k, ms) => { const L = ms.map(m => G.field(k, m + 0.5)); return Array.from(L[0], (_, i) => +(L.reduce((s, f) => s + f[i], 0) / ms.length).toFixed(2)); };
const o = {}; for (const [s, ms] of [['djf', [11, 0, 1]], ['jjas', [5, 6, 7, 8]]]) o[s] = { u2: mean('u2', ms), v2: mean('v2', ms) };
console.log(JSON.stringify(o));
