// A321neo aus a321neo/ (nach lake-effect-snow/src/js/30-flugzeug.js). Gebaut wird sie erst, wenn eine Ansicht sie braucht. Ursprung = Räder am Boden, Mitte des Rumpfs, Nase nach +x.
const PLN = { g: null, two: null, fans: null, lamps: [] };
let glowT = null;
function glow() { if (!glowT) { const K = canvasTex(64, 64), g = K.g, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowT = K.t; } return glowT; }
function lamp(root, col, size, kind, pos) { const s = new T.Sprite(new T.SpriteMaterial({ map: glow(), color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(size); s.position.copy(pos); s.userData.kind = kind; s.layers.set(1); root.add(s); return s; }
function plane() {
  if (PLN.g) return PLN; const g = PLN.g = new T.Group(), h = group(g);
  try {
    const A = window.makeA321(T, renderer, { srgb: false }), R = A.ROOT || A.root; PLN.fans = A.fans; h.add(R); if (A.pose) A.pose({ gear: 1, conf: 1 });
    R.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isLight) o.visible = false; }); R.updateMatrixWorld(true);
    const box = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) box.expandByObject(o); }); R.position.x -= (box.min.x + box.max.x) / 2; R.position.y -= box.min.y; PLN.len = box.max.x - box.min.x;
    const v = V(0, 0, 0); let L = null, Q = null; g.updateMatrixWorld(true); R.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); if (!L || v.z < L.z) L = v.clone(); if (!Q || v.z > Q.z) Q = v.clone(); } });
    const env = t => R.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture);
    const two = PLN.two = new T.Group(); two.add(h.clone(true)); two.visible = false; scene.add(two);
    for (const r of [g, two]) PLN.lamps.push(lamp(r, '#ff3030', 1.5, 'nav', L), lamp(r, '#30ff60', 1.5, 'nav', Q), lamp(r, '#ffffff', 3.4, 'strobe', L.clone().add(V(-0.5, 0, 0))), lamp(r, '#ffffff', 3.4, 'strobe', Q.clone().add(V(-0.5, 0, 0))), lamp(r, '#fff4d8', 4, 'land', V(PLN.len / 2 - 5, 2.2, 0)));
    // Drei A321neo stehen am Terminal, Nase zum Gebäude
    PLN.park = new T.Group(); for (const x of COARSE ? [-28] : [-28, 28, 84]) { const c = h.clone(true), p = rel(150 + x - 9.5, 446 - PLN.len / 2); c.position.set(p[0], GND + 0.55, p[1]); c.rotation.y = yaw - Math.PI / 2; PLN.park.add(c); } PLN.park.visible = false; scene.add(PLN.park); for (const o of [g, two, PLN.park]) wirft(o);
  } catch (e) { console.error(e); fail('The aircraft could not be built. Please reload the page.'); }
  g.visible = false; scene.add(g); return PLN;
}
let fanA = 0;
function planeLife(dt, now) { fanA += dt * 9; if (PLN.fans) for (const f of PLN.fans) f.set(fanA); const s = now % 1100 < 70; for (const l of PLN.lamps) if (l.userData.kind === 'strobe') l.visible = s; }
