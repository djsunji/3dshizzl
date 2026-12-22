// Stand «Frachttür»: Rumpfausschnitt mit Frachtraum und Kabinenboden, Tür nach aussen oben, daneben ein Verschluss im grossen Massstab
// (Haken, Zapfen, Drehscheibe, Sperrstift, Belüftungsklappe). Ablauf aus R.cargo(mode, t).
const CG = {}, CGG = group(HALL);
const CY0 = 2.45, CRB = 1.975, cp = (x, a, off) => V(x, CY0 + Math.sin(a) * (CRB + (off || 0)), -0.4 + Math.cos(a) * (CRB + (off || 0)));
function cshell(x0, x1, a0, a1, off, th, mat, parent, n) { const m = shell(x0, x1, a0, a1, off, th, mat, parent, n); m.position.set(0, CY0 - YC, -0.4 - ZC); return m; }
const CA0 = -0.95, CA1 = -0.26, CWX = 0.91, CXS = -1.5, FLR = CY0 - 0.43;
{
  const g = group(CGG, [CXS, 0, 0]), L = 1.75, sk = SMt.skin; CG.g = g;
  cshell(-L, -CWX - 0.03, -Math.PI * 0.5, 0.75, 0, 0.02, sk, g, 30); cshell(CWX + 0.03, L, -Math.PI * 0.5, 0.75, 0, 0.02, sk, g, 30); cshell(-CWX - 0.03, CWX + 0.03, CA1 + 0.02, 0.75, 0, 0.02, sk, g, 16); cshell(-CWX - 0.03, CWX + 0.03, -Math.PI * 0.5, CA0 - 0.02, 0, 0.02, sk, g, 10); cshell(-L, L, -Math.PI * 1.25, -Math.PI * 0.5, 0, 0.02, sk, g, 30);
  for (const x of [-1.6, -CWX - 0.12, CWX + 0.12, 1.6]) cshell(x - 0.03, x + 0.03, -Math.PI * 1.25, 0.75, -0.02, 0.1, SMt.frame, g, 60);
  // Frachtraumboden, Kabinenboden mit Trägern, Sitze
  bxr(L * 2, 0.05, 1.9, SMt.floor, V(0, CY0 - 1.62, -0.45), g); CG.floor = group(g, [0, FLR, -0.45]); CG.panels = [];
  for (let i = 0; i < 7; i++) { const p = mesh(new T.BoxGeometry(L * 2 / 7 - 0.015, 0.045, 3.5), mStd('#7d8a99', { roughness: 0.75 }), CG.floor, [-L + (i + 0.5) * L * 2 / 7, 0, 0]); p.receiveShadow = p.castShadow = true; CG.panels.push(p); }
  CG.beams = [-1.45, -0.72, 0, 0.72, 1.45].map(x => { const b = mesh(new T.BoxGeometry(0.05, 0.14, 3.6), SMt.frame, CG.floor, [x, -0.1, 0]); b.castShadow = true; return b; });
  CG.vents = [-1.05, 0, 1.05].map(x => { const v = group(CG.floor, [x, 0.03, 1.55]); mesh(new T.BoxGeometry(0.42, 0.018, 0.2), mStd('#42e283', { roughness: 0.5, emissive: '#16a34a', emissiveIntensity: 0.4 }), v, [0, 0, 0.1]); return v; });
  CG.seats = []; const st = mStd('#2f4a7c', { roughness: 0.8 }); for (const x of [-0.95, -0.05, 0.85]) for (const z of [-0.95, -0.45, 0.45, 0.95]) { const s = group(CG.floor, [x, 0.02, z]); const a = mesh(new T.BoxGeometry(0.44, 0.13, 0.44), st, s, [0, 0.42, 0]), b = mesh(new T.BoxGeometry(0.11, 0.66, 0.44), st, s, [0.22, 0.76, 0]); mesh(new T.BoxGeometry(0.3, 0.36, 0.05), M.dark, s, [0, 0.18, 0.15]); mesh(new T.BoxGeometry(0.3, 0.36, 0.05), M.dark, s, [0, 0.18, -0.15]); a.castShadow = b.castShadow = true; CG.seats.push(s); }
  // Steuerseile und Leitungen unter dem Boden
  CG.cables = [['#e0364b', -0.35], ['#e0364b', -0.15], ['#1d6fe0', 0.1], ['#f2c21a', 0.3]].map(([c, z]) => { const m = mesh(new T.BufferGeometry(), mStd(c, { roughness: 0.4, emissive: c, emissiveIntensity: 0.3 }), g); m.userData.z = z; m.castShadow = true; return m; });
  // Container
  const ct = mesh(new T.BoxGeometry(1.4, 1.0, 1.35), mStd('#b8c2cc', { roughness: 0.4, metalness: 0.7 }), g, [0, CY0 - 1.09, -0.75]); ct.castShadow = true; for (const x of [-0.45, 0, 0.45]) mesh(new T.BoxGeometry(0.02, 0.96, 0.02), M.steel, g, [x, CY0 - 1.09, -0.07]);
  for (const x of [-1.4, 1.4]) bxr(0.14, 0.52, 2.2, M.dark, V(x, 0.26, -0.4), g);
  // Zapfen an der Schwelle
  CG.sp = [-0.7, -0.35, 0, 0.35, 0.7].map(x => { const p = cp(x, CA0 + 0.005, -0.055), s = mesh(new T.CylinderGeometry(0.026, 0.026, 0.12, 18), M.steel, g, [p.x, p.y, p.z], [0, 0, Math.PI / 2]); return s; });
  // Tür: Gelenk oben
  const hp = cp(0, CA1 + 0.01, -0.01); CG.door = group(g, [0, hp.y, hp.z]); const d = group(CG.door, [0, -hp.y, -hp.z]);
  cshell(-CWX, CWX, CA0, CA1, 0.003, 0.02, SMt.cdoor, d, 14); for (const x of [-0.85, -0.42, 0, 0.42, 0.85]) cshell(x - 0.02, x + 0.02, CA0 + 0.02, CA1 - 0.02, -0.02, 0.07, SMt.beam, d, 12); for (const a of [CA0 + 0.03, -0.6, CA1 - 0.03]) cshell(-CWX, CWX, a - 0.012, a + 0.012, -0.02, 0.07, SMt.beam, d, 2);
  CG.hooks = CG.sp.map(s => { const p = cp(s.position.x, CA0 + 0.075, -0.055), h = group(d, [p.x, p.y, p.z]), sh = new T.Shape(); sh.moveTo(-0.02, 0.03); sh.lineTo(0.024, 0.03); sh.lineTo(0.03, -0.10); sh.absarc(0, -0.135, 0.055, 0.6, -Math.PI, true); sh.lineTo(-0.03, -0.135); sh.absarc(0, -0.135, 0.03, Math.PI, 0.9, false); sh.lineTo(-0.02, -0.08); const m = mesh(new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false, curveSegments: 14 }), SMt.hook, h, [-0.015, 0, 0], [0.6, Math.PI / 2, 0]); m.castShadow = true; return h; });
  const pv = cp(0.52, -0.42, 0.006); CG.vent = group(d, [pv.x, pv.y, pv.z]); CG.vent.rotation.x = 0.42; mesh(new T.BoxGeometry(0.3, 0.19, 0.012), mStd('#1a1d21', { roughness: 0.9 }), CG.vent, [0, -0.095, -0.004]); CG.ventF = group(CG.vent); mesh(new T.BoxGeometry(0.28, 0.17, 0.014), mStd('#19b3c4', { roughness: 0.4 }), CG.ventF, [0, -0.09, 0.006]);
  CG.hp = hp;
}
/* ---------- Verschluss im grossen Massstab (Tafel rechts) ---------- */
{
  const g = CG.big = group(CGG, [2.55, 0.35, 0.35]), B = 2.3;
  bxr(2.35, B + 0.25, 0.06, mStd('#22304a', { roughness: 0.7 }), V(0, B / 2 + 0.1, -0.16), g); for (const x of [-0.95, 0.95]) bxr(0.09, 0.4, 0.5, M.dark, V(x, -0.16, -0.1), g);
  // Türteil oben (blau), Schwelle unten (grün)
  bxr(1.9, 0.1, 0.14, SMt.fit, V(0, 2.12, -0.04), g); bxr(0.1, 0.7, 0.14, SMt.fit, V(-0.42, 1.78, -0.05), g); bxr(1.9, 0.13, 0.16, SMt.frame, V(0, 0.14, -0.04), g); for (const x of [-0.6, -0.24]) bxr(0.07, 0.3, 0.05, SMt.frame, V(x, 0.33, x < -0.5 ? 0.0 : 0.0), g);
  mesh(new T.CylinderGeometry(0.1, 0.1, 0.24, 30), M.steel, g, [-0.42, 0.5, 0.03], [Math.PI / 2, 0, 0]).castShadow = true;
  // Haken
  const H = CG.H = group(g, [-0.42, 1.45, 0.05]), sh = new T.Shape(); sh.moveTo(-0.11, 0.13); sh.lineTo(0.13, 0.13); sh.lineTo(0.15, -0.72); sh.absarc(0, -0.95, 0.235, 0.7, -Math.PI, true); sh.lineTo(-0.115, -0.95); sh.absarc(0, -0.95, 0.115, Math.PI, 0.85, false); sh.lineTo(-0.09, -0.6); const hm = mesh(new T.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 24 }), SMt.hook, H); hm.castShadow = true; mesh(new T.CylinderGeometry(0.06, 0.06, 0.16, 24), M.brass, H, [0, 0, 0.05], [Math.PI / 2, 0, 0]);
  // Drehscheibe mit Kerbe, Stange zum Haken
  const D = CG.D = group(g, [0.42, 1.45, 0.05]), ds = new T.Shape(), rr = 0.3; for (let i = 0; i <= 60; i++) { const a = 0.14 + (TAU - 0.28) * i / 60; ds[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } ds.lineTo(0.15, -0.042); ds.lineTo(0.15, 0.042); const dm = mesh(new T.ExtrudeGeometry(ds, { depth: 0.06, bevelEnabled: false }), mStd('#d2aa52', { metalness: 0.9, roughness: 0.3 }), D); dm.castShadow = true; mesh(new T.CylinderGeometry(0.05, 0.05, 0.16, 24), M.steel, D, [0, 0, 0.05], [Math.PI / 2, 0, 0]); CG.rod = mesh(new T.BoxGeometry(1, 0.05, 0.03), M.alu, g); CG.rod.castShadow = true;
  // Sperrstift, Kniehebel zur Belüftungsklappe
  CG.pin = group(g, [0.92, 1.45, 0.08]); mesh(new T.CylinderGeometry(0.036, 0.036, 0.36, 18), M.red, CG.pin, [0, 0, 0], [0, 0, Math.PI / 2]).castShadow = true; bxr(0.12, 0.13, 0.12, M.dark, V(1.0, 1.45, 0.02), g); CG.link = mesh(new T.CylinderGeometry(0.018, 0.018, 1, 12), M.red, g);
  bxr(0.62, 0.5, 0.04, SMt.fit, V(0.72, 0.72, -0.05), g); mesh(new T.PlaneGeometry(0.44, 0.32), new T.MeshBasicMaterial({ color: 0x05070a }), g, [0.72, 0.72, -0.028]); CG.bv = group(g, [0.72, 0.89, -0.01]); const bvm = mesh(new T.BoxGeometry(0.46, 0.34, 0.03), mStd('#19b3c4', { roughness: 0.4 }), CG.bv, [0, -0.17, 0]); bvm.castShadow = true;
}
const CPA = []; for (const x of [-0.6, 0, 0.6]) for (const a of [-0.8, -0.45]) { const q = arrow('#f2a516', 0.014); q.userData.o = [x, a]; CG.g.add(q); CPA.push(q); }
const FPA = []; for (const x of [-1.2, -0.4, 0.4, 1.2]) { const q = arrow('#e0364b', 0.02); q.userData.x = x; CG.g.add(q); FPA.push(q); }
const VPA = [0, 1, 2].map(i => { const q = arrow('#19b3c4', 0.012); q.userData.i = i; CG.g.add(q); return q; });
let cgKey = '';
function placeCargo() {
  const c = CG.st = R.cargo(S.seq, S.t), b = c.blow, sag = S.vents ? 0 : smooth(b, 0.1, 0.7);
  const da = (1 - c.door) * 1.85 + (b > 0 ? Math.min(2.7, 14 * b) : 0); CG.door.rotation.x = -da; CG.door.position.set(0, CG.hp.y + (b > 0.18 ? (b - 0.18) * 1.5 - 4.9 * (b - 0.18) ** 2 : 0), CG.hp.z + (b > 0.18 ? (b - 0.18) * 9 : 0)); CG.door.visible = b < 1.3;
  CG.hooks.forEach(h => { h.rotation.x = -(1 - c.hook) * 1.5; }); CG.ventF.rotation.x = -(1 - c.vent) * 1.0;
  CG.H.rotation.z = -(1 - c.hook) * 0.95 - (b > 0 ? Math.min(0.5, 5 * b) : 0); const da2 = (1 - c.hook) * 2.3; CG.D.rotation.z = da2;
  const r0 = V(Math.cos(2.5 + da2) * 0.24, Math.sin(2.5 + da2) * 0.24, 0).add(CG.D.position), hk = V(0.06, -0.2, 0).applyAxisAngle(V(0, 0, 1), CG.H.rotation.z).add(CG.H.position), dd = r0.clone().sub(hk); CG.rod.position.copy(hk).addScaledVector(dd, 0.5); CG.rod.position.z = 0.16; CG.rod.scale.x = dd.length(); CG.rod.rotation.z = Math.atan2(dd.y, dd.x);
  CG.pin.position.x = lerp(1.06, 0.785, c.pin); const l0 = V(CG.pin.position.x + 0.14, 1.42, 0.08), l1 = V(0.93, 0.89 + 0.03 * (1 - c.vent), 0.02 + 0.1 * (1 - c.vent)), ld = l1.clone().sub(l0); CG.link.position.copy(l0).addScaledVector(ld, 0.5); CG.link.scale.y = ld.length(); CG.link.quaternion.setFromUnitVectors(V(0, 1, 0), ld.normalize()); CG.bv.rotation.x = -(1 - c.vent) * 1.05;
  for (const a of CPA) { const [x, an] = a.userData.o, k = clamp(c.psi / 8, 0, 1), n = V(0, Math.sin(an), Math.cos(an)); a.set(cp(x, an, -0.2 - 0.55 * k), n, c.psi > 0.35 ? 0.12 + 0.5 * k : 0); }
  for (const q of FPA) q.set(V(q.userData.x, FLR + 0.95, 1.0), V(0, -1, 0), b > 0 && b < 2.2 && !S.vents ? 0.75 : 0);
  for (const q of VPA) { const o = cp(0.42 + q.userData.i * 0.1, -0.46, 0.05); q.set(o, V(0, -0.35, 1), S.t > 8.5 && S.seq === 'short' ? 0.3 + 0.05 * Math.sin(simT * 6 + q.userData.i) : 0); }
  CG.panels.forEach((p, i) => { const m = Math.exp(-Math.pow((i - 3) / 1.7, 2)); p.position.y = -0.62 * sag * m; p.rotation.z = -0.35 * sag * Math.sin((i - 3) * 0.7) * m; }); CG.beams.forEach((p, i) => { p.position.y = -0.1 - 0.6 * sag * Math.exp(-Math.pow((i - 2) / 1.1, 2)); }); CG.seats.forEach(s => { const x = s.position.x, m = Math.exp(-Math.pow(x / 0.85, 2)); s.position.y = 0.02 - 0.6 * sag * m; s.rotation.z = 0.35 * sag * clamp(x, -1, 1); });
  CG.vents.forEach(v => { v.visible = S.vents; v.rotation.x = -(b > 0 && S.vents ? 1.9 * smooth(b, 0.05, 0.3) : 0); });
  const k = sag.toFixed(3); if (k !== cgKey) { cgKey = k; for (const m of CG.cables) { const P = []; for (let i = 0; i <= 12; i++) { const x = -1.75 + i * 3.5 / 12; P.push(V(x, FLR - 0.24 - 0.66 * sag * Math.exp(-Math.pow(x / 0.8, 2)), m.userData.z - 0.45)); } m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(P), 48, 0.016, 8); } }
}
