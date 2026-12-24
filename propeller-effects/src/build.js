// Baut propeller-effects/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), Bühne und Himmel aus steuerung/,
// Boden und Rauchfäden aus winglets/, der Cessna 172 (cessna-172/), der Spitfire aus fluegelformen/ und den Skripten in js/ (der Reihe nach).
// Fehlt eine Marke in den Quellen, bricht der Bau ab. Aufruf: node propeller-effects/src/build.js   (window.PEF steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = (...f) => fs.readFileSync(path.join(...f), 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke nicht genau einmal da: ' + a); return t.replace(a, () => b); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i + 1) : s.length; if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(here, 'js', f)]));
own['20-szene.js'] = swap(rd(repo, 'steuerung', 'src', 'js', '20-szene.js'), "['#hud', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#hud', '#timebar', '#camSeg', '#call', '#pedals', '.ar-fk']");
own['25-welt.js'] = cut(rd(repo, 'steuerung', 'src', 'js', '25-welt.js'), '//', '/* ---------- Halle des Windkanals');
// Boden: Piste mit Anfang und Breite nach Wunsch (uHw: halbe Breite, uMk: Markierungen)
let bo = rd(repo, 'winglets', 'src', 'js', '26-boden.js'); bo = swap(bo, 'const LU = { uX: { value: 0 },', 'const LU = { uX: { value: 0 }, uHw: { value: 22.5 }, uMk: { value: 1 },'); bo = swap(bo, 'uniform float uX; uniform float uNight;', 'uniform float uX; uniform float uHw; uniform float uMk; uniform float uNight;');
bo = swap(bo, 'float rw = 1.0 - smoothstep(22.5 - wz, 22.5 + wz, az), sd = bx(az, 22.5, 30.0, wz);', 'float rx = smoothstep(-40.0 - wx, -40.0 + wx, p.x), rw = (1.0 - smoothstep(uHw - wz, uHw + wz, az)) * rx, sd = bx(az, uHw, uHw + 4.0, wz) * rx;');
bo = swap(bo, 'clamp(mk, 0.0, 1.0) * rw);', 'clamp(mk * smoothstep(14.0, 16.0, p.x) * uMk + uMk * step(0.5, fract(az / 3.6)) * bx(az, 1.8, 20.0, wz) * bx(p.x, -34.0, -4.0, wx), 0.0, 1.0) * rw);');
own['26-boden.js'] = bo; own['30-faeden.js'] = cut(rd(repo, 'winglets', 'src', 'js', '30-stroemung.js'), 'const FL = {', '/* ---------- Schicht') + cut(rd(repo, 'winglets', 'src', 'js', '30-stroemung.js'), '/* ---------- Rauchfäden', '// Rechnet Schicht');
const taf = rd(repo, 'winglets', 'src', 'js', '65-tafeln.js'); own['64-diagramme.js'] = cut(taf, '//', 'function drawSpan(');
// Spitfire aus dem Modell der Flügelformen: Seitenruder beweglich, zwei Kühler für die XIV, Propeller kommt in 40-flotte.js dazu
let sp = cut(rd(repo, 'fluegelformen', 'src', 'js', '30-typen.js'), 'const TY = (() => {', '/* ================= Rutan Long-EZ'); sp = swap(sp, 'function spitfire() {', 'function spitfire(mk) {');
sp = swap(sp, "wing([{ p: [7.8, -0.32, 0], c: 1.05, t: 0.06 }, { p: [7.5, 0.0, 0], c: 1.58, t: 0.08 }].concat(F.map(q => ({ p: [q[1], q[0], 0], c: q[2], t: 0.085 }))), fk, g, { fin: true });", `const HX = 8.47, FS = [{ p: [7.8, -0.32, 0], c: 1.05, t: 0.06 }, { p: [7.5, 0.0, 0], c: 1.58, t: 0.08 }].concat(F.map(q => ({ p: [q[1], q[0], 0], c: q[2], t: 0.085 }))), add = mk > 5 ? 0.24 : 0;
    wing(FS.filter(q => q.p[0] < HX - 0.05).map(q => ({ p: q.p, c: HX - q.p[0], t: q.t * q.c / (HX - q.p[0]) * 0.8 })), fk, g, { fin: true }); const RUD = wing(FS.filter(q => q.p[0] < HX - 0.02).map(q => { const c = q.p[0] + q.c + add * Math.min(1, (1.35 - q.p[1]) * 1.6) - HX + 0.05; return { p: [HX - 0.05, q.p[1], 0], c, t: Math.min(0.2, 0.07 / c) }; }), fk, g, { fin: true, px: HX }); RUD.position.x = -HX;`);
sp = swap(sp, 'if (s > 0) body([[2.75', 'if (s > 0 || mk > 5) body([[2.75'); sp = swap(sp, '{ z: 1.32, nose: false, n: 12,', '{ z: s * 1.32, nose: false, n: 12,');
sp = swap(sp, "const pr = prop(0.36, 0, 1.65, 3, flat('#1c1f22', { roughness: 0.6 }), '0.75,0.62,0.10', g, 1); return { g, props: [pr], dir: 1 };", 'return { g, RUD, skin, fk, prop, flat, body, wing, tube, box, DARK, STEEL };');
own['32-spitfire.js'] = '/* Spitfire aus fluegelformen/src/js/30-typen.js, beim Bauen ausgeschnitten */\n' + sp + 'return { spitfire };\n})();';
const parts = Object.keys(own).sort(), flug = require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js')); new Function(flug);
const wolken = rd(repo, 'gemeinsam', 'volumenwolken.js').replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.PEF = { S, PE, FLEET, FLY, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, run: () => RUN, cur: () => CUR, camera, controls, renderer, scene, LB, lesVal, newFly };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(n => '/* ---- ' + n + ' ---- */\n' + own[n]).join('\n') + dbg + '\n})();'; new Function(js);
let out = rd(here, 'page.html'); for (const [k, v] of [['/*RAHMEN*/', rd(repo, 'gemeinsam', 'rahmen.css')], ['/*BASECSS*/', rd(here, 'base.css')], ['/*RAHMENJS*/', rd(repo, 'gemeinsam', 'rahmen.js')], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) out = swap(out, k, v);
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes');
