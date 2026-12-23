// Baut gesundheit/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem A321neo mit Cockpit
// (../../a321neo/src/a321-auszug.js), der Cessna 172 (../../instrumente/src/c172-auszug.js), dem durchsichtigen Piloten und dem
// Blutgefäss aus ../../koerper/src/js und den Skripten in js/. Aufruf: node gesundheit/src/build.js (window.HEALTH3D für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), KOE = path.join(repo, 'koerper', 'src', 'js');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, path.join(here, 'js', f)]);
const parts = own.concat(['25-formen.js', '30-herz.js', '35-koerper.js', '40-blut.js'].map(f => [f, path.join(KOE, f)])).sort((a, b) => a[0] < b[0] ? -1 : 1);
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }); new Function(a321);
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/glasmensch.js ---- */\n' + fs.readFileSync(path.join(repo, 'gemeinsam', 'glasmensch.js'), 'utf8') + c172 + '\n' + parts.map(([n, f]) => '/* ---- ' + n + ' ---- */\n' + rd(f).replace(/^if \(typeof module.*$/m, '')).join('\n') + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html'));
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out + '\n');
console.log('gesundheit/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
