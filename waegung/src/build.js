// Baut waegung/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Bühne, Umland und Menschen kommen aus ../../unfall/src/js, die Cessna 172 aus ../../cessna-172/src/js (geschnitten von ../../instrumente/src/c172-auszug.js),
// der A321neo aus ../../a321neo/src/a321-auszug.js. Fehlt eine Marke in den Quellen, bricht der Bau ab. Aufruf: node waegung/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rdf = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8');
const need = (c, w) => { if (!c) throw new Error('Marke fehlt: ' + w); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); need(i >= 0, a); need(j > i, b); return s.slice(i, j); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = rdf('gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
// Umland: die Halle steht am Vorfeld im Ursprung, das Tor (+x) öffnet zum Platz; ohne Löschfahrzeuge
const OFF = [-600, 255]; let welt = rdf('unfall', 'src', 'js', '25-welt.js');
welt = swap(welt, 'const LAND = group(scene);', `const LAND = group(scene, [${OFF[0]}, 0, ${OFF[1]}]);`); welt = swap(welt, 'vec2 p = vW.xz; float px', `vec2 p = vW.xz - vec2(${OFF[0]}.0, ${OFF[1]}.0); float px`);
welt = swap(welt, 'LAND, [0, 0.012, 0]', `LAND, [${-OFF[0]}, 0.012, ${-OFF[1]}]`); welt = welt.replace(cut(welt, '// Löschfahrzeuge:', '// Pistenzahl 09'), '');
// Menschen: 60 statt 20, ab Nummer 6 Fluggäste mit eigenen Farben, dazu Leibesumfang je Person
let mensch = cut(rdf('unfall', 'src', 'js', '30-flugzeug.js'), '/* ---------- Menschen', '/* ---------- Spritzwasser');
mensch = swap(mensch, 'const NP = 20,', 'const NP = 60,');
mensch = swap(mensch, "sh = crew ? '#f3f5f7' : i % 3 ? '#26344d' : '#3d4a5c', tr = crew ? '#1c2433' : '#232c3d';", "px = i > 5, sh = px ? pick(['#2f5d9a', '#7a2f3b', '#dfe4ea', '#3f6b4f', '#c49a4a', '#4b4f63', '#8fb3cf', '#a9583c', '#20262f', '#6d5a86']) : crew ? '#f3f5f7' : '#26344d', tr = px ? pick(['#232c3d', '#3c4046', '#5a4a38', '#1b2230', '#47566b']) : crew ? '#1c2433' : '#232c3d';");
mensch = swap(mensch, "crew ? pick(HA) : i % 4 ? '#eef1f4' : '#2c6fd0'", 'pick(HA)'); mensch = swap(mensch, 'c.sz = crew ? 1 : 0.92 + rnd() * 0.12; P2.push(c);', 'c.sz = c.sz0 = crew ? 1 : 0.93 + rnd() * 0.12; c.w = 1; c.col = lin(sh); P2.push(c);');
mensch = swap(mensch, 'sc.setScalar(P2[i].sz)', 'sc.set(P2[i].sz * P2[i].w, P2[i].sz, P2[i].sz * P2[i].w)'); mensch = swap(mensch, 'return { IM, set,', 'return { IM, P2, set,');
const EXTRA = { '10-basis.js': [['unfall 20-szene.js', rdf('unfall', 'src', 'js', '20-szene.js')], ['unfall 25-welt.js (Halle im Ursprung)', welt], ['unfall 30-flugzeug.js (Menschen)', mensch]] };
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8') + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
new Function(js);
const c172 = '(function () {\n' + require('../../instrumente/src/c172-auszug.js')(path.join(repo, 'cessna-172', 'src', 'js')) + '\nwindow.makeC172 = makeC172;\n})();'; new Function(c172);
const a321 = require('../../a321neo/src/a321-auszug.js')(repo); new Function(a321);
let out = page; for (const [k, v] of [['/*RAHMEN*/', rdf('gemeinsam', 'rahmen.css')], ['/*BASECSS*/', fs.readFileSync(path.join(here, 'base.css'), 'utf8')], ['/*RAHMENJS*/', rdf('gemeinsam', 'rahmen.js')], ['/*C172*/', c172], ['/*A321*/', a321], ['/*JS*/', js]]) out = swap(out, k, v.replace(/\n$/, ''));
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('waegung/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
