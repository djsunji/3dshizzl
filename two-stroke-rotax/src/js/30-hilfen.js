// Hilfen aus zuendung/ und getriebe-helikopter/: Funke, Kerze, Aufdruck, Zahnräder, Lager, Drehpfeil.
const YY = V(0, 1, 0);
function fullRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ seg: 36 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
function halfRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ a0: Math.PI / 2, len: Math.PI, seg: 44 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
const LEADM = { L: mStd('#23272c', { roughness: 0.55, metalness: 0.05 }), R: mStd('#23272c', { roughness: 0.55, metalness: 0.05 }) };
function text(parent, s, w, h, pos, rot, o) {                                  // Aufdruck
  o = o || {}; const c = canvasTex(Math.round(256 * w / Math.max(w, h)) * 2, Math.round(256 * h / Math.max(w, h)) * 2), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 6;
  const put = t => { if (m._t === t) return; m._t = t; const g = c.g, W = c.c.width, H = c.c.height, L = t.split('\n'); g.clearRect(0, 0, W, H); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); } g.fillStyle = o.col || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((x, i) => { let f = H / L.length * (o.fs || 0.72); g.font = `700 ${f}px ${FONT}`; const q = g.measureText(x).width; if (q > W * 0.92) { f *= W * 0.92 / q; g.font = `700 ${f}px ${FONT}`; } g.fillText(x, W / 2, H * (i + 0.53) / L.length); }); c.t.needsUpdate = true; };
  put(s); m.put = put; return add(parent, m, pos, rot);
}
const GLOW = (function () { const c = canvasTex(128, 128), g = c.g.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.25, 'rgba(255,205,110,.6)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 128, 128); return c.t; })();
const DOT = (function () { const c = canvasTex(64, 64), g = c.g.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 64, 64); return c.t; })();
/* Funke: vier gezackte Bögen, die im Wechsel leuchten, dazu ein heller Punkt */
function arc(parent, a, b, r, o) {
  o = o || {}; a = V(...a); b = V(...b); const g = new T.Group(), rnd = rng(o.seed || 5), mat = new T.MeshBasicMaterial({ color: o.col || 0xe4f1ff, toneMapped: false }), d = b.clone().sub(a), L = d.length(), Z = [];
  for (let k = 0; k < 4; k++) { const p = [a.clone()]; for (let i = 1; i < 6; i++) p.push(a.clone().addScaledVector(d, i / 6).add(V((rnd() - 0.5) * L * 0.34, (rnd() - 0.5) * L * 0.34, (rnd() - 0.5) * L * 0.34))); p.push(b.clone()); const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'catmullrom', 0.1), 18, r, 5, false), mat); g.add(m); Z.push(m); }
  const s = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: o.glow || 0x9cc4ff, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.position.copy(a).addScaledVector(d, 0.5); s.scale.setScalar(o.size || L * 4); g.add(s); g.visible = false; parent.add(g);
  g.set = v => { g.visible = v > 0.02; if (!g.visible) return; const n = Math.floor(UT.value * 24) % 4; Z.forEach((m, i) => { m.visible = i === n; }); s.material.opacity = clamp(v, 0, 1); }; return g;
}
/* Einfache Flugzeugkerze: Achse y, Elektroden unten bei y = 0. Abgeschirmt, zwei Masseelektroden */
function sparkPlug(parent, pos, rot, s) {
  const g = group(parent, pos); if (rot) g.rotation.set(...rot); g.scale.setScalar(s || 1);
  add(g, rev([[0.2, 0.06], [0.27, 0.06], [0.27, 0.7], [0.2, 0.7]], MATS.bolt, { seg: 24 })); for (let i = 0; i < 7; i++) add(g, rev([[0.26, 0], [0.295, 0.025], [0.26, 0.05]], MATS.bolt, { seg: 24 }), [0, 0.12 + i * 0.08, 0]);
  add(g, rev([[0, 0.7], [0.46, 0.7], [0.46, 1.02], [0.38, 1.06], [0, 1.06]], MATS.shaft, { seg: 6, crease: 5 })); add(g, rev([[0, 1.06], [0.29, 1.06], [0.29, 1.9], [0, 1.9]], MATS.bolt, { seg: 24 })); add(g, rev([[0, 1.7], [0.36, 1.7], [0.36, 2.05], [0.22, 2.12], [0.16, 2.4], [0, 2.4]], MATS.bolt, { seg: 6, crease: 5 }));
  add(g, rev([[0, -0.02], [0.07, -0.02], [0.07, 0.4], [0, 0.4]], MATS.iron, { seg: 16 })); add(g, rev([[0.07, 0.1], [0.12, 0.12], [0.17, 0.5], [0.07, 0.5]], M.white, { seg: 20 })); for (const x of [-1, 1]) rbox(g, 0.07, 0.16, 0.12, MATS.iron, [x * 0.2, 0.0, 0], null, 0.02, 0.01);
  g.arc = arc(g, [0.07, 0.02, 0.03], [0.165, 0.0, 0.03], 0.014, { size: 1.3 }); return g;
}
/* Farben im Getriebe: orange = vom Motor gedreht, blau = mit dem Propeller verbunden */
const GM = { eng: mStd('#e0914a', { metalness: 0.82, roughness: 0.3 }), prop: mStd('#6f9fd8', { metalness: 0.82, roughness: 0.28 }), roll: mStd('#eef2f5', { metalness: 1, roughness: 0.12 }), brg: mStd('#d9dee3', { metalness: 1, roughness: 0.16 }), mark: mStd('#e23a2c', { roughness: 0.4, metalness: 0.1 }) };
/* Stirnrad, Achse y, ein Zahn bei Azimut 0 (x = cos, z = −sin: rotation.y dreht in positiver Richtung) */
function spur(r, N, w, mat, o) {
  o = o || {}; const m = 2 * r / N, s = new T.Shape(), P = [[-0.5, -1.15], [-0.36, -1.15], [-0.25, 0], [-0.12, 0.95], [0.12, 0.95], [0.25, 0], [0.36, -1.15]];
  for (let i = 0; i < N; i++) for (const [q, d] of P) { const a = (i + q) / N * TAU, k = r + d * m; if (!i && q === -0.5) s.moveTo(k * Math.cos(a), k * Math.sin(a)); else s.lineTo(k * Math.cos(a), k * Math.sin(a)); }
  if (o.bore) { const h = new T.Path(); h.absarc(0, 0, o.bore, 0, TAU, true); s.holes.push(h); }
  const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 40 }); g.translate(0, 0, -w / 2); g.rotateX(-Math.PI / 2); const M0 = new T.Mesh(g, mat); shadow(M0); return M0;
}
/* Wälzlager: Ringe und Rollen oder Kugeln, Achse y */
function bearing(ri, ro, w, n, o) {
  o = o || {}; const g = new T.Group(), rm = (ri + ro) / 2, d = (ro - ri) * 0.52, e = (ro - ri) * 0.2, c = o.cut || {}; g.add(rev([[ri, -w / 2], [ri + e, -w / 2], [ri + e, w / 2], [ri, w / 2]], GM.brg, Object.assign({ seg: 50 }, o.inCut ? c : {}))); g.add(rev([[ro - e, -w / 2], [ro, -w / 2], [ro, w / 2], [ro - e, w / 2]], GM.brg, Object.assign({ seg: 50 }, c)));
  const im = new T.InstancedMesh(o.balls ? new T.SphereGeometry(d / 2, 14, 10) : new T.CylinderGeometry(d / 2, d / 2, w * 0.8, 12), GM.roll, n), q = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * TAU; q.position.set(rm * Math.cos(a), 0, rm * Math.sin(a)); q.updateMatrix(); im.setMatrixAt(i, q.matrix); } im.castShadow = true; g.add(im); g.cage = im; return g;
}
/* Drehpfeil: Bogen um y mit Spitze */
function turnArrow(parent, r, col, len, t) { const g = group(parent), m = mStd(col, { emissive: col, emissiveIntensity: 0.35, roughness: 0.4 }), L = len || 1.6; const a = new T.Mesh(new T.TorusGeometry(r, t || 0.06, 10, 40, L), m); a.rotation.x = -Math.PI / 2; g.add(a); const h = mesh(new T.ConeGeometry((t || 0.06) * 2.8, (t || 0.06) * 7, 16), m, g); h.position.set(r * Math.cos(L), 0, -r * Math.sin(L)); h.quaternion.setFromUnitVectors(YY, V(-Math.sin(L), 0, -Math.cos(L))); return g; }

/* Kegelfilter mit Falten: Gummisockel mit Schelle, gefaltetes Gewebe, blanker Deckel. Achse y, von 0 bis L */
const FILTR = mStd('#a8261f', { roughness: 0.88, metalness: 0 });
function airFilter(parent, r0, r1, L, pos, rot) {
  const g = group(parent, pos), n = 36, m = n * 4, pos2 = [], ix = [], Y = [0.16 * L, 0.2 * L, 0.88 * L, 0.92 * L]; if (rot) g.rotation.set(...rot);
  Y.forEach((y, i) => { const R1 = lerp(r0, r1, y / L), d = i === 0 || i === 3 ? 0.4 : 1; for (let j = 0; j <= m; j++) { const a = j / m * TAU, r = R1 * (0.955 + 0.045 * d * Math.cos(j / 4 * TAU)); pos2.push(r * Math.cos(a), y, r * Math.sin(a)); } });
  for (let i = 0; i < 3; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos2, 3)); q.setIndex(ix); q.computeVertexNormals(); const w = new T.Mesh(q, FILTR); shadow(w); g.add(w);
  add(g, rev([[0, 0], [r0 * 0.96, 0], [r0 * 1.03, 0.03 * L], [r0 * 1.03, 0.17 * L], [r0 * 0.9, 0.19 * L], [0, 0.19 * L]], MATS.rubber, { seg: 44 })); add(g, rev([[r0 * 1.02, 0.06 * L], [r0 * 1.06, 0.06 * L], [r0 * 1.06, 0.12 * L], [r0 * 1.02, 0.12 * L]], M.chrome, { seg: 44 }));
  const e = r1 * 1.02; add(g, rev([[0, 0.9 * L], [e, 0.9 * L], [e, 0.96 * L], [e * 0.9, L], [e * 0.3, L * 1.01], [0, L * 1.01]], M.chrome, { seg: 44 })); return g;
}
/* Schlauchschelle um eine Kurve an der Stelle u */
function clip(parent, c, u, r) { const p = c.getPointAt(u), t = c.getTangentAt(u), b = rev([[r * 0.98, -0.04], [r * 1.1, -0.04], [r * 1.1, 0.04], [r * 0.98, 0.04]], M.chrome, { seg: 28 }); b.position.copy(p); b.quaternion.setFromUnitVectors(YY, t); add(b, rev([[0, -0.05], [0.028, -0.05], [0.028, 0.05], [0, 0.05]], MATS.bolt, { seg: 8 }), [r * 1.12, 0, 0], [Math.PI / 2, 0, 0]); parent.add(b); return b; }
/* Umriss zweier Kreise mit Tangenten (Getriebedeckel): Punkte in y und z. a = [Höhe, Radius] */
function eggPts(a, b, n, k) { return Array.from({ length: n }, (_, i) => { const w = (i + 0.5) / n * TAU, c = Math.cos(w), s = Math.sin(w), A = a[0] * c + a[1], B = b[0] * c + b[1], q = A > B ? a : b; return [q[0] + (q[1] + k) * c, (q[1] + k) * s]; }); }
/* Deckel in dieser Form, quer zu x, mit Schrauben in Augen am Rand */
function eggCover(parent, a, b, x, w, mat, n, bolt) {
  const P = eggPts(a, b, 96, 0), s = new T.Shape(P.map(p => new T.Vector2(-p[1], p[0]))), e = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 3 }); e.rotateY(Math.PI / 2); const m = new T.Mesh(e, mat); shadow(m); add(parent, m, [x, 0, 0]);
  if (n) { const Q = eggPts(a, b, n, 0.02); for (const [y, z] of Q) rod(parent, [x - 0.02, y, z], [x + w + 0.05, y, z], 0.1, mat, 16); bolts(parent, Q.map(([y, z]) => [x + w + 0.09, y, z]), [1, 0, 0], bolt || 0.055, 0.08); } return m;
}
/* Rippen quer zu x auf beiden Seiten eines Gehäuses */
function ribs(parent, xs, y0, y1, z, mat, d) { for (const x of xs) for (const s of [-1, 1]) rbox(parent, 0.055, y1 - y0, d || 0.12, mat, [x, (y0 + y1) / 2, s * z], null, 0.02, 0.015); }
/* Zündmodul oder Gerät mit Kühlrippen und Stecker */
function ebox(parent, w, h, d, mat, pos) { const g = group(parent, pos); rbox(g, w, h, d, mat, null, null, 0.05, 0.03); for (let i = 0; i < 6; i++) rbox(g, w * 0.9, 0.05, 0.03, mat, [0, h / 2 + 0.02, (i - 2.5) * d * 0.15], null, 0.01, 0.006); rbox(g, 0.12, h * 0.5, d * 0.5, MATS.plastic, [-w / 2 - 0.05, 0, 0], null, 0.03, 0.02); for (const a of [-1, 1]) for (const b of [-1, 1]) add(g, rev([[0, 0], [0.04, 0], [0.04, 0.03], [0, 0.03]], MATS.bolt, { seg: 10 }), [a * w * 0.42, h / 2, b * d * 0.42]); return g; }
