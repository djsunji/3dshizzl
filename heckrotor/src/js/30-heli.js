// Hubschrauber: R44, H145 und H125 aus den Vollmodellen des Repos (gemeinsam/heli-auszug.js), MD 520N aus 28-md520n.js. Lage aus der Rechnung.
const HG = group(scene), HELIS = {};
const HDAT = {
  r44: { hub: [0, 3.15, 0], tr: [-5.87, 1.93, -0.3], fin: [-6.25, 2.55, 0], name: [0, 4.0, 0] }, h125: { hub: [0, 3.3, 0], tr: [-6.05, 1.985, 0.4], fin: [-6.85, 2.75, 0], name: [0, 4.1, 0] },
  h145: { hub: [0, 3.35, 0], tr: [-6.97, 2.40, 0], fin: [-7.4, 3.5, 0], name: [0, 4.1, 0] }, md520: { hub: [0, 2.72, 0], tr: [-5.07, 1.665, 0], fin: [-4.65, 2.3, 0], name: [0, 3.5, 0] },
};
const MAKE = { r44: () => window.makeR44(T, { low: COARSE }), h125: () => window.makeH125(T, { low: COARSE }), h145: () => window.makeH145(T, { low: COARSE }), md520: () => makeMD520N(T, { low: COARSE }) };
renderer.localClippingEnabled = true;
function makeHeli(k) {
  if (HELIS[k]) return HELIS[k];
  const M = MAKE[k](), g = group(HG), kipp = group(g); kipp.rotation.order = 'YZX'; kipp.add(M.ROOT); const H = HELIS[k] = { M, g, kipp, ph: Math.random() * 6, tt: 0 };
  if (k === 'h145') kanal(H);
  return H;
}
/* H145: Kanal waagrecht aufgeschnitten (Ansicht «Inside»), Schnittflächen, gleiche oder ungleiche Blattabstände, Verstellung der Blätter */
const FENC = { x: -6.97, y: 2.40, r: 0.585 }, CUTP = new T.Plane(V(0, -1, 0), 1e4), CUTX = new T.Plane(V(1, 0, 0), 1e4);
function kanal(H) {
  const B = H.M.byId, neu = new Map(); H.cut = [];
  for (const id of ['fin', 'tail-boom']) B[id].g.traverse(o => { if (!o.isMesh) return; const alt = o.material, f = a => { if (!neu.has(a)) { const c = a.clone(); c.clippingPlanes = [CUTP]; c.clipShadows = false; neu.set(a, c); } return neu.get(a); }; H.cut.push([o, alt, Array.isArray(alt) ? alt.map(f) : f(alt)]); });
  const rot = B.fenestron.g.children.find(c => c.isGroup), bl = rot.children.filter(c => c.isGroup); H.fan = { rot, bl, a0: bl.map(b => b.rotation.z) }; H.stat = B.stators.g;
  // Schnitt vorn und hinten am Kanal: Lippe, Wölbung und Rand wie in h145/src/js/10-zelle.js
  const lip = 0.075, cap = group(H.M.ROOT), mt = new T.MeshBasicMaterial({ color: lin('#ffcf6b'), side: T.DoubleSide, toneMapped: false });
  for (const [ro, half, edge, s] of [[1.01, 0.175, 0.150, -1], [1.06, 0.155, 0.028, 1]]) {
    const sh = new T.Shape(), P = []; for (let i = 0; i <= 30; i++) { const w = i / 30; let r, z; if (w < 0.3) { const k = w / 0.3 * PI / 2; r = FENC.r + lip * (1 - Math.cos(k)); z = half - lip * 0.9 + lip * 0.9 * Math.sin(k); } else { const k = (w - 0.3) / 0.7; r = lerp(FENC.r + lip, ro, k); z = lerp(half, edge, Math.pow(k, 1.7)) * Math.sqrt(Math.max(0, 1 - Math.pow(k, 9))); } P.push([r, z]); }
    P.forEach(([r, z], i) => i ? sh.lineTo(r, z) : sh.moveTo(r, z)); P.slice().reverse().forEach(([r, z]) => sh.lineTo(r, -z)); sh.closePath();
    const g = new T.ShapeGeometry(sh); g.rotateX(PI / 2); const m = new T.Mesh(g, mt); m.scale.set(s, 1, 1); m.position.set(FENC.x, FENC.y + 0.001, 0); m.raycast = () => {}; cap.add(m);
  }
  H.cap = cap; cap.visible = false;
}
const HP0 = V(0, 0, 0); let hx = 0;
const inn = () => S.view === 'inside' || S.view === 'slice', nah = () => inn() || S.view === 'tail';
function placeHeli(dt) {
  const s = S.st, now = performance.now() / 1000, FL = ['r44', 'h145', 'md520'];
  for (const k in TYP) { const an = k === S.k || (S.fleet && FL.includes(k)); if (!an) { if (HELIS[k]) HELIS[k].g.visible = false; continue; } makeHeli(k).g.visible = true; }
  for (const k in HELIS) {
    const H = HELIS[k]; if (!H.g.visible) continue; const eig = k === S.k, D = TYP[k], sl = nah() && eig ? (S.view === 'tail' ? 0.12 : 0.05) : 1, fq = S.fleet ? (FL.indexOf(k) - 1) * 11 : 0, z0 = -fq * 0.88, x0 = fq * 0.48;
    H.kipp.position.set(s.x + x0, s.h + D.cg + (eig ? 0 : 0.12 * Math.sin(now * 0.9 + FL.indexOf(k))), (eig ? s.z : 0) + z0); const pit = -0.05 * sstep(8, 60, s.V); H.kipp.rotation.set(eig ? s.ph : -0.03, eig ? -s.psi : 0, pit, 'YZX'); H.M.ROOT.position.set(0, -D.cg, 0);
    if (eig) HP0.copy(H.kipp.position); const nr = clamp(100 * (s.Qe * 0.0 + 1), 0, 100); if (eig) hx = 1; H.ph += dt * D.rpm / 60 * TAU * 0.5; H.tt += dt * D.rpmT / 60 * TAU * 0.35 * sl * (eig ? s.drv : 1);
    const ph = -D.dir * -1 * H.ph, lift = 1, tilt = eig ? (s.b * 1) : 0, z = { nr, lift, coll: clamp(0.5 + s.vs * 0.03, 0.1, 0.9), lon: 0.03 * sstep(8, 60, s.V), lat: tilt, ped: k === 'h125' ? -(eig ? s.ped : 0.2) : eig ? s.ped : 0.2, blur: S.cyc ? 0.8 : 0.8, tt: H.tt };
    H.M.rotor(ph, z); H.M.lights(now, !(eig && nah()), false);
    if (k === 'r44') { if (!H.teet) H.teet = H.M.byId['tail-rotor'].g.children.find(c => c.isGroup).children[0]; H.teet.rotation.x = 0.16 * sstep(5, 45, eig ? s.V : 0) * Math.sin(H.tt); }  // Schlagen des Heckrotors, etwas übertrieben
    if (k === 'h145') { const F = H.fan, p = eig ? s.ped : 0.2; F.rot.rotation.z = H.tt; F.bl.forEach((b, i) => { b.rotation.z = (eig && S.even ? i * 36 : UNGLEICH[i]) * DEG; b.children[0].rotation.x = -(4 + 22 * p) * DEG; }); H.stat.visible = !eig || S.stat; const c = eig && S.view === 'inside'; if (H._c !== c) { H._c = c; H.cut.forEach(([o, a, b]) => { o.material = c ? b : a; }); H.cap.visible = c; } }
    if (k === 'md520') { const p = eig ? s.ped : 0.2, sv = eig && S.view === 'slice'; H.M.tail({ fan: H.tt, pit: 20 * p, can: clamp((eig ? s.dev : 200) / 420, -1, 1), fins: eig ? 24 * clamp(s.ped - 0.1, -1, 1) * sstep(4, 25, s.V) : 0, glas: eig && S.view === 'inside', slots: eig && (inn() || S.view === 'tail') && S.slots ? 1 : 0 }); if (H._c !== sv) { H._c = sv; H.M.clip(sv ? [CUTX] : null); } }
    H.g.updateMatrixWorld(true);
  }
  const E = HELIS[S.k]; if (S.k === 'h145') { CUTP.normal.set(0, -1, 0).transformDirection(E.M.ROOT.matrixWorld); CUTP.setFromNormalAndCoplanarPoint(CUTP.normal, bodyPt([FENC.x, FENC.y, 0], _p1)); } if (S.k === 'md520') { CUTX.normal.set(1, 0, 0).transformDirection(E.M.ROOT.matrixWorld); CUTX.setFromNormalAndCoplanarPoint(CUTX.normal, bodyPt([SX, 1.6, 0], _p1)); }
}
const SX = -3.2;                                                                       // Schnittebene durch den Ausleger des MD 520N
const _p1 = V(0, 0, 0), _p2 = V(0, 0, 0), _p3 = V(0, 0, 0), _p4 = V(0, 0, 0);
const bodyPt = (a, out) => makeHeli(S.k).M.ROOT.localToWorld((out || V(0, 0, 0)).set(...a)), bodyDir = (x, y, z, out) => (out || V(0, 0, 0)).set(x, y, z).transformDirection(HELIS[S.k].M.ROOT.matrixWorld);
const hubP = out => bodyPt(HDAT[S.k].hub, out);
