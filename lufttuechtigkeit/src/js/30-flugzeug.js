// Die A321neo mit Kabine und Systemen (a321neo/src/a321-auszug.js): Haut geschlossen oder eine Hälfte aufgeschnitten, einzelne Systeme einblenden.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT, FLY = E.FLY;
scene.add(ACF);
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 0, interior: 0, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 1, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const id of ['kabine', 'cockpit', 'struktur']) if (E.byId[id]) E.byId[id].g.traverse(o => { if (o.isMesh) o.castShadow = false; });
const WINGM = E.matsOf(['fluegel', 'sharklet', 'vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel', 'pylone']);
const FUSM = [...E.skinMats.filter(m => !WINGM.includes(m)), ...E.decalMats, E.M.ckWall, ...E.pickables.filter(o => ['galley', 'lav'].includes(o.userData.pid) || ['Galleys', 'Lavatories'].includes(o.userData.sub)).map(o => o.material)].filter(Boolean);
const CUTL = [new T.Plane(V(0, 0, 1), 0.01)], CUTR = [new T.Plane(V(0, 0, -1), 0.01)];
// Verkleidung am Bauch als eigene Haut: für die Klimaanlage ganz weg
let skinK = null;
// cut: '' geschlossen, 'l' linke Hälfte weg, 'r' rechte Hälfte weg; sys: Systeme, die zu sehen sind
function setSkin(cut, sys) {
  const k = cut + '|' + sys.join(); if (skinK === k) return; skinK = k;
  const pl = cut === 'l' ? CUTL : cut === 'r' ? CUTR : null; for (const m of FUSM) if (m.clippingPlanes !== pl) { m.clippingPlanes = pl; m.needsUpdate = true; }
  for (const q of ['cabin', 'interior', 'ac', 'apu', 'elec', 'cargo', 'struct']) E.G[q].visible = sys.includes(q); E.byId.rechner.g.visible = sys.includes('elec');
  E.byId.verkleidung.g.visible = !sys.includes('ac');
  shadowT = 0;
}
// Gepäckfächer durchscheinend, damit man in die Kabine sieht
{ const g = E.M.bin.clone(); g.transparent = true; g.opacity = 0.14; g.depthWrite = false; for (const o of E.pickables) if (o.userData.pid === 'bins') o.material = g; }
E.pose({ gear: 1 });

/* ---------- Teil der Landeklappenverkleidung (Canoe) abtrennen: dritte, äussere links ---------- */
const CANOE = [], LOST = [];                                                      // [Netz ganz, Netz ohne ein Stück]
for (const me of E.sub('Flap track fairing, moving part')) {
  me.updateWorldMatrix(true, false); const g0 = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry, p = g0.attributes.position, v = V(0, 0, 0), keep = [], gone = []; let hit = 0;
  for (let i = 0; i < p.count; i += 3) { let z = 0; for (let k = 0; k < 3; k++) z += v.fromBufferAttribute(p, i + k).applyMatrix4(me.matrixWorld).z / 3; if (z < -11.0 && z > -12.4) { hit++; for (let k = 0; k < 3; k++) gone.push(...v.fromBufferAttribute(p, i + k).applyMatrix4(me.matrixWorld).toArray()); } else keep.push(i, i + 1, i + 2); }
  if (hit) { const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(gone, 3)); lg.computeVertexNormals(); LOST.push(lg); const g = new T.BufferGeometry(); for (const n in g0.attributes) { const a = g0.attributes[n], o = new a.array.constructor(keep.length * a.itemSize); keep.forEach((s, d) => { for (let c = 0; c < a.itemSize; c++) o[d * a.itemSize + c] = a.array[s * a.itemSize + c]; }); g.setAttribute(n, new T.BufferAttribute(o, a.itemSize, a.normalized)); } CANOE.push({ me, full: me.geometry, cut: g }); }
}
const setCanoe = miss => CANOE.forEach(c => { c.me.geometry = miss ? c.cut : c.full; });
/* ---------- Radom öffnen, Schubumkehrer, Sitz färben ---------- */
const RAD = { p: E.ANIM.radome, q0: null, x0: null }; if (RAD.p) { RAD.q0 = RAD.p.g.quaternion.clone(); }
function setRadome(u) { const p = RAD.p; if (!p) return; const q = new T.Quaternion().setFromAxisAngle(p.ax, 1.15 * u); p.g.quaternion.copy(RAD.q0).multiply(q); }
const setRev = (i, k) => E.ENG[i].setReverser(k);
// Quader mit gerundeten Kanten, Mitte im Ursprung (aus unfall/src/js/35-rekorder.js)
function rboxG(l, h, b, r) {
  const s = new T.Shape(), x = l / 2 - r, y = h / 2 - r; s.moveTo(-x - r, -y); s.lineTo(-x - r, y); s.quadraticCurveTo(-x - r, y + r, -x, y + r); s.lineTo(x, y + r); s.quadraticCurveTo(x + r, y + r, x + r, y); s.lineTo(x + r, -y); s.quadraticCurveTo(x + r, -y - r, x, -y - r); s.lineTo(-x, -y - r); s.quadraticCurveTo(-x - r, -y - r, -x - r, -y);
  const g = new T.ExtrudeGeometry(s, { depth: b - r, bevelEnabled: true, bevelSize: r / 2, bevelThickness: r / 2, bevelSegments: 3, bevelOffset: -r / 2, curveSegments: 5 }); g.translate(0, 0, -(b - r) / 2); g.computeVertexNormals(); return g;
}
