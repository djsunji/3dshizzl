// Flugzeuge: Dejans A321neo (aus a321neo/src) und Dash 8-400 (aus dash8-400/src) mit ATPLReady-Bemalung, je einmal gebaut
// und bis zu viermal geklont (gleiche Geometrie). Jedes Flugzeug fliegt in einer Bahn; Grösse im Bild nach Bildschirm,
// mindestens so lang wie PXL Pixel. Dazu je Bahn: Spur (geflogen, durchgezogen) und Plan (gestrichelt), Ziel-Mast mit Schild.
const KM = 1 / 1852;                                   // Meter → NM
let A321 = null, DASH = null;
const MODELS = { a321: null, dash: null };
(function build() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    // Fahrwerk draussen, Klappen auf Startstellung: eigener Klon für den Start (Steigflug), sonst eingefahren
    A321.ROOT.position.set(-(A321.OX - 21.5), -A321.CY, 0);
    A321.pose({ gear: 1, conf: 1 });
    const gG = new T.Group(); gG.add(A321.ROOT.clone(true));
    A321.pose({ gear: 0, conf: 0 });
    const g = new T.Group(); g.add(A321.ROOT);
    MODELS.a321 = { g, L: 44.5 }; MODELS.a321G = { g: gG, L: 44.5, foot: -new T.Box3().setFromObject(gG).min.y };
  } catch (e) { console.error('A321', e); }
  try {
    DASH = window.makeDash8(T, renderer, { srgb: false });
    // Propeller drehen im Flug: Scheibe statt Blätter
    (DASH.ANIM.props || []).forEach(p => { p.blades.forEach(b => { b.visible = false; }); p.disc.visible = true; p.disc.material.opacity = 0.32; if (p.tipRing) { p.tipRing.visible = true; p.tipRing.material.opacity = 0.5; } });
    // Fahrwerk einfahren: alle Teile mit «gear»/«wheel» im Namen der Bauteile ausblenden (vorher Klon mit Fahrwerk für den Start)
    const gearRoot = DASH.root.clone(true);
    (DASH.comps || []).forEach(c => { const n = ((c.id || '') + ' ' + (c.name || '')).toLowerCase(); if (/gear|wheel|tyre|tire|fahrwerk/.test(n)) c.g.visible = false; });
    const box = new T.Box3().setFromObject(DASH.root), c = box.getCenter(V(0, 0, 0));
    const inner = new T.Group(); inner.add(DASH.root); inner.rotation.y = Math.PI;               // Dash: x nach hinten, z nach links → drehen
    const g = new T.Group(); g.add(inner); inner.position.set(c.x - 1.2, -c.y, 0);
    MODELS.dash = { g, L: box.max.x - box.min.x };
    const innerG = new T.Group(); innerG.add(gearRoot); innerG.rotation.y = Math.PI; innerG.position.copy(inner.position);
    const gG = new T.Group(); gG.add(innerG); MODELS.dashG = { g: gG, L: MODELS.dash.L, foot: -new T.Box3().setFromObject(gG).min.y };
  } catch (e) { console.error('Dash8', e); }
})();
function fallbackPlane() {
  const g = new T.Group(), m = mStd('#f2f4f7');
  mesh(new T.CylinderGeometry(2, 2, 40, 12), m, g, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(6, 0.6, 34), m, g, [1, -0.8, 0]);
  return { g, L: 40 };
}
// Ein Flugzeug für die Bahn i: äusserer Halter (Lage, Kurs, Neigung), innen der Klon in NM, skaliert nach Bildschirm
const PLANES = [];
function planeFor(i, ac) {
  let p = PLANES[i]; if (!p) { p = { out: group(scene), inn: null, ac: null }; p.out.rotation.order = 'YXZ'; PLANES[i] = p; }
  if (p.ac !== ac) {
    if (p.inn) p.out.remove(p.inn);
    if (p.innG) { p.out.remove(p.innG); p.innG = null; }
    const src = MODELS[ac] || fallbackPlane(), k = group(null);
    k.add(src.g.clone(true)); k.scale.setScalar(KM); k.userData.L = src.L * KM;
    p.inn = k; p.out.add(k); p.ac = ac;
    const sg = MODELS[ac + 'G'];
    if (sg) { const kg = group(null); kg.add(sg.g.clone(true)); kg.scale.setScalar(KM); kg.userData.L = k.userData.L; kg.visible = false; p.innG = kg; p.out.add(kg); p.foot = sg.foot * KM; }
    else p.foot = 0;
  }
  p.out.visible = true; return p;
}
const PXL = 118;
function scalePlanes() {
  for (const p of PLANES) if (p && p.out.visible && p.inn) {
    const base = p.out.position.y - (p.lift || 0);
    const d = camera.position.distanceTo(p.out.position), L = p.inn.userData.L;
    p.out.scale.setScalar(Math.max(1, d * PX.k * PXL / L));
    // Auf der Piste: Räder auf dem Boden (Abstand wächst mit der Grösse im Bild)
    p.lift = (p.foot || 0) * p.out.scale.x * (p.liftK || 0); p.out.position.y = base + p.lift;
  }
}
// Fahrwerk draussen (Start) oder eingefahren
function setGear(p, down) { if (!p.innG) return; p.gearOn = down; p.innG.visible = down; p.inn.visible = !down; }

/* ---------- Spuren, Pläne, Ziele ---------- */
const TRAILS = group(scene);
const trailMesh = tubes(3.2), planMesh = tubes(2.2), poleMesh = tubes(2);
TRAILS.add(planMesh); TRAILS.add(trailMesh); TRAILS.add(poleMesh);
// Ziel-Punkte (Kugeln am Ende der Bahn)
const ENDS = [0, 1, 2, 3].map(i => { const m = mesh(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ color: LANE_C[i] }), TRAILS); m.visible = false; return m; });
// Schilder an den Flugzeugen und an den Zielen
const PLBL = [0, 1, 2, 3].map(i => label('', '', LANE_C[i], () => PLANES[i].out.position.clone().add(V(0, planeLift(i), 0)), () => !!(SC && SC.lanes[i] && PLANES[i] && PLANES[i].out.visible), 2));
const ELBL = [0, 1, 2, 3].map(i => label('', '', LANE_C[i], () => ENDS[i].position.clone().add(V(0, ENDS[i].scale.x * 1.6, 0)), () => !!(SC && SC.lanes[i] && ENDS[i].visible && laneDone(i)), 3));
PLBL.forEach(o => o.d.classList.add('pl')); ELBL.forEach(o => o.d.classList.add('end'));
// Schild über dem Flugzeug: Höhe nach Bildgrösse
function planeLift(i) { const p = PLANES[i]; return p && p.inn ? p.inn.userData.L * p.out.scale.x * 0.35 : 0; }
