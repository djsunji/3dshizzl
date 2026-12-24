// Flugzeuge aus den Modellen des Repos: Hauptfahrwerk über x = 0, Räder auf y = 0. Es wird immer nur eines gezeigt und erst bei Bedarf gebaut.
const AC = { g: group(scene), m: {}, cur: null };
const MK = { b732: ['makeB732', 15.4], a321: ['makeA321', 0.97], b789: ['makeB7879', 31.24], a359: ['makeA359', 33.29], b779: ['makeB7779', 38.22], b748: ['makeB7478', 37.4], a388: ['makeA380', 35.2], c172: ['', 0] };
const REACH = { c172: [1.9, -5.4, 11] };         // Nase, Heck, Spannweite: für Kamera und Schatten
function showAc(k) {
  for (const n in AC.m) AC.m[n].visible = n === k; AC.cur = k; if (!k || AC.m[k]) return;
  AC.g.position.set(0, 0, 0); AC.g.rotation.y = 0; AC.g.updateMatrixWorld(true);     // sonst stimmen die Masse der Box nicht
  const h = group(AC.g), [fn, xm] = MK[k]; let o;
  if (k === 'c172') { const c = makeC172(T); c.root.rotation.z = c.STANCE; o = c.root; } else { const a = window[fn](T, renderer, { spin: false }); if (a.pose) a.pose({ gear: 1 }); else if (a.poseGear) a.poseGear(1); if (a.spin) a.spin(0); o = a.ROOT; }
  h.add(o); h.updateMatrixWorld(true); let bx = new T.Box3().setFromObject(h);
  if (k === 'c172') { const L = bx.max.x - bx.min.x, u = L > 40 ? 0.01 : L > 14 ? 0.3048 : 1; h.scale.setScalar(u); h.updateMatrixWorld(true); bx = new T.Box3().setFromObject(h); }
  o.position.y -= bx.min.y / h.scale.x; if (k === 'c172') o.position.x -= (bx.max.x - 2.2) / h.scale.x; else o.position.x += xm;
  o.traverse(q => { if (q.isMesh) { const m = Array.isArray(q.material) ? q.material[0] : q.material; q.castShadow = !m.transparent; } }); h.updateMatrixWorld(true); bx = new T.Box3().setFromObject(h); REACH[k] = [bx.max.x, bx.min.x, bx.max.z - bx.min.z, bx.max.y]; AC.m[k] = h;
}
// Radspuren und Schnittlagen. xc: Querschnitt vor dem vordersten Rad, bei A321neo und 737-200 hinter dem Rad, weil vorn das Triebwerk die Sicht nimmt
const GEOM = k => { const w = R.FLEET[k].w, zo = Math.max(...w.map(q => q[1])), out = w.filter(q => q[1] === zo), xf = Math.max(...w.map(q => q[0])), zi = Math.min(...w.map(q => q[1])), xo = out.reduce((a, q) => a + q[0], 0) / out.length; const xb = Math.min(...w.map(q => q[0])), aft = k === 'a321' || k === 'b732'; return { zo, zi, xo, xf, xb, aft, xc: aft ? xb : xf, rows: [...new Set(w.map(q => q[1]))] }; };
