// Baut loadsheet/index.html aus page.html, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Rechenkern, Schnittmodell, Frachträume und Tanks kommen aus ../../beladung/src/js, Bühne, Welt und Menschen aus ../../unfall/src/js, das Vorfeld
// aus ../../pushback/src/js, Geräte aus ../../geschaeftsmodelle/src/js, base.css und Schilder aus ../../lufttuechtigkeit/src, die Flugzeuge
// (A321neo mit Kabine, Dash 8-400) aus ihren eigenen Seiten. Fehlt eine Marke in den Quellen, bricht der Bau ab.
// Aufruf: node loadsheet/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rdf = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8');
const need = (c, w) => { if (!c) throw new Error('Marke fehlt: ' + w); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i + 1) : s.length; need(i >= 0, a); need(j > i, b); return s.slice(i, j); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = rdf('gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
// Welt wie in pushback/: um 90° gedreht, Terminal bei +x, Stände quer zum Rollweg, Piste bei x = −255
const LX = -255, LZ = -200; let welt = rdf('unfall', 'src', 'js', '25-welt.js');
welt = swap(welt, 'const LAND = group(scene);', `const LAND = group(scene, [${LX}, 0, ${LZ}]); LAND.rotation.y = -Math.PI / 2;`);
welt = swap(welt, 'vec2 p = vW.xz; float px', `vec2 p = vec2(vW.z - (${LZ}.0), ${LX}.0 - vW.x); float px`);
welt = swap(welt, 'band(p.x, -330.0, 230.0)', 'band(p.x, -330.0, 520.0)');
welt = swap(welt, 'new T.PlaneGeometry(260, 260), new T.ShadowMaterial', 'new T.PlaneGeometry(240, 240, 40, 40), new T.ShadowMaterial');
welt = swap(welt, '0.42, 0.075, uNight)', '0.42, 0.075 + 0.24 * ap + 0.10 * tw, uNight)');   // nachts Flutlicht auf dem Vorfeld
welt = welt.replace(cut(welt, '// Löschfahrzeuge:', '// Pistenzahl 09'), '');
welt = welt.replace(cut(welt, 'for (let x = -110; x <= 110; x += 44)', 'mesh(new T.CylinderGeometry(3, 4, 42'), ''); welt = swap(welt, '[-120, 0, -330]', '[170, 0, -320]');
// Menschen: 60 Figuren, die ersten zwei Piloten, dann Personal mit Weste, danach Fluggäste in verschiedenen Farben
let mensch = cut(rdf('unfall', 'src', 'js', '30-flugzeug.js'), '/* ---------- Menschen', '/* ---------- Spritzwasser');
mensch = swap(mensch, 'const NP = 20,', 'const NP = 60,');
mensch = swap(mensch, "sh = crew ? '#f3f5f7' : i % 3 ? '#26344d' : '#3d4a5c', tr = crew ? '#1c2433' : '#232c3d';", "px = i > 5, sh = px ? pick(['#2f5d9a', '#7a2f3b', '#dfe4ea', '#3f6b4f', '#c49a4a', '#4b4f63', '#8fb3cf', '#a9583c', '#20262f', '#6d5a86']) : crew ? '#f3f5f7' : i === 5 ? '#8c1f3f' : '#26344d', tr = px ? pick(['#232c3d', '#3c4046', '#5a4a38', '#1b2230', '#47566b']) : crew ? '#1c2433' : '#232c3d';");
mensch = swap(mensch, "crew ? pick(HA) : i % 4 ? '#eef1f4' : '#2c6fd0'", 'pick(HA)'); mensch = swap(mensch, 'c.sz = crew ? 1 : 0.92 + rnd() * 0.12; P2.push(c);', 'c.sz = c.sz0 = crew ? 1 : 0.93 + rnd() * 0.12; P2.push(c);'); mensch = swap(mensch, 'return { IM, set,', 'return { IM, P2, set,');
const lt = f => rdf('lufttuechtigkeit', 'src', 'js', f), teile = cut(lt('30-flugzeug.js'), '// Quader mit gerundeten Kanten') + '\n' + cut(lt('40-defekte.js'), 'function plate(', '// Fähnchen');
const vf = rdf('geschaeftsmodelle', 'src', 'js', '40-vorfeld.js'), geraet = cut(vf, '/* ---------- Bausteine', '/* ---------- Terminal und') + cut(vf, 'function makeBelt()', '// Tankwagen');
const pv = rdf('pushback', 'src', 'js', '40-vorfeld.js'), vorfeld = cut(pv, '/* ---------- Bodenmarkierungen', 'const BRG = makeBridge(0)') + cut(pv, '/* ---------- Keile, Kegel', '/* ---------- Treppe');
// Flugzeug aus beladung/: Schnitt durch die linke Rumpfhälfte, Ladung, Tanks, Flosse, Schwerpunktkugel
const bl = rdf('beladung', 'src', 'js', '30-flugzeug.js'), flz = cut(bl, 'let E;\n', '/* ---------- Am Stand auf den Rädern') + cut(bl, '/* ---------- Gepäck und Fracht', '/* ---------- Treibstoff') + cut(bl, '/* ---------- Treibstoff', 'function placeFuel') + cut(bl, '/* ---------- Höhenflosse', 'const THS_SIGN') + cut(bl, 'const CGB = new T.Group()', 'const CGLINE');
const csill = 'const SILL = E.CY - 0.43, CSILL = E.CY - 1.80;\n';
const EXTRA = { '10-basis.js': [['unfall 20-szene.js', rdf('unfall', 'src', 'js', '20-szene.js')], ['unfall 25-welt.js (gedreht)', welt], ['unfall 30-flugzeug.js (Menschen)', mensch], ['lufttuechtigkeit (Quader, Schilder)', teile]], '30-flugzeug.js': [['beladung 30-flugzeug.js', flz], ['geschaeftsmodelle 40-vorfeld.js (Geräte)', csill + geraet], ['pushback 40-vorfeld.js', vorfeld]] };
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n/* ---- beladung 05-rechnen.js ---- */\n' + rdf('beladung', 'src', 'js', '05-rechnen.js') + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8') + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
new Function(js);
const aus = require('../../gemeinsam/flugzeug-auszug.js'), flug = [aus(repo, 'dash8-400', 'makeDash8'), require('../../a321neo/src/a321-auszug.js')(repo, { kabine: true })].join('\n'); new Function(flug);
let out = page; for (const [k, v] of [['/*RAHMEN*/', rdf('gemeinsam', 'rahmen.css')], ['/*BASECSS*/', rdf('lufttuechtigkeit', 'src', 'base.css')], ['/*RAHMENJS*/', rdf('gemeinsam', 'rahmen.js')], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) out = swap(out, k, v.replace(/\n$/, ''));
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('loadsheet/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
