// Schneidet das Aussenmodell der Diamond DA42 (da42/src/js) samt Kabine, Fahrwerk und Propellern für andere Seiten aus und verpackt
// es als Funktion makeDA42(THREE) -> { ROOT, root, byId, setGear, setSurfaces, spin(a) }. Nase +x, y nach oben, Räder auf y = 0, Meter.
// Motoren, Kraftstoff und Bordnetz bleiben weg. Fehlt eine Marke in den Quellen, bricht der Bau ab: dann hier nachführen.
const fs = require('fs'), path = require('path');
module.exports = function da42Auszug(repo) {
  const rd = f => fs.readFileSync(path.join(repo, 'da42', 'src', 'js', f), 'utf8');
  const need = (c, w) => { if (!c) throw new Error('DA42-Auszug: ' + w + ' nicht gefunden'); };
  const cut = (s, a, b) => { const i = s.indexOf(a); need(i >= 0, a); const j = b ? s.indexOf(b, i + a.length) : s.length; need(j >= 0, b); return s.slice(i, j); };
  const r00 = rd('00-rechnen.js'), r05 = rd('05-grundlagen.js'), r20 = rd('20-antrieb.js');
  const mathe = r00.split('\n').filter(l => /^const (PI = |clamp|lerp|sstep|tab)\b/.test(l) || /^function (clamp|lerp|sstep|tab)\b/.test(l)).join('\n'); need(/PI/.test(mathe), 'PI');
  let basis = cut(r05, 'const root = new T.Group(); scene.add(root);'); basis = basis.replace('scene.add(root);', '');
  // Propeller: nur Blattform, Blätter und Spinner
  const prop = cut(r20, 'const PRP = ', 'const PINA = ') + cut(r20, "MAT.blade = ", 'const ENGS = ') + cut(r20, 'const bladeC = ', 'const blurTex = ');
  const spinner = cut(r20, 'spin.add(mesh(revolve(', 'for (let k = 0; k < PRP.n; k++)');
  return `/* Diamond DA42 aus da42/src/js (beim Bauen ausgeschnitten, siehe da42/src/da42-auszug.js) */
function makeDA42(THREE) {
'use strict';
const T = THREE;
${mathe}
${basis}
${rd('10-zelle.js')}
${prop}
const P_PROP = part('propellers', 'prop'), SPINS = [];
[-1, 1].forEach(s => { const pr = new T.Group(), spin = new T.Group(); pr.position.set(HUB.x, HUB.y, s * HUB.z); P_PROP.g.add(pr); pr.add(spin); SPINS.push(spin);
  ${spinner}
  for (let k = 0; k < PRP.n; k++) { const arm = new T.Group(); arm.rotation.x = k * TAU / 3; const piv = new T.Group(); piv.rotation.y = 12 * D2R; arm.add(piv); piv.add(mesh(G_BL, MAT.blade), mesh(G_BT, MAT.tipp)); spin.add(arm); } });
setSurfaces({ flap: 0, ail: 0, elev: 0, rud: 0, canopy: 0, door: 0, lev: [0, 0], sel: ['ON', 'ON'] });
return { ROOT: root, root, byId, MAT, setGear, setSurfaces, spin: a => SPINS.forEach((g, i) => { g.rotation.x = a + i; }) };
}
`;
};
