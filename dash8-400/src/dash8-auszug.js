// Schneidet das Aussenmodell der Dash 8-400 aus den Quellen in js/ (Rumpf, Flügel mit Klappen und Rudern, Leitwerk, Gondeln,
// Fahrwerk, Propeller, Kerntriebwerk, dazu Enteisungsmatten, Sonden, Antennen und Lichter) und verpackt es als Funktion makeDash8(THREE, renderer, opts) für die anderen Seiten des Repos.
// Kabine, Cockpit, Systeme, Vorfeld und Bedienung bleiben weg. Fehlt eine Marke in den Quellen, bricht der Bau ab: dann hier die Marken nachführen.
// Achsen wie im Modell: x nach hinten (0 = Radomspitze), y nach oben (0 = Rumpfmitte), z nach links. Fahrwerk ausgefahren, Klappen null.
const fs = require('fs'), path = require('path');

module.exports = function dash8Auszug(repo) {
  const dir = path.join(repo, 'dash8-400', 'src', 'js');
  const rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const need = (cond, what) => { if (!cond) throw new Error('Dash8-Auszug: ' + what + ' nicht gefunden'); };
  const cut = (s, a, b) => { const i = s.indexOf(a); need(i >= 0, a); const j = b ? s.indexOf(b, i + a.length) : s.length; need(j >= 0, b); return s.slice(i, j); };

  const core = rd('01-core.js');
  // Mathe und die Bodenlage (GY, TILT, gyAt braucht das Fahrwerk), dann Geometrie-Helfer, Werkstoffe und Bauteil-Register
  let helpers = cut(core, '/* ---------- Mathe ---------- */', 'const scene = new T.Scene();') + cut(core, '/* ---------- Geometrie-Helfer ---------- */');
  // Farben: opts.srgb === false lässt Farben und Bilder unverändert (für Seiten, die linear ohne sRGB-Ausgabe rechnen)
  const fix = t => t.split('.convertSRGBToLinear()').join('[SRGB_FN]()').split('T.sRGBEncoding').join('TEXENC');
  need(helpers.includes('.convertSRGBToLinear()'), 'convertSRGBToLinear');
  need(helpers.includes('function comp(d)') && helpers.includes('root.add(c.g)'), 'Bauteil-Register');
  helpers = fix(helpers);
  const parts = ['03-fuselage.js', '04-wing-tail.js', '05-gear-prop.js', '05c-aussenteile.js'].map(f => fix(rd(f)));
  need(parts[1].includes('function foilPt(') && parts[1].includes('const W = {'), 'Flügel W / foilPt');
  need(parts[2].includes('const XP = 11.145') || parts[1].includes('const XP = 11.145'), 'Propellerebene XP');
  return `/* Dash 8-400 aus dash8-400/src/js (beim Bauen ausgeschnitten, siehe dash8-400/src/dash8-auszug.js) */
window.makeDash8 = function (THREE, renderer, opts) {
'use strict';
opts = opts || {};
const T = THREE, PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const LOW = opts.low != null ? !!opts.low : !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches), DPR = Math.min(window.devicePixelRatio || 1, 2), MAXANI = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const SRGB_FN = opts.srgb === false ? 'clone' : 'convertSRGBToLinear', TEXENC = opts.srgb === false ? T.LinearEncoding : T.sRGBEncoding;
const A = { gear: 0 };
const root = new T.Group(), scene = root;
${helpers}
${parts.join('\n')}
return { root, comps, byId, ANIM, W, foilPt, LEN, XP, YP, ZN, PR_R, SB, ST, WINGC };
};
`;
};
