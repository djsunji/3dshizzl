// Schneidet das Aussenmodell der E195-E2 aus e195-e2/index.html (Dejans Modell in ATPLReady-Bemalung) und
// verpackt es als Funktion makeE195(THREE, renderer). Gebaut wird nur die Aussenhaut mit Steuerflächen, Türen,
// Fahrwerk, Lichtern, Antennen und Triebwerken; Kabine und Systeme bleiben weg.
// Fehlt eine Marke in der E195-Seite, bricht der Bau ab: dann hier die Marken nachführen.
const fs = require('fs');

// opts.srgb: Farben und Bilder wie im Original in sRGB lassen (für Seiten mit sRGB-Ausgabe, z. B. startstrecken)
module.exports = function e195Auszug(e195Html, opts) {
  const srgb = !!(opts && opts.srgb);
  const s = fs.readFileSync(e195Html, 'utf8');
  const need = (cond, what) => { if (!cond) throw new Error('E195-Auszug: ' + what + ' nicht gefunden'); };
  // Text von der Marke a bis vor die Marke b (b ausgeschlossen); mitB: bis Zeilenende von b
  const cut = (a, b, mitB) => {
    const i = s.indexOf(a); need(i >= 0, a);
    const j = s.indexOf(b, i + a.length); need(j >= 0, b);
    if (!mitB) return s.slice(i, j);
    const k = s.indexOf('\n', j); return s.slice(i, k < 0 ? s.length : k + 1);
  };
  const line = start => { const i = s.indexOf(start); need(i >= 0, start); const k = s.indexOf('\n', i); return s.slice(i, k) + '\n'; };

  let helpers = cut('const T=THREE,D2R', 'const reduce=', true);
  // Farben ohne Umrechnung: die Flugprofil-Seite rechnet linear ohne sRGB-Ausgabe
  need(helpers.includes('const col=h=>new T.Color(h).convertSRGBToLinear();'), 'col()');
  if (!srgb) helpers = helpers.replace('const col=h=>new T.Color(h).convertSRGBToLinear();', 'const col=h=>new T.Color(h);');
  const materials = cut('/* ---------------- materials', '/* ---------------- groups');
  let groups = cut('/* ---------------- groups', '/* ---------------- math helpers');
  need(groups.includes('scene.add(ROOT);') && groups.includes('scene.add(G.dims);'), 'scene.add in groups');
  groups = groups.replace('scene.add(ROOT);', '').replace('scene.add(G.dims);', '');
  let geom = cut('/* ---------------- math helpers', '/* ================= PRINCIPLES OF FLIGHT');
  if (!srgb) geom = geom.split('t.encoding=T.sRGBEncoding;').join('');
  // Bau bis vor «structure»: Haut, Flügel, Leitwerk, Türen, Triebwerke, Fahrwerk, Lichter, Antennen
  const build = cut('/* ================= BUILD', '/* ---- structure ---- */') + '\n}\n';
  const surf = cut('/* control-surface registration */', 'mkTex();', true);
  const glow = line('function glow(') + line('function beam(');
  const ease = line('const ease=');

  return `/* E195-E2 aus e195-e2/index.html (beim Bauen ausgeschnitten, siehe src/e195-auszug.js) */
window.makeE195 = function (THREE, renderer) {
'use strict';
${helpers}
${materials}
${groups}
${geom}
${build}
${surf}
${glow}
${ease}
build();
return { ROOT, G, st, surfs, gearM, gearN, ngDoors, braces, FLAPS, M, allMats, OX, P };
};
`;
};
