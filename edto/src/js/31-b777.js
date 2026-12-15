// Das Flugzeug: Dejans Boeing 777-9 aus b777-9/ (beim Bauen ausgeschnitten, siehe b777-9/src/b777-auszug.js), Lackierung «Horizont».
// Hier nur angepasst: Achsen wie im übrigen Modell (x nach vorn, y nach oben, z nach rechts), Ursprung etwa im Schwerpunkt,
// Fahrwerk unter 3000 ft ausgefahren, eine sanfte Umgebung für die Spiegelungen im Lack, Fans drehen (ein ausgefallenes Triebwerk dreht
// langsam im Fahrtwind mit), Positions-, Blitz- und Drehlichter.
// edto/src/js/30-flugzeug.js (die frühere 777-300ER) wird hier nicht mehr gebaut; wirbelschleppen/ übernimmt es beim Bauen.
const TWIN = (() => {
  const B = window.makeB777_9(T, renderer, { srgb: false });
  const XC = 36; // Schwerpunkt etwa 36 m hinter der Nase
  const root = new T.Group(), body = B.root; root.add(body);
  body.rotation.y = Math.PI; body.position.x = XC; // Nase nach +x; die Drehung um y spiegelt auch z, rechts bleibt rechts
  B.poseGear(0);
  body.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

  // Umgebung für Lack und Metall: heller Himmel oben, dunkles Meer unten (nur für die Werkstoffe des Flugzeugs)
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

  // Triebwerke: ENG[0] links, ENG[1] rechts (fällt im Modell aus); pos() = Schubdüse im Rahmen von root
  root.updateMatrixWorld(true);
  const w = V(0, 0, 0), ENG = B.ENG.map(E => {
    const fan = E.SPIN.find(s => s.spool === 1).g, hp = E.SPIN.find(s => s.spool === 2);
    fan.userData.fan = true; if (hp) hp.g.userData.fan = true;
    fan.getWorldPosition(w); const at = w.clone(), noz = at.clone().add(V(-7.4, 0.2, 0));
    return { g: fan, fan, hp: hp && hp.g, sd: Math.sign(at.z), spin: 0, on: true, pos: () => noz.clone() };
  }).sort((a, b) => a.sd - b.sd);

  // Lichter an den Flügelspitzen (Winglets), am Heck, Drehlichter oben und unten
  const box = new T.Box3().setFromObject(body), L = box.max.x - box.min.x, span = box.max.z - box.min.z;
  const tip = sd => { let best = null; body.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); const z = sd > 0 ? b.max.z : b.min.z; if (!best || sd * z > sd * best.z) best = V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, z); }); return best; };
  const tR = tip(1), tL = tip(-1);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const light = (c, p, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.position.copy(p); sp.scale.setScalar(s); root.add(sp); return sp; };
  const LT = {
    red: light('#ff3030', tL, 1.6), green: light('#30ff60', tR, 1.6), tail: light('#ffffff', V(box.min.x + 0.2, 1.2, 0), 2),
    bcnT: light('#ff2020', V(XC - 40, 3.4, 0), 3), bcnB: light('#ff2020', V(XC - 36, -3.6, 0), 3),
    strL: light('#ffffff', tL.clone().add(V(-0.6, 0, 0)), 2.8), strR: light('#ffffff', tR.clone().add(V(-0.6, 0, 0)), 2.8),
  };
  function lights(t) { const b = (t % 1.2) < 0.12, s = (t % 1.0) < 0.06; LT.bcnT.visible = LT.bcnB.visible = b; LT.strL.visible = LT.strR.visible = s; }
  // Fans drehen: Niederdruckwelle (Fan) und Hochdruckwelle; ausgefallen nur der Fan langsam im Fahrtwind
  function spin(dt) { for (const e of ENG) { e.spin += dt * (e.on ? 38 : 3.2); e.fan.rotation.x = -e.spin; if (e.hp) e.hp.rotation.x = e.on ? -e.spin * 1.9 : 0; } }
  // Fahrwerk: 1 ausgefahren, 0 eingefahren (nur beim Flugzeug selbst; der Schatten am ETP bleibt eingefahren)
  let gk = 0; function gear(k) { if (Math.abs(k - gk) < 2e-3) return; gk = k; B.poseGear(k); }
  return { root, ENG, spin, lights, gear, L, span, name: 'Boeing 777-9' };
})();
