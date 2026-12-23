// Schneidet das Aussenmodell der U-2A (mit Pilot und Cockpit) aus u-2a/src/js und verpackt es als Funktion für andere Seiten des Repos.
//   const src = require('u-2a/src/u2a-auszug.js')(repo);
//   window.makeU2A(THREE, { low })  ->  { ROOT, root, byId, bend(b), surfaces({ ail, elev, rud, gust }) }
// ROOT: Nase nach +x, y nach oben (0 = Boden unter den Rädern), z nach rechts, Bugspitze bei x = 7.2, Masse in Metern, Farben für sRGB-Ausgabe.
// Das Fahrwerk ist eingefahren. bend(b): Hub der Flügelspitzen in Metern (0.9 im Reiseflug). Triebwerk, Tanks, Leitungen und Bodengerät fehlen.
const fs = require('fs'), path = require('path');
module.exports = function u2aAuszug(repo) {
  const dir = path.join(repo, 'u-2a', 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const need = (c, w) => { if (!c) throw new Error('U-2A-Auszug: ' + w + ' nicht gefunden'); return c; };
  // Durchsichtiger Pilot (gemeinsam/glasmensch.js): nur mitnehmen, wenn das Cockpit ihn braucht
  const glas = rd('15-cockpit.js').includes('makeGlasmensch(') ? fs.readFileSync(path.join(repo, 'gemeinsam', 'glasmensch.js'), 'utf8') : '';
  const g = rd('05-grundlagen.js'), m = 'const root = new T.Group(); scene.add(root);', i = g.indexOf(m), k0 = g.indexOf('/* Koordinaten: x nach vorn'), k1 = g.indexOf('/* Umgebung für Metallreflexe'); need(i > 0 && k0 > 0 && k1 > k0, 'Marken in 05-grundlagen');
  const rnd = need(rd('07-flugplatz.js').match(/^let envSeed = .*\nconst erand = .*$/m), 'erand');
  return `/* U-2A: Aussenmodell aus u-2a/src/js (beim Bauen ausgeschnitten, siehe u-2a/src/u2a-auszug.js) */
window.makeU2A = function (THREE, opts) {
'use strict';
opts = opts || {};
const T = THREE, TOUCH = !!opts.low, DPR = 1, REDUCED = false, TESTMODE = false, S = { pause: false, cut: false, flows: false, sel: null, ovr: '' };
let dirty = false;
const scene = new T.Group();
${rd('00-rechnen.js').replace(/^if \(typeof module[^\n]*\n?/m, '')}
const E = newState(); E.fly = true; E.gear = E.gearTo = 0; E.pogo = 0; E.scene = 'air';
${g.slice(k0, k1)}
${rnd[0]}
const root = new T.Group();
${g.slice(i + m.length)}
${['10-zelle.js', '12-fluegel.js'].map(rd).join('\n')}
${glas}
${['15-cockpit.js', '17-fahrwerk.js'].map(rd).join('\n')}
setCockpit(E); setGear(E, 0);
const WEG = ['structure', 'intake-ducts', 'tail-joint', 'pogos'];
parts.forEach(p => { if (WEG.includes(p.id)) { p.g.parent && p.g.parent.remove(p.g); p.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } });
capMeshes.forEach(c => { if (c.parent) c.parent.remove(c); });
/* dunkle Scheiben im Einlauf und im Strahlrohr, wo das Triebwerk sass */
const ZU = new T.MeshStandardMaterial({ color: 0x0b0d0f, roughness: 0.95, side: T.DoubleSide, envMapIntensity: 0 });
[-1, 1].forEach(s => { const d = new T.Mesh(new T.CircleGeometry(1, 28).rotateY(PI / 2), ZU); d.scale.set(1, 0.42, 0.145); d.position.set(X(INL + 0.12), 1.62, s * 0.74); root.add(d); });
{ const d = new T.Mesh(new T.CircleGeometry(0.27, 28).rotateY(PI / 2), ZU); d.position.set(X(14.9), ENG.y, 0); root.add(d); }
fuseAll(root);
/* Biegung ohne die Teile, die hier fehlen */
byId.wings.g.children.slice().forEach(m => { if (!m.isMesh || m.isInstancedMesh) return; m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1); m.updateMatrix(); SOFT.push({ p: m.geometry.attributes.position, y: Float32Array.from({ length: m.geometry.attributes.position.count }, (_, i) => m.geometry.attributes.position.getY(i)) }); m.frustumCulled = false; });
root.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.raycast = () => {}; } });
const ROOT = new T.Group(); ROOT.add(root);
const surfaces = z => { ['ail', 'elev', 'rud', 'gust', 'flap', 'sbk'].forEach(k => { if (z[k] !== undefined) E[k] = z[k]; }); const b = BEND; setSurfaces(E); setBend(b); };
surfaces({}); setBend(0.9);
return { ROOT, root, byId, MAT, bend: setBend, surfaces };
};
`;
};
