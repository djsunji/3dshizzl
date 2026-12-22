// Schneidet das Aussenmodell der Concorde aus concorde/src/js und verpackt es als Funktion für andere Seiten des Repos.
//   const src = require('gemeinsam/concorde-auszug.js')(repo, 'makeConcorde');
//   window.makeConcorde(THREE, renderer, { srgb, low })  ->  { ROOT, byId, poseGear(k), nose(grad, visier) }
// ROOT: Nase nach +x, y nach oben (0 = Boden unter den Rädern), z nach rechts, Masse in Metern. Fahrwerk eingefahren, Nase und Visier oben.
// Kabine, Cockpit, Systeme und das Innere der Triebwerke fehlen. Farben: für sRGB-Ausgabe; { srgb: false } lässt Farben und Bilder unverändert.
const fs = require('fs'), path = require('path');
module.exports = function concordeAuszug(repo, fn) {
  const dir = path.join(repo, 'concorde', 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), need = (c, w) => { if (!c) throw new Error('Concorde-Auszug: ' + w + ' nicht gefunden'); };
  const g = rd('05-grundlagen.js'), m = 'const root = new T.Group(); scene.add(root);', i = g.indexOf(m), nx = g.match(/^const NX = .*$/m), gr = g.match(/^const GROUND = .*$/m), er = rd('07-flugplatz.js').match(/^let envSeed = .*\nconst erand = .*$/m); need(i > 0 && nx && gr && er, 'root, NX, GROUND oder erand');
  const enc = t => t.split('.convertSRGBToLinear()').join('[SRGB_FN]()').split('T.sRGBEncoding').join('TEXENC');
  return `/* Concorde: Aussenmodell aus concorde/src/js (beim Bauen ausgeschnitten, siehe gemeinsam/concorde-auszug.js) */
window.${fn} = function (THREE, renderer, opts) {
'use strict';
opts = opts || {};
const T = THREE, TOUCH = !!opts.low, DPR = 1, REDUCED = false, TESTMODE = false, S = { pause: false, cut: false, flows: false, sel: null, ovr: '' }, skyNow = '';
const SRGB_FN = opts.srgb === false ? 'clone' : 'convertSRGBToLinear', TEXENC = opts.srgb === false ? T.LinearEncoding : T.sRGBEncoding;
let dirty = false;
const scene = new T.Group();
${rd('00-rechnen.js').replace(/^if \(typeof module[^\n]*\n?/m, '')}
${nx[0]}
${gr[0]}
${er[0]}
const root = new T.Group();
${enc(g.slice(i + m.length))}
${['10-zelle.js', '12-steuerung.js', '17-fahrwerk.js', '20-einlauf.js'].map(f => enc(rd(f))).join('\n')}
setNose({ nose: 0, vis: 0 }); setSurfaces({ elv: [0, 0, 0, 0, 0, 0], rud: 0 }); setGear(0);
['structure'].forEach(k => { if (byId[k]) byId[k].g.visible = false; });
/* dunkle Scheiben im Einlauf und am Ende der Gondeln, wo die Triebwerke sassen */
const ZU = new T.MeshStandardMaterial({ color: 0x0b0d0f, roughness: 0.95, side: T.DoubleSide }), DU = new T.MeshStandardMaterial({ color: 0x4a4744, roughness: 0.5, metalness: 0.7, side: T.DoubleSide });
ENG.z.forEach(z => { const d = new T.Mesh(new T.CircleGeometry(0.62, 32).rotateY(PI / 2), ZU); d.position.set(X(ENG.d), ENG.y, z); root.add(d); const t = new T.Mesh(new T.CylinderGeometry(0.56, 0.62, 1.5, 32, 1, true).rotateZ(PI / 2), DU); t.position.set(X(46.4), ENG.y, z); root.add(t); const e = new T.Mesh(new T.CircleGeometry(0.55, 32).rotateY(PI / 2), ZU); e.position.set(X(46.6), ENG.y, z); root.add(e); });
capMeshes.forEach(c => { if (c.parent) c.parent.remove(c); });
root.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.raycast = () => {}; } });
const ROOT = new T.Group(); ROOT.add(root);
return { ROOT, root, byId, MAT, poseGear(k) { setGear(k); }, nose(a, v) { setNose({ nose: a, vis: v }); } };
};
`;
};
