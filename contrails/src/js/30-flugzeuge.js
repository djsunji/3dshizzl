// Flugzeuge aus den eigenen Ordnern: A321neo, 737-200 (alte Triebwerke) und 747-8 (vier Triebwerke). Gebaut wird erst, wenn sie gebraucht werden.
// eng: Austritt des Strahls je Triebwerk (x, y, z in m im Bild, Ursprung = Flügelmitte), te: Hinterkante des Flügels für die Wolke am Flügel.
const PL = {
  a321: { fn: 'makeA321', eng: [[4.2, -2.2, -5.75], [4.2, -2.2, 5.75]], b: 35.8 },
  b732: { fn: 'makeB732', eng: [[-3, -1.6, -4.8], [-3, -1.6, 4.8]], b: 28.4 },
  b748: { fn: 'makeB7478', eng: [[3.6, -3, -12.5], [-4.4, -2.2, -22.2], [3.6, -3, 12.5], [-4.4, -2.2, 22.2]], b: 68.4 },
};
let glowT = null;
function lamp(root, col, size, kind, pos) { if (!glowT) { const K = canvasTex(64, 64), g = K.g, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowT = K.t; } const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(size); s.position.copy(pos); s.userData.kind = kind; s.userData.r = size; s.layers.set(1); root.add(s); return s; }
function plane(k) {
  const p = PL[k]; if (p.g) return p; const g = p.g = new T.Group(); p.lamps = [];
  try {
    const A = window[p.fn](T, renderer, { srgb: false }); p.A = A; const R = A.ROOT || A.root; g.add(R); if (A.pose) A.pose({ gear: 0, conf: 0 }); else if (A.poseGear) A.poseGear(0);
    R.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); R.updateMatrixWorld(true);
    const box = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) box.expandByObject(o); }); p.box = box; const cx = (box.min.x + box.max.x) / 2; R.position.x -= cx; if (A.CY) R.position.y -= A.CY; p.len = box.max.x - box.min.x;
    const v = V(0, 0, 0); let L = null, Q = null, H = null; g.updateMatrixWorld(true); R.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); if (!L || v.z < L.z) L = v.clone(); if (!Q || v.z > Q.z) Q = v.clone(); if (!H || v.x < H.x) H = v.clone(); } });
    p.lamps.push(lamp(g, '#ff3030', 1.5, 'nav', L), lamp(g, '#30ff60', 1.5, 'nav', Q), lamp(g, '#ffffff', 1.6, 'nav', H), lamp(g, '#ffffff', 3.4, 'strobe', L.clone().add(V(-0.5, 0, 0))), lamp(g, '#ffffff', 3.4, 'strobe', Q.clone().add(V(-0.5, 0, 0))));
    const env = t => R.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture);
  } catch (e) { console.error(k, e); fail('The aircraft could not be built. Please reload the page.'); }
  g.visible = false; return p;
}
let fanA = 0;
function planeLife(p, dt, now) { fanA += dt * 9; if (p.A && p.A.fans) for (const f of p.A.fans) f.set(fanA); const s = now % 1100 < 70, q = S.view === 'engine' ? 0.35 : 1; for (const l of p.lamps) { if (l.userData.kind === 'strobe') l.visible = s; l.scale.setScalar(l.userData.r * q); } }
