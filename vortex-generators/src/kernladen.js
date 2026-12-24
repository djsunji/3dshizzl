// Lädt für die Prüfung ohne Browser die übernommenen Rechenkerne in der angepassten Form (siehe kerne.js).
const fs = require('fs'), path = require('path'), K = require('./kerne.js'), rd = f => fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');
const run = (t, R) => new Function('R', 'module', t + '\nreturn module.exports;')(R, { exports: {} });
exports.BL = run(K.grenz(rd('grenzschicht/src/js/05-rechnen.js')));
exports.PL = run(K.form(rd('fluegelformen/src/js/05-rechnen.js')), require('../../winglets/src/js/05-rechnen.js'));
