// Baut rejected-takeoff/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Landschaft, Wolken, Flughafen und Startrechnung
// aus ../../startschub, dem aufgeschnittenen Rad mit Bremse aus ../../fahrwerk, den Rauchvolumen aus ../../triebwerksstart, der A321neo aus
// ../../a321neo und den Skripten in js/. Aufruf: node rejected-takeoff/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8').replace(/\n$/, '');
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i + 1) : s.length; if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), noMod = s => s.replace(/\nif \(typeof module[^\n]*\n?$/, '\n').replace(/\nif \(typeof module !== 'undefined'\) var RT[^\n]*/, '');
/* Das Rad aus fahrwerk/ in eigenem Bereich: dort gelten andere Namen (S, C, M, R, mesh, group …) */
function rad() {
  const sz = rd('fahrwerk', 'src', 'js', '20-szene.js'), bt = rd('fahrwerk', 'src', 'js', '28-bauteile.js'), w = rd('fahrwerk', 'src', 'js', '30-rad.js');
  return `const WHEEL = (() => {
const S = { mat: 'carbon' }, R = { B: { worn: RJ.HB.worn } }, FONT = '"Inter", system-ui, sans-serif';
${cut(sz, 'const lin = c =>', '// Rohr entlang von Punkten')}
${cut(sz, 'function canvasTex(', 'const FONT')}
${cut(bt, 'const MATS = {', '/* Boden: weicher Schatten */')}
${cut(bt, '/* ---------- Schnitt mit Ebenen')}
${cut(w, 'const WR = {')}
return { makeWheel, setBrake, heatCols, cutSet, glow, thermoCss, WR, flow, way };
})();`;
}
const list = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, noMod(fs.readFileSync(path.join(here, 'js', f), 'utf8'))]);
for (const f of ['05-rechnen.js', '20-szene.js', '25-wolken.js', '35-flughafen.js', '36-vergleich.js']) list.push([f, noMod(rd('startschub', 'src', 'js', f)) + '\n']);
list.push(['31-rad.js', rad()], ['31b-rauch.js', /* Vorderseiten statt Rückseiten: die Kästen reichen hier in den Boden */ cut(rd('triebwerksstart', 'src', 'js', '35-flammen.js'), 'const VOLS = [];', 'const VF = {').replace('T.BackSide', 'T.FrontSide')]);
list.sort((a, b) => a[0] < b[0] ? -1 : 1);
const vol = noMod(rd('gemeinsam', 'volumenwolken.js') + '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + list.map(f => '/* ---- ' + f[0] + ' ---- */\n' + f[1]).join('\n') + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }); new Function(a321);
const out = page.replace('/*RAHMEN*/', () => rd('gemeinsam', 'rahmen.css')).replace('/*BASECSS*/', () => fs.readFileSync(path.join(here, 'base.css'), 'utf8').replace(/\n$/, ''))
  .replace('/*RAHMENJS*/', () => rd('gemeinsam', 'rahmen.js')).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('rejected-takeoff/index.html', Buffer.byteLength(out), 'Bytes');
