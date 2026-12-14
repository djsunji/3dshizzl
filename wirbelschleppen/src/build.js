// Baut wirbelschleppen/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den eigenen Skripten
// in js/ und drei Teilen anderer Modelle, die beim Bauen übernommen werden:
//  - die Bühne mit Piste 27, Gelände, Himmel und Linien aus ../../startstrecken/src/js/20-szene.js (Gelände für den langen
//    Anflug nach Westen verlängert und in der Anflugachse flach),
//  - der Flughafen (Terminal, Standplätze, Hangars) aus ../../startstrecken/src/js/35-flughafen.js,
//  - Dejans E195-E2 (aus ../../e195-e2/index.html, siehe ../../flugprofil/src/e195-auszug.js, Farben in sRGB) und
//    Dejans Cessna 172 (aus ../../cessna-172/src/js, siehe ../../propeller/src/c172-auszug.js),
//  - die Boeing 777-300ER aus ../../edto/src/js/30-flugzeug.js (dort sofort gebaut als TWIN, hier als Funktion makeB777).
// Fehlt eine Stelle, die hier angepasst wird, bricht der Bau mit einer Meldung ab.
// Aufruf: node wirbelschleppen/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), ss = path.join(repo, 'startstrecken', 'src', 'js');
const need = (cond, what) => { if (!cond) throw new Error('wirbelschleppen: ' + what + ' nicht gefunden'); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => ({ f, src: fs.readFileSync(path.join(here, 'js', f), 'utf8') }));
// Bühne der Startstrecken: Gelände bis 30 km vor der Piste, Anflugachse flach wie die Abflugachse
let szene = fs.readFileSync(path.join(ss, '20-szene.js'), 'utf8');
szene = swap(szene, 'const TX0 = -9000,', 'const TX0 = -30000,');
szene = swap(szene, 'h *= x > 2600 && x < 26000 ? corr : 1;', 'h *= (x > 2600 && x < 26000) || x < -1200 ? corr : 1;');
const flughafen = fs.readFileSync(path.join(ss, '35-flughafen.js'), 'utf8');
// 777-300ER aus EDTO: der sofort ausgeführte Block wird zur Funktion, die jedes Mal ein neues Flugzeug baut
let b777 = fs.readFileSync(path.join(repo, 'edto', 'src', 'js', '30-flugzeug.js'), 'utf8');
b777 = swap(b777, 'const TWIN = (() => {', 'function makeB777() {');
need(/\}\)\(\);\s*$/.test(b777), 'Ende von TWIN'); b777 = b777.replace(/\}\)\(\);\s*$/, '}\n');
const parts = own.concat([{ f: '20-szene.js', src: szene, from: 'startstrecken' }, { f: '35-flughafen.js', src: flughafen, from: 'startstrecken' }, { f: '29-b777.js', src: b777, from: 'edto' }])
  .sort((a, b) => a.f < b.f ? -1 : 1);
const c172 = require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + parts.map(p => '/* ---- ' + (p.from ? p.from + '/' : '') + p.f + ' ---- */\n' + p.src).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const e195 = require(path.join(repo, 'flugprofil', 'src', 'e195-auszug.js'))(path.join(repo, 'e195-e2', 'index.html'), { srgb: true });
new Function(e195);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*E195*/', () => e195).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('wirbelschleppen/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => (p.from ? p.from + '/' : '') + p.f).join(', ') + ')');
