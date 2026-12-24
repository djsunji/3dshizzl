// Baut star-navigation/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/.
// Beim Bauen ausgeschnitten: C-130H und SR-71A (auszug.js), dazu die durchsichtigen Menschen (gemeinsam/glasmensch.js).
// Bilder zur Laufzeit: ../navigationsglobus/earth.webp, ../gnss/earth-water.webp, ../gnss/earth-night.webp.
// Aufruf: node star-navigation/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), ohneModul = s => s.replace(/^if \(typeof module[^\n]*\n?/m, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const auszug = require('./auszug.js'), ac = '(function () {\n' + ohneModul(rd(path.join(repo, 'gemeinsam', 'glasmensch.js'))) + '\nwindow.makeGlasmensch = makeGlasmensch;\n})();\n' + auszug(repo, 'c-130', 'makeC130') + auszug(repo, 'sr-71', 'makeSR71');
const js = '(function () {\n"use strict";\nconst makeGlasmensch = window.makeGlasmensch;\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + ohneModul(fs.readFileSync(path.join(here, 'js', f), 'utf8'))).join('\n') + '\n})();';
new Function(js); new Function(ac);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', ac], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('star-navigation/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
