// Baut lizenzen/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Bühne, Welt und Menschen kommen aus ../../unfall/src/js, die Flugzeuge aus ihren eigenen Seiten: C172, DA42, Dash 8-400, A321neo, 777-9.
// Fehlt eine Marke in den Quellen, bricht der Bau ab. Aufruf: node lizenzen/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rdf = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8');
const need = (c, w) => { if (!c) throw new Error('Marke fehlt: ' + w); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); need(i >= 0, a); need(j > i, b); return s.slice(i, j); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = rdf('gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
// Bühne: die Sonne steht hinter der Kamera (die Laufbahn schaut man von +z an)
const buehne = swap(rdf('unfall', 'src', 'js', '20-szene.js'), 'const SUN = V(-0.42, 0.62, -0.66).normalize();', 'const SUN = V(-0.46, 0.62, 0.62).normalize();');
// Welt: das Vorfeld rückt in den Ursprung, ohne Löschfahrzeuge
const OFF = [50, 255]; let welt = rdf('unfall', 'src', 'js', '25-welt.js');
welt = swap(welt, 'const LAND = group(scene);', `const LAND = group(scene, [${OFF[0]}, 0, ${OFF[1]}]);`); welt = swap(welt, 'vec2 p = vW.xz; float px', `vec2 p = vW.xz - vec2(${OFF[0]}.0, ${OFF[1]}.0); float px`);
welt = swap(welt, 'LAND, [0, 0.012, 0]', `LAND, [${-OFF[0]}, 0.012, ${-OFF[1]}]`); welt = swap(welt, 'new T.PlaneGeometry(260, 260), new T.ShadowMaterial', 'new T.PlaneGeometry(420, 200), new T.ShadowMaterial'); welt = welt.replace(cut(welt, '// Löschfahrzeuge:', '// Pistenzahl 09'), '');
const mensch = cut(rdf('unfall', 'src', 'js', '30-flugzeug.js'), '/* ---------- Menschen', '/* ---------- Spritzwasser');
const EXTRA = { '10-basis.js': [['unfall 20-szene.js', buehne], ['unfall 25-welt.js (Vorfeld im Ursprung)', welt], ['unfall 30-flugzeug.js (Menschen)', mensch]] };
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8') + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
new Function(js);
const aus = require('../../gemeinsam/flugzeug-auszug.js'), flug = [require('../../instrumente/src/c172-auszug.js')(path.join(repo, 'cessna-172', 'src', 'js')), require('../../da42/src/da42-auszug.js')(repo), aus(repo, 'dash8-400', 'makeDash8'), require('../../a321neo/src/a321-auszug.js')(repo), aus(repo, 'b777-9', 'makeB7779')].join('\n'); new Function(flug);
let out = page; for (const [k, v] of [['/*RAHMEN*/', rdf('gemeinsam', 'rahmen.css')], ['/*BASECSS*/', fs.readFileSync(path.join(here, 'base.css'), 'utf8')], ['/*RAHMENJS*/', rdf('gemeinsam', 'rahmen.js')], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) out = swap(out, k, v.replace(/\n$/, ''));
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('lizenzen/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
