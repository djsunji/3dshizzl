// Schneidet die Alpen für den Reiter «Grid» aus mindesthoehen/ (Höhen und Sentinel-2-Bild): 268 × 214 km um die Zentralschweiz.
// Schreibt Rohdaten nach <Ordner>/hoehe.raw; alpen.py macht daraus alpen-hoehe.webp und alpen.webp.   Aufruf: node forecasts/werkzeug/alpen.js <Ordner>
const fs = require('fs'), path = require('path'), g = { window: {} }; new Function('window', fs.readFileSync(path.join(__dirname, '..', '..', 'mindesthoehen', 'alpen-data.js'), 'utf8'))(g.window);
const o = g.window.ALPEN, b = Buffer.from(o.b, 'base64'), H = new Int32Array(o.nx * o.nz); let q = 0;
for (let r = 0; r < o.nz; r++) for (let c = 0; c < o.nx; c++) { let d = b[q++]; if (d === 127) { d = ((b[q] << 8) | b[q + 1]) - 32768; q += 2; } else if (d > 127) d -= 256; const i = r * o.nx + c; H[i] = d + (c ? H[i - 1] : 0) + (r ? H[i - o.nx] : 0) - (c && r ? H[i - o.nx - 1] : 0); }
const m = Int16Array.from(H, v => v * o.u); fs.writeFileSync(path.join(process.argv[2], 'hoehe.raw'), Buffer.from(m.buffer)); let mx = 0; m.forEach(v => { mx = Math.max(mx, v); }); console.log(o.nx, o.nz, o.x0, o.z0, o.d, 'höchster', mx);
