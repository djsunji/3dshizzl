// E195-E2 für die Vereisung: nimmt den Auszug des Flugprofils (../../flugprofil/src/e195-auszug.js) und passt ihn an.
// Diese Seite rechnet wie Dejans E195-Seite mit sRGB-Ausgabe: Farben und Texturen bleiben darum wie im Original.
// Zusätzlich gibt makeE195 die Flächen W (Flügel), H (Höhenleitwerk), die Lage der Triebwerke und die Hilfen zurück,
// damit das Eis genau auf die Vorderkanten und die Einlauflippen gelegt werden kann.
const fs = require('fs'), path = require('path');
module.exports = function (repo) {
  const html = path.join(repo, 'e195-e2', 'index.html');
  let s = require(path.join(repo, 'flugprofil', 'src', 'e195-auszug.js'))(html);
  const need = (c, w) => { if (!c) throw new Error('E195-Auszug Vereisung: ' + w); };
  need(s.includes('const col=h=>new T.Color(h);'), 'col()');
  s = s.replace('const col=h=>new T.Color(h);', 'const col=h=>new T.Color(h).convertSRGBToLinear();');
  // Texturen wieder als sRGB (im Flugprofil entfernt)
  s = s.replace(/new T\.CanvasTexture\(([^)]*)\)/g, (m, a) => `(t=>{t.encoding=T.sRGBEncoding;return t;})(new T.CanvasTexture(${a}))`);
  const ret = 'return { ROOT, G, st, surfs, gearM, gearN, ngDoors, braces, FLAPS, M, allMats, OX, P };';
  need(s.includes(ret), 'return');
  s = s.replace(ret, 'return { ROOT, G, st, surfs, gearM, gearN, ngDoors, braces, FLAPS, M, allMats, OX, P, W, H, wm, ZE, YE, XL, WY0, WDH, HY0, HDH };');
  return s;
};
