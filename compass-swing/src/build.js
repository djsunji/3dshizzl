// Baut compass-swing/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Bühne, Umland und Menschen kommen aus ../../unfall/src/js, der Schlepper aus ../../geschaeftsmodelle/src/js, die Cessna 172 aus ../../cessna-172/src/js
// (geschnitten von ../../instrumente/src/c172-auszug.js). Fehlt eine Marke in den Quellen, bricht der Bau ab. Aufruf: node compass-swing/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rdf = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8');
const need = (c, w) => { if (!c) throw new Error('Marke fehlt: ' + w); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); need(i >= 0, a); need(j > i, b); return s.slice(i, j); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const glas = ['glasmensch.js', 'glas-besatzung.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + rdf('gemeinsam', f)).join('\n');
const vol = rdf('gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
// Umland: der Kompassplatz liegt im Gras neben dem Rollweg im Ursprung, fern vom Terminal, ohne Löschfahrzeuge
const OFF = [-600, 255]; let welt = rdf('unfall', 'src', 'js', '25-welt.js');
welt = swap(welt, 'const LAND = group(scene);', `const LAND = group(scene, [${OFF[0]}, 0, ${OFF[1]}]);`); welt = swap(welt, 'vec2 p = vW.xz; float px', `vec2 p = vW.xz - vec2(${OFF[0]}.0, ${OFF[1]}.0); float px`);
welt = swap(welt, 'LAND, [0, 0.012, 0]', `LAND, [${-OFF[0]}, 0.012, ${-OFF[1]}]`); welt = welt.replace(cut(welt, '// Löschfahrzeuge:', '// Pistenzahl 09'), '');
const mensch = cut(rdf('unfall', 'src', 'js', '30-flugzeug.js'), '/* ---------- Menschen', '/* ---------- Spritzwasser');
const vf = rdf('geschaeftsmodelle', 'src', 'js', '40-vorfeld.js'), geraet = cut(vf, '/* ---------- Bausteine', '/* ---------- Terminal und') + cut(vf, 'function makeTug()', '// Pylonen');
const EXTRA = { '10-basis.js': [['unfall 20-szene.js', rdf('unfall', 'src', 'js', '20-szene.js')], ['unfall 25-welt.js (Kompassplatz im Ursprung)', welt], ['unfall 30-flugzeug.js (Menschen)', mensch], ['geschaeftsmodelle 40-vorfeld.js (Schlepper)', geraet]] };
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + glas + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8') + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
new Function(js);
const c172 = '(function () {\n' + require('../../instrumente/src/c172-auszug.js')(path.join(repo, 'cessna-172', 'src', 'js')) + '\nwindow.makeC172 = makeC172;\n})();'; new Function(c172);
let out = page; for (const [k, v] of [['/*RAHMEN*/', rdf('gemeinsam', 'rahmen.css')], ['/*BASECSS*/', fs.readFileSync(path.join(here, 'base.css'), 'utf8')], ['/*RAHMENJS*/', rdf('gemeinsam', 'rahmen.js')], ['/*C172*/', c172], ['/*JS*/', js]]) out = swap(out, k, v.replace(/\n$/, ''));
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('compass-swing/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
