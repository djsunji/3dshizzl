// Baut adsb/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), Dejans A321neo, 777-9,
// Dash 8-400, H145 und Cessna 172 aus ihren Seiten, der ASK 21 aus vorflug/ und den Skripten in js/ (der Reihe nach).
// Gelände und Satellitenbild liegen in ../mindesthoehen, die Erdbilder in ../navigationsglobus und ../gnss.
// Aufruf: node adsb/src/build.js   (window.ADSB steht für Tests bereit, window.ADSB_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
// ASK 21 mit ihren Hilfen aus vorflug/src/js/30-flieger.js (bis vor den Zeppelin)
const vf = rd(path.join(repo, 'vorflug', 'src', 'js', '30-flieger.js')), z = vf.indexOf('/* ---------- Zeppelin NT'); if (z < 0) throw new Error('vorflug/30-flieger.js: Zeppelin nicht gefunden');
const ask = '/* ---- ASK 21 aus vorflug/src/js/30-flieger.js ---- */\n' + vf.slice(0, z);
const dbg = '\nwindow.ADSB = { S, act, syncUi, go, setFoc, advance, render, tick, stepOcean, lessonItems, LB, SCH, FLT, AC, KN, get WAY() { return WAY; }, get HY() { return HY; }, get OI() { return OI; }, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, build, get queue() { return queue; }, settle() { tw = null; const c = camPose(S.view); if (!SCH.on) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(f => (f === '28-flieger.js' ? ask : '') + '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
const jet = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js')), flug = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo) + '\n' + jet(repo, 'b777-9', 'makeB7779') + '\n' + jet(repo, 'dash8-400', 'makeDash8') + '\n' + require(path.join(repo, 'gemeinsam', 'heli-auszug.js'))(repo, 'h145', 'makeH145');
new Function(js); new Function(flug);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
