// Schneidet das Aussenmodell des PC-12 (mit Sitzen und Verkleidung hinter den Fenstern) aus pc-12/src/js und verpackt es als Funktion.
//   window.makePC12(THREE, { low })  ->  { ROOT, byId, door(k), gear(k), flaps(grad) }
// ROOT: Nase nach +x (Haubenspitze bei x = 6.4), y nach oben (0 = Boden unter den Rädern), z nach rechts, Masse in Metern. Propeller in Segelstellung.
const fs = require('fs'), path = require('path');
module.exports = function (repo) {
  const dir = path.join(repo, 'pc-12', 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), g = rd('05-grundlagen.js');
  const m = 'const root = new T.Group(); scene.add(root);', i = g.indexOf(m), nx = g.indexOf('const V3 = '), ne = g.indexOf('/* Umgebung für Reflexe'), rnd = rd('07-flugplatz.js').match(/^let envSeed = .*\nconst erand = .*$/m), noisy = rd('07-flugplatz.js').match(/^function noisy.*$/m);
  if (i < 0 || nx < 0 || ne < nx || !rnd || !noisy) throw new Error('PC-12-Auszug: Marke nicht gefunden');
  return `/* PC-12: Aussenmodell aus pc-12/src/js (beim Bauen ausgeschnitten, siehe survival/src/pc12-auszug.js) */
window.makePC12 = function (THREE, opts) {
'use strict';
const T = THREE, TOUCH = !!(opts && opts.low), DPR = 1, REDUCED = false, TESTMODE = false, S = { pause: false, cut: false, flows: false, sel: null, ovr: '', slow: 1, sharp: true };
let dirty = false; const scene = new T.Group();
${rd('00-rechnen.js').replace(/^if \(typeof module[^\n]*\n?/m, '')}
const E = newState();
${rnd[0]}
${noisy[0]}
${fs.readFileSync(path.join(repo, 'gemeinsam', 'glasmensch.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?/, '\n')}
${g.slice(nx, ne)}
const root = new T.Group();
const V = V3;
${g.slice(i + m.length).replace(/^const V = V3;.*$/m, '')}
${['10-zelle.js', '12-fluegel.js', '15-innen.js', '17-fahrwerk.js', '20-propeller.js'].map(rd).join('\n')}
Object.assign(E, { gear: 0, door: 0, cdoor: 0, flap: 40, pax: 0, cargo: 0 }); E.e.beta = 80; E.e.np = 0;
setSurfaces(E); setGear(E); setInside(E); setProp(E, 0);
for (const id of ['passengers', 'pilot', 'baggage', 'displays', 'gear-actuators', 'pitch-mechanism', 'propeller-hub', 'propeller-deice', 'structure']) { const p = byId[id]; if (p) { p.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); p.g.parent.remove(p.g); } }
root.traverse(o => { if (o.isSprite) o.visible = false; });
capMeshes.forEach(c => { if (c.parent) c.parent.remove(c); });
fuseAll(root);
root.traverse(o => { if (o.isMesh) { o.raycast = () => {}; o.castShadow = o.receiveShadow = false; } });
for (const id of ['fuselage', 'cowling', 'wings', 'winglets', 'fin', 'stabiliser', 'flaps', 'propeller-blades', 'spinner', 'passenger-door', 'rudder', 'elevators']) if (byId[id]) byId[id].g.traverse(o => { if (o.isMesh) o.castShadow = true; });
for (const id of ['fuselage', 'cowling', 'wings', 'fin', 'stabiliser']) byId[id].g.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
const ROOT = new T.Group(); ROOT.add(root);
return { ROOT, root, byId, door(k) { E.door = k; setDoors(E); }, gear(k) { E.gear = k; setGear(E); }, flaps(d) { E.flap = d; setSurfaces(E); } };
};
`;
};
