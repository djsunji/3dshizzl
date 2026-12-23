// Vier Zylinder: Boxermotor nach dem Lycoming O-320 (Bohrung 130 mm, Hub 98 mm, 160 hp). Vergaser unter der Ölwanne, vier Ansaugrohre, vier Auspuffrohre.
// Die Auspuffrohre glühen nach der Abgastemperatur; die Tropfen in den Ansaugrohren zeigen, wer mehr Benzin bekommt (Unterschied vergrössert).
const ENGI = new T.Group(); scene.add(ENGI); ENGI.scale.setScalar(2.4); ENGI.visible = false; const EN = { cyl: [], ex: [], fuel: [], air: [], spin: new T.Group() };
const ECX = [[1.35, 1], [0.95, -1], [-0.75, 1], [-1.15, -1]];                   // Zylinder 1 vorne rechts, 2 vorne links, 3 hinten rechts, 4 hinten links
(function () {
  const g = ENGI, GREY = castLook(mStd('#9aa1a8', { metalness: 0.55, roughness: 0.5 })), rx = (w, h, d, m, p, r) => { const q = rgeo(w, h, d, r === undefined ? 0.4 : r, 0.06); q.rotateY(Math.PI / 2); const o = new T.Mesh(q, m); shadow(o); add(g, o, p); return o; };
  rx(2.3, 2.3, 3.9, GREY, [0.1, 0, 0], 0.5); for (const x of [-1.7, 0.1, 1.9]) rx(2.46, 2.46, 0.12, GREY, [x, 0, 0], 0.55); rbox(g, 3.9, 0.1, 0.45, GREY, [0.1, 1.18, 0], null, 0.04, 0.02); bolts(g, Array.from({ length: 7 }, (_, i) => [-1.7 + i * 0.6, 1.27, 0]), [0, 1, 0], 0.07, 0.1);
  add(g, rev([[0, 0], [0.95, 0], [0.92, 0.2], [0.6, 0.45], [0.48, 0.8], [0.44, 1.0], [0, 1.0]], GREY, { seg: 44 }), [2.0, 0, 0], [0, 0, -Math.PI / 2]);
  EN.spin.position.set(3.0, 0, 0); g.add(EN.spin); add(EN.spin, rev([[0, 0], [0.3, 0], [0.34, 0.16], [0.66, 0.22], [0.66, 0.36], [0.28, 0.36], [0.28, 0.5], [0, 0.5]], MATS.shaft, { seg: 44 }), null, [0, 0, -Math.PI / 2]); bolts(EN.spin, [0, 1, 2, 3, 4, 5].map(i => [0.4, 0.5 * Math.cos(i * 60 * DEG), 0.5 * Math.sin(i * 60 * DEG)]), [1, 0, 0], 0.07, 0.18);
  { const k = gear(1.35, 72, 0.14, MATS.shaft, { holes: 6 }); k.rotation.y = Math.PI / 2; k.position.x = 0.06; EN.spin.add(k); }
  // Ölwanne: durch sie laufen die Ansaugrohre, darunter der Vergaser
  rbox(g, 3.7, 0.95, 1.9, GREY, [-0.1, -1.6, 0], null, 0.2, 0.08); rbox(g, 3.9, 0.1, 2.1, GREY, [-0.1, -1.16, 0], null, 0.03, 0.02);
  const cb = group(g, [0.1, -2.08, 0]); add(cb, rev([[0, 0], [0.42, 0], [0.42, -0.08], [0.3, -0.1], [0.29, -0.95], [0.44, -0.98], [0.44, -1.06], [0, -1.06]], HOUSE, { seg: 36 })); rbox(cb, 0.85, 0.72, 0.8, HOUSE, [-0.68, -0.6, 0], null, 0.12, 0.05); rod(cb, [-0.6, -0.25, 0], [-0.6, 0.0, 0], 0.03, M.brass, 10); rbox(cb, 0.3, 0.05, 0.08, KNOB, [-0.7, 0.0, 0], null, 0.02, 0.01); rbox(cb, 0.06, 0.12, 0.5, MATS.bolt, [0, -0.3, 0.5], null, 0.02, 0.01);
  rbox(cb, 1.3, 0.75, 1.1, SHEET, [0, -1.46, 0], null, 0.08, 0.03);
  rx(2.1, 2.1, 0.5, MATS.cast, [-2.1, 0, 0], 0.45); for (const z of [-0.55, 0.55]) add(g, rev([[0, 0], [0.34, 0], [0.34, 0.12], [0.28, 0.16], [0.28, 0.58], [0.32, 0.62], [0.32, 0.84], [0.18, 0.92], [0, 0.92]], MATS.plastic, { seg: 30 }), [-2.3, 0.45, z], [0, 0, Math.PI / 2]); add(g, rev([[0, 0], [0.28, 0], [0.32, 0.06], [0.32, 0.95], [0.24, 1.02], [0, 1.02]], M.white, { seg: 30 }), [-2.3, -0.5, 0.55], [0, 0, Math.PI / 2]);
  // Ein Zylinder: Achse nach aussen = y
  const mk = () => {
    const c = new T.Group(), pr = [[0.55, 1.1], [0.72, 1.1], [0.72, 1.36]]; for (let i = 0; i < 12; i++) { const y = 1.38 + i * 0.083; pr.push([0.715, y], [0.95 - (i % 12) * 0.002, y + 0.012], [0.95 - (i % 12) * 0.002, y + 0.03], [0.715, y + 0.042]); } pr.push([0.715, 2.4], [0.55, 2.4]); add(c, rev(pr, MATS.nickel, { seg: 44, crease: 20 }));
    const fl = rgeo(1.55, 1.55, 0.13, 0.35, 0.03); fl.rotateX(Math.PI / 2); add(c, new T.Mesh(fl, MATS.cast), [0, 1.24, 0]); add(c, rev([[0, 2.36], [0.78, 2.36], [0.8, 3.2], [0, 3.2]], MATS.head, { seg: 36 }));
    const fg = rgeo(1.95, 1.72, 0.034, 0.5, 0.008), im = new T.InstancedMesh(fg, MATS.head, 11), o = new T.Object3D(); o.rotation.x = Math.PI / 2; for (let i = 0; i < 11; i++) { o.position.set(0, 2.38 + i * 0.083, 0); o.scale.set(1 - Math.max(0, i - 7) * 0.02, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = im.receiveShadow = true; c.add(im);
    const rb = rgeo(1.62, 1.26, 0.2, 0.28, 0.03); rb.rotateX(Math.PI / 2); const rm = new T.Mesh(rb, MATS.head); shadow(rm); add(c, rm, [0, 3.34, 0]); const rc = rgeo(1.52, 1.16, 0.3, 0.26, 0.09); rc.rotateX(Math.PI / 2); const rq = new T.Mesh(rc, GREY); shadow(rq); add(c, rq, [0, 3.54, 0]); bolts(c, [[0.68, 0.5], [-0.68, 0.5], [0.68, -0.5], [-0.68, -0.5]].map(q => [q[0], 3.5, q[1]]), [0, 1, 0], 0.05, 0.12); return c;
  }, proto = mk();
  ECX.forEach(([x, s], i) => {
    const c = i ? proto.clone() : proto; c.rotation.x = s * Math.PI / 2; c.position.set(x, 0, 0); g.add(c); EN.cyl.push(c);
    for (const d of [-0.26, 0.26]) rod(g, [x + d, 0.72, s * 1.15], [x + d, 0.62, s * 3.2], 0.075, MATS.bolt, 12);
    // Ansaugrohr aus der Ölwanne nach aussen und von unten in den Kopf
    const p = way([[x * 0.55 + 0.05, -1.62, s * 0.7], [x + 0.36, -1.62, s * 1.5], [x + 0.36, -1.55, s * 2.85], [x + 0.36, -0.6, s * 2.85]], 0.55); duct(g, p, 0.2, '#cfe4fa', { solid: MATS.cast, bands: [0.12, 0.98] });
    EN.air.push(flow(g, p, { n: 26, size: 0.11, v: 2.4, rad: 0.11, col: '#38b0f0', seed: 31 + i })); const fu = flow(g, p, { n: 60, size: 0.06, v: 2.4, rad: 0.12, col: '#ffbf1f', seed: 71 + i }); EN.fuel.push(fu);
    // Auspuffrohr: eigenes Material, glüht nach EGT
    const m = new T.MeshStandardMaterial({ color: lin('#8d7a6c'), metalness: 0.7, roughness: 0.42, emissive: lin('#ff4a10'), emissiveIntensity: 0.4 }), q = [[x - 0.36, -0.55, s * 2.95], [x - 0.36, -2.0, s * 3.0], [x - 0.6, -3.1, s * 2.7]]; hose(g, q, 0.21, m, 0.6); add(g, rev([[0.21, -0.05], [0.36, -0.05], [0.36, 0.05], [0.21, 0.05]], MATS.bolt, { seg: 28 }), [x - 0.36, -0.95, s * 2.97]); EN.ex.push(m);
    const th = rod(g, [x - 0.12, -1.55, s * 3.25], [x - 0.3, -1.5, s * 3.05], 0.05, M.brass, 10); th.castShadow = false; hose(g, [[x - 0.12, -1.55, s * 3.25], [x + 0.1, -1.8, s * 3.6], [x - 0.3, -2.6, s * 3.6]], 0.03, MATS.leadB, 0.2);
    for (const u of [1, -1]) { const a = [x - 0.55 * u, u * 0.74, s * 2.6], b = [x - 0.64 * u, u * 1.2, s * 2.6], t = 0.35; rod(g, a, [lerp(a[0], b[0], t), lerp(a[1], b[1], t), a[2]], 0.1, MATS.bolt, 6); rod(g, [lerp(a[0], b[0], t), lerp(a[1], b[1], t), a[2]], b, 0.06, M.white, 12); if (u > 0) hose(g, [b, [b[0] - 0.1, b[1] + 0.3, s * 2.4], [x - 0.7, 1.55, s * 0.95], [-1.9, 1.5, s * 0.8], [-3.0, 0.75, s * 0.55]], 0.045, MATS.leadB, 0.35); }
  });
  for (const x of [-1.3, 1.7]) for (const z of [-0.8, 0.8]) rod(g, [x, -1.1, z], [x, -4.5, z * 1.9], 0.09, M.dark, 14); for (const x of [-1.3, 1.7]) rbox(g, 0.28, 0.12, 3.6, M.dark, [x, -4.55, 0], null, 0.04, 0.02);
})();
const EGLOW = [[450, '#5a1c08'], [620, '#c22a08'], [720, '#ff4a10'], [790, '#ff8a1c'], [860, '#ffc24a']].map(a => [a[0], lin(a[1])]), exCol = (t, c) => { let i = 0; while (i < 3 && t > EGLOW[i + 1][0]) i++; return c.copy(EGLOW[i][1]).lerp(EGLOW[i + 1][1], clamp((t - EGLOW[i][0]) / (EGLOW[i + 1][0] - EGLOW[i][0]), 0, 1)); };
function setEng(e, s, dt) {
  const a = e.a, q = clamp(a.mdot / 0.11, 0, 1), sh = e.rough * 0.035; EN.spin.rotation.x += dt * e.rpm / 2400 * 7 * (e.rpm > 60 ? 1 : 0); ENGI.position.set(0, sh * Math.sin(UT.value * 47), sh * Math.sin(UT.value * 39 + 1));
  e.egt4.forEach((t, i) => { exCol(t, EN.ex[i].emissive); EN.ex[i].emissiveIntensity = e.lit && a.pf[i] > 0.02 ? 0.15 + 1.1 * smooth(t, 520, 850) : 0.02; EN.air[i].v = q > 0.003 ? 0.25 + q : 0; EN.fuel[i].v = EN.air[i].v; const m = (a.c[0] + a.c[1] + a.c[2] + a.c[3]) / 4 || 1; EN.fuel[i].dens = a.phi < 0.02 ? 0 : clamp((a.phi / 1.6) * 0.75 * (1 + (a.c[i] / m - 1) * 6), 0.04, 1); });
}
