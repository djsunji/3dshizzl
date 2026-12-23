// Schneidet fünf Hubschrauber aus ihren Quellen und gibt die beweglichen Teile des Rotorkopfs heraus (wie gemeinsam/heli-auszug.js, das nur ganze Rotoren stellt).
//   require('./kopf-auszug.js')(repo, 'h145')  ->  Quelltext für  window.KOPF.h145(THREE, { low })  ->  { ROOT, root, byId, parts, K, lights(t, an), heck(phi) }
// K: die Gruppen des Kopfs (Nabe, Blätter, Taumelscheibe, Stangen), gestellt werden sie in js/30-koepfe.js.
// ROOT: Nase nach +x, y nach oben (0 = Boden), z nach rechts, Rotormast bei x = 0, Meter. Farben linear: outputEncoding = sRGBEncoding.
const fs = require('fs'), path = require('path');
const LICHT = 'E.volts = on ? 28 : 0; E.sw = { nav: on, strobe: on, beacon: on, land: false }; setLights(t);';
const ART = {
  'schweizer-300c': { teile: /^(10|15|20|25|27|30)-/, weg: ['engine', 'inside', 'ign', 'fuel', 'oil', 'elec'], behalten: ['tanks', 'nav-lights', 'beacon', 'crankcase', 'cylinders', 'heads', 'rocker-covers', 'accessory-case', 'sump'], ohne: ['lag-dampers', 'rotor-disc', 'airflow', 'gas'],
    K: '{ hub: rotorSpin, BL, swTilt, swRot, swSlide, links: LINKS, blade: BLADEB, scis }', lights: '', heck: 'setTail(phi * 6, 0.12);' },
  r44: { teile: /^(10|20|25|30)-/, weg: ['drive', 'engine', 'hyd', 'fuel', 'elec'], behalten: ['exhaust', 'nav-lights', 'strobe', 'landing-lights', 'antennas'], ohne: ['control-rods', 'tail-control-rod', 'governor', 'frame'],
    K: '{ mastSpin, hubSpin, hubTeeter, bladeSpin, bladeTeeter, blades, grips, swStat, links, tubes, TUBEP, tubeY: KY(1.98), SWY }', lights: 'E.master = E.lights = on; setLights(t);', heck: 'trSpin.rotation.z = trSlide.rotation.z = phi * 5.8;' },
  h125: { teile: /^(10|12|15|20|25|30)-/, weg: ['trans', 'engine', 'inside', 'hyd', 'fuel', 'elec'], behalten: ['exhaust', 'nav-lights', 'beacon', 'landing-lights'], ohne: ['control-rods', 'mixing-unit', 'tail-control'],
    K: '{ MOV, HORN, SWR, SWY, HAZ, RB }', lights: 'E.lights = on; E.bat = on; setLights(t, E);', heck: 'MOV.tail.forEach(g => { g.rotation.z = phi * 5.3; });' },
  h145: { teile: /^(10|20|25|30)-/, weg: ['drive', 'engine', 'hyd', 'fuel', 'fire', 'elec'], behalten: ['exhausts', 'engine-intakes'], ohne: ['frames', 'control-rods', 'afcs-actuators'],
    // der biegsame Blatthals bleibt ein eigenes Netz, damit er sich in 30-koepfe.js biegen und verdrehen kann
    neu: [['b.feather.add(new T.Mesh(neck, MAT.blade));', '{ const n = new T.Mesh(neck.clone(), MAT.blade); n.userData.keep = true; b.spin.add(n); (SPIN.necks = SPIN.necks || []).push(n); }']],
    K: '{ SPIN, SW, HUB }', lights: LICHT, heck: 'FA.rot.rotation.z = phi * 5;' },
  'uh-60': { teile: /^(10|20|25|30)-/, weg: ['drive', 'engine', 'hyd', 'fuel', 'fire', 'elec'], behalten: ['exhausts', 'engine-intakes'], ohne: ['frames', 'control-rods', 'afcs-actuators', 'mixing-unit', 'stabilator-actuators'],
    K: '{ SPIN, SW, HUB, HORN }', lights: LICHT, heck: 'FA.rot.rotation.z = phi * 4.6;' },
};
module.exports = function kopfAuszug(repo, ordner) {
  const dir = path.join(repo, ordner, 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), art = ART[ordner];
  const need = (c, w) => { if (!c) throw new Error('Kopf-Auszug ' + ordner + ': ' + w + ' nicht gefunden'); };
  need(art, 'Art');
  const g = rd('05-grundlagen.js'), m = 'const root = new T.Group(); scene.add(root);', i = g.indexOf(m); need(i > 0, 'root');
  const files = fs.readdirSync(dir).filter(f => /\.js$/.test(f) && art.teile.test(f)).sort(); need(files.length > 3, 'Teile');
  let code = files.map(rd).join('\n'); for (const [a, b] of art.neu || []) { need(code.includes(a), a); code = code.replace(a, () => b); }
  return `/* ${ordner}: aus ${ordner}/src/js beim Bauen ausgeschnitten, siehe rotorkoepfe/src/kopf-auszug.js */
(window.KOPF = window.KOPF || {})['${ordner}'] = function (THREE, opts) {
'use strict';
opts = opts || {};
const T = THREE, TOUCH = !!opts.low, DPR = 1, REDUCED = false, TESTMODE = false, S = { pause: false, blur: true, sel: null };
let dirty = false, scene = new T.Group();
${rd('00-rechnen.js').replace(/if \(typeof module[^\n]*\n?/, '')}
const E = newState();
const root = new T.Group();
${g.slice(i + m.length)}
${code}
const WEG = ${JSON.stringify(art.weg)}, BLEIB = ${JSON.stringify(art.behalten)}, OHNE = ${JSON.stringify(art.ohne)};
parts.forEach(p => { if ((WEG.includes(p.grp) && !BLEIB.includes(p.id)) || OHNE.includes(p.id)) { p.g.parent && p.g.parent.remove(p.g); p.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); p.weg = true; } });
if (typeof capMeshes !== 'undefined') (Array.isArray(capMeshes) ? capMeshes : Object.values(capMeshes).flat()).forEach(c => { if (c.parent) c.parent.remove(c); });
fuseAll(root);
root.traverse(o => { if (o.isMesh) { const m = [].concat(o.material)[0]; o.castShadow = !m.transparent && o.visible; o.receiveShadow = false; o.raycast = () => {}; } });
const ROOT = new T.Group(); ROOT.add(root);
return { ROOT, root, byId, parts: parts.filter(p => !p.weg), MAT, K: ${art.K},
  lights(t, on) { ${art.lights} }, heck(phi) { ${art.heck} } };
};
`;
};
