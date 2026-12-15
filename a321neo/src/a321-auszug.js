// Schneidet das Aussenmodell des A321neo aus den Quellen in js/ (Rumpf, Flügel, Leitwerk, Fahrwerk, Triebwerksgondeln in der
// Lackierung «Horizont») und verpackt es als Funktion makeA321(THREE, renderer, opts) für die anderen Seiten des Repos.
// Cockpit, Kabine und Systeme bleiben weg. Fehlt eine Marke in den Quellen, bricht der Bau ab: dann hier die Marken nachführen.
const fs = require('fs'), path = require('path');

// a321Auszug(repo, { kabine: true }) nimmt zusätzlich Cockpit, Kabine, Frachträume und Systeme mit und heisst dann makeA321Kabine.
module.exports = function a321Auszug(repo, o) {
  o = o || {};
  const dir = path.join(repo, 'a321neo', 'src', 'js');
  const rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const need = (cond, what) => { if (!cond) throw new Error('A321-Auszug: ' + what + ' nicht gefunden'); };
  const cut = (s, a, b) => { const i = s.indexOf(a); need(i >= 0, a); const j = b ? s.indexOf(b, i + a.length) : s.length; need(j >= 0, b); return s.slice(i, j); };

  const core = rd('01-core.js');
  let helpers = cut(core, '/* ---------- Mathe ---------- */', 'const scene = new T.Scene();') + cut(core, '/* ---------- Geometrie-Helfer ---------- */');
  const leap = fs.readFileSync(path.join(repo, 'a321neo', 'leap1a-geo.js'), 'utf8');
  need(leap.includes('window.buildLEAP1A = function (DPR) {') && leap.includes('const T = window.THREE;'), 'buildLEAP1A');
  const leapFn = leap.replace('window.buildLEAP1A = function (DPR) {', 'const buildLEAP1A = function (DPR) {').replace('const T = window.THREE;', '');
  let eng = rd('05-engines.js'); need(eng.includes('window.buildLEAP1A(DPR)'), 'window.buildLEAP1A(DPR)');
  eng = eng.replace('window.buildLEAP1A(DPR)', 'buildLEAP1A(DPR)');
  const anim = fs.readFileSync(path.join(repo, 'a321neo', 'src', 'aussen-anim.js'), 'utf8');

  // { auslassventil: false } lässt den Kasten des Auslassventils weg (die Druckkabine baut dort ihr eigenes Ventil mit Klappen)
  const OFVBOX = 'U.push(rbox(0.5, 0.3, 0.06, 0.02, ov[0], ov[1], ov[2]));';
  if (o.kabine) need(rd('07-systems.js').includes(OFVBOX), 'Auslassventil');
  const sys = f => f === '07-systems.js' && o.auslassventil === false ? rd(f).replace(OFVBOX, '') : rd(f);
  const innen = o.kabine ? ['05b-displays.js', '05c-cockpit-kit.js', '05d-cockpit-panels.js', '05e-cockpit-build.js', '06-interior.js', '07-systems.js', '07b-avionik.js'].map(f => sys(f).split('T.sRGBEncoding').join('TEXENC')).join('\n') : '';
  // Farben: opts.srgb === false lässt Farben und Bilder unverändert (für Seiten, die linear ohne sRGB-Ausgabe rechnen)
  const fix = t => { need(t.includes('.convertSRGBToLinear()'), 'convertSRGBToLinear'); return t.split('.convertSRGBToLinear()').join('[SRGB_FN]()').split('T.sRGBEncoding').join('TEXENC'); };
  helpers = fix(helpers);

  // Mit Kabine und Systemen: jedes Rohr merkt sich Bauteil und Stützpunkte, damit Seiten Punkte darauf fliessen lassen können (API.tubes)
  const TUBES = "const TUBELOG = []; { const tube0 = tube; tube = function (pts, r, o) { let id = null; try { id = c ? c.id : null; } catch (e) {} TUBELOG.push({ id, r, pts: pts.map(p => p.isVector3 ? p.clone() : V(p[0], p[1], p[2])) }); return tube0(pts, r, o); }; }";
  return `/* A321neo aus a321neo/src/js (beim Bauen ausgeschnitten, siehe a321neo/src/a321-auszug.js) */
window.${o.kabine ? 'makeA321Kabine' : 'makeA321'} = function (THREE, renderer, opts) {
const KABINE = ${o.kabine ? 'true' : 'false'};
'use strict';
opts = opts || {};
const T = THREE, PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const LOW = opts.low != null ? !!opts.low : !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches), DPR = Math.min(window.devicePixelRatio || 1, 2), MAXANI = Math.min(8, renderer.capabilities.getMaxAnisotropy());
let shadowDirty = false, dirty = false;
const SRGB_FN = opts.srgb === false ? 'clone' : 'convertSRGBToLinear', TEXENC = opts.srgb === false ? T.LinearEncoding : T.sRGBEncoding;
const root = new T.Group(), scene = root;
${helpers}
${o.kabine ? TUBES : ''}
${rd('01c-livery.js')}
${rd('02-fuselage.js').split('T.sRGBEncoding').join('TEXENC')}
${rd('03-wing-tail.js').split('T.sRGBEncoding').join('TEXENC')}
${rd('04-gear.js')}
${fix(leapFn)}
${eng.split('T.sRGBEncoding').join('TEXENC')}
${innen}
${anim}
${o.kabine ? fs.readFileSync(path.join(repo, 'a321neo', 'src', 'kabine-anim.js'), 'utf8') : ''}
return API;
};
`;
};
