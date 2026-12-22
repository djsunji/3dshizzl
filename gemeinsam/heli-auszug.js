// Schneidet das Aussenmodell eines Hubschraubers aus seinen Quellen und verpackt es als Funktion für andere Seiten des Repos.
//   const src = require('gemeinsam/heli-auszug.js')(repo, 'h145', 'makeH145');       // oder 'h125'
//   window.makeH145(THREE, { low })  ->  { ROOT, byId, rotor(phi, zustand), lights(t, an) }
// ROOT: Nase nach +x, y nach oben (0 = Unterkante der Kufen), z nach rechts, Rotormast bei x = 0, Masse in Metern.
// Innere Bauteile (Triebwerke, Getriebe, Leitungen, Hydraulik, Kraftstoff) werden gebaut, weil sich die Teile aufeinander beziehen, und dann entfernt.
// Farben sind linear gerechnet: die Seite braucht renderer.outputEncoding = sRGBEncoding (three r128 bis r151).
const fs = require('fs'), path = require('path');
const ART = {
  h145: { teile: /^(10|20|25|30)-/, weg: ['drive', 'engine', 'hyd', 'fuel', 'fire', 'elec'], behalten: ['exhausts', 'engine-intakes'], ohne: ['frames', 'control-rods', 'afcs-actuators'],
    rotor: 'E.nr = z.nr; E.lift = z.lift; E.coll = z.coll; E.cycX = z.lon; E.cycY = z.lat || 0; setRotor(phi, E, 1); if (FA.rot) FA.rot.rotation.z = phi * 2.1;',
    lights: 'E.volts = on ? 28 : 0; E.sw = { nav: on, strobe: on, beacon: on, land: !!land }; setLights(t);' },
  h125: { teile: /^(10|12|15|20|25|30)-/, weg: ['trans', 'engine', 'inside', 'hyd', 'fuel', 'elec'], behalten: ['exhaust', 'nav-lights', 'beacon', 'landing-lights'], ohne: ['control-rods', 'mixing-unit', 'tail-control'],
    rotor: 'E.nr = z.nr * 3.9; E.coll = z.coll; E.lon = z.lon; E.lat = z.lat || 0; E.cone = -1.5 + 5 * z.lift; E.a1 = -z.lon * 3; E.b1 = 0; E.Tt = 900 * z.lift; setRotor(E, -phi / D2R);',
    lights: 'E.lights = on; E.bat = on; setLights(t, E);' },
};
module.exports = function heliAuszug(repo, ordner, fn) {
  const dir = path.join(repo, ordner, 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), art = ART[ordner];
  const need = (c, w) => { if (!c) throw new Error('Heli-Auszug ' + ordner + ': ' + w + ' nicht gefunden'); };
  need(art, 'Art');
  const g = rd('05-grundlagen.js'), m = 'const root = new T.Group(); scene.add(root);', i = g.indexOf(m); need(i > 0, 'root');
  const files = fs.readdirSync(dir).filter(f => /\.js$/.test(f) && art.teile.test(f)).sort(); need(files.length > 3, 'Teile');
  return `/* ${ordner.toUpperCase()}: Aussenmodell aus ${ordner}/src/js (beim Bauen ausgeschnitten, siehe gemeinsam/heli-auszug.js) */
window.${fn} = function (THREE, opts) {
'use strict';
opts = opts || {};
const T = THREE, TOUCH = !!opts.low, DPR = 1, REDUCED = false, TESTMODE = false, S = { pause: false, blur: true, sel: null };
let dirty = false, scene = new T.Group();
${rd('00-rechnen.js').replace(/if \(typeof module[^\n]*\n?/, '')}
const E = newState();
const root = new T.Group();
${g.slice(i + m.length)}
${files.map(rd).join('\n')}
const WEG = ${JSON.stringify(art.weg)}, BLEIB = ${JSON.stringify(art.behalten)}, OHNE = ${JSON.stringify(art.ohne)};
parts.forEach(p => { if ((WEG.includes(p.grp) && !BLEIB.includes(p.id)) || OHNE.includes(p.id)) { p.g.parent && p.g.parent.remove(p.g); p.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } });
capMeshes.forEach(c => { if (c.parent) c.parent.remove(c); });
fuseAll(root);
root.traverse(o => { if (o.isMesh) { const m = [].concat(o.material)[0]; o.castShadow = !m.transparent && o.visible; o.receiveShadow = false; o.raycast = () => {}; } });
const ROOT = new T.Group(); ROOT.add(root);
return { ROOT, root, byId, MAT,
  rotor(phi, z) { ${art.rotor} },
  lights(t, on, land) { ${art.lights} } };
};
`;
};
