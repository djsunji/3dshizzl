// Baut seaplanes/index.html aus page.html, base.css, dem gemeinsamen Rahmen, der Bühne aus steuerung/src/js/20-szene.js, der Cessna 172 des Repos
// (propeller/src/c172-auszug.js), den gläsernen Menschen und Volumenwolken aus gemeinsam/ und den Skripten in js/ (der Reihe nach).
// Aufruf: node seaplanes/src/build.js   (window.SEA steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('seaplanes/build.js: ' + w + ' nicht gefunden'); };
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => [f, rd(path.join(here, 'js', f))]), at = f => { const i = own.findIndex(p => p[0] === f); need(i >= 0, f); return i; };
own.splice(at('22-see.js'), 0, ['steuerung/20-szene.js', rd(path.join(repo, 'steuerung', 'src', 'js', '20-szene.js'))]);
const gem = f => rd(path.join(repo, 'gemeinsam', f)).replace(/^if \(typeof module.*$/m, ''), c172 = require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const dbg = '\nwindow.SEA = { S, R, act, go, syncUi, changed, frame, advance, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, lesVal, POS, WU, get sim() { return SIM; } };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n' + ['volumenwolken.js', 'glasmensch.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + gem(f)).join('\n') + '\n' + c172 + own.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t.replace(/^if \(typeof module.*$/m, '')).join('\n') + (process.env.ROH ? '' : dbg) + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', process.env.ROH || 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes');
