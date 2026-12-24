// Baut wing-frost/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), dem Flügelrechner, Boden mit Piste und Rauchfäden
// aus winglets/, dem Bodeneffekt aus ground-effect/, der Grenzschicht aus grenzschicht/, Bühne und Himmel aus steuerung/, dem Knüppel aus seitenwind/, den Flugzeugen
// des Repos und den Skripten in js/ (der Reihe nach). Fehlt eine Marke in den Quellen, bricht der Bau ab.
// Aufruf: node wing-frost/src/build.js   (window.FROST steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = (...f) => fs.readFileSync(path.join(...f), 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(here, 'js', f)])), W = f => rd(repo, 'winglets', 'src', 'js', f);
own['05-rechnen.js'] = W('05-rechnen.js'); own['30-stroemung.js'] = W('30-stroemung.js'); own['06-bodenflug.js'] = rd(repo, 'ground-effect', 'src', 'js', '06-bodenflug.js');
own['08-grenzschicht.js'] = require('./rauheit.js')(rd(repo, 'grenzschicht', 'src', 'js', '05-rechnen.js'));
own['20-szene.js'] = swap(rd(repo, 'steuerung', 'src', 'js', '20-szene.js'), "['#hud', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#hud', '#timebar', '#camSeg', '#call', '#stick', '#levers', '.ar-fk']");
own['25-welt.js'] = rd(repo, 'steuerung', 'src', 'js', '25-welt.js');
// Boden: Piste mit Anfang und Ende (wie in ground-effect/), dazu Raureif auf Gras und Feldern und ein Abstellplatz
let bo = W('26-boden.js'); bo = swap(bo, 'const LU = { uX: { value: 0 },', 'const LU = { uX: { value: 0 }, uRa: { value: -1e7 }, uRb: { value: 1e7 }, uFr: { value: 0 }, uAp: { value: 0 },'); bo = swap(bo, 'uniform float uX; uniform float uNight;', 'uniform float uX; uniform float uRa; uniform float uRb; uniform float uFr; uniform float uAp; uniform float uNight;');
bo = swap(bo, 'float rw = 1.0 - smoothstep(22.5 - wz, 22.5 + wz, az), sd = bx(az, 22.5, 30.0, wz);', 'float ic = uFr * (0.50 + 0.30 * vn(p * 0.35) + 0.20 * vn(p * 3.1) * near); c = mix(c, vec3(0.56, 0.62, 0.68) * (0.80 + 0.30 * vn(p * 1.7)), ic * 0.80); float wxn = bx(p.x, uRa, uRb, wx), rw = (1.0 - smoothstep(22.5 - wz, 22.5 + wz, az)) * wxn, sd = bx(az, 22.5, 30.0, wz) * wxn;');
bo = swap(bo, 'c = mix(c, vec3(0.78) * (0.9 + 0.1 * vn(p * 4.0)), clamp(mk, 0.0, 1.0) * rw);', `float q0 = p.x - uRa, q1 = uRb - p.x, st = step(0.5, fract(az / 3.6)) * bx(az, 1.8, 20.0, wz); mk *= step(38.0, min(q0, q1)) + (1.0 - step(38.0, min(q0, q1))) * step(20.9, az); mk += st * (bx(q0, 6.0, 36.0, wx) + bx(q1, 6.0, 36.0, wx)) + bx(az, 6.0, 12.0, wz) * bx(q0, 300.0, 345.0, wx); c = mix(c, vec3(0.78) * (0.9 + 0.1 * vn(p * 4.0)), clamp(mk, 0.0, 1.0) * rw);
  if (uAp > 0.5) { float ap = bx(p.x, -75.0, 60.0, wx) * bx(vG.z, -48.0, 48.0, wz); vec2 sl = abs(fract(p / 7.5) - 0.5) * 7.5; float jt = 1.0 - smoothstep(0.02, 0.05 + wx, 3.75 - max(sl.x, sl.y)); vec3 ct = vec3(0.30, 0.31, 0.32) * (0.90 + 0.14 * vn(floor(p / 7.5) * 3.7) + 0.10 * vn(p * 1.3) + 0.08 * vn(p * 9.0) * near); ct = mix(ct, vec3(0.12), jt * 0.6 * near); ct = mix(ct, vec3(0.62, 0.67, 0.73), 0.30 * smoothstep(0.35, 0.75, vn(p * 0.5) * 0.6 + vn(p * 2.3) * 0.4)); c = mix(c, ct, ap); }`);
own['26-boden.js'] = bo;
own['45-knueppel.js'] = swap(rd(repo, 'seitenwind', 'src', 'js', '45-knueppel.js'), "S.scene !== 'fly'", "S.place !== 'fly'");
const taf = W('65-tafeln.js'); own['64-diagramme.js'] = taf.slice(0, taf.indexOf('function drawSpan(')); if (!/const small = /.test(own['64-diagramme.js'])) throw new Error('winglets/65-tafeln.js: small nicht gefunden');
const parts = Object.keys(own).sort();
const flug = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'pc-24', 'makePC24'), require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'))].join('\n'); new Function(flug);
const wolken = rd(repo, 'gemeinsam', 'volumenwolken.js').replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.FROST = { S, WF, GE, BL, FLEET, FLY, ST, SX, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, PRAC, PQ, prOpen, prPick, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, run: () => RUN, ghost: () => RUG, cur: () => cur, camera, controls, renderer, scene, LB, lesVal, setPw, T0 };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(n => '/* ---- ' + n + ' ---- */\n' + own[n]).join('\n') + dbg + '\n})();'; new Function(js);
let out = rd(here, 'page.html'); for (const [k, v] of [['/*RAHMEN*/', rd(repo, 'gemeinsam', 'rahmen.css')], ['/*BASECSS*/', rd(here, 'base.css')], ['/*RAHMENJS*/', rd(repo, 'gemeinsam', 'rahmen.js')], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) out = swap(out, k, v);
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
