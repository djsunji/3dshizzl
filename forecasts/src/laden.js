// Lädt die Läufe aus ../laeufe/*.js in den Rechenkern (für Prüfungen mit node).
const fs = require('fs'), path = require('path'), zlib = require('zlib');
module.exports = FC => { for (const k of Object.keys(FC.CASES)) { const RUNS = (key, M, s) => FC.unpack(key, M, new Uint8Array(zlib.inflateRawSync(Buffer.from(s, 'base64')))); new Function('RUNS', fs.readFileSync(path.join(__dirname, '..', 'laeufe', k + '.js'), 'utf8'))(RUNS); } return FC; };
