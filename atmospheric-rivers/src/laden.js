// Lädt alle Fälle und die Höhen der vier Blöcke in den Rechenkern, für Prüfungen ohne Browser.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), up = path.join(__dirname, '..');
// kleiner PNG-Leser (8 Bit RGB, ohne Zeilensprung)
function png(file) {
  const b = fs.readFileSync(file); let o = 8, w = 0, h = 0; const D = []; while (o < b.length) { const n = b.readUInt32BE(o), t = b.toString('latin1', o + 4, o + 8); if (t === 'IHDR') { w = b.readUInt32BE(o + 8); h = b.readUInt32BE(o + 12); } if (t === 'IDAT') D.push(b.subarray(o + 8, o + 8 + n)); o += 12 + n; }
  const r = zlib.inflateSync(Buffer.concat(D)), l = w * 3, d = new Uint8Array(w * h * 3); for (let y = 0; y < h; y++) { const f = r[y * (l + 1)]; for (let x = 0; x < l; x++) { const a = x > 2 ? d[y * l + x - 3] : 0, u = y ? d[(y - 1) * l + x] : 0, c = x > 2 && y ? d[(y - 1) * l + x - 3] : 0, p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); d[y * l + x] = r[y * (l + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f]; } } return { w, h, d };
}
module.exports = AR => {
  const H = {}; for (const k in AR.CASES) { new Function('RIVERWX', fs.readFileSync(path.join(up, 'wetter', k + '.js'), 'utf8'))((key, M, s) => AR.unpack(key, M, new Uint8Array(zlib.inflateRawSync(Buffer.from(s, 'base64')))));
    const I = png(path.join(up, `block-${k}.png`)), h = new Float32Array(AR.BX * AR.BY), q = I.w / AR.BX; for (let j = 0; j < AR.BY; j++) for (let i = 0; i < AR.BX; i++) { let s = 0; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const o = ((j * q + y) * I.w + i * q + x) * 3; s += I.d[o] * 256 + I.d[o + 1]; } h[j * AR.BX + i] = s / q / q / 2000; } H[k] = h; } return H; };
