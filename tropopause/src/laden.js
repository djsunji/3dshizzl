// Lädt die Daten in den Rechenkern, für Prüfungen ohne Browser.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), D = path.join(__dirname, '..', 'daten');
module.exports = TP => { for (const k of ['jahr', 'tage', 'strecken']) { const f = path.join(D, k + '.js'); if (fs.existsSync(f)) new Function('TPWX', fs.readFileSync(f, 'utf8'))((n, M, s) => TP.unpack(n, M, new Uint8Array(zlib.inflateRawSync(Buffer.from(s, 'base64'))))); }
  TP.setStorms(new Function(fs.readFileSync(path.join(D, 'gewitter.js'), 'utf8') + 'return GEWITTER;')()); return TP; };
