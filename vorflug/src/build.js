// Baut vorflug/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Landschaft und Bühne aus circling/src/js,
// der A321neo (../../a321neo/src/a321-auszug.js), der Dash 8-400 (gemeinsam/flugzeug-auszug.js), der F/A-18C (gemeinsam/jet-auszug.js), der Cessna 172 (../../instrumente/src/c172-auszug.js),
// den gemeinsamen Volumenwolken und den Skripten in js/.   Aufruf: node vorflug/src/build.js   (window.ROA steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const own = f => rd(path.join(here, 'js', f)), circ = f => rd(path.join(repo, 'circling', 'src', 'js', f));
// Tag und Nacht gehören hier zum Lernstoff: das Bild folgt S.night, nicht dem dunklen Seitenstil
const N0 = 'const d = isDark() || S.night;'; let szene = circ('20-szene.js'); if (!szene.includes(N0)) throw new Error('circling/20-szene.js: ' + N0); szene = szene.replace(N0, 'const d = !!S.night;');
const parts = [['circling/05-rechnen.js', circ('05-rechnen.js')], ['06-regeln.js', own('06-regeln.js')], ['10-basis.js', own('10-basis.js')], ['circling/20-szene.js', szene],
  ...['24-natur.js', '25-gelaende.js', '26-flugplatz.js', '27-baeume.js'].map(f => ['circling/' + f, circ(f)]), ['30-flieger.js', own('30-flieger.js')], ['circling/35-wolken.js', circ('35-wolken.js')],
  ...['40-flotte.js', '45-bild.js', '60-lektionen.js', '65-uebung.js', '70-start.js'].map(f => [f, own(f)])];
const dbg = '\nwindow.ROA = { S, RA, act, go, syncUi, setRun, run, render, step, LESSONS, lessonItems, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, FLEET, LB, hudHtml, hAt, settle() { tw = null; } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + (rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
const flug = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo) + '\n' + require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'dash8-400', 'makeDash8')
  + '\n' + require(path.join(repo, 'gemeinsam', 'jet-auszug.js'))(repo, 'fa-18c', 'makeFA18C');
new Function(js); new Function(flug);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*FLUGZEUGE*/', () => flug).replace('/*JS*/', () => js) + '\n';
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('vorflug/index.html', Buffer.byteLength(out), 'Bytes');
