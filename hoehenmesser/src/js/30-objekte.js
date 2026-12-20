// Gegenstände im Bild: Dejans A321neo (aus a321neo/src) mit ATPLReady-Bemalung, nach Bildschirmgrösse vergrössert;
// die drei Bezugsflächen auf der Schnittwand (Platz, Meereshöhe, 1013.25 hPa) und die drei Höhen vom Flugzeug hinunter;
// Übergangshöhe, Übergangsfläche und Übergangsschicht als Platten; die Druckfläche, auf der das Flugzeug fliegt.
const OWN = group(scene), OWN_IN = group(OWN);
OWN.rotation.order = 'YXZ';
let A321 = null;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; c.castShadow = false; });
    // A321-Modell in Metern, Nase bei +x; hier in km mit der Mitte des Flügels im Ursprung
    const k = 0.001; A321.ROOT.scale.setScalar(k);
    A321.ROOT.position.set(-(A321.OX - 21.5) * k, -A321.CY * k, 0);
    OWN_IN.add(A321.ROOT);
    A321.pose({ gear: 0, conf: 0 });
  } catch (e) {
    console.error('A321', e);
    const m = mStd('#f2f4f7'); mesh(new T.CylinderGeometry(0.002, 0.002, 0.044, 12), m, OWN_IN, [0, 0, 0], [0, 0, Math.PI / 2]);
    mesh(new T.BoxGeometry(0.006, 0.0006, 0.035), m, OWN_IN, [0.002, -0.0008, 0]);
  }
})();
const PLANE_L = 0.0445;
const FAN = { a: 0 };
function spinFans(dt) { if (!A321 || !A321.fans) return; FAN.a += dt * 9; for (const f of A321.fans) f.set(FAN.a); }
let gearNow = -1;
function setGear(v) { if (!A321 || v === gearNow) return; gearNow = v; try { A321.pose({ gear: v, conf: v ? 1 : 0 }); } catch (e) {} }
// Bildschirmgrösse: mindestens 70 Pixel lang
let OWNK = 1;
function scaleOwn() { const d = camera.position.distanceTo(OWN.position); OWNK = Math.max(1, d * PX.k * (innerWidth > 820 ? 100 : 74) / PLANE_L); OWN.scale.setScalar(OWNK); }

/* ---------- Einstellungen: Bezugsflächen auf der Schnittwand und drei Höhen ---------- */
const DAT = group(scene);
const gDatum = tubes(3.4), gBars = tubes(5.5), gTicks = tubes(2.2);
DAT.add(gDatum, gBars, gTicks);
// Fläche 1013.25 hPa als dünne, durchsichtige Platte (unter dem Boden nur auf der Schnittwand zu sehen)
const stdMat = new T.MeshBasicMaterial({ color: new T.Color('#7c3aed'), transparent: true, opacity: 0.07, side: T.DoubleSide, depthWrite: false });
const STDP = mesh(new T.PlaneGeometry(1, 1), stdMat, DAT); STDP.rotation.x = -Math.PI / 2; STDP.renderOrder = 3;
// Meereshöhe: dunkle Glasfläche hinter der Schnittwand (zeigt die Höhe 0 ft vor der Wand)
const mslMat = new T.MeshBasicMaterial({ color: new T.Color('#3a8ee6'), transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false });
const MSLP = mesh(new T.PlaneGeometry(1, 1), mslMat, DAT); MSLP.rotation.x = -Math.PI / 2; MSLP.renderOrder = 3;
const DX0 = -22, DX1 = 70;   // Bereich der Bezugslinien
function buildDatums() {
  const pa0 = paOf(S.qnh), ys = Y(-pa0), z = 0.06;
  const L = [
    { p: seg(V(DX0, 0, z), V(DX1, 0, z), 40), c: SETS.qnh.c, a: 0.95 },
    { p: seg(V(DX0, ys, z), V(DX1, ys, z), 40), c: SETS.std.c, a: 0.95, dash: 46 },
    { p: seg(V(-7, Y(ZRH.elev), z), V(14, Y(ZRH.elev), z), 10), c: SETS.qfe.c, a: 0.95 },
  ];
  gDatum.geometry = tubeGeo(L, gDatum.geometry);
  STDP.position.set((DX0 + DX1) / 2, ys, 6); STDP.scale.set(DX1 - DX0, 12, 1);
  MSLP.position.set((DX0 + DX1) / 2, 0, 6); MSLP.scale.set(DX1 - DX0, 12, 1);
  dirty = true;
}
// Drei Stäbe vom Flugzeug zu den Bezugsflächen; die gewählte Einstellung kräftig, die anderen blass
const BAR = { x: 0 };
function buildBars() {
  const x = OWN.position.x, y = OWN.position.y, z = 0.1, d = Math.max(0.5, OWNK * PLANE_L * 0.62);
  const bot = { qfe: Y(ZRH.elev), qnh: 0, std: Y(-paOf(S.qnh)) }, off = { qfe: -d, qnh: 0, std: d };
  const L = [], tk = [];
  for (const k of ['qfe', 'qnh', 'std']) {
    const on = S.set === k, bx = x + off[k];
    L.push({ p: seg(V(bx, y - 0.02, z), V(bx, bot[k], z), 12), c: SETS[k].c, a: on ? 1 : 0.45 });
    tk.push({ p: [V(bx - d * 0.35, bot[k], z), V(bx + d * 0.35, bot[k], z)], c: SETS[k].c, a: on ? 1 : 0.5 });
  }
  gBars.geometry = tubeGeo(L, gBars.geometry); gTicks.geometry = tubeGeo(tk, gTicks.geometry);
  BAR.x = x; BAR.d = d; BAR.bot = bot; BAR.off = off;
}

/* ---------- Übergang: Platten für Übergangshöhe, Übergangsfläche und Schicht ---------- */
const TRG = group(scene);
const TX0 = -22, TX1 = 112, TZ0 = -40, TZ1 = 40;
const slab = (c, op) => { const m = mesh(new T.PlaneGeometry(TX1 - TX0, TZ1 - TZ0), new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false }), TRG); m.rotation.x = -Math.PI / 2; m.position.set((TX0 + TX1) / 2, 0, (TZ0 + TZ1) / 2); m.renderOrder = 4; return m; };
const taP = slab('#1d6fe0', 0.1), tlP = slab('#7c3aed', 0.1);
const layer = mesh(new T.BoxGeometry(TX1 - TX0, 1, TZ1 - TZ0), new T.MeshBasicMaterial({ color: new T.Color('#f2a516'), transparent: true, opacity: 0.2, depthWrite: false }), TRG, [(TX0 + TX1) / 2, 0, (TZ0 + TZ1) / 2]);
layer.renderOrder = 5;
const gSlabEdge = tubes(2.6); TRG.add(gSlabEdge);
function buildSlabs() {
  const yA = Y(TA), yL = Y(altOfFL(TR.tl, S.tq));
  taP.position.y = yA; tlP.position.y = yL; layer.position.y = (yA + yL) / 2; layer.scale.y = Math.max(0.001, yL - yA);
  const e = (y, c) => ({ p: [V(TX0, y, TZ1), V(TX1, y, TZ1), V(TX1, y, TZ0), V(TX0, y, TZ0)], closed: true, c, a: 0.9 });
  gSlabEdge.geometry = tubeGeo([e(yA, '#1d6fe0'), e(yL, '#7c3aed')], gSlabEdge.geometry);
  dirty = true;
}

/* ---------- Fehler: Druckfläche, auf der das Flugzeug fliegt ---------- */
const ERG = group(scene);
const sheetMat = new T.MeshBasicMaterial({ color: new T.Color('#7c3aed'), transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false });
const SHEET = new T.Mesh(new T.BufferGeometry(), sheetMat); SHEET.renderOrder = 4; SHEET.frustumCulled = false; ERG.add(SHEET);
const gTrue = tubes(4.5), gInd = tubes(2.6), gTrack = tubes(2), gSheetEdge = tubes(2);
ERG.add(gTrue, gInd, gTrack, gSheetEdge);
// Kegel am Ort, wo das Flugzeug ins Gelände fliegen würde
const hitMark = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: '#e0364b', transparent: true, opacity: 0.55, depthWrite: false }));
hitMark.renderOrder = 6; ERG.add(hitMark);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(() => { dirty = true; }, 120));
