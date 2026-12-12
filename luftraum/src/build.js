// Baut luftraum/index.html aus page.html, dem gemeinsamen Rahmen (../../gemeinsam) und main.js.
// Aufruf: node luftraum/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname;
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const js = '(function () {\n"use strict";\n' + fs.readFileSync(path.join(here, 'main.js'), 'utf8') + '\n})();';
new Function(js);
const rahmen = d => fs.readFileSync(path.join(here, '..', '..', 'gemeinsam', d), 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rahmen('rahmen.css')).replace('/*RAHMENJS*/', () => rahmen('rahmen.js')).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('luftraum/index.html', Buffer.byteLength(out), 'Bytes');
