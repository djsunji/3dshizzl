// Baut operator/index.html aus page.html, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Bühne, Welt und Menschen kommen aus ../../unfall/src/js, Papiere, Schilder und base.css aus ../../lufttuechtigkeit/src, Geräte aus ../../geschaeftsmodelle/src/js, die A321neo mit Kabine aus ../../a321neo/src.
// Fehlt eine Marke in den Quellen, bricht der Bau ab. Aufruf: node operator/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rdf = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8');
const need = (c, w) => { if (!c) throw new Error('Marke fehlt: ' + w); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i + 1) : s.length; need(i >= 0, a); need(j > i, b); return s.slice(i, j); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = rdf('gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
// Welt: das Vorfeld rückt in den Ursprung, ohne Löschfahrzeuge
const OFF = [50, 255]; let welt = rdf('unfall', 'src', 'js', '25-welt.js');
welt = swap(welt, 'const LAND = group(scene);', `const LAND = group(scene, [${OFF[0]}, 0, ${OFF[1]}]);`); welt = swap(welt, 'vec2 p = vW.xz; float px', `vec2 p = vW.xz - vec2(${OFF[0]}.0, ${OFF[1]}.0); float px`);
welt = welt.replace(cut(welt, '// Löschfahrzeuge:', '// Pistenzahl 09'), '');
welt = swap(welt, 'x <= 110; x += 44', 'x <= 0; x += 44'); welt = swap(welt, '[-120, 0, -330]', '[-120, 0, -400]');   // Terminal weiter weg: dort steht die Kamera
const mensch = swap(cut(rdf('unfall', 'src', 'js', '30-flugzeug.js'), '/* ---------- Menschen', '/* ---------- Spritzwasser'), 'const NP = 20', 'const NP = 26');
const vf = rdf('geschaeftsmodelle', 'src', 'js', '40-vorfeld.js'), geraet = cut(vf, '/* ---------- Bausteine', '/* ---------- Terminal und') + cut(vf, 'function makeTug()', '// Pylonen');
const lt = f => rdf('lufttuechtigkeit', 'src', 'js', f), teile = cut(lt('30-flugzeug.js'), '// Quader mit gerundeten Kanten') + '\n' + cut(lt('45-papiere.js'), '// Muster-Urkunde', 'const REG =') + cut(lt('40-defekte.js'), '/* ---------- Schilder', '// Fähnchen');
const EXTRA = { '10-basis.js': [['unfall 20-szene.js', rdf('unfall', 'src', 'js', '20-szene.js')], ['unfall 25-welt.js (Vorfeld im Ursprung)', welt], ['unfall 30-flugzeug.js (Menschen)', mensch], ['geschaeftsmodelle 40-vorfeld.js (Geräte)', geraet], ['lufttuechtigkeit (Papiere, Schilder)', teile]] };
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8') + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
new Function(js);
const a321 = require('../../a321neo/src/a321-auszug.js')(repo, { kabine: true }); new Function(a321);
let out = page; for (const [k, v] of [['/*RAHMEN*/', rdf('gemeinsam', 'rahmen.css')], ['/*BASECSS*/', rdf('lufttuechtigkeit', 'src', 'base.css')], ['/*RAHMENJS*/', rdf('gemeinsam', 'rahmen.js')], ['/*A321*/', a321], ['/*JS*/', js]]) out = swap(out, k, v.replace(/\n$/, ''));
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('operator/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
