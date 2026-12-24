// Himmel: Wolkenwand neben der Bahn, Decke darüber oder darunter, Hauptwolkenuntergrenze über dem Platz. Alles Volumen, nichts aus Kugeln.
// Zeichnen in zwei Durchgängen: aussen (Gelände, Wolken, Linien), danach im Cockpit das eigene Flugzeug mit frischer Tiefe.
const TRZ = -16000, TRX0 = -15000, TRX1 = 6000;                      // Bahn im Reiter Minima: nach Osten, nördlich von Bern
const NACHT = new T.Color(0.15, 0.185, 0.28);
const WALL = (() => {
  const W = 16000, r = rng(9), D = [], E = 2800; for (let x = -8000; x < 8000; x += 380) { const R = 520 + 260 * r(); D.push([x + 120 * r(), E - R, R, 1000 + 700 * r()]); }
  for (let i = 0; i < 90; i++) { const R = 700 + 500 * r(); D.push([(r() - 0.5) * W, -E + R + r() * (2 * E - 2 * R - 500), R, 1500 + 1500 * r()]); }
  const v = volume({ kind: 'heap', map: hmap('wand', W, D, 3, true), y: 1200, h: 2600, box: [1100, 4600], ext: 0.03, p1: [W, 1, 150, 36], ls: 45 }); v.U.uM.value.y = 4200; v.E = E; return v;
})();
const DECK = volume({ kind: 'cell', y: 2000, h: 520, box: [1900, 2700], ext: 0.024, p1: [700, 0.16, 2.0, 60], p2: [1, 0.9, 1.1, 0], p3: [14000, 95, 0.32], ls: 44 });
const CEIL = volume({ kind: 'layer', y: 1200, h: 420, box: [1050, 1640], ext: 0.021, p1: [0.65, 0.35, 0.5, 1], p2: [0, 0, 1, 1], p3: [0, 0.1, 1300], path: 3500 });
const setBox = (v, y, h, lo, hi) => { v.U.uY.value = y; v.U.uH.value = h; v.U.uB.value.x = y - lo; v.U.uB.value.y = y + h + hi; v.o.box = [y - lo, y + h + hi]; };
const COV = { FEW: 0.42, SCT: 0.6, BKN: 0.8, OVC: 1 }, OKTA = { FEW: '1 to 2 oktas', SCT: '3 to 4 oktas', BKN: '5 to 7 oktas', OVC: '8 oktas' };
let shKey = '', deckOver = 0;
// Wolken nach Zustand; base: Untergrenze in ft über Meer (Reiter Fly und Control zone)
function setSky(base) {
  const w = S.mode === 'min' && S.cl === 'side', d = S.mode === 'min' && (S.cl === 'above' || S.cl === 'below'), c = S.mode === 'fly' || S.mode === 'ctr'; WALL.m.visible = w; DECK.m.visible = d; CEIL.m.visible = c; deckOver = 0;
  const y = Yf(S.alt), g = 700; if (w) { const b = Math.min(y - 160, Math.max(y - 750, g + 480)); setBox(WALL, b, 2600, 90, 700); WALL.U.uO.value.z = TRZ - S.dh - WALL.E; }
  if (d) { const h = 520; if (S.cl === 'above') { setBox(DECK, y + Yf(S.dv) + 20, h, 110, 150); deckOver = 1; } else setBox(DECK, y - Yf(S.dv) - h + 25, h, 110, 150); }
  if (c) { const f = COV[S.mode === 'fly' ? 'OVC' : S.cov]; setBox(CEIL, Yf(base) - 25, 420, 60, 20); CEIL.U.uP1.value.w = f; deckOver = f > 0.7 ? 1 : 0; }
  const k = [w, d, c, S.mode, S.cl, S.cov, w ? Math.round(S.dh / 40) : 0, w || d ? S.alt : 0, S.night].join(); if (k !== shKey) { shKey = k; shC.set(w ? camera.position.x : 0, w ? TRZ : 0); if (w) shC.x = own().pos.x; bakeShadow(); terrU.uSh.value.set(-shC.x, -shC.y, 1 / SHW, 1); }
}

/* ---------- Sicht und Licht ---------- */
const HZ0 = new T.Color('#bdd2e8'), GRAU = new T.Color('#b4bcc6'), NZ0 = new T.Color('#141d33');
function setAir(vis, true1) {   // vis in m; true1: Blick aus dem Cockpit oder vom Boden, sonst schwächerer Dunst mit gezeichnetem Sichtkreis
  const v = true1 ? vis : Math.max(120000, vis * 5); terrU.uVis.value = v / 1000; VC.uHz.value = v; scene.fog.density = 3.912 / v; const un = deckOver && camera.position.y < (CEIL.m.visible ? CEIL : DECK).o.box[0] + 200, gr = un ? 0.8 : true1 ? clamp(1 - vis / 12000, 0, 0.7) : 0;
  if (S.night) skyU.uHazeC.value.copy(NZ0); else skyU.uHazeC.value.copy(HZ0).lerp(GRAU, gr); scene.fog.color.copy(skyU.uHazeC.value); skyU.uHaze.value = true1 ? clamp(1.25 - vis / 20000, 0.35, 1) : un ? 0.75 : 0.35;
  terrU.uAmb.value = un || deckOver ? (true1 ? 0.88 : 0.95) : 1; TOWN.visible = S.night; TOWN.material.opacity = 1;
}
let night = -1; function setNight() { const n = S.night ? 1 : 0; if (n === night) return; night = n; setDay(1 - n, 0); terrU.uNight.value = n; VC.uNt.value.copy(n ? NACHT : _ca.set('#ffffff')); }

/* ---------- Bild ---------- */
const cabinV = () => S.view === 'pilot', KEEP = [];
function draw() {
  camera.updateMatrixWorld(); { const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(camera.near, camera.far); }
  VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; const cab = cabinV(), O = own().g; if (cab) O.visible = false;
  sky.visible = false; camera.layers.disable(1); scene.overrideMaterial = depthMat; const tv = TREES.im.visible; TREES.im.visible = false; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; TREES.im.visible = tv; camera.layers.enable(1); sky.visible = true; renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC);
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(scene, camera); renderer.render(compS, compC); renderer.render(overScene, camera);
  if (cab) {   // eigenes Cockpit davor
    KEEP.length = 0; for (const c of scene.children) if (!c.isLight && c.visible) { KEEP.push(c); c.visible = false; } O.visible = true; if (S.ac === 'c172') dials(own()); const n = camera.near, f = camera.far; camera.near = 0.05; camera.far = 60; camera.updateProjectionMatrix(); renderer.clearDepth(); const p = own().pilot.visible; own().pilot.visible = false; const fg = scene.fog.density; scene.fog.density = 1e-7; renderer.render(scene, camera); scene.fog.density = fg; own().pilot.visible = p; camera.near = n; camera.far = f; camera.updateProjectionMatrix(); KEEP.forEach(c => { c.visible = true; });
  }
}
