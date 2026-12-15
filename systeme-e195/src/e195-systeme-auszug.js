// Schneidet Dejans E195-E2 aus e195-e2/index.html MIT allen Systemen (Hydraulik, Fahrwerk, Elektrik, Treibstoff, Feuer, APU,
// dazu Kabine und Struktur) und verpackt sie als Funktion makeE195Systeme(THREE, renderer).
// Gleiches Vorgehen wie der frühere Kabinen-Auszug der Druckkabine; gibt zusätzlich Flügel, Leitwerk, Triebwerkslage, RAT und Hilfen zurück.
// Fehlt eine Marke in der E195-Seite, bricht der Bau ab: dann hier die Marken nachführen.
const fs = require('fs');

module.exports = function e195SystemeAuszug(e195Html) {
  const s = fs.readFileSync(e195Html, 'utf8');
  const need = (cond, what) => { if (!cond) throw new Error('E195-Systeme-Auszug: ' + what + ' nicht gefunden'); };
  const cut = (a, b, mitB) => {
    const i = s.indexOf(a); need(i >= 0, a);
    const j = s.indexOf(b, i + a.length); need(j >= 0, b);
    if (!mitB) return s.slice(i, j);
    const k = s.indexOf('\n', j); return s.slice(i, k < 0 ? s.length : k + 1);
  };
  const line = start => { const i = s.indexOf(start); need(i >= 0, start); const k = s.indexOf('\n', i); return s.slice(i, k) + '\n'; };

  const helpers = cut('const T=THREE,D2R', 'const reduce=', true);
  const materials = cut('/* ---------------- materials', '/* ---------------- groups');
  let groups = cut('/* ---------------- groups', '/* ---------------- math helpers');
  need(groups.includes('scene.add(ROOT);') && groups.includes('scene.add(G.dims);'), 'scene.add in groups');
  groups = groups.replace('scene.add(ROOT);', '').replace('scene.add(G.dims);', '');
  const geom = cut('/* ---------------- math helpers', '/* ================= PRINCIPLES OF FLIGHT');
  // Bau mit Struktur, Kabine, Frachträumen und allen Systemen; ohne Masse und Beschriftungen
  const build = cut('/* ================= BUILD', '/* ---- dimensions ---- */') + '\n}\n';
  const surf = cut('/* control-surface registration */', 'mkTex();', true);
  const glow = line('function glow(') + line('function beam(');
  const ease = line('const ease=');

  return `/* E195-E2 mit allen Systemen aus e195-e2/index.html (beim Bauen ausgeschnitten, siehe src/e195-systeme-auszug.js) */
window.makeE195Systeme = function (THREE, renderer) {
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
return { rat, ratProp, apuDoor, W, H, VS, wm, XL, YE, ZE, boxAt, cyl, sysMat, volMat, ROOT, G, st, surfs, gearM, gearN, ngDoors, braces, FLAPS, M, S_, allMats, skinMats, decalMats, lineMat, winGlowMat, OX, P, pickables, fTop, fBot, fYm, fHw, zAt, fpt, tAtY, fnorm, surfFrame, doorsArr, XCB, XAB, FLY, CFY };
};
`;
};
