// Baut vortex-generators/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), Bühne, Himmel und Halle aus steuerung/,
// Wirbelrechner, Rauchfäden, Flügelkörper und Windkanal aus winglets/, der Strömung um den Schnitt aus grenzschicht/, dem Pfeilflügel und den Typen (Long-EZ) aus fluegelformen/,
// den gewundenen Fäden aus delta-wings/, Dejans Cessna 172 und den Skripten in js/ (der Reihe nach). Fehlt eine Marke, bricht der Bau ab.
// Aufruf: node vortex-generators/src/build.js   (window.VGF steht für Tests bereit)
const fs = require('fs'), path = require('path'), K = require('./kerne.js');
const here = __dirname, repo = path.join(here, '..', '..'), rd = (...f) => fs.readFileSync(path.join(...f), 'utf8').replace(/\n$/, ''), src = (d, f) => rd(repo, d, 'src', 'js', f);
const need = (c, w) => { if (!c) throw new Error('vortex-generators/build.js: ' + w + ' nicht gefunden'); }, cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); need(i >= 0 && j > i, a); return s.slice(i, j); }, swap = (t, a, b) => { need(t.split(a).length === 2, a); return t.replace(a, () => b); };
const TUBE = 'c *= 0.60 + 0.46 * sqrt(max(r, 0.0));';
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(here, 'js', f)]));
own['02-wirbel.js'] = src('winglets', '05-rechnen.js'); own['03-grenzschicht.js'] = K.grenz(src('grenzschicht', '05-rechnen.js')); own['04-pfeil.js'] = K.form(src('fluegelformen', '05-rechnen.js'));
own['20-szene.js'] = src('steuerung', '20-szene.js'); { const w = src('steuerung', '25-welt.js'); own['25-welt.js'] = swap(swap(swap(w, cut(w, '  if (d.y < 0.0) {', '  c = mix(c, c * vec3(0.18'), rd(here, 'boden.glsl') + '\n'), 'vec3(0.70, 0.81, 0.92), top = vec3(0.10, 0.28, 0.62)', 'vec3(0.66, 0.79, 0.93), top = vec3(0.07, 0.25, 0.64)'), 'clamp(0.15 + 0.8 * Math.pow(u, 0.7), 0.05, 1)', 'clamp(0.52 + 0.48 * Math.pow(u, 0.6), 0.05, 1)'); } own['28-stroemung.js'] = swap(src('winglets', '30-stroemung.js'), 'vec3 c = mix(vC, vec3(1.0), (0.12 + 0.35 * k) * r);', 'vec3 c = mix(vC, vec3(1.0), (0.10 + 0.30 * k) * r); ' + TUBE);
own['32-typen.js'] = swap(src('fluegelformen', '30-typen.js'), 'return { spit: spitfire,', rd(here, 'mig15.js') + '\n  return { mig: mig15, spit: spitfire,');
const kan = src('fluegelformen', '35-kanal.js'), wl = src('winglets', '35-pruefling.js');
own['33-teile.js'] = swap(swap(own['33-teile.js'], '/*FAEDEN*/', cut(src('delta-wings', '33-wirbel.js'), '/* ---------- Rauchfäden: N Bänder', '// Startpunkte an den Vorderkanten')), '/*WAKE*/', cut(kan, 'function makeWake(', '/* Wirbel über einer'));
own['35-halle.js'] = swap(swap(own['35-halle.js'], '/*WINGLETS-TEILE*/', cut(wl, 'const TH0 = 0.12;', 'Object.values(TM)') + cut(wl, 'const cutC = ', '\n') + '\n' + cut(wl, '/* Düse, Fänger, Waage', '/* Kräftebild am Schnitt */')), '/*ARCPFEIL*/', cut(kan, 'const arcArrow = ', '\nMOM.up'));
// Fäden mit runder Schattierung statt flacher Bänder
own['33-teile.js'] = swap(swap(own['33-teile.js'], 'c = mix(c, vec3(1.0, 0.30, 0.24), 0.80 * vC.w);', 'c = mix(c, vec3(1.0, 0.30, 0.24), 0.80 * vC.w); ' + TUBE), 'gl_FragColor = vec4(mix(uC, vec3(1.0), 0.35 * v.x), v.w * k *', 'vec3 c = mix(uC, vec3(1.0, 0.86, 0.76), v.x); ' + TUBE + ' gl_FragColor = vec4(c, 0.85 * v.w * k *');
const parts = Object.keys(own).sort();
// Cessna: zusätzlich die Punkte auf den Leitwerken herausgeben
const c172 = swap(require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js')), 'return { root, MAT, foilY,', 'return { vtPt, htPt, root, MAT, foilY,'); new Function(c172);
const wolken = rd(repo, 'gemeinsam', 'volumenwolken.js').replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.VGF = { S, VG, BL, PL, TB, PB, SK, FLEET, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, lesVal, TASKS, taskNow };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(n => '/* ---- ' + n + ' ---- */\n' + own[n]).join('\n') + dbg + '\n})();'; new Function(js);
let out = rd(here, 'page.html'); for (const [k, v] of [['/*RAHMEN*/', rd(repo, 'gemeinsam', 'rahmen.css')], ['/*BASECSS*/', rd(here, 'base.css')], ['/*RAHMENJS*/', rd(repo, 'gemeinsam', 'rahmen.js')], ['/*FLUGZEUGE*/', c172], ['/*JS*/', js]]) out = swap(out, k, v);
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
