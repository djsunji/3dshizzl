// Baut vergaser/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Skripten in js/ (der Reihe nach), dazu
// die Cessna 172 (../../instrumente/src/c172-auszug.js), die Volumenwolken und das Ackerland (../../flugplan/src/js/43-acker.js).
// Aufruf: node vergaser/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => [f, rd(path.join(here, 'js', f))]);
const extra = [
  ['gemeinsam/volumenwolken.js', (rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n')],
  ['flugplan/43-acker.js', rd(path.join(repo, 'flugplan', 'src', 'js', '43-acker.js'))],
  ['cessna-172 (Auszug)', require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'))]];
const at = parts.findIndex(p => p[0].startsWith('55-')); parts.splice(at, 0, ...extra);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JS*/', () => js) + '\n';
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('vergaser/index.html', Buffer.byteLength(out), 'Bytes');
