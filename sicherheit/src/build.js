// Baut sicherheit/index.html aus page.html, base.css, dem gemeinsamen Rahmen und dem 3D-Rauschen der Volumenwolken (../../gemeinsam),
// dem A321neo mit Kabine (aus ../../a321neo/src/js, siehe ../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach)
// und dem anderen Verkehr (Boeing 787-9 und Airbus A350-900 aus ihren Ordnern, siehe ../../gemeinsam/flugzeug-auszug.js).
// Aufruf: node sicherheit/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const glas = ['glasmensch.js', 'glas-besatzung.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + fs.readFileSync(path.join(repo, 'gemeinsam', f), 'utf8')).join('\n');
const vol = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + glas + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require('../../a321neo/src/a321-auszug.js')(repo, { kabine: true });
new Function(a321);
const fl = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js')), flotte = [['b787-9', 'makeB7879'], ['a350-900', 'makeA359']].map(([o, f]) => fl(repo, o, f)).join('\n');
new Function(flotte);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321 + '\n' + flotte).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('sicherheit/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
