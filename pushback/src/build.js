// Baut pushback/index.html aus page.html, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Bühne, Welt und Menschen kommen aus ../../unfall/src/js, Schilder und base.css aus ../../lufttuechtigkeit/src, Geräte aus ../../geschaeftsmodelle/src/js,
// die Flugzeuge aus ihren eigenen Seiten: A321neo, 777-9, Dash 8-400, C172. Fehlt eine Marke in den Quellen, bricht der Bau ab.
// Aufruf: node pushback/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rdf = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8');
const need = (c, w) => { if (!c) throw new Error('Marke fehlt: ' + w); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i + 1) : s.length; need(i >= 0, a); need(j > i, b); return s.slice(i, j); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = rdf('gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
// Welt: um 90° gedreht, damit das Terminal bei +x liegt und die Stände quer zum Rollweg stehen: Welt x = LX − Land z, Welt z = Land x + LZ
const LX = -255, LZ = -200; let welt = rdf('unfall', 'src', 'js', '25-welt.js');
welt = swap(welt, 'const LAND = group(scene);', `const LAND = group(scene, [${LX}, 0, ${LZ}]); LAND.rotation.y = -Math.PI / 2;`);
welt = swap(welt, 'vec2 p = vW.xz; float px', `vec2 p = vec2(vW.z - (${LZ}.0), ${LX}.0 - vW.x); float px`);
welt = swap(welt, 'band(p.x, -330.0, 230.0)', 'band(p.x, -330.0, 520.0)');
welt = swap(welt, 'new T.PlaneGeometry(260, 260), new T.ShadowMaterial', 'new T.PlaneGeometry(240, 240, 40, 40), new T.ShadowMaterial');
welt = swap(welt, '0.42, 0.075, uNight)', '0.42, 0.075 + 0.24 * ap + 0.10 * tw, uNight)');   // nachts Flutlicht auf dem Vorfeld
welt = welt.replace(cut(welt, '// Löschfahrzeuge:', '// Pistenzahl 09'), '');
welt = welt.replace(cut(welt, 'for (let x = -110; x <= 110; x += 44)', 'mesh(new T.CylinderGeometry(3, 4, 42'), ''); welt = swap(welt, '[-120, 0, -330]', '[170, 0, -320]');   // eigene Brücken statt der Stummel
const mensch = swap(cut(rdf('unfall', 'src', 'js', '30-flugzeug.js'), '/* ---------- Menschen', '/* ---------- Spritzwasser'), 'const NP = 20', 'const NP = 12');
const vf = rdf('geschaeftsmodelle', 'src', 'js', '40-vorfeld.js'), geraet = cut(vf, '/* ---------- Bausteine', '/* ---------- Terminal und') + cut(vf, 'function makeBelt()', '// Tankwagen');
const csill = 'const SILL = E.CY - 0.43, CSILL = E.CY - 1.80;\n';
const lt = f => rdf('lufttuechtigkeit', 'src', 'js', f), teile = cut(lt('30-flugzeug.js'), '// Quader mit gerundeten Kanten') + '\n' + cut(lt('40-defekte.js'), 'function plate(', '// Fähnchen');
const EXTRA = { '10-basis.js': [['unfall 20-szene.js', rdf('unfall', 'src', 'js', '20-szene.js')], ['unfall 25-welt.js (gedreht)', welt], ['unfall 30-flugzeug.js (Menschen)', mensch], ['lufttuechtigkeit (Quader, Schilder)', teile]], '30-flugzeuge.js': [['geschaeftsmodelle 40-vorfeld.js (Geräte)', csill + geraet]] };
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8') + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
new Function(js);
const aus = require('../../gemeinsam/flugzeug-auszug.js'), flug = [require('../../instrumente/src/c172-auszug.js')(path.join(repo, 'cessna-172', 'src', 'js')), aus(repo, 'dash8-400', 'makeDash8'), require('../../a321neo/src/a321-auszug.js')(repo), aus(repo, 'b777-9', 'makeB7779')].join('\n'); new Function(flug);
let out = page; for (const [k, v] of [['/*RAHMEN*/', rdf('gemeinsam', 'rahmen.css')], ['/*BASECSS*/', rdf('lufttuechtigkeit', 'src', 'base.css')], ['/*RAHMENJS*/', rdf('gemeinsam', 'rahmen.js')], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) out = swap(out, k, v.replace(/\n$/, ''));
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('pushback/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
