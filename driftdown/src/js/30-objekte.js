// Gegenstände im Bild: Dejans A321neo (aus a321neo/src), im Driftdown nach Bildschirmgrösse vergrössert, im Reiseflug 40-fach;
// Kräftepfeile im Reiseflug (Auftrieb, Gewicht, Schub, Widerstand aufgeteilt), Marken für Ausfall und ESKAP.
const OWN = group(scene), OWN_IN = group(OWN);
OWN.rotation.order = 'YXZ';
let A321 = null;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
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
const PLANE_L = 0.0445, CRK = 40;
// Triebwerk 1 (links) fällt aus: Fan dreht nur noch langsam im Fahrtwind
const FAN = { a1: 0, a2: 0 };
function spinFans(dt, failed) {
  if (!A321 || !A321.fans) return;
  FAN.a2 += dt * 9; FAN.a1 += dt * (failed ? 1.2 : 9);
  for (const f of A321.fans) f.set(f.left ? FAN.a1 : FAN.a2);
}
let yawNow = -1;
function setYaw(v) { if (!A321 || Math.abs(v - yawNow) < 0.01) return; yawNow = v; try { A321.pose({ yaw: v }); } catch (e) {} }

/* ---------- Kräftepfeile im Reiseflug (im Massstab des Flugzeugs, Ursprung im Schwerpunkt) ---------- */
const FORCES = group(OWN_IN);
const AR = {
  lift: arrow('#1d6fe0', 0.00045), weight: arrow('#334155', 0.00045), thrust: arrow('#16a34a', 0.00038),
  dp: arrow('#8796ab', 0.00038), di: arrow('#7c3aed', 0.00038), dw: arrow('#e8590c', 0.00038),
};
Object.values(AR).forEach(a => FORCES.add(a));
// Längen: Auftrieb und Gewicht 0.6 Flugzeuglängen; Schub und Widerstand 10-mal länger gezeichnet als im selben Massstab
function setForces(c, Tav) {
  const Lw = PLANE_L * 0.55, k = Lw / c.W, kh = k * 10, up = V(0, 1, 0), dn = V(0, -1, 0), fw = V(1, 0, 0), bk = V(-1, 0, 0), y0 = 0.0005;
  AR.lift.set(V(0.001, y0, 0), up, c.W * k); AR.weight.set(V(0.001, -0.0008, 0), dn, c.W * k);
  const Tn = c.D; // im Reiseflug Schub = Widerstand
  AR.thrust.set(V(0.010, -0.0016, 0), fw, Tn * kh);
  let x = -0.012; const put = (a, f) => { a.set(V(x, -0.0004, 0), bk, f * kh); x -= f * kh; };
  put(AR.dp, c.Dp - c.Dw); put(AR.di, c.Di); put(AR.dw, c.Dw);
  AR.dw.visible = c.Dw * kh > 0.0008;
}

/* ---------- Marken ---------- */
const MARK = group(scene);
const poleMat = c => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: 0.75, depthWrite: false });
function pole(c) { const m = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 1, 8), poleMat(c)); m.userData.set = (x, z, y0, y1) => { m.position.set(x, (y0 + y1) / 2, z); m.scale.set(1, Math.max(0.01, y1 - y0), 1); }; MARK.add(m); return m; }
const failPole = pole('#e0364b'), eskPole = pole('#b45309'), dpPole = pole('#7c3aed');
// Ring am Ort des Ausfalls
const failRing = new T.Mesh(new T.TorusGeometry(1.4, 0.12, 8, 40), new T.MeshBasicMaterial({ color: '#e0364b', transparent: true, opacity: 0.85 }));
failRing.rotation.y = Math.PI / 2; MARK.add(failRing);
// Bildschirmgrösse des Flugzeugs im Driftdown: mindestens px Pixel lang
function scaleOwn() {
  if (S.mode === 'cruise') { OWN.scale.setScalar(CRK); return; }
  const d = camera.position.distanceTo(OWN.position); OWN.scale.setScalar(Math.max(1, d * PX.k * 70 / PLANE_L));
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(() => { dirty = true; }, 120));
