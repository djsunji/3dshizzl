// Flugzeuge: Dejans Concorde (Start vom 25.7.2000, Drehpunkt am Hauptfahrwerk) und seine A321neo (Triebwerk, Übung). Schatten und Lichter.
const group = (parent, pos) => { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; };
const mesh = (geo, mat, parent, pos, rot) => { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; };
let A321 = null; const JETG = new T.Group(); JETG.rotation.order = 'YZX'; scene.add(JETG); const FANS = [];
try {
  A321 = window.makeA321(T, renderer, { spin: false }); A321.pose({ gear: 1, conf: 2 });
  A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  A321.ROOT.position.set(-(A321.OX - 21.97), 0, 0); JETG.add(A321.ROOT);
} catch (e) { console.error('A321', e); JETG.add(makeJet(44.5, '#d6246e')); }
const JD = A321 ? A321.DIM.eng : { x: 16, y: 2, z: 5.75 };                       // Triebwerk: x ab der Nase, Höhe, Abstand zur Mitte
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const GX = 4.13, WZ = -3.86 + 0.335, WX = 0.935;                              // Rad 2: vorne rechts am linken Hauptfahrwerk
let CON = null, W2 = null;
try {
  CON = window.makeConcorde(T, renderer); CON.poseGear(1); CON.nose(5, 1); CON.ROOT.position.x = GX; craft.add(CON.ROOT); W2 = CON.GEAR.roll[6];
  // Stösse im Einlauf gehören zum Überschallflug: hier aus
  { let q = null; CON.ROOT.traverse(o => { if (!q && o.isMesh && o.geometry.type === 'PlaneGeometry' && o.material.color && o.material.color.getHexString() === 'ff1a11') q = o.parent; }); if (q) q.visible = false; }
  CON.ROOT.traverse(o => { if (o.isMesh) { o.castShadow = !(o.material && o.material.transparent); o.receiveShadow = true; } });
} catch (e) { console.error('Concorde', e); craft.add(makeJet(62, '#1d6fe0')); }
const cX = d => 33 - d + GX;                                                  // Station der Concorde (m ab der Nase) in x am Drehpunkt
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blobs = [0, 1].map(() => { const b = new T.Mesh(new T.PlaneGeometry(44, 38), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false })); b.rotation.x = -Math.PI / 2; b.renderOrder = 8; scene.add(b); return b; });
/* Schatten der Sonne folgt dem Motiv; r = halbe Breite */
// nachts dazu ein Arbeitslicht, sonst sieht man Teile und Räder nicht
const workL = new T.PointLight(0xfff0d8, 0, 60, 1); scene.add(workL);
function sunAt(p, r) { workL.intensity = U.uDark.value > 0.5 && r < 20 ? 1.5 : 0; workL.position.set(p.x + 1.5, p.y + 1.5 + r * 0.3, p.z + r * 0.45); workL.distance = r * 4 + 8; const c = sunL.shadow.camera; if (Math.abs(c.right - r) > Math.min(0.5, r * 0.05)) { const nah = r < 4; c.near = nah ? 385 : 1; c.far = nah ? 415 : 900; sunL.shadow.bias = nah ? -0.00012 : -0.0004; sunL.shadow.normalBias = nah ? 0.002 : 0.04; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); } sunL.target.position.copy(p); sunL.position.copy(SUN).multiplyScalar(400).add(p); }
