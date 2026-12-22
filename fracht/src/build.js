// Baut fracht/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Bühne, Welt und Menschen kommen aus ../../unfall/src/js, die Bausteine der Geräte aus ../../geschaeftsmodelle/src/js, die Boeing 777-9 aus ../../b777-9.
// Fehlt eine Marke in den Quellen, bricht der Bau ab. Aufruf: node fracht/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rdf = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8');
const need = (c, w) => { if (!c) throw new Error('Marke fehlt: ' + w); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); need(i >= 0, a); need(j > i, b); return s.slice(i, j); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = rdf('gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
// Welt: das Vorfeld rückt in den Ursprung, ohne Löschfahrzeuge (wie in lufttuechtigkeit/)
const OFF = [50, 255]; let welt = rdf('unfall', 'src', 'js', '25-welt.js');
welt = swap(welt, 'const LAND = group(scene);', `const LAND = group(scene, [${OFF[0]}, 0, ${OFF[1]}]);`); welt = swap(welt, 'vec2 p = vW.xz; float px', `vec2 p = vW.xz - vec2(${OFF[0]}.0, ${OFF[1]}.0); float px`);
welt = swap(welt, 'LAND, [0, 0.012, 0]', `LAND, [${-OFF[0]}, 0.012, ${-OFF[1]}]`); welt = welt.replace(cut(welt, '// Löschfahrzeuge:', '// Pistenzahl 09'), '');
const mensch = cut(rdf('unfall', 'src', 'js', '30-flugzeug.js'), '/* ---------- Menschen', '/* ---------- Spritzwasser');
const geraet = cut(rdf('geschaeftsmodelle', 'src', 'js', '40-vorfeld.js'), '/* ---------- Bausteine', '/* ---------- Terminal und');
const EXTRA = { '10-basis.js': [['unfall 20-szene.js', rdf('unfall', 'src', 'js', '20-szene.js')], ['unfall 25-welt.js (Vorfeld im Ursprung)', welt]], '30-flugzeug.js': [['unfall 30-flugzeug.js (Menschen)', mensch], ['geschaeftsmodelle 40-vorfeld.js (Bausteine)', geraet]] };
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8') + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
new Function(js);
const jet = require('../../gemeinsam/flugzeug-auszug.js')(repo, 'b777-9', 'makeB7779'); new Function(jet);
let out = page; for (const [k, v] of [['/*RAHMEN*/', rdf('gemeinsam', 'rahmen.css')], ['/*BASECSS*/', fs.readFileSync(path.join(here, 'base.css'), 'utf8')], ['/*RAHMENJS*/', rdf('gemeinsam', 'rahmen.js')], ['/*B777*/', jet], ['/*JS*/', js]]) out = swap(out, k, v.replace(/\n$/, ''));
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('fracht/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
