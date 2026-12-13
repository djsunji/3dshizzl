// Schneidet Dejans Cessna-172-Modell (cessna-172/src/js) für den Propeller aus und verpackt es als Funktion
// makeC172(THREE). Gebaut werden Rumpf, Flügel, Leitwerk, Fahrwerk, Propeller und Kabine (Brett, Hörner, Sitze);
// Motor und Systeme bleiben weg. Dazu kommen die Lagen der sechs Instrumente (GP) aus 30-systeme.js.
// Fehlt eine Marke in den Cessna-Dateien, bricht der Bau ab: dann hier die Marken nachführen.
const fs = require('fs'), path = require('path');

module.exports = function c172Auszug(dir) {
  const rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const need = (cond, what) => { if (!cond) throw new Error('C172-Auszug: ' + what + ' nicht gefunden'); };
  const cut = (s, a, b) => { const i = s.indexOf(a); need(i >= 0, a); const j = b ? s.indexOf(b, i + a.length) : s.length; need(j >= 0, b); return s.slice(i, j); };
  const r00 = rd('00-rechnen.js'), r05 = rd('05-grundlagen.js'), r10 = rd('10-zelle.js'), r30 = rd('30-systeme.js');
  const basics = cut(r00, 'const PI = Math.PI', '/* ---------- Motor');
  const stance = cut(r05, 'const WHEEL = ', '/* Umgebung für Metallreflexe');
  let rest = cut(r05, 'const root = new T.Group(); scene.add(root);');
  rest = rest.replace('const root = new T.Group(); scene.add(root);', 'const root = new T.Group();');
  const gp = cut(r30, 'const Wp = ', 'const BUS = ');
  return `/* Cessna 172 aus cessna-172/src/js (beim Bauen ausgeschnitten, siehe src/c172-auszug.js) */
function makeC172(THREE) {
'use strict';
const T = THREE;
${basics}
${stance}
${rest}
${r10}
${gp}
return { root, MAT, foilY, PROPX, propSpin, rod, WHEEL, SKIN, CSKIN, PANEL, GP, parts, byId, setSurfaces, wingPt, fusHalf, wall, postF, Wp, STANCE, GROUND, lin, M, paint, sweep, rline, revolve, loft };
}
`;
};
