// Lädt die Daten in den Rechenkern, für Prüfungen ohne Browser.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), D = path.join(__dirname, '..', 'daten');
module.exports = PV => { for (const y of [2018, 2020, 2019, 2021]) new Function('PVX', fs.readFileSync(path.join(D, 'w' + y + '.js'), 'utf8'))((n, M, s) => PV.unpack(n, M, new Uint8Array(zlib.inflateRawSync(Buffer.from(s, 'base64'))))); new Function('PVR', fs.readFileSync(path.join(D, 'reihen.js'), 'utf8'))(o => PV.setR(o)); return PV; };
