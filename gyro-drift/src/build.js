// Baut gyro-drift/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Bühne und Umland kommen aus ../../unfall/src/js, die Spitfire V aus ../../fluegelformen/src/js/30-typen.js, die Cessna 172 aus ../../cessna-172/src/js
// (geschnitten von ../../instrumente/src/c172-auszug.js), Concorde, Volumenwolken und Glasmensch aus ../../gemeinsam. Fehlt eine Marke in den Quellen, bricht der Bau ab.
// Bild zur Laufzeit: ../navigationsglobus/earth.webp. Aufruf: node gyro-drift/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rdf = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8');
const need = (c, w) => { if (!c) throw new Error('Marke fehlt: ' + w); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); need(i >= 0, a); need(j > i, b); return s.slice(i, j); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort(), noMod = s => s.replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
// Umland ohne Löschfahrzeuge
let welt = rdf('unfall', 'src', 'js', '25-welt.js'); welt = welt.replace(cut(welt, '// Löschfahrzeuge:', '// Pistenzahl 09'), '');
// Spitfire: Bausteine und das eine Flugzeug, der Kopf des Piloten weicht dem Glasmenschen
let typ = rdf('fluegelformen', 'src', 'js', '30-typen.js'); typ = typ.replace(cut(typ, '  /* ================= Rutan Long-EZ', '  return { spit: spitfire'), ''); typ = typ.replace(cut(typ, '  return { spit: spitfire', '\n'), () => '  return { spit: spitfire };'); typ = typ.replace(cut(typ, "    mesh(new T.SphereGeometry(0.105, 20, 14), flat('#4a3526'", 'body([[3.8, 0.1'), '    ');
const fl = rdf('fluegelformen', 'src', 'js', '05-rechnen.js'), el = fl.match(/const el = .*$/m) || fl.match(/^.*\bel = \(.*$/m), sp = fl.match(/spit: \{.*? w: (el\([^)]*\))/); need(el && sp, 'Flügel der Spitfire');
const spit = '/* Grundriss der Spitfire aus fluegelformen/src/js/05-rechnen.js */\nconst PL = (() => { const PI = Math.PI; ' + el[0].trim() + ' return { AC: { spit: { w: ' + sp[1] + ' } } }; })();\n' + typ;
const EXTRA = { '10-basis.js': [['unfall 20-szene.js', rdf('unfall', 'src', 'js', '20-szene.js')], ['unfall 25-welt.js', welt], ['fluegelformen 30-typen.js (Spitfire V)', spit]] };
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + noMod(rdf('gemeinsam', 'volumenwolken.js')) + '\n/* ---- gemeinsam/glasmensch.js ---- */\n' + noMod(rdf('gemeinsam', 'glasmensch.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + noMod(fs.readFileSync(path.join(here, 'js', f), 'utf8')) + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
new Function(js);
const flug = '(function () {\n' + require('../../instrumente/src/c172-auszug.js')(path.join(repo, 'cessna-172', 'src', 'js')) + '\nwindow.makeC172 = makeC172;\n})();\n' + require('../../gemeinsam/concorde-auszug.js')(repo, 'makeConcorde'); new Function(flug);
let out = page; for (const [k, v] of [['/*RAHMEN*/', rdf('gemeinsam', 'rahmen.css')], ['/*BASECSS*/', fs.readFileSync(path.join(here, 'base.css'), 'utf8')], ['/*RAHMENJS*/', rdf('gemeinsam', 'rahmen.js')], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) out = swap(out, k, v.replace(/\n$/, ''));
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('gyro-drift/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
