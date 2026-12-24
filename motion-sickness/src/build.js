// Baut motion-sickness/index.html aus page.html, base.css, dem gemeinsamen Rahmen, dem durchsichtigen Menschen und dem 3D-Rauschen für die Wolken
// (../../gemeinsam), dem A321neo mit Kabine, der Cessna 172 und den Skripten in js/ (der Reihe nach). Aus turbulence-cabin/ kommen beim Bauen
// die Bühne (20-szene.js), der Schnitt durch den Rumpf und die Menschen in der Kabine (30-flugzeug.js).
// Aufruf: node motion-sickness/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), noMod = s => s.replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const tc = f => rd(path.join(repo, 'turbulence-cabin', 'src', 'js', f)), need = (s, a) => { const i = s.indexOf(a); if (i < 0) throw new Error('Marke fehlt: ' + a); return i; };
const gem = f => '/* ---- gemeinsam/' + f + ' ---- */\n' + noMod(rd(path.join(repo, 'gemeinsam', f)) + '\n'), own = f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f));
const fz = tc('30-flugzeug.js'), kabine = fz.slice(0, need(fz, '/* ---------- Fluggäste als Instanzen')), buehne = tc('20-szene.js'); need(kabine, 'const SEATS'); need(kabine, 'function setCut');
// Instrumentenbrett der Cessna aus notlandung/, der Zustand kommt hier aus FST
const no = rd(path.join(repo, 'notlandung', 'src', 'js', '30-objekte.js')), i0 = need(no, 'const DIALS = '), dials = no.slice(i0, no.indexOf('\n})();', i0) + 6).replace('const a = S.ac;', 'const a = FST;').replace('LSGY', 'LSZK'); need(dials, 'FST'); need(no, '\n})();');
const c172 = require('../../instrumente/src/c172-auszug.js')(path.join(repo, 'cessna-172', 'src', 'js'));
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort(), upTo = n => parts.filter(f => +f.slice(0, 2) < n), from = n => parts.filter(f => +f.slice(0, 2) >= n);
const js = ['(function () {\n"use strict";', gem('volumenwolken.js'), gem('glasmensch.js'), c172, ...upTo(20).map(own), '/* ---- turbulence-cabin/20-szene.js ---- */\n' + buehne, '/* ---- turbulence-cabin/30-flugzeug.js, erster Teil ---- */\n' + kabine, ...from(20).map(f => own(f) + (f.startsWith('40-') ? '\n/* ---- notlandung/30-objekte.js, Instrumente ---- */\n' + dials : '')), '})();'].join('\n');
new Function(js);
const a321 = require('../../a321neo/src/a321-auszug.js')(repo, { kabine: true }); new Function(a321);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js]]) { need(out, k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('motion-sickness/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
