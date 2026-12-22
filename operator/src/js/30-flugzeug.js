// Die A321neo mit Kabine (a321neo/src/a321-auszug.js), Tür 1 links, Passagiertreppe.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const ACF = E.ROOT; scene.add(ACF);
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 0, interior: 0, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 1, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const id of ['kabine', 'cockpit', 'struktur']) if (E.byId[id]) E.byId[id].g.traverse(o => { if (o.isMesh) o.castShadow = false; });
let gearK = -1; function setGear(g) { if (gearK === g) return; gearK = g; E.pose({ gear: g }); }
setGear(1);
const DL1 = E.ANIM.doors[0]; let doorU = -1;
function setDoor(u) { if (Math.abs(doorU - u) < 1e-4) return; doorU = u; const o = smooth(u, 0, 0.4), f = smooth(u, 0.3, 1); DL1.g.position.set(-(DL1.w + 0.12) * f, 0.05 * o, DL1.side * 0.3 * o); }
const cabinOn = on => { E.G.cabin.visible = E.G.interior.visible = on; };
// Treppe vom Boden bis zur Schwelle, steigt nach +z
const ST = { x: 15.67, z0: -10.4, z1: -3.7, y1: 3.34 }, stepY = z => clamp((z - ST.z0) / (ST.z1 - ST.z0), 0, 1) * ST.y1;
function makeSteps() {
  const g = new T.Group(), n = 18, len = Math.hypot(ST.z1 - ST.z0, ST.y1), a = Math.atan2(ST.y1, ST.z1 - ST.z0), zm = (ST.z0 + ST.z1) / 2;
  for (let i = 0; i < n; i++) { const z = lerp(ST.z0, ST.z1, (i + 0.5) / n); bx(1.5, 0.06, 0.4, GM.grey, ST.x, stepY(z) , z, g); }
  for (const s of [-1, 1]) { const w = bx(0.07, 0.42, len, GM.white, ST.x + s * 0.8, ST.y1 / 2 - 0.05, zm, g); w.rotation.x = -a; const r = bx(0.06, 0.06, len, GM.steel, ST.x + s * 0.8, ST.y1 / 2 + 0.95, zm, g); r.rotation.x = -a; for (let i = 0; i <= 5; i++) { const z = lerp(ST.z0 + 0.2, ST.z1 - 0.1, i / 5); bx(0.04, 0.95, 0.04, GM.steel, ST.x + s * 0.8, stepY(z) + 0.48, z, g); }
    bx(0.06, 1.0, 1.3, GM.white, ST.x + s * 0.8, ST.y1 + 0.5, ST.z1 + 0.75, g); }
  bx(1.66, 0.1, 1.45, GM.grey, ST.x, ST.y1 - 0.02, ST.z1 + 0.75, g);
  bx(2.0, 0.3, 5.6, GM.yellow, ST.x, 0.62, -5.4, g); for (const z of [-7.3, -3.4]) for (const s of [-1, 1]) cy(0.32, 0.24, GM.rubber, ST.x + s * 0.95, 0.32, z, g, 'x'); for (const z of [-5.6, -4.0]) for (const s of [-1, 1]) bx(0.12, stepY(z) - 0.7, 0.12, GM.grey, ST.x + s * 0.6, (stepY(z) + 0.6) / 2, z, g);
  return g;
}
