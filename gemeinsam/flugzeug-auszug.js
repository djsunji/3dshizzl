// Schneidet das Aussenmodell eines Flugzeugs aus seinen Quellen und verpackt es als Funktion für andere Seiten des Repos.
// Geht für alle Flugzeugseiten, deren src/js/01-core.js die Marken «Mathe», «const scene = new T.Scene();» und «Geometrie-Helfer»
// hat und deren Aussenteile in 02- bis 05-Dateien liegen: b747-8, b777-9, b787-9, a350-900, a380, b737-200, dash8-400.
//   const src = require('gemeinsam/flugzeug-auszug.js')(repo, 'b777-9', 'makeB7779');
//   window.makeB7779(THREE, renderer, { srgb, low })  ->  { ROOT, root, comps, byId, ENG, poseGear, ANIM, setPivot, W, HT, spin, len, name }
// (ANIM + setPivot stellen Ruder und Klappen, W und HT sind die Grundrisse von Flügel und Höhenleitwerk)
// Das Fahrwerk ist eingefahren (Reiseflug); poseGear(1) fährt es aus, wo die Quelle poseGear hat.
// ROOT: Nase nach +x, y nach oben, Rumpfmitte bei y = 0, Radomspitze bei x = 0 (das Flugzeug liegt also bei x < 0).
// Kabine, Cockpit, Systeme, Vorfeld und Bedienung bleiben weg. Fehlt eine Marke in den Quellen, bricht der Bau ab.
// Farben: wie die Flugzeugseiten für sRGB-Ausgabe (nach linear gerechnet); { srgb: false } lässt Farben und Bilder unverändert.
const fs = require('fs'), path = require('path');

module.exports = function flugzeugAuszug(repo, ordner, fn) {
  const dir = path.join(repo, ordner, 'src', 'js');
  const rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const need = (cond, what) => { if (!cond) throw new Error('Flugzeug-Auszug ' + ordner + ': ' + what + ' nicht gefunden'); };
  const cut = (s, a, b) => { const i = s.indexOf(a); need(i >= 0, a); const j = b ? s.indexOf(b, i + a.length) : s.length; need(j >= 0, b); return s.slice(i, j); };
  const core = rd('01-core.js');
  const helpers = cut(core, '/* ---------- Mathe ---------- */', 'const scene = new T.Scene();') + cut(core, '/* ---------- Geometrie-Helfer ---------- */');
  // Aussenteile: 02- bis 05-Dateien ohne Umgebung, Cockpit, Kabine und Systeme
  const teile = fs.readdirSync(dir).filter(f => /^0[2-5][a-z]?-.*\.js$/.test(f) && !/env|zurich|cockpit|interior|system|display|avionik/.test(f)).sort();
  need(teile.some(f => /fuselage/.test(f)), 'Rumpf (0x-fuselage.js)');
  // Fahrwerk einfahren: wo die Quelle kein poseGear hat, kommt der Teil aus ihrer Bedienung
  let einfahren = '', vorher = '';
  if (ordner === 'dash8-400') {
    const app = rd('07-app.js'), a = cut(app, '/* Fahrwerk und Türen */', '/* im Flug');
    einfahren = '{\n' + a + 'setPivot(ANIM.gearN, A.gear * NG.up);\n}';
    vorher = 'const A = { gear: 1 };   // Zustand der Bedienung, soweit die Gelenke des Fahrwerks ihn lesen';
  }
  const enc = t => t.split('.convertSRGBToLinear()').join('[SRGB_FN]()').split('T.sRGBEncoding').join('TEXENC');
  // Triebwerks-Bausätze neben der Seite (z. B. b777-9/ge9x-geo.js, window.buildGE9X): kommen mit in den Auszug, damit die Seite sie findet
  const kits = fs.readdirSync(path.join(repo, ordner)).filter(f => /-geo\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(repo, ordner, f), 'utf8')).join('\n');
  const kopf = (fs.readFileSync(path.join(repo, ordner, 'src', 'build.sh'), 'utf8').match(/echo '\/\* ([^*]+?),/) || [])[1] || ordner;
  return `/* ${kopf}: Aussenmodell aus ${ordner}/src/js (beim Bauen ausgeschnitten, siehe gemeinsam/flugzeug-auszug.js) */
window.${fn} = function (THREE, renderer, opts) {
'use strict';
opts = opts || {};
const T = THREE, PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const LOW = opts.low != null ? !!opts.low : !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches), DPR = Math.min(window.devicePixelRatio || 1, 2), MAXANI = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const SRGB_FN = opts.srgb === false ? 'clone' : 'convertSRGBToLinear', TEXENC = opts.srgb === false ? T.LinearEncoding : T.sRGBEncoding;
const nf = (v, d) => v.toFixed(d || 0).replace('.', ',');
let shadowDirty = false, dirty = false;
const root = new T.Group(), scene = root;
${vorher}
${kits}
${enc(helpers)}
${teile.map(f => enc(rd(f))).join('\n')}
if (typeof poseGear === 'function') poseGear(0);
${einfahren}
root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; } });
const ROOT = new T.Group(); root.rotation.y = PI; ROOT.add(root);
/* Selbstdrehung: Fans und Propeller drehen im Flug von allein (Winkel aus der Uhr bei jedem Bild).
   Aus mit opts.spin === false und sobald die Seite selbst spin(a) aufruft. */
const spinSet = a => {
  if (typeof ENG !== 'undefined') ENG.forEach(E => (E.SPIN || []).forEach(o => { o.g.rotation.x = -(o.spool === 1 ? a : a * 2.3); }));
  if (typeof ANIM !== 'undefined' && ANIM.props) ANIM.props.forEach(p => { p.hub.rotation.x = -a * 0.5; });
};
let spinAuto = opts.spin !== false;
(() => {
  if (!spinAuto) return;
  let hook = null;
  if (typeof ENG !== 'undefined') ENG.forEach(E => (E.SPIN || []).forEach(o => { if (!hook) o.g.traverse(m => { if (!hook && m.isMesh) hook = m; }); }));
  if (!hook && typeof ANIM !== 'undefined' && ANIM.props) ANIM.props.forEach(p => { if (!hook) p.hub.traverse(m => { if (!hook && m.isMesh) hook = m; }); });
  if (!hook) return;
  const before = hook.onBeforeRender;
  let sa = 0, st = 0;   // Schritt je Bild höchstens 0,16 rad, sonst scheinen die Schaufeln stillzustehen oder rückwärts zu drehen
  hook.onBeforeRender = function () { if (spinAuto) { const now = performance.now(); if (now - st > 4) { sa += Math.min(0.16, Math.max(0, now - st) / 1000 * 9); st = now; } spinSet(sa); } return before.apply(this, arguments); };
})();
return {
  ROOT, root, comps, byId, ENG: typeof ENG !== 'undefined' ? ENG : [], name: ${JSON.stringify(kopf)}, len: typeof LOA !== 'undefined' ? LOA : typeof LEN !== 'undefined' ? LEN : null,
  poseGear: typeof poseGear === 'function' ? poseGear : null,
  ANIM: typeof ANIM !== 'undefined' ? ANIM : null, setPivot: typeof setPivot === 'function' ? setPivot : null, W: typeof W !== 'undefined' ? W : null, HT: typeof HT !== 'undefined' ? HT : null,
  spin(a) { spinAuto = false; spinSet(a); },
};
};
`;
};
