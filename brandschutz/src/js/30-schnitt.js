// Aufgeschnittene Teile: Räume mit Flüssigkeit oder Gas, Schnittgehäuse aus Bohrungen, Federn, Strömungspfeile, Gasteilchen,
// dazu Zeigergeräte, Lampen, Membranen, Drähte und Schrifttafeln.
const fluid = (c, o) => oilLook(new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.26, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.8 }, o)));
// halber Zylinder (hinter der Schnittebene) mit Schnittfläche, Achse y, Radius und Länge 1
const HALF = (function () { const c = new T.CylinderGeometry(1, 1, 1, 26, 1, false, Math.PI / 2, Math.PI), q = new T.PlaneGeometry(2, 1), pos = [], nor = [], idx = []; for (const g of [c, q]) { const b = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (const i of g.index.array) idx.push(i + b); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setIndex(idx); const nc = c.attributes.position.count, u = new Float32Array(pos.length / 3 * 2); for (let i = nc; i < pos.length / 3; i++) { u[i * 2] = pos[i * 3]; u[i * 2 + 1] = 1; } G.setAttribute('aU', new T.BufferAttribute(u, 2)); return G; })();
/* Ölraum von a nach b (in der Ebene), span() verschiebt die Enden */
function seg(parent, a, b, r, nd, z) {
  const m = new T.Mesh(HALF, nd); m.receiveShadow = true; parent.add(m);
  m.span = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); m.visible = L > 0.004; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z === undefined ? -0.006 : z); m.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; m.scale.set(r * 0.997, Math.max(0.004, L), r * 0.997); }; m.span(a, b); return m;
}
const sCyl = (x, y, z, a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = x - (a[0] + b[0]) / 2, py = y - (a[1] + b[1]) / 2, t = px * ux + py * uy, q = -px * uy + py * ux, d1 = Math.hypot(q, z) - r, d2 = Math.abs(t) - L / 2; return Math.max(d1, d2); };
/* Gehäuse: Quader (und runde Körper) minus Bohrungen, in z = 0 aufgeschnitten. boxes: [x0, y0, x1, y1, halbe Tiefe], cyls und bores: [a, b, r] */
const BLOCKS = {};
function block(parent, key, o) {
  let G = BLOCKS[key];
  if (!G) {
    const B = o.boxes || [], Y = o.cyls || [], H = o.bores || [], rr = o.round === undefined ? 0.12 : o.round, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, 0.2], ext = (x, y, d) => { lo[0] = Math.min(lo[0], x); hi[0] = Math.max(hi[0], x); lo[1] = Math.min(lo[1], y); hi[1] = Math.max(hi[1], y); lo[2] = Math.min(lo[2], -d); };
    for (const b of B) { ext(b[0], b[1], b[4]); ext(b[2], b[3], b[4]); } for (const c of Y) { const [a, b, r] = c, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = Math.abs(b[1] - a[1]) / L * r, ey = Math.abs(b[0] - a[0]) / L * r; for (const p of [a, b]) { ext(p[0] - ex, p[1] - ey, r); ext(p[0] + ex, p[1] + ey, r); } }
    const f = (x, y, z) => { let d = 1e9; for (const b of B) d = Math.min(d, sBox(x, y, z, [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0], [(b[2] - b[0]) / 2, (b[3] - b[1]) / 2, b[4]], rr)); for (const c of Y) d = Math.min(d, sCyl(x, y, z, c[0], c[1], c[2])); for (const h of H) d = Math.max(d, -sCyl(x, y, z, h[0], h[1], h[2])); return d; };
    const h = o.h || 0.075, m = h * 2.5; G = BLOCKS[key] = cast(f, lo.map((v, i) => i < 2 ? v - m : v - m), [hi[0] + m, hi[1] + m, m], h, o.mat || HOUSE, 2, 0, -1, null, { cap: Math.min(0.03, h * 0.36), sdf: true });
  }
  const c = G.clone(); parent.add(c); { const b = (o.boxes || [])[0]; if (b && b[2] - b[0] > 2 && o.screws !== false) { const z = -b[4] * 0.6; bolts(c, [b[0] + 0.32, b[2] - 0.32].map(x => [x, b[3] + 0.03, z]), [0, 1, 0], 0.13, 0.12, MATS.bolt); } } return c;
}
/* halber Drehkörper in der Schnittebene, Achse von a in Richtung w (Grad, 0 = +x) */
function halfRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ a0: Math.PI / 2, len: Math.PI, seg: 44 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
function fullRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ seg: 36 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
/* Leitungsstutzen: aufgeschnittenes Rohr mit Überwurfmutter und Öl darin */
function stub(parent, a, w, L, r, nd) {
  halfRev(parent, [[r, 0], [r + 0.07, 0], [r + 0.07, L], [r, L]], MATS.shaft, a, w); halfRev(parent, [[r + 0.07, 0.02], [r + 0.2, 0.02], [r + 0.2, 0.3], [r + 0.13, 0.36], [r + 0.07, 0.36]], MATS.gold, a, w, { seg: 12 });
  const u = [Math.cos(w * DEG), Math.sin(w * DEG)]; return seg(parent, a, [a[0] + u[0] * L, a[1] + u[1] * L], r, nd);
}
function spring(parent, r, wire, turns, w, mat) { const h = helix(r, 1, turns, wire, mat || MATS.bolt), g = new T.Group(); g.add(h); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); g.set = (a, L) => { g.position.set(a[0], a[1], 0); g.scale.set(1, Math.max(0.05, L), 1); }; return g; }
const FL3 = pts => way(pts.map(p => V(p[0], p[1], p[2] === undefined ? 0.07 : p[2])), 0.22);
function stream(parent, pts, o) { o = o || {}; const c = pts.getPointAt ? pts : FL3(pts), L = c.getLength(); const F = flow(parent, c, Object.assign({ n: Math.max(3, Math.round(L * (o.per || 2.3))), size: 0.12, v: 2.2, rad: 0, even: true, col: '#ffffff', seed: 11 + FLOWS.length }, o)); F.v = 0; return F; }
/* Stickstoff: feste Zahl von Teilchen in einem Raum, der sich ändert. where(u, v, i) → [x, y] */
const N2M = fluid('#a9d9bf', { roughness: 0.6 }), N2D = new T.MeshBasicMaterial({ color: lin('#0a6b3f'), toneMapped: false });
function gasDots(parent, n, r, mat) {
  const im = new T.InstancedMesh(new T.SphereGeometry(r || 0.045, 8, 6), mat || N2D, n), o = new T.Object3D(), rd = rng(515), P = []; for (let i = 0; i < n; i++) P.push([rd(), rd(), rd() * TAU, 0.6 + rd() * 0.8]); im.frustumCulled = false; parent.add(im);
  return { im, set(where, t) { P.forEach((p, i) => { const u = 0.5 + 0.5 * Math.sin(p[2] + t * p[3] * 2.1 + p[0] * 6), v = 0.5 + 0.5 * Math.sin(p[2] * 2.3 + t * p[3] * 1.7 + p[1] * 6), q = where(0.75 * p[0] + 0.25 * u, 0.75 * p[1] + 0.25 * v, i); o.position.set(q[0], q[1], 0.05); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; } };
}
const nut = (parent, p, w, r, h, mat) => fullRev(parent, [[0, 0], [r, 0], [r, h], [0, h]], mat || MATS.bolt, p, w, { seg: 6 });
const oring = (parent, r, x, t, mat) => { const m = mesh(new T.TorusGeometry(r, t, 10, 40), mat || MATS.rubber, parent, [x, 0, 0], [0, Math.PI / 2, 0]); shadow(m); return m; };

/* ---------- Farben dieses Modells ---------- */
const AGL = fluid('#2f7fd6'), AGG = fluid('#cfe2f3', { roughness: 0.5 }), AIRM = fluid('#8fa6bd', { roughness: 0.75 }), HEM = fluid('#a9d9bf', { roughness: 0.6 }), VOID = mStd('#20262e', { roughness: 0.9, metalness: 0, side: T.DoubleSide });
const HYD = new T.MeshBasicMaterial({ color: lin('#c2185b'), toneMapped: false }), STEEL = castLook(mStd('#aeb6be', { metalness: 0.85, roughness: 0.33 }), 0.25), INCO = mStd('#a7a9ab', { metalness: 0.9, roughness: 0.34, side: T.DoubleSide }), CERAM = castLook(mStd('#e9e4d8', { roughness: 0.75, metalness: 0 }), 0.6), REDP = mStd('#c62228', { roughness: 0.36, metalness: 0.15 }), YELP = mStd('#f2c21a', { roughness: 0.4, metalness: 0.05 }), RUB = mStd('#23262b', { roughness: 0.85, metalness: 0 });
const glow = (c, on) => { const m = new T.MeshStandardMaterial({ color: lin(c), roughness: 0.35, metalness: 0, emissive: lin(c), emissiveIntensity: 0 }); m.set = v => { m.emissiveIntensity = v; }; m.set(on || 0); return m; };
/* Schrifttafel: Text auf dunklem Schild */
function plate(parent, txt, pos, h, o) {
  o = o || {}; const c = canvasTex(8, 8), f = `700 44px ${FONT}`; c.g.font = f; const w = Math.ceil(c.g.measureText(txt).width) + 44; c.c.width = w; c.c.height = 68; const x = c.g; x.fillStyle = o.bg || '#1d2836'; x.fillRect(0, 0, w, 68); x.font = f; x.fillStyle = o.ink || '#eef3f9'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, 36); c.t.needsUpdate = true;
  const m = mesh(new T.PlaneGeometry(h * w / 68, h), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), parent, pos); m.w = h * w / 68; return m;
}
/* Lampe mit Text: aus dunkel, an leuchtend. set(true/false) */
function lamp(parent, txt, pos, w, h, col) {
  const g = group(parent, pos), T2 = [0, 1].map(on => { const c = canvasTex(256, Math.round(256 * h / w)), x = c.g, H = c.c.height; x.fillStyle = on ? col : '#1a1e24'; x.fillRect(0, 0, 256, H); if (on) { const q = x.createRadialGradient(128, H / 2, 10, 128, H / 2, 150); q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = q; x.fillRect(0, 0, 256, H); } let fs = 64; do { x.font = `800 ${fs}px ${FONT}`; fs -= 2; } while (x.measureText(txt).width > 220 || fs > H * 0.62); x.fillStyle = on ? (col === '#ffb21a' ? '#241600' : '#fff') : '#59616c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, H / 2 + 3); return c.t; });
  rbox(g, w + 0.16, h + 0.16, 0.3, M.dark, [0, 0, -0.17], null, 0.08, 0.03); const mt = new T.MeshBasicMaterial({ map: T2[0], toneMapped: false }), m = mesh(new T.PlaneGeometry(w, h), mt, g, [0, 0, 0]); g.on = false; g.set = v => { v = !!v; if (v !== g.on) { g.on = v; mt.map = T2[v ? 1 : 0]; } }; return g;
}
/* Zeigergerät. o: { max, min, big: Schritt mit Zahl, small, unit, name, div, zones: [[a, b, Farbe]] } */
function dial(parent, pos, r, o) {
  const g = group(parent, pos), mn = o.min || 0, c = canvasTex(256, 256), x = c.g, A = p => (-225 + 270 * clamp((p - mn) / (o.max - mn), -0.02, 1.03)) * DEG; x.fillStyle = '#fbfcfd'; x.beginPath(); x.arc(128, 128, 126, 0, TAU); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; for (const [a, b, col] of o.zones || []) { x.strokeStyle = col; x.beginPath(); x.arc(128, 128, 112, A(a), A(b)); x.stroke(); }
  x.strokeStyle = x.fillStyle = '#17202c'; for (let i = 0, n = Math.round((o.max - mn) / o.small), k = Math.round(o.big / o.small); i <= n; i++) { const p = mn + i * o.small, a = A(p), B = i % k === 0; x.lineWidth = B ? 6 : 2.5; x.beginPath(); x.moveTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); x.lineTo(128 + Math.cos(a) * (B ? 94 : 104), 128 + Math.sin(a) * (B ? 94 : 104)); x.stroke(); if (B) { x.font = `700 ${o.fs || 30}px ${FONT}`; x.fillText(String(Math.round(p / (o.div || 1) * 10) / 10).replace('-', '−'), 128 + Math.cos(a) * 72, 128 + Math.sin(a) * 72); } }
  x.font = `600 19px ${FONT}`; x.fillText(o.unit || '', 128, 178); x.font = `700 21px ${FONT}`; x.fillText(o.name || '', 128, 214); c.t.needsUpdate = true;
  fullRev(g, [[r * 0.98, -0.2], [r * 1.1, -0.2], [r * 1.1, 0.06], [r, 0.06], [r, 0], [r * 0.98, 0]], MATS.bolt, [0, 0], 90).rotation.set(Math.PI / 2, 0, 0); mesh(new T.CylinderGeometry(r, r, 0.18, 36), MATS.iron, g, [0, 0, -0.1], [Math.PI / 2, 0, 0]).castShadow = true; mesh(new T.CircleGeometry(r * 0.99, 44), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), g, [0, 0, 0.002]);
  const s = new T.Shape(); s.moveTo(-0.045 * r, -0.2 * r); s.lineTo(0.045 * r, -0.2 * r); s.lineTo(0.012 * r, 0.82 * r); s.lineTo(-0.012 * r, 0.82 * r); const n = mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: lin('#d6362c'), toneMapped: false, side: T.DoubleSide }), g, [0, 0, 0.02]); mesh(new T.CircleGeometry(0.09 * r, 20), MATS.iron, g, [0, 0, 0.024]);
  let v = null; g.set = (p, dt) => { v = v === null || !dt ? p : v + (p - v) * (1 - Math.exp(-dt / 0.12)); n.rotation.z = -A(v) - Math.PI / 2; }; g.set(mn); return g;
}
/* Membran: gewölbte Scheibe hinter der Schnittebene, Achse +x. set(d): Wölbung in der Mitte */
function membrane(parent, pos, r, t, mat) {
  const nr = 12, na = 20, n = (nr + 1) * (na + 1), p = new Float32Array(n * 6 + (nr + 1) * 12), ix = [], G = new T.BufferGeometry(); for (let s = 0; s < 2; s++) for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = s * n + i * (na + 1) + j; ix.push(a, a + 1, a + na + 1, a + 1, a + na + 2, a + na + 1); } const b0 = n * 2; for (let s = 0; s < 2; s++) for (let i = 0; i < nr; i++) { const a = b0 + s * (nr + 1) * 2 + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  G.setAttribute('position', new T.BufferAttribute(p, 3)); G.setIndex(ix); const m = mat.clone(); m.side = T.DoubleSide; const M0 = mesh(G, m, parent, pos); M0.castShadow = true; M0.frustumCulled = false; let last = null;
  M0.set = d => { if (last !== null && Math.abs(d - last) < 1e-4) return; last = d; const f = q => d * (1 - q * q) * (1 - q * q * 0.35); let k = 0; for (let s = 0; s < 2; s++) for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const q = i / nr, a = Math.PI * j / na; p[k++] = f(q) + (s - 0.5) * t; p[k++] = r * q * Math.cos(a); p[k++] = -r * q * Math.sin(a); } for (const sg of [1, -1]) for (let i = 0; i <= nr; i++) { const q = i / nr; for (const s of [0, 1]) { p[k++] = f(q) + (s - 0.5) * t; p[k++] = sg * r * q; p[k++] = 0.006; } } G.attributes.position.needsUpdate = true; G.computeVertexNormals(); }; M0.set(0); return M0;
}
/* Draht oder Leitung, die leuchten kann */
function wire(parent, pts, r, col, rad) { const m = glow(col), w = hose(parent, pts, r, m, rad || 0.2), hi = lin(col), lo = hi.clone().lerp(lin('#6b7480'), 0.85); w.set = v => { m.color.copy(lo).lerp(hi, clamp(v, 0, 1)); m.set(v); }; w.set(0); return w; } // ohne Strom grau
/* Klemme mit Gummi, die die Schleife hält */
function clampOn(parent, x, y, r) { const g = group(parent, [x, y, 0]); halfRev(g, [[r, -0.22], [r + 0.13, -0.22], [r + 0.13, 0.22], [r, 0.22]], RUB, [0, 0], 0); halfRev(g, [[r + 0.13, -0.17], [r + 0.22, -0.17], [r + 0.22, 0.17], [r + 0.13, 0.17]], MATS.bolt, [0, 0], 0); return g; }
