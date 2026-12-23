// Lädt alle Wetterlagen in den Rechenkern, für Prüfungen ohne Browser.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
module.exports = BK => { for (const k in BK.CASES) new Function('BLOCKWX', fs.readFileSync(path.join(__dirname, '..', 'wetter', k + '.js'), 'utf8'))((key, M, s) => BK.unpack(key, M, new Uint8Array(zlib.inflateRawSync(Buffer.from(s, 'base64'))))); return BK; };
