// Baut adverse-yaw/index.html aus page.html, base.css, dem gemeinsamen Rahmen, Bühne, Himmel und Halle aus steuerung/src/js (20-szene, 25-welt),
// den Rumpf- und Flügelhelfern aus vorflug/src/js/30-flieger.js, der Cessna 172 und der Boeing 777-9 des Repos, den gläsernen Piloten,
// den Volumenwolken und den Skripten in js/ (der Reihe nach).
// Aufruf: node adverse-yaw/src/build.js   (window.ADY steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('adverse-yaw/build.js: ' + w + ' nicht gefunden'); };
const swap = (s, a, b) => { need(s.split(a).length === 2, a.slice(0, 60)); return s.replace(a, () => b); }, cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); need(i >= 0 && j > i, a); return s.slice(i, j); };
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => [f, rd(path.join(here, 'js', f))]), at = f => { const i = own.findIndex(p => p[0] === f); need(i >= 0, f); return i; };
own.splice(at('28-formen.js'), 0, ...['20-szene.js', '25-welt.js'].map(f => ['steuerung/' + f, rd(path.join(repo, 'steuerung', 'src', 'js', f))]));
// Helfer für Rumpf und Flügel: hier gibt die Bühne sRGB aus, darum die Farben linear umrechnen
own.splice(at('30-ask21.js'), 0, ['vorflug/30-flieger.js (Helfer)', swap(cut(rd(path.join(repo, 'vorflug', 'src', 'js', '30-flieger.js')), 'const mP = ', '/* ---------- Schleicher ASK 21'), 'color: new T.Color(c)', 'color: lin(c)')]);
const gem = f => rd(path.join(repo, 'gemeinsam', f)).replace(/^if \(typeof module.*$/m, ''), c172 = require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const flug = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b777-9', 'makeB7779'); new Function(flug);
const dbg = '\nwindow.ADY = { S, R, P, CR, SEC, FLY, KEYS, act, go, setPlace, syncUi, changed, frame, simulate, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, lesVal, runs };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n' + ['volumenwolken.js', 'glasmensch.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + gem(f)).join('\n') + '\n' + c172 + own.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + own.map(p => p[0]).join(', ') + ')');
