// Die E195-E2 startet am Morgen in London City aus der warmen Stadtluft oder landet am Nachmittag durch die Aufwinde über der Stadt. Bahn
// einfach gerechnet (Lehrwerte): Rollen, Abheben, Steigen mit 9°, oder 5,5° Gleitweg mit Rütteln nach den Aufwinden (THQ in 40-luft.js).
const FLY = { T: 60, th: null }, VC2 = 72;                                                   // Fahrt im Steigflug (m/s)
function flyAt(t) {
  const o = { flap: 0.45, gear: 1, sp: 0, gsp: 0, el: 0, th: 0, y: 0, x: 0, roll: 0, v: 0, g: 1 };
  if (S.fl === 'arr') { const v = 64, x = -5200 + v * t, h0 = Math.max(0, (224 - x) * Math.tan(5.5 * DEG)), land = x > 224; o.flap = 1; o.x = x; o.v = v; const q = clamp(h0 / 120, 0, 1), w = THQ(x, 0), w1 = THQ(x - 40, 0); o.w = S.th ? w * q : 0; o.g = 1 + (S.th ? (w - w1) * 1.5 * q : 0); o.y = Math.max(land ? 0 : 0.2, h0 + (S.th ? 6 * w * q : 0)); o.roll = S.th ? (THQ(x, 45) - THQ(x, -45)) * 5 * q : 0; o.th = land ? 0 : lerp(3.5, 0.6, smooth(4, 24, h0)) + (S.th ? (w - w1) * 5 * q : 0); if (land) { const s = t - (224 + 5200) / v, d = 3.1; o.x = 224 + v * s - 0.5 * d * s * s; o.v = Math.max(0, v - d * s); if (s > v / d) o.x = 224 + v * v / d / 2; o.gsp = Math.min(1, s / 0.6); } return o; }
  const a = 2.35, vr = 66, t1 = vr / a, x1 = -60 + 0.5 * a * t1 * t1; if (t < t1) { o.x = -60 + 0.5 * a * t * t; o.v = a * t; o.th = 0; return o; }
  const s = t - t1, r = smooth(0, 4.5, s); o.v = vr + Math.min(6, s); o.x = x1 + vr * s; const g = 8.6 * DEG; o.y = s < 2.2 ? 0 : (s < 7.2 ? 0.5 * (vr * Math.sin(g) / 5) * (s - 2.2) ** 2 : vr * Math.sin(g) * (s - 4.7)); o.th = r * 13.5; o.gear = 1 - smooth(7, 12, s); return o;
}
let cur = { x: 0, y: 0 };
function placeFly(t) { const o = cur = flyAt(t); FLY.T = S.fl === 'arr' ? 5424 / 64 + 24 : 78; craft.position.set(o.x, o.y, 0); craft.rotation.set(o.roll * DEG, 0, o.th * DEG); setAc(o); craft.visible = true;
  blob.position.set(o.x - 2, 0.1, 0); blob.visible = o.y < 160; blob.material.opacity = clamp(1 - o.y / 160, 0, 1) * (LITE.dark > 0.5 ? 0.35 : 0.9); catcher.position.set(o.x, 0.05, 0); catcher.visible = o.y < 40 && LITE.dark < 0.6; sunL.target.position.set(o.x, o.y, 0); sunL.target.updateMatrixWorld(); sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position); }
/* ---------- Startstrecke: Vorhersage vom Land und wahre Luft der Stadt ---------- */
const TOD0 = 1080, BARQ = (() => { const mk = c => { const m = new T.Mesh(new T.PlaneGeometry(1, 11), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.82, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -80 })); m.rotation.x = -Math.PI / 2; m.renderOrder = 9; m.visible = false; scene.add(m); return m; }; return { a: mk(C.land), b: mk(C.city) }; })();
const TOD = () => ({ land: TOD0 * UH.tof(NOW.tr - 15), city: TOD0 * UH.tof(NOW.tc - 15) });
function bars() { const on = S.scene === 'fly' && S.fl === 'perf'; BARQ.a.visible = BARQ.b.visible = on; if (!on) return; const d = TOD(); for (const [m, L, z] of [[BARQ.a, d.land, -7], [BARQ.b, d.city, 7]]) { m.scale.x = L; m.position.set(-60 + L / 2, 0.09, z); } }
