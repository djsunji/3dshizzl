// Lädt alle Stürme in den Rechenkern, für Prüfungen ohne Browser.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
module.exports = BC => { for (const k in BC.CASES) new Function('BOMBWX', fs.readFileSync(path.join(__dirname, '..', 'wetter', k + '.js'), 'utf8'))((key, M, s) => BC.unpack(key, M, new Uint8Array(zlib.inflateRawSync(Buffer.from(s, 'base64'))))); return BC; };
