// Baut ofp/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam) und den Skripten in js/.
// Beim Bauen übernommen: Bühne aus anflugkarte/, Kartenbild und Höhen aus flugplan/, die E195-E2 aus e195-e2/. Danach dort Geändertes neu bauen.
// Aufruf: node ofp/src/build.js   (window.OFP steht für Prüfungen bereit, window.OFP_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), own = f => rd(path.join(here, 'js', f));
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('Marke fehlt: ' + a.slice(0, 60)); return s.replace(a, () => b); };
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, ''), szene = rd(path.join(repo, 'anflugkarte', 'src', 'js', '20-szene.js')), hoehen = rd(path.join(repo, 'flugplan', 'src', 'js', '06-hoehen.js'));
const parts = [['05', own('05-rechnen.js').replace(/\nif \(typeof module[^\n]*$/, '')], ['06 flugplan', hoehen], ['10', own('10-basis.js')], ['20 anflugkarte', szene], ...fs.readdirSync(path.join(here, 'js')).filter(f => /^[2-7]\d-.*\.js$/.test(f)).sort().map(f => [f, own(f)])];
const dbg = '\nwindow.OFP = { S, act, go, syncUi, startAt, setDay, pickItem, render, tick, LESSONS, lessonItems, ITEMS, ITEM, ROWS, CELL, KARTE, LB, newQuestion, answer, findAnswer, QZ, ERR, camera, controls, renderer, scene, get LES() { return LES; }, settle() { tw = null; placeOwn(); const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); KARTE.draw(9); } };';
const e195 = require(path.join(repo, 'flugprofil', 'src', 'e195-auszug.js'))(path.join(repo, 'e195-e2', 'index.html')); new Function(e195);
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(([n, s]) => '/* ---- ' + n + ' ---- */\n' + s).join('\n') + dbg + '\n})();'; new Function(js);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*E195*/', e195], ['/*JS*/', js], ['/*KARTE*/', 'data:image/webp;base64,' + fs.readFileSync(path.join(repo, 'flugplan', 'src', 'karte.webp')).toString('base64')]]) out = swap(out, k, v);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('ofp/index.html', Buffer.byteLength(out), 'Bytes');
