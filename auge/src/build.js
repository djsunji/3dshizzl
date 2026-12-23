// Baut auge/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der Cessna 172 (../../instrumente/src/c172-auszug.js),
// ihren Instrumenten (aus notlandung/), den Volumenwolken und den Skripten in js/. Das Gelände lädt die Seite aus ../notlandung/orbe-*.
// Aufruf: node auge/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const obj = rd(path.join(repo, 'notlandung', 'src', 'js', '30-objekte.js')), a = obj.indexOf('const DIALS = '), b = obj.indexOf('/* ---------- Bahn und geflogener Weg');
if (a < 0 || b < 0) throw new Error('Instrumente in notlandung/src/js/30-objekte.js nicht gefunden');
const c172 = require('../../instrumente/src/c172-auszug.js')(path.join(repo, 'cessna-172', 'src', 'js')), wolke = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const js = '(function () {\n"use strict";\n' + c172 + wolke + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n').replace('/*DIALS*/', () => obj.slice(a, b).replace('LSGY', 'LSGY')) + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css'))).replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('auge/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
