// Schneidet die C-130H (c-130/) oder die SR-71A (sr-71/) aus src/js und verpackt sie als Funktion für diese Seite, nach dem Muster von gemeinsam/jet-auszug.js.
//   require('./auszug.js')(repo, 'c-130', 'makeC130')  ->  Quelltext: window.makeC130(THREE, { low }) -> { ROOT, byId, MAT, NX, topAt, halfAt, spin, haut, innen }
// ROOT: Nase nach +x, y nach oben (0 = Boden unter den Rädern), z nach rechts, d = Abstand von der Bugspitze nach hinten, x = NX − d, Meter.
// haut / innen: Gruppen mit den zusammengefassten Körpern aussen und im Cockpit. spin(rad) dreht die Propeller. Die alten Figuren (Teil «crew») fallen weg, die Seite setzt gläserne ein.
const fs = require('fs'), path = require('path');
const ART = {
  'c-130': { teile: /^(10|12|15|17|20|25)-/, weg: ['engine'], behalten: ['nacelles', 'exhaust', 'air-inlet'], ohne: ['structure', 'crew'] },
  'sr-71': { teile: /^(10|12|15|17|20|25)-/, weg: ['engine'], behalten: ['ejector-nozzles'], ohne: ['structure', 'crew', 'drag-chute'] },
};
module.exports = function auszug(repo, ordner, fn) {
  const dir = path.join(repo, ordner, 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), art = ART[ordner], c130 = ordner === 'c-130';
  const need = (c, w) => { if (!c) throw new Error('Auszug ' + ordner + ': ' + w + ' nicht gefunden'); };
  need(art, 'Art');
  const g = rd('05-grundlagen.js'), m = 'const root = new T.Group(); scene.add(root);', i = g.indexOf(m), nx = g.match(/^const NX = .*$/m), gr = g.match(/^const GROUND = .*$/m), fo = g.match(/^function faceOut\(g\).*$/m); need(i > 0 && nx && gr, 'root, NX oder GROUND');
  const rnd = rd('07-flugplatz.js').match(/^let envSeed = .*\nconst erand = .*$/m), noi = rd('07-flugplatz.js').match(/^function noisy\(.*$/m); need(rnd, 'erand');
  const files = fs.readdirSync(dir).filter(f => /\.js$/.test(f) && art.teile.test(f)).sort(); need(files.length > 5, 'Teile');
  let tafel = '';
  if (c130) { const l = rd('50-lauf.js'), a = l.indexOf('const TX = x =>'), b = l.indexOf('function drawPanel('); need(a > 0 && b > a, 'Instrumente'); tafel = "const f0 = v => String(Math.round(v)), f1 = v => (Math.round(v * 10) / 10).toFixed(1), r100 = v => String(Math.round(v / 100) * 100);\n" + l.slice(a, b); }
  const enc = t => t.split('.convertSRGBToLinear()').join('').split('T.sRGBEncoding').join('T.LinearEncoding');
  // Glasmensch ist schon auf der Seite, auch wenn 15-cockpit.js ihn später selber braucht
  return `/* ${ordner.toUpperCase()}: aus ${ordner}/src/js beim Bauen ausgeschnitten, siehe star-navigation/src/auszug.js */
window.${fn} = function (THREE, opts) {
'use strict';
opts = opts || {};
const T = THREE, TOUCH = !!opts.low, DPR = 1, REDUCED = false, TESTMODE = false, S = { pause: false, cut: false, flows: false, sel: null, ovr: '', motion: 'real', hdg: 240, lblIds: [] }, skyNow = '', makeGlasmensch = window.makeGlasmensch;
let dirty = false; const needShadow = () => {}, shadowsOn = () => {};
const scene = new T.Group();
${rd('00-rechnen.js').replace(/^if \(typeof module[^\n]*\n?/m, '')}
const E = newState();
${nx[0]}
${gr[0]}
${rnd[0]}
${noi ? noi[0] : ''}
${fo ? fo[0] : ''}
const root = new T.Group();
${enc(g.slice(i + m.length))}
${files.map(f => enc(rd(f))).join('\n')}
${tafel}
setSurfaces(E, 0); setGear(0);
const OHNE = ${JSON.stringify(art.ohne)}, WEG = ${JSON.stringify(art.weg)}, BLEIB = ${JSON.stringify(art.behalten)};
${c130 ? `setProps(E, [0, 0.4, 0.8, 1.2]);
/* Reiseflug auf den Instrumenten */
Object.assign(E, { fly: true, cas: 214, tas: 149, alt: 6096, gam: 0, bank: 0, pit: 1.5, volts: 28, gear: 0, cabP: 84000, press: true, hyd: [3000, 3000, 3000] }); E.e.forEach(e => { Object.assign(e, { run: true, tq: 13500, rpm: 100, tit: 980, ff: 510, oil: 55 }); }); E.gen = [1, 1, 1, 1];
[drawMain, drawEngineer].forEach((f, k) => { const c = SCR.cv[k], x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); f(x, c.width, c.height); SCR.tex[k].needsUpdate = true; });` : 'setInlets(E);'}
parts.forEach(p => { if ((WEG.includes(p.grp) && !BLEIB.includes(p.id)) || OHNE.includes(p.id)) { p.gone = true; p.g.parent && p.g.parent.remove(p.g); } });
capMeshes.forEach(c => { if (c.parent) c.parent.remove(c); });
root.traverse(o => { if (o.isSprite) o.visible = false; });
/* Je Schicht und Material ein Körper: Haut, Cockpit, Propeller bleiben getrennt */
const haut = new T.Group(), innen = new T.Group(), laden = { haut, innen };
(function () {
  root.updateMatrixWorld(true); const by = new Map(), m4 = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3();
  parts.forEach(p => { if (p.gone || p.grp === 'prop') return; const lay = p.grp === 'cockpit' ? 'innen' : 'haut', list = []; p.g.traverse(o => list.push(o));
    list.forEach(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible || partOf(o) !== p) return; let q = o.parent, vis = true; while (q) { if (!q.visible) vis = false; q = q.parent; } if (!vis) return; const ms = [].concat(o.material); ms.forEach((mat, mi) => { const k = lay + mat.uuid + '|' + o.renderOrder; if (!by.has(k)) by.set(k, { mat, ro: o.renderOrder, lay, l: [] }); by.get(k).l.push([o, ms.length > 1 ? mi : -1]); }); }); });
  by.forEach(q => {
    const pos = [], nor = [], uv = [], idx = []; let off = 0;
    q.l.forEach(([o, mi]) => {
      const g = o.geometry; if (!g.attributes.normal) g.computeVertexNormals(); m4.copy(o.matrixWorld); nm.getNormalMatrix(m4); const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); }
      const n = g.index ? g.index.count : P.count, flip = m4.determinant() < 0, G = g.groups.length ? g.groups.filter(w => mi < 0 || w.materialIndex === mi) : [{ start: 0, count: n }];
      G.forEach(w => { for (let i = w.start; i < Math.min(n, w.start + w.count); i += 3) { const a = [0, 1, 2].map(j => (g.index ? g.index.getX(i + j) : i + j) + off); if (flip) a.reverse(); idx.push(a[0], a[1], a[2]); } });
      off += P.count;
    });
    if (!idx.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const w = new T.Mesh(g, q.mat); w.renderOrder = q.ro; laden[q.lay].add(w);
  });
  parts.forEach(p => { if (!p.gone && p.grp !== 'prop' && p.g.parent) p.g.parent.remove(p.g); });
})();
root.add(haut, innen);
root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.raycast = () => {}; } });
const ROOT = new T.Group(); ROOT.add(root);
return { ROOT, root, byId, MAT, NX, haut, innen, topAt, skins: SKINS${c130 ? ', halfAt, spin(a) { setProps(E, [a, a + 0.4, a + 0.8, a + 1.2]); }' : ''} };
};
`;
};
