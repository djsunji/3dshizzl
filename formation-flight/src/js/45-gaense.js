// Kanadagänse im V: jede fliegt mit einer Flügelspitze im Aufwind der vorderen. Vögel (Netz und Flügelschlag) aus vogelschlag/src/js/28-voegel.js.
const GP = { V: [], n: 9, dx: 1.25, dz: 1.42 }; for (let i = 0; i < GP.n; i++) { const r = Math.ceil(i / 2), s = i % 2 ? 1 : -1; GP.V.push([-r * GP.dx, 0, i ? s * r * GP.dz : 0, r, s]); }
let GOOSE = null, GLN = null; const GAR = [];
function placeGeese(dt, now) {
  const on = geese(); if (!on) { if (GOOSE) { GOOSE.begin(); GOOSE.end(); GLN.visible = false; GAR.forEach(a => { a.visible = false; }); } return; }
  if (!GOOSE) { GOOSE = Flock('goose', GP.n); GOOSE.m.material.envMap = envRT && envRT.texture; GLN = flowTubes(2.4, 1); GLN.material.uniforms.uB.value = 0.3; GLN.renderOrder = 4; ovS.add(GLN); const L = [];
    for (const [x, y, z, r, s] of GP.V) for (const q of [-1, 1]) { if (r && q !== s && r < 4) continue; for (let j = 0; j < 3; j++) { const p = []; for (let i = 0; i <= 90; i++) { const d = i / 90 * (r === 4 || !r ? 2.4 : 1.9), rr = 0.05 + 0.055 * j, th = q * (d * (9 - j * 2.4) + j * 2.1); p.push(V(x - 0.12 - d, y + 0.04 - d * 0.03 + Math.sin(th) * rr * smooth(d, 0, 0.35), z + q * (0.79 - 0.08 * smooth(d, 0, 0.8)) + Math.cos(th) * rr * smooth(d, 0, 0.35))); } L.push({ p, c: '#ffffff', a: 0.9, a1: 0, dash: 5 }); } }
    tubeGeo(L, GLN.geometry); for (let i = 1; i < GP.n; i++) { const a = arrow(COL.up, 0.022); ovS.add(a); GAR.push(a); } }
  GLN.visible = true; GLN.material.uniforms.uT.value = now / 1000; BIRDU.uT.value = now / 1000; GOOSE.begin(); GP.V.forEach(([x, y, z, r], i) => { const b = Math.sin(now / 900 + i * 1.7) * 0.03; GOOSE.put(V(x, y + b, z), 0, 0.04, 0, r ? 0.44 : 0.58, 0, 1); }); GOOSE.end();
  GAR.forEach((a, i) => { const [x, y, z, r, s] = GP.V[i + 1], zz = z - s * 0.5, u = (now / 1100 + i * 0.13) % 1; a.set(V(x + 0.02, y - 0.62 + 0.1 * u, zz), V(0, 1, 0), 0.46); });
}
