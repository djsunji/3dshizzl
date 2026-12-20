// Das Flugzeug: Dejans Boeing 787-9 aus b787-9/ mit ATPLReady-Bemalung (beim Bauen ausgeschnitten, siehe gemeinsam/flugzeug-auszug.js).
// Hier nur: Ursprung etwa im Schwerpunkt, Fahrwerk eingefahren, sanfte Umgebung für die Spiegelungen im Lack, Positions-, Blitz- und Drehlichter.
// Die Fans drehen von allein (Selbstdrehung des Auszugs).
const JET = (() => {
  const B = window.makeB7879(T, renderer, { srgb: false });
  const root = new T.Group(), body = B.ROOT; root.add(body);
  const box0 = new T.Box3().setFromObject(body), XC = -(box0.min.x + box0.max.x) / 2;
  body.position.x = XC;
  if (B.poseGear) B.poseGear(0);
  body.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  // Umgebung für Lack und Metall: heller Himmel oben, dunkles Meer unten
  (() => {
    const es = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), c = [];
    const top = new T.Color('#cfe2ff'), mid = new T.Color('#8fa9c8'), bot = new T.Color('#1d2c44');
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = y > 0 ? top.clone().lerp(mid, 1 - y) : mid.clone().lerp(bot, Math.min(1, -y * 1.6)); c.push(k.r, k.g, k.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const pm = new T.PMREMGenerator(renderer), env = pm.fromScene(es, 0.04).texture; pm.dispose();
    body.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = env; m.needsUpdate = true; } }); });
  })();
  root.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(body), L = box.max.x - box.min.x, span = box.max.z - box.min.z;
  // Lichter an den Flügelspitzen, am Heck, Drehlichter oben und unten
  const tip = sd => { let best = null; body.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); const z = sd > 0 ? b.max.z : b.min.z; if (!best || sd * z > sd * best.z) best = V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, z); }); return best; };
  const tR = tip(1), tL = tip(-1);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const light = (c, p, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.position.copy(p); sp.scale.setScalar(s); root.add(sp); return sp; };
  const LT = {
    red: light('#ff3030', tL, 1.6), green: light('#30ff60', tR, 1.6), tail: light('#ffffff', V(box.min.x + 0.2, 1.2, 0), 2),
    bcnT: light('#ff2020', V(0, box.max.y * 0.55, 0), 3), bcnB: light('#ff2020', V(4, box.min.y * 0.7, 0), 3),
    strL: light('#ffffff', tL.clone().add(V(-0.6, 0, 0)), 2.8), strR: light('#ffffff', tR.clone().add(V(-0.6, 0, 0)), 2.8),
  };
  function lights(t) { const b = (t % 1.2) < 0.12, s = (t % 1.0) < 0.06; LT.bcnT.visible = LT.bcnB.visible = b; LT.strL.visible = LT.strR.visible = s; }
  return { root, lights, L, span, name: 'Boeing 787-9' };
})();
