// Schneidet das Aussenmodell der Boeing 777-9 aus den Quellen in js/ (Rumpf, Flügel mit Winglets, Leitwerk, Fahrwerk, GE9X mit
// Gondeln, Lackierung «Horizont») und verpackt es als Funktion makeB777_9(THREE, renderer, opts) für die anderen Seiten des Repos.
// Gleich gebaut wie a321neo/src/a321-auszug.js. Cockpit, Kabine, Systeme und Bühne bleiben weg.
// Fehlt eine Marke in den Quellen, bricht der Bau ab: dann hier die Marken nachführen.
// Rückgabe: { root, ENG (je { side, SPIN: [{ g, spool }] }), poseGear(k: 1 aus, 0 ein), comps, byId, LEN, GEARX }.
// Achsen wie in b777-9: x von der Nase (0) nach hinten, y nach oben, z zur Seite; Nase zeigt nach −x.
// opts: { srgb: false } für Seiten ohne sRGB-Ausgabe (Farben und Bilder unverändert), { low: true } für gröbere Netze.
const fs = require('fs'), path = require('path');

module.exports = function b777Auszug(repo) {
  const dir = path.join(repo, 'b777-9', 'src', 'js');
  const rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const need = (cond, what) => { if (!cond) throw new Error('777-9-Auszug: ' + what + ' nicht gefunden'); };
  const cut = (s, a, b) => { const i = s.indexOf(a); need(i >= 0, a); const j = b ? s.indexOf(b, i + a.length) : s.length; need(j >= 0, b); return s.slice(i, j); };
  const core = rd('01-core.js');
  const helpers = cut(core, '/* ---------- Mathe ---------- */', 'const scene = new T.Scene();') + cut(core, '/* ---------- Geometrie-Helfer ---------- */');
  // Farben: mit opts.srgb === false bleiben Farben und Bilder, wie sie sind
  const fix = t => t.split('.convertSRGBToLinear()').join('[SRGB_FN]()').split('T.sRGBEncoding').join('TEXENC');
  need(helpers.includes('.convertSRGBToLinear()'), 'convertSRGBToLinear');
  const gear = rd('04-gear.js'); need(gear.includes('function poseGear(k)'), 'poseGear');
  const eng = rd('05-engines.js'); need(eng.includes('const ENG = [];'), 'ENG');
  return `/* Boeing 777-9 aus b777-9/src/js (beim Bauen ausgeschnitten, siehe b777-9/src/b777-auszug.js) */
window.makeB777_9 = function (THREE, renderer, opts) {
'use strict';
opts = opts || {};
const T = THREE, PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const LOW = opts.low != null ? !!opts.low : !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches), DPR = Math.min(window.devicePixelRatio || 1, 2), MAXANI = Math.min(8, renderer.capabilities.getMaxAnisotropy());
let shadowDirty = false, dirty = false;
const SRGB_FN = opts.srgb === false ? 'clone' : 'convertSRGBToLinear', TEXENC = opts.srgb === false ? T.LinearEncoding : T.sRGBEncoding;
const root = new T.Group(), scene = root;
${fix(helpers)}
${fix(rd('02-fuselage.js'))}
${fix(rd('03-wing-tail.js'))}
${fix(gear)}
${fix(eng)}
return { root, ENG, poseGear, comps, byId, LEN, GEARX };
};
`;
};
