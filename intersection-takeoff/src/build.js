// Baut intersection-takeoff/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Landschaft, Wolken, Flughafen und
// Startrechnung aus ../../startschub, den Rauchvolumen aus ../../triebwerksstart, der A321neo und der A350-900 aus ihren Quellen und den
// Skripten in js/. Aufruf: node intersection-takeoff/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8').replace(/\n$/, '');
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i + 1) : s.length; if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), noMod = s => s.replace(/\nif \(typeof module[^\n]*\n?$/, '\n').replace(/\nif \(typeof module !== 'undefined' && typeof RT[^\n]*/, '');
// Landschaft, Belag und Wolken von startschub/ für dieses Modell feiner abgestimmt: [Datei, [[alt, neu], …]], jede Stelle genau einmal
const FEIN = {
  '20-szene.js': [
    ["vec3 grass = vec3(0.40, 0.56, 0.24)", "vec3 grass = vec3(0.37, 0.52, 0.24)"],
    ["hedge * 0.85);", "hedge * 0.85 * (1.0 - smoothstep(1.5, 6.0, px)));"],
    ["  // Licht\n  vec3 N", "  c = mix(vec3(dot(c, vec3(0.30, 0.59, 0.11))), c, 0.80) * vec3(1.01, 1.0, 0.99);   // gedämpfte Naturfarben\n  // Licht\n  vec3 N"],
    ["hor: '#cfdfec'", "hor: '#dbe6ee'"], ["fog: '#b4cbe2', fogD: 0.0000085", "fog: '#c3d3e2', fogD: 0.000042"], ["fogD: 0.000012", "fogD: 0.000035"],
    ["speck('#4a4d52', () => { const v = rr(50, 98) | 0; return `rgba(${v},${v},${v + 3},.5)`; }, 26000)", "speck('#4b4a48', () => { const v = rr(48, 100) | 0; return `rgba(${v},${v},${v - 2},.5)`; }, 30000)"],
    ["x.fillRect(rnd() * w, y, rr(20, 140), rr(1, 3)); } })", "x.fillRect(rnd() * w, y, rr(20, 140), rr(1, 3)); } x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, w, 0); [[0, 0], [0.3, 0.8], [0.6, 0.8], [1, 0]].forEach(([s, a]) => g.addColorStop(s, `rgba(0,0,0,${a})`)); x.fillStyle = g; x.fillRect(0, 0, w, h); })"],
    ["[[RW.thr + 400, RW.thr + 1150, 1], [L - 1150, L - 400, -1]]", "[[RW.thr + 120, RW.thr + 1500, 1], [L - 1500, L - 120, -1]]"],
    ["sh: flat(0x6d6f70, 2, { map: TXR.conc })", "sh: flat(0xc4c0b8, 2, { map: TXR.asph })"],
    ["white: flat(0xd9d7d0, 5, { roughness: 0.85 })", "white: flat(0xd9d7d0, 5, { roughness: 0.85, transparent: true, opacity: 0.86, depthWrite: false })"],
    ["0.42, 0.33 + rnd() * 0.12)", "0.30, 0.30 + rnd() * 0.10)"], ["0.45, 0.36 + rnd() * 0.13)", "0.31, 0.33 + rnd() * 0.11)"], ["mS(0x4c6d2e,", "mS(0x4f6440,"],
    ["loc.position.set(RW.resa + 70, 0, 0)", "loc.position.set(RW.resa + 260, 0, 0)"],
    // Flugplatzgras auch in der ersten Pistenhälfte (im Original mit falschem Vorzeichen: Äcker bis an die Piste)
    ["smoothstep(-1300.0, -1180.0, -p.x)", "smoothstep(1180.0, 1300.0, -p.x)"],
    // Einmündungen: hintere Kante am Beginn der Strecken, gelbe Linie bis zum Anfang der Kurve, keine Wendefläche
    ["sg(q, x, TZ, x, -RW.H - 1, 0.16);", "sg(q, x, TZ, x, -IS.RL, 0.18);"], ["q = []; q.push(0, -H, 60, -H, 45, -H - 22, 0, -H - 22); g.add(quads(q, RM.rwy, 1 / 24));", ""]],
  '25-wolken.js': [["{ renderer, uniforms: VOLU,", "{ renderer, uniforms: VOLU, density: 0.018, noise: 0.0024,"]],
};
const fein = (f, s) => (FEIN[f] || []).reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw new Error(`${f}: Stelle nicht genau einmal da: ${a}`); return t.replace(a, () => b); }, s);
// Lage der Rollwege aus js/10-basis.js statt der festen Liste
const TWL = '[-40, RT.RWY.B, RT.RWY.C, 1500, RW.L + 40]', twx = (s, n) => { if (s.split(TWL).length !== n + 1) throw new Error('Rollwege: Liste nicht ' + n + '-mal da'); return s.split(TWL).join('TWX'); };
const list = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, noMod(fs.readFileSync(path.join(here, 'js', f), 'utf8'))]);
for (const [f, n] of [['20-szene.js', 3], ['25-wolken.js', 0], ['35-flughafen.js', 1], ['36-vergleich.js', 0]]) list.push([f, twx(fein(f, noMod(rd('startschub', 'src', 'js', f))), n) + '\n']);
list.push(['05-rechnen.js', noMod(require('./start.js')(repo)) + '\n'], ['31b-rauch.js', /* Vorderseiten statt Rückseiten: die Kästen reichen hier in den Boden */ cut(rd('triebwerksstart', 'src', 'js', '35-flammen.js'), 'const VOLS = [];', 'const VF = {').replace('T.BackSide', 'T.FrontSide').replace('k = d * 3.4 * st', 'k = d * 7.0 * st')]);
list.sort((a, b) => a[0] < b[0] ? -1 : 1);
const vol = noMod(rd('gemeinsam', 'volumenwolken.js') + '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + list.map(f => '/* ---- ' + f[0] + ' ---- */\n' + f[1]).join('\n') + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }); new Function(a321);
const a350 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'a350-900', 'makeA350'); new Function(a350);
const out = page.replace('/*RAHMEN*/', () => rd('gemeinsam', 'rahmen.css')).replace('/*BASECSS*/', () => fs.readFileSync(path.join(here, 'base.css'), 'utf8').replace(/\n$/, ''))
  .replace('/*RAHMENJS*/', () => rd('gemeinsam', 'rahmen.js')).replace('/*A321*/', () => a321).replace('/*A350*/', () => a350).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('intersection-takeoff/index.html', Buffer.byteLength(out), 'Bytes');
