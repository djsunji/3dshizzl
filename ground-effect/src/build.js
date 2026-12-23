// Baut ground-effect/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), dem Wirbelrechner, dem Boden mit Piste und
// der gezeichneten Strömung aus winglets/, Bühne und Himmel aus steuerung/, dem Knüppel aus seitenwind/, den Flugzeugen des Repos und den Skripten in js/ (der Reihe nach).
// Fehlt eine Marke in den Quellen, bricht der Bau ab. Aufruf: node ground-effect/src/build.js   (window.GEF steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = (...f) => fs.readFileSync(path.join(...f), 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(here, 'js', f)])), W = f => rd(repo, 'winglets', 'src', 'js', f);
own['05-rechnen.js'] = W('05-rechnen.js'); own['30-stroemung.js'] = W('30-stroemung.js');
own['20-szene.js'] = swap(rd(repo, 'steuerung', 'src', 'js', '20-szene.js'), "['#hud', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#hud', '#timebar', '#camSeg', '#call', '#stick', '#levers', '.ar-fk']");
own['25-welt.js'] = rd(repo, 'steuerung', 'src', 'js', '25-welt.js');
// Boden: Piste mit Anfang und Ende, Schwellenstreifen und Zielpunkt
let bo = W('26-boden.js'); bo = swap(bo, 'const LU = { uX: { value: 0 },', 'const LU = { uX: { value: 0 }, uRa: { value: -1e7 }, uRb: { value: 1e7 },'); bo = swap(bo, 'uniform float uX; uniform float uNight;', 'uniform float uX; uniform float uRa; uniform float uRb; uniform float uNight;');
bo = swap(bo, 'float rw = 1.0 - smoothstep(22.5 - wz, 22.5 + wz, az), sd = bx(az, 22.5, 30.0, wz);', 'float wxn = bx(p.x, uRa, uRb, wx), rw = (1.0 - smoothstep(22.5 - wz, 22.5 + wz, az)) * wxn, sd = bx(az, 22.5, 30.0, wz) * wxn;');
bo = swap(bo, 'c = mix(c, vec3(0.78) * (0.9 + 0.1 * vn(p * 4.0)), clamp(mk, 0.0, 1.0) * rw);', 'float q0 = p.x - uRa, q1 = uRb - p.x, st = step(0.5, fract(az / 3.6)) * bx(az, 1.8, 20.0, wz); mk *= step(38.0, min(q0, q1)) + (1.0 - step(38.0, min(q0, q1))) * step(20.9, az); mk += st * (bx(q0, 6.0, 36.0, wx) + bx(q1, 6.0, 36.0, wx)) + bx(az, 6.0, 12.0, wz) * bx(q0, 300.0, 345.0, wx); c = mix(c, vec3(0.78) * (0.9 + 0.1 * vn(p * 4.0)), clamp(mk, 0.0, 1.0) * rw);');
own['26-boden.js'] = bo;
own['45-knueppel.js'] = swap(rd(repo, 'seitenwind', 'src', 'js', '45-knueppel.js'), "S.scene !== 'fly'", "S.place !== 'fly'");
const taf = W('65-tafeln.js'); own['64-diagramme.js'] = taf.slice(0, taf.indexOf('function drawSpan(')); if (!/const small = /.test(own['64-diagramme.js'])) throw new Error('winglets/65-tafeln.js: small nicht gefunden');
const parts = Object.keys(own).sort();
const flug = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), require(path.join(repo, 'da42', 'src', 'da42-auszug.js'))(repo), require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'))].join('\n'); new Function(flug);
const wolken = rd(repo, 'gemeinsam', 'volumenwolken.js').replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.GEF = { S, flyStep, R, GE, FLEET, FLY, ST, MIR, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, run: () => RUN, ghost: () => RUG, cur: () => cNow(), camera, controls, renderer, scene, LB, lesVal, setPw };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(n => '/* ---- ' + n + ' ---- */\n' + own[n]).join('\n') + dbg + '\n})();'; new Function(js);
let out = rd(here, 'page.html'); for (const [k, v] of [['/*RAHMEN*/', rd(repo, 'gemeinsam', 'rahmen.css')], ['/*BASECSS*/', rd(here, 'base.css')], ['/*RAHMENJS*/', rd(repo, 'gemeinsam', 'rahmen.js')], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) out = swap(out, k, v);
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
