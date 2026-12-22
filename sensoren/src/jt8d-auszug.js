// Schneidet das Modell des JT8D (Boeing 737-200) aus jt8d/src/js und verpackt es als Funktion für andere Seiten:
//   window.makeJT8D(THREE, renderer) -> { root, comps, byId, SPIN }
// root: Achse x nach hinten, y nach oben, Masse in Metern, s = 0 am vorderen Flansch. comps[].mats mit userData.clip lassen sich mit clippingPlanes aufschneiden.
// Bühne, Bedienung und Lektionen bleiben weg. Fehlt eine Marke in den Quellen, bricht der Bau ab.
const fs = require('fs'), path = require('path');
module.exports = function jt8dAuszug(repo) {
  const dir = path.join(repo, 'jt8d', 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), core = rd('00-core.js'), A = '/* ---------- Mathe-Helfer ---------- */', i = core.indexOf(A); if (i < 0) throw new Error('JT8D-Auszug: ' + A + ' nicht gefunden');
  const teile = fs.readdirSync(dir).filter(f => /^[1-4]\d-.*\.js$/.test(f)).sort(); if (!teile.includes('40-systems.js')) throw new Error('JT8D-Auszug: 40-systems.js nicht gefunden');
  return `/* Pratt & Whitney JT8D aus jt8d/src/js (beim Bauen ausgeschnitten, siehe sensoren/src/jt8d-auszug.js) */
window.makeJT8D = function (THREE, renderer) {
'use strict';
const T = THREE, TAU = Math.PI * 2, PI = Math.PI, H2R = PI / 6, DPR = Math.min(window.devicePixelRatio || 1, 2);
const root = new T.Group(), scene = root;
${core.slice(i)}
${teile.map(rd).join('\n')}
return { root, comps, byId, SPIN };
};
`;
};
