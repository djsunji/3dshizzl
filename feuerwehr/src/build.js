// Baut feuerwehr/index.html aus page.html, base.css, dem gemeinsamen Rahmen und dem 3D-Rauschen der Volumenwolken (../../gemeinsam),
// dem A321neo mit Kabine (../../a321neo/src/a321-auszug.js), der Cessna 172 (../../instrumente/src/c172-auszug.js), Dash 8-400, 787-9,
// 747-8 und A380 (../../gemeinsam/flugzeug-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node feuerwehr/src/build.js   (window.RFF steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const auszug = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'));
const flotte = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), ...[['dash8-400', 'makeDH8D'], ['b787-9', 'makeB7879'], ['b747-8', 'makeB7478'], ['a380', 'makeA380']].map(([o, f]) => auszug(repo, o, f))].join('\n');
new Function(flotte);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*FLOTTE*/', () => flotte).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out.split('{NPAX}').join(require('./js/05-rechnen.js').NPAX));
console.log('feuerwehr/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
