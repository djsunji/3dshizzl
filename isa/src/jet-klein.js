// Schneidet Rumpf, Flügel, Leitwerk und Ruder (ohne Fahrwerk, Triebwerke und Systeme) aus u-2a/src/js oder concorde/src/js und
// verpackt sie als Funktion für die Luftsäule: window.makeU2A(THREE) → { root } (Nase nach +x, y nach oben, Meter, z nach rechts).
//   require('./jet-klein.js')(repo, 'u-2a', 'makeU2A')
// Farben: für lineare Ausgabe ohne sRGB. Fehlt eine Marke in den Quellen, bricht der Bau ab: dann hier die Marken nachführen.
const fs = require('fs'), path = require('path');
module.exports = function jetKlein(repo, ordner, fn) {
  const dir = path.join(repo, ordner, 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const need = (c, w) => { if (!c) throw new Error('Jet klein ' + ordner + ': ' + w + ' nicht gefunden'); };
  const g = rd('05-grundlagen.js'), a = g.search(/^const (NX|V3) = /m), b = g.search(/^\/\* Umgebung /m), m = 'const root = new T.Group(); scene.add(root);', c = g.indexOf(m); need(a > 0 && b > a && c > b, 'NX, Umgebung oder root');
  const rnd = rd('07-flugplatz.js').match(/^let envSeed = .*\nconst erand = .*$/m); need(rnd, 'erand');
  const files = fs.readdirSync(dir).filter(f => /^1[02]-.*\.js$/.test(f)).sort(); need(files.length === 2, 'Teile 10 und 12');
  const enc = t => t.split('.convertSRGBToLinear()').join('.clone()').split('T.sRGBEncoding').join('T.LinearEncoding');
  return `/* ${ordner}: Aussenmodell aus ${ordner}/src/js (beim Bauen ausgeschnitten, siehe isa/src/jet-klein.js) */
window.${fn} = function (THREE) {
'use strict';
const T = THREE, TOUCH = true, DPR = 1, REDUCED = false, TESTMODE = false, S = { pause: false, cut: false, flows: false, sel: null, ovr: '' }, skyNow = '';
let dirty = false;
const scene = new T.Group();
${rd('00-rechnen.js').replace(/^if \(typeof module[^\n]*\n?/m, '')}
${g.slice(a, b)}
${rnd[0]}
const root = new T.Group();
${enc(g.slice(c + m.length))}
${files.map(f => enc(rd(f))).join('\n')}
root.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.raycast = () => {}; } });
capMeshes.forEach(q => { if (q.parent) q.parent.remove(q); });
return { root };
};
`;
};
