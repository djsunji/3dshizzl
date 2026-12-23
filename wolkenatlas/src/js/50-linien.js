// Linien und Marken: Stockwerke im Reiter Levels, Flugweg im Reiter Fly.
const STOCK = group(overScene), BAR = tubes(5), GRID = tubes(1.2), PATH = tubes(2.4); STOCK.add(BAR, GRID); overScene.add(PATH); PATH.material.depthTest = false; BAR.material.depthTest = false;
let stK = '', paK = ''; const LX = { low: -20600, mid: -21500, high: -22400 };
function placeStock(on) {
  STOCK.visible = on; if (!on || stK === S.lat) return; stK = S.lat; const L = CA.LAT[S.lat], z = 3000;
  tubeGeo(['low', 'mid', 'high'].map(k => ({ p: seg(V(LX[k], Math.max(L[k][0] * 1000, CA.GND), z), V(LX[k], L[k][1] * 1000, z), 8), c: CA.LVL[k].c })), BAR.geometry);
  const G = []; for (const [y, c, a] of [[2000, CA.LVL.low.c, 0.8], [L.mid[1] * 1000, CA.LVL.mid.c, 0.8], [L.high[0] * 1000, CA.LVL.high.c, 0.8], [L.trop * 1000, '#ffffff', 0.95]]) G.push({ p: seg(V(-23500, y, -11000), V(32000, y, -11000), 40), c, a, dash: 70 }); tubeGeo(G, GRID.geometry);
}
function placePath(on) {
  PATH.visible = on; if (!on) return; const k = flyK(); const q = k + S.sp; if (paK === q) return; paK = q; tubeGeo([{ p: [...Array(61)].map((_, i) => { const q = CA.flyAt(k, i / 60); return V(q.x + flyX(k), q.y, flyZ(k)); }), c: '#ffffff', a: 0.75, dash: 90 }], PATH.geometry);
}
// Reihe z, auf der der Flug durch möglichst viele Wolken führt (nur Cu: dort stehen die Haufen einzeln)
const FZ = {}, flyX = k => k === 'cb' ? CBC[0] : 0; function flyZ(k) {
  if (k !== 'cu') return k === 'cb' ? CBC[1] + 300 : 0; const sp = S.sp; if (FZ[sp] !== undefined) return FZ[sp]; const m = cuMap(sp), o = cfg('cu', sp), f = CA.FLY.cu; let b = -1, bz = 0;
  for (let z = -9000; z <= 9000; z += 100) { let n = 0, w = 0; for (let x = -f[2] / 2; x <= f[2] / 2; x += 100) { const c = m.at(((x - o.c[0]) % 26000 + 39000) % 26000 - 13000, ((z - o.c[1]) % 26000 + 39000) % 26000 - 13000) > f[0] - o.y + 60; if (c) n++; if (c !== w) w = c; } const v = Math.min(n, 70); if (v > b) { b = v; bz = z; } } return FZ[sp] = bz;
}
