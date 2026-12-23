// Schneidet das Aussenmodell der F/A-18C (fa-18c/) oder der F-22A (f-22/) aus src/js und verpackt es als Funktion für andere Seiten des Repos.
//   const src = require('gemeinsam/jet-auszug.js')(repo, 'fa-18c', 'makeFA18C');
//   window.makeFA18C(THREE, { srgb, low, fest })  ->  { ROOT, byId, gear(k), surfaces(z), nozzle(p), lamps }
// ROOT: Nase nach +x, y nach oben (0 = Boden unter den Rädern), z nach rechts, Bugspitze bei x = 9.6, Masse in Metern.
// gear(k): 0 = eingefahren, 1 = ausgefahren. surfaces({ lef, tef, ail, stab, rud, sbk }): Ausschläge in Grad (ail, stab und rud als [links, rechts]).
// nozzle(p): Düsenöffnung in Prozent. lamps: Orte der Aussenlichter [Art, x, y, z] im Koordinatensystem von ROOT; die Leuchten zeichnet die Seite selbst.
// Innere Bauteile (Triebwerke, Tanks, Leitungen, Geräte) werden gebaut, weil sich die Teile aufeinander beziehen, und dann entfernt.
// Rumpf, Flügel, Leitwerk, Düsen und Lasten sind je Material zu einem Körper zusammengefasst ({ fest: false } lässt sie einzeln, dann wirkt auch nozzle).
// Farben: für sRGB-Ausgabe (nach linear gerechnet); { srgb: false } lässt Farben und Bilder unverändert.
const fs = require('fs'), path = require('path');
const ART = {
  'fa-18c': { teile: /^(10|12|15|17|25|30)-/, weg: ['engine', 'fuel', 'hyd', 'elec', 'avio'], behalten: ['nozzles'], ohne: ['structure', 'position-lights', 'landing-light', 'side-consoles', 'throttles', 'rudder-pedals', 'stick'] },
  // F-22A: Rahmen gleich, Bugspitze bei x = 10.4. surfaces({ lef, fla, ail, stab, rud }); die Düsen stehen still, die Schächte sind zu.
  'f-22': { teile: /^(10|12|15|17|25|30)-/, weg: ['engine', 'fuel', 'hyd', 'elec', 'avio'], behalten: ['nozzles'], ohne: ['structure', 'position-lights', 'landing-light', 'side-consoles', 'throttles', 'rudder-pedals', 'stick', 'external-tanks', 'medium-range-missiles', 'short-range-missiles'] },
};
module.exports = function jetAuszug(repo, ordner, fn) {
  const dir = path.join(repo, ordner, 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), art = ART[ordner];
  const need = (c, w) => { if (!c) throw new Error('Jet-Auszug ' + ordner + ': ' + w + ' nicht gefunden'); };
  need(art, 'Art');
  const g = rd('05-grundlagen.js'), m = 'const root = new T.Group(); scene.add(root);', i = g.indexOf(m), nx = g.match(/^const NX = .*$/m), gr = g.match(/^const GROUND = .*$/m); need(i > 0 && nx && gr, 'root, NX oder GROUND');
  const rnd = rd('07-flugplatz.js').match(/^let envSeed = .*\nconst erand = .*$/m); need(rnd, 'erand');
  const files = fs.readdirSync(dir).filter(f => /\.js$/.test(f) && art.teile.test(f)).sort(); need(files.length > 4, 'Teile');
  const f22 = ordner === 'f-22', klapp = f22 ? '' : '.concat(FOLDG[0], FOLDG[1])', flaechen = f22 ? "['lef', 'fla', 'ail', 'stab', 'rud']" : "['lef', 'tef', 'ail', 'stab', 'rud', 'sbk']";
  const enc = t => t.split('.convertSRGBToLinear()').join('[SRGB_FN]()').split('T.sRGBEncoding').join('TEXENC');
  return `/* ${ordner.toUpperCase()}: Aussenmodell aus ${ordner}/src/js (beim Bauen ausgeschnitten, siehe gemeinsam/jet-auszug.js) */
window.${fn} = function (THREE, opts) {
'use strict';
opts = opts || {};
const T = THREE, TOUCH = !!opts.low, DPR = 1, REDUCED = false, TESTMODE = false, S = { pause: false, cut: false, flows: false, sel: null, ovr: '' }, skyNow = '';
const SRGB_FN = opts.srgb === false ? 'clone' : 'convertSRGBToLinear', TEXENC = opts.srgb === false ? T.LinearEncoding : T.sRGBEncoding;
let dirty = false;
const scene = new T.Group();
${rd('00-rechnen.js').replace(/^if \(typeof module[^\n]*\n?/m, '')}
const E = newState();
${nx[0]}
${gr[0]}
${rnd[0]}
${fs.readFileSync(path.join(repo, 'gemeinsam', 'glasmensch.js'), 'utf8')}
const root = new T.Group();
${enc(g.slice(i + m.length))}
${files.map(f => enc(rd(f)).replace('makeGlasmensch(T, { linear: true', 'makeGlasmensch(T, { linear: opts.srgb !== false')).join('\n')}
setSurfaces(E, 0); setGear(0); setEngines(E, 0);
/* Orte der Aussenlichter, bevor die Leuchten wegfallen */
const lamps = []; root.updateMatrixWorld(true);
byId['position-lights'].g.traverse(o => { if (o.isMesh) { const p = o.getWorldPosition(new T.Vector3()), c = o.material.color; lamps.push([Math.abs(p.z) > 0.8 && p.y > 3 ? (Math.min(c.g, c.b) > 0.6 ? 'white' : 'beacon') : p.z < 0 ? 'red' : 'green', p.x, p.y, p.z]); } });
const WEG = ${JSON.stringify(art.weg)}, BLEIB = ${JSON.stringify(art.behalten)}, OHNE = ${JSON.stringify(art.ohne)};
parts.forEach(p => { if ((WEG.includes(p.grp) && !BLEIB.includes(p.id)) || OHNE.includes(p.id)) { p.gone = true; [p.g]${klapp}.forEach(q => { if (q === p.g || partOf(q) === p) { q.parent && q.parent.remove(q); q.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } }); } });
capMeshes.forEach(c => { if (c.parent) c.parent.remove(c); });
root.traverse(o => { if (o.isSprite) o.visible = false; });
/* dunkle Scheiben im Einlaufkanal und in der Düse, wo das Triebwerk sass */
const ZU = new T.MeshStandardMaterial({ color: 0x0b0d0f, roughness: 0.95, side: T.DoubleSide, envMapIntensity: 0 });
[-1, 1].forEach(s => { [[EX0 + 0.02, 0.36, 'intake-ducts'], [EX0 - ${f22 ? 3.3 : 'NOZX'} + 0.05, ${f22 ? 0.36 : 0.41}, 'nozzles']].forEach(q => { const d = new T.Mesh(new T.CircleGeometry(q[1], 32).rotateY(PI / 2), ZU); d.position.set(q[0], ENG.y, s * ENG.z); byId[q[2]].g.add(d); }); });
fuseAll(root);
if (opts.fest !== false) festmachen();
/* Alles ausser Fahrwerk und Rudern je Material zu einem Körper: wenige Zeichenaufrufe, auch mit Bildern */
function festmachen() {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), m4 = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3();
  parts.forEach(p => { if (p.gone || ['ctl', 'gear'].includes(p.grp)) return; const list = []; p.g.traverse(o => list.push(o));
    list.forEach(o => { if (!o.isMesh || o.userData.glas || o.isInstancedMesh || o.children.length || !o.visible || (Array.isArray(o.material) && o.material.length > 1)) return; const mat = [].concat(o.material)[0], k = mat.uuid + o.renderOrder; if (!by.has(k)) by.set(k, { mat, ro: o.renderOrder, l: [] }); by.get(k).l.push(o); }); });
  by.forEach(q => {
    const pos = [], nor = [], uv = [], idx = []; let off = 0;
    q.l.forEach(o => {
      const g = o.geometry; if (!g.attributes.normal) g.computeVertexNormals(); m4.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m4); const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); }
      const n = g.index ? g.index.count : P.count, flip = m4.determinant() < 0, G = g.groups.length ? g.groups : [{ start: 0, count: n }];   // Flächen ohne Gruppe (Öffnung im Cockpitdeck) werden nicht gezeichnet
      G.forEach(w => { for (let i = w.start; i < Math.min(n, w.start + w.count); i += 3) { const a = [0, 1, 2].map(j => (g.index ? g.index.getX(i + j) : i + j) + off); if (flip) a.reverse(); idx.push(a[0], a[1], a[2]); } });
      off += P.count; o.parent.remove(o); g.dispose();
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new T.Mesh(g, q.mat); m.renderOrder = q.ro; root.add(m);
  });
}
root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.raycast = () => {}; } });
const ROOT = new T.Group(); ROOT.add(root);
return { ROOT, root, byId, MAT, lamps, gear(k) { setGear(k); },
  surfaces(z) { ${flaechen}.forEach(k => { if (z[k] !== undefined) E[k] = z[k]; }); setSurfaces(E, 0); },
  nozzle(p) { E.e.forEach(e => { e.noz = p; }); setEngines(E, 0); } };
};
`;
};
