// Baut pilot-monitoring/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem A321neo mit Cockpit
// (../../a321neo/src/a321-auszug.js), Bühne, Cockpit, Landschaft und Bildschirmen aus ../../learning-skill/src/js und den Skripten in js/.
// Aufruf: node pilot-monitoring/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, path.join(here, 'js', f)]);
const lent = ['20-szene.js', '22-volumenwolken.js', '30-cockpit.js', '32-welt.js', '35-anzeigen.js'].map(f => [f, path.join(repo, 'learning-skill', 'src', 'js', f)]);
const parts = own.concat(lent).sort((a, b) => a[0] < b[0] ? -1 : 1);
const glas = rd(path.join(repo, 'gemeinsam', 'glasmensch.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/glasmensch.js ---- */\n' + glas + '\n' + parts.map(([f, p]) => '/* ---- ' + f + ' ---- */\n' + rd(p)).join('\n') + '\n})();';
new Function(js);
const a321 = require('../../a321neo/src/a321-auszug.js')(repo, { kabine: true });
new Function(a321);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js) + '\n';
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('pilot-monitoring/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
