// Schneidet UH-60 und R44 aus ihren Quellen und lässt den Antrieb stehen: Zelle und Blätter werden durchsichtig, Triebwerk, Getriebe und Wellen bleiben (wie rotorkoepfe/src/kopf-auszug.js).
//   require('./antrieb-auszug.js')(repo, 'uh-60', 'uh60')  ->  Quelltext für  window.ANTRIEB.uh60(THREE, {})  ->  { ROOT, byId, step(U, dt, s, o), L }
const fs = require('fs'), path = require('path');
const ART = {
  'uh-60': { teile: /^(10|20|25|30)-/, weg: ['cabin', 'ctl', 'hyd', 'fuel', 'elec', 'fire', 'light'], ohne: ['frames', 'engine-intakes', 'cargo-hook', 'fuel-metering', 'dec', 'cabin-floor'], geist: ['airframe'], halb: ['main-gearbox', 'input-modules', 'blades'],
    step: `const w = dt * TAU * 0.16 * s.nr / 100; U.ph += w; U.fan += w * 4.6; [0, 1].forEach(i => { U.e[i] += dt * TAU * 0.16 * 6 * 4.67 * s.e[i] / 100; }); E.nr = s.nr; E.lift = clamp(0.2 + o.coll, 0, 1); E.coll = o.coll; E.cycX = E.cycY = 0; setRotor(U.ph, E, 1); setGears(U.ph, U.e[0], U.e[1], U.fan);`, L: '{}' },
  r44: { teile: /^(10|20|25|30)-/, weg: ['cabin', 'hyd', 'fuel', 'elec', 'ctl'], ohne: ['tail-control-rod', 'governor', 'cooling-shroud', 'firewalls', 'tail-pitch'], geist: ['airframe', 'gear'], halb: ['blades', 'main-gearbox'],
    step: `U.em = (U.em || 0) + dt * 5 * o.eng / 100; U.dr = (U.dr || 0) + dt * 5 * R44.belt * o.rot / 100; setBelt(o.belt); setDrive(U.em, U.dr); const th = U.dr * R44.mgb; bevBig.rotation.y = th; bevPin.rotation.x = -U.dr; E.rot = o.rot; blur.material.opacity = 0; setRotor({ th, tt: U.dr * R44.tgb, coll: 0.3, fwd: 0, right: 0, cone: 0.02, ped: 0, pit: 4 });`,
    L: `{ low: V(LOW.x, LOW.y - 0.1, 0.2), up: V(LOW.x, UP.y + 0.16, 0.05), belt: V(LOW.x, (LOW.y + UP.y) / 2, 0.16), mgb: V(0, KY(1.41) + 0.2, 0.1), mast: V(0, KY(1.41) + 1.0, 0) }` },
};
module.exports = function (repo, ordner, name) {
  const dir = path.join(repo, ordner, 'src', 'js'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), art = ART[ordner];
  const need = (c, w) => { if (!c) throw new Error('Antrieb-Auszug ' + ordner + ': ' + w + ' nicht gefunden'); };
  const g = rd('05-grundlagen.js'), m = 'const root = new T.Group(); scene.add(root);', i = g.indexOf(m); need(i > 0, 'root');
  const files = fs.readdirSync(dir).filter(f => /\.js$/.test(f) && art.teile.test(f)).sort(); need(files.length > 3, 'Teile');
  return `/* ${ordner}: aus ${ordner}/src/js beim Bauen ausgeschnitten, siehe getriebe-helikopter/src/antrieb-auszug.js */
(window.ANTRIEB = window.ANTRIEB || {})['${name}'] = function (THREE, opts) {
'use strict';
const T = THREE, TOUCH = false, DPR = 1, REDUCED = false, TESTMODE = false, S = { pause: false, blur: false, sel: null };
let dirty = false, scene = new T.Group();
${rd('00-rechnen.js').replace(/if \(typeof module[^\n]*\n?/, '')}
const E = newState();
const root = new T.Group();
${g.slice(i + m.length)}
${files.map(rd).join('\n')}
const WEG = ${JSON.stringify(art.weg)}, OHNE = ${JSON.stringify(art.ohne)}, GEIST = ${JSON.stringify(art.geist)}, HALB = ${JSON.stringify(art.halb)};
parts.forEach(p => { if (WEG.includes(p.grp) || OHNE.includes(p.id)) { p.g.parent && p.g.parent.remove(p.g); p.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); p.weg = true; } });
if (typeof capMeshes !== 'undefined') (Array.isArray(capMeshes) ? capMeshes : Object.values(capMeshes).flat()).forEach(c => { if (c.parent) c.parent.remove(c); });
const ghosts = {}, gh = (m, a) => { const k = m.uuid + a; if (!ghosts[k]) { const c = new T.MeshStandardMaterial({ color: a < 0.15 ? 0xb9cbe0 : (m.color ? m.color.clone() : 0x99aabb), roughness: 0.5, metalness: 0.1, transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide }); ghosts[k] = c; } return ghosts[k]; };
parts.forEach(p => { if (p.weg) return; const a = HALB.includes(p.id) ? 0.3 : GEIST.includes(p.grp) ? 0.085 : 0; if (a) p.g.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(m => gh(m, a)) : gh(o.material, a); o.renderOrder = 5; } }); });
fuseAll(root);
root.traverse(o => { if (o.isMesh) { const m = [].concat(o.material)[0]; o.castShadow = !m.transparent && o.visible; o.receiveShadow = false; o.raycast = () => {}; if (m.transparent) o.renderOrder = 5; } });
const ROOT = new T.Group(); ROOT.add(root);
return { ROOT, root, byId, parts, L: ${art.L}, step(U, dt, s, o) { ${art.step} } };
};
`;
};
