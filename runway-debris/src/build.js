// Baut runway-debris/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Landschaft, Wolken und Flughafen aus
// ../../startschub, den Flammen- und Rauchvolumen aus ../../triebwerksstart, der Concorde und der A321neo aus ihren Quellen und den
// Skripten in js/. Aufruf: node runway-debris/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8').replace(/\n$/, '');
const cut = (s, a) => { const i = s.indexOf(a); if (i < 0) throw new Error('Marke fehlt: ' + a); return s.slice(i); };
const once = (f, s, a, b) => { if (s.split(a).length !== 2) throw new Error(`${f}: Stelle nicht genau einmal da: ${a}`); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), noMod = s => s.replace(/\nif \(typeof module[^\n]*\n?$/, '\n').replace(/\nif \(typeof module[^\n]*/g, '');
// Landschaft, Belag und Wolken von startschub/ für dieses Modell angepasst: [Datei, [[alt, neu], …]], jede Stelle genau einmal
const FEIN = {
  '20-szene.js': [
    // Farben und Dunst feiner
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
    // die Piste ist 4200 m lang statt 2800 m: ebenes Gelände, Gras und waldfreie Fläche länger
    ["x > 3400 ? x - 3400 : 0", "x > 4800 ? x - 4800 : 0"], ["x > 2600 || x < -1500 ? corr", "x > 4000 || x < -1500 ? corr"],
    ["x > -1400 && x < 3300", "x > -1400 && x < 4700"], ["x > -1600 && x < 4400", "x > -1600 && x < 5800"], ["smoothstep(3250.0, 3380.0, p.x)", "smoothstep(4650.0, 4780.0, p.x)"]],
  '25-wolken.js': [["{ renderer, uniforms: VOLU,", "{ renderer, uniforms: VOLU, density: 0.018, noise: 0.0024,"]],
};
const fein = (f, s) => (FEIN[f] || []).reduce((t, [a, b]) => once(f, t, a, b), s);
// Flugplatzgras auch in der ersten Pistenhälfte (falsches Vorzeichen in älteren Ständen von startschub/)
const gras = s => s.replace('smoothstep(-1300.0, -1180.0, -p.x)', 'smoothstep(1180.0, 1300.0, -p.x)');
const list = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, noMod(fs.readFileSync(path.join(here, 'js', f), 'utf8'))]);
for (const f of ['20-szene.js', '25-wolken.js', '35-flughafen.js']) list.push([f, gras(fein(f, noMod(rd('startschub', 'src', 'js', f)))) + '\n']);
{ // Vorderseiten statt Rückseiten: die Kästen reichen hier in den Boden
  let s = cut(rd('triebwerksstart', 'src', 'js', '35-flammen.js'), 'const VOLS = [];'); s = s.slice(0, s.indexOf('const VF = {')); s = once('35-flammen.js', s, 'T.BackSide', 'T.FrontSide'); list.push(['31b-rauch.js', once('35-flammen.js', s, 'k = d * 3.4 * st', 'k = d * 7.0 * st') + '\n']); }
{ // Löschfahrzeug samt den Hilfen dazu aus feuerwehr/, in einer eigenen Hülle; LT.bake fasst feste Teile zusammen
  const w = rd('feuerwehr', 'src', 'js', '20-szene.js'), pick = (a, b) => { const i = w.indexOf(a), j = w.indexOf(b, i); if (i < 0 || j < 0) throw new Error('feuerwehr/20-szene.js: ' + a); return w.slice(i, j); };
  let f = rd('feuerwehr', 'src', 'js', '26-fahrzeug.js'); f = f.replace(/\nconst TRUCKS =[^\n]*/, ''); if (!/function mkTruck/.test(f)) throw new Error('feuerwehr/26-fahrzeug.js: mkTruck fehlt');
  list.push(['32-loeschfahrzeug.js', "const LT = (() => { const LAND = new T.Group(), glowT = TXR.glow;\n" + pick('const mStd =', 'function mesh(') + pick('function canvasTex', '// Breiter Pfeil') + f + '\nreturn { LAND, bake, merge, mkTruck, blink }; })();\n']); }
list.sort((a, b) => a[0] < b[0] ? -1 : 1);
const vol = noMod(rd('gemeinsam', 'volumenwolken.js') + '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + list.map(f => '/* ---- ' + f[0] + ' ---- */\n' + f[1]).join('\n') + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo); new Function(a321);
// Concorde: zusätzlich Fahrwerk (Räder, die sich drehen) und Flügelform für den Tank 5
const con = once('concorde-auszug.js', require(path.join(repo, 'gemeinsam', 'concorde-auszug.js'))(repo, 'makeConcorde'), 'return { ROOT, root, byId, MAT,', 'return { ROOT, root, byId, MAT, GEAR, wingY,'); new Function(con);
const out = page.replace('/*RAHMEN*/', () => rd('gemeinsam', 'rahmen.css')).replace('/*BASECSS*/', () => fs.readFileSync(path.join(here, 'base.css'), 'utf8').replace(/\n$/, ''))
  .replace('/*RAHMENJS*/', () => rd('gemeinsam', 'rahmen.js')).replace('/*A321*/', () => a321).replace('/*CONCORDE*/', () => con).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('runway-debris/index.html', Buffer.byteLength(out), 'Bytes');
